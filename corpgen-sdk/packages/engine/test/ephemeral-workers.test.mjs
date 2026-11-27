import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import { createGenerationPlan, validateBlueprint } from '../dist/index.js';

const ephemeralWorkers = {
  executionBackend: 'azure-container-apps-job',
  broker: 'azure-storage-queue',
  stateStore: 'azure-cosmos-db',
  outputStore: 'azure-blob-storage',
  capabilityCatalog: {
    owner: 'operator',
    capabilities: [
      {
        id: 'azure-resource-inventory',
        description: 'Read-only Azure inventory collection.',
        mutationMode: 'read-only'
      },
      {
        id: 'azure-cost-analysis',
        description: 'Read-only Azure cost analysis.',
        mutationMode: 'read-only'
      }
    ]
  },
  defaultMutationMode: 'read-only',
  minExecutions: 0,
  maxExecutions: 2,
  cooldownSeconds: 300,
  perTaskLimits: {
    maxDurationSeconds: 900,
    maxTokens: 20000,
    maxBudgetUsd: 5
  },
  resourceNames: {
    registry: 'factory-registry-ref',
    queue: 'factory-queue-ref',
    container: 'factory-container-ref'
  },
  policyVersion: 'p0.1',
  personaProfileVersion: 'finance-readonly.1'
};

function blueprint(withWorkers = true) {
  return {
    name: 'ephemeral-test-agent',
    displayName: 'Ephemeral Test Agent',
    version: '1.0.0',
    description: 'Focused generator fixture.',
    role: {
      id: 'cfo',
      title: 'Digital CFO',
      domain: 'Finance',
      personaSummary: 'Read-only financial analysis.'
    },
    features: ['mock-mode'],
    integrations: {},
    ...(withWorkers ? { ephemeralWorkers: structuredClone(ephemeralWorkers) } : {})
  };
}

test('blueprint validation applies the ephemeral worker contract', () => {
  assert.doesNotThrow(() => validateBlueprint(blueprint()));
  const invalid = blueprint();
  invalid.ephemeralWorkers.maxExecutions = 12;
  assert.throws(() => validateBlueprint(invalid), /maxExecutions/);
});

test('generation emits bounded runtime-agnostic worker contracts and lifecycle plan', () => {
  const plan = createGenerationPlan(blueprint());
  const contract = plan.files.find((file) => file.path === 'src/ephemeralWorkerContract.ts');
  const workerPlanFile = plan.files.find((file) => file.path === '.foundry/ephemeral-worker-plan.json');

  assert.ok(contract);
  assert.match(contract.content, /operator-owned Morgan control plane/);
  assert.match(contract.content, /azure-resource-inventory/);
  assert.match(contract.content, /Unknown ephemeral worker capability ID denied/);
  assert.doesNotMatch(contract.content, /permission enforcement|apiKey|clientSecret|https:\/\//i);
  assert.match(contract.content, /schemaVersion: '1\.0\.0'/);
  assert.match(contract.content, /parentAgent: string/);
  assert.match(contract.content, /workflowId: string/);
  assert.match(contract.content, /taskHash: string/);
  assert.match(contract.content, /EphemeralWorkerQueueMessage/);
  assert.match(contract.content, /EphemeralModelRouting/);
  assert.match(contract.content, /modelRouting\?: EphemeralModelRouting/);
  assert.match(contract.content, /modelCostUsd\?: number/);
  assert.match(contract.content, /Prompts and agents cannot choose models, endpoints, prices, identities, or permissions/);
  const transpiled = ts.transpileModule(contract.content, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.NodeNext },
    reportDiagnostics: true
  });
  assert.equal(transpiled.diagnostics?.length ?? 0, 0);

  assert.ok(workerPlanFile);
  const workerPlan = JSON.parse(workerPlanFile.content);
  assert.equal(workerPlan.executionBackend, 'azure-container-apps-job');
  assert.equal(workerPlan.schemaVersion, '1.0.0');
  assert.deepEqual(workerPlan.queueMessage, ['schemaVersion', 'taskId', 'workflowId', 'taskHash', 'expiresAt']);
  assert.deepEqual(workerPlan.taskLifecycle, ['queued', 'claimed', 'running', 'completed', 'failed', 'cancelled', 'expired']);
  assert.equal(workerPlan.task.firstProductionTask, 'read-only Azure inventory/cost analysis');
  assert.equal(workerPlan.capabilityResolution.failClosed, true);
  assert.equal(workerPlan.modelRouting.selectionOwner, 'operator');
  assert.equal(workerPlan.modelRouting.selectionImplementation, 'Flux Ledger');
  assert.equal(workerPlan.modelRouting.evidenceDriven, true);
  assert.equal(workerPlan.modelRouting.policyVersion, 'economics-v1');
  assert.match(workerPlan.modelRouting.statement, /cannot choose models, endpoints, prices, identities, or permissions/);
  assert.deepEqual(workerPlan.separateFrom, ['agent-365-blueprint-instance', 'foundry-hosted-container']);
  assert.equal(workerPlan.deploymentEvidence, 'none; planning contract only');
});

