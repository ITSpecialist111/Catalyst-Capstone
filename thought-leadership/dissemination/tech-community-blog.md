# Governance doesn't copy: what building Catalyst for clinical-trial site operations taught me about agent authority on Azure

*Draft for the Microsoft Tech Community (Azure Architecture Blog). About 2,250 words. A shortened version of the white paper* Governance Doesn't Copy *(link to the published paper). To be submitted only after release approval and intellectual-property review.*

---

A pharmaceutical sponsor runs 120 clinical trials across 900 sites in five countries, and wants agents to take on the continuous coordination of trial operations. Its sites take seven months to start up, and the case values each month removed from a Phase III programme at EUR 20 to 40 million. That is Case Study 7 in my Azure Master Architect capstone, and the most important sentence in it is the orchestration line: "Study-level supervisor agent per protocol; site agents run at CRO/site level with delegated scopes; sponsor data managers and medical monitors hold approval gates."

Read as an architecture, that line multiplies the agent: 120 supervisors, site agents on other organisations' hosts, and approvers to bind to every study's gates. Rolled out, it is the same authority model copied again and again. So the question I had to answer was not only whether the controls were right. It was whether they survive the copy.

## Catalyst, and the question I now ask first

Catalyst is my answer: a study supervisor on Azure that reads a site's documents and records, names what is blocking the site, assembles the evidence and drafts the next step, then stops at a gate where the gate's named owner decides. Preparation is not permission. It keeps no standing site agents. With Flux, a pattern I built in November, each specialist is minted for one task from a catalogue the server owns, so a new site is meant to add a scope and its gate bindings, not an agent. In all five work streams it does less than the brief's agent: no access to health records and no outreach to participants, no negotiation with the sites' EDC agents over queries, no drafted start-up submissions, no external booking, and no transmission to CTIS, the EU's trial portal. Its sponsor is fictional and its sites, people and records are synthetic.

Here is the first question I now ask of any agent that acts on its own: **if the draft changes after the approval card has been sent, can the old card still approve it?**

In Catalyst, no. The card carries a digest of what the approver is shown, including the specialist's draft. One test shows that attaching a draft changes the digest. Another shows that an approver who decides with a digest they were not shown is refused, while the same approver deciding on the current digest succeeds once, and a second decision on the same request is refused.

On 21 November, the approval code Catalyst had inherited gave a different answer to a simpler question. Who may approve? Anyone signed in to the demonstration tenant.

## A continuation of earlier work, built from a blueprint

My capstone presentation says of the platform: "The chassis is fixed. The domain is swappable." Catalyst continues the line of digital workers I began with Morgan, a digital CFO, and its product was built that way. I evaluated the case first, with a fresh prototype from 6 November. Then, on 20 November, I built the product on the line's reusable chassis by copying the Mission Control of Morgan ECIF Director, a digital worker I had built for an internal funding process. I kept its platform: the shell, the approval screens, the authentication middleware, and the voice, avatar and Teams plumbing. I replaced the content, the domain, the personas, the data and the engine, with ones built for the case, and extended Flux, the engine my agent factory generates, with specialists created for one task each. Reuse meant I didn't rebuild sign-in, approvals or Teams plumbing, and it brought their assumptions about who could approve along with them.

The same day Catalyst Mission Control was recorded as verified: a clean build and 42 passing tests, written for it that day because the source had none. Some were refusals: the model could not see the approval tools, and a decision could not be made twice. None asked whether the wrong person was refused, because nothing in the code could refuse them.

