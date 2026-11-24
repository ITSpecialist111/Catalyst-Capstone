# Catalyst: Capstone panel deck (Markdown copy)

Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings or ROI. The opening Monday-morning story is an illustrative scene of design intent, not a result. Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility; the monitor render shows an earlier build of the interface. The live-proof slide draws one recorded run of the specialist worker plane (23 Nov 2026, synthetic data in real Azure services) natively from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json: tokens, model calls and seconds are measured, and dollars are priced from them at list rates, not billed. The Flux engine itself makes zero model calls. Speaker notes included.

# Part 1: The problem and the business case (about 20 minutes on stage; 23:00 if every note is read in full at 144 words a minute: the Live-Visual deck is the timed on-stage version)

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

## Slide 3: Every month is worth tens of millions.

*The stakes · ~1:00*

- Every month is worth tens of millions.
- Euros per Phase III month: the case premise, not a result.
- Catalyst: an autonomous study supervisor for clinical-trial site operations.
- Agents own the follow-through. Humans own the decision.

- Picture: `art/photoreal/H1_work_1080.png` (object `scene-work`). Alt text: Three unbranded sample vials stand behind a foil blister of capsules beside a dark tablet.

**Speaker notes**

That morning is the reason we are here, and it has a price. The question I'd like us to answer in the next twenty minutes is this: what would it be worth if the people running our clinical trials stopped spending their days chasing paper, and what would we need to trust before we let software help?
The case is a Brussels-area pharmaceutical sponsor with 120 concurrent trials across 900 European sites. Every month shaved from a Phase III programme is worth tens of millions of euros. That's the sentence I'd like you to keep in your head for the next twenty minutes.
What I'll show you is called Catalyst. It is an autonomous study supervisor. It owns the follow-through on site operations, right up to the point where a human has to decide. It never makes the decision. That boundary is the whole design.

## Slide 4: Twenty minutes to decide, fifteen to see it, then your questions.

*Today · ~0:45*

- 20 minutes: the problem and the business case
- 15 minutes: live demo (one site, one shift, four human decisions)
- Remainder: questions (business and risk; technology and governance)

- Decorative icons: 3 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Here's how we'll use the time. The first twenty minutes are the business conversation: the problem, what it costs, why the regulatory moment matters, and what we're proposing. I'll be explicit about what is a target and what is something we've actually measured.
Then fifteen minutes of live demo. One site, one shift, four human decisions. Every number on screen carries a provenance badge that says whether it is Synthetic, Estimated, Measured, a Target or Sourced. If a number doesn't have a badge, ask me.
The rest is yours. I expect both kinds of question, business and technical, and the last section of the deck is a cheat sheet for exactly that.

## Slide 5: One sponsor, 120 trials, 900 sites. A coordination problem, not a science problem.

*The scale of the problem · ~1:00*

- 120 concurrent trials; 900 European sites; 5 countries (BE, NL, DE, ES, PL)
- 7 months average site start-up (case baseline)
- Scenario figures from Case Study 7; sponsor is fictional.

**Speaker notes**

Back to that Monday: it was one site. Here is how many you have. Let me set the scene with four numbers from the case. A Brussels-area sponsor with 120 trials running at the same time, across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average.
Notice what kind of problem this is. Nothing here is about discovering a molecule. It's about coordination: who has the delegation log, which contract is stuck, which site is behind on enrolment, which query has been open for two weeks. At 900 sites, that is a lot of people holding a lot of small loose ends.
A note on honesty: these are the case's scenario figures. The seven months is a baseline we use, not an industry statistic we're quoting.

## Slide 6: Your most expensive clinical people are chasing paper.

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

## Slide 7: A month shaved from a Phase III programme is worth tens of millions.

*Why it matters · ~1:00*

- EUR 20–40M per month removed from a Phase III programme (case assertion)
- Tufts CSDD: about $500–600K unrealised sales per day of delay; about $56K direct cost per Phase III day
- Different measures; not added together

**Speaker notes**

