# Architecture

Catalyst is a **supervisor with a deterministic engine, ephemeral model-backed specialists and human gates**. It supervises the follow-through on clinical-trial site work for a fictional Belgian sponsor (Zennevalle Pharma NV, Case Study 7). Four ideas hold the design together:

1. **Specialists are ephemeral, and they are data.** A specialist is a persona, a tool set, limits, a model profile and a scope, minted by a server-owned catalogue for one task. One generic worker image runs them. Nothing about a specialist outlives its task except its result and its measured usage.
2. **The engine is code; a model is used where judgment adds something.** Flux decides which specialists run and keeps every finding, owner and gate level. It makes no model calls. A specialist's live check sits beside Flux's finding and never replaces it.
3. **Preparation is not permission.** Catalyst prepares drafts and stops at a gate with a named human owner. The model cannot record, route or imply an approval.
4. **Provenance is part of the data.** Every figure says whether it is synthetic, estimated, measured, a target or sourced, and dollars are always priced from measured usage, never called a bill.

![Topology of Catalyst on Azure. People and channels reach two App Service hosts, which use Microsoft and partner services and dispatch ephemeral specialist tasks through a gateway to Container Apps Jobs that read four live stand-in systems and call gpt-5-mini.](images/architecture-topology.svg)

[SVG](images/architecture-topology.svg) · [PNG](images/architecture-topology.png) · regenerate with `node scripts/render-diagrams.cjs --png`, which fails if any card's text does not fit.

**How to read the picture.** Every card carries one of five states. *Live* is an Azure service that is deployed and used in the Diamond tenant. *Live stand-in, synthetic data* is a real Azure service holding made-up data that stands in for a sponsor system. *Simulated* and *fixtures* answer from the Catalyst domain pack. *Not built or not run* is designed but not done. *Person* is a human who owns a decision.

## The layers

| Layer | What it is | Microsoft service | State | Look here |
|---|---|---|---|---|
| Front door | Mission Control: a Catalyst lens and an Operations lens, a design system and a style guide | App Service | Live | [design language](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/design/catalyst-design-language.md) |
| Reasoning | An Azure OpenAI tool-calling loop inside the Microsoft 365 Agents SDK host; Zod validates the clinical, portfolio, report, IQ and Flux tool inputs | Azure OpenAI, `@microsoft/agents-hosting` | Live | [`src/tools/index.ts`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/src/tools/index.ts) |
| Engine | Flux, the portable core the Agent Factory generated: decides what runs, keeps every finding, owner and gate level | In-process | Live | [`src/flux/`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/tree/integrate/src/flux), [`core/`](../core) here |
| Specialists | One Container Apps Job execution per task, scaled from zero by KEDA; a Microsoft Agent Framework agent on `gpt-5-mini` through Foundry | Container Apps, Queue Storage, Cosmos DB, Foundry | Live, synthetic data | [worker plane](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/specialist-worker-plane.md) |
| Systems | Four stand-ins behind private endpoints: eTMF on Blob Storage; CTMS, EDC and the CTIS preparation calendar on Cosmos DB | Storage, Cosmos DB | Live stand-in, synthetic | same |
| Systems, the rest | The other nine of thirteen systems | none | Fixtures | the Systems panel |
| Gates | Digest-bound approvals with a named owner, a level and a clock; Teams cards; escalation | App Service, Graph, Teams | Live; delivery of a Teams card or Graph mail to a real recipient was not verified | [`src/mission/hitlApprovals.ts`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/src/mission/hitlApprovals.ts) |
| Voice and avatar | Voice Live for the spoken conversation, a turn gate that decides when a reply starts, an Azure Speech avatar and a D-ID presenter | AI Services (Voice Live, `gpt-5`), Speech, D-ID | Live service; a typed-input exchange was verified, a signed-in session with microphone and speakers was not run | [avatar notes](avatar.md) |
| Teams calling | Call Automation places a call to the approver; a Realtime bridge speaks the brief | Azure Communication Services, `gpt-realtime-mini` | Live; a call connected on 22 Nov, the words spoken are not on record | [CLONE.md](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/CLONE.md) |
| Agent 365 | A second host with its own blueprint: the same governed loop, read-only tools on notifications, drafts only | Agent 365 SDK 2.0, Azure Bot | Host live; creating the instance in Teams is an admin step | [runbook](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/agent365-registration-runbook.md) |
| Identity | Entra sign-in, managed identities, the roles `Catalyst.Dispatch` and `Catalyst.Admin` on the worker gateway | Entra ID | Live; managed identities and roles proved, a real signed-in session not on record | worker plane doc |
| Operations | Application Insights and Log Analytics; audit events with correlation IDs and one redaction path; every tool call in Agent Mind | Azure Monitor | Live | [`docs/evidence/`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/tree/integrate/docs/evidence) |
| Microsoft IQ tools | Work IQ, Foundry IQ, Fabric IQ and Microsoft IQ | none | Simulated from the domain pack, each statement naming one source | the Voice panel |

