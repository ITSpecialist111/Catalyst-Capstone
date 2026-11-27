import { existsSync, readFileSync } from 'node:fs';
import type { BlueprintDefinition, SupportedFeatureId, SupportedIntegrationId } from '@morgan-blueprint/schemas';
import { createGenerationPlan } from './render.js';

export type ProductionReadinessState = 'pass' | 'warn' | 'blocker';

export interface ProductionReadinessGate {
  id: string;
  title: string;
  category: string;
  state: ProductionReadinessState;
  requiredForProduction: boolean;
  summary: string;
  evidence: string[];
  nextAction: string;
}

export interface ProductionReadinessReport {
  ok: boolean;
  score: number;
  maturity: 'local-proof' | 'production-candidate' | 'production-blocked';
  blueprint: {
    name: string;
    displayName: string;
    version: string;
    role: string;
  };
  generatedFileCount: number;
  gates: ProductionReadinessGate[];
  blockers: ProductionReadinessGate[];
  warnings: ProductionReadinessGate[];
  recommendedCommandChain: string[];
}

const localProofFeatures: SupportedFeatureId[] = [
  'mission-control',
  'tool-dispatcher',
  'scheduler',
  'observability',
  'corpgen-harness',
  'microsoft-iq',
  'beta-starfield',
  'agent-federation',
  'mock-mode'
];

const hostedRuntimeFiles = [
  'Dockerfile',
  '.foundry/agent-metadata.yaml',
  'agent.yaml',
  'src/index.ts',
  'verification/smoke.mjs'
];

const agent365CliRuntimeFiles = [
  'a365.config.json',
  'a365.config.template.json',
  'agent365.sdk.json',
  'ToolingManifest.json',
  'manifest/manifest.json',
  'manifest/agenticUserTemplateManifest.json',
  'src/agent365Sdk.ts',
  'verification/agent365-api-readiness.mjs',
  'verification/agent365-cli-readiness.mjs',
  'docs/agent365-cli-deployment.md'
];

const agentFrameworkRuntimeFiles = [
  'agent-framework.manifest.json',
  'docs/microsoft-agent-framework.md',
  'verification/agent-framework-readiness.mjs'
];

const microsoftIqIntegrations: SupportedIntegrationId[] = ['mcp', 'graph', 'foundry', 'fabricPowerBi'];
const governanceIntegrations: SupportedIntegrationId[] = ['agent365BlueprintMetadata', 'microsoft365AgentsToolkit', 'microsoftAgentFramework'];
const cloudIntegrations: SupportedIntegrationId[] = ['foundry', 'applicationInsights', 'cosmos', 'azureFunctionsScheduler', 'costManagement'];

