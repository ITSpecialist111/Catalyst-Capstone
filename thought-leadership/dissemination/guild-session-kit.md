# Guild session kit: *Governance Doesn't Copy*

For an internal architecture community call or guild session: 20 minutes plus 10 minutes of questions. It is built from the white paper, so every number matches it. Record the session and keep the recording link, the date, the audience and the attendance for Section D (dissemination and reach).

## Listing

**Title:** Governance doesn't copy: what happens to agent authority when you fork, generate or clone a digital worker

**Abstract (about 120 words).** Microsoft Research's CorpGen paper described the capability architecture of digital employees. It left out the authority architecture: who the worker acts for, and who answers for what it does. Since March 2026 I have built four related digital workers that needed that layer: a digital CFO, an agent factory, a fork for an internal funding process, and a clinical-trial study supervisor for my Azure Master Architect capstone. Each time the work was copied, the features arrived and the authority controls did not. This session shows the evidence and explains why it happens. It then gives you a copy test you can run on Monday: seven invariants, each with a probe that must be refused and a legitimate path that must still work exactly once.

**You will leave with:**
1. A falsifiable reason why controls get lost on copy paths.
2. The seven invariants and their two probes.
3. A copy-gate checklist for your release path.
4. An Azure pattern that keeps the test small, with measured usage and list-priced costs.

## Run of show (20 minutes)

| Time | Slide | Headline (one statement) | Hero number or visual |
|---|---|---|---|
| 0:00 | 1 | Can the old card still approve the new draft? | The approval card, before and after |
| 1:30 | 2 | The capability architecture arrived. The authority architecture did not. | CorpGen, Feb 2026: 3.5× task completion |
| 3:00 | 3 | Four builds. Three copies. One casualty. | Figure 1 |
| 6:00 | 4 | Defects copied. Fixes didn't. | 0 of 7 invariants; ~1,100 vs ~30,000 lines |
| 8:00 | 5 | Only the package that travelled whole, with its tests, survived. | 7,553 bytes, byte-identical in three places |
| 9:30 | 6 | A control is defined by what must not happen. | Demo ✓ · smoke ✓ · parity ✓ · controls ✗ |
| 11:00 | 7 | A control survives a copy only if its absence fails a test. | Seven invariants × two probes |
| 14:00 | 8 | Test the destination, not the source. | The copy gate: six triggers, one receipt |
| 16:00 | 9 | Put authority in three places, and make everything else ephemeral. | Figure 3; 1.7 US cents a shift; 23–93 s cold start |
| 18:30 | 10 | Monday: list your copies, then run the probes. | The two-week plan |
| 19:30 | 11 | A rule in a prompt is a request. A rule in a test is a control that survives the copy. | — |

## Talk track

**Slide 1 (0:00).** "I want to start with one question, because it's the one I now ask of every agent that can act on its own. If the draft changes after the approval card has been sent, can the old card still approve it? In my capstone build, Catalyst, the answer is no. The card carries a digest of the exact proposal, including what the model drafted, so a new draft makes the old card stale. A test proves that, and it proves the opposite as well: the right person deciding on the current draft gets through once. On 21 November, while I was rebuilding it, the approval code Catalyst had inherited gave a worse answer to an easier question. Who can approve? Anyone signed in to the tenant."

**Slide 2 (1:30).** "In February, Microsoft Research published CorpGen, a study of digital employees: agents with identities and schedules that juggle dozens of tasks. It's excellent on capability, and on load it completed up to three and a half times as many tasks as the baselines. Authority was outside its scope, which is fine for a simulation. A real company adds two questions: who does this worker act for, and who answers for what it does? The paper didn't ship a harness, so I built one. I want to be clear that it's my work, not Microsoft Research's."

**Slide 3 (3:00).** "Here's the lineage. Morgan, a digital CFO, from March. A fork for an internal funding process in May. An agent factory, the CorpGen SDK, also in May. I hardened Morgan's governance in July. I audited everything in August. And in November I cloned Mission Control and rebuilt it as Catalyst for clinical-trial site operations. Three copy paths: a fork, a generator, a clone. Look at the right-hand column."

