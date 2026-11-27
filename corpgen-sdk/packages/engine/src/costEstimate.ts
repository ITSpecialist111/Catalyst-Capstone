import type { BlueprintDefinition, SupportedFeatureId, SupportedIntegrationId } from '@morgan-blueprint/schemas';

export interface CostRange {
  low: number;
  expected: number;
  high: number;
}

export interface BlueprintCostComponent {
  id: string;
  label: string;
  category: string;
  monthly: CostRange;
  basis: string;
  drivers: string[];
  configurable: boolean;
}

export interface BlueprintCostLever {
  label: string;
  impact: string;
  action: string;
}

export interface BlueprintCostEstimate {
  ok: true;
  estimateKind: 'planning';
  estimatedAt: string;
  currency: 'USD';
  disclaimer: string;
  blueprint: {
    name: string;
    displayName: string;
    version: string;
    role: string;
    persona: string;
    domain: string;
    templatePacks: Array<{ id: string; version: string }>;
  };
  usageProfile: {
    personaTier: string;
    usageMultiplier: number;
    estimatedDailyInteractions: number;
    estimatedDailyModelTokens: number;
    activeFeatureCount: number;
    activeIntegrationCount: number;
  };
  totals: {
    daily: CostRange;
    monthly: CostRange;
    yearly: CostRange;
  };
  components: BlueprintCostComponent[];
  levers: BlueprintCostLever[];
  assumptions: string[];
}

interface PersonaCostProfile {
  tier: string;
  baseDailyInteractions: number;
  baseDailyModelTokens: number;
  usageMultiplier: number;
  blendedModelPricePerMillionTokens: number;
}

const featureUsageUplifts: Partial<Record<SupportedFeatureId, number>> = {
  'mission-control': 0.04,
  'tool-dispatcher': 0.05,
  scheduler: 0.06,
  observability: 0.02,
  storage: 0.03,
  'foundry-responses': 0.08,
  'voice-avatar': 0.12,
  'acs-teams-calling': 0.1,
  'corpgen-harness': 0.03,
  'microsoft-iq': 0.16,
  'beta-starfield': 0.07,
  'agent-federation': 0.15,
  'azure-comms': 0.05,
  'mock-mode': -0.08
};

const integrationUsageUplifts: Partial<Record<SupportedIntegrationId, number>> = {
  microsoftAgentFramework: 0.05,
  foundry: 0.1,
  mcp: 0.08,
  graph: 0.05,
  voice: 0.08,
  acsTeamsCalling: 0.1,
  cosmos: 0.04,
  applicationInsights: 0.02,
  azureFunctionsScheduler: 0.04,
  fabricPowerBi: 0.12
};

export function estimateBlueprintCost(blueprint: BlueprintDefinition): BlueprintCostEstimate {
  const activeIntegrations = Object.entries(blueprint.integrations)
    .filter(([, enabled]) => enabled === true)
    .map(([integration]) => integration as SupportedIntegrationId)
    .sort();
  const persona = getPersonaProfile(blueprint);
  const featureUplift = blueprint.features.reduce((total, feature) => total + (featureUsageUplifts[feature] ?? 0), 0);
  const integrationUplift = activeIntegrations.reduce((total, integration) => total + (integrationUsageUplifts[integration] ?? 0), 0);
  const usageMultiplier = roundRatio(persona.usageMultiplier * (1 + Math.min(0.95, Math.max(-0.15, featureUplift + integrationUplift))));
  const estimatedDailyInteractions = Math.max(20, Math.round(persona.baseDailyInteractions * (1 + Math.max(0, featureUplift))));
  const estimatedDailyModelTokens = roundToNearestThousand(persona.baseDailyModelTokens * usageMultiplier);
  const components = buildCostComponents(blueprint, activeIntegrations, persona, usageMultiplier, estimatedDailyModelTokens);
  const monthly = sumRanges(components.map((component) => component.monthly));

  return {
    ok: true,
    estimateKind: 'planning',
    estimatedAt: new Date().toISOString(),
    currency: 'USD',
    disclaimer:
      'Planning estimate only. It uses blueprint persona, template, feature, integration, and usage assumptions; actual Azure, Microsoft 365, Foundry, Agent 365, model, and data costs require tenant SKU, region, capacity, and live usage validation.',
    blueprint: {
      name: blueprint.name,
      displayName: blueprint.displayName,
      version: blueprint.version,
      role: blueprint.role.title,
      persona: blueprint.role.id,
      domain: blueprint.role.domain,
      templatePacks: [
        { id: 'platform', version: '0.1.0' },
        { id: blueprint.role.id, version: '0.1.0' }
      ]
    },
    usageProfile: {
      personaTier: persona.tier,
      usageMultiplier,
      estimatedDailyInteractions,
      estimatedDailyModelTokens,
      activeFeatureCount: blueprint.features.length,
      activeIntegrationCount: activeIntegrations.length
    },
    totals: {
      daily: divideRange(monthly, 30),
      monthly,
      yearly: multiplyRange(monthly, 12)
    },
    components,
    levers: buildCostLevers(blueprint, activeIntegrations, components),
    assumptions: [
      'Monthly estimates use a 30-day operating month and include low, expected, and high ranges.',
      'Model cost is estimated from persona-level daily interactions and blended input/output token usage, not from a live Foundry meter.',
      'Microsoft 365, Teams, Copilot, Agent 365, and Fabric licenses may already exist in the tenant; this model reserves planning capacity where the blueprint requires those surfaces.',
      'Mock mode lowers the usage multiplier, but enabled production integrations still reserve cost because they must be provisioned before a real deployment.',
      'Cost Management integration is treated as a governance control, not a large runtime cost.'
    ]
  };
}

