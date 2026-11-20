'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {createAvatarRoutes} = require('../src/avatar.cjs');

const endpoint = 'https://ais-catalyst-dev-943d.cognitiveservices.azure.com';
const path = '/api/avatar/briefing', video = `${path}/video`;
const action = {'x-catalyst-action': 'avatar'};
const sas = 'https://speechoutput.blob.core.windows.net/batchsynthesis-output/job/0001.mp4?sig=mock-sas';
const env = {AZURE_SPEECH_ENDPOINT: `${endpoint}/`, IDENTITY_ENDPOINT: 'http://localhost:12356/msi/token',
  IDENTITY_HEADER: 'mock-platform-header', AZURE_CLIENT_ID: 'mock-managed-identity'};

// Metadata fixture, not a purported sample of synthesized speech/video.
function box(type, ...parts) {
  const b = Buffer.concat([Buffer.alloc(8), ...parts]);
  b.writeUInt32BE(b.length); b.write(type, 4); return b;
}
function mp4(...types) {
  return Buffer.concat([box('ftyp', Buffer.from('isom')), box('moov', ...types.map(t =>
    box('trak', box('mdia', box('hdlr', Buffer.alloc(8), Buffer.from(t))))))]);
}
async function call(handler, route, method = 'GET', headers = {}) {
  let status, responseHeaders, body;
  const handled = await handler({method, headers}, {
    writeHead(s, h) { status = s; responseHeaders = h; }, end(b) { body = b; }
  }, new URL(route, 'https://operator.test'));
  return {handled, status, headers: responseHeaders, body, data: typeof body === 'string' ? JSON.parse(body) : null};
}
function backend() {
  let now = 1_800_000_000_000, job;
  const calls = [];
  const state = {calls, result: sas, media: mp4('vide', 'soun'),
    advance: ms => { now += ms; }, setStatus: s => { job.status = s; }};
  const fetchImpl = async (target, options) => {
    const url = new URL(target);
    calls.push({url, options});
    assert.equal(options.redirect, 'error');
    assert.ok(options.signal instanceof AbortSignal);
    if (url.hostname === 'localhost') {
      assert.equal(url.searchParams.get('api-version'), '2019-08-01');
      assert.equal(url.searchParams.get('resource'), 'https://cognitiveservices.azure.com');
      assert.equal(url.searchParams.get('client_id'), env.AZURE_CLIENT_ID);
      assert.deepEqual(options.headers, {'X-IDENTITY-HEADER': env.IDENTITY_HEADER});
      return Response.json({access_token: 'mock-bearer', expires_on: String(now / 1000 + 3600)});
    }
    if (url.origin === endpoint) {
      assert.match(url.pathname, /^\/avatar\/batchsyntheses\/catalyst-brief-[a-f0-9]{32}$/);
      assert.equal(url.search, '?api-version=2024-08-01');
      assert.equal(options.headers.Authorization, 'Bearer mock-bearer');
      if (state.rejected) return new Response('private service diagnostic mock-sas', {status: state.rejected});
      if (options.method === 'PUT') {
        const body = JSON.parse(options.body);
        assert.equal(body.inputs.length, 1);
        assert.ok(body.inputs[0].content.includes('fictional'));
        assert.equal(body.inputKind, 'PlainText');
        assert.ok(body.synthesisConfig.voice);
        assert.ok(body.avatarConfig.talkingAvatarCharacter && body.avatarConfig.talkingAvatarStyle);
        assert.equal(body.avatarConfig.videoCodec, 'h264');
        assert.equal(body.properties.destinationContainerUrl, undefined);
        job = {id: url.pathname.split('/').at(-1), description: body.description, status: 'NotStarted'};
        if (state.loseResponse) throw new Error('mock-bearer');
        if (state.conflict) return new Response(null, {status: 409});
      }
      if (!job) return new Response(null, {status: 404});
      return Response.json({...job, ...(state.override || {}), outputs: {result: state.result},
        properties: {durationInMilliseconds: 19_500}, privateDiagnostic: env.IDENTITY_HEADER});
    }
    assert.equal(url.href, sas);
    assert.equal(options.headers, undefined, 'never forward credentials from ACA, Speech, or the operator');
    return state.blobResponse?.() ?? new Response(state.media);
  };
  state.replica = (config = env) => createAvatarRoutes({env: config, fetchImpl, now: () => now});
  state.writes = () => calls.filter(c => c.options.method === 'PUT').length;
  return state;
}

