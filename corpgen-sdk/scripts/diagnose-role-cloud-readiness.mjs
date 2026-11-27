import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const root = process.cwd();
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const reportPath = args.report || deriveReportPath(answersPath);
const checks = [];

await checkFile('answersFile', answersPath, true);
const answers = await readJsonIfExists(answersPath);
const answerValues = answers?.answers || {};
const agentName = answerValues.targetAgentName || 'generated-agent';
const generatedRoot = answers?.target?.generatedAgentRoot || `.generated/${agentName}-clean-container-agent`;
const hostedDefinitionPath = answers?.hostedDefinition?.path || `.generated/deployment/${agentName}.hosted-agent-definition.json`;
const deployManifestPath = answers?.deployManifest?.path || `.generated/deployment/${agentName}-foundry-mcp-deploy-manifest.json`;
const generatedDockerfilePath = `${generatedRoot}/Dockerfile`;
const generatedMainPath = `${generatedRoot}/main.py`;
const generatedRequirementsPath = `${generatedRoot}/requirements.txt`;
const deploymentLogPath = `verification/${agentName}-deployment-log.md`;

await checkFile('generatedRoot', generatedRoot, true);
await checkFile('generatedAgentYaml', `${generatedRoot}/agent.yaml`, true);
await checkFile('generatedFoundryMetadata', `${generatedRoot}/.foundry/agent-metadata.yaml`, true);
await checkFile('generatedDockerfile', generatedDockerfilePath, true);
await checkFile('generatedMain', generatedMainPath, true);
await checkFile('generatedRequirements', generatedRequirementsPath, true);
await checkFile('hostedDefinition', hostedDefinitionPath, false);
await checkFile('deployManifest', deployManifestPath, false);
await checkFile('deploymentLog', deploymentLogPath, false);
await checkFile('genericProvisionRunner', 'scripts/provision-role-foundry.mjs', true);
await checkFile('genericModelRunner', 'scripts/deploy-role-model.mjs', true);
await checkFile('genericSetupRunner', 'scripts/setup-role-cloud.mjs', true);
await checkFile('genericImageRunner', 'scripts/build-push-role-image.mjs', true);
await checkFile('genericHostedDefinitionRunner', 'scripts/prepare-role-hosted-agent-definition.mjs', true);
await checkFile('genericDeployManifestRunner', 'scripts/prepare-role-foundry-deploy-manifest.mjs', true);
await checkFile('genericEvalSeedRunner', 'scripts/seed-role-eval-artifacts.mjs', true);
await checkFile('genericCleanSourceRunner', 'scripts/write-clean-container-source.mjs', true);

const hostedDefinition = await readJsonIfExists(hostedDefinitionPath);
const deployManifest = await readJsonIfExists(deployManifestPath);
const generatedDockerfile = await readTextIfExists(generatedDockerfilePath);
const generatedMain = await readTextIfExists(generatedMainPath);
const generatedRequirements = await readTextIfExists(generatedRequirementsPath);
const deploymentLog = await readTextIfExists(deploymentLogPath);

