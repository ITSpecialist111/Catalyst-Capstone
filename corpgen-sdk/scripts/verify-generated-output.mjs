import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

const generatedAgents = [
  { id: 'cfo', dir: '.generated/cfo-agent', blueprintName: 'morgan-d-cfo', roleTitle: 'Digital CFO' },
  { id: 'coo', dir: '.generated/coo-agent', blueprintName: 'morgan-d-coo', roleTitle: 'Digital COO' },
  { id: 'ceo', dir: '.generated/ceo-agent', blueprintName: 'morgan-d-ceo', roleTitle: 'Digital CEO' },
  { id: 'rowen-ecif', dir: '.generated/rowen-ecif-director-agent', blueprintName: 'rowen-ecif-director', roleTitle: 'ECIF Director' }
];

const requestedAgentIds = process.argv.slice(2);

const requiredFiles = [
  'package.json',
  'README.md',
  'tsconfig.json',
  '.env.template',
  'Dockerfile',
  '.dockerignore',
  '.gitignore',
  '.foundry/agent-metadata.yaml',
  '.vscode/tasks.json',
  '.vscode/launch.json',
  'agent.yaml',
  'agent365.blueprint.json',
  'agent365.sdk.json',
  'a365.config.json',
  'a365.config.template.json',
  'ToolingManifest.json',
  'manifest/manifest.json',
  'manifest/agenticUserTemplateManifest.json',
  'scripts/copy-static.cjs',
  'src/agent.ts',
  'src/agent365Sdk.ts',
  'src/persona.ts',
  'src/observability.ts',
  'src/security.ts',
  'src/storage.ts',
  'src/comms.ts',
  'src/tools.ts',
  'src/federation.ts',
  'src/scheduler.ts',
  'src/missionControl.ts',
  'src/valueModel.ts',
  'src/index.ts',
  'src/mission-control.html',
  'src/value-dashboard.html',
  'src/voice.html',
  'verification/smoke.mjs',
  'verification/agent365-cli-readiness.mjs',
  'verification/agent365-api-readiness.mjs',
  'verification/agent365-deploy-compat.mjs',
  'docs/agent365-cli-deployment.md',
  'docs/operating-model.md',
  'templates.lock.json',
  'blueprint.generated.json'
];

