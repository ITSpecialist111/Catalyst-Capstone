import type { BlueprintDefinition, SupportedFeatureId, SupportedIntegrationId } from '@morgan-blueprint/schemas';
import { estimateBlueprintCost } from './costEstimate.js';
import type { GeneratedFile } from './types.js';

interface TemplateRoleContract {
  id: string;
  title: string;
  domain: string;
  personaSummary: string;
  mandate: string;
  autonomyPrinciples: string[];
  escalationRules: string[];
  successMeasures: string[];
}

const defaultAutonomyPrinciples = [
  'Choose the next best task from cadence, risk, dependencies, memory, and available tools.',
  'Use tools before making operational or financial claims.',
  'Record meaningful work so Mission Control and end-of-day proof stay current.',
  'Escalate material risks with evidence and options.',
  'Label deterministic demo data clearly until live tenant sources are connected.'
];

const defaultEscalationRules = [
  'Request human approval before external stakeholder communications or urgent calls.',
  'Escalate blocked work when a required source or owner is unavailable.',
  'Use Teams voice escalation only when Azure Communication Services and federation are configured.',
  'Never treat unverifiable demo data as production fact.'
];

const workIqServers = [
  ['mcp_MailTools', 'McpServers.Mail.All'],
  ['mcp_TeamsServer', 'McpServers.Teams.All'],
  ['mcp_SharePointRemoteServer', 'McpServers.SharePoint.All'],
  ['mcp_SharePointListsTools', 'McpServers.SharepointLists.All'],
  ['mcp_ODSPRemoteServer', 'McpServers.OneDriveSharepoint.All'],
  ['mcp_OneDriveRemoteServer', 'McpServers.OneDrive.All'],
  ['mcp_ExcelServer', 'McpServers.Excel.All'],
  ['mcp_WordServer', 'McpServers.Word.All'],
  ['mcp_CalendarTools', 'McpServers.Calendar.All'],
  ['mcp_PlannerServer', 'McpServers.Planner.All'],
  ['mcp_KnowledgeTools', 'McpServers.Knowledge.All'],
  ['mcp_PeopleTools', 'McpServers.People.All']
].map(([name, scope]) => ({
  name,
  url: `https://<mcp-platform-endpoint>/agents/servers/${name}`,
  scope,
  audience: '<mcp-platform-audience>'
}));

function asSource(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function hasFeature(blueprint: BlueprintDefinition, feature: SupportedFeatureId): boolean {
  return blueprint.features.includes(feature);
}

function integrationEnabled(blueprint: BlueprintDefinition, integration: SupportedIntegrationId): boolean {
  return blueprint.integrations[integration] === true;
}

function roleContract(blueprint: BlueprintDefinition): TemplateRoleContract {
  return {
    id: blueprint.role.id,
    title: blueprint.role.title,
    domain: blueprint.role.domain,
    personaSummary: blueprint.role.personaSummary,
    mandate:
      blueprint.role.mandate ||
      `Operate as ${blueprint.role.title}: maintain an auditable work rhythm, produce evidence, coordinate stakeholders, and escalate material risk.`,
    autonomyPrinciples: blueprint.role.autonomyPrinciples?.length ? blueprint.role.autonomyPrinciples : defaultAutonomyPrinciples,
    escalationRules: blueprint.role.escalationRules?.length ? blueprint.role.escalationRules : defaultEscalationRules,
    successMeasures: blueprint.role.successMeasures?.length
      ? blueprint.role.successMeasures
      : ['Operating cadence maintained', 'Evidence captured', 'Risks escalated', 'Stakeholder-ready narrative produced']
  };
}

function featureFlags(blueprint: BlueprintDefinition): Record<string, boolean> {
  return {
    missionControl: hasFeature(blueprint, 'mission-control'),
    toolDispatcher: hasFeature(blueprint, 'tool-dispatcher'),
    scheduler: hasFeature(blueprint, 'scheduler'),
    observability: hasFeature(blueprint, 'observability'),
    storage: hasFeature(blueprint, 'storage'),
    foundryResponses: hasFeature(blueprint, 'foundry-responses'),
    voiceAvatar: hasFeature(blueprint, 'voice-avatar'),
    acsTeamsCalling: hasFeature(blueprint, 'acs-teams-calling'),
    corpGenHarness: hasFeature(blueprint, 'corpgen-harness'),
    microsoftIq: hasFeature(blueprint, 'microsoft-iq'),
    betaStarfield: hasFeature(blueprint, 'beta-starfield'),
    agentFederation: hasFeature(blueprint, 'agent-federation'),
    azureComms: hasFeature(blueprint, 'azure-comms'),
    mockMode: hasFeature(blueprint, 'mock-mode')
  };
}

function integrationFlags(blueprint: BlueprintDefinition): Record<string, boolean> {
  return {
    microsoft365AgentsToolkit: integrationEnabled(blueprint, 'microsoft365AgentsToolkit'),
    agent365BlueprintMetadata: integrationEnabled(blueprint, 'agent365BlueprintMetadata'),
    microsoftAgentFramework: integrationEnabled(blueprint, 'microsoftAgentFramework'),
    microsoft365AgentsSdk: integrationEnabled(blueprint, 'microsoft365AgentsSdk'),
    microsoftAgentsSdk: integrationEnabled(blueprint, 'microsoftAgentsSdk'),
    foundry: integrationEnabled(blueprint, 'foundry'),
    mcp: integrationEnabled(blueprint, 'mcp'),
    graph: integrationEnabled(blueprint, 'graph'),
    voice: integrationEnabled(blueprint, 'voice'),
    acsTeamsCalling: integrationEnabled(blueprint, 'acsTeamsCalling'),
    cosmos: integrationEnabled(blueprint, 'cosmos'),
    applicationInsights: integrationEnabled(blueprint, 'applicationInsights'),
    azureFunctionsScheduler: integrationEnabled(blueprint, 'azureFunctionsScheduler'),
    fabricPowerBi: integrationEnabled(blueprint, 'fabricPowerBi'),
    costManagement: integrationEnabled(blueprint, 'costManagement')
  };
}

function generatedWorkerMesh(primaryRole: TemplateRoleContract): TemplateRoleContract[] {
  const defaults: TemplateRoleContract[] = [
    {
      id: 'cfo',
      title: 'Digital CFO',
      domain: 'Finance',
      personaSummary: 'Protects financial clarity, executive evidence, forecast discipline, and risk escalation.',
      mandate: 'Run CFO-grade financial operating loops with evidence, governance, and stakeholder-ready narratives.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Financial insight delivered', 'Digest produced', 'Audit evidence captured', 'Risks escalated']
    },
    {
      id: 'coo',
      title: 'Digital COO',
      domain: 'Operations',
      personaSummary: 'Runs operating cadence, execution risk, delivery governance, and cross-functional follow-through.',
      mandate: 'Create operating clarity, unblock execution, and maintain an auditable rhythm of work across the business.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Risks detected early', 'Blocked work unblocked', 'Operating cadence maintained']
    },
    {
      id: 'ceo',
      title: 'Digital CEO',
      domain: 'Executive Leadership',
      personaSummary: 'Synthesizes company direction, strategic trade-offs, investor narrative, and leadership cadence.',
      mandate: 'Maintain strategic alignment, decision clarity, and executive communications across the worker mesh.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Strategic narrative maintained', 'Leadership risks surfaced', 'Decision evidence prepared']
    },
    {
      id: 'cassidy',
      title: 'Digital Chief of Staff',
      domain: 'Operations Coordination',
      personaSummary: 'Coordinates CorpGen planning, operating loops, and escalation paths.',
      mandate: 'Support cross-functional planning, dependency management, and operations handoff.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Dependencies tracked', 'Escalations prepared', 'Operating handoffs clean']
    },
    {
      id: 'avatar',
      title: 'Avatar Experience Agent',
      domain: 'Voice and Presence',
      personaSummary: 'Provides visible spoken presence, voice readiness, and customer demonstration flow.',
      mandate: 'Surface voice/avatar readiness and presentation state for the worker mesh.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Voice readiness visible', 'Presentation state clear', 'Customer demo evidence surfaced']
    },
    {
      id: 'ai-kanban',
      title: 'AI Kanban Agent',
      domain: 'Task Intelligence',
      personaSummary: 'Summarizes mission boards, workload context, completion prediction, and delivery tracking.',
      mandate: 'Maintain task-board intelligence and completion-risk evidence for operating cadence.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Task context current', 'Completion risks surfaced', 'Board evidence generated']
    },
    {
      id: 'research',
      title: 'Research Agent',
      domain: 'External and Internal Research',
      personaSummary: 'Handles isolated research and evidence gathering for high-context work.',
      mandate: 'Prepare bounded research packets with source and confidence notes.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Research bounded', 'Sources cited', 'Decision evidence improved']
    },
    {
      id: 'market-signals',
      title: 'Market Signals Agent',
      domain: 'Market Intelligence',
      personaSummary: 'Tracks market, macro, and competitor signals for operating decisions.',
      mandate: 'Provide market context for finance, strategy, and executive trade-offs.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Market signals summarized', 'Risks contextualized', 'Decision timing improved']
    },
    {
      id: 'hr-analytics',
      title: 'HR Analytics Agent',
      domain: 'People Analytics',
      personaSummary: 'Connects headcount, capacity, and cost signals to operating decisions.',
      mandate: 'Surface people and capacity evidence for finance and operations planning.',
      autonomyPrinciples: defaultAutonomyPrinciples,
      escalationRules: defaultEscalationRules,
      successMeasures: ['Headcount evidence visible', 'Capacity risks surfaced', 'People-cost context connected']
    }
  ];
  const byId = new Map(defaults.map((role) => [role.id, role]));
  byId.set(primaryRole.id, primaryRole);
  return Array.from(byId.values());
}

function generatedPackageJson(blueprint: BlueprintDefinition): string {
  return `${asSource({
    name: blueprint.name,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      build: 'tsc -p tsconfig.json && node scripts/copy-static.cjs',
      start: 'node dist/index.js',
      dev: 'npm run build && node dist/index.js',
      verify: 'npm run build && node verification/smoke.mjs',
      'm365:doctor': 'npx @microsoft/m365agentstoolkit-cli@1.1.10 doctor',
      'm365:validate': 'npx @microsoft/m365agentstoolkit-cli@1.1.10 validate',
      'm365:package': 'npx @microsoft/m365agentstoolkit-cli@1.1.10 package',
      'm365:preview': 'npx @microsoft/m365agentstoolkit-cli@1.1.10 preview',
      'agent365:verify': 'node verification/agent365-cli-readiness.mjs',
      'agent365:verify:api': 'node verification/agent365-api-readiness.mjs --allow-placeholder',
      'agent365:verify:api:production': 'node verification/agent365-api-readiness.mjs --require-live-endpoint',
      'agent365:setup:dry-run': 'node verification/agent365-api-readiness.mjs --require-live-endpoint && a365 setup all --m365 --dry-run',
      'agent365:setup': 'node verification/agent365-api-readiness.mjs --require-live-endpoint && a365 setup all --m365',
      'agent365:update-endpoint': 'a365 setup blueprint --update-endpoint',
      'agent365:publish': 'a365 publish',
      'agent365:deploy': 'node verification/agent365-deploy-compat.mjs',
      'agent365:deploy:app': 'node verification/agent365-deploy-compat.mjs app',
      'agent365:deploy:mcp': 'node verification/agent365-deploy-compat.mjs mcp',
      'framework:verify': 'node verification/agent-framework-readiness.mjs'
    },
    dependencies: {
      express: '^5.1.0',
      '@microsoft/agents-hosting': '1.4.2',
      '@microsoft/opentelemetry': '1.0.1',
      '@microsoft/agents-a365-observability': '1.0.0',
      '@microsoft/agents-a365-runtime': '1.0.0',
      '@microsoft/agents-a365-observability-hosting': '1.0.0'
    },
    devDependencies: {
      '@types/express': '^5.0.0',
      '@types/node': '^22.15.0',
      typescript: '^5.9.0'
    }
  })}
`;
}

function generatedReadme(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `# ${blueprint.displayName}

${blueprint.description}

Role: ${role.title}

${role.personaSummary}

This repository was generated by Morgan Agent Blueprint. It includes a deterministic local operating loop plus readiness contracts for Microsoft Agent Framework, Microsoft 365 Agents Toolkit, Agent 365 governance, MCP/WorkIQ, Microsoft Graph fallback, Azure Communication Services Teams calling, Foundry Responses hosting, Mission Control, Beta Starfield, Microsoft IQ, and multi-worker federation.

## Local Verification

~~~bash
npm install
npm run verify
~~~

## Main Endpoints

- GET /api/health
- GET /api/mission-control
- GET /api/mission-control/costs
- POST /api/mission-control/run-workday
- GET /api/mission-control/mindmap
- GET /api/mission-control/events
- GET /api/mission-control/teams-call/status
- GET /api/voice/status
- GET /api/storage/status
- GET /api/security/status
- GET /api/tools
- GET /api/workiq/status
- GET /api/microsoft-iq
- GET /api/agent365/status
- POST /api/agent/turn
- POST /api/messages
- POST /responses

## Preview Tooling

Microsoft Agent 365 and Microsoft 365 Agents Toolkit are preview-moving surfaces. Re-run Toolkit validation before packaging or deploying.

~~~bash
npm run m365:doctor
npm run m365:validate
npm run m365:package
~~~

## Agent 365 CLI Path

This generated repo includes Agent365 DevTools CLI artifacts for blueprint registration, manifest publishing, app deployment, MCP permissions, and SDK observability package declarations.

~~~bash
npm run agent365:verify
npm run agent365:setup:dry-run
npm run agent365:setup
npm run agent365:publish
npm run agent365:deploy
~~~

Run the dry-run first and record \`a365 setup all\`, \`a365 publish\`, and \`a365 deploy\` output before claiming Agent 365 production deployment.

## Microsoft Agent Framework

The generated TypeScript host uses Microsoft 365 Agents SDK and Agent 365 SDK packages for the API Based AI coworker endpoint. Microsoft Agent Framework is emitted as a first-class production handoff contract in \`agent-framework.manifest.json\` and \`docs/microsoft-agent-framework.md\` because the current Framework SDK surfaces are .NET and Python. Use \`npm run framework:verify\` to verify that contract before choosing whether production orchestration remains in TypeScript or moves to a .NET/Python Agent Framework runtime.

Before requesting a Teams instance, confirm Microsoft Agent 365 Frontier is enabled for the tenant and that the agent user can receive the Microsoft 365 service licenses it needs. Common licenses include Microsoft 365 E5 or equivalent, Teams Enterprise, and Microsoft 365 Copilot where Copilot features are used.

## Production Switches

The generated repo is safe in mock mode until tenant resources are configured. Fill only the environment variables you actually use. Do not rename variables without updating the code that reads them.
${blueprint.ephemeralWorkers ? `
## Governed Ephemeral Workers

\`src/ephemeralWorkerContract.ts\` and \`.foundry/ephemeral-worker-plan.json\` describe a bounded, read-only ACA Jobs worker handoff. They are planning and data contracts only: an operator-owned Morgan control plane resolves approved capability IDs to implementations and unknown IDs fail closed. Flux Ledger selection is operator-owned and evidence-driven; prompts and agents cannot choose models, endpoints, prices, identities, or permissions. They do not provision ACA Jobs, identities, RBAC, secrets, or endpoints, and remain separate from Agent 365 blueprint instances and Foundry hosted containers.

The optional shared consultation policy is disabled unless explicitly declared by the operator. Its generated metadata is declarative planning only—not an executable capability or runtime enforcement; Morgan Flux owns runtime enforcement, and caller-supplied permissions are not accepted.
` : ''}
`;
}

function generatedTsConfig(): string {
  return `${asSource({
    compilerOptions: {
      target: 'ES2022',
      module: 'NodeNext',
      moduleResolution: 'NodeNext',
      strict: true,
      esModuleInterop: true,
      outDir: 'dist',
      rootDir: 'src',
      skipLibCheck: true
    },
    include: ['src/**/*.ts']
  })}
