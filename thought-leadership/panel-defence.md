# Panel defence brief: *Governance Doesn't Copy*

The panel receives the artifact five business days before panel day and may ask about it. Two things the rubric rewards matter most here: restating a challenge before answering it (C2), and saying "I don't know, here is how I would find out" (C3, B4). Every answer below points to evidence that you can open in the room.

## Numbers to know cold

| Number | What it is | Label | Where |
|---|---|---|---|
| 15 Feb 2026 | CorpGen published on arXiv (MSR blog 26 Feb) | Source | R1, R2 |
| 21 Mar 2026 | Morgan's first commit; CorpGen mechanisms added 4 May | Observed | E1 |
| 11 Jul 2026 | Morgan's governance hardening | Observed | E1 |
| 8 Aug 2026 | Estate audit: fork 0 of 7 invariants, 6 of 8 defects, 0 tests | Observed | E4 |
| ~1,100 vs ~30,000 | Generated agent vs Morgan, in lines | Observed | E5 |
| 29 | Mission Control sections in the clone's parity review | Observed | E9 |
| 9 | Governance regressions in Table 2 (21–22 Nov) | Observed | E7 |
| 7,553 bytes, `b780af77…` | The runtime, identical in three places | Measured | E6 |
| 88 / 88 and 38 / 38 | Catalyst governance tests and worker-plane tests passed on 27 Nov | Measured | E8 |
| 4,194 tokens, 26.9 s, US$0.0084 | First live Flux task, 18 Nov | Measured; Priced | E2 |
| 22,189–26,635 tokens; 10–11 calls | Five-specialist shift, six runs, 23 Nov | Measured | E12 |
| US$0.016–0.018 a shift | Those tokens at list price | Priced | E12 |
| 48–107 s; 23–93 s | Dispatch to last result; time to start a worker from zero (observed range over six runs, not a ceiling) | Measured | E12 |
| US$23.75 a day; ~1,300 shifts a day | Always-on comparison; break-even point (23.75 ÷ 0.0179 ≈ 1,327; conservative, because the ephemeral side is charged for tokens an always-on agent would also spend) | Modelled | E12 |
| 59% | Largest category of Catalyst's modelled running cost (inference), which the cost model attributes to the always-on readiness baseline | Modelled | E13 |

## Likely questions

**1. "Isn't this just least privilege and human-in-the-loop?"**
Restate: "You're asking what's new, given OWASP and Microsoft already say to limit agency and keep a human in the loop." Answer: Yes, and the paper credits them in its first table. Those are the right controls for a single build. My finding is about what happens to them on a copy. On three copy paths in my own work, a fork, a generator and a clone, the features arrived and the controls did not. The copy test, with a safety and a liveness probe per invariant run against the destination, is the addition.

**2. "Three copies in one lineage is an anecdote."**
Concede the point: it is one lineage and one author, and the paper says so in its limits. It is evidence, not a law. What makes it more than an anecdote is the mechanism, which is falsifiable: controls are defined by what must not happen, and post-copy checks test what should happen. Anyone can run the seven probes against their own forks. If their copies pass, my claim is weakened. I'd welcome that.

**3. "How do you know the runtime 'survived'? A hash only proves the bytes match."**
Agree: a matching checksum can't tell you who can approve, and the paper says exactly that. The hash shows the package arrived intact in three places; its three tests live in the SDK and pass there. It travelled whole: the factory generated it into Catalyst's reference core, and the Mission Control clone vendors it unchanged, so nobody edited it by hand. The claim is narrower than "governance survived". It is that, in the November copies, the only enforced authority that arrived intact was the part that was packaged with its tests and carried whole into the new build, while every regression sat in host code cloned and edited by hand.

**4. "Was the build you showed at Dragon's Den affected?"**
Answer carefully and factually. The audit in August examined the ECIF Director fork as it stood then. It ran in a demonstration tenant on deterministic demonstration data, no real partner, customer or funding data was involved, and I closed the self-approval paths the same day. Dragon's Den is in the paper for the feedback, which drew the line between on-behalf-of assistants and accountable workers.

