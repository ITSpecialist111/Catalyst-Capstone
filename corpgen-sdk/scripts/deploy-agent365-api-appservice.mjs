import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const answersPath = args.answers || '.generated/deployment/coo.foundry.answers.json';
const answersDocument = JSON.parse(await readFile(answersPath, 'utf8'));
const answers = answersDocument.answers || {};
const agentName = sanitizeName(args.agentName || answers.targetAgentName || 'generated-agent');
const generatedRoot = path.resolve(args.generatedRoot || args['generated-root'] || args.context || '.generated/coo-agent');
const resourceGroup = required(args.resourceGroup || args['resource-group'] || answers.resourceGroup, 'resource group');
const location = required(args.location || answers.azureLocation, 'Azure location');
const subscriptionId = args.subscription || answers.azureSubscriptionId;
const acrName = normalizeAcrName(args.registry || answers.azureContainerRegistry || answers.azureContainerRegistryLoginServer);
const acrLoginServer = args.registryServer || args['registry-server'] || answers.azureContainerRegistryLoginServer || `${acrName}.azurecr.io`;
const repository = args.repository || `${agentName}-agent365-api`;
const tag = args.tag || process.env.IMAGE_TAG || createTag();
const image = `${acrLoginServer}/${repository}:${tag}`;
const appName = sanitizeName(args.appName || args['app-name'] || `${agentName}-agent365-api-${acrName.slice(-8)}`);
const planName = sanitizeName(args.planName || args['plan-name'] || `asp-${agentName}-agent365-api`);
const reportPath = args.report || `.generated/deployment/${agentName}-agent365-api-appservice.json`;
const endpoint = `https://${appName}.azurewebsites.net/api/messages`;
const agent365AuthMode = args.authMode || args['auth-mode'] || 'both';

if (!existsSync(generatedRoot)) {
	throw new Error(`Generated Agent 365 API source was not found at ${generatedRoot}.`);
}
if (!existsSync(path.join(generatedRoot, 'Dockerfile'))) {
	throw new Error(`Dockerfile was not found in ${generatedRoot}.`);
}
if (!existsSync(path.join(generatedRoot, '.dockerignore'))) {
	throw new Error(`.dockerignore was not found in ${generatedRoot}; refusing to upload a build context that may include secrets.`);
}

ensureCommand('az', 'https://aka.ms/installazurecli');
if (subscriptionId) {
	run('az', ['account', 'set', '--subscription', subscriptionId]);
}

await updateReport({ status: 'building-image' });
runAcrBuild({ acrName, repository, tag, generatedRoot });
verifyAcrTag({ acrName, repository, tag });

await updateReport({ status: 'creating-appservice-plan' });
if (!azJsonOrNull(['appservice', 'plan', 'show', '--name', planName, '--resource-group', resourceGroup])) {
	run('az', ['appservice', 'plan', 'create', '--name', planName, '--resource-group', resourceGroup, '--location', location, '--is-linux', '--sku', args.sku || 'B1']);
}

await updateReport({ status: 'creating-webapp' });
if (!azJsonOrNull(['webapp', 'show', '--name', appName, '--resource-group', resourceGroup])) {
	run('az', ['webapp', 'create', '--resource-group', resourceGroup, '--plan', planName, '--name', appName, '--deployment-container-image-name', image]);
}

await updateReport({ status: 'configuring-acr-pull' });
const identity = azJson(['webapp', 'identity', 'assign', '--name', appName, '--resource-group', resourceGroup]);
const principalId = identity.principalId;
const webApp = azJson(['webapp', 'show', '--name', appName, '--resource-group', resourceGroup]);
const acr = azJson(['acr', 'show', '--name', acrName]);
tryRun('az', ['role', 'assignment', 'create', '--assignee', principalId, '--role', 'AcrPull', '--scope', acr.id]);
tryRun('az', ['resource', 'update', '--ids', webApp.id, '--set', 'properties.siteConfig.acrUseManagedIdentityCreds=true']);

await updateReport({ status: 'configuring-container' });
setContainerImage({ resourceGroup, appName, image, acrLoginServer });
run('az', [
	'webapp', 'config', 'appsettings', 'set',
	'--resource-group', resourceGroup,
	'--name', appName,
	'--settings',
	'WEBSITES_PORT=8088',
	'PORT=8088',
	'HOST=0.0.0.0',
	'NODE_ENV=production',
	`AGENT365_TENANT_ID=${answers.microsoft365TenantId || answers.azureTenantId || ''}`,
	`AGENT365_AUTH_MODE=${agent365AuthMode}`,
	'AGENT365_USE_S2S_ENDPOINT=false',
	'ENABLE_A365_OBSERVABILITY_EXPORTER=false',
	'AGENT365_ALLOW_ANONYMOUS_SMOKE=false'
]);
run('az', ['webapp', 'restart', '--resource-group', resourceGroup, '--name', appName]);

await updateGeneratedEndpoint({ generatedRoot, endpoint, appName });

const waitResult = args['skip-wait'] ? { skipped: true } : await waitForEndpoint(endpoint.replace(/\/api\/messages$/, '/api/health'));
const messageResult = waitResult.skipped || args['skip-message-smoke'] ? { skipped: true } : await postMessage(endpoint);

await updateReport({ status: 'completed', waitResult, messageResult });
console.log(JSON.stringify({ ok: true, appName, image, endpoint, reportPath: path.resolve(reportPath), waitResult, messageResult }, null, 2));

function runAcrBuild({ acrName, repository, tag, generatedRoot }) {
	const args = [
		'acr', 'build',
		'--registry', acrName,
		'--image', `${repository}:${tag}`,
		'--platform', 'linux/amd64',
		'--file', 'Dockerfile',
		'.'
	];
	run('az', args, { cwd: generatedRoot });
}