`;
}

function generatedEnvTemplate(): string {
  return `PORT=8088
HOST=0.0.0.0
M365_AGENT_BLUEPRINT_MODE=mock
FOUNDRY_PROJECT_ENDPOINT=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_DEPLOYMENT=
AZURE_OPENAI_REALTIME_ENDPOINT=
AZURE_OPENAI_REALTIME_DEPLOYMENT=
MCP_PLATFORM_ENDPOINT=
MCP_AUTH_TOKEN=
MicrosoftAppTenantId=
MicrosoftAppId=
MicrosoftAppPassword=
AGENTIC_ORCHESTRATOR_NAME=
AGENTIC_USER_UPN=
MORGAN_GRAPH_TENANT_ID=
MORGAN_GRAPH_CLIENT_ID=
MORGAN_GRAPH_CLIENT_SECRET=
MORGAN_GRAPH_SENDMAIL_USER=
ACS_CONNECTION_STRING=
ACS_SOURCE_USER_ID=
ACS_TEAMS_FEDERATION_RESOURCE_ID=
BASE_URL=
PUBLIC_HOSTNAME=
SPEECH_REGION=
SPEECH_RESOURCE_ID=
SPEECH_RESOURCE_KEY=
APPLICATIONINSIGHTS_CONNECTION_STRING=
ENABLE_A365_OBSERVABILITY_EXPORTER=false
AGENT365_AUTH_MODE=both
AGENT365_USE_S2S_ENDPOINT=true
AGENT365_AGENT_ID=
AGENT365_TENANT_ID=
agent365Observability__sponsorUserId=
agent365Observability__sponsorUserName=
agent365Observability__sponsorUserEmail=
COSMOS_CONNECTION_STRING=
FABRIC_WORKSPACE_ID=
FABRIC_SEMANTIC_MODEL_ID=
POWERBI_SEMANTIC_MODEL_ID=
SCHEDULED_SECRET=
`;
}

function generatedDockerfile(): string {
  return `FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8088
ENV HOST=0.0.0.0
COPY --from=build /app/package*.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/agent.yaml ./agent.yaml
COPY --from=build /app/agent365.blueprint.json ./agent365.blueprint.json
COPY --from=build /app/agent365.sdk.json ./agent365.sdk.json
COPY --from=build /app/a365.config.template.json ./a365.config.template.json
COPY --from=build /app/ToolingManifest.json ./ToolingManifest.json
COPY --from=build /app/manifest ./manifest
EXPOSE 8088
CMD ["npm", "start"]
`;
}

function generatedDockerIgnore(): string {
  return `node_modules
dist
.generated
.env
.env.*
!.env.template
a365.generated.config.json
*.log
`;
}

function generatedGitIgnore(): string {
  return `node_modules
dist
.env
.env.*
!.env.template
*.log
`;
}

function generatedFoundryMetadata(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `schemaVersion: 1
defaultEnvironment: local
agent:
  name: ${blueprint.name}
  displayName: ${blueprint.displayName}
  type: hosted
  role: ${role.title}
  protocols:
    - responses/v1
environments:
  local:
    deploymentType: hosted
    projectEndpoint: <FOUNDRY_PROJECT_ENDPOINT>
    agentName: ${blueprint.name}
    azureContainerRegistry: <AZURE_CONTAINER_REGISTRY_NAME>
    image: <ACR_LOGIN_SERVER>/${blueprint.name}:local
    port: 8088
    containerProtocolVersions:
      - protocol: responses
        version: 1.0.0
    testCases:
      - name: corpgen-workday-smoke
        input: Run the CorpGen workday proof and summarize Microsoft IQ, WorkIQ, Azure comms, Starfield, and worker mesh readiness.
        expected: Response includes a workday proof, digest status, and generated readiness evidence.
`;
}

function generatedCopyStaticScript(): string {
  return `const fs = require('fs');
const path = require('path');

const files = ['src/mission-control.html', 'src/value-dashboard.html', 'src/voice.html'];
for (const file of files) {
  const target = path.join('dist', path.basename(file));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(file, target);
}
console.log('Copied static Mission Control assets.');
`;
}

function generatedVscodeTasks(): string {
  return `${asSource({
    version: '2.0.0',
    tasks: [
      { label: 'install generated dependencies', type: 'shell', command: 'npm install', group: 'build', problemMatcher: [] },
      { label: 'build generated agent', type: 'shell', command: 'npm run build', dependsOn: 'install generated dependencies', group: { kind: 'build', isDefault: true }, problemMatcher: '$tsc' },
      { label: 'verify generated agent', type: 'shell', command: 'npm run verify', dependsOn: 'install generated dependencies', group: 'test', problemMatcher: [] },
      { label: 'verify Agent 365 CLI artifacts', type: 'shell', command: 'npm run agent365:verify', dependsOn: 'install generated dependencies', group: 'test', problemMatcher: [] },
      { label: 'Agent 365 setup dry-run', type: 'shell', command: 'npm run agent365:setup:dry-run', dependsOn: 'verify Agent 365 CLI artifacts', group: 'test', problemMatcher: [] },
      { label: 'm365 toolkit doctor', type: 'shell', command: 'npm run m365:doctor', dependsOn: 'install generated dependencies', group: 'test', problemMatcher: [] },
      { label: 'm365 toolkit validate', type: 'shell', command: 'npm run m365:validate', dependsOn: 'install generated dependencies', group: 'test', problemMatcher: [] }
    ]
  })}
`;
}

function generatedVscodeLaunch(): string {
  return `${asSource({
    version: '0.2.0',
    configurations: [
      {
        name: 'Debug Generated Agent',
        type: 'node',
        request: 'launch',
        program: '${workspaceFolder}/dist/index.js',
        cwd: '${workspaceFolder}',
        preLaunchTask: 'build generated agent',
        console: 'integratedTerminal',
        env: { PORT: '8088', HOST: '0.0.0.0', M365_AGENT_BLUEPRINT_MODE: 'mock' }
      },
      {
        name: 'Debug Generated Responses Smoke',
        type: 'node',
        request: 'launch',
        program: '${workspaceFolder}/verification/smoke.mjs',
        cwd: '${workspaceFolder}',
        preLaunchTask: 'build generated agent',
        console: 'integratedTerminal',
        env: { PORT: '8088', HOST: '0.0.0.0', M365_AGENT_BLUEPRINT_MODE: 'mock' }
      }
    ]
  })}
`;
}

function generatedAgentYaml(blueprint: BlueprintDefinition): string {
  return `name: ${blueprint.name}
description: ${blueprint.description}
template:
  kind: hosted
  protocols:
    - responses/v1
  environment_variables:
    - PORT
    - HOST
    - AGENT_NAME
    - AGENT_ROLE
    - FOUNDRY_PROJECT_ENDPOINT
    - AZURE_OPENAI_ENDPOINT
    - AZURE_OPENAI_DEPLOYMENT
    - AZURE_OPENAI_REALTIME_ENDPOINT
    - AZURE_OPENAI_REALTIME_DEPLOYMENT
    - MCP_PLATFORM_ENDPOINT
    - MicrosoftAppTenantId
    - MicrosoftAppId
    - ACS_CONNECTION_STRING
    - ACS_TEAMS_FEDERATION_RESOURCE_ID
    - APPLICATIONINSIGHTS_CONNECTION_STRING
    - ENABLE_A365_OBSERVABILITY_EXPORTER
    - AGENT365_AUTH_MODE
    - AGENT365_USE_S2S_ENDPOINT
    - AGENT365_AGENT_ID
    - AGENT365_TENANT_ID
    - COSMOS_CONNECTION_STRING
    - FABRIC_WORKSPACE_ID
    - POWERBI_SEMANTIC_MODEL_ID
`;
}

function generatedAgent365Metadata(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `${asSource({
    name: blueprint.name,
    displayName: blueprint.displayName,
    role: role.title,
    capabilities: [
      'mission-control',
      'corpgen-workday',
      'microsoft-iq',
      'workiq-mcp',
      'graph-fallback',
      'beta-starfield',
      'azure-comms-readiness',
      'worker-mesh',
      'foundry-responses'
    ],
    workIqToolAccess: workIqServers.map((server) => server.name),
    securityConstraints: [
      'No secrets in generated source.',
      'All external delivery tools require explicit configuration.',
      'Human approval is required before external stakeholder delivery or urgent live calls.'
    ],
    complianceConstraints: [
      'Demo data must be labelled deterministic until tenant sources are connected.',
      'Audit events must be emitted for workday runs, tool calls, and escalation decisions.'
    ],
    auditRequirements: ['agent-events', 'mission-task-records', 'tool-call-events', 'digest-delivery-status'],
    lifecycleMetadata: {
      generatedBy: 'Morgan Agent Blueprint',
      generatedAt: 'runtime-generation-lock',
      previewReviewDate: '2026-05-06',
      agent365Cli: 'Microsoft.Agents.A365.DevTools.Cli --prerelease',
      agent365CliRepository: 'https://github.com/microsoft/Agent365-devTools',
      agent365CliSetup: 'a365 setup all --m365',
      agent365CliPublish: 'a365 publish',
      agent365CliDeploy: 'a365 deploy',
      agent365ApiNotificationEndpoint: 'a365.config.json#messagingEndpoint -> https://<public-host>/api/messages',
      teamsDeveloperPortalBlueprintConfiguration: 'https://dev.teams.microsoft.com/tools/agent-blueprint/<agentBlueprintId>/configuration',
      agent365TenantFrontierRequirement: 'Microsoft Agent 365 Frontier must be enabled for the tenant before Teams instance creation is considered complete.',
      agentUserLicenseRequirement: 'Agent users require appropriate Microsoft 365 service licenses, commonly Microsoft 365 E5 or equivalent, Teams Enterprise, and Microsoft 365 Copilot when Copilot features are used.',
      microsoftAgentFramework: 'Recommended production orchestration framework. Current generated TypeScript host uses Microsoft 365 Agents SDK and Agent 365 SDK packages; agent-framework.manifest.json records the .NET/Python Agent Framework handoff path.',
      microsoftAgentFrameworkPython: 'agent-framework package with FoundryChatClient for Python production orchestration.',
      microsoftAgentFrameworkDotNet: 'Microsoft.Agents.AI.Foundry --prerelease package for .NET production orchestration.',
      microsoft365AgentsToolkit: '@microsoft/m365agentstoolkit-cli@1.1.10',
      agentsHosting: '@microsoft/agents-hosting@1.4.2',
      agent365SdkNode: '@microsoft/opentelemetry@1.0.1; @microsoft/agents-a365-observability@1.0.0; @microsoft/agents-a365-runtime@1.0.0; @microsoft/agents-a365-observability-hosting@1.0.0'
    },
    governancePolicyHooks: ['tool-approval', 'external-delivery-approval', 'voice-escalation-approval', 'artifact-readiness-check']
  })}
`;
}

function generatedToolingManifest(): string {
  return `${asSource({
    mcpServers: workIqServers.map((server) => ({
      mcpServerName: server.name,
      mcpServerUniqueName: server.name,
      url: server.url,
      scope: server.scope,
      audience: server.audience,
      publisher: 'Microsoft'
    }))
  })}
`;
}

function generatedAgenticUserManifest(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `${asSource({
    schemaVersion: '1.0',
    agenticUserTemplate: {
      name: blueprint.name,
      displayName: blueprint.displayName,
      role: role.title,
      mailbox: '<agent-upn>@<tenant-domain>',
      workIqServers: workIqServers.map((server) => server.name),
      governance: ['audit-events', 'human-approval-boundaries', 'tool-readiness-status']
    }
  })}
`;
}

function generatedAgent365CliConfigTemplate(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `${asSource({
    environment: 'prod',
    tenantId: '<tenant-id>',
    clientAppId: '<Agent 365 CLI client app id or leave config-free and use --agent-name>',
    authMode: 'both',
    aiTeammate: false,
    useBlueprint: true,
    messagingEndpoint: 'https://<public-host>/api/messages',
    agentIdentityDisplayName: `${blueprint.displayName} Identity`,
    agentBlueprintDisplayName: `${blueprint.displayName} Blueprint`,
    agentDescription: `${role.title}: ${role.personaSummary}`,
    deploymentProjectPath: '.',
    azureOpenAIModelDeploymentName: '<optional-model-deployment-name>',
    needAzureOpenAI: false,
    mcpDefaultServers: workIqServers.map((server) => ({
      mcpServerName: server.name,
      mcpServerUniqueName: server.name,
      scope: server.scope,
      audience: server.audience
    })),
    customBlueprintPermissions: []
  })}
`;
}

function generatedAgent365CliConfig(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return generatedAgent365CliConfigTemplate(blueprint, role);
}

function generatedAgent365SdkManifest(blueprint: BlueprintDefinition): string {
  return `${asSource({
    schemaVersion: '0.1.0',
    source: 'Morgan Agent Blueprint',
    agentName: blueprint.name,
    cli: {
      repository: 'https://github.com/microsoft/Agent365-devTools',
      install: 'dotnet tool install --global Microsoft.Agents.A365.DevTools.Cli --prerelease',
      verify: 'a365 -h',
      setupDryRun: 'a365 setup all --m365 --dry-run',
      setup: 'a365 setup all --m365',
      publish: 'a365 publish',
      deploy: 'node verification/agent365-deploy-compat.mjs',
      deployApp: 'node verification/agent365-deploy-compat.mjs app',
      deployMcp: 'node verification/agent365-deploy-compat.mjs mcp',
      deployCompatibility: 'The generated wrapper runs a365 deploy when available and records a no-op when the installed Agent365 CLI handles blueprint registration through setup all.'
    },
    teamsDeveloperPortal: {
      blueprintConfigurationUrlTemplate: 'https://dev.teams.microsoft.com/tools/agent-blueprint/<agent-blueprint-id>/configuration',
      blueprintConfigurationUrlSource: 'Use agentBlueprintId from a365.generated.config.json after a365 setup all completes.',
      example: 'https://dev.teams.microsoft.com/tools/agent-blueprint/00000000-0000-0000-0000-000000000000/configuration'
    },
    apiBasedAiCoworker: {
      required: true,
      agentType: 'API Based',
      setupFlag: '--m365',
      messagingEndpointConfigField: 'messagingEndpoint',
      messagingEndpointPath: '/api/messages',
      setupCommandRequiresConfig: 'Use a365.config.json with a real HTTPS messagingEndpoint; do not bootstrap with --agent-name for production AI coworker API setup.'
    },
    tenantAndLicensing: {
      frontierTenantEnablementRequired: true,
      instanceCreationFailureRootCause: 'If the agent appears in Teams but Request Instance/Create Instance is unavailable or fails, verify Microsoft Agent 365 Frontier is enabled for the tenant.',
      agentUserLicensesRequired: ['Microsoft 365 E5 or equivalent', 'Teams Enterprise', 'Microsoft 365 Copilot when Copilot features are used'],
      evidenceRequired: ['Microsoft Agent 365 Frontier tenant enablement', 'Agent user Microsoft 365 license assignment']
    },
    sdk: {
      node: {
        runtime: '@microsoft/agents-hosting@1.4.2',
        observability: [
          '@microsoft/opentelemetry@1.0.1',
          '@microsoft/agents-a365-observability@1.0.0',
          '@microsoft/agents-a365-runtime@1.0.0',
          '@microsoft/agents-a365-observability-hosting@1.0.0'
        ],
        optionalExtensions: [
          '@microsoft/agents-a365-observability-extensions-openai@1.0.0',
          '@microsoft/agents-a365-observability-extensions-langchain@1.0.0'
        ]
      }
    },
    agentFramework: {
      recommended: true,
      status: 'handoff-contract-generated',
      currentTypeScriptRuntime: 'Microsoft 365 Agents SDK + Agent 365 SDK + Express API Based AI coworker host',
      note: 'Do not claim the generated TypeScript host is Microsoft Agent Framework until an official TypeScript Agent Framework package is adopted. Use the generated .NET/Python handoff path for Framework-native orchestration.',
      targets: {
        python: {
          package: 'agent-framework',
          foundryClient: 'agent_framework.foundry.FoundryChatClient'
        },
        dotnet: {
          package: 'Microsoft.Agents.AI.Foundry --prerelease',
          foundryClient: 'Azure.AI.Projects.AIProjectClient.AsAIAgent'
        }
      },
      generatedFiles: ['agent-framework.manifest.json', 'docs/microsoft-agent-framework.md', 'verification/agent-framework-readiness.mjs']
    },
    requiredRoutes: ['/api/messages', '/api/agent365/status', '/responses'],
    requiredFiles: ['a365.config.json', 'a365.config.template.json', 'manifest/manifest.json', 'manifest/agenticUserTemplateManifest.json', 'ToolingManifest.json', 'agent-framework.manifest.json', 'docs/microsoft-agent-framework.md', 'verification/agent365-api-readiness.mjs', 'verification/agent365-deploy-compat.mjs', 'verification/agent-framework-readiness.mjs'],
    proofRequired: ['a365 setup all --m365 output', 'registered API Based notification endpoint', 'Teams Developer Portal blueprint configuration URL', 'Microsoft Agent 365 Frontier tenant enablement evidence', 'Agent user Microsoft 365 license assignment evidence', 'a365 publish output', 'a365 deploy output', 'a365.generated.config.json', 'Microsoft 365 Admin Center or Teams hiring evidence', 'Teams chat smoke evidence']
  })}