This is the number that makes a CFO lean forward. The case puts the value of each month removed from a Phase III programme at 20 to 40 million euros, earlier revenue plus recovered exclusivity. That figure is the case's own assertion, and I'm presenting it as such.
For an independent sense of scale, Tufts CSDD estimates a day of delay costs roughly 500 to 600 thousand dollars in unrealised sales on average, and trade press citing Tufts puts the direct cost of running a Phase III trial at about 56 thousand dollars a day. Those are different measures. I'm not adding them to the case figure. They tell us the order of magnitude is credible: delay is expensive.
The cost of inaction, in the case's words, is trials extended or abandoned, and rising outsourcing cost as CRA attrition bites.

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

- Fixed by regulation: validation up to 10 days; Part I 45 days; Part II 45 days; RFI reply within 12 days or the application lapses; for scale, the real median to a decision 101 days (Q3 2026, ACT EU)
- Controllable: missing delegation logs and documents, contract and budget loops, site paperwork, query ageing, late recruitment signals, manual monitoring visits
- The 40% start-up target lives on the controllable side.

**Speaker notes**

This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
On the left are the statutory clocks. Validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer, otherwise the application lapses in every member state concerned. No software shortens those, and we do not claim it will. In fact, a lapsed application is exactly why a submission agent must stop at a human sign-off. The real median to a decision, 101 days in the ACT EU report for July to September 2026, is a reference point and not something we claim to move.
On the right is where the seven months really leaks: a missing delegation log, a contract and budget loop that stalls, ethics and site paperwork nobody chased, queries that age, recruitment signals that arrive late, visits scheduled by hand.
The forty percent target lives entirely on the right-hand side: seven months to 4.2 is 2.8 months off the total, and all of it has to come from the controllable work. It's about the time we control, not the time the regulator controls, and whether it is achievable is what a pilot tests.

## Slide 10: Agents own the follow-through. Humans own the decision.

*The idea · ~0:45*

- Agents own the follow-through. Humans own the decision.
- L2 recommend; L3 act and escalate blockers; L4 autonomous for reversible, internal actions only
- No level signs, submits or contacts a participant.

- Picture: `art/photoreal/cutouts/gate_b_shadow.png` (object `gate-human`). Alt text: A closed glass interlock gate in a dark metal frame with an amber lamp.

**Speaker notes**

Here's the idea in one sentence, and I'll ask you to hold me to it: agents own the follow-through, humans own the decision.
Catalyst notices, assembles the evidence, drafts, schedules reversible internal work, and routes to the named person. It stops at every point where judgement, accountability or the law requires a human.
We express that as autonomy levels. Level 2 means recommend: the agent proposes and site staff decide. Level 3 means act, but escalate blockers. Level 4 means autonomous, which we only allow for reversible, internal actions such as scheduling a remote review. Notice there is no level where the agent signs, submits, or touches a participant.

## Slide 11: Five operations, each with an explicit autonomy level and a hard stop.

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

## Slide 12: Specialists exist only for the task: spun up, scoped, then released.

*The engine: Flux · ~0:45*

- Dock waiting → role opens, scoped to one site → tool, knowledge and connector attach → evidence returns, role released
- No idle specialists: No specialist runs between tasks.
- No stale context: Each role starts clean.
- No standing permissions: Access ends with the task.
- Engine: 0 model calls: Routing is code, not a model.
- The specialists are real, short-lived workers: next slide.

- Picture: `art/photoreal/S2_release_1080.png` (object `!!scene`). Alt text: The specialist module has moved away from its contacts, exposing its docking rail.

**Speaker notes**

Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
Four steps. An empty dock. A role opens, scoped to one site. A tool, a knowledge source and a connector attach for this task only. Then the evidence comes back, the bindings retract and the role is released. What remains is a receipt.
Three benefits: no idle specialists, no stale context, no standing permissions. And be precise about the zero: the Flux engine is deterministic code with no model client, so it makes zero model calls and cannot hallucinate a route. The specialists it opens are another matter, and the next slide shows them: real workers, measured.
[The picture shows the dock after the release: the module has moved out of its seat. It is a metaphor for a scoped role. If asked about idle cost: the gateway, which is not a specialist, keeps one small replica warm so the first call is not a cold start; no specialist runs between tasks.]