The next day I reviewed its governance and recorded nine defects. Six were already in the source on the day I took it as a blueprint, and three came from code I wrote while rebuilding it. Among them:
- an approval handler that checked only that a name was present (inherited);
- an identity header trusted on the Agent 365 host, where platform authentication was off (inherited, and exposed by the new host's setting);
- a model endpoint open to anonymous callers (inherited);
- a new interface that forgot to send the digest, so every approval made from it would have been refused (new).

All nine are fixed, and most now have a test. One part did arrive intact: the runtime package, three small files carried whole and byte-identical, with its tests in the SDK. It holds capability and evidence checks, not identity or approval code. Identity and approval are tied to the host, so they have to be tested there.

## The chassis had been reused before

In February 2026 Microsoft Research published CorpGen, a study of "digital employees": agents with persistent identities that juggle dozens of interleaved tasks. Its question was capability, and authority was outside its scope. I built Morgan, a digital CFO, on that architecture, and it reached the final three of an internal Dragon's Den judged by Microsoft leadership across EMEA. From Morgan I extracted the CorpGen SDK, a factory that generates workers from blueprints. The SDK is my own work and is not affiliated with the CorpGen authors.

In May I forked Morgan into the ECIF Director, two months before I hardened Morgan's governance. When I audited the fork in August, the model could approve its own gates, and a chat message saying "yes, go ahead" recorded an approval under a sponsor who did not exist. The README still promised human approval. A worker generated by the factory had no approval gate at all, although the factory's catalogue mapped that capability to its templates. I closed the self-approval paths and logged what stayed open, including no approver allow-list and an identity header that could be forged without platform authentication. I wrote that the governance layer was "the one thing that does not replicate". Three months later both of those gaps arrived in Catalyst.

## Why governance doesn't copy

- **Controls are negative space.** A feature is defined by what happens; a control by what must not. After a copy we check what happens: the demo runs, the build is clean, the tests pass. We write tests for the controls we can see. A control that never arrived has no test to fail.
- **The defaults point the other way.** In Microsoft Agent Framework's AG-UI integration, a tool's approval mode defaults to "never require". App Service identity headers are trustworthy only while App Service authentication is on, and Catalyst's Agent 365 host runs with it off. Configuration does not travel with code, and when it does it can point at the wrong place. Catalyst's first Teams calls failed because the configuration I reused named a resource account bound to the original's Communication Services resource.
- **Promises copy better than controls.** READMEs, prompts and interface labels are text, and text copies perfectly. On a Teams call where it had no tools, Catalyst made up a due date and told the approver the gate was theirs. Now every call carries an instruction to state only what its brief contains, and the default Mission Control and workday calls carry a brief of the real pending gates. The instruction is still a request, not a control.
- **Host glue is wide.** In Catalyst, as in Morgan, authority is spread across the host: the dispatcher and its policies, the approval store and its approver list, the authentication middleware, the card renderers and the interface client. Each is a place to forget something on the next copy.

## The copy test

So test the destination, not the source, and release only when the new host demonstrates each control. **A control survives a copy only if its absence fails a test.** I use seven invariants:

1. Tools fail closed.
2. The model can never record or send an approval.
3. An approval binds what the approver was shown: one digest, one use.
4. Approver identity is verified, not asserted.
5. Nothing simulates a human.
6. Provenance is structural.
7. Every decision is attributable, with secrets redacted.

Each invariant gets two probes. The **safety** probe shows that the bad action is refused and the business state is unchanged. The **liveness** probe shows that the legitimate action still works, exactly once. Liveness matters: Catalyst's rebuilt interface would have refused every approval, and a safety-only suite would have passed it.

Run the suite on every fork, generation, blueprint rebuild or rebrand, major merge, host or identity change, and new version of the suite. Mark each cell passed, failed or not run, and keep the receipt.

Would Catalyst pass? Not yet. On 27 November every governance check I ran passed, but scoring the results against the seven invariants found four gaps that blocked release: two inbound call-back routes accepted anonymous callers, approval expiry was not built, single use did not survive a restart, and approval audits carried no correlation ID. I fixed all four the next day, tied each approval to its gate's named owner, and every check I re-ran passed. A final review of the fixed code then found seven more, now open, among them a workday the model can start that tries to email the daily summary and can ring the approver. Still missing, among others, are the signed-in decision probe against a deployed host and a test of two instances sharing the approval store. Both deployed hosts refuse anonymous callers and a forged identity header, including the one running with platform authentication off.

## Flux: pay for the work, and keep authority in few places

The case says monitoring runs on a calendar rather than on risk. Risk-based working means effort follows each site's signals. A site needs a particular skill when something is wrong, for one task: a start-up document chased, a recruitment shortfall counted, an open query routed or an amendment checklist prepared. When nothing is wrong, it needs nothing from an agent. Standing agents at 900 sites would be paid for every hour regardless. So Catalyst's engine, Flux, a pattern I built in November, starts a specialist built for one of the brief's five agents only when a site's signals call for one. It gives the specialist only the read-only tools that task needs, meters its tokens, and removes it when the task is done. On a live workday across five synthetic sites, the pressure site started five specialists, the site with missing data two, and the three routine sites none. The whole day's specialist work came to about 2.4 US cents, priced from measured usage.

The same design keeps the copy test small, because it keeps authority in three places:
- **One accountable supervisor**, which holds the identity, sponsor, schedule, memory and approvals.
- **A catalogue at a gateway.** The caller names a specialist and a site and passes a scenario, its facts and IDs; the gateway mints the persona, tools, limits and scope. A caller that supplies its own persona or tools gets HTTP 422.
- **A small runtime**, which refuses capabilities that were not granted and findings without evidence. It was the one part I had tested as a copy before Catalyst took it. On 19 November, two unrelated cores generated from it and copied away from their sources refused another tenant, another scope and capabilities they had not been granted, before any connector ran. It arrived byte-identical in every copy that carries it.

Each specialist runs as one Azure Container Apps job execution, started from a Storage queue by KEDA and scaling back to zero: a Microsoft Agent Framework agent on gpt-5-mini that can read and draft, and cannot approve anything. A specialist's draft becomes part of the digest the approver is shown, and whatever a worker returns, the gate stays pending until a person decides.

What it costs, priced from measured usage. Six live runs of a five-specialist shift for one synthetic site used 22,000 to 27,000 tokens: about 1.7 US cents a shift at list prices. The tokens and seconds are measured; the cents are priced from them, not billed. Workers took 23 to 93 seconds to start cold, which suits a study shift and does not suit a chat reply. At the brief's scale, one five-specialist shift a day at each of the 900 sites would come to about US$16 a day, modelled from the dearest priced shift, and that assumes every site needs all five every day. Keeping five standing specialists for each of the 120 supervisors, 600 always-on agents at my cost model's baseline, would come to about US$2,850 a day before any work was done; that figure is modelled. Neither includes people, the gateway or the systems the agents read. At about 1.7 US cents a shift, the specialists' model spend won't decide this case. What will is whether the continuous coordination moves site activation, recruitment, monitoring cost per patient and CTIS turnaround, which is why the pilot's first deliverable is an agreed baseline.

## From the pilot to 120 studies

My capstone recommends a 90-day, read-only shadow pilot in Belgium, on two studies and five sites, with named gate owners and an agreed baseline. Its later stages are "a proposal with exit criteria", and the pilot stops "if scope leakage or false authority is observed".

The copy test makes that stop rule observable. Scope leakage is a failed scope probe: a specialist minted for one site that reads another site's records. False authority is a failed safety probe: the model recording a decision, a stale or replayed card accepted, or the wrong person deciding. It is also any channel stating an approval, an owner or a deadline that the gate's record does not hold, which is what Catalyst's tool-less Teams call did. And the pilot is itself a copy. Catalyst leaves my demonstration tenant for the sponsor's environment, with a new host, identity provider and approvers: the same kind of change that turned inherited header trust into a forgery path.

So my recommendation is to make the copy test a necessary exit criterion for each stage, alongside the capstone's own clinical-quality sign-off. Run it on the pilot's own host before day one, again when named owners take over the gates, and on every new build, host and study at scale. A failure stops that copy, and a fault other copies may share stops that path on each of them until each passes its own check.

## What to do on Monday

- List every copy of every worker you own: forks, generated workers, blueprint rebuilds and environments.
- Turn the seven invariants into black-box probes against a deployed instance: anonymous and forged-identity calls on every route; "yes, go ahead" in chat; a stale card and an expired one; a replay, including after a restart. Add the liveness probe for each.
- Move the authority checks you can out of host glue into a small, versioned package that carries its tests, and carry it into each copy whole. Identity and the approval route stay in the host, so keep them under the probes.
- Keep a register of promised controls, and mark any promise with no test "untested".
- Put the copy gate in your release path.

## Limits

This is one case, one lineage and one author, so it is evidence, not a law. Catalyst runs on synthetic data for a fictional sponsor, no stakeholders were interviewed, and it is not a validated clinical system; approvals use Entra identities, not qualified electronic signatures. No signed-in decision has been probed on a deployed host yet, single use has not been tested across two instances, and seven gaps from a final review of the fixed code are open. The full paper sets out every open gap, the test status of each invariant and the sources for every number.

**Try it this week.** Appendix C of the paper turns invariants 3 and 4 into seven steps, nine HTTP calls in all. Pick one agent you own, point them at a disposable synthetic approval, and see which ones come back refused.

*Full white paper, evidence register and templates: [link]. The views are my own.*