**Slide 4 (6:00).** "The fork had none of the July hardening. That's not surprising, because it was forked first. But nothing flowed back. When I audited it in August, the model could approve its own gates, and typing 'yes, go ahead' in chat recorded an approval under a sponsor who didn't exist. The README still promised human approval. It ran on demonstration data, and I closed it the same day. The generator mapped Morgan's governance and then emitted none of it: about eleven hundred lines against Morgan's thirty thousand. And the clone's 29-section parity review missed an approval check that only looked for a name. That was the same open item my August audit had flagged. The clone inherited the problem, not the fix."

**Slide 5 (8:00).** "In November, one thing survived: a 7,553-byte runtime package with three tests of its own. It was byte-identical in Morgan, in the SDK and in Catalyst, because it travelled whole as a package, generated by the factory and vendored unchanged, instead of as code I edited by hand. Every regression I found sat in the host code I had cloned and edited by hand. A matching checksum can't tell you who's allowed to approve, but it does tell you where governance survives."

**Slide 6 (9:30).** "Why does this happen? A feature is defined by what happens, and a control by what must not. After a copy, everything we run checks what happens: the demo, the smoke test, the parity review. A copy with no controls passes all three. And the defaults point the wrong way. In Agent Framework's AG-UI integration, a tool's approval mode defaults to 'never require'. App Service identity headers are only trustworthy while App Service authentication is on, so a new host with it off trusts a forgery."

**Slide 7 (11:00).** "So here's the rule: a control survives a copy only if its absence fails a test. Seven invariants:
1. Tools fail closed.
2. The model never records or sends an approval.
3. An approval binds the exact proposal.
4. Approver identity is verified.
5. Nothing simulates a human.
6. Provenance is structural.
7. Every decision is attributable and redacted.

Each one gets two probes. Safety means the bad path is refused. Liveness means the good path still works, exactly once. Don't skip liveness: Catalyst's new interface forgot the digest, so every approval would have failed, and a safety-only suite would have passed it."

**Slide 8 (14:00).** "Run the suite against the destination as deployed, not the source repository. Run it on every fork, every generation, every clone or rebrand, every major merge, every host or identity change, and every new version of the suite. Mark each cell passed, failed or not run, and keep the receipt. A proposed test is not a pass."

**Slide 9 (16:00).** "Testing is only practical if authority lives in few places. In Catalyst it lives in three: the supervisor, a catalogue at the gateway, and that small runtime. Specialists are minted for each task. The caller names a specialist and a site and passes a note and its facts, and the server decides persona, tools, limits and scope. If you try to send your own persona, you get a 422. Each specialist is one Container Apps job execution that scales to zero. A shift of five of them, for one synthetic site, came to about 1.7 US cents at list prices: the usage is measured over six runs, and the cents are priced, not billed. The catch is a cold start of 23 to 93 seconds in those runs, so this is for a study shift, not a chat."

**Slide 10 (18:30).** "Monday: list every copy of every worker you own. Turn the seven invariants into black-box probes, and run them against each copy. Expect the surprises in host code, not in packages. Then put the copy gate in your release path."

**Slide 11 (19:30).** "A rule in a prompt is a request. A rule in code is a control. A rule in a test is a control that survives the copy. Thank you."

## Likely questions

| Question | Short answer |
|---|---|
| Isn't this just least privilege and human-in-the-loop? | Those are the right controls for one build. My point is about whether they survive the copy, and in my builds they didn't on any of three paths. The copy test is the addition. |
| Three copies in one lineage is an anecdote. | It's evidence, not a law, and I say so. The claim is falsifiable: run the probes on your own forks and clones. |
| Why not rely on Agent 365 and Entra Agent ID? | Use them: they give identity, sponsors and observability. They don't carry your action policy or your approval semantics into a copy. Those are still your code. |
| Is 1.7 cents real? | Tokens, calls and seconds are measured over six runs. The dollars are those tokens priced at list rates, not a bill. |
| What's still open? | A few model-callable actions and two inbound call-back routes aren't yet behind the same controls, the caps are checked after a model call, and expiry isn't tested. The paper lists all of these. |
