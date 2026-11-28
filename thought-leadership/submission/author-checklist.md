# Author checklist (not part of the submission)

The author's own working list for the dates, release approval and panel preparation behind *Governance Doesn't Copy*. Reviewers should read [`submission-pack.md`](submission-pack.md) instead.

## Dates

- [ ] Confirm panel day. The artifact is due no later than two weeks before it, so filing on 30 November 2026 is on time only if panel day is 14 December 2026 or later.
- [ ] Before filing, take at least one real publication step, so that the tracker shows a publication rather than a plan. The quickest are internal and need no public release: book the guild session (tracker step 3) or submit the paper to the internal architecture library (step 4). On the D3 scale, a submission is a 3; a booking or an acceptance, with release approval in progress, is a 4; and a delivered session, or a publication that architects outside the programme can find, is a 5. Record each step in the tracker and in the paper's "Status and publication path" section, then rebuild before you file. The public channels (steps 5 to 7: Tech Community, the public repository and LinkedIn) wait for release approval, and LinkedIn comes last because it links to the public paper.
- [ ] **The 28 November receipts.** Version 1.0 describes Catalyst as it stood on 27 November. Since then the product gained commit `b824218`, "Close governance copy-gate gaps (fixes 1-7 and 9)", and five receipts dated 28 November sit uncommitted in [`../evidence/`](../evidence). They report both deployed hosts on a Basic (B1) plan with Always On and virtual-network integration, Cosmos DB reachable, health naming the build, and anonymous callers refused on the two call-back routes. The local decision probe passed 7 of 7, including a new step that refuses an allow-listed approver who does not own the gate. So the open gaps in the executive summary, Section 4, Table 3b, Section 7 and Appendix C's example receipt are out of date. Decide before filing:
   - **Fold them in** (recommended). Check each fix against the commit, add E items with hashes, and rewrite those sections. The account becomes the copy test finding the gaps and the fixes closing them, with receipts.
   - **Or freeze version 1.0** on the 27 November evidence. Keep the new receipts out of the frozen commit, and add a line to the cover note saying they post-date it.

   Don't file with the receipts in the folder and the paper silent about them. Fix 10, the signed-in probe on a deployed host, is still open.

## Decisions only the author can make

- [ ] **Dragon's Den wording.** The paper says "I presented the Morgan work", in Section 1's point about assistants and accountable workers, well away from the August audit in Section 2. The alternative is to name the entry exactly ("Morgan ECIF Director"). The paper does not state that the audit's findings applied to the build that was presented, and it should not.
- [ ] **"Carbon copy".** Decided on 28 November: it is out of the paper's narrative, at your request, and the commit's own words stay only in evidence item E7. The word "copy" stays for how the platform arrived, because the title, Table 2 and the honesty of the account depend on it; "continuation" leads wherever the paper describes where Catalyst came from.
- [ ] **Your account of the reuse.** Section 2 now gives it in your framing: you evaluated the case first (the prototype, 6 to 12 November), then built the product on the reusable chassis your earlier workers share, with the domain swapped for the case. Keep your panel answer in the same words (panel brief, C7). Avoid "autopilot" (it clashes with Windows Autopilot and implies no human), "the CorpGen project" (the SDK is not affiliated with the CorpGen authors), "Flux agents" (Flux itself makes no model calls) and "proven".
- [ ] **Subtitle.** On 28 November the subtitle changed to put the business first: "Scaling clinical-trial agents without losing control of approvals: what building Catalyst on Azure taught me". It replaced "What building Catalyst for clinical-trial site operations taught me about keeping agent authority intact on Azure". Revert it if you prefer the earlier one; it appears in the paper, both READMEs, the submission pack and the build's document properties.
- [ ] **Cowork sentence.** Section 7 keeps one author-reported sentence about running the CorpGen harness as a scheduled Copilot Cowork skill. Keep it only if it involves no customer data; the August record notes customer data as blocked pending compliance.
- [ ] **AI-use attribution.** Confirm the disclosure: models critiqued the drafts and proposed wording, including the title, and prompted the decision probe; the audits, builds, evidence, invariants and the 8 August decision are yours.
- [ ] **Copyright and licence.** Confirm who holds the copyright (you or Microsoft) and whether the MIT licence is approved before anything is published.