const sourceMarkers = {
  'src/index.ts': [
    '/api/health',
    '/api/mission-control',
    '/api/mission-control/costs',
    '/api/mission-control/run-workday',
    '/api/mission-control/mindmap',
    '/api/mission-control/events',
    '/api/mission-control/teams-call/status',
    '/api/voice/status',
    '/api/storage/status',
    '/api/security/status',
    '/api/tools',
    '/api/workiq/status',
    '/api/microsoft-iq',
    '/api/agent365/status',
    '/api/workers',
    '/api/workers/handoff',
    '/api/messages',
    '/api/agent/turn',
    '/responses/health',
    '/responses'
  ],
  'src/agent.ts': ['handleAgentTurn', 'runCorpGenWorkday', 'getLatestPnL', 'synthesizeMicrosoftIQBriefing', 'getAzureCommsStatus'],
  'src/missionControl.ts': [
    'missionJobDescription',
    'runCorpGenWorkday',
    'getStarfieldGraph',
    'synthesizeMicrosoftIQBriefing',
    'getAzureCommsStatus',
    'getWorkerMesh',
    'getStorageStatus',
    'getSecurityStatus',
    'digestDelivery'
  ],
  'src/tools.ts': [
    'getMicrosoftIQCapabilityMap',
    'getWorkIqStatus',
    'queryWorkIQSignals',
    'queryFoundryIQInsights',
    'queryFabricIQFinancials',
    'synthesizeMicrosoftIQBriefing',
    'getMorganIdentity',
    'sendEmail',
    'sendTeamsMessage',
    'createWordDocument',
    'lookupPerson',
    'scheduleAutonomousCallback',
    'listScheduledCallbacks',
    'cancelAutonomousCallback'
  ],
  'src/comms.ts': [
    'getAzureCommsStatus',
    'Set-CsTeamsAcsFederationConfiguration',
    'AZURE_OPENAI_REALTIME_ENDPOINT',
    'AZURE_OPENAI_REALTIME_DEPLOYMENT',
    'audio-live-video-roadmap'
  ],
  'src/security.ts': ['getSecurityStatus', 'scheduledSecretConfigured', 'approvalBoundaries', 'voice-escalation'],
  'src/storage.ts': ['getStorageStatus', 'COSMOS_CONNECTION_STRING', 'MORGAN_MISSION_STATE_FILE', 'memoryFallback'],
  'src/federation.ts': [
    'getWorkerMesh',
    'createWorkerHandoff',
    '"id": "cfo"',
    '"id": "coo"',
    '"id": "ceo"',
    '"id": "cassidy"',
    '"id": "avatar"',
    '"id": "ai-kanban"'
  ],
  'src/scheduler.ts': ['scheduleAutonomousCallback', 'listScheduledCallbacks', 'cancelAutonomousCallback', 'scheduledCallbacks'],
  'src/observability.ts': ['recordAgentEvent', 'getRecentAgentEvents', 'mission.workday', 'teams.call', 'voice.session'],
  'src/mission-control.html': ['Run CorpGen Workday', 'Beta Starfield', 'fetch(\'/api/mission-control\')'],
  'src/valueModel.ts': ['getGeneratedCostDashboard', 'monthlyPlatformCost', 'monthlyHoursRecovered', 'netMonthlyValue'],
  'src/value-dashboard.html': ['Value Dashboard', '/api/mission-control/costs'],
  'src/voice.html': ['Voice Readiness', '/api/voice/status'],
  'src/agent365Sdk.ts': ['getAgent365SdkStatus', '@microsoft/opentelemetry', '@microsoft/agents-a365-observability', '/api/messages'],
  'verification/smoke.mjs': ['handleAgentTurn', 'runCorpGenWorkday', 'getWorkIqStatus', 'getAzureCommsStatus', 'getWorkerMesh', 'getGeneratedCostDashboard', 'getAgent365SdkStatus'],
  'verification/agent365-cli-readiness.mjs': ['a365', 'agent365:setup:dry-run', 'agent365:update-endpoint', 'manifest/manifest.json', 'ToolingManifest.json', 'apiBasedAiCoworker'],
  'verification/agent365-api-readiness.mjs': ['--m365', 'messagingEndpoint', 'API Based', '--require-live-endpoint'],
  'verification/agent365-deploy-compat.mjs': ['a365', 'deployCommandAvailable', 'not-available-in-installed-a365-cli'],
  'ToolingManifest.json': ['mcpServerName', 'mcpServerUniqueName', 'mcp_MailTools', 'mcp_TeamsServer', 'mcp_SharePointRemoteServer', 'mcp_KnowledgeTools'],
  'agent365.blueprint.json': ['corpgen-workday', 'microsoft-iq', 'workiq-mcp', 'azure-comms-readiness', 'worker-mesh', 'Microsoft.Agents.A365.DevTools.Cli', '@microsoft/opentelemetry'],
  'agent365.sdk.json': ['Microsoft.Agents.A365.DevTools.Cli', 'a365 setup all --m365', '@microsoft/agents-a365-observability', '/api/messages', 'agent365-deploy-compat.mjs', 'blueprintConfigurationUrlTemplate', 'apiBasedAiCoworker'],
  'a365.config.json': ['deploymentProjectPath', 'agentBlueprintDisplayName', 'messagingEndpoint', 'authMode', 'aiTeammate'],
  'a365.config.template.json': ['deploymentProjectPath', 'agentBlueprintDisplayName', 'messagingEndpoint', 'authMode'],
  'manifest/manifest.json': ['agenticUserTemplates', 'manifestVersion', 'devPreview'],
  'docs/agent365-cli-deployment.md': ['a365 setup all --m365', 'a365 publish', 'a365 deploy', 'Agent365 DevTools', 'Teams Developer Portal', 'API Based'],
  'agent.yaml': ['responses/v1', 'AZURE_OPENAI_REALTIME_ENDPOINT', 'MCP_PLATFORM_ENDPOINT', 'ACS_CONNECTION_STRING'],
  '.foundry/agent-metadata.yaml': ['defaultEnvironment', 'projectEndpoint', 'agentName', 'testCases', 'corpgen-workday-smoke'],
  'Dockerfile': ['npm run build', 'npm install --omit=dev', 'EXPOSE 8088', 'CMD ["npm", "start"]']
};

