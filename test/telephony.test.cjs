'use strict';

const {test, before} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {Readable} = require('node:stream');
const {randomUUID} = require('node:crypto');
const {createTelephony, handleTelephonyCallback} = require('../src/telephony.cjs');

const root = '/api/telephony/', origin = 'https://showcase.example';
const issuer = 'https://acscallautomation.communication.azure.com';
const aud = randomUUID(), connection = randomUUID();
let jose, key, localKeySet;
before(async () => {
  jose = await import('jose');
  key = await jose.generateKeyPair('RS256');
  const pub = await jose.exportJWK(key.publicKey);
  localKeySet = jose.createLocalJWKSet({keys: [{...pub, kid: 'fixture', alg: 'RS256'}]});
});
async function sign(claims = {}, header = {}) {
  return 'Bearer ' + await new jose.SignJWT({iss: issuer, aud, exp: Math.floor(Date.now() / 1000) + 60, ...claims})
    .setProtectedHeader({alg: 'RS256', kid: 'fixture', ...header}).sign(key.privateKey);
}
function fixture(t, changes = {}, createImpl) {
  const scratch = path.join(__dirname, '..', '.local');
  fs.mkdirSync(scratch, {recursive: true});
  const dir = fs.mkdtempSync(path.join(scratch, 'call-test-'));
  fs.writeFileSync(path.join(dir, 'one-test-budget'), 'one supervised attempt');
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const env = {CAPSTONE_CALL_MODE: 'acs-test', CAPSTONE_CALL_CONSENT: 'app-owned', CAPSTONE_CALL_RESOURCE_ID: aud,
    CAPSTONE_CALL_SOURCE_ID: `8:acs:${aud}_robot-a`, CAPSTONE_CALL_TARGET_ID: `8:acs:${aud}_robot-b`,
    CAPSTONE_CALL_SPEECH_ENDPOINT: 'https://fixture.cognitiveservices.azure.com', CAPSTONE_CALL_PUBLIC_ORIGIN: origin,
    CAPSTONE_CALL_STATE_DIR: dir, ...changes};
  const creates = [], plays = [], stops = [], timers = [];
  let time = Date.now();
  const options = {env, localKeySet, now: () => time, later(fn, ms) { timers.push({fn, ms}); },
    makeProvider() { return {
      async create(...args) { creates.push(args); return createImpl ? createImpl() : connection; },
      async play(...args) { plays.push(args); }, async stop(id) { stops.push(id); }
    }; }};
  let service = createTelephony(options);
  async function req(route, body, {headers = {}, operatorId = 'clinops', method = body === undefined ? 'GET' : 'POST'} = {}) {
    const r = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))]);
    Object.assign(r, {method, url: route.startsWith('/') ? route : root + route,
      headers: {origin, 'content-type': 'application/json', ...headers}});
    const res = {writeHead(code) { this.code = code; }, end(text) { this.body = text && JSON.parse(text); }};
    const handled = await service.handle(r, res, {operatorId});
    return {code: res.code, body: res.body, handled};
  }
  async function start() {
    const pre = await req('prepare', {});
    assert.equal(pre.code, 200);
    return req('start', {challenge: pre.body.challenge, confirmed: true});
  }
  function cloud(type, op, id = connection) {
    return {id: randomUUID(), specversion: '1.0', type: 'Microsoft.Communication.' + type,
      data: {callConnectionId: id, operationContext: op}};
  }
  async function cb(events, auth) {
    return req(new URL(creates[0][1]).pathname, events, {operatorId: null, headers: {authorization: auth ?? await sign()}});
  }
  return {req, start, cb, cloud, creates, plays, stops, timers, env, dir,
    advance(ms) { time += ms; }, restart(overrides) { service = createTelephony({...options, ...overrides}); }};
}

test('off by default; no callback, no phone destinations, no implicit consent', async t => {
  for (const cfg of [{CAPSTONE_CALL_MODE: undefined}, {CAPSTONE_CALL_MODE: 'pstn'},
    {CAPSTONE_CALL_TARGET_ID: 'not-an-acs-user'}, {CAPSTONE_CALL_TARGET_ID: `8:acs:${randomUUID()}_another-resource`},
    {CAPSTONE_CALL_TARGET_ID: `8:acs:${aud}_robot-a`}, {CAPSTONE_CALL_CONSENT: ''},
    {CAPSTONE_CALL_MODE: 'teams-test', CAPSTONE_CALL_TARGET_ID: randomUUID()}]) {
    const f = fixture(t, cfg);
    assert.equal((await f.req('status')).body.enabled, false);
    assert.equal((await f.req('prepare', {})).code, 503);
    assert.equal((await f.req(`callback/${randomUUID()}`, [])).code, 404);
    assert.equal(f.creates.length, 0);
  }
  assert.equal(handleTelephonyCallback({url: root + 'start', method: 'POST'}, {}), false);
  assert.equal(handleTelephonyCallback({url: root + 'callback/' + randomUUID(), method: 'GET'}, {}), false);
});

