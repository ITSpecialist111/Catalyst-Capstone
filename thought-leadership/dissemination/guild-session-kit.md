# Guild session kit: *Governance Doesn't Copy*

For an internal architecture community call or guild session: 20 minutes plus 10 minutes of questions. It is built from the white paper, so every number matches it. Record the session and keep the recording link, the date, the audience and the attendance for Section D (dissemination and reach).

## Listing

**Title:** Governance doesn't copy: what building Catalyst for clinical-trial operations taught me about agent authority on Azure

**Abstract (about 140 words).** Case Study 7 of the Azure Master Architect capstone asks for trial-operations agents for a sponsor that runs 120 trials across 900 sites: a supervisor for each protocol, site agents with delegated scopes, and approval gates held by named roles. That design multiplies the agent, so its rollout is a series of copies. Catalyst, my answer, continues a line of digital workers I built before it: after evaluating the case, I built its product on their reusable chassis, a copied platform with the domain swapped for the case. The copy passed 42 tests while anyone in the demonstration tenant could approve, and six of the nine governance defects I then found in it came from its source. This session shows the evidence, explains why a copy's own tests cannot catch a missing control, and gives you a copy test you can run on Monday: seven invariants, each with a probe that must be refused and a legitimate path that must still work exactly once.

**You will leave with:**
1. A falsifiable reason why a copy's own tests cannot catch a missing control.
2. The seven invariants and their two probes, and a seven-step decision probe you can run over HTTP.
3. A copy-gate checklist for your release path, and where it belongs in a pilot's exit criteria.
4. An Azure pattern that keeps the test small, with measured usage and list-priced costs at the case's scale.

## Run of show (20 minutes)

| Time | Slide | Headline (one statement) | Hero number or visual |
|---|---|---|---|
| 0:00 | 1 | Can the old card still approve the new draft? | The approval card, before and after |
| 1:15 | 2 | The brief multiplies the agent. | 120 trials · 900 sites · 5 countries; a supervisor per protocol |
| 2:45 | 3 | Catalyst prepares. An approver decides. | Table 1: the brief's five agents, and where Catalyst stops |
| 4:15 | 4 | A continuation of earlier work, on a copied platform. | "The chassis is fixed. The domain is swappable." · 42 tests ✓ · approver allow-list ✗ |
| 5:45 | 5 | The copy carried its source's gaps as faithfully as its safeguards. | 6 of 9 defects inherited; Figure 1 |
| 7:30 | 6 | One package arrived byte-identical. It holds no approval code. | 7,553 bytes, identical in four places |
| 8:15 | 7 | A missing control has no test to fail. | Four reasons |
| 9:45 | 8 | A control survives a copy only if its absence fails a test. | Seven invariants × two probes |
| 11:15 | 9 | Test the destination, not the source. | Live: the decision probe, seven steps |
| 14:15 | 10 | Pay for the work, not for standing agents, and keep authority in three places. | Figure 3; routine sites start no specialist; 1.7 US cents a shift; ~US$16 a day for 900 sites (modelled from a priced shift) vs ~US$2,850 a day for 600 standing agents (modelled) |
| 16:15 | 11 | Every stage of the rollout is a new destination to test. | Figure 4; Table 5 |
| 18:15 | 12 | Monday: list your copies, then run the probes. | The two-week plan |
| 19:15 | 13 | A rule in a prompt is a request. A rule in a test is a control that survives the copy. | — |

## Talk track

**Slide 1 (0:00).** "I want to start with one question, because it's the one I now ask of every agent that can act on its own. If the draft changes after the approval card has been sent, can the old card still approve it? In my capstone build, Catalyst, the answer is no. The card carries a digest of what the approver is shown, including what a specialist drafted, so a new draft changes the digest and a decision on the old card is refused. Two tests show that between them, and they show the opposite as well: the right person deciding on the current draft gets through once. But on 21 November, while I was rebuilding it, the approval code Catalyst had inherited gave a worse answer to an easier question. Who can approve? Anyone signed in to the demonstration tenant. And the day before, that build had passed forty-two tests."

**Slide 2 (1:15).** "Here's the case it answers: Case Study 7 in our capstone. A Brussels-area sponsor running 120 concurrent trials across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average, half the trials miss recruitment, and monitoring is calendar-driven. The case values each month taken out of a Phase III programme at twenty to forty million euros. The brief asks for five agents, with autonomy levels from L2 to L4, and it sets the orchestration: a study-level supervisor agent per protocol, site agents at CRO or site level with delegated scopes, and sponsor data managers and medical monitors holding the approval gates. Read that line as an architect. It multiplies the agent: 120 supervisors, site agents on other organisations' hosts, approvers to bind to every study's gates. The rollout is a copy plan."

**Slide 3 (2:45).** "Catalyst is my answer. It takes the follow-through and leaves the decision. It reads a site's documents and records, names the blocker, assembles the evidence and drafts the next step, then stops at a gate where the gate's named owner decides. Preparation is not permission. It keeps no standing site agents: with Flux, a pattern I built in November, a specialist is minted for one task from a catalogue the server owns, so a new site is a scope and its gate bindings, not a new agent. And in all five work streams it stops short of the brief's autonomy level: no access to health records and no outreach, no negotiation with the sites' EDC agents, no site activation, no external booking, no transmission to CTIS. Everything it touches is synthetic, with a fictional sponsor."