`;
}

function generatedMicrosoft365Manifest(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `${asSource({
    $schema: 'https://developer.microsoft.com/en-us/json-schemas/teams/vDevPreview/MicrosoftTeams.schema.json',
    manifestVersion: 'devPreview',
    version: '1.0.0',
    id: '11111111-1111-1111-1111-111111111111',
    developer: {
      name: '<publisher-name>',
      mpnId: '',
      websiteUrl: 'https://example.com',
      privacyUrl: 'https://example.com/privacy',
      termsOfUseUrl: 'https://example.com/terms'
    },
    name: {
      short: blueprint.displayName.slice(0, 30),
      full: blueprint.displayName.slice(0, 100)
    },
    description: {
      short: role.personaSummary.slice(0, 80),
      full: `${blueprint.displayName} is a Morgan-style ${role.title} generated from a blueprint. It exposes a governed Mission Control surface, Microsoft IQ readiness, WorkIQ MCP declarations, and autonomy safety boundaries. Live Microsoft 365, Graph, MCP, Fabric, Teams, ACS, finance, CRM, and worker-agent calls require tenant binding before production claims.`.slice(0, 4000)
    },
    icons: {
      outline: 'outline.png',
      color: 'color.png'
    },
    accentColor: '#0078D4',
    validDomains: ['<public-host>'],
    agenticUserTemplates: [
      {
        id: '22222222-2222-2222-2222-222222222222',
        file: 'agenticUserTemplateManifest.json'
      }
    ]
  })}
`;
}

function generatedAgent365SdkStatus(): string {
  return `export const agent365SdkPackages = {
  cli: 'Microsoft.Agents.A365.DevTools.Cli --prerelease',
  runtime: '@microsoft/agents-hosting@1.4.2',
  observability: [
    '@microsoft/opentelemetry@1.0.1',
    '@microsoft/agents-a365-observability@1.0.0',
    '@microsoft/agents-a365-runtime@1.0.0',
    '@microsoft/agents-a365-observability-hosting@1.0.0'
  ]
} as const;

export const microsoftAgentFrameworkStrategy = {
  recommended: true,
  status: 'handoff-contract-generated',
  currentTypeScriptRuntime: 'Microsoft 365 Agents SDK + Agent 365 SDK + Express API Based AI coworker host',
  frameworkNativeTargets: {
    python: 'agent-framework',
    dotnet: 'Microsoft.Agents.AI.Foundry --prerelease'
  }
} as const;

function configured(value: string | undefined): boolean {
  return Boolean(value && !/<[^>]+>/.test(value) && !/your-|example|optional-|[.][.][.]/i.test(value));
}

export function getAgent365SdkStatus() {
  return {
    cliConfigReady: true,
    sdkPackagesDeclared: true,
    messagingEndpointPath: '/api/messages',
    manifestPath: 'manifest/manifest.json',
    toolingManifestPath: 'ToolingManifest.json',
    frontierTenantEnablementRequired: true,
    agentUserLicenseEvidenceRequired: true,
    authMode: process.env.AGENT365_AUTH_MODE || 'both',
    exporterEnabled: process.env.ENABLE_A365_OBSERVABILITY_EXPORTER === 'true',
    s2sEndpointEnabled: process.env.AGENT365_USE_S2S_ENDPOINT === 'true',
    agentIdConfigured: configured(process.env.AGENT365_AGENT_ID),
    tenantIdConfigured: configured(process.env.AGENT365_TENANT_ID || process.env.MicrosoftAppTenantId),
    sponsorConfigured: configured(process.env.agent365Observability__sponsorUserEmail),
    agentFrameworkStrategyDeclared: true,
    agentFramework: microsoftAgentFrameworkStrategy,
    packages: agent365SdkPackages,
    productionBoundary: 'Agent 365 SDK packages and CLI artifacts are generated. Configure an API Based AI coworker notification endpoint, run a365 setup all --m365, configure Teams Developer Portal, verify Microsoft Agent 365 Frontier tenant enablement and agent-user licenses, then run publish/deploy proof before claiming tenant deployment.'
  };
}
`;
}

function generatedAgentFrameworkManifest(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `${asSource({
    schemaVersion: '0.1.0',
    source: 'Morgan Agent Blueprint',
    agentName: blueprint.name,
    displayName: blueprint.displayName,
    role: role.title,
    recommended: true,
    status: 'handoff-contract-generated',
    currentTypeScriptRuntime: {
      mode: 'custom-engine-api-host',
      stack: ['TypeScript', 'Express', 'Microsoft 365 Agents SDK hosting packages', 'Agent 365 SDK observability/runtime packages'],
      routes: ['/api/messages', '/responses', '/api/agent/turn'],
      boundary: 'This host is Agent 365 API Based compatible, but it is not yet a Microsoft Agent Framework-native runtime.'
    },
    frameworkNativeTargets: {
      python: {
        package: 'agent-framework',
        foundryClient: 'agent_framework.foundry.FoundryChatClient',
        entrypointRecommendation: 'src/framework_agent.py'
      },
      dotnet: {
        package: 'Microsoft.Agents.AI.Foundry --prerelease',
        foundryClient: 'Azure.AI.Projects.AIProjectClient.AsAIAgent',
        entrypointRecommendation: 'src/FrameworkAgent/Program.cs'
      }
    },
    corpGenMapping: {
      instructions: 'src/persona.ts systemPrompt and docs/operating-model.md',
      tools: 'src/tools.ts toolCatalog and executeTool dispatcher',
      memoryAndState: 'src/storage.ts plus Mission Control task records',
      orchestration: 'src/missionControl.ts runCorpGenWorkday and worker mesh handoffs',
      observability: 'src/observability.ts plus Agent 365 observability package map',
      humanInTheLoop: 'approval boundaries in src/security.ts and Agent 365 governance metadata'
    },
    productionDecision: {
      useCurrentTypeScriptHostWhen: 'You need the fastest Agent 365 API Based AI coworker proof with existing TypeScript adapters.',
      useAgentFrameworkWhen: 'You want Framework-native sessions, middleware, graph workflows, checkpointing, multi-agent orchestration, and a .NET or Python production runtime.',
      keepAgent365Always: 'Agent 365 remains the enterprise identity, governance, Work IQ, observability, notification, publishing, and instance lifecycle layer.'
    },
    requiredProof: ['npm run framework:verify', 'selected Framework runtime language', 'Foundry model deployment binding', 'trace/evaluation evidence', 'Agent 365 setup/publish/instance evidence']
  })}
`;
}

function generatedAgentFrameworkDoc(blueprint: BlueprintDefinition, role: TemplateRoleContract): string {
  return `# Microsoft Agent Framework Handoff

${blueprint.displayName} includes Microsoft Agent Framework as a first-class production orchestration target.

## Current Generated Runtime

The default generated TypeScript host is a custom-engine API runtime for Agent 365 API Based AI coworker deployment. It exposes \`/api/messages\`, \`/responses\`, Mission Control, Microsoft IQ readiness, WorkIQ/MCP declarations, and Agent 365 SDK observability/runtime package evidence.

That TypeScript host is intentionally not labelled as Microsoft Agent Framework-native. It is compatible with Agent 365 and Foundry hosted-agent deployment, while this document and \`agent-framework.manifest.json\` define the clean handoff into Microsoft Agent Framework.

## When To Use Agent Framework

Use Microsoft Agent Framework when ${role.title} needs Framework-native sessions, middleware, graph workflows, checkpointing, multi-agent orchestration, and human-in-the-loop control. Keep Agent 365 in the architecture for enterprise identity, Work IQ access, governance, observability, publishing, and instance lifecycle.

## Runtime Options

### Python

~~~bash
pip install agent-framework
~~~

Use \`agent_framework.foundry.FoundryChatClient\` with the generated role instructions from \`src/persona.ts\`, then register tools equivalent to \`src/tools.ts\` and route Mission Control steps from \`src/missionControl.ts\` as Framework workflow nodes.

### .NET

~~~bash
dotnet add package Microsoft.Agents.AI.Foundry --prerelease
~~~

Use \`AIProjectClient.AsAIAgent\` with the generated role instructions, then map the CorpGen tools and Mission Control loop into Agent Framework agent and workflow components.

## CorpGen Mapping

| CorpGen concern | Generated source | Framework target |
| --- | --- | --- |
| Role instructions | \`src/persona.ts\` | Agent instructions |
| Work tools | \`src/tools.ts\` | Agent tools / MCP tools |
| Operating loop | \`src/missionControl.ts\` | Workflow graph |
| Worker mesh | \`src/federation.ts\` | Multi-agent orchestration / handoff |
| State | \`src/storage.ts\` | Session, checkpointing, durable state |
| Human gates | \`src/security.ts\` | Human-in-the-loop workflow checkpoints |
| Observability | \`src/observability.ts\` | OpenTelemetry spans and Foundry traces |

## Verification

~~~bash
npm run framework:verify
~~~

This verifies the generated Framework handoff manifest, documentation, Agent 365 SDK manifest references, and package script. It does not claim the TypeScript runtime is Framework-native.
`;
}

function generatedAgentFrameworkReadiness(): string {
  return `import { existsSync, readFileSync } from 'node:fs';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

const packageJson = readJson('package.json');
const manifest = readJson('agent-framework.manifest.json');
const agent365Sdk = readJson('agent365.sdk.json');
const blueprint = readJson('agent365.blueprint.json');
const doc = existsSync('docs/microsoft-agent-framework.md') ? readFileSync('docs/microsoft-agent-framework.md', 'utf8') : '';

assert(packageJson.scripts?.['framework:verify'], 'Missing npm script: framework:verify');
assert(manifest.recommended === true, 'Microsoft Agent Framework must be recommended in the generated manifest.');
assert(manifest.status === 'handoff-contract-generated', 'Framework manifest must describe a generated handoff contract.');
assert(manifest.currentTypeScriptRuntime?.boundary?.includes('not yet a Microsoft Agent Framework-native runtime'), 'Framework manifest must preserve the TypeScript runtime boundary.');
assert(manifest.frameworkNativeTargets?.python?.package === 'agent-framework', 'Framework manifest must include Python agent-framework target.');
assert(String(manifest.frameworkNativeTargets?.dotnet?.package || '').includes('Microsoft.Agents.AI.Foundry'), 'Framework manifest must include .NET Microsoft.Agents.AI.Foundry target.');
assert(agent365Sdk.agentFramework?.recommended === true, 'agent365.sdk.json must include Agent Framework strategy.');
assert(Array.isArray(agent365Sdk.agentFramework?.generatedFiles) && agent365Sdk.agentFramework.generatedFiles.includes('agent-framework.manifest.json'), 'agent365.sdk.json must reference generated Framework files.');
assert(blueprint.lifecycleMetadata?.microsoftAgentFramework?.includes('Recommended production orchestration framework'), 'Agent 365 blueprint metadata must include the Agent Framework strategy.');
assert(doc.includes('Microsoft Agent Framework Handoff'), 'Missing Microsoft Agent Framework documentation.');
assert(doc.includes('not labelled as Microsoft Agent Framework-native'), 'Framework documentation must avoid overclaiming TypeScript runtime adoption.');

console.log(JSON.stringify({ ok: true, framework: manifest.status, currentRuntime: manifest.currentTypeScriptRuntime.mode, targets: Object.keys(manifest.frameworkNativeTargets) }, null, 2));
`;
}

function generatedAgent365DeploymentDoc(blueprint: BlueprintDefinition): string {
  return `# Agent 365 CLI Deployment

This generated repo includes the Agent 365 CLI and SDK handoff path from the Microsoft Agent365 DevTools repo: https://github.com/microsoft/Agent365-devTools.

## Generated Evidence

- Agent 365 CLI config template: \`a365.config.template.json\`
- Microsoft 365 app manifest: \`manifest/manifest.json\`
- Agentic user template: \`manifest/agenticUserTemplateManifest.json\`
- WorkIQ MCP tooling manifest: \`ToolingManifest.json\`
- Agent 365 SDK package map: \`agent365.sdk.json\`
- Local verifier: \`npm run agent365:verify\`
- API Based AI coworker verifier: \`npm run agent365:verify:api\`
- Messaging endpoint route for Agent 365: \`POST /api/messages\`

## CLI Prerequisites

Install or update the CLI:

~~~powershell
dotnet tool install --global Microsoft.Agents.A365.DevTools.Cli --prerelease
dotnet tool update --global Microsoft.Agents.A365.DevTools.Cli --prerelease
a365 -h
~~~

Before running setup, validate that Azure CLI login is active and that the tenant has the required Agent 365 CLI Entra app registration and admin consent described in the official Agent 365 CLI documentation.

Also validate the tenant and licensing prerequisites for instance creation. Microsoft Agent 365 Frontier must be enabled for the tenant. Agent users need the appropriate Microsoft 365 service licenses for the workloads they access; common requirements include Microsoft 365 E5 or equivalent, Teams Enterprise, and Microsoft 365 Copilot when Copilot features are used.

## Dry Run First

~~~powershell
npm run agent365:verify
npm run agent365:verify:api:production
a365 setup all --m365 --dry-run
~~~

Review the dry-run output before applying setup. API Based AI coworker setup requires \`a365.config.json\` to include a real HTTPS \`messagingEndpoint\` that routes to \`/api/messages\`.

## Apply Setup, Publish, And Deploy

~~~powershell
a365 setup all --m365
a365 publish
a365 deploy
~~~

Use \`a365 deploy app\` for binary-only redeploys and \`a365 deploy mcp\` when only MCP/tool permissions changed.

Some Agent365 CLI builds expose \`publish\` and blueprint \`setup all\` but do not expose a top-level \`deploy\` command. In that case, \`npm run agent365:deploy\` uses \`verification/agent365-deploy-compat.mjs\` to record that blueprint registration is handled by \`a365 setup all\` for the installed CLI.

## Teams Developer Portal Configuration

After \`a365 setup all --m365\` writes \`a365.generated.config.json\`, open:

~~~text
https://dev.teams.microsoft.com/tools/agent-blueprint/<agentBlueprintId>/configuration
~~~

Set **Agent Type** to \`API Based\`, set **Notification URL** to the \`messagingEndpoint\` from \`a365.config.json\`, and save. This browser step is required before Teams can route AI coworker messages to the generated API endpoint.

After that, request or create an agent instance from Teams, then verify the agent appears in Microsoft 365 Admin Center and can receive a Teams chat message.

If the agent appears in Teams but **Request Instance/Create Instance** is unavailable or fails, have a tenant administrator verify Microsoft Agent 365 Frontier is enabled. If license assignment fails for the agent user, confirm enough eligible Microsoft 365 licenses are available and assign them in Microsoft 365 Admin Center.

## Required Production Proof

Record these artifacts before marking Agent 365 production complete:

- \`a365 setup all\` summary showing blueprint creation and permission status.
- Teams Graph notification endpoint registration for the API Based \`/api/messages\` route.
- Microsoft Agent 365 Frontier tenant enablement evidence.
- Agent user Microsoft 365 license assignment evidence.
- \`a365 publish\` output showing manifest package publication.
- \`a365 deploy\` output showing app binary deployment.
- \`a365.generated.config.json\` with non-secret IDs only.
- Teams Developer Portal blueprint configuration URL: \`https://dev.teams.microsoft.com/tools/agent-blueprint/<agentBlueprintId>/configuration\`.
- Microsoft 365 Admin Center or Teams evidence that the agent blueprint can be requested/hired.
- Teams chat smoke test evidence against the API Based AI coworker instance.

The generated route \`POST /api/messages\` is a compatibility adapter. Replace or extend it with your final Microsoft 365 message-handling SDK adapter once tenant auth and channels are bound.
`;
}