**5. "Why not just use Agent 365 and Entra Agent ID?"**
Use them. They give a registry, observability, identity and accountable sponsors, and the paper cites them. What they don't do is carry your action policy or your approval semantics into a copy. That is still your code, and Table 2 shows it was the part that broke. A cloned worker also needs its own sponsor.

**6. "Your token and cost caps are checked after the model call. What stops a runaway?"**
Concede it is a gap, and it is in the limits. The current call is bounded by the per-task output token limit (3,000), the 150-second limit, eight tool calls, the job timeout and the queue depth limit of 40. The total-token and cost caps bound the next call, not this one. The fix is to check budget before each call, or to front the model with a gateway quota.

**7. "Why ephemeral workers if the cold start is up to 93 seconds?"**
Choose compute by the shape of the interaction. A study shift runs in the background, so a minute of latency does no harm and scale-to-zero saves the idle cost. A chat reply can't wait, so keep warm capacity for chat. On my modelled always-on baseline, ephemeral stays cheaper until about 1,300 shifts a day, and that is conservative: it charges the ephemeral side for tokens an always-on agent would also spend.

**8. "Is 1.7 cents a real cost?"**
The tokens, calls and seconds are measured over six live runs. The dollars are those tokens priced at list rates. I did not query billing, so it is an estimate, not a bill. The label is in the paper.

**9. "How would this scale to the brief's 900 sites?"**
I haven't tested portfolio scale, and the paper says so. The scaling levers are the queue (KEDA scales job executions by queue depth), the per-job limits, and the concurrency cap. What I'd measure first is cold-start distribution and queue wait at realistic shift volume. The governance surface does not grow with scale, because authority lives in three places.

**10. "Did you run the copy test against the deployed destination?"**
Answer precisely: partly. Three receipts. The governance tests ran against Catalyst's source in a harness that starts the real server, and passed 88 of 88 on 27 November. The deployed worker plane's live smoke passed 31 of 31 on 23 November, including the gateway's refusals and a no-invented-evidence check. And on 27 November the no-credential smoke of the deployed Mission Control host passed 8 of 8 at the second attempt, refusing anonymous calls on seven guarded routes and a forged identity on four, including the decision route; the first attempt failed only its health checks, on a cold start. That host runs with App Service authentication on, so its forged-header refusal shows the deployed configuration holds; the harness, which runs with it off, is what proves the code fix. What has not run on a deployed host is everything that needs a signed-in approver: the stale card, the non-allow-listed approver and a real click. The script for that is ready (`scripts/probe-decision-live.cjs`) and passed 6 of 6 against a local instance; running it on the deployed host is the next receipt.

**11. "Why should a reviewer trust records that aren't in public version control?"**
They are my working records, and the paper says so. Appendix A gives their SHA-256 hashes, and the evidence notes quote them verbatim. I'll provide the files to any reviewer, and I'm committing them to a private branch so the hashes are anchored.

**12. "When was CorpGen published? Did you build on it before it was public?"**
The public record is arXiv on 15 February 2026 and the MSR blog on 26 February. Morgan's first commit was 21 March, and CorpGen's mechanisms went in on 4 May. The SDK is my own work and is not affiliated with the CorpGen authors.

**13. "What would you do differently?"**
Put the governance kernel and its tests in a versioned package before the first fork, and make the factory refuse to generate anything that fails the probes. I'd also have treated the README's promise as a claim needing a test from day one.

**14. "What's the one thing an architect should do on Monday?"**
List every copy of every worker they own, then run the seven probes against each copy as deployed. Expect the surprises in host code.

**15. "Why should the panel believe a model didn't write this?"**
AI helped me draft and check it, and that is disclosed. The thesis, the audit, the builds and the decision to test the destination are mine. Ask me about any row of Table 2 or Table 3 and I'll walk you through the evidence.

## If you don't know

Say so, then say how you would find out. For example: "I haven't measured cold-start at 900-site volume. I'd run a load test of N shifts per minute and read the KEDA and job execution metrics in Log Analytics."
