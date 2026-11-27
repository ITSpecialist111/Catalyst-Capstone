import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const hostedDefinitionPath = args.definition || '.generated/deployment/rowen-ecif-director.hosted-agent-definition.json';
const answersPath = args.answers || '.generated/deployment/rowen-ecif-director.foundry.answers.json';
const outputPath = args.output || '.generated/deployment/rowen-foundry-mcp-deploy-manifest.json';

const hostedDefinition = JSON.parse(await readFile(hostedDefinitionPath, 'utf8'));
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const answers = answersDocument.answers || {};
const projectEndpoint = hostedDefinition.projectEndpoint || answers.foundryProjectEndpoint || '';
const agentName = hostedDefinition.agentName || answers.targetAgentName || 'rowen-ecif-director';
const agentDefinition = hostedDefinition.agentDefinition || {};
const blocked = [...(hostedDefinition.blocked || [])];

if (!projectEndpoint || projectEndpoint.includes('<') || !projectEndpoint.startsWith('https://')) {
  blocked.push('Foundry project endpoint is missing or still a placeholder.');
}
if (!agentDefinition.image || agentDefinition.image.includes('<') || !agentDefinition.image.includes('.azurecr.io/')) {
  blocked.push('Hosted-agent image is missing or still a placeholder.');
}
if (agentDefinition.kind !== 'hosted') {
  blocked.push('Hosted-agent definition kind must be hosted.');
}
if (!Array.isArray(agentDefinition.container_protocol_versions) || agentDefinition.container_protocol_versions.length === 0) {
  blocked.push('Hosted-agent definition must include container_protocol_versions.');
}

const creationOptions = hostedDefinition.creationOptions || {
  description: 'Rowen ECIF Director generated from Morgan Agent Blueprint.',
  metadata: {
    generatedBy: 'Morgan-Agent-Blueprint',
    role: 'ECIF Director',
    deploymentMode: answers.deploymentMode || 'greenfield-foundry',
    modelDeploymentName: answers.modelDeploymentName || 'rowen-gpt-5-mini',
    enableVnextExperience: 'true'
  }
};
const smokeSessionId = `${agentName.replace(/[^a-z0-9]/gi, '').slice(0, 16).toLowerCase()}000000001`.slice(0, 25);

const orderedToolCalls = [
  {
    phase: 'agent-update',
    tool: 'mcp_foundry_mcp_agent_update',
    parameters: {
      projectEndpoint,
      agentName,
      agentDefinition,
      creationOptions
    }
  },
  {
    phase: 'agent-get-active',
    tool: 'mcp_foundry_mcp_agent_get',
    parameters: {
      projectEndpoint,
      agentName
    }
  },
  {
    phase: 'invoke-smoke',
    tool: 'mcp_foundry_mcp_agent_invoke',
    parameters: {
      projectEndpoint,
      agentName,
      protocol: 'responses',
      sessionId: smokeSessionId,
      inputText: 'Run the Rowen ECIF Director clean-container smoke proof. Evaluate a tentative 150000 USD ECIF request with missing approval owner, funding source, delivery owner, ROI baseline, and sponsor confirmation. Keep the response bounded to the clean container proof and do not claim live Graph, MCP, Teams, CRM, finance, or worker-agent calls.'
    },
    successCondition: 'status is completed and output includes Rowen ECIF Director clean hosted-container proof'
  }
];

const manifest = {
  schemaVersion: '0.1.0',
  ok: blocked.length === 0,
  blocked: [...new Set(blocked)],
  createdAt: new Date().toISOString(),
  purpose: 'Copilot MCP deployment manifest for Rowen ECIF Director Foundry hosted agent.',
  sourceFiles: {
    answers: normalizePath(answersPath),
    hostedDefinition: normalizePath(hostedDefinitionPath),
    evaluation: answersDocument.evaluation || null
  },
  projectEndpoint,
  agentName,
  orderedToolCalls,
  afterSuccess: [
    'Record agent_update result, agent_get active status, and explicit-protocol invocation response in verification/rowen-ecif-director-deployment-log.md.',
    'Create or attach evaluation smoke cases using the seeded dataset/evaluator artifacts under .generated/rowen-ecif-director-agent/.foundry/.',
    'Persist deployed project endpoint, agent name, image, and test case metadata back to the generated .foundry/agent-metadata.yaml when generated source exists.'
  ],
  notes: [
    'This manifest targets vNext hosted Responses agents. Do not call agent_container_control or agent_container_status_get for this route; status can return 404 even when the agent version is active.',
    'Pass protocol=responses explicitly to agent_invoke to avoid helper auto-detection failures observed during Rowen retest.'
  ]
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
answersDocument.deployManifest = {
  createdAt: manifest.createdAt,
  path: normalizePath(outputPath),
  ok: manifest.ok,
  blocked: manifest.blocked
};
await writeFile(answersPath, `${JSON.stringify(answersDocument, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ ok: manifest.ok, outputPath: path.resolve(outputPath), blocked: manifest.blocked }, null, 2));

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
