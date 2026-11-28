# Panel defence brief: *Governance Doesn't Copy*

The panel receives the artifact five business days before panel day and may ask about it. Two things the rubric rewards matter most here: restating a challenge before answering it (C2), and saying "I don't know, here is how I would find out" (C3, B4). Every answer below points to evidence that you can open in the room.

**The artifact in one sentence.** Case Study 7's orchestration multiplies the agent, so its rollout is a series of copies; building Catalyst, which continues my earlier work on a copied platform, showed me that governance doesn't survive a copy unless its absence fails a test, so I recommend the copy test as a necessary exit criterion for the capstone's Belgian pilot and each stage after it, alongside clinical-quality sign-off, and for every build, host and study.

**If the panel asks about the paper, lead with the business (about 30 seconds).** "The sponsor takes seven months to open a site, and the case values every month taken out of a Phase III programme at twenty to forty million euros. Catalyst takes on the follow-through that eats CRAs' time, and its engine, Flux, starts a specialist built for one task only where a site needs one: on a live run the routine sites spent no tokens, and a pressure site's five specialists cost about 1.7 US cents, priced from measured usage. Getting agents to all 900 sites means copying them to new hosts, studies and approvers, and building Catalyst taught me that a copy carries its source's gaps as faithfully as its safeguards, and its own tests can't tell the difference. So I recommend the copy test as an exit criterion for every pilot stage: it makes the pilot's own stop rule, scope leakage or false authority, something you can observe." Go to the evidence only when asked.

## Numbers to know cold

