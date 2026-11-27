# Panel defence brief: *Governance Doesn't Copy*

The panel receives the artifact five business days before panel day and may ask about it. Two things the rubric rewards matter most here: restating a challenge before answering it (C2), and saying "I don't know, here is how I would find out" (C3, B4). Every answer below points to evidence that you can open in the room.

## Numbers to know cold

| Number | What it is | Label | Where |
|---|---|---|---|
| 15 Feb 2026 | CorpGen posted to arXiv (MSR blog 26 Feb) | Source | R1, R2 |
| 21 Mar 2026 | Morgan's first commit; CorpGen mechanisms added 4 May | Observed | E1 |
| 11 Jul 2026 | Morgan's governance hardening | Observed | E1 |
| 8 Aug 2026 | Estate audit: fork 0 of 7 invariants, 6 of 8 defects, 0 tests; allow-list and header logged as open; decision to build a conformance suite first | Observed | E4 |
| ~1,100 vs ~30,000 | Generated agent vs Morgan, in lines | Observed | E5 |
| 42 | Tests the clone passed on 20 Nov, written for it that morning because the source had none; refusals among them, none for a non-approver | Observed | E7 |
| 9: 6 inherited, 3 new | Governance defects found and fixed in the clone on 21 Nov (Table 2) | Observed | E7 |
| 29 | Sections in the crosswalk for the reference build, a separate build; its approvals row listed the refusal tests the clone lacked | Observed | E9 |
| 7,553 bytes, `b780af77…` | The runtime, identical in four locations | Measured | E6 |
| 88 / 88 and 86 / 86 | Catalyst governance tests and worker-plane tests passed on 27 Nov | Measured | E8 |
| 8 / 8 on both hosts | No-credential smoke on 27 Nov, at the second attempt; the Agent 365 host runs with platform authentication off | Measured | E17 |
| 6 / 6 | The decision probe against a local instance, 27 Nov | Measured | E19 |
| 4,194 tokens, 26.9 s, US$0.0084 | First live Flux task, 18 Nov | Measured; Priced | E2 |
| 22,189–26,635 tokens; 10–11 calls | Five-specialist shift, six runs, 23 Nov | Measured | E12 |
| US$0.016–0.018 a shift | Those tokens at list price; mean about 1.7 cents | Priced | E12 |
| 48–107 s; 23–93 s | Dispatch to last result; time to start a worker from zero (observed range over six runs, not a ceiling) | Measured | E12 |
| US$23.75 a day; ~1,300 shifts a day | Always-on comparison; indicative crossover (23.75 ÷ 0.0179 ≈ 1,327), not a break-even | Modelled | E12 |
| US$56.35 a week; 59% | Catalyst's modelled week, all fixed daily charges before any turn or shift; 59% of it is the always-on readiness baseline | Modelled | E13 |

## Likely questions

**1. "Isn't this just least privilege and human-in-the-loop?"**
Restate: "You're asking what's new, given OWASP and Microsoft already say to limit agency and keep a human in the loop." Answer: Yes, and the paper credits them in its first table. Those are the right controls for a single build. My finding is about what happens to them on a copy. On three copy paths in my own work, the controls arrived only where the source already held them, and the copy's own tests couldn't tell. The copy test, with a safety and a liveness probe per invariant run against the destination, is the addition.

**2. "Three copies in one lineage is an anecdote."**
Concede the point: it is one lineage and one author, and the paper says so in its limits. It is evidence, not a law. What makes it more than an anecdote is the mechanism, which is falsifiable: we write tests for the controls we can see in a copy, so a control that never arrived has no test to fail. The clone passed 42 tests written for it that morning, refusals among them, with no approver allow-list. Anyone can run the seven probes against their own forks. If their copies pass, my claim is weakened. I'd welcome that.

**3. "How do you know the runtime 'survived'? A hash only proves the bytes match."**
Agree: a matching checksum can't tell you who can approve, and the paper says exactly that. The hash shows the package is identical in four locations: the SDK, both Catalyst builds and Morgan's finance pack, where it sits in the working tree, not yet committed. Its three tests live in the SDK and pass there. It travelled whole: the factory generated it into Catalyst's reference core, and the clone vendors it unchanged. The limit is the important part. It holds capability and evidence checks, not identity or approval code, so it shows how a control that doesn't depend on the host can travel intact. It doesn't show that packaging alone would have saved the approval check.

**4. "Tell us about Dragon's Den."**
I presented the Morgan work at an internal Dragon's Den judged by EMEA leadership, and it reached the final three. It is in the paper only for its feedback, which separated on-behalf-of assistants from accountable workers. If asked whether the audit's findings applied to what I presented: the audit describes the fork as it stood on 8 August, and I don't extend its findings beyond what it examined.

**5. "Why not just use Agent 365 and Entra Agent ID?"**
Use them. They give a registry, observability, identity and accountable sponsors, and the paper cites them. What they don't do is carry your action policy or your approval semantics into a copy. That is still your code, and Table 2 shows it was the part that broke. A cloned worker also needs its own sponsor.

**6. "Your token and cost caps are checked after the run. What stops a runaway?"**
Concede it is a gap, and it is in the limits. In flight, each run is bounded by a 3,000-token ceiling on each model call, a 150-second limit and eight tool calls, and the gateway refuses new dispatch once 40 tasks are queued. The total-token and cost caps are checked after the run, so they reject the result rather than stop the spend. The fix is to check the budget before each call, or to front the model with a gateway quota.

