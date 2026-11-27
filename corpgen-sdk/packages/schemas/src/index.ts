export const blueprintSchemaVersion = '0.1.0';

export const supportedFeatureIds = [
  'mission-control',
  'tool-dispatcher',
  'scheduler',
  'observability',
  'storage',
  'foundry-responses',
  'voice-avatar',
  'acs-teams-calling',
  'corpgen-harness',
  'microsoft-iq',
  'beta-starfield',
  'agent-federation',
  'azure-comms',
  'mock-mode'
] as const;

export const supportedIntegrationIds = [
  'microsoft365AgentsToolkit',
  'agent365BlueprintMetadata',
  'microsoftAgentFramework',
  'microsoft365AgentsSdk',
  'microsoftAgentsSdk',
  'foundry',
  'mcp',
  'graph',
  'voice',
  'acsTeamsCalling',
  'cosmos',
  'applicationInsights',
  'azureFunctionsScheduler',
  'fabricPowerBi',
  'costManagement'
] as const;

export type SupportedFeatureId = (typeof supportedFeatureIds)[number];
export type SupportedIntegrationId = (typeof supportedIntegrationIds)[number];

export interface RoleDefinition {
  id: string;
  title: string;
  domain: string;
  personaSummary: string;
  mandate?: string;
  autonomyPrinciples?: string[];
  escalationRules?: string[];
  successMeasures?: string[];
}

export interface BlueprintDefinition {
  name: string;
  displayName: string;
  version: string;
  description: string;
  role: RoleDefinition;
  features: SupportedFeatureId[];
  integrations: Partial<Record<SupportedIntegrationId, boolean>>;
  ephemeralWorkers?: EphemeralWorkersContract;
  fluxCore?: FluxCoreDefinition;
}

export interface FluxCoreDefinition {
  manifest: {
    schemaVersion: 1;
    id: string;
    packIds: string[];
    missions: Record<string, string[]>;
  };
  packs: Array<{
    id: string;
    capabilities: Array<{
      id: string;
      kind: 'tool' | 'service' | 'specialist';
      connection: string;
      description: string;
    }>;
  }>;
}

export interface EphemeralWorkerLimits {
  maxDurationSeconds: number;
  maxTokens: number;
  maxBudgetUsd: number;
}

export interface EphemeralCapability {
  id: string;
  description: string;
  mutationMode: 'read-only';
}

export interface EphemeralSharedConsultationPolicy {
  owner: 'operator';
  enabled: true;
  capabilityId: 'regulatory-review';
  mutationMode: 'read-only';
  reuseBoundary: 'same-workflow-and-scope-only';
  missingEvidence: 'block';
}

export interface EphemeralWorkersContract {
  executionBackend: 'azure-container-apps-job';
  broker: 'azure-storage-queue';
  stateStore: 'azure-cosmos-db';
  outputStore: 'azure-blob-storage';
  capabilityCatalog: {
    owner: 'operator';
    capabilities: EphemeralCapability[];
  };
  defaultMutationMode: 'read-only';
  minExecutions: number;
  maxExecutions: number;
  cooldownSeconds: number;
  perTaskLimits: EphemeralWorkerLimits;
  resourceNames: {
    registry: string;
    queue: string;
    container: string;
  };
  sharedConsultationPolicy?: EphemeralSharedConsultationPolicy;
  policyVersion: string;
  personaProfileVersion: string;
}

export interface EphemeralModelRouting {
  profileId: string;
  deploymentName: string;
  policyVersion: 'economics-v1';
  inputUsdPerMillionTokens: number;
  outputUsdPerMillionTokens: number;
  maxTaskCostUsd: number;
  qualityFloor: number;
  selectionReason: string;
  score: number;
}

export interface EphemeralWorkerTask {
  schemaVersion: '1.0.0';
  taskId: string;
  workflowId: string;
  idempotencyKey: string;
  parentAgent: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  correlationId: string;
  policyVersion: '1';
  modelRouting?: EphemeralModelRouting;
  status: 'queued' | 'claimed' | 'running' | 'completed' | 'failed' | 'cancelled' | 'expired';
  persona: {
    name: string;
    instructions: string;
    instructionsSha256: string;
  };
  objective: string;
  capabilities: EphemeralCapability[];
  authorization: {
    tenantId: string;
    resourceGroup: string;
    mutationMode: 'read-only';
  };
  limits: {
    maxDurationSeconds: number;
    maxOutputTokens: number;
    maxModelTokens: number;
  };
  input: {
    contextRef?: string;
    outputLabel?: string;
  };
  taskHash: string;
  execution: {
    attempt: number;
    workerId?: string;
    startedAt?: string;
    completedAt?: string;
    leaseExpiresAt?: string;
  };
  outputRef?: string;
  output?: Record<string, unknown>;
  provenance?: Array<{
    source: string;
    observedAt: string;
    evidenceRef?: string;
  }>;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    durationMs?: number;
    modelCostUsd?: number;
  };
  error?: string;
}