function buildCostComponents(
  blueprint: BlueprintDefinition,
  activeIntegrations: SupportedIntegrationId[],
  persona: PersonaCostProfile,
  usageMultiplier: number,
  estimatedDailyModelTokens: number
): BlueprintCostComponent[] {
  const components: BlueprintCostComponent[] = [];
  const modelMonthlyCost = 120 + (estimatedDailyModelTokens / 1_000_000) * 30 * persona.blendedModelPricePerMillionTokens;

  addComponent(components, {
    id: 'model-orchestration',
    label: 'Model inference and orchestration',
    category: 'AI runtime',
    expectedMonthly: modelMonthlyCost,
    basis: `${estimatedDailyModelTokens.toLocaleString()} estimated model tokens/day at persona tier ${persona.tier}.`,
    drivers: [blueprint.role.title, 'Foundry responses', 'Agent Framework handoff', 'tool orchestration'].filter(Boolean),
    configurable: true,
    volatility: 0.62
  });

  addComponent(components, {
    id: 'api-hosting',
    label: 'API host and container runtime',
    category: 'Azure runtime',
    expectedMonthly: 95 + (integrationEnabled(blueprint, 'foundry') ? 70 : 0),
    basis: 'Generated API Based coworker host, App Service/container runtime, and Foundry handoff surface.',
    drivers: ['App Service', integrationEnabled(blueprint, 'foundry') ? 'Foundry project' : 'local host'].filter(Boolean),
    configurable: true,
    volatility: 0.42
  });

  const stateCost = (hasFeature(blueprint, 'storage') ? 35 : 0) + (integrationEnabled(blueprint, 'cosmos') ? 80 : 0) + (hasFeature(blueprint, 'agent-federation') ? 35 : 0);
  if (stateCost > 0) {
    addComponent(components, {
      id: 'state-memory',
      label: 'State, memory, and worker context',
      category: 'Data platform',
      expectedMonthly: stateCost,
      basis: 'Durable state, worker mesh context, and Cosmos readiness where enabled.',
      drivers: ['storage', integrationEnabled(blueprint, 'cosmos') ? 'cosmos' : '', hasFeature(blueprint, 'agent-federation') ? 'worker mesh' : ''].filter(Boolean),
      configurable: true,
      volatility: 0.5
    });
  }

  const observabilityCost = (hasFeature(blueprint, 'observability') ? 38 : 0) + (integrationEnabled(blueprint, 'applicationInsights') ? 48 : 0);
  if (observabilityCost > 0) {
    addComponent(components, {
      id: 'observability',
      label: 'Telemetry and production diagnostics',
      category: 'Operations',
      expectedMonthly: observabilityCost,
      basis: 'Application Insights, trace volume, logs, readiness evidence, and operational diagnostics.',
      drivers: ['observability', integrationEnabled(blueprint, 'applicationInsights') ? 'applicationInsights' : ''].filter(Boolean),
      configurable: true,
      volatility: 0.55
    });
  }

  const schedulerCost = (hasFeature(blueprint, 'scheduler') ? 22 : 0) + (integrationEnabled(blueprint, 'azureFunctionsScheduler') ? 26 : 0);
  if (schedulerCost > 0) {
    addComponent(components, {
      id: 'autonomous-scheduler',
      label: 'Autonomous scheduler callbacks',
      category: 'Automation',
      expectedMonthly: schedulerCost,
      basis: 'Operating cadence, callback host, timer trigger readiness, and scheduled workday loop.',
      drivers: ['scheduler', integrationEnabled(blueprint, 'azureFunctionsScheduler') ? 'azureFunctionsScheduler' : ''].filter(Boolean),
      configurable: true,
      volatility: 0.4
    });
  }

  const dataAccessCost =
    (hasFeature(blueprint, 'microsoft-iq') ? 45 : 0) +
    (integrationEnabled(blueprint, 'mcp') ? 42 : 0) +
    (integrationEnabled(blueprint, 'graph') ? 30 : 0) +
    (integrationEnabled(blueprint, 'fabricPowerBi') ? 105 : 0);
  if (dataAccessCost > 0) {
    addComponent(components, {
      id: 'microsoft-iq-data',
      label: 'Microsoft IQ and business data access',
      category: 'Enterprise data',
      expectedMonthly: dataAccessCost * usageMultiplier,
      basis: 'Work IQ/MCP, Graph, Fabric/Power BI, and semantic context traffic implied by the blueprint.',
      drivers: ['microsoft-iq', ...activeIntegrations.filter((integration) => ['mcp', 'graph', 'fabricPowerBi'].includes(integration))],
      configurable: true,
      volatility: 0.58
    });
  }

  const communicationsCost =
    (hasFeature(blueprint, 'voice-avatar') || integrationEnabled(blueprint, 'voice') ? 78 : 0) +
    (hasFeature(blueprint, 'acs-teams-calling') || integrationEnabled(blueprint, 'acsTeamsCalling') ? 95 : 0) +
    (hasFeature(blueprint, 'azure-comms') ? 28 : 0);
  if (communicationsCost > 0) {
    addComponent(components, {
      id: 'voice-comms',
      label: 'Voice, avatar, and Teams communications',
      category: 'Communication',
      expectedMonthly: communicationsCost,
      basis: 'ACS/Teams readiness, voice/avatar sessions, and escalation communications.',
      drivers: ['voice-avatar', 'acs-teams-calling', 'azure-comms'].filter((driver) => blueprint.features.includes(driver as SupportedFeatureId)),
      configurable: true,
      volatility: 0.72
    });
  }

  const governanceCost =
    (integrationEnabled(blueprint, 'agent365BlueprintMetadata') ? 28 : 0) +
    (integrationEnabled(blueprint, 'microsoft365AgentsToolkit') ? 22 : 0) +
    (integrationEnabled(blueprint, 'microsoft365AgentsSdk') || integrationEnabled(blueprint, 'microsoftAgentsSdk') ? 24 : 0) +
    (integrationEnabled(blueprint, 'microsoftAgentFramework') ? 18 : 0) +
    (integrationEnabled(blueprint, 'costManagement') ? 12 : 0);
  if (governanceCost > 0) {
    addComponent(components, {
      id: 'governance-license-reserve',
      label: 'Agent 365 governance and license reserve',
      category: 'Governance',
      expectedMonthly: governanceCost,
      basis: 'Blueprint packaging, Agent 365 governance metadata, SDK observability, Framework handoff, and cost controls. Tenant licenses may already be covered.',
      drivers: activeIntegrations.filter((integration) =>
        ['agent365BlueprintMetadata', 'microsoft365AgentsToolkit', 'microsoft365AgentsSdk', 'microsoftAgentsSdk', 'microsoftAgentFramework', 'costManagement'].includes(integration)
      ),
      configurable: false,
      volatility: 0.64
    });
  }

  const proofCost = (hasFeature(blueprint, 'corpgen-harness') ? 34 : 0) + (hasFeature(blueprint, 'beta-starfield') ? 24 : 0) + (hasFeature(blueprint, 'mock-mode') ? 8 : 0);
  if (proofCost > 0) {
    addComponent(components, {
      id: 'evals-proof',
      label: 'Evals, proof harness, and demo evidence',
      category: 'Quality',
      expectedMonthly: proofCost,
      basis: 'Smoke tests, evaluation cases, Mission Control proof runs, and Starfield evidence surfaces.',
      drivers: ['corpgen-harness', 'beta-starfield', 'mock-mode'].filter((feature) => blueprint.features.includes(feature as SupportedFeatureId)),
      configurable: true,
      volatility: 0.45
    });
  }

  return components.sort((left, right) => right.monthly.expected - left.monthly.expected);
}

