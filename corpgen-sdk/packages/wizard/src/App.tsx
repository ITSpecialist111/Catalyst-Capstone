import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  ArrowUpRight,
  BrainCircuit,
  Bot,
  Boxes,
  BriefcaseBusiness,
  Calculator,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Cloud,
  Command,
  Database,
  FileCode2,
  Gauge,
  GitBranch,
  Layers3,
  Loader2,
  LockKeyhole,
  Mail,
  MessageSquare,
  Network,
  Play,
  RefreshCcw,
  Rocket,
  Search,
  Server,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wand2,
  Workflow
} from 'lucide-react';

const apiBase = import.meta.env.VITE_API_BASE ?? '';

interface CatalogExample {
  id: string;
  label: string;
  blueprintPath: string;
  outputRoot: string;
}

interface CatalogResponse {
  repoRoot: string;
  features: string[];
  integrations: string[];
  previewReviewedAt: string;
  examples: CatalogExample[];
}

interface PlanResponse {
  ok: boolean;
  mode: 'platform' | 'flux-core';
  blueprint: { name: string; displayName: string };
  files: string[];
  lock: { generatedAt: string; blueprintVersion: string; templatePacks: Array<{ id: string; version: string }>; integrations: string[] };
}

interface GenerateResponse extends PlanResponse {
  outputRoot: string;
}

interface ReadinessGate {
  id: string;
  title: string;
  category: string;
  state: 'pass' | 'warn' | 'blocker';
  summary: string;
  nextAction: string;
}

interface ProductionReadinessResponse {
  ok: boolean;
  score: number;
  maturity: string;
  generatedFileCount: number;
  gates: ReadinessGate[];
  blockers: ReadinessGate[];
  warnings: ReadinessGate[];
  recommendedCommandChain: string[];
}

interface CostRange {
  low: number;
  expected: number;
  high: number;
}

interface CostEstimateComponent {
  id: string;
  label: string;
  category: string;
  monthly: CostRange;
  basis: string;
  drivers: string[];
  configurable: boolean;
}

interface CostLever {
  label: string;
  impact: string;
  action: string;
}

interface CostEstimateResponse {
  ok: boolean;
  estimateKind: string;
  currency: string;
  disclaimer: string;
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
  components: CostEstimateComponent[];
  levers: CostLever[];
  assumptions: string[];
}

const commandSteps = [
  { icon: Bot, label: 'Role', text: 'Identity, mandate, escalation, and autonomy boundaries.' },
  { icon: Boxes, label: 'Capabilities', text: 'Mission Control, tools, scheduler, state, and observability.' },
  { icon: ShieldCheck, label: 'Governance', text: 'Agent 365 metadata, Work IQ access, policy, and audit hooks.' },
  { icon: FileCode2, label: 'Generate', text: 'Template lock, file plan, repo write, and deploy handoff.' },
  { icon: Rocket, label: 'Promote', text: 'Foundry, Agent365, Teams, and production readiness evidence.' }
];

const productStages = [
  { label: 'Draft', value: 'Blueprint JSON', icon: ClipboardList },
  { label: 'Build', value: 'TypeScript repo', icon: GitBranch },
  { label: 'Govern', value: 'Agent365 ready', icon: LockKeyhole },
  { label: 'Operate', value: 'Microsoft IQ mesh', icon: Cloud }
];

const capabilityHighlights = [
  { label: 'Autonomous loop', value: 'Mission Control + scheduler', icon: Command },
  { label: 'Microsoft IQ', value: 'Graph, Work IQ, Foundry, Fabric', icon: Layers3 },
  { label: 'Runtime proof', value: 'Smoke tests and readiness gates', icon: Gauge },
  { label: 'Deployment', value: 'Foundry + Agent365 surfaces', icon: Server }
];

const corpGenInputs = [
  { label: 'Microsoft 365 work', value: 'Teams, Outlook, files, meetings', icon: MessageSquare },
  { label: 'Business systems', value: 'Dataverse, Fabric, ERP/CRM', icon: Database },
  { label: 'Enterprise context', value: 'Graph, semantic index, memory', icon: Network }
];

const corpGenOutputs = [
  { label: 'Decisions', value: 'Briefs, recommendations, escalations', icon: BrainCircuit },
  { label: 'Actions', value: 'Mail, meetings, tasks, records', icon: Mail },
  { label: 'Evidence', value: 'Telemetry, evals, audit trail', icon: Activity }
];

