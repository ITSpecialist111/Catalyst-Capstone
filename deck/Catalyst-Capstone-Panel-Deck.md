# Catalyst: Capstone panel deck (Markdown copy)

Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility. Speaker notes included.

# Part 1: The problem and the business case (about 20 minutes)

## Slide 1: Every month is worth tens of millions.

*Capstone · Case Study 7 · ~0:30*

- Every month is worth tens of millions.
- Catalyst: an autonomous study supervisor for clinical-trial site operations.
- Agents own the follow-through. Humans own the decision.

- Picture: `art/photoreal/H1_work_1080.png` (object `scene-work`). Alt text: Three unbranded sample vials stand behind a foil blister of capsules beside a dark tablet.

**Speaker notes**

Good morning. I'm going to take you through one question: what would it be worth if the people running our clinical trials stopped spending their days chasing paper, and what would we need to trust before we let software help?
The case is a Brussels-area pharmaceutical sponsor with 120 concurrent trials across 900 European sites. Every month shaved from a Phase III programme is worth tens of millions of euros. That's the sentence I'd like you to keep in your head for the next twenty minutes.
What I'll show you is called Catalyst. It is an autonomous study supervisor. It owns the follow-through on site operations, right up to the point where a human has to decide. It never makes the decision. That boundary is the whole design.

## Slide 2: Twenty minutes to decide, fifteen to see it, then your questions.

*Today · ~0:30*

- 20 minutes: the problem and the business case
- 15 minutes: live demo (one site, one shift, four human decisions)
- Remainder: questions (business and risk; technology and governance)

- Decorative icons: 3 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Here's how we'll use the time. The first twenty minutes are the business conversation: the problem, what it costs, why the regulatory moment matters, and what we're proposing. I'll be explicit about what is a target and what is something we've actually measured.
Then fifteen minutes of live demo. One site, one shift, four human decisions. Everything on screen carries a label that says whether it is synthetic, a case assertion, or research-sourced. If a number doesn't have a label, ask me.
The rest is yours. I expect both kinds of question, business and technical, and the last section of the deck is a cheat sheet for exactly that.

## Slide 3: One sponsor, 120 trials, 900 sites. A coordination problem, not a science problem.

*The scale of the problem · ~1:00*

- 120 concurrent trials; 900 European sites; 5 countries (BE, NL, DE, ES, PL)
- 7 months average site start-up (case baseline)
- Scenario figures from Case Study 7; sponsor is fictional.

**Speaker notes**

Let me set the scene with four numbers from the case. A Brussels-area sponsor with 120 trials running at the same time, across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average.
Notice what kind of problem this is. Nothing here is about discovering a molecule. It's about coordination: who has the delegation log, which contract is stuck, which site is behind on enrolment, which query has been open for two weeks. At 900 sites, that is a lot of people holding a lot of small loose ends.
A note on honesty: these are the case's scenario figures. The seven months is a baseline we use, not an industry statistic we're quoting.

## Slide 4: Your most expensive clinical people are chasing paper.

*The problem · ~1:30*

- Start-up takes 7 months (documents, delegation logs, contracts, approvals)
- Recruitment misses in half of trials (case baseline)
- Monitoring follows the calendar, not the risk
- CRAs spend most of their time chasing; nobody owns the follow-through

- Decorative icons: 3 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Three symptoms, one root cause. Site start-up takes seven months because activation depends on dozens of documents, delegation logs, contracts and approvals, and someone has to notice which one is missing. Recruitment misses its target in about half of trials, and the shortfall is usually seen late. Monitoring is driven by the calendar rather than by risk, so visits happen when scheduled, not when a site actually needs attention.
The root cause is the same in all three: clinical research associates, data managers and site leads spend most of their time on follow-through. Chasing a document. Chasing a query. Chasing a visit date.
Nobody has capacity to own the follow-through, so it falls between people. That is the gap Catalyst fills. Notice that none of this needs a software system to make a medical decision.

## Slide 5: A month shaved from a Phase III programme is worth tens of millions.

*Why it matters · ~1:30*

