import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const args = parseArgs(process.argv.slice(2));
const blueprintPath = args.blueprint || 'examples/rowen-ecif-director.blueprint.json';
const outputPath = args.output || '.generated/deployment/rowen-ecif-director.foundry.answers.json';
const nonInteractive = args['non-interactive'] === true;
const useDetectedAzure = args['use-detected-azure'] !== 'false';

const blueprint = await readJsonIfExists(blueprintPath);
const blueprintName = blueprint?.name || 'rowen-ecif-director';
const generatedAgentRoot = args['generated-agent-root'] || args.generatedAgentRoot || `.generated/${blueprintName}-agent`;
const azureAccount = useDetectedAzure ? detectAzureAccount() : undefined;
const azdValues = useDetectedAzure ? detectAzdValues() : {};
const generatedDefaults = buildDefaults({ blueprint, azureAccount, azdValues });
const answers = {};
const questionResults = [];

const questions = [
  {
    key: 'deploymentMode',
    label: 'Deployment mode',
    defaultValue: 'existing-foundry',
    choices: ['existing-foundry', 'greenfield-foundry'],
    required: true,
    help: 'Use existing-foundry when a Foundry project already exists; use greenfield-foundry to provision a new project first.'
  },
  {
    key: 'environmentName',
    label: 'Environment name',
    defaultValue: 'dev',
    required: true
  },
  {
    key: 'azureTenantId',
    label: 'Azure tenant ID',
    defaultValue: generatedDefaults.azureTenantId,
    env: ['AZURE_TENANT_ID', 'TENANT_ID'],
    required: true
  },
  {
    key: 'microsoft365TenantId',
    label: 'Microsoft 365 tenant ID',
    defaultValue: generatedDefaults.microsoft365TenantId,
    env: ['M365_TENANT_ID', 'MICROSOFT_365_TENANT_ID', 'MICROSOFT_APP_TENANT_ID'],
    required: true,
    help: 'Defaults to the Azure tenant ID for single-tenant test deployments.'
  },
  {
    key: 'azureSubscriptionId',
    label: 'Azure subscription ID',
    defaultValue: generatedDefaults.azureSubscriptionId,
    env: ['AZURE_SUBSCRIPTION_ID'],
    required: true
  },
  {
    key: 'azureSubscriptionName',
    label: 'Azure subscription name',
    defaultValue: generatedDefaults.azureSubscriptionName,
    required: false
  },
  {
    key: 'azureLocation',
    label: 'Azure location',
    defaultValue: generatedDefaults.azureLocation,
    env: ['AZURE_LOCATION', 'AZURE_ENV_NAME_LOCATION'],
    required: true,
    help: 'North Central US is the default because hosted agents are preview-moving.'
  },
  {
    key: 'resourceGroup',
    label: 'Azure resource group',
    defaultValue: generatedDefaults.resourceGroup,
    env: ['AZURE_RESOURCE_GROUP'],
    required: true
  },
  {
    key: 'foundryProjectEndpoint',
    label: 'Foundry project endpoint',
    defaultValue: generatedDefaults.foundryProjectEndpoint,
    env: ['AZURE_AI_PROJECT_ENDPOINT', 'AZURE_AIPROJECT_ENDPOINT', 'FOUNDRY_PROJECT_ENDPOINT'],
    requiredWhen: (state) => state.deploymentMode === 'existing-foundry'
  },
  {
    key: 'foundryAccountName',
    label: 'Foundry account name',
    defaultValue: generatedDefaults.foundryAccountName,
    env: ['AZURE_AI_ACCOUNT_NAME', 'FOUNDRY_ACCOUNT_NAME'],
    requiredWhen: (state) => state.deploymentMode === 'greenfield-foundry'
  },
  {
    key: 'foundryProjectName',
    label: 'Foundry project name',
    defaultValue: generatedDefaults.foundryProjectName,
    env: ['AZURE_AI_PROJECT_NAME', 'FOUNDRY_PROJECT_NAME'],
    required: true
  },
  {
    key: 'enableHostedAgents',
    label: 'Enable hosted agents capability host',
    defaultValue: 'yes',
    choices: ['yes', 'no'],
    required: true
  },
  {
    key: 'azureContainerRegistry',
    label: 'Azure Container Registry name or login server',
    defaultValue: generatedDefaults.azureContainerRegistry,
    env: ['AZURE_CONTAINER_REGISTRY_NAME', 'AZURE_CONTAINER_REGISTRY_ENDPOINT', 'AZURE_CONTAINER_REGISTRY_LOGIN_SERVER'],
    required: true
  },
  {
    key: 'containerRepository',
    label: 'Container repository name',
    defaultValue: generatedDefaults.containerRepository,
    required: true
  },
  {
    key: 'containerBuildMethod',
    label: 'Container build method',
    defaultValue: 'cloud-acr-build',
    choices: ['cloud-acr-build', 'local-docker-build'],
    required: true
  },
  {
    key: 'modelDeploymentName',
    label: 'Foundry model deployment name',
    defaultValue: generatedDefaults.modelDeploymentName,
    env: ['AZURE_FOUNDRY_MODEL_DEPLOYMENT', 'MODEL_DEPLOYMENT_NAME', 'AZURE_OPENAI_DEPLOYMENT'],
    required: true
  },
  {
    key: 'targetAgentName',
    label: 'Target Foundry agent name',
    defaultValue: generatedDefaults.targetAgentName,
    env: ['FOUNDRY_AGENT_NAME', 'AGENT_NAME'],
    required: true
  },
  {
    key: 'mcpPlatformEndpoint',
    label: 'MCP platform endpoint',
    defaultValue: generatedDefaults.mcpPlatformEndpoint,
    env: ['MCP_PLATFORM_ENDPOINT'],
    required: false
  },
  {
    key: 'mcpPlatformAudience',
    label: 'MCP platform audience',
    defaultValue: generatedDefaults.mcpPlatformAudience,
    env: ['MCP_PLATFORM_AUDIENCE'],
    required: false
  },
  {
    key: 'confirmHostedAgentEnvPayload',
    label: 'Confirm hosted-agent environment payload can include these non-secret values',
    defaultValue: 'no',
    choices: ['yes', 'no'],
    required: true,
    mustEqual: 'yes',
    help: 'Foundry hosted-agent env vars are difficult to change after deployment. Secrets must stay in Key Vault or secure deployment settings.'
  }
];

