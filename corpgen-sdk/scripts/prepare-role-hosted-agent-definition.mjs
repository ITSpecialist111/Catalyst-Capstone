import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const answers = answersDocument.answers || {};
const sourceBlueprintPath = answersDocument.sourceBlueprint || args.blueprint || '';
const blueprint = sourceBlueprintPath ? await readJsonIfExists(sourceBlueprintPath) : undefined;
const outputPath = args.output || `.generated/deployment/${answers.targetAgentName || blueprint?.name || 'agent'}.hosted-agent-definition.json`;
const generatedRoot = answersDocument.target?.generatedAgentRoot || args.root || `.generated/${blueprint?.name || 'agent'}-clean-container-agent`;
const image = args.image || process.env.CONTAINER_IMAGE || answers.containerImage || answersDocument.image?.image || '';
const agentName = answers.targetAgentName || blueprint?.name || 'generated-agent';

const blocked = [];
if (!image) blocked.push('container image URL is required; pass --image or run the image build step first');
if (answers.confirmHostedAgentEnvPayload !== 'yes') blocked.push('confirmHostedAgentEnvPayload must be yes before emitting hosted-agent environment variables');
if (!answers.foundryProjectEndpoint && answers.deploymentMode === 'existing-foundry') blocked.push('foundryProjectEndpoint is required for existing-project deployment');
if (!agentName) blocked.push('targetAgentName is required');

const envTemplate = await readTextIfExists(path.join(generatedRoot, '.env.template'));
const allowedNames = new Set(parseEnvNames(envTemplate));
const environmentPayload = buildEnvironmentPayload({ answers, allowedNames, agentName });
const definition = {
  kind: 'hosted',
  image: image || `<ACR_LOGIN_SERVER>/${answers.containerRepository || blueprint?.name || 'agent'}:pending`,
  cpu: args.cpu || '1',
  memory: args.memory || '2Gi',
  container_protocol_versions: [{ protocol: 'responses', version: '1.0.0' }],
  environment_variables: blocked.length === 0 ? environmentPayload.environmentVariables : {}
};
const creationOptions = {
  description: `${blueprint?.displayName || agentName} clean hosted-agent container generated from Morgan Agent Blueprint.`,
  metadata: {
    source: 'Morgan-Agent-Blueprint',
    blueprint: blueprint?.name || answersDocument.sourceBlueprint || 'unknown',
    deploymentType: 'foundry-hosted-agent',
    protocol: 'responses/1.0.0',
    enableVnextExperience: 'true',
    reservedEnvFiltered: String(environmentPayload.omittedVariables.length > 0),
    generatedAt: new Date().toISOString()
  }
};

const result = {
  ok: blocked.length === 0,
  blocked,
  createdAt: new Date().toISOString(),
  projectEndpoint: answers.foundryProjectEndpoint || '<set after provisioning>',
  agentName,
  agentDefinition: definition,
  creationOptions,
  environmentReview: {
    included: Object.keys(definition.environment_variables),
    omitted: environmentPayload.omittedVariables
  },
  mcpCall: {
    tool: 'mcp_foundry_mcp_agent_update',
    projectEndpoint: answers.foundryProjectEndpoint || '<set after provisioning>',
    agentName,
    agentDefinition: definition,
    creationOptions
  },
  notes: [
    'This payload intentionally omits secrets.',
    'Foundry platform-injected variables such as FOUNDRY_* and APPLICATIONINSIGHTS_CONNECTION_STRING are not redeclared.',
    'The hosted container listens on port 8088, but PORT is not sent as a hosted-agent environment variable.',
    'Add secrets through Key Vault, managed identity, or secure deployment settings.',
    'After agent_update, poll the version status until active with agent_get, then invoke with protocol=responses and a sticky sessionId.'
  ]
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
answersDocument.hostedDefinition = {
  createdAt: result.createdAt,
  path: normalizePath(outputPath),
  ok: result.ok,
  blocked: result.blocked
};
await writeFile(answersPath, `${JSON.stringify(answersDocument, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ ok: result.ok, outputPath: path.resolve(outputPath), blocked: result.blocked }, null, 2));

function buildEnvironmentPayload({ answers, allowedNames, agentName }) {
  const payload = {
    M365_AGENT_BLUEPRINT_MODE: 'mock',
    AZURE_AI_MODEL_DEPLOYMENT_NAME: answers.modelDeploymentName || '',
    MODEL_DEPLOYMENT_NAME: answers.modelDeploymentName || '',
    MCP_PLATFORM_ENDPOINT: answers.mcpPlatformEndpoint || '',
    MicrosoftAppTenantId: answers.microsoft365TenantId || answers.azureTenantId || '',
    BLUEPRINT_AGENT_NAME: agentName
  };

  const environmentVariables = {};
  const omittedVariables = [];
  for (const [name, value] of Object.entries(payload)) {
    const reason = getEnvironmentOmitReason({ name, value, allowedNames });
    if (reason) {
      omittedVariables.push({ name, reason });
      continue;
    }
    environmentVariables[name] = value;
  }

  return { environmentVariables, omittedVariables };
}

function getEnvironmentOmitReason({ name, value, allowedNames }) {
  if (!value) return 'empty value';
  if (allowedNames.size > 0 && !allowedNames.has(name)) return 'not declared by generated .env.template';
  if (/SECRET|PASSWORD|TOKEN|KEY|CONNECTION_STRING/i.test(name)) return 'secret-like variable name';
  if (/^FOUNDRY_/i.test(name)) return 'Foundry platform-injected prefix';
  if (/^AGENT_/i.test(name) || /^AGENTIC_/i.test(name)) return 'hosted-agent runtime prefix';
  if (/^PORT$/i.test(name)) return 'Foundry hosted containers serve on 8088 without redeclaring PORT';
  if (/^APPLICATIONINSIGHTS_CONNECTION_STRING$/i.test(name)) return 'Foundry injects Application Insights connection string';
  if (/^AZURE_CLIENT_ID$/i.test(name)) return 'hosted platform creates the runtime agent identity';
  return '';
}

function parseEnvNames(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split('=')[0].trim())
    .filter(Boolean);
}

async function readTextIfExists(filePath) {
  try {
    return await readFile(filePath, 'utf8');
  } catch {
    return '';
  }
}

async function readJsonIfExists(filePath) {
  try {
    return JSON.parse(await readFile(filePath, 'utf8'));
  } catch {
    return undefined;
  }
}

function normalizePath(value) {
  return value.split(path.sep).join('/');
}

function parseArgs(values) {
  const parsed = {};
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (!value.startsWith('--')) continue;
    const [rawKey, inlineValue] = value.slice(2).split('=');
    if (inlineValue !== undefined) {
      parsed[rawKey] = inlineValue;
      continue;
    }
    const next = values[index + 1];
    if (!next || next.startsWith('--')) {
      parsed[rawKey] = true;
    } else {
      parsed[rawKey] = next;
      index += 1;
    }
  }
  return parsed;
}