export type EphemeralWorkerResult = EphemeralWorkerTask & {
  status: 'completed' | 'failed' | 'cancelled' | 'expired';
};

export interface EphemeralWorkerQueueMessage {
  schemaVersion: '1.0.0';
  taskId: string;
  workflowId: string;
  taskHash: string;
  expiresAt: string;
}

export interface Agent365BlueprintMetadata {
  capabilities: string[];
  workIqToolAccess: string[];
  securityConstraints: string[];
  complianceConstraints: string[];
  auditRequirements: string[];
  lifecycleMetadata: Record<string, string>;
  governancePolicyHooks: string[];
}

export interface VerificationStep {
  id: string;
  label: string;
  command?: string;
  endpoint?: string;
  required: boolean;
}

export function isSupportedFeatureId(value: string): value is SupportedFeatureId {
  return supportedFeatureIds.includes(value as SupportedFeatureId);
}

export function isSupportedIntegrationId(value: string): value is SupportedIntegrationId {
  return supportedIntegrationIds.includes(value as SupportedIntegrationId);
}

const idPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;
const versionPattern = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const capabilityPattern = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/;
const referencePattern = /^[A-Za-z0-9][A-Za-z0-9._:/-]*$/;
const nameReferencePattern = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;
const secretValuePattern = /(?:api[_ -]?key|client[_ -]?secret|password|bearer\s+|connection[_ -]?string)\s*[:=]/i;
const personaPayloadPattern = /(?:https?:\/\/|sk-[A-Za-z0-9_-]{8,}|(?:tool|implementation|endpoint|identity|tenant|rbac[_ -]?role)\s*[:=])/i;

