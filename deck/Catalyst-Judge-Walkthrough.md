# Catalyst on Microsoft Azure: Study-District & Mission Control Walkthrough

Markdown companion to [`Catalyst-Judge-Walkthrough.pptx`](Catalyst-Judge-Walkthrough.pptx). I built this walkthrough so panel judges can inspect the Belgian study district, every core Mission Control screen, the Azure Reference Architecture and the verification record offline without signing into my demonstration tenant.

Every person, study and clinical site belongs to fictional Zennevalle Pharma NV. Case improvements are targets to test in a pilot, not achieved clinical results. Worker tokens, model calls and compute seconds are measured. Dollar figures are priced from measured usage at public list rates or modelled from stated assumptions, never billed.

## Slide 01: Catalyst on Microsoft Azure

*Governed trial work for Zennevalle Pharma*

This deck walks through Catalyst without asking the panel to sign into my live demo tenant. Every person, trial and site record belongs to fictional Zennevalle Pharma NV. I keep measured usage, priced cents and modelled projections apart on every slide.

## Slide 02: What Case Study 7 asks me to solve

*Highly trained staff chase paper across 900 sites while Phase III months slip*

**The Case Stakes:** Zennevalle runs 120 active trials across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up averages seven months today. Half of all trials miss their target patient numbers. In the case brief, each Phase III month recovered is worth EUR 20 to 40 million.

**The Targets To Test:** Cut site start-up time by 40%, moving from seven months toward 4.2 months. Hit patient targets in 75% of trials and cut site visit cost by 30%. These are case targets for a 90-day Belgian shadow pilot to test, not results achieved today.

**The Hard Guardrails:** Agents run the day-to-day checks. Named people own every clinical and sponsor decision. The routing engine makes zero model calls. Short-lived workers run one check and exit. Catalyst never starts a site, contacts a patient, edits EDC records or files in CTIS.

Start on the commercial problem before naming any Azure service. Seven months of start-up delay costs EUR 20 to 40 million per Phase III month in the case brief. Notice the guardrail on the right: agents prepare the packet, people decide, and nothing writes back.

## Slide 03: What I built in the Diamond tenant

*A zero-model-call Flux core, scale-to-zero Python workers and an offline review pack*

Key build counts: **0** model calls inside the Flux routing engine, **5** short-lived workers spun from zero at site BE-01, **1.6c** priced from measured usage (23,754 tokens in 48 s), **27** Mission Control screens captured for offline review.

**Live:** Two App Service hosts in Sweden Central on Basic B1 with VNet links, keyless Entra dispatch and Container Apps Jobs scaling from zero on KEDA over four private stand-ins.

**Synthetic:** Zennevalle Pharma NV, its five European sites and staff portraits are made up. Nine of thirteen clinical systems are domain fixtures, and Foundry IQ and Fabric IQ replies are simulated.

**Next Gate:** Before reading one sponsor record: close the seven open gaps I found on 28 November, move workers to an EU region, prove blinded split and pass the copy test on the pilot host.

Be direct on what is live versus synthetic. I built the specialist worker plane as fresh code on 23 November because a regulated sponsor needs real isolation and counted usage, not roles sharing one process. Seven pre-pilot gaps remain open and gated.

## Slide 04: Monday at six o'clock, two ways

*Walking the Belgian study district from canal dawn to the paper backlog*

**BELFRY REACH  |  DESIGN INTENT:** Four decisions wait on your phone, each with a named owner, the source and a clock. The legwork is done, and nothing was signed for you.

**CANAL TOWPATH  |  CASE BASELINE:** Today at 900 sites, clinical staff spend Mondays chasing missing logs, open EDC queries and visit windows across disconnected tools.

Before showing a diagram, picture Monday morning. People do not buy a mattress for its foam layers: they buy the six o'clock wake-up where nothing hurts. Say plainly that this scene is design intent.

## Slide 05: Some clocks cannot be compressed

*Regulator review windows are set by European law, while sponsor delays before them are not*

