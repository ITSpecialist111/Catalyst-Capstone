# LinkedIn article: source

Paste target: LinkedIn, Write article. About 1,000 words. Cover image: Figure 5 of the white paper (`../figures/fig4-rollout-copies.png`). Publish only after release approval and intellectual-property review.

---

## HEADLINE

Building Catalyst for clinical-trial operations taught me that governance doesn't copy

## BODY

There is one question I now ask before I trust any agent that can act on its own. If the draft changes after the approval card has been sent, can the old card still approve it?

My Azure Master Architect capstone asked a harder version of it. A pharmaceutical sponsor runs 120 trials across 900 sites in five countries. Each month taken out of a Phase III programme is worth EUR 20 to 40 million. It wants agents for trial operations: a supervisor for every protocol, site agents with delegated scopes, and approval gates held by its data managers and medical monitors. That design multiplies the agent. Rolled out, the same authority model gets copied again and again: to new hosts and organisations, with new protocols, sites and approvers to bind.

My answer is Catalyst: a study supervisor on Azure that reads a site's records, names what is blocking the site, assembles the evidence and drafts the next step, then stops at a gate where the gate's named owner decides. In Catalyst the old card cannot approve the new draft, and two tests show it.

On 21 November, the approval code Catalyst had inherited gave a worse answer to an easier question. Who may approve? Anyone signed in to the demonstration tenant.

### A continuation of earlier work, built from a blueprint

My capstone presentation says it plainly: "The chassis is fixed. The domain is swappable." Catalyst continues a line of digital workers I have built since March, and its product was built that way. I evaluated the case first, with a fresh prototype. Then I built the product on the line's reusable chassis. I used an earlier digital worker I had built for an internal funding process as the blueprint, kept its platform, and replaced the domain, personas, data and engine with ones built for the case. The copy passed 42 tests written for it that morning, refusals among them. None asked whether the wrong person was refused, because nothing in the code could refuse them.

The next day I found nine governance defects: six already in the source on the day I took it as a blueprint, and three from code I wrote while rebuilding it. Among them:
- an approval check that only looked for a name;
- an identity header that one host trusted because platform authentication was off;
- a new interface that forgot to send the approval digest, so every approval from it would have failed.

All nine are fixed now, and most have a test.

The chassis had been reused before. In February 2026 Microsoft Research published CorpGen, a paper about digital employees. I built Morgan, a digital CFO, on its architecture, and then an agent factory, the CorpGen SDK (my own work, not affiliated with the CorpGen authors). When I forked Morgan in May, the fork had none of the governance I added two months later. In August the fork's model could approve its own gates, and typing "yes, go ahead" in chat recorded an approval, while its README still promised human approval. An agent from the factory had no approval gate at all. I wrote then that governance was "the one thing that does not replicate". Three months later, two gaps I had logged arrived in Catalyst.

### Why it happens

A feature is defined by what happens. A control is defined by what must not.

After a copy we check what happens: the demo runs, the build is clean, the tests pass. We write tests for the controls we can see. A control that never arrived has no test to fail.

And the defaults point the other way. In Microsoft Agent Framework's AG-UI integration, a tool's approval mode defaults to "never require". App Service identity headers can only be trusted while App Service authentication is switched on. Controls live partly in configuration, and configuration doesn't travel with code.

### What I do now

Test the destination, not the source. Seven invariants, each with two probes:
- a **safety** probe, where the bad action is refused and the business state is unchanged;
- a **liveness** probe, where the legitimate action still works exactly once.

The liveness probe matters more than it sounds. Catalyst's rebuilt interface would have refused every approval, and a safety-only test suite would have passed it.

Would Catalyst pass today? Not yet. On 27 November every governance check I ran passed, but scoring the results against the seven invariants found four gaps in my own build that would block release; I fixed them the next day, and every check I re-ran passed. What's still missing includes the signed-in probe against a deployed host. The paper says so, cell by cell.

I also keep authority in as few places as possible, with Flux, a pattern I built in November, and it's the business case as much as the governance one. The case says monitoring runs on a calendar rather than on risk, so Flux works the other way. It starts a specialist built for one task only where a site's signals call for one, and removes it when the task is done. On a live workday across five synthetic sites, the three routine sites started none and the day's specialist work came to about 2.4 US cents, priced from measured usage. Authority stays in one accountable supervisor, a catalogue that mints each specialist's persona, tools and limits on the server, and a small runtime. Specialists exist for one task: one Azure Container Apps job execution each, scaling to zero. The runtime is the one part I tested as a copy before Catalyst took it, and it arrived byte-identical in every copy that carries it. Over six runs, a five-specialist shift for one synthetic site came to about 1.7 US cents, priced at list rates from the measured tokens and seconds.

### For the sponsor, and for you

The capstone recommends a 90-day, read-only shadow pilot in Belgium that stops "if scope leakage or false authority is observed". The pilot is itself a copy: a new host, a new identity provider, new approvers. So I would make the copy test a necessary exit criterion for every stage, alongside clinical-quality sign-off, and for every build, host and study after it.

A rule in a prompt is a request. A rule in code is a control. A rule in a test is a control that survives the copy.

The full white paper, *Governance Doesn't Copy*, is here: [link]. It has:
- the seven invariants as black-box probes, and a seven-step decision probe you can run against your own agent;
- the copy-gate checklist and the pilot's exit criteria;
- the Azure settings that quietly change the answer on a new host;
- every number with its source, and the limits.

The limits matter: this is one case, one lineage and one author, and Catalyst runs on synthetic data for a fictional sponsor. Views are my own.

#AgenticAI #Azure #AIGovernance #MicrosoftFoundry #DigitalWorkers
