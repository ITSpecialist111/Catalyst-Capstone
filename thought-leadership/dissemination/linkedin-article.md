# LinkedIn article: source

Paste target: LinkedIn, Write article. About 800 words. Cover image: Figure 1 of the white paper (`../figures/fig1-copy-paths.png`).

---

## HEADLINE

I copied my digital worker three times. Each time, the features arrived and most of the governance didn't.

## BODY

There is one question I now ask before I trust any agent that can act on its own. If the draft changes after the approval card has been sent, can the old card still approve it?

In my capstone build, the answer is no, and a test proves it. On 21 November, while I was rebuilding it, the approval code it had inherited gave a worse answer to an easier question. Who may approve? Anyone signed in to the tenant.

Nobody had removed a control. It had simply never arrived.

### Four builds, three copies

In February, Microsoft Research published CorpGen, a paper about digital employees: agents with identities and schedules that juggle dozens of tasks at once. Its question is one of capability. A real company adds two more: who does the worker act for, and who answers for what it does?

Since March I have built four related workers that had to answer them:
- Morgan, a digital CFO;
- an agent factory, the CorpGen SDK, which generates workers from blueprints (my own work, not affiliated with the CorpGen authors);
- a fork of Morgan for an internal funding process;
- Catalyst, my Azure Master Architect capstone, a study supervisor for clinical-trial site operations.

Every time I copied the work, the same thing happened.

**The fork** had none of the governance I added to Morgan two months later. When I audited it in August, the model could approve its own gates, and typing "yes, go ahead" in chat recorded an approval under a sponsor who didn't exist. The README still promised human approval. The promise copied perfectly; the control didn't. (It ran on demonstration data, and I closed those paths the same day.)

**The generator** mapped Morgan's governance capability in a catalogue, then generated an agent with no tool policy and no approval gate. A mapping is a promise to copy, not a copy.

**The clone** went through a 29-section feature-parity review, which didn't notice who was allowed to approve. Over the next two days I found:
- an approval check that only looked for a name;
- a new interface that forgot to send the approval digest;
- an identity header that a new host trusted because platform authentication was off.

All of these are fixed and tested now.

In November, the one thing that arrived intact was a small runtime package, carried whole into the new build rather than edited by hand: 7,553 bytes, byte-identical in three places, with its tests beside it. Every regression sat in host code I had cloned and edited by hand.

### Why it happens

A feature is defined by what happens. A control is defined by what must not.

After a copy we check what happens: the demo runs, the smoke test passes, the parity review ticks every box. A copy with no controls passes all three.

On top of that, the defaults point the other way. In Microsoft Agent Framework's AG-UI integration, a tool's approval mode defaults to "never require". App Service identity headers can only be trusted while App Service authentication is switched on. Controls live partly in configuration, and configuration doesn't travel with code.

### What I do now

Test the destination, not the source. Seven invariants, each with two probes:
- a **safety** probe, where the bad action is refused and the business state is unchanged;
- a **liveness** probe, where the legitimate action still works exactly once.

The liveness probe matters more than it sounds. The clone's interface would have refused every approval, and a safety-only test suite would have passed it.

Run the suite on every fork, generation, clone, major merge and host change. Mark each cell passed, failed or not run; a proposed test is not a pass.

I also keep authority in as few places as possible: one accountable supervisor, a catalogue that mints each specialist's persona, tools and limits on the server, and a small runtime. The specialists are ephemeral: one Azure Container Apps job execution each, scaling to zero.

Over six measured runs, a five-specialist shift for one synthetic site came to about 1.7 US cents at list prices. The catch is a cold start of 23 to 93 seconds in those runs, and longer once when the platform was slow to place the workers. That suits a study shift and doesn't suit a chat.

### The line I'd leave you with

A rule in a prompt is a request. A rule in code is a control. A rule in a test is a control that survives the copy.

The full white paper, *Governance Doesn't Copy*, has:
- the seven invariants as black-box probes;
- the copy-gate checklist;
- the Azure settings that quietly change the answer on a new host;
- every number with its source.

Link in the comments. Views are my own; the clinical-trial build runs on synthetic data.

#AgenticAI #Azure #AIGovernance #MicrosoftFoundry #DigitalWorkers