if (answers) {
  checks.push({ id: 'answers:foundryHostedAgent', ok: answers.target?.foundryHostedAgent === true, required: true });
  checks.push({ id: 'answers:containerProtocol', ok: answers.target?.containerProtocol === 'responses/1.0.0', required: true });
  checks.push({ id: 'answers:deploymentMode', ok: answerValues.deploymentMode === 'greenfield-foundry' || answerValues.deploymentMode === 'existing-foundry', required: true });
  checks.push({ id: 'answers:tenant', ok: Boolean(answerValues.azureTenantId), required: true });
  checks.push({ id: 'answers:subscription', ok: Boolean(answerValues.azureSubscriptionId), required: true });
  checks.push({ id: 'answers:resourceGroup', ok: Boolean(answerValues.resourceGroup), required: true });
  checks.push({ id: 'answers:projectName', ok: Boolean(answerValues.foundryProjectName), required: true });
  checks.push({ id: 'answers:modelDeploymentName', ok: Boolean(answerValues.modelDeploymentName), required: true });
  checks.push({ id: 'answers:acr', ok: Boolean(answerValues.azureContainerRegistry), required: true });
  checks.push({ id: 'answers:envPayloadConfirmed', ok: answerValues.confirmHostedAgentEnvPayload === 'yes', required: true });
  checks.push({ id: 'answers:projectEndpoint', ok: Boolean(answerValues.foundryProjectEndpoint), required: false });
  checks.push({ id: 'answers:acrLoginServer', ok: Boolean(answerValues.azureContainerRegistryLoginServer), required: false });
  checks.push({ id: 'answers:containerImage', ok: Boolean(answerValues.containerImage || answers.image?.image), required: false });
  checks.push({ id: 'answers:modelDeployed', ok: Boolean(answers.model?.deploymentName), required: false });
  checks.push({ id: 'answers:evaluationSeeded', ok: Boolean(answers.evaluation?.datasetPath), required: false });
  checks.push({ id: 'answers:deployManifest', ok: answers.deployManifest?.ok === true, required: false, gaps: answers.deployManifest?.blocked || [] });
  checks.push({ id: 'answers:deployGaps', ok: (answers.requiredBeforeCloudDeploy || []).length === 0, required: false, gaps: answers.requiredBeforeCloudDeploy || [] });
}

if (hostedDefinition) {
  const agentDefinition = hostedDefinition.agentDefinition || hostedDefinition.mcpCall?.agentDefinition || {};
  const env = agentDefinition.environment_variables || {};
  const image = agentDefinition.image || '';
  const reservedEnvironmentVariables = Object.keys(env).filter(isReservedHostedEnvironmentName);
  checks.push({ id: 'hostedDefinition:ok', ok: hostedDefinition.ok === true, required: false, gaps: hostedDefinition.blocked || [] });
  checks.push({ id: 'hostedDefinition:noReservedEnv', ok: reservedEnvironmentVariables.length === 0, required: true, gaps: reservedEnvironmentVariables });
  checks.push({ id: 'hostedDefinition:vNextMetadata', ok: hostedDefinition.creationOptions?.metadata?.enableVnextExperience === 'true' || hostedDefinition.mcpCall?.creationOptions?.metadata?.enableVnextExperience === 'true', required: true });
  checks.push({ id: 'hostedDefinition:responsesProtocol', ok: (agentDefinition.container_protocol_versions || []).some((record) => record.protocol === 'responses' && record.version === '1.0.0'), required: true });
  checks.push({ id: 'hostedDefinition:pinnedImageTag', ok: Boolean(image && /:[^/:]+$/.test(image) && !/:latest$/i.test(image) && !image.includes('<')), required: false, gaps: image ? [image] : ['missing image'] });
}

if (deployManifest) {
  checks.push({ id: 'deployManifest:ok', ok: deployManifest.ok === true, required: false, gaps: deployManifest.blocked || [] });
  checks.push({ id: 'deployManifest:explicitResponsesInvoke', ok: deployManifest.orderedToolCalls?.some((call) => call.phase === 'invoke-smoke' && call.parameters?.protocol === 'responses' && call.parameters?.sessionId), required: true });
}

