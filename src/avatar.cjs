'use strict';

const {createHash} = require('node:crypto');
const {isIPv4} = require('node:net');

// Mount AFTER operator authorization (including GET/HEAD), before parsing request bodies.
const STATUS_URL = '/api/avatar/briefing';
const VIDEO_URL = `${STATUS_URL}/video`;
const SPEECH_ORIGIN = 'https://ais-catalyst-dev-943d.cognitiveservices.azure.com';
const AUDIENCE = 'https://cognitiveservices.azure.com';
const MAX_VIDEO = 16 * 1024 * 1024;
const POLL_MS = 10_000;
const SYNTHESIS = {
  description: 'CapStone v3: synthetic Catalyst site briefing, edition 1',
  inputKind: 'PlainText',
  synthesisConfig: {voice: 'en-US-AvaMultilingualNeural'},
  inputs: [{content: 'I am Catalyst, an AI-generated presenter. This is a fictional study operations briefing. At the Belgian demonstration site, a missing delegation log keeps site activation on hold. The site lead owns the follow-up. The sponsor must review the draft amendment before submission. No patient was contacted, and nothing was submitted.'}],
  avatarConfig: {
    talkingAvatarCharacter: 'lisa', talkingAvatarStyle: 'graceful-sitting',
    videoFormat: 'mp4', videoCodec: 'h264', bitrateKbps: 1200, subtitleType: 'hard_embedded'
  },
  properties: {timeToLiveInHours: 744}
};
const payload = JSON.stringify(SYNTHESIS);
const digest = value => createHash('sha256').update(value).digest('hex');
// All replicas/revisions using this script reconcile the same Speech job, including after a lost PUT response.
const id = `catalyst-brief-${digest(payload).slice(0, 32)}`;
const pending = status => status === 'NotStarted' || status === 'Running';
const commonHeaders = {
  'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin'
};

class Problem extends Error {
  constructor(status, code) { super(code); this.status = status; }
}
const problem = (status, code) => new Problem(status, code);

function localIdentityUrl(env) {
  let url;
  try { url = new URL(env.IDENTITY_ENDPOINT); } catch { /* Missing platform identity. */ }
  const host = url?.hostname || '';
  const local = ['localhost', '[::1]'].includes(host) || (isIPv4(host) &&
    /^(?:127\.|169\.254\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(host));
  if (!env.AZURE_CLIENT_ID || !env.IDENTITY_HEADER || !local || url.protocol !== 'http:' || url.username || url.password ||
      url.search || url.hash) throw problem(503, 'avatar_identity_not_configured');
  url.searchParams.set('api-version', '2019-08-01');
  url.searchParams.set('resource', AUDIENCE);
  url.searchParams.set('client_id', env.AZURE_CLIENT_ID);
  return url;
}

async function bytes(response, limit) {
  if (!response.body || Number(response.headers.get('content-length')) > limit) {
    await response.body?.cancel();
    throw problem(502, 'avatar_invalid_upstream_content');
  }
  const parts = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw problem(502, 'avatar_invalid_upstream_content');
    parts.push(chunk);
  }
  return Buffer.concat(parts, size);
}
const json = async response => JSON.parse((await bytes(response, 64 * 1024)).toString('utf8'));

function outputUrl(value) {
  let url;
  try { url = new URL(value); } catch { /* Reject missing result. */ }
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.port || url.hash ||
      !/^[a-z0-9]{3,24}\.blob\.core\.windows\.net$/.test(url.hostname) ||
      !/^\/[^/]+\/.+\.mp4$/i.test(url.pathname)) throw problem(502, 'avatar_invalid_result');
  return url;
}

