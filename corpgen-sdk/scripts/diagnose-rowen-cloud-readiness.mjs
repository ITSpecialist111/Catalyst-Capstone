import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const checks = [];
const answersPath = '.generated/deployment/rowen-ecif-director.foundry.answers.json';
const generatedRoot = '.generated/rowen-ecif-director-agent';
const reportPath = '.generated/deployment/rowen-cloud-readiness.json';
const setupReportPath = '.generated/deployment/rowen-cloud-setup-report.json';
const hostedDefinitionPath = '.generated/deployment/rowen-ecif-director.hosted-agent-definition.json';
const deployManifestPath = '.generated/deployment/rowen-foundry-mcp-deploy-manifest.json';
const generatedDockerfilePath = `${generatedRoot}/Dockerfile`;
const generatedMainPath = `${generatedRoot}/main.py`;
const generatedRequirementsPath = `${generatedRoot}/requirements.txt`;
const cleanSourceScriptPath = 'scripts/write-rowen-clean-container-source.mjs';
const imageRunnerScriptPath = 'scripts/build-push-rowen-image.mjs';
const protocolCloudShellScriptPath = 'scripts/rowen-protocol-container-cloudshell.sh';
const cleanContainerProofPath = 'verification/rowen-clean-hosted-container-proof-20260508.json';

await checkFile('blueprint', 'examples/rowen-ecif-director.blueprint.json', true);
await checkFile('cloudDeploymentDoc', 'docs/foundry-cloud-deployment-blueprint.md', true);
await checkFile('deploymentLog', 'verification/rowen-ecif-director-deployment-log.md', true);
await checkFile('issueLedger', 'verification/rowen-cloud-issues.md', true);
await checkFile('answerCollector', 'scripts/collect-foundry-deployment-answers.mjs', true);
await checkFile('setupRunner', 'scripts/setup-rowen-cloud.mjs', true);
await checkFile('provisionRunner', 'scripts/provision-rowen-foundry.mjs', true);
await checkFile('modelRunner', 'scripts/deploy-rowen-model.mjs', true);
await checkFile('imageRunner', 'scripts/build-push-rowen-image.mjs', true);
await checkFile('hostedDefinitionRunner', 'scripts/prepare-rowen-hosted-agent-definition.mjs', true);
await checkFile('evalSeedRunner', 'scripts/seed-rowen-eval-artifacts.mjs', true);
await checkFile('deployManifestRunner', 'scripts/prepare-rowen-foundry-deploy-manifest.mjs', true);
await checkFile('cleanSourceRunner', cleanSourceScriptPath, true);
await checkFile('protocolCloudShellRunner', protocolCloudShellScriptPath, true);
await checkFile('answersFile', answersPath, false);
await checkFile('setupReport', setupReportPath, false);
await checkFile('hostedDefinition', hostedDefinitionPath, false);
await checkFile('deployManifest', deployManifestPath, false);
await checkFile('cleanContainerProof', cleanContainerProofPath, false);
await checkFile('generatedRoot', generatedRoot, false);
await checkFile('generatedAgentYaml', `${generatedRoot}/agent.yaml`, false);
await checkFile('generatedFoundryMetadata', `${generatedRoot}/.foundry/agent-metadata.yaml`, false);
await checkFile('generatedDockerfile', generatedDockerfilePath, false);
await checkFile('generatedMain', generatedMainPath, false);
await checkFile('generatedRequirements', generatedRequirementsPath, false);

