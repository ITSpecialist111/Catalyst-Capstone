import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  validateEphemeralWorkerResult,
  validateEphemeralWorkerTask,
  validateEphemeralWorkersContract,
  validateEphemeralWorkerQueueMessage
} from '../dist/index.js';

const contract = {
  executionBackend: 'azure-container-apps-job',
  broker: 'azure-storage-queue',
  stateStore: 'azure-cosmos-db',
  outputStore: 'azure-blob-storage',
  capabilityCatalog: {
    owner: 'operator',
    capabilities: [
      {
        id: 'azure-resource-inventory',
        description: 'Read Azure inventory.',
        mutationMode: 'read-only'
      },
      {
        id: 'azure-cost-analysis',
        description: 'Read Azure cost data.',
        mutationMode: 'read-only'
      }
    ]
  },
  defaultMutationMode: 'read-only',
  minExecutions: 0,
  maxExecutions: 3,
  cooldownSeconds: 120,
  perTaskLimits: {
    maxDurationSeconds: 900,
    maxTokens: 20000,
    maxBudgetUsd: 5
  },
  resourceNames: {
    registry: 'registry-name-ref',
    queue: 'queue-name-ref',
    container: 'container-name-ref'
  },
  policyVersion: 'p0.1',
  personaProfileVersion: 'finance-readonly.1'
};

const task = {
  schemaVersion: '1.0.0',
  taskId: 'task-001',
  workflowId: 'workflow-001',
  idempotencyKey: 'idempotency-001',
  parentAgent: 'morgan',
  createdAt: '2026-11-18T10:00:00.000Z',
  updatedAt: '2026-11-18T10:00:00.000Z',
  expiresAt: '2026-11-18T11:00:00.000Z',
  correlationId: 'correlation-001',
  policyVersion: '1',
  modelRouting: {
    profileId: 'gpt-5-mini-cost-conscious',
    deploymentName: 'morgan-ephemeral-gpt-5-mini',
    policyVersion: 'economics-v1',
    inputUsdPerMillionTokens: 0.45,
    outputUsdPerMillionTokens: 3.6,
    maxTaskCostUsd: 0.05,
    qualityFloor: 0.8,
    selectionReason: 'Selected from operator-approved evidence.',
    score: 12.5
  },
  status: 'queued',
  persona: {
    name: 'Finance inventory analyst',
    instructions: 'Analyze inventory and cost evidence without mutating resources.',
    instructionsSha256: 'a'.repeat(64)
  },
  objective: 'Summarize Azure resources and month-to-date costs.',
  capabilities: [
    {
      id: 'azure-resource-inventory',
      description: 'Read resources and configuration for the approved resource group.',
      mutationMode: 'read-only'
    },
    {
      id: 'azure-cost-analysis',
      description: 'Read month-to-date cost for the approved resource group.',
      mutationMode: 'read-only'
    }
  ],
  authorization: {
    tenantId: '11111111-1111-4111-8111-111111111111',
    resourceGroup: 'rg-approved',
    mutationMode: 'read-only'
  },
  limits: {
    maxDurationSeconds: 600,
    maxOutputTokens: 12000,
    maxModelTokens: 32000
  },
  input: { contextRef: 'context-001', outputLabel: 'inventory-cost-summary' },
  taskHash: 'b'.repeat(64),
  execution: { attempt: 0 }
};

test('accepts a bounded operator-owned ephemeral worker contract', () => {
  assert.doesNotThrow(() => validateEphemeralWorkersContract(contract));
});

test('rejects unbounded scale, mutation, and duplicate capabilities', () => {
  for (const [mutate, marker] of [
    [(value) => { value.maxExecutions = 11; }, /maxExecutions/],
    [(value) => { value.defaultMutationMode = 'read-write'; }, /read-only/],
    [(value) => { value.capabilityCatalog.capabilities.push({ ...value.capabilityCatalog.capabilities[0] }); }, /unique/]
  ]) {
    const invalid = structuredClone(contract);
    mutate(invalid);
    assert.throws(() => validateEphemeralWorkersContract(invalid), marker);
  }
});