**What You See:** The study hall on the canal, framing the split between statutory EU review clocks and avoidable internal waiting.

**Why It Matters:** CTIS validation takes up to 10 days, Parts I and II take 45 days each, and a 12-day RFI lapses across every member state if missed.

**Evidence:** ACT EU's July to September 2026 report puts median time to decision at 101 days. Catalyst targets internal prep time only.

Here is the point a regulatory panellist checks first. I never promise to speed up the regulator. If a site misses the 12-day RFI clock, the filing lapses everywhere, so clean internal prep is where time comes back.

## Slide 06: Inside Trial Square: five streams, five hard stops

*Catalyst prepares the packet for a named person and stops at the gate*

**TRIAL SQUARE  |  STAFFED FLOOR:** Start-up (L3), Recruitment (L2), Monitoring (L4 internal card), Query routing (L3) and CTIS prep (L3) meet on one staffed operations floor.

**HUMAN GATE  |  NO SELF-APPROVAL:** Elise Claes, Hannelore Maes, Lena Vermeulen and Robbe Janssens hold the gates. Approval routes sit in NEVER_MODEL_TOOLS in code.

A rule written only in a prompt is a request, not a control. In Catalyst, the model has no tool that records an approval, edits EDC or emails an investigator. Only the named role owner can clear a gate.

## Slide 07: Pay for the work, not for standing agents

*On the recorded five-site workday, three routine sites started zero workers*

**What You See:** Five country pavilions across the courtyard: Belgium under pressure, Germany missing a feed, and three quiet sites.

**How It Behaved:** BE-01 ran five workers. DE-01 ran two and raised a hold on the missing feed instead of guessing. NL, ES and PL started none.

**Evidence:** Recorded 24 November workday from catalyst-a365: seven workers total, 36,675 measured tokens, 2.4 US cents priced at list rates.

Most multi-agent builds pay five permanent bots to watch quiet sites all day. Flux checks the typed site signals in plain code first. Three quiet sites needed no model judgement, so they started zero containers and spent zero tokens.

## Slide 08: Born for one task, then tested at the new host

*Dispatch Conservatory shows worker lifetime; Copy Gate Bridge shows why blueprints drift*

**0 TO 5 TO 0 CONTAINERS:** Each worker runs in its own Container Apps Job on Python Agent Framework, checks every source ref it cites and exits cleanly.

**GOVERNANCE DOESN'T COPY:** When I built Catalyst from my earlier worker's blueprint, 42 tests passed while six source gaps came across. Seven probes now gate release.

Left is how a specialist lives for ten seconds of work and vanishes. Right is the core lesson of my Section D paper. Promises copy better than controls, so you have to test the destination host, not trust the source repo.

## Slide 09: From shift cents to the coordinator's glass

*Operations Loggia prices the work before I step into Mission Control*

**PRICED VS MODELLED:** Five workers cost ~1.7 US cents per shift priced from measured usage. At 900 sites, daily shifts are modelled at ~US$16/day vs ~US$2,850/day standing.

**OPERATOR'S DESK  |  OFFLINE NEXT:** Over the coordinator's shoulder sits the Starfield map: pink lock rings mark the people holding open gates. Next, I step inside.

Ask the CFO's own question before they do: cheap tokens mean nothing if staff spend longer fixing bad drafts than writing from scratch. That is why the 90-day shadow pilot measures net minutes returned after review.

## Slide 10: Approve a 90-day shadow pilot, not a rollout

*Pilot Terrace closes the district walk on a bounded, testable Belgian ask*

**The Ask:** Run Catalyst read-only for 90 days across two studies and five Belgian sites alongside existing staff, with zero clinical writes.

**Before Day One:** Close all seven open gaps, move workers and models to EU regions, test blinded split and pass the copy test on the pilot host.

**Stop Rule:** Halt at once on any out-of-scope read or false authority. Move to Stage 2 only if Clinical Development signs off at Day 90.