| Number | What it is | Label | Where |
|---|---|---|---|
| 120 · 900 · 5 | Trials, sites and countries in Case Study 7; its 40%, 75% and 30% outcomes are targets, not results | Source; Target | E15 |
| EUR 20 to 40 million | Value of each month removed from a Phase III programme; across 120 trials, a 40% cut in site start-up time with reliable recruitment is worth several hundred million euros | Source | E15 |
| Head of Clinical Development; CMO | The case's executive sponsor, and its approval authority | Source | E15 |
| 90 days · 2 studies · 5 sites | The capstone's recommended read-only shadow pilot in Belgium, with named gate owners and an agreed baseline first | Source | E14 |
| 4 of 13 | Systems Catalyst draws on that run as live stand-ins on Azure; the rest are fixtures | Observed | E14 |
| 15 Feb 2026 | CorpGen posted to arXiv (MSR blog 26 Feb) | Source | R1, R2 |
| 21 Mar 2026 | Morgan's first commit; CorpGen mechanisms added 4 May | Observed | E1 |
| 11 Jul 2026 | Morgan's governance hardening | Observed | E1 |
| 8 Aug 2026 | Estate audit: fork 0 of 7 invariants, 6 of 8 defects, 0 tests; allow-list and header logged as open; decision to build a conformance suite first | Observed | E4 |
| ~1,100 vs ~30,000 | Generated agent vs Morgan, in lines | Observed | E5 |
| 42 | Tests the clone passed on 20 Nov, written for it that morning because the source had none; refusals among them, none for a non-approver | Observed | E7 |
| 9: 6 inherited, 3 new | Governance defects found and fixed in the clone on 21 Nov (Table 2) | Observed | E7 |
| 29 | Sections in the crosswalk for the reference build, a separate build; its approvals row listed the refusal tests the clone lacked | Observed | E9 |
| 7,553 bytes, `b780af77…` | The runtime's main file, identical in four locations | Measured | E6 |
| 88 / 88 and 86 / 86, then 90 / 90 and 87 / 87 | Governance and worker-plane tests on 27 Nov, then on 28 Nov after the fixes (commit `b824218`) | Measured | E8, E20 |
| 8 / 8 on both hosts | No-credential smoke: on 27 Nov at the second attempt (cold starts); on 28 Nov at the first attempt, on a Basic plan with Always On, both reporting build `b824218`. The Agent 365 host runs with platform authentication off | Measured | E17, E21 |
| 6 / 6, then 7 / 7 | The decision probe against a local instance: 27 Nov; 28 Nov with the new owner step, eight audit events for eight decision calls | Measured | E19, E22 |
| 4 blocking, then 0 failing | Results that blocked release on 27 Nov (call-back routes, expiry, single use across a restart, correlation ID), fixed and retested on 28 Nov. Still missing: the signed-in probe on a deployed host, and two instances sharing the store | Observed; Measured | E20, E21, E22 |
| 15 minutes | How long a signed approval card lasts by default, wherever cards are required (paper, Section 4) | Observed | E20 |
| 18 and 19 Nov 2026 | Flux built in Morgan. Its clean-copy acceptance ran on 19 Nov and again on 28 Nov: 13 checks, six refusals, no connector reached | Observed; Measured | E23, E24 |
| 5 · 2 · 0 · 0 · 0 | Specialists started per site on the 24 Nov live workday: pressure site 5, missing-data site 2, three routine sites none (no tokens); 36,675 tokens, and about 2.4 US cents for the specialists' tokens and seconds, priced; the engine made no model calls | Measured; Priced | E25 |
| about ⅓ US cent | One specialist's task, on average (about 1.7 cents a shift ÷ 5) | Priced | E12 |
| 4,194 tokens, 26.9 s, US$0.0084 | First live Flux task, 18 Nov | Measured; Priced | E2 |
| 22,189 to 26,635 tokens; 10 or 11 calls | Five-specialist shift, six runs, 23 Nov | Measured | E12 |
| US$0.016 to 0.018 a shift | Those tokens at list price; mean about 1.7 cents | Priced | E12 |
| 48 to 107 s; 23 to 93 s | Dispatch to last result; time to start a worker from zero (observed range over six runs, not a ceiling) | Measured | E12 |
| US$23.75 a day; ~1,300 shifts a day | Always-on comparison; indicative crossover (23.75 ÷ 0.0179 ≈ 1,327), not a break-even | Modelled | E12 |
| ~US$16 a day; ~US$2,850 a day | The brief's scale: 900 sites × one shift at US$0.0179, the dearest priced shift; 600 standing agents (5 × 120 supervisors) × US$4.75; neither has run | Modelled (the first from a priced shift) | E12 |
| US$56.35 a week; 59% | Catalyst's modelled week, all fixed daily charges before any turn or shift; 59% of it is the always-on readiness baseline | Modelled | E13 |
| ~US$765 vs ~US$244 a month; covers its cost at ~70 items | Modelled value of preparation time (218 site work items a month, a five-site proxy, × US$5.85 × 60% confidence) against modelled running cost; after the confidence adjustment it covers its running cost at about 70 site work items a month. The deck rounds the ratio to about 3.1 times. Modelled: I haven't timed that preparation at a sponsor site, and it isn't a result | Modelled | E13 |

## The capstone questions

**C1. "Is this paper about your capstone, or about your earlier builds?"**
Restate: "You're asking whether the artifact grows out of Catalyst and the case, or out of other work." Answer: It starts from Case Study 7 and Catalyst's answer to it. The brief's orchestration, a supervisor per protocol, site agents with delegated scopes and gates held by named roles, multiplies the agent, so the sponsor's rollout is a series of copies. Catalyst continues my earlier work on a copied platform, and that copy is where I found the nine defects in Table 2. The earlier builds appear only as where Catalyst's chassis came from, because the August audit shows that the gaps were known and still travelled. The recommendation is for the capstone's own pilot, and then for any architect: that is the "useful beyond your capstone" part.

**C2. "Your deck says 'The chassis is fixed. The domain is swappable.' Doesn't the paper undercut it?"**
It qualifies it. A fixed chassis is the right design, and it is why Catalyst could be rebuilt for trial operations in days. But a chassis is only as governed as the copy you took of it, and swapping the domain proves nothing about the controls. The speaker notes promise that "we change the domain layer and keep the controls". The copy test is how each destination shows that it kept them.