function verifyAcrTag({ acrName, repository, tag }) {
	const output = execFileSync('az', ['acr', 'repository', 'show-tags', '--name', acrName, '--repository', repository, '-o', 'tsv'], { encoding: 'utf8', shell: isWindows() }).trim();
	const tags = output.split(/\s+/).filter(Boolean);
	if (!tags.includes(tag)) {
		throw new Error(`ACR tag verification failed: ${repository}:${tag} was not found in ${acrName}.`);
	}
}

function setContainerImage({ resourceGroup, appName, image, acrLoginServer }) {
	const modern = ['webapp', 'config', 'container', 'set', '--resource-group', resourceGroup, '--name', appName, '--container-image-name', image, '--container-registry-url', `https://${acrLoginServer}`];
	const legacy = ['webapp', 'config', 'container', 'set', '--resource-group', resourceGroup, '--name', appName, '--docker-custom-image-name', image, '--docker-registry-server-url', `https://${acrLoginServer}`];
	if (!tryRun('az', modern)) {
		run('az', legacy);
	}
	const webApp = azJson(['webapp', 'show', '--name', appName, '--resource-group', resourceGroup]);
	patchLinuxFxVersion({ webAppId: webApp.id, image });
}

function patchLinuxFxVersion({ webAppId, image }) {
	const bodyDirectory = mkdtempSync(path.join(tmpdir(), 'agent365-siteconfig-'));
	const bodyPath = path.join(bodyDirectory, 'body.json');
	writeFileSync(bodyPath, JSON.stringify({
		properties: {
			siteConfig: {
				linuxFxVersion: `DOCKER|${image}`,
				acrUseManagedIdentityCreds: true
			}
		}
	}), 'utf8');
	try {
		run('az', ['rest', '--method', 'PATCH', '--uri', `https://management.azure.com${webAppId}?api-version=2024-11-01`, '--body', `@${bodyPath}`]);
	} finally {
		rmSync(bodyDirectory, { recursive: true, force: true });
	}
}

async function updateGeneratedEndpoint({ generatedRoot, endpoint, appName }) {
	const configPath = path.join(generatedRoot, 'a365.config.json');
	const manifestPath = path.join(generatedRoot, 'manifest', 'manifest.json');
	const config = JSON.parse(await readFile(configPath, 'utf8'));
	config.messagingEndpoint = endpoint;
	await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');

	const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
	manifest.validDomains = [
		...new Set([...(Array.isArray(manifest.validDomains) ? manifest.validDomains.filter((domain) => !String(domain).includes('<')) : []), `${appName}.azurewebsites.net`])
	];
	await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

async function waitForEndpoint(url) {
	const startedAt = Date.now();
	const timeoutMs = Number(args.timeoutMs || 720000);
	const intervalMs = Number(args.intervalMs || 10000);
	let lastError = '';
	while (Date.now() - startedAt < timeoutMs) {
		try {
			const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
			const body = await response.text();
			if (response.ok) {
				return { ok: true, url, status: response.status, elapsedMs: Date.now() - startedAt, body: body.slice(0, 400) };
			}
			lastError = `HTTP ${response.status}: ${body.slice(0, 200)}`;
		} catch (error) {
			lastError = error instanceof Error ? error.message : String(error);
		}
		await new Promise((resolve) => setTimeout(resolve, intervalMs));
	}
	throw new Error(`Timed out waiting for ${url}. Last error: ${lastError}`);
}

async function postMessage(url) {
	const response = await fetch(url, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ text: 'Agent365 API endpoint smoke test', source: 'deploy-agent365-api-appservice' }),
		signal: AbortSignal.timeout(10000)
	});
	const body = await response.text();
	if (!response.ok) {
		throw new Error(`POST ${url} failed with HTTP ${response.status}: ${body.slice(0, 400)}`);
	}
	return { ok: true, url, status: response.status, body: body.slice(0, 800) };
}

async function updateReport(extra = {}) {
	const report = {
		ok: extra.status === 'completed',
		status: extra.status || 'running',
		updatedAt: new Date().toISOString(),
		resourceGroup,
		location,
		acrName,
		acrLoginServer,
		repository,
		tag,
		image,
		appName,
		planName,
		endpoint,
		generatedRoot,
		...extra
	};
	mkdirSync(path.dirname(reportPath), { recursive: true });
	await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

function azJson(commandArgs) {
	return JSON.parse(execFileSync('az', [...commandArgs, '-o', 'json'], { encoding: 'utf8', shell: isWindows() }));
}

function azJsonOrNull(commandArgs) {
	try {
		return azJson(commandArgs);
	} catch {
		return null;
	}
}

function ensureCommand(name, installUrl) {
	try {
		execFileSync(name, ['--version'], { stdio: 'ignore', shell: isWindows() });
	} catch {
		throw new Error(`${name} is required. Install: ${installUrl}`);
	}
}

function run(command, commandArgs, options = {}) {
	console.log(`[agent365-api] ${command} ${commandArgs.join(' ')}`);
	execFileSync(command, commandArgs, { stdio: 'inherit', shell: isWindows(), ...options });
}

function tryRun(command, commandArgs, options = {}) {
	try {
		run(command, commandArgs, options);
		return true;
	} catch (error) {
		console.warn(`[agent365-api] Command failed and will be treated as non-fatal: ${error instanceof Error ? error.message : String(error)}`);
		return false;
	}
}

function normalizeAcrName(value) {
	const name = String(required(value, 'registry')).replace(/\.azurecr\.io$/i, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
	if (!/^[a-z0-9]{5,50}$/.test(name)) {
		throw new Error(`Invalid Azure Container Registry name: ${value}`);
	}
	return name;
}

function sanitizeName(value) {
	return String(value).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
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