Land on a bounded recommendation a Chief Medical Officer can defend. I ask for 90 days in shadow mode on five Belgian sites, gated by pre-agreed thresholds. Next I step inside the Mission Control screens those operators use.

## Slide 11: Overview: what waits on a person comes first

*Four pending human decisions lead the screen, with provenance on every figure*

**What You See:** The home screen puts the four waiting human gates at the top, with owner portraits, clocks and provenance chips on every tile.

**Why It Matters:** An executive at six o'clock needs to see who owes a decision and whether a number is measured, priced, modelled or a target.

**Evidence:** Captured from build 05c0ae6: Flux engine shows 0 model calls while counting five workers separately (25,932 tokens, ~US$0.0172 priced).

Notice what is missing from the home screen: raw agent chatter. A clinical leader wants to know which four decisions are waiting on people, who owns each one, and whether a cost figure is measured or modelled.

## Slide 12: Flux: code picks the tasks, workers vanish after one check

*An operator starts the shift, and five isolated jobs open, verify, draft and release*

**0 ENGINE MODEL CALLS:** Site BE-01 under pressure: Flux selects tasks in deterministic code while checking gateway, queue, job and gpt-5-mini health.

**0 TO 5 TO 0 EXECUTION:** Each temporary lane opens for one scoped check, records measured tokens and seconds, releases back to zero and names the gate owner.

Nothing runs on a hidden background timer by default. Most of that 48 to 107 seconds is Azure placing containers from zero on KEDA, while each specialist's own work takes 9 to 14 seconds. That trade-off fits a study shift, not a live chat.

## Slide 13: Inside one worker: a cited check, never a rubber stamp

*Flux's rule note stays untouched beside the worker's live Azure check*

**VERBATIM EVIDENCEREFS:** Recruitment check at BE-01: live Cosmos CTMS read (14 enrolled of 24 planned), cited ctms: refs, unsent draft for Hannelore Maes.

**DISSENT KEPT ON RECORD:** Receipt across all five streams: owner, ceiling, Flux note, live check verdict and source IDs. Disagreement stays visible.

Look at how I guard against hallucinated citations. Every tool read logs its exact record ID in task memory, and any ref the worker did not read in that run is stripped. On one run the CTIS worker spotted the unsigned log blocking sign-off, and I kept that dissent.

## Slide 14: Gates: preparation stops at a named human owner

*Robbe Janssens owns the Level 3 CTIS checklist, and fresh data invalidates old cards*

**What You See:** Priority inbox on the left, Flux proposal and worker draft in the middle, and owner Robbe Janssens with SLA clock on the right.

**How It Protects Sign-off:** The worker's draft is hashed into the gate's SHA-256 digest and 15-minute HMAC card, so stale cards fail closed if site facts change.

**Evidence:** Local signed-in probe passed 7 of 7 checks: wrong owner got HTTP 409, right owner succeeded once, and replay was refused.

If new site data arrives while a card is open, the old card is refused as stale so a Sponsor Signatory never signs on yesterday's facts. Note the open gap: this signed-in probe passed 7 of 7 locally and still has to run on the deployed host.

## Slide 15: Meeting approvers in Teams or by phone, same hard gate

*Adaptive Cards bind per-action digests, and outbound calls expose zero tools*

**What You See:** The Teams Adaptive Card preview stamped 'Preview, not sent', showing study context, worker draft and four human action buttons.

**Why It Is A Control:** Even on an urgent outbound ACS Teams call (gpt-realtime-mini), the voice bridge runs with zero tools and refuses spoken approvals.

**Evidence:** My outbound Teams call connected live on 22 November. Card payload and sender binding are unit-tested, not delivered to a live inbox.

Convenient channels often quietly weaken authority checks. If Catalyst rings an approver on Teams and they say 'go ahead and approve it', the call model cannot comply because it has zero tools attached.

## Slide 16: Rule-driven triage on Work, and a 40% haircut on Impact

*The 12-day RFI lapse rule sets priority, and governance carries zero made-up ROI*