function addComponent(
  components: BlueprintCostComponent[],
  input: Omit<BlueprintCostComponent, 'monthly'> & { expectedMonthly: number; volatility: number }
): void {
  const expected = roundMoney(input.expectedMonthly);
  components.push({
    id: input.id,
    label: input.label,
    category: input.category,
    monthly: {
      low: roundMoney(Math.max(0, expected * (1 - input.volatility))),
      expected,
      high: roundMoney(expected * (1 + input.volatility * 1.55))
    },
    basis: input.basis,
    drivers: input.drivers,
    configurable: input.configurable
  });
}

function buildCostLevers(blueprint: BlueprintDefinition, activeIntegrations: SupportedIntegrationId[], components: BlueprintCostComponent[]): BlueprintCostLever[] {
  const levers: BlueprintCostLever[] = [];

  if (hasFeature(blueprint, 'voice-avatar') || hasFeature(blueprint, 'acs-teams-calling') || integrationEnabled(blueprint, 'acsTeamsCalling')) {
    levers.push({ label: 'Voice and calling mode', impact: 'High variance', action: 'Keep voice/avatar off until the persona needs live escalation or demos.' });
  }

  if (integrationEnabled(blueprint, 'fabricPowerBi')) {
    levers.push({ label: 'Fabric and BI capacity', impact: 'Medium to high', action: 'Reuse existing Fabric capacity where possible before reserving new capacity for the agent.' });
  }

  if (hasFeature(blueprint, 'agent-federation')) {
    levers.push({ label: 'Worker mesh size', impact: 'Medium', action: 'Start with the core persona and add worker agents once tool-call volume is proven.' });
  }

  if (hasFeature(blueprint, 'scheduler')) {
    levers.push({ label: 'Autonomous cadence', impact: 'Medium', action: 'Use business-hour schedules first, then expand to continuous monitoring after production signals justify it.' });
  }

  if (activeIntegrations.includes('costManagement')) {
    levers.push({ label: 'Budgets and alerts', impact: 'Control', action: 'Create monthly budget alerts before turning on live tenant connectors and voice surfaces.' });
  }

  levers.push({
    label: 'Top cost driver',
    impact: components[0]?.label ?? 'Model inference and orchestration',
    action: 'Review the largest component after every blueprint feature change before generating the repo.'
  });

  return levers;
}