**C3. "What should the pilot's exit criteria be?"**
Point to Table 5. Before the shadow pilot starts, the copy test passes on the pilot's own build and host, in both directions, with a receipt, run by someone outside the team that made the copy, running its liveness probes on synthetic gates; the seven open gaps and any failed cell in Table 3b are fixed and retested, and every not-run cell is run or carried as a named exception with an owner and an expiry date. Before the first sponsor record is read, data residency is settled, with the workers in an EU region, and the separation of blinded data is tested. Before supervised gates, each gate's named owner can decide on what they were shown, once, anyone else is refused, stale, expired and replayed decisions are refused, the capstone's independent clinical-quality sign-off is in place, and the Head of Clinical Development makes a go decision, approved by the Chief Medical Officer, against thresholds set before day one. At scale, the copy test runs on each new build and host, the scope and gate probes run for each new study and site, and the suite re-runs on every registered copy when it changes. The capstone's stop rule becomes observable: a failed scope probe is scope leakage, and a failed safety probe is false authority, as is any channel stating an approval, owner or deadline that the gate's record does not hold, which is what Catalyst's tool-less Teams call did. The copy test is necessary, not sufficient: the clinical-quality sign-off, the agreed baseline, and data protection and residency gate the pilot too.

**C3b. "What would make us go beyond day 90?"**
Restate: "You're asking what result earns the next stage." Answer: a rule you set before day one, not one I set for you. Ninety days can't prove a seven-month outcome, so the pilot records early indicators against the agreed baseline: how long gates wait, how many drafts are accepted or returned, and how quickly the blockers Catalyst names are cleared (Table 6). Before day one, the Head of Clinical Development and the Chief Medical Officer agree what net preparation time per work item, after review and rework, and what share of drafts accepted without rework, would justify supervised gates. It also needs the independent clinical-quality sign-off, and if the copy test fails, or there is scope leakage or false authority, it stops regardless. Don't offer a number: the thresholds belong to the people who will answer for the decision.

**C4. "The brief sets autonomy up to L4. Why does Catalyst stop short in every stream?"**
Restate, then answer: the brief's levels are a ceiling, not a starting point. In all five streams Catalyst stops short of them: no health-record access or outreach for recruitment, no negotiation with the sites' EDC agents for queries, no site activation, no external booking for monitoring (it may create one reversible internal review task), and no transmission to CTIS. The tiers in Table 1 are what it may do alone in a synthetic build. Autonomy beyond that has to be delegated by the sponsor and earned stage by stage, which is what the pilot's exit criteria are for.

**C5. "Is Catalyst ready for real trial data?"**
No, and the paper says so. It is not a validated GxP system, approvals use Entra identities rather than qualified electronic signatures, the separation of blinded data has not been tested, and the worker plane runs in East US 2, so residency would need settling before real data. Its sponsor is fictional and no stakeholders were interviewed. That is why the recommendation starts read-only.

**C6. "Which agent framework is Catalyst built on: LangChain, or Microsoft Agent Framework?"**
Not LangChain: no LangChain or LangGraph package appears in any of the builds; the Gates panel's design research only studied its human-in-the-loop pattern. Catalyst has three layers:
- **The supervisor** is a Microsoft 365 Agents SDK host (`@microsoft/agents-hosting`) running its own Azure OpenAI tool-calling loop, with the Agent 365 SDK for identity, tooling and notifications. Its dispatcher and approval code are my own, which is why Table 3a tests them on each host.
- **The harness** is my CorpGen harness: Flux, the engine my CorpGen SDK generated, which is deterministic and has no model client, and `@corpgen/flux-runtime`, which refuses ungranted capabilities and findings without evidence. Agent 365 is framework-agnostic: it adds identity, tooling and notifications to an agent you already own, so the harness is what I bring.
- **The specialists** are Microsoft Agent Framework agents (Python, `agent-framework-core` and `agent-framework-foundry`) on `gpt-5-mini` through Foundry, one Container Apps job execution each.

If the panel asks why the supervisor is not on Agent Framework too: its chassis came across from Morgan, which was built on the Microsoft 365 Agents SDK, and the worker plane was added on 23 November. Moving the supervisor would be another copy, and the copy test would apply to it.