if (generatedDockerfile) {
  checks.push({ id: 'dockerfile:exposes8088', ok: /EXPOSE\s+8088/i.test(generatedDockerfile), required: true });
  checks.push({ id: 'dockerfile:python312', ok: /python:3\.12-slim/i.test(generatedDockerfile), required: true });
  checks.push({ id: 'dockerfile:runsMainPy', ok: /CMD \["python", "main\.py"\]/.test(generatedDockerfile), required: true });
}
if (generatedMain) {
  checks.push({ id: 'generatedMain:officialResponsesLibrary', ok: /azure\.ai\.agentserver\.responses/.test(generatedMain), required: true });
  checks.push({ id: 'generatedMain:responseHandler', ok: /@app\.response_handler/.test(generatedMain) && /TextResponse/.test(generatedMain), required: true });
  checks.push({ id: 'generatedMain:newlineJoinLiteral', ok: /return ["']\\n["']\.join\(lines\)/.test(generatedMain), required: true });
  checks.push({ id: 'generatedMain:explicitPort8088', ok: /PORT = int\(os\.environ\.get\(["']PORT["'], ["']8088["']\)\)/.test(generatedMain) && /app\.run\(host=["']0\.0\.0\.0["'], port=PORT\)/.test(generatedMain), required: true });
  checks.push({ id: 'generatedMain:smokeUsesInMemoryStore', ok: /InMemoryResponseProvider/.test(generatedMain) && /USE_FOUNDRY_RESPONSE_STORAGE/.test(generatedMain), required: true });
}
if (generatedRequirements) {
  checks.push({ id: 'generatedRequirements:protocolLibraryPinned', ok: /azure-ai-agentserver-responses==1\.0\.0b5/.test(generatedRequirements), required: true });
}
if (deploymentLog) {
  checks.push({
    id: 'deploymentLog:liveInvocationCompleted',
    ok: /Image: `[^`]+`/.test(deploymentLog)
      && /Agent version: `[^`]+`/.test(deploymentLog)
      && /Protocol: `responses\/1\.0\.0`/.test(deploymentLog)
      && /Invocation status: `completed`/.test(deploymentLog)
      && /Response ID: `[^`]+`/.test(deploymentLog),
    required: false
  });
}

const failedRequired = checks.filter((check) => check.required && !check.ok);
const warnings = checks.filter((check) => !check.required && !check.ok);
const report = {
  ok: failedRequired.length === 0,
  createdAt: new Date().toISOString(),
  root,
  answersPath,
  generatedRoot,
  failedRequired: failedRequired.map((check) => check.id),
  warnings: warnings.map((check) => check.id),
  checks,
  nextActions: buildNextActions({ failedRequired, warnings, answers, agentName })
};

await mkdir(path.dirname(reportPath), { recursive: true });
await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(report, null, 2));

async function checkFile(id, relativePath, required) {
  checks.push({ id: `file:${id}`, path: relativePath, ok: await exists(relativePath), required });
}

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function readJsonIfExists(relativePath) {
  try {
    return JSON.parse(await readFile(path.join(root, relativePath), 'utf8'));
  } catch {
    return undefined;
  }
}

async function readTextIfExists(relativePath) {
  try {
    return await readFile(path.join(root, relativePath), 'utf8');
  } catch {
    return '';
  }
}

function isReservedHostedEnvironmentName(name) {
  return /^FOUNDRY_/i.test(name)
    || /^AGENT_/i.test(name)
    || /^AGENTIC_/i.test(name)
    || /^PORT$/i.test(name)
    || /^APPLICATIONINSIGHTS_CONNECTION_STRING$/i.test(name)
    || /^AZURE_CLIENT_ID$/i.test(name)
    || /SECRET|PASSWORD|TOKEN|KEY|CONNECTION_STRING/i.test(name);
}

function buildNextActions({ failedRequired, warnings, answers, agentName }) {
  if (failedRequired.length > 0) {
    return ['Restore required blueprint/deployment files before attempting cloud deployment.'];
  }

  if (!answers) {
    return ['Create the deployment answers file before attempting cloud deployment.'];
  }

  const actions = [];
  if (!answers.answers?.foundryProjectEndpoint) actions.push('Provision or attach a Foundry project endpoint.');
  if (!answers.model?.deploymentName) actions.push('Deploy or reuse the configured model deployment.');
  if (!answers.image?.image) actions.push('Build and push a linux/amd64 hosted-agent image to ACR.');
  if (answers.deployManifest?.ok !== true) actions.push('Refresh the hosted-agent definition and Foundry MCP deploy manifest after endpoint/image are available.');
  if (answers.image?.image && answers.deployManifest?.ok === true) {
    const proofRecorded = checks.some((check) => check.id === 'deploymentLog:liveInvocationCompleted' && check.ok);
    actions.push(proofRecorded
      ? 'Run or attach the Foundry P0 evaluation result, then harden durable storage and tenant-bound Microsoft IQ adapters.'
      : `Create/update ${agentName}, invoke with protocol=responses, and record proof.`);
  }
  return actions;
}

function deriveReportPath(value) {
  const base = path.basename(value).replace(/\.foundry\.answers\.json$/, '').replace(/\.json$/, '');
  return `.generated/deployment/${base}-cloud-readiness.json`;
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