## Before anything is made public

1. [ ] Get manager approval and settle the copyright and licence (above).
2. [ ] Anchor the working records in version control without making them public. The Morgan repository is public, so do not commit them there, not even on a branch: put them in a separate private repository. They are `docs/morgan-next-level-plan.md`, `docs/morgan-flux-ephemeral-agents.md`, `verification/morgan-flux-diamond-p0-v1.json` and the governance skill file. Commit the ECIF Director's uncommitted working-tree files (including `src/tools/index.ts` and `src/mission/agenticKanban.ts`) in its own private repository. Re-check each SHA-256 against `evidence/working-records.md` after committing.
3. [ ] Scrub `docs/diamond-service-parity.md` in this repository: it holds real tenant and subscription identifiers from before this work.
4. [ ] In the public repository, publish the runtime package and the probe specification only. The full SDK snapshot stays private until it has its own review.
5. [ ] Review the receipts before publishing them. Test names in the harness receipt describe known gaps in plain words (for example, a test named for a call that is not yet blocked).
6. [ ] Close, or re-verify, the open gaps in Section 7, then describe them in the past tense.
7. [ ] Replace `[link]` in the blog post and the LinkedIn article with the public URL, and add each publication to the paper's document history.
8. [ ] **Repositories.** Keep `Catalyst-Capstone` and `Catalyst-Capstone-Mission-Control` private (both were confirmed private on 28 November 2026). Never make either of them public: that would publish its whole history, including anything scrubbed later. Publish a fresh, curated repository instead (tracker step 6).
9. [ ] **`Morgan-D-CFO` is already public**, with a public Pages site and three forks. On 28 November 2026 it had no open secret-scanning alerts, and its main branch had no ECIF mentions. But about 40 lines on its main branch hold Azure subscription, client and principal IDs: remove them from the current files. Its history still holds the ECIF material from May and June, including the Dragon's Den submission that evidence item E3 cites. Do not rewrite that history: the paper cites Morgan commits by hash (E1), E3 points into that history, and the forks keep the old history anyway. Mention it in the release approval instead.

## Before panel day

0. [ ] Work through the code fixes in `.local/catalyst-fixes.md`, which is kept out of version control. It lists ten fixes with locations, changes, tests, and what each one changes in the paper. Fixes 1 to 9 landed on 28 November (see the receipts item under Dates); fix 10 is item 1 below.
1. [ ] **Run the signed-in decision probe on a deployed host**, so that Table 3b gains a deployed receipt for invariants 3 and 4.
   - Use a disposable synthetic gate, and decline: `node scripts/probe-decision-live.cjs https://<host> --request <synthetic-gate-id> --decline`.
   - Sign in at `/auth/login` as an allow-listed approver, and in a second browser as a user who is not on the list. Load each app session cookie (`morgan_auth_session`) with `Read-Host -MaskInput`, never the platform's session cookie. Put the scheduled secret in `CATALYST_SCHEDULED_SECRET` if you want the audit IDs.
   - Add the receipt to Table 3b, Appendix A (a new E item) and Appendix C, then rebuild the PDF and DOCX.
2. [ ] Check both hosts before any live demonstration. On 28 November both were on a Basic (B1) plan with Always On, and both smokes passed at the first attempt; on 27 November, on the free tier, each first health check had timed out.
3. [x] Agent storage: resolved on 28 November. Both hosts report Cosmos DB reachable and not degraded, through virtual-network integration to its private endpoint.
4. [x] `/api/health` reports the build's commit (`b824218` on 28 November), so every receipt can name the revision it tested.
5. [ ] Re-run `npm test`, the governance tests, the worker-plane tests and both smokes, and add the receipts to the evidence folder, so that the numbers on panel day are current. All but `npm test` have receipts dated 28 November, not yet committed.
6. [ ] Read [`../panel-defence.md`](../panel-defence.md): the numbers card and the questions most likely to be asked.
