import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const hostedDefinitionPath = args.definition || '.generated/deployment/morgan-d-coo.hosted-agent-definition.json';
const outputPath = args.output || '.generated/deployment/coo-foundry-mcp-deploy-manifest.json';
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const hostedDefinition = JSON.parse(await readFile(hostedDefinitionPath, 'utf8'));
const answers = answersDocument.answers || {};
const sourceBlueprintPath = answersDocument.sourceBlueprint || args.blueprint || '';
const blueprint = sourceBlueprintPath ? await readJsonIfExists(sourceBlueprintPath) : undefined;
const roleTitle = blueprint?.role?.title || blueprint?.displayName || answers.targetAgentName || 'Generated agent';
const projectEndpoint = hostedDefinition.projectEndpoint || answers.foundryProjectEndpoint || '';
const agentName = hostedDefinition.agentName || answers.targetAgentName || blueprint?.name || 'generated-agent';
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
  description: `${roleTitle} generated from Morgan Agent Blueprint.`,
  metadata: {
    generatedBy: 'Morgan-Agent-Blueprint',
    role: roleTitle,
    deploymentMode: answers.deploymentMode || 'greenfield-foundry',
    modelDeploymentName: answers.modelDeploymentName || 'gpt-5-mini',
    enableVnextExperience: 'true'
  }
};
const smokeSessionId = `${agentName.replace(/[^a-z0-9]/gi, '').slice(0, 16).toLowerCase()}000000001`.slice(0, 25);
const inputText = `Run the ${roleTitle} clean-container smoke proof. Summarize Mission Control readiness, Microsoft IQ live-binding status, WorkIQ/MCP/Graph/Fabric boundaries, autonomy safety gates, and the next production action. Do not claim live Graph, MCP, Teams, Fabric, ACS, finance, CRM, or worker-agent calls unless those observations were supplied in the request.`;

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
      inputText
    },
    successCondition: `status is completed and output includes ${roleTitle} clean hosted-container proof`
  }
];

const manifest = {
  schemaVersion: '0.1.0',
  ok: blocked.length === 0,
  blocked: [...new Set(blocked)],
  createdAt: new Date().toISOString(),
  purpose: `Copilot MCP deployment manifest for ${roleTitle} Foundry hosted agent.`,
  sourceFiles: {
    answers: normalizePath(answersPath),
    hostedDefinition: normalizePath(hostedDefinitionPath),
    evaluation: answersDocument.evaluation || null
  },
  projectEndpoint,
  agentName,
  orderedToolCalls,
  afterSuccess: [
    `Record agent_update result, agent_get active status, and explicit-protocol invocation response in verification/${agentName}-deployment-log.md.`,
    'Create or attach evaluation smoke cases using the seeded dataset/evaluator artifacts under the generated .foundry folder.',
    'Persist deployed project endpoint, agent name, image, and test case metadata back to the generated .foundry/agent-metadata.yaml.'
  ],
  notes: [
    'This manifest targets vNext hosted Responses agents. Do not call agent_container_control or agent_container_status_get for this route; status can return 404 even when the agent version is active.',
    'Pass protocol=responses explicitly to agent_invoke to avoid helper auto-detection failures observed during earlier retests.'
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