test('only an authenticated operator can explicitly confirm a fresh same-origin, destination-free request', async t => {
  const f = fixture(t);
  assert.equal((await f.req('status', undefined, {operatorId: null})).code, 403);
  assert.equal((await f.req('prepare', {}, {headers: {origin: 'https://other.invalid'}})).code, 403);
  assert.equal((await f.req('prepare', {number: 'not-allowed'})).code, 400);
  assert.equal((await f.req('prepare', {text: 'not-allowed'})).code, 400);
  assert.equal((await f.req('prepare', {}, {headers: {'content-type': 'text/plain'}})).code, 415);
  assert.equal((await f.req('prepare', {x: 'a'.repeat(2048)})).code, 413);
  const pre = (await f.req('prepare', {})).body;
  assert.match(pre.briefing, /automated.*fictional/);
  assert.match(pre.disclosure, /billable/);
  assert.ok(!JSON.stringify(pre).includes(aud));
  const b = {challenge: pre.challenge, confirmed: true};
  assert.equal((await f.req('start', b, {operatorId: 'other'})).code, 403);
  assert.equal((await f.req('start', {...b, confirmed: 'yes'})).code, 403);
  assert.equal((await f.req('start', {...b, target: 'other'})).code, 400);
  f.advance(60_000);
  assert.equal((await f.req('start', b)).code, 403);
  assert.equal(f.creates.length, 0);
  const pre2 = (await f.req('prepare', {})).body;
  const pair = await Promise.all([1, 2].map(() => f.req('start', {challenge: pre2.challenge, confirmed: true})));
  assert.deepEqual(pair.map(r => r.code).sort(), [202, 409]);
  assert.equal(f.creates.length, 1);
});

test('callback verifies signature, issuer, crypto algorithm, key, immutable audience and token lifetime before processing', async t => {
  const f = fixture(t); await f.start();
  const e = [f.cloud('CallConnected', f.creates[0][0])];
  const otherKey = await jose.generateKeyPair('RS256');
  const forged = await new jose.SignJWT({iss: issuer, aud, exp: Math.floor(Date.now() / 1000) + 30})
    .setProtectedHeader({alg: 'RS256', kid: 'fixture'}).sign(otherKey.privateKey);
  const unsigned = await new jose.UnsecuredJWT({iss: issuer, aud}).encode();
  // Never include tokens in assertions, test names or logs.
  for (const auth of ['', 'Bearer nonsense', 'Bearer ' + unsigned, 'Bearer ' + forged, await sign({iss: 'different'}),
    await sign({aud: randomUUID()}), await sign({exp: undefined}), await sign({exp: 1}),
    await sign({exp: Math.floor(Date.now() / 1000) + 1800}), await sign({nbf: Math.floor(Date.now() / 1000) + 40}),
    await sign({}, {kid: 'wrong'})]) assert.equal((await f.cb(e, auth)).code, 401);
  assert.equal(f.plays.length, 0);
  assert.equal((await f.cb([...e, ...e])).code, 204);
  assert.equal(f.plays.length, 1);
});

test('bound provider events produce one play, one hangup and proof of disconnection; no fabricated success', async t => {
  const f = fixture(t); const r = await f.start();
  const id = r.body.callId;
  assert.equal(r.body.connected, false);
  await f.cb([f.cloud('CallConnected', id, randomUUID()), f.cloud('CallConnected', randomUUID())]);
  assert.equal(f.plays.length, 0);
  await f.cb([f.cloud('CallConnected', id), f.cloud('CallConnected', id)]);
  assert.equal(f.plays.length, 1);
  await f.cb([f.cloud('PlayCompleted', 'wrong')]);
  assert.equal(f.stops.length, 0);
  const complete = f.cloud('PlayCompleted', f.plays[0][1]);
  await f.cb([complete, complete]);
  assert.deepEqual(f.stops, [connection]);
  assert.equal((await f.req('status')).body.state, 'awaiting-disconnect');
  await f.cb([f.cloud('CallDisconnected'), f.cloud('CallConnected', id)]);
  const end = (await f.req('status')).body;
  assert.ok(end.connected && end.briefingCompleted && end.disconnected);
  assert.equal(end.attemptsRemaining, 0);
  f.restart();
  assert.equal((await f.req('status')).body.state, 'disconnected');
  assert.equal((await f.req('prepare', {})).code, 409);
  assert.equal(f.plays.length, 1);
});

test('targeted manual stop only; restart watchdog immediately stops unresolved call without replay', async t => {
  const f = fixture(t); const {body} = await f.start();
  assert.equal((await f.req('stop', {callId: body.callId}, {operatorId: 'other'})).code, 404);
  assert.equal((await f.req('stop', {callId: randomUUID()})).code, 404);
  assert.equal((await f.req('status', undefined, {operatorId: 'other'})).body.callId, undefined);
  assert.equal((await f.req('stop', {callId: body.callId})).code, 202);
  assert.deepEqual(f.stops, [connection]);
  f.restart();
  assert.equal(f.timers.at(-1).ms, 0);
  await f.timers.at(-1).fn();
  assert.equal(f.stops.length, 2);
  assert.equal(f.creates.length, 1);
  assert.equal(f.plays.length, 0);
});