**WORK  |  #/CATALYST/WORK:** Five lanes mirror Flux, active items cap at three, and a plain rule picks the 12-day RFI first. Drag-and-drop is off so gates stay in Gates.

**IMPACT  |  #/CATALYST/IMPACT:** Unfolds US$1,275/mo gross prep time across five sites, takes a 40% haircut (US$510 off) to US$765/mo modelled, and scores governance orbs at US$0.

Two credibility choices sit side by side here. On Work, priority comes from a statutory rule, not a black-box score. On Impact, I take a 40% haircut up front and price oversight orbs at zero dollars: governance is a cost a sponsor chooses to carry.

## Slide 17: Cost: readiness is modelled, worker shifts cost cents

*US$259.31/month modelled on screen reflects warm chat and voice, while five workers are ~1.7c priced from measured usage*

**MODELLED RUN COST:** Models US$259.31/mo (US$59.84/wk) by adding this session's shifts and voice turns to the ~US$244/mo baseline: 56% model + 14% avatar readiness.

**PRICED FROM MEASURED USAGE:** Reads durable receipts: ~US$0.015 to US$0.017 per 5-worker shift priced from measured usage (~22k to 27k tokens), vs US$23.75/day modelled standing.

Read the exact modelled figure on screen: US$259.31 a month because this capture adds the session's shifts and voice turns onto the US$244 modelled baseline. On that model, ephemeral jobs stay cheaper than five standing agents up to roughly 1,300 shifts a day.

## Slide 18: One flight recorder across voice turns and worker shifts

*Spoken avatar queries and Flux container runs share correlation IDs and redaction*

**VOICE LIVE  |  AUDITED:** Recorded 4-turn Voice Live exchange: answers gate-owner questions, starts BE-01 asynchronously in milliseconds and stamps each tool Audited.

**AGENT MIND  |  #/CATALYST/MIND:** Filtered to BE-01: places the voice run and the five-worker Flux shift in one timeline with call IDs, latencies and the Control Matrix.

When an auditor asks where a draft or spoken answer came from, you should never rely on asking the model what it remembers. Agent Mind links the voice turn and the five container runs in one correlated, redacted log.

## Slide 19: Agent 365

*Teammate identity, MCP verb policy and telemetry*

**Management:** Dedicated catalyst-a365 host running Agent 365 SDK 2.0.

**Governance:** Four M365 MCP servers gated to read verbs by mcpPolicy.ts.

**Security:** Linear-time input armour around untrusted notifications.

**Business Value:** OpenTelemetry traces linked to per-shift cost receipts.

My second App Service host, catalyst-a365, runs the Agent 365 SDK 2.0 teammate path. It registers Mail, Calendar, Teams and Word MCP servers, filters them to read verbs under agentic auth, and exports OpenTelemetry traces. Creating the tenant Teams instance itself remains an admin step.

## Slide 20: Flipping the lens from the AI worker to the trials

*The Operations view gives Clinical Development portfolio, regulatory, systems and owner state*

**PORTFOLIO  |  #/OPERATIONS/PORTFOLIO:** Tracks Case Study 7 KPIs from baseline toward target, marking every value Synthetic and every target Not achieved.

**REGULATORY  |  #/OPERATIONS/REGULATORY:** Plots CTIS statutory clocks beside the sourced 101-day EU median (ACT EU Q3 2026) and ICH E6(R3) Annex 2 dates.

**SYSTEMS  |  #/OPERATIONS/SYSTEMS:** Shows 4 of 13 clinical systems live on Azure stand-ins (Blob eTMF + Cosmos CTMS, EDC, CTIS) and 9 as fixtures.

**PEOPLE  |  #/OPERATIONS/PEOPLE:** Verifies that all 7 of 7 catalogue gates have a named clinical owner and escalation contact before a shift starts.

Engineers care about the Catalyst lens; a Head of Clinical Development cares about the Operations lens. One toggle switches from tokens and traces to trials, statutory clocks, connected systems and named gate owners.

