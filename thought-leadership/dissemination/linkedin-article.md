# LinkedIn article: source

Paste target: LinkedIn, Write article. About 900 words. Cover image: Figure 1 of the white paper (`../figures/fig1-copy-paths.png`). Publish subject to release approval.

---

## HEADLINE

I copied my digital worker three times. The gaps came across as faithfully as the safeguards.

## BODY

There is one question I now ask before I trust any agent that can act on its own. If the draft changes after the approval card has been sent, can the old card still approve it?

In my capstone build, the answer is no, and two tests prove it. On 21 November, while I was rebuilding it, the approval code it had inherited gave a worse answer to an easier question. Who may approve? Anyone signed in to the demonstration tenant.

Nobody had removed a control. It had never existed in that line of the family, and the build's 42 passing tests, refusals among them, had no way to notice.

### Four builds, three copies

In February, Microsoft Research published CorpGen, a paper about digital employees: agents with identities and schedules that juggle dozens of tasks at once. Its question is one of capability. A real company adds two more: who does the worker act for, and who answers for what it does?

Since March I have built three related workers that had to answer them, and an agent factory, extracted from the first, that generates new ones:
- Morgan, a digital CFO;
- an agent factory, the CorpGen SDK, which generates workers from blueprints (my own work, not affiliated with the CorpGen authors);
- a fork of Morgan for an internal funding process;
- Catalyst, my Azure Master Architect capstone, a study supervisor for clinical-trial site operations.

Every time I copied the work, the same thing happened.

**The fork** had none of the governance I added to Morgan two months later. When I audited it in August, the model could approve its own gates, and typing "yes, go ahead" in chat recorded an approval under a sponsor who didn't exist. The README still promised human approval. The promise copied perfectly; the control didn't. It ran on demonstration data, and I closed those paths the same day, but gaps stayed open, and two of them went on my list by name.

**The generator** mapped Morgan's governance capability in a catalogue, then generated an agent with no tool policy and no approval gate. A mapping is a promise to copy, not a copy.

**The clone** carried both of the weaknesses on my list, and my August fix as well. When I went through it on 21 November I found nine defects: six already in the source on the day I copied it, three from code I wrote while rebuilding. Among them:
- an approval check that only looked for a name;
- an identity header that one host trusted because platform authentication was off;
- a new interface that forgot to send the approval digest, so every approval from it would have failed.

All nine are fixed now, and most have a test.

One part did arrive byte-identical everywhere: a small runtime package, carried whole rather than edited by hand. It holds capability and evidence checks, not identity or approval code. Those live in the host, so they have to be proven there.

### Why it happens

A feature is defined by what happens. A control is defined by what must not.

After a copy we check what happens: the demo runs, the build is clean, the tests pass. The source had no tests, so I wrote 42 for the clone, and they even included refusals. None asked whether the wrong person was refused, because nothing in the code could refuse them. We write tests for the controls we can see; a control that never arrived has no test to fail.

On top of that, the defaults point the other way. In Microsoft Agent Framework's AG-UI integration, a tool's approval mode defaults to "never require". App Service identity headers can only be trusted while App Service authentication is switched on. Controls live partly in configuration, and configuration doesn't travel with code.

### What I do now

Test the destination, not the source. Seven invariants, each with two probes:
- a **safety** probe, where the bad action is refused and the business state is unchanged;
- a **liveness** probe, where the legitimate action still works exactly once.

The liveness probe matters more than it sounds. The clone's interface would have refused every approval, and a safety-only test suite would have passed it.

Run the suite on every fork, generation, clone, major merge and host change. Mark each cell passed, failed or not run; a proposed test is not a pass.

Would my own build pass today? Not yet. Two call-back routes still accept anonymous callers, approval expiry isn't built, single use holds only within one process, and the signed-in probe hasn't run against a deployed host. The paper says so, cell by cell.

I also keep authority in as few places as possible: one accountable supervisor, a catalogue that mints each specialist's persona, tools and limits on the server, and a small runtime. The specialists are ephemeral: one Azure Container Apps job execution each, scaling to zero.

Over six measured runs, a five-specialist shift for one synthetic site came to about 1.7 US cents at list prices. The catch is a cold start of 23 to 93 seconds in those runs, and longer once when the platform was slow to place the workers. That suits a study shift and doesn't suit a chat.

### The line I'd leave you with

A rule in a prompt is a request. A rule in code is a control. A rule in a test is a control that survives the copy.

The full white paper, *Governance Doesn't Copy*, is here: [link]. It has:
- the seven invariants as black-box probes, and six HTTP calls you can run against your own agent;
- the copy-gate checklist;
- the Azure settings that quietly change the answer on a new host;
- every number with its source, and the limits.

The limits matter: this is one lineage and one author, and the clinical-trial build runs on synthetic data. Views are my own.

#AgenticAI #Azure #AIGovernance #MicrosoftFoundry #DigitalWorkers
