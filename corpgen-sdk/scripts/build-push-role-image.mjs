import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const answers = answersDocument.answers || {};
const generatedRoot = args.context || answersDocument.target?.generatedAgentRoot || '.generated/generated-agent';
const acrName = normalizeAcrName(answers.azureContainerRegistry || answers.azureContainerRegistryLoginServer || required(args.registry, 'registry'));
const acrLoginServer = answers.azureContainerRegistryLoginServer || `${acrName}.azurecr.io`;
const repository = answers.containerRepository || args.repository || answers.targetAgentName || 'generated-agent';
const tag = args.tag || process.env.IMAGE_TAG || createTag();
const image = `${acrLoginServer}/${repository}:${tag}`;
const generatedRootAbsolute = path.resolve(generatedRoot);

if (!existsSync(generatedRoot)) {
  throw new Error(`Generated source was not found at ${generatedRoot}. Run the source preparation step first.`);
}
if (!existsSync(path.join(generatedRoot, 'Dockerfile'))) {
  throw new Error(`Dockerfile was not found in ${generatedRoot}.`);
}

ensureCommand('az', 'https://aka.ms/installazurecli');
const buildResult = runAcrBuildWithFallback({ acrName, repository, tag, generatedRoot: generatedRootAbsolute });
const tagVerification = verifyAcrTag({ acrName, repository, tag });

answersDocument.answers = {
  ...answers,
  azureContainerRegistry: acrName,
  azureContainerRegistryLoginServer: acrLoginServer,
  containerRepository: repository,
  containerImage: image,
  containerImageTag: tag
};
answersDocument.image = {
  builtAt: new Date().toISOString(),
  method: buildResult.method,
  registry: acrName,
  loginServer: acrLoginServer,
  repository,
  tag,
  image,
  platform: 'linux/amd64',
  attempts: buildResult.attempts,
  tagVerification
};
answersDocument.nextActions = [
  `Prepare a hosted-agent definition with image ${image}.`,
  'Create or update the Foundry hosted agent with the generated definition.',
  'Poll the hosted version until active, assign required hosted identity RBAC, invoke with protocol=responses, and attach evaluation smoke cases.'
];
await writeFile(answersPath, `${JSON.stringify(answersDocument, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ ok: true, image, answersPath: path.resolve(answersPath) }, null, 2));

function runAcrBuildWithFallback({ acrName, repository, tag, generatedRoot }) {
  const baseArgs = [
    'acr',
    'build',
    '--registry',
    acrName,
    '--image',
    `${repository}:${tag}`,
    '--platform',
    'linux/amd64',
    '--file',
    'Dockerfile',
    '.'
  ];
  const attempts = [
    {
      method: 'cloud-acr-build-caller-auth',
      args: [...baseArgs.slice(0, 8), '--source-acr-auth-id', '[caller]', ...baseArgs.slice(8)]
    },
    {
      method: 'cloud-acr-build',
      args: baseArgs
    }
  ];

  const results = [];
  for (const attempt of attempts) {
    try {
      run('az', attempt.args, { cwd: generatedRoot });
      results.push({ method: attempt.method, ok: true });
      return { method: attempt.method, attempts: results };
    } catch (error) {
      results.push({ method: attempt.method, ok: false, message: error.message });
      if (attempt.method === 'cloud-acr-build-caller-auth') {
        console.warn('[role-image] ACR caller-auth build failed; retrying without --source-acr-auth-id [caller].');
      }
    }
  }

  throw new Error(`ACR cloud build failed after ${results.length} attempts.`);
}

function verifyAcrTag({ acrName, repository, tag }) {
  const output = execFileSync('az', [
    'acr',
    'repository',
    'show-tags',
    '--name',
    acrName,
    '--repository',
    repository,
    '-o',
    'tsv'
  ], { encoding: 'utf8', shell: isWindows() }).trim();

  const tags = output.split(/\s+/).filter(Boolean);
  if (!tags.includes(tag)) {
    throw new Error(`ACR tag verification failed: ${repository}:${tag} was not found in ${acrName}.`);
  }

  return { ok: true, repository, tag };
}

function ensureCommand(name, installUrl) {
  try {
    execFileSync(name, ['--version'], { stdio: 'ignore', shell: isWindows() });
  } catch {
    throw new Error(`${name} is required. Install: ${installUrl}`);
  }
}

function run(command, commandArgs, options = {}) {
  console.log(`[role-image] ${command} ${commandArgs.join(' ')}`);
  execFileSync(command, commandArgs, { stdio: 'inherit', shell: isWindows(), ...options });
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

function createTag() {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\..+$/, '').toLowerCase();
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
