# Guild session kit: *Governance Doesn't Copy*

For an internal architecture community call or guild session: 20 minutes plus 10 minutes of questions. It is built from the white paper, so every number matches it. Record the session and keep the recording link, the date, the audience and the attendance for Section D (dissemination and reach).

## Listing

**Title:** Governance doesn't copy: what happens to agent authority when you fork, generate or clone a digital worker

**Abstract (about 130 words).** Microsoft Research's CorpGen paper described the capability architecture of digital employees. It left out the authority architecture: who the worker acts for, and who answers for what it does. Since March 2026 I have built three related digital workers that needed that layer, and an agent factory, extracted from the first of them, that generates new ones: a digital CFO, a fork for an internal funding process, and a clinical-trial study supervisor for my Azure Master Architect capstone. Each time the work was copied, the features arrived, and the authority controls arrived only where the source already held them. The tests written for each copy could not tell the difference. This session shows the evidence, explains why, and gives you a copy test you can run on Monday: seven invariants, each with a probe that must be refused and a legitimate path that must still work exactly once.

**You will leave with:**
1. A falsifiable reason why a copy's own tests cannot catch a missing control.
2. The seven invariants and their two probes, and a decision probe you can run as six HTTP calls.
3. A copy-gate checklist for your release path.
4. An Azure pattern that keeps the test small, with measured usage and list-priced costs.

## Run of show (20 minutes)

| Time | Slide | Headline (one statement) | Hero number or visual |
|---|---|---|---|
| 0:00 | 1 | Can the old card still approve the new draft? | The approval card, before and after |
| 1:30 | 2 | The capability architecture arrived. The authority architecture did not. | CorpGen, Feb 2026: 3.5× task completion |
| 3:00 | 3 | Four builds. Three copies. | Figure 1 |
| 5:00 | 4 | Each copy carried what its source held, gaps included. | 0 of 7 invariants; ~1,100 vs ~30,000 lines; 6 of 9 clone defects inherited |
| 7:00 | 5 | One package arrived byte-identical. It holds no approval code. | 7,553 bytes, identical in four places |
| 8:30 | 6 | A missing control has no test to fail. | 42 tests ✓, refusals among them · approver allow-list ✗ |
| 10:00 | 7 | A control survives a copy only if its absence fails a test. | Seven invariants × two probes |
| 12:30 | 8 | Test the destination, not the source. | Live: the decision probe, six calls |
| 15:30 | 9 | Put authority in three places, and make everything else ephemeral. | Figure 3; 1.7 US cents a shift; 23–93 s cold start |
| 18:00 | 10 | Monday: list your copies, then run the probes. | The two-week plan |
| 19:00 | 11 | A rule in a prompt is a request. A rule in a test is a control that survives the copy. | — |

## Talk track

**Slide 1 (0:00).** "I want to start with one question, because it's the one I now ask of every agent that can act on its own. If the draft changes after the approval card has been sent, can the old card still approve it? In my capstone build, Catalyst, the answer is no. The card carries a digest of what the approver is shown, including what a specialist drafted, so a new draft changes the digest and a decision on the old card is refused. Two tests prove that between them, and they prove the opposite as well: the right person deciding on the current draft gets through once. On 21 November, while I was rebuilding it, the approval code Catalyst had inherited gave a worse answer to an easier question. Who can approve? Anyone signed in to the demonstration tenant. And the day before, that build had passed forty-two tests."

**Slide 2 (1:30).** "In February, Microsoft Research published CorpGen, a study of digital employees: agents with identities and schedules that juggle dozens of tasks. It's excellent on capability, and on load it completed up to three and a half times as many tasks as the baselines. Authority was outside its scope, which is fine for a simulation. A real company adds two questions: who does this worker act for, and who answers for what it does? The paper didn't ship a harness, so I built one."

**Slide 3 (3:00).** "Here's the lineage. Morgan, a digital CFO, from March. A fork for an internal funding process in May. An agent factory, the CorpGen SDK, also in May. I want to be clear that the SDK and its runtime are my work, not affiliated with the CorpGen authors or Microsoft Research. I hardened Morgan's governance in July. I audited everything in August. And in November I cloned the fork's Mission Control and rebuilt it as Catalyst for clinical-trial site operations. Three copy paths: a fork, a generator, a clone. Look at the right-hand column."

**Slide 4 (5:00).** "The fork had none of the July hardening. That's not surprising, because it was forked first. But nothing flowed back. When I audited it in August, the model could approve its own gates, and typing 'yes, go ahead' in chat recorded an approval under a sponsor who didn't exist. The README still promised human approval. It ran on demonstration data, and I closed the self-approval paths the same day, but I logged the gaps that stayed open, and two of them matter here: no approver allow-list, and an identity header that could be forged. The generator mapped Morgan's governance and then emitted none of it: about eleven hundred lines against Morgan's thirty thousand. And the clone? It carried my August fix, and it carried both open items. Of the nine defects I found in it on 21 November, six were already in the source on the day I copied it. A copy carries what its source held, gaps and all."

