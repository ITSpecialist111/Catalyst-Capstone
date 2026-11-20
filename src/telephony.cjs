'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {createHash, randomUUID} = require('node:crypto');

const ROOT = '/api/telephony/';
const GUID = '[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}';
const guidPattern = new RegExp(`^${GUID}$`, 'i');
const guid = value => typeof value === 'string' && guidPattern.test(value);
const callbackRoute = new RegExp(`^${ROOT}callback/(${GUID})$`);
const issuer = 'https://acscallautomation.communication.azure.com';
const keys = new URL('/calling/keys', issuer);
const deadlineMs = 60_000;
const confirmationMs = 60_000;
const BRIEF = 'This is Catalyst, an automated clinical showcase test. This is a fictional briefing, not medical advice. You may hang up now. At the Belgian demonstration site, activation stays on hold until the site lead supplies the delegation log. The sponsor must review the draft. No patient was contacted, and nothing was submitted.';
const disclosure = 'Place one real, potentially billable test call. The automated voice reads only the displayed synthetic briefing. Catalyst will not record, transcribe, or listen for a reply. You can stop this call.';
const sha = value => createHash('sha256').update(value).digest('hex');
class Problem extends Error {
  constructor(status, code) { super(code); this.status = status; }
}
const fail = (status, code) => { throw new Problem(status, code); };

function config(env) {
  const get = name => env[`CAPSTONE_CALL_${name}`];
  const mode = get('MODE') || 'off';
  if (mode === 'off') return null;
  const bad = () => fail(503, 'call_configuration_invalid');
  const audience = get('RESOURCE_ID');
  const prefix = `8:acs:${audience}_`;
  const identity = value => guid(audience) && typeof value === 'string' &&
    value.startsWith(prefix) && /^[a-zA-Z0-9-]{1,128}$/.test(value.slice(prefix.length));
  const source = get('SOURCE_ID'), target = get('TARGET_ID');
  if (!identity(source) || source === target) bad();
  if (mode === 'acs-test') {
    if (!identity(target) || get('CONSENT') !== 'app-owned') bad();
  } else if (mode === 'teams-test') {
    if (!guid(target) || get('CONSENT') !== 'recipient-opted-in') bad();
  } else bad();
  const endpoint = 'https://acs-capstone-v3-dia943d.europe.communication.azure.com';
  const speech = get('SPEECH_ENDPOINT'), origin = get('PUBLIC_ORIGIN');
  if (!/^https:\/\/[a-z0-9-]+\.cognitiveservices\.azure\.com$/.test(speech) ||
      !/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(origin)) bad();
  const dir = get('STATE_DIR'), clientId = get('MI_CLIENT_ID');
  if (!dir || !path.isAbsolute(dir) || !fs.statSync(dir).isDirectory() || (clientId && !guid(clientId))) bad();
  const name = mode === 'acs-test' ? 'Catalyst app-owned test receiver' : 'Consented Teams showcase operator';
  return {mode, audience, name, source, target, endpoint, speech, origin, clientId, file: path.join(dir, 'catalyst-call.json'),
    binding: sha(JSON.stringify([mode, audience, source, target, endpoint, speech, origin]))};
}

