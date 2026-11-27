'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createCore } = require('..');

const pack = { id: 'library', capabilities: [
  { id: 'loans.read', kind: 'service', connection: 'loans', description: 'Read loan totals' },
  { id: 'titles.review', kind: 'specialist', connection: 'review', description: 'Review availability' },
] };
const manifest = { schemaVersion: 1, id: 'librarian', packIds: ['library'], missions: { report: ['loans.read', 'titles.review'] } };
const ctx = { tenantId: 'library-1', scopeId: 'catalogue', workflowId: 'daily-1' };
const finding = { summary: 'Available on shelf', sources: ['fixture:shelf'] };
function core(bindings) { return createCore({ tenantId: ctx.tenantId, scopeId: ctx.scopeId, manifest, packs: [pack], bindings }); }

test('preflight rejects incomplete plans or wrong scope before the first adapter is called', async () => {
  let calls = 0;
  const c = core({ loans: { capabilityIds: ['loans.read'], execute() { calls++; return finding; } } });
  assert.deepEqual(c.discover('report').map(k => k.id), ['loans.read']);
  await assert.rejects(c.run('report', ctx), /missing authorised binding/);
  await assert.rejects(c.run('report', ctx, ['loans.read', 'mail.send']), /denied/);
  await assert.rejects(c.run('report', { ...ctx, tenantId: 'other' }, ['loans.read']), /denied/);
  await assert.rejects(c.run('report', { ...ctx, scopeId: 'other' }, ['loans.read']), /denied/);
  assert.equal(calls, 0);
  const receipt = await c.run('report', ctx, ['loans.read']);
  assert.equal(calls, 1);
  assert.equal(receipt.findings[0].summary, finding.summary);
  assert.equal(receipt.events[0].kind, 'service-called');
});

test('concurrent questions reuse one specialist only inside a single workflow, then release it', async () => {
  let opens = 0, closes = 0, drain;
  const ids = [], pending = new Promise(resolve => { drain = resolve; });
  const c = core({ review: { capabilityIds: ['titles.review'], execute: assert.fail,
    openSpecialist() {
      opens++;
      return { async execute({ role }) { ids.push(role.id); await pending; return finding; }, close() { closes++; } };
    } } });
  const ask = workflowId => c.run('report', { ...ctx, workflowId }, ['titles.review']);
  const a = ask('first'), b = ask('first'), d = ask('second');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(opens, 2); assert.equal(closes, 0);
  assert.equal(ids[0], ids[1]); assert.notEqual(ids[0], ids[2]);
  drain();
  const receipts = await Promise.all([a, b, d]);
  assert.equal(closes, 2);
  assert.equal(receipts.flatMap(r => r.events).filter(e => e.kind === 'specialist-reused').length, 1);
  await ask('first'); assert.equal(opens, 3); assert.equal(closes, 3);
});

test('an adapter error still releases its specialist; a response with no evidence cannot become a finding', async () => {
  let closed = 0;
  const c = core({ review: { capabilityIds: ['titles.review'], execute: assert.fail,
    openSpecialist: () => ({ execute() { throw new Error('Lookup unavailable'); }, close() { closed++; } }) },
    loans: { capabilityIds: ['loans.read'], execute: () => ({ summary: 'guess', sources: [] }) } });
  await assert.rejects(c.run('report', ctx, ['titles.review']), /Lookup unavailable/);
  assert.equal(closed, 1);
  await assert.rejects(c.run('report', ctx, ['loans.read']), /uncited/);
});