**Slide 4 (4:15).** "My capstone deck has a platform slide that says 'The chassis is fixed. The domain is swappable.' Catalyst continues the line of digital workers I started with Morgan, and that's literally how I built its product. I evaluated the case first, with a fresh prototype from 6 November. Then on 20 November I built the product on the line's reusable chassis: I copied the Mission Control of Morgan ECIF Director, a worker I'd built for an internal funding process. The platform came across: the shell, the approval screens, the authentication middleware, the voice, avatar and Teams plumbing. The content was replaced with the case's: the domain, the personas, the data and the engine. The source had no tests, so I wrote forty-two for the clone that morning, and some of them were refusals: the model couldn't see the approval tools, and a decision couldn't be made twice. The clone was recorded as verified. And anyone in the demo tenant could approve."

**Slide 5 (5:45).** "The next day I reviewed its governance and recorded nine defects. Six were already in the source on the day I copied it: an approval handler that only checked a name was present, an identity header trusted on a host with platform authentication off, a model endpoint open to anonymous callers. Three came from code I wrote, including a new interface that forgot to send the digest, so every approval from it would have been refused. All nine are fixed. And the chassis had been copied before. In February, Microsoft Research published CorpGen, a study of digital employees, with authority outside its scope. I built Morgan, a digital CFO, on that architecture, and an agent factory, the CorpGen SDK. The SDK is my work, not affiliated with the CorpGen authors. In May I forked Morgan, two months before I hardened its governance. When I audited the fork in August, the model could approve its own gates, and 'yes, go ahead' in chat recorded an approval. The factory emitted none of the governance it had mapped: about eleven hundred lines against Morgan's thirty thousand. I closed the self-approval paths and logged two gaps: no approver allow-list, and a forgeable identity header. I wrote that governance was 'the one thing that does not replicate'. Three months later, both gaps arrived in Catalyst."

**Slide 6 (7:30).** "One part did arrive byte-identical in all four places it's used: a 7,553-byte runtime package, generated by the factory or vendored unchanged, never edited by hand. Its three tests run in the SDK. But be careful what that proves. It holds capability and evidence checks, not identity or approval code. Identity and approval live in the host, so they have to be proven on the host."

**Slide 7 (8:15).** "Why does this happen? Four reasons. First, a feature is defined by what happens, and a control by what must not. After a copy we check what happens: the demo, the build, the tests. We write tests for the controls we can see. A control that never arrived has no test to fail. Second, the defaults point the wrong way. In Agent Framework's AG-UI integration, a tool's approval mode defaults to 'never require'. App Service identity headers are only trustworthy while App Service authentication is on. Our Agent 365 host runs with it off, and that's where the inherited header trust became a forgery path. Third, claims copy better than controls: on a Teams call where it had no tools, Catalyst invented a due date and told the approver the gate was theirs. Now a call can say only what its written brief contains. Fourth, host glue is wide: in Catalyst, as in Morgan, authority is spread across the host, from the dispatcher and its policies to the approval store, the authentication middleware, the card renderers and the interface client, and each is a place to forget something on the next copy."

**Slide 8 (9:45).** "So here's the rule: a control survives a copy only if its absence fails a test. Seven invariants:
1. Tools fail closed.
2. The model never records or sends an approval.
3. An approval binds what the approver was shown.
4. Approver identity is verified.
5. Nothing simulates a human.
6. Provenance is structural.
7. Every decision is attributable and redacted.

Each one gets two probes. Safety means the bad path is refused. Liveness means the good path still works, exactly once. Don't skip liveness: Catalyst's new interface forgot the digest, so every approval would have failed, and a safety-only suite would have passed it."