- EUR 20–40M per month removed from a Phase III programme (case assertion)
- Tufts CSDD: about $500–600K unrealised sales per day of delay; about $56K direct cost per Phase III day
- Different measures; not added together

**Speaker notes**

This is the number that makes a CFO lean forward. The case puts the value of each month removed from a Phase III programme at 20 to 40 million euros, earlier revenue plus recovered exclusivity. That figure is the case's own assertion, and I'm presenting it as such.
For an independent sense of scale, Tufts CSDD estimates a day of delay costs roughly 500 to 600 thousand dollars in unrealised sales on average, and trade press citing Tufts puts the direct cost of running a Phase III trial at about 56 thousand dollars a day. Those are different measures. I'm not adding them to the case figure. They tell us the order of magnitude is credible: delay is expensive.
The cost of inaction, in the case's words, is trials extended or abandoned, and rising outsourcing cost as CRA attrition bites.

## Slide 6: The regulator has already moved. Sponsors are now measured on speed and quality.

*Why now · ~1:30*

- 31 Jan 2023: CTIS mandatory for new applications
- 30 Jan 2025: all trials under CTR/CTIS
- 23 Jul 2025: ICH E6(R3) in force in the EU
- 15 Jan 2027: E6(R3) Annex 2 effective
- 2 Dec 2027: EU AI Act high-risk (Annex III) obligations after omnibus delay
- Real median CTIS submission-to-decision: 118 days (Q1 2025, ACT EU)

**Speaker notes**

Why this conversation, and why now? Because the regulatory ground has shifted under us in three steps.
CTIS has been mandatory for new applications since January 2023, and by January 2025 every trial had to be under the Clinical Trials Regulation. Performance is now published: the real median from submission to decision was 118 days in the first quarter of 2025.
Then ICH E6(R3) came into force in the EU on 23 July 2025. It asks for risk-based, proportionate quality management. A calendar-driven monitoring model is hard to defend against that. Annex 2 follows on 15 January 2027, about eight weeks from now.
The EU AI Act adds a layer: AI literacy obligations have applied since February 2025, and the high-risk obligations were pushed to December 2027 by the omnibus. So the window to build trust in how AI is used in trials is now, before the deadlines bite.

## Slide 7: Some clocks cannot be compressed. The work around them can.

*The honest nuance · ~1:30*

- Fixed by regulation: validation up to 10 days; Part I 45 days; Part II 45 days; RFI reply within 12 days or the application lapses; real median 118 days
- Controllable: missing delegation logs and documents, contract and budget loops, site paperwork, query ageing, late recruitment signals, manual monitoring visits
- The 40% start-up target lives on the controllable side.

**Speaker notes**

This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
On the left are the statutory clocks. Validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer, otherwise the application lapses in every member state concerned. No software shortens those, and we do not claim it will. In fact, a lapsed application is exactly why a submission agent must stop at a human sign-off.
On the right is where the seven months really leaks: a missing delegation log, a contract and budget loop that stalls, ethics and site paperwork nobody chased, queries that age, recruitment signals that arrive late, visits scheduled by hand.
The forty percent target lives entirely on the right-hand side. It's about the time we control, not the time the regulator controls.

## Slide 8: Agents own the follow-through. Humans own the decision.

*The idea · ~1:00*

- Agents own the follow-through. Humans own the decision.
- L2 recommend; L3 act and escalate blockers; L4 autonomous for reversible, internal actions only
- No level signs, submits or contacts a participant.

- Picture: `art/photoreal/cutouts/gate_b_shadow.png` (object `gate-human`). Alt text: A closed glass interlock gate in a dark metal frame with an amber lamp.

**Speaker notes**

Here's the idea in one sentence, and I'll ask you to hold me to it: agents own the follow-through, humans own the decision.
Catalyst notices, assembles the evidence, drafts, schedules reversible internal work, and routes to the named person. It stops at every point where judgement, accountability or the law requires a human.
We express that as autonomy levels. Level 2 means recommend: the agent proposes and site staff decide. Level 3 means act, but escalate blockers. Level 4 means autonomous, which we only allow for reversible, internal actions such as scheduling a remote review. Notice there is no level where the agent signs, submits, or touches a participant.

## Slide 9: Five operations, each with an explicit autonomy level and a hard stop.