const answers = await readJsonIfExists(answersPath);
const hostedDefinition = await readJsonIfExists(hostedDefinitionPath);
const generatedDockerfile = await readTextIfExists(generatedDockerfilePath);
const generatedMain = await readTextIfExists(generatedMainPath);
const generatedRequirements = await readTextIfExists(generatedRequirementsPath);
const cleanSourceScript = await readTextIfExists(cleanSourceScriptPath);
const imageRunnerScript = await readTextIfExists(imageRunnerScriptPath);
const protocolCloudShellScript = await readTextIfExists(protocolCloudShellScriptPath);
const cleanContainerProof = await readJsonIfExists(cleanContainerProofPath);
if (answers) {
  checks.push({ id: 'answers:foundryHostedAgent', ok: answers.target?.foundryHostedAgent === true, required: true });
  checks.push({ id: 'answers:deploymentMode', ok: answers.answers?.deploymentMode === 'greenfield-foundry', required: true });
  checks.push({ id: 'answers:tenant', ok: Boolean(answers.answers?.azureTenantId), required: true });
  checks.push({ id: 'answers:subscription', ok: Boolean(answers.answers?.azureSubscriptionId), required: true });
  checks.push({ id: 'answers:resourceGroup', ok: Boolean(answers.answers?.resourceGroup), required: true });
  checks.push({ id: 'answers:projectName', ok: Boolean(answers.answers?.foundryProjectName), required: true });
  checks.push({ id: 'answers:modelDeploymentName', ok: Boolean(answers.answers?.modelDeploymentName), required: true });
  checks.push({ id: 'answers:acr', ok: Boolean(answers.answers?.azureContainerRegistry), required: true });
  checks.push({ id: 'answers:envPayloadConfirmed', ok: answers.answers?.confirmHostedAgentEnvPayload === 'yes', required: true });
  checks.push({ id: 'answers:projectEndpoint', ok: Boolean(answers.answers?.foundryProjectEndpoint), required: false });
  checks.push({ id: 'answers:containerImage', ok: Boolean(answers.answers?.containerImage || answers.image?.image), required: false });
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
  checks.push({
    id: 'hostedDefinition:noReservedEnv',
    ok: reservedEnvironmentVariables.length === 0,
    required: true,
    gaps: reservedEnvironmentVariables
  });
  checks.push({
    id: 'hostedDefinition:vNextMetadata',
    ok: hostedDefinition.creationOptions?.metadata?.enableVnextExperience === 'true' || hostedDefinition.mcpCall?.creationOptions?.metadata?.enableVnextExperience === 'true',
    required: false
  });
  checks.push({
    id: 'hostedDefinition:responsesProtocol',
    ok: (agentDefinition.container_protocol_versions || []).some((record) => record.protocol === 'responses' && record.version === '1.0.0'),
    required: true
  });
  checks.push({
    id: 'hostedDefinition:pinnedImageTag',
    ok: Boolean(image && /:[^/:]+$/.test(image) && !/:latest$/i.test(image)),
    required: true,
    gaps: image ? [image] : ['missing image']
  });
}
if (generatedDockerfile) {
  checks.push({ id: 'dockerfile:exposes8088', ok: /EXPOSE\s+8088/i.test(generatedDockerfile), required: true });
  checks.push({ id: 'dockerfile:python312', ok: /python:3\.12-slim/i.test(generatedDockerfile), required: true });
  checks.push({ id: 'dockerfile:runsMainPy', ok: /CMD \["python", "main\.py"\]/.test(generatedDockerfile), required: true });
}
if (generatedMain) {
  checks.push({ id: 'generatedMain:officialResponsesLibrary', ok: /azure\.ai\.agentserver\.responses/.test(generatedMain), required: true });
  checks.push({ id: 'generatedMain:responseHandler', ok: /@app\.response_handler/.test(generatedMain) && /TextResponse/.test(generatedMain), required: true });
}
if (generatedRequirements) {
  checks.push({ id: 'generatedRequirements:protocolLibraryPinned', ok: /azure-ai-agentserver-responses==1\.0\.0b5/.test(generatedRequirements), required: true });
}
if (cleanSourceScript) {
  checks.push({ id: 'cleanSourceRunner:officialResponsesLibrary', ok: /azure-ai-agentserver-responses==1\.0\.0b5/.test(cleanSourceScript), required: true });
  checks.push({ id: 'cleanSourceRunner:pythonDockerfile', ok: /FROM python:3\.12-slim/.test(cleanSourceScript) && /CMD \["python", "main\.py"\]/.test(cleanSourceScript), required: true });
}
if (imageRunnerScript) {
  checks.push({ id: 'imageRunner:buildsFromGeneratedRoot', ok: /cwd:\s*generatedRoot/.test(imageRunnerScript) && /'\.'/.test(imageRunnerScript), required: true });
  checks.push({ id: 'imageRunner:verifiesAcrTag', ok: /function verifyAcrTag/.test(imageRunnerScript) && /az'.*'acr'.*'repository'.*'show-tags'/s.test(imageRunnerScript), required: true });
}
if (protocolCloudShellScript) {
  checks.push({ id: 'protocolScript:officialResponsesLibrary', ok: /azure-ai-agentserver-responses==1\.0\.0b5/.test(protocolCloudShellScript), required: true });
  checks.push({ id: 'protocolScript:buildsFromWorkdir', ok: /pushd "\$WORKDIR"/.test(protocolCloudShellScript) && /--file Dockerfile\s+\\?\s*\./m.test(protocolCloudShellScript), required: true });
  checks.push({ id: 'protocolScript:verifiesAcrTag', ok: /az acr repository show-tags/.test(protocolCloudShellScript) && /contains\(@, '\$IMAGE_TAG'\)/.test(protocolCloudShellScript), required: true });
  checks.push({ id: 'protocolScript:linuxAmd64', ok: /--platform linux\/amd64/.test(protocolCloudShellScript), required: true });
}
if (cleanContainerProof) {
  checks.push({ id: 'proof:cleanContainerPassed', ok: cleanContainerProof.status === 'passed', required: false });
  checks.push({ id: 'proof:foundryInvokeCompleted', ok: cleanContainerProof.verification?.foundryInvoke?.status === 'completed', required: false });
  checks.push({ id: 'proof:localProtocolParityPassed', ok: cleanContainerProof.verification?.localProtocolParity?.status === 'passed', required: false });
  checks.push({ id: 'proof:acrTagVerified', ok: cleanContainerProof.verification?.acrBuild?.markers?.includes('Z_ROWEN_PROTOCOL02_TAG_EXISTS'), required: false });
}

const failedRequired = checks.filter((check) => check.required && !check.ok);
const warnings = checks.filter((check) => !check.required && !check.ok);
const report = {
  ok: failedRequired.length === 0,
  createdAt: new Date().toISOString(),
  root,
  failedRequired: failedRequired.map((check) => check.id),
  warnings: warnings.map((check) => check.id),
  checks,
  nextActions: buildNextActions({ failedRequired, warnings, answers })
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

function buildNextActions({ failedRequired, warnings, answers }) {
  if (failedRequired.length > 0) {
    return ['Restore required blueprint/deployment files before attempting cloud deployment.'];
  }

  if (!answers) {
    return ['Run npm run configure:rowen-ecif:greenfield to create the deployment answers file.'];
  }

  const actions = [];
  if (answers.answers?.deploymentMode === 'greenfield-foundry') {
    actions.push('Run npm run setup:rowen-cloud to drive provision, model deployment, source generation, image push, hosted definition, and diagnosis.');
  }
  if (warnings.some((warning) => warning.id === 'file:generatedRoot')) {
    actions.push('Run npm run prepare:rowen-ecif to generate and verify the Rowen hosted-agent source.');
  }
  if ((answers.requiredBeforeCloudDeploy || []).length > 0) {
    actions.push(`Resolve remaining hosted-agent deploy gaps: ${(answers.requiredBeforeCloudDeploy || []).join(', ')}.`);
  }
  actions.push('After generation and provisioning, build/push the linux/amd64 image, verify the exact ACR tag exists, assign hosted-version RBAC, and invoke the Foundry hosted agent before calling the deployment clean.');
  return actions;
}
