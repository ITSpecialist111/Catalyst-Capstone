import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createGenerationPlan, validateBlueprint } from '../dist/index.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const cli = path.join(root, 'packages/cli/dist/index.js');
const example = path.join(root, 'examples/facilities.blueprint.json');
const blueprint = JSON.parse(await readFile(example, 'utf8'));

function node(cwd, ...args) {
  const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', env: { ...process.env, NODE_PATH: '' } });
  if (result.error) throw result.error;
  return result;
}

test('Factory validates closed Flux definitions for validation and planning', () => {
  for (const mutate of [
    b => { b.fluxCore = null; },
    b => { b.fluxCore.bindings = {}; },
    b => { b.fluxCore.manifest.missions.brief.push('vendor-contact'); },
    b => { b.fluxCore.packs[0].capabilities[0].kind = 'command'; },
    b => { b.fluxCore.packs[0].capabilities[0].execute = 'not data'; },
    b => { b.fluxCore.packs.push({ id: 'unselected', capabilities: [] }); }
  ]) {
    const b = structuredClone(blueprint);
    mutate(b);
    assert.throws(() => validateBlueprint(b));
    assert.throws(() => createGenerationPlan(b));
  }
});

test('Flux descriptions are data; unrelated domains do not acquire fixture bindings', () => {
  const b = structuredClone(blueprint);
  b.fluxCore = {
    manifest: { schemaVersion: 1, id: 'library', packIds: ['loans'], missions: { status: ['overdue'] } },
    packs: [{ id: 'loans', capabilities: [{
      id: 'overdue', kind: 'service', connection: 'library-database',
      description: "What is overdue? ` ${process.exit(1)} </script>\n'\""
    }] }]
  };
  const { files } = createGenerationPlan(b);
  const file = p => files.find(f => f.path === p)?.content;
  assert.deepEqual(JSON.parse(file('domain/packs.json')), b.fluxCore.packs);
  assert.doesNotMatch(files.filter(f => f.path.endsWith('.cjs')).map(f => f.content).join('\n'), /library-database|process\.exit\(1\)/);
  assert.equal(file('operator/facilities.json'), undefined);
  assert.match(file('operator/bindings.cjs'), /bindings: \{\}/);
});

test('CLI generates a relocatable Facilities core with byte-identical runtime and no ambient grants', async t => {
  const scratch = path.join(root, '.generated', `test-flux-${randomUUID()}`);
  const original = path.join(scratch, 'new');
  const output = path.join(scratch, 'copy');
  await mkdir(scratch, { recursive: true });
  t.after(() => rm(scratch, { recursive: true, force: true }));
  const generated = node(root, cli, 'generate', example, original);
  assert.equal(generated.status, 0, generated.stderr);
  await rename(original, output);
  assert.deepEqual((await readdir(output)).sort(), ['README.md', 'domain', 'operator', 'src', 'templates.lock.json', 'vendor']);
  const vendor = path.join(output, 'vendor/flux-runtime');
  assert.deepEqual((await readdir(vendor)).sort(), ['index.cjs', 'index.d.ts', 'package.json']);
  for (const name of await readdir(vendor)) {
    assert.deepEqual(await readFile(path.join(vendor, name)), await readFile(path.join(root, 'packages/flux-runtime', name)));
  }
  const run = (...args) => node(output, 'src/run.cjs', ...args);
  const brief = run('brief', 'fixture-1');
  assert.equal(brief.status, 0, brief.stderr);
  const { coreId, workflowId, runtimeVersion, findings, events } = JSON.parse(brief.stdout);
  assert.equal(coreId, 'facilities');
  assert.equal(workflowId, 'fixture-1');
  assert.equal(runtimeVersion, JSON.parse(await readFile(path.join(vendor, 'package.json'))).version);
  assert.deepEqual(findings.map(f => f.capabilityId), ['work-orders', 'contract-specialist']);
  for (const { summary, sources } of findings) {
    const [file, field] = sources[0].split('#/');
    assert.equal(JSON.parse(await readFile(path.join(output, file)))[field], summary);
  }
  assert.ok(events.some(e => e.kind === 'specialist-released' && e.capabilityId === 'contract-specialist'));

  // Trap every adapter invocation, including any erroneously run before a denied last step.
  const operatorFile = path.join(output, 'operator/bindings.cjs');
  await writeFile(operatorFile, `\nfor (const b of Object.values(module.exports.bindings)) b.execute = async () => { throw Error('adapter invoked'); };\n`, { flag: 'a' });
  for (const [args, denial] of [
    [['vendor-contact', 'fixture-2'], /unknown mission: vendor-contact/i],
    [['brief', 'fixture-3', 'work-orders', 'vendor-contact'], /capability denied: vendor-contact/i]
  ]) {
    const denied = run(...args);
    assert.equal(denied.status, 1);
    assert.equal(denied.stdout, '');
    assert.match(denied.stderr, denial);
  }
  assert.match(node(root, cli, 'generate', example, output).stderr, /new or empty folder/);
  assert.match(await readFile(operatorFile, 'utf8'), /adapter invoked/);
});
