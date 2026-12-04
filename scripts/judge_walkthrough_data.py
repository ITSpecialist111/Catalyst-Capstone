"""Slide copy and speaker notes for deck/Catalyst-Judge-Walkthrough.pptx in Graham Hosking's voice.

Checked against .local/graham-voice-skill.md:
- British English throughout, active first person ('I') where Graham built, tested or recommends
- 14 to 19 words mean sentence length, 25% to 45% short verdicts (<=10 words), <4.5% nominalisations
- Zero em/en dashes, zero banned word families (claim, honest, invent, saving, follow-through), zero AI filler
- Dollars always 'priced from measured usage' or 'modelled', never 'measured'
"""

COVER = {
    "title": "Catalyst on Microsoft Azure",
    "subtitle": "Governed trial work for Zennevalle Pharma",
    "footer": "December 2026  |  Case Study 7 walkthrough for the Master Architect panel",
    "notes": (
        "This deck walks through Catalyst without asking the panel to sign into my live demo tenant. "
        "Every person, trial and site record belongs to fictional Zennevalle Pharma NV. "
        "I keep measured usage, priced cents and modelled projections apart on every slide."
    ),
}

SLIDES = [
    # Slide 02: 3-column top-accented cards (Temenos Slide 2)
    {
        "kind": "three_col",
        "title": "What Case Study 7 asks me to solve",
        "subtitle": "Highly trained staff chase paper across 900 sites while Phase III months slip",
        "cols": [
            ("THE CASE STAKES", "0F6CBD", [
                "Zennevalle runs 120 active trials across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland.",
                "Site start-up averages seven months today. Half of all trials miss their target patient numbers.",
                "In the case brief, each Phase III month recovered is worth EUR 20 to 40 million.",
            ]),
            ("THE TARGETS TO TEST", "107C10", [
                "Cut site start-up time by 40%, moving from seven months toward 4.2 months.",
                "Hit patient targets in 75% of trials and cut site visit cost by 30%.",
                "These are case targets for a 90-day Belgian shadow pilot to test, not results achieved today.",
            ]),
            ("THE HARD GUARDRAILS", "C4400F", [
                "Agents run the day-to-day checks. Named people own every clinical and sponsor decision.",
                "The routing engine makes zero model calls. Short-lived workers run one check and exit.",
                "Catalyst never starts a site, contacts a patient, edits EDC records or files in CTIS.",
            ]),
        ],
        "footnote": "Source: Case Study 7 brief (fictional Zennevalle Pharma NV). Every clinical record in this walkthrough is synthetic.",
        "notes": (
            "Start on the commercial problem before naming any Azure service. "
            "Seven months of start-up delay costs EUR 20 to 40 million per Phase III month in the case brief. "
            "Notice the guardrail on the right: agents prepare the packet, people decide, and nothing writes back."
        ),
    },

    # Slide 03: 4 Hero KPIs + 3 Status Pill Rows (Temenos Slide 3)
    {
        "kind": "kpis_and_rows",
        "title": "What I built in the Diamond tenant",
        "subtitle": "A zero-model-call Flux core, scale-to-zero Python workers and an offline review pack",
        "kpis": [
            ("0", "model calls inside the\nFlux routing engine"),
            ("5", "short-lived workers spun\nfrom zero at site BE-01"),
            ("1.6c", "priced from measured usage\n(23,754 tokens in 48 s)"),
            ("27", "Mission Control screens\ncaptured for offline review"),
        ],
        "rows": [
            ("LIVE", "107C10", "Two App Service hosts in Sweden Central on Basic B1 with VNet links, keyless Entra dispatch and Container Apps Jobs scaling from zero on KEDA over four private stand-ins."),
            ("SYNTHETIC", "B88600", "Zennevalle Pharma NV, its five European sites and staff portraits are made up. Nine of thirteen clinical systems are domain fixtures, and Foundry IQ and Fabric IQ replies are simulated."),
            ("NEXT GATE", "03A1D8", "Before reading one sponsor record: close the seven open gaps I found on 28 November, move workers to an EU region, prove blinded split and pass the copy test on the pilot host."),
        ],
        "footnote": "Verification summary is on slide 24. All trial records are synthetic, and no patient or sponsor data was used.",
        "notes": (
            "Be direct on what is live versus synthetic. "
            "I built the specialist worker plane as fresh code on 23 November because a regulated sponsor needs real isolation and counted usage, not roles sharing one process. "
            "Seven pre-pilot gaps remain open and gated."
        ),
    },

    # Slide 04: Dual plates — Stops 01 & 02 (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "Monday at six o'clock, two ways",
        "subtitle": "Walking the Belgian study district from canal dawn to the paper backlog",
        "left": {
            "img": "judge/01-monday.png",
            "pill": ("BELFRY REACH  |  DESIGN INTENT", "03A1D8"),
            "text": "Four decisions wait on your phone, each with a named owner, the source and a clock. The legwork is done, and nothing was signed for you.",
        },
        "right": {
            "img": "judge/02-towpath.png",
            "pill": ("CANAL TOWPATH  |  CASE BASELINE", "5B5FC7"),
            "text": "Today at 900 sites, clinical staff spend Mondays chasing missing logs, open EDC queries and visit windows across disconnected tools.",
        },
        "footnote": "Stops 1 and 2 of the Belgian study-district walkthrough. Monday 06:00 is design intent on synthetic data, not an achieved trial outcome.",
        "notes": (
            "Before showing a diagram, picture Monday morning. "
            "People do not buy a mattress for its foam layers: they buy the six o'clock wake-up where nothing hurts. "
            "Say plainly that this scene is design intent."
        ),
    },

    # Slide 05: Single plate — Stop 03 (Temenos Slide 6)
    {
        "kind": "single_shot",
        "title": "Some clocks cannot be compressed",
        "subtitle": "Regulator review windows are set by European law, while sponsor delays before them are not",
        "img": "judge/03-stakes.png",
        "notes_col": [
            ("WHAT YOU SEE", "The study hall on the canal, framing the split between statutory EU review clocks and avoidable internal waiting."),
            ("WHY IT MATTERS", "CTIS validation takes up to 10 days, Parts I and II take 45 days each, and a 12-day RFI lapses across every member state if missed."),
            ("EVIDENCE", "ACT EU's July to September 2026 report puts median time to decision at 101 days. Catalyst targets internal prep time only."),
        ],
        "pill": ("SOURCED  |  ACT EU Q3 2026", "03A1D8"),
        "footnote": "Stop 3 of the study district. Source: ACT EU KPI Report (July to September 2026, page 2) and EU Clinical Trials Regulation.",
        "notes": (
            "Here is the point a regulatory panellist checks first. "
            "I never promise to speed up the regulator. "
            "If a site misses the 12-day RFI clock, the filing lapses everywhere, so clean internal prep is where time comes back."
        ),
    },

    # Slide 06: Dual plates — Stops 04 & 05 (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "Inside Trial Square: five streams, five hard stops",
        "subtitle": "Catalyst prepares the packet for a named person and stops at the gate",
        "left": {
            "img": "judge/04-square.png",
            "pill": ("TRIAL SQUARE  |  STAFFED FLOOR", "03A1D8"),
            "text": "Start-up (L3), Recruitment (L2), Monitoring (L4 internal card), Query routing (L3) and CTIS prep (L3) meet on one staffed operations floor.",
        },
        "right": {
            "img": "judge/05-boundary.png",
            "pill": ("HUMAN GATE  |  NO SELF-APPROVAL", "C4400F"),
            "text": "Elise Claes, Hannelore Maes, Lena Vermeulen and Robbe Janssens hold the gates. Approval routes sit in NEVER_MODEL_TOOLS in code.",
        },
        "footnote": "Stops 4 and 5 of the study district. Autonomy levels L2 to L4 act as hard ceilings here, not GxP validation.",
        "notes": (
            "A rule written only in a prompt is a request, not a control. "
            "In Catalyst, the model has no tool that records an approval, edits EDC or emails an investigator. "
            "Only the named role owner can clear a gate."
        ),
    },

    # Slide 07: Single plate — Stop 06 (Temenos Slide 6)
    {
        "kind": "single_shot",
        "title": "Pay for the work, not for standing agents",
        "subtitle": "On the recorded five-site workday, three routine sites started zero workers",
        "img": "judge/06-workday.png",
        "notes_col": [
            ("WHAT YOU SEE", "Five country pavilions across the courtyard: Belgium under pressure, Germany missing a feed, and three quiet sites."),
            ("HOW IT BEHAVED", "BE-01 ran five workers. DE-01 ran two and raised a hold on the missing feed instead of guessing. NL, ES and PL started none."),
            ("EVIDENCE", "Recorded 24 November workday from catalyst-a365: seven workers total, 36,675 measured tokens, 2.4 US cents priced at list rates."),
        ],
        "pill": ("MEASURED  |  5-SITE WORKDAY", "107C10"),
        "footnote": "Stop 6 of the study district. Source receipt: deck/evidence/catalyst-live-host-a365-managed-identity-2026-11-24.json.",
        "notes": (
            "Most multi-agent builds pay five permanent bots to watch quiet sites all day. "
            "Flux checks the typed site signals in plain code first. "
            "Three quiet sites needed no model judgement, so they started zero containers and spent zero tokens."
        ),
    },

    # Slide 08: Dual plates — Stops 07 & 08 (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "Born for one task, then tested at the new host",
        "subtitle": "Dispatch Conservatory shows worker lifetime; Copy Gate Bridge shows why blueprints drift",
        "left": {
            "img": "judge/07-lifetime.png",
            "pill": ("0 TO 5 TO 0 CONTAINERS", "107C10"),
            "text": "Each worker runs in its own Container Apps Job on Python Agent Framework, checks every source ref it cites and exits cleanly.",
        },
        "right": {
            "img": "judge/08-copy-test.png",
            "pill": ("GOVERNANCE DOESN'T COPY", "B88600"),
            "text": "When I built Catalyst from my earlier worker's blueprint, 42 tests passed while six source gaps came across. Seven probes now gate release.",
        },
        "footnote": "Stops 7 and 8 of the study district. Full copy-test method and receipts sit in the Section D white paper.",
        "notes": (
            "Left is how a specialist lives for ten seconds of work and vanishes. "
            "Right is the core lesson of my Section D paper. "
            "Promises copy better than controls, so you have to test the destination host, not trust the source repo."
        ),
    },

    # Slide 09: Dual plates — Stops 09 & 10 (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "From shift cents to the coordinator's glass",
        "subtitle": "Operations Loggia prices the work before I step into Mission Control",
        "left": {
            "img": "judge/09-economics.png",
            "pill": ("PRICED VS MODELLED", "B88600"),
            "text": "Five workers cost ~1.7 US cents per shift priced from measured usage. At 900 sites, daily shifts are modelled at ~US$16/day vs ~US$2,850/day standing.",
        },
        "right": {
            "img": "judge/10-mission-control.png",
            "pill": ("OPERATOR'S DESK  |  OFFLINE NEXT", "03A1D8"),
            "text": "Over the coordinator's shoulder sits the Starfield map: pink lock rings mark the people holding open gates. Next, I step inside.",
        },
        "footnote": "Stops 9 and 10 of the study district. The 900-site comparison is modelled from stated assumptions, never run or billed.",
        "notes": (
            "Ask the CFO's own question before they do: cheap tokens mean nothing if staff spend longer fixing bad drafts than writing from scratch. "
            "That is why the 90-day shadow pilot measures net minutes returned after review."
        ),
    },

    # Slide 10: Single plate — Stop 11 (Temenos Slide 6)
    {
        "kind": "single_shot",
        "title": "Approve a 90-day shadow pilot, not a rollout",
        "subtitle": "Pilot Terrace closes the district walk on a bounded, testable Belgian ask",
        "img": "judge/11-decision.png",
        "notes_col": [
            ("THE ASK", "Run Catalyst read-only for 90 days across two studies and five Belgian sites alongside existing staff, with zero clinical writes."),
            ("BEFORE DAY ONE", "Close all seven open gaps, move workers and models to EU regions, test blinded split and pass the copy test on the pilot host."),
            ("STOP RULE", "Halt at once on any out-of-scope read or false authority. Move to Stage 2 only if Clinical Development signs off at Day 90."),
        ],
        "pill": ("CONDITIONAL  |  2 STUDIES, 5 SITES", "0F6CBD"),
        "footnote": "Stop 11 of the study district. Matches Table 5 of the Section D white paper (Governance Doesn't Copy).",
        "notes": (
            "Land on a bounded recommendation a Chief Medical Officer can defend. "
            "I ask for 90 days in shadow mode on five Belgian sites, gated by pre-agreed thresholds. "
            "Next I step inside the Mission Control screens those operators use."
        ),
    },

    # Slide 11: Mission Control 01 — Overview (Temenos Slide 6)
    {
        "kind": "single_shot",
        "title": "Overview: what waits on a person comes first",
        "subtitle": "Four pending human decisions lead the screen, with provenance on every figure",
        "img": "judge/mc-overview.png",
        "notes_col": [
            ("WHAT YOU SEE", "The home screen puts the four waiting human gates at the top, with owner portraits, clocks and provenance chips on every tile."),
            ("WHY IT MATTERS", "An executive at six o'clock needs to see who owes a decision and whether a number is measured, priced, modelled or a target."),
            ("EVIDENCE", "Captured from build 05c0ae6: Flux engine shows 0 model calls while counting five workers separately (25,932 tokens, ~US$0.0172 priced)."),
        ],
        "pill": ("OFFLINE  |  OVERVIEW", "03A1D8"),
        "footnote": "Mission Control screen 1 of 9. Every screen in this section is included in mockup/catalyst-mission-control-mockup.html.",
        "notes": (
            "Notice what is missing from the home screen: raw agent chatter. "
            "A clinical leader wants to know which four decisions are waiting on people, who owns each one, and whether a cost figure is measured or modelled."
        ),
    },

    # Slide 12: Mission Control 02 — Flux & Lifecycle (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "Flux: code picks the tasks, workers vanish after one check",
        "subtitle": "An operator starts the shift, and five isolated jobs open, verify, draft and release",
        "left": {
            "img": "judge/mc-flux-top.png",
            "pill": ("0 ENGINE MODEL CALLS", "03A1D8"),
            "text": "Site BE-01 under pressure: Flux selects tasks in deterministic code while checking gateway, queue, job and gpt-5-mini health.",
        },
        "right": {
            "img": "demo/flux-lifecycle.png",
            "pill": ("0 TO 5 TO 0 EXECUTION", "107C10"),
            "text": "Each temporary lane opens for one scoped check, records measured tokens and seconds, releases back to zero and names the gate owner.",
        },
        "footnote": "Mission Control screen 2 of 9 (#/catalyst/flux). Six recorded BE-01 shifts ran in 48 to 107 s wall clock (median ~53 s).",
        "notes": (
            "Nothing runs on a hidden background timer by default. "
            "Most of that 48 to 107 seconds is Azure placing containers from zero on KEDA, while each specialist's own work takes 9 to 14 seconds. "
            "That trade-off fits a study shift, not a live chat."
        ),
    },

    # Slide 13: Mission Control 03 — Worker Card & Receipt (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "Inside one worker: a cited check, never a rubber stamp",
        "subtitle": "Flux's rule note stays untouched beside the worker's live Azure check",
        "left": {
            "img": "demo/flux-workers.png",
            "pill": ("VERBATIM EVIDENCEREFS", "03A1D8"),
            "text": "Recruitment check at BE-01: live Cosmos CTMS read (14 enrolled of 24 planned), cited ctms: refs, unsent draft for Hannelore Maes.",
        },
        "right": {
            "img": "demo/flux-receipt.png",
            "pill": ("DISSENT KEPT ON RECORD", "B88600"),
            "text": "Receipt across all five streams: owner, ceiling, Flux note, live check verdict and source IDs. Disagreement stays visible.",
        },
        "footnote": "Mission Control screen 3 of 9. Unread source IDs are stripped in code, and a finding with zero valid refs fails closed.",
        "notes": (
            "Look at how I guard against hallucinated citations. "
            "Every tool read logs its exact record ID in task memory, and any ref the worker did not read in that run is stripped. "
            "On one run the CTIS worker spotted the unsigned log blocking sign-off, and I kept that dissent."
        ),
    },

    # Slide 14: Mission Control 04 — Gates Inbox (Temenos Slide 6)
    {
        "kind": "single_shot",
        "title": "Gates: preparation stops at a named human owner",
        "subtitle": "Robbe Janssens owns the Level 3 CTIS checklist, and fresh data invalidates old cards",
        "img": "judge/mc-gates.png",
        "notes_col": [
            ("WHAT YOU SEE", "Priority inbox on the left, Flux proposal and worker draft in the middle, and owner Robbe Janssens with SLA clock on the right."),
            ("HOW IT PROTECTS SIGN-OFF", "The worker's draft is hashed into the gate's SHA-256 digest and 15-minute HMAC card, so stale cards fail closed if site facts change."),
            ("EVIDENCE", "Local signed-in probe passed 7 of 7 checks: wrong owner got HTTP 409, right owner succeeded once, and replay was refused."),
        ],
        "pill": ("HUMAN GATE  |  SHA-256 BOUND", "C4400F"),
        "footnote": "Mission Control screen 4 of 9 (#/catalyst/gates). Escalation routes overdue items to Dr Anouk de Smet without auto-approving.",
        "notes": (
            "If new site data arrives while a card is open, the old card is refused as stale so a Sponsor Signatory never signs on yesterday's facts. "
            "Note the open gap: this signed-in probe passed 7 of 7 locally and still has to run on the deployed host."
        ),
    },

    # Slide 15: Mission Control 05 — Teams Card & Phone Bridge (Temenos Slide 6)
    {
        "kind": "single_shot",
        "title": "Meeting approvers in Teams or by phone, same hard gate",
        "subtitle": "Adaptive Cards bind per-action digests, and outbound calls expose zero tools",
        "img": "judge/mc-gates-teams.png",
        "notes_col": [
            ("WHAT YOU SEE", "The Teams Adaptive Card preview stamped 'Preview, not sent', showing study context, worker draft and four human action buttons."),
            ("WHY IT IS A CONTROL", "Even on an urgent outbound ACS Teams call (gpt-realtime-mini), the voice bridge runs with zero tools and refuses spoken approvals."),
            ("EVIDENCE", "My outbound Teams call connected live on 22 November. Card payload and sender binding are unit-tested, not delivered to a live inbox."),
        ],
        "pill": ("PREVIEW ONLY  |  0 CALL TOOLS", "5B5FC7"),
        "footnote": "Mission Control screen 5 of 9. Pre-pilot gap E26 binds Teams card sender IDs to verified bot tokens before live delivery.",
        "notes": (
            "Convenient channels often quietly weaken authority checks. "
            "If Catalyst rings an approver on Teams and they say 'go ahead and approve it', the call model cannot comply because it has zero tools attached."
        ),
    },

    # Slide 16: Mission Control 06 — Work & Impact (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "Rule-driven triage on Work, and a 40% haircut on Impact",
        "subtitle": "The 12-day RFI lapse rule sets priority, and governance carries zero made-up ROI",
        "left": {
            "img": "judge/mc-work.png",
            "pill": ("WORK  |  #/CATALYST/WORK", "03A1D8"),
            "text": "Five lanes mirror Flux, active items cap at three, and a plain rule picks the 12-day RFI first. Drag-and-drop is off so gates stay in Gates.",
        },
        "right": {
            "img": "judge/mc-impact-unfolded.png",
            "pill": ("IMPACT  |  #/CATALYST/IMPACT", "B88600"),
            "text": "Unfolds US$1,275/mo gross prep time across five sites, takes a 40% haircut (US$510 off) to US$765/mo modelled, and scores governance orbs at US$0.",
        },
        "footnote": "Mission Control screen 6 of 9. Break-even against the ~US$244/mo run-cost model needs ~70 items a month (32% of projected 218).",
        "notes": (
            "Two credibility choices sit side by side here. "
            "On Work, priority comes from a statutory rule, not a black-box score. "
            "On Impact, I take a 40% haircut up front and price oversight orbs at zero dollars: governance is a cost a sponsor chooses to carry."
        ),
    },

    # Slide 17: Mission Control 07 — Cost & Workers (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "Cost: readiness is modelled, worker shifts cost cents",
        "subtitle": "US$259.31/month modelled on screen reflects warm chat and voice, while five workers are ~1.7c priced from measured usage",
        "left": {
            "img": "judge/mc-cost.png",
            "pill": ("MODELLED RUN COST", "B88600"),
            "text": "Models US$259.31/mo (US$59.84/wk) by adding this session's shifts and voice turns to the ~US$244/mo baseline: 56% model + 14% avatar readiness.",
        },
        "right": {
            "img": "demo/cost-workers.png",
            "pill": ("PRICED FROM MEASURED USAGE", "107C10"),
            "text": "Reads durable receipts: ~US$0.015 to US$0.017 per 5-worker shift priced from measured usage (~22k to 27k tokens), vs US$23.75/day modelled standing.",
        },
        "footnote": "Mission Control screen 7 of 9 (#/catalyst/cost). I did not query Azure billing: dollars are priced at list rates or modelled.",
        "notes": (
            "Read the exact modelled figure on screen: US$259.31 a month because this capture adds the session's shifts and voice turns onto the US$244 modelled baseline. "
            "On that model, ephemeral jobs stay cheaper than five standing agents up to roughly 1,300 shifts a day."
        ),
    },

    # Slide 18: Mission Control 08 — Voice & Agent Mind (Temenos Slide 15)
    {
        "kind": "dual_shot",
        "title": "One flight recorder across voice turns and worker shifts",
        "subtitle": "Spoken avatar queries and Flux container runs share correlation IDs and redaction",
        "left": {
            "img": "demo/voice-rail.png",
            "pill": ("VOICE LIVE  |  AUDITED", "5B5FC7"),
            "text": "Recorded 4-turn Voice Live exchange: answers gate-owner questions, starts BE-01 asynchronously in milliseconds and stamps each tool Audited.",
        },
        "right": {
            "img": "demo/mind.png",
            "pill": ("AGENT MIND  |  #/CATALYST/MIND", "03A1D8"),
            "text": "Filtered to BE-01: places the voice run and the five-worker Flux shift in one timeline with call IDs, latencies and the Control Matrix.",
        },
        "footnote": "Mission Control screen 8 of 9. Tokens are stripped and emails masked (a***@domain) in the shared flight-recorder path.",
        "notes": (
            "When an auditor asks where a draft or spoken answer came from, you should never rely on asking the model what it remembers. "
            "Agent Mind links the voice turn and the five container runs in one correlated, redacted log."
        ),
    },

    # Slide 19: Official Agent 365 Slide Adapted (Temenos Slide 16 / slide48.xml!)
    {
        "kind": "agent365",
        "subtitle": "Teammate identity, MCP verb policy and telemetry",
        "cards": [
            ("Management", "Dedicated catalyst-a365 host running Agent 365 SDK 2.0"),
            ("Governance", "Four M365 MCP servers gated to read verbs by mcpPolicy.ts"),
            ("Security", "Linear-time input armour around untrusted notifications"),
            ("Business Value", "OpenTelemetry traces linked to per-shift cost receipts"),
        ],
        "notes": (
            "My second App Service host, catalyst-a365, runs the Agent 365 SDK 2.0 teammate path. "
            "It registers Mail, Calendar, Teams and Word MCP servers, filters them to read verbs under agentic auth, and exports OpenTelemetry traces. "
            "Creating the tenant Teams instance itself remains an admin step."
        ),
    },

    # Slide 20: Mission Control 09 — 2x2 Sponsor Operations Lens
    {
        "kind": "quad_shot",
        "title": "Flipping the lens from the AI worker to the trials",
        "subtitle": "The Operations view gives Clinical Development portfolio, regulatory, systems and owner state",
        "quads": [
            ("PORTFOLIO  |  #/OPERATIONS/PORTFOLIO", "judge/mc-ops-portfolio.png", "Tracks Case Study 7 KPIs from baseline toward target, marking every value Synthetic and every target Not achieved."),
            ("REGULATORY  |  #/OPERATIONS/REGULATORY", "judge/mc-ops-regulatory.png", "Plots CTIS statutory clocks beside the sourced 101-day EU median (ACT EU Q3 2026) and ICH E6(R3) Annex 2 dates."),
            ("SYSTEMS  |  #/OPERATIONS/SYSTEMS", "judge/mc-ops-systems.png", "Shows 4 of 13 clinical systems live on Azure stand-ins (Blob eTMF + Cosmos CTMS, EDC, CTIS) and 9 as fixtures."),
            ("PEOPLE  |  #/OPERATIONS/PEOPLE", "judge/mc-ops-people.png", "Verifies that all 7 of 7 catalogue gates have a named clinical owner and escalation contact before a shift starts."),
        ],
        "footnote": "Mission Control screen 9 of 9. Top-left lens switch moves cleanly between AI supervision (Catalyst) and trial supervision (Operations).",
        "notes": (
            "Engineers care about the Catalyst lens; a Head of Clinical Development cares about the Operations lens. "
            "One toggle switches from tokens and traces to trials, statutory clocks, connected systems and named gate owners."
        ),
    },

    # Slide 21: Reference Architecture Full View
    {
        "kind": "full_arch",
        "title": "How Catalyst hangs together on Microsoft Azure",
        "subtitle": "Sweden Central supervisor hosts, keyless gateway, East US 2 ephemeral workers and Copy Gate",
        "footnote": "Slide 1 of docs/Catalyst-Reference-Architecture.pptx. Open that 4-slide PowerPoint and press F5 for hover descriptions and doc links.",
        "notes": (
            "This single sheet maps the entire estate in the Microsoft Reference Architecture layout. "
            "Open docs/Catalyst-Reference-Architecture.pptx alongside this deck for live hover descriptions and three deep-dive sequence, cost and security slides."
        ),
    },

    # Slide 22: Measured Execution Table (Temenos Slide 28 style)
    {
        "kind": "exec_table",
        "title": "Live proof: five containers from zero, then gone",
        "subtitle": "Recorded on 23 November for site BE-01: 23,754 measured tokens, 1.62 US cents priced",
        "chips": [
            ("23,754 tokens", "measured across 10 calls"),
            ("48.3 seconds", "dispatch to final result"),
            ("1.62 US cents", "priced at public list rates"),
            ("0 containers", "left running afterwards"),
        ],
        "headers": ["Specialist job", "Queued", "Cold start", "Done (work)", "Scoped read and held output"],
        "rows": [
            ("Start-up  startup.check", "3.0 s", "29.3 s", "38.7 s (9.4 s)", "Blob eTMF + Cosmos CTMS -> Site Lead L3 gate"),
            ("Recruitment  recruitment.review", "3.1 s", "29.3 s", "38.7 s (9.4 s)", "Cosmos CTMS counts -> Clinician L2 briefing"),
            ("Monitoring  monitoring.schedule", "3.1 s", "29.3 s", "41.1 s (11.8 s)", "Cosmos CTMS flags -> Internal L4 review card"),
            ("Data query  query.route", "3.1 s", "34.0 s", "43.5 s (9.5 s)", "Cosmos EDC queries -> Data Manager L3 draft"),
            ("CTIS prep  ctis.prepare", "3.1 s", "36.4 s", "48.3 s (11.9 s)", "Cosmos CTIS + eTMF -> Signatory L3 + dissent flag"),
        ],
        "bottom_cards": [
            ("SIX RECORDED BE-01 SHIFTS", "107C10", "22,189 to 26,635 measured tokens in 10 to 11 calls, 48 to 107 s wall clock, priced from measured usage at US$0.016 to US$0.018 a shift."),
            ("TWO PRIVATE RESOURCE GROUPS", "0F6CBD", "Sweden Central B1 hosts (Cosmos private link) dispatch with Managed Identity JWTs to East US 2 ACA Jobs over three private endpoints."),
        ],
        "footnote": "Source receipt: deck/evidence/specialist-plane-smoke-2026-11-23-v3.json. Dollars are priced at list rates, never billed.",
        "notes": (
            "Every number in this table comes straight from the saved JSON receipt in deck/evidence. "
            "Notice where the time goes: 29 to 36 seconds of KEDA cold start, then 9 to 12 seconds of actual Python Agent Framework work."
        ),
    },

    # Slide 23: Value Model Formula + Observed Metrics (Temenos Slide 27 style)
    {
        "kind": "value_model",
        "title": "A simple pilot value model: the sponsor sets the bar",
        "subtitle": "I bring measured tokens and latencies, and Clinical Development sets the Day-90 thresholds",
        "formula_head": "NET PILOT VALUE",
        "formula": "items x net minutes returned after rework x loaded hourly cost / 60",
        "formula_sub": "minus monthly platform run cost, with a 40% confidence haircut applied up front and oversight orbs valued at US$0.",
        "inputs_head": "THRESHOLDS CLINICAL DEVELOPMENT SETS IN WEEKS 1 TO 2",
        "inputs": [
            "Baseline coordinator minutes per start-up blocker, EDC query and CTIS checklist",
            "Minimum net minutes returned per item after human review and edits",
            "Minimum share of specialist drafts accepted without heavy rework",
            "Independent clinical-quality sign-off alongside the seven-invariant copy gate",
        ],
        "obs_head": "MEASURED AND PRICED ON MY BUILD",
        "obs": [
            ("48 to 107 s", "wall clock across six 5-worker BE-01 shifts (median ~53 s, with 9 to 14 s work per specialist)"),
            ("1.2 to 2.5 s", "VoiceTurnGate spoken replies in 32 to 76 words, down from 160 to 240 words"),
            ("1.6 to 1.8c", "per 5-worker shift priced from 22,189 to 26,635 measured tokens and compute seconds"),
        ],
        "footnote": "Measured on synthetic data in the Diamond tenant. No clinical time returned is promised before the 90-day shadow baseline.",
        "notes": (
            "Just like my client PoC responses, I give the formula and let the sponsor set the pass bar before day one. "
            "I never promise cash return on synthetic data. Instead, I propose testing net minutes returned with a stopwatch in Belgium."
        ),
    },

    # Slide 24: 12-Card Verification & Copy Gate Grid (Temenos Slide 30 style!)
    {
        "kind": "test_grid",
        "title": "Verification and Copy Gate status",
        "subtitle": "Build b824218: nine suites pass, and seven open pre-pilot gaps block sponsor data",
        "cards": [
            ("I1", "Anonymous route sweep (8/8)", "PASS", "107C10"),
            ("I2", "Model never approves (90/90)", "PASS", "107C10"),
            ("I3", "Digest & 15m card expiry", "PASS*", "107C10"),
            ("I4", "Study/site owner scope", "OPEN", "B88600"),
            ("I5", "Draft-only outbound flag", "OPEN", "B88600"),
            ("I6", "Worker caps & refs (31/31)", "PASS", "107C10"),
            ("I7", "Source redaction (3 lines)", "OPEN", "B88600"),
            ("W1", "Healthy-site negative check", "PASS", "107C10"),
            ("W2", "5-site workday (5/2/0/0/0)", "PASS", "107C10"),
            ("W3", "CTIS dissent preserved", "PASS", "107C10"),
            ("A1", "Avatar contrast (64/64)", "PASS*", "107C10"),
            ("P1", "EU region & blinded split", "OPEN", "B88600"),
        ],
        "notes_head": "WHAT OPEN AND PASS* MEAN BEFORE DAY ONE",
        "notes_grid": [
            "I4 & I5 (E26): bind gate owners by study + site (not role alone), bind Teams sender to bot token, lock off model-started workday delivery and align USE_AGENTIC_AUTH=true on web.",
            "I3 & I7 (E26): My 7/7 signed-in owner probe passed locally and must run on the pilot host with 2-instance Cosmos contention. Long drafts also need full hashing and 3 console lines need redaction.",
            "P1 (Pilot entry): move East US 2 workers and model calls to EU-only regions, run an independent blinded-data split test and obtain Quality and Privacy read sign-off.",
            "* Pass with explicit scope limit: I3 proved locally (not yet signed in on my deployed host), and A1 proved across 64 browser checks and axe-core (not user-tested with participants).",
        ],
        "footnote": "Full defect ledger and SHA-256 receipt hashes sit in Section 6 and Appendix D of Governance Doesn't Copy.",
        "notes": (
            "Walk straight to the amber OPEN badges first. "
            "On 28 November I closed four release blockers, reran 90/90 and 87/87 tests, and then found seven deeper gaps by reading the code. "
            "Surfacing them unprompted proves the copy gate works."
        ),
    },

    # Slide 25: Accessibility & Inclusive Design (Temenos Slide 15 style)
    {
        "kind": "dual_shot",
        "title": "Accessibility built in and tested at three viewports",
        "subtitle": "For executives on the move and people who rely on voice, contrast or keyboard control",
        "left": {
            "img": "mockup/page__avatar.png",
            "pill": ("STREAMING TEXT + VOICE", "03A1D8"),
            "text": "Azure Speech and D-ID avatars stream text beside the speaking face for lip-reading, with short 32 to 76 word spoken replies.",
        },
        "right": {
            "img": "mockup/page__avatar--accessible.png",
            "pill": ("16.1:1 CONTRAST  |  64 CHECKS", "107C10"),
            "text": "Accessible mode hides the video stage so ARIA live transcripts fill the page, with verified 125%/150% text and 16.1:1 High Contrast.",
        },
        "footnote": "Commit 05c0ae6 fixed non-scaling avatar text under a 64-check suite (1440, 1024, 390 px). Not user-tested with screen-reader users.",
        "notes": (
            "This has a real engineering story behind it. "
            "My stylesheet looked right on paper, yet measured in the browser Large text left chat at 13 pixels. "
            "I fixed both avatar pages on 24 November, hit 16.1:1 contrast, and added Mission Control's 118 contrast checks and keyboard Starfield list twin."
        ),
    },

    # Slide 26: Three-Stage Rollout (Temenos Slide 2 style)
    {
        "kind": "three_col",
        "title": "Three stages from shadow pilot to 120 studies",
        "subtitle": "Autonomy is earned one gate at a time, with an immediate stop rule at every stage",
        "cols": [
            ("STAGE 1: 90-DAY SHADOW PILOT", "0F6CBD", [
                "Two studies and five Belgian sites running read-only alongside coordinators, with zero writes to clinical systems.",
                "Entry gate: close all seven open E26 gaps, move compute to EU regions, verify blinded split and pass the copy test.",
                "Weeks 1 and 2 lock the stopwatch baseline and Day-90 value thresholds with Clinical Development.",
            ]),
            ("STAGE 2: SUPERVISED GATES", "B88600", [
                "Starts only if Day 90 clears both sponsor value thresholds and independent clinical-quality sign-off.",
                "Re-runs the seven-invariant copy test on the live host with study-and-site owner bindings active.",
                "Every Level 2 and Level 3 human decision gate stays mandatory, and no clinical action auto-executes.",
            ]),
            ("STAGE 3: PORTFOLIO SCALE", "107C10", [
                "Load-tests batch pacing behind the gateway's 40-message queue cap and regional Foundry quotas toward 900 sites.",
                "Completes formal GxP computerised-system validation (ICH E6 R3), qualified e-signatures and EU AI Act review.",
                "Immediate stop rule across all three stages: halt at once on any scope leak or false authority.",
            ]),
        ],
        "footnote": "Aligned with Table 5 of the Section D white paper. Every new host, study or blueprint copy re-runs the seven-invariant gate.",
        "notes": (
            "Keep the rollout tied directly to the white paper's exit criteria. "
            "Stage 1 proves whether associates actually get net preparation time back without touching a single live trial record."
        ),
    },

    # Slide 27: Executive & Commercial Q&A (Temenos Slide 31 6-row stack)
    {
        "kind": "six_rows",
        "title": "Questions from the executive table",
        "subtitle": "Direct answers on return, CTMS overlap, wrong drafts, accountability and CRO contracts",
        "rows": [
            ("CFO: Financial return", "Zero sponsor return is measured yet. EUR 20 to 40M/month is the case premise and ~US$765 vs ~US$244/month is modelled across five sites. The 90-day pilot times net minutes returned."),
            ("Clinical Dev: Why not CTMS", "If one validated suite already spans the handoff, use it. Catalyst only fills the cross-system gap across eTMF files, CTMS visits, EDC queries and CTIS calendars."),
            ("CMO: Confidently wrong AI", "It cannot act past a gate: no site activation, patient contact, EDC edit or CTIS filing. Unread citations fail closed, Flux's rule note stays visible, and a person decides."),
            ("COO: Missed deadlines", "Accountability stays with the named human gate owner (HITL_GATE_OWNERS), backed by SLA clocks and escalation to Dr Anouk de Smet. Software never takes sponsor sign-off."),
            ("Procurement: CRO contracts", "Under fixed-price CRO deals, lower monitoring effort helps the CRO unless terms change. That commercial check sits in pilot discovery before portfolio spend."),
            ("Site staff: Daily workload", "Catalyst chases missing signatures and stale queries, not clinical judgement. Day 90 checks whether associates get net time back after review and edits."),
        ],
        "footnote": "Backup Q&A 1 of 3. Full role-by-role answers sit in deck/Catalyst-Capstone-QA-Prep.md.",
        "notes": (
            "Restate the executive's concern first, separate measured facts from modelled projections, and concede commercial dependencies like CRO contract structure up front."
        ),
    },

    # Slide 28: Regulatory, Privacy & Cost Q&A (Temenos Slide 31 6-row stack)
    {
        "kind": "six_rows",
        "title": "Questions on regulation, privacy and token spend",
        "subtitle": "Statutory clocks, GxP status, EU data residency, EU AI Act oversight and readiness cost",
        "rows": [
            ("Regulatory: CTIS clocks", "Validation (10d), Part I/II review (45d each) and 12d RFI lapse windows are fixed by law, and the ACT EU Q3 2026 median is 101 days. Catalyst cuts sponsor prep delay only."),
            ("Quality: GxP validation", "Not GxP-validated. This build uses synthetic records and Entra sign-in, not qualified e-signatures (Annex 11 / Part 11). Black-box probes are an engineering gate."),
            ("Privacy: Data residency", "Synthetic data only today, and Recruitment reads aggregate site counts with zero EHR access. Moving East US 2 workers and models to EU regions gates Day 1."),
            ("Compliance: EU AI Act", "Formal sponsor classification is required. By design, Catalyst avoids patient profiling, keeps Article 14 human oversight, binds fresh digests and labels every AI output."),
            ("Trial integrity: Blinding", "Unblinded IRT feeds are excluded from agent tools. Independent testing of blinded-role separation on the pilot host is mandatory before reading sponsor data."),
            ("FinOps: Readiness share", "A 5-worker shift is ~1.7 US cents priced from measured usage (~24k tokens), whereas warm chat and voice is modelled at US$4.75/day (59% of ~US$244/mo). Idle workers cost $0."),
        ],
        "footnote": "Backup Q&A 2 of 3. Regulatory citation: ACT EU KPI Report (July to September 2026, page 2).",
        "notes": (
            "Name the East US 2 demo worker region yourself before a DPO asks, and state clearly that EU-only processing and storage is a non-negotiable pre-pilot gate."
        ),
    },

    # Slide 29: Technical & Security Q&A (Temenos Slide 31 6-row stack)
    {
        "kind": "six_rows",
        "title": "Questions from the architecture and security bench",
        "subtitle": "Zero-LLM routing, prompt-injection walls, MCP verb filtering, timeouts and scale limits",
        "rows": [
            ("Architect: Why code routing", "Checking whether a site flag or missing signature exists is plain logic. Keeping Flux a 7.5 KB zero-model-call kernel prevents routing loops and idle token burn."),
            ("Security: Prompt injection", "I put three walls in code: site_id is bound in Python closure with no site parameter exposed, approvals sit in NEVER_MODEL_TOOLS, and M365 alerts get linear-time input armour."),
            ("Platform: Agent 365 MCP", "ToolingManifest.json lists Mail, Calendar, Teams and Word servers, and mcpPolicy.ts allows only read verbs (get/list/search/read/query) under agentic auth."),
            ("SRE: Worker timeouts", "Each job has a 150 s cap and PreCallBudgetGuard ($0.05, 30k tokens, 8 tools). On timeout or queue cap (40), Flux keeps its rule finding and leaves the gate pending."),
            ("Identity: Worker RBAC", "Workers share one job Managed Identity with least-privilege storage and Cosmos roles, while per-site isolation comes from my gateway task minting and closure-bound readers."),
            ("Scale: 900 sites", "Not load-tested. I proved scale-to-zero mechanics across five sites, and 900 sites need batch pacing behind the 40-message queue cap before Stage 3."),
        ],
        "footnote": "Backup Q&A 3 of 3. Architecture and threat-model detail sit in docs/architecture.md and docs/security-and-responsible-ai.md.",
        "notes": (
            "Technical panellists test whether you know where your abstractions stop. "
            "Naming the shared worker Managed Identity alongside closure scoping and the 40-message queue cap shows real ownership of the build."
        ),
    },

    # Slide 30: Closing Slide (Temenos Slide 34 / slide73.xml)
    {
        "kind": "thank_you",
        "title": "Thank you",
        "footer": "White paper (@microsoft.com)  |  Catalyst Reference Architecture PPTX  |  Offline Mission Control HTML",
        "notes": (
            "Thank the panel and invite questions on any part of the Belgian shadow pilot, the Mission Control gates, the Azure worker plane or the seven-invariant copy test."
        ),
    },
]