## Slide 13: Live proof: agents that exist for one task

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

## Slide 14: Where the tokens go, and the modelled cost.

*The economics · tokens · ~2:30*

| Measured, then priced | Assumed · rate card | Estimated · modelled run cost |
|---|---|---|
| ≈US$0.017 a shift, five specialist workers. About 22,000 to 27,000 tokens in 10 to 11 model calls and about 50 to 58 s of work (six live runs, synthetic data). Tokens and seconds are measured; dollars are priced at list rates, not billed. The Flux engine itself: 0 model calls (no model client). | Model turn: US$0.025. Tool call: US$0.003. Hosted-agent readiness: US$4.75/day. Avatar readiness: US$1.20/day. Compute and hosting: US$1.75/day. Storage and telemetry: US$0.35/day. A price per model turn, not per token. Rates are assumptions in the model, not Azure prices. | ≈US$244 a month. Platform run cost, US$56.35 a week: hosted-agent readiness 59%, compute and hosting 22%, avatar readiness 15%, storage and telemetry 4%. Worker usage adds to it once shifts run. About US$1.12 to support a site work item, against US$5.85 of modelled preparation-time value (before the 60% confidence adjustment). Run-cost break-even: about 70 site work items a month (32% of the 218 projected) after the 60% confidence adjustment, and about 42 (19%) before it. |

**Where it goes.** 59% of the modelled run cost is the readiness baseline of the hosted agent behind chat and voice, not work, so any saving would come from fewer idle hours. Queue-driven workers that scale to zero (Azure Container Apps Jobs with KEDA) are built and measured: see the live proof of 23 November 2026. What is still design intent is running them at portfolio scale.

**Always-on comparison.** Modelled, not measured: five always-on hosted agents at the cost model's baseline of US$4.75 a day each would be US$23.75 a day, so on that assumption ephemeral workers are cheaper until about 1,300 shifts a day.

**What it leaves out, and what it is not.** People time, validation and implementation. The 218 is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes. Modelled or priced, not billed: Azure billing was not queried.

**Speaker notes**

This slide follows the live proof and lays out where the tokens go and what they cost, with each number's provenance in its own column; the business-case slide later in this deck carries the value side.
On the left, what the agents use, and what that is worth in dollars. Tokens, calls and seconds are measured; the dollars are priced from them. The Flux engine itself is deterministic code with no model client, so it makes zero model calls: that zero is by construction. But its specialists can run as live workers, and those we count: five specialists for one site took about 22,000 to 27,000 tokens in 10 to 11 model calls and about 50 to 58 s of work in all, about 9 to 14 s per specialist, over six live runs on synthetic data. The dollars, about US$0.016 to US$0.018 a shift, are those quantities priced at list rates: an estimate of cost, not a bill. In the middle, the rate card the model multiplies counts by: assumptions, not Azure's prices, and the turn price is per model turn, not per token. On the right, what the model produces: about US$56 a week, about US$244 a month of modelled platform run cost before any shift is run; shifts add their priced worker usage on top.
Read the unit economics as a CFO would. About US$1.12 to support a site work item, against US$5.85 of modelled preparation-time value (before the 60% confidence adjustment). On modelled run cost alone, Catalyst breaks even at about 70 site work items a month (32% of the 218 projected) after the 60% confidence adjustment, and about 42 (19%) before it.
The dark box at the bottom is the honest part. Where it goes: 59% of the modelled run cost is the readiness baseline of the hosted agent behind chat and voice, not work. So the claim is not that waiting is free; it is that the work costs about 1.7 cents a shift at list rates, and any saving would come from fewer idle hours. What it leaves out: people time, validation and implementation. What it is not: a bill.
[If asked: Queue-driven workers that scale to zero (Azure Container Apps Jobs with KEDA) are built and measured: see the live proof of 23 November 2026. What is still design intent is running them at portfolio scale. Modelled, not measured: five always-on hosted agents at the cost model's baseline of US$4.75 a day each would be US$23.75 a day, so on that assumption ephemeral workers are cheaper until about 1,300 shifts a day. The 218 is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes. The Cost screen says Azure billing was not queried. The four baselines map to its categories Model inference (chat and Voice Live), Avatar and Speech, Compute and hosting, and Storage and observability; read the live shares there, because they move with what has been run. Once shifts have run, the workers' priced usage also feeds the Flux runtime line, so that screen reads a little higher than these baseline figures.]

## Slide 15: Every shift is a traceable chain from signal to human decision.

*How a shift runs · ~1:00*

- Site signals → study supervisor → Flux specialists → work board → human gate
- Every step is an ordered checkpoint: workflow ID, site scope, source, elapsed time

- Decorative icons: 5 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Here's the whole flow on one line. Site signals come in: a document status, an aggregate recruitment figure, a monitoring flag. The study supervisor selects only the allowed subset of work for that site. Flux opens scoped specialists. They return findings, each linked to its source record and to the knowledge rule that produced it, onto a work board. Anything that needs judgement becomes a gate with a named owner. And the human decision is recorded.
The point for a risk or audit colleague is the last line. Every step is an ordered checkpoint with a workflow ID, a site scope, a source and an elapsed time. It's an audit trail in the spirit of good clinical practice by construction, not by reconstruction, and it makes no compliance claim by itself.

## Slide 16: One pressure shift at BE-01: five tasks, two temporary specialists, four human decisions.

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

## Slide 17: A CMO can say yes because the software can never grant itself authority.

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

## Slide 18: What it is worth, and what we will not claim until a pilot measures it.

*The business case · ~1:30*

- Case targets (not achieved): start-up 7 to 4.2 months (-40%); trials meeting recruitment target about 50% to 75%; monitoring cost -30%
- Modelled pilot economics (estimates, not results): about US$765 a month of modelled value against about US$244 a month of modelled running cost, about 3.1x; basis 218 site work items a month × US$5.85 × 60% confidence, preparation time only
- Not savings; not ROI; Azure billing not queried; no billed spend is claimed

**Speaker notes**

Here is the business case with its boundaries drawn clearly.
On the left, the three targets from the case. Site start-up from seven months to 4.2, forty percent faster. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. Not one is an achieved result, and the demo labels them that way.
On the right, the only economic figure the product computes, and it is modest on purpose. Mission Control models a pilot month of 218 site work items, a five-site proxy. Each is worth US$5.85 of preparation time, and we count 60 percent of that, a confidence adjustment. That gives about US$765 a month of modelled value. Against it, the modelled platform run cost is about US$244 a month, from counted usage and a rate card; it leaves out people time, validation and implementation. That is about 3.1 times, and every one of those figures is labelled Estimated on screen. It is an illustration of method. It is not savings, it is not ROI and it is not a bill: the Cost screen says Azure billing was not queried.
The honest message for a CFO: the value case rests on the case's figures, and the pilot exists to turn them into measurements.

## Slide 19: Earn autonomy in stages: shadow first, then supervised, then scale.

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

## Slide 20: Three decisions we need from this panel.

*The ask · ~1:00*

1. Sponsor a 90-day shadow pilot (two studies, five sites, read-only)
2. Name the human gate owners and service levels
3. Agree the baseline and measures with Clinical Operations and Finance first

**Speaker notes**

So what do we need from you? Three decisions, and none of them is a technology purchase.
One: sponsor a ninety-day shadow pilot on two studies. Read-only, no change to validated systems.
Two: name the human gate owners and their service levels. This is the part that makes the design real. Catalyst routes to named people with a time limit, so someone has to be named: for example the Head of Clinical Development as executive sponsor, the CMO's delegates for approval, the data manager, the site leads and the sponsor signatory.
Three: agree the baseline and the measures with Clinical Operations and Finance before we start, so that in ninety days we are arguing about evidence rather than impressions.
That is the end of the business section. I'm going to hand over to the demo. If you remember one thing: agents own the follow-through, humans own the decision.


