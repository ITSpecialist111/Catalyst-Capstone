'use strict';
const { createCore } = require('../vendor/flux-runtime');
const manifest = require('../domain/manifest.json');
const packs = require('../domain/packs.json');
const { tenantId, scopeId, bindings } = require('../operator/bindings.cjs');

async function main([missionId, workflowId, ...capabilities]) {
  if (!missionId || !workflowId) throw new Error('Usage: node src/run.cjs <missionId> <workflowId> [capabilityId ...]');
  const core = createCore({ manifest, packs, bindings, tenantId, scopeId });
  const result = await core.run(missionId, { workflowId, tenantId, scopeId }, capabilities.length ? capabilities : undefined);
  console.log(JSON.stringify(result, null, 2));
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