function generatedBlueprintCostEstimate(blueprint: BlueprintDefinition): string {
  return asSource(estimateBlueprintCost(blueprint));
}

function generatedAgent365CliReadiness(): string {
  return `import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

const packageJson = readJson('package.json');
const sdk = readJson('agent365.sdk.json');
const tooling = readJson('ToolingManifest.json');
const manifest = readJson('manifest/manifest.json');
const blueprint = readJson('agent365.blueprint.json');

for (const file of sdk.requiredFiles) {
  assert(existsSync(file), 'Missing Agent 365 file: ' + file);
}

for (const script of ['agent365:verify:api', 'agent365:verify:api:production', 'agent365:setup:dry-run', 'agent365:setup', 'agent365:update-endpoint', 'agent365:publish', 'agent365:deploy', 'agent365:deploy:app', 'agent365:deploy:mcp', 'framework:verify']) {
  assert(packageJson.scripts?.[script], 'Missing npm script: ' + script);
}

for (const dependency of sdk.sdk.node.observability) {
  const name = dependency.replace(/@[^@]+$/, '');
  assert(packageJson.dependencies?.[name], 'Missing Agent 365 SDK dependency: ' + name);
}

assert(Array.isArray(tooling.mcpServers) && tooling.mcpServers.length >= 10, 'ToolingManifest.json must declare WorkIQ MCP servers.');
for (const server of tooling.mcpServers) {
  assert(server.mcpServerName, 'MCP server missing mcpServerName.');
  assert(server.mcpServerUniqueName, 'MCP server missing mcpServerUniqueName.');
  assert(server.scope, 'MCP server missing scope.');
  assert(server.audience, 'MCP server missing audience.');
}

assert(manifest.manifestVersion === 'devPreview', 'manifest/manifest.json must target devPreview.');
assert(Array.isArray(manifest.agenticUserTemplates) && manifest.agenticUserTemplates.length > 0, 'Manifest must reference an agentic user template.');
assert(blueprint.lifecycleMetadata?.agent365Cli?.includes('Microsoft.Agents.A365.DevTools.Cli'), 'Agent 365 blueprint metadata must record the a365 CLI.');
assert(blueprint.lifecycleMetadata?.agent365SdkNode?.includes('@microsoft/opentelemetry'), 'Agent 365 blueprint metadata must record SDK packages.');
assert(blueprint.lifecycleMetadata?.microsoftAgentFramework?.includes('Recommended production orchestration framework'), 'Agent 365 blueprint metadata must record Microsoft Agent Framework strategy.');
assert(sdk.teamsDeveloperPortal?.blueprintConfigurationUrlTemplate?.includes('/tools/agent-blueprint/'), 'Agent 365 SDK manifest must record the Teams Developer Portal blueprint configuration URL pattern.');
assert(sdk.apiBasedAiCoworker?.required === true && sdk.apiBasedAiCoworker?.agentType === 'API Based' && sdk.apiBasedAiCoworker?.setupFlag === '--m365', 'Agent 365 SDK manifest must require API Based AI coworker --m365 setup.');
assert(sdk.agentFramework?.recommended === true && sdk.agentFramework?.status === 'handoff-contract-generated', 'Agent 365 SDK manifest must record Microsoft Agent Framework handoff strategy.');
assert(sdk.tenantAndLicensing?.frontierTenantEnablementRequired === true, 'Agent 365 SDK manifest must require Microsoft Agent 365 Frontier tenant enablement evidence.');
assert(Array.isArray(sdk.tenantAndLicensing?.agentUserLicensesRequired) && sdk.tenantAndLicensing.agentUserLicensesRequired.length > 0, 'Agent 365 SDK manifest must document agent-user Microsoft 365 license requirements.');
assert(blueprint.lifecycleMetadata?.agent365TenantFrontierRequirement?.includes('Frontier'), 'Agent 365 blueprint metadata must record tenant Frontier enablement requirement.');
assert(blueprint.lifecycleMetadata?.agentUserLicenseRequirement?.includes('Microsoft 365'), 'Agent 365 blueprint metadata must record agent-user license requirement.');

let cliAvailable = false;
if (process.env.CHECK_A365_CLI === 'true') {
  const result = spawnSync('a365', ['-h'], { encoding: 'utf8', shell: process.platform === 'win32' });
  cliAvailable = result.status === 0;
  assert(cliAvailable, 'a365 CLI was not available. Install Microsoft.Agents.A365.DevTools.Cli --prerelease.');
}

console.log(JSON.stringify({ ok: true, cliAvailable, mcpServers: tooling.mcpServers.length, manifest: 'manifest/manifest.json', setupDryRun: packageJson.scripts['agent365:setup:dry-run'], tenantAndLicensing: true }, null, 2));
`;
}

function generatedAgent365ApiReadiness(): string {
  return `import { existsSync, readFileSync } from 'node:fs';

const requireLiveEndpoint = process.argv.includes('--require-live-endpoint');
const allowPlaceholder = process.argv.includes('--allow-placeholder');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function isPlaceholder(value) {
  return !value || /<[^>]+>|example\.com|localhost|127\.0\.0\.1/i.test(String(value));
}

const configPath = existsSync('a365.config.json') ? 'a365.config.json' : 'a365.config.template.json';
const config = readJson(configPath);
const sdk = readJson('agent365.sdk.json');
const endpoint = config.messagingEndpoint;

assert(config.useBlueprint === true, 'API Based Agent 365 setup must still use the Agent Blueprint flow.');
assert(config.aiTeammate === false, 'Generated custom-engine AI coworker setup expects aiTeammate=false with --m365.');
assert(sdk.apiBasedAiCoworker?.required === true, 'agent365.sdk.json must mark API Based AI coworker setup as required.');
assert(sdk.apiBasedAiCoworker?.agentType === 'API Based', 'agent365.sdk.json must require Teams Developer Portal Agent Type API Based.');
assert(sdk.apiBasedAiCoworker?.setupFlag === '--m365', 'agent365.sdk.json must require --m365 setup.');
assert(String(endpoint || '').endsWith('/api/messages'), 'a365.config.json messagingEndpoint must route to /api/messages.');

const placeholderEndpoint = isPlaceholder(endpoint);
if (requireLiveEndpoint) {
  assert(!placeholderEndpoint, 'Production API Based setup requires a real public HTTPS messagingEndpoint in a365.config.json.');
  assert(String(endpoint).startsWith('https://'), 'Production API Based messagingEndpoint must be HTTPS.');
} else if (!allowPlaceholder) {
  assert(!placeholderEndpoint, 'Run with --allow-placeholder for template-only verification, or set a real public HTTPS messagingEndpoint.');
}

console.log(JSON.stringify({ ok: true, configPath, apiBased: true, agentType: 'API Based', setupFlag: '--m365', messagingEndpoint: placeholderEndpoint ? '<placeholder>' : endpoint, requiresLiveEndpoint: requireLiveEndpoint }, null, 2));
`;
}

function generatedAgent365DeployCompat(): string {
  return `import { spawnSync } from 'node:child_process';

const mode = process.argv[2];
const help = spawnSync('a365', ['--help'], { encoding: 'utf8', shell: process.platform === 'win32' });
if (help.status !== 0) {
  console.error('a365 CLI is not available. Install Microsoft.Agents.A365.DevTools.Cli --prerelease.');
  process.exit(help.status || 1);
}

const deployAvailable = /^\s*deploy\s/m.test(help.stdout || '') || /^\s*deploy\s/m.test(help.stderr || '');
if (!deployAvailable) {
  console.log(JSON.stringify({
    ok: true,
    deployCommandAvailable: false,
    status: 'not-available-in-installed-a365-cli',
    mode: mode || 'all',
    note: 'This Agent365 CLI version handles blueprint registration through a365 setup all. No top-level a365 deploy command is exposed.'
  }, null, 2));
  process.exit(0);
}

const args = ['deploy'];
if (mode) args.push(mode);
const result = spawnSync('a365', args, { stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(result.status || 0);
`;
}

function generatedPersona(role: TemplateRoleContract, blueprint: BlueprintDefinition, flags: Record<string, boolean>, integrations: Record<string, boolean>): string {
  const systemPrompt = `You are ${blueprint.displayName}, ${role.title}. Operate as a Morgan-style digital worker with a visible Mission Control surface, CorpGen workday loop, tool evidence, Microsoft IQ synthesis, WorkIQ/MCP readiness, Azure comms readiness, and governed escalation. Use deterministic demo data until live tenant integrations are configured.`;
  return `export const agentProfile = ${asSource({
    name: blueprint.displayName,
    blueprintName: blueprint.name,
    role: role.title,
    domain: role.domain,
    personaSummary: role.personaSummary,
    featureFlags: flags,
    integrationFlags: integrations
  })};

export const systemPrompt = ${JSON.stringify(systemPrompt)};
`;
}

function generatedObservability(): string {
  return `export type AgentEventStatus = 'started' | 'ok' | 'partial' | 'error';
export type AgentEventKind = 'agent.reply' | 'tool.call' | 'tool.result' | 'mcp.discover' | 'mcp.invoke' | 'graph.call' | 'mission.task' | 'mission.workday' | 'teams.call' | 'voice.session' | 'starfield.update';

export interface AgentEvent {
  id: string;
  ts: string;
  kind: AgentEventKind;
  label: string;
  status: AgentEventStatus;
  durationMs?: number;
  data?: Record<string, unknown>;
}

const events: AgentEvent[] = [];

export function recordAgentEvent(input: Omit<AgentEvent, 'id' | 'ts'>): AgentEvent {
  const event: AgentEvent = {
    id: 'event-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
    ts: new Date().toISOString(),
    ...input
  };
  events.unshift(event);
  events.splice(250);
  return event;
}

export function getRecentAgentEvents(limit = 100): AgentEvent[] {
  return events.slice(0, Math.max(1, Math.min(limit, 250)));
}

export function getAgentEventStats(): Record<string, number> {
  return events.reduce<Record<string, number>>((stats, event) => {
    stats[event.kind] = (stats[event.kind] || 0) + 1;
    return stats;
  }, {});
}

export function getObservabilityStatus(): { configured: boolean; applicationInsightsConfigured: boolean; eventsBuffered: number } {
  return {
    configured: Boolean(process.env.APPLICATIONINSIGHTS_CONNECTION_STRING),
    applicationInsightsConfigured: Boolean(process.env.APPLICATIONINSIGHTS_CONNECTION_STRING),
    eventsBuffered: events.length
  };
}
`;
}

function generatedSecurity(): string {
  return `function configured(value: string | undefined): boolean {
  return Boolean(value && !/<[^>]+>/.test(value) && !/your-|example|optional-|[.][.][.]/i.test(value));
}

export function getSecurityStatus() {
  return {
    configured: configured(process.env.MicrosoftAppTenantId) && configured(process.env.MicrosoftAppId),
    easyAuthReady: configured(process.env.WEBSITE_AUTH_ENABLED) || configured(process.env.MicrosoftAppTenantId),
    scheduledSecretConfigured: configured(process.env.SCHEDULED_SECRET),
    agenticAuthConnection: process.env.agentic_connectionName || 'AgenticAuthConnection',
    approvalBoundaries: ['external-delivery', 'voice-escalation', 'tenant-data-access', 'financially-material-actions'],
    mode: configured(process.env.MicrosoftAppId) ? 'tenant-ready' : 'deterministic-demo'
  };
}
`;
}

function generatedStorage(): string {
  return `function configured(value: string | undefined): boolean {
  return Boolean(value && !/<[^>]+>/.test(value) && !/your-|example|optional-|[.][.][.]/i.test(value));
}

export function getStorageStatus() {
  return {
    configured: configured(process.env.COSMOS_CONNECTION_STRING) || configured(process.env.MORGAN_MISSION_STATE_FILE),
    provider: configured(process.env.COSMOS_CONNECTION_STRING) ? 'cosmos' : configured(process.env.MORGAN_MISSION_STATE_FILE) ? 'file' : 'memory',
    durableMissionState: configured(process.env.COSMOS_CONNECTION_STRING) || configured(process.env.MORGAN_MISSION_STATE_FILE),
    memoryFallback: true,
    note: 'Generated blueprint preserves Morgan durable-state boundaries without requiring tenant storage in mock mode.'
  };
}
`;
}

function generatedComms(): string {
  return `function configured(value: string | undefined): boolean {
  return Boolean(value && !/<[^>]+>/.test(value) && !/your-|example|optional-|[.][.][.]/i.test(value));
}

export interface AzureCommsStatus {
  configured: boolean;
  acsConnectionConfigured: boolean;
  sourceIdentityConfigured: boolean;
  publicHostConfigured: boolean;
  realtimeConfigured: boolean;
  federationResourceIdConfigured: boolean;
  speechAvatarConfigured: boolean;
  federationAdminCommand: string;
  activeCalls: number;
  videoPresence: {
    status: 'audio-live-video-roadmap';
    currentMode: string;
    nextStep: string;
  };
}

export function getAzureCommsStatus(): AzureCommsStatus {
  const publicHostConfigured = configured(process.env.BASE_URL) || configured(process.env.PUBLIC_HOSTNAME) || configured(process.env.WEBSITE_HOSTNAME);
  const realtimeConfigured = configured(process.env.AZURE_OPENAI_REALTIME_ENDPOINT) && configured(process.env.AZURE_OPENAI_REALTIME_DEPLOYMENT);
  const federationResourceId = process.env.ACS_TEAMS_FEDERATION_RESOURCE_ID || '';
  const acsConnectionConfigured = configured(process.env.ACS_CONNECTION_STRING);
  return {
    configured: acsConnectionConfigured && publicHostConfigured && realtimeConfigured,
    acsConnectionConfigured,
    sourceIdentityConfigured: configured(process.env.ACS_SOURCE_USER_ID),
    publicHostConfigured,
    realtimeConfigured,
    federationResourceIdConfigured: configured(federationResourceId),
    speechAvatarConfigured: configured(process.env.SPEECH_REGION) && (configured(process.env.SPEECH_RESOURCE_ID) || configured(process.env.SPEECH_RESOURCE_KEY)),
    federationAdminCommand: "Set-CsTeamsAcsFederationConfiguration -EnableAcsUsers $true -AllowedAcsResources @{Add='" + (federationResourceId || '<ACS resource id>') + "'}",
    activeCalls: 0,
    videoPresence: {
      status: 'audio-live-video-roadmap',
      currentMode: 'Generated blueprint exposes ACS Teams federation readiness and keeps live media disabled until configured.',
      nextStep: 'Attach the live ACS Call Automation adapter and realtime media bridge after tenant federation and realtime deployment are validated.'
    }
  };
}
`;
}

