import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, rm } from 'node:fs/promises';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { app } from '../dist/index.js';

// Drive Express, its JSON parser and route handlers without opening a listening socket.
async function request(url, body) {
  const req = new IncomingMessage(new Socket());
  req.url = url;
  req.method = body ? 'POST' : 'GET';
  if (body) {
    const data = Buffer.from(JSON.stringify(body));
    req.headers = { 'content-type': 'application/json', 'content-length': String(data.length) };
    req.push(data);
  }
  req.push(null);
  const res = new ServerResponse(req);
  return new Promise((resolve, reject) => {
    res.end = data => resolve({ status: res.statusCode, json: JSON.parse(data) });
    app.handle(req, res, reject);
  });
}

test('Studio validates, previews and writes an edited Flux draft without modifying its source', async t => {
  const root = fileURLToPath(new URL('../../../', import.meta.url));
  const outputRoot = path.join(root, '.generated', `test-studio-flux-${randomUUID()}`);
  t.after(() => rm(outputRoot, { recursive: true, force: true }));
  const { json: catalog } = await request('/api/catalog');
  const { blueprintPath } = catalog.examples.find(e => e.id === 'facilities');
  const source = await readFile(path.join(root, blueprintPath), 'utf8');
  const { json: { fluxCore } } = await request('/api/flux-draft', { blueprintPath });
  fluxCore.manifest.id = 'studio-facilities';
  fluxCore.manifest.missions = { review: ['contract-specialist'] };
  const body = { blueprintPath, outputRoot, fluxCore };
  const bad = structuredClone(body);
  bad.fluxCore.manifest.missions.review = ['unapproved'];
  for (const route of ['/api/plan', '/api/generate']) {
    const { json, status } = await request(route, bad);
    assert.equal(status, 400);
    assert.match(json.error, /unknown mission capability/);
  }
  const plan = await request('/api/plan', body);
  const generated = await request('/api/generate', body);
  assert.equal(generated.status, 200);
  assert.equal(plan.json.mode, 'flux-core');
  assert.deepEqual(generated.json.files, plan.json.files);
  assert.deepEqual(JSON.parse(await readFile(path.join(outputRoot, 'domain/manifest.json'))), fluxCore.manifest);
  assert.equal(await readFile(path.join(root, blueprintPath), 'utf8'), source);
  const legacy = await request('/api/plan', { blueprintPath: 'examples/coo.blueprint.json' });
  assert.equal(legacy.json.mode, 'platform');
  assert.ok(legacy.json.files.includes('src/agent.ts'));
  assert.ok(!legacy.json.files.includes('src/run.cjs'));
});
