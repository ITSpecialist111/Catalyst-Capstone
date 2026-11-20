'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {createController} = require('../public/channel-controls.js');

const challenge = '00000000-0000-4000-8000-000000000001', callId = '00000000-0000-4000-8000-000000000002';
const ready = {enabled: true, mode: 'teams-test', targetName: 'Consented Teams showcase operator',
  state: 'ready', attemptsRemaining: 1, maxDurationSeconds: 60};
const review = {disclosure: 'One real, potentially billable test call.', briefing: 'A fictional briefing; no patient was contacted.'};
const prepared = () => ({...ready, ...review, challenge, expires: Date.now() + 60_000});
const active = (state, events = {}) => ({...ready, state, attemptsRemaining: 0, callId, deadline: Date.now() + 60_000,
  connected: false, briefingCompleted: false, disconnected: false, ...events});
const ok = (body, status = 200) => Response.json(body, {status});
function deferred() {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return {resolve, promise};
}

// Scripted same-origin Response transport. No fetch fallback, sockets, provider, or disk writes.
function fixture(replies, options) {
  const requests = [];
  const api = async (path, opts) => {
    requests.push({path, ...opts});
    const reply = replies.shift();
    return typeof reply === 'function' ? reply() : await reply;
  };
  const c = createController(api, options);
  return {c, api, requests, ops: () => requests.map(r => [r.method, r.path.replace(/^\/api\/telephony\//, '')])};
}

test('one reviewed challenge; 202 is pending, GET alone supplies later event evidence', async () => {
  const f = fixture([ok(ready), ok(prepared()), ok(active('dial-requested'), 202),
    ok(active('connected', {connected: true})),
    ok(active('awaiting-disconnect', {connected: true}), 202),
    ok(active('disconnected', {connected: true, briefingCompleted: true, disconnected: true, callback: 'private-marker'}))]);
  const {c} = f;
  await c.prepare(); await c.confirm(true); await c.stop();
  assert.equal(f.requests.length, 0);
  await c.refresh(); await c.prepare();
  assert.equal(c.snapshot().review.disclosure, review.disclosure);
  assert.equal(c.snapshot().review.briefing, review.briefing);
  await c.confirm(); await c.confirm(false); await c.confirm('true');
  await Promise.all([c.confirm(true), c.confirm(true)]);
  assert.equal(c.snapshot().receipt.connected, false);
  assert.equal(c.snapshot().review, null);
  await c.refresh(); await c.stop();
  assert.equal(c.snapshot().receipt.disconnected, false);
  await c.refresh(); await c.prepare(); await c.confirm(true); await c.stop();
  assert.equal(c.snapshot().receipt.disconnected, true);
  assert.equal(c.snapshot().receipt.briefingCompleted, true);
  assert.deepEqual(f.ops(), [['GET','status'], ['POST','prepare'], ['POST','start'], ['GET','status'], ['POST','stop'], ['GET','status']]);
  for (const r of f.requests) {
    assert.match(r.path, /^\/api\/telephony\/[a-z]+$/);
    if (r.method === 'POST') assert.deepEqual(r.headers, {'Content-Type': 'application/json'});
    else assert.equal(r.body, undefined);
  }
  assert.deepEqual(f.requests.filter(r => r.method === 'POST').map(r => JSON.parse(r.body)),
    [{}, {challenge, confirmed: true}, {callId}]);
  assert.doesNotMatch(JSON.stringify(c.snapshot()), /00000000-0000|private-marker|callId|callback|challenge/);
});

test('expired, cancelled, replaced, and malformed preparation cannot authorize a start', async () => {
  const pre = prepared();
  let time = pre.expires - 60_000;
  const f = fixture([ok(ready), ok(pre), ok({...pre, expires: pre.expires + 60_000}),
    ok({...pre, expires: pre.expires + 60_000}), ok({...ready, mode:'acs-test', targetName:'Catalyst app-owned test receiver'}),
    ok({...pre, challenge: undefined})], {now: () => time});
  const {c} = f;
  await c.refresh(); await c.prepare();
  time = pre.expires;
  await c.confirm(true);
  assert.equal(c.snapshot().canPrepare, true);
  await c.prepare(); c.cancel(); await c.confirm(true);
  await c.prepare(); await c.refresh(); await c.confirm(true);
  assert.equal(c.snapshot().receipt.mode, 'acs-test');
  assert.equal(c.snapshot().review, null);
  await c.prepare(); await c.confirm(true);
  assert.equal(c.snapshot().needsStatus, true);
  assert.equal(f.requests.some(r => r.path.endsWith('/start')), false);
});

test('disabled, broken, mismatched and non-owner statuses never expose a usable call control', async () => {
  const other = active('connected');
  for (const k of ['callId', 'deadline', 'connected', 'briefingCompleted', 'disconnected']) delete other[k];
  for (const body of [{enabled:false, state:'disabled'}, {enabled:false, state:'configuration-error'},
    {...ready, targetName:'private-marker'}, {...ready, state:'unknown'}, {...ready, attemptsRemaining:0}, other]) {
    const f = fixture([ok(body)]);
    await f.c.refresh(); await f.c.prepare(); await f.c.confirm(true); await f.c.stop();
    assert.equal(f.requests.length, 1);
    assert.doesNotMatch(JSON.stringify(f.c.snapshot()), /private-marker/);
  }
});

test('stop an owned reservation while start is in flight; late start cannot overwrite a stop receipt', async () => {
  const start = deferred(), stop = deferred();
  const f = fixture([ok(ready), ok(prepared()), start.promise, ok(active('dial-requested')), stop.promise,
    ok(active('stopping-or-unconfirmed'))]);
  const {c} = f;
  await c.refresh(); await c.prepare();
  const starting = c.confirm(true);
  await c.confirm(true); await c.prepare();
  await c.refresh();
  assert.equal(c.snapshot().canStop, true);
  const stopping = c.stop(); await c.stop(); await c.refresh();
  stop.resolve(ok(active('awaiting-disconnect'), 202)); await stopping;
  start.resolve(ok(active('dial-requested'), 202)); await starting;
  assert.equal(c.snapshot().receipt.state, 'awaiting-disconnect');
  assert.equal(c.snapshot().canPrepare, false);
  assert.deepEqual(f.ops().map(x => x[1]), ['status','prepare','start','status','stop','status']);
});

test('lost or invalid acknowledgements never retry; GET can recover only an owner-scoped stop', async () => {
  for (const failure of [() => { throw Error('private-marker'); }, ok({error:'private-marker'}, 403),
    ok({status: active('dial-requested')}, 202), ok(active('dial-requested'), 200)]) {
    const f = fixture([ok(ready), ok(prepared()), failure, ok(active('stopping-or-unconfirmed')),
      () => { throw Error('private-marker'); }, ok(active('create-failed'))]);
    const {c} = f;
    await c.refresh(); await c.prepare(); await c.confirm(true);
    assert.match(c.snapshot().issue, /outcome unconfirmed/);
    await c.confirm(true); await c.prepare(); await c.refresh();
    assert.equal(c.snapshot().canStop, true);
    await c.stop(); await c.refresh();
    assert.equal(c.snapshot().canStop, false);
    assert.doesNotMatch(JSON.stringify(c.snapshot()), /private-marker/);
    assert.deepEqual(f.ops().map(x => x[1]), ['status','prepare','start','status','stop','status']);
  }
});

// Minimal document for exercising the actual global entry point, button handlers and remount.
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; }
  get ownerDocument() { return {createElement: tag => new Element(tag)}; }
  setAttribute(name, val) { this.attributes[name] = val; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  flat() { return [this, ...this.children.flatMap(n => n instanceof Element ? n.flat() : [])]; }
}
test('global mount is read-only; opt-in is fresh; remount recovers status without replay or session links', async () => {
  const context = vm.createContext({setTimeout, clearTimeout});
  vm.runInContext(fs.readFileSync(require.resolve('../public/channel-controls.js'), 'utf8'), context);
  const mount = context.channelControls.mount, root = new Element('section');
  const f = fixture([ok(ready), ok(prepared()), ok(ready), ok(prepared()), ok(active('dial-requested'), 202),
    ok(active('connected', {connected:true}))]);
  const control = text => root.flat().find(n => n.tag === 'button' && n.textContent.startsWith(text));
  const checkbox = () => root.flat().find(n => n.tag === 'input');
  const text = () => root.flat().map(n => n.textContent).join(' ');
  await mount(root, f.api);
  assert.deepEqual(f.ops(), [['GET','status']]);
  assert.match(text(), /Browser voice/); assert.match(text(), /D-ID/); assert.match(text(), /not.*realtime/i);
  assert.equal(root.flat().some(n => n.tag === 'a'), false);
  await control('Prepare').onclick();
  assert.ok(text().includes(review.disclosure) && text().includes(review.briefing));
  const old = control('Confirm');
  assert.equal(old.disabled, true);
  checkbox().checked = true; checkbox().onchange();
  assert.equal(old.disabled, false);
  await mount(root, f.api); await old.onclick();
  await control('Prepare').onclick();
  assert.equal(checkbox().checked, false);
  checkbox().checked = true; checkbox().onchange();
  await control('Confirm').onclick();
  assert.match(text(), /Connection is not confirmed/);
  await mount(root, f.api);
  assert.equal(control('Stop').disabled, false);
  assert.equal(control('Prepare').disabled, true);
  assert.doesNotMatch(text(), /00000000-0000/);
  assert.deepEqual(f.ops().map(x => x[1]), ['status','prepare','status','prepare','start','status']);
});
