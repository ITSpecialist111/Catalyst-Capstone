# Catalyst: Panel Judge Walkthrough (Belgian Study District, Mission Control, Reference Architecture & Backups)

Markdown companion to [`Catalyst-Judge-Walkthrough.pptx`](Catalyst-Judge-Walkthrough.pptx). Designed so panel judges can review the entire Catalyst (Case Study 7) experience offline without signing into the live demonstration tenant.

*All sponsor data (fictional Zennevalle Pharma NV), sites, portraits, and clinical records are synthetic. Case improvements are targets, not achieved clinical results. Worker tokens, model calls, and compute seconds are measured; dollar figures are priced from measured usage at public list rates or modelled from stated assumptions, never billed.*

## Slide 01: Catalyst: Autonomous Study Supervision Under Human Control

*Cover & Review Guide*

- **PART I · SLIDES 02 TO 12 (Belgian Study-District Walkthrough):** Eleven camera stops from a fictional Belgian canal at 06:00 through the staffed trial centre, five study pavilions, dispatch conservatory, and operator laptop to the CMO pilot mandate.
- **PART II · SLIDES 13 TO 21 (Catalyst Mission Control Screens):** Captured screens from the working product with plain-English captions showing what operators and human gate owners look at, how SHA-256 digests bind drafts, and where AI stops.
- **PART III · SLIDES 22 TO 23 (Reference Architecture & Live Proof):** Full Microsoft-style Reference Architecture mapping Flux (0 model calls), Python Agent Framework workers, Cost Management, Agent 365 observability, Entra ID, and measured runs.
- **PART IV · SLIDES 24 TO 29 (Rollout, Q&A, Accessibility & Ledger):** Three-stage Belgian pilot roadmap with the 7-invariant Copy Gate, executive/regulatory/technical Q&A cards, WCAG 2.2 AA & avatar accessibility modes, and our full disclosure ledger.

**Screen / Visual Caption:** Four-part judge review pack covering the Belgian study-district walkthrough, Mission Control screens, Reference Architecture, and Q&A backups.

**Explanation & Speaker Notes**

This deck provides panel judges with a complete offline review path alongside the gated Section D white-paper website and the repository source.

## Slide 02: Four human decisions wait before breakfast.

*STOP 01 OF 11 · BELFRY REACH (BELGIAN CANAL AT DAWN)*

- **Scene Lead:** At 06:00 on Monday, instead of chasing loose ends across disconnected trackers, a clinical operations lead sees four prepared decisions at Belgian site BE-01, each with a named owner, source evidence, and a service clock.
- Catalyst spots the missing delegation-log signature, drafts the staff recruitment note, prepares the query clarification, and assembles the CTIS checklist.
- Nothing was signed, nothing was transmitted to a regulator, and no patient was contacted.
- The ask up front: approve a 90-day read-only shadow pilot in Belgium, not access to live clinical decisions today.
- **Key Figure (4):** Pending human gates at BE-01 (Synthetic · Recorded)
- **Key Figure (90 days):** Proposed read-only Belgian shadow pilot (CMO mandate)

**Screen / Visual Caption:** Belfry Reach: dawn over a fictional Belgian canal city linking the quay to the trial campus across the tram bridge.

**Explanation & Speaker Notes**

Open on the human outcome before naming any Azure service. Six o'clock is an illustrative scene of design intent: in the recorded synthetic shift at BE-01, one person starts the shift and four decisions wait for named humans.

## Slide 03: The activation file is there. The signature is not.

*STOP 02 OF 11 · LOCKKEEPER'S QUAY (MONDAY HANDOFF)*

- **Scene Lead:** Descending to the canal quay exposes a classic start-up failure: version two of the delegation log sits in the electronic trial file, yet it is unsigned.
- A naive checklist that marks "delegation log uploaded" gives the morning shift the wrong answer.
- Catalyst's Start-up Specialist (L3) verifies version and signature status in the eTMF stand-in and routes a specific clarification draft to Site Lead Elise Claes.
- Hard boundary: Catalyst flags the blocker; it cannot open or activate the trial site.
- **Key Figure (Draft v2):** Unsigned delegation log caught in eTMF stand-in
- **Key Figure (Site Lead):** Owns the missing-signature follow-up (Elise Claes)

**Screen / Visual Caption:** Lockkeeper's Quay: walking along the canal towpath toward the tram bridge, examining one concrete site-activation blocker.

**Explanation & Speaker Notes**

An unsigned draft proves someone prepared a document, not that anyone authorised it. That single unsigned log later prevents the CTIS specialist from confirming amendment readiness.

## Slide 04: Seven months to open a site across 900 locations.

*STOP 03 OF 11 · TRAM BRIDGE (SCALE & COMMERCIAL STAKES)*

- **Scene Lead:** Case Study 7 spans 120 concurrent trials and 900 European sites across Belgium, the Netherlands, Germany, Spain, and Poland, where every critical-path Phase III month is valued at EUR 20 to 40 million.
- Case baselines: 7-month average site start-up, 50% of trials missing recruitment targets, and calendar-driven monitoring.
- Statutory EU CTR clocks are fixed by law (10d validation, 45d Part I/II, 12d RFI deadline; 101-day ACT EU Q3 2026 median).
- Cutting start-up 40% (7.0 to 4.2 months, a target) means recovering 2.8 months purely inside controllable sponsor preparation.
- **Key Figure (120 / 900):** Concurrent trials & European sites (Case Source · E15)
- **Key Figure (101 days):** ACT EU Q3 2026 submission-to-decision median (Sourced)