**C7. "Did you build this for the capstone, or reuse an earlier internal project?"**
Restate: "You're asking which parts are mine for this case." Answer: both, and the paper says which. Catalyst continues the line of digital workers I began with Morgan, and I started it from the case, not from the code. From 6 November I evaluated the case with a fresh prototype, and the following were built for it:
- the clinical domain, with its seven gate-owner roles;
- the mapping of the brief's five agents, which stops short of the brief's autonomy in every stream;
- the specialist workers, which take Flux from a single task in Morgan to a plane of specialists minted from a catalogue and bound to one site;
- the costing at 900 sites;
- the Belgian pilot.

Then, on 20 November, I built the product on the line's reusable chassis, the fixed governance and swappable domain on my platform slide: I copied my own earlier worker's Mission Control and kept its platform, meaning the shell, sign-in, approvals, and the voice and Teams plumbing. That reuse is also my evidence. It brought the platform's assumptions about who could approve, and the copy carried six governance defects that 42 passing tests missed.
- If asked about "carbon copy", it is the baseline commit's own message, quoted in evidence item E7, and two hours later the clinical content replaced the funding content.
- Don't call the platform "proven", and don't say "autopilot" or "the CorpGen project". Never call Flux "patent pending" or "patented": nothing is filed (Q22).

**C8. "What is Flux, and what exactly did you build?"**
Restate: "You're asking what Flux is, and which parts of it are mine and real." Answer: Flux is how Catalyst pays for work rather than for standing agents (Section 5, Table 4a). The brief says monitoring runs on a calendar rather than on risk; risk-based working means effort follows each site's signals, and a site needs a particular skill when something is wrong, and nothing from an agent when nothing is. So Flux starts a specialist built for one of the brief's five agents only when a site's signals call for one, gives it only the read-only tools that task needs, meters its tokens, and removes it when the task is done. On the live workday of 24 November, the pressure site started five specialists, the site with missing data two, and the three routine sites none; the specialists' work that day was priced at about 2.4 US cents. I designed and built it in Morgan on 18 and 19 November. A persistent supervisor keeps the accountability; each specialist runs as one Container Apps job execution and scales back to zero. It is my own work, and so is its runtime package; neither is affiliated with the CorpGen authors.
- **Live:** the cycle, in Morgan on 18 November (one task, started by a test producer rather than Morgan's web app); in Catalyst as a five-specialist shift on 23 November, and across five sites from the deployed Agent 365 host on 24 November.
- **Built and tested, not live:** the ledger's model router, which chooses among approved models with a quality floor and refuses to route when none qualifies (it chooses on recorded completion, cost and latency; it doesn't retrain a model); the shared reviewer; and Orb Atlas, the view of the lifecycle. None of the three is in the Catalyst product, which mints every specialist with one fixed model profile.
- **Why it matters to the paper:** its runtime is the one part I tested as a copy before Catalyst took it, in a clean-copy acceptance on 19 November that I re-ran on 28 November, and it arrived byte-identical in every copy that carries it. It holds no identity or approval code, so it doesn't show that packaging alone would have carried the approval check.
- If you use "Flux agent", define it as one temporary specialist bounded to a single task, which is how the design notes use it. Never say the Flux engine calls a model: it makes no model calls.

## Likely questions

**1. "Isn't this just least privilege and human-in-the-loop?"**
Restate: "You're asking what's new, given OWASP and Microsoft already say to limit agency and keep a human in the loop." Answer: Yes, and the paper credits them in its first table. Those are the right controls for a single build. My finding is about what happens to them on a copy, and the case's rollout is a series of copies. In Catalyst and the two copies before it, the controls arrived only where the source already held them, and the copy's own tests couldn't tell. The copy test, with a safety and a liveness probe per invariant run against the destination, is the addition.