*What Catalyst does · ~1:30*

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

## Slide 10: Specialists exist only for the task: spun up, scoped, then released.

*The engine: Flux · ~1:30*

- Dock waiting → role opens, scoped to one site → tool, knowledge and connector attach → evidence returns, role released (the picture shows the dock after the release)
- No idle agents; no stale context; no standing permissions
- Specialists are logical runtime roles, not separate containers
- 0 model calls for deterministic checks

- Picture: `art/photoreal/S2_release_1080.png` (object `!!scene`). Alt text: The specialist module has moved away from its contacts, exposing its docking rail.

**Speaker notes**

This is the architectural idea behind the efficiency story. Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
Left to right in the lifecycle. First, an empty dock, nothing running. Second, a role opens, scoped to one site. Third, a tool, a knowledge source and a connector are attached to it for this task only. Fourth, the evidence comes back, the bindings retract and the role is released. What remains is a receipt. The picture shows the dock after the release: the module has moved out of its seat.
Three benefits. No idle agents, so no idle cost. No stale context carried from one task to the next, so no drift. And no standing permissions: an agent can only touch what it was handed for the length of the task.
Be precise about the claim: these specialists are logical runtime roles, not separately deployed containers. And the deterministic checks make zero model calls, so tokens are only spent where reasoning is actually needed.

## Slide 11: Every shift is a traceable chain from signal to human decision.

*How a shift runs · ~1:00*

- Site signals → study supervisor → Flux specialists → work board → human gate
- Every step is an ordered checkpoint: workflow ID, site scope, source, elapsed time

- Decorative icons: 5 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Here's the whole flow on one line. Site signals come in: a document status, an aggregate recruitment figure, a monitoring flag. The study supervisor selects only the allowed subset of work for that site. Flux opens scoped specialists. They return findings, each linked to its source record and to the knowledge rule that produced it, onto a work board. Anything that needs judgement becomes a gate with a named owner. And the human decision is recorded.
The point for a risk or audit colleague is the last line. Every step is an ordered checkpoint with a workflow ID, a site scope, a source and an elapsed time. It's a GCP-style audit trail by construction, not by reconstruction.

## Slide 12: One pressure shift at BE-01: five tasks, two temporary specialists, four human decisions.

*One real shift · ~1:00*

- BE-01 pressure shift: 5 work items; 2 temporary specialists; 4 human decisions pending; 42 ordered checkpoints; 0 model calls
- Routine site: 1 item, no specialist. Missing signal (DE-01): a hold.
- Synthetic data; real runtime behaviour.

**Speaker notes**

These are the numbers from the demo you're about to see, produced by the actual runtime. A pressure shift at our Belgian site: five work items selected, two temporary specialists created and released, 42 ordered checkpoints, and four decisions waiting for named humans. Zero model calls.
Two other cases to keep in mind. A routine site gets one item and no specialist at all, so the cost is close to nothing. And a site with a missing recruitment signal gets a hold: Catalyst does not treat silence as good news, it routes it to the study lead.
The data is synthetic. The behaviour, the counts and the governance are real code. That distinction matters and I'll come back to it on the honesty slide.

## Slide 13: A CMO can say yes because the software can never grant itself authority.

*Safe by construction · ~1:30*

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
Missing evidence becomes a hold, never an assumption. And every finding carries a source reference and a provenance label, which is what GCP and EU AI Act transparency expectations ask for.

## Slide 14: What it is worth, and what we will not claim until a pilot measures it.

*The business case · ~1:30*

- Case targets (not achieved): start-up 7 → 4.2 months (-40%); trials meeting recruitment target about 50% → 75%; monitoring cost -30%
- Modelled preparation time (illustrative): BE-01 pressure shift 100 → 63 minutes; USD 80.00 → 50.40 at an assumed USD 48/hour; modelled gross difference USD 29.60
- Not savings; not ROI; no billed spend is claimed

**Speaker notes**