const checks = [];

async function main() {
  const agentsToVerify = requestedAgentIds.length
    ? generatedAgents.filter((agent) => requestedAgentIds.includes(agent.id))
    : generatedAgents;

  const unknownAgentIds = requestedAgentIds.filter((id) => !generatedAgents.some((agent) => agent.id === id));
  for (const id of unknownAgentIds) {
    checks.push({ id: `agent:${id}:known`, ok: false });
  }

  for (const agent of agentsToVerify) {
    await verifyAgent(agent);
  }

  const failed = checks.filter((check) => !check.ok);
  console.log(
    JSON.stringify(
      {
        ok: failed.length === 0,
        root,
        requestedAgentIds,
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

async function verifyAgent(agent) {
  for (const file of requiredFiles) {
    checks.push({ id: `${agent.id}:file:${file}`, ok: await exists(path.join(agent.dir, file)) });
  }

  const packageJson = await readJson(path.join(agent.dir, 'package.json'));
  checks.push({ id: `${agent.id}:package:name`, ok: packageJson.name === agent.blueprintName });
  checks.push({ id: `${agent.id}:package:verify`, ok: packageJson.scripts?.verify === 'npm run build && node verification/smoke.mjs' });
  checks.push({ id: `${agent.id}:package:m365`, ok: Boolean(packageJson.scripts?.['m365:doctor'] && packageJson.scripts?.['m365:validate']) });
  checks.push({ id: `${agent.id}:package:agent365-scripts`, ok: Boolean(packageJson.scripts?.['agent365:verify'] && packageJson.scripts?.['agent365:verify:api'] && packageJson.scripts?.['agent365:verify:api:production'] && packageJson.scripts?.['agent365:setup:dry-run'] && packageJson.scripts?.['agent365:setup'] && packageJson.scripts?.['agent365:update-endpoint'] && packageJson.scripts?.['agent365:publish'] && packageJson.scripts?.['agent365:deploy']) });
  checks.push({ id: `${agent.id}:package:agent365-sdk`, ok: Boolean(packageJson.dependencies?.['@microsoft/opentelemetry'] && packageJson.dependencies?.['@microsoft/agents-a365-observability'] && packageJson.dependencies?.['@microsoft/agents-a365-runtime'] && packageJson.dependencies?.['@microsoft/agents-a365-observability-hosting']) });

  const generated = await readJson(path.join(agent.dir, 'blueprint.generated.json'));
  checks.push({ id: `${agent.id}:generated:blueprint-name`, ok: generated.blueprint?.name === agent.blueprintName });
  for (const file of requiredFiles.filter((file) => !file.startsWith('templates.') && file !== 'blueprint.generated.json')) {
    checks.push({ id: `${agent.id}:generated:file-list:${file}`, ok: generated.files?.includes(file) });
  }

  const agent365 = await readJson(path.join(agent.dir, 'agent365.blueprint.json'));
  checks.push({ id: `${agent.id}:agent365:role`, ok: agent365.role === agent.roleTitle });
  checks.push({ id: `${agent.id}:agent365:mcp-count`, ok: Array.isArray(agent365.workIqToolAccess) && agent365.workIqToolAccess.length >= 10 });

  for (const [file, markers] of Object.entries(sourceMarkers)) {
    const text = await readText(path.join(agent.dir, file));
    for (const marker of markers) {
      checks.push({ id: `${agent.id}:marker:${file}:${marker}`, ok: text.includes(marker) });
    }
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

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
