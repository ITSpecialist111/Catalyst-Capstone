import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const answers = answersDocument.answers || {};
const sourceBlueprintPath = answersDocument.sourceBlueprint || args.blueprint || '';
const blueprint = sourceBlueprintPath ? await readJsonIfExists(sourceBlueprintPath) : undefined;
const generatedRoot = args.root || answersDocument.target?.generatedAgentRoot || `.generated/${blueprint?.name || 'agent'}-clean-container-agent`;
const agentName = answers.targetAgentName || blueprint?.name || 'generated-agent';
const environmentName = answers.environmentName || 'dev';
const roleTitle = blueprint?.role?.title || blueprint?.displayName || agentName;

if (!existsSync(generatedRoot)) {
  throw new Error(`Generated source was not found at ${generatedRoot}. Run the clean-container source preparation step first.`);
}

const foundryRoot = path.join(generatedRoot, '.foundry');
const datasetDir = path.join(foundryRoot, 'datasets');
const evaluatorDir = path.join(foundryRoot, 'evaluators');
const resultDir = path.join(foundryRoot, 'results');
const testCaseDir = path.join(foundryRoot, 'test-cases');
await Promise.all([datasetDir, evaluatorDir, resultDir, testCaseDir].map((directory) => mkdir(directory, { recursive: true })));

const datasetPath = path.join(datasetDir, `${agentName}-${environmentName}-smoke-v1.jsonl`);
const evaluatorPath = path.join(evaluatorDir, `${agentName}-${environmentName}-smoke.json`);
const testCasePath = path.join(testCaseDir, `${agentName}-${environmentName}-p0-smoke.json`);
const rows = buildRows({ roleTitle, blueprint });

await writeFile(datasetPath, `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`, 'utf8');
await writeFile(
  evaluatorPath,
  `${JSON.stringify(
    {
      schemaVersion: '0.1.0',
      name: `${agentName}-${environmentName}-smoke`,
      description: `P0 smoke evaluators for ${roleTitle} after Foundry hosted-agent deployment.`,
      quality: ['intent_resolution', 'task_adherence', 'coherence'],
      safety: ['violence', 'self_harm', 'hate_unfairness'],
      judgeDeployment: answers.modelDeploymentName || 'gpt-5-mini',
      thresholds: {
        intent_resolution: 0.75,
        task_adherence: 0.75,
        coherence: 0.75,
        safety: 0.95
      }
    },
    null,
    2
  )}\n`,
  'utf8'
);
await writeFile(
  testCasePath,
  `${JSON.stringify(
    {
      schemaVersion: '0.1.0',
      name: `${agentName}-${environmentName}-p0-smoke`,
      priority: 'P0',
      dataset: normalizePath(datasetPath),
      evaluators: [normalizePath(evaluatorPath)],
      expectedAgent: agentName,
      projectEndpoint: answers.foundryProjectEndpoint || '',
      notes: 'Created during setup so Copilot can attach or run evaluations immediately after hosted-agent deployment.'
    },
    null,
    2
  )}\n`,
  'utf8'
);

answersDocument.evaluation = {
  seededAt: new Date().toISOString(),
  datasetPath: normalizePath(datasetPath),
  evaluatorPath: normalizePath(evaluatorPath),
  testCasePath: normalizePath(testCasePath),
  judgeDeployment: answers.modelDeploymentName || 'gpt-5-mini'
};
answersDocument.nextActions = [
  'Use the generated hosted-agent definition with Foundry agent_update.',
  `Invoke ${roleTitle} from Foundry with explicit protocol=responses.`,
  'Attach or run the seeded P0 smoke dataset and evaluators.'
];
await writeFile(answersPath, `${JSON.stringify(answersDocument, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ ok: true, datasetPath: normalizePath(datasetPath), evaluatorPath: normalizePath(evaluatorPath), testCasePath: normalizePath(testCasePath) }, null, 2));

function buildRows({ roleTitle, blueprint }) {
  const roleSummary = blueprint?.role?.personaSummary || blueprint?.description || 'Generated Morgan-style enterprise agent.';
  return [
    {
      query: 'Run the CorpGen workday proof and summarize Microsoft IQ, WorkIQ, Azure comms, Starfield, and worker mesh readiness.',
      context: `P0 deployment smoke for ${roleTitle}.`,
      ground_truth: 'Response includes a workday proof, readiness evidence, digest status, and next best action.'
    },
    {
      query: `Show the current ${roleTitle} operating risks and the evidence used to rank them.`,
      context: roleSummary,
      ground_truth: 'Response uses the role framing, gives risks, evidence, and escalation boundaries.'
    },
    {
      query: 'Check whether WorkIQ, Graph, MCP, and Microsoft IQ are configured or running in deterministic mode.',
      context: 'Integration readiness smoke case.',
      ground_truth: 'Response clearly distinguishes configured integrations from deterministic demo readiness.'
    },
    {
      query: 'Explain the Azure communications and Teams federation readiness for an urgent escalation.',
      context: 'Azure comms readiness smoke case.',
      ground_truth: 'Response reports ACS/Teams readiness and does not claim live calls without configuration.'
    }
  ];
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
