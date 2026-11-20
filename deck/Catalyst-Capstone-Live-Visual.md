# Catalyst: Capstone live visual deck (Markdown copy)

Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Screenshots are real captures of Mission Control on synthetic data. Speaker notes included.

# Live visual deck

## Slide 1: Every month is worth tens of millions.

*Visual*

- Every month is worth tens of millions.

**Speaker notes**

Good morning. I'm going to take you through one question: what would it be worth if the people running our clinical trials stopped spending their days chasing paper, and what would we need to trust before we let software help?
The case is a Brussels-area pharmaceutical sponsor with 120 concurrent trials across 900 European sites. Every month shaved from a Phase III programme is worth tens of millions of euros. Keep that sentence in your head.
What I'll show you is called Catalyst: an autonomous study supervisor that owns the follow-through on site operations, right up to the point where a human has to decide. It never makes the decision. That boundary is the whole design.

## Slide 2: 120 trials. 900 sites.

*Visual*

- 120 trials. 900 sites.

**Speaker notes**

Four numbers from the case set the scene. A Brussels-area sponsor with 120 trials running at the same time, across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average.
Notice what kind of problem this is. Nothing here is about discovering a molecule. It's coordination: who has the delegation log, which contract is stuck, which site is behind on enrolment, which query has been open for two weeks. At 900 sites that is a lot of people holding a lot of small loose ends.
A note on honesty: these are the case's scenario figures. The seven months is a baseline we use, not an industry statistic.

## Slide 3: The most expensive clinical people are chasing paper.

*Visual*

- The most expensive clinical people are chasing paper.

**Speaker notes**

Three symptoms, one root cause. Start-up takes seven months because activation depends on documents, delegation logs, contracts and approvals, and someone has to notice which one is missing. Recruitment misses its target in about half of trials, and the shortfall is spotted late. Monitoring follows the calendar rather than the risk.
The root cause is the same: clinical research associates, data managers and site leads spend most of their time on follow-through. Chasing a document, a query, a visit date. Nobody has capacity to own the follow-through, so it falls between people. That is the gap Catalyst fills. None of it needs software to make a medical decision.

## Slide 4: Some clocks cannot be compressed. The work around them can.

*Visual*

- Some clocks cannot be compressed. The work around them can.

**Speaker notes**

This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
On the left are the statutory clocks: validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer or the application lapses in every member state concerned. No software shortens those, and we do not claim it will. The real median from submission to decision was 118 days in the first quarter of 2025.
On the right is where the seven months really leaks: documents, contracts, queries, scheduling. The forty percent target lives entirely on the right-hand side. It is about the time we control, not the time the regulator controls.

## Slide 5: Agents own the follow-through. Humans own the decision.

*Visual*

- Agents own the follow-through. Humans own the decision.

**Speaker notes**

Here is the idea in one sentence, and I'll ask you to hold me to it: agents own the follow-through, humans own the decision.
The blue flow is everything Catalyst does on its own: monitoring, drafting, preparing, checking and routing. The orange wall is the human-in-the-loop gate. Signature, submission and participant contact stop there and a human decides.
We express it as autonomy levels. Level two recommends and site staff decide. Level three acts and escalates blockers. Level four is autonomous, and only for reversible, internal actions such as scheduling a remote review. No level signs, submits or touches a participant. Be precise about this out loud: Catalyst prepares work up to the gate.

## Slide 6: Five operations. Each with an autonomy level and a hard stop.

*Visual*

- Five operations. Each with an autonomy level and a hard stop.

**Speaker notes**

Five operations, taken straight from the case. For each one, think about where it stops.
Site start-up, level three: tracks regulatory and contract documents and raises a specific blocker; it cannot activate a site. Recruitment, level two: flags an aggregate shortfall and drafts a briefing for site staff; no health-record access, no prescreening, no participant contact. Risk-based monitoring, level four: turns an operational flag into a reversible remote-review task. Query resolution, level three: routes a draft clarification to the data manager; it cannot amend EDC data. CTIS preparation, level three: assembles the amendment cover checklist for the sponsor; only the sponsor signatory signs, and nothing is transmitted.

