import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const whatIfOnly = args.whatIf === true || args['what-if'] === true;
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const answers = answersDocument.answers || {};
const requiredForProvision = [
  'deploymentMode',
  'azureTenantId',
  'azureSubscriptionId',
  'azureLocation',
  'resourceGroup',
  'foundryAccountName',
  'foundryProjectName',
  'enableHostedAgents'
];
const missing = Array.isArray(answersDocument.requiredBeforeCloudDeploy) ? answersDocument.requiredBeforeCloudDeploy : [];
const missingForProvision = missing.filter((key) => requiredForProvision.includes(key));

if (missingForProvision.length > 0) {
  throw new Error(`Answers file is missing values required for Foundry provisioning: ${missingForProvision.join(', ')}`);
}

if (answers.deploymentMode !== 'greenfield-foundry') {
  throw new Error(`This script provisions greenfield Foundry infrastructure. Expected deploymentMode greenfield-foundry, got ${answers.deploymentMode || '<empty>'}.`);
}

if (missing.length > 0) {
  step(`Continuing with infrastructure provisioning. Later hosted-agent deployment still needs: ${missing.join(', ')}`);
}

const agentName = answers.targetAgentName || path.basename(answersPath, '.foundry.answers.json');
const projectName = answers.foundryProjectName || agentName;
const location = answers.azureLocation || 'northcentralus';
const subscriptionId = required(answers.azureSubscriptionId, 'azureSubscriptionId');
const tenantId = required(answers.azureTenantId, 'azureTenantId');
const resourceGroup = answers.resourceGroup || `rg-${projectName}`;
const accountName = required(answers.foundryAccountName, 'foundryAccountName');
const acrName = normalizeAcrName(answers.azureContainerRegistry || `${projectName}acr`);
const workDir = args.workDir || args['work-dir'] || `.generated/cloud/${projectName}-foundry`;

ensureCommand('az', 'https://aka.ms/installazurecli');
ensureCommand('azd', 'https://aka.ms/azure-dev/install');

step(`Using subscription ${subscriptionId}`);
step(`Using tenant ${tenantId}`);
step(`Using project ${projectName}`);
step(`Using location ${location}`);
step(`Using resource group ${resourceGroup}`);
step(`Using Foundry account ${accountName}`);
step(`Using container registry ${acrName}`);
step(`Using azd work directory ${workDir}`);

if (whatIfOnly) {
  step('What-if mode set; stopping before az/azd mutations.');
  process.exit(0);
}

run('az', ['account', 'set', '--subscription', subscriptionId]);
run('az', ['group', 'create', '--name', resourceGroup, '--location', location, '--only-show-errors']);
ensureAcr({ name: acrName, resourceGroup });
mkdirSync(workDir, { recursive: true });

if (!existsSync(path.join(workDir, 'azure.yaml'))) {
  step(`Initializing Azure AI starter template in ${workDir}`);
  run('azd', ['init', '-t', 'https://github.com/Azure-Samples/azd-ai-starter-basic', '-e', projectName, '--no-prompt'], { cwd: workDir });
}

step('Setting azd defaults and hosted-agent capability');
run('azd', ['config', 'set', 'defaults.location', location], { cwd: workDir });
run('azd', ['env', 'set', 'AZURE_SUBSCRIPTION_ID', subscriptionId], { cwd: workDir });
run('azd', ['env', 'set', 'AZURE_TENANT_ID', tenantId], { cwd: workDir });
run('azd', ['env', 'set', 'AZURE_RESOURCE_GROUP', resourceGroup], { cwd: workDir });
run('azd', ['env', 'set', 'AZURE_CONTAINER_REGISTRY_NAME', acrName], { cwd: workDir });
run('azd', ['env', 'set', 'AZURE_AI_ACCOUNT_NAME', accountName], { cwd: workDir });
run('azd', ['env', 'set', 'AZURE_AI_PROJECT_NAME', projectName], { cwd: workDir });
run('azd', ['env', 'set', 'ENABLE_HOSTED_AGENTS', 'true'], { cwd: workDir });

step('Provisioning Foundry infrastructure');
run('azd', ['provision', '--no-prompt'], { cwd: workDir });