function getPersonaProfile(blueprint: BlueprintDefinition): PersonaCostProfile {
  const roleId = blueprint.role.id.toLowerCase();
  const domain = blueprint.role.domain.toLowerCase();

  if (roleId.includes('ceo') || domain.includes('executive')) {
    return { tier: 'executive', baseDailyInteractions: 220, baseDailyModelTokens: 1_250_000, usageMultiplier: 1.35, blendedModelPricePerMillionTokens: 3.15 };
  }

  if (roleId.includes('cfo') || domain.includes('finance')) {
    return { tier: 'financial-control', baseDailyInteractions: 185, baseDailyModelTokens: 1_050_000, usageMultiplier: 1.25, blendedModelPricePerMillionTokens: 2.85 };
  }

  if (roleId.includes('coo') || domain.includes('operation')) {
    return { tier: 'operational-control', baseDailyInteractions: 170, baseDailyModelTokens: 920_000, usageMultiplier: 1.18, blendedModelPricePerMillionTokens: 2.55 };
  }

  if (roleId.includes('director') || roleId.includes('rowen')) {
    return { tier: 'program-leadership', baseDailyInteractions: 145, baseDailyModelTokens: 760_000, usageMultiplier: 1.1, blendedModelPricePerMillionTokens: 2.4 };
  }

  return { tier: 'standard-worker', baseDailyInteractions: 115, baseDailyModelTokens: 620_000, usageMultiplier: 1, blendedModelPricePerMillionTokens: 2.25 };
}

function hasFeature(blueprint: BlueprintDefinition, feature: SupportedFeatureId): boolean {
  return blueprint.features.includes(feature);
}

function integrationEnabled(blueprint: BlueprintDefinition, integration: SupportedIntegrationId): boolean {
  return blueprint.integrations[integration] === true;
}

function sumRanges(ranges: CostRange[]): CostRange {
  return {
    low: roundMoney(ranges.reduce((total, range) => total + range.low, 0)),
    expected: roundMoney(ranges.reduce((total, range) => total + range.expected, 0)),
    high: roundMoney(ranges.reduce((total, range) => total + range.high, 0))
  };
}

function divideRange(range: CostRange, divisor: number): CostRange {
  return { low: roundMoney(range.low / divisor), expected: roundMoney(range.expected / divisor), high: roundMoney(range.high / divisor) };
}

function multiplyRange(range: CostRange, multiplier: number): CostRange {
  return { low: roundMoney(range.low * multiplier), expected: roundMoney(range.expected * multiplier), high: roundMoney(range.high * multiplier) };
}

function roundMoney(value: number): number {
  return Math.round(value);
}

function roundRatio(value: number): number {
  return Math.round(value * 100) / 100;
}

function roundToNearestThousand(value: number): number {
  return Math.round(value / 1000) * 1000;
}