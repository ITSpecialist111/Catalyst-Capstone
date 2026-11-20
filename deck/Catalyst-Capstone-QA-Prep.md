# Catalyst panel: Q&A prep sheet

Companion to `Catalyst-Capstone-Panel-Deck.pptx`. Pattern for every answer: **agree with the limit, then say what the pilot would do about it.** All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results.

Facts you can state without hedging:

- Case: 120 concurrent trials, 900 sites, BE/NL/DE/ES/PL; start-up averages 7 months (scenario baseline); about half of trials miss recruitment targets (scenario baseline).
- Case targets: start-up -40% (7 to 4.2 months), 75% of trials reaching recruitment targets, monitoring cost -30%, faster CTIS turnaround. Case value: EUR 20–40M per Phase III month (case assertion).
- Real regulation: CTIS validation up to 10 days; Part I and Part II 45 days each; RFI reply within 12 days or the application lapses in all member states concerned; real median submission-to-decision 118 days (ACT EU, Q1 2025). ICH E6(R3) in force in the EU since 23 Jul 2025; Annex 2 effective 15 Jan 2027. EU AI Act: AI literacy since 2 Feb 2025; Annex III high-risk obligations delayed to 2 Dec 2027 (Council, omnibus, 29 Jun 2026).
- Demo runtime: BE-01 pressure shift = 5 work items, 2 temporary specialists, 4 pending human decisions, 42 ordered checkpoints, 0 model calls. Routine site = 1 item, no specialist. DE-01 missing signal = 2 items, 2 gates, 1 hold.
- Modelled preparation time (illustrative): 100 vs 63 minutes at an assumed USD 48/hour = USD 80.00 vs 50.40; modelled gross difference USD 29.60. Not savings, not ROI.

## Executive and business questions

**1. What is the return?**
Targets, not results. The case values a Phase III month at EUR 20–40M; our targets are 40% faster start-up, 75% of trials meeting recruitment, 30% lower monitoring cost. Today we claim only a modelled preparation difference. *If pushed:* the 90-day shadow pilot exists to turn targets into measurements, starting with an agreed baseline from Clinical Operations and Finance.

**2. Where does the seven months come from?**
It is the case's baseline, not an industry statistic. We have not found a primary source for average site activation days. Step one of the pilot is to measure our own.

**3. Can it shorten the regulator's clock?**
No. Validation, Part I and Part II assessment and the 12-day RFI reply limit are fixed. The real CTIS median is 118 days. The 40% target applies to the controllable time around those clocks: documents, delegation logs, contracts, queries, recruitment signals, scheduling.

**4. Why not extend our CTMS or RBQM tooling?**
Those systems record and score. Catalyst is the follow-through layer across them: it notices, assembles evidence and routes to the named human. It sits on top of CTMS, eTMF and EDC and does not replace them.

**5. What happens when it is wrong?**
It cannot act past a gate: no EDC writes, no participant contact, no CTIS transmission, no signature. Findings carry source references, a human decides, and missing evidence becomes a hold rather than an assumption.

**6. Who is accountable?**
The named human gate owner. Catalyst prepares; the sponsor signatory signs; the Chief Medical Officer holds approval authority; the Head of Clinical Development is the executive sponsor.

**7. What does this do to our CRAs and data managers?**
It removes the chasing, not the judgement. Whether that frees time for risk-based work is a pilot question, not an assertion. Involve them in naming gate owners and in the baseline.

**8. How much does it cost to run?**
Deterministic shifts make zero model calls. Model spend appears only where reasoning is used (voice, drafting). Billed Azure actuals are not claimed because billing read access has not been granted. *If pushed:* the pilot should measure platform cost and people time together.

**9. How fast can we start, and what is the risk?**
A 90-day shadow pilot: read-only, two studies, five sites, no change to validated systems. Risk is low because Catalyst drafts and people work as they do today; the exit criterion is that its findings match human review.

**10. Why Belgium, why now?**
ICH E6(R3) (in force 23 Jul 2025) asks for proportionate, risk-based quality management; CTIS performance is published; Annex 2 follows on 15 Jan 2027. A calendar-driven monitoring model is harder to defend each quarter.

**11. What if a competitor or regulator asks how AI is used on participants?**
Catalyst does not contact or profile participants. Recruitment is L2, aggregate signals only. Where AI ever touches participant communications, transparency applies, and that is outside this demo.