Here is the business case with its boundaries drawn clearly.
On the left, the three targets from the case. Site start-up from seven months to 4.2, forty percent faster. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. Not one is an achieved result, and the demo labels them that way.
On the right, the only economic figure the demo actually computes, and it's modest on purpose. For the Belgian pressure shift we model preparation time: 100 minutes manual versus 63 minutes assisted, at an assumed 48 dollars an hour. That's 80 dollars versus about 50, a modelled gross difference of about 30 dollars for the shift. It is an illustration of method. It is not savings, it is not ROI, and we do not show billed cloud spend because we have not been granted billing read access.
The honest message for a CFO: the value case rests on the case's figures, and the pilot exists to turn them into measurements.

## Slide 15: Earn autonomy in stages: shadow first, then supervised, then scale.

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

## Slide 16: Three decisions we need from this panel.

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

## Slide 17: One site, one shift, four human decisions.

*Demo run-of-show · 15 minutes · ~15:00*

| Time | Panel | What to show and say |
|---|---|---|
| 0:00 | Portfolio command | 120 trials, 900 sites; baseline vs synthetic current vs target (dashed: not achieved) |
| 2:00 | Studies and sites | BE-01 under pressure; DE-01 missing recruitment signal |
| 4:00 | Flux shift console | Start BE-01 pressure shift; specialists open and release; 0 model calls; 4 gates |
| 8:00 | Gate board and approvals | Four decisions, four named owners; the model cannot approve |
| 10:00 | Cost and economics | Measured vs modelled vs unavailable; no ROI claimed |
| 12:00 | Starfield and Agent Mind | Ordered checkpoints, source, provenance |
| 13:30 | Voice | Ask: who owns the next human gate? |

**Speaker notes**

Run-of-show for the demo, with timings. Keep to one story: a Belgian site is under pressure, Catalyst runs a shift, four decisions land on named humans.
Zero to two minutes: Portfolio command. 120 trials, 900 sites, and the scoreboard with baseline, a synthetic current value and the target in separate cells. Point at the dashed target styling: not achieved.
Two to four: Studies and sites. Show BE-01 under pressure and DE-01 with the missing recruitment signal.
Four to eight: the Flux shift console. Choose BE-01, pressure, press Start shift. Narrate as specialists open and release, and point at zero model calls.
Eight to ten: the gate board and approvals. Four decisions, four named owners. Say plainly: the model cannot press approve.
Ten to twelve: cost and economics. Measured versus modelled versus unavailable.
Twelve to thirteen and a half: the Starfield and Agent Mind for the audit trail.
Last ninety seconds: ask Catalyst by voice, who owns the next gate?

## Slide 18: If something breaks, the story still works.

*Demo safety net · ~1:00*

- Sign-in fails: use the public showcase (fixed synthetic example, no login)
- Shift console slow: reopen a recent shift receipt
- Avatar or voice misbehaves: voice-only or switch provider; or go to the audit trail
- Unsure about a number: read the provenance badge aloud
- Live: https://catalyst-mission-control.azurewebsites.net/mission-control
- Public showcase: https://ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io/mission-control?view=showcase

- Decorative icons: 4 (marked decorative; the text beside them carries the meaning)

**Speaker notes**

Contingencies, so a hiccup never becomes the story.
If sign-in fails, use the public Catalyst showcase, which is a fixed synthetic example that needs no login. If the live shift console is slow, open a recent shift receipt from the history rather than starting a new one: it shows the same counts. If the avatar misbehaves, switch to the voice-only mode or the Azure avatar toggle, or simply skip to the audit trail.
And one rule for the whole demo: never improvise a number. Every figure has a provenance badge. Read the badge aloud and you are always on solid ground.


# Part 3: Questions and technical backup

## Slide 19: Two rooms, one set of answers.

*Questions*

- Business and risk: return, accountability, people, cost, regulators
- Technology and governance: determinism, isolation, approvals, scale, data, observability

- Picture: `art/photoreal/H4_cockpit_1080.png` (object `scene-cockpit`). Alt text: An unoccupied laboratory desk with Mission Control on the monitor, keyboard, mouse and unmarked paper.

**Speaker notes**

Over to you. I expect two kinds of question, from the business side and from the technical side, and the answers should be the same in both rooms: what we're claiming, what we're not, and where the boundary sits.
The next slides are a cheat sheet. If a question gets close to a claim we can't support, such as savings, validation, regulatory acceptance, say so plainly. It's the most credible thing you can do.