test('shared consultation policy is opt-in, closed, and declarative', () => {
  const enabled = blueprint();
  enabled.ephemeralWorkers.sharedConsultationPolicy = {
    owner: 'operator',
    enabled: true,
    capabilityId: 'regulatory-review',
    mutationMode: 'read-only',
    reuseBoundary: 'same-workflow-and-scope-only',
    missingEvidence: 'block'
  };
  assert.doesNotThrow(() => validateBlueprint(enabled));

  const generated = createGenerationPlan(enabled);
  const generatedContract = generated.files.find((file) => file.path === 'src/ephemeralWorkerContract.ts');
  const generatedPlan = generated.files.find((file) => file.path === '.foundry/ephemeral-worker-plan.json');
  assert.ok(generatedContract);
  assert.ok(generatedPlan);
  const policy = JSON.parse(generatedPlan.content).sharedConsultationPolicy;
  assert.equal(policy.metadataKind, 'declarative-planning-only');
  assert.equal(policy.declarationOwner, 'operator');
  assert.equal(policy.defaultEnabled, false);
  assert.equal(policy.enabled, true);
  assert.equal(policy.capabilityId, 'regulatory-review');
  assert.equal(policy.mutationMode, 'read-only');
  assert.equal(policy.reuseBoundary, 'same-workflow-and-scope-only');
  assert.equal(policy.missingEvidence, 'block');
  assert.equal(policy.callerSuppliedPermissionsAccepted, false);
  assert.equal(policy.runtimeEnforcement.owner, 'Morgan Flux');
  assert.equal(policy.runtimeEnforcement.performedByGeneratedFactoryCode, false);
  assert.match(policy.runtimeEnforcement.statement, /declaration only; Morgan Flux owns runtime enforcement/);
  assert.deepEqual(
    JSON.parse(generatedPlan.content).approvedCapabilities.map((capability) => capability.id),
    ['azure-resource-inventory', 'azure-cost-analysis']
  );
  assert.doesNotMatch(generatedContract.content, /executeSharedConsultation|consultationTool/i);

  const invalidCapability = structuredClone(enabled);
  invalidCapability.ephemeralWorkers.sharedConsultationPolicy.capabilityId = 'regulatory-review-write';
  assert.throws(() => validateBlueprint(invalidCapability), /capabilityId/);
  const callerPermissions = structuredClone(enabled);
  callerPermissions.ephemeralWorkers.sharedConsultationPolicy.permissions = ['operator-supplied'];
  assert.throws(() => validateBlueprint(callerPermissions), /permissions is not permitted/);

  const defaultPlan = createGenerationPlan(blueprint());
  const defaultWorkerPlan = defaultPlan.files.find((file) => file.path === '.foundry/ephemeral-worker-plan.json');
  assert.ok(defaultWorkerPlan);
  const defaultPolicy = JSON.parse(defaultWorkerPlan.content).sharedConsultationPolicy;
  assert.equal(defaultPolicy.defaultEnabled, false);
  assert.equal(defaultPolicy.enabled, false);
  const existingDefaultFiles = createGenerationPlan(blueprint(false)).files;
  assert.ok(existingDefaultFiles.some((file) => file.path === 'src/agent.ts'));
  assert.equal(existingDefaultFiles.some((file) => file.path === 'src/ephemeralWorkerContract.ts'), false);
});

test('generation preserves existing output when the optional contract is absent', () => {
  const files = createGenerationPlan(blueprint(false)).files;
  assert.equal(files.some((file) => file.path === 'src/ephemeralWorkerContract.ts'), false);
  assert.equal(files.some((file) => file.path === '.foundry/ephemeral-worker-plan.json'), false);
  assert.ok(files.some((file) => file.path === 'src/agent.ts'));
});
