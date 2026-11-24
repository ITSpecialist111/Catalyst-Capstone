# Catalyst: Capstone take-away deck (Markdown copy)

Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings or ROI. The opening Monday-morning story is an illustrative scene of design intent, not a result. Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility; the renders of the Mission Control screen show an earlier build of the interface. Screenshots are real captures of the redesigned Mission Control (Catalyst build c797907, 21 Nov 2026, local server, synthetic data), taken before the live specialist workers: each screenshot slide names its capture build and day, and says so where a capture would otherwise mislead. The people shown are fictional and their portraits are AI-generated illustrations. The live-proof slide draws one recorded run of the specialist worker plane (23 Nov 2026, synthetic data in real Azure services) natively from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json: tokens, model calls and seconds are measured, and dollars are priced from them at list rates, not billed. The Flux engine itself makes zero model calls. Speaker notes included.

# Take-away deck: visual slides with detail behind them

## Slide 1: Imagine Monday, 06:00.

*Capstone · Case Study 7 · ~1:45*

- Imagine Monday, 06:00.
- Nothing is on fire.
- Four decisions are waiting, each with an owner, the evidence and a clock.
- Only the decisions are left.
- An illustrative scene: the design intent, not a result.

- Picture: `art/photoreal/P1_monday_calm_1080.png` (object `!!scene`). Alt text: A phone lies on a timber bedside table in the first light of Monday morning. Its lock screen shows 06:00 and one notification: four decisions are waiting, with four amber lamps. Illustrative CGI render.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

[Start here, before any technology. Let the picture sit for three seconds, then speak slowly. If the film is playing, it wakes the phone at 06:00, brings in the notification and lights four amber lamps in turn; let it finish.]
Before I show you a single slide about technology, I want you to picture a morning.
It's Monday. Six o'clock. You reach for your phone, the way you have every Monday for years, and you brace, because you know what a weekend does to a clinical site: a document that never arrived, a query that went stale, an enrolment number that slipped.
And this morning there is nothing on fire.
Not because nothing happened. Take one site, in Belgium. A document the site was missing was spotted overnight, not discovered on Wednesday. Enrolment was drifting behind plan, and the briefing for the clinician is already drafted. A data query that would have sat open for two weeks has its clarification ready. An amendment has its cover checklist assembled, waiting for the sponsor's signature. And one small, reversible thing, a remote monitoring review, was simply put on the work board.
What is on your screen is four decisions. Four. Each one names the person who owns it. Each one has the evidence attached. Each one has a clock. Nothing was signed. Nothing was submitted. No participant was contacted. Everything that could be prepared is prepared, and the things that need a human are waiting for a human.
You make the four decisions before your coffee has cooled. And you realise you can't remember the last time Monday felt like that.
[Pause.]
That is the morning this project is designed to give back. Everything I'm about to show you, the problem, the numbers, the engine and the live demo, is in service of that one picture.
[Say this plainly: it is a story about design intent, not a result. In the demo, on synthetic data, someone presses Start shift for one site, and you see four pending decisions, each with a named owner of record, a clock and its evidence, and none of them decided. The drafts are previews on the gate cards, and running a shift overnight on a schedule is the intended mode, not something the demo does by itself.]
[Short version, about thirty seconds: "Imagine it's Monday, six o'clock. Instead of bracing for what the weekend did to a site, your phone says four decisions are waiting. Each has an owner, the evidence and a clock. Everything else is already followed up, and nothing was signed or submitted for you. That's the morning we're building."]
[The picture is an illustrative CGI render on synthetic data, not a photograph.]

## Slide 2: Today, everything is left to you.

*The Monday you have · ~1:00*

- Today, everything is left to you.
- The missing delegation log. The query open for two weeks. The enrolment gap, spotted late. The checklist nobody has assembled.
- That was one site. You have nine hundred.
- An illustrative scene: the same phone and light as the previous slide, not a measurement.

- Picture: `art/photoreal/P2_monday_today_1080.png` (object `!!scene`). Alt text: The same phone in the same light; its lock screen is crowded with notifications from mail, study systems and chat, all outstanding. Illustrative CGI render.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)
- Transition into this slide: Morph (by object, 1800 ms)

**Speaker notes**

[Transition: PowerPoint Morph. The same phone in the same light: only the screen changes. Morph dissolves the raster; it is not a 3D change.]
That was the Monday you want. This is the Monday you have today, in the case. Same time, same phone, same person, but now the notifications come from several sites, because that is what a portfolio sends you.
Every one of those loose ends was in the first picture too: the delegation log, the query, the enrolment gap, the checklist. The difference is not how much work there was. It is who did the follow-through. In the case, the people doing it are highly trained clinical staff, and they are chasing paper: an email here, a chat message there, a status in one system that disagrees with another. Each loose end is small, and each one belongs to someone who is also busy.
And that was one site. You have nine hundred.
[Let that line land, then move on.]

## Slide 3: 120 trials. 900 sites.

*The scale of the problem · ~1:00*

- 120 trials. 900 sites.
- Five countries: BE, NL, DE, ES, PL. Seven months average site start-up (case baseline).
- Scenario figures from Case Study 7; the sponsor is fictional; the tubes are a metaphor, not a count.

- Picture: `art/photoreal/S4_portfolio_1080.png` (object `!!scene`). Alt text: Rows of unbranded specimen tubes recede across a clinical work surface.

**Speaker notes**

Back to that Monday: it was one site. Here is how many you have. Four numbers from the case set the scene: a Brussels-area sponsor with 120 trials running at the same time, across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average.
Notice what kind of problem this is. Nothing here is about discovering a molecule. It's coordination: who has the delegation log, which contract is stuck, which site is behind on enrolment, which query has been open for two weeks. Multiply that Monday by 900 sites and it is a lot of people holding a lot of small loose ends.
A note on honesty: these are the case's scenario figures. The seven months is a baseline we use, not an industry statistic. The rows of sample tubes are a metaphor, not a count of trials or sites.

## Slide 4: Every month is worth tens of millions.

*The stakes · ~0:30*

- Every month is worth tens of millions.
- Euros per Phase III month: the case premise, not a result.
- Catalyst: an autonomous study supervisor for clinical-trial site operations.
- Agents own the follow-through. Humans own the decision.

- Picture: `art/photoreal/H1_work_1080.png` (object `!!scene`). Alt text: Three unbranded sample vials stand behind a foil blister of capsules beside a dark tablet.
- Film: `art/photoreal/video/A5_rack_focus.mp4` (1920x1080, 4.5 s); poster frame, starts by itself on slide entry, muted, plays once and holds its last frame. Alt text: Focus travels from the foil-pack capsules to the vial behind them.
- Transition into this slide: Morph (by object, 1800 ms)

**Speaker notes**

[Transition: PowerPoint Morph. The rows of sample tubes dissolve into the vials and the foil pack. Morph moves and fades the render; it is not a 3D change.]
So what is that worth? The case puts it plainly: every month shaved from a Phase III programme is worth tens of millions of euros. Keep that sentence in your head.
What I'll show you is called Catalyst. It is what did the follow-through in the Monday you pictured: an autonomous study supervisor that owns the follow-through on site operations, right up to the point where a human has to decide. It never makes the decision. That boundary is the whole design.
[The picture is an illustrative CGI render on synthetic data, not a photograph of a real facility. The short film starts by itself, plays once and holds: a slow focus pull from the foil pack to the sample vial.]

## Slide 5: A month shaved from a Phase III programme is worth tens of millions.

*Why it matters · ~1:00*

- EUR 20–40M per month removed from a Phase III programme (case assertion)
- Tufts CSDD: about $500–600K unrealised sales per day of delay; about $56K direct cost per Phase III day
- Different measures; not added together

**Speaker notes**

This is the number that makes a CFO lean forward. The case puts the value of each month removed from a Phase III programme at 20 to 40 million euros, earlier revenue plus recovered exclusivity. That figure is the case's own assertion, and I'm presenting it as such.
For an independent sense of scale, Tufts CSDD estimates a day of delay costs roughly 500 to 600 thousand dollars in unrealised sales on average, and trade press citing Tufts puts the direct cost of running a Phase III trial at about 56 thousand dollars a day. Those are different measures. I'm not adding them to the case figure. They tell us the order of magnitude is credible: delay is expensive.
The cost of inaction, in the case's words, is trials extended or abandoned, and rising outsourcing cost as CRA attrition bites.

## Slide 6: The most expensive clinical people are chasing paper.

*The problem · ~1:00*

- The most expensive clinical people are chasing paper.
- Nobody owns the follow-through.
- Seven months to start up a site (case baseline); recruitment misses its target in about half of trials; monitoring follows the calendar, not the risk.

- Picture: `art/photoreal/cutouts/blister_a_shadow.png` (object `!!blister`). Alt text: A six-pocket foil blister card of grey capsules.
- Picture: `art/photoreal/cutouts/vial_a_shadow.png` (object `!!vial`). Alt text: A closed, unbranded sample vial with a barcode label.

**Speaker notes**

This is why your Monday does not look like the first picture. Three symptoms, one root cause. Start-up takes seven months because activation depends on documents, delegation logs, contracts and approvals, and someone has to notice which one is missing. Recruitment misses its target in about half of trials, and the shortfall is spotted late. Monitoring follows the calendar rather than the risk.
The root cause is the same: in the case, clinical research associates spend most of their time on follow-through, and data managers and site leads are drawn into the same loops. Chasing a document, a query, a visit date. Nobody has capacity to own the follow-through, so it falls between people. That is the gap Catalyst fills. None of it needs software to make a medical decision.

## Slide 7: Your most expensive clinical people are chasing paper.

*The problem · ~1:00*

- Start-up takes 7 months (documents, delegation logs, contracts, approvals)
- Recruitment misses in half of trials (case baseline)
- Monitoring follows the calendar, not the risk
- In the case, CRAs spend most of their time chasing; nobody owns the follow-through

- Decorative icons: 3 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Three symptoms, one root cause. Site start-up takes seven months because activation depends on dozens of documents, delegation logs, contracts and approvals, and someone has to notice which one is missing. Recruitment misses its target in about half of trials, and the shortfall is usually seen late. Monitoring is driven by the calendar rather than by risk, so visits happen when scheduled, not when a site actually needs attention.
The root cause is the same in all three: in the case, clinical research associates spend most of their time on follow-through, and data managers and site leads are drawn into the same loops. Chasing a document. Chasing a query. Chasing a visit date.
Nobody has capacity to own the follow-through, so it falls between people. That is the gap Catalyst fills. Notice that none of this needs a software system to make a medical decision.

## Slide 8: The regulator has already moved. Sponsors are now measured on speed and quality.

*Why now · ~1:15*