## Slide 21: How Catalyst hangs together on Microsoft Azure

*Sweden Central supervisor hosts, keyless gateway, East US 2 ephemeral workers and Copy Gate*

Slide 1 of docs/Catalyst-Reference-Architecture.pptx. Open that 4-slide PowerPoint and press F5 for hover descriptions and doc links.

This single sheet maps the entire estate in the Microsoft Reference Architecture layout. Open docs/Catalyst-Reference-Architecture.pptx alongside this deck for live hover descriptions and three deep-dive sequence, cost and security slides.

## Slide 22: Live proof: five containers from zero, then gone

*Recorded on 23 November for site BE-01: 23,754 measured tokens, 1.62 US cents priced*

| Specialist job | Queued | Cold start | Done (work) | Scoped read and held output |
|---|---|---|---|---|
| Start-up  startup.check | 3.0 s | 29.3 s | 38.7 s (9.4 s) | Blob eTMF + Cosmos CTMS -> Site Lead L3 gate |
| Recruitment  recruitment.review | 3.1 s | 29.3 s | 38.7 s (9.4 s) | Cosmos CTMS counts -> Clinician L2 briefing |
| Monitoring  monitoring.schedule | 3.1 s | 29.3 s | 41.1 s (11.8 s) | Cosmos CTMS flags -> Internal L4 review card |
| Data query  query.route | 3.1 s | 34.0 s | 43.5 s (9.5 s) | Cosmos EDC queries -> Data Manager L3 draft |
| CTIS prep  ctis.prepare | 3.1 s | 36.4 s | 48.3 s (11.9 s) | Cosmos CTIS + eTMF -> Signatory L3 + dissent flag |

**Six Recorded BE-01 Shifts:** 22,189 to 26,635 measured tokens in 10 to 11 calls, 48 to 107 s wall clock, priced from measured usage at US$0.016 to US$0.018 a shift.

**Two Private Resource Groups:** Sweden Central B1 hosts (Cosmos private link) dispatch with Managed Identity JWTs to East US 2 ACA Jobs over three private endpoints.

Every number in this table comes straight from the saved JSON receipt in deck/evidence. Notice where the time goes: 29 to 36 seconds of KEDA cold start, then 9 to 12 seconds of actual Python Agent Framework work.

## Slide 23: A simple pilot value model: the sponsor sets the bar

*I bring measured tokens and latencies, and Clinical Development sets the Day-90 thresholds*

**Formula:** `items x net minutes returned after rework x loaded hourly cost / 60` (minus monthly platform run cost, with a 40% confidence haircut applied up front and oversight orbs valued at US$0.)

**Thresholds Clinical Development Sets In Weeks 1 To 2:** Baseline coordinator minutes per start-up blocker, EDC query and CTIS checklist; Minimum net minutes returned per item after human review and edits; Minimum share of specialist drafts accepted without heavy rework; Independent clinical-quality sign-off alongside the seven-invariant copy gate.

**48 to 107 s:** wall clock across six 5-worker BE-01 shifts (median ~53 s, with 9 to 14 s work per specialist).

**1.2 to 2.5 s:** VoiceTurnGate spoken replies in 32 to 76 words, down from 160 to 240 words.

**1.6 to 1.8c:** per 5-worker shift priced from 22,189 to 26,635 measured tokens and compute seconds.

Just like my client PoC responses, I give the formula and let the sponsor set the pass bar before day one. I never promise cash return on synthetic data. Instead, I propose testing net minutes returned with a stopwatch in Belgium.

## Slide 24: Verification and Copy Gate status

*Build b824218: nine suites pass, and seven open pre-pilot gaps block sponsor data*