Two hosts share one App Service plan, Basic (B1) on Linux with Always On since 28 November: `catalyst-mission-control` (Entra sign-in) and `catalyst-a365`. Until then they ran on an F1 plan with no virtual-network integration, a tenant policy kept Cosmos DB out of reach, and conversation state was held in memory (`agentStorage.degraded`). Both hosts now reach Cosmos DB through virtual-network integration and a private endpoint, and `/api/health` reports agent storage as reachable.

**Frameworks.** The host uses the Microsoft 365 Agents SDK and Azure OpenAI tool calling. The workers use the Microsoft Agent Framework (Python) with Foundry. LangChain and LangGraph are not used. The Gates panel's design research did study LangChain's human-in-the-loop pattern as one of its references ([`docs/design/panels/gates.md`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/design/panels/gates.md)).

## One live shift

A person starts a pressure shift for site BE-01. Flux picks the specialists; the worker plane runs them; Catalyst keeps every finding and puts each draft on its pending gate.

```mermaid
sequenceDiagram
    autonumber
    actor P as A person
    participant C as Catalyst on App Service
    participant G as catalyst-flux-gateway
    participant Q as Cosmos task and queue message
    participant J as catalyst-specialist-job
    participant S as Stand-in systems
    participant M as gpt-5-mini on Foundry
    P->>C: Start a pressure shift for BE-01
    Note over C: Flux decides which specialists run. No model call.
    C->>G: One task per specialist, with an Entra token from the managed identity
    Note over G: Validates the token itself. Mints persona, tools, limits and scope from the catalogue.
    G->>Q: Task state, and a message on the queue
    Q-->>J: KEDA starts one execution per task, from zero
    J->>S: Read-only, site-scoped tool calls
    S-->>J: Records, each with an evidence reference
    J->>M: Reason over what the tools returned, within 150 s, 3000 output tokens and 8 tool calls
    M-->>J: A structured answer: findings, a verdict on Flux's note, a draft
    J->>Q: Result, tokens, calls and seconds stored. Blob written create-only.
    Note over J: The execution ends. Nothing stays running for this task.
    loop Every 1.5 s until every task is in, or 240 s
        C->>G: Ask for the tasks' state
        G-->>C: Pending or finished, with usage
    end
    Note over C: Flux keeps every finding. A draft is attached to its pending gate and changes that gate's digest.
    C-->>P: Receipt: what ran, tokens, seconds, dollars priced at list rates, and what waits on a person
```