**7. "Why ephemeral workers if the cold start is up to 93 seconds?"**
Choose compute by the shape of the interaction. A study shift runs in the background, so a minute of latency does no harm and scale-to-zero saves the idle cost. A chat reply can't wait, so keep warm capacity for chat. Against my modelled always-on baseline, ephemeral stays cheaper until about 1,300 shifts a day. I call that an indicative crossover, not a break-even: it charges the ephemeral side for tokens an always-on agent would also spend, and it leaves out the gateway, which keeps one replica warm.

**8. "Is 1.7 cents a real cost?"**
The tokens, calls and seconds are measured over six live runs. The dollars are those tokens priced at list rates. I did not query billing, so it is an estimate, not a bill. The label is in the paper.

**9. "How would this scale to the brief's 900 sites?"**
I haven't tested portfolio scale, and the paper says so. One five-specialist shift a day for each of 900 sites would be about US$16 a day at the price of the dearest of the six shifts, priced from measured usage and not billed, so cost is not the binding constraint. Throughput is: that is 4,500 specialist tasks a day, and the gateway refuses dispatch once 40 are queued, so dispatch would have to be paced, and cold starts of 23 to 93 seconds add up. I'd run a load test at that volume and read the KEDA, job-execution and queue-wait metrics in Log Analytics before claiming anything. The governance surface doesn't grow with scale, because authority lives in three places, but isolation between sites at that scale is unverified (question 17).

**10. "Did you run the copy test against the deployed destination?"**
Answer precisely: partly. Four receipts. The governance tests passed 88 of 88 in a harness that starts the real server, and the worker plane's tests passed 86 of 86, both on 27 November. The deployed worker plane's live smoke passed 31 of 31 on 23 November, including the gateway's refusals and a no-invented-evidence check. On 27 November the no-credential smoke passed 8 of 8 on both deployed hosts at the second attempt, refusing anonymous calls on seven guarded routes and a forged identity on four, including the decision route; each first attempt failed only its health checks, on a cold start. The Agent 365 host is the stronger test, because it runs with platform authentication off, the condition under which the inherited header defect was exploitable. And the decision probe passed 6 of 6 against a local instance. What has not run on a deployed host is everything that needs a signed-in approver: the stale card, the approver who isn't on the list, and a real click. That is the next receipt.

**11. "Why should a reviewer trust records that aren't in public version control?"**
They are my working records, and the paper says so. Appendix A gives their SHA-256 hashes, and the evidence notes quote them verbatim. I'll provide the files to any reviewer. I'm anchoring them in a separate private repository, because the Morgan repository is public.

**12. "When was CorpGen published? Did you build on it before it was public?"**
The public record is arXiv on 15 February 2026 and the MSR blog on 26 February. Morgan's first commit was 21 March, and CorpGen's mechanisms went in on 4 May. The SDK is my own work and is not affiliated with the CorpGen authors.

**13. "What would you do differently?"**
Ship the copy test with the first build, and package only what can travel. I'd write the conformance suite before the first fork rather than after the audit, make the factory refuse to generate anything that fails it, and treat the README's promise as a claim needing a test from day one.

**14. "What's the one thing an architect should do on Monday?"**
List every copy of every worker they own, then run the seven probes against each copy as deployed, in both directions.

**15. "Why should the panel believe a model didn't write this?"**
AI helped me research, draft and check it, and the paper says exactly how. Models critiqued the drafts and proposed wording, including the title, and their review prompted me to run the decision probe. They also got things wrong, and I checked every finding against the source: one inferred that most of the clone's defects were new, and the git history showed six of nine were inherited. The audits, the builds, the evidence and the recommendation are mine; the recommendation is the decision I recorded on 8 August to build a conformance suite first. Ask me about any row of Table 2 or Table 3b and I'll walk you through the evidence.

**16. "Would Catalyst pass your own gate?"**
No, not yet, and the paper says so in Section 4. Some results would fail: two inbound call-back routes accept anonymous callers, approval expiry isn't built, single use doesn't survive a restart, and approval audits carry no correlation ID. Under the gate's own rule, a failure blocks release until it is fixed. Other results are missing: no signed-in decision has been probed on a deployed host. Appendix C's example receipt says "not a release receipt" for exactly those reasons.

**17. "All your specialists share one worker identity. What's the blast radius?"**
Restate, then concede. Site scope comes from the minted task and its tools, not from the identity, so the worker identity's data access is the real blast radius. Before any real data, the data plane itself must refuse a cross-site read, proven by a probe: scope the storage access per site with conditions, or give each specialist its own identity, which is an open question in the paper. I would check the identity's role assignments before stating a number.

**18. "Your crosswalk listed the refusal tests. Why didn't the clone have them?"**
Because the crosswalk was for a different build: my reference build, written in the same days, 19 and 20 November. The product clone was made on 20 November from the source's working tree. That day it tested one of the crosswalk's cases, a reused decision. The wrong-signer and changed-digest tests arrived on 21 November, and an expired decision still can't be tested, because expiry isn't built. Knowing the tests were needed didn't carry them into the other build, which is the paper's point in miniature.

**19. "How do you know six of the nine defects were inherited?"**
I checked each one against the source's working tree and its git history on 27 November, and the evidence notes list them. For example, the anonymous model route was on the source's public-path list from the fork's first commit in May, and the proof flag was hard-coded in May. Two of the six were the open items I had logged by name in August.

## If you don't know

Say so, then say how you would find out. For example: "I haven't measured cold-start at 900-site volume. I'd run a load test of N shifts per minute and read the KEDA and job execution metrics in Log Analytics."