// Read just ISO BMFF box headers. Do not treat an audio-only MP4, HTML page, or ZIP as an avatar.
function checkTracks(buffer) {
  const tracks = new Set();
  let remainingBoxes = 4096;
  function walk(start, end, parents) {
    for (let i = start; i < end;) {
      if (--remainingBoxes < 0 || end - i < 8) return false;
      const type = buffer.toString('latin1', i + 4, i + 8);
      let length = buffer.readUInt32BE(i), header = 8;
      if (length === 1) {
        if (end - i < 16) return false;
        length = Number(buffer.readBigUInt64BE(i + 8)); header = 16;
      } else if (length === 0) length = end - i;
      if (length < header || length > end - i) return false;
      const path = `${parents}/${type}`;
      if (['/moov', '/moov/trak', '/moov/trak/mdia'].includes(path) &&
          !walk(i + header, i + length, path)) return false;
      if (path === '/moov/trak/mdia/hdlr' && length >= header + 12)
        tracks.add(buffer.toString('latin1', i + header + 8, i + header + 12));
      i += length;
    }
    return true;
  }
  if (buffer.toString('latin1', 4, 8) !== 'ftyp' || !walk(0, buffer.length, '') ||
      !tracks.has('vide') || !tracks.has('soun')) throw problem(502, 'avatar_missing_video_or_audio');
}

