import type { CapabilityTrace, MorganInventory, NothingLostRow } from './types.js';

export const canonicalCapabilities: CapabilityTrace[] = [
  {
    id: 'agent-runtime-loop',
    capability: 'Agent runtime and tool-call loop',
    category: 'Runtime',
    morganSources: ['src/agent.ts', 'src/persona.ts'],
    schema: 'features: tool-dispatcher, role',
    templatePack: 'templates/platform',
    wizardStep: 'Role and Capabilities',
    generatedFiles: ['src/agent.ts', 'src/persona.ts'],
    verification: 'Build plus mocked agent turn test'
  },
  {
    id: 'role-job-contract',
    capability: 'Role pack, job description, autonomy contract, escalation rules, and success measures',
    category: 'Role',
    morganSources: ['src/persona.ts', 'src/mission/missionControl.ts'],
    schema: 'role.schema.json, blueprint.schema.json',
    templatePack: 'templates/roles/*',
    wizardStep: 'Role and Job Contract',
    generatedFiles: ['src/persona.ts', 'src/missionControl.ts', 'docs/operating-model.md'],
    verification: 'Generated snapshot includes jobDescription and role-specific worker mesh'
  },
  {
    id: 'http-host-routes',
    capability: 'Express host, routes, auth gates, and startup wiring',
    category: 'Runtime',
    morganSources: ['src/index.ts', 'src/easyAuth.ts', 'src/webSession.ts'],
    schema: 'features: mission-control, foundry-responses, voice-avatar',
    templatePack: 'templates/platform',
    wizardStep: 'Deployment and Security',
    generatedFiles: ['src/index.ts', 'src/security.ts'],
    verification: 'Health and route smoke tests'
  },
  {
    id: 'tool-dispatcher',
    capability: 'Central tool definition and execution dispatcher',
    category: 'Tools',
    morganSources: ['src/tools/index.ts', 'src/tools/financialTools.ts', 'src/tools/reportTools.ts', 'src/tools/iqTools.ts'],
    schema: 'tool.schema.json',
    templatePack: 'templates/platform, templates/roles/*',
    wizardStep: 'Tools',
    generatedFiles: ['src/tools.ts'],
    verification: 'Tool schema and mocked execution tests'
  },
  {
    id: 'microsoft-iq-command-layer',
    capability: 'Microsoft IQ command layer across WorkIQ, Foundry IQ, and Fabric IQ',
    category: 'Microsoft IQ',
    morganSources: ['src/tools/iqTools.ts', 'src/tools/index.ts', 'src/mission/mindmap.ts'],
    schema: 'tool.schema.json, integration.schema.json',
    templatePack: 'templates/integrations/microsoft-iq',
    wizardStep: 'Microsoft IQ',
    generatedFiles: ['src/tools.ts', 'src/missionControl.ts'],
    verification: 'Generated smoke check confirms Microsoft IQ tool and briefing proof'
  },
  {
    id: 'mcp-graph-workiq',
    capability: 'Agent 365 Work IQ / MCP / Microsoft Graph connector pattern',
    category: 'Microsoft 365',
    morganSources: ['src/tools/mcpToolSetup.ts', 'ToolingManifest.json'],
    schema: 'integration.schema.json, tool.schema.json, agent365-blueprint.schema.json',
    templatePack: 'templates/integrations/mcp',
    wizardStep: 'Microsoft 365 Integrations',
    generatedFiles: ['src/tools.ts', 'ToolingManifest.json'],
    verification: 'MCP discovery and auth-mode readiness checks'
  },
  {
    id: 'mission-control-operating-system',
    capability: 'Mission Control snapshot, Kanban, workday, digest, and EOD proof loop',
    category: 'Autonomy',
    morganSources: ['src/mission/missionControl.ts'],
    schema: 'blueprint.schema.json, role.schema.json, verification.schema.json',
    templatePack: 'templates/platform, templates/roles/*',
    wizardStep: 'Operating Contract and Work System',
    generatedFiles: ['src/missionControl.ts'],
    verification: 'Mock workday proof and digest artifact check'
  },
  {
    id: 'corpgen-harness',
    capability: 'CorpGen workday harness with proof records, digest delivery status, and recursive evidence loop',
    category: 'Autonomy',
    morganSources: ['src/mission/missionControl.ts', 'scripts/verify-production-workday.ps1'],
    schema: 'verification.schema.json, role.schema.json',
    templatePack: 'templates/platform/corpgen-harness',
    wizardStep: 'Generate and Verify',
    generatedFiles: ['src/missionControl.ts', 'verification/smoke.mjs'],
    verification: 'Generated smoke check runs a CorpGen workday and validates digest proof'
  },
  {
    id: 'mission-control-ui',
    capability: 'Mission Control dashboard, Kanban, events, Agent Mind, and static mockups',
    category: 'UI',
    morganSources: ['src/mission/mission-control.html', 'src/mission/mission-control-mockup.html'],
    schema: 'features: mission-control',
    templatePack: 'templates/ui/mission-control',
    wizardStep: 'UI Experience',
    generatedFiles: ['src/mission-control.html'],
    verification: 'Static asset copy and page smoke check'
  },
  {
    id: 'cost-value-dashboard',
    capability: 'Cost, ROI, and business value dashboard model',
    category: 'UI',
    morganSources: ['src/mission/costModel.ts', 'src/mission/cost-dashboard.html'],
    schema: 'role.schema.json, integration.schema.json',
    templatePack: 'templates/ui/value-dashboard',
    wizardStep: 'Value Model',
    generatedFiles: ['src/valueModel.ts', 'src/value-dashboard.html'],
    verification: 'Dashboard data contract smoke check'
  },
  {
    id: 'mindmap-starfield',
    capability: 'Agent Mind graph, mindmap, and starfield visualization contract',
    category: 'Observability',
    morganSources: ['src/mission/mindmap.ts', 'src/mission/mission-control.html'],
    schema: 'verification.schema.json',
    templatePack: 'templates/ui/agent-mind',
    wizardStep: 'UI Experience',
    generatedFiles: ['src/missionControl.ts', 'src/mission-control.html'],
    verification: 'Graph endpoint smoke check'
  },
  {
    id: 'voice-avatar',
    capability: 'Voice Live browser avatar and voice tool-call bridge',
    category: 'Voice',
    morganSources: ['src/voice/voice.html', 'src/voice/voiceProxy.ts', 'src/voice/avatarRoutes.ts', 'src/voice/voiceTools.ts'],
    schema: 'integration.schema.json, tool.schema.json',
    templatePack: 'templates/integrations/voice',
    wizardStep: 'Voice and Avatar',
    generatedFiles: ['src/comms.ts', 'src/voice.html', 'src/mission-control.html'],
    verification: 'Voice config and optional WebSocket readiness check'
  },
  {
    id: 'acs-teams-calling',
    capability: 'ACS Call Automation and Teams federation calling bridge',
    category: 'Voice',
    morganSources: ['src/voice/acsBridge.ts'],
    schema: 'integration.schema.json',
    templatePack: 'templates/integrations/acs-teams-calling',
    wizardStep: 'Voice and Teams Calling',
    generatedFiles: ['src/comms.ts'],
    verification: 'Federation status and callback route readiness check'
  },
  {
    id: 'sub-agent-federation',
    capability: 'Sub-agent registry, handoff, and multi-agent federation contract',
    category: 'Federation',
    morganSources: ['src/orchestrator/subAgents.ts'],
    schema: 'agent365-blueprint.schema.json, tool.schema.json',
    templatePack: 'templates/platform/federation',
    wizardStep: 'Agent Federation',
    generatedFiles: ['src/federation.ts'],
    verification: 'Signed handoff contract tests'
  },
  {
    id: 'scheduler-autonomy',
    capability: 'Autonomous workday scheduler, callbacks, proactive monitor, and Azure Functions trigger option',
    category: 'Scheduler',
    morganSources: ['src/scheduler/autonomousWorkdayScheduler.ts', 'src/scheduler/autonomousCallback.ts', 'src/scheduler/proactiveMonitor.ts', 'azure-function-trigger/src/weeklyBriefing.ts'],
    schema: 'integration.schema.json, verification.schema.json',
    templatePack: 'templates/integrations/scheduler',
    wizardStep: 'Operating Cadence',
    generatedFiles: ['src/scheduler.ts'],
    verification: 'Scheduled-secret rejection and mock workday trigger checks'
  },
  {
    id: 'storage-persistence',
    capability: 'Cosmos, memory fallback, and durable mission-state persistence',
    category: 'Storage',
    morganSources: ['src/storage/agentStorage.ts', 'src/mission/missionControl.ts'],
    schema: 'integration.schema.json',
    templatePack: 'templates/integrations/storage',
    wizardStep: 'Storage and Production Readiness',
    generatedFiles: ['src/storage.ts', 'src/missionControl.ts'],
    verification: 'Restart persistence check when durable storage is enabled'
  },
  {
    id: 'observability-audit',
    capability: 'AgentEvent stream, audit log, health, and Application Insights hooks',
    category: 'Observability',
    morganSources: ['src/observability/agentAudit.ts', 'src/observability/agentEvents.ts'],
    schema: 'verification.schema.json, agent365-blueprint.schema.json',
    templatePack: 'templates/integrations/observability',
    wizardStep: 'Observability and Audit',
    generatedFiles: ['src/observability.ts'],
    verification: 'Audit and event endpoint smoke tests'
  },
  {
    id: 'foundry-responses',
    capability: 'Microsoft Foundry hosted-agent /responses adapter',
    category: 'Foundry',
    morganSources: ['src/foundry/responsesAdapter.ts', 'agent.yaml'],
    schema: 'integration.schema.json',
    templatePack: 'templates/integrations/foundry',
    wizardStep: 'Foundry Hosting',
    generatedFiles: ['src/index.ts', 'agent.yaml', '.foundry/agent-metadata.yaml', 'Dockerfile'],
    verification: 'Optional /responses contract smoke test'
  },
  {
    id: 'deployment-proof',
    capability: 'Build, deploy, env import, static copy, and production proof scripts',
    category: 'Operations',
    morganSources: ['package.json', 'scripts/copy-static.cjs', 'scripts/deploy-avatar-ui.ps1', 'scripts/deploy-appservice-zip.cjs', 'scripts/import-azure-env.cjs', 'scripts/verify-production-workday.ps1'],
    schema: 'verification.schema.json',
    templatePack: 'templates/platform/ops',
    wizardStep: 'Generate and Verify',
    generatedFiles: ['package.json', 'scripts/copy-static.cjs', 'Dockerfile', 'verification/smoke.mjs'],
    verification: 'Generated build and mock proof report'
  },
  {
    id: 'agent365-blueprint-governance',
    capability: 'Agent 365 tenant-approved blueprint metadata, API Based AI coworker endpoint, SDK observability package map, and DevTools CLI deployment path',
    category: 'Agent 365',
    morganSources: ['agent.yaml', 'ToolingManifest.json', 'manifest/agenticUserTemplateManifest.json', 'manifest/manifest.json', 'a365.config.json'],
    schema: 'agent365-blueprint.schema.json',
    templatePack: 'templates/integrations/agent365',
    wizardStep: 'Agent 365 Governance',
    generatedFiles: ['agent365.blueprint.json', 'agent365.sdk.json', 'a365.config.json', 'a365.config.template.json', 'ToolingManifest.json', 'manifest/manifest.json', 'manifest/agenticUserTemplateManifest.json', 'src/agent365Sdk.ts', 'verification/agent365-cli-readiness.mjs', 'verification/agent365-api-readiness.mjs', 'docs/agent365-cli-deployment.md'],
    verification: 'Agent 365 CLI and API Based readiness verifiers plus --m365 setup, Teams Developer Portal, publish, deploy, and Teams chat proof checklist'
  }
];

export function createNothingLostRows(inventory: MorganInventory): NothingLostRow[] {
  const sourceFiles = new Set(inventory.sourceFiles);
  return canonicalCapabilities.map((trace) => {
    const observedSources = trace.morganSources.filter((source) => sourceFiles.has(source));
    const missingSources = trace.morganSources.filter((source) => !sourceFiles.has(source));
    return {
      ...trace,
      observedSources,
      missingSources,
      coverage: missingSources.length === 0 ? 'observed' : observedSources.length > 0 ? 'partial' : 'missing'
    };
  });
}