// Pinned to the public-cloud ACS Call Automation OIDC metadata, not request-supplied jku/issuer URLs.
function makeVerifier(audience, localKeySet) {
  let verifier;
  return async header => {
    const token = typeof header === 'string' && header.length <= 8192 && /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i.exec(header)?.[1];
    if (!token) fail(401, 'invalid_callback');
    try {
      const {createRemoteJWKSet, jwtVerify, decodeProtectedHeader} = await import('jose');
      verifier ??= localKeySet || createRemoteJWKSet(keys, {timeoutDuration: 4000, cooldownDuration: 30_000});
      const {kid, alg} = decodeProtectedHeader(token);
      if (typeof kid !== 'string' || !kid.length || alg !== 'RS256') throw new Error();
      const {payload} = await jwtVerify(token, verifier, {issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp']});
      if (payload.exp > Date.now() / 1000 + 330) throw new Error();
    } catch { fail(401, 'invalid_callback'); }
  };
}

function provider(c, transport) {
  const {ManagedIdentityCredential} = require('@azure/identity');
  const {CallAutomationClient} = require('@azure/communication-call-automation');
  const credential = transport?.credential || (c.clientId ? new ManagedIdentityCredential({clientId: c.clientId}) : new ManagedIdentityCredential());
  const client = new CallAutomationClient(c.endpoint, credential, {
    sourceIdentity: {communicationUserId: c.source}, retryOptions: {maxRetries: 0}, httpClient: transport?.httpClient
  });
  const opts = () => ({abortSignal: AbortSignal.timeout(8000), requestOptions: {timeout: 8000}});
  return {
    async create(id, callback) {
      const targetParticipant = c.mode === 'acs-test' ? {communicationUserId: c.target} : {microsoftTeamsUserId: c.target};
      const r = await client.createCall({targetParticipant, sourceDisplayName: 'Catalyst - automated study demo'}, callback,
        {...opts(), operationContext: id, callIntelligenceOptions: {cognitiveServicesEndpoint: c.speech}});
      return r.callConnectionProperties.callConnectionId;
    },
    play: (connection, context) => client.getCallConnection(connection).getCallMedia().playToAll(
      [{kind: 'textSource', text: BRIEF, voiceName: 'en-US-JennyNeural'}], {...opts(), operationContext: context, loop: false}),
    stop: connection => client.getCallConnection(connection).hangUp(true, opts())
  };
}

async function json(req, limit, isCallback = false) {
  const type = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json' && !(isCallback && ['application/cloudevents+json', 'application/cloudevents-batch+json'].includes(type)))
    fail(415, 'json_required');
  if (Number(req.headers['content-length']) > limit) fail(413, 'body_too_large');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk);
    if (size > limit) fail(413, 'body_too_large');
    chunks.push(Buffer.from(chunk));
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { fail(400, 'invalid_json'); }
}

function fields(body, expected) {
  if (!body || Array.isArray(body) || typeof body !== 'object' ||
      Object.keys(body).length !== expected.length || expected.some(key => !Object.hasOwn(body, key)))
    fail(400, 'unexpected_fields');
}

// Mount before body parsing. Operator identity must come from the host's authenticated, authorized session.
// One always-on worker; STATE_DIR must survive process/revision replacement. No HTTP budget reset exists.
function createTelephony({env = process.env, makeProvider = provider, transport, localKeySet, now = Date.now, later = setTimeout} = {}) {
  let c, broken = false, s, p, challenge, timer, stopping, verify;
  const sdk = () => p ??= makeProvider(c, transport);
  const terminal = () => !!(s?.disconnected || s?.createFailed);
  function writeNew(file, state) {
    const fd = fs.openSync(file, 'wx', 0o600);
    try { fs.writeFileSync(fd, JSON.stringify(state)); fs.fsyncSync(fd); }
    finally { fs.closeSync(fd); }
  }
  function save() {
    const next = `${c.file}.${randomUUID()}.new`;
    writeNew(next, s);
    fs.renameSync(next, c.file);
  }
  function arm(delay) {
    clearTimeout(timer);
    timer = later(() => requestStop().catch(() => {}), Math.max(0, delay));
    timer?.unref?.();
  }
  async function requestStop() {
    if (!s || terminal()) return;
    s.stopRequested = true;
    // A full/unavailable volume must never prevent best-effort cleanup at ACS.
    const saveStop = () => { try { save(); } catch { /* The exclusive attempt file still prohibits redial. */ } };
    saveStop();
    if (!s.connection || stopping) return;
    stopping = true;
    try {
      ++s.stopAttempts; saveStop();
      await sdk().stop(s.connection);
      s.stopAccepted = true; saveStop();
    } catch {
      if (!terminal() && s.stopAttempts < 3) arm(3000);
    } finally { stopping = false; }
  }
  try {
    c = config(env);
    if (c) {
      verify = makeVerifier(c.audience, localKeySet);
      try { s = JSON.parse(fs.readFileSync(c.file, 'utf8')); }
      catch (e) { if (e.code !== 'ENOENT') throw e; }
      if (s !== undefined) {
        if (!s || s.v !== 1 || s.binding !== c.binding || !guid(s.id) || !guid(s.callback) ||
            !Number.isSafeInteger(s.deadline) || !/^[a-f0-9]{64}$/.test(s.owner) ||
            (s.connection && !guid(s.connection))) throw new Error();
        // Never resume the briefing or redial after a worker restart. Reconcile only the recorded call.
        if (!terminal()) arm(0);
      } else if (fs.readFileSync(path.join(path.dirname(c.file), 'one-test-budget'), 'utf8').trim() !== 'one supervised attempt')
        throw new Error();
    }
  } catch { broken = true; }

  function status(owner) {
    if (broken || !c) return {enabled: false, state: broken ? 'configuration-error' : 'disabled'};
    let state = 'ready';
    if (s) state = s.disconnected ? 'disconnected' : s.createFailed ? 'create-failed' :
      s.stopRequested ? (s.stopAccepted ? 'awaiting-disconnect' : 'stopping-or-unconfirmed') :
      s.connected ? 'connected' : 'dial-requested';
    return {enabled: true, mode: c.mode, targetName: c.name, state, attemptsRemaining: s ? 0 : 1,
      maxDurationSeconds: deadlineMs / 1000, ...(s && s.owner === owner ? {callId: s.id, deadline: s.deadline,
        connected: !!s.connected, briefingCompleted: !!s.playCompleted, disconnected: !!s.disconnected} : {})};
  }

  function reserve(owner) {
    const state = {v: 1, binding: c.binding, id: randomUUID(), callback: randomUUID(), owner,
      deadline: now() + deadlineMs, stopAttempts: 0};
    try { writeNew(c.file, state); }
    catch (e) { if (e.code === 'EEXIST') fail(409, 'attempt_spent'); throw e; }
    s = state;
    arm(deadlineMs);
  }
  async function start(owner) {
    reserve(owner);
    try {
      const connection = await sdk().create(s.id, `${c.origin}${ROOT}callback/${s.callback}`);
      if (!guid(connection) || (s.connection && s.connection !== connection)) throw new Error();
      s.connection = connection; save();
      if (s.stopRequested || now() >= s.deadline) await requestStop();
    } catch {
      // Transport failures are ambiguous: the provider may already have started the call. Never redial.
      await requestStop();
    }
  }

  async function event(e) {
    if (!e || e.specversion !== '1.0' || typeof e.type !== 'string' || !e.data || terminal()) return;
    const {callConnectionId: connection, operationContext} = e.data;
    const connected = e.type === 'Microsoft.Communication.CallConnected';
    const failed = e.type === 'Microsoft.Communication.CreateCallFailed';
    if (s.connection ? s.connection !== connection : (!connected && !failed) || operationContext !== s.id) return;
    if (failed && operationContext === s.id) {
      s.createFailed = true; clearTimeout(timer); save(); return;
    }
    if (!guid(connection)) return;
    if (connected) {
      if (operationContext && operationContext !== s.id) return;
      const alreadyConnected = s.connected;
      s.connection = connection; s.connected = true;
      if (s.stopRequested || now() >= s.deadline) {
        if (!alreadyConnected || !s.stopRequested) await requestStop();
        return;
      }
      if (s.playContext) return;
      // Persist play intent first; redelivered/reordered events cannot replay the disclosure.
      s.playContext = randomUUID(); save();
      try { await sdk().play(connection, s.playContext); }
      catch { await requestStop(); }
    } else if (e.type === 'Microsoft.Communication.CallDisconnected') {
      s.disconnected = true; clearTimeout(timer); save();
    } else if (s.playContext && operationContext === s.playContext && ['Microsoft.Communication.PlayCompleted',
      'Microsoft.Communication.PlayFailed', 'Microsoft.Communication.PlayCanceled'].includes(e.type)) {
      if (e.type.endsWith('.PlayCompleted')) s.playCompleted = true;
      if (!s.stopRequested) await requestStop();
      else save();
    }
  }

  async function handle(req, res, {operatorId} = {}) {
    const url = req.url || '';
    if (!url.startsWith(ROOT)) return false;
    const send = (code, value) => {
      res.writeHead(code, {'Content-Type': 'application/json', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'});
      res.end(value === undefined ? undefined : JSON.stringify(value));
    };
    try {
      const cb = callbackRoute.exec(url);
      if (cb && req.method === 'POST') {
        if (!c || broken || !s || s.callback !== cb[1]) fail(404, 'not_found');
        await verify(req.headers.authorization);
        const body = await json(req, 32 * 1024, true);
        const batch = Array.isArray(body) ? body : [body];
        if (!batch.length || batch.length > 32) fail(400, 'invalid_batch');
        for (const e of batch) await event(e);
        send(204); return true;
      }
      const op = url.slice(ROOT.length);
      if (!['status', 'prepare', 'start', 'stop'].includes(op)) fail(404, 'not_found');
      if (typeof operatorId !== 'string' || !operatorId.trim()) fail(403, 'operator_required');
      const owner = sha(operatorId);
      if (op === 'status' && req.method === 'GET') { send(200, status(owner)); return true; }
      if (op === 'status' || req.method !== 'POST') fail(405, 'method_not_allowed');
      if (!c || broken) fail(503, 'calls_unavailable');
      if (req.headers.origin !== c.origin) fail(403, 'same_origin_required');
      const body = await json(req, 1024);
      if (op === 'prepare') {
        fields(body, []);
        if (s) fail(409, 'attempt_spent');
        challenge = {value: randomUUID(), owner, expires: now() + confirmationMs};
        send(200, {...status(owner), disclosure, briefing: BRIEF, challenge: challenge.value, expires: challenge.expires});
      } else if (op === 'start') {
        fields(body, ['challenge', 'confirmed']);
        if (s) fail(409, 'attempt_spent');
        if (body.confirmed !== true || !challenge || owner !== challenge.owner ||
            challenge.expires <= now() || body.challenge !== challenge.value) fail(403, 'confirmation_required');
        challenge = null;
        await start(owner); send(202, status(owner));
      } else {
        fields(body, ['callId']);
        if (!s || s.owner !== owner || s.id !== body.callId) fail(404, 'not_found');
        await requestStop(); send(202, status(owner));
      }
    } catch (e) {
      send(e instanceof Problem ? e.status : 503, {error: e instanceof Problem ? e.message : 'calls_unavailable'});
    }
    return true;
  }
  return {handle};
}

// Construct at host startup, not on the first HTTP request: recovery must run even without web traffic.
const calls = createTelephony();
function handleTelephony(req, res, url, operatorId = req.operatorId) {
  if (!req.url?.startsWith(ROOT) || req.url.startsWith(`${ROOT}callback`)) return false;
  return calls.handle(req, res, {operatorId});
}
function handleTelephonyCallback(req, res, url) {
  if (req.method !== 'POST' || !callbackRoute.test(req.url)) return false;
  return calls.handle(req, res);
}
module.exports = {createTelephony, handleTelephony, handleTelephonyCallback};
