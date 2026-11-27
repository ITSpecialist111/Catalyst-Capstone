import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const reportPath = args.report || deriveReportPath(answersPath);
const npmCommand = 'npm';
const nodeCommand = process.execPath;
const startedAt = new Date().toISOString();
const phases = [];
const answersDocument = existsSync(answersPath) ? JSON.parse(await readFile(answersPath, 'utf8')) : undefined;
const agentName = answersDocument?.answers?.targetAgentName || answersDocument?.sourceBlueprint?.replace(/^.*\//, '').replace(/\.blueprint\.json$/, '') || 'generated-agent';
const generatedRoot = answersDocument?.target?.generatedAgentRoot || `.generated/${agentName}-clean-container-agent`;

const phaseDefinitions = [
  { id: 'install', title: 'Install blueprint dependencies', command: npmCommand, args: ['install'], skip: args['skip-install'], shell: isWindows() },
  { id: 'validate', title: 'Validate blueprint workspace', command: npmCommand, args: ['run', 'validate'], skip: args['skip-validate'], shell: isWindows() },
  { id: 'verify-workspace', title: 'Verify blueprint workspace contract', command: npmCommand, args: ['run', 'verify:workspace'], skip: args['skip-verify-workspace'], shell: isWindows() },
  {
    id: 'provision',
    title: `Provision ${agentName} Foundry infrastructure`,
    command: nodeCommand,
    args: ['scripts/provision-role-foundry.mjs', '--answers', answersPath],
    skip: args['skip-provision']
  },
  {
    id: 'model',
    title: `Deploy or reuse ${agentName} model deployment`,
    command: nodeCommand,
    args: ['scripts/deploy-role-model.mjs', '--answers', answersPath],
    skip: args['skip-model']
  },
  {
    id: 'source',
    title: `Generate ${agentName} clean hosted-agent source`,
    command: npmCommand,
    args: scriptArgs('prepare:coo-clean-container-source', args['source-script']),
    skip: args['skip-source'],
    shell: isWindows()
  },
  {
    id: 'eval-artifacts',
    title: `Seed ${agentName} evaluation smoke artifacts`,
    command: nodeCommand,
    args: ['scripts/seed-role-eval-artifacts.mjs', '--answers', answersPath],
    skip: args['skip-evals']
  },
  {
    id: 'image',
    title: `Build and push ${agentName} hosted-agent image`,
    command: nodeCommand,
    args: ['scripts/build-push-role-image.mjs', '--answers', answersPath],
    skip: args['skip-image']
  },
  {
    id: 'hosted-definition',
    title: `Prepare ${agentName} Foundry hosted-agent definition`,
    command: nodeCommand,
    args: ['scripts/prepare-role-hosted-agent-definition.mjs', '--answers', answersPath],
    skip: args['skip-hosted-definition']
  },
  {
    id: 'deploy-manifest',
    title: `Prepare ${agentName} Foundry MCP deploy manifest`,
    command: nodeCommand,
    args: ['scripts/prepare-role-foundry-deploy-manifest.mjs', '--answers', answersPath],
    skip: args['skip-deploy-manifest']
  },
  {
    id: 'diagnose',
    title: `Diagnose ${agentName} cloud readiness`,
    command: nodeCommand,
    args: ['scripts/diagnose-role-cloud-readiness.mjs', '--answers', answersPath],
    skip: args['skip-diagnose']
  }
];

let failedPhase;
for (const phase of phaseDefinitions) {
  if (phase.skip) {
    phases.push({ id: phase.id, title: phase.title, status: 'skipped', reason: 'Skipped by command-line flag.' });
    await writeReport({ ok: true });
    continue;
  }

  const started = new Date().toISOString();
  log(`${phase.title}: ${phase.command} ${phase.args.join(' ')}`);
  try {
    execFileSync(phase.command, phase.args, { stdio: 'inherit', shell: phase.shell === true });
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
  log(`${agentName} setup completed through deploy-manifest preparation. Execute the generated Foundry MCP manifest next.`);
}

async function writeReport({ ok }) {
  const latestAnswers = existsSync(answersPath) ? JSON.parse(await readFile(answersPath, 'utf8')) : undefined;
  const report = {
    ok,
    startedAt,
    finishedAt: new Date().toISOString(),
    failedPhase: failedPhase || null,
    answersPath,
    generatedRoot,
    phases,
    image: latestAnswers?.image || null,
    deployManifest: latestAnswers?.deployManifest || null,
    nextActions: ok
      ? [
          `Execute ${latestAnswers?.deployManifest?.path || 'the generated Foundry MCP deploy manifest'} with Foundry MCP tools.`,
          `Record agent_update, agent_get active status, explicit-protocol invocation, and evaluation evidence in verification/${latestAnswers?.answers?.targetAgentName || agentName}-deployment-log.md.`
        ]
      : [`Fix setup phase ${failedPhase}, then rerun this setup command.`]
  };
  mkdirSync(path.dirname(reportPath), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

function scriptArgs(defaultScript, override) {
  const script = override || defaultScript;
  return ['run', script];
}

function deriveReportPath(value) {
  const base = path.basename(value).replace(/\.foundry\.answers\.json$/, '').replace(/\.json$/, '');
  return `.generated/deployment/${base}-cloud-setup-report.json`;
}

function log(message) {
  console.log(`[role-setup] ${message}`);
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