const corpGenFoundations = [
  { label: 'Agent 365', value: 'Blueprint, instance, agent user', icon: UserCheck },
  { label: 'Agent Framework', value: 'Agents, workflows, HITL', icon: Workflow },
  { label: 'Work IQ', value: 'Data, context, skills, tools', icon: Layers3 },
  { label: 'Foundry runtime', value: 'Models, orchestration, traces', icon: Cloud },
  { label: 'Governance', value: 'Permissions, licensing, policy', icon: ShieldCheck }
];

const deploymentTimeline = [
  {
    id: 'define',
    label: 'Define the blueprint',
    shortLabel: 'Define',
    duration: '10-20 min',
    automation: 'Studio assisted',
    gate: 'Scope',
    human: 'Choose the role, confirm tenant boundaries, and provide any source-specific constraints.',
    mode: 'human',
    icon: ClipboardList
  },
  {
    id: 'generate',
    label: 'Generate the repository',
    shortLabel: 'Generate',
    duration: '1-3 min',
    automation: 'Automated',
    gate: 'None',
    human: 'Only needed if you override the output path or template pack.',
    mode: 'auto',
    icon: Wand2
  },
  {
    id: 'cloud',
    label: 'Provision cloud runtime',
    shortLabel: 'Provision',
    duration: '20-45 min',
    automation: 'Scripted',
    gate: 'Azure approval',
    human: 'Approve Azure subscription, resource group, RBAC, model deployment, and ACR/App Service choices.',
    mode: 'human',
    icon: Cloud
  },
  {
    id: 'data',
    label: 'Bind Microsoft IQ data',
    shortLabel: 'Bind data',
    duration: '45-120 min',
    automation: 'Connector scaffolded',
    gate: 'Data consent',
    human: 'Configure MCP endpoints, Graph permissions, Fabric/Power BI models, secrets, and tenant data access.',
    mode: 'human',
    icon: Layers3
  },
  {
    id: 'agent365',
    label: 'Register Agent 365 coworker',
    shortLabel: 'Register',
    duration: '15-30 min',
    automation: 'CLI assisted',
    gate: 'Teams portal',
    human: 'Run signed-in setup, grant consent, and set API Based notification URL in Teams Developer Portal.',
    mode: 'human',
    icon: ShieldCheck
  },
  {
    id: 'instance',
    label: 'Create instance and smoke test',
    shortLabel: 'Smoke test',
    duration: '15-30 min',
    automation: 'Verifier assisted',
    gate: 'License proof',
    human: 'Confirm Frontier/licensing, request or create the Teams instance, and record chat smoke evidence.',
    mode: 'human',
    icon: Rocket
  }
];