**Slide 5 (7:00).** "In November, one part arrived byte-identical in all four places it's used: a 7,553-byte runtime package, generated by the factory or vendored unchanged, never edited by hand. Its three tests run in the SDK. But be careful what that proves. It holds capability and evidence checks, not identity or approval code. Identity and approval live in the host, so they have to be proven on the host."

**Slide 6 (8:30).** "Why does this happen? A feature is defined by what happens, and a control by what must not. After a copy, we check what happens: the demo, the build, the tests. Here's the part that surprised me. The source had no tests at all, so I wrote forty-two for the clone that morning, and some of them were refusals: the model couldn't see the approval tools, and a decision couldn't be made twice. None of them asked whether the wrong person was refused, because nothing in the code could refuse them. We write tests for the controls we can see. A control that never arrived has no test to fail. And the defaults point the wrong way. In Agent Framework's AG-UI integration, a tool's approval mode defaults to 'never require'. App Service identity headers are only trustworthy while App Service authentication is on. Our Agent 365 host runs with it off, and that's where the inherited header trust became a forgery path."

**Slide 7 (10:00).** "So here's the rule: a control survives a copy only if its absence fails a test. Seven invariants:
1. Tools fail closed.
2. The model never records or sends an approval.
3. An approval binds what the approver was shown.
4. Approver identity is verified.
5. Nothing simulates a human.
6. Provenance is structural.
7. Every decision is attributable and redacted.

Each one gets two probes. Safety means the bad path is refused. Liveness means the good path still works, exactly once. Don't skip liveness: Catalyst's new interface forgot the digest, so every approval would have failed, and a safety-only suite would have passed it."

**Slide 8 (12:30).** "Run the suite against the destination as deployed, not the source repository. Run it on every fork, every generation, every clone or rebrand, every major merge, every host or identity change, and every new version of the suite. Let me show you what one probe looks like." *[Live demo, about two minutes: see "Demo preparation" below. Six calls against a local instance: an outsider refused, a stale digest refused, no session and a forged header refused, the approver's decline accepted once, the replay refused, and the gate's state after each.]* "That's six HTTP calls. Mark each cell passed, failed or not run, and keep the receipt. Would my own build pass the full gate today? Not yet. Two call-back routes still accept anonymous callers, expiry isn't built, single use holds only within one process, and I haven't run this signed in against a deployed host. The receipt says so, and a proposed test is not a pass."

**Slide 9 (15:30).** "Testing is only practical if authority lives in few places. In Catalyst it lives in three: the supervisor, a catalogue at the gateway, and that small runtime. Specialists are minted for each task. The caller names a specialist and a site and passes a scenario, a note, its facts and IDs, and the server decides persona, tools, limits and scope. If you try to send your own persona, you get a 422. Each specialist is one Container Apps job execution that scales to zero. A shift of five of them, for one synthetic site, came to about 1.7 US cents at list prices: the usage is measured over six runs, and the cents are priced, not billed. The catch is a cold start of 23 to 93 seconds in those runs, so this is for a study shift, not a chat."

**Slide 10 (18:00).** "Monday: list every copy of every worker you own. Turn the seven invariants into black-box probes, and run them against each copy. Then put the copy gate in your release path."

**Slide 11 (19:00).** "A rule in a prompt is a request. A rule in code is a control. A rule in a test is a control that survives the copy. Thank you."

## Demo preparation

- Run the demo against a **local** instance of the product, never a shared host: built, started on `127.0.0.1` with its seeded synthetic gates, test-only secrets and an approver allow-list holding one test identity.
- Sign two test session cookies (an allow-listed approver and a user who is not on the list) and load them with `Read-Host -MaskInput`, so they never appear on screen or in shell history.
- Run `node scripts/probe-decision-live.cjs http://127.0.0.1:<port> --request <synthetic-gate-id> --decline` and show the receipt table it writes.
- Keep the 27 November receipt (`evidence/receipt-local-decision-probe-2026-11-27.md`) open in a tab as the fallback if the live run fails.

## Likely questions

| Question | Short answer |
|---|---|
| Isn't this just least privilege and human-in-the-loop? | Those are the right controls for one build. My point is about whether they survive the copy. In my builds they survived only where the source already held them, and the copy's own tests couldn't tell. The copy test is the addition. |
| Three copies in one lineage is an anecdote. | It's evidence, not a law, and I say so. The claim is falsifiable: run the probes on your own forks and clones. |
| Why not rely on Agent 365 and Entra Agent ID? | Use them: they give identity, sponsors and observability. They don't carry your action policy or your approval semantics into a copy. Those are still your code. |
| Is 1.7 cents real? | Tokens, calls and seconds are measured over six runs. The dollars are those tokens priced at list rates, not a bill. |
| Would Catalyst pass your own gate? | Not yet. Two call-back routes accept anonymous callers, expiry isn't built, single use doesn't survive a restart, and the signed-in probe hasn't run against a deployed host. The paper marks each of those cells. |
| What's still open? | Four model-callable actions and two inbound call-back routes aren't yet behind an approval gate, approval audits carry no correlation ID, and the token and cost caps are checked after the run. The paper lists all of these. |