test('validates tasks and denies unknown capabilities and implementation payloads', () => {
  const approved = ['azure-resource-inventory', 'azure-cost-analysis'];
  assert.doesNotThrow(() => validateEphemeralWorkerTask(task, approved));

  assert.throws(
    () => validateEphemeralWorkerTask({
      ...task,
      capabilities: [{ id: 'azure-invented-write', description: 'Not approved.', mutationMode: 'read-only' }]
    }, approved),
    /Unknown capability ID denied/
  );
  assert.throws(() => validateEphemeralWorkerTask({ ...task, endpoint: 'https://example.invalid' }, approved), /not permitted/);
  assert.throws(() => validateEphemeralWorkerTask({ ...task, toolCode: 'execute()' }, approved), /not permitted/);
  assert.throws(() => validateEphemeralWorkerTask({ ...task, apiKey: 'secret' }, approved), /not permitted/);
  assert.throws(
    () => validateEphemeralWorkerTask({ ...task, persona: { ...task.persona, instructions: 'Call https://unapproved.example to read inventory.' } }, approved),
    /implementation or endpoint/
  );
  assert.throws(() => validateEphemeralWorkerTask({ ...task, workflowId: undefined }, approved), /workflowId/);
  assert.throws(() => validateEphemeralWorkerTask({ ...task, authorization: { ...task.authorization, mutationMode: 'read-write' } }, approved), /read-only/);
  assert.throws(
    () => validateEphemeralWorkerTask({ ...task, modelRouting: { ...task.modelRouting, profileId: 'prompt-choice', policyVersion: 'agent-selected' } }, approved),
    /economics-v1/
  );
  assert.throws(
    () => validateEphemeralWorkerTask({ ...task, modelRouting: { ...task.modelRouting, deploymentName: undefined } }, approved),
    /deploymentName/
  );
  assert.throws(
    () => validateEphemeralWorkerTask({ ...task, modelRouting: { ...task.modelRouting, endpoint: 'prompt-selected' } }, approved),
    /not permitted/
  );
  assert.throws(
    () => validateEphemeralWorkerTask({ ...task, modelRouting: { ...task.modelRouting, maxTaskCostUsd: 101 } }, approved),
    /maxTaskCostUsd/
  );
  assert.doesNotThrow(() => validateEphemeralWorkerTask({ ...task, modelRouting: undefined }, approved));
});

test('validates result provenance and usage', () => {
  const result = {
    ...task,
    status: 'completed',
    updatedAt: '2026-11-18T10:01:00.000Z',
    execution: {
      attempt: 1,
      workerId: 'worker-001',
      startedAt: '2026-11-18T10:00:01.000Z',
      completedAt: '2026-11-18T10:01:00.000Z',
      leaseExpiresAt: '2026-11-18T10:02:00.000Z'
    },
    outputRef: 'output-001',
    output: { summary: 'read-only evidence' },
    provenance: [{
      source: 'Azure Resource Graph read',
      observedAt: '2026-11-18T10:00:30.000Z',
      evidenceRef: 'evidence-001'
    }],
    usage: {
      promptTokens: 100,
      completionTokens: 50,
      durationMs: 2000,
      modelCostUsd: 0.000225
    }
  };

  const approved = task.capabilities.map((capability) => capability.id);
  assert.doesNotThrow(() => validateEphemeralWorkerResult(result, approved));
  assert.throws(
    () => validateEphemeralWorkerResult({ ...result, outputRef: undefined }, approved),
    /outputRef/
  );
  assert.throws(
    () => validateEphemeralWorkerResult({ ...result, status: 'running' }, approved),
    /result.status/
  );
  assert.throws(
    () => validateEphemeralWorkerResult({ ...result, usage: { ...result.usage, modelCostUsd: -0.01 } }, approved),
    /modelCostUsd/
  );
  assert.throws(
    () => validateEphemeralWorkerResult({ ...result, usage: { ...result.usage, unmeteredCost: 1 } }, approved),
    /not permitted/
  );
});

test('queue messages carry only the Morgan broker envelope', () => {
  const message = {
    schemaVersion: '1.0.0',
    taskId: task.taskId,
    workflowId: task.workflowId,
    taskHash: task.taskHash,
    expiresAt: task.expiresAt
  };
  assert.doesNotThrow(() => validateEphemeralWorkerQueueMessage(message));
  assert.throws(() => validateEphemeralWorkerQueueMessage({ ...message, objective: task.objective }), /not permitted/);
});

test('publishes strict task, result, and queue JSON schemas', async () => {
  const taskSchema = JSON.parse(await readFile(new URL('../schemas/ephemeral-worker-task.schema.json', import.meta.url), 'utf8'));
  const resultSchema = JSON.parse(await readFile(new URL('../schemas/ephemeral-worker-result.schema.json', import.meta.url), 'utf8'));
  const queueSchema = JSON.parse(await readFile(new URL('../schemas/ephemeral-worker-queue-message.schema.json', import.meta.url), 'utf8'));
  assert.equal(taskSchema.additionalProperties, false);
  assert.equal(resultSchema.allOf[0].$ref, './ephemeral-worker-task.schema.json');
  assert.equal(queueSchema.additionalProperties, false);
  assert.equal(taskSchema.properties.schemaVersion.const, '1.0.0');
  assert.equal(taskSchema.properties.authorization.properties.mutationMode.const, 'read-only');
  assert.equal(taskSchema.properties.modelRouting.required.length, 9);
  assert.equal(taskSchema.properties.modelRouting.properties.policyVersion.const, 'economics-v1');
  assert.equal(taskSchema.properties.usage.properties.modelCostUsd.minimum, 0);
  assert.deepEqual(Object.keys(queueSchema.properties), ['schemaVersion', 'taskId', 'workflowId', 'taskHash', 'expiresAt']);
});