## Slide 20: Questions from the executive side.

*Business and risk (1 of 2)*

- **What is the return?** Targets, not results: start-up 7 to 4.2 months, 75% of trials meeting recruitment, -30% monitoring cost. The case values a Phase III month at EUR 20–40M. The pilot exists to measure it; today we claim only modelled preparation time.
- **Why not another CTMS or RBQM module?** Those systems record and score. Catalyst is the follow-through layer across them: it notices, assembles evidence and routes to the named human. It sits on top; it does not replace them.
- **What happens when it is wrong?** It cannot act past a gate: no EDC writes, no participant contact, no CTIS transmission. Every finding is source-linked, a human decides, and missing evidence becomes a hold.
- **Who is accountable?** The named human gate owner. Catalyst prepares; the sponsor signatory signs; the CMO holds approval authority.
- **What does it do to our CRAs?** It removes the chasing, not the judgement, and frees time for risk-based work. Whether that translates to redeployment is something the pilot should test, not something we assert.
- **How fast can we start?** A 90-day shadow pilot: read-only, two studies, five sites, no change to validated systems. The first deliverable is an agreed baseline.

**Speaker notes**

Practise these answers out loud. Each one names the limit first, then what the pilot would do about it. If a question drifts toward a claim we cannot support (savings, validation, regulatory acceptance), agree with the limit.

## Slide 21: Regulation, cost and data.

*Business and risk (2 of 2)*

- **Does it shorten CTIS approval?** No. Statutory clocks (10 + 45 + 45 days; real median 118 days in Q1 2025) do not move. We cut avoidable delay around them: complete packages and RFI replies inside the 12-day limit.
- **What does it cost to run?** Deterministic shifts use zero model calls. Model spend appears only where reasoning is used (voice, drafting). Billed Azure actuals are not claimed until billing read access is granted.
- **Is the EU AI Act a problem?** It needs a formal classification per use case. Design stance: a human decides, transparency where participants are touched, no profiling of participants. AI literacy has applied since Feb 2025; Annex III obligations are now 2 Dec 2027.
- **Is it GxP-validated?** No. This is a reference implementation on synthetic data. Validation belongs to the pilot-to-production path.
- **Where does the data live?** The demo uses synthetic data only. In production: the sponsor tenant, an EU region, health data under ethics-committee approvals, blinded data kept separate.
- **Why Belgium, and why now?** ICH E6(R3) has been in force since 23 Jul 2025 and CTIS performance is published. Sponsors are expected to show risk-based quality management.

**Speaker notes**

The CTIS answer is the one to get exactly right: statutory clocks do not move. Quote the real median of 118 days from the ACT EU report. On the AI Act, say a formal classification is needed per use case, and describe the design stance. Do not claim compliance.

## Slide 22: Questions from the technical side.

*Technology and governance*

- **Is this an LLM agent?** The shift is a deterministic runtime: typed signals select a mission subset and Flux opens scoped specialists with typed tools. LLMs are used only in separate channels such as voice and drafting.
- **How do you stop hallucinated routing?** Routing is code, not prompt. The supervisor selects from a fixed manifest; unknown tools are denied; a missing signal produces a hold.
- **How are specialists isolated?** Each opens with a scope (tenant, site), one tool, one knowledge source and one connector, checked at open and released at close. They are logical runtime roles, not containers.
- **What stops the model approving?** Approval-recording and card-sending tools are hidden from the model and denied by the dispatcher. A decision needs an authenticated approver identity, and it is final.
- **Does it scale to 900 sites?** Not proven: five scoped sites is not a load test. The target design is per-site scopes with queue-driven workers that scale to zero. The pilot would prove it.
- **How do you observe it?** Ordered checkpoints with correlation IDs, audit events, Application Insights, and a provenance stamp on every source.

**Speaker notes**

Technical panel members will probe determinism and isolation. The honest line on scale is that five scoped sites is not a load test; the design is built to scale to zero, and the pilot proves it. For approvals, the key fact is that the approval tools are hidden from the model and denied by the dispatcher, and decisions need an authenticated approver.

