import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/rowen-ecif-director.foundry.answers.json';
const reportPath = args.report || '.generated/deployment/rowen-cloud-setup-report.json';
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const startedAt = new Date().toISOString();
const phases = [];

const phaseDefinitions = [
  { id: 'install', title: 'Install blueprint dependencies', command: npmCommand, args: ['install'], skip: args['skip-install'] },
  {
    id: 'configure',
    title: 'Create Rowen greenfield Foundry answers',
    command: npmCommand,
    args: ['run', 'configure:rowen-ecif:greenfield'],
    skip: args['skip-configure'] || (existsSync(answersPath) && !args['refresh-answers'])
  },
  { id: 'diagnose-initial', title: 'Diagnose initial Rowen cloud readiness', command: npmCommand, args: ['run', 'diagnose:rowen-cloud'], skip: args['skip-diagnose'] },
  { id: 'provision', title: 'Provision clean Rowen Foundry infrastructure', command: npmCommand, args: ['run', 'provision:rowen-foundry'], skip: args['skip-provision'] },
  { id: 'model', title: 'Deploy or reuse Rowen model deployment', command: npmCommand, args: ['run', 'deploy:rowen-model'], skip: args['skip-model'] },
  { id: 'source', title: 'Generate Rowen clean hosted-agent source', command: npmCommand, args: ['run', 'prepare:rowen-clean-container-source'], skip: args['skip-source'] },
  { id: 'image', title: 'Build and push Rowen hosted-agent image', command: npmCommand, args: ['run', 'build:rowen-image'], skip: args['skip-image'] },
  {
    id: 'hosted-definition',
    title: 'Prepare Rowen Foundry hosted-agent definition',
    command: npmCommand,
    args: ['run', 'prepare:rowen-hosted-definition'],
    skip: args['skip-hosted-definition']
  },
  { id: 'eval-artifacts', title: 'Seed Rowen evaluation smoke artifacts', command: npmCommand, args: ['run', 'seed:rowen-evals'], skip: args['skip-evals'] },
  {
    id: 'deploy-manifest',
    title: 'Prepare Copilot Foundry MCP deploy manifest',
    command: npmCommand,
    args: ['run', 'prepare:rowen-foundry-deploy'],
    skip: args['skip-deploy-manifest']
  },
  { id: 'diagnose-final', title: 'Diagnose final Rowen cloud readiness', command: npmCommand, args: ['run', 'diagnose:rowen-cloud'], skip: args['skip-diagnose'] }
];

let failedPhase;
for (const phase of phaseDefinitions) {
  if (phase.skip) {
    phases.push({ id: phase.id, title: phase.title, status: 'skipped', reason: skipReason(phase.id) });
    await writeReport({ ok: true });
    continue;
  }

  const started = new Date().toISOString();
  log(`${phase.title}: ${phase.command} ${phase.args.join(' ')}`);
  try {
    execFileSync(phase.command, phase.args, { stdio: 'inherit' });
    phases.push({ id: phase.id, title: phase.title, status: 'passed', startedAt: started, finishedAt: new Date().toISOString() });
    await writeReport({ ok: true });
  } catch (error) {
    failedPhase = phase.id;
    phases.push({
      id: phase.id,
      title: phase.title,
      status: 'failed',
      startedAt: started,
      finishedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error)
    });
    await writeReport({ ok: false });
    process.exitCode = 1;
    break;
  }
}

await writeReport({ ok: !failedPhase });
if (!failedPhase) {
  log('Rowen setup completed through deploy-manifest preparation. Ask Copilot to execute the generated Foundry MCP manifest.');
}

async function writeReport({ ok }) {
  const report = {
    ok,
    startedAt,
    finishedAt: new Date().toISOString(),
    failedPhase: failedPhase || null,
    answersPath,
    phases,
    nextActions: ok
      ? [
          'Ask Copilot to execute .generated/deployment/rowen-foundry-mcp-deploy-manifest.json with Foundry MCP tools.',
          'Record agent_update, agent_get active status, explicit-protocol invocation, and evaluation evidence in verification/rowen-ecif-director-deployment-log.md.'
        ]
      : [`Fix setup phase ${failedPhase}, then rerun npm run setup:rowen-cloud.`]
  };
  mkdirSync(path.dirname(reportPath), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

function skipReason(id) {
  if (id === 'configure' && existsSync(answersPath) && !args['refresh-answers']) {
    return `Answers file already exists at ${answersPath}; pass -- --refresh-answers to regenerate it.`;
  }
  return 'Skipped by command-line flag.';
}

function log(message) {
  console.log(`[rowen-setup] ${message}`);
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