export function App() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [blueprintPath, setBlueprintPath] = useState('examples/coo.blueprint.json');
  const [outputRoot, setOutputRoot] = useState('.generated/wizard-coo-agent');
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [readiness, setReadiness] = useState<ProductionReadinessResponse | null>(null);
  const [cost, setCost] = useState<CostEstimateResponse | null>(null);
  const [generated, setGenerated] = useState<GenerateResponse | null>(null);
  const [fluxDraft, setFluxDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState<'catalog' | 'plan' | 'generate' | 'draft' | null>('catalog');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    refreshCatalog();
  }, []);

  const activeExample = useMemo(
    () => catalog?.examples.find((example) => example.blueprintPath === blueprintPath),
    [catalog, blueprintPath]
  );
  const isFlux = fluxDraft !== null || activeExample?.id === 'facilities' || plan?.mode === 'flux-core';
  const visibleFiles = useMemo(() => plan?.files.slice(0, 20) ?? [], [plan]);
  const visibleGates = useMemo(() => readiness?.gates.slice(0, 6) ?? [], [readiness]);
  const visibleCostComponents = useMemo(() => cost?.components.slice(0, 5) ?? [], [cost]);
  const selectedFeatures = useMemo(() => catalog?.features.slice(0, 18) ?? [], [catalog]);
  const selectedIntegrations = useMemo(() => catalog?.integrations.slice(0, 16) ?? [], [catalog]);
  const completedTimelineSteps = useMemo(() => {
    const completed = new Set<string>();
    if (plan || generated) completed.add('define');
    if (generated) completed.add('generate');
    return completed;
  }, [generated, plan]);
  const timelineCompletePercent = completedTimelineSteps.has('generate') ? 20 : 0;
  const timelineStyle = { '--timeline-complete': `${timelineCompletePercent}%` } as CSSProperties;

  async function refreshCatalog() {
    setBusy('catalog');
    setError(null);
    try {
      const nextCatalog = await getJson<CatalogResponse>('/api/catalog');
      setCatalog(nextCatalog);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : String(nextError));
    } finally {
      setBusy(null);
    }
  }

  function invalidatePreview() {
    setPlan(null);
    setReadiness(null);
    setCost(null);
    setGenerated(null);
    setError(null);
  }

  async function editFlux() {
    setBusy('draft');
    invalidatePreview();
    try {
      const { fluxCore } = await postJson<{ fluxCore: unknown }>('/api/flux-draft', { blueprintPath });
      setFluxDraft(JSON.stringify(fluxCore, null, 2));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : String(nextError));
    } finally {
      setBusy(null);
    }
  }

  async function submit(action: 'plan' | 'generate') {
    setBusy(action);
    invalidatePreview();
    try {
      const body = { blueprintPath, ...(fluxDraft === null ? {} : { fluxCore: JSON.parse(fluxDraft) }) };
      let result: PlanResponse;
      if (action === 'generate') {
        const written = await postJson<GenerateResponse>('/api/generate', { ...body, outputRoot });
        setGenerated(written);
        result = written;
      } else {
        result = await postJson<PlanResponse>('/api/plan', body);
      }
      setPlan(result);
      if (result.mode !== 'flux-core') {
        const [nextReadiness, nextCost] = await Promise.all([
          postJson<ProductionReadinessResponse>('/api/production-readiness', { blueprintPath }),
          postJson<CostEstimateResponse>('/api/cost-estimate', { blueprintPath })
        ]);
        setReadiness(nextReadiness);
        setCost(nextCost);
      }
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : String(nextError));
    } finally {
      setBusy(null);
    }
  }

  function chooseExample(example: CatalogExample) {
    setBlueprintPath(example.blueprintPath);
    setOutputRoot(example.outputRoot);
    setFluxDraft(null);
    invalidatePreview();
  }

  return (
    <main className="fluent-shell">
      <aside className="left-rail" aria-label="Morgan Blueprint navigation">
        <div className="microsoft-mark" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <button className="rail-button active" type="button" title="Blueprint Studio">
          <AppWindow size={19} aria-hidden="true" />
        </button>
        <button className="rail-button" type="button" title="Capabilities">
          <Boxes size={19} aria-hidden="true" />
        </button>
        <button className="rail-button" type="button" title="Governance">
          <ShieldCheck size={19} aria-hidden="true" />
        </button>
        <button className="rail-button" type="button" title="Settings">
          <Settings2 size={19} aria-hidden="true" />
        </button>
      </aside>

      <aside className="workspace-nav">
        <div className="brand-block">
          <div className="brand-icon"><Sparkles size={18} aria-hidden="true" /></div>
          <div>
            <p>Morgan</p>
            <strong>Agent Blueprint</strong>
          </div>
        </div>

        <div className="search-box">
          <Search size={15} aria-hidden="true" />
          <span>Search blueprints</span>
        </div>

        <nav className="nav-stack" aria-label="Blueprint sections">
          {commandSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <button type="button" className={index === 0 ? 'nav-item selected' : 'nav-item'} key={step.label} title={step.text}>
                <Icon size={17} aria-hidden="true" />
                <span>{step.label}</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            );
          })}
        </nav>

        <section className="nav-card" aria-label="Deployment mode">
          <p className="section-label">Hosted target</p>
          <strong>Azure App Service</strong>
          <span>Public dashboard with same-origin wizard API.</span>
        </section>
      </aside>

      <section className="workbench">
        <header className="command-bar">
          <div>
            <p className="section-label">Blueprint Studio</p>
            <h1>Create governed CorpGen agents</h1>
          </div>
          <div className="command-actions">
            <button type="button" className="button subtle" onClick={refreshCatalog} disabled={busy !== null}>
              <RefreshCcw size={16} aria-hidden="true" />
              Refresh
            </button>
            <button type="button" className="button secondary" onClick={() => submit('plan')} disabled={busy !== null}>
              {busy === 'plan' ? <Loader2 size={16} aria-hidden="true" className="spin" /> : <Play size={16} aria-hidden="true" />}
              Preview
            </button>
            <button type="button" className="button primary" onClick={() => submit('generate')} disabled={busy !== null}>
              {busy === 'generate' ? <Loader2 size={16} aria-hidden="true" className="spin" /> : <Wand2 size={16} aria-hidden="true" />}
              Generate
            </button>
          </div>
        </header>

        <section className="hero-panel" aria-label="Blueprint overview">
          <div className="hero-copy">
            <p className="section-label">{isFlux ? 'Standalone Flux core' : 'Microsoft IQ-ready blueprint'}</p>
            <h2>{activeExample?.label ?? plan?.blueprint.displayName ?? 'Digital COO'}</h2>
            <p>
              {isFlux ? 'Generate a portable Node.js core from approved capabilities. Only explicit operator bindings can execute them.'
                : 'Build a repeatable corporate generation agent package with role policy, Microsoft 365 surfaces, readiness evidence, and a deployable TypeScript runtime.'}
            </p>
          </div>
          <div className="stage-grid" aria-label="Blueprint lifecycle">
            {productStages.map((stage) => {
              const Icon = stage.icon;
              return (
                <article className="stage-tile" key={stage.label}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{stage.label}</span>
                  <strong>{stage.value}</strong>
                </article>
              );
            })}
          </div>
        </section>

        <section className="panel corpgen-panel" aria-labelledby="corpgen-heading">
          <div className="panel-title-row">
            <div>
              <p className="section-label">CorpGen operating model</p>
              <h2 id="corpgen-heading">How the autonomous corporate agent works</h2>
            </div>
            <span className="status-pill blue">Microsoft 365 + Agent 365 + Foundry</span>
          </div>
          <div className="corpgen-picture" aria-label="High level CorpGen architecture picture">
            <div className="corpgen-stack" aria-label="Work signals">
              <span className="corpgen-stack-label">Signals in</span>
              {corpGenInputs.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="corpgen-card" key={item.label}>
                    <Icon size={18} aria-hidden="true" />
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.value}</span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="corpgen-flow" aria-hidden="true">
              <span />
            </div>

            <div className="corpgen-core" aria-label="CorpGen agent core">
              <div className="corpgen-core-shell">
                <div className="corpgen-core-topline">
                  <div className="corpgen-agent-icon">
                    <Bot size={28} aria-hidden="true" />
                  </div>
                  <div>
                    <span>Role-specific agent</span>
                    <strong>{activeExample?.label ?? plan?.blueprint.displayName ?? 'Digital COO'}</strong>
                  </div>
                </div>
                <div className="corpgen-loop" aria-label="CorpGen reasoning loop">
                  <span><BriefcaseBusiness size={14} aria-hidden="true" />Role mandate</span>
                  <span><BrainCircuit size={14} aria-hidden="true" />Plan</span>
                  <span><Workflow size={14} aria-hidden="true" />Delegate</span>
                  <span><Command size={14} aria-hidden="true" />Act</span>
                </div>
              </div>
            </div>

            <div className="corpgen-flow" aria-hidden="true">
              <span />
            </div>

            <div className="corpgen-stack" aria-label="Business outcomes">
              <span className="corpgen-stack-label">Outcomes</span>
              {corpGenOutputs.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="corpgen-card output" key={item.label}>
                    <Icon size={18} aria-hidden="true" />
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.value}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
          <div className="corpgen-foundation" aria-label="Microsoft control plane foundation">
            {corpGenFoundations.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.label}>
                  <Icon size={18} aria-hidden="true" />
                  <div>
                    <strong>{item.label}</strong>
                    <span>{item.value}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="metric-row" aria-label="Blueprint status">
          <Metric icon={Server} label="Wizard API" value={catalog ? 'Online' : busy === 'catalog' ? 'Checking' : 'Offline'} tone="blue" />
          <Metric icon={FileCode2} label="Plan files" value={String(plan?.files.length ?? 0)} />
          <Metric icon={Gauge} label="Readiness" value={isFlux ? 'Local only' : readiness ? `${readiness.score}%` : 'Pending'} tone={readiness?.ok ? 'green' : 'amber'} />
          <Metric icon={Calculator} label="Monthly estimate" value={isFlux ? 'Not applicable' : cost ? formatMoney(cost.totals.monthly.expected, cost.currency) : 'Pending'} tone="blue" />
          <Metric icon={Database} label="Generated files" value={String(generated?.files.length ?? readiness?.generatedFileCount ?? 0)} />
        </section>

        {error && (
          <section className="notice error" aria-live="polite">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{error}</span>
          </section>
        )}

        {generated && (
          <section className="notice success" aria-live="polite">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>Generated {generated.blueprint.displayName} at {generated.outputRoot}</span>
          </section>
        )}

        <section className="content-grid">
          <section className="panel create-panel" aria-labelledby="create-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Create</p>
                <h2 id="create-heading">Blueprint source</h2>
              </div>
              <span className="status-pill">{catalog?.previewReviewedAt ?? 'Loading'}</span>
            </div>

            <div className="role-picker" aria-label="Example blueprints">
              {(catalog?.examples ?? []).map((example) => (
                <button
                  type="button"
                  className={example.blueprintPath === blueprintPath ? 'role-card active' : 'role-card'}
                  key={example.id}
                  disabled={busy !== null}
                  onClick={() => chooseExample(example)}
                >
                  <Bot size={18} aria-hidden="true" />
                  <span>{example.label}</span>
                  <small>{example.blueprintPath}</small>
                </button>
              ))}
            </div>

            <div className="form-grid">
              <label className="field wide">
                <span>Blueprint file</span>
                <input value={blueprintPath} disabled={busy !== null} onChange={(event) => {
                  setBlueprintPath(event.target.value);
                  setFluxDraft(null);
                  invalidatePreview();
                }} />
              </label>
              <label className="field wide">
                <span>Output folder</span>
                <input value={outputRoot} disabled={busy !== null} onChange={(event) => {
                  setOutputRoot(event.target.value);
                  setGenerated(null);
                }} />
              </label>
            </div>
            <h3>Portable Flux core</h3>
            <p className="muted">Use the definition in the file, or edit its manifest and packs for this generation only.
              A Flux core replaces the hosted scaffold. Choose a new or empty output folder. Operator bindings stay separate.</p>
            {fluxDraft === null ? (
              <button type="button" className="button secondary" disabled={busy !== null} onClick={editFlux}>
                Author Flux definition
              </button>
            ) : (
              <>
                <label className="field wide">
                  <span>fluxCore JSON (manifest and packs)</span>
                  <textarea rows={16} value={fluxDraft} disabled={busy !== null} spellCheck={false}
                    onChange={event => { setFluxDraft(event.target.value); invalidatePreview(); }} />
                </label>
                <button type="button" className="button subtle" disabled={busy !== null}
                  onClick={() => { setFluxDraft(null); invalidatePreview(); }}>Discard draft and use source file</button>
              </>
            )}
          </section>

          <section className="panel" aria-labelledby="capability-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Capability map</p>
                <h2 id="capability-heading">Microsoft product surface</h2>
              </div>
            </div>
            <div className="highlight-grid">
              {capabilityHighlights.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="highlight-card" key={item.label}>
                    <Icon size={19} aria-hidden="true" />
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.value}</span>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="tag-cloud" aria-label="Supported feature IDs">
              {selectedFeatures.map((feature) => (
                <span className="tag" key={feature}>{feature}</span>
              ))}
            </div>
          </section>

          <section className="panel cost-panel" aria-labelledby="cost-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Cost forecast</p>
                <h2 id="cost-heading">Persona-based estimate</h2>
              </div>
              {cost && <span className="status-pill blue">{cost.usageProfile.personaTier}</span>}
            </div>
            {cost ? (
              <>
                <div className="cost-total-grid" aria-label="Daily monthly and yearly cost estimate">
                  <CostTotal label="Daily" range={cost.totals.daily} currency={cost.currency} />
                  <CostTotal label="Monthly" range={cost.totals.monthly} currency={cost.currency} emphasized />
                  <CostTotal label="Yearly" range={cost.totals.yearly} currency={cost.currency} />
                </div>
                <div className="cost-usage-strip" aria-label="Cost usage assumptions">
                  <Detail label="Interactions/day" value={cost.usageProfile.estimatedDailyInteractions.toLocaleString()} />
                  <Detail label="Model tokens/day" value={cost.usageProfile.estimatedDailyModelTokens.toLocaleString()} />
                  <Detail label="Usage multiplier" value={`${cost.usageProfile.usageMultiplier}x`} />
                </div>
                <div className="cost-driver-list" aria-label="Top monthly cost drivers">
                  {visibleCostComponents.map((component) => (
                    <article className="cost-driver-row" key={component.id}>
                      <div>
                        <span>{component.category}</span>
                        <strong>{component.label}</strong>
                      </div>
                      <p>{component.basis}</p>
                      <strong>{formatMoney(component.monthly.expected, cost.currency)}</strong>
                    </article>
                  ))}
                </div>
                <div className="cost-lever-list" aria-label="Cost levers">
                  {cost.levers.slice(0, 3).map((lever) => (
                    <article key={lever.label}>
                      <span>{lever.impact}</span>
                      <strong>{lever.label}</strong>
                      <p>{lever.action}</p>
                    </article>
                  ))}
                </div>
                <p className="muted">{cost.disclaimer}</p>
              </>
            ) : (
              <EmptyState icon={Calculator} title={isFlux ? 'No hosted resources' : 'Cost estimate pending'} text={isFlux ? 'The standalone core does not provision infrastructure.' : 'Preview a blueprint to estimate daily, monthly, and yearly cost before generating the agent.'} />
            )}
          </section>

          <section className="panel plan-panel" aria-labelledby="plan-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Generator</p>
                <h2 id="plan-heading">Repository plan</h2>
              </div>
              {plan && <span className="status-pill blue">{plan.lock.blueprintVersion}</span>}
            </div>
            {plan ? (
              <>
                <div className="detail-strip">
                  <Detail label="Blueprint" value={plan.blueprint.displayName} />
                  <Detail label="Generated" value={formatDate(plan.lock.generatedAt)} />
                  <Detail label="Template packs" value={plan.lock.templatePacks.map((pack) => pack.id).join(', ')} />
                </div>
                <ol className="file-list">
                  {visibleFiles.map((file) => (
                    <li key={file}>{file}</li>
                  ))}
                </ol>
                {plan.files.length > visibleFiles.length && <p className="muted">{plan.files.length - visibleFiles.length} more files in the generated repository.</p>}
              </>
            ) : (
              <EmptyState icon={FileCode2} title="No plan loaded" text="Preview a blueprint to inspect the generated repository before writing it." />
            )}
          </section>

          <section className="panel readiness-panel" aria-labelledby="verify-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Verification</p>
                <h2 id="verify-heading">Production readiness</h2>
              </div>
              {readiness && <span className={readiness.ok ? 'status-pill green' : 'status-pill amber'}>{readiness.maturity}</span>}
            </div>
            {readiness ? (
              <>
                <div className="readiness-score">
                  <div className="score-ring" aria-label={`Production readiness score ${readiness.score}%`}>
                    <span>{readiness.score}</span>
                  </div>
                  <div className="readiness-facts">
                    <Detail label="Blockers" value={String(readiness.blockers.length)} />
                    <Detail label="Warnings" value={String(readiness.warnings.length)} />
                  </div>
                </div>
                <div className="gate-list" aria-label="Production readiness gates">
                  {visibleGates.map((gate) => (
                    <article className={`gate-row ${gate.state}`} key={gate.id}>
                      <div>
                        <span>{gate.category}</span>
                        <strong>{gate.title}</strong>
                      </div>
                      <p>{gate.summary}</p>
                      {gate.state !== 'pass' && <small>{gate.nextAction}</small>}
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState icon={ShieldCheck} title={isFlux ? 'Local execution only' : 'Readiness pending'} text={isFlux ? 'Run the generated core with operator bindings. Cloud readiness gates do not apply.' : 'Preview a plan to score production gates and promotion evidence.'} />
            )}
          </section>

          <section className="panel timeline-panel" aria-labelledby="timeline-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Time to agent</p>
                <h2 id="timeline-heading">Milestones and human gates</h2>
              </div>
              <span className="status-pill blue">90-150 min fast path</span>
            </div>
            <div className="time-summary" aria-label="Estimated deployment duration">
              <Detail label="Automated work" value="5-10 min" />
              <Detail label="Human gates" value="5 checkpoints" />
              <Detail label="Tenant dependency" value="Same day to 2 days" />
            </div>
            <div className="timeline-visual" aria-label="Linear agent spin-up timeline" style={timelineStyle}>
              <div className="timeline-track" aria-hidden="true" />
              <div className="timeline-node-grid">
                {deploymentTimeline.map((milestone, index) => {
                  const Icon = milestone.icon;
                  const timelineState = completedTimelineSteps.has(milestone.id)
                    ? 'complete'
                    : milestone.mode === 'human'
                      ? 'human'
                      : 'automated';
                  return (
                    <article className={`timeline-node ${timelineState}`} key={milestone.label} title={milestone.human}>
                      <span className="node-duration">{milestone.duration}</span>
                      <div className="node-icon" aria-hidden="true">
                        <Icon size={21} />
                        <span>{index + 1}</span>
                      </div>
                      <strong>{milestone.shortLabel}</strong>
                      <span className="node-mode">{milestone.automation}</span>
                      <span className="node-gate-chip">
                        {timelineState === 'complete' ? 'Completed' : milestone.mode === 'human' ? milestone.gate : 'Automated'}
                      </span>
                    </article>
                  );
                })}
              </div>
            </div>
            <div className="gate-map" aria-label="Human-required checkpoints">
              <UserCheck size={18} aria-hidden="true" />
              <strong>Human checkpoints</strong>
              <div className="gate-chip-row">
                {deploymentTimeline.filter((milestone) => milestone.mode === 'human').map((milestone) => (
                  <span className="gate-chip" key={milestone.gate} title={milestone.human}>{milestone.gate}</span>
                ))}
              </div>
            </div>
          </section>

          <section className="panel promotion-panel" aria-labelledby="promotion-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Promotion workflow</p>
                <h2 id="promotion-heading">Operational checklist</h2>
              </div>
            </div>
            <div className="timeline">
              {commandSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article className="timeline-row" key={step.label}>
                    <span>{index + 1}</span>
                    <Icon size={18} aria-hidden="true" />
                    <div>
                      <strong>{step.label}</strong>
                      <p>{step.text}</p>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="tag-cloud integration-cloud" aria-label="Supported integrations">
              {selectedIntegrations.map((integration) => (
                <span className="tag integration" key={integration}>{integration}</span>
              ))}
            </div>
          </section>

          <section className="panel host-panel" aria-labelledby="host-heading">
            <div className="panel-title-row">
              <div>
                <p className="section-label">Access anywhere</p>
                <h2 id="host-heading">Hosted dashboard</h2>
              </div>
              <Cloud size={20} aria-hidden="true" />
            </div>
            <p>
              In Azure, the dashboard is served from the wizard server and calls the blueprint API over the same origin.
              Generated repositories are written to the server workspace for the current deployment slot.
            </p>
            <a className="link-button" href="/api/health" target="_blank" rel="noreferrer">
              Check API health
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </section>
        </section>
      </section>
    </main>
  );
}

function Metric({ icon: Icon, label, value, tone = 'neutral' }: { icon: typeof Server; label: string; value: string; tone?: 'neutral' | 'blue' | 'green' | 'amber' }) {
  return (
    <article className={`metric-card ${tone}`}>
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function CostTotal({ label, range, currency, emphasized = false }: { label: string; range: CostRange; currency: string; emphasized?: boolean }) {
  return (
    <article className={emphasized ? 'cost-total-card emphasized' : 'cost-total-card'}>
      <span>{label}</span>
      <strong>{formatMoney(range.expected, currency)}</strong>
      <small>{formatMoney(range.low, currency)} to {formatMoney(range.high, currency)}</small>
    </article>
  );
}

function EmptyState({ icon: Icon, title, text }: { icon: typeof FileCode2; title: string; text: string }) {
  return (
    <div className="empty-state">
      <Icon size={24} aria-hidden="true" />
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function formatMoney(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(value);
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
}

async function getJson<T>(route: string): Promise<T> {
  const response = await fetch(`${apiBase}${route}`);
  return readResponse<T>(response);
}

async function postJson<T>(route: string, body: unknown): Promise<T> {
  const response = await fetch(`${apiBase}${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return readResponse<T>(response);
}

async function readResponse<T>(response: Response): Promise<T> {
  const value = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(value.error || `Request failed with ${response.status}`);
  }
  return value;
}