# Part 2: Live demo (15 minutes)

## Slide 21: One site, one shift, four human decisions.

*Demo run-of-show · 15 minutes · ~15:00*

| Time | Screen | What to show and say |
|---|---|---|
| 0:00 | Roadmap | Four lenses on every screen: AI, cost, oversight, what to consider. |
| 0:25 | Overview | The Waiting-on-you hero. Catalyst prepared each decision and stopped at the gate. |
| 1:05 | Flux | Start the BE-01 shift. Live workers run 1 to 2 min. The engine: 0 model calls. |
| 4:25 | Gates | Decision card, Teams card and scripted call. Never press Approve, Decline or Send. |
| 6:35 | Work | The board mirrors Flux. Decisions stay in Gates. |
| 6:55 | Impact | What it is worth, and how the number is built. An estimate, never a result. |
| 7:45 | Cost | Modelled run cost, never billed; the specialists priced from measured tokens. |
| 9:15 | AI and voice | Where AI is used; the avatar starts a shift and reports its cost; real, simulated, missing. |
| 12:15 | Mind | The flight recorder, and the controls the project scores itself on. |
| 13:20 | Profile | Where it stops: what it never does without a person. |
| 13:45 | Network | Who is on the hook for each open gate. |
| 14:05 | Operations | The sponsor’s view: portfolio, regulatory, systems, people. |
| 14:25 | Close | Prepared by Catalyst. Decided by people. |

The full walk-through is the Demo back-up deck (Catalyst-Capstone-Demo-Backup.pptx): a slide per screen, timed to exactly 15:00, with speaker notes. These rows and times are generated from its plan.

**Speaker notes**