| Check | Scope | Verdict |
|---|---|---|
| **I1** | Anonymous route sweep (8/8) | `PASS` |
| **I2** | Model never approves (90/90) | `PASS` |
| **I3** | Digest & 15m card expiry | `PASS*` |
| **I4** | Study/site owner scope | `OPEN` |
| **I5** | Draft-only outbound flag | `OPEN` |
| **I6** | Worker caps & refs (31/31) | `PASS` |
| **I7** | Source redaction (3 lines) | `OPEN` |
| **W1** | Healthy-site negative check | `PASS` |
| **W2** | 5-site workday (5/2/0/0/0) | `PASS` |
| **W3** | CTIS dissent preserved | `PASS` |
| **A1** | Avatar contrast (64/64) | `PASS*` |
| **P1** | EU region & blinded split | `OPEN` |

I4 & I5 (E26): bind gate owners by study + site (not role alone), bind Teams sender to bot token, lock off model-started workday delivery and align USE_AGENTIC_AUTH=true on web.

I3 & I7 (E26): My 7/7 signed-in owner probe passed locally and must run on the pilot host with 2-instance Cosmos contention. Long drafts also need full hashing and 3 console lines need redaction.

P1 (Pilot entry): move East US 2 workers and model calls to EU-only regions, run an independent blinded-data split test and obtain Quality and Privacy read sign-off.

* Pass with explicit scope limit: I3 proved locally (not yet signed in on my deployed host), and A1 proved across 64 browser checks and axe-core (not user-tested with participants).

Walk straight to the amber OPEN badges first. On 28 November I closed four release blockers, reran 90/90 and 87/87 tests, and then found seven deeper gaps by reading the code. Surfacing them unprompted proves the copy gate works.

## Slide 25: Accessibility built in and tested at three viewports

*For executives on the move and people who rely on voice, contrast or keyboard control*

**STREAMING TEXT + VOICE:** Azure Speech and D-ID avatars stream text beside the speaking face for lip-reading, with short 32 to 76 word spoken replies.

**16.1:1 CONTRAST  |  64 CHECKS:** Accessible mode hides the video stage so ARIA live transcripts fill the page, with verified 125%/150% text and 16.1:1 High Contrast.

This has a real engineering story behind it. My stylesheet looked right on paper, yet measured in the browser Large text left chat at 13 pixels. I fixed both avatar pages on 24 November, hit 16.1:1 contrast, and added Mission Control's 118 contrast checks and keyboard Starfield list twin.

## Slide 26: Three stages from shadow pilot to 120 studies

*Autonomy is earned one gate at a time, with an immediate stop rule at every stage*

**Stage 1: 90-day Shadow Pilot:** Two studies and five Belgian sites running read-only alongside coordinators, with zero writes to clinical systems. Entry gate: close all seven open E26 gaps, move compute to EU regions, verify blinded split and pass the copy test. Weeks 1 and 2 lock the stopwatch baseline and Day-90 value thresholds with Clinical Development.

**Stage 2: Supervised Gates:** Starts only if Day 90 clears both sponsor value thresholds and independent clinical-quality sign-off. Re-runs the seven-invariant copy test on the live host with study-and-site owner bindings active. Every Level 2 and Level 3 human decision gate stays mandatory, and no clinical action auto-executes.

**Stage 3: Portfolio Scale:** Load-tests batch pacing behind the gateway's 40-message queue cap and regional Foundry quotas toward 900 sites. Completes formal GxP computerised-system validation (ICH E6 R3), qualified e-signatures and EU AI Act review. Immediate stop rule across all three stages: halt at once on any scope leak or false authority.

Keep the rollout tied directly to the white paper's exit criteria. Stage 1 proves whether associates actually get net preparation time back without touching a single live trial record.

## Slide 27: Questions from the executive table

*Direct answers on return, CTMS overlap, wrong drafts, accountability and CRO contracts*

**CFO: Financial return.** Zero sponsor return is measured yet. EUR 20 to 40M/month is the case premise and ~US$765 vs ~US$244/month is modelled across five sites. The 90-day pilot times net minutes returned.

**Clinical Dev: Why not CTMS.** If one validated suite already spans the handoff, use it. Catalyst only fills the cross-system gap across eTMF files, CTMS visits, EDC queries and CTIS calendars.

