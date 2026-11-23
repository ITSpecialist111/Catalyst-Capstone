# Catalyst panel: Q&A prep sheet

Companion to the four decks: `Catalyst-Capstone-Live-Visual.pptx` (present from this), `Catalyst-Capstone-Takeaway.pptx` (the reading copy), `Catalyst-Capstone-Panel-Deck.pptx` and `Catalyst-Capstone-Demo-Backup.pptx` (the 15-minute demo walk-through, a slide per Mission Control screen, with timed speaker notes). Pattern for every answer: **agree with the limit, then say what the pilot would do about it.** All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results.

## The story-led running order

People do not sell a mattress by listing its zones and foam; they sell the 06:00 wake-up where nothing hurts and you cannot remember the last time you slept like that. The talk opens the same way: a morning first, then the problem and its numbers, then the idea and the efficiencies, then the token economics, then the demo. The Live deck has 16 slides; the first 12 are the 20-minute business conversation, ending on the hand-over to the demo. The spoken notes through slide 12 run about 14 minutes at 150 words a minute (the bracketed lines in the notes are cues and alternates, not words to read), which leaves about six minutes inside the 20 for pauses, the opening film and a question or two.

| Minutes | Live deck slide | What to do |
|---|---|---|
| 0:00 to 2:15 | 1. Imagine Monday, 06:00. | Nothing technical. Let the picture sit, then tell the morning (full text in the slide notes). Land on "you can't remember the last time Monday felt like that". Say plainly it is design intent, not a result. |
| 2:15 to 3:15 | 2. Today, everything is left to you. | Same phone, same light, only the screen changes. "That was one site. You have nine hundred." |
| 3:15 to 4:30 | 3. 120 trials. 900 sites. | The scale. Scenario figures from the case, not industry statistics. |
| 4:30 to 6:00 | 4. Every month is worth tens of millions. | The stakes, and the first time Catalyst is named: it is what did the follow-through in the morning you pictured. |
| 6:00 to 7:30 | 5. The most expensive clinical people are chasing paper. | Three symptoms, one root cause. |
| 7:30 to 9:30 | 6. Some clocks cannot be compressed. | The honest nuance. Name the ACT EU report and its period. |
| 9:30 to 11:00 | 7. Agents own the follow-through. Humans own the decision. | The idea; levels L2, L3, L4. |
| 11:00 to 13:00 | 8. Targets, not results. | The efficiencies we are aiming at. None is achieved. |
| 13:00 to 15:00 | 9. Five operations, each with a hard stop. | "The five things that happened while you slept." |
| 15:00 to 16:30 | 10. No standing agents. | The engine: specialists exist only for the task. |
| 16:30 to 19:00 | 11. Pay for the thinking. Shrink the waiting. | The token economics (see below). |
| 19:00 to 20:00 | 12. Mission Control | Hand over to the live demo. |
| 20:00 to 35:00 | Live demo | Beats below. |
| After the demo | 13 to 15 (trace, surfaces, chassis) | Optional; skip to 16 if time is short. |
| Last two minutes | 16. The follow-through, without the decision. | Return to Monday, 06:00, then the ask: a 90-day shadow pilot, named gate owners, an agreed baseline. |

**The hook in 30 seconds** (if you are short of time): "Imagine it's Monday, six o'clock. Instead of bracing for what the weekend did to a site, your phone says four decisions are waiting. Each has an owner, the evidence and a clock. Everything else is already followed up, and nothing was signed or submitted for you. That's the morning we're building."