- 31 Jan 2023: CTIS mandatory for new applications
- 30 Jan 2025: all trials under CTR/CTIS
- 23 Jul 2025: ICH E6(R3) in force in the EU
- 15 Jan 2027: E6(R3) Annex 2 effective
- 2 Dec 2027: EU AI Act high-risk (Annex III) obligations after omnibus delay
- Real median CTIS submission-to-decision: 101 days (Q3 2026, ACT EU KPI report for July to September 2026, p. 2); down from 109 days (Q2 2026) and 118 days (Q1 2025) in separate, earlier reports

**Speaker notes**

Why this conversation, and why now? Because the regulatory ground has shifted under us in three steps.
CTIS has been mandatory for new applications since January 2023, and by January 2025 every trial had to be under the Clinical Trials Regulation. Performance is now published: in the ACT EU report for July to September 2026, the real median from submission to decision for new initial applications was 101 days. That is down from 109 days in the previous quarter's report (April to June 2026) and 118 days in the January to March 2025 report. They are different reports, so I'm not averaging them.
Then ICH E6(R3) came into force in the EU on 23 July 2025. It asks for risk-based, proportionate quality management. A calendar-driven monitoring model is hard to defend against that. Annex 2 follows on 15 January 2027: weeks away, not years.
The EU AI Act adds a layer: AI literacy obligations have applied since February 2025, and the high-risk obligations were pushed to December 2027 by the omnibus. So the window to build trust in how AI is used in trials is now, before the deadlines bite.
[Source for the median: ACT EU, Monitoring the European clinical trials environment, July to September 2026, page 2 (https://accelerating-clinical-trials.europa.eu/document/download/1271bfdd-8830-479c-8e3a-2ada45477c30_en?filename=ACT%20EU%20KPI%20Report_September_2026.pdf). Currency check: the July to September 2026 report (data to 30 September 2026) was the latest ACT EU report when this deck was built. Say "in the July to September 2026 report" and name it. The earlier reports (109 days for April to June 2026, 118 days for January to March 2025) are separate and are never averaged or blended. ACT EU publishes one each quarter, so look for a newer one before you present.]

## Slide 9: Some clocks cannot be compressed. The work around them can.

*The honest nuance · ~1:30*

- Fixed by regulation: validation up to 10 days; Part I 45 days; Part II 45 days; reply to a request for information within 12 days; real median, submission to decision, for scale: 101 days (Q3 2026, ACT EU).
- The controllable work: documents, contracts, queries, scheduling, recruitment signals. The 40% start-up target lives here.

- Picture: `art/photoreal/cutouts/gate_a_shadow.png` (object `!!gate`). Alt text: A closed glass interlock gate in a dark metal frame with an amber lamp.
- Picture: `art/photoreal/cutouts/blister_b_shadow.png` (object `!!blister`). Alt text: A six-pocket foil blister card of grey capsules.
- Picture: `art/photoreal/cutouts/vial_b_shadow.png` (object `!!vial`). Alt text: A closed, unbranded sample vial with a barcode label.

**Speaker notes**

This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
At the top left are the statutory clocks: validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer or the application lapses in every member state concerned. No software shortens those, and we do not claim it will. In the ACT EU report for July to September 2026, the real median from submission to decision was 101 days, down from 109 days in the previous quarter's report (April to June 2026) and 118 days in the January to March 2025 report. They are different reports, so I'm not averaging them.
Below them is where the seven months really leaks: documents, contracts, queries, scheduling. The forty percent target lives entirely in that controllable work: seven months to 4.2 is 2.8 months off the total, and all of it has to come from there. It is about the time we control, not the time the regulator controls, and whether it is achievable is exactly what a pilot tests. In the picture, the gate is the part that does not move, and the vial and the foil pack, the work around it, are the part that can.
[Source for the median: ACT EU, Monitoring the European clinical trials environment, July to September 2026, page 2 (https://accelerating-clinical-trials.europa.eu/document/download/1271bfdd-8830-479c-8e3a-2ada45477c30_en?filename=ACT%20EU%20KPI%20Report_September_2026.pdf). Currency check: the July to September 2026 report (data to 30 September 2026) was the latest ACT EU report when this deck was built. Say "in the July to September 2026 report" and name it. The earlier reports (109 days for April to June 2026, 118 days for January to March 2025) are separate and are never averaged or blended. ACT EU publishes one each quarter, so look for a newer one before you present.]

## Slide 10: Some clocks cannot be compressed. The work around them can.

*The honest nuance · ~1:30*

- Fixed by regulation: validation up to 10 days; Part I 45 days; Part II 45 days; RFI reply within 12 days or the application lapses; for scale, the real median to a decision 101 days (Q3 2026, ACT EU)
- Controllable: missing delegation logs and documents, contract and budget loops, site paperwork, query ageing, late recruitment signals, manual monitoring visits
- The 40% start-up target lives on the controllable side.

**Speaker notes**

This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
On the left are the statutory clocks. Validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer, otherwise the application lapses in every member state concerned. No software shortens those, and we do not claim it will. In fact, a lapsed application is exactly why a submission agent must stop at a human sign-off. The real median to a decision, 101 days in the ACT EU report for July to September 2026, is a reference point and not something we claim to move.
On the right is where the seven months really leaks: a missing delegation log, a contract and budget loop that stalls, ethics and site paperwork nobody chased, queries that age, recruitment signals that arrive late, visits scheduled by hand.
The forty percent target lives entirely on the right-hand side: seven months to 4.2 is 2.8 months off the total, and all of it has to come from the controllable work. It's about the time we control, not the time the regulator controls, and whether it is achievable is what a pilot tests.

## Slide 11: Agents own the follow-through. Humans own the decision.

*The idea · ~0:45*

- Agents own the follow-through. Humans own the decision.
- L2 recommend; L3 act and escalate blockers; L4 autonomous for reversible, internal actions only.
- No level signs, submits or contacts a participant.

- Picture: `art/photoreal/H3_gates_1080.png` (object `!!gate`). Alt text: Closed glass interlocks recede to the right; amber lights mean a human decision is pending.
- Film: `art/photoreal/video/A2_gate_push.mp4` (1920x1080, 5.0 s); poster frame, starts by itself on slide entry, muted, plays once and holds its last frame. Alt text: The camera advances along closed glass gates. No gate opens.

**Speaker notes**

So how do you get from today's Monday to the Monday we started with? Here is the idea in one sentence, and I'll ask you to hold me to it: agents own the follow-through, humans own the decision.
[The film starts by itself: the camera advances along a row of closed glass gates, each with an amber lamp. No gate opens. It is an illustrative CGI render.]
Everything Catalyst does on its own, monitoring, drafting, preparing, checking and routing, happens up to a gate like these. Signature, submission and participant contact stop there and a human decides.
We express it as autonomy levels. Level two recommends and site staff decide. Level three acts and escalates blockers. Level four is autonomous, and only for reversible, internal actions such as scheduling a remote review. No level signs, submits or touches a participant. Be precise about this out loud: Catalyst prepares work up to the gate.

## Slide 12: Targets, not results.

*The business case · ~1:00*

- Targets, not results.
- Site start-up: 7 to 4.2 months (case target). 40% faster activation. Statutory clocks do not move.
- Recruitment: 75% of trials on target (case target). From about half today (case baseline). A measured baseline comes first.
- Monitoring: −30% cost (case target). Risk-based, not calendar-driven.
- Case targets from the brief. None is an achieved result.
- A 90-day shadow pilot, named gate owners, and an agreed baseline.

- Picture: `art/photoreal/S5_widget_before_1080.png` (object `!!scene`). Alt text: Detail of a render: two machined controls on a light grey surface, a dark one with a small amber light and a pale one with a vent grille; neither has a display face yet. Illustrative CGI render.

**Speaker notes**

What would that Monday be worth? Here are the business case boundaries, drawn clearly. Three targets from the case. Site start-up from seven months to 4.2, forty percent faster: 2.8 months off the total, all of it from the controllable work, and the statutory clocks do not move. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. None is an achieved result, and the demo labels them that way. The controls in the picture have no display faces yet, on purpose: nothing has been measured.
The only value figure the product computes is modest on purpose: a modelled estimate of about US$765 a month of preparation-time value, at 60 percent confidence, labelled Estimated. It is modelled, not billed, and it is not savings or ROI. Next, what it costs to produce that.
How we would start, and what we would ask of you, comes at the end.

## Slide 13: What it is worth, and what we will not claim until a pilot measures it.

*The business case · ~1:30*

- Case targets (not achieved): start-up 7 to 4.2 months (-40%); trials meeting recruitment target about 50% to 75%; monitoring cost -30%
- Modelled pilot economics (estimates, not results): about US$765 a month of modelled value against about US$244 a month of modelled running cost, about 3.1x; basis 218 site work items a month × US$5.85 × 60% confidence, preparation time only
- Not savings; not ROI; Azure billing not queried; no billed spend is claimed

**Speaker notes**

Here is the business case with its boundaries drawn clearly.
On the left, the three targets from the case. Site start-up from seven months to 4.2, forty percent faster. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. Not one is an achieved result, and the demo labels them that way.
On the right, the only economic figure the product computes, and it is modest on purpose. Mission Control models a pilot month of 218 site work items, a five-site proxy. Each is worth US$5.85 of preparation time, and we count 60 percent of that, a confidence adjustment. That gives about US$765 a month of modelled value. Against it, the modelled platform run cost is about US$244 a month, from counted usage and a rate card; it leaves out people time, validation and implementation. That is about 3.1 times, and every one of those figures is labelled Estimated on screen. It is an illustration of method. It is not savings, it is not ROI and it is not a bill: the Cost screen says Azure billing was not queried.
The honest message for a CFO: the value case rests on the case's figures, and the pilot exists to turn them into measurements.

## Slide 14: Five operations. Each with an autonomy level and a hard stop.

*What Catalyst does · ~1:00*

- Site start-up (L3): Cannot activate a site.
- Recruitment (L2): No health records, no participant contact.
- Risk-based monitoring (L4): Reversible, internal tasks only.
- Query resolution (L3): Cannot amend EDC data.
- CTIS preparation (L3): Sponsor signs; nothing is transmitted.
- Autonomy levels are design intent, not regulatory validation.

- Picture: `art/photoreal/H2_core_1080.png` (object `!!scene`). Alt text: A clear optical sphere sits on a graphite base surrounded by removable, teal-indicated modules.

**Speaker notes**

Those are the five things done by Monday morning, in the design. Five operations, taken straight from the case. For each one, think about where it stops. Picture each as a keyed module at the dock: it has its own level and its own hard stop.
Site start-up, level three: tracks regulatory and contract documents and raises a specific blocker; it cannot activate a site. Recruitment, level two: flags an aggregate shortfall and drafts a briefing for site staff; no health-record access, no prescreening, no participant contact. Risk-based monitoring, level four: turns an operational flag into a reversible remote-review task. Query resolution, level three: routes a draft clarification to the data manager; it cannot amend EDC data. CTIS preparation, level three: assembles the amendment cover checklist for the sponsor; only the sponsor signatory signs, and nothing is transmitted.

## Slide 15: Five operations, each with an explicit autonomy level and a hard stop.

*What Catalyst does · ~1:00*

| Operation | Level | Catalyst does | Autonomy stops at |
|---|---|---|---|
| Site start-up | L3 | Tracks regulatory and contract documents; raises a blocker; drafts submissions | Site lead owns missing evidence; cannot activate a site |
| Recruitment | L2 | Flags an aggregate shortfall; drafts a staff briefing | No health-record access, prescreening, eligibility decision or participant contact |
| Risk-based monitoring | L4 | Reversible remote-review task from an operational flag | No clinical risk prediction; no external booking |
| Query resolution | L3 | Routes a draft clarification and source to the data manager | Cannot amend EDC data or adjudicate a medical query |
| CTIS preparation | L3 | Assembles amendment cover checklist and sponsor review challenge | Only the sponsor signatory signs; nothing is transmitted |

**Speaker notes**

Five operations, taken straight from the case, and for each one I want you to look at the right-hand column, because that is the hard stop.
Site start-up, level 3: tracks regulatory and contract documents and raises a specific blocker. It cannot activate a site. The site lead owns missing evidence.
Recruitment, level 2: flags an aggregate shortfall and drafts a briefing for site staff. No access to health records, no prescreening, no eligibility decision, no participant contact.
Risk-based monitoring, level 4: turns an operational risk flag into a reversible remote-review task on the local board. It does not predict clinical risk and does not book anything externally.
Query resolution, level 3: routes a draft clarification with its source to the data manager. It cannot amend data in the EDC.
CTIS preparation, level 3: assembles the amendment cover checklist and a challenge for the sponsor to review. Only the sponsor signatory can sign, and nothing is transmitted.

## Slide 16: No standing specialists. Each exists only for the task.

*The engine: Flux · ~0:45*

- No standing specialists. Each exists only for the task.
- No idle specialists: No specialist runs between tasks.
- No stale context: Each role starts clean.
- No standing permissions: Access ends with the task.
- Engine: 0 model calls: Routing is code, not a model.
- The specialists are real, short-lived workers: see Live proof.

- Picture: `art/photoreal/S1_dock_1080.png` (object `!!scene`). Alt text: A scoped specialist module rests in its keyed seat beside the optical core.

**Speaker notes**

This is the engine behind that Monday morning. Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
A module sits in its keyed seat only for the task: a role opens, scoped to one site, its tools attach for this task only, the evidence comes back and the role is released.
No idle specialists, no stale context, no standing permissions: no specialist runs between tasks. And be precise about the zero: the Flux engine is deterministic code with no model client, so it makes zero model calls and cannot hallucinate a route. The specialists it opens are another matter: the live-proof slide shows them, real workers, measured.
[The module is a metaphor for a scoped role. If asked about idle cost: the gateway, which is not a specialist, keeps one small replica warm so the first call is not a cold start; no specialist runs between tasks.]

## Slide 17: Specialists exist only for the task: spun up, scoped, then released.

*The engine: Flux · ~0:45*

- Dock waiting → role opens, scoped to one site → tool, knowledge and connector attach → evidence returns, role released
- No idle specialists: No specialist runs between tasks.
- No stale context: Each role starts clean.
- No standing permissions: Access ends with the task.
- Engine: 0 model calls: Routing is code, not a model.
- The specialists are real, short-lived workers: next slide.

- Picture: `art/photoreal/S2_release_1080.png` (object `!!scene`). Alt text: The specialist module has moved away from its contacts, exposing its docking rail.
- Transition into this slide: Morph (by object, 1800 ms)

**Speaker notes**

[Transition: PowerPoint Morph from the previous slide: the dock scene is carried over and scaled into the window on the right, and the seated module becomes the released one. Morph moves and dissolves the raster; it is not a 3D change.]
Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
Four steps. An empty dock. A role opens, scoped to one site. A tool, a knowledge source and a connector attach for this task only. Then the evidence comes back, the bindings retract and the role is released. What remains is a receipt.
Three benefits: no idle specialists, no stale context, no standing permissions. And be precise about the zero: the Flux engine is deterministic code with no model client, so it makes zero model calls and cannot hallucinate a route. The specialists it opens are another matter, and the next slide shows them: real workers, measured.
[The picture shows the dock after the release: the module has moved out of its seat. It is a metaphor for a scoped role. If asked about idle cost: the gateway, which is not a specialist, keeps one small replica warm so the first call is not a cold start; no specialist runs between tasks.]

## Slide 18: Live proof: agents that exist for one task

*Live proof · the specialist workers · ~1:00*

A recorded run of one shift (23 Nov 2026, BE-01, build 20261123220053), drawn natively from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json. Grey is Azure starting a worker from zero, the accent bar is the worker at work, and the bar ends when the container is gone. Seconds from the click:

| Worker | Queued | Running | Completed (container gone) |
|---|---|---|---|
| Start-up check | 3 s | 29.3 s | 38.7 s |
| Recruitment review | 3.1 s | 29.3 s | 38.7 s |
| Monitoring schedule | 3.1 s | 29.3 s | 41.1 s |
| Query routing | 3.1 s | 34 s | 43.5 s |
| CTIS preparation | 3.1 s | 36.4 s | 48.3 s |

- 5 → 0 containers: one per specialist, each gone when its task is done.
- ≈24,000 tokens in 10 model calls, measured (this run 23,754; six runs: about 22,000 to 27,000).
- ≈US$0.017 a shift, priced at list rates, not billed (six runs: US$0.016 to US$0.018).
- 48–107 s click to last result in six runs; 23 to 93 s of it is Azure starting a worker from zero.
- Not a rubber stamp: the same pressure note for healthy site NL-01 came back “not confirmed”, 2 of 2.
- Draft only. It sits on a pending gate and a named person decides; a model approves, sends and signs nothing.
- Source: deck/evidence/specialist-plane-smoke-2026-11-23-v3.json · recorded 23 Nov 2026, site BE-01, build 20261123220053. Seconds from the click. Synthetic data in real Azure services; dollars priced from measured usage, not billed.

**Speaker notes**

[This slide is a recording of one earlier run of the same shift, drawn from the saved evidence file. If you have just started a live shift, say so: yours is finishing behind this slide.]
Here is what those specialists really are. Five workers, one row each; along the top, the seconds from the click. Grey is Azure placing a container, scaling up from zero. Light blue is the worker at work, about 9 to 14 s per specialist: each exists for one task. Then the bar ends, because the container is gone: zero, five, zero. From click to last result it takes about a minute, and most of that is the grey.
The tokens and calls are measured: about twenty-four thousand tokens in ten model calls. Priced at list rates, that is under two cents for the whole shift, and it is not billed. And it is not a rubber stamp: given the same pressure note for a healthy site, NL-01, the workers said not confirmed, twice. Everything a worker writes is a draft, and a named person decides.
[While a live shift is running, say: "That clock is a minute or two: forty-eight to a hundred and seven seconds across six runs. Most of it is Azure placing each worker, twenty-three to ninety-three seconds to start; the work itself is about 9 to 14 s per specialist. No specialist is left running between tasks, and that wait is the price of it." If a worker is slow or fails, Flux keeps its own finding, says how many workers delivered, and the gate stays pending.]
[Behind this slide: 31 of 31 checks on the plane, 27 of 27 from Catalyst's own code, and on 23 November the deployed host dispatched seven workers with its own managed identity. In this recorded run the CTIS specialist judged Flux's note not borne out, because the delegation log still blocks sign-off; its verdict varied between runs, and a disagreement is information, not a failure. 4 of 13 systems are live stand-ins: eTMF (Azure Blob Storage), CTMS, EDC and the CTIS preparation calendar (Azure Cosmos DB), over private endpoints with a managed identity. They hold synthetic data. The other 9 are fixtures, and no sponsor system is read. Modelled, not measured: five always-on hosted agents at the cost model's baseline of US$4.75 a day each would be US$23.75 a day, so on that assumption ephemeral workers are cheaper until about 1,300 shifts a day. Nothing here is portfolio-scale operation.]

## Slide 19: Pay for the thinking. Shrink the waiting.

*The economics · tokens · ~2:15*

- Pay for the thinking. Shrink the waiting.
- 0 engine model calls (By construction): the Flux engine is code with no model client
- ≈US$0.017 a shift: five live specialist workers, about 22,000 to 27,000 tokens in 10 to 11 model calls over six runs (Measured, then priced at list rates; not a bill)
- US$0.025 per model turn (Assumed · rate card)
- ≈US$244 a month, modelled run cost (Estimated · not a bill)
- 59% of the ≈US$244 is readiness, not work. That is where a saving could come from.
- Modelled or priced, not billed. Azure billing was not queried.
- The dial in the render is the Flux engine's own count, 0 model calls; the specialists' count is measured (see the live-proof slide).

- Picture: `art/photoreal/M1_meter_zero_1080.png` (object `!!scene`). Alt text: A precision dial gauge on a graphite surface labelled model calls per shift, its needle resting at zero. Illustrative CGI render.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Now the cost of that Monday, in the currency every AI conversation is really about: tokens. Think of tokens as the meter on the wall.
Here is the honest shape of it. The Flux engine does the coordination, who to open, what to check and where to stop at a gate, as deterministic code with no model client. So the engine makes zero model calls. That is zero by construction, it is why the routing cannot hallucinate, and it is the reading on the dial.
The specialists are where a model does think, and we measured them. Five of them for one site took about 22,000 to 27,000 tokens in 10 to 11 model calls over six live runs on synthetic data: about US$0.017 a shift at list rates, about 1.7 cents. Tokens, calls and seconds are measured; the dollars are those quantities priced, an estimate and not a bill.
Where a model also talks to a person, in Teams or on a voice call, we buy that thinking a turn at a time: on our rate card, US$0.025, an assumed rate, labelled Estimated.
Put the platform around it and the model comes to about US$244 a month: modelled platform run cost, counted usage times a rate card, without people time, validation or implementation, and not a bill, because Azure billing is not queried. Against it, about US$765 of modelled preparation-time value, about 3.1 times.
And be straight about where the money goes. 59% of the modelled run cost is the readiness baseline of the hosted agent behind chat and voice, not work. So the claim is not that waiting is free. It is that the work costs cents a shift, and any saving would come from fewer idle hours. Queue-driven workers that scale to zero (Azure Container Apps Jobs with KEDA) are built and measured: see the live proof of 23 November 2026. What is still design intent is running them at portfolio scale.
[If a CFO asks for the unit view: about US$1.12 to support a site work item, against US$5.85 of modelled preparation-time value (before the 60% confidence adjustment). On modelled run cost alone, Catalyst breaks even at about 70 site work items a month (32% of the 218 projected) after the 60% confidence adjustment, and about 42 (19%) before it. The 218 is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes.]
[If a CFO asks about always-on agents: Modelled, not measured: five always-on hosted agents at the cost model's baseline of US$4.75 a day each would be US$23.75 a day, so on that assumption ephemeral workers are cheaper until about 1,300 shifts a day.]
[If you are short of time: "The Flux engine makes zero model calls, by construction. Its specialists use about twenty-four thousand tokens a shift, measured, which is under two cents at list rates. About US$244 a month modelled, not billed, and most of it is readiness. That is where a saving could come from."]
[The picture is an illustrative CGI render of a dial gauge whose needle rests at zero; its label reads model calls per shift and tokens 0. It stands for the engine's own count, which is zero. It is a metaphor, not a measurement display, and it is not the specialists' count: that one is measured, and it is on the live-proof slide.]

## Slide 20: Where the tokens go, and the modelled cost.

*The economics · tokens · ~2:15*

| Measured, then priced | Assumed · rate card | Estimated · modelled run cost |
|---|---|---|
| ≈US$0.017 a shift, five specialist workers. About 22,000 to 27,000 tokens in 10 to 11 model calls and about 50 to 58 s of work (six live runs, synthetic data). Tokens and seconds are measured; dollars are priced at list rates, not billed. The Flux engine itself: 0 model calls (no model client). | Model turn: US$0.025. Tool call: US$0.003. Hosted-agent readiness: US$4.75/day. Avatar readiness: US$1.20/day. Compute and hosting: US$1.75/day. Storage and telemetry: US$0.35/day. A price per model turn, not per token. Rates are assumptions in the model, not Azure prices. | ≈US$244 a month. Platform run cost, US$56.35 a week: hosted-agent readiness 59%, compute and hosting 22%, avatar readiness 15%, storage and telemetry 4%. Worker usage adds to it once shifts run. About US$1.12 to support a site work item, against US$5.85 of modelled preparation-time value (before the 60% confidence adjustment). Run-cost break-even: about 70 site work items a month (32% of the 218 projected) after the 60% confidence adjustment, and about 42 (19%) before it. |

**Where it goes.** 59% of the modelled run cost is the readiness baseline of the hosted agent behind chat and voice, not work, so any saving would come from fewer idle hours. Queue-driven workers that scale to zero (Azure Container Apps Jobs with KEDA) are built and measured: see the live proof of 23 November 2026. What is still design intent is running them at portfolio scale.

**Always-on comparison.** Modelled, not measured: five always-on hosted agents at the cost model's baseline of US$4.75 a day each would be US$23.75 a day, so on that assumption ephemeral workers are cheaper until about 1,300 shifts a day.

**What it leaves out, and what it is not.** People time, validation and implementation. The 218 is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes. Modelled or priced, not billed: Azure billing was not queried.

**Speaker notes**

This is the detail behind the token-economics slide before it, with each number's provenance in its own column.
On the left, what the agents use, and what that is worth in dollars. Tokens, calls and seconds are measured; the dollars are priced from them. The Flux engine itself is deterministic code with no model client, so it makes zero model calls: that zero is by construction. But its specialists can run as live workers, and those we count: five specialists for one site took about 22,000 to 27,000 tokens in 10 to 11 model calls and about 50 to 58 s of work in all, about 9 to 14 s per specialist, over six live runs on synthetic data. The dollars, about US$0.016 to US$0.018 a shift, are those quantities priced at list rates: an estimate of cost, not a bill. In the middle, the rate card the model multiplies counts by: assumptions, not Azure's prices, and the turn price is per model turn, not per token. On the right, what the model produces: about US$56 a week, about US$244 a month of modelled platform run cost before any shift is run; shifts add their priced worker usage on top.
Read the unit economics as a CFO would. About US$1.12 to support a site work item, against US$5.85 of modelled preparation-time value (before the 60% confidence adjustment). On modelled run cost alone, Catalyst breaks even at about 70 site work items a month (32% of the 218 projected) after the 60% confidence adjustment, and about 42 (19%) before it.
The dark box at the bottom is the honest part. Where it goes: 59% of the modelled run cost is the readiness baseline of the hosted agent behind chat and voice, not work. So the claim is not that waiting is free; it is that the work costs about 1.7 cents a shift at list rates, and any saving would come from fewer idle hours. What it leaves out: people time, validation and implementation. What it is not: a bill.
[If asked: Queue-driven workers that scale to zero (Azure Container Apps Jobs with KEDA) are built and measured: see the live proof of 23 November 2026. What is still design intent is running them at portfolio scale. Modelled, not measured: five always-on hosted agents at the cost model's baseline of US$4.75 a day each would be US$23.75 a day, so on that assumption ephemeral workers are cheaper until about 1,300 shifts a day. The 218 is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes. The Cost screen says Azure billing was not queried. The four baselines map to its categories Model inference (chat and Voice Live), Avatar and Speech, Compute and hosting, and Storage and observability; read the live shares there, because they move with what has been run. Once shifts have run, the workers' priced usage also feeds the Flux runtime line, so that screen reads a little higher than these baseline figures.]

## Slide 21: Every shift is a traceable chain from signal to human decision.

*How a shift runs · ~1:00*

- Site signals → study supervisor → Flux specialists → work board → human gate
- Every step is an ordered checkpoint: workflow ID, site scope, source, elapsed time

- Decorative icons: 5 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Here's the whole flow on one line. Site signals come in: a document status, an aggregate recruitment figure, a monitoring flag. The study supervisor selects only the allowed subset of work for that site. Flux opens scoped specialists. They return findings, each linked to its source record and to the knowledge rule that produced it, onto a work board. Anything that needs judgement becomes a gate with a named owner. And the human decision is recorded.
The point for a risk or audit colleague is the last line. Every step is an ordered checkpoint with a workflow ID, a site scope, a source and an elapsed time. It's an audit trail in the spirit of good clinical practice by construction, not by reconstruction, and it makes no compliance claim by itself.

## Slide 22: One pressure shift at BE-01: five tasks, two temporary specialists, four human decisions.

*One shift · real runtime, synthetic data · ~1:15*

- BE-01 pressure shift: 5 work items; 2 temporary specialists; 4 human decisions pending; 42 ordered checkpoints; 0 engine model calls
- Routine site: 1 item, no specialist. Missing signal (DE-01): a hold, never good news.
- The engine’s own receipt for a deterministic shift on synthetic site data: BE-01 pressure shift, no workers. With the worker plane on, the live specialist workers are counted apart (see the live-proof slide).
- Synthetic data; real runtime behaviour.

**Speaker notes**

These are the numbers from the demo you're about to see, produced by the actual runtime. A pressure shift at our Belgian site: five work items selected, two temporary specialists created and released by the engine, 42 ordered checkpoints, and four decisions waiting for named humans. The engine's own count of model calls is zero.
When the worker plane is on, the five specialists also run as live workers, and those are counted apart: that was the recorded run on the live-proof slide, about 24,000 tokens (measured) and about US$0.017 (priced from them). [If asked why two specialists but five workers: the engine's receipt counts the two roles it opens as specialists, and the other three work items use a tool or a service; with the plane on, each of the five work items also runs on its own worker.]
Two other cases to keep in mind. A routine site gets one item and no specialist at all, so no worker is started and nothing is spent on one. And a site with a missing recruitment signal gets a hold: Catalyst does not treat silence as good news, it routes it to the study lead.
The data is synthetic. The behaviour, the counts and the governance are real code. That distinction matters and I'll come back to it on the honesty slide.

## Slide 23: Start with four physical controls.

*Mission Control · the cockpit · ~0:15*

- Start with four physical controls.
- A status light
- A latched gate
- An optic
- A blank ticket
- No display faces yet.

- Picture: `art/photoreal/S5_widget_before_1080.png` (object `!!scene`). Alt text: Four physical controls on a light grey surface before their display faces are revealed: a status light, a latched gate, an optic and a blank ticket. Illustrative CGI render.

**Speaker notes**

A digital worker needs a cockpit, so here is what that means in two steps. First, four physical controls on a light grey surface: a status light, a latched gate, an optic and a blank ticket. They stand for four things a supervisor needs at a glance. They have no display faces yet.
[This is an illustrative CGI render, not a product photograph. The next slide is a PowerPoint Morph into the same scene.]

## Slide 24: Each becomes an interface component.

*Mission Control · the cockpit · ~0:45*

- Each becomes an interface component.
- A KPI card
- A pending human request
- The operating graph
- A work card
- Illustrative components, drawn from an earlier build of the interface (synthetic data).

- Picture: `art/photoreal/S6_widget_after_1080.png` (object `!!scene`). Alt text: Four flat glass and metal display tiles on a light grey surface showing a KPI, a pending request, the operating graph and a work card, drawn from an earlier build of the interface. Illustrative CGI render.
- Transition into this slide: Morph (by object, 1800 ms)

**Speaker notes**

[Transition: PowerPoint Morph. The four controls dissolve into four display tiles from the same camera. Morph dissolves the raster; it is not a 3D change.]
Each control becomes a component of Mission Control: a KPI card, a pending human request, the operating graph, and a work card for one unit of work. The tiles are crops of an earlier build of Mission Control on synthetic data. The same four components exist in the redesigned interface you will see in the live app, a headline number with its provenance badge, a request waiting in Gates, the Network graph and a card on the Work board, but they look different there. The number of nodes in the graph is a count of graph nodes, not of trials or sites.
[For the live deck: the film A4_widget_morph reshapes the geometry of these four controls in 3D.]

## Slide 25: Mission Control: the cockpit for a digital worker.

*Live demo · 15 minutes · ~1:45*

- Mission Control: the cockpit for a digital worker.
- The camera moves through the monitor into a Mission Control screen, on synthetic data.
- The screen in the render is an earlier build of the interface.
- Live app: https://catalyst-mission-control.azurewebsites.net/mission-control
- Switch to the live demo here.

- Film: `art/photoreal/video/A3_through_screen.mp4` (1920x1080, 5.0 s); poster frame, starts by itself on slide entry, muted, plays once and holds its last frame. Alt text: Film: the camera dollies from an oblique view of a desk monitor to a front-on view that fills the frame with a Mission Control screen, an earlier build of the interface, on synthetic data. Illustrative CGI render.

**Speaker notes**

[Switch to the live Mission Control here.]
Now let me show you that Monday: one site, one shift, on synthetic data. The four decisions you pictured are the four gates you are about to see waiting, and the software will decide none of them.
If a digital worker is going to own real jobs, somebody has to be able to see what she is doing. Mission Control is that view. The film starts by itself: the camera moves through the monitor into a Mission Control screen. It is a render for orientation, and it shows an earlier build of the interface. What you will see next is the real application, the redesigned Mission Control, running on synthetic Zennevalle data.
[The rest of these notes are for the first two minutes of the demo: say it at the Overview, not on this slide.]
In the live app, open the Catalyst lens on Overview. It is simple first: the Waiting-on-you hero, the decisions waiting on a person, none of them decided for you; four supporting numbers, work in flight, what it costs per week, the modelled value per month and the engine, whose own count of model calls is zero (its specialists are counted apart); and a provenance badge on every number: Synthetic, Estimated, Measured, Target or Sourced. Every headline unfolds into the detail behind it. The menu reads Overview, Flux, Gates, Work, Impact, Cost, Mind, Network, Voice and Profile, and the Operations lens holds the portfolio, studies and sites, signals, regulatory, systems, people and digest.
The line to land: this is the cockpit for a digital worker. A person can supervise a worker they can see.

## Slide 26: Mission Control: the cockpit for a digital worker.

*Mission Control*

- Real screenshots of the redesigned Mission Control on synthetic data: Overview, Flux, Gates, Network (crops of four screens).
- Fictional people with AI-generated portraits.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/tile-overview.png`. Alt text: Detail of Catalyst Overview: the waiting-on-you hero with the most urgent decisions and the story strip of studies, sites, Flux shifts, gates and evidence.
- Picture: `shots/ui/tile-flux.png`. Alt text: Detail of Flux after a shift: the shift lifecycle with temporary specialists opening and releasing.
- Picture: `shots/ui/tile-gates.png`. Alt text: Detail of Gates: the inbox of requests waiting on a person and the open decision card.
- Picture: `shots/ui/tile-network.png`. Alt text: Detail of the Network Starfield: illustrative portraits of people around Catalyst, with studies and sites as marks.

**Speaker notes**

[Switch to the live Mission Control here.]
If a digital worker is going to own real jobs, somebody has to be able to see what she is doing. Mission Control is that view, and these are real screenshots of the redesigned interface running on synthetic Zennevalle data. The tiles are crops of four screens. It is simple first: the Overview opens with what is waiting on a person, every number carries a provenance badge, and every headline unfolds into the detail behind it.
Top left, Overview: the Waiting-on-you hero, and the strip that runs from studies and sites through Flux shifts and gates to evidence. Top right, Flux: a shift lifecycle in which temporary specialists open for a task and are released. Bottom left, Gates: the decisions waiting on a person, with a decision card, the clock and the owner of record. Bottom right, Network: the Starfield, with AI-generated portraits of the fictional people around Catalyst, and the agents, gates, studies and sites.
The line to land: this is the cockpit for a digital worker. A person can supervise a worker they can see.

## Slide 27: Overview: what is waiting on a person comes first, and every number says where it came from.

*Mission Control · Overview*

- Every number has a provenance badge (Synthetic, Estimated and Measured here; Target and Sourced on other screens).
- Catalyst prepared each decision and stopped at the gate. Nothing is decided on the person’s behalf.
- Earlier build: the engine tile is the engine’s own 0 model calls; live specialist workers are counted apart.
- Screenshot: Overview: the first screen. Every number has a provenance badge.
- Screenshot: One click unfolds a headline into the numbers behind it.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/overview.png`. Alt text: Catalyst Overview: a hero for the decisions waiting on a person, with the three most urgent as rows with portraits, four supporting numbers (work in flight, weekly cost, modelled value, the engine) and a provenance badge on every figure.
- Picture: `shots/ui/overview-unfolded.png`. Alt text: The Overview waiting-on-you headline unfolded into its key numbers (sign-offs, reviews, over SLA, oldest wait, next deadline, decided so far), each with a provenance badge: one click opens the detail behind a number.

**Speaker notes**

This is the first screen of the redesigned Mission Control, a real capture on synthetic Zennevalle data, with AI-generated portraits of fictional people. It is simple first. The hero is the one thing that matters to a person: the decisions waiting on you. In this capture there are six open requests across the focus sites, one level-three sign-off and five level-two reviews, none over its SLA; the BE-01 shift on the Flux slide raised four of them. The three most urgent are shown as rows, each with the owner of record. Underneath are four supporting numbers: work in flight, what it costs per week, the modelled value per month, and the engine, whose own count of model calls is zero. Work in flight counts the active, waiting and review cards, ten in this capture; the queued and done cards are not in flight. The tool-call list further down says Live, every 5 seconds: that is a refresh indicator, and the data is synthetic.
Every number carries a provenance badge. Synthetic means it comes from the synthetic domain pack. Estimated means modelled from stated assumptions. Measured means counted by running code. Target and Sourced are the other two kinds. And every headline unfolds: on the right, one click opens the waiting-on-you hero into the numbers behind it, the sign-offs and the reviews, how many are over their SLA, the oldest wait, the next deadline and how many have been decided so far.
The sentence on the screen is the one to read aloud: Catalyst prepared each one and stopped at the gate. Nothing has been decided for you.
[This capture is an earlier build. Its engine tile is the engine's own count, zero model calls; in the current app the live specialist workers are counted beside it: tokens and seconds measured, dollars priced, not billed. See the live-proof slide.]

## Slide 28: Flux: one BE-01 shift, two temporary specialists, four requests waiting for a person, 0 engine model calls.

*Mission Control · Flux*

- Earlier build, a deterministic shift: the engine makes 0 model calls. The live specialist workers came later (see Live proof).
- Counts are from this capture, a real Start shift on synthetic data. Nothing is approved, signed or submitted by the shift.
- Screenshot: Flux after Start shift: specialists open for a task, then release.
- Screenshot: Earlier build, no workers: 0 engine model calls.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/flux.png`. Alt text: Flux after a real Start shift for BE-01 under pressure: five capability lanes, two of them temporary specialists that opened, read one source each and were released, with who each result is waiting on.
- Picture: `shots/ui/flux-receipt.png`. Alt text: The Flux receipt for the BE-01 shift, from an earlier build before the live specialist workers: the Flux engine made 0 model calls; five work items, two temporary specialists, four requests waiting for a named person and no holds, with the board of findings and who decides each.

**Speaker notes**

A real run of Flux, started by a real click on Start shift for the Belgian site under pressure and executed by the actual runtime on synthetic data. This capture is an earlier build, from before the live specialist workers: it is a deterministic shift. On the left is the shift lifecycle: Flux core on top, which is deterministic and decides nothing for a person, then five capability lanes, two of which are temporary specialists. Each of those opened for one task, read one source and was released. The lifecycle is replayed for readability: the shift itself took a few milliseconds. The run form above this crop reports 42 ordered checkpoints, and each result says who it is waiting on, apart from the monitoring task, which is scheduled locally and reversible.
The L2, L3 and L4 tags on the lanes are the capability's autonomy level; the level on a gate in Gates is the gate's own. On the right is the receipt: zero model calls, five work items, two temporary specialists, four requests waiting for a named person, and no holds. The board lists the findings and who decides each. Zero model calls is true of the engine by construction: Flux is deterministic and has no model client. Since this capture the specialists can also run as live workers, and their tokens and priced cost are counted apart, as on the live-proof slide. Nothing was approved, signed or submitted.

## Slide 29: Gates: every decision has a named owner, a clock and a rule for what happens if nobody acts.

*Mission Control · Gates*

- By design, an authenticated person approves, edits or declines; the model cannot record an approval.
- The open card is an L3 sponsor sign-off: Catalyst prepared it; nothing is sent until a person decides.
- Screenshot: Gates: decision card, clock, owner of record, escalation contact.
- Screenshot: Gate catalogue: seven gates, four in view; owner and clock for each.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/gates.png`. Alt text: Gates: the list of requests waiting on a person, most urgent first, and the open decision card with what Catalyst proposes, the clock, the named owner and the escalation contact with portraits, and what happens if nobody acts.
- Picture: `shots/ui/gates-catalogue.png`. Alt text: Gates, Gate catalogue tab: the autonomy levels L2, L3 and L4 and the gates, each with an owner, an escalation contact, a clock, what Catalyst may do and where it stops.

**Speaker notes**

This is where the human-in-the-loop design becomes concrete. On the left is the Gates screen: the requests waiting on a person, most urgent first, and the open decision card. The card shows what Catalyst proposes, why it needs a person, the evidence, the clock, the owner of record and the escalation contact, and what happens if nobody acts. In this capture it is a level-three sponsor sign-off on a CTIS amendment checklist: Catalyst assembled it, and nothing has been transmitted and no signature has been applied while sign-off is pending. The evidence chips include the clocks for this kind of submission: validation 6 days and Part I assessment 38 days, marked as a substantial modification. That matches the ribbon the Regulatory screen draws for the same amendment, and it is not the 10 and 45 days that apply to a new initial application. If nobody acts, the request stays open and, past its SLA, Catalyst drafts a firm nudge and escalates to the named contact. Nothing is approved, declined, sent or signed on anyone's behalf.
On the right is the gate catalogue: seven gates, each with an owner, an escalation contact, a clock, what Catalyst may do and where it stops; the cards above the table summarise them by autonomy level, four at L2, three at L3 and none at L4. The level on a gate is the gate's own, while the L2, L3 and L4 tags on the Flux lanes are the capability's autonomy level, so the same piece of work can carry two levels. The decision is recorded by an authenticated human approver: approve, edit and approve, or decline. In this build the cards go to the Sponsor approver, who stands in for the owner of record. The model has no way to record or send an approval. The people shown are fictional, with AI-generated portraits.

## Slide 30: Work and Network: the board mirrors Flux, and the Starfield shows who is connected to what.

*Mission Control · Work and Network*

- Cards move only when Flux does: nothing on the board can be dragged, and decisions are made in Gates.
- A pink ring with a lock marks a person who owns a human gate with a request open.
- Screenshot: Work: the board mirrors Flux. Decisions are made in Gates.
- Screenshot: Network: the Starfield. Most portraits are AI-generated.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/work.png`. Alt text: Work: the board of cards in five lanes (queued, active, waiting, review, done), mirroring the Flux shift state, with owners and portraits. Decisions are made in Gates, never here.
- Picture: `shots/ui/network.png`. Alt text: Network: the Starfield, with people as illustrative portraits and agents, gates, studies and sites as marks around Catalyst; a pink ring with a lock marks a person who owns a human gate with a request open.

**Speaker notes**

Two ways to see the work. On the left, Work: the board has five lanes, queued, active, waiting, review and done, and it mirrors the state of the Flux shift. Cards carry an owner, the tools and the specialists involved. Nothing on the board can be dragged, because decisions are made in Gates, never here. Above the board, outside this crop, Catalyst shows its next best action, chosen from the board; in this capture it is the RFI response: the twelve-day clock runs to 28 November, and the Sponsor Signatory must sign off before anything is submitted. The Power App, FlightDeck, is not configured in this build, so this is the in-app view of the same records.
On the right, Network: the Starfield. Most people are shown as AI-generated portraits of fictional people, and a few as initials; the agents, gates, studies and sites are marks around Catalyst. A pink ring with a lock marks a person who owns a human gate with a request open. It is a way of seeing how everything connects, rather than a list.

## Slide 31: Operations lens: the portfolio against the case targets, and the studies and sites behind it.

*Mission Control · Operations lens*

- Every case target is a target: none has been achieved, and every current value is synthetic.
- The Operations lens sits behind the lens switch; Catalyst is the other lens.
- Screenshot: Portfolio: baseline, synthetic current value, target. Never "achieved".
- Screenshot: Studies and sites: enrolment against plan, and the signals behind it.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/portfolio.png`. Alt text: Portfolio: the case KPI furthest from its target as a bullet bar from baseline to target, three more case KPIs, studies by health, and the plain statement of what the page does not claim.
- Picture: `shots/ui/studies.png`. Alt text: Studies and sites: studies needing attention, enrolment against plan, TMF completeness, and the named studies grouped by health with enrolment against plan.

**Speaker notes**

Switch the lens and Mission Control becomes the sponsor's operations view. On the left, Portfolio: the case targets, each drawn from its baseline to its target with a synthetic current value in between. The one furthest from its target comes first, the monitoring cost index. Every target says target, not achieved, and the page ends with a plain statement of what it does not claim. The current values are synthetic: they show how the scoreboard works and are not a measured result from any real trial.
On the right, Studies and sites: the studies needing attention, enrolment against plan, TMF completeness, and the twelve named studies grouped by health. They are twelve of the 120 trials. Among the headline tiles, two of the five focus sites need attention: BE-01 under pressure, and DE-01 with a missing signal. A missing signal is shown as a hold, never as good news.

## Slide 32: Regulatory: sourced EU median 101 days (Q3 2026), with each CTIS clock drawn as a ribbon.

*Mission Control · Regulatory*

- The 101-day median is Sourced (ACT EU, July to September 2026); the earlier 109-day report is shown separately, never blended.
- The Annex 2 date is Sourced; its days-away count runs from the synthetic demo date, and every submission is synthetic.
- Screenshot: Regulatory: EU median 101 days (Q3 2026), sourced.
- Screenshot: CTIS clocks: solid done or running, dashed forecast, hatched RFI window.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/regulatory.png`. Alt text: Regulatory: CTIS items due in 14 days, clocks paused by an RFI, items awaiting sponsor sign-off, the sourced EU median of 101 days (ACT EU, July to September 2026) with the earlier 109-day report shown separately, and the ICH E6(R3) Annex 2 countdown.
- Picture: `shots/ui/regulatory-clocks.png`. Alt text: Regulatory, CTIS clocks: one ribbon per submission, solid where done or running, dashed where forecast, hatched for the RFI response window, with the demo date and the end-of-year clock stop marked.

**Speaker notes**

The tiles at the top are the dates that matter, counted from the demo date: CTIS items due in the next fourteen days, clocks paused by a request for information, items awaiting sponsor sign-off, the EU median from submission to decision for new initial applications, and the countdown to ICH E6(R3) Annex 2 on 15 January 2027. The median and the Annex 2 date carry the Sourced badge. The median is 101 days, from the ACT EU report for July to September 2026; the earlier report, 109 days for April to June 2026, is shown separately and never blended. The days-away figure counts from the demo date, which is synthetic, and the items awaiting sponsor sign-off are calendar entries, so the count can differ from the number of requests in Gates.
Below, the CTIS clocks, one ribbon per submission: solid where done or running, dashed where forecast, hatched for the RFI response window, with the demo date and the end-of-year clock stop marked. The submissions are synthetic, and the clocks drawn are the demo's model of the Clinical Trials Regulation timelines, for example six days to validate and 38 for Part I for a substantial modification, and twelve days to answer a request for information. Check any specific clock against the regulation for its submission type before relying on it. The readiness checks lower on the same screen are design postures, not compliance claims. Catalyst tracks the clocks and prepares the packet; it cannot sign or transmit.
[Currency check: the July to September 2026 report (data to 30 September 2026) was the latest ACT EU report when this deck was built. Say "in the July to September 2026 report" and name it. The earlier reports (109 days for April to June 2026, 118 days for January to March 2025) are separate and are never averaged or blended. ACT EU publishes one each quarter, so look for a newer one before you present.]

## Slide 33: Impact and Cost: estimates, not savings, bills or ROI.

*Mission Control · Impact and Cost*

- Modelled estimates, rounded (all Estimated): about US$765 of modelled value a month; about US$244 of modelled cost to run a month; about 3.1x; 60% confidence applied; basis 218 site work items a month × US$5.85 × 60% confidence, preparation time only
- Azure billing is not queried: these are modelled figures, not a bill; nothing is saved or achieved
- Earlier build: its Cost screen counts Flux shifts at US$0.00 (0 model calls, 0 tokens). The live specialist workers now have their own line: tokens and seconds measured, priced at about US$0.017 a shift.
- Screenshot: Impact: each orb is a use case, sized by modelled value (per month).
- Screenshot: Cost breakdown, per week (about US$56): hatched bars are modelled.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/impact-orbs.png`. Alt text: Impact, Orbs view: each orb is a use case sized by its modelled value and grouped by domain; hatched orbs support other use cases and claim no value. Click one for its formula, evidence and owners.
- Picture: `shots/ui/cost-breakdown.png`. Alt text: Cost with its breakdown open: the weekly run rate as a waterfall by category, largest first, drawn hatched because every bar is modelled, with the categories that had no spend this week listed below.

**Speaker notes**

Impact and Cost are the same numbers from two sides, and they tie out. The figures across the top are the modelled ones: about US$765 a month of value, from 218 site work items a month at US$5.85 each of preparation time, at 60 percent confidence, against about US$244 a month to run Catalyst. That is about 3.1 times. All of it is labelled Estimated on screen.
Below, on the left, the Impact orbs: each orb is a use case, sized by its modelled value and grouped by domain. Hatched orbs support other use cases and claim no value. Click one for its formula, evidence and owners. On the right, Cost with its breakdown open: the weekly run rate as a waterfall by category, largest first, drawn hatched because every bar is modelled.
Read the banner at the top of the Cost screen aloud: Azure billing was not queried, so nothing on the page is a bill. Impact says it too: nothing is measured, billed or achieved, and the value is preparation time, not an outcome such as an activation or a closed query. Assisted hours are equivalent effort, not time handed back, and the cost per completed task reads No signal. Some categories, such as model inference and the avatar, carry a modelled baseline, so they show a cost even though no voice session ran in this build: it is a rate-card model, not measured usage. The Flux engine makes zero model calls, and this earlier build's Cost screen counted Flux shifts at US$0.00 on that basis. Since this capture the live specialist workers have their own line, counted from measured tokens and seconds and priced at list rates: about US$0.017 a shift, an estimate and not a bill. We would rather show a smaller, true number than a large, unsupported one.

## Slide 34: Every shift leaves an ordered trace.

*The audit trail · ~1:00*

- Every shift leaves an ordered trace.
- Signal → Scope → Source → Finding → Gate → Decision → Receipt → Audit ready
- Every checkpoint carries a workflow ID, a site scope, a source and an elapsed time.

- Picture: `art/photoreal/S3_receipt_1080.png` (object `!!scene`). Alt text: An unspooling paper evidence strip bears grouped registration marks beside a fine light guide.

**Speaker notes**

Trust in a digital worker rests on evidence, so this shows what every shift leaves behind. Follow the chain on the left: a signal, its scope, its source, a finding, a gate, a decision, a receipt, and at the end, audit ready. The strip of paper is that receipt.
The key phrase is ordered trace. Every checkpoint carries a workflow ID, a site scope, a source reference and an elapsed time. If a number or an approval cannot be traced, it does not count. For anyone worried about good clinical practice, an audit or EU AI Act transparency, this is the slide to show: the worker doesn't just do the job, it leaves a record an auditor can follow. That is evidence of traceability, not a compliance claim.

## Slide 35: A CMO can say yes because the software can never grant itself authority.

*Safe by construction · ~1:00*

| Risk | Control in the design |
|---|---|
| Participant harm or contact | Recruitment is L2, aggregate signals only; no health records, prescreening or outreach |
| Unauthorised regulatory action | CTIS preparation only; sponsor signatory signs; nothing is transmitted |
| Data integrity | No EDC writes; queries are drafts routed to the data manager |
| Self-approval | Approval tools hidden from the model and denied; decisions need an authenticated approver and are final |
| Missing or unknown evidence | A missing signal is a hold; unknown tools are denied |
| Auditability and transparency | Ordered checkpoints, source references, provenance labels |

**Speaker notes**

If you're the Chief Medical Officer, this is the slide that matters. Each risk on the left has a control on the right, and the controls are in code, not in a policy document.
Participant harm: recruitment works on aggregate signals only, no health records, no outreach. Unauthorised regulatory action: CTIS preparation stops at the sponsor signatory and nothing is transmitted. Data integrity: no writes to the EDC, queries are drafts for the data manager.
Self-approval is the one I want you to remember. The tools that record or send an approval are hidden from the model and denied by the dispatcher. A decision needs an authenticated human approver, and once made it is final.
Missing evidence becomes a hold, never an assumption. And every finding carries a source reference and a provenance label, which supports the transparency expectations of good clinical practice and the EU AI Act. We do not claim compliance.

## Slide 36: Same Catalyst, same gates, different human surfaces.

*One governed core · ~0:45*

- Teams. Voice. Avatar.
- Same Catalyst, same gates, different human surfaces.
- A request that needs an approval needs the same approval on every surface.
- The monitor in the render shows an earlier build of the interface.

- Picture: `art/photoreal/H4_cockpit_1080.png` (object `!!scene`). Alt text: A desk with a monitor showing an earlier build of Mission Control, a keyboard and a mouse. Illustrative CGI render.

**Speaker notes**

[Show the Teams, voice and avatar path only if it is configured; otherwise describe it and do not claim a live call or session.]
There is one governed core, and three human surfaces: Teams, voice, and an avatar. The monitor on the desk stands for any of them. The design choice that matters is what is shared. It is the same Catalyst underneath, with the same tools and the same gates on every surface. The avatar is not a separate, looser bot. A request that needs an approval needs the same approval whether it arrives in chat, on a call or through the avatar. People choose how they want to engage; the controls don't change.
[The monitor in the render shows an earlier build of the interface; the live app is the redesigned Mission Control.]
[Status, if asked: a live Teams call connected on 22 November (what was said on it is not on record); Teams chat and card delivery are built but not verified live; no spoken avatar session has been run live yet.]

## Slide 37: Voice and Mind: tool calls are listed in the rail and kept in the flight recorder.

*Mission Control · Voice and Mind*

- This local build has no Azure voice endpoint: the tile says so, and no live avatar session is claimed.
- Each call shows whether its connector is simulated or in-process; in-process calls still read synthetic data.
- Earlier build, before the live workers: here the specialists read fixtures in process, in milliseconds.
- Screenshot: Voice: tool calls land in the rail (all sources; no session running).
- Screenshot: Mind: flight recorder for the BE-01 shift: ordered events, four gates.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/voice.png`. Alt text: Voice: the avatar tile, which opens only on a click, beside the tool-call rail listing each call with its connector and whether it was simulated or in-process. This local build has no Azure voice endpoint, so the tile says so, and the rail shows all sources because no voice session is running.
- Picture: `shots/ui/mind.png`. Alt text: Mind: the flight recorder filtered to BE-01, narrative view: the ordered events of a Flux shift at BE-01 (pressure scenario), its five tool calls, and the four human gates it raised with the named people who own them.

**Speaker notes**

Two screens, one idea: you can see what Catalyst is doing. On the left, Voice: an avatar tile that opens only on a click, beside the rail of tool calls. Every call is listed with its connector and whether it was simulated or in-process; the same Flux read can be tagged simulated in Flux and in-process here, and both mean the connector runs inside the app on synthetic data. In this capture no voice session is running, so the rail has been switched to All sources to show calls: by default it lists only calls from voice, and stays empty until someone talks. The tile says Voice Live is not configured: this local build has no Azure voice endpoint and no speech avatar, so there is no talking face. That is the honest state, and we do not claim a live avatar session here. The presenter is a synthetic, AI-generated avatar of a fictional role, not a real person. It can be the Azure speech avatar or the D-ID humanoid: same prompts, same tools, same gates.
On the right, Mind, the flight recorder, filtered to the BE-01 shift. The same recorded events can be read as a narrative, a waterfall or raw. Here are the shift's ordered events and the four human gates it raised, each with the named person who owns it. Tool calls are Measured, and the count of model calls by the Flux engine is zero by construction, because the engine has no model client; the specialist workers' calls are counted apart (this capture predates them: its specialists read fixtures in process, in milliseconds, where a live worker reads the stand-in systems and takes seconds). It is the audit trail: if a call or a number cannot be traced here, it does not count.

## Slide 38: Teams call control: built, but setup is incomplete in this build, so no live call is claimed.

*Mission Control · Voice, Call me in Teams*

- The Call me in Teams button stays off until the readiness checks pass.
- On this local build all five are missing: Azure Communication Services, a public callback host, a realtime voice model, a Teams resource account and the tenant step.
- A call starts only when you press the button.
- By design (not in this view): The call brief, prepared in advance, forbids signing, EDC writes or CTIS submission during the call.
- By design (not in this view): No live Teams call is shown in these screenshots.
- Screenshot: Teams call control: setup is incomplete here, so the button is off.
- Real capture, Catalyst build c797907, 21 Nov 2026, before the live workers.

- Picture: `shots/ui/voice-teams.png`. Alt text: Voice, Call me in Teams: the readiness checks for a Teams call (Azure Communication Services, public callback host, realtime voice model, Teams resource account, tenant step) all marked missing on this local build, and the call button disabled.

**Speaker notes**

This is the Teams call control on the Voice screen: click-to-call, where Catalyst phones a person you choose, for example a named approver when a human gate is waiting. A call starts only when you press the button. The call brief is prepared in advance: open as Catalyst, say a gate is waiting, ask for the approver's direction, and do not contact a participant, sign for the sponsor, write to EDC or submit to CTIS during the call.
Be straightforward with the panel about status. In this capture the readiness checks for a Teams call are all missing, so the button is off: Teams calling needs an Azure Communication Services connection, a public callback host, a realtime voice model, a Teams resource account and a Teams administrator's step to authorise the ACS resource. This is a local build, so we show the design and the controls, and we do not claim a live Teams call from these screenshots. On the deployed host the setup is in place: a live call connected on 22 November, though what was said is not on record.

## Slide 39: The Monday story, line by line.

*Back to the opening · ~1:15*

| In the story | What Catalyst is designed to do | Where you see it |
|---|---|---|
| Nothing is on fire. | Each shift reads typed site signals and opens only the specialists they call for. A routine site gets one item, no specialist and nothing for a person. | Overview, Flux |
| A missing document was spotted. | Site start-up (L3) tracks regulatory and contract documents and raises a specific blocker to the Site Lead. It cannot activate a site. | Gates, Work |
| The briefing is already drafted. | Recruitment (L2) flags an aggregate shortfall and drafts a staff briefing, shown in the demo as a preview on its gate. No health records, no participant contact. | Gates |
| The query has its clarification ready. | Query resolution (L3) drafts an administrative clarification for the Data Manager, a preview on its gate in the demo. It cannot amend EDC data. | Gates, Work |
| The checklist is assembled. | CTIS preparation (L3) prepares the amendment cover checklist for the Sponsor Signatory, a pending gate in the demo. Only the Sponsor Signatory signs; nothing is transmitted. | Gates, Regulatory |
| One small thing was just done. | Risk-based monitoring (L4) places one reversible, internal remote-review task on the work board. | Work |
| Four decisions, each with an owner, the evidence and a clock. | Every gate names an owner of record and an escalation contact, lists its evidence and has a decision window (24, 24, 48 and 72 hours in the demo). | Gates, Overview |
| Nothing was signed or submitted. | Hard stops: no signature, no submission, no participant contact. The model cannot record an approval; a person must. | Gates, Mind |

Design intent, not a result. In the demo someone starts the shift, each draft is a preview on a pending gate, and nothing is signed, sent or submitted.

**Speaker notes**

This slide is for the reader. It takes the opening story one line at a time and shows what Catalyst is designed to do behind each line, and which screen in the demo shows it.
Nothing in the story is a result. It is design intent, told as a picture, and every row is something you can see on synthetic data: in the demo someone starts a shift at the Belgian site BE-01, and it produces five work items, two temporary specialists and four decisions waiting for named people, none of them decided. Each draft is a preview on a pending gate, not a finished document. The decision windows of 24, 24, 48 and 72 hours are the ones in the gate catalogue; the owners are the Site Lead, the Data Manager, the Site Clinician and the Sponsor Signatory.
The last row is the one to remember: no signature, no submission and no participant contact, and the model cannot record an approval. A person must.

## Slide 40: The chassis is fixed. The domain is swappable.

*The platform · ~0:45*

- The chassis is fixed. The domain is swappable.
- Next domain: An empty slot
- Clinical site operations: Catalyst
- Finance: A digital CFO worker
- Governance foundation: Fixed

- Picture: `art/photoreal/H2_core_1080.png` (object `!!scene`). Alt text: A clear optical sphere sits on a graphite base surrounded by removable, teal-indicated modules.
- Film: `art/photoreal/video/A1_core_loop.mp4` (1920x1080, 6.0 s); poster frame, starts by itself on slide entry, muted, loops. Alt text: A cassette undocks from the optical core and returns in a six-second loop.

**Speaker notes**

Now the part that makes this a platform and not a one-off. Underneath Catalyst is a chassis. Read the stack on the left from the bottom: the governance foundation is fixed. On top sit swappable domain layers. Finance is a digital CFO worker, which we built the same way. Clinical site operations is Catalyst. And the top layer is a next domain, an empty slot waiting for the next job.
On the right, a module leaves its seat on the same optical core and returns: the domain is swappable, the chassis never moves. Flux runs the work, governance stays fixed, the domain changes. When someone asks what about another process, the answer is that we change the domain layer and keep the controls.

## Slide 41: Built on the Microsoft stack, with the governance in code.

*Technical backup*

- Experience: Mission Control (App Service, Entra sign-in), Teams and calling (calling wired on the deployed host), voice and avatar pages
- Agents: Catalyst supervisor; Flux engine (deterministic code, no model client); HITL approvals and tool policy
- Worker plane: gateway (Entra token only; it mints each worker's powers); Container Apps Job triggered by KEDA, one execution per specialist; Microsoft Agent Framework agent on gpt-5-mini through Foundry with read-only, site-scoped tools
- Services: Azure OpenAI, Voice Live, Speech avatar; ACS (Teams calling, wired on the deployed host); D-ID option; Cosmos, Storage; App Insights and Log Analytics (deployed host)
- Live: the Flux engine and governance; the worker plane on Azure, reading 4 of 13 systems as live stand-ins (eTMF on Blob Storage; CTMS, EDC and the CTIS calendar on Cosmos DB) that hold synthetic data. The other 9 are fixtures; no sponsor system is read. Graph and WorkIQ: live only where configured.

**Speaker notes**

For the technical panel members. Three layers, and a worker plane beside them.
The experience layer is Mission Control, a web app on Azure App Service, with Entra sign-in, plus Teams. The agent layer is the Catalyst supervisor and the Flux engine, which runs deterministic shifts against a domain pack and connectors; the HITL approval module sits here. The services layer is Azure OpenAI and Voice Live for voice, Azure Speech for the avatar, D-ID as an alternative avatar, Azure Communication Services for Teams calling, Cosmos DB for state, Storage, and, on the deployed host, Application Insights with Log Analytics (the local demo build does not send to them).
Beside them runs the specialist worker plane. A gateway accepts only an Entra token for its own app registration and mints each worker's powers from a catalogue. An Azure Container Apps Job, triggered from a queue by KEDA, runs one execution per specialist: a Microsoft Agent Framework agent on gpt-5-mini through Foundry, with read-only, site-scoped tools. It reads four live stand-in systems with a managed identity over private endpoints: the eTMF on Blob Storage, and the CTMS, EDC and CTIS preparation calendar on Cosmos DB. They hold synthetic data. The other nine of thirteen systems are fixtures, and no sponsor system is read.
Be ready to say what is live and what is not: the Flux engine and the governance behaviour are real; the worker plane is real on Azure, proven on 23 November (31 of 31 checks on the plane, 27 of 27 from Catalyst's own code, and the deployed host dispatching seven workers with its own managed identity); the Azure services are real where they are configured, and a local build such as the one in the screenshots has no Azure voice endpoint and no Teams calling set up; Teams calling is wired on the deployed host, where a live call connected on 22 November, but what was said is not on record; the data in the stand-ins and the sponsor connectors are synthetic; Microsoft Graph and WorkIQ are live only where configured. Not claimed: portfolio-scale operation, or a validated GxP system.

## Slide 42: Earn autonomy in stages: shadow first, then supervised, then scale.

*Path to value (proposal) · ~1:00*

- 0–90 days: shadow pilot. Read-only on 2 studies and 5 sites; agree the baseline with Clin Ops and Finance. Exit: baseline agreed; findings match human review.
- Months 3–6: supervised gates. Live L2/L3 handoffs; measure activation days, query ageing, gate wait time. Exit: measured change on controllable time.
- Months 6–12: scale with assurance. More studies; L4 reversible monitoring tasks; validation. Exit: sponsor and quality sign-off.
- This is a proposal.

**Speaker notes**

How would we actually start? We would not switch anything on. We earn autonomy in stages.
Phase one, the first ninety days, is a shadow pilot. Catalyst is read-only on two studies across five sites. It drafts, humans do the work as they do today, and we compare. The most important output is an agreed baseline, because without a baseline from Clinical Operations and Finance, we can't prove anything later.
Phase two, months three to six, is supervised: live gate handoffs at level two and three, and we measure activation days, query ageing, and how long a gate waits for its owner.
Phase three, months six to twelve, is scale: more studies, level four for the reversible monitoring tasks, and the validation and independent assurance work that any production use would need.
This is a proposal. The exit criteria are what stop us from scaling on enthusiasm instead of evidence.

## Slide 43: Three decisions we need from this panel.

*The ask · ~1:00*

1. Sponsor a 90-day shadow pilot (two studies, five sites, read-only)
2. Name the human gate owners and service levels
3. Agree the baseline and measures with Clinical Operations and Finance first

**Speaker notes**

So what do we need from you? Three decisions, and none of them is a technology purchase.
One: sponsor a ninety-day shadow pilot on two studies. Read-only, no change to validated systems.
Two: name the human gate owners and their service levels. This is the part that makes the design real. Catalyst routes to named people with a time limit, so someone has to be named: for example the Head of Clinical Development as executive sponsor, the CMO's delegates for approval, the data manager, the site leads and the sponsor signatory.
Three: agree the baseline and the measures with Clinical Operations and Finance before we start, so that in ninety days we are arguing about evidence rather than impressions.
That is the end of the business section. The demo screens are earlier in this deck, and the questions and backup follow. If you remember one thing: agents own the follow-through, humans own the decision.


# Questions and backup

## Slide 44: Questions from the executive side.

*Business and risk (1 of 2)*

- **What is the return?** Targets, not results: start-up 7 to 4.2 months, 75% recruitment, −30% monitoring cost. A Phase III month is worth EUR 20–40M (case assertion). We show only a modelled estimate (about US$765 of value, at 60% confidence, vs US$244 of cost a month); the pilot measures it.
- **Why not another CTMS or RBQM module?** Those systems record and score. Catalyst is the follow-through layer across them: it notices, assembles evidence and routes to the named human. It sits on top; it does not replace them.
- **What happens when it is wrong?** It cannot act past a gate: no EDC writes, no participant contact, no CTIS transmission. Every finding is source-linked, a human decides, and missing evidence becomes a hold.
- **Who is accountable?** The named human gate owner. Catalyst prepares; the sponsor signatory signs; the CMO holds approval authority.
- **What does it do to our CRAs?** It is designed to take the chasing, not the judgement, and could free time for risk-based work. Whether that happens, and whether it means redeployment, is something the pilot should test, not something we assert.
- **How fast can we start?** A 90-day shadow pilot: read-only, two studies, five sites, no change to validated systems. The first deliverable is an agreed baseline.

**Speaker notes**

Practise these answers out loud. Each one names the limit first, then what the pilot would do about it. If a question drifts toward a claim we cannot support (savings, validation, regulatory acceptance), agree with the limit.

## Slide 45: Regulation, cost and data.

*Business and risk (2 of 2)*

- **Does it shorten CTIS approval?** No. Statutory clocks (10-day validation; 45-day Part I and Part II in parallel) do not move; the real median was 101 days in the July to September 2026 ACT EU report. Catalyst targets the avoidable delay around them; the pilot would measure it.
- **What does it cost to run?** Modelled at about US$244 a month to run (Estimated; no people time or validation). The Flux engine makes zero model calls; a shift's live workers use about 24,000 tokens (measured), about US$0.017 priced. Azure billing is not queried: modelled or priced, not billed.
- **Is the EU AI Act a problem?** It needs a formal classification per use case. Design stance: a human decides, transparency where participants are touched, no profiling of participants. AI literacy has applied since Feb 2025; Annex III obligations are now 2 Dec 2027.
- **Is it GxP-validated?** No. This is a reference implementation on synthetic data. Validation belongs to the pilot-to-production path.
- **Where does the data live?** The demo uses synthetic data only. In production: the sponsor tenant and an EU region. Catalyst needs no health records (recruitment uses aggregate signals); any study data stays under ethics-committee approvals, with blinded data kept separate.
- **Why Belgium, and why now?** The case sponsor is Brussels-area, so Belgium is its home market. ICH E6(R3) has been in force since 23 Jul 2025 and CTIS performance is published, so sponsors are expected to show risk-based quality management.

**Speaker notes**

The CTIS answer is the one to get exactly right: statutory clocks do not move. Quote the real median of 101 days from the ACT EU report for July to September 2026, and name the report. On the AI Act, say a formal classification is needed per use case, and describe the design stance. Do not claim compliance. On cost, give the modelled figure, about US$244 a month, and say it is an estimate: Azure billing is not queried. If asked what an agent run costs, the specialists' tokens are measured: about 24,000 tokens a shift, which is about US$0.017 priced at list rates, not billed.
[Currency check: the July to September 2026 report (data to 30 September 2026) was the latest ACT EU report when this deck was built. Say "in the July to September 2026 report" and name it. The earlier reports (109 days for April to June 2026, 118 days for January to March 2025) are separate and are never averaged or blended. ACT EU publishes one each quarter, so look for a newer one before you present.]

## Slide 46: Questions from the technical side.

*Technology and governance*

- **Is this an LLM agent?** The Flux engine is not: it is deterministic code, typed signals and a fixed manifest. Its specialists can run as live workers, each a Microsoft Agent Framework agent on gpt-5-mini through Foundry, and they only draft. Chat and voice are separate model channels.
- **How do you stop hallucinated routing?** Routing is code, not prompt. The supervisor selects from a fixed manifest; unknown tools are denied; a missing signal produces a hold.
- **How are specialists isolated?** Each live specialist is its own Container Apps Job execution. Its tools are read-only and site-scoped; the gateway mints its powers, so a caller cannot widen them (422), and an invented evidence reference is dropped. With the plane off, it is a scoped in-process role.
- **What stops the model approving?** Approval-recording and card-sending tools are hidden from the model and denied by the dispatcher. A decision needs an authenticated approver identity, and it is final.
- **Does it scale to 900 sites?** Not proven: five specialists for one site is not a load test. The queue-driven workers that scale to zero (Container Apps Jobs with KEDA) are built and measured; running them at portfolio scale is design intent, and a load test comes before 900 sites.
- **How do you observe it?** Mind, the flight recorder, shows every tool call and its connector. Ordered checkpoints carry correlation IDs; audit events back them, and on the deployed host Application Insights receives them too (the local demo build does not send to it); every figure has a provenance badge.

**Speaker notes**

Technical panel members will probe determinism and isolation. The engine is deterministic code; its specialists are real, short-lived workers on Azure Container Apps Jobs, built and measured, reading four live stand-in systems that hold synthetic data (the other nine of thirteen are fixtures). The honest line on scale is that five specialists for one site is not a load test: the scale-to-zero design is built and measured, running it at portfolio scale is design intent, and a load test comes before 900 sites. For approvals, the key fact is that the approval tools are hidden from the model and denied by the dispatcher, and decisions need an authenticated approver.

## Slide 47: Real, synthetic, and not claimed.

*Honesty slide*

- Real: the Flux engine and its ordered checkpoints; the specialist workers (real, short-lived Azure workers; tokens and seconds measured); governance behaviour; regulatory timelines and sources; Azure services where configured (not in the local build shown); Teams calling wired on the deployed host
- Synthetic: the sponsor, sites, people (and their portraits), studies; the data in the 4 live stand-in systems (real Azure services); 9 of 13 systems are fixtures; scoreboard current values; modelled value and cost (Estimated); system names; site signals
- Not claimed: patient data, CTIS submission, EDC writes; a sponsor system read; portfolio-scale operation; realised savings, ROI or billed spend (worker dollars are priced from measured usage); targets as achieved results; GxP validation; AI Act classification; a signed-in avatar session, Teams or Graph delivery, or what was said on a Teams call

**Speaker notes**

Keep this slide close. It answers the credibility question before it's asked.
Real: the runtime executes, the counts and checkpoints come from code, the governance behaviours are enforced, the regulatory timelines are sourced, and the Azure services run where they are configured. The specialist workers are real too: each is its own short-lived Azure Container Apps Job execution calling gpt-5-mini through Foundry, with tokens, model calls and seconds measured. On 23 November the plane passed 31 of 31 checks, Catalyst's own code 27 of 27, and the deployed host dispatched seven workers with its own managed identity. On the deployed host Teams calling is wired: a live call connected on 22 November, though what was said is not on record. The screenshots come from a local build with no Azure voice endpoint and no Teams calling, which is why the Voice screen says not configured.
Synthetic: Zennevalle Pharma, its sites, people and their portraits, studies, the current values on the scoreboard, the modelled value and cost, and the names of the systems. The data in the 4 live stand-in systems is synthetic too, even though the Azure services that hold it are real; the other 9 of 13 systems are fixtures. They are there to make the story concrete, and the modelled figures are labelled Estimated.
Not claimed: any patient data, any CTIS submission, any EDC write, any sponsor system read, any realised savings or ROI, any billed spend (the dollars on the workers are priced from measured usage, not billed), GxP validation, an AI Act classification, or operation at portfolio scale. Nor do we claim what was said on a Teams call, Teams or Graph delivery, or a signed-in avatar session: none of those is verified on the live host. If someone pushes on one of these, agree with them. It is our position, not a weakness.

## Slide 48: The follow-through, without the decision.

*Close · ~0:45*

- The follow-through, without the decision.
- Only the decisions are left.
- Next step: a 90-day shadow pilot, named gate owners, an agreed baseline.
- Questions?

- Picture: `art/photoreal/S7_interlock_1080.png` (object `!!scene`). Alt text: A lit amber pilot and the vacant key slot on a closed interlock.

**Speaker notes**

Close on the idea, and on the morning we started with: Monday, six o'clock, and only the decisions left. Look at the picture: one closed gate in close-up. The amber lamp says a decision is waiting, and the keyway beside it is empty: the key is held by a named human, not by Catalyst. That is the point. Catalyst takes the follow-through, the chasing and the assembling, and leaves every decision with a named human.
The next step is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline. Thank you, and let's take your questions.
[Illustrative CGI render on synthetic data. Nothing is being opened, approved or submitted.]