**Slide 9 (11:15).** "Run the suite against the destination as deployed, not the source repository. Run it on every fork, every generation, every clone or rebrand, every major merge, every host or identity change, and every new version of the suite. Let me show you what one probe looks like." *[Live demo, about two minutes: see "Demo preparation" below. Seven steps against a local instance: an outsider refused, an approver who doesn't own the gate refused, a stale digest refused, no session and a forged header refused, the owner's decline accepted once, the replay refused, and the gate's state after each.]* "That's seven steps. Mark each cell passed, failed or not run, and keep the receipt. Would Catalyst pass the full gate today? Not yet. On 27 November four gaps blocked release, including expiry and two call-back routes open to anonymous callers. I fixed them the next day, and every check I re-ran passes. But I haven't run this signed in against a deployed host, and two instances sharing the approval store aren't tested. The receipt says so, and a proposed test is not a pass."

**Slide 10 (14:15).** "Testing is only practical if authority lives in few places, and so is the bill. The case says monitoring runs on a calendar rather than on risk. Risk-based working means a site gets a skill when something's wrong, and nothing from an agent when it isn't. Flux, the pattern I built in November, starts a specialist built for one task only where a site needs one, and removes it when the task is done. On a live workday across five sites, the three routine sites started none. Flux keeps authority in three places: the supervisor, a catalogue at the gateway, and that small runtime, which is the one part I'd tested as a copy before Catalyst took it. Specialists are minted for each task. The caller names a specialist and a site and passes a scenario, its facts and IDs, and the server decides persona, tools, limits and scope. If you try to send your own persona, you get a 422. Each specialist is one Container Apps job execution that scales to zero, and whatever it returns, the gate stays pending until a person decides. A shift of five of them, for one synthetic site, came to about 1.7 US cents at list prices: the usage is measured over six runs, and the cents are priced, not billed. At the brief's scale, a shift a day at each of the 900 sites would be about sixteen dollars a day, modelled from the dearest shift's price. Five standing specialists for each of 120 supervisors, six hundred always-on agents, would be about two thousand eight hundred and fifty dollars a day before any work was done, and that one is modelled. The catch is a cold start of 23 to 93 seconds, so this is for a study shift, not a chat."

**Slide 11 (16:15).** "Back to the sponsor. My capstone recommends a 90-day, read-only shadow pilot in Belgium: two studies, five sites, named gate owners, and an agreed baseline first. The later stages are 'a proposal with exit criteria', and the pilot stops 'if scope leakage or false authority is observed'. The copy test makes both observable. Scope leakage is a failed scope probe: a specialist minted for one site reading another site's records. False authority is a failed safety probe: a stale or replayed card accepted, or the wrong person deciding. Or a channel claiming an approval, an owner or a deadline the record doesn't hold, like that Teams call. And the pilot is itself a copy: a new host, a new identity provider, new approvers. So I'd make the copy test a necessary exit criterion for every stage, alongside the capstone's own clinical-quality sign-off. A failed copy stops that copy, not the portfolio."

**Slide 12 (18:15).** "Monday: list every copy of every worker you own. Turn the seven invariants into black-box probes, and run them against each copy. Then put the copy gate in your release path."

**Slide 13 (19:15).** "A rule in a prompt is a request. A rule in code is a control. A rule in a test is a control that survives the copy. Thank you."

## Demo preparation

- Run the demo against a **local** instance of the product, never a shared host: built, started on `127.0.0.1` with its seeded synthetic gates, test-only secrets, an approver allow-list holding two test identities, and a gate-owner map (`HITL_GATE_OWNERS`) that gives the demo gate's owner role to one of them.
- Sign three test session cookies (the gate's owner, an allow-listed approver who doesn't own the gate, and a user who is not on the list) and load them with `Read-Host -MaskInput`, so they never appear on screen or in shell history. The second goes in `CATALYST_NON_OWNER_COOKIE`.
- Run `node scripts/probe-decision-live.cjs http://127.0.0.1:<port> --request <synthetic-gate-id> --decline` and show the receipt table it writes.
- Keep the 28 November receipt (`evidence/receipt-local-decision-probe-2026-11-28.md`) open in a tab as the fallback if the live run fails.

## Likely questions

| Question | Short answer |
|---|---|
| Isn't this just least privilege and human-in-the-loop? | Those are the right controls for one build. My point is about whether they survive the copy, and the case's rollout is a series of copies. In my builds they survived only where the source already held them, and the copy's own tests couldn't tell. The copy test is the addition. |
| One case and one lineage is an anecdote. | It's evidence, not a law, and I say so. The claim is falsifiable: run the probes on your own forks and clones. |
| Why not rely on Agent 365 and Entra Agent ID? | Use them: they give identity, sponsors and observability. They don't carry your action policy or your approval semantics into a copy. Those are still your code. |
| Is 1.7 cents real? | Tokens, calls and seconds are measured over six runs. The dollars are those tokens and seconds priced at list rates, not a bill. The 900-site and 600-agent figures are modelled, arithmetic on those numbers, and nothing has run at that scale. |
| Would Catalyst pass your own gate? | Not yet. Every check run on 28 November passed, but the gate also needs results that haven't run. On 27 November four gaps blocked release: two call-back routes, expiry, single use across a restart, and audits without a correlation ID. I fixed them on 28 November. The signed-in probe hasn't run against a deployed host, and two instances sharing the approval store aren't tested. The paper marks each of those cells. |
| What's still open? | The signed-in probe on a deployed host; single use across two instances; the default Teams call, which any signed-in user can start to the configured approver; one managed identity for all the specialists; and no load test at 900 sites. The paper lists all of these. |
| What is Flux? | The pattern I built in November so the sponsor pays for work, not for standing agents: a specialist exists for one task, only where a site's signals call for one. The server mints each one from a catalogue, it runs as one Container Apps job execution with read-only tools, writes its evidence and scales to zero, and a ledger records its usage and cost. Catalyst's engine is the core my factory generates from it. |
| Is Catalyst ready for real trial data? | No. It isn't a validated GxP system, approvals use Entra identities rather than qualified electronic signatures, and the worker plane would need EU residency settled first. That's why the capstone recommends a read-only shadow pilot. |
