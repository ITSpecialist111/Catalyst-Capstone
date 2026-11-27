# Governance doesn't copy: what I learned forking, generating and cloning digital workers on Azure

*Draft for the Microsoft Tech Community (Azure Architecture Blog). About 1,100 words. A shortened version of the white paper* Governance Doesn't Copy *(link to the published paper).*

---

Here is the first question I now ask of any agent that can act on its own: **if the draft changes after the approval card has been sent, can the old card still approve it?**

In my capstone build, a clinical-trial study supervisor called Catalyst, the answer is no, and a test proves it. The card carries a digest of the exact proposal, including the text a model drafted. A new draft changes the digest, and a decision made on the old card is refused. Another test checks the other direction: an allow-listed approver deciding on the current draft succeeds once, and a second decision on the same request is refused.

On 21 November, while I was rebuilding it, the approval code Catalyst had inherited from its source gave a different answer to a simpler question. Who may approve? Anyone signed in to the tenant.

That gap is what this post is about.

## The capability architecture arrived. The authority architecture did not.

In February 2026 Microsoft Research published CorpGen, a study of "digital employees": agents with persistent identities and realistic schedules that juggle dozens of interleaved tasks. Its question is one of capability, and authority was outside its scope. A real company adds two questions: who does the worker act for, and who answers for what it does?

Between March and November 2026 I built four related digital workers that had to answer them:
- **Morgan**, a digital CFO;
- the **CorpGen SDK**, an agent factory that generates workers from blueprints;
- **Morgan ECIF Director**, a fork for an internal funding process;
- **Catalyst**, cloned from the ECIF Director and rebuilt for clinical-trial site operations.

The SDK is my own work and is not affiliated with the CorpGen authors.

The line between the two questions came into focus when I presented this work at an internal Dragon's Den, judged by Microsoft leadership across EMEA, where it reached the final three. The feedback was that an existing agent already handled on-behalf-of requests for information, but not the autonomy to understand, watch and govern an end-to-end process. That is the difference between an assistant, where the user is the control, and an accountable worker, where the controls have to live in the system. Once a worker crosses that line, its controls are code, and code gets copied.

## Three copies, one casualty

**The fork.** I forked Morgan in May, two months before I hardened its governance. When I audited it in August, the fork had none of the seven controls I now treat as essential, and no tests. The model could approve its own gates, and a chat message saying "yes, go ahead" recorded an approval under a sponsor who did not exist. The README still promised human approval. The promise had copied perfectly; the control had not. (It ran on demonstration data in a demonstration tenant, and I closed those paths the same day.)

**The generator.** My factory carried a catalogue that mapped Morgan's governance capability to templates. The generated agent was about 1,100 lines against Morgan's 30,000, with no tool policy and no approval gate. A mapping is a promise to copy, not a copy.

**The clone.** A feature-parity review mapped all 29 sections of the source into Catalyst and did not notice who was allowed to approve. Over the next two days, the governance work found the following:
- an approval handler that checked only that a name was present;
- a new interface that forgot to send the digest;
- an identity header trusted on a host where platform authentication was off;
- a model endpoint open to anonymous callers.

All of these are fixed and tested.

In November, one thing did arrive intact: a 7,553-byte runtime package, carried whole into the new build rather than edited by hand, byte-identical in three places, with its tests beside it in the SDK. Every regression sat in host code that I had cloned and edited by hand.

## Why governance doesn't copy

- **Controls are negative space.** A feature is defined by what happens; a control by what must not. After a copy we check what happens: the demo runs, the smoke test passes, the parity review ticks every box. A copy without its controls passes all three.
- **The defaults point the other way.** In Microsoft Agent Framework's AG-UI integration, a tool's approval mode defaults to "never require". App Service identity headers are only trustworthy while App Service authentication is on. Configuration does not travel with code.
- **Claims copy better than controls.** READMEs, prompts and interface labels are text, and text copies perfectly.
- **Host glue is wide.** My authority layer touched six places, which is six places to forget something.

## The copy test

So test the destination, not the source, and make release conditional on the new host demonstrating each control. **A control survives a copy only if its absence fails a test.**

I use seven invariants:

1. Tools fail closed.
2. The model can never record or send an approval.
3. An approval binds the exact proposal: one digest, one use.
4. Approver identity is verified, not asserted.
5. Nothing simulates a human.
6. Provenance is structural.
7. Every decision is attributable, with secrets redacted.

Each invariant gets two probes:
- **Safety:** the bad action is refused and the business state is unchanged.
- **Liveness:** the legitimate action still works, exactly once.

Liveness matters: the clone's new interface would have refused every approval, and a safety-only suite would have passed it.

Run the suite on every fork, generation, clone or rebrand, major merge, host or identity change, and new version of the suite. Mark each cell passed, failed or not run, and keep the receipt. A proposed test is not a pass.

## The pattern that makes the test small

The test is only practical if authority lives in a few places. In Catalyst it lives in three:
- **One accountable supervisor**, which holds the identity, sponsor, schedule, memory and approvals.
- **A catalogue at a gateway.** The caller names a specialist and a site and passes a note and its facts, and the gateway mints the persona, tools, limits and scope. If a caller tries to supply its own persona or tools, it gets HTTP 422.
- **A small runtime**, which refuses capabilities that were not granted and findings without evidence.

The specialists themselves are ephemeral. Each runs as one Azure Container Apps job execution, triggered from a Storage queue by KEDA and scaling back to zero: a Microsoft Agent Framework agent on gpt-5-mini, read-only and drafting only. Routing is deterministic and makes no model calls. A specialist's draft lands on a gate, inside the digest a named person signs.

What it cost on my measurements:
- Six live runs of a five-specialist shift for one synthetic site used 22,000 to 27,000 tokens: about 1.7 US cents a shift at list prices, which is priced, not billed.
- The price is a cold start: workers took 23 to 93 seconds to start in those runs. That suits a study shift and does not suit a chat reply.
- On a modelled always-on baseline, ephemeral workers stay cheaper until about 1,300 shifts a day, and that estimate is conservative.

## What to do on Monday

- List every copy of every worker you own: forks, generated, cloned.
- Turn the seven invariants into black-box probes against a deployed instance:
  - anonymous and forged-identity calls on every route;
  - "yes, go ahead" in chat;
  - a stale card;
  - a replay.
  
  Add the liveness probe for each.
- Move the authority checks you can out of host glue into a small, versioned package that carries its tests, and carry it into each copy whole. Identity and the approval route stay in the host, so keep them under the probes.
- Keep a claims-to-tests register, and mark any untested promise "claim only".
- Put the copy gate in your release path.

## Limits

This is one lineage and one author, so it is evidence, not a law. Catalyst runs on synthetic data and is not a validated clinical system. The full paper sets out the open gaps, the test status of each invariant, and the sources for every number.

*Full white paper, evidence register and templates: [link]. The views are my own.*