**Screen / Visual Caption:** Tram Bridge: crossing from the town quay toward the staffed clinical study centre while separating sponsor prep time from statutory review.

**Explanation & Speaker Notes**

Never promise to compress regulator assessment time. Distinguish site readiness from moving the whole Phase III programme critical path.

## Slide 05: Would extending the existing clinical tracker be enough?

*STOP 04 OF 11 · MARKET SQUARE (CONSULTATIVE DISCOVERY)*

- **Scene Lead:** Before introducing an agentic layer, test the simpler option: if one validated CTMS already joins the source document, owner, and next action, use it.
- Clinical research associates do not want another isolated inbox to check every morning.
- Catalyst earns its place only where handoffs span separate systems: eTMF documents, CTMS visits, EDC queries, and CTIS calendars.
- Pilot discipline: measure request-to-ready time and human gate wait against the site team's existing handover baseline.
- **Key Figure (4 systems):** Cross-checked per shift (eTMF, CTMS, EDC, CTIS view)
- **Key Figure (Weeks 1 to 2):** Agree baseline & denominators with Clinical Ops first

**Screen / Visual Caption:** Market Square: passing the Belgian town gables on the approach to the clinic while weighing simpler non-AI alternatives.

**Explanation & Speaker Notes**

Rubric C1 and A2 reward conceding where native vendor workflows suffice and positioning Catalyst strictly for the cross-system coordination gap.

## Slide 06: Agents own continuous coordination. Humans own the decision.

*STOP 05 OF 11 · LANTERN VESTIBULE (THE AUTHORITY SEAM)*

- **Scene Lead:** At the staffed study-centre counter, work delegates forward while accountability stays anchored with named clinical roles under ICH E6(R3) Good Clinical Practice.
- Four of five Case Study 7 streams stop at a human gate: Site Lead, Site Clinician, Data Manager, and Sponsor Signatory.
- Only Risk-Based Monitoring (L4) acts alone, strictly limited to placing a reversible remote-review task on the internal board.
- When a review SLA expires, the gate nudges and escalates; silence never triggers automatic sign-off.
- **Key Figure (4 of 5):** Workstreams stop at a named human approval gate
- **Key Figure (1 stream):** Reversible internal monitoring task (zero external booking)

**Screen / Visual Caption:** Lantern Vestibule: the staffed study-centre counter where prepared drafts wait for accountable clinical reviewers.

**Explanation & Speaker Notes**

An assistant in chat acts for the person typing; a workflow supervisor crossing teams cannot borrow chat-user authority and must enforce explicit role gates.

## Slide 07: Five sites in the workday. Only two needed cloud specialists.

*STOP 06 OF 11 · FIVE COURTS (SELECTIVE WORKER ALLOCATION)*

- **Scene Lead:** Behind the clinic, five study pavilions represent the recorded 24 November five-site workday run on the deployed Agent 365 host under managed identity.
- Deterministic Flux rules evaluated all five sites with zero model calls before requesting any compute.
- Pressure site BE-01 started 5 specialist workers; incomplete-data site DE-01 started 2 (holding missing recruitment data); routine sites NL-01, ES-01, and PL-01 started 0 workers.
- All 7 ephemeral containers delivered grounded findings using 36,675 tokens in 47s wall-clock time, then scaled back to zero.
- **Key Figure (5 + 2 + 0):** Workers launched across BE-01, DE-01 & 3 routine sites (Measured · E25)
- **Key Figure (0 calls):** Model calls made by the deterministic Flux selector

**Screen / Visual Caption:** Five Courts: five study pavilions around the courtyard illustrating selective specialist dispatch across heterogeneous site states.

**Explanation & Speaker Notes**

The five pavilions illustrate the five EU sites in the recorded receipt (E25), not physical proximity. Routine sites spend zero specialist tokens.

## Slide 08: The specialist container ends. Its cited evidence stays.

*STOP 07 OF 11 · DISPATCH CONSERVATORY (TASK LIFETIME & DISSENT)*

- **Scene Lead:** Inside the glass dispatch hall, each task runs in a fresh Python Microsoft Agent Framework container on gpt-5-mini, reads one site's stand-ins, writes its create-only receipt, and terminates.
- Measured scale-from-zero start took 23 to 93 seconds across six runs, followed by 10 to 14 seconds of reasoning: suited to study shifts, not live chat.
- Healthy-site negative control (NL-01): given a false pressure note, workers returned "not-confirmed" 2 of 2 times.
- Retained dissent run: the CTIS worker refused to confirm readiness at BE-01 because the delegation log remained unsigned.
- **Key Figure (1 task):** Lifetime of each ephemeral Container Apps Job execution
- **Key Figure (48 to 107 s):** Dispatch-to-last-result across 6 measured 5-worker shifts

**Screen / Visual Caption:** Dispatch Conservatory: task lamps go dark once a worker exits, while the supervisor station retains the cited receipt beside the closed gate.