What was measured on this path, over six live runs of five specialists for BE-01 on 23 November 2026 (synthetic data in real Azure services): 22,189 to 26,635 tokens, 10 to 11 model calls, about 50 to 58 s of work in all, and 48 to 107 s from dispatch to the last result (median about 53 s); across those runs a worker took 23 to 93 s to start from zero. Priced at list rates that is **US$0.016 to US$0.018 a shift**: tokens, calls and seconds are measured, and the dollars are an estimate, not a bill. The always-on comparison on the Cost panel (five hosted agents at US$23.75 a day) is **modelled**; on that assumption ephemeral workers are cheaper until about 1,300 shifts a day. The evidence files are in [`deck/evidence/`](../deck/evidence).

How it fails is in the runbook's table: an unreachable gateway or a full queue leaves Flux with its own deterministic findings, each item marked `unavailable`; one failed worker is marked `failed` and the others are used; a worker that disagrees with Flux's note is marked `disagrees` and the gate stays pending.

## How an action is governed

```mermaid
flowchart TD
    A["The model asks for a tool"] --> B{"Which tool?"}
    B -->|"Not registered"| X1["Refused: unknown tool"]
    B -->|"Records or routes an approval"| X2["Hidden from the model and denied again at the dispatcher"]
    B -->|"Email, Teams message, calendar event"| X3["Not executed. The model drafts it and routes it to a human gate"]
    B -->|"Teams call, callbacks, Planner, Word"| X6["Staged at an L2 gate since 28 November. Nothing executes an approved one yet"]
    B -->|"Reads or prepares internally"| R["Runs. The result names its source"]
    X3 --> G["A gate: named owner, level, clock, and a digest of exactly what is proposed"]
    G --> H{"A person decides, signed in"}
    H -->|"Not an allow-listed approver"| X4["Refused and audited"]
    H -->|"The digest no longer matches"| X5["Refused as stale: decide again on what changed"]
    H -->|"Approve or decline"| D["Recorded once, against that digest"]
    R --> L["Audit event: correlation ID, redacted"]
    X1 --> L
    X2 --> L
    X4 --> L
    X5 --> L
    X6 --> L
    D --> L
```

This is the product's dispatcher and approval code, not a diagram of intent. [`executeTool`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/src/tools/index.ts) refuses approval tools and the four draft-only tools (email, Teams message, direct message and calendar event). Since 28 November (product commit `b824218`), a Teams call to the sponsor-side colleague, callbacks, Planner and Word requested by the model are staged at an L2 gate rather than run (`stageGatedLiveContactTool`); nothing yet executes an approved one. [`recordHitlApprovalDecision`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/src/mission/hitlApprovals.ts) requires an authenticated, allow-listed approver, refuses a request that is no longer pending, and refuses a digest that no longer matches; the HTTP route and the Teams card submit each require a digest, so every human entry point supplies the one the approver was shown. An empty approver allow-list denies. A specialist's draft is part of the gate's digest, so a card shown before the draft arrived is refused as stale.

## Provenance

| Label | Means | Example |
|---|---|---|
| Synthetic | Made up for the demonstration, from the Catalyst domain pack | The sites, the study documents, the people and their portraits |
| Estimated | Modelled or priced: a projection, never a result | Dollars priced from counted usage at list rates; the always-on comparison |
| Measured | Observed by the system at run time | Tokens, model calls, tool calls and seconds of a worker run |
| Target | A goal the case sets | 40% faster activation, 75% recruitment attainment, 30% lower monitoring cost |
| Sourced | Quoted from a cited outside source, with its date | The EU median for CTIS timelines, from the ACT EU July to September 2026 report |

A statement never blends two sources, and a contradiction between two sources is grounds to reject the finding rather than average it.

## Decisions, and what was rejected