test('one protected receipt and cached audiovisual clip across concurrent requests; restart reuses the Azure job', async () => {
  const b = backend(), h = b.replica();
  assert.equal((await call(h, video)).status, 404);
  assert.equal((await call(h, path)).data.status, 'NotCreated');
  assert.equal(b.writes(), 0, 'reads cannot synthesize');
  const made = await Promise.all(Array.from({length: 16}, () => call(h, path, 'POST', action)));
  assert.ok(made.every(r => r.status === 202 && r.data.status === 'NotStarted' && !r.data.downloadUrl));
  assert.equal(new Set(made.map(r => r.data.id)).size, 1);
  assert.equal(b.writes(), 1);
  assert.equal(b.calls.filter(c => c.url.hostname === 'localhost').length, 1);
  b.advance(10_001); b.setStatus('Running');
  assert.equal((await call(h, path)).data.status, 'Running');
  b.advance(10_001); b.setStatus('Succeeded');
  const replies = await Promise.all(Array.from({length: 8}, () => call(h, path)));
  const receipt = replies[0].data;
  assert.equal(receipt.status, 'Succeeded'); assert.equal(receipt.downloadUrl, video);
  assert.equal(receipt.durationMs, 19_500);
  assert.equal(receipt.sha256, createHash('sha256').update(b.media).digest('hex'));
  assert.equal(receipt.bytes, b.media.length);
  assert.doesNotMatch(replies[0].body, /mock-|https?:|outputs|privateDiagnostic/);
  assert.equal(b.calls.filter(c => c.url.href === sas).length, 1);
  const count = b.calls.length;
  b.advance(5 * 24 * 3600_000);
  assert.deepEqual((await call(h, video)).body, b.media);
  const part = await call(h, video, 'GET', {range: 'bytes=2-6'});
  assert.equal(part.status, 206); assert.deepEqual(part.body, b.media.subarray(2, 7));
  assert.equal(part.headers['Content-Type'], 'video/mp4');
  assert.equal(part.headers['Content-Range'], `bytes 2-6/${b.media.length}`);
  assert.equal((await call(h, video, 'GET', {range: 'bytes=9999-'})).status, 416);
  const head = await call(h, video, 'HEAD');
  assert.equal(head.headers['Content-Length'], b.media.length); assert.equal(head.body, undefined);
  assert.equal((await call(h, path, 'POST', action)).data.id, receipt.id);
  assert.equal(b.calls.length, count);
  b.override = {description: undefined}; // The documented status response need not echo optional properties.
  const resumed = await call(b.replica(), path, 'POST', action);
  assert.deepEqual(resumed.data, receipt); assert.equal(b.writes(), 1);
});

test('read-only methods, action header, no inputs or unapproved data-plane/identity endpoints', async () => {
  const b = backend(), h = b.replica();
  assert.equal((await call(h, '/api/avatar/other')).handled, false);
  for (const [route, method, headers, expected] of [
    [path, 'DELETE', {}, 405], [video, 'POST', action, 405], [path, 'POST', {}, 403],
    [path, 'POST', {...action, 'sec-fetch-site': 'cross-site'}, 403],
    [`${path}?text=anything`, 'POST', action, 400], [`${video}?url=elsewhere`, 'GET', {}, 400],
    [path, 'POST', {...action, 'content-length': '2'}, 400],
    [path, 'POST', {...action, 'transfer-encoding': 'chunked'}, 400]
  ]) assert.equal((await call(h, route, method, headers)).status, expected);
  for (const config of [{...env, AZURE_SPEECH_ENDPOINT: ''},
    {...env, AZURE_SPEECH_ENDPOINT: 'https://other.cognitiveservices.azure.com/'},
    {...env, IDENTITY_ENDPOINT: 'http://example.test/token'}, {...env, IDENTITY_HEADER: ''},
    {...env, AZURE_CLIENT_ID: ''}])
    assert.equal((await call(b.replica(config), path)).status, 503);
  assert.equal(b.calls.length, 0);
});

test('ambiguous and duplicate submissions reconcile; failures never pick a new id', async () => {
  for (const flag of ['loseResponse', 'conflict']) {
    const b = backend(), h = b.replica(); b[flag] = true;
    const first = await call(h, path, 'POST', action);
    if (flag === 'loseResponse') {
      assert.equal(first.status, 502); assert.doesNotMatch(first.body, /mock-/);
      assert.equal((await call(h, path, 'POST', action)).status, 502);
    } else assert.equal(first.status, 202);
    b.advance(11_000);
    b.setStatus('Failed');
    assert.equal((await call(h, path, 'POST', action)).data.status, 'Failed');
    assert.equal((await call(h, video)).status, 409);
    assert.equal(b.writes(), 1);
  }
  const b = backend(), h = b.replica(); b.rejected = 403;
  const denied = await call(h, path, 'POST', action);
  assert.equal(denied.status, 503); assert.doesNotMatch(denied.body, /private|mock-/);
  assert.equal(b.writes(), 0);
});

test('reject unrelated jobs, unsafe result URLs, missing tracks and oversized media; never publish an unverified receipt', async () => {
  for (const props of [
    {override: {description: 'unrelated'}}, {override: {id: 'different'}},
    {result: 'http://localhost/video.mp4'}, {result: 'https://speechoutput.blob.core.windows.net.other.test/c/v.mp4'},
    {result: 'https://notallowed@foo.blob.core.windows.net/c/v.mp4'},
    {result: 'https://foo.blob.core.windows.net/c/private.txt'},
    {media: mp4('soun')}, {media: mp4('vide')}, {media: Buffer.from('not an MP4')},
    {blobResponse: () => new Response(null, {status: 302, headers: {location: 'https://other.test'}})},
    {blobResponse: () => new Response(new Uint8Array(1), {headers: {'content-length': '999999999'}})},
    {blobResponse: () => new Response(new Uint8Array(16 * 1024 * 1024 + 1))}
  ]) {
    const b = backend(), h = b.replica();
    await call(h, path, 'POST', action); b.advance(11_000); b.setStatus('Succeeded'); Object.assign(b, props);
    const r = await call(h, path);
    assert.equal(r.status, 502); assert.equal(r.data.downloadUrl, undefined);
    assert.doesNotMatch(r.body, /mock-|https?:|private\.txt/);
    assert.equal((await call(h, video)).status, 502);
    if (props.result || props.override) assert.equal(b.calls.filter(c => c.url.protocol === 'https:' && c.url.origin !== endpoint).length, 0);
  }
});
