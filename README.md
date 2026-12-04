# Catalyst: an autonomous study supervisor whose specialists exist only while they work

**Azure Master Architect capstone · Case Study 7: Autonomous Clinical Trial Site Operations for a Belgian pharmaceutical sponsor.** The sponsor, Zennevalle Pharma NV, is fictional and every number on screen is synthetic, estimated or measured, and labelled as such.

Catalyst is a supervisor for clinical-trial site work. A deterministic engine decides what needs doing. Short-lived, model-backed specialists are started for one task each, do it, and disappear. Every decision that matters waits for a named person. This repository is the capstone workspace: the reference implementation, the decks and their evidence, the architecture and security write-ups, and an offline copy of the Mission Control interface.

## Start here: Panel Judge Review Pack

Live Mission Control in the demonstration tenant is held back for the live session so reviewers never need tenant credentials. Everything below works straight from this repository or with a standard `@microsoft.com` sign-in:

| Deliverable | Open or download | What it covers |
|---|---|---|
| **1. Section D Artefact (*Governance Doesn't Copy*)** | **[Web edition (`@microsoft.com` sign-in)](https://lively-mud-05fffaa0f.6.azurestaticapps.net/)** · [Full PDF (33 pp)](thought-leadership/governance-doesnt-copy.pdf) · [Short PDF (15 pp)](thought-leadership/governance-doesnt-copy-short.pdf) · [Markdown](thought-leadership/governance-doesnt-copy.md) | The submitted thought-leadership white paper on keeping agent autonomy under strict control across Azure blueprints and hosts. |
| **2. Presentation Walkthrough (Belgian District + Mission Control + Backups)** | **[`deck/Catalyst-Judge-Walkthrough.pptx`](deck/Catalyst-Judge-Walkthrough.pptx)** · [Markdown companion](deck/Catalyst-Judge-Walkthrough.md) | **30 widescreen slides:** all 11 stops of the Belgian study-district walkthrough, 9 annotated Mission Control screen guides, Agent 365, the Reference Architecture, Copy Gate status, accessibility, and Q&A backup slides. |
| **3. Catalyst Reference Architecture (Microsoft Reference Architecture Layout)** | **[`docs/Catalyst-Reference-Architecture.pptx`](docs/Catalyst-Reference-Architecture.pptx)** · [High-res PNG](docs/images/catalyst-reference-architecture.png) · [Markdown companion](docs/Catalyst-Reference-Architecture.md) | **4 interactive slides:** single-sheet Microsoft-style Reference Architecture (hover tooltips + links) mapping Mission Control, the 0-LLM Flux engine, ephemeral Python Agent Framework workers, Cost Management, Agent 365 observability, Entra ID, and the 7-invariant Copy Gate. |
| **4. Offline Mission Control & Reference Runtime** | **[`mockup/catalyst-mission-control-mockup.html`](mockup/catalyst-mission-control-mockup.html)** ([guide](mockup/README.md)) · [`docs/architecture.md`](docs/architecture.md) · [`docs/security-and-responsible-ai.md`](docs/security-and-responsible-ai.md) | Download and open the single HTML file in any browser to inspect all **27 captured Mission Control screens** offline, or run `npm test` (69 checks, Node 20+) for the deterministic reference core. |

*Repository & `@microsoft.com` access:* Anyone with an `@microsoft.com` work account signs straight into the Section D web edition via Microsoft Entra ID. Both GitHub repositories (`ITSpecialist111/Catalyst-Capstone` and the deployed product repository [`ITSpecialist111/Catalyst-Capstone-Mission-Control`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/tree/integrate)) are kept **private** for security; [`scripts/invite-panel-judges.ps1`](scripts/invite-panel-judges.ps1) grants read-only (`pull`) access on both repositories to assigned panel judges.

## Contents

1. [The idea in one picture](#1-the-idea-in-one-picture)
2. [Purpose and the case](#2-purpose-and-the-case)
3. [Background and how we thought about it](#3-background-and-how-we-thought-about-it)
4. [The demo](#4-the-demo)
5. [Architecture on the Microsoft stack](#5-architecture-on-the-microsoft-stack)
6. [Rubric alignment](#6-rubric-alignment)
7. [Beyond the rubric](#7-beyond-the-rubric)
8. [Limitations and what is not proved](#8-limitations-and-what-is-not-proved)
9. [Setup](#9-setup)
10. [Repository map](#10-repository-map)
11. [Credits and notices](#11-credits-and-notices)

---

## 1. The idea in one picture

> Imagine it's Monday, six o'clock. Instead of bracing for what the weekend did to a site, your phone says four decisions are waiting. Each has an owner, the evidence and a clock. Everything else is already followed up, and nothing was signed or submitted for you. That's the morning we're building.

That is the opening of the talk, and it is a scene of **design intent, not a result**. What the product does today, on synthetic data, is this: someone presses *Start shift* for one site, and within a minute or two (48 to 107 s across six measured runs) the screen shows four pending decisions, each with a named owner, a clock and its evidence, and none of them decided. Preparation is not permission.

The idea underneath is about *how* the work gets done. Most agent systems keep a fixed cast of specialists running. Catalyst treats a specialist as an **ephemeral microservice**: a persona, a tool set, limits and a scope, minted for one task from a server-owned catalogue, run on a container that scales from zero, and gone when the task ends. The deterministic engine decides which specialists are needed, so a model is never paid to check whether a flag is present.

![Topology of Catalyst on Azure: people and channels reach two App Service hosts, which use Microsoft and partner services and dispatch ephemeral specialist tasks through a gateway to Container Apps Jobs that read four live stand-in systems and call gpt-5-mini.](docs/images/architecture-topology.svg)

## 2. Purpose and the case

**The case (Case Study 7).** A Brussels-area pharma sponsor runs 120 concurrent trials across 900 European sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up averages 7 months, recruitment misses its targets in half of trials, and monitoring is calendar-driven rather than risk-based. Clinical research associates spend most of their time chasing documents, queries and visit scheduling. The case values each month removed from a Phase III programme at EUR 20 to 40 million in earlier revenue and recovered exclusivity.

**What the case asks for** is five agents: Site Start-Up (L3), Recruitment (L2), Risk-Based Monitoring (L4), Query Resolution (L3) and CTIS Submission (L3), with a study-level supervisor and human approval gates. Its targets are a 40% cut in site start-up time, recruitment targets hit in 75% of trials, and monitoring cost down 30%.

**What Catalyst is for.** It supervises the continuous coordination of site work (the missing delegation log, the stale query, the enrolment gap, the amendment checklist) and stops at the decision. For one site under pressure it prepares:

| Work stream | What Catalyst prepares | Where it stops |
|---|---|---|
| Site start-up (L3) | Reads document status and raises the specific blocker | The Site Lead owns the missing evidence; Catalyst cannot activate a site |
| Recruitment (L2) | An aggregate shortfall briefing for staff | No EHR access, no prescreening, no outreach |
| Risk-based monitoring (L4) | A reversible remote-review task on the internal board | No clinical risk prediction and no external booking |
| Query resolution (L3) | A draft clarification with its source, routed to the data manager | It cannot amend EDC data or adjudicate a medical query |
| CTIS preparation (L3) | An amendment cover checklist and a challenge for sponsor review | A human accepts or returns a draft; nothing is transmitted |

These are the case's autonomy levels used as limits, not proof of regulatory validation.

**The recommendation** is to pilot supervised site coordination in Belgium, not automated clinical decisions. The ask in the talk is a 90-day shadow pilot, read-only on two studies and five sites, with the human gates kept. Its first deliverable is a baseline agreed with Clinical Operations and Finance, and the later stages (supervised gates, then scale) are a proposal with exit criteria. The case's 40% would imply a 4.2-month start-up, but that is a **target, not an achieved result**: a pilot needs denominators and a comparator agreed with Clinical Development first.

## 3. Background and how we thought about it

**Where it started.** The project began from Morgan, a digital CFO built from a fixed set of agents defined in advance. The brief for this capstone was to stop having static agents: an orchestrator that manages personas, descriptions, tools and permissions, and spins agents up and down per task (the way skills are loaded when an agent needs them), so that tokens are spent only on work that needs a model. The CorpGen Agent Factory supplied the blueprint: it generated the portable runtime that this repository bundles as [`core/`](core/README.md).

**Three lineages, kept apart.**

- **v2** (`Capstone-v2-Catalyst`, an archived private repository) was a Python build on the Microsoft Agent Framework, in mock mode on synthetic data, with a written model assessment and the preparation pack for the panel. It is background only; nothing here claims its results.
- **This repository** is the v3 workspace: a deterministic Node reference implementation (the portable core, the supervisor, signed human-gate review, an economics ledger and a hosted showcase), plus the decks, evidence copies and the offline mock-up.
- **The product** ([Catalyst-Capstone-Mission-Control](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/tree/integrate)) is the deployed Mission Control on App Service with the live worker plane. It kept Morgan's platform (the shell, human approvals, cost, voice and avatar, Teams plumbing) and replaced the content: the domain, the personas, the data and the engine.

**Four principles shaped every decision** (they are expanded in [the architecture document](docs/architecture.md)):

1. **Specialists are ephemeral, and they are data.** Nothing about one outlives its task except its result and its measured usage.
2. **The engine is code; a model is used where judgment adds something.** The Flux engine makes no model calls.
3. **Preparation is not permission.** The model can never record, route or imply an approval.
4. **Provenance is part of the data.** Every figure says whether it is synthetic, estimated, measured, a target or sourced, and dollars are priced from measured usage or modelled, never called a bill.

**What the evidence changed.** The project kept finding where its own claims were ahead of its proof, and fixing the claim or the code. These are recorded in the product's [decision log](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/CLONE.md):

- The specialists began as logical roles in one process. The capstone needed dynamic agents with measured usage, so a real worker plane was built and proved (see [section 4](#4-the-demo)).
- Dollars were being called "measured" in eight places. They are priced from measured tokens, calls and seconds; tests in the product now fail on the old wording, and a hand-run guard checks this repository's decks and documents for it.
- The avatar read 160 to 240 word reports aloud. A turn gate and a spoken-style prompt brought replies to 32 to 76 words in 1.2 to 2.5 s.
- A forged identity header could have passed as a signed-in user on one host. It was found by reading the guard, confirmed with a read-only probe, and closed, and a test now sweeps every route.
- The avatar's Large text and High contrast settings looked right in the stylesheet but, measured on the page, scaled none of the text people read. They were fixed, deployed and put under a 64-check browser test (see [section 7](#7-beyond-the-rubric)).

## 4. The demo

**Two minutes.** The under-two-minute route opens on the headline, not the architecture:

| Time | Show | Say |
|---|---|---|
| 0:00 to 0:20 | The pressure shift's Mission Control, on its headline | "Four decisions are still with people. Catalyst could schedule an internal review, but it could not contact a participant or file an amendment." |
| 0:20 to 0:50 | The CTIS card, with its source and sponsor role | "Preparation is not permission. Replacing the document invalidates a decision tied to its digest." |
| 0:50 to 1:20 | Pressure against routine | "Same supervisor. Two temporary specialists here, none there. The engine is code, so we don't pay a model to check whether a flag is present." |
| 1:20 to 1:50 | One country-level handoff and a measured run receipt | "Five synthetic sites prove the handoff contract, not the benefits at 900 sites. Fund a Belgian shadow pilot; retain the human gates." |

These are allotted times, not a measured result. If the browser fails, the paired Markdown brief is the fallback, and a saved receipt is labelled *recorded*, not live. The [offline mock-up](mockup/README.md) works with no network at all.

**Fifteen minutes.** [`deck/Catalyst-Capstone-Demo-Backup.pptx`](deck/Catalyst-Capstone-Demo-Backup.pptx) walks every key area of Mission Control (the story, the considerations, the costs, the AI interactions, the oversight) with speaker notes timed to exactly 15:00, including what the presenter says to the avatar and in Teams. Every picture in it is a real capture of the product running on 24 November 2026 against the live worker plane. A Markdown copy sits beside it.

**Where to review it.**

| What | Where | Access |
|---|---|---|
| Belgian study-district & Mission Control walkthrough | [`deck/Catalyst-Judge-Walkthrough.pptx`](deck/Catalyst-Judge-Walkthrough.pptx) ([Markdown](deck/Catalyst-Judge-Walkthrough.md)) | Offline PowerPoint (30 slides; no sign-in required) |
| Every Mission Control screen, offline | [`mockup/catalyst-mission-control-mockup.html`](mockup/catalyst-mission-control-mockup.html) ([guide](mockup/README.md)) | Offline browser file (all 27 screens; live demonstration host is held back for the live session) |
| Section D white-paper web edition | `https://lively-mud-05fffaa0f.6.azurestaticapps.net/` | Microsoft Entra sign-in with any `@microsoft.com` work account |

**The live worker plane was proved, not just built.** On 23 November 2026 on the Diamond tenant, against synthetic data held in real Azure services: the plane's smoke test passed 31 of 31 checks, including a negative control (the same pressure note for a healthy site came back `not-confirmed`, 2 of 2); Catalyst's own code, driving a real shift, passed 27 of 27; and each deployed host dispatched 7 of 7 workers with its own managed identity (the second host, `catalyst-a365`, on 24 November). Over six runs of five specialists for site BE-01: 22,189 to 26,635 tokens, 10 to 11 model calls, 48 to 107 s from dispatch to the last result (median about 53 s; starting a worker from zero took 23 to 93 s, depending on the run), and **US$0.016 to US$0.018 a shift** priced at list rates. Tokens, calls and seconds are measured; the dollars are an estimate, not a bill. The evidence files are in [`deck/evidence/`](deck/evidence).

### Gallery

These are screenshots of [the offline mock-up](mockup/README.md), which is built from the real interface, on synthetic data.

<table>
<tr>
<td width="50%"><a href="mockup/previews/catalyst__overview.png"><img src="mockup/previews/catalyst__overview.png" alt="The Overview: what is waiting on a person, what Catalyst is doing and what it costs." width="100%"></a><br><b>Overview.</b> What is waiting on a person comes first, and every figure carries a provenance badge.</td>
<td width="50%"><a href="mockup/previews/catalyst__gates--teams-card.png"><img src="mockup/previews/catalyst__gates--teams-card.png" alt="The Gates panel with the preview of the Teams card an approver would receive." width="100%"></a><br><b>Gates.</b> The decision inbox, and the Teams card an approver would receive, labelled as a preview.</td>
</tr>
<tr>
<td width="50%"><a href="mockup/previews/catalyst__flux.png"><img src="mockup/previews/catalyst__flux.png" alt="The Flux panel: one shift, its specialists, the lifecycle and the live worker cards." width="100%"></a><br><b>Flux.</b> One shift: the engine, its specialist workers, their lifecycle and the receipt.</td>
<td width="50%"><a href="mockup/previews/catalyst__cost--workers-detail.png"><img src="mockup/previews/catalyst__cost--workers-detail.png" alt="The Cost panel with the specialist workers detail drawer open." width="100%"></a><br><b>Cost.</b> Priced from counted usage and a rate card, with the specialist workers in detail.</td>
</tr>
<tr>
<td width="50%"><a href="mockup/previews/catalyst__impact--unfolded.png"><img src="mockup/previews/catalyst__impact--unfolded.png" alt="The Impact panel with one figure unfolded into its gross value, haircut, net and cost to run." width="100%"></a><br><b>Impact.</b> One click unfolds the modelled value into its parts; the headline stays simple.</td>
<td width="50%"><a href="mockup/previews/catalyst__network.png"><img src="mockup/previews/catalyst__network.png" alt="The Starfield: the people, agents, gates, studies and sites around Catalyst." width="100%"></a><br><b>Network.</b> The Starfield, with a keyboard-operable list twin of the same map.</td>
</tr>
<tr>
<td width="50%"><a href="mockup/previews/page__avatar.png"><img src="mockup/previews/page__avatar.png" alt="The Azure avatar page with the recorded conversation in its transcript." width="100%"></a><br><b>Avatar.</b> The conversation streams as text beside the voice.</td>
<td width="50%"><a href="mockup/previews/page__avatar--accessible.png"><img src="mockup/previews/page__avatar--accessible.png" alt="The avatar page in accessible mode: the video stage is hidden and the conversation fills the page." width="100%"></a><br><b>Accessible mode.</b> The stage steps aside; the conversation fills the page.</td>
</tr>
</table>

## 5. Architecture on the Microsoft stack

![Catalyst Reference Architecture on Microsoft Azure: Study Operations and Mission Control, deterministic Flux engine, Sweden Central supervisor VNet and East US 2 ephemeral Python worker VNet, Cost Management, Agent 365 observability, Entra ID, and the 7-invariant Copy Gate.](docs/images/catalyst-reference-architecture.png)

*Interactive 4-slide editable diagram: [`docs/Catalyst-Reference-Architecture.pptx`](docs/Catalyst-Reference-Architecture.pptx) · [Markdown companion](docs/Catalyst-Reference-Architecture.md).*

The Reference Architecture above and the topology view at the top of this page show what runs where and what is real. In words, with the Microsoft service each part uses:

| Layer | Microsoft service | State |
|---|---|---|
| Mission Control and the API | Azure App Service (Basic B1 with Always On, Sweden Central), Node 22, Express | Live |
| The reasoning loop | Azure OpenAI tool calling inside the Microsoft 365 Agents SDK host | Live |
| The deterministic engine (Flux) | In-process; the portable core the Agent Factory generated | Live |
| Ephemeral specialists | Azure Container Apps Jobs, scaled from zero by KEDA from an Azure Queue; a Microsoft Agent Framework agent on `gpt-5-mini` through Microsoft Foundry | Live, synthetic data |
| The four stand-in systems | eTMF on Blob Storage; CTMS, EDC and the CTIS preparation calendar on Cosmos DB; private endpoints, managed identity | Live stand-ins, synthetic data |
| The other nine of thirteen systems | none | Fixtures |
| Voice and avatar | Azure AI Services Voice Live (`gpt-5`), Azure Speech avatar, and a D-ID presenter | Live service; a typed-input exchange with it was verified, a signed-in session with microphone and speakers was not run |
| Teams and calling | Azure Communication Services Call Automation, `gpt-realtime-mini`, Microsoft Graph, Azure Bot | A call into Teams connected on 22 Nov; card delivery to a real recipient not verified live |
| The AI teammate | The Agent 365 SDK 2.0 on a second host, `catalyst-a365` | Host live; creating the instance in Teams is an admin step |
| Identity | Microsoft Entra ID: sign-in, managed identities, the gateway's app roles | Live; managed identities and app roles proved, the sign-in redirect checked, a real signed-in session not on record |
| Operations | Application Insights, Log Analytics, audit events with correlation IDs | Live |
| Work IQ, Foundry IQ, Fabric IQ, Microsoft IQ tools | none | Simulated from the domain pack |

How one live shift flows (a person starts it; Flux picks the specialists; the gateway mints a task for each; KEDA starts a job per task; each reads the stand-ins with read-only tools and calls the model; Catalyst collects the results and attaches each draft to its pending gate) is drawn as a sequence in [`docs/architecture.md`](docs/architecture.md), together with the governance flow, the provenance labels and a table of the decisions and the alternatives that were rejected. The threat model is in [`docs/security-and-responsible-ai.md`](docs/security-and-responsible-ai.md).

## 6. Rubric alignment

The programme assesses 20 criteria in four sections for 100 points: **A** Technical Excellence (35), **B** Communication and Executive Presence (35), **C** Consultative and Stakeholder Skills (15) and **D** Thought Leadership Artifact (15). To graduate, the floors include: each section reaches 60% (A and B at least 21, C and D at least 9), no criterion scores 1, and the artifact is submitted. The programme participant rubric (`CAPSTONE-RUBRIC.md`, pinned in the archived private `Capstone-v2-Catalyst` repository at commit `68eb6d1` of 12 November 2026) is authoritative.

**This table maps evidence to criteria. It awards no points: only the assessors do.** Each row says what was built, where the evidence is, and the gap that remains. Section B and C criteria are assessed live; for them the repository holds the preparation, not the performance.

### A. Technical Excellence

| Criterion | What we built | Evidence | The gap, stated plainly |
|---|---|---|---|
| **A1** Architecture, modularity and scalability | A layered design with defined contracts: a portable engine, a supervisor, a gateway that mints a task contract, gated approvals. Workers scale from zero to ten on a queue. Failure domains are explicit: a site's scope bounds a failure, one failed worker is marked and the others used, and an unreachable gateway leaves a deterministic shift. | [architecture](docs/architecture.md); the worker plane's "How it fails" table in the [runbook](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/specialist-worker-plane.md); [`capstone.blueprint.json`](capstone.blueprint.json) | Scaling is argued from the mechanism (KEDA, a queue bounded at 40, at most 10 executions), not load-tested. Five synthetic sites, not 900. Two hosts on one Basic (B1) plan. |
| **A2** Trade-off reasoning and design patterns | A table of decisions with the alternative rejected and the price paid: code against a model for routing, ephemeral against always-on specialists, a gateway against direct access, an Entra token against a shared secret, a turn gate against letting the voice service answer. Patterns used on purpose: hub and spoke (the host dispatches tasks and collects the results), queue-based load levelling (an Azure Queue between the gateway and the workers, with KEDA scaling on its depth), an ephemeral worker, a gateway, a human gate bound to a digest, idempotent task IDs. | [architecture, "Decisions, and what was rejected"](docs/architecture.md#decisions-and-what-was-rejected); the interface's [component decisions](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/design/component-decisions.md) | The always-on comparison is modelled, not measured. There is no model-against-model contest in v3. |
| **A3** Security, compliance and responsible AI | A stated [threat model](docs/security-and-responsible-ai.md): Entra and managed identity, with no shared secret on the worker gateway (the host keeps one scheduled-job secret); read-only, site-scoped worker tools; the model cannot record an approval, and the email, Teams-message and calendar tools are denied (draft-only); approvals need the gate's named owner as well as the allow-list, the digest they saw and, wherever a signing secret applies, an unexpired card; one redaction path; a test that sweeps every route for anonymous and forged access; notification text treated as untrusted; evidence references required for every finding. | [security and responsible AI](docs/security-and-responsible-ai.md); the plane's [smoke test](deck/evidence/specialist-plane-smoke-2026-11-23-v3.json) (401 without a token, 422 for caller-supplied powers, no invented evidence) | The threat model is the team's own, not an independent review, and there was no penetration test. On 28 November the two ACS webhooks gained token authentication, and the model-callable live-contact tools (a Teams call to the sponsor-side colleague, Planner, Word, callbacks) were staged behind a gate (product commit `b824218`); the signed-in decision probe has not yet run on a deployed host. Nothing is claimed as GxP-validated, and no real data is used. |
| **A4** Implementation completeness | The five work streams run end to end under pressure, in the reference implementation and in the product with real specialist workers. In the product: gates with owners, clocks and escalation; cost and impact; the avatar conversation (exercised against the real Voice Live service with typed input); a call into Teams; and an Agent 365 host. Teams cards are built and unit-tested. `npm test` reports 69 passing here and 226 in the product (24 Nov 2026), and the live proofs are 31 of 31, 27 of 27 and 7 of 7 per host. | `npm test`; [`deck/evidence/`](deck/evidence); the [mock-up](mockup/README.md) | Four of the thirteen systems are live stand-ins and nine are fixtures. Delivery of a Teams card to a real recipient, a signed-in avatar session and Teams chat starting a shift were not verified live. FlightDeck on Dataverse is not connected, and the in-process scheduler is off by default. |
| **A5** Operations: observability, reliability, performance and cost | Application Insights and Log Analytics; audit events with correlation IDs; every tool call in Agent Mind; a Cost panel priced from counted usage; a health endpoint that reports degraded storage honestly. Task IDs are idempotent and workers are bounded (150 s, 3,000 output tokens, 8 tool calls). Measured: 48 to 107 s for five specialists. Priced at list rates from measured usage: **US$0.016 to US$0.018 a shift**. The Impact panel models value against the cost to run, labelled *Estimated*. | the [worker plane runbook](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/specialist-worker-plane.md); the Cost and Impact screens in the [mock-up](mockup/README.md) | No SLA, no billed cloud cost (billing was not queried) and no pilot KPI. Cold start adds 23 to 93 s, which suits a study shift and not a chat. |
| **A6** AI solution design and evaluation | A model per job: `gpt-5-mini` at low reasoning effort for bounded specialists, `gpt-5` through Voice Live for conversation, `gpt-realtime-mini` on calls. An evaluation harness with a negative control, a verdict that can say no, a check that every cited evidence reference was really read, and a dissent run kept in the evidence. Failure modes are documented. | the three [smoke runs](deck/evidence) and [live runs](deck/evidence); `npm run evaluate` for the engine's repeatability | No frozen, blinded evaluation set and no human adjudication. The model's verdict on one gate varies between runs, which is why the smoke asks for four of five rather than five of five. |
| **A7** Agentic autonomy and orchestration | A supervisor that selects capabilities from typed signals and creates and releases specialists: a routine site needs none, a pressure site needs several, a missing signal produces a hold rather than a guess. Each specialist checks Flux's note against live data (a verification step). Handoff to humans happens at gates with an owner, a clock and an escalation contact. Who may start workers is bounded. | the live host proof ([`catalyst-live-host-a365-managed-identity-2026-11-24.json`](deck/evidence/catalyst-live-host-a365-managed-identity-2026-11-24.json)): BE-01 pressure ran 5 workers, DE-01 missing 2, routine sites none | Autonomy is deliberately bounded: nothing decides clinically, the case's "L4 autonomous scheduling" is a reversible internal task, and the scheduler is off by default. |

### B. Communication and Executive Presence

| Criterion | What we built | Evidence | The gap, stated plainly |
|---|---|---|---|
| **B1** Narrative structure and argument | A story-led arc: the Monday morning, the problem and its scale, the stakes, the engine, the proof, the economics, then the ask (fund a Belgian shadow pilot and keep the human gates). | [`deck/Catalyst-Capstone-Live-Visual.md`](deck/Catalyst-Capstone-Live-Visual.md) and the [panel deck](deck/Catalyst-Capstone-Panel-Deck.md) | Assessed live. |
| **B2** Audience calibration and register | Six decks for distinct audiences and review paths (the judge walkthrough, the executive fallback, the live visual talk, the detailed take-away, the panel deck, and the demo back-up) plus a Q&A sheet organised by audience: executive and business, regulatory and risk, technical, and token economics. The avatar and its accessibility modes serve executives and people who use voice because of a disability. | [deck README](deck/README.md); [Q&A prep](deck/Catalyst-Capstone-QA-Prep.md) | Assessed live. |
| **B3** Demo and executive hook | The Monday-morning hook opens the talk. The two-minute demo route above, a 15-minute walk-through with the presenter's lines for the avatar and Teams, a Markdown fallback and an offline mock-up for when the network fails. | [section 4](#4-the-demo); [`deck/Catalyst-Capstone-Demo-Backup.md`](deck/Catalyst-Capstone-Demo-Backup.md) | The recovery is prepared, not rehearsed in front of a panel. |
| **B4** Q&A composure and depth under challenge | A prepared Q&A sheet that separates what is proved from what is assumed, with one-line answers to the hard questions and a section on what the live worker plane proves. | [`deck/Catalyst-Capstone-QA-Prep.md`](deck/Catalyst-Capstone-QA-Prep.md) | Assessed live. |
| **B5** Delivery craft - pace, presence and time discipline | Timing tags on the Live-Visual and Panel decks are generated from the speaker notes at 144 words a minute: the live business talk is 15:15 for a 20-minute slot, and the panel deck's first part is 23:00 if every note is read. The demo back-up's slide times are set as data, and its build stops unless they add up to exactly 15:00 (its notes are written at about 140 words a minute). | [deck README](deck/README.md) | The panel's actual slot was not confirmed, and delivery is assessed live. |
| **B6** Written communication: deck and capstone documentation | One idea per slide, full speaker notes, alt text on every picture and a Markdown copy of every deck. This README, an indexed set of documents, an architecture and a threat-model write-up, and a mock-up of the interface. A hand-run claims guard flags 13 known wrong phrasings in the decks' Markdown, the READMEs and the docs. | this README; [`docs/`](docs/README.md); [`deck/check-claims.js`](deck/check-claims.js) | The decks include detail slides that a panel can review as a take-away, so some carry more than a talk would. |
| **B7** Use of evidence and data storytelling | Claims carry numbers the audience can act on, each labelled synthetic, estimated, measured, target or sourced. The proof slide is drawn natively from the saved evidence file, not retyped. | the [proof evidence](deck/evidence); [architecture, "Provenance"](docs/architecture.md#provenance) | Where a number is a target or a model, the slide says so; the strongest claims are bounded to five synthetic sites. |

### C. Consultative and Stakeholder Skills

| Criterion | What we built | Evidence | The gap, stated plainly |
|---|---|---|---|
| **C1** Discovery and business framing | The value at stake (EUR 20 to 40 million per Phase III month, 120 trials, 900 sites), the success measures (site activation time, recruitment attainment, monitoring cost per patient, CTIS turnaround), the cost of inaction, and the discovery questions for a pilot. | [panel evidence](docs/panel-evidence.md) | The sponsor is fictional. There were no real stakeholder interviews, and the baselines are the case's, not measured. |
| **C2** Active listening and disagreement navigation | Prepared handling of the hard challenges, for example a sponsor who asks for automated submission: restate the speed goal, show the held draft, and agree how to measure preparation time without removing sign-off. | [Q&A prep](deck/Catalyst-Capstone-QA-Prep.md); [panel evidence](docs/panel-evidence.md) | Assessed live. |
| **C3** Influence and intellectual honesty | A recommendation that is defended and bounded (a supervised Belgian pilot, read-only first, stop if scope leaks or false authority appears). Risk is disclosed unprompted: the limitations below, the dissent run kept in the evidence, and a hand-run claims guard that exits non-zero on 13 known over-claims. | [section 8](#8-limitations-and-what-is-not-proved); [`deck/evidence/`](deck/evidence) | Assessed live. |

### D. Thought Leadership Artifact

The artifact for submission is a white paper, [*Governance Doesn't Copy*](thought-leadership/README.md): architecture guidance, grounded in Catalyst and this case, on giving agents autonomy under control for a regulated sponsor, and keeping that authority intact when an agent is reused on Azure, whether forked, generated, rebuilt from a blueprint, or rolled out to new hosts, studies and sites. It leads with the business case, then shows how Catalyst keeps autonomy under control and what it costs, and then the proof: Catalyst continues the author's earlier digital workers on a platform built from the Morgan ECIF Director blueprint. It traces that chassis back through the author's earlier builds (Morgan and the CorpGen SDK), draws on this repository's evidence, and recommends the copy test as a necessary exit criterion for the Belgian pilot recommended in [section 2](#2-purpose-and-the-case) and each stage after it. A curated snapshot of the CorpGen SDK is in [`corpgen-sdk/`](corpgen-sdk/PROVENANCE.md); the SDK is the author's own work and is not affiliated with, or endorsed by, the authors of the CorpGen paper or Microsoft Research. This repository still meets the rubric's reference-implementation definition ([Purpose](#2-purpose-and-the-case), [Architecture](#5-architecture-on-the-microsoft-stack), [Setup](#9-setup), [Limitations](#8-limitations-and-what-is-not-proved)), but the paper is the artifact.

| Criterion | What we built | Evidence | The gap, stated plainly |
|---|---|---|---|
| **D1** Substance and originality | A copy test for digital workers: seven invariants, each with a safety and a liveness probe, run against the destination build on its host before release, and placed in the exit criteria of each stage of the capstone's pilot, alongside clinical-quality sign-off. It rests on the author's own engagement evidence: the nine defects found when he built Catalyst from that blueprint in November, six of them inherited from the source, and his August 2026 audit of the builds it came from. It also rests on Flux, the author's Azure pattern, which pays for the work rather than for standing agents (on the 24 November live workday the three routine sites started no specialist) and keeps the test small, with measured usage, priced shifts and modelled costs at the case's scale; its runtime was the one part tested as a copy before Catalyst took it. | [the paper](thought-leadership/governance-doesnt-copy.md), Appendix A; [`thought-leadership/evidence/`](thought-leadership/evidence) | Some working records are not yet in version control (hashes are given). The probes that need a signed-in approver have run in the test harness and against a local instance, not on a deployed host, and Catalyst does not yet pass every cell of its own test: the four gaps that blocked release on 27 November were fixed and retested on 28 November, a final review of the fixed code then found seven more, now open, and the deployed signed-in probe is still to run. |
| **D2** Craft and publish-readiness | A business-led, structured and cited paper with evidence labels, five figures, a worksheet and templates, built to PDF and DOCX, with companion pieces for each channel. | [`thought-leadership/`](thought-leadership/README.md) | The review of IP, open-source release and publication rights has not been done, so nothing has been posted publicly. |
| **D3** Dissemination and reach | Publication path named in the paper: inside Microsoft first, once the intellectual-property review clears internal sharing (a recorded internal guild session and a copy in the internal architecture library), then, after release approval, a Tech Community post for the Azure Architecture Blog, a curated public repository and a LinkedIn article. The drafts are ready. | [submission pack](thought-leadership/submission/submission-pack.md) (D3 tracker and receipt log) | Nothing is published yet, so no reach is claimed. |

## 7. Beyond the rubric

These are things the rubric did not ask for, each with the criteria it supports and what is and is not proved.

### Accessibility, designed in and measured

The people the avatars serve include executives and people who use voice because of a disability, so accessibility was treated as a requirement, not a polish pass.

**The avatars.** The avatar pages (an Azure Speech avatar and a D-ID presenter) show a speaking face with the conversation streaming as text beside the voice, so a person can lip-read and read along. The voice prompt asks for short, plain answers (about 20 to 40 words, no lists, no tool names, the source named once); the replies measured after the change ran 32 to 76 words. *This is design intent for people who lip-read or are deaf or hard of hearing; it has not been tested with such users.*

**A mode for people who cannot or do not want to watch.** *Accessible mode* hides the video stage and gives the conversation the whole page. The status pill, the "Catalyst is working" overlay, the conversation and the activity log are marked up as ARIA live regions, which is how a page asks a screen reader to announce updates. The overlay is revealed by un-hiding it, a pattern some screen readers do not announce; the conversation and the activity log are present from page load. *No screen reader was run against any of it, and there are no audio tones: progress is marked up for a screen reader, not played.*

**Bigger text and stronger contrast, now real.** Large is 125% and Extra large 150% of the text people read on both avatar pages (the video stage's overlays grow a little less). In High contrast, which is black surfaces with white text and borders and bright state colours, the lowest contrast axe measures is 16.1:1, with no violation. The toggles say which is on, and the choice is remembered.

This one has a story worth telling. The settings existed, and a reading of the stylesheet looked right, but measured on the page they changed only the body font size: the conversation stayed 13 px and High contrast left the glass surfaces. That was found on 24 November 2026, fixed, deployed to both hosts (each serves the new rules at `/voice` and `/voice/did`), and put under a [64-check browser test](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/scripts/qa-panels/avatar-accessibility.cjs) at 1440, 1024 and 390 px that fails on the old pages (10 of 22 checks at 1440, as the fixing commit `05c0ae6` records, along with the 16.1:1). You can see both modes in the [mock-up](mockup/README.md), under *Avatar page and accessibility modes*.

**Mission Control itself** follows a WCAG 2.2 AA design language: 118 text, status and control-boundary contrast pairs computed in a test; axe-core in browser QA at three viewports; a command palette (`Ctrl/Cmd+K`) and `g` plus a letter for navigation; targets of at least 24 px; status never carried by colour alone; a Calm mode and `prefers-reduced-motion` support; `forced-colors` and `prefers-contrast` support; "No signal" instead of a false zero; tables with captions and sort state; and a list twin of the Starfield, a keyboard-operable listbox of the same map that is the default under reduced motion, in narrow windows and in forced colours. *Axe cannot measure about 5 to 10% of the text because of an ambient glow, as the product's own notes record; no user study was run.* The decks carry alt text on every picture.

**Supports:** A3 (responsible AI and inclusion), A4 (completeness), B2 (audience calibration), D1 (originality).

### Provenance and a claims guard

Every figure carries a label (synthetic, estimated, measured, target or sourced), a "Synthetic" chip is always on screen, and a fixture is never presented as live. A [guard](deck/check-claims.js), run by hand with `node deck/check-claims.js`, scans the decks' Markdown copies, the READMEs, the docs, the white paper with its companions, and the text read from each demo screenshot for 13 known phrasings the evidence has made untrue (for example that no system is live, that a shift's specialists are free, that a dollar figure was measured, or that anything is "patented"), and exits with an error on a hit. It is not part of `npm test` or the deck build, and it is a net for the wrongs already found, not a proof of consistency. In the product, tests fail on a dollar figure called measured. **Supports:** A3, A5, B7, C3.

### Governance by construction, and a security finding fixed

The model cannot approve, and a decision is bound to the digest of what the approver saw. A real hole (a forged identity header that could pass as a signed-in user on one host) was found by reading the guard and closed, and a route sweep that fails on any anonymous or forged-header access now guards against its return. **Supports:** A3, A7.

### Evidence over assertion

A negative control that must come back "not confirmed", a dissent run kept rather than discarded, a check that every cited evidence reference was really read, and a plane that must return to zero executions. **Supports:** A6, B7, C3.

### A design system chosen from researched alternatives

Components were picked one at a time from researched alternatives, each decision recorded, then reviewed together. A living style guide is part of the product (`/mission-control/styleguide`, included in the mock-up). **Supports:** A2, B6.

### Communication assets

Six decks tuned to different uses, each with a Markdown copy, full speaker notes and alt text; CGI visuals rendered in Blender and labelled illustrative; a demo back-up deck with the presenter's lines for the avatar and Teams; and a Q&A sheet. **Supports:** B1 to B6.

### An offline copy of Mission Control

The [mock-up](mockup/README.md) is built by snapshotting the real interface, not redrawing it, and is compared with the live pages it was taken from: the mean difference is under 2 of 255 on every screen. **Supports:** B3 (a fallback when the network fails), B6, D2.

### Teams, calling and Agent 365

Gate cards for Teams are built and unit-tested (a digest per action, and a submit bound to the Teams sender); delivery to a real recipient was not verified on the live host. Catalyst can place a call to the approver through Azure Communication Services (a live call connected on 22 November 2026; the words spoken are not on record), and a second host carries the Agent 365 AI-teammate path. **Supports:** A4, A7.

## 8. Limitations and what is not proved

- **Everything is synthetic.** Nine of the thirteen systems are fixtures and four are live stand-ins holding made-up data. No sponsor system, participant or real CTIS submission is touched. It is not a validated GxP system.
- **Scale is untested.** Five synthetic sites prove the handoff contract. Nothing was run at 900 sites and there is no load test.
- **Latency is real.** A five-specialist shift takes 48 to 107 s, mostly Azure starting workers from zero. That suits a study shift and not a chat.
- **Dollars are priced, never billed.** Azure billing was not queried. The always-on comparison (US$23.75 a day for five hosted agents) is modelled, and the crossover of about 1,300 shifts a day follows from that assumption. It is indicative, not a break-even: it charges the ephemeral side for tokens an always-on agent would also spend, and leaves out the warm gateway.
- **Evaluation is bounded.** There is no frozen, blinded evaluation set and no human adjudication. One gate's verdict varies between runs.
- **Some live paths were not exercised.** A signed-in avatar session with a microphone and speakers, the words heard on a Teams call, Teams chat starting a shift through the AI-teammate host, and Graph delivery to a real recipient were not run. Creating the Agent 365 instance in Teams is an admin step.
- **Accessibility was measured, not user-tested.** No screen reader was run, there are no audio cues, and the lip-reading benefit is design intent.
- **Security is a design-time analysis.** The two ACS webhooks and the live-contact tools were closed on 28 November (product commit `b824218`), but the signed-in decision probe has not run on a deployed host, there was no penetration test, and approvals use Entra identities, not qualified electronic signatures.
- **Operations are small.** Two hosts on one Basic (B1) plan with Always On in Sweden Central, reaching Cosmos DB through a private endpoint since 28 November (`/api/health` reports it), a worker plane in East US 2, and an in-process scheduler that is off by default.
- **The case's outcomes are targets.** Forty percent faster start-up, 75% recruitment attainment and 30% lower monitoring cost have not been achieved or measured here.
- **No real discovery and no dissemination.** The sponsor is fictional, no stakeholders were interviewed, and the repository is private and unpublished.

## 9. Setup

**The reference implementation** needs Node.js 20 or later. No install, model account, Azure subscription or patient data is required.

```powershell
npm test              # the runner reports 69 passing
npm run demo          # a Belgian site under pressure: open the printed mission-control.html
npm run routine       # the same core with no specialist required
npm run portfolio     # five synthetic sites, separate scopes, one study-level brief
npm run evaluate      # measured local repeatability, p50 and p95, human gates, role counts
npm run factory:check # optional: compare a fresh Factory generation with the bundled core (build corpgen-sdk first: cd corpgen-sdk; npm ci; npm run build)
npm run ledger:check  # optional: exercise Morgan's economics-v1 router on injected, synthetic outcomes
```

Each shift writes its own HTML Mission Control, Markdown executive brief and JSON evidence receipt under `receipts/`. The full notes, including the hosted showcase and the human-gate review, are in [`docs/reference-implementation.md`](docs/reference-implementation.md).

**The product** (the deployed Mission Control and the worker plane) is in [its own repository](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/tree/integrate); its README has the setup and the deployment steps. It needs an Azure OpenAI endpoint and `az login`; there is no API-key path.

**The offline mock-up** needs only a browser; see [`mockup/README.md`](mockup/README.md) to open or rebuild it.

**The decks** are built with `deck/` (see [`deck/README.md`](deck/README.md)), and `node deck/check-claims.js` runs the claims guard. **The architecture diagram** is regenerated with `node scripts/render-diagrams.cjs --png`. **The white paper's** PDF and DOCX are built with `thought-leadership/build/` (see [`thought-leadership/README.md`](thought-leadership/README.md)).

## 10. Repository map

| Path | What it holds |
|---|---|
| [`README.md`](README.md) | This page |
| [`docs/`](docs/README.md) | The architecture, the threat model, the rubric evidence index, the reference implementation notes, avatar and service-parity notes, and `images/` with the diagrams |
| [`mockup/`](mockup/README.md) | The offline Mission Control mock-up, its builder, previews and screen index |
| [`deck/`](deck/README.md) | Six decks and the Q&A sheet (PPTX and Markdown), their builders, the saved evidence, the demo and judge captures, and the visual assets |
| [`core/`](core/README.md), [`src/`](src), [`operator/`](operator) | The reference implementation: the portable Flux core the Agent Factory generated, the supervisor, portfolio, review, economics and evaluation modules, and the synthetic operator records |
| [`test/`](test) | The reference implementation's tests (`npm test` reports 69 passing) |
| [`public/`](public), [`teams/`](teams/README.md), [`deploy/`](deploy), [`Dockerfile`](Dockerfile) | The hosted showcase, its Teams tab package and its Container Apps deployment |
| [`scripts/`](scripts) | Checks, generators and the diagram renderer; `run-tests.cjs` is the test runner behind `npm test`, and `probe-decision-live.cjs` runs the white paper's signed-in decision probe (HTTPS only, against a named synthetic gate) |
| [`thought-leadership/`](thought-leadership/README.md) | The Section D artifact: the white paper *Governance Doesn't Copy* (Markdown, PDF and DOCX), its figures, evidence notes and the 27 November receipts, the dissemination drafts, the submission pack and the build |
| [`corpgen-sdk/`](corpgen-sdk/PROVENANCE.md) | A curated, redacted snapshot of the author's CorpGen SDK (the Agent Factory), with its provenance; `npm run factory:check` uses it to regenerate the core |
| [`capstone.blueprint.json`](capstone.blueprint.json) | The Agent Factory blueprint that generated the core |
| [`CapStone v3.code-workspace`](CapStone%20v3.code-workspace) | The VS Code workspace (it also opens the Morgan source and the Factory checkouts, which are not part of this repository) |

## 11. Credits and notices

- The **case** (Case Study 7) and the **rubric** belong to the Azure Master Architect programme. The sponsor, its sites and its people are fictional.
- The **portraits** are AI-generated, illustrative images of fictional people, not employees or directory identities. The **CGI visuals** in the decks are Blender renders, labelled illustrative.
- The mock-up embeds the **Geist** and **Geist Mono** fonts under the SIL Open Font License 1.1.
- The **D-ID** presenter is a third-party service. Microsoft services are used under the Diamond tenant's own subscription.
- This work was built with AI-assisted development (GitHub Copilot) under the author's direction. The README and the docs were then checked against the code and the saved evidence by a separate AI review, and the errors it found were corrected.
