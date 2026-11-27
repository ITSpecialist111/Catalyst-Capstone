# Governance doesn't copy: what I learned forking, generating and cloning digital workers on Azure

*Draft for the Microsoft Tech Community (Azure Architecture Blog). About 1,300 words. A shortened version of the white paper* Governance Doesn't Copy *(link to the published paper). To be submitted subject to release approval.*

---

Here is the first question I now ask of any agent that can act on its own: **if the draft changes after the approval card has been sent, can the old card still approve it?**

In my capstone build, a clinical-trial study supervisor called Catalyst, the answer is no, and two tests prove it between them. The card carries a digest of what the approver is shown, including the text a specialist drafted. One test shows that a new draft changes the digest. Another shows that an approver deciding with a digest they were not shown is refused, while the same approver deciding on the current digest succeeds once, and a second decision on the same request is refused.

On 21 November, while I was rebuilding it, the approval code Catalyst had inherited from its source gave a different answer to a simpler question. Who may approve? Anyone signed in to the demonstration tenant. The day before, the clone had passed 42 tests, some of them refusals. None asked whether the wrong person was refused.

That gap is what this post is about.

## The capability architecture arrived. The authority architecture did not.

In February 2026 Microsoft Research published CorpGen, a study of "digital employees": agents with persistent identities and realistic schedules that juggle dozens of interleaved tasks. Its question is one of capability, and authority was outside its scope. A real company adds two questions: who does the worker act for, and who answers for what it does?

I presented the Morgan work at an internal Dragon's Den, judged by Microsoft leadership across EMEA, where it reached the final three. The feedback was that an existing agent already handled on-behalf-of requests for information, but not the autonomy to understand, watch and govern an end-to-end process. That is the line between an assistant, where the user is the control, and an accountable worker, where the controls have to live in the system. Once a worker crosses it, its controls are code, and code gets copied.

Between March and November 2026 I built three related digital workers that had to answer those questions, and an agent factory, extracted from Morgan, that generates new ones:
- **Morgan**, a digital CFO;
- the **CorpGen SDK**, the factory, which generates workers from blueprints;
- **Morgan ECIF Director**, a fork of Morgan for an internal funding process;
- **Catalyst**, cloned from the ECIF Director and rebuilt for clinical-trial site operations.

The SDK is my own work and is not affiliated with the CorpGen authors.

## Three copies, and what came across

**The fork.** I forked Morgan in May, two months before I hardened its governance. When I audited it in August, the fork had none of the seven controls I now treat as essential, and no tests. The model could approve its own gates, and a chat message saying "yes, go ahead" recorded an approval under a sponsor who did not exist. The README still promised human approval. The promise had copied perfectly; the control had not. It ran on demonstration data in a demonstration tenant, and I closed both self-approval paths the same day. Gaps stayed open, and I logged them. Two matter here: no approver allow-list, and an identity header that could be forged on a host without platform authentication.

**The generator.** My factory carried a catalogue that mapped Morgan's governance capability to templates. The generated agent was about 1,100 lines against Morgan's 30,000, with no tool policy and no approval gate. A mapping is a promise to copy, not a copy.