test('late correlated connected callback after ambiguous create triggers cleanup, never new call or play', async t => {
  const f = fixture(t, {}, () => { throw Error('private upstream diagnostics'); });
  const {body} = await f.start();
  assert.equal(body.state, 'stopping-or-unconfirmed');
  assert.equal((await f.req('prepare', {})).code, 409);
  await f.cb([f.cloud('CallConnected', 'unrelated')]);
  assert.equal(f.stops.length, 0);
  await f.cb([f.cloud('CallConnected', body.callId)]);
  assert.deepEqual(f.stops, [connection]);
  assert.equal(f.plays.length, 0);
  assert.equal(f.creates.length, 1);
});

test('no events: watchdog targets only the created call at 60 seconds; damaged state fails closed', async t => {
  const f = fixture(t); await f.start();
  assert.equal(f.timers[0].ms, 60_000);
  f.advance(60_000); await f.timers[0].fn();
  assert.deepEqual(f.stops, [connection]);
  fs.writeFileSync(path.join(f.dir, 'catalyst-call.json'), '');
  f.restart(); assert.equal((await f.req('status')).body.state, 'configuration-error');
  assert.equal((await f.req('prepare', {})).code, 503);
});

test('receiver only accepts one app-owned caller, muted, and enforces a separate hangup deadline', async () => {
  const {listenOnce} = await import('./telephony-receiver.mjs');
  const source = `8:acs:${aud}_robot-a`, schedule = [];
  let handler, accepts = 0, hangups = 0;
  const agent = {on(name, fn) { handler = fn; }, off() {}};
  const call = {state: 'Connected', on() {}, off() {}, async hangUp() { ++hangups; this.state = 'Disconnected'; }};
  const event = id => ({incomingCall: {callerInfo: {identifier: {communicationUserId: id}},
    async accept(options) { ++accepts; assert.deepEqual(options, {audioOptions: {muted: true}}); return call; }}});
  const receiver = listenOnce(agent, source, (fn, ms) => { schedule.push({fn, ms}); });
  await handler(event('not-the-allowlisted-source'));
  await handler(event(source)); await handler(event(source));
  assert.equal(accepts, 1);
  assert.deepEqual(schedule.map(v => v.ms), [120_000, 50_000]);
  await schedule[1].fn(); assert.equal(hangups, 1);
  assert.equal((await receiver.result).connected, true);
});

test('real ACS SDK serializes one allowlisted invite, synthetic TTS play and targeted termination (offline transport)', async t => {
  for (const mode of ['acs-test', 'teams-test']) {
    const f = fixture(t, mode === 'teams-test' ? {CAPSTONE_CALL_MODE: mode, CAPSTONE_CALL_TARGET_ID: randomUUID(),
      CAPSTONE_CALL_CONSENT: 'recipient-opted-in'} : {});
    const wire = [];
    const {createHttpHeaders} = require('@azure/core-rest-pipeline');
    f.restart({makeProvider: undefined, transport: {
      credential: {async getToken() { return {token: 'fixture-only', expiresOnTimestamp: Date.now() + 60_000}; }},
      httpClient: {async sendRequest(req) {
        const u = new URL(req.url);
        assert.equal(u.origin, 'https://acs-capstone-v3-dia943d.europe.communication.azure.com');
        const body = req.body && JSON.parse(req.body);
        wire.push({path: u.pathname, body});
        const creating = u.pathname.endsWith('/callConnections');
        return {request: req, headers: createHttpHeaders({'content-type': 'application/json'}),
          status: creating ? 201 : u.pathname.endsWith(':play') ? 202 : 204,
          bodyAsText: creating ? JSON.stringify({callConnectionId: connection}) : ''};
      }}
    }});
    const {body} = await f.start();
    assert.equal(body.state, 'dial-requested');
    const invite = wire[0].body;
    assert.equal(invite.source.id, f.env.CAPSTONE_CALL_SOURCE_ID);
    assert.equal(invite.targets.length, 1);
    assert.equal(mode === 'acs-test' ? invite.targets[0].communicationUser.id : invite.targets[0].microsoftTeamsUser.userId,
      f.env.CAPSTONE_CALL_TARGET_ID);
    assert.equal(invite.sourceCallerIdNumber, undefined);
    assert.equal(invite.mediaStreamingOptions, undefined);
    assert.equal(invite.transcriptionOptions, undefined);
    const callback = new URL(invite.callbackUri).pathname;
    const opts = {headers: {authorization: await sign()}};
    await f.req(callback, [f.cloud('CallConnected', body.callId)], opts);
    assert.equal(wire[1].path, `/calling/callConnections/${connection}:play`);
    assert.equal(wire[1].body.playOptions.loop, false);
    assert.match(wire[1].body.playSources[0].text.text, /automated clinical showcase test/);
    await f.req(callback, [f.cloud('PlayCompleted', wire[1].body.operationContext)], opts);
    assert.equal(wire[2].path, `/calling/callConnections/${connection}:terminate`);
    assert.equal(wire.length, 3);
  }
});