**2. "One case and one lineage is an anecdote."**
Concede the point: it is one case, one lineage and one author, and the paper says so in its limits. It is evidence, not a law. What makes it more than an anecdote is the mechanism, which is falsifiable: we write tests for the controls we can see in a copy, so a control that never arrived has no test to fail. The clone passed 42 tests written for it that morning, refusals among them, with no approver allow-list. Anyone can run the seven probes against their own forks. If their copies pass, my argument is weakened. I'd welcome that.

**3. "How do you know the runtime 'survived'? A hash only proves the bytes match."**
Agree: a matching checksum can't tell you who can approve, and the paper says exactly that. The hash shows the package is identical in four locations: the SDK, both Catalyst builds and Morgan's finance pack, where it sits in the working tree, not yet committed. Its three tests live in the SDK and pass there. It travelled whole: the factory generated it into Catalyst's reference core, and the clone vendors it unchanged. The limit is the important part. It holds capability and evidence checks, not identity or approval code, so it shows how a control that doesn't depend on the host can travel intact. It doesn't show that packaging alone would have carried the approval check.

**4. "Tell us about Dragon's Den."**
I presented the Morgan work at an internal Dragon's Den judged by EMEA leadership, and it reached the final three. It is in the paper only for its feedback, which separated on-behalf-of assistants from accountable workers. If asked whether the audit's findings applied to what I presented: the audit describes the fork as it stood on 8 August, and I don't extend its findings beyond what it examined.

**5. "Why not just use Agent 365 and Entra Agent ID?"**
Use them. They give a registry, observability, identity and accountable sponsors, and the paper cites them. What they don't do is carry your action policy or your approval semantics into a copy. That is still your code, and Table 2 shows it was the part that broke. A cloned worker also needs its own sponsor.

**6. "What stops a runaway worker?"**
Since 28 November the budget is checked before each model call: the call's output ceiling is cut to what the remaining tokens and dollars allow, using an estimate of its input, and a call is not made when that estimate leaves no budget; actual usage is still checked after the run. In flight, each run is also bounded by a 3,000-token ceiling on each model call, a 150-second limit and eight tool calls, and the gateway refuses new dispatch once 40 tasks are queued. Until 28 November the total caps were checked only after the run, so they rejected the result rather than stopping the spend; the paper listed that as a gap, and I closed it. A gateway quota in front of the model would add a second, independent stop.

**7. "Why ephemeral workers if the cold start is up to 93 seconds?"**
Choose compute by the shape of the interaction. A study shift runs in the background, so a minute of latency does no harm and scale-to-zero avoids the idle cost. A chat reply can't wait, so keep warm capacity for chat. Against my modelled always-on baseline, ephemeral stays cheaper until about 1,300 shifts a day. I call that an indicative crossover, not a break-even: it charges the ephemeral side for tokens an always-on agent would also spend, and it leaves out the gateway, which keeps one replica warm.

**8. "Is 1.7 cents a real cost?"**
The tokens, calls and seconds are measured over six live runs. The dollars are those tokens and seconds priced at list rates. I did not query billing, so it is an estimate, not a bill. The label is in the paper.

**9. "How would this scale to the brief's 900 sites?"**
I haven't tested portfolio scale, and the paper says so. One five-specialist shift a day for each of 900 sites would be about US$16 a day, modelled from the price of the dearest of the six shifts, which is priced from measured usage and not billed. Five standing specialists for each of 120 supervisors would be 600 always-on agents and about US$2,850 a day before any work, which is modelled. So cost favours minting specialists, and it is not the binding constraint. Throughput is: that is 4,500 specialist tasks a day, and the gateway refuses dispatch once 40 are queued, so dispatch would have to be paced, and cold starts of 23 to 93 seconds add up. I'd run a load test at that volume and read the KEDA, job-execution and queue-wait metrics in Log Analytics before stating anything. The governance surface doesn't grow with scale, because authority lives in three places and a new site is a scope and its gate bindings, but isolation between sites at that scale is unverified (question 17). The rollout is staged for exactly that reason: Table 5 puts the copy test before each stage.