export function assessProductionReadiness(blueprint: BlueprintDefinition): ProductionReadinessReport {
  const plan = createGenerationPlan(blueprint);
  const generatedPaths = new Set(plan.files.map((file) => file.path));
  const liveDeploymentEvidence = detectLiveDeploymentEvidence(blueprint.name);
  const agent365CliEvidence = detectAgent365CliDeploymentEvidence(blueprint.name);
  const gates: ProductionReadinessGate[] = [
    createFeatureGate(
      blueprint,
      'local-corpgen-proof',
      'Local CorpGen proof',
      'Local proof',
      localProofFeatures,
      'Generated local agent has the Morgan operating loop, Mission Control, Microsoft IQ model, worker mesh, scheduler, Starfield, and deterministic proof harness.',
      'Add missing local-proof features to the blueprint before treating generated output as a Morgan-style CorpGen worker.'
    ),
    createFileGate(
      generatedPaths,
      'hosted-runtime-contract',
      'Foundry hosted runtime contract',
      'Foundry',
      hostedRuntimeFiles,
      'Generated output includes the hosted-agent container handoff files and smoke verification entrypoint.',
      'Keep Dockerfile, agent.yaml, .foundry metadata, /responses host, and smoke verification in every production-bound generated repo.'
    ),
    createFileGate(
      generatedPaths,
      'agent365-cli-package-contract',
      'Agent 365 CLI package contract',
      'Agent 365',
      agent365CliRuntimeFiles,
      'Generated output includes Agent365 DevTools CLI config, Microsoft 365 manifest, ToolingManifest, SDK package map, /api/messages adapter, API Based readiness verifier, and local CLI readiness verifier.',
      'Keep a365.config.json, a365.config.template.json, manifest/manifest.json, ToolingManifest.json, agent365.sdk.json, SDK status route, API Based readiness verifier, and the CLI readiness verifier in every Agent 365 production-bound generated repo.'
    ),
    createFileGate(
      generatedPaths,
      'microsoft-agent-framework-handoff',
      'Microsoft Agent Framework handoff',
      'Framework',
      agentFrameworkRuntimeFiles,
      'Generated output includes a Microsoft Agent Framework manifest, production handoff documentation, and a verifier that keeps TypeScript custom-engine hosting distinct from Framework-native .NET/Python orchestration.',
      'Keep agent-framework.manifest.json, docs/microsoft-agent-framework.md, and verification/agent-framework-readiness.mjs in every production-bound generated repo, then decide whether production orchestration stays in TypeScript or moves to a Framework-native runtime.'
    ),
    createIntegrationGate(
      blueprint,
      'microsoft-iq-live-surface',
      'Microsoft IQ live integration surface',
      'Microsoft IQ',
      microsoftIqIntegrations,
      'Blueprint requests WorkIQ/MCP, Graph fallback, Foundry IQ, and Fabric IQ integration surfaces.',
      'Attach real tenant MCP endpoints, Graph permissions, Foundry project telemetry/evals, and Fabric semantic-model adapters. Until live evidence exists, this remains a production blocker.'
    ),
    createIntegrationGate(
      blueprint,
      'agent365-governance',
      'Agent 365 governance package',
      'Governance',
      governanceIntegrations,
      'Blueprint requests Agent 365 metadata and Microsoft 365 Agents Toolkit packaging surfaces.',
      'Generate and tenant-review Agent 365 policy metadata, lifecycle metadata, audit requirements, and Toolkit validation evidence.'
    ),
    createFeatureGate(
      blueprint,
      'autonomy-safety-boundaries',
      'Autonomy and safety boundaries',
      'Autonomy',
      ['scheduler', 'observability', 'storage', 'corpgen-harness'],
      'Blueprint includes scheduler, audit/event recording, storage contract, and CorpGen proof loop.',
      'Promote from mock mode only after durable state, approval gates, external-delivery checks, and restart behavior are verified.'
    ),
    createIntegrationGate(
      blueprint,
      'cloud-operations-surface',
      'Cloud operations surface',
      'Operations',
      cloudIntegrations,
      'Blueprint requests Foundry, Application Insights, Cosmos, timer/scheduler, and cost-management production surfaces.',
      'Provision the Foundry project, ACR, model deployment, Application Insights, durable state, scheduler host, RBAC, and cost controls.'
    ),
    createLiveDeploymentGate(liveDeploymentEvidence),
    createAgent365CliDeploymentGate(agent365CliEvidence)
  ];

  const blockers = gates.filter((gate) => gate.state === 'blocker');
  const warnings = gates.filter((gate) => gate.state === 'warn');
  const score = Math.round((gates.reduce((total, gate) => total + (gate.state === 'pass' ? 2 : gate.state === 'warn' ? 1 : 0), 0) / (gates.length * 2)) * 100);

  return {
    ok: blockers.length === 0,
    score,
    maturity: blockers.length > 0 ? (gates.some((gate) => gate.state === 'pass') ? 'production-blocked' : 'local-proof') : 'production-candidate',
    blueprint: {
      name: blueprint.name,
      displayName: blueprint.displayName,
      version: blueprint.version,
      role: blueprint.role.title
    },
    generatedFileCount: plan.files.length,
    gates,
    blockers,
    warnings,
    recommendedCommandChain: [
      `npm run cli -- generate <blueprint> .generated/${blueprint.name}`,
      `cd .generated/${blueprint.name}`,
      'npm install',
      'npm run verify',
      'Build and push a linux/amd64 image to ACR',
      'Create or update the Foundry hosted agent with responses/1.0.0',
      'Invoke the hosted agent with explicit protocol: responses',
      'Attach P0 evaluation smoke cases and record evidence under verification/',
      'Run npm run agent365:verify in the generated repo',
      'Run npm run framework:verify in the generated repo and record the selected Microsoft Agent Framework runtime decision',
      'Set a real public HTTPS messagingEndpoint in a365.config.json and run npm run agent365:verify:api:production',
      'Run a365 setup all --m365 --dry-run, then apply setup after review',
      'Open Teams Developer Portal blueprint configuration URL and set Agent Type to API Based with Notification URL from a365.config.json',
      'Confirm Microsoft Agent 365 Frontier tenant enablement and agent-user Microsoft 365 license assignment before requesting the Teams instance',
      'Run a365 publish and a365 deploy or the generated deploy compatibility script; record output, a365.generated.config.json evidence, licensing evidence, and Teams chat smoke evidence'
    ]
  };
}