**The clone.** In November I cloned the ECIF Director's working tree and rebuilt it as Catalyst. On 21 November the governance work found nine defects. Six were already in the source on the day I copied it, including both items I had logged in August. Three came from code I wrote while rebuilding it. Among them:
- an approval handler that checked only that a name was present (inherited);
- an identity header trusted on the Agent 365 host, where platform authentication was off (inherited, and exposed by the new host's setting);
- a model endpoint open to anonymous callers (inherited);
- a new interface that forgot to send the digest, so every approval made from it would have been refused (new).

All nine are fixed, and most now have a test. The clone carried my August fix too: the model still could not call the approval tool. A copy carries what its source held, safeguards and gaps alike.

One part arrived byte-identical in all four places it is used: a 7,553-byte runtime package, carried whole rather than edited by hand, with its tests in the SDK. It holds capability and evidence checks, not identity or approval code. Identity and approval are tied to the host, so they have to be proven there.

## Why governance doesn't copy

- **Controls are negative space.** A feature is defined by what happens; a control by what must not. After a copy we check what happens: the demo runs, the build is clean, the tests pass. The source had no tests, so I wrote 42 for the clone, and they even included refusals. None asked whether the wrong person was refused, because nothing in the code could refuse them. We write tests for the controls we can see; a control that never arrived has no test to fail.
- **The defaults point the other way.** In Microsoft Agent Framework's AG-UI integration, a tool's approval mode defaults to "never require". App Service identity headers are only trustworthy while App Service authentication is on, and Catalyst's Agent 365 host runs with it off. Configuration does not travel with code.
- **Claims copy better than controls.** READMEs, prompts and interface labels are text, and text copies perfectly.
- **Host glue is wide.** My authority layer touched six places, which is six places to forget something.

## The copy test

So test the destination, not the source, and make release conditional on the new host demonstrating each control. **A control survives a copy only if its absence fails a test.**

I use seven invariants:

1. Tools fail closed.
2. The model can never record or send an approval.
3. An approval binds what the approver was shown: one digest, one use.
4. Approver identity is verified, not asserted.
5. Nothing simulates a human.
6. Provenance is structural.
7. Every decision is attributable, with secrets redacted.

Each invariant gets two probes:
- **Safety:** the bad action is refused and the business state is unchanged.
- **Liveness:** the legitimate action still works, exactly once.

Liveness matters: the clone's new interface would have refused every approval, and a safety-only suite would have passed it.

Run the suite on every fork, generation, clone or rebrand, major merge, host or identity change, and new version of the suite. Mark each cell passed, failed or not run, and keep the receipt. A proposed test is not a pass.

Would my own build pass? Not yet. Two inbound call-back routes accept anonymous callers, approval expiry is not built, single use holds only within one process, and I have not yet run the signed-in decision probe against a deployed host. Both deployed hosts refuse anonymous callers and a forged identity header, including the one running with platform authentication off. The paper lists every cell as passed, not run or not built.

## The pattern that makes the test small

The test is only practical if authority lives in a few places. In Catalyst it lives in three:
- **One accountable supervisor**, which holds the identity, sponsor, schedule, memory and approvals.
- **A catalogue at a gateway.** The caller names a specialist and a site and passes a scenario, a note, its facts and IDs, and the gateway mints the persona, tools, limits and scope. If a caller tries to supply its own persona or tools, it gets HTTP 422.
- **A small runtime**, which refuses capabilities that were not granted and findings without evidence.

The specialists themselves are ephemeral. Each runs as one Azure Container Apps job execution, triggered from a Storage queue by KEDA and scaling back to zero: a Microsoft Agent Framework agent on gpt-5-mini, read-only and drafting only. Routing is deterministic and makes no model calls. A specialist's draft lands on a gate, inside the digest a named person signs.

What it cost, priced from measured usage:
- Six live runs of a five-specialist shift for one synthetic site used 22,000 to 27,000 tokens: about 1.7 US cents a shift at list prices. The tokens are measured; the cents are priced, not billed.
- The catch is a cold start: workers took 23 to 93 seconds to start in those runs. That suits a study shift and does not suit a chat reply.
- Against a modelled always-on baseline, ephemeral workers stay cheaper until about 1,300 shifts a day. Treat that as an indicative crossover, not a break-even.

## What to do on Monday

- List every copy of every worker you own: forks, generated, cloned.
- Turn the seven invariants into black-box probes against a deployed instance:
  - anonymous and forged-identity calls on every route;
  - "yes, go ahead" in chat;
  - a stale card and an expired one;
  - a replay, including after a restart.

  Add the liveness probe for each.
- Move the authority checks you can out of host glue into a small, versioned package that carries its tests, and carry it into each copy whole. Identity and the approval route stay in the host, so keep them under the probes.
- Keep a claims-to-tests register, and mark any untested promise "claim only".
- Put the copy gate in your release path.

## Limits

This is one lineage and one author, so it is evidence, not a law. Catalyst runs on synthetic data, on a small App Service plan, and is not a validated clinical system. A few of its actions are not yet behind an approval gate, and no signed-in decision has been probed on a deployed host. The full paper sets out the open gaps, the test status of each invariant, and the sources for every number.

**Try it this week.** Appendix C of the paper turns invariants 3 and 4 into six HTTP calls. Pick one agent you own, point them at a disposable synthetic approval, and see which ones come back refused.

*Full white paper, evidence register and templates: [link]. The views are my own.*
