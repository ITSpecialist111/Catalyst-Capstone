import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/rowen-ecif-director.foundry.answers.json';
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const answers = answersDocument.answers || {};
const resourceGroup = required(answers.resourceGroup, 'resourceGroup');
const accountName = required(args.account || answers.foundryAccountName || answers.azureOpenAiAccountName, 'foundryAccountName');
const deploymentName = args.deployment || answers.modelDeploymentName || 'rowen-gpt-5-mini';
const modelName = args.model || 'gpt-5-mini';
const modelVersion = args.version || '2025-08-07';
const skuName = args.sku || 'GlobalStandard';
const skuCapacity = String(args.capacity || 1);

ensureCommand('az', 'https://aka.ms/installazurecli');
if (deploymentExists({ resourceGroup, accountName, deploymentName })) {
  step(`Model deployment ${deploymentName} already exists.`);
} else {
  run('az', [
    'cognitiveservices',
    'account',
    'deployment',
    'create',
    '--resource-group',
    resourceGroup,
    '--name',
    accountName,
    '--deployment-name',
    deploymentName,
    '--model-name',
    modelName,
    '--model-version',
    modelVersion,
    '--model-format',
    'OpenAI',
    '--sku-capacity',
    skuCapacity,
    '--sku-name',
    skuName
  ]);
}

answersDocument.answers = {
  ...answers,
  foundryAccountName: accountName,
  modelDeploymentName: deploymentName,
  modelName,
  modelVersion,
  modelSkuName: skuName,
  modelSkuCapacity: skuCapacity
};
answersDocument.model = {
  deployedAt: new Date().toISOString(),
  accountName,
  resourceGroup,
  deploymentName,
  modelName,
  modelVersion,
  skuName,
  skuCapacity
};
answersDocument.nextActions = [
  'Run npm run prepare:rowen-ecif to generate and verify the hosted-agent source.',
  'Run npm run build:rowen-image to build and push the hosted-agent image.',
  'Run npm run prepare:rowen-hosted-definition to create the Foundry agent_update payload.',
  'Create or update the Foundry hosted agent, start the container, invoke Rowen, and attach evaluation smoke cases.'
];
await writeFile(answersPath, `${JSON.stringify(answersDocument, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ ok: true, accountName, deploymentName, modelName, modelVersion, answersPath: path.resolve(answersPath) }, null, 2));

function deploymentExists({ resourceGroup, accountName, deploymentName }) {
  try {
    execFileSync(
      'az',
      ['cognitiveservices', 'account', 'deployment', 'show', '--resource-group', resourceGroup, '--name', accountName, '--deployment-name', deploymentName],
      { stdio: 'ignore' }
    );
    return true;
  } catch {
    return false;
  }
}

function ensureCommand(name, installUrl) {
  try {
    execFileSync(name, ['--version'], { stdio: 'ignore' });
  } catch {
    throw new Error(`${name} is required. Install: ${installUrl}`);
  }
}

function run(command, commandArgs, options = {}) {
  step(`${command} ${commandArgs.join(' ')}`);
  execFileSync(command, commandArgs, { stdio: 'inherit', ...options });
}

function required(value, label) {
  if (!value) throw new Error(`${label} is required.`);
  return value;
}

function step(message) {
  console.log(`[rowen-model] ${message}`);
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