**10. "Did you run the copy test against the deployed destination?"**
Answer precisely: partly, and twice. On 27 November the governance tests passed 88 of 88 in a harness that starts the real server, the worker plane's 86 of 86, the no-credential smoke 8 of 8 on both deployed hosts at the second attempt (each first attempt failed only its health checks, on a cold start), and the decision probe 6 of 6 against a local instance. Those runs, and what wasn't yet built, left four results that blocked release. I fixed them on 28 November in one commit and re-ran the tests, both host smokes and the local probe: governance 90 of 90, worker plane 87 of 87, the call-back and calling tests 6 of 6, both hosts 8 of 8 at the first attempt, now on a Basic plan with Always On, refusing anonymous calls to both call-back routes and reporting the build they run, and the decision probe 7 of 7, including the new owner step, with eight audit events for eight decision calls. The deployed worker plane's live smoke, 31 of 31 with the gateway's refusals and a check that every cited evidence reference was really read, dates from 23 November. The Agent 365 host is the stronger host test, because it runs with platform authentication off, the condition under which the inherited header defect was exploitable. What has not run on a deployed host is everything that needs a signed-in user: the stale card, the approver who doesn't own the gate, an expired card, and a real click. That is the next receipt. It will show whether one gate's owner mapping arrived on the host; a decision with no card, which must be refused, and a replay after a restart, neither of which it runs, will show whether cards are required there and whether decisions are kept.

**11. "Why should a reviewer trust records that aren't in public version control?"**
They are my working records, and the paper says so. Appendix A gives their SHA-256 hashes, and the evidence notes quote them verbatim. I'll provide the files to any reviewer. I'm anchoring them in a separate private repository, because the Morgan repository is public.

**12. "When was CorpGen published? Did you build on it before it was public?"**
The public record is arXiv on 15 February 2026 and the MSR blog on 26 February. Morgan's first commit was 21 March, and CorpGen's mechanisms went in on 4 May. The SDK is my own work and is not affiliated with the CorpGen authors.

**13. "What would you do differently?"**
Ship the copy test with the first build, and package only what can travel. I'd write the conformance suite before the first fork rather than after the audit, make the factory refuse to generate anything that fails it, and treat the README's promise as a statement that needs a test from day one.

**14. "What's the one thing an architect should do on Monday?"**
List every copy of every worker they own, then run the seven probes against each copy as deployed, in both directions.

**15. "Why should the panel believe a model didn't write this?"**
AI helped me research, draft and check it, and the paper says exactly how. Models critiqued the drafts and proposed wording, including the title, and their review prompted me to run the decision probe. They also got things wrong, and I checked every finding against the source: one inferred that most of the clone's defects were new, and the git history showed six of nine were inherited. The audits, the builds, the evidence and the recommendation are mine; the recommendation is the decision I recorded on 8 August to build a conformance suite first. Ask me about any row of Table 2 or Table 3b and I'll walk you through the evidence.

**16. "Would Catalyst pass your own gate?"**
No, not yet, and the paper says so in Section 4. Every check run on 28 November passed, but the gate also needs results that haven't run, and a final review found gaps that would fail. On 27 November four gaps blocked release: two call-back routes accepted anonymous callers, expiry wasn't built, single use didn't survive a restart, and approval audits carried no correlation ID. I fixed all four on 28 November and re-ran the tests, and they pass. Some results are still missing: no signed-in decision has been probed on a deployed host, so it isn't yet shown that the owner map, the card-signing secret and the durable store arrived there; and single use across two instances isn't tested. Then a final review of the fixed commit found seven more gaps, which the paper lists as open. The main ones: the model can start a workday that tries to email the daily summary and can ring the approver, a Teams card's approver isn't tied to the caller's token, owners are mapped by role rather than by site, and the digest doesn't cover everything the approver sees. A gap that would fail has to be fixed, not excepted. A missing result needs a result, or a named exception with an owner and an expiry date. Appendix C's second receipt says "not a release receipt" for exactly those reasons.