const rl = nonInteractive ? undefined : readline.createInterface({ input, output });
try {
  for (const question of questions) {
    const value = await answerQuestion(question, answers, rl);
    answers[question.key] = value;
  }
} finally {
  rl?.close();
}

const missing = questions
  .filter((question) => isRequired(question, answers) && !String(answers[question.key] || '').trim())
  .map((question) => question.key);
const failedConfirmations = questions
  .filter((question) => question.mustEqual && answers[question.key] !== question.mustEqual)
  .map((question) => question.key);

const result = {
  schemaVersion: '0.1.0',
  createdAt: new Date().toISOString(),
  sourceBlueprint: normalizePath(blueprintPath),
  target: {
    generatedAgentRoot: normalizePath(generatedAgentRoot),
    foundryHostedAgent: true,
    containerProtocol: 'responses/1.0.0'
  },
  detected: {
    azureAccount: azureAccount
      ? {
          subscriptionId: azureAccount.id,
          subscriptionName: azureAccount.name,
          tenantId: azureAccount.tenantId,
          isDefault: true
        }
      : null,
    azdValues: redactAzdValues(azdValues)
  },
  answers,
  questionResults,
  requiredBeforeCloudDeploy: [...new Set([...missing, ...failedConfirmations])],
  secretsNotCollected: [
    'client secrets',
    'certificate private keys',
    'ACS connection strings',
    'Cosmos connection strings',
    'Application Insights connection strings',
    'Graph or MCP access tokens'
  ],
  nextActions: buildNextActions({ answers, missing, failedConfirmations })
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');

console.log(
  JSON.stringify(
    {
      ok: missing.length === 0 && failedConfirmations.length === 0,
      outputPath: path.resolve(outputPath),
      missing,
      failedConfirmations,
      nextActions: result.nextActions
    },
    null,
    2
  )
);

async function answerQuestion(question, state, rl) {
  const argValue = firstArg([question.key, kebabCase(question.key)]);
  const envValue = firstEnv(question.env || []);
  const defaultValue = normalizeAnswer(argValue || envValue || question.defaultValue || '');
  const required = isRequired(question, state);
  const source = argValue ? 'arg' : envValue ? 'env' : question.defaultValue ? 'default' : 'human';

  if (nonInteractive) {
    questionResults.push({ key: question.key, required, source, answered: Boolean(defaultValue) });
    return defaultValue;
  }

  const choices = question.choices?.length ? ` (${question.choices.join('/')})` : '';
  const requiredMarker = required ? ' required' : ' optional';
  const defaultSuffix = defaultValue ? ` [${defaultValue}]` : '';
  const help = question.help ? `\n  ${question.help}` : '';
  const response = await rl.question(`${question.label}${choices}${requiredMarker}${defaultSuffix}:${help}\n> `);
  const answer = normalizeAnswer(response || defaultValue);
  questionResults.push({ key: question.key, required, source: response ? 'human' : source, answered: Boolean(answer) });
  return answer;
}

function buildDefaults({ blueprint, azureAccount, azdValues }) {
  const blueprintName = blueprint?.name || 'rowen-ecif-director';
  const projectName = slug(blueprint?.displayName || blueprintName);
  const azureTenantId = process.env.AZURE_TENANT_ID || azureAccount?.tenantId || '';
  return {
    azureTenantId,
    microsoft365TenantId:
      process.env.M365_TENANT_ID || process.env.MICROSOFT_365_TENANT_ID || process.env.MICROSOFT_APP_TENANT_ID || azureTenantId,
    azureSubscriptionId: process.env.AZURE_SUBSCRIPTION_ID || azureAccount?.id || '',
    azureSubscriptionName: azureAccount?.name || '',
    azureLocation: process.env.AZURE_LOCATION || process.env.AZURE_ENV_NAME_LOCATION || 'northcentralus',
    resourceGroup: process.env.AZURE_RESOURCE_GROUP || azdValues.AZURE_RESOURCE_GROUP || `rg-${projectName}`,
    foundryProjectEndpoint:
      process.env.AZURE_AI_PROJECT_ENDPOINT ||
      process.env.AZURE_AIPROJECT_ENDPOINT ||
      process.env.FOUNDRY_PROJECT_ENDPOINT ||
      azdValues.AZURE_AI_PROJECT_ENDPOINT ||
      azdValues.AZURE_AIPROJECT_ENDPOINT ||
      '',
    foundryAccountName: process.env.AZURE_AI_ACCOUNT_NAME || process.env.FOUNDRY_ACCOUNT_NAME || '',
    foundryProjectName: process.env.AZURE_AI_PROJECT_NAME || process.env.FOUNDRY_PROJECT_NAME || projectName,
    azureContainerRegistry:
      process.env.AZURE_CONTAINER_REGISTRY_NAME ||
      process.env.AZURE_CONTAINER_REGISTRY_ENDPOINT ||
      process.env.AZURE_CONTAINER_REGISTRY_LOGIN_SERVER ||
      azdValues.AZURE_CONTAINER_REGISTRY_NAME ||
      azdValues.AZURE_CONTAINER_REGISTRY_ENDPOINT ||
      '',
    containerRepository: projectName,
    modelDeploymentName:
      process.env.AZURE_FOUNDRY_MODEL_DEPLOYMENT || process.env.MODEL_DEPLOYMENT_NAME || process.env.AZURE_OPENAI_DEPLOYMENT || '',
    targetAgentName: process.env.FOUNDRY_AGENT_NAME || process.env.AGENT_NAME || projectName,
    mcpPlatformEndpoint: process.env.MCP_PLATFORM_ENDPOINT || '',
    mcpPlatformAudience: process.env.MCP_PLATFORM_AUDIENCE || ''
  };
}

function buildNextActions({ answers, missing, failedConfirmations }) {
  if (missing.length > 0 || failedConfirmations.length > 0) {
    return [
      'Fill requiredBeforeCloudDeploy values in the answers file or rerun this script interactively.',
      'Do not build or create the hosted agent until confirmHostedAgentEnvPayload is yes.',
      'Keep secrets out of this answers file; use Key Vault or secure deployment settings.'
    ];
  }

  const generatedRoot = normalizePath(args['generated-agent-root'] || args.generatedAgentRoot || `.generated/${blueprint?.name || 'generated-agent'}-agent`);
  const actions = [`Generate and verify hosted-agent source at ${generatedRoot}.`];
  if (answers.deploymentMode === 'greenfield-foundry') {
    actions.push('Provision a Foundry project with hosted agents enabled before image build/push.');
  }
  actions.push(`Build a linux/amd64 image from ${generatedRoot}.`);
  actions.push('Push the image to the configured Azure Container Registry.');
  actions.push('Create or update the Foundry hosted agent with responses/1.0.0 and the confirmed environment payload.');
  actions.push(`Start the Foundry hosted-agent container and invoke ${answers.targetAgentName || blueprint?.name || 'the agent'} from Foundry.`);
  return actions;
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

async function readJsonIfExists(filePath) {
  try {
    return JSON.parse(await readFile(filePath, 'utf8'));
  } catch {
    return undefined;
  }
}

function detectAzureAccount() {
  try {
    const raw = execFileSync('az', ['account', 'show', '-o', 'json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function detectAzdValues() {
  try {
    const raw = execFileSync('azd', ['env', 'get-values'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return Object.fromEntries(
      raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const equalsIndex = line.indexOf('=');
          if (equalsIndex < 0) return [line, ''];
          const key = line.slice(0, equalsIndex);
          const value = line.slice(equalsIndex + 1).replace(/^"|"$/g, '');
          return [key, value];
        })
    );
  } catch {
    return {};
  }
}

function redactAzdValues(values) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, /SECRET|KEY|TOKEN|PASSWORD|CONNECTION/i.test(key) ? '<redacted>' : value])
  );
}

function firstEnv(keys) {
  for (const key of keys) {
    if (process.env[key]) return process.env[key];
  }
  return '';
}

function firstArg(keys) {
  for (const key of keys) {
    if (args[key]) return args[key];
  }
  return '';
}

function isRequired(question, state) {
  if (question.requiredWhen) return question.requiredWhen(state);
  return question.required === true;
}

function normalizeAnswer(value) {
  return String(value || '').trim();
}

function normalizePath(value) {
  return value.split(path.sep).join('/');
}

function slug(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
}

function kebabCase(value) {
  return String(value).replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
}