function serveVideo(req, res, clip) {
  const n = clip.length;
  let start = 0, end = n - 1;
  const range = req.headers.range;
  const headers = {...commonHeaders, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes',
    'Content-Disposition': 'inline; filename="catalyst-synthetic-briefing.mp4"'};
  if (range !== undefined) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m?.[1]) { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), n - 1) : end; }
    else if (m?.[2]) start = Math.max(0, n - Number(m[2]));
    if ((!m?.[1] && !m?.[2]) || start > end || start >= n) {
      res.writeHead(416, {...headers, 'Content-Range': `bytes */${n}`}); res.end(); return;
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${n}`;
  }
  res.writeHead(range === undefined ? 200 : 206, {...headers, 'Content-Length': end - start + 1});
  res.end(req.method === 'HEAD' ? undefined : clip.subarray(start, end + 1));
}

function createAvatarRoutes({env = process.env, fetchImpl = globalThis.fetch, now = Date.now} = {}) {
  let token, tokenUntil = 0, inflight, nextRead = 0, nextPut = 0, failure, backoff = 0, clip;
  let receipt = {id, mode: 'azure-speech-batch-avatar', synthetic: true, status: 'NotCreated',
    statusUrl: STATUS_URL, downloadUrl: null};
  const request = (url, options, timeoutMs = 10_000) => fetchImpl(url, {
    ...options, redirect: 'error', signal: AbortSignal.timeout(timeoutMs)
  });
  async function bearer() {
    if (token && now() < tokenUntil) return token;
    const r = await request(localIdentityUrl(env), {headers: {'X-IDENTITY-HEADER': env.IDENTITY_HEADER}}, 5000);
    if (!r.ok) { await r.body?.cancel(); throw problem(503, 'avatar_identity_unavailable'); }
    const data = await json(r);
    if (typeof data.access_token !== 'string' || !data.access_token ||
        !Number.isFinite(Number(data.expires_on)) || Number(data.expires_on) * 1000 <= now())
      throw problem(503, 'avatar_identity_unavailable');
    token = data.access_token;
    tokenUntil = Number(data.expires_on) * 1000 - 120_000;
    return token;
  }
  async function speech(method) {
    if (![SPEECH_ORIGIN, `${SPEECH_ORIGIN}/`].includes(env.AZURE_SPEECH_ENDPOINT))
      throw problem(503, 'avatar_endpoint_not_configured');
    const headers = {Authorization: `Bearer ${await bearer()}`};
    const options = {method, headers};
    if (method === 'PUT') { headers['Content-Type'] = 'application/json'; options.body = payload; }
    const r = await request(`${SPEECH_ORIGIN}/avatar/batchsyntheses/${id}?api-version=2024-08-01`, options);
    if (r.ok) return json(r);
    await r.body?.cancel();
    if (method === 'GET' && r.status === 404) return null;
    if (method === 'PUT' && r.status === 409) return speech('GET');
    if (r.status === 401 || r.status === 403) {
      tokenUntil = 0;
      throw problem(503, 'avatar_speech_access_denied');
    }
    throw problem(r.status === 429 ? 503 : 502, 'avatar_speech_unavailable');
  }
  async function reconcile(method) {
    const job = await speech(method);
    if (job === null) {
      if (method !== 'GET') throw problem(503, 'avatar_wait_for_job');
      receipt = {...receipt, status: 'NotCreated'};
    } else {
      // Description is optional in the REST response. The expected ID is content-addressed, never client-supplied.
      if (job.id !== id || (job.description != null && job.description !== SYNTHESIS.description) ||
          !['NotStarted', 'Running', 'Succeeded', 'Failed'].includes(job.status))
        throw problem(502, 'avatar_unexpected_job');
      if (job.status === 'Succeeded') {
        // A SAS is used only here, never retained in a receipt, forwarded, logged, or redirected.
        const r = await request(outputUrl(job.outputs?.result), {method: 'GET'}, 30_000);
        if (r.status !== 200) { await r.body?.cancel(); throw problem(502, 'avatar_download_unavailable'); }
        const media = await bytes(r, MAX_VIDEO);
        checkTracks(media);
        clip = media;
        receipt = {...receipt, downloadUrl: VIDEO_URL, bytes: clip.length, sha256: digest(clip)};
        const ms = job.properties?.durationInMilliseconds;
        if (Number.isSafeInteger(ms) && ms > 0) receipt.durationMs = ms;
      }
      receipt = {...receipt, status: job.status};
    }
    nextRead = now() + POLL_MS;
  }
  function once(fn) {
    if (!inflight) inflight = fn().catch(err => {
      failure = err instanceof Problem ? err : problem(502, 'avatar_upstream_unavailable');
      backoff = now() + POLL_MS;
      throw failure;
    }).finally(() => { inflight = undefined; });
    return inflight;
  }
  async function observe(create) {
    if (failure && now() < backoff) throw failure;
    if (inflight) await inflight;
    if (clip || receipt.status === 'Failed') return;
    if (now() >= nextRead) await once(() => reconcile('GET'));
    if (create && receipt.status === 'NotCreated') {
      await once(async () => {
        if (now() < nextPut) throw problem(503, 'avatar_wait_for_job');
        nextRead = 0;
        nextPut = now() + 60_000;
        await reconcile('PUT');
      });
    }
  }
  return async function handleAvatar(req, res, url) {
    const video = url.pathname === VIDEO_URL;
    if (!video && url.pathname !== STATUS_URL) return false;
    const send = (status, data, headers = {}) => {
      res.writeHead(status, {...commonHeaders, 'Content-Type': 'application/json; charset=utf-8', ...headers});
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(data));
    };
    const create = !video && req.method === 'POST';
    const allowed = video ? ['GET', 'HEAD'] : ['GET', 'POST'];
    if (!allowed.includes(req.method)) send(405, {error: 'method_not_allowed'}, {Allow: allowed.join(', ')});
    else if (url.search || req.headers['transfer-encoding'] ||
        (req.headers['content-length'] !== undefined && req.headers['content-length'] !== '0'))
      send(400, {error: 'avatar_accepts_no_input'});
    else if (create && (req.headers['x-catalyst-action'] !== 'avatar' ||
        (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')))
      send(403, {error: 'avatar_action_required'});
    else {
      try {
        await observe(create);
        if (video && clip) serveVideo(req, res, clip);
        else if (video) send(receipt.status === 'NotCreated' ? 404 : 409, receipt);
        else send(create && pending(receipt.status) ? 202 : 200, receipt,
          pending(receipt.status) ? {'Retry-After': String(POLL_MS / 1000)} : {});
      } catch (err) {
        const e = err instanceof Problem ? err : problem(502, 'avatar_unavailable');
        send(e.status, {id, error: e.message, statusUrl: STATUS_URL}, {'Retry-After': '10'});
      }
    }
    return true;
  };
}

module.exports = {createAvatarRoutes, handleAvatar: createAvatarRoutes()};