**17. "All your specialists share one worker identity. What's the blast radius?"**
Restate, then concede. Site scope comes from the minted task and its tools, not from the identity, so the worker identity's data access is the real blast radius. Before any real data, the data plane itself must refuse a cross-site read, shown by a probe: scope the storage access per site with conditions, or give each specialist its own identity, which is an open question in the paper. I would check the identity's role assignments before stating a number.

**18. "Your crosswalk listed the refusal tests. Why didn't the clone have them?"**
Because the crosswalk was for a different build: my reference build, written in the same days, 19 and 20 November. The product clone was made on 20 November from the source's working tree. That day it tested one of the crosswalk's cases, a reused decision. The wrong-signer and changed-digest tests arrived on 21 November, and an expired decision couldn't be tested until 28 November, when I built expiry. Knowing the tests were needed didn't carry them into the other build, which is the paper's point in miniature.

**19. "How do you know six of the nine defects were inherited?"**
I checked each one against the source's working tree and its git history on 27 November, and the evidence notes list them. For example, the anonymous model route was on the source's public-path list from the fork's first commit in May, and the proof flag was hard-coded in May. Two of the six were the open items I had logged by name in August.

**20. "Why a white paper and not the code?"**
Restate: "You're asking why I wrote a paper when the work is code." Answer: because what I learned isn't a component. It's what gets lost between copies, and no single repository can show that. My clone passed 42 tests while anyone signed in to my demonstration tenant could approve. The paper turns that into a release test any architect can run against their own agents, and into an exit criterion a sponsor can require. The code is the evidence. It's part of the capstone you've seen, which you assess separately. Once release approval and the intellectual-property review allow it, the probe specification, and the runtime if it is cleared, go public as a companion repository: a channel for the paper, not a second artifact.

**21. "What's the return on this?"**
Restate: "You're asking whether this pays for itself, and how you'd know." Answer in three layers, each with its label. First, what it costs to run: the specialists cost cents, about 1.7 US cents for a pressure site's five, priced from measured usage, and a routine site starts none. The platform around them is modelled at about US$244 a month, and 59% of that is the readiness of the always-on chat and voice agent, not work. Second, what it's modelled to be worth: about US$765 a month of preparation time across five synthetic sites at 60% confidence, which covers the running cost at about 70 site work items a month. That is modelled, it counts preparation time only, and I haven't timed that preparation at a sponsor site. Third, what actually decides it: whether the follow-through moves the brief's four success measures. At about 1.7 US cents a shift, model spend won't decide this case. I can't report the outcomes yet, and a 90-day pilot is shorter than a seven-month start-up, so it records early indicators against an agreed baseline; Table 6 says what. Don't quote a payback period.

**22. "Is Flux patentable? Who owns it?"**
Restate: "You're asking whether Flux can be protected, and whose it is." Answer: I designed and built it, but building it doesn't settle who owns it. That follows my employment terms, and Microsoft's intellectual-property review decides. I've drafted a disclosure for that review (if it's submitted by then, give the date). Nothing is filed, I make no case for novelty, and I haven't done a prior-art search, so I won't call it patentable. That's also why the code isn't public yet. The paper's contribution is the copy test, not a patent. Never call Flux "patent pending" or "patented".

**23. "Your last review found the model could still email and ring the approver. Doesn't that undercut the paper?"**
Restate: "You're asking whether a gap found on the last day weakens the argument." Answer: it's the argument working. The workday tool's description told the model "It sends nothing externally", and the code behind it tried to email the daily summary and send the gate cards, and could ring the approver. That's a promise with no test behind it, the failure Section 3 describes, in my own code. I found it by reading the code against the invariants after the fixes, and Table 3b carries it as open, and the fix and its test are planned (if it's fixed by then, give the date and show the receipt). Every recipient is in my demonstration tenant, mostly the configured approver, and there are no real sites or participants to contact. Don't call it harmless: say what it sent, to whom, and what stops it now.

## If you don't know

Say so, then say how you would find out. For example: "I haven't measured cold-start at 900-site volume. I'd run a load test of N shifts per minute and read the KEDA and job execution metrics in Log Analytics."