## Slide 23: Built on the Microsoft stack, with the governance in code.

*Technical backup*

- Experience: Mission Control (App Service, Entra sign-in), Teams and calling, voice and avatar pages
- Agents: Catalyst supervisor; Flux runtime; HITL approvals and tool policy
- Services: Azure OpenAI, Voice Live, Speech avatar; ACS; D-ID option; Cosmos, Storage, App Insights, Log Analytics
- Live: Flux runtime, governance behaviour, Azure services. Synthetic: sponsor data and clinical-system connectors.

**Speaker notes**

For the technical panel members. Three layers.
The experience layer is Mission Control, a web app on Azure App Service, with Entra sign-in, plus Teams. The agent layer is the Catalyst supervisor and the Flux runtime, running deterministic shifts against a domain pack and connectors; the HITL approval module sits here. The services layer is Azure OpenAI and Voice Live for voice, Azure Speech for the avatar, D-ID as an alternative avatar, Azure Communication Services for Teams calling, Cosmos DB for state, Storage, and Application Insights with Log Analytics.
Be ready to say what is live and what is not: the Flux runtime, the governance behaviour and the Azure services are real; the sponsor data and connectors to clinical systems are synthetic fixtures; Microsoft Graph and WorkIQ are live only where configured.

## Slide 24: Real, synthetic, and not claimed.

*Honesty slide*

- Real: Flux runtime and checkpoints; governance behaviour; regulatory timelines and sources; Azure services
- Synthetic: the sponsor, sites, people, studies; scoreboard current values; system names; site signals
- Not claimed: patient data, CTIS submission, EDC writes; realised savings, ROI or billed spend; GxP validation; AI Act classification

**Speaker notes**

Keep this slide close. It answers the credibility question before it's asked.
Real: the runtime executes, the counts and checkpoints come from code, the governance behaviours are enforced, the regulatory timelines are sourced, and the Azure services really run.
Synthetic: Zennevalle Pharma, its sites, people, studies, the current values on the scoreboard, and the names of the systems. They are there to make the story concrete.
Not claimed: any patient data, any CTIS submission, any EDC write, any realised savings or ROI, any billed spend, GxP validation, or an AI Act classification. If someone pushes on one of these, agree with them. It is our position, not a weakness.

## Slide 25: The hard questions, honestly answered.

*Cheat sheet*

| If they ask | Say |
|---|---|
| Show me the savings. | None are measured yet: targets and a modelled preparation difference. The pilot measures it. |
| Where does 7 months come from? | The case baseline, not an industry statistic. Step one is to measure our own. |
| Can it cut CTIS time? | Not the statutory clocks; it cuts avoidable delay around them. |
| Will regulators accept it? | Not asked. Depends on validation and the sponsor quality system; it cannot decide or sign. |
| Is 75% recruitment realistic? | It is the case target; test against a measured baseline. |
| Does it replace CRAs? | No. It takes the chasing; people keep the judgement. |

**Speaker notes**

Quick-fire answers for the moments when someone leans in. Each is one line you can say without hesitation.
Show me the savings. There are none measured yet, only targets and a modelled preparation difference. Where does seven months come from? It's the case's baseline, not an industry statistic. Can it cut CTIS time? Not the statutory part. Will regulators accept it? We have not asked, and acceptance would depend on validation and the sponsor's quality system. Is the recruitment target realistic? It's the case target; the pilot should test it against a measured baseline. Could it replace the CRA? No. It takes the chasing, and the CRA keeps the judgement.
If you only remember one pattern, it's this: agree with the limit, then say what the pilot would do about it.

## Slide 26: The follow-through, without the decision.

*Close*

- The follow-through, without the decision.
- Next step: a 90-day shadow pilot, named gate owners, an agreed baseline.
- Questions?

- Picture: `art/photoreal/S7_interlock_1080.png` (object `scene-interlock`). Alt text: A lit amber pilot and the vacant key slot on a closed interlock.

**Speaker notes**

Close on the idea. Catalyst takes the follow-through, the chasing and the assembling, and leaves every decision with a named human. The ask is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline.
Thank you, and let's take your questions.