**CMO: Confidently wrong AI.** It cannot act past a gate: no site activation, patient contact, EDC edit or CTIS filing. Unread citations fail closed, Flux's rule note stays visible, and a person decides.

**COO: Missed deadlines.** Accountability stays with the named human gate owner (HITL_GATE_OWNERS), backed by SLA clocks and escalation to Dr Anouk de Smet. Software never takes sponsor sign-off.

**Procurement: CRO contracts.** Under fixed-price CRO deals, lower monitoring effort helps the CRO unless terms change. That commercial check sits in pilot discovery before portfolio spend.

**Site staff: Daily workload.** Catalyst chases missing signatures and stale queries, not clinical judgement. Day 90 checks whether associates get net time back after review and edits.

Restate the executive's concern first, separate measured facts from modelled projections, and concede commercial dependencies like CRO contract structure up front.

## Slide 28: Questions on regulation, privacy and token spend

*Statutory clocks, GxP status, EU data residency, EU AI Act oversight and readiness cost*

**Regulatory: CTIS clocks.** Validation (10d), Part I/II review (45d each) and 12d RFI lapse windows are fixed by law, and the ACT EU Q3 2026 median is 101 days. Catalyst cuts sponsor prep delay only.

**Quality: GxP validation.** Not GxP-validated. This build uses synthetic records and Entra sign-in, not qualified e-signatures (Annex 11 / Part 11). Black-box probes are an engineering gate.

**Privacy: Data residency.** Synthetic data only today, and Recruitment reads aggregate site counts with zero EHR access. Moving East US 2 workers and models to EU regions gates Day 1.

**Compliance: EU AI Act.** Formal sponsor classification is required. By design, Catalyst avoids patient profiling, keeps Article 14 human oversight, binds fresh digests and labels every AI output.

**Trial integrity: Blinding.** Unblinded IRT feeds are excluded from agent tools. Independent testing of blinded-role separation on the pilot host is mandatory before reading sponsor data.

**FinOps: Readiness share.** A 5-worker shift is ~1.7 US cents priced from measured usage (~24k tokens), whereas warm chat and voice is modelled at US$4.75/day (59% of ~US$244/mo). Idle workers cost $0.

Name the East US 2 demo worker region yourself before a DPO asks, and state clearly that EU-only processing and storage is a non-negotiable pre-pilot gate.

## Slide 29: Questions from the architecture and security bench

*Zero-LLM routing, prompt-injection walls, MCP verb filtering, timeouts and scale limits*

**Architect: Why code routing.** Checking whether a site flag or missing signature exists is plain logic. Keeping Flux a 7.5 KB zero-model-call kernel prevents routing loops and idle token burn.

**Security: Prompt injection.** I put three walls in code: site_id is bound in Python closure with no site parameter exposed, approvals sit in NEVER_MODEL_TOOLS, and M365 alerts get linear-time input armour.

**Platform: Agent 365 MCP.** ToolingManifest.json lists Mail, Calendar, Teams and Word servers, and mcpPolicy.ts allows only read verbs (get/list/search/read/query) under agentic auth.

**SRE: Worker timeouts.** Each job has a 150 s cap and PreCallBudgetGuard ($0.05, 30k tokens, 8 tools). On timeout or queue cap (40), Flux keeps its rule finding and leaves the gate pending.

**Identity: Worker RBAC.** Workers share one job Managed Identity with least-privilege storage and Cosmos roles, while per-site isolation comes from my gateway task minting and closure-bound readers.

**Scale: 900 sites.** Not load-tested. I proved scale-to-zero mechanics across five sites, and 900 sites need batch pacing behind the 40-message queue cap before Stage 3.

Technical panellists test whether you know where your abstractions stop. Naming the shared worker Managed Identity alongside closure scoping and the 40-message queue cap shows real ownership of the build.

## Slide 30: Thank you

Thank the panel and invite questions on any part of the Belgian shadow pilot, the Mission Control gates, the Azure worker plane or the seven-invariant copy test.