function createLiveDeploymentGate(evidence: LiveDeploymentEvidence): ProductionReadinessGate {
  return {
    id: 'live-deployment-evidence',
    title: 'Live hosted-agent deployment evidence',
    category: 'Production proof',
    state: evidence.ok ? 'pass' : 'blocker',
    requiredForProduction: true,
    summary: evidence.ok
      ? 'Deployment log records an ACR image, active hosted-agent version, and completed explicit Responses invocation.'
      : 'No blueprint-level report can prove a live hosted agent until a generated repo is built, pushed, deployed, invoked, evaluated, and recorded.',
    evidence: evidence.ok
      ? evidence.items
      : ['Expected evidence: ACR image tag, Foundry hosted agent version, successful /responses invocation, evaluation smoke result, deployment log entry.'],
    nextAction: evidence.ok
      ? 'Run or attach Foundry P0 evaluation results, then promote durable Microsoft IQ storage and tenant-bound adapters.'
      : 'Run the cloud setup/deploy chain for one generated role and attach the resulting proof artifact to verification.'
  };
}

function createAgent365CliDeploymentGate(evidence: LiveDeploymentEvidence): ProductionReadinessGate {
  return {
    id: 'agent365-cli-deployment-evidence',
    title: 'Agent 365 CLI deployment evidence',
    category: 'Agent 365',
    state: evidence.ok ? 'pass' : 'blocker',
    requiredForProduction: true,
    summary: evidence.ok
      ? 'Deployment log records Agent 365 DevTools CLI API Based setup, Teams Graph notification endpoint registration, Teams Developer Portal configuration, tenant Frontier and license evidence, Teams/Admin Center instance proof, publish, and CLI-supported deploy outcome proof.'
      : 'Foundry hosted proof is not the same as Agent 365 AI coworker deployment. Agent 365 API Based production requires a365 setup --m365, Teams Graph notification endpoint registration, Teams Developer Portal configuration, Microsoft Agent 365 Frontier tenant enablement, agent-user Microsoft 365 licensing, Teams/Admin Center instance proof, publish, and the CLI-supported deploy outcome evidence.',
    evidence: evidence.ok
      ? evidence.items
      : evidence.items.length > 0
        ? evidence.items
        : ['Expected evidence: a365 setup all --m365 output, registered HTTPS messaging endpoint, Teams Developer Portal blueprint configuration URL and completed API Based configuration, Microsoft Agent 365 Frontier tenant enablement, agent-user Microsoft 365 license assignment, a365 publish output, a365 deploy or deploy-unavailable output, a365.generated.config.json non-secret IDs, Teams/Admin Center hiring evidence, and Teams chat smoke evidence.'],
    nextAction: evidence.ok
      ? 'Attach Teams/Admin Center hiring proof and keep Agent 365 CLI outputs in verification.'
      : evidence.missing?.length
        ? `Complete remaining Agent 365 evidence: ${evidence.missing.join('; ')}.`
        : 'Finish Teams Developer Portal API Based configuration, verify tenant Frontier enablement and agent-user licenses, request/create the AI coworker instance in Teams, attach Teams/Admin Center evidence, and record a Teams chat smoke result.'
  };
}

interface LiveDeploymentEvidence {
  ok: boolean;
  items: string[];
  missing?: string[];
}