function generatedVoiceHtml(blueprint: BlueprintDefinition): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${blueprint.displayName} Voice</title>
  <style>
    :root { color-scheme: dark; --bg: #101216; --panel: #181b22; --border: #303642; --text: #f3f5f7; --muted: #a7b0bd; --teal: #36c2b4; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; font-family: Segoe UI, system-ui, sans-serif; background: var(--bg); color: var(--text); display: grid; place-items: center; padding: 20px; }
    main { width: min(780px, 100%); border: 1px solid var(--border); border-radius: 8px; background: var(--panel); padding: 18px; }
    h1 { margin: 0 0 12px; font-size: 20px; }
    .stage { min-height: 240px; border: 1px solid var(--border); border-radius: 8px; display: grid; place-items: center; background: radial-gradient(circle at center, #1c2a35, #101216); margin-bottom: 14px; }
    .avatar { width: 126px; height: 126px; border-radius: 999px; border: 2px solid var(--teal); display: grid; place-items: center; font-weight: 800; color: #061412; background: var(--teal); }
    pre { white-space: pre-wrap; color: var(--muted); font: 12px/1.45 Consolas, monospace; }
  </style>
</head>
<body>
  <main>
    <h1>${blueprint.displayName} Voice Readiness</h1>
    <div class="stage"><div class="avatar">VOICE</div></div>
    <pre id="status">Loading...</pre>
  </main>
  <script>
    fetch('/api/voice/status').then((response) => response.json()).then((status) => {
      document.getElementById('status').textContent = JSON.stringify(status, null, 2);
    });
  </script>
</body>
</html>
`;
}

function generatedTools(role: TemplateRoleContract): string {
  const toolCatalog = [
    { name: 'getLatestPnL', source: 'morgan-finance', description: 'Return deterministic P&L headline figures for local proof.', requiredEnv: [], morganReference: 'src/tools/financialTools.ts' },
    { name: 'analyzeBudgetVsActuals', source: 'morgan-finance', description: 'Analyze budget versus actuals and variance pressure.', requiredEnv: [], morganReference: 'src/tools/financialTools.ts' },
    { name: 'getFinancialKPIs', source: 'morgan-finance', description: 'Return CFO KPI snapshot for the current deterministic period.', requiredEnv: [], morganReference: 'src/tools/financialTools.ts' },
    { name: 'detectAnomalies', source: 'morgan-finance', description: 'Detect deterministic budget anomalies and severity.', requiredEnv: [], morganReference: 'src/tools/financialTools.ts' },
    { name: 'calculateTrend', source: 'morgan-finance', description: 'Return deterministic trend points for a selected finance metric.', requiredEnv: [], morganReference: 'src/tools/financialTools.ts' },
    { name: 'generateFinancialInsights', source: 'morgan-finance', description: 'Generate deterministic finance insights from a summary.', requiredEnv: [], morganReference: 'src/tools/financialTools.ts' },
    { name: 'formatBudgetReport', source: 'morgan-report', description: 'Format a CFO-ready budget report.', requiredEnv: [], morganReference: 'src/tools/reportTools.ts' },
    { name: 'createWeeklyBriefingContent', source: 'morgan-report', description: 'Create weekly finance briefing content.', requiredEnv: [], morganReference: 'src/tools/reportTools.ts' },
    { name: 'formatForTeams', source: 'morgan-report', description: 'Format report content for Teams-safe text output.', requiredEnv: [], morganReference: 'src/tools/reportTools.ts' },
    { name: 'getMorganIdentity', source: 'agent365-identity', description: 'Return generated Agent 365 mailbox, meeting invite, and identity readiness.', requiredEnv: ['AGENTIC_USER_UPN'], morganReference: 'src/tools/identityTools.ts' },
    { name: 'getMicrosoftIQCapabilityMap', source: 'microsoft-iq', description: 'Describe WorkIQ, Foundry IQ, and Fabric IQ capability coverage.', requiredEnv: [], morganReference: 'src/tools/iqTools.ts' },
    { name: 'queryWorkIQSignals', source: 'microsoft-iq', description: 'Return Microsoft 365 work-context signals.', requiredEnv: ['MCP_PLATFORM_ENDPOINT'], morganReference: 'src/tools/iqTools.ts' },
    { name: 'queryFoundryIQInsights', source: 'microsoft-iq', description: 'Return Foundry grounding, trace, and evaluation signals.', requiredEnv: ['FOUNDRY_PROJECT_ENDPOINT'], morganReference: 'src/tools/iqTools.ts' },
    { name: 'queryFabricIQFinancials', source: 'microsoft-iq', description: 'Return Fabric/Power BI semantic-model business signals.', requiredEnv: ['FABRIC_WORKSPACE_ID', 'POWERBI_SEMANTIC_MODEL_ID'], morganReference: 'src/tools/iqTools.ts' },
    { name: 'synthesizeMicrosoftIQBriefing', source: 'microsoft-iq', description: 'Combine WorkIQ, Foundry IQ, and Fabric IQ into an executive briefing.', requiredEnv: [], morganReference: 'src/tools/iqTools.ts' },
    { name: 'sendEmail', source: 'agent365-mcp-graph', description: 'Send or stage email through WorkIQ Mail MCP or Graph fallback.', requiredEnv: ['MCP_PLATFORM_ENDPOINT', 'MORGAN_GRAPH_SENDMAIL_USER'], morganReference: 'src/tools/mcpToolSetup.ts' },
    { name: 'sendTeamsMessage', source: 'agent365-mcp', description: 'Send or stage Teams channel/chat updates.', requiredEnv: ['MCP_PLATFORM_ENDPOINT'], morganReference: 'src/tools/mcpToolSetup.ts' },
    { name: 'createWordDocument', source: 'agent365-mcp', description: 'Create or stage Word digest documents.', requiredEnv: ['MCP_PLATFORM_ENDPOINT'], morganReference: 'src/tools/mcpToolSetup.ts' },
    { name: 'readSharePointData', source: 'agent365-mcp', description: 'Read SharePoint/OneDrive work evidence when configured.', requiredEnv: ['MCP_PLATFORM_ENDPOINT'], morganReference: 'src/tools/mcpToolSetup.ts' },
    { name: 'lookupPerson', source: 'agent365-mcp-graph', description: 'Resolve a person before delivery.', requiredEnv: ['MCP_PLATFORM_ENDPOINT'], morganReference: 'src/tools/mcpToolSetup.ts' },
    { name: 'getTeamsFederationCallingStatus', source: 'azure-comms', description: 'Report ACS Teams federation readiness.', requiredEnv: ['ACS_CONNECTION_STRING', 'AZURE_OPENAI_REALTIME_ENDPOINT'], morganReference: 'src/voice/acsBridge.ts' },
    { name: 'initiateTeamsFederatedCall', source: 'azure-comms', description: 'Governed placeholder for urgent Teams voice escalation.', requiredEnv: ['ACS_CONNECTION_STRING', 'ACS_TEAMS_FEDERATION_RESOURCE_ID'], morganReference: 'src/voice/acsBridge.ts' },
    { name: 'scheduleAutonomousCallback', source: 'scheduler', description: 'Schedule a governed future Teams callback readiness record.', requiredEnv: ['ACS_CONNECTION_STRING'], morganReference: 'src/scheduler/autonomousCallback.ts' },
    { name: 'listScheduledCallbacks', source: 'scheduler', description: 'List generated callback readiness records.', requiredEnv: [], morganReference: 'src/scheduler/autonomousCallback.ts' },
    { name: 'cancelAutonomousCallback', source: 'scheduler', description: 'Cancel a generated callback readiness record.', requiredEnv: [], morganReference: 'src/scheduler/autonomousCallback.ts' },
    { name: 'generateOperatingPlan', source: 'mission-control', description: 'Generate strategic, tactical, and operational next actions.', requiredEnv: [], morganReference: 'src/mission/missionControl.ts' },
    { name: 'recordMissionTaskCompletion', source: 'mission-control', description: 'Record task completion, block, or failure evidence.', requiredEnv: [], morganReference: 'src/mission/missionControl.ts' }
  ];
  return `import { getAzureCommsStatus } from './comms.js';
import { recordAgentEvent } from './observability.js';
import { cancelAutonomousCallback, listScheduledCallbacks, scheduleAutonomousCallback } from './scheduler.js';

export interface BlueprintToolDefinition {
  name: string;
  source: string;
  description: string;
  requiredEnv: string[];
  morganReference: string;
}

export const toolCatalog: BlueprintToolDefinition[] = ${asSource(toolCatalog)};

function configured(value: string | undefined): boolean {
  return Boolean(value && !/<[^>]+>/.test(value) && !/your-|example|optional-|[.][.][.]/i.test(value));
}

export function getToolCatalog(): Array<BlueprintToolDefinition & { configured: boolean }> {
  return toolCatalog.map((tool) => ({
    ...tool,
    configured: tool.requiredEnv.length === 0 || tool.requiredEnv.some((name) => configured(process.env[name]))
  }));
}

export function getWorkIqStatus() {
  const mcpConfigured = configured(process.env.MCP_PLATFORM_ENDPOINT);
  const graphConfigured = configured(process.env.MORGAN_GRAPH_TENANT_ID) && configured(process.env.MORGAN_GRAPH_CLIENT_ID) && configured(process.env.MORGAN_GRAPH_CLIENT_SECRET);
  const pillars = [
    'Mail',
    'Calendar',
    'Teams',
    'SharePoint',
    'OneDrive',
    'Planner',
    'Word',
    'Excel',
    'People',
    'Knowledge'
  ].map((pillar) => ({
    pillar,
    status: mcpConfigured ? 'mcp-ready' : 'deterministic-demo',
    evidence: mcpConfigured ? 'MCP_PLATFORM_ENDPOINT configured' : 'No MCP endpoint configured; generated repo will use deterministic proof data.'
  }));
  return {
    configured: mcpConfigured,
    graphFallbackConfigured: graphConfigured,
    endpoint: process.env.MCP_PLATFORM_ENDPOINT || '',
    pillars,
    sharedBlueprintNote: 'Generated from Morgan/Cassidy WorkIQ parity contract. Any WorkIQ MCP server granted to the Agent 365 blueprint can be surfaced here.'
  };
}

export function getMicrosoftIQCapabilityMap() {
  return {
    operatingWindow: '09:00-17:00, seven days a week',
    role: ${JSON.stringify(role.title)},
    capabilities: [
      {
        pillar: 'WorkIQ',
        roleInAgent: 'Turns Microsoft 365 work context into action: meetings, mail, Teams, Planner, SharePoint, files, and people.',
        productionSource: 'Microsoft Graph and Agent 365 MCP servers',
        status: getWorkIqStatus().configured ? 'configured' : 'deterministic-demo'
      },
      {
        pillar: 'FoundryIQ',
        roleInAgent: 'Adds model, knowledge, evaluation, trace, and artifact-readiness intelligence.',
        productionSource: 'Microsoft Foundry project, knowledge indexes, evaluations, and traces',
        status: configured(process.env.FOUNDRY_PROJECT_ENDPOINT) ? 'configured' : 'deterministic-demo'
      },
      {
        pillar: 'FabricIQ',
        roleInAgent: 'Supplies governed business figures from semantic models and analytics estates.',
        productionSource: 'Microsoft Fabric, OneLake, Power BI semantic models, and warehouse/lakehouse assets',
        status: configured(process.env.FABRIC_WORKSPACE_ID) || configured(process.env.POWERBI_SEMANTIC_MODEL_ID) ? 'configured' : 'deterministic-demo'
      }
    ]
  };
}

export async function executeTool(name: string, params: Record<string, unknown> = {}): Promise<unknown> {
  const started = Date.now();
  recordAgentEvent({ kind: 'tool.call', label: name, status: 'started', data: { tool: name, parameterKeys: Object.keys(params) } });
  let result: unknown;
  switch (name) {
    case 'getLatestPnL':
      result = { period: 'current-demo-period', revenue: 4880000, grossMarginPct: 63.4, ebitda: 820000, netIncome: 610000, source: 'deterministic-demo' };
      break;
    case 'analyzeBudgetVsActuals':
      result = { period: params.period || 'current-demo-period', totalVariance: -59600, totalVariancePct: -1.21, anomalyCount: 1, source: 'deterministic-demo' };
      break;
    case 'getFinancialKPIs':
      result = { period: params.period || 'current-demo-period', grossMarginPct: 63.4, ebitda: 820000, cashRunwayMonths: 18.6, burnRateMonthly: 438000, revenueGrowthPct: 7.2, netRevenue: 4880000, source: 'deterministic-demo' };
      break;
    case 'detectAnomalies':
      result = { period: params.period || 'current-demo-period', threshold: params.threshold_percent || 10, anomalies: [{ category: 'OPEX', variancePct: 12.4, overBudgetAmount: 59600, severity: 'warning' }], totalAnomalies: 1, source: 'deterministic-demo' };
      break;
    case 'calculateTrend':
      result = { metric: params.metric || 'revenue', periods: [{ period: '2026-03', value: 4620000 }, { period: '2026-04', value: 4740000 }, { period: '2026-05', value: 4880000 }], direction: 'up', overallChangePct: 5.6, source: 'deterministic-demo' };
      break;
    case 'generateFinancialInsights':
      result = { insights: ['Revenue trend is improving.', 'OPEX variance needs owner follow-up.', 'Cash runway remains above operating threshold.'], generatedAt: new Date().toISOString(), source: 'deterministic-demo' };
      break;
    case 'formatBudgetReport':
      result = 'Budget report generated in deterministic mode for ' + (params.period || 'current-demo-period') + '.';
      break;
    case 'createWeeklyBriefingContent':
      result = 'Weekly finance briefing generated in deterministic mode.';
      break;
    case 'formatForTeams':
      result = String(params.content || params.markdown || '').split('|').join(' ').trim() || 'Teams-ready generated briefing.';
      break;
    case 'getMorganIdentity':
      result = { displayName: process.env.AGENT_NAME || 'Generated Morgan-style worker', mailboxUpn: process.env.AGENTIC_USER_UPN || process.env.MORGAN_MAILBOX_UPN || '', meetingInviteAddress: process.env.AGENTIC_USER_UPN || process.env.MORGAN_MEETING_INVITE_EMAIL || '', authConnection: process.env.agentic_connectionName || 'AgenticAuthConnection', source: process.env.AGENTIC_USER_UPN ? 'env' : 'partial' };
      break;
    case 'getMicrosoftIQCapabilityMap':
      result = getMicrosoftIQCapabilityMap();
      break;
    case 'queryWorkIQSignals':
      result = { meetingLoad: 9, financeThreads: 24, pendingApprovals: 4, plannerTasksDue: 7, source: getWorkIqStatus().configured ? 'mcp-ready' : 'deterministic-demo' };
      break;
    case 'queryFoundryIQInsights':
      result = { groundedness: 89, artifactReadiness: 91, traceHealth: configured(process.env.FOUNDRY_PROJECT_ENDPOINT) ? 'configured' : 'demo', source: 'deterministic-demo' };
      break;
    case 'queryFabricIQFinancials':
      result = { semanticModel: process.env.POWERBI_SEMANTIC_MODEL_ID || 'Contoso semantic model', revenue: 4880000, pipelineCoverage: 3.1, netRevenueRetentionPct: 108.2, source: 'deterministic-demo' };
      break;
    case 'synthesizeMicrosoftIQBriefing':
      result = { headline: ${JSON.stringify(role.title + ' operating briefing ready')}, evidence: ['WorkIQ signals', 'Foundry IQ evaluation', 'Fabric IQ figures'], source: 'deterministic-demo' };
      break;
    case 'getTeamsFederationCallingStatus':
      result = getAzureCommsStatus();
      break;
    case 'initiateTeamsFederatedCall':
      result = { queued: false, status: getAzureCommsStatus().configured ? 'adapter-required' : 'not-configured', reason: params.reason || 'No reason provided', source: 'generated-readiness-contract' };
      break;
    case 'scheduleAutonomousCallback':
      result = scheduleAutonomousCallback({ delaySeconds: Number(params.delaySeconds || 300), reason: String(params.reason || 'Generated callback'), target: String(params.target || params.teams_user_aad_oid || '') });
      break;
    case 'listScheduledCallbacks':
      result = listScheduledCallbacks();
      break;
    case 'cancelAutonomousCallback':
      result = cancelAutonomousCallback({ scheduledId: String(params.scheduledId || '') });
      break;
    case 'sendEmail':
    case 'sendTeamsMessage':
    case 'createWordDocument':
    case 'readSharePointData':
    case 'lookupPerson':
      result = { success: true, source: getWorkIqStatus().configured ? 'mcp-ready-placeholder' : 'deterministic-demo', tool: name, params };
      break;
    case 'generateOperatingPlan':
      result = { nextBestAction: 'Run the first CorpGen operating cadence proof.', horizons: ['strategic', 'tactical', 'operational'] };
      break;
    case 'recordMissionTaskCompletion':
      result = { recorded: true, status: params.status || 'completed', evidence: params.evidence || [] };
      break;
    default:
      throw new Error('Unknown tool: ' + name);
  }
  recordAgentEvent({ kind: 'tool.result', label: name, status: 'ok', durationMs: Date.now() - started, data: { tool: name } });
  return result;
}
`;
}

function generatedFederation(workerMesh: TemplateRoleContract[], primaryRoleId: string): string {
  return `export interface WorkerRole {
  id: string;
  title: string;
  domain: string;
  personaSummary: string;
  mandate: string;
  endpoint?: string;
  status: 'local' | 'configured' | 'planned';
}

const workerRoles: WorkerRole[] = ${asSource(workerMesh.map((role) => ({
    id: role.id,
    title: role.title,
    domain: role.domain,
    personaSummary: role.personaSummary,
    mandate: role.mandate,
  status: role.id === primaryRoleId ? 'local' : 'planned'
  })))};

export function getWorkerMesh(): WorkerRole[] {
  return workerRoles.map((role) => ({
    ...role,
    endpoint: process.env['WORKER_' + role.id.toUpperCase().replace(/-/g, '_') + '_ENDPOINT']
  }));
}

export function createWorkerHandoff(input: { from: string; to: string; reason: string; expectedOutput: string }) {
  return {
    id: 'handoff-' + Date.now(),
    ...input,
    evidenceRequired: ['source-role', 'target-role', 'reason', 'expected-output', 'result-summary'],
    status: 'prepared'
  };
}
`;
}

function generatedScheduler(): string {
  return `let schedulerStarted = false;
let lastStartedAt: string | undefined;
const scheduledCallbacks: Array<{ id: string; reason: string; fireAtIso: string; target?: string; status: 'scheduled' | 'cancelled' }> = [];

export function startAutonomousScheduler(): { started: boolean; mode: string; lastStartedAt: string } {
  schedulerStarted = true;
  lastStartedAt = new Date().toISOString();
  return { started: schedulerStarted, mode: 'generated-mock-scheduler', lastStartedAt };
}

export function getAutonomousSchedulerStatus() {
  return {
    configured: Boolean(process.env.SCHEDULED_SECRET),
    started: schedulerStarted,
    lastStartedAt,
    scheduledCallbacks: scheduledCallbacks.filter((callback) => callback.status === 'scheduled').length,
    cadence: '09:00-17:00 local operating window; Azure Functions timer optional when configured.',
    azureFunctionsReady: Boolean(process.env.AzureWebJobsStorage || process.env.AZURE_FUNCTIONS_ENVIRONMENT)
  };
}

export function scheduleAutonomousCallback(input: { delaySeconds?: number; reason?: string; target?: string }) {
  const delaySeconds = Math.max(5, Math.min(Number(input.delaySeconds || 300), 3600));
  const fireAt = new Date(Date.now() + delaySeconds * 1000).toISOString();
  const callback = {
    id: 'callback-' + Date.now(),
    reason: input.reason || 'Generated worker callback',
    fireAtIso: fireAt,
    target: input.target || process.env.CFO_TEAMS_USER_AAD_OID || process.env.AGENTIC_USER_UPN,
    status: 'scheduled' as const
  };
  scheduledCallbacks.unshift(callback);
  return { success: true, mode: 'generated-readiness-contract', ...callback };
}

export function listScheduledCallbacks() {
  return { count: scheduledCallbacks.filter((callback) => callback.status === 'scheduled').length, callbacks: scheduledCallbacks };
}

export function cancelAutonomousCallback(input: { scheduledId?: string }) {
  const callback = scheduledCallbacks.find((item) => item.id === input.scheduledId);
  if (!callback) return { success: false, error: 'No scheduled callback with that id.' };
  callback.status = 'cancelled';
  return { success: true, cancelled: true, scheduledId: callback.id };
}
`;
}

function generatedValueModel(role: TemplateRoleContract): string {
  return `import { getMissionControlSnapshot } from './missionControl.js';

export function getGeneratedCostDashboard() {
  const snapshot = getMissionControlSnapshot();
  const monthlyPlatformCost = 1850;
  const monthlyHoursRecovered = 64;
  const blendedHourlyRate = 145;
  const avoidedManualCost = monthlyHoursRecovered * blendedHourlyRate;
  return {
    role: ${JSON.stringify(role.title)},
    mode: 'deterministic-demo',
    currency: 'USD',
    metrics: {
      monthlyPlatformCost,
      monthlyHoursRecovered,
      avoidedManualCost,
      netMonthlyValue: avoidedManualCost - monthlyPlatformCost,
      paybackDays: Math.max(1, Math.round((monthlyPlatformCost / Math.max(1, avoidedManualCost)) * 30))
    },
    evidence: {
      missionTasks: snapshot.keyTasks.length,
      workerMesh: snapshot.workerMesh.map((worker) => worker.id),
      microsoftIqPillars: snapshot.microsoftIQ.capabilities.map((capability) => capability.pillar),
      readiness: {
        workIQ: snapshot.workIQ.configured,
        azureComms: snapshot.azureComms.configured,
        storage: snapshot.storage.configured,
        security: snapshot.security.configured
      }
    }
  };
}
`;
}

function generatedValueDashboardHtml(blueprint: BlueprintDefinition): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${blueprint.displayName} Value</title>
  <style>
    :root { color-scheme: dark; --bg: #101216; --panel: #181b22; --border: #303642; --text: #f3f5f7; --muted: #a7b0bd; --teal: #36c2b4; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; font-family: Segoe UI, system-ui, sans-serif; background: var(--bg); color: var(--text); padding: 18px; }
    h1 { margin: 0 0 14px; font-size: 20px; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    .metric { border: 1px solid var(--border); border-radius: 8px; background: var(--panel); padding: 12px; min-width: 0; }
    .metric b { display: block; font-size: 20px; margin-bottom: 4px; }
    .metric span { color: var(--muted); font-size: 12px; }
    pre { margin-top: 14px; white-space: pre-wrap; color: var(--muted); font: 12px/1.45 Consolas, monospace; }
  </style>
</head>
<body>
  <h1>${blueprint.displayName} Value Dashboard</h1>
  <div class="grid" id="metrics"></div>
  <pre id="raw">Loading...</pre>
  <script>
    fetch('/api/mission-control/costs').then((response) => response.json()).then((dashboard) => {
      const metrics = dashboard.metrics;
      document.getElementById('metrics').innerHTML = [
        ['Platform cost', metrics.monthlyPlatformCost],
        ['Hours recovered', metrics.monthlyHoursRecovered],
        ['Avoided cost', metrics.avoidedManualCost],
        ['Net value', metrics.netMonthlyValue]
      ].map(([label, value]) => '<div class="metric"><b>' + value + '</b><span>' + label + '</span></div>').join('');
      document.getElementById('raw').textContent = JSON.stringify(dashboard, null, 2);
    });
  </script>
</body>
</html>
`;
}

function generatedAgent(): string {
  return `import { getAzureCommsStatus } from './comms.js';
import { recordAgentEvent } from './observability.js';
import { systemPrompt } from './persona.js';
import { getMissionControlSnapshot, runCorpGenWorkday } from './missionControl.js';
import { executeTool, getMicrosoftIQCapabilityMap, getToolCatalog, getWorkIqStatus } from './tools.js';

export async function handleAgentTurn(input: string) {
  const started = Date.now();
  const normalized = input.toLowerCase();
  recordAgentEvent({ kind: 'agent.reply', label: 'Generated agent turn started', status: 'started', data: { inputLength: input.length } });

  let evidence: unknown;
  let reply: string;
  if (/workday|corpgen|proof|digest/.test(normalized)) {
    evidence = await runCorpGenWorkday({ trigger: 'agent-turn', deliverDigest: /digest|deliver|send/.test(normalized) });
    reply = 'CorpGen workday proof completed with digest readiness and Starfield evidence.';
  } else if (/p&l|pnl|profit|loss|financial/.test(normalized)) {
    evidence = await executeTool('getLatestPnL', {});
    reply = 'Financial proof generated from the deterministic P&L tool path.';
  } else if (/iq|briefing|business insight/.test(normalized)) {
    evidence = await executeTool('synthesizeMicrosoftIQBriefing', {});
    reply = 'Microsoft IQ briefing generated from WorkIQ, Foundry IQ, and Fabric IQ readiness.';
  } else if (/call|voice|teams|acs/.test(normalized)) {
    evidence = getAzureCommsStatus();
    reply = 'Azure comms and Teams federation readiness checked.';
  } else {
    evidence = getMissionControlSnapshot();
    reply = 'Mission Control snapshot prepared with job contract, tools, worker mesh, and readiness evidence.';
  }

  recordAgentEvent({ kind: 'agent.reply', label: 'Generated agent turn completed', status: 'ok', durationMs: Date.now() - started });
  return {
    reply,
    evidence,
    systemPrompt,
    toolCount: getToolCatalog().length,
    workIQ: getWorkIqStatus(),
    microsoftIQ: getMicrosoftIQCapabilityMap()
  };
}
`;
}

function generatedMissionControl(role: TemplateRoleContract, blueprint: BlueprintDefinition, flags: Record<string, boolean>): string {
  const keyTasks = [
    { id: 'operating-cadence', title: 'Run operating cadence', cadence: 'daily', priority: 1, tools: ['generateOperatingPlan', 'queryWorkIQSignals'], subAgents: ['ai-kanban'], expectedOutputs: ['next best action', 'owner/risk summary', 'proof record'] },
    { id: 'microsoft-iq-briefing', title: 'Synthesize Microsoft IQ briefing', cadence: 'daily', priority: 1, tools: ['synthesizeMicrosoftIQBriefing', 'queryFabricIQFinancials', 'queryFoundryIQInsights'], subAgents: ['cfo', 'ceo'], expectedOutputs: ['headline', 'evidence list', 'production path'] },
    { id: 'workiq-follow-through', title: 'Check WorkIQ follow-through', cadence: 'daily', priority: 2, tools: ['queryWorkIQSignals', 'sendTeamsMessage', 'sendEmail'], subAgents: ['coo'], expectedOutputs: ['meetings', 'approvals', 'planner tasks', 'stakeholder update'] },
    { id: 'comms-escalation-readiness', title: 'Verify Azure comms escalation readiness', cadence: 'on_demand', priority: 2, tools: ['getTeamsFederationCallingStatus'], subAgents: ['avatar'], expectedOutputs: ['ACS readiness', 'federation command', 'voice/video roadmap'] },
    { id: 'starfield-proof', title: 'Publish Beta Starfield proof', cadence: 'continuous', priority: 3, tools: ['getMicrosoftIQCapabilityMap'], subAgents: ['avatar', 'ai-kanban'], expectedOutputs: ['nodes', 'links', 'active evidence path'] }
  ];
  return `import { getAzureCommsStatus } from './comms.js';
import { getWorkerMesh } from './federation.js';
import { getRecentAgentEvents, getAgentEventStats, recordAgentEvent } from './observability.js';
import { agentProfile } from './persona.js';
import { getAutonomousSchedulerStatus } from './scheduler.js';
import { getSecurityStatus } from './security.js';
import { getStorageStatus } from './storage.js';
import { executeTool, getMicrosoftIQCapabilityMap, getToolCatalog, getWorkIqStatus } from './tools.js';

export const missionJobDescription = ${asSource({
    title: role.title,
    purpose: role.mandate,
    reportsTo: role.id === 'ceo' ? 'Board / executive operator' : role.id === 'coo' ? 'Chief Executive Officer' : 'Chief Financial Officer',
    mandate: [role.mandate],
    autonomyPrinciples: role.autonomyPrinciples,
    customerVisibleInstructions: [
      'Run the operating cadence with visible evidence.',
      'Use Microsoft IQ before broad business conclusions.',
      'Show tools, sub-agents, memory, governance, and active paths in Beta Starfield.',
      'Use Azure comms readiness for urgent voice escalation when configured.',
      'Record task completions, blockers, and digest delivery status.'
    ],
    escalationRules: role.escalationRules,
    successMeasures: role.successMeasures
  })};

export const keyTasks = ${asSource(keyTasks)};

const taskRecords: Array<{ id: string; taskId: string; title: string; status: string; summary: string; evidence: string[]; completedAt: string }> = [];

export function getStarfieldGraph() {
  const toolNodes = getToolCatalog().slice(0, 12).map((tool) => ({ id: 'tool-' + tool.name, label: tool.name, type: 'tool', group: tool.source, status: tool.configured ? 'configured' : 'demo' }));
  const taskNodes = keyTasks.map((task) => ({ id: 'task-' + task.id, label: task.title, type: 'task', group: 'mission', status: task.cadence }));
  const workerNodes = getWorkerMesh().map((worker) => ({ id: 'worker-' + worker.id, label: worker.title, type: 'agent', group: 'worker-mesh', status: worker.status }));
  const nodes = [
    { id: 'core', label: agentProfile.name, type: 'core', group: 'core', status: 'online' },
    { id: 'job', label: missionJobDescription.title, type: 'instruction', group: 'job-contract', status: 'active' },
    { id: 'microsoft-iq', label: 'Microsoft IQ', type: 'tool', group: 'iq', status: 'active' },
    { id: 'workiq', label: 'WorkIQ / MCP / Graph', type: 'tool', group: 'microsoft365', status: getWorkIqStatus().configured ? 'configured' : 'demo' },
    { id: 'azure-comms', label: 'Azure Comms / Teams', type: 'communication', group: 'voice', status: getAzureCommsStatus().configured ? 'configured' : 'needs-config' },
    { id: 'governance', label: 'Governance', type: 'governance', group: 'control', status: 'active' },
    ...toolNodes,
    ...taskNodes,
    ...workerNodes
  ];
  const links = [
    { source: 'core', target: 'job', type: 'instruction' },
    { source: 'core', target: 'microsoft-iq', type: 'capability' },
    { source: 'microsoft-iq', target: 'workiq', type: 'context' },
    { source: 'core', target: 'azure-comms', type: 'communication' },
    { source: 'core', target: 'governance', type: 'control' },
    ...taskNodes.map((task) => ({ source: 'core', target: task.id, type: 'task-flow' })),
    ...toolNodes.map((tool) => ({ source: 'core', target: tool.id, type: 'tool-use' })),
    ...workerNodes.map((worker) => ({ source: 'core', target: worker.id, type: 'agent-link' }))
  ];
  return { nodes, links, stats: { nodes: nodes.length, links: links.length, events: getRecentAgentEvents().length } };
}

export function getMissionControlSnapshot() {
  return {
    agent: agentProfile,
    generatedFrom: ${asSource({ blueprint: blueprint.name, version: blueprint.version, features: blueprint.features, flags })},
    jobDescription: missionJobDescription,
    keyTasks,
    microsoftIQ: getMicrosoftIQCapabilityMap(),
    tools: getToolCatalog(),
    workIQ: getWorkIqStatus(),
    azureComms: getAzureCommsStatus(),
    workerMesh: getWorkerMesh(),
    scheduler: getAutonomousSchedulerStatus(),
    storage: getStorageStatus(),
    security: getSecurityStatus(),
    starfield: getStarfieldGraph(),
    observability: { stats: getAgentEventStats(), recentEvents: getRecentAgentEvents(20) },
    today: { date: new Date().toISOString().slice(0, 10), records: taskRecords, completed: taskRecords.filter((record) => record.status === 'completed').length },
    nextBestAction: 'Run /api/mission-control/run-workday to produce the first CorpGen proof record.'
  };
}

export async function runCorpGenWorkday(input: { trigger?: string; deliverDigest?: boolean } = {}) {
  const runId = 'workday-' + Date.now();
  recordAgentEvent({ kind: 'mission.workday', label: 'CorpGen workday started', status: 'started', data: { runId, trigger: input.trigger || 'manual' } });
  const briefing = await executeTool('synthesizeMicrosoftIQBriefing', { audience: missionJobDescription.reportsTo });
  const workIq = await executeTool('queryWorkIQSignals', { focus: missionJobDescription.title });
  const comms = await executeTool('getTeamsFederationCallingStatus', {});
  const record = {
    id: runId + '-record',
    taskId: 'microsoft-iq-briefing',
    title: 'Microsoft IQ operating proof',
    status: 'completed',
    summary: 'Generated a role-specific operating proof using Microsoft IQ, WorkIQ readiness, Azure comms status, and Starfield evidence.',
    evidence: ['briefing', 'workiq', 'azure-comms', 'starfield', 'worker-mesh'],
    completedAt: new Date().toISOString()
  };
  taskRecords.unshift(record);
  recordAgentEvent({ kind: 'mission.task', label: record.title, status: 'ok', data: { runId, taskId: record.taskId } });
  const digestDelivery = {
    runId,
    enabled: input.deliverDigest === true,
    document: { enabled: true, status: input.deliverDigest ? 'created' : 'skipped', source: input.deliverDigest ? 'generated-local-proof' : 'dry-run' },
    email: { enabled: true, status: input.deliverDigest ? 'sent' : 'skipped', source: input.deliverDigest ? 'generated-demo-delivery' : 'dry-run' },
    teams: { enabled: true, status: input.deliverDigest ? 'sent' : 'skipped', source: input.deliverDigest ? 'generated-demo-delivery' : 'dry-run' }
  };
  recordAgentEvent({ kind: 'mission.workday', label: 'CorpGen workday completed', status: 'ok', data: { runId, digestDelivery } });
  return { runId, record, briefing, workIq, comms, digestDelivery, starfield: getStarfieldGraph() };
}
`;
}

function generatedIndex(): string {
  return `import express, { type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleAgentTurn } from './agent.js';
import { getAgent365SdkStatus } from './agent365Sdk.js';
import { getAzureCommsStatus } from './comms.js';
import { createWorkerHandoff, getWorkerMesh } from './federation.js';
import { getRecentAgentEvents } from './observability.js';
import { getMissionControlSnapshot, getStarfieldGraph, runCorpGenWorkday } from './missionControl.js';
import { getSecurityStatus } from './security.js';
import { getStorageStatus } from './storage.js';
import { getMicrosoftIQCapabilityMap, getToolCatalog, getWorkIqStatus } from './tools.js';
import { getGeneratedCostDashboard } from './valueModel.js';

const app = express();
const dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: '2mb' }));

app.get('/', (_request, response: Response) => response.redirect(302, '/mission-control'));
app.get('/api/health', (_request, response: Response) => {
  response.json({ ok: true, service: 'generated-morgan-blueprint-agent', missionControl: '/mission-control', configuration: getMissionControlSnapshot(), storage: getStorageStatus(), security: getSecurityStatus() });
});
app.get('/mission-control', (_request, response: Response) => response.sendFile(path.join(dirname, 'mission-control.html')));
app.get('/mission-control/costs', (_request, response: Response) => response.sendFile(path.join(dirname, 'value-dashboard.html')));
app.get('/voice', (_request, response: Response) => response.sendFile(path.join(dirname, 'voice.html')));
app.get('/avatar', (_request, response: Response) => response.sendFile(path.join(dirname, 'voice.html')));
app.get('/api/mission-control', (_request, response: Response) => response.json(getMissionControlSnapshot()));
app.get('/api/mission-control/costs', (_request, response: Response) => response.json(getGeneratedCostDashboard()));
app.post('/api/mission-control/run-workday', async (request, response: Response) => response.json({ ok: true, result: await runCorpGenWorkday(request.body || {}) }));
app.get('/api/mission-control/mindmap', (_request, response: Response) => response.json(getStarfieldGraph()));
app.get('/api/mission-control/events', (request, response: Response) => response.json({ events: getRecentAgentEvents(Number(request.query.limit) || 100) }));
app.get('/api/mission-control/teams-call/status', (_request, response: Response) => response.json({ ok: true, status: getAzureCommsStatus() }));
app.get('/api/voice/status', (_request, response: Response) => response.json({ ok: true, voice: getAzureCommsStatus() }));
app.get('/api/storage/status', (_request, response: Response) => response.json(getStorageStatus()));
app.get('/api/security/status', (_request, response: Response) => response.json(getSecurityStatus()));
app.get('/api/tools', (_request, response: Response) => response.json({ tools: getToolCatalog() }));
app.get('/api/workiq/status', (_request, response: Response) => response.json(getWorkIqStatus()));
app.get('/api/microsoft-iq', (_request, response: Response) => response.json(getMicrosoftIQCapabilityMap()));
app.get('/api/agent365/status', (_request, response: Response) => response.json(getAgent365SdkStatus()));
app.get('/api/workers', (_request, response: Response) => response.json({ workers: getWorkerMesh() }));
app.post('/api/workers/handoff', (request, response: Response) => response.json({ ok: true, handoff: createWorkerHandoff(request.body) }));
app.post('/api/agent/turn', async (request, response: Response) => response.json({ ok: true, result: await handleAgentTurn(String(request.body?.input || '')) }));
app.post('/api/messages', async (request, response: Response) => {
  const input = String(request.body?.text || request.body?.input || request.body?.value?.text || JSON.stringify(request.body || {}));
  const result = await handleAgentTurn(input);
  response.json({
    type: 'message',
    text: result.reply,
    channelData: {
      agent365: getAgent365SdkStatus(),
      missionControlNextAction: getMissionControlSnapshot().nextBestAction,
      boundary: 'Generated Agent 365 messaging adapter; replace with final tenant-authenticated Microsoft 365 channel adapter before production.'
    }
  });
});
app.get('/responses/health', (_request, response: Response) => response.json({ status: 'ready', protocol: 'responses', agent: process.env.AGENT_NAME || 'generated-morgan-blueprint-agent', timestamp: new Date().toISOString() }));
app.post('/responses', async (request, response: Response) => {
  const input = typeof request.body?.input === 'string' ? request.body.input : JSON.stringify(request.body?.input || '');
  const result = await handleAgentTurn(input);
  response.json({
    id: 'resp-' + Date.now(),
    object: 'response',
    output_text: result.reply + ' Next best action: ' + getMissionControlSnapshot().nextBestAction,
    metadata: { mode: 'generated-mock-responses', toolCount: result.toolCount }
  });
});

const port = Number(process.env.PORT || 8088);
const host = process.env.HOST || '0.0.0.0';
app.listen(port, host, () => console.log('Generated Morgan-style agent listening on ' + host + ':' + port));
`;
}

function generatedMissionControlHtml(blueprint: BlueprintDefinition): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${blueprint.displayName} Mission Control</title>
  <style>
    :root { color-scheme: dark; --bg: #101216; --panel: #181b22; --border: #303642; --text: #f3f5f7; --muted: #a7b0bd; --teal: #36c2b4; --amber: #f0b429; --blue: #5b8def; --red: #e05858; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; font-family: Segoe UI, system-ui, sans-serif; background: var(--bg); color: var(--text); }
    header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 22px; border-bottom: 1px solid var(--border); background: #151820; }
    h1 { margin: 0; font-size: 18px; }
    main { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; padding: 16px; }
    section { border: 1px solid var(--border); border-radius: 8px; background: var(--panel); min-width: 0; }
    h2 { margin: 0; font-size: 14px; padding: 12px 14px; border-bottom: 1px solid var(--border); }
    .body { padding: 12px 14px; }
    .wide { grid-column: 1 / -1; }
    .metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
    .metric, .card { border: 1px solid var(--border); border-radius: 8px; background: #141922; padding: 10px; }
    .metric b { display: block; font-size: 20px; margin-bottom: 4px; }
    .metric span, .muted { color: var(--muted); font-size: 12px; }
    button { border: 1px solid var(--teal); border-radius: 8px; background: var(--teal); color: #061412; padding: 9px 12px; font-weight: 700; cursor: pointer; }
    pre { white-space: pre-wrap; margin: 0; color: var(--muted); font: 12px/1.45 Consolas, monospace; max-height: 320px; overflow: auto; }
    .starfield { min-height: 360px; position: relative; overflow: hidden; background: radial-gradient(circle at center, #17222f, #0d1016); }
    .node { position: absolute; transform: translate(-50%, -50%); border: 1px solid rgba(255,255,255,.22); background: rgba(54,194,180,.12); border-radius: 999px; padding: 6px 8px; font-size: 11px; max-width: 140px; overflow-wrap: anywhere; box-shadow: 0 0 16px rgba(54,194,180,.25); }
    .node.core { background: rgba(54,194,180,.9); color: #061412; font-weight: 800; }
    .node.tool { border-color: rgba(240,180,41,.45); background: rgba(240,180,41,.12); }
    .node.agent { border-color: rgba(91,141,239,.55); background: rgba(91,141,239,.12); }
  </style>
</head>
<body>
  <header>
    <div><h1>${blueprint.displayName} Mission Control</h1><div class="muted">Generated Morgan-style operating system</div></div>
    <button id="run">Run CorpGen Workday</button>
  </header>
  <main>
    <section class="wide"><h2>Operating Metrics</h2><div class="body metrics" id="metrics"></div></section>
    <section><h2>Job Contract</h2><div class="body"><pre id="job"></pre></div></section>
    <section><h2>Readiness</h2><div class="body"><pre id="readiness"></pre></div></section>
    <section class="wide"><h2>Beta Starfield</h2><div class="body starfield" id="starfield"></div></section>
    <section class="wide"><h2>Latest Proof</h2><div class="body"><pre id="proof"></pre></div></section>
  </main>
  <script>
    async function loadSnapshot() {
      const snapshot = await fetch('/api/mission-control').then((response) => response.json());
      document.getElementById('metrics').innerHTML = [
        ['Tasks', snapshot.keyTasks.length],
        ['Tools', snapshot.tools.length],
        ['Workers', snapshot.workerMesh.length],
        ['Events', snapshot.observability.recentEvents.length]
      ].map(([label, value]) => '<div class="metric"><b>' + value + '</b><span>' + label + '</span></div>').join('');
      document.getElementById('job').textContent = JSON.stringify(snapshot.jobDescription, null, 2);
      document.getElementById('readiness').textContent = JSON.stringify({ workIQ: snapshot.workIQ.configured, azureComms: snapshot.azureComms, scheduler: snapshot.scheduler }, null, 2);
      renderStarfield(snapshot.starfield);
    }
    function renderStarfield(graph) {
      const shell = document.getElementById('starfield');
      shell.innerHTML = '';
      graph.nodes.forEach((node, index) => {
        const angle = (index / Math.max(1, graph.nodes.length)) * Math.PI * 2;
        const radius = node.id === 'core' ? 0 : 38 + (index % 4) * 11;
        const x = node.id === 'core' ? 50 : 50 + Math.cos(angle) * radius;
        const y = node.id === 'core' ? 50 : 50 + Math.sin(angle) * radius * 0.72;
        const el = document.createElement('div');
        el.className = 'node ' + node.type;
        el.style.left = Math.max(7, Math.min(93, x)) + '%';
        el.style.top = Math.max(9, Math.min(91, y)) + '%';
        el.textContent = node.label;
        shell.appendChild(el);
      });
    }
    document.getElementById('run').addEventListener('click', async () => {
      const result = await fetch('/api/mission-control/run-workday', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trigger: 'mission-control', deliverDigest: true }) }).then((response) => response.json());
      document.getElementById('proof').textContent = JSON.stringify(result, null, 2);
      await loadSnapshot();
    });
    loadSnapshot();
  </script>
</body>
</html>
`;
}

function generatedSmokeTest(): string {
  return `import { existsSync, readFileSync } from 'node:fs';
import { getAgent365SdkStatus } from '../dist/agent365Sdk.js';
import { handleAgentTurn } from '../dist/agent.js';
import { getAzureCommsStatus } from '../dist/comms.js';
import { getWorkerMesh } from '../dist/federation.js';
import { getMissionControlSnapshot, runCorpGenWorkday } from '../dist/missionControl.js';
import { getSecurityStatus } from '../dist/security.js';
import { getStorageStatus } from '../dist/storage.js';
import { getToolCatalog, getWorkIqStatus } from '../dist/tools.js';
import { getGeneratedCostDashboard } from '../dist/valueModel.js';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

assert(existsSync('dist/mission-control.html'), 'Mission Control static asset was not copied.');
assert(existsSync('dist/value-dashboard.html'), 'Value dashboard static asset was not copied.');
assert(existsSync('dist/voice.html'), 'Voice static asset was not copied.');
assert(existsSync('a365.config.template.json'), 'Missing Agent 365 CLI config template.');
assert(existsSync('agent365.sdk.json'), 'Missing Agent 365 SDK manifest.');
assert(existsSync('manifest/manifest.json'), 'Missing Microsoft 365 app manifest.');
assert(existsSync('manifest/agenticUserTemplateManifest.json'), 'Missing Agent 365 agentic user template.');
const packageJson = readJson('package.json');
assert(packageJson.dependencies['@microsoft/opentelemetry'], 'Missing Agent 365 OpenTelemetry SDK dependency.');
assert(packageJson.dependencies['@microsoft/agents-a365-observability'], 'Missing Agent 365 observability SDK dependency.');
assert(packageJson.scripts['agent365:setup:dry-run'], 'Missing Agent 365 setup dry-run script.');
assert(packageJson.scripts['agent365:publish'], 'Missing Agent 365 publish script.');
assert(packageJson.scripts['agent365:deploy'], 'Missing Agent 365 deploy script.');
assert(packageJson.scripts['framework:verify'], 'Missing Microsoft Agent Framework verification script.');
assert(existsSync('agent-framework.manifest.json'), 'Missing Microsoft Agent Framework manifest.');
assert(existsSync('docs/microsoft-agent-framework.md'), 'Missing Microsoft Agent Framework documentation.');
assert(existsSync('verification/agent-framework-readiness.mjs'), 'Missing Microsoft Agent Framework readiness verifier.');
const toolingManifest = readJson('ToolingManifest.json');
assert(toolingManifest.mcpServers.every((server) => server.mcpServerName && server.mcpServerUniqueName && server.scope && server.audience), 'ToolingManifest entries must use Agent 365 CLI MCP fields.');
const agent365Sdk = getAgent365SdkStatus();
assert(agent365Sdk.cliConfigReady === true && agent365Sdk.sdkPackagesDeclared === true, 'Missing Agent 365 SDK status evidence.');
assert(agent365Sdk.agentFrameworkStrategyDeclared === true, 'Missing Agent Framework strategy status evidence.');
const snapshot = getMissionControlSnapshot();
assert(snapshot.keyTasks.length >= 5, 'Expected generated key tasks.');
assert(snapshot.tools.length >= 10, 'Expected generated tool catalog.');
assert(snapshot.starfield.nodes.length > snapshot.keyTasks.length, 'Expected Beta Starfield graph nodes.');
assert(snapshot.storage.memoryFallback === true, 'Expected generated storage fallback.');
assert(snapshot.security.approvalBoundaries.length >= 4, 'Expected generated security boundaries.');
assert(getToolCatalog().some((tool) => tool.name === 'synthesizeMicrosoftIQBriefing'), 'Missing Microsoft IQ briefing tool.');
assert(getToolCatalog().some((tool) => tool.name === 'scheduleAutonomousCallback'), 'Missing autonomous callback tool.');
assert(getToolCatalog().some((tool) => tool.name === 'getMorganIdentity'), 'Missing Agent 365 identity tool.');
assert(getWorkIqStatus().pillars.length >= 9, 'Missing WorkIQ pillars.');
assert(getWorkerMesh().some((worker) => worker.id === 'ceo'), 'Missing CEO worker role.');
assert(getWorkerMesh().some((worker) => worker.id === 'avatar'), 'Missing Avatar worker role.');
assert(getWorkerMesh().some((worker) => worker.id === 'ai-kanban'), 'Missing AI Kanban worker role.');
assert(typeof getAzureCommsStatus().federationAdminCommand === 'string', 'Missing ACS federation command.');
assert(getStorageStatus().memoryFallback === true, 'Missing storage status.');
assert(getSecurityStatus().approvalBoundaries.includes('voice-escalation'), 'Missing security approval boundary.');
assert(getGeneratedCostDashboard().metrics.netMonthlyValue > 0, 'Missing cost/value dashboard model.');
const workday = await runCorpGenWorkday({ trigger: 'smoke', deliverDigest: true });
assert(workday.record.status === 'completed', 'CorpGen workday did not complete.');
assert(workday.starfield.nodes.length > 0, 'CorpGen workday did not return Starfield evidence.');
const turn = await handleAgentTurn('latest P&L and Microsoft IQ proof');
assert(turn.reply.length > 0, 'Generated agent turn did not produce a reply.');
console.log(JSON.stringify({ ok: true, keyTasks: snapshot.keyTasks.length, tools: snapshot.tools.length, workers: getWorkerMesh().length, starfieldNodes: snapshot.starfield.nodes.length, runId: workday.runId, agentReply: turn.reply, agent365: agent365Sdk }, null, 2));
`;
}

function generatedOperatingModelDoc(role: TemplateRoleContract): string {
  return `# Generated Operating Model

This generated worker uses the Morgan D-CFO blueprint pattern for ${role.title}.

## Included Systems

- Role/job contract and autonomy rules.
- Mission Control operating snapshot.
- CorpGen workday proof harness.
- Microsoft IQ command layer.
- WorkIQ/MCP/Graph readiness contract.
- Azure Communication Services and Teams federation readiness.
- Beta Starfield / Agent Mind graph.
- CFO/COO/CEO worker mesh.
- Agent turn loop and /responses wrapper.
- Value dashboard model and static dashboard.
- Voice/avatar readiness shell.
- Storage, security, and approval-boundary readiness.
- Foundry /responses compatibility route.
- Agent 365 governance metadata.
- Agent 365 DevTools CLI config, Microsoft 365 app manifest, /api/messages route, and SDK observability package map.

## Live Integration Boundary

The generated repo is deterministic until tenant resources are configured. MCP, Graph, ACS, Foundry, Fabric, Cosmos, Application Insights, and Agent 365 CLI deployment are all represented as readiness contracts with environment-variable switches. Attach live adapters only after local npm run verify and npm run agent365:verify pass, then record a365 setup/publish/deploy evidence.
`;
}

function generatedEphemeralWorkerContract(blueprint: BlueprintDefinition): string {
  const contract = blueprint.ephemeralWorkers;
  if (!contract) {
    return '';
  }
  const approvedCapabilityIds = contract.capabilityCatalog.capabilities.map((capability) => capability.id);
  const sharedConsultationPolicy = sharedConsultationPolicyMetadata(blueprint);
  return `export type EphemeralWorkerMutationMode = 'read-only';

export interface EphemeralWorkerSelection {
  personaInstructions: string;
  capabilityIds: string[];
  workflowId: string;
}

export interface EphemeralWorkerCapability {
  id: string;
  description: string;
  mutationMode: EphemeralWorkerMutationMode;
}

export interface EphemeralModelRouting {
  profileId: string;
  deploymentName: string;
  policyVersion: 'economics-v1';
  inputUsdPerMillionTokens: number;
  outputUsdPerMillionTokens: number;
  maxTaskCostUsd: number;
  qualityFloor: number;
  selectionReason: string;
  score: number;
}

export interface EphemeralWorkerTask {
  schemaVersion: '1.0.0';
  taskId: string;
  workflowId: string;
  idempotencyKey: string;
  parentAgent: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  correlationId: string;
  policyVersion: '1';
  modelRouting?: EphemeralModelRouting;
  status: 'queued' | 'claimed' | 'running' | 'completed' | 'failed' | 'cancelled' | 'expired';
  persona: { name: string; instructions: string; instructionsSha256: string };
  objective: string;
  capabilities: EphemeralWorkerCapability[];
  authorization: { tenantId: string; resourceGroup: string; mutationMode: EphemeralWorkerMutationMode };
  limits: { maxDurationSeconds: number; maxOutputTokens: number; maxModelTokens: number };
  input: { contextRef?: string; outputLabel?: string };
  taskHash: string;
  execution: {
    attempt: number;
    workerId?: string;
    startedAt?: string;
    completedAt?: string;
    leaseExpiresAt?: string;
  };
  outputRef?: string;
  output?: Record<string, unknown>;
  provenance?: Array<{ source: string; observedAt: string; evidenceRef?: string }>;
  usage?: { promptTokens?: number; completionTokens?: number; durationMs?: number; modelCostUsd?: number };
  error?: string;
}

export type EphemeralWorkerResult = EphemeralWorkerTask & {
  status: 'completed' | 'failed' | 'cancelled' | 'expired';
};

export interface EphemeralWorkerQueueMessage {
  schemaVersion: '1.0.0';
  taskId: string;
  workflowId: string;
  taskHash: string;
  expiresAt: string;
}

export const ephemeralWorkerContract = ${asSource({
    executionBackend: contract.executionBackend,
    broker: contract.broker,
    stateStore: contract.stateStore,
    outputStore: contract.outputStore,
    defaultMutationMode: contract.defaultMutationMode,
    schemaVersion: '1.0.0',
    runtimePolicyVersion: '1',
    policyVersion: contract.policyVersion,
    personaProfileVersion: contract.personaProfileVersion,
    approvedCapabilityIds,
    sharedConsultationPolicy
  })};

/**
 * Data contract only. The operator-owned Morgan control plane resolves these IDs
 * to implementations; generated code must never manufacture endpoints, tools,
 * identities, tenants, RBAC roles, or secrets.
 *
 * Flux Ledger model selection is server-owned and evidence-driven.
 * Prompts and agents cannot choose models, endpoints, prices, identities, or permissions.
 */
export function rejectUnknownCapabilityIds(capabilityIds: string[]): void {
  const approved = new Set<string>(ephemeralWorkerContract.approvedCapabilityIds);
  const unknown = capabilityIds.find((capabilityId) => !approved.has(capabilityId));
  if (unknown) {
    throw new Error('Unknown ephemeral worker capability ID denied: ' + unknown);
  }
}
`;
}

function sharedConsultationPolicyMetadata(blueprint: BlueprintDefinition) {
  const policy = blueprint.ephemeralWorkers?.sharedConsultationPolicy;
  return {
    metadataKind: 'declarative-planning-only',
    declarationOwner: 'operator',
    defaultEnabled: false,
    enabled: policy?.enabled === true,
    capabilityId: policy?.capabilityId ?? null,
    mutationMode: policy?.mutationMode ?? null,
    reuseBoundary: policy?.reuseBoundary ?? null,
    missingEvidence: policy?.missingEvidence ?? null,
    callerSuppliedPermissionsAccepted: false,
    runtimeEnforcement: {
      owner: 'Morgan Flux',
      requiredWhenEnabled: true,
      performedByGeneratedFactoryCode: false,
      statement: 'Generated Factory output records this declaration only; Morgan Flux owns runtime enforcement.'
    }
  };
}

function generatedEphemeralWorkerPlan(blueprint: BlueprintDefinition): string {
  const contract = blueprint.ephemeralWorkers;
  if (!contract) {
    return '';
  }
  const sharedConsultationPolicy = sharedConsultationPolicyMetadata(blueprint);
  return `${asSource({
    kind: 'morgan-ephemeral-worker-plan',
    schemaVersion: '1.0.0',
    separateFrom: ['agent-365-blueprint-instance', 'foundry-hosted-container'],
    task: {
      firstProductionTask: 'read-only Azure inventory/cost analysis'
    },
    executionBackend: contract.executionBackend,
    broker: contract.broker,
    stateStore: contract.stateStore,
    outputStore: contract.outputStore,
    scaling: {
      minExecutions: contract.minExecutions,
      maxExecutions: contract.maxExecutions,
      cooldownSeconds: contract.cooldownSeconds
    },
    limits: contract.perTaskLimits,
    mutationMode: contract.defaultMutationMode,
    runtimePolicyVersion: '1',
    resourceNameReferences: contract.resourceNames,
    policyVersion: contract.policyVersion,
    personaProfileVersion: contract.personaProfileVersion,
    sharedConsultationPolicy,
    approvedCapabilities: contract.capabilityCatalog.capabilities,
    modelRouting: {
      selectionOwner: 'operator',
      selectionImplementation: 'Flux Ledger',
      policyVersion: 'economics-v1',
      evidenceDriven: true,
      failClosed: true,
      taskResultFields: [
        'profileId',
        'deploymentName',
        'policyVersion',
        'inputUsdPerMillionTokens',
        'outputUsdPerMillionTokens',
        'maxTaskCostUsd',
        'qualityFloor',
        'selectionReason',
        'score'
      ],
      generatedRepositoryMayNotChoose: [
        'model',
        'endpoint',
        'price',
        'identity',
        'permission'
      ],
      statement: 'Prompts and agents cannot choose models, endpoints, prices, identities, or permissions; Flux Ledger selection is operator-owned and evidence-driven.'
    },
    capabilityResolution: {
      owner: contract.capabilityCatalog.owner,
      resolver: 'operator-owned Morgan control plane',
      failClosed: true,
      generatedRepositoryMayNotDeclare: [
        'capability implementation',
        'endpoint',
        'identity',
        'tenant',
        'RBAC role',
        'secret'
      ]
    },
    queueMessage: ['schemaVersion', 'taskId', 'workflowId', 'taskHash', 'expiresAt'],
    taskLifecycle: ['queued', 'claimed', 'running', 'completed', 'failed', 'cancelled', 'expired'],
    lifecycle: ['validate task', 'authorize against capability catalog', 'enqueue bounded queue message', 'execute ACA Job', 'persist task lifecycle', 'write result ref', 'expire worker'],
    deploymentEvidence: 'none; planning contract only'
  })}\n`;
}

export function createBlueprintFiles(blueprint: BlueprintDefinition): GeneratedFile[] {
  const role = roleContract(blueprint);
  const flags = featureFlags(blueprint);
  const integrations = integrationFlags(blueprint);
  const workerMesh = generatedWorkerMesh(role);

  return [
    { path: 'package.json', content: generatedPackageJson(blueprint) },
    { path: 'README.md', content: generatedReadme(blueprint, role) },
    { path: 'tsconfig.json', content: generatedTsConfig() },
    { path: '.env.template', content: generatedEnvTemplate() },
    { path: 'Dockerfile', content: generatedDockerfile() },
    { path: '.dockerignore', content: generatedDockerIgnore() },
    { path: '.gitignore', content: generatedGitIgnore() },
    { path: '.foundry/agent-metadata.yaml', content: generatedFoundryMetadata(blueprint, role) },
    { path: '.vscode/tasks.json', content: generatedVscodeTasks() },
    { path: '.vscode/launch.json', content: generatedVscodeLaunch() },
    { path: 'agent.yaml', content: generatedAgentYaml(blueprint) },
    { path: 'agent365.blueprint.json', content: generatedAgent365Metadata(blueprint, role) },
    { path: 'agent365.sdk.json', content: generatedAgent365SdkManifest(blueprint) },
    { path: 'agent-framework.manifest.json', content: generatedAgentFrameworkManifest(blueprint, role) },
    { path: 'cost-estimate.json', content: generatedBlueprintCostEstimate(blueprint) },
    { path: 'a365.config.json', content: generatedAgent365CliConfig(blueprint, role) },
    { path: 'a365.config.template.json', content: generatedAgent365CliConfigTemplate(blueprint, role) },
    { path: 'ToolingManifest.json', content: generatedToolingManifest() },
    { path: 'manifest/manifest.json', content: generatedMicrosoft365Manifest(blueprint, role) },
    { path: 'manifest/agenticUserTemplateManifest.json', content: generatedAgenticUserManifest(blueprint, role) },
    { path: 'scripts/copy-static.cjs', content: generatedCopyStaticScript() },
    { path: 'src/agent.ts', content: generatedAgent() },
    { path: 'src/agent365Sdk.ts', content: generatedAgent365SdkStatus() },
    { path: 'src/persona.ts', content: generatedPersona(role, blueprint, flags, integrations) },
    { path: 'src/observability.ts', content: generatedObservability() },
    { path: 'src/security.ts', content: generatedSecurity() },
    { path: 'src/storage.ts', content: generatedStorage() },
    { path: 'src/comms.ts', content: generatedComms() },
    { path: 'src/tools.ts', content: generatedTools(role) },
    { path: 'src/federation.ts', content: generatedFederation(workerMesh, role.id) },
    { path: 'src/scheduler.ts', content: generatedScheduler() },
    { path: 'src/missionControl.ts', content: generatedMissionControl(role, blueprint, flags) },
    { path: 'src/valueModel.ts', content: generatedValueModel(role) },
    { path: 'src/index.ts', content: generatedIndex() },
    { path: 'src/mission-control.html', content: generatedMissionControlHtml(blueprint) },
    { path: 'src/value-dashboard.html', content: generatedValueDashboardHtml(blueprint) },
    { path: 'src/voice.html', content: generatedVoiceHtml(blueprint) },
    { path: 'verification/agent365-cli-readiness.mjs', content: generatedAgent365CliReadiness() },
    { path: 'verification/agent365-api-readiness.mjs', content: generatedAgent365ApiReadiness() },
    { path: 'verification/agent365-deploy-compat.mjs', content: generatedAgent365DeployCompat() },
    { path: 'verification/agent-framework-readiness.mjs', content: generatedAgentFrameworkReadiness() },
    { path: 'verification/smoke.mjs', content: generatedSmokeTest() },
    { path: 'docs/agent365-cli-deployment.md', content: generatedAgent365DeploymentDoc(blueprint) },
    { path: 'docs/microsoft-agent-framework.md', content: generatedAgentFrameworkDoc(blueprint, role) },
    { path: 'docs/operating-model.md', content: generatedOperatingModelDoc(role) },
    ...(blueprint.ephemeralWorkers
      ? [
          { path: 'src/ephemeralWorkerContract.ts', content: generatedEphemeralWorkerContract(blueprint) },
          { path: '.foundry/ephemeral-worker-plan.json', content: generatedEphemeralWorkerPlan(blueprint) }
        ]
      : [])
  ];
}