| Decision | Chosen | Rejected | Why, and what it costs | Evidence |
|---|---|---|---|---|
| What decides which specialist runs | Code (the Flux engine) | A model deciding | A flag check does not need a model, and a model that routes can loop or hallucinate a route. The engine makes no model calls and its decisions are repeatable. | [panel evidence](panel-evidence.md), A2 and A6 |
| How specialists are hosted | Ephemeral Container Apps Job executions, one per task | Always-on hosted agents | About US$0.016 to US$0.018 a five-specialist shift against a modelled US$23.75 a day. The price paid is latency: 48 to 107 s, mostly cold start. Right for a study shift, wrong for chat. | [worker plane](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/specialist-worker-plane.md) |
| How Catalyst reaches the plane | A gateway Container App inside the VNet-integrated environment | Catalyst calling the queue and Cosmos directly | When the plane was built, the F1 App Service had no VNet integration and the tenant makes Storage and Cosmos private-only, so the gateway is the only public entry. The hosts gained VNet integration on 28 November; the gateway still mints every task from the catalogue, which is its main job. | same, "Why a gateway" |
| How the gateway trusts a caller | It validates an Entra token for its own app registration from an allow-listed principal | A shared secret | There is no secret to leak or rotate. Signing keys are cached, and unauthenticated traffic cannot make the gateway call Entra on demand. | same, "Control model" |
| Who sets a worker's powers | The server-owned catalogue | The caller supplying a persona, tools or scope | A caller cannot widen a worker. Any extra field is refused with 422. | same |
| Who starts live workers | A signed-in person by default; the model only on request and a few an hour; a timer only if an operator opts in | Letting the model or the scheduler spend freely | Nothing spends money or starts workloads without a person choosing it. | [CLONE.md decision log](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/CLONE.md) |
| Spoken conversation | `create_response: false` and a `VoiceTurnGate` that decides when a reply starts | The voice service answering every detected sound | Before: replies of 161 to 243 words in 20 to 25 s. After: 32 to 76 words in 1.2 to 2.5 s (5 to 6 s on the Azure page, which also synthesises speech), with no answer to noise. | CLONE.md, "Voice conversation" |
| Where conversation state lives | Cosmos DB, through virtual-network integration and a private endpoint, since 28 November | An in-memory fallback, reported as degraded | Until 28 November a tenant policy kept Cosmos out of reach of the F1 hosts, so state did not survive a restart, and the health endpoint said so. The move to a B1 plan with virtual-network integration removed that constraint; `/api/health` now reports agent storage as reachable. | CLONE.md, "Known limits"; [host smoke, 28 Nov](../thought-leadership/evidence/receipt-deployed-host-smoke-2026-11-28.txt) |
| The interface | Components chosen one at a time from researched alternatives, then reviewed as a whole | Adopting a ready-made design system | For example Meta's Astryx was studied and not adopted: it needs React 19 at runtime, is a 0.x beta, and its own launch post warns that a big-company system makes an app look like someone else's product. A shadcn-style kit (Basecoat) was skipped because it brings that look. Every component choice records what else was considered. | [component decisions](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/design/component-decisions.md), [tooling evaluation](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/research/design-tooling-evaluation.md) |

## What this architecture does not claim

- **Scale.** Five synthetic sites prove the handoff contract. Nothing was run at 900 sites, and there is no load test.
- **A validated system.** It is not a GxP records system, and no sponsor system, participant or real CTIS submission is touched.
- **Cost as a bill.** Dollars are priced from measured tokens, calls and seconds at list rates. Azure billing was not queried.
- **Everything running unattended.** The in-process scheduler is off by default (`AUTONOMOUS_WORKDAY_ENABLED=false`).
- **Live paths not exercised.** Teams chat starting a shift through `catalyst-a365`, a signed-in avatar session with a microphone and speakers, delivery of a Teams card or Graph mail to a real recipient, and the words heard on a Teams call were not exercised.
- **An approved live-contact action running.** The email, Teams-message and calendar tools are denied. Since 28 November a Teams call, callbacks, Planner and Word requested by the model are staged at a gate, and nothing yet executes one once it is approved.

Known limits and the verification record are in the [reference implementation notes](reference-implementation.md) and the product repository's [CLONE.md](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/CLONE.md).