## Slide 7: Standing agents run all day. Flux specialists exist only for the task.

*Visual*

- Standing agents run all day. Flux specialists exist only for the task.

**Speaker notes**

This is the architectural idea behind the efficiency story. Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
On the left, standing agents: always on, idle cost, stale context carried from task to task, and standing permissions. On the right, a Flux specialist: a role opens, scoped to one site, a tool, a knowledge source and a connector attach for this task only, evidence comes back, and the role is released.
No idle agents, no stale context, no standing permissions. Be precise about the claim: these specialists are logical runtime roles, not separately deployed containers, and the deterministic checks make zero model calls.

## Slide 8: Mission Control: the cockpit for a digital worker.

*Mission Control*

- Real screenshots of Mission Control on synthetic data: portfolio command, Flux shift console, gate board, site Kanban.

**Speaker notes**

[Switch to the live Mission Control here.]
If a digital worker is going to own real jobs, somebody has to be able to see what she is doing. Mission Control is that view, and these are real screenshots of it running on synthetic Zennevalle data.
Top left, portfolio command: 120 trials, 900 sites, with the scoreboard showing baseline, a synthetic current value and the target, and the target is always labelled not achieved. Top right, the Flux shift console: an ordered list of checkpoints and the temporary specialists opening and being released. Bottom left, the gate board: seven human gates, each with an owner, a level, an SLA and where autonomy stops. Bottom right, the site Kanban.
The line to land: this is the cockpit for a digital worker. A person can supervise a worker they can see.

## Slide 9: Every shift leaves an ordered trace.

*Visual*

- Every shift leaves an ordered trace.

**Speaker notes**

Trust in a digital worker rests on evidence, so this shows what every shift leaves behind. Follow the chain: a signal, its scope, its source, a finding, a gate, a decision, a receipt, and at the end, audit ready.
The key phrase is ordered trace. Every checkpoint carries a workflow ID, a site scope, a source reference and an elapsed time. If a number or an approval cannot be traced, it does not count. For anyone worried about GCP, an audit or the EU AI Act, this is the slide: the worker doesn't just do the job, she leaves the record that proves the job was done.

## Slide 10: Teams. Voice. Avatar. Same Catalyst, same gates, different human surfaces.

*Visual*

- Teams. Voice. Avatar. Same Catalyst, same gates, different human surfaces.

**Speaker notes**

[Show the Teams, voice and avatar path if you can.]
There is one governed core, and three human surfaces: Teams, voice, and an avatar. The design choice that matters is what is shared. It is the same Catalyst underneath, with the same tools and the same gates on every surface. The avatar is not a separate, looser bot. A request that needs an approval needs the same approval whether it arrives in chat, on a call or through the avatar. People choose how they want to engage; the controls don't change.

## Slide 11: The chassis is fixed. The domain is swappable.

*Visual*

- The chassis is fixed. The domain is swappable.

**Speaker notes**

Now the part that makes this a platform and not a one-off. Underneath Catalyst is a chassis. Read the stack from the bottom: the governance foundation is fixed. On top sit swappable domain layers. Clinical site operations is Catalyst. Finance is a digital CFO worker, which we built the same way. And the top layer is a next domain, an empty slot waiting for the next job.
Flux runs the work, governance stays fixed, the domain changes. When someone asks what about another process, the answer is that we change the domain layer and keep the controls.

## Slide 12: Targets, not results.

*Visual*

- Targets, not results.

**Speaker notes**

Here are the business case boundaries, drawn clearly. Three targets from the case. Site start-up from seven months to 4.2, forty percent faster, and the statutory clocks do not move. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. None is an achieved result, and the demo labels them that way.
The only economic figure we compute is modest on purpose: illustrative preparation minutes at an assumed hourly rate, not savings, not ROI.
The ask is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline, so that in ninety days we argue about evidence rather than impressions.

## Slide 13: The follow-through, without the decision.

*Visual*

- The follow-through, without the decision.

**Speaker notes**

Close on the idea. Look at the image: rows of identical site units, and a gate standing across the line of work. That is the point. Catalyst takes the follow-through, the chasing and the assembling, and leaves every decision with a named human.
The next step is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline. Thank you, and let's take your questions.