function detectLiveDeploymentEvidence(blueprintName: string): LiveDeploymentEvidence {
  const logPath = `verification/${blueprintName}-deployment-log.md`;
  if (!existsSync(logPath)) {
    return { ok: false, items: [] };
  }

  const log = readFileSync(logPath, 'utf8');
  const requiredPatterns = [
    /Image: `[^`]+`/,
    /Agent version: `[^`]+`/,
    /Protocol: `responses\/1\.0\.0`/,
    /Invocation status: `completed`/,
    /Response ID: `[^`]+`/
  ];

  return {
    ok: requiredPatterns.every((pattern) => pattern.test(log)),
    items: [
      `deployment-log:${logPath}`,
      'evidence:acr-image-tag',
      'evidence:foundry-agent-version',
      'evidence:responses-invocation-completed'
    ]
  };
}

function detectAgent365CliDeploymentEvidence(blueprintName: string): LiveDeploymentEvidence {
  const logPath = `verification/${blueprintName}-deployment-log.md`;
  if (!existsSync(logPath)) {
    return { ok: false, items: [] };
  }

  const log = readFileSync(logPath, 'utf8');
  const requiredEvidence = [
    { pattern: /Agent 365 CLI deployment status: `completed`/, missing: 'Agent 365 CLI deployment status marked completed' },
    { pattern: /Agent 365 API Based setup: `required`/, missing: 'Agent 365 API Based setup requirement recorded' },
    { pattern: /a365 setup all: `completed`/, missing: 'a365 setup all completed' },
    { pattern: /a365 setup mode: `--m365`/, missing: 'a365 setup --m365 mode recorded' },
    { pattern: /Messaging endpoint: `https:\/\/[^`]+\/api\/messages`/, missing: 'HTTPS /api/messages endpoint recorded' },
    { pattern: /Teams Developer Portal blueprint configuration URL: `https:\/\/dev\.teams\.microsoft\.com\/tools\/agent-blueprint\/[^`]+\/configuration`/, missing: 'Teams Developer Portal blueprint URL recorded' },
    { pattern: /Teams Developer Portal configuration status: `completed`/, missing: 'Teams Developer Portal API Based configuration completed' },
    { pattern: /Microsoft Agent 365 Frontier tenant enablement: `completed`/, missing: 'Microsoft Agent 365 Frontier tenant enablement completed' },
    { pattern: /Agent user Microsoft 365 license evidence: `completed`/, missing: 'Agent-user Microsoft 365 license assignment or equivalent instance licensing evidence completed' },
    { pattern: /a365 publish: `completed(?:-[^`]+)?`/, missing: 'a365 publish outcome recorded' },
    { pattern: /a365 deploy: `(?:completed|not-available-in-cli-[^`]+)`/, missing: 'a365 deploy or deploy-unavailable outcome recorded' },
    { pattern: /Teams\/Admin Center instance evidence: `completed`/, missing: 'Teams/Admin Center AI coworker instance evidence completed' },
    { pattern: /Teams chat smoke test: `completed`/, missing: 'Teams chat smoke test completed' },
    { pattern: /a365\.generated\.config\.json/, missing: 'a365.generated.config.json non-secret evidence referenced' }
  ];
  const missing = requiredEvidence.filter((evidence) => !evidence.pattern.test(log)).map((evidence) => evidence.missing);
  const ok = missing.length === 0;

  return {
    ok,
    items: ok
      ? [
          `deployment-log:${logPath}`,
          'evidence:a365-setup-all-completed',
          'evidence:teams-graph-notification-endpoint-registered',
          'evidence:teams-dev-portal-api-based-configured',
          'evidence:agent365-frontier-tenant-enabled',
          'evidence:agent-user-microsoft-365-license',
          'evidence:a365-publish-completed',
          'evidence:a365-deploy-outcome-recorded',
          'evidence:a365-generated-config',
          'evidence:teams-admin-center-instance',
          'evidence:teams-chat-smoke'
        ]
      : missing.map((item) => `Missing evidence: ${item}`),
    missing
  };
}

function createFeatureGate(
  blueprint: BlueprintDefinition,
  id: string,
  title: string,
  category: string,
  requiredFeatures: SupportedFeatureId[],
  passSummary: string,
  nextAction: string
): ProductionReadinessGate {
  const missing = requiredFeatures.filter((feature) => !blueprint.features.includes(feature));
  return {
    id,
    title,
    category,
    state: missing.length === 0 ? 'pass' : 'blocker',
    requiredForProduction: true,
    summary: missing.length === 0 ? passSummary : `Missing required features: ${missing.join(', ')}.`,
    evidence: requiredFeatures.map((feature) => `feature:${feature}`),
    nextAction
  };
}

function createIntegrationGate(
  blueprint: BlueprintDefinition,
  id: string,
  title: string,
  category: string,
  requiredIntegrations: SupportedIntegrationId[],
  passSummary: string,
  nextAction: string
): ProductionReadinessGate {
  const missing = requiredIntegrations.filter((integration) => blueprint.integrations[integration] !== true);
  return {
    id,
    title,
    category,
    state: missing.length === 0 ? 'warn' : 'blocker',
    requiredForProduction: true,
    summary: missing.length === 0 ? passSummary : `Missing required integrations: ${missing.join(', ')}.`,
    evidence: requiredIntegrations.map((integration) => `integration:${integration}`),
    nextAction
  };
}

function createFileGate(
  generatedPaths: Set<string>,
  id: string,
  title: string,
  category: string,
  requiredFiles: string[],
  passSummary: string,
  nextAction: string
): ProductionReadinessGate {
  const missing = requiredFiles.filter((file) => !generatedPaths.has(file));
  return {
    id,
    title,
    category,
    state: missing.length === 0 ? 'pass' : 'blocker',
    requiredForProduction: true,
    summary: missing.length === 0 ? passSummary : `Generated plan is missing files: ${missing.join(', ')}.`,
    evidence: requiredFiles.map((file) => `generated:${file}`),
    nextAction
  };
}