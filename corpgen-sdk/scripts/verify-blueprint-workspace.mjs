import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

const requiredFiles = [
  'package.json',
  'tsconfig.base.json',
  'README.md',
  '.github/copilot-instructions.md',
  '.vscode/tasks.json',
  '.vscode/launch.json',
  'docs/microsoft-agent-365-preview-compatibility.md',
  'docs/agent365-devtools-cli-blueprint.md',
  'docs/foundry-cloud-deployment-blueprint.md',
  'docs/production-readiness-roadmap.md',
  'docs/morgan-hosted-first-blueprint.md',
  'docs/implementation-passes.md',
  'docs/original-morgan-coverage.md',
  'docs/morgan-inventory-export.md',
  'docs/debug-support.md',
  'scripts/check-m365-preview.mjs',
  'scripts/collect-foundry-deployment-answers.mjs',
  'scripts/setup-rowen-cloud.mjs',
  'scripts/provision-rowen-foundry.mjs',
  'scripts/deploy-rowen-model.mjs',
  'scripts/setup-role-cloud.mjs',
  'scripts/provision-role-foundry.mjs',
  'scripts/deploy-role-model.mjs',
  'scripts/build-push-rowen-image.mjs',
  'scripts/build-push-role-image.mjs',
  'scripts/prepare-rowen-hosted-agent-definition.mjs',
  'scripts/prepare-role-hosted-agent-definition.mjs',
  'scripts/seed-rowen-eval-artifacts.mjs',
  'scripts/seed-role-eval-artifacts.mjs',
  'scripts/prepare-rowen-foundry-deploy-manifest.mjs',
  'scripts/prepare-role-foundry-deploy-manifest.mjs',
  'scripts/diagnose-rowen-cloud-readiness.mjs',
  'scripts/diagnose-role-cloud-readiness.mjs',
  'scripts/write-clean-container-source.mjs',
  'scripts/verify-generated-output.mjs',
  'examples/coo.blueprint.json',
  'examples/cfo.blueprint.json',
  'examples/ceo.blueprint.json',
  'examples/rowen-ecif-director.blueprint.json',
  'packages/schemas/src/index.ts',
  'packages/schemas/schemas/blueprint.schema.json',
  'packages/schemas/schemas/agent365-blueprint.schema.json',
  'packages/engine/src/blueprint.ts',
  'packages/engine/src/render.ts',
  'packages/engine/src/generatorTemplates.ts',
  'packages/engine/src/writer.ts',
  'packages/engine/src/inventory.ts',
  'packages/engine/src/capabilities.ts',
  'packages/engine/src/artifacts.ts',
  'packages/cli/src/index.ts',
  'packages/wizard/src/App.tsx',
  'packages/wizard-server/src/index.ts',
  'templates/platform/template-pack.json',
  'templates/roles/coo/role-pack.json',
  'templates/roles/cfo-corpgen/role-pack.json',
  'templates/roles/ceo/role-pack.json',
  'templates/integrations/README.md',
  'verification/README.md',
  'verification/end-to-end-review.md',
  'verification/morgan-d-coo-deployment-log.md',
  'verification/rowen-cloud-issues.md',
  'verification/rowen-ecif-director-deployment-log.md'
];

const requiredScripts = [
  'build',
  'typecheck',
  'test',
  'validate',
  'wizard',
  'server',
  'cli',
  'check:m365',
  'configure:foundry',
  'configure:rowen-ecif',
  'configure:rowen-ecif:noninteractive',
  'configure:rowen-ecif:greenfield',
  'configure:coo:greenfield',
  'setup:rowen-cloud',
  'provision:rowen-foundry',
  'deploy:rowen-model',
  'setup:coo-cloud',
  'provision:coo-foundry',
  'deploy:coo-model',
  'diagnose:coo-cloud',
  'build:rowen-image',
  'prepare:rowen-hosted-definition',
  'seed:rowen-evals',
  'prepare:rowen-foundry-deploy',
  'diagnose:morgan-hosted',
  'prepare:morgan-hosted',
  'inventory:morgan',
  'matrix:morgan',
  'readiness:coo',
  'readiness:cfo',
  'readiness:ceo',
  'readiness:rowen-ecif',
  'plan:coo',
  'plan:cfo',
  'plan:ceo',
  'plan:rowen-ecif',
  'generate:coo',
  'generate:cfo',
  'generate:ceo',
  'generate:rowen-ecif',
  'verify:workspace',
  'verify:generated',
  'verify:generated:coo',
  'verify:generated:rowen',
  'diagnose:rowen-cloud',
  'prepare:rowen-source',
  'prepare:rowen-ecif',
  'prepare:coo-clean-container-source',
  'build:coo-image',
  'prepare:coo-hosted-definition',
  'seed:coo-evals',
  'prepare:coo-foundry-deploy',
  'prepare:coo-production',
  'verify:e2e'
];

const requiredCliCommands = [
  'validate',
  'plan',
  'generate',
  'production-readiness',
  'inventory-morgan',
  'matrix',
  'export-morgan-inventory'
];

const requiredServerRoutes = [
  '/api/health',
  '/api/catalog',
  '/api/plan',
  '/api/generate',
  '/api/production-readiness',
  '/api/inventory-morgan',
  '/api/nothing-lost-matrix'
];

const requiredCapabilityIds = [
  'agent-runtime-loop',
  'role-job-contract',
  'http-host-routes',
  'tool-dispatcher',
  'microsoft-iq-command-layer',
  'mcp-graph-workiq',
  'mission-control-operating-system',
  'corpgen-harness',
  'mission-control-ui',
  'cost-value-dashboard',
  'mindmap-starfield',
  'voice-avatar',
  'acs-teams-calling',
  'sub-agent-federation',
  'scheduler-autonomy',
  'storage-persistence',
  'observability-audit',
  'foundry-responses',
  'deployment-proof',
  'agent365-blueprint-governance'
];

const requiredGeneratedPaths = [
  'src/agent.ts',
  'src/persona.ts',
  'src/missionControl.ts',
  'src/tools.ts',
  'src/comms.ts',
  'src/federation.ts',
  'src/scheduler.ts',
  'src/observability.ts',
  'src/security.ts',
  'src/storage.ts',
  'src/valueModel.ts',
  'src/mission-control.html',
  'src/value-dashboard.html',
  'src/voice.html',
  'Dockerfile',
  '.dockerignore',
  '.gitignore',
  '.foundry/agent-metadata.yaml',
  'ToolingManifest.json',
  'agent365.blueprint.json',
  'agent365.sdk.json',
  'a365.config.json',
  'a365.config.template.json',
  'manifest/manifest.json',
  'manifest/agenticUserTemplateManifest.json',
  'src/agent365Sdk.ts',
  'verification/agent365-cli-readiness.mjs',
  'verification/agent365-api-readiness.mjs',
  'verification/agent365-deploy-compat.mjs',
  'docs/agent365-cli-deployment.md',
  'agent.yaml',
  'verification/smoke.mjs'
];

const checks = [];

async function main() {
  const packageJson = await readJson('package.json');
  for (const file of requiredFiles) {
    checks.push({ id: `file:${file}`, ok: await exists(file) });
  }

  for (const script of requiredScripts) {
    checks.push({ id: `script:${script}`, ok: Boolean(packageJson.scripts?.[script]) });
  }

  const cliSource = await readText('packages/cli/src/index.ts');
  for (const command of requiredCliCommands) {
    checks.push({ id: `cli:${command}`, ok: cliSource.includes(`'${command}'`) || cliSource.includes(command) });
  }

  const serverSource = await readText('packages/wizard-server/src/index.ts');
  for (const route of requiredServerRoutes) {
    checks.push({ id: `server:${route}`, ok: serverSource.includes(route) });
  }

  const capabilitiesSource = await readText('packages/engine/src/capabilities.ts');
  for (const capability of requiredCapabilityIds) {
    checks.push({ id: `capability:${capability}`, ok: capabilitiesSource.includes(`'${capability}'`) });
  }

  const generatorSource = await readText('packages/engine/src/generatorTemplates.ts');
  for (const generatedPath of requiredGeneratedPaths) {
    checks.push({ id: `generated:${generatedPath}`, ok: generatorSource.includes(generatedPath) });
  }

  for (const generatedPath of generatedFilesFromCapabilityRows(capabilitiesSource)) {
    checks.push({ id: `capability-generated:${generatedPath}`, ok: generatorSource.includes(generatedPath) });
  }

  const roleBlueprints = [
    { id: 'coo', file: 'examples/coo.blueprint.json', name: 'morgan-d-coo' },
    { id: 'cfo', file: 'examples/cfo.blueprint.json', name: 'morgan-d-cfo' },
    { id: 'ceo', file: 'examples/ceo.blueprint.json', name: 'morgan-d-ceo' },
    { id: 'rowen-ecif', file: 'examples/rowen-ecif-director.blueprint.json', name: 'rowen-ecif-director' }
  ];
  const requiredExampleFeatures = ['mission-control', 'tool-dispatcher', 'scheduler', 'observability', 'storage', 'foundry-responses', 'voice-avatar', 'acs-teams-calling', 'corpgen-harness', 'microsoft-iq', 'beta-starfield', 'agent-federation', 'azure-comms', 'mock-mode'];
  const requiredExampleIntegrations = ['microsoft365AgentsToolkit', 'agent365BlueprintMetadata', 'microsoft365AgentsSdk', 'microsoftAgentsSdk', 'foundry', 'mcp', 'graph', 'voice', 'acsTeamsCalling', 'cosmos', 'applicationInsights', 'azureFunctionsScheduler', 'fabricPowerBi', 'costManagement'];
  for (const roleBlueprint of roleBlueprints) {
    const blueprint = await readJson(roleBlueprint.file);
    checks.push({ id: `example:${roleBlueprint.id}:name`, ok: blueprint.name === roleBlueprint.name });
    for (const feature of requiredExampleFeatures) {
      checks.push({ id: `example:${roleBlueprint.id}:feature:${feature}`, ok: blueprint.features?.includes(feature) });
    }
    for (const integration of requiredExampleIntegrations) {
      checks.push({ id: `example:${roleBlueprint.id}:integration:${integration}`, ok: blueprint.integrations?.[integration] === true });
    }
  }

  const failed = checks.filter((check) => !check.ok);
  console.log(
    JSON.stringify(
      {
        ok: failed.length === 0,
        root,
        checked: checks.length,
        failed: failed.map((check) => check.id)
      },
      null,
      2
    )
  );

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function readText(relativePath) {
  return readFile(path.join(root, relativePath), 'utf8');
}

async function readJson(relativePath) {
  return JSON.parse(await readText(relativePath));
}

function generatedFilesFromCapabilityRows(source) {
  const paths = new Set();
  const matches = source.matchAll(/generatedFiles:\s*\[([^\]]*)\]/g);
  for (const match of matches) {
    const fileMatches = match[1].matchAll(/'([^']+)'/g);
    for (const fileMatch of fileMatches) {
      const value = fileMatch[1];
      if (!value.includes('*')) paths.add(value);
    }
  }
  return Array.from(paths).sort();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
