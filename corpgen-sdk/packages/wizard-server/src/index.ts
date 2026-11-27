import express from 'express';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assessProductionReadiness, createGenerationPlan, estimateBlueprintCost, inventoryMorgan, loadBlueprint, renderNothingLostMatrix, validateBlueprint, writeGenerationPlan } from '@morgan-blueprint/engine';
import { supportedFeatureIds, supportedIntegrationIds } from '@morgan-blueprint/schemas';

export const app = express();
const dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(dirname, '../../..');
const wizardDistRoot = path.join(repoRoot, 'packages/wizard/dist');
const facilitiesPath = 'examples/facilities.blueprint.json';

app.use((request, response, next) => {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (request.method === 'OPTIONS') {
    response.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'morgan-blueprint-wizard-server' });
});

app.get('/api/catalog', (_request, response) => {
  response.json({
    repoRoot,
    features: supportedFeatureIds,
    integrations: supportedIntegrationIds,
    previewReviewedAt: '2026-05-06',
    examples: [
      { id: 'coo', label: 'Digital COO', blueprintPath: 'examples/coo.blueprint.json', outputRoot: '.generated/wizard-coo-agent' },
      { id: 'cfo', label: 'Digital CFO', blueprintPath: 'examples/cfo.blueprint.json', outputRoot: '.generated/wizard-cfo-agent' },
      { id: 'ceo', label: 'Digital CEO', blueprintPath: 'examples/ceo.blueprint.json', outputRoot: '.generated/wizard-ceo-agent' },
      { id: 'facilities', label: 'Facilities (read-only Flux core)', blueprintPath: facilitiesPath, outputRoot: '.generated/wizard-facilities-core' },
      {
        id: 'rowen-ecif',
        label: 'Rowen ECIF Director',
        blueprintPath: 'examples/rowen-ecif-director.blueprint.json',
        outputRoot: '.generated/wizard-rowen-ecif-director-agent'
      }
    ]
  });
});

app.post('/api/flux-draft', async (request, response) => {
  const blueprint = await loadStudioBlueprint(request.body);
  const fluxCore = blueprint.fluxCore ?? (await loadBlueprint(resolveRepoPath(facilitiesPath, 'facilities template'))).fluxCore;
  response.json({ fluxCore });
});

app.post('/api/plan', async (request, response, next) => {
  try {
    const blueprint = await loadStudioBlueprint(request.body);
    const plan = createGenerationPlan(blueprint);
    response.json({ ok: true, mode: blueprint.fluxCore ? 'flux-core' : 'platform', blueprint: { name: blueprint.name, displayName: blueprint.displayName }, files: plan.files.map((file) => file.path), lock: plan.lock });
  } catch (error) {
    next(error);
  }
});

app.post('/api/generate', async (request, response, next) => {
  try {
    const outputRoot = String(request.body?.outputRoot ?? '');
    const blueprint = await loadStudioBlueprint(request.body);
    const plan = createGenerationPlan(blueprint);
    const resolvedOutputRoot = resolveRepoPath(outputRoot, 'outputRoot');
    await writeGenerationPlan(plan, resolvedOutputRoot);
    response.json({
      ok: true,
      mode: blueprint.fluxCore ? 'flux-core' : 'platform',
      outputRoot: resolvedOutputRoot,
      blueprint: { name: blueprint.name, displayName: blueprint.displayName },
      files: plan.files.map((file) => file.path),
      lock: plan.lock
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/production-readiness', async (request, response, next) => {
  try {
    const blueprintPath = String(request.body?.blueprintPath ?? '');
    const blueprint = await loadBlueprint(resolveRepoPath(blueprintPath, 'blueprintPath'));
    response.json(assessProductionReadiness(blueprint));
  } catch (error) {
    next(error);
  }
});

app.post('/api/cost-estimate', async (request, response, next) => {
  try {
    const blueprintPath = String(request.body?.blueprintPath ?? '');
    const blueprint = await loadBlueprint(resolveRepoPath(blueprintPath, 'blueprintPath'));
    response.json(estimateBlueprintCost(blueprint));
  } catch (error) {
    next(error);
  }
});

app.post('/api/inventory-morgan', async (request, response, next) => {
  try {
    const sourceRoot = String(request.body?.sourceRoot ?? '');
    const inventory = await inventoryMorgan({ sourceRoot: resolveRepoPath(sourceRoot, 'sourceRoot') });
    response.json(inventory);
  } catch (error) {
    next(error);
  }
});

app.post('/api/nothing-lost-matrix', async (request, response, next) => {
  try {
    const sourceRoot = String(request.body?.sourceRoot ?? '');
    const inventory = await inventoryMorgan({ sourceRoot: resolveRepoPath(sourceRoot, 'sourceRoot') });
    response.type('text/markdown').send(renderNothingLostMatrix(inventory));
  } catch (error) {
    next(error);
  }
});

app.use(express.static(wizardDistRoot));

app.use((request, response, next) => {
  if (request.method === 'GET' && !request.path.startsWith('/api/')) {
    response.sendFile(path.join(wizardDistRoot, 'index.html'));
    return;
  }
  next();
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  response.status(400).json({ ok: false, error: error instanceof Error ? error.message : String(error) });
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 8787);
  app.listen(port, () => console.log(`Morgan Agent Blueprint wizard server listening on ${port}`));
}

async function loadStudioBlueprint(body: express.Request['body']) {
  const blueprint = await loadBlueprint(resolveRepoPath(String(body?.blueprintPath ?? ''), 'blueprintPath'));
  if (!Object.hasOwn(body, 'fluxCore')) return blueprint;
  // The editor can replace only declarative Flux data, not platform templates or operator code.
  const draft = { ...blueprint, fluxCore: body.fluxCore };
  validateBlueprint(draft);
  return draft;
}

function resolveRepoPath(input: string, label: string): string {
  const value = input.trim();
  if (!value) {
    throw new Error(`Missing ${label}.`);
  }
  return path.isAbsolute(value) ? path.resolve(value) : path.resolve(repoRoot, value);
}