**12. Is this a build or a buy?**
The reference implementation shows the pattern and the controls. A production path would reuse your validated systems as the sources and add validation and assurance; the pilot decides the build, buy or partner mix.

## Regulatory, risk and compliance questions

**13. Is the EU AI Act a problem?**
A formal classification per use case is needed; we do not claim one. Design stance: a human decides, no participant profiling, transparency where participants are touched. AI literacy obligations have applied since February 2025; Annex III high-risk obligations are now due 2 December 2027.

**14. Is it GxP or Part 11 validated?**
No. It is a reference implementation on synthetic data. Validation belongs on the pilot-to-production path, with the sponsor's quality system.

**15. How do you handle GDPR and health data?**
The demo uses no personal or health data. In production: sponsor tenant, EU region, processing under ethics-committee approvals, blinded data separated, aggregate signals for recruitment.

**16. What is the audit trail?**
Ordered checkpoints with workflow ID, site scope, source reference and elapsed time; audit events with correlation IDs; every number carries a provenance label (synthetic, case assertion, research-sourced).

**17. Could it submit to CTIS?**
No. It prepares an amendment cover checklist and a sponsor review challenge. The sponsor signatory signs and nothing is transmitted. A lapsed application (missing the 12-day RFI limit) is exactly why autonomous submission would be unsafe.

**18. Will regulators accept it?**
Not asked. Acceptance depends on validation and the sponsor's quality system. Catalyst supports risk-based quality management; it does not replace a medical or regulatory decision.

## Technical questions

**19. Is this an LLM agent?**
The shift is a deterministic runtime: typed site signals select a mission subset; Flux opens scoped specialists with typed tools; findings are source-linked. LLMs are used only in separate channels (voice, drafting).

**20. How do you stop hallucinated routing?**
Routing is code, not prompt. The supervisor selects from a fixed manifest of capabilities; unknown tools are denied; a missing signal produces a hold.

**21. How are specialists isolated?**
Each opens with a scope (tenant, site), one tool, one knowledge source and one connector; scope is checked at open and the role is released at close. They are logical runtime roles, not separately deployed containers.

**22. What stops the model approving something?**
Approval-recording and approval-card tools are hidden from the model and denied by the dispatcher. A decision needs an authenticated approver identity, and once made it is final. Fixture data is never presented as live.

**23. Does it scale to 900 sites?**
Not proven: five scoped sites is not a load test. The target design is per-site scopes with queue-driven workers that scale to zero (Container Apps jobs with KEDA is the intended pattern). The pilot would prove it.

**24. What is live and what is synthetic?**
Live: the Flux runtime, governance behaviour, Azure services (App Service, Voice Live, Speech avatar, ACS, Cosmos, App Insights). Synthetic: the sponsor, sites, people, studies, scoreboard "current" values, clinical-system connectors. Microsoft Graph and WorkIQ are live only where configured.

**25. How does it integrate with CTMS, eTMF, EDC?**
In the demo, through synthetic connectors. In production, through scoped read connectors per system, each with its own binding and permission; the agents never hold standing credentials.

**26. How do you observe and debug it?**
Ordered checkpoints, correlation IDs, audit events, Application Insights and Log Analytics; per-source provenance stamps.

**27. What models does it use?**
The deterministic shift uses none. The voice channel uses a realtime model through Azure; drafting is optional and separate. Model choice is configurable and not part of the claims.

**28. How do you evaluate quality?**
Against human review in the shadow pilot: do Catalyst's findings, owners and handoffs match what an experienced study team would have raised? Model-quality claims would need a blinded, adjudicated comparison.

## Hard questions: one-line answers

| If they ask | Say |
|---|---|
| Show me the savings. | None are measured yet: targets and a modelled preparation difference. The pilot measures it. |
| Is 75% recruitment realistic? | It is the case target; we would test it against a measured baseline. |
| Does it replace CRAs? | No. It takes the chasing; people keep the judgement. |
| Can it cut CTIS time? | Not the statutory clocks; it cuts avoidable delay around them. |
| Is this production-ready? | No. It is a reference implementation on synthetic data. |
| Who signs? | The sponsor signatory. Catalyst never signs. |

## Demo watch-outs

- Every figure on screen has a provenance badge. If unsure, read the badge aloud.
- Targets are dashed and labelled "not achieved".
- If the live shift is slow, reopen a recent shift receipt from history (same counts).
- Fallback without sign-in: the public Catalyst showcase (fixed synthetic example).