**Explanation & Speaker Notes**

Surfacing disagreement between a deterministic flag and a live document check is the core reason to run bounded model-backed specialists.

## Slide 09: 42 inherited tests passed while anyone in the tenant could approve.

*STOP 08 OF 11 · SEAL ARCADE (WHY GOVERNANCE DOESN'T COPY)*

- **Scene Lead:** Two brick portals mark the lesson of our Section D white paper: features, prompts, and UI promises copy cleanly from a blueprint, while host-bound authority controls silently drop.
- On 28 November (commit b824218), we bound gates to named owners, added 15-minute HMAC cards, verified call-back tokens, and moved both hosts onto VNet-integrated Basic B1.
- Verified receipts: 7/7 local owner/digest probe, 8/8 anonymous smokes on both deployed hosts, 90/90 host governance, and 87/87 worker tests.
- Candid disclosure: 7 open code-review gaps (E26) and a signed-in live-host probe remain gated before any pilot touches sponsor data.
- **Key Figure (7/7 · 8/8):** Local owner probe & deployed anonymous host smokes (Measured)
- **Key Figure (7 open gaps):** Disclosed in White Paper §6 & gated before pilot (Observed · E26)

**Screen / Visual Caption:** Seal Arcade: two verification portals contrasting local decision-owner proof against deployed host boundary checks.

**Explanation & Speaker Notes**

A destination host that refuses everyone fails the Copy Test too: every invariant requires both an invalid path refused and a rightful owner action succeeding once.

## Slide 10: At 2.4 cents for five sites, associate time decides the case.

*STOP 09 OF 11 · OPERATIONS LOGGIA (TOKEN & STAFF ECONOMICS)*

- **Scene Lead:** Overlooking the study courts from the operations gallery puts token spend in executive proportion: specialist compute and tokens cost pennies, so net staff time returned after review is the real test.
- Five-site workday (7 workers, 36,675 tokens): 2.4 US cents priced from measured usage; single 5-worker pressure shifts averaged ~1.7 US cents.
- Five-site monthly pilot model: ~US$244/mo run cost (59% chat/voice readiness) vs ~US$765/mo preparation value after a 40% confidence haircut (break-even ~70 items/mo).
- 900-site scale illustration (Modelled): ~US$16/day for daily ephemeral shifts vs ~US$2,850/day for 600 standing hosted agents.
- **Key Figure (2.4c / ~1.7c):** 5-site workday & 5-worker shift (Priced from measured usage)
- **Key Figure (~US$244 / mo):** Modelled 5-site pilot run cost (59% readiness; not billed)

**Screen / Visual Caption:** Operations Loggia: approaching the open operations window while comparing priced worker cents against modelled monthly readiness.

**Explanation & Speaker Notes**

Ask the CFO's own question first: if reviewing and correcting drafts consumes the minutes saved, cheap tokens will not save the business case. The 90-day pilot measures net time returned.

## Slide 11: Over the operator's shoulder: Catalyst's Starfield on the glass.

*STOP 10 OF 11 · OPERATOR'S DESK (HANDOFF TO MISSION CONTROL)*

- **Scene Lead:** Crossing through the open office window brings the camera onto the operator's laptop displaying Catalyst Mission Control's Network / Starfield map of people, studies, sites, and open human gates.
- Pink lock rings highlight the exact named clinical owners holding open decisions, visualising human accountability rather than hidden model weights.
- In live delivery, clicking the laptop opens Mission Control; for offline panel review, Slides 13 to 21 walk every Mission Control screen directly.
- Every action on screen remains read-only preparation until an authenticated gate owner records a decision.
- **Key Figure (4 owners):** Locked pink rings marking active human gate holders
- **Key Figure (Slides 13-21):** Complete offline walkthrough of Mission Control next

**Screen / Visual Caption:** Operator's Desk: looking over the study coordinator's shoulder into Catalyst Mission Control before stepping inside the screens.

**Explanation & Speaker Notes**

This stop bridges the Belgian town narrative directly into the Mission Control interface screens in Part II without requiring judges to sign into the live host.

## Slide 12: Approve a 90-day Belgian shadow pilot. Not a 900-site rollout.

*STOP 11 OF 11 · PILOT TERRACE (THE CMO'S CONDITIONAL MANDATE)*

- **Scene Lead:** Back on the rooftop terrace overlooking the belfry and river, the journey closes on a bounded, evidence-gated mandate for the Head of Clinical Development and Chief Medical Officer.
- Scope: 90 days, read-only shadow alongside two studies across five Belgian sites, with zero writes to validated clinical systems.
- Before reading sponsor record one: close the 7 open gaps, confirm EU-only processing & blinded separation, bind study/site gate owners, agree baseline & value thresholds, and pass an independent Copy Test on the pilot host.
- Immediate stop rule: halt on any scope leakage or false authority; advance at Day 90 only with clinical-quality sign-off.
- **Key Figure (2 studies · 5 sites):** Bounded 90-day read-only Belgian shadow pilot scope
- **Key Figure (Day-90 Gate):** Independent Copy Test + clinical-quality sign-off + value thresholds

**Screen / Visual Caption:** Pilot Terrace: rooftop view across the Belgian river city, framing the conditional entry and exit gates for Clinical Development.

**Explanation & Speaker Notes**

Close Part I on the exact governance contract from Table 5 of Governance Doesn't Copy, then step into Part II to inspect the Mission Control screens.

## Slide 13: Overview: what waits on a human comes first, and every figure carries a badge.

*MISSION CONTROL · SCREEN 01 OF 09 · OVERVIEW (#/catalyst/overview)*

- **1 · HUMAN OVERSIGHT FIRST (Waiting on You Hero Card):** Leads with the 4 pending human decisions (1 Level 3 regulatory sign-off and 3 Level 2 operational reviews), showing owner portraits and SLA clocks with zero auto-approvals.
- **2 · PROVENANCE BY DESIGN (Explicit Badges on Every Number):** Every metric wears a Synthetic, Estimated, Measured, Target, or Sourced badge so an executive never mistakes a fixture or projection for an audited result.
- **3 · ENGINE VS WORKERS (0 Engine Calls · Measured Workers):** The Flux engine tile reads 0 model calls by construction, while counting the 5 ephemeral workers separately (25,932 tokens, ~US$0.0172 priced from measured usage).

**Screen / Visual Caption:** Catalyst Mission Control Overview (recorded synthetic session, build 05c0ae6): headline strip, Waiting-on-you hero card, weekly cost & modelled value tiles, 0-call engine tile, and 4/13 live stand-in indicator.

**Explanation & Speaker Notes**

Overview is designed for a clinical operations leader at 06:00: instead of raw agent logs, it puts the four waiting human decisions front and centre and labels the provenance of every figure.

## Slide 14: Flux panel: a person starts the shift, and temporary specialists release back to zero.

*MISSION CONTROL · SCREEN 02 OF 09 · FLUX RUN & LIFECYCLE (#/catalyst/flux)*

- **A · Flux Shift Control & Worker-Plane Status:** Selects site BE-01 (Pressure). Shows the deterministic Flux engine making 0 model calls while probing the live Azure worker gateway, queue, Container Apps Job, and gpt-5-mini deployment.
- **B · Shift Lifecycle (Open -> Verify -> Draft -> Release):** Replays each temporary lane opening for a single scoped check, recording measured tokens, seconds, and priced cents before releasing back to 0 running containers and naming who owns the next gate.
- **Why it matters:** Routing is deterministic code (0 LLM calls), while reasoning runs in isolated Azure Container Apps Jobs that vanish the moment their task completes.

**Screen / Visual Caption:** A · Flux Shift Control & Worker-Plane Status alongside B · Shift Lifecycle (Open -> Verify -> Draft -> Release)

**Explanation & Speaker Notes**

Across six recorded 5-worker shifts for BE-01, wall-clock time was 48 to 107 seconds (23 to 93 seconds of KEDA container placement from zero plus 10 to 14 seconds of reasoning per specialist).

## Slide 15: Inside one specialist: Flux's rule note beside a cited, non-rubber-stamp check.

*MISSION CONTROL · SCREEN 03 OF 09 · SPECIALIST GROUNDING & RECEIPT BOARD*

- **A · One Specialist's Work (Recruitment Review at BE-01):** Left: Flux's untouched deterministic note. Right: live Cosmos DB CTMS check (14 enrolled vs 24 planned), verbatim ctms: evidenceRefs read, unsent staff draft for Hannelore Maes, and 4,065 measured tokens ($0.0027 priced).
- **B · The Five-Stream Shift Receipt Board:** Aligns all five Case Study 7 streams with their autonomy ceiling, named human owner (Elise, Hannelore, Lena, Robbe), Flux finding, live check verdict, and exact source records.
- **Why it matters:** Workers cannot overwrite Flux's baseline or fabricate citations. When the CTIS worker spotted the unsigned delegation log blocking sign-off, Catalyst surfaced the contradiction.

**Screen / Visual Caption:** A · One Specialist's Work (Recruitment Review at BE-01) alongside B · The Five-Stream Shift Receipt Board

**Explanation & Speaker Notes**

Every tool read registers its evidenceRef in task memory; any cited reference not actually read during that run is stripped, and an ungrounded finding fails closed.

## Slide 16: Gates: what the human in the loop sees, and why only they can decide.

*MISSION CONTROL · SCREEN 04 OF 09 · GATES INBOX & DECISION CARD (#/catalyst/gates)*

- **1 · PRIORITY INBOX (Sorted by Risk & Clock):** Lists every pending human gate across the study, placing Level 3 regulatory sign-offs first and indicating where a grounded specialist draft is attached.
- **2 · SHA-256 DIGEST BINDING (Stale Cards Are Refused):** The specialist's draft is hashed into the gate's SHA-256 content digest and 15-minute HMAC card: if new site evidence arrives, clicking an older card fails closed as stale.
- **3 · NAMED ACCOUNTABILITY (Owner, Clock & Escalation):** Names Sponsor Signatory Robbe Janssens (HITL_GATE_OWNERS), tracks the 3-day window, and escalates overdue items to Dr Anouk de Smet without ever auto-approving.

**Screen / Visual Caption:** Gates panel with the Level 3 CTIS substantial-modification checklist open for BE-01: priority inbox on the left, proposal + specialist draft in the centre, and named owner Robbe Janssens + escalation Dr Anouk de Smet on the right.

**Explanation & Speaker Notes**

Gates enforces the core governance rule: preparation is not permission. Approval tools sit in NEVER_MODEL_TOOLS, and non-owners receive HTTP 409 ("not this gate's owner").

## Slide 17: Meeting approvers in Microsoft Teams or by phone without loosening the gate.

*MISSION CONTROL · SCREEN 05 OF 09 · TEAMS CARD PREVIEW & ZERO-TOOL CALLING*

- **1 · SAFE PREVIEW MODE (Explicitly Stamped "Preview, Not Sent"):** Operators and judges can inspect the exact Adaptive Card payload an approver receives in Microsoft Teams without transmitting external messages.
- **2 · DIGEST-BOUND ACTIONS (Four Human Buttons Only):** Approve, Approve with edits, Decline, and Cancel carry per-action SHA-256 digests; the language model has zero tool path to invoke them.
- **3 · ZERO-TOOL PHONE BRIDGE (Spoken "Approve It" Is Refused):** When Catalyst places an outbound ACS Teams call (gpt-realtime-mini), the bridge runs audio-only with zero tools: asking it to approve on the call is refused.

**Screen / Visual Caption:** Gates Teams Adaptive Card preview (stamped "Preview, not sent"): shows study/site context, recipient, executive sponsor, grounded specialist draft, measured worker footprint, and digest-bound human action buttons.

**Explanation & Speaker Notes**

Same Catalyst, same gates across every human surface: a convenient channel never downgrades the authority check.

## Slide 18: Rule-picked 12-day RFI priority on Work, and a 40% haircut on modelled Impact.

*MISSION CONTROL · SCREEN 06 OF 09 · WORK BOARD & IMPACT WATERFALL*

- **A · Work Board (#/catalyst/work):** Five lanes mirror Flux, active items cap at 3, and Next Best Action is chosen by a rule (the 12-day statutory RFI deadline first). Drag-and-drop is disabled so decisions stay in Gates.
- **B · Impact Waterfall Unfolded (#/catalyst/impact):** Unfolds US$1,275/mo gross preparation time across 5 sites, applies an immediate 40% confidence haircut (-US$510) to US$765/mo modelled value, and assigns hatched governance orbs US$0 value.
- **Why it matters:** Neither operational triage nor business-case value relies on black-box optimism; governance is treated as a cost we choose to carry, never inflated ROI.

**Screen / Visual Caption:** A · Work Board (#/catalyst/work) alongside B · Impact Waterfall Unfolded (#/catalyst/impact)

**Explanation & Speaker Notes**

Break-even on modelled run cost (~US$244/mo) requires roughly 70 site work items a month (32% of the projected 218 five-site items) after the 40% haircut.

## Slide 19: Cost panel: readiness is modelled, and specialist shifts are priced in cents.

*MISSION CONTROL · SCREEN 07 OF 09 · COST MANAGEMENT & WORKER USAGE*

- **A · Platform Run-Cost Model (#/catalyst/cost):** Displays US$259.31/mo (US$59.84/wk), adding this session's counted shifts and voice turns onto the ~US$244/mo idle baseline: 56% model inference + 14% avatar readiness vs cents for workers.
- **B · Specialist Workers Usage & Always-On Comparison:** Reads durable usage from the worker plane: ~US$0.015 to US$0.017 per 5-worker shift priced from ~22k-27k measured tokens, contrasted against a modelled US$23.75/day for 5 standing agents.
- **Why it matters:** Ephemeral Container Apps Jobs remain cheaper than five standing hosted agents up to roughly 1,300 shifts per day, trading a ~28s median cold start for near-zero idle specialist spend.

**Screen / Visual Caption:** A · Platform Run-Cost Model (#/catalyst/cost) alongside B · Specialist Workers Usage & Always-On Comparison

**Explanation & Speaker Notes**

All dollar figures are priced from measured tokens and compute seconds at public list rates or modelled from stated assumptions, never presented as an Azure invoice.

## Slide 20: Audited voice tool calls and one chronological flight recorder across surfaces.

*MISSION CONTROL · SCREEN 08 OF 09 · VOICE RAIL & AGENT MIND FLIGHT RECORDER*

- **A · Voice & Avatar Audited Tool Rail (#/catalyst/voice):** Recorded 4-turn Voice Live exchange: answers gate-owner queries, starts a live BE-01 shift asynchronously in milliseconds so voice never stalls, and stamps every tool call Audited.
- **B · Agent Mind Flight Recorder (#/catalyst/mind):** Filtered to BE-01: unifies the voice conversation run and the 5-worker Flux shift in chronological order with call IDs and latencies, above the self-scored Capability Control Matrix.
- **Why it matters:** When an auditor or clinical quality lead asks where a number or draft came from, the answer is a correlated call ID and redacted source record, never a model recollection.

**Screen / Visual Caption:** A · Voice & Avatar Audited Tool Rail (#/catalyst/voice) alongside B · Agent Mind Flight Recorder (#/catalyst/mind)

**Explanation & Speaker Notes**

The Voice panel also displays an explicit transparency table distinguishing live Voice Live / Speech services from simulated Foundry IQ and Fabric IQ domain-pack answers.

## Slide 21: Flipping the lens: from supervising the AI worker to supervising the trials.

*MISSION CONTROL · SCREEN 09 OF 09 · OPERATIONS LENS (#/operations/*)*

- **Portfolio (#/operations/portfolio):** Tracks Case Study 7 KPIs from baseline toward target, labelling every current value Synthetic and every target Not achieved.
- **Regulatory (#/operations/regulatory):** Draws CTIS clocks as ribbons alongside the sourced 101-day EU median (ACT EU Q3 2026) and the ICH E6(R3) Annex 2 timeline.
- **Systems Landscape (#/operations/systems):** Shows 4 of 13 clinical systems running as live Azure stand-ins (Blob eTMF + Cosmos CTMS, EDC, CTIS) and 9 as synthetic fixtures.
- **People & Gate Directory (#/operations/people):** Confirms 7 of 7 catalogue gates have a named clinical owner and escalation contact before any shift runs.

**Screen / Visual Caption:** 2x2 sponsor view of Operations lens: Portfolio, Regulatory, Systems, and People.

**Explanation & Speaker Notes**

Separates AI telemetry (Catalyst lens) from clinical trial supervision (Operations lens).

## Slide 22: Catalyst Reference Architecture: Flux, Worker Plane, Cost Management, Agent 365 & Entra ID

*PART III · ARCHITECTURE · MICROSOFT REFERENCE ARCHITECTURE LAYOUT*

- **Mission Control & Gates:** Sponsor Gate Owners (L2/L3), Executive Governance, SHA-256 digest-bound approvals, Agent Mind flight recorder, and 5 Case Study 7 streams.
- **Flux Engine & Worker Plane:** 0-call deterministic selector -> keyless Entra JWT (`Catalyst.Dispatch`) -> `catalyst-flux-gateway` -> Storage Queue + KEDA -> Python 3.12 Microsoft Agent Framework jobs -> 4 Private-Link clinical stand-ins.
- **Agent 365, MCP, Cost & Copy Gate:** 4 Agent 365 MCP servers with `mcpPolicy.ts` read-verb filter, `PreCallBudgetGuard`, and the 7-invariant bidirectional Copy Test (`docs/Catalyst-Reference-Architecture.pptx`).

**Screen / Visual Caption:** Complete Catalyst Reference Architecture diagram (interactive source in docs/Catalyst-Reference-Architecture.pptx).

**Explanation & Speaker Notes**

Shows how every Capstone component and Azure service connects across Sweden Central and East US 2 with zero shared secrets.

## Slide 23: Five ephemeral containers from zero: 23,754 measured tokens, 1.62 US cents priced.

*PART III · LIVE WORKER-PLANE PROOF (RECORDED 23 NOV 2026 · SITE BE-01)*

- **0 -> 5 -> 0 CONTAINERS (Zero Idle Specialist Compute):** Across 6 live BE-01 shifts: 22,189 to 26,635 measured tokens in 10 to 11 calls, priced at US$0.016 to US$0.018 per shift. Plane returned to 0 running executions every time.
- **TWO AZURE RESOURCE GROUPS (Private Data Plane + B1 VNet):** Sweden Central supervisor hosts (Basic B1, VNet + Cosmos PE) dispatch via keyless Entra JWT to East US 2 ACA workers reading Blob & Cosmos across 3 private endpoints.
- **VERIFIED SMOKE RECEIPTS (31/31 Plane · 27/27 Host · 7/7 Day):** Saved JSON receipts in deck/evidence/ verify token/role refusals, closure site scoping, citation membership, healthy-site negative control, and 5-site managed-identity dispatch.

**Screen / Visual Caption:** Measured 5-specialist execution timeline from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json.

**Explanation & Speaker Notes**

Proves real container isolation, measured token usage, and automatic teardown to zero.

## Slide 24: Earn autonomy in three stages, gated by the 7-invariant Copy Test.

*BACKUP SLIDE 01 OF 06 · ROLLOUT ROADMAP & GOVERNANCE COPY GATE*

- **STAGE 1 · DAYS 1 TO 90 · Read-Only Shadow Pilot (Belgium):** Scope: 2 studies, 5 Belgian sites, read-only alongside clinical staff; zero changes to validated systems. Before Record 1: fix & retest the 7 open gaps (E26), verify EU-only processing & blinded separation, secure Quality/Privacy scope sign-off, and pass the independent Copy Test on the pilot host. Weeks 1-2: lock baseline denominators & two Day-90 value thresholds.
- **STAGE 2 · POST DAY-90 GO · Supervised Human Gates:** Entry Gate: Head of Clinical Dev recommendation + CMO approval on both value thresholds (net prep time returned & draft acceptance without rework) + independent clinical-quality sign-off. Copy Gate Re-Run: bind sponsor gate owners by study and site, and prove rightful owner single-use decisions + non-owner refusals on the live host. All L2/L3 human gates remain mandatory.
- **STAGE 3 · PORTFOLIO EXPANSION · Scaling Toward 120 Studies / 900 Sites:** Load & Pacing Gate: load-test batch pacing behind the gateway's 40-message queue cap and Foundry regional token quotas. Formal Validation: complete GxP computerised-system validation (ICH E6 R3), qualified electronic signature integration, and EU AI Act classification. Every new study, host, or domain runs the Copy Gate in CI/release.
- **Immediate Stop Rule Across Every Stage: Halt immediately on any scope leakage (reading outside approved study/site scope) or false authority (any non-owner decision or unbacked approval claim).**

**Screen / Visual Caption:** Three-stage Belgian pilot-to-portfolio roadmap with Copy Test entry/exit gates.

**Explanation & Speaker Notes**

Aligns the deck roadmap directly with Table 5 of the Section D white paper.

## Slide 25: Questions from the executive side: value, alternatives, accountability, and staff.

*BACKUP SLIDE 02 OF 06 · EXECUTIVE, COMMERCIAL & STAKEHOLDER Q&A*

- **CFO ("What financial return did you measure?"):** Zero sponsor return has been measured yet. EUR 20 to 40M per Phase III month is the case premise, and ~US$765/mo (after a 40% haircut) vs ~US$244/mo run cost is a 5-site model. The 90-day shadow pilot measures net associate minutes returned after review and rework.
- **Clinical Dev ("Why not buy a workflow module inside our CTMS?"):** If one validated suite already spans the handoff and shows source-linked owner readiness, use it. Catalyst is proposed only for the cross-system gap across eTMF files, CTMS visits, EDC queries, and CTIS preparation calendars.
- **CMO ("What happens when a specialist is confidently wrong?"):** It cannot execute past a gate: no site activation, no EHR access, no participant contact, no EDC edits, and no CTIS filing. Unread citations fail closed, Flux's rule note stays untouched beside the worker's check, and a named human decides.
- **COO ("Who is accountable when a deadline slips?"):** The named human gate owner (mapped via HITL_GATE_OWNERS), backed by SLA clocks and escalation to clinical leadership. Catalyst prepares the packet; sponsor accountability under ICH E6(R3) never transfers to software.
- **Operations ("Does CRO contracting change the monitoring business case?"):** Yes. Under fixed-price CRO contracts, reduced monitoring effort benefits the CRO unless contract terms change. That commercial dependency is why we recommend discovery and a 5-site shadow pilot before portfolio funding.
- **Site Staff ("How does this affect clinical research associates?"):** It targets repetitive document and query chasing rather than clinical judgement. Whether associates actually get net time back once review and corrections are counted is tested directly against the pilot's pre-agreed threshold.

**Screen / Visual Caption:** Structured panel Q&A backup grid.

**Explanation & Speaker Notes**

Restate the questioner's concern first, separate measured facts from modelled assumptions, and concede commercial or statutory limits cleanly.

## Slide 26: Regulation, statutory clocks, EU AI Act posture, and data boundaries.

*BACKUP SLIDE 03 OF 06 · REGULATORY, DATA PRIVACY & TOKEN COST Q&A*

- **Regulatory ("Does Catalyst shorten CTIS regulatory approval clocks?"):** No. Validation (up to 10 days), Part I/II assessment (45 days each), and the 12-day RFI lapse window are statutory; the ACT EU Q3 2026 median was 101 days. Catalyst targets avoidable sponsor preparation delay before submission and during 12-day RFIs.
- **Quality / GCP ("Is Catalyst a GxP-validated clinical system?"):** No. This build runs on synthetic data and Entra sign-in, not qualified electronic signatures (EU Annex 11 / 21 CFR Part 11). Passing black-box governance probes is an engineering entry gate, not GxP validation.
- **Privacy / DPO ("Where does data live, and how is patient privacy protected?"):** The demo uses synthetic data only, and Recruitment (L2) reads aggregate site counts with zero EHR or patient data. Because our demo worker plane runs in East US 2, moving workers and model processing to EU-only regions is a mandatory pre-pilot gate.
- **Compliance ("How does this align with the EU AI Act?"):** Each use case requires formal sponsor classification. By construction, Catalyst avoids participant profiling, keeps humans in the decision loop (Article 14 oversight), binds approvals to fresh digests to counter automation bias, and labels every AI output.
- **Trial Integrity ("How do you prevent unblinded data leakage?"):** Unblinded IRT/randomisation systems are excluded from agent bindings. Before reading any sponsor record, independent testing of blinded-role separation on the pilot host is a non-negotiable entry condition.
- **FinOps ("Why is 59% of the monthly pilot cost readiness rather than tokens?"):** A 5-worker shift uses ~24,000 measured tokens (~1.7 US cents priced), whereas keeping conversational chat and voice responsive all day carries a modelled US$4.75/day baseline. Ephemeral jobs eliminate idle specialist cost.

**Screen / Visual Caption:** Structured panel Q&A backup grid.

**Explanation & Speaker Notes**

Keep the Q3 2026 ACT EU 101-day median citation exact, and state the East US 2 -> EU residency migration requirement proactively.

## Slide 27: Determinism, container isolation, MCP verb governance, and portfolio scale.

*BACKUP SLIDE 04 OF 06 · TECHNICAL ARCHITECTURE & SECURITY Q&A*

- **Chief Architect ("Why not use an LLM router or agent graph framework to route specialists?"):** Checking whether a site flag or missing-signature state exists is deterministic logic. Keeping Flux as a 7.5 KB zero-model-call kernel eliminates hallucinated routing loops and idle router token burn.
- **Security ("How do you stop prompt injection from reading another site or approving?"):** Three layers: (1) worker tools bind site_id in Python closure at mint time with no site argument in the tool schema; (2) approval tools sit in NEVER_MODEL_TOOLS; (3) inbound M365 notifications are wrapped in linear-time neutralised delimiters on a read-only allowlist.
- **Platform Lead ("How are Agent 365 MCP servers prevented from sending emails?"):** ToolingManifest.json registers Mail, Calendar, Teams, and Word MCP servers, and mcpPolicy.ts strips server prefixes to allow only read verbs (get/list/search/read/query) under USE_AGENTIC_AUTH=true, failing closed on write or unknown verbs.
- **Cloud Ops ("What happens when a specialist worker times out or Foundry throttles?"):** Each job has a 150s cap and PreCallBudgetGuard. On timeout or gateway backpressure (queue cap 40), Flux retains its deterministic finding, marks the live check unavailable, and leaves the human gate safely pending.
- **Identity Lead ("Do specialists have separate Azure Managed Identities per site?"):** No, and we state that plainly: workers share one job managed identity with least-privilege storage/Cosmos RBAC, while per-site isolation is enforced by gateway task minting and closure-bound readers.
- **SRE ("Is 900-site portfolio scale proven by this build?"):** No. Scale-to-zero mechanics are built and measured across 5 synthetic sites, but 900 sites require batch pacing behind the 40-message queue limit and formal load testing prior to Stage 3.

**Screen / Visual Caption:** Structured panel Q&A backup grid.

**Explanation & Speaker Notes**

Technical panellists test whether you know where your abstractions end: naming shared worker MI + closure scoping and the 40-message queue cap demonstrates deep ownership.

## Slide 28: Accessibility built in and browser-tested across avatar and Mission Control.

*BACKUP SLIDE 05 OF 06 · ACCESSIBILITY & INCLUSIVE DESIGN (MEASURED VS UNPROVED)*

- **A · Avatar Stage + Streaming Text (#/voice):** Streams live text beside the Azure Speech or D-ID speaking face for lip-reading and reading along; VoiceTurnGate trims spoken replies to 32 to 76 words in 1.2 to 2.5 seconds.
- **B · Accessible Mode, 150% Text & 16.1:1 High Contrast:** Hides the video stage so ARIA live-region transcripts fill the screen; verified 125%/150% text scaling and 16.1:1 High Contrast under a 64-check browser test at 1440, 1024, and 390 px (commit 05c0ae6).
- **Why it matters:** Mission Control WCAG 2.2 AA: 118 computed contrast pairs, keyboard Starfield list twin, Calm mode + prefers-reduced-motion, never colour alone. Limitation: measured by axe/browser tests, not user-tested with screen-reader or deaf/hard-of-hearing participants.

**Screen / Visual Caption:** A · Avatar Stage + Streaming Text (#/voice) alongside B · Accessible Mode, 150% Text & 16.1:1 High Contrast

**Explanation & Speaker Notes**

On 24 November 2026 we caught that Large text and High contrast scaled only body font size and left glass surfaces behind; commit 05c0ae6 fixed both avatar pages and locked them under a 64-check browser suite.

## Slide 29: What is live, what is synthetic, and what remains gated before pilot.

*BACKUP SLIDE 06 OF 06 · ARCHITECTURAL CANDOUR & TRANSPARENCY LEDGER*

- **BUILT, LIVE & MEASURED:** Deterministic @corpgen/flux-runtime (0 model calls; byte-identical across 4 locations; 13/13 clean-copy checks). Ephemeral Python Microsoft Agent Framework workers on ACA Jobs + KEDA (31/31 smoke; 22k-27k tokens, ~1.7c priced/shift). 4 live Azure stand-in stores behind Private Endpoints (Blob eTMF + Cosmos CTMS, EDC, CTIS) + B1 VNet hosts (build b824218). 90/90 governance harness, 87/87 worker pytest, 8/8 anonymous smokes on both hosts, and 7/7 local owner/digest probe.
- **SYNTHETIC & MODELLED:** Fictional sponsor Zennevalle Pharma NV, studies, 5 sites, AI-illustrated staff portraits, and stand-in records. 9 of 13 clinical systems represented as deterministic domain-pack fixtures; Foundry/Fabric IQ tools simulated. Monthly pilot cost (~US$244/mo) and 40%-haircut preparation value (~US$765/mo) are rate-card models, never Azure bills. Case Study 7 targets (40% faster start-up, 75% recruitment, -30% monitoring cost) are goals to test, not results.
- **DISCLOSED OPEN PRE-PILOT GAPS (E26):** Run the signed-in decision probe on the deployed host and test 2-instance Cosmos contention across Teams/draft paths. Bind gate owners by study and site (not role alone) and tie Teams Adaptive Card sender IDs to bot auth tokens. Lock off external delivery on model/chat-started workdays and align USE_AGENTIC_AUTH=true on the web host. Enforce EU-only worker/model residency, test blinded separation, and complete sponsor GxP / EU AI Act validation.

**Screen / Visual Caption:** Three-column ledger separating Built & Measured, Synthetic & Modelled, and Open Pre-Pilot Disclosures (E26).

**Explanation & Speaker Notes**

Closes the review pack with complete engineering candour.