function assertObject(value: unknown, path: string): asserts value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${path} must be an object`);
  }
}

function assertKeys(value: Record<string, unknown>, allowed: readonly string[], required: readonly string[], path: string): void {
  const unknown = Object.keys(value).find((key) => !allowed.includes(key));
  if (unknown) throw new Error(`${path}.${unknown} is not permitted`);
  const missing = required.find((key) => !(key in value));
  if (missing) throw new Error(`${path}.${missing} is required`);
}

function assertString(value: unknown, path: string, pattern?: RegExp, min = 1, max = 240): asserts value is string {
  if (typeof value !== 'string' || value.length < min || value.length > max || (pattern && !pattern.test(value))) {
    throw new Error(`${path} is invalid`);
  }
  if (secretValuePattern.test(value)) throw new Error(`${path} must not contain a secret or credential value`);
}

function assertInteger(value: unknown, path: string, min: number, max: number): asserts value is number {
  if (!Number.isInteger(value) || Number(value) < min || Number(value) > max) throw new Error(`${path} is invalid`);
}

function assertNumber(value: unknown, path: string, min: number, max: number, exclusiveMin = false): asserts value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value > max || (exclusiveMin ? value <= min : value < min)) {
    throw new Error(`${path} is invalid`);
  }
}

function assertUniqueStrings(
  value: unknown,
  path: string,
  pattern: RegExp,
  minItems: number,
  maxItems: number
): asserts value is string[] {
  if (!Array.isArray(value) || value.length < minItems || value.length > maxItems) throw new Error(`${path} is invalid`);
  value.forEach((item, index) => assertString(item, `${path}[${index}]`, pattern));
  if (new Set(value).size !== value.length) throw new Error(`${path} entries must be unique`);
}

function validateLimits(value: unknown, path: string): void {
  assertObject(value, path);
  assertKeys(value, ['maxDurationSeconds', 'maxTokens', 'maxBudgetUsd'], ['maxDurationSeconds', 'maxTokens', 'maxBudgetUsd'], path);
  assertInteger(value.maxDurationSeconds, `${path}.maxDurationSeconds`, 1, 3600);
  assertInteger(value.maxTokens, `${path}.maxTokens`, 1, 100000);
  assertNumber(value.maxBudgetUsd, `${path}.maxBudgetUsd`, 0, 100, true);
}

function validateParentAgent(value: unknown, path: string): void {
  assertObject(value, path);
  assertKeys(value, ['agentId', 'runId'], ['agentId', 'runId'], path);
  assertString(value.agentId, `${path}.agentId`, idPattern, 1, 160);
  assertString(value.runId, `${path}.runId`, idPattern, 1, 160);
}

function assertTimestamp(value: unknown, path: string): asserts value is string {
  assertString(value, path, undefined, 1, 64);
  if (Number.isNaN(Date.parse(value))) throw new Error(`${path} must be an ISO timestamp`);
}

export function validateEphemeralWorkersContract(value: unknown): asserts value is EphemeralWorkersContract {
  assertObject(value, 'ephemeralWorkers');
  assertKeys(
    value,
    ['executionBackend', 'broker', 'stateStore', 'outputStore', 'capabilityCatalog', 'defaultMutationMode', 'minExecutions', 'maxExecutions', 'cooldownSeconds', 'perTaskLimits', 'resourceNames', 'sharedConsultationPolicy', 'policyVersion', 'personaProfileVersion'],
    ['executionBackend', 'broker', 'stateStore', 'outputStore', 'capabilityCatalog', 'defaultMutationMode', 'minExecutions', 'maxExecutions', 'cooldownSeconds', 'perTaskLimits', 'resourceNames', 'policyVersion', 'personaProfileVersion'],
    'ephemeralWorkers'
  );
  if (value.executionBackend !== 'azure-container-apps-job') throw new Error('ephemeralWorkers.executionBackend is invalid');
  if (value.broker !== 'azure-storage-queue') throw new Error('ephemeralWorkers.broker is invalid');
  if (value.stateStore !== 'azure-cosmos-db') throw new Error('ephemeralWorkers.stateStore is invalid');
  if (value.outputStore !== 'azure-blob-storage') throw new Error('ephemeralWorkers.outputStore is invalid');
  if (value.defaultMutationMode !== 'read-only') throw new Error('ephemeralWorkers.defaultMutationMode must be read-only');
  assertInteger(value.minExecutions, 'ephemeralWorkers.minExecutions', 0, 10);
  assertInteger(value.maxExecutions, 'ephemeralWorkers.maxExecutions', 1, 10);
  if (Number(value.minExecutions) > Number(value.maxExecutions)) throw new Error('ephemeralWorkers.minExecutions cannot exceed maxExecutions');
  assertInteger(value.cooldownSeconds, 'ephemeralWorkers.cooldownSeconds', 0, 86400);
  validateLimits(value.perTaskLimits, 'ephemeralWorkers.perTaskLimits');
  assertString(value.policyVersion, 'ephemeralWorkers.policyVersion', versionPattern, 1, 80);
  assertString(value.personaProfileVersion, 'ephemeralWorkers.personaProfileVersion', versionPattern, 1, 80);

  assertObject(value.capabilityCatalog, 'ephemeralWorkers.capabilityCatalog');
  assertKeys(value.capabilityCatalog, ['owner', 'capabilities'], ['owner', 'capabilities'], 'ephemeralWorkers.capabilityCatalog');
  if (value.capabilityCatalog.owner !== 'operator') throw new Error('ephemeralWorkers.capabilityCatalog.owner must be operator');
  if (!Array.isArray(value.capabilityCatalog.capabilities) || value.capabilityCatalog.capabilities.length < 1 || value.capabilityCatalog.capabilities.length > 50) {
    throw new Error('ephemeralWorkers.capabilityCatalog.capabilities is invalid');
  }
  const capabilityIds: string[] = [];
  value.capabilityCatalog.capabilities.forEach((capability, index) => {
    const path = `ephemeralWorkers.capabilityCatalog.capabilities[${index}]`;
    assertObject(capability, path);
    assertKeys(capability, ['id', 'description', 'mutationMode'], ['id', 'description', 'mutationMode'], path);
    assertString(capability.id, `${path}.id`, capabilityPattern, 1, 120);
    if (!['azure-resource-inventory', 'azure-cost-analysis'].includes(capability.id)) {
      throw new Error(`${path}.id is not a supported P0 capability`);
    }
    assertString(capability.description, `${path}.description`, undefined, 1, 500);
    if (capability.mutationMode !== 'read-only') throw new Error(`${path}.mutationMode must be read-only`);
    capabilityIds.push(capability.id);
  });
  if (new Set(capabilityIds).size !== capabilityIds.length) throw new Error('ephemeralWorkers capability IDs must be unique');

  assertObject(value.resourceNames, 'ephemeralWorkers.resourceNames');
  assertKeys(value.resourceNames, ['registry', 'queue', 'container'], ['registry', 'queue', 'container'], 'ephemeralWorkers.resourceNames');
  assertString(value.resourceNames.registry, 'ephemeralWorkers.resourceNames.registry', nameReferencePattern, 1, 160);
  assertString(value.resourceNames.queue, 'ephemeralWorkers.resourceNames.queue', nameReferencePattern, 1, 160);
  assertString(value.resourceNames.container, 'ephemeralWorkers.resourceNames.container', nameReferencePattern, 1, 160);

  if (value.sharedConsultationPolicy !== undefined) {
    const policy = value.sharedConsultationPolicy;
    const path = 'ephemeralWorkers.sharedConsultationPolicy';
    assertObject(policy, path);
    assertKeys(
      policy,
      ['owner', 'enabled', 'capabilityId', 'mutationMode', 'reuseBoundary', 'missingEvidence'],
      ['owner', 'enabled', 'capabilityId', 'mutationMode', 'reuseBoundary', 'missingEvidence'],
      path
    );
    if (policy.owner !== 'operator') throw new Error(`${path}.owner must be operator`);
    if (policy.enabled !== true) throw new Error(`${path}.enabled must be true when the policy is declared`);
    if (policy.capabilityId !== 'regulatory-review') throw new Error(`${path}.capabilityId is not a supported consultation capability`);
    if (policy.mutationMode !== 'read-only') throw new Error(`${path}.mutationMode must be read-only`);
    if (policy.reuseBoundary !== 'same-workflow-and-scope-only') {
      throw new Error(`${path}.reuseBoundary must be same-workflow-and-scope-only`);
    }
    if (policy.missingEvidence !== 'block') throw new Error(`${path}.missingEvidence must be block`);
  }
}

export function validateEphemeralWorkerTask(value: unknown, approvedCapabilityIds: Iterable<string>): asserts value is EphemeralWorkerTask {
  assertObject(value, 'task');
  assertKeys(
    value,
    ['schemaVersion', 'taskId', 'workflowId', 'idempotencyKey', 'parentAgent', 'createdAt', 'updatedAt', 'expiresAt', 'correlationId', 'policyVersion', 'modelRouting', 'status', 'persona', 'objective', 'capabilities', 'authorization', 'limits', 'input', 'taskHash', 'execution', 'outputRef', 'output', 'provenance', 'usage', 'error'],
    ['schemaVersion', 'taskId', 'workflowId', 'idempotencyKey', 'parentAgent', 'createdAt', 'updatedAt', 'expiresAt', 'correlationId', 'policyVersion', 'status', 'persona', 'objective', 'capabilities', 'authorization', 'limits', 'input', 'taskHash', 'execution'],
    'task'
  );
  if (value.schemaVersion !== '1.0.0') throw new Error('task.schemaVersion must be 1.0.0');
  assertString(value.taskId, 'task.taskId', idPattern, 1, 160);
  assertString(value.workflowId, 'task.workflowId', idPattern, 1, 160);
  assertString(value.idempotencyKey, 'task.idempotencyKey', idPattern, 1, 160);
  assertString(value.parentAgent, 'task.parentAgent', undefined, 1, 100);
  assertTimestamp(value.createdAt, 'task.createdAt');
  assertTimestamp(value.updatedAt, 'task.updatedAt');
  assertTimestamp(value.expiresAt, 'task.expiresAt');
  assertString(value.correlationId, 'task.correlationId', idPattern, 1, 160);
  if (value.policyVersion !== '1') throw new Error('task.policyVersion must be 1');
  if (value.modelRouting !== undefined) {
    assertObject(value.modelRouting, 'task.modelRouting');
    assertKeys(
      value.modelRouting,
      ['profileId', 'deploymentName', 'policyVersion', 'inputUsdPerMillionTokens', 'outputUsdPerMillionTokens', 'maxTaskCostUsd', 'qualityFloor', 'selectionReason', 'score'],
      ['profileId', 'deploymentName', 'policyVersion', 'inputUsdPerMillionTokens', 'outputUsdPerMillionTokens', 'maxTaskCostUsd', 'qualityFloor', 'selectionReason', 'score'],
      'task.modelRouting'
    );
    assertString(value.modelRouting.profileId, 'task.modelRouting.profileId', /^[a-z0-9][a-z0-9-]*$/, 2, 80);
    assertString(value.modelRouting.deploymentName, 'task.modelRouting.deploymentName', undefined, 1, 100);
    if (value.modelRouting.policyVersion !== 'economics-v1') throw new Error('task.modelRouting.policyVersion must be economics-v1');
    assertNumber(value.modelRouting.inputUsdPerMillionTokens, 'task.modelRouting.inputUsdPerMillionTokens', 0, 1000, true);
    assertNumber(value.modelRouting.outputUsdPerMillionTokens, 'task.modelRouting.outputUsdPerMillionTokens', 0, 1000, true);
    assertNumber(value.modelRouting.maxTaskCostUsd, 'task.modelRouting.maxTaskCostUsd', 0, 100, true);
    assertNumber(value.modelRouting.qualityFloor, 'task.modelRouting.qualityFloor', 0, 1);
    assertString(value.modelRouting.selectionReason, 'task.modelRouting.selectionReason', undefined, 1, 1000);
    assertNumber(value.modelRouting.score, 'task.modelRouting.score', 0, Number.MAX_VALUE);
  }
  if (!['queued', 'claimed', 'running', 'completed', 'failed', 'cancelled', 'expired'].includes(String(value.status))) throw new Error('task.status is invalid');

  assertObject(value.persona, 'task.persona');
  assertKeys(value.persona, ['name', 'instructions', 'instructionsSha256'], ['name', 'instructions', 'instructionsSha256'], 'task.persona');
  assertString(value.persona.name, 'task.persona.name', undefined, 1, 12000);
  assertString(value.persona.instructions, 'task.persona.instructions', undefined, 1, 12000);
  if (personaPayloadPattern.test(value.persona.instructions)) throw new Error('task.persona.instructions must not contain implementation or endpoint values');
  assertString(value.persona.instructionsSha256, 'task.persona.instructionsSha256', /^[a-f0-9]{64}$/);
  assertString(value.objective, 'task.objective', undefined, 1, 12000);

  if (!Array.isArray(value.capabilities) || value.capabilities.length < 1 || value.capabilities.length > 8) throw new Error('task.capabilities is invalid');
  const approved = new Set(approvedCapabilityIds);
  const capabilityIds: string[] = [];
  value.capabilities.forEach((capability, index) => {
    const path = `task.capabilities[${index}]`;
    assertObject(capability, path);
    assertKeys(capability, ['id', 'description', 'mutationMode'], ['id', 'description', 'mutationMode'], path);
    assertString(capability.id, `${path}.id`, capabilityPattern, 1, 80);
    assertString(capability.description, `${path}.description`, undefined, 1, 12000);
    if (capability.mutationMode !== 'read-only') throw new Error(`${path}.mutationMode must be read-only`);
    if (!approved.has(capability.id)) throw new Error(`Unknown capability ID denied: ${capability.id}`);
    capabilityIds.push(capability.id);
  });
  if (new Set(capabilityIds).size !== capabilityIds.length) throw new Error('task capabilities must be unique');

  assertObject(value.authorization, 'task.authorization');
  assertKeys(value.authorization, ['tenantId', 'resourceGroup', 'mutationMode'], ['tenantId', 'resourceGroup', 'mutationMode'], 'task.authorization');
  assertString(value.authorization.tenantId, 'task.authorization.tenantId', /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i, 36, 36);
  assertString(value.authorization.resourceGroup, 'task.authorization.resourceGroup', undefined, 1, 90);
  if (value.authorization.mutationMode !== 'read-only') throw new Error('task.authorization.mutationMode must be read-only');

  assertObject(value.limits, 'task.limits');
  assertKeys(value.limits, ['maxDurationSeconds', 'maxOutputTokens', 'maxModelTokens'], ['maxDurationSeconds', 'maxOutputTokens', 'maxModelTokens'], 'task.limits');
  assertInteger(value.limits.maxDurationSeconds, 'task.limits.maxDurationSeconds', 1, 900);
  assertInteger(value.limits.maxOutputTokens, 'task.limits.maxOutputTokens', 1, 16000);
  assertInteger(value.limits.maxModelTokens, 'task.limits.maxModelTokens', 1, 128000);

  assertObject(value.input, 'task.input');
  assertKeys(value.input, ['contextRef', 'outputLabel'], [], 'task.input');
  if (value.input.contextRef !== undefined) assertString(value.input.contextRef, 'task.input.contextRef', idPattern, 1, 200);
  if (value.input.outputLabel !== undefined) assertString(value.input.outputLabel, 'task.input.outputLabel', undefined, 1, 200);
  assertString(value.taskHash, 'task.taskHash', /^[a-f0-9]{64}$/, 64, 64);

  assertObject(value.execution, 'task.execution');
  assertKeys(value.execution, ['attempt', 'workerId', 'startedAt', 'completedAt', 'leaseExpiresAt'], ['attempt'], 'task.execution');
  assertInteger(value.execution.attempt, 'task.execution.attempt', 0, 3);
  if (value.execution.workerId !== undefined) assertString(value.execution.workerId, 'task.execution.workerId', idPattern, 1, 200);
  for (const field of ['startedAt', 'completedAt', 'leaseExpiresAt'] as const) {
    if (value.execution[field] !== undefined) assertTimestamp(value.execution[field], `task.execution.${field}`);
  }
  if (value.outputRef !== undefined) assertString(value.outputRef, 'task.outputRef', idPattern, 1, 200);
  if (value.output !== undefined) assertObject(value.output, 'task.output');
  if (value.provenance !== undefined) {
    if (!Array.isArray(value.provenance)) throw new Error('task.provenance is invalid');
    value.provenance.forEach((entry, index) => {
      const path = `task.provenance[${index}]`;
      assertObject(entry, path);
      assertKeys(entry, ['source', 'observedAt', 'evidenceRef'], ['source', 'observedAt'], path);
      assertString(entry.source, `${path}.source`, undefined, 1, 12000);
      assertTimestamp(entry.observedAt, `${path}.observedAt`);
      if (entry.evidenceRef !== undefined) assertString(entry.evidenceRef, `${path}.evidenceRef`, idPattern, 1, 200);
    });
  }
  if (value.usage !== undefined) {
    assertObject(value.usage, 'task.usage');
    assertKeys(value.usage, ['promptTokens', 'completionTokens', 'durationMs', 'modelCostUsd'], [], 'task.usage');
    for (const field of ['promptTokens', 'completionTokens', 'durationMs'] as const) {
      if (value.usage[field] !== undefined) assertInteger(value.usage[field], `task.usage.${field}`, 0, Number.MAX_SAFE_INTEGER);
    }
    if (value.usage.modelCostUsd !== undefined) assertNumber(value.usage.modelCostUsd, 'task.usage.modelCostUsd', 0, Number.MAX_VALUE);
  }
  if (value.error !== undefined) assertString(value.error, 'task.error', undefined, 0, 4000);
  if (value.status === 'completed' && value.outputRef === undefined) throw new Error('task.outputRef is required for completed status');
}

export function validateEphemeralWorkerResult(value: unknown, approvedCapabilityIds: Iterable<string>): asserts value is EphemeralWorkerResult {
  validateEphemeralWorkerTask(value, approvedCapabilityIds);
  if (!['completed', 'failed', 'cancelled', 'expired'].includes(value.status)) {
    throw new Error('result.status is invalid');
  }
}

export function validateEphemeralWorkerQueueMessage(value: unknown): asserts value is EphemeralWorkerQueueMessage {
  assertObject(value, 'queueMessage');
  assertKeys(value, ['schemaVersion', 'taskId', 'workflowId', 'taskHash', 'expiresAt'], ['schemaVersion', 'taskId', 'workflowId', 'taskHash', 'expiresAt'], 'queueMessage');
  if (value.schemaVersion !== '1.0.0') throw new Error('queueMessage.schemaVersion must be 1.0.0');
  assertString(value.taskId, 'queueMessage.taskId', idPattern, 1, 200);
  assertString(value.workflowId, 'queueMessage.workflowId', idPattern, 1, 200);
  assertString(value.taskHash, 'queueMessage.taskHash', /^[a-f0-9]{64}$/, 64, 64);
  assertTimestamp(value.expiresAt, 'queueMessage.expiresAt');
}