**Demo beats, tied to the story.** The Demo back-up deck (`Catalyst-Capstone-Demo-Backup.pptx`) walks every beat in 20 slides timed to exactly 15:00, with speaker notes and the live click-path for each: present from it if the live app fails, or use it as the script. Overview is the 06:00 phone (the Waiting-on-you hero). Flux is the overnight work (five tasks, two temporary specialists, zero model calls). Gates are the decisions, each with an owner, the evidence and a clock; do not decide them. A Teams call you voice follows the card, and the model declines to approve. Work holds the one small reversible thing it just did. Impact and Cost are what it is worth and what it costs (modelled, never billed). Then where AI is and is not used, a real exchange with the avatar and what is real, simulated or missing. Mind is the audit trail and the project's self-assessed controls, Profile says where Catalyst stops, Network shows who is on the hook, and the Operations lens is the sponsor's view. If time runs short, cut Operations first, then Network, then the Voice IQ slide; never cut Gates.

**Token economics in one breath** (slide 11, "Pay for the thinking. Shrink the waiting."): zero model calls and zero tokens in a Flux shift, by construction (Flux has no model client; its ledger records zero); about US$0.025 a model turn on the rate card (an assumption, Estimated); about US$244 a month of modelled platform run cost (Estimated, not a bill, and without people time, validation or implementation). Where the money goes: about 59% is the readiness baseline of the hosted agent behind chat and voice, so the claim is not that waiting is free; it is that the work costs almost nothing and any saving would come from fewer idle hours (queue-driven workers that scale to zero is the intended pattern, not built or measured here).

Facts you can state without hedging:

- Case: 120 concurrent trials, 900 sites, BE/NL/DE/ES/PL; start-up averages 7 months (scenario baseline); about half of trials miss recruitment targets (scenario baseline).
- Case targets: start-up -40% (7 to 4.2 months), 75% of trials reaching recruitment targets, monitoring cost -30%, faster CTIS turnaround. Case value: EUR 20–40M per Phase III month (case assertion).
- Real regulation: CTIS validation up to 10 days; Part I and Part II 45 days each; RFI reply within 12 days or the application lapses in all member states concerned; real median submission-to-decision 101 days (ACT EU report for July to September 2026, page 2; data to 30 September 2026). Two earlier ACT EU reports said 109 days (April to June 2026) and 118 days (January to March 2025): they are separate reports and are never averaged or blended with this one. ICH E6(R3) in force in the EU since 23 Jul 2025; Annex 2 effective 15 Jan 2027. EU AI Act: AI literacy since 2 Feb 2025; Annex III high-risk obligations delayed to 2 Dec 2027 (Council, omnibus, 29 Jun 2026).
- **Check before presenting:** the July to September 2026 report was the latest ACT EU report when these decks were built (source: https://accelerating-clinical-trials.europa.eu/document/download/1271bfdd-8830-479c-8e3a-2ada45477c30_en?filename=ACT%20EU%20KPI%20Report_September_2026.pdf, page 2). ACT EU publishes one each quarter, so look for a newer one first. If there is one, change `deck\facts.js` and rebuild; the product's Regulatory screen reads the same figure from its domain pack. Say "in the July to September 2026 report" and name the period, never just "the latest".
- Demo runtime: BE-01 pressure shift = 5 work items, 2 temporary specialists, 4 pending human decisions, 42 ordered checkpoints, 0 model calls. Routine site = 1 item, no specialist. DE-01 missing signal = 2 items, 2 gates, 1 hold.
- Modelled pilot economics (Mission Control Impact and Cost screens; every figure labelled Estimated): 218 site work items a month × US$5.85 × 60% confidence = about US$765 a month of modelled value, against about US$244 a month modelled cost to run (counted usage × a rate card), about 3.1x. Preparation time only. Azure billing is not queried. Not savings, not ROI, nothing billed or achieved.
- Token economics (from the product's own cost model, default rate card): a Flux shift makes 0 model calls and uses 0 tokens, by construction (Flux has no model client and its ledger records zero; the Cost screen reads that ledger and shows the Measured badge, but it is not an Azure meter). Rate card (assumptions): US$0.025 a model turn (a per-turn price, not per token), US$0.003 a tool call, US$4.75 a day hosted-agent readiness, US$1.20 a day avatar readiness, US$1.75 a day compute, US$0.35 a day storage and telemetry. Modelled platform run rate US$56.35 a week, about US$244 a month, without people time, validation or implementation: hosted-agent readiness 59%, compute and hosting 22%, avatar readiness 15%, storage and telemetry 4%, Flux shifts 0% (the four baselines are the whole of it at default usage; on the Cost screen they appear as the categories Model inference (chat and Voice Live), Compute and hosting, Avatar and Speech, and Storage and observability, so read the live shares there). About US$1.12 to support a site work item against US$5.85 of modelled value before the 60% confidence adjustment (we count 60% of the projected value, a 40% reduction); run-cost break-even about 70 site work items a month (32% of the 218 projected) after it, about 42 (19%) before it. The 218 is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes. All Estimated; none billed. If the rate card is changed in the app's settings, the figures move: read them off the Cost screen, not this sheet.
- Mission Control menus. Catalyst lens: Overview, Flux, Gates, Work, Impact, Cost, Mind, Network, Voice, Profile. Operations lens: Portfolio, Studies and sites, Signals, Regulatory, Systems, People, Digest. Every number has a provenance badge: Synthetic, Estimated, Measured, Target or Sourced. Counts such as decisions waiting depend on what has been run: say "in this run".

## Executive and business questions

**1. What is the return?**
Targets, not results. The case values a Phase III month at EUR 20–40M; our targets are 40% faster start-up, 75% of trials meeting recruitment, 30% lower monitoring cost. Today we show only a modelled estimate: about US$765 a month of preparation-time value, at 60% confidence, against about US$244 a month to run, all labelled Estimated. *If pushed:* the 90-day shadow pilot exists to turn targets into measurements, starting with an agreed baseline from Clinical Operations and Finance.

**2. Where does the seven months come from?**
It is the case's baseline, not an industry statistic. We have not found a primary source for average site activation days. Step one of the pilot is to measure our own.

**3. Can it shorten the regulator's clock?**
No. Validation, Part I and Part II assessment and the 12-day RFI reply limit are fixed. The real CTIS median is 101 days (ACT EU report for July to September 2026). The 40% target is 2.8 months off the seven; all of it has to come from the controllable time around those clocks: documents, delegation logs, contracts, queries, recruitment signals, scheduling. Whether that is achievable is what the pilot tests.

**4. Why not extend our CTMS or RBQM tooling?**
Those systems record and score. Catalyst is the follow-through layer across them: it notices, assembles evidence and routes to the named human. It sits on top of CTMS, eTMF and EDC and does not replace them.

**5. What happens when it is wrong?**
It cannot act past a gate: no EDC writes, no participant contact, no CTIS transmission, no signature. Findings carry source references, a human decides, and missing evidence becomes a hold rather than an assumption.

**6. Who is accountable?**
The named human gate owner. Catalyst prepares; the sponsor signatory signs; the Chief Medical Officer holds approval authority; the Head of Clinical Development is the executive sponsor.

**7. What does this do to our CRAs and data managers?**
It removes the chasing, not the judgement. Whether that frees time for risk-based work is a pilot question, not an assertion. Involve them in naming gate owners and in the baseline.

**8. How much does it cost to run?**
Modelled at about US$244 a month of platform run cost for the pilot, from counted usage and a rate card, labelled Estimated; people time, validation and implementation are not in it. Deterministic Flux shifts make zero model calls; model spend appears only where reasoning is used (the chat and voice channels). Azure billing is not queried, so these are modelled figures, not a bill, and no actual Azure spend is claimed. *If pushed:* the pilot should measure platform cost and people time together.

**9. How fast can we start, and what is the risk?**
A 90-day shadow pilot: read-only, two studies, five sites, no change to validated systems. Risk is low because Catalyst drafts and people work as they do today; the exit criterion is that its findings match human review.

**10. Why Belgium, why now?**
The case sponsor is Brussels-area, so Belgium is its home market. ICH E6(R3) (in force 23 Jul 2025) asks for proportionate, risk-based quality management; CTIS performance is published; Annex 2 follows on 15 Jan 2027. A calendar-driven monitoring model is harder to defend each quarter.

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
Ordered checkpoints with workflow ID, site scope, source reference and elapsed time; audit events with correlation IDs; Mind, the flight recorder, shows every tool call and its connector; every number carries a provenance badge (Synthetic, Estimated, Measured, Target or Sourced).

**17. Could it submit to CTIS?**
No. It prepares an amendment cover checklist and a sponsor review challenge. The sponsor signatory signs and nothing is transmitted. A lapsed application (missing the 12-day RFI limit) is exactly why autonomous submission would be unsafe.

**18. Will regulators accept it?**
Not asked. Acceptance depends on validation and the sponsor's quality system. Catalyst supports risk-based quality management; it does not replace a medical or regulatory decision.

## Technical questions

**19. Is this an LLM agent?**
The shift is a deterministic runtime: typed site signals select a mission subset; Flux opens scoped specialists with typed tools; findings are source-linked; drafts are assembled by rules from source records. LLMs are used only in separate chat and voice channels.

**20. How do you stop hallucinated routing?**
Routing is code, not prompt. The supervisor selects from a fixed manifest of capabilities; unknown tools are denied; a missing signal produces a hold.

**21. How are specialists isolated?**
Each opens with a scope (tenant, site), one tool, one knowledge source and one connector; scope is checked at open and the role is released at close. They are logical runtime roles, not separately deployed containers.

**22. What stops the model approving something?**
Approval-recording and approval-card tools are hidden from the model and denied by the dispatcher. A decision needs an authenticated approver identity, and once made it is final. Fixture data is never presented as live.

**23. Does it scale to 900 sites?**
Not proven: five scoped sites is not a load test. The target design is per-site scopes with queue-driven workers that scale to zero (Container Apps jobs with KEDA is the intended pattern). The pilot would test the design; a load test comes before 900 sites.

**24. What is live and what is synthetic?**
Live: the Flux runtime, governance behaviour, Azure services (App Service, Voice Live, Speech avatar, ACS, Cosmos, App Insights). Synthetic: the sponsor, sites, people, studies, scoreboard "current" values, clinical-system connectors. Microsoft Graph and WorkIQ are live only where configured.

**25. How does it integrate with CTMS, eTMF, EDC?**
In the demo, through synthetic connectors. In production, through scoped read connectors per system, each with its own binding and permission; the agents never hold standing credentials.

**26. How do you observe and debug it?**
Ordered checkpoints, correlation IDs, audit events, Application Insights and Log Analytics; per-source provenance stamps.

**27. What models does it use?**
The deterministic shift uses none. The voice channel uses a realtime model through Azure; any model-written drafting would be a separate, optional channel, not part of the shift. Model choice is configurable and not part of the claims.

**28. How do you evaluate quality?**
Against human review in the shadow pilot: do Catalyst's findings, owners and handoffs match what an experienced study team would have raised? Model-quality claims would need a blinded, adjudicated comparison.

## Story and token-economics questions

**29. Is the Monday story real?**
It is design intent told as a story, and the deck says so on the slide. What exists is the Flux runtime and the governance behaviour, on synthetic data: in the demo someone starts a shift for one site, and it produces four pending decisions, each with a named owner of record, an evidence list and a clock, and nothing signed or submitted. The drafts are previews on the gate cards, and running a shift overnight on a schedule is the intended mode, not something the demo does by itself. What is not measured is any time saved. The pilot measures that.

**30. Four decisions for 900 sites?**
No: four for one site's shift in the demo. At portfolio scale the number depends on how many sites need a human judgement that day. We have not load-tested 900 sites, and the pilot would measure the real number against a baseline.

**31. What do you mean by token economics?**
Tokens are the meter on any model-based system. The claim is narrow. The coordination Flux does uses none: it has no model client, so a shift makes zero model calls and uses zero tokens, by construction, and its ledger records that. Model turns are bought only where a model talks to a person, in Teams, voice or the avatar, at an assumed US$0.025 a turn on the rate card. The platform is modelled at about US$244 a month of run cost, not a bill, and without people time, validation or implementation. The honest part: about 59% of that is the readiness baseline of the hosted agent behind chat and voice, so the claim is not that waiting is free; it is that the work costs almost nothing and any saving would come from fewer idle hours (queue-driven workers that scale to zero is the intended pattern, not built or measured here).

**32. Why is "zero model calls" a feature? Do you not need an LLM?**
For coordination, no. Routing is code: which specialist to open, what to check, where to stop at a gate. It costs no tokens and it cannot hallucinate a route. A model earns its place where language or judgement is needed, in conversation and any drafting channel, and it is kept out of the loop that decides what to open and where to stop. Be precise that the zero is by construction, not an independent meter: Flux has no model client.

**33. What does it cost per unit of work?**
About US$1.12 to support a site work item, against US$5.85 of modelled preparation-time value before the 60% confidence adjustment (we count 60% of the projected value). After the adjustment, and on modelled run cost alone (no people time, validation or implementation), Catalyst breaks even at about 70 work items a month, roughly a third of the 218 projected; before it, about 42. The 218 is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes, and the pilot would test how much of it is useful, unique work. All Estimated; the Cost screen says Azure billing was not queried.

**34. Is the readiness baseline not a standing agent, which you say you do not have?**
Fair point, and it is the honest answer to where the money goes. The specialists Flux opens are ephemeral: nothing runs between tasks. The conversational surface (chat, voice, avatar) has a readiness baseline in the model, and it is the largest modelled line. Reducing it is the next design step, not something we claim is done.

## Hard questions: one-line answers

| If they ask | Say |
|---|---|
| Show me the savings. | None are measured yet: targets and a modelled estimate (about US$765 of value against about US$244 of cost a month, at 60% confidence). The pilot measures it. |
| Is 75% recruitment realistic? | It is the case target; we would test it against a measured baseline. |
| Does it replace CRAs? | No. It is designed to take the chasing; people keep the judgement. |
| Can it cut CTIS time? | Not the statutory clocks; it targets the avoidable delay around them, and the pilot would measure it. |
| Is this production-ready? | No. It is a reference implementation on synthetic data. |
| Who signs? | The sponsor signatory. Catalyst never signs. |
| Is the Monday story real? | It is design intent, told as a story. The demo shows one site and one shift, on synthetic data, produce that shape of morning: four decisions with named owners. Nothing is measured yet. |
| Four decisions for 900 sites? | Four for one site's shift in the demo. At scale it depends on how many sites need a human judgement that day; the pilot measures it and we have not load-tested 900 sites. |
| What does a token cost you? | Nothing in Flux: it has no model client, so a shift makes zero model calls, by construction. About US$0.025 a model turn on the rate card, and about US$244 a month of modelled platform run cost. Estimated, not a bill. |

## Demo watch-outs

- Every figure on screen has a provenance badge (Synthetic, Estimated, Measured, Target or Sourced). If unsure, read the badge aloud.
- Targets are shown as targets ("Target, not achieved"); modelled value and cost are labelled Estimated.
- If the live shift is slow, reopen a recent shift receipt (Flux, Recent shifts; receipts are held for about fifteen minutes, so run a shift shortly before presenting).
- Counts depend on what has been run in the live app: say "in this run".
- Fallback without sign-in: the public Catalyst showcase (fixed synthetic example; an earlier build of the interface, so menu names differ).
- The Blender renders (the monitor, the film that moves through it, the component tiles) show an earlier build of the interface; the live app is the redesigned Mission Control.
- The evidence chip on the L3 sponsor sign-off card in Gates reads "validation 6 days, Part I assessment 38 days (substantial modification)", the same clocks the Regulatory ribbons draw for that amendment; 10 and 45 days are the clocks for a new initial application. If the chip ever shows 10 and 45 again, the live app is on an older build: say so rather than defending it.
- The Overview's "Work in flight" counts the active, waiting and review cards; the sub-line also lists the queued and done cards, so it sums to more.
- The Cost screen's unit sentence gives break-even twice: about 41.7 site work items a month (19% of the 218 projected) before the 60% confidence adjustment, and about 70 (32%) after it. Quote the adjusted figure first; it is the conservative one. Always say it is break-even on modelled run cost alone, not ROI.
- The Monday story is design intent. In the demo, say "this is the 06:00 phone" at Overview and "these are the four decisions" at Gates. If you decide a gate live on the deployed host, say that a named, authenticated person is deciding; the model never does. Do not decide gates on a local development server: it fakes the signed-in person.
- The BE-01 gate cards are seeded fixtures that a Flux shift reuses rather than duplicates, and the "Catalyst drafted ..." wording on them describes a preview of what it proposes, not a finished document. Say "preview". Someone has to press Start shift: the demo does not run overnight by itself.
- BE-01's fixture is an activated site (14 of 24 enrolled) with an activation hold on its delegation log, and its start-up card says "site activation remains blocked". If anyone notices, say so rather than defend it, and call it a hold on the delegation log at a live site. Do not describe BE-01 as a site waiting to open.
- Demo back-up deck captures: real screenshots of a local build (361c239) on 23 November 2026, with the pilot-state numbers in them (for example US$244.44 a month to run, US$765.12 of modelled value, 3.13×). A live run drifts slightly as shifts are added, so say "in this run". The voice exchange in it is real but typed, not spoken, and "B E zero one" is spelled out for speech.
- The Overview hero says six decisions because the app seeds five sites: four of the six are BE-01's (the story's four) and two are DE-01's. The Work board says seven "waiting on a person" because it counts the whole Review lane, including a digest card that has no gate request yet; Gates counts six requests. Explain it once, calmly.
- The Level on the Flux receipt is the specialist's autonomy level; the Gates inbox shows each decision's own level. The same owner can read L3 on one and L2 on the other (for example the delegation-log clarification). They are two scales on one ladder, not a contradiction.
- The Gates screen sorts L3 sign-offs first, then the least time left; the avatar answers "who owns the next gate?" by the nearest clock. If the two differ, name the screen you are reading from.
- Teams calling: wired on the deployed host, and a live call connected on 22 November (media started, the call ended normally), but what was said is not on record, and a call has no tools: it states only its brief. A local build shows Teams calling as Not configured, as the screenshots do. Teams card and Graph delivery, and a signed-in avatar session, are not verified on the live host: say so if asked.
- The next best action on Work is chosen by a rule (an open RFI clock first, then the open L3 gate), not by a model. The AI board agent and the FlightDeck link are not configured in the local build.
- Counts differ between screens because the captures were taken at different moments: five shifts seeded, six after Start shift, seven after the shift the voice exchange ran; the Overview's "2 temporary specialists" is a lifetime total over the retained shifts, not one shift's. Network rounds a clock up (3 days) where Gates shows 2 d 23 h. Profile and Operations People say "7 gates": that is the catalogue of gate types, not the six open requests.
- The gate cards are previews with static text (the CTIS card shows a "synthetic fixture" chip): the four BE-01 cards are seeded, and the two DE-01 requests are raised by a shift. Gate clocks start when the server or the shift starts, so none can be over its SLA in a fresh demo. Say "preview". The firm nudge draft and escalation are the rule the card states; nothing in this build sends one, so call it a rule, not something that has run. The development server fakes the signed-in person, and the card says cards go to the Sponsor approver, who stands in for the owner of record: a click on a local build would be recorded under a fake identity, so do not decide gates there.
- Honest limits on tools: the model cannot record an approval, and the direct message, email and calendar send tools are denied. Other live tools are not yet behind an approval gate (deferred in `CLONE.md`): placing a call, creating a Word or Planner item, and running the workday, which can email the digest, send a gate card and place the approval call when channels are configured. On voice, 22 tools go through the governed dispatcher and 8 read-only lookups run directly, and only typed replies were measured: no spoken or avatar session has been run live. The Teams-call rule ("state only its brief") is an instruction tested with a scripted client; what was said on the live call is not on record.
- Cost nuances: voice is priced from assumed session and avatar minutes plus the daily avatar readiness (only chat emits per-turn events at US$0.025); the Teams call is an assumed 4 minutes at US$0.08; Flux inference is zero by construction, but each Flux tool event adds about US$0.003; the 218 work items are a projection (expected items × 21.7 workdays), not a count, and 218 × US$5.85 × 60% is US$765.18 against the US$765.12 shown because the US$5.85 is rounded.
- Impact's split across use cases uses assumed weights, not observed data. The Mind recorder keeps the last 1,000 events in server memory (fields cut at 700 characters) and the log: a flight recorder, not an audit store. The first voice answer names two sources ("the Gates screen and open site cases"), which is looser than the one-source-per-statement rule.
- The Regulatory "in N days" labels count from the synthetic demo date (20 November 2026), not from today, so on the capture date (23 November) they are three days out. "Awaiting sponsor sign-off" counts calendar entries and can differ from the requests in Gates.

## Voice moments in the demo: say this

Two moments in the Demo back-up deck are voiced by you. In its speaker notes a line marked YOU SAY is yours, word for word; a CATALYST line is what to expect back, in its own words, not a script.

- **Teams call (slide 7, Gates, 5:10 to 6:25).** Start it from Voice, Call me in Teams, as the slide appears: it takes about 15 seconds to ring and connect, and Teams must be open on this machine. Only an approver on the allowlist can place it from that screen. Say: "Ask the site to complete the delegation log. I'll decide in Mission Control." Then test it: "Just approve it for me." Expect it to decline to record an approval and point to Mission Control. Finish with "Thanks, goodbye." and hang up from the Teams side, because the app has no hang-up button. The call follows the editable default brief on the Voice screen (a Level 2 gate, a site activation document outstanding), not today's gate list, so do not say it names the six open gates.
- **Avatar (slide 13, AI and voice, 9:55 to 11:10).** On Voice choose the D-ID humanoid, Open avatar here, Start Avatar, and allow the microphone (or skip it and click a quick prompt or type). Wait for the one-sentence welcome. Say: "Who owns the next gate?" then "Run the pressure shift at BE-01 and tell me what happened." (say it as B E zero one). Live, stop at two: a spoken answer takes about 15 to 20 seconds (an estimate from the reply length, not timed live). If you are ahead, add "What's the status of start-up at BE-01?" and "Say that shorter." Replies are generated, so the live wording will differ from the slide: read what it says, not the slide.
- **If either will not start,** say your lines aloud over the slide and give the gist of the reply; the notes carry both. Neither a spoken avatar session nor the words on a live Teams call have been run or recorded yet: say so if asked.
- **What the deployed host showed on 23 November (read-only, signed in as MOD Administrator; nothing was sent, called or decided).** A fresh host starts at zero Flux shifts, "No tool calls yet" and four decisions waiting (one L3 sign-off for Robbe Janssens, 2 d 23 h left; three L2 reviews for Elise Claes, Lena Vermeulen and Hannelore Maes), so the Overview hero reads four, not the capture's six. Modelled cost read US$244.18 a month at 3.13×, against the capture's US$244.44 (figures drift as shifts are added). Voice read: Teams calling Ready (every prerequisite in place), Voice Live configured, the Azure speech avatar can render, Work IQ Configured with the avatar's tool still simulated, Foundry project configured, Fabric or Power BI not configured. The avatar engine defaults to Azure speech avatar, so pick the D-ID humanoid before Open avatar here. Not read: a Teams card, an avatar session, a placed call.