step('Provisioned values');
const azdValuesRaw = runCapture('azd', ['env', 'get-values'], { cwd: workDir });
console.log(azdValuesRaw);
const azdValues = parseAzdValues(azdValuesRaw);
const azdAcrLoginServer = azdValues.AZURE_CONTAINER_REGISTRY_ENDPOINT || '';
const azdAcrName = azdAcrLoginServer ? normalizeAcrName(azdAcrLoginServer) : normalizeAcrName(azdValues.AZURE_CONTAINER_REGISTRY_NAME || acrName);
const acrLoginServer = azdAcrLoginServer || runCapture('az', ['acr', 'show', '--name', azdAcrName, '--resource-group', resourceGroup, '--query', 'loginServer', '-o', 'tsv']).trim();
const foundryProjectEndpoint =
  azdValues.AZURE_AI_PROJECT_ENDPOINT ||
  azdValues.AZURE_AIPROJECT_ENDPOINT ||
  azdValues.FOUNDRY_PROJECT_ENDPOINT ||
  answers.foundryProjectEndpoint ||
  '';

answersDocument.answers = {
  ...answersDocument.answers,
  resourceGroup,
  azureContainerRegistry: azdAcrName,
  azureContainerRegistryLoginServer: acrLoginServer,
  foundryAccountName: azdValues.AZURE_AI_ACCOUNT_NAME || accountName,
  foundryProjectName: azdValues.AZURE_AI_PROJECT_NAME || projectName,
  foundryProjectEndpoint
};
answersDocument.provisioned = {
  at: new Date().toISOString(),
  workDir,
  resourceGroup,
  requestedAcrName: acrName,
  acrName: azdAcrName,
  acrLoginServer,
  foundryAccountName: answersDocument.answers.foundryAccountName,
  foundryProjectName: answersDocument.answers.foundryProjectName,
  foundryProjectEndpoint
};
answersDocument.nextActions = [
  `Deploy or reuse model deployment ${answers.modelDeploymentName || '<model-deployment>'}.`,
  `Build and push ${acrLoginServer}/${answers.containerRepository || agentName}:<tag> from ${answersDocument.target?.generatedAgentRoot || '<generated-root>'}.`,
  'Prepare the hosted-agent definition and Foundry MCP deploy manifest.',
  `Create or update the Foundry hosted agent, invoke ${agentName}, and attach evaluation smoke cases.`
];
await writeFile(answersPath, `${JSON.stringify(answersDocument, null, 2)}\n`, 'utf8');
step(`Updated ${answersPath} with provisioned non-secret values.`);

function ensureCommand(name, installUrl) {
  try {
    execFileSync(name, name === 'azd' ? ['version'] : ['--version'], { stdio: 'ignore', shell: isWindows() });
  } catch {
    throw new Error(`${name} is required. Install: ${installUrl}`);
  }
}

function run(command, commandArgs, options = {}) {
  step(`${command} ${commandArgs.join(' ')}`);
  execFileSync(command, commandArgs, { stdio: 'inherit', shell: isWindows(), ...options });
}

function runCapture(command, commandArgs, options = {}) {
  step(`${command} ${commandArgs.join(' ')}`);
  return execFileSync(command, commandArgs, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], shell: isWindows(), ...options });
}

function ensureAcr({ name, resourceGroup }) {
  try {
    runCapture('az', ['acr', 'show', '--name', name, '--resource-group', resourceGroup, '--only-show-errors']);
    step(`ACR ${name} already exists.`);
  } catch {
    run('az', ['acr', 'create', '--name', name, '--resource-group', resourceGroup, '--sku', 'Basic', '--admin-enabled', 'false', '--only-show-errors']);
  }
}

function parseAzdValues(raw) {
  return Object.fromEntries(
    raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const equalsIndex = line.indexOf('=');
        if (equalsIndex < 0) return [line, ''];
        return [line.slice(0, equalsIndex), line.slice(equalsIndex + 1).replace(/^"|"$/g, '')];
      })
  );
}

function normalizeAcrName(value) {
  const name = String(value).replace(/\.azurecr\.io$/i, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  if (!/^[a-z0-9]{5,50}$/.test(name)) {
    throw new Error(`Invalid Azure Container Registry name: ${value}`);
  }
  return name;
}

function required(value, label) {
  if (!value) throw new Error(`${label} is required.`);
  return value;
}

function step(message) {
  console.log(`[role-foundry] ${message}`);
}

function isWindows() {
  return process.platform === 'win32';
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