Run-of-show for the demo, with timings read from the Demo back-up deck's own plan. The full walk-through, a slide for every screen with its own speaker notes, is the Demo back-up deck: present from it, or use it as the script for the live app. Keep to one story: a Belgian site is under pressure, Catalyst runs a shift, and the decisions land on named humans. Open the live app on the Catalyst lens: the menu reads Overview, Flux, Gates, Work, Impact, Cost, Mind, Network, Voice and Profile, and the Operations lens sits behind the lens switch.
0:00 to 0:25: the roadmap of the four lenses, which are AI, cost, oversight and what to consider.
0:25 to 1:05: Overview. Start with the Waiting-on-you hero: the decisions waiting on a person, none of them decided for you. Point at the provenance badge on every number: Synthetic, Estimated, Measured, Target or Sourced.
1:05 to 4:25: Flux. Choose BE-01, pressure, press Start shift. A live shift takes one to two minutes, so talk through the live-proof slide while it runs. Then point at the engine's zero model calls beside the specialists' own count of tokens and model calls, and at the four requests waiting for a person.
4:25 to 6:35: Gates. Open a decision card: what Catalyst proposes, the specialist's draft, the clock, the named owner and the escalation contact, and what happens if nobody acts. Preview the Teams card, then take the Teams call: your lines for it are in the Demo back-up deck's notes. Say plainly that the model cannot press approve, and never press Approve, Decline or Send in front of the panel.
6:35 to 6:55: Work: the board mirrors Flux, and decisions stay in Gates.
6:55 to 7:45: Impact: about US$765 a month of modelled value, at 60 percent confidence, and how the number is built. An estimate, never a result.
7:45 to 9:15: Cost: the modelled run cost, about US$244 a month before any shift is run (a screen that has run shifts reads a little higher), never billed. The specialist workers have their own line there: tokens and seconds counted, priced at about US$0.017 a shift, not billed.
9:15 to 12:15: where AI is and is not used, an exchange with the avatar through the real Voice Live service, which starts a shift and reports its cost (your lines are in the Demo back-up deck's notes), and what is real, simulated or missing.
12:15 to 13:20: Mind, the flight recorder, and the capability controls.
13:20 to 13:45: Profile: where it stops.
13:45 to 14:05: Network: who is on the hook.
14:05 to 14:25: the Operations lens, where the ACT EU median of 101 days from the July to September 2026 report is marked Sourced.
14:25 to 15:00: the close: prepared by Catalyst, decided by people.
[The times are generated from the Demo back-up deck's plan (23 slides, 15:00), so they follow it if it is re-budgeted. Counts such as how many decisions are waiting depend on what has been run in the live app. Say "in this run" and read the badge. If time runs short, cut Operations first, then Network, then the Voice IQ slide. Never cut Gates.]

## Slide 22: If something breaks, the story still works.

*Demo safety net · ~1:45*

- Anything fails: present from the Demo back-up deck (the same screens as real captures, notes timed to 15:00)
- Sign-in fails: use the public showcase (fixed synthetic example, no login, earlier interface build)
- Shift is slow: reopen a recent shift receipt (Flux, Recent shifts; kept about 15 minutes): same counts, no new run
- Avatar or voice fails: switch avatar provider (Azure or D-ID) on Voice, or say your lines aloud over the back-up deck (its notes carry them word for word)
- Unsure about a number: read the badge aloud (Synthetic, Estimated, Measured, Target or Sourced)
- Live: https://catalyst-mission-control.azurewebsites.net/mission-control
- Public showcase: https://ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io/mission-control?view=showcase

- Decorative icons: 5 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Contingencies, so a hiccup never becomes the story.
If anything fails, present from the Demo back-up deck: the same screens as real captures, with the speaker notes timed to fifteen minutes. If sign-in fails, use the public Catalyst showcase, which is a fixed synthetic example that needs no login. It runs an earlier build of the interface, so menu names and layout differ: say so. If the Flux shift is slow, open a recent shift receipt from Flux, under Recent shifts, rather than starting a new one: it shows the same counts. A shift with live specialist workers takes one to two minutes (48 to 107 seconds across six runs), most of it Azure starting each worker, so press Start shift early and talk through the live-proof slide while it runs. If a worker is slow or fails, Flux keeps its own finding and says how many workers delivered. Receipts are held for only about fifteen minutes, so start a shift shortly before you present, to have a fresh one to reopen. If the avatar misbehaves, switch between the Azure speech avatar and the D-ID humanoid on the Voice screen, or simply skip to Mind and the audit trail. If the avatar or the Teams call will not start at all, say your lines aloud over the Demo back-up deck: its notes carry them word for word, and its slides carry the recorded exchange.
And one rule for the whole demo: never improvise a number. Every figure has a provenance badge. Read the badge aloud and you are always on solid ground.


# Part 3: Questions and technical backup

## Slide 23: Two rooms, one set of answers.

*Questions*

- Business and risk: return, accountability, people, cost, regulators
- Technology and governance: determinism, isolation, approvals, scale, data, observability
- The monitor in the render shows an earlier build of the interface.

- Picture: `art/photoreal/H4_cockpit_1080.png` (object `scene-cockpit`). Alt text: A desk with a monitor showing an earlier build of Mission Control, cropped at the left edge, with a keyboard and a mouse. Illustrative CGI render.

**Speaker notes**

Over to you. I expect two kinds of question, from the business side and from the technical side, and the answers should be the same in both rooms: what we're claiming, what we're not, and where the boundary sits.
The next slides are a cheat sheet. If a question gets close to a claim we can't support, such as savings, validation, regulatory acceptance, say so plainly. It's the most credible thing you can do.
[The monitor in the render shows an earlier build of the interface; the live app is the redesigned Mission Control.]

## Slide 24: Questions from the executive side.

*Business and risk (1 of 2)*

- **What is the return?** Targets, not results: start-up 7 to 4.2 months, 75% recruitment, −30% monitoring cost. A Phase III month is worth EUR 20–40M (case assertion). We show only a modelled estimate (about US$765 of value, at 60% confidence, vs US$244 of cost a month); the pilot measures it.
- **Why not another CTMS or RBQM module?** Those systems record and score. Catalyst is the follow-through layer across them: it notices, assembles evidence and routes to the named human. It sits on top; it does not replace them.
- **What happens when it is wrong?** It cannot act past a gate: no EDC writes, no participant contact, no CTIS transmission. Every finding is source-linked, a human decides, and missing evidence becomes a hold.
- **Who is accountable?** The named human gate owner. Catalyst prepares; the sponsor signatory signs; the CMO holds approval authority.
- **What does it do to our CRAs?** It is designed to take the chasing, not the judgement, and could free time for risk-based work. Whether that happens, and whether it means redeployment, is something the pilot should test, not something we assert.
- **How fast can we start?** A 90-day shadow pilot: read-only, two studies, five sites, no change to validated systems. The first deliverable is an agreed baseline.

**Speaker notes**

Practise these answers out loud. Each one names the limit first, then what the pilot would do about it. If a question drifts toward a claim we cannot support (savings, validation, regulatory acceptance), agree with the limit.

## Slide 25: Regulation, cost and data.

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

## Slide 26: Questions from the technical side.

*Technology and governance*

- **Is this an LLM agent?** The Flux engine is not: it is deterministic code, typed signals and a fixed manifest. Its specialists can run as live workers, each a Microsoft Agent Framework agent on gpt-5-mini through Foundry, and they only draft. Chat and voice are separate model channels.
- **How do you stop hallucinated routing?** Routing is code, not prompt. The supervisor selects from a fixed manifest; unknown tools are denied; a missing signal produces a hold.
- **How are specialists isolated?** Each live specialist is its own Container Apps Job execution. Its tools are read-only and site-scoped; the gateway mints its powers, so a caller cannot widen them (422), and an invented evidence reference is dropped. With the plane off, it is a scoped in-process role.
- **What stops the model approving?** Approval-recording and card-sending tools are hidden from the model and denied by the dispatcher. A decision needs an authenticated approver identity, and it is final.
- **Does it scale to 900 sites?** Not proven: five specialists for one site is not a load test. The queue-driven workers that scale to zero (Container Apps Jobs with KEDA) are built and measured; running them at portfolio scale is design intent, and a load test comes before 900 sites.
- **How do you observe it?** Mind, the flight recorder, shows every tool call and its connector. Ordered checkpoints carry correlation IDs; audit events back them, and on the deployed host Application Insights receives them too (the local demo build does not send to it); every figure has a provenance badge.

**Speaker notes**

Technical panel members will probe determinism and isolation. The engine is deterministic code; its specialists are real, short-lived workers on Azure Container Apps Jobs, built and measured, reading four live stand-in systems that hold synthetic data (the other nine of thirteen are fixtures). The honest line on scale is that five specialists for one site is not a load test: the scale-to-zero design is built and measured, running it at portfolio scale is design intent, and a load test comes before 900 sites. For approvals, the key fact is that the approval tools are hidden from the model and denied by the dispatcher, and decisions need an authenticated approver.

## Slide 27: Built on the Microsoft stack, with the governance in code.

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
Be ready to say what is live and what is not: the Flux engine and the governance behaviour are real; the worker plane is real on Azure, proven on 23 November (31 of 31 checks on the plane, 27 of 27 from Catalyst's own code, and the deployed host dispatching seven workers with its own managed identity); the Azure services are real where they are configured; Teams calling is wired on the deployed host, where a live call connected on 22 November, but what was said is not on record; the data in the stand-ins and the sponsor connectors are synthetic; Microsoft Graph and WorkIQ are live only where configured. Not claimed: portfolio-scale operation, or a validated GxP system.

## Slide 28: Real, synthetic, and not claimed.

*Honesty slide*

- Real: the Flux engine and its ordered checkpoints; the specialist workers (real, short-lived Azure workers; tokens and seconds measured); governance behaviour; regulatory timelines and sources; Azure services where configured; Teams calling wired on the deployed host
- Synthetic: the sponsor, sites, people (and their portraits), studies; the data in the 4 live stand-in systems (real Azure services); 9 of 13 systems are fixtures; scoreboard current values; modelled value and cost (Estimated); system names; site signals
- Not claimed: patient data, CTIS submission, EDC writes; a sponsor system read; portfolio-scale operation; realised savings, ROI or billed spend (worker dollars are priced from measured usage); targets as achieved results; GxP validation; AI Act classification; a signed-in avatar session, Teams or Graph delivery, or what was said on a Teams call

**Speaker notes**

Keep this slide close. It answers the credibility question before it's asked.
Real: the runtime executes, the counts and checkpoints come from code, the governance behaviours are enforced, the regulatory timelines are sourced, and the Azure services run where they are configured. The specialist workers are real too: each is its own short-lived Azure Container Apps Job execution calling gpt-5-mini through Foundry, with tokens, model calls and seconds measured. On 23 November the plane passed 31 of 31 checks, Catalyst's own code 27 of 27, and the deployed host dispatched seven workers with its own managed identity. On the deployed host Teams calling is wired: a live call connected on 22 November, though what was said is not on record.
Synthetic: Zennevalle Pharma, its sites, people and their portraits, studies, the current values on the scoreboard, the modelled value and cost, and the names of the systems. The data in the 4 live stand-in systems is synthetic too, even though the Azure services that hold it are real; the other 9 of 13 systems are fixtures. They are there to make the story concrete, and the modelled figures are labelled Estimated.
Not claimed: any patient data, any CTIS submission, any EDC write, any sponsor system read, any realised savings or ROI, any billed spend (the dollars on the workers are priced from measured usage, not billed), GxP validation, an AI Act classification, or operation at portfolio scale. Nor do we claim what was said on a Teams call, Teams or Graph delivery, or a signed-in avatar session: none of those is verified on the live host. If someone pushes on one of these, agree with them. It is our position, not a weakness.

## Slide 29: The hard questions, honestly answered.

*Cheat sheet*

| If they ask | Say |
|---|---|
| Show me the savings. | None are measured yet: targets and a modelled estimate (about US$765 of value, at 60% confidence, against about US$244 of cost a month). The pilot measures it. |
| Where does 7 months come from? | The case baseline, not an industry statistic. Step one is to measure our own. |
| Can it cut CTIS time? | Not the statutory clocks; it targets the avoidable delay around them, and the pilot would measure it. |
| Will regulators accept it? | Not asked. Depends on validation and the sponsor quality system; it cannot decide or sign. |
| Is 75% recruitment realistic? | It is the case target; test against a measured baseline. |
| Does it replace CRAs? | No. It is designed to take the chasing; people keep the judgement. |

**Speaker notes**

Quick-fire answers for the moments when someone leans in. Each is one line you can say without hesitation.
Show me the savings. There are none measured yet, only targets and a modelled estimate of preparation time: about US$765 a month of value, at 60 percent confidence, against about US$244 a month to run. Where does seven months come from? It's the case's baseline, not an industry statistic. Can it cut CTIS time? Not the statutory part. Will regulators accept it? We have not asked, and acceptance would depend on validation and the sponsor's quality system. Is the recruitment target realistic? It's the case target; the pilot should test it against a measured baseline. Could it replace the CRA? No. It takes the chasing, and the CRA keeps the judgement.
If you only remember one pattern, it's this: agree with the limit, then say what the pilot would do about it.

## Slide 30: The follow-through, without the decision.

*Close*

- The follow-through, without the decision.
- Only the decisions are left.
- Next step: a 90-day shadow pilot, named gate owners, an agreed baseline.
- Questions?

- Picture: `art/photoreal/S7_interlock_1080.png` (object `scene-interlock`). Alt text: A lit amber pilot and the vacant key slot on a closed interlock.

**Speaker notes**

Close on the idea, and on the morning we started with: Monday, six o'clock, and only the decisions left. Catalyst takes the follow-through, the chasing and the assembling, and leaves every decision with a named human. The ask is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline.
Thank you, and let's take your questions.
