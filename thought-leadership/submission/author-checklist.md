# Author checklist (not part of the submission)

The author's own working list for filing, release approval and panel preparation behind *Governance Doesn't Copy*. Reviewers should read [`submission-pack.md`](submission-pack.md) instead. Updated on 29 November 2026, late evening, after the 15-page edition, the web edition and the Dragon's Den excerpt.

## Before you file on 30 November

- [ ] **Confirm panel day.** The artefact is due no later than two weeks before it, so filing on 30 November 2026 is on time only if panel day is 14 December 2026 or later.
- [ ] **Flux and intellectual property: start today.** Your draft intellectual-property disclosure for Flux and its validation receipt were moved on 28 November to `.local/ip/`, out of version control. Two review lanes decided that it earns no Section D points and should not go into the paper. Its value is a clean answer to "Who owns the IP?" (panel brief, Q22), and the options it keeps open. So:
  - Submit it to Microsoft's intellectual-property review, and tell the IP team before you file the paper on 30 November that the paper goes to internal programme reviewers and that Sections 2 and 3 describe Flux. Ask whether that is fine, and whether the internal library, a recorded guild session and the practitioner trial are (tracker step 2a). If they ask you to wait, the artefact is due only two weeks before panel day.
  - Give them the disclosure chronology. On 28 November GitHub showed Morgan-D-CFO public but last pushed on 1 November, with Flux only in local, unpushed commits; CorpGen-Agent-Factory private, with its Flux files untracked; and both Catalyst repositories private since their creation on 20 November, with no event showing either was ever public. But the reference implementation's showcase on Azure Container Apps has been public since at least 19 November (revision `ca-capstone-v3--0000010`), and its page offers "watch Flux form", a "Catalyst Flux Map", a "Specialist lifecycle" view and "Explain Flux allocation". Ask whether to put it behind sign-in now, and add any demonstrations, meetings or documents shared outside Microsoft.
  - Until the review answers, add no Flux implementation detail to anything, and hold every public step (tracker steps 5 to 7).
  - Never write "patent pending" or "patented": nothing is filed. The wording guard now refuses both.
  - Grant reviewers read access to the repository only after the review answers, and keep a list of who has it.
- [ ] **Read E26's code references yourself.** The paper now lists seven open gaps from the final review of Catalyst's code: Table D2 rows 3, 4, 5 and 7, the numbered list in Section 6, two rows in Table D3, and evidence item E26. You will be asked about them. The one that matters most: the model, a Teams chat request or the avatar page's typed fallback can start a workday that tries to email the daily summary and send the gate cards, and can ring the approver, while the tool's description says "It sends nothing externally". Panel brief question 23 has the answer.
- [ ] **Decide whether to land fixes 12 to 16 before you file.** Each is small, and `.local/catalyst-fixes.md` gives the change, its test and what then changes in the paper. For each one you land: rerun its tests and keep the receipt; change its "Open" text in Table D2 to "Fixed", with the receipt as a new evidence item; and lower the count of seven wherever it appears (the executive summary, Section 6, Table 5, Limits, Appendix D, the companions and the submission pack). If you land none, file as it stands: the paper discloses all seven, and its rule is that they are fixed and retested before the pilot.
- [ ] **Book the guild session before you file, if you can (worth up to 2 points).** All three review models scored D3 at 2 of 5 again in RS4 and RS5, for one reason: nothing is booked, submitted or delivered yet. On the rubric's guide (Dissemination, below), a booking with the intellectual-property request in progress is a 4. A booking discloses nothing, so it need not wait for the review; the session itself does. Send texts 1 and 2 under "Ready-to-send texts" below, then put Status line (a) into the paper, rebuild, and check that the PDF still has 33 pages with no near-empty page.
- [ ] **Read it aloud once.** Read the executive summary, Section 1's opening and Section 8 aloud, and change any sentence you would not say to the panel. The rubric examines you on the insight and the recommendation, so the words you defend should be yours.
- [ ] **Freeze and file.**
  1. Close the DOCX in Word first (the build cannot overwrite an open file). Rebuild and check: `cd thought-leadership/build; node build.mjs; node build-short.mjs; node build-web.mjs`, then `node deck/check-claims.js` from the repository root. The full PDF should be 33 pages, with the front matter ending on page 2 and no near-empty page; the 15-page PDF should be 15 pages, and `build-short.mjs` should report no sheet that still overflows.
  2. Commit, then push. The repository is private, so pushing discloses nothing, and the commit you record must exist on GitHub. Deploy the web edition from the same commit (`web/README.md`) and check that `/version.json` shows it.
  3. Record the commit hash in the submission pack's "Frozen version" field, and the date in tracker step 1 and the receipt log.
  4. Submit `governance-doesnt-copy.pdf`, the copy of record, as your one artefact, with the 15-page edition beside it as the same paper for a reader with ten minutes, if the submission accepts a second file; otherwise name it in your submission note (see "Which edition to file" below).

## What changed on 29 November, late evening: the 15-page edition, the web edition and your Dragon's Den final

- [x] **A 15-page edition.** `governance-doesnt-copy-short.pdf`: one 16:9 sheet per page, each with a statement headline and one visual, about 5,600 words before the sources sheet, from the same evidence and with the same E, R, L and S numbers as the full edition. Source `governance-doesnt-copy-short.md`; build `node build-short.mjs`. Fusion lanes SE1 (the plan) and SE2 (the draft) reviewed it, and their fixes are in.
- [x] **A web edition.** The same words as one animated page, with both PDFs to download and a Catalyst section, at https://lively-mud-05fffaa0f.6.azurestaticapps.net/ (Azure Static Web Apps, Free plan, in the diamond subscription). Every page needs Microsoft Entra sign-in and the invite-only `reviewer` role; search engines are told not to index it. `web/README.md` covers building, deploying and invitations.
- [x] **Rebuilt after the editor reset.** At 20:33 the editor undid every file it had written since about 19:40, so the sources of both editions were rebuilt from their surviving output. The rebuilt PDF matches the earlier one pixel for pixel, and the web page matches word for word, apart from the results matrix's "#" heading, which was blank before.
- [x] **Your Dragon's Den final.** Sheet 4 of both editions now carries 20 seconds of your pitch: in the web edition it plays, without sound and with captions, while it is on screen; in the PDF it is a still with a link. "About the author" carries your headshot, and the web cover shows it beside your name. Every still was chosen for a natural expression, and five more are in `media/` for other uses. Only you, on camera, and only your words; no judge, finalist or audience member is shown, named or quoted. `media/README.md` is the record.
- [x] **Checked by Fusion (lane SE3).** All three models answered. On their advice the excerpt is now one passage, 13:35.72 to 13:55.30. The second passage I had added (14:20 to 14:41: "autonomous internally, gated externally ... a human in the loop to authorise that request") promised on camera the control your August audit found missing in the ECIF Director fork, which sheet 8 describes, and so would have joined the Dragon's Den build to the audit. It also led with a line that contradicts sheet 5, where internal decisions wait for their owners too. The caption no longer cites E3 and E18, and neither label changes: the recording shows the finalists and the result, not the feedback E18 records. They also fixed the playback rule, the poster, the byline and the headshot's ring. The record is `files/walkthrough/decisions-se3.md` in the session.
- [ ] **Ask the event team first.** Before you invite anyone to the web edition, or file a PDF that carries the stills, ask the team that filmed the final to agree to their reuse for programme reviewers and your panel, and record the answer in `media/README.md`. If they say no: delete the `::: video` block on sheet 4 and the headshot at "About the author" in `governance-doesnt-copy-short.md`, remove the avatar line from `build/build-web.mjs`, rebuild both editions and redeploy.
- [ ] **Invite yourself, then your readers.** Nobody holds the `reviewer` role yet, not even you: `cd thought-leadership/web; ./invite-reviewer.ps1 -Email you@microsoft.com`. Until the intellectual-property review answers, invite only people who receive the paper anyway (your reviewers and your panel). Invitations last at most 168 hours, so invite each reviewer or panel member in the week they read it.

## What changed on 29 November, evening: the paper's look (no word changes)

You asked for a look and feel that does not match other participants' papers. The old look, navy and teal in Segoe UI with pale teal tables, is the one most generated papers share.

- [x] **A look of its own: "Blueprint".** The paper now uses your Catalyst deck's colours: ink, cyan and amber. Amber marks only the places where a person decides: the Chief Medical Officer decision, now in its own panel on page 2, and the human gate in Figure 1. Headings, tables, table titles, captions and evidence tags are set in Bahnschrift, a DIN face; the prose is in Constantia. The title sits on an ink plate with a blueprint grid and two isometric stacks of four layers; in the copy, the amber top layer did not arrive. The five figures were recoloured to the same palette, and nothing else in them changed. The Word copy carries the same fonts, colours, title plate, two-column contents and decision panel.
- [x] **Checked by Fusion.** Lane TH1 compared this look with two alternatives, and both models that answered chose it. Their fixes are in: Figure 4's Skill layer and Figure 5's copy-test bars are now cyan, because neither is a person deciding; table headers lost their tint; table titles are set as captions; and the cyan is darker, so the evidence tags read at 5.2:1 even on the amber panel. Two fixes were declined: larger table text (it pushed the paper to 34 pages) and Bahnschrift in the figures (Segoe UI reads better at their size). The record is `files/walkthrough/decisions-th1.md` in the session.
- [x] **No words changed.** A word-by-word comparison with the previous commit finds the Word copy identical. The PDF is identical apart from line breaks, and Table 4's header row, which now repeats where the table runs onto a second page. The 31-passage check still passes in every format. The PDF is still 33 pages, with the front matter ending on page 2.
- [x] **Three figures float in the PDF.** Figures 3, 4 and 5 are set a few paragraphs later in the PDF than in the Markdown, so that the text fills the page instead of leaving a quarter-page gap. The Markdown and the Word copy keep them where the text introduces them. If you edit the text, rebuild and look at pages 11 to 18; `PDF_FLOAT` in `build/build.mjs` sets how far each one moves.
- [ ] **Decide the look.** Two alternatives were rendered for comparison and not applied: a clinical dossier (Franklin Gothic and Palatino, oxblood) and an editorial quarterly (Sitka, vermilion, a drop capital). The board is `files/theme/theme-board.png` in the session. To go back to the old look, revert the theme commit with `git revert`.

## What changed on 29 November, afternoon: the max-score review (read before you file)

You asked for 100% and maximum impact. Fusion lane RS4 scored the paper as the two reviewers would, RS5 checked the changes, and RS6 checked RS5's fixes. Every finding was checked against the code, the receipts or Microsoft Learn before it went in; the record is `files/walkthrough/decisions-rs4.md` in the session.

- [x] **The scores.** Before: D1 4 to 5, D2 4, D3 2, about 10.5 of 15. After RS6's last fixes (grammar, the exception and stop rules in the summary and Table 5, "no drafted submissions for start-up", shadow review in Table 1), the models expect D2 at 5 from both reviewers and D1 at 5 and 4; the second reviewer's 4 comes from the synthetic case, which the paper states and no wording changes. D3 stays at 2 until you act. As filed, that is about 11.5 of 15; with a booking and the IP request, about 13 to 13.5; once the paper is filed in the internal library or the session is delivered, about 14 to 14.5.
- [x] **The decision for the CMO.** Summary paragraph 5 is now one decision: approve a 90-day, read-only shadow pilot, where shadow means "the study team works as it does today, no validated system changes", with three bullets: what must be true before the first sponsor record is read, what the sponsor does before day one, and what moving on at day 90 needs. Scope leakage or false authority stops the pilot at any point.
- [x] **Accuracy fixes, each confirmed in the code or receipts.**
  - The dissent run. The CTIS specialist disagreed in two of six live runs, but those were gateway smoke runs with no gate, so the paper no longer says a gate showed the Sponsor Signatory. It says how Catalyst shows such a draft (`src/ui/panels/gates/card.ts`).
  - EU residency. The supervisor's gpt-5 and the voice model are Global Standard deployments on an AI account in East US 2 (`infra/resources.bicep`), and Microsoft Learn says global types "may be processed in any Azure region" (new reference L9). The condition is now "sponsor data is stored and processed only in the EU".
  - Flux. You built it in Morgan on 18 and 19 November and took it into Catalyst, so Section 8 no longer says it was built for this case.
  - Shared faults. Table 5 and Figure 5 no longer say a failed copy stops "that copy, not the portfolio". A fault other copies may share stops that path on each of them, which is your own finding that six of nine defects were inherited.
  - Citations. [S6] is now cited, and "Every number carries a label, beside it or in Appendix A". Limits no longer cite GDPR for the EU-only condition, which is your pilot condition, not a GDPR rule.
  - Start-up. The brief's start-up agent "drafts submissions" and never activates sites, so Section 2 now says Catalyst makes "no drafted submissions for start-up" (it drafts the chase).
- [x] **New for a CxO reader.** The opening leads with the price of a month. Section 1 adds that the brief's figures hold only if faster start-up and recruitment bring a programme's end forward, which you have not tested; that each gate has a clock of 24 to 72 hours and an escalation contact, and Catalyst drafts the escalation but never decides; and the platform's modelled cost at five sites, about US$244 a month, with the staff time it excludes. Table 2 now says who decides each stream.
- [x] **Tighter rules you will defend.** A named exception may cover only a path proved disabled on that host (Section 6, the copy gate, Appendix C). Section 7 now says how a shadow pilot measures the value half: blind, against human review, timing review and rework, and checking site days with no draft. That comes from your Q&A preparation (questions 9 and 28), now cited in E14.
- [x] **Kept on purpose.** Your power phrase ("A rule in a test is a control that survives the copy"), your on-behalf-of framing ("so the person is the control") and the crossover wording in Section 3. One model challenged each, and each stands. The ask stays the pilot; one model wanted "approve preparation only".
- [x] **Panel brief.** New questions 25 to 30: a gate owner who is away, the dissent run, "isn't this a conformance suite?", what the pilot reads, whether an earlier site opening brings revenue forward, and a site day with no draft. The 30-second pitch now ends with the ask, and C3b gives a floor if pressed for a number.
- [x] **The Word copy.** Word had the DOCX open all day, so the repository's copy was still the 28 November build, without either of the 29 November rounds. It was rebuilt at 18:15 that evening, once Word had closed. A check of 31 changed passages and 12 retired ones now finds the Markdown, the PDF and the DOCX in agreement. If you open the DOCX to read it, close it before the final build, or the build cannot replace it.
- [ ] **Check the new sentences in your own words.** Read the decision on page 2, Section 1's "What the agents would cost" and "What I recommend", and Section 7's "Set the go rule before day one".

## What changed on 29 November: the business-led restructure (read before you file)

You read the PDF to page 7 of 34 and asked for the business first. Two Fusion lanes ran: RS1 decided the plan (`files/walkthrough/decisions-rs1.md` in the session), and RS2 read the result in full.

- [x] **The order.** 1 the business case (what is at stake, why the governance has to be strict, Catalyst's answer, Table 1 baseline and targets, what the agents would cost, the recommendation with its stop and go rules); 2 Flux on Azure, opening with the brief's five agents (Table 2); 3 token economics; 4 a continuation, built from a blueprint ("Where the chassis came from" kept whole, then the 21 November review, then why the worker plane came on 23 November); 5 why governance doesn't copy; 6 the copy test; 7 the pilot; 8 what I would take away. All three models chose this order over keeping the old numbering.
- [x] **The 21 November visual.** You asked whether it should be an appendix. All three models said put it in the body, so it is Figure 3 in Section 4, and the nine-row defects table moved to Appendix D (Table D1), because that table is where you stopped reading. The figure's numbers (159 of 159 node tests and 423 of 423 interface tests at the release gate, commit `77cc586`, 15:31 UTC) are now in E7 and the evidence notes.
- [x] **Your wording.** "Follow-through" is now "continuous coordination". Morgan's ECIF Director to Catalyst is a blueprint ("I used my ECIF Director as the blueprint. I started from its full working tree, kept the platform..."). "Copy" stays only for the generic thesis: the copy test and the rollout. "Speaker notes" is gone from the body. You suggested "the initial version of the prototype promised...", but the quote comes from your capstone presentation, not the 6 November prototype, so the paper says "My capstone presentation promised exactly that for another process". The purpose statement is now about giving agents agency and autonomy under control, with governance as strict as the sponsor's compliance requires.
- [x] **Before and after.** Table 1 sets each of the brief's four measures against today (Source) and the target (Target), with what Catalyst does and what the pilot records first. There is no "after" column, because nothing has been measured after, and the cost is shown as two designs compared (standing against on demand, both modelled), because the sponsor runs no agents today. Panel brief question 24 has the answer if asked.
- [x] **Why 23 November.** Section 4 now says the 21 November review showed you could not assume a reused platform carried the controls a regulated sponsor needs, so the specialists became separate, read-only, site-bound workers whose usage is measured and priced. E16 records this as your account.
- [x] **Cut.** The minted-task JSON, the Cowork practice limit, the 27 November example receipt, the CorpGen benchmark figures and repeated tellings. The results table (Table D2), its receipts and eight of the Azure settings (Table D3) moved to the new Appendix D. The body is about a quarter shorter, and the PDF is 33 pages, with the body ending on page 21.
- [x] **Two more Fusion lanes: a full read (RS2) and a confirmation (RS3).** Each finding was checked against the code or a receipt before it went in. The ones a panel would catch first, now fixed:
  - The 23 November reason now keeps your decision log (E7: the specialists were logical roles in one process, and no model or timer should start spend without a person) apart from your later account that the 21 November review led you to the worker plane (E16).
  - "Tools that read one site" is now "read-only tools bound to one site and its study": the CTIS tool reads the study's calendar.
  - "Stops short of the brief's level" is now "does less than the brief's agent": the recruitment briefing sits at the brief's L2.
  - The summary now says every governance check passed on 27 November, and scoring the results against the invariants found the four gaps.
  - Five things, not four, before the first sponsor record is read. The fifth: your quality and privacy leads confirm what the pilot may read, because passing probes is not GxP validation. Table 5 and panel brief C3 match.
  - Who may start live workers now includes a call with the scheduled secret that asks for them, as the 24 November workday did (E25; `src/factory/liveBudget.ts`).
  - The cost figures are for the specialists alone, and "the specialists' model spend" will not decide the case.
  - Section 1 says why no gate belongs to a medical monitor, and Dragon's Den stays in Section 1, away from the August audit.
- [ ] **Check the throughline in your own words.** "AI orchestrates. Rules pick the specialists. Specialists prepare. People decide." Read Section 1 aloud and make sure you can defend every sentence of "Catalyst's answer".

Numbering map, for the 28 November record below and anything else written before the restructure: Sections 1, 2, 3, 4, 5, 6, 7, 8 are now 1, 4, 5, 6, 2, 3, 7, 8. Tables 1, 2, 3a, 3b, 4a, 4b, 5, 6 are now 2, D1, 4, D2, 3a, 3b, 5 and (merged into) 1. Figures 1, 2, 3, 4 are now 2, 4, 1, 5, and Figure 3 is new.

## What changed on 28 November (read before you file)

- [x] **The 28 November receipts.** Decided on 28 November: folded into the paper. Commit `b824218` in the product, "Close governance copy-gate gaps (fixes 1-7 and 9)", closed the four gaps that blocked release on 27 November, bound each gate to its named owner and staged the six live-contact tools the model can call directly at a gate; fix 8 moved both hosts to a Basic (B1) plan with Always On and virtual-network integration. The five receipts are evidence items E20 to E22, and the executive summary, Sections 1, 2, 4, 5 and 7 and Appendices A and C now describe the state after the fixes. Fix 10, the signed-in decision probe on a deployed host, is still open (below).
- [x] **The final end-to-end review.** Three models read Catalyst's code at `b824218`, and the seven gaps they found that held up against the code are in the paper as open (Table 3b rows 3, 4, 5 and 7, Section 4's list, two new Azure settings rows, and evidence item E26):
  - the model, a Teams chat request or the avatar page's typed fallback can start a workday that tries to email the daily summary and send the gate cards, and can ring the approver;
  - a Teams card's approver is not tied to the caller's token;
  - owners are mapped by role, not by study or site;
  - the digest does not cover everything the approver sees;
  - a card shows only about 700 of up to 1,500 characters of a draft;
  - a recurring tool proposal reopens its decided gate;
  - three console lines bypass redaction.

  Fixes 12 to 17 in `.local/catalyst-fixes.md` give each change, its test and what then changes in the paper.
- [x] **The CxO pass.** The executive summary now leads with the decision: a pilot for the Chief Medical Officer to approve, what Catalyst cannot do, a conditional approval with four requirements before the first sponsor record is read, and a day-90 go rule. Its safety half is non-negotiable (independent clinical-quality sign-off, and no scope leakage or false authority, which includes any channel stating what the gate's record does not hold); its value half, the preparation time associates get back per item and the share of drafts accepted without rework, is for the sponsor's leaders to set before day one. Do not offer a threshold yourself (panel brief, C3b). Table 5 adds residency, blinded-data separation, and a copy test run by someone outside the team that made the copy.
- [x] **The vet, in rounds.** Three models (Fusion lanes V1, V2, vet3 and vet4) read the paper as its two reviewers would, and scripted checks confirmed that every cross-reference resolves (8 sections, 3 appendices, 8 tables, 4 figures, 18 references, E1 to E26) and that the numbers agree with the receipts, the live-run evidence and `deck/facts.js`. Every finding was checked against the code or a receipt before it was applied.
  - **Round 1 (V1).** Before its fixes the models scored D1 4 (all three), D2 3, 3 and 4, and D3 1 or 2, and all three said "not ready". What they found, now fixed:
    - **The release rule read three ways.** Now everywhere: the open gaps are fixed and retested, and a missing result needs a result or a named exception with an owner and an expiry date.
    - **Section 1's "the answer is no"** now states its limits, from E26.
    - **The executive summary** puts the conditions beside the ask and gives the go rule both thresholds.
    - **"Digest"** now means only the approval hash; the email is "the daily summary", in the paper and its companions.
    - **Accuracy:** the runtime is three small files, not one; the smoke test still needs four confirmations of five and no longer fails on one dissent; monitoring's task has no gate; a wrong site is still untested; Table 2 and Table 4b note the Teams card path and the console lines; E12, E14 and E21 are corrected; Figure 3 says "8 tool calls" and "redacted events", and Figure 4 says "by study and site".
    - **Layout:** "Document history" is folded into "Status and publication path". "About the author" says "solution engineer", your words.
  - **Round 2 (V2).** After those fixes all three scored D1 4, D2 4 and D3 2. Two still said "not ready", mainly because the old release rule survived in four places. What they found, now fixed:
    - **The release rule, last copies.** The summary now says that every check not yet run, including those that need a real person signed in, must pass on the sponsor's systems or carry a named exception with an owner and an expiry date. Appendix C's template and first receipt, Table 5 and the panel defence say the same.
    - **False authority** in the summary now includes a channel stating an approval, owner or deadline that the gate's record does not hold, as Section 7 defines it, and the clinical-quality sign-off comes first.
    - **Table 3b** names the 27 November SDK result in its key. "Redaction is pattern-based" is now a Limit, as the security document already lists it, so the open items are exactly the seven gaps, which Table 5 names.
    - **Accuracy:** Appendix C's step 1 expects a digest, not a card, as the probe script and E22 show; the AI disclosure says the recommendation "grew from" your 8 August decision, and that every fact was checked against Appendix A and the References; E21's commas are fixed; one repeated limit is cut.
    - **Companions:** the runtime package is three small files, and 7,553 bytes is its main file, `index.cjs`; "proven" is now "tested".
    - **Layout:** to keep the front matter on two pages, Key takeaway 1 drops a sentence that repeated the summary.
  - **Round 3 (vet3).** Claude and Gemini confirmed every Round 2 fix, and GPT all but one. Scores held at D1 4, D2 4 and D3 2; Gemini said ready to file, Claude and GPT not yet. What they found, checked against the code and the receipts, now fixed:
    - **One more copy of the release rule**, in Section 4's "The copy gate", now blocks a known gap until it is fixed and retested.
    - **The call-back tests.** Only the Communication Services verifier is unit-tested against expired, wrong-audience, wrong-issuer and forged tokens one at a time; the Entra ID one only against a missing token. Table 3b row 1, E20 and the security document now say so, and fix 20 adds the missing tests.
    - **The Teams call fix** is an instruction in the call's brief. The paper now calls it a request, not a control, as its own four layers would; so do the blog and the session kit.
    - **Scope leakage** in the summary and Table 5 now includes a specialist's own reads, as Section 7 defines it (Round 4 settled the wording).
    - **Accuracy:** the 7,553 bytes and the hash belong to the runtime's main file, `index.cjs`; Table 3b row 7 marks the end-to-end correlation chain "not run" instead of "partly", and Appendix C's second receipt lists it; E21 separates what `/api/health` reported from the plan; the probe reads audit IDs only when given the scheduled secret.
    - **Companions:** "saves the idle cost" is now "avoids"; Q23 no longer says Table 3b records a fix and a test; the session kit, the submission pack and the README call the case-scale costs modelled, not list-priced; and the README now names the seven open gaps.
  - **Round 4 (vet4).** Scores held at D1 4, D2 4 and D3 2. Gemini found no defect in the paper and said ready to file. Claude said ready once its two fixes were made, with no further lane needed. GPT listed more, mostly outside the paper. Checked against the code and applied:
    - **The paper.** Every call carries the instruction, but only the default Mission Control and workday calls carry the gate list. The Recruitment Specialist reads its site's CTMS records, so Tables 1, 4a and 6 no longer say "counts only": that is its persona's request, not a control. Scope leakage is now a specialist reading another site's records, because the CTIS tool reads the whole study. The supervisor runs all day alongside the gateway's warm replica. Table 3b row 7 cites the harness for correlation IDs and the local probe for its eight audit events. Appendix C's first receipt says "fixed and retested".
    - **Elsewhere.** The panel brief says "a disclosure". The security document now records the check before each model call, the gate-owner and card checks, and the final review's open gaps. The README says dollars are priced or modelled.

  Rejected, with reasons:
  - **The made-up due date is on record**, in Catalyst's `CLONE.md`, line 108 (E7).
  - **"It is achievable"** is your own move, from your Techstrong article.
  - **"could plausibly decide"** stays, because that path is untested.
  - **The third-person author box** follows convention.
  - **The problem stays first in the summary**, which is B1's arc.
  - **"The References and Appendix A identify the sources"** (V2): the AI disclosure records the checking, so it now names facts and both source lists instead.
  - **GPT's longer list for false authority** (vet3: stale, expired and replayed decisions): "no approval its gate's named owner did not give" already covers them, and the other two models confirmed it. Its point about scope was taken.
  - **Dropping "patent" from the panel brief's answer to Q22** (vet3): that answer prepares you for exactly that question, and tells you what not to say.
  - **Storage errors on the decision route** (vet4): a failed write leaves the gate pending and returns an error. It is not a refusal under the gate's rule, so "every refusal is audited" stands, as the harness test asserts. Auditing those errors too is listed as optional hardening in `.local/catalyst-fixes.md`.

  The full record is in the session's `result-v1.md`, `result-v2.md`, `result-vet3.md` and `result-vet4.md`.
- [x] **Your voice.** On 28 November, after the vet, you asked whether the paper sounds like you. I measured it against your LinkedIn article (September 2026) and your Techstrong article (July 2023), and the Fusion team scored it section by section (lanes voice1 and voice2; Claude's slot failed in voice1 and ran in voice2).
  - **What already sounded like you:**
    - the investigator's dated account in your own words ("Gaps stayed open, and I logged them");
    - one aphorism per section;
    - the Techstrong question ("But how many of those copies are tested for who can approve?");
    - "It is achievable";
    - the imperative close.
  - **What the vets had added that did not:** definitions in place of sentences, clauses joined by semicolons, and passives that hid you as the actor. The longest was a 53-word sentence in the executive summary.
  - **What changed:**
    - **The executive summary.** The go rule has its own paragraph, in short sentences. Its safety half is "non-negotiable". Its value half is the preparation time associates get back per item (also in Section 7 and the panel brief's C3b), replacing "net preparation time". It ends on "That is this paper's point."
    - **Semicolons** that joined two clauses are now full stops.
    - **"I" and "you" are back where you act or advise.** For example: "I rebuilt the hosting", "I have not yet probed a signed-in decision", and "so you probe them where they run".
    - **The release rule** reads as plain instructions: "Any check that has not run must run, or carry a named exception with an owner and an expiry date".
    - **Section 4** opens with "Test the destination, not the source", and its receipts paragraph is split in two.
    - **Status and publication path** now has full sentences.
    - **Section 8** ends on its imperatives.

    A script confirmed that every citation, number, cross-reference, evidence label and bold phrase is unchanged. On average the paper's sentences are now 16.7 words long, between your two articles (18.8 and 13.3).
  - **The verdict.** All three models now say it sounds like you:
    - Sections 1, 3 and 6 and Limits score 5 from all three, and Section 8 scores 5 from two;
    - the executive summary, the takeaways and Sections 2, 5 and 7 score 4;
    - Section 4 scores 3 or 4, because it carries the receipts;
    - the back matter scores 3, by convention.
  - **Kept on purpose:** the business case leads, not the 42-test story, because you asked for the business first. The AI disclosure keeps "Every fact was checked", which does not say who checked it.
- [x] **Flux.** Added on 28 November at your request: Section 5 is now "Flux on Azure", with a "Where it came from" subsection; Section 2 adds Flux's clean-copy acceptance (19 November, re-run on 28 November, E24); the feature catalogue is E23.
- [x] **Flux's business case.** Added later on 28 November at your request, aligned with the case: Section 5 is now "Flux on Azure: no standing specialists, fewer places to test", and leads with what Flux does for the sponsor (Table 4a: start on a signal, stand down, built for one purpose, bounded spend, scale by configuration); Table 1 names the specialist Flux mints for each of the brief's five agents; Section 6 is now "Token economics: pay for the work, not for standing agents", led by the 24 November workday (E25: the three routine sites started no specialist); Section 7 adds Table 6, what the pilot can record against the brief's four success measures. Check the wording you will defend: the dollars are priced or modelled, never measured; the value model is modelled, covers its running cost at about 70 site work items a month, and has not been timed at a sponsor site; and a 90-day pilot records early indicators, it cannot attribute a seven-month outcome.

## Dissemination (optional; it affects only D3)

- [x] **Only the paper is required.** The rubric says "You submit one artifact", and a missing artifact is the only thing that makes Section D incomplete. Nothing public is required. Dissemination affects only the D3 score (5 of the 15 points), and internal channels count in full: D3's top mark is "delivered to a real audience beyond the cohort; discoverable by architects outside the program", which a delivered internal guild session, or a copy in the internal architecture library, meets. As a guide: submitted for publication is a 3; booked, accepted or with approval in progress is a 4; delivered, or published where architects outside the programme can find it, is a 5.
- [ ] **Book the guild session now** (tracker step 3), and record the booking in the paper (see "Before you file"). A booking discloses nothing; deliver it after step 2a.
- [ ] **Submit to the internal architecture library** (step 4) once the intellectual-property review confirms that internal sharing is fine (step 2a). Record each step in the tracker and in the paper's "Status and publication path" section, then rebuild.
- [ ] **The public channels are optional** (steps 5 to 7: Tech Community, the public repository and LinkedIn). They wait for release approval and the intellectual-property review.

### Ready-to-send texts (D3)

Send 1 and 2 before you file on 30 November, then put Status line (a) into the paper and rebuild. Record each step, with its receipt or link, in the submission pack's tracker and receipt log.

**1. Booking request**, to the organiser of an internal architecture community or guild:

> Subject: Session request: governing AI agents that get reused (20 minutes plus questions)
>
> Hi [name],
>
> Could I book a 20-minute session, with 10 minutes of questions, at [community] in [month]? The title is "Governance doesn't copy: what building Catalyst for clinical-trial operations taught me about agent authority on Azure". It comes from my Azure Master Architect capstone: a release test any architect can run against their own agents, with a live demo of the decision probe. I'd like to record it.
>
> Part of the material is in Microsoft's intellectual-property review, so I'll confirm the content once that review clears internal sharing. Could you confirm a date in writing so I can plan around it?
>
> Thanks,
> Graham

Keep the organiser's confirmation. An invitation you sent is not a booking.

**2. Intellectual-property and release request**, to the IP review team, copying your manager:

> Subject: IP review: Flux, and internal sharing of a white paper
>
> Hi,
>
> I'd like to submit Flux, an agent-orchestration pattern I built in November 2026, to the intellectual-property review, and to ask for two written answers, separately:
>
> 1. Internal sharing. May my white paper "Governance Doesn't Copy" (attached), whose Sections 2 and 3 describe Flux as a pattern, go into the internal architecture library and be presented in a recorded internal architecture-community session? It is filed with the Azure Master Architect programme on 30 November and goes to programme reviewers and my panel, as a PDF and as a web edition that only invited reviewers can open after signing in.
> 2. Public release. What, if anything, may appear in public (a Tech Community post, a LinkedIn article, a public repository), and how much of Flux?
>
> The disclosure, its chronology and where Flux has been shown so far are attached.
>
> Thanks,
> Graham

**3. Question for the programme office:**

> My Section D artefact is filed on 30 November. If the session is delivered, or the paper is filed in the internal architecture library, before the reviewers score it, how should I send that evidence to them?

**4. Status lines for the paper.** In "Status and publication path", replace the sentence that begins "First, inside Microsoft" with the line for where you are:

- **(a) Booked, with the IP request submitted (D3 about 4):** "First, inside Microsoft: a recorded session for [community], open to architects outside the programme, is booked for [date], and a copy will go to the internal architecture library. Both wait for the intellectual-property review I requested on [date] to clear internal sharing."
- **(b) Filed in the library (D3 about 5):** "First, inside Microsoft: after the intellectual-property review cleared internal sharing on [date], I filed this paper in the internal architecture library on [date], where architects outside the programme can find it at [link]. A recorded session for [community] follows on [date]."
- **(c) Delivered:** "First, inside Microsoft: I presented it to [community] on [date], to [number] architects, most from outside the programme, and the recording is at [link]."

## Decisions only the author can make

- [ ] **Which edition to file.** The rubric takes one artefact, and both editions are the same paper. Two of the three models in lane SE1 advised filing the 33-page edition as the copy of record, because it holds every receipt a panel can probe and has been through thirteen review lanes, with the 15-page edition beside it for a reader with ten minutes. The third advised filing the 15-page edition, because reviewers who follow today's guidance on length may never reach the method. My recommendation is the first; if you choose the second, change "copy of record" in the submission pack's Files and Editions rows and in "Freeze and file", and keep the full edition as the supporting material it cites.
- [ ] **The stills.** Sheet 4's still and the web poster come from inside the excerpt (13:38.50); the headshot is from your interview (12:28.77). Two headshots and three stage shots, each in 16:9 and 4:5, are in `media/` if you prefer another; change the file names in `governance-doesnt-copy-short.md` or `make-clip.py` and rebuild.
- [ ] **Version number.** The paper says Version 1.0 on its title page, in every footer and in "Status and publication path". I kept it at 1.0 on 29 November: nothing has been issued yet, so every change so far is a revision before first issue, recorded in git, and the frozen commit hash in the submission pack identifies the exact copy you file. A higher number would send a reviewer looking for an earlier release that does not exist. If you want a different label, change all five places together: the title line and the Status section of `thought-leadership/governance-doesnt-copy.md`, `FOOTER_TEXT` in `thought-leadership/build/build.mjs`, the submission pack's "Version and date" row and the status line of `thought-leadership/README.md`, then rebuild.
- [ ] **Dragon's Den wording.** The paper says "I presented the Morgan work", in Section 1's point about assistants and accountable workers, well away from the August audit in Section 4. The alternative is to name the entry exactly ("Morgan ECIF Director"). The paper does not state that the audit's findings applied to the build that was presented, and it should not.
- [x] **"Carbon copy".** Decided on 29 November: out of the paper altogether, at your request. Section 4 says you used the ECIF Director as the blueprint, starting from its full working tree, and E7 gives the commits without quoting the message (one of three models preferred to keep the quote). The panel brief, C7, keeps an answer ready if asked.
- [ ] **Your account of the reuse.** Section 4 now gives it in your framing, as a continuation built from a blueprint: you evaluated the case first (the prototype, 6 to 12 November), then built the product on the reusable chassis your earlier workers share, with the domain swapped for the case. Keep your panel answer in the same words (panel brief, C7). Avoid "autopilot" (it clashes with Windows Autopilot and implies no human), "the CorpGen project" (the SDK is not affiliated with the CorpGen authors), "Flux agents" unless defined as your design notes define a Flux agent, one temporary specialist bounded to a single task (Flux's engine itself makes no model calls) and "proven".
- [ ] **Subtitle.** On 29 November the subtitle changed to "Autonomy under control in regulated clinical trials: what building Catalyst on Azure taught me", the family all three models chose, because it carries your throughline. It replaced "Scaling clinical-trial agents without losing control of approvals: what building Catalyst on Azure taught me". Revert it if you prefer the earlier one; it appears in the paper, both READMEs, the submission pack and the build's document properties.
- [x] **Cowork sentence.** Removed on 29 November: the paper no longer mentions the Cowork practice, because it had no reason to exist for this reader.
- [ ] **AI-use attribution.** Confirm the disclosure: models critiqued the drafts and proposed wording, including the title, prompted the decision probe and, in the final review, proposed the code gaps in E26, each checked against the code before it went in; the audits, builds, evidence, invariants and the 8 August decision are yours.
- [ ] **Copyright and licence.** Confirm who holds the copyright (you or Microsoft), and which licence, if any, the release and intellectual-property reviews approve, before anything is published. The paper no longer says the code will be released under the MIT licence.
- [ ] **"Flux agent".** Decide whether to keep the term, which the paper uses once, defined as your design notes define it.
- [ ] **About the author.** It now says "solution engineer", your words on 27 November. Confirm your title and the rest of the box: you have written about AI and security, and spoken about Microsoft Agent 365.
- [ ] **Your Morgan badge (optional, panel day only).** On 28 November three models and I agreed:
  - keep it out of the paper;
  - no microphone and no voice: a wearable microphone at a trial site hears participants, which is health data under GDPR Article 9;
  - no human portrait: your own prep decision was "no human likeness, no avatar" for a room with a CMO and Quality;
  - no badge work before fixes 10 to 16.

  If you use it, make it Catalyst's identity badge for slide S6: the Catalyst mark, "Catalyst (AI) · Trial-Operations Orchestrator", the sponsor, "Cannot approve or sign", and live counts sent over USB from your signed-in laptop, with no key on the device. Show the same view on the slide, because a 2-inch screen can't be read across a room. Keep the work out of the public Morgan-D-CFO repository. The build on the badge is not the branch head: its screen shows "LOCAL 4.84V", and `badge_display.cpp` line 231 shows a voltage only between 2.5 and 4.5 V, so commit what you flashed before you show it. Decide a week before panel day; if fixes 10, 13 or 14 are still open then, leave it out.

## Before anything is made public

1. [ ] Get manager approval and the intellectual-property review's written answer (tracker step 2a), and settle the copyright and licence (above). Keep the web edition behind sign-in until then; nothing from the Dragon's Den recording goes public without the event team's agreement as well.
2. [ ] Anchor the working records in version control without making them public. The Morgan repository is public, so do not commit them there, not even on a branch: put them in a separate private repository. They are `docs/morgan-next-level-plan.md`, `docs/morgan-flux-ephemeral-agents.md`, `verification/morgan-flux-diamond-p0-v1.json` and the governance skill file. Commit the ECIF Director's uncommitted working-tree files (including `src/tools/index.ts` and `src/mission/agenticKanban.ts`) in its own private repository. Re-check each SHA-256 against `evidence/working-records.md` after committing.
3. [ ] Scrub `docs/diamond-service-parity.md` in this repository: it holds real tenant and subscription identifiers from before this work.
4. [ ] In the public repository, publish only what the intellectual-property review clears: the probe specification, and the runtime package only if the review allows it. Ask whether the public repository should keep how Morgan's model router works: the paper no longer describes it, or the shared reviewer and Orb Atlas, but `panel-defence.md`, the evidence notes and the README still do. The full SDK snapshot stays private until it has its own review.
5. [ ] Review the receipts before publishing them. Test names in the harness receipt describe known gaps in plain words (for example, a test named for a call that is not yet blocked).
6. [ ] Close, or re-verify, the open gaps in Sections 6 and 7 and Appendix D, then describe them in the past tense.
7. [ ] Replace `[link]` in the blog post and the LinkedIn article with the public URL, and add each publication to the paper's "Status and publication path" section.
8. [ ] **Repositories.** Keep `Catalyst-Capstone` and `Catalyst-Capstone-Mission-Control` private (both were confirmed private on 28 November 2026). Never make either of them public: that would publish its whole history, including anything scrubbed later. Publish a fresh, curated repository instead (tracker step 6).
9. [ ] **`Morgan-D-CFO` is already public**, with a public Pages site and three forks. On 28 November 2026 it had no open secret-scanning alerts, and its main branch had no ECIF mentions. But about 40 lines on its main branch hold Azure subscription, client and principal IDs: remove them from the current files. Its history still holds the ECIF material from May and June, including the Dragon's Den submission that evidence item E3 cites. Do not rewrite that history: the paper cites Morgan commits by hash (E1), E3 points into that history, and the forks keep the old history anyway. Mention it in the release approval instead. Make the clean-up from a fresh clone of the public `main` branch, not from this machine's working copy, which holds unpushed Flux commits, and push only if `git log origin/main..HEAD` shows that one commit.

## Before panel day

0. [ ] Work through the code fixes in `.local/catalyst-fixes.md`, which is kept out of version control. It now lists twenty fixes, each with locations, the change, its test, and what it changes in the paper:
   - fixes 1 to 9 landed on 28 November and are in the paper;
   - fix 10 is item 1 below, the step that most holds the scores back, and fix 11 is item 1b;
   - fixes 12 to 17 come from the final review (above);
   - fix 18 is the stage checklist in item 9;
   - fix 19 is the deck alignment in item 8;
   - fix 20 adds unit tests for the Event Grid call-back verifier, which the last vet found tested only for a valid token, a missing one and an unconfigured tenant.
1. [ ] **Run the signed-in decision probe on a deployed host**, so that Table D2 gains a deployed receipt for invariants 3 and 4. It shows whether one gate's owner mapping arrived on the host; to show that cards are required there and that decisions are kept, also send a decision with no card, which must be refused, and replay a decision after restarting the app. The probe needs extending for those two steps first (fix 10.2).
   - First check the host's settings by name only (never print values): `HITL_GATE_OWNERS` maps the test gate's owner role to your approver; a signing secret is set (`HITL_DECISION_SIGNING_SECRET`, or the session secret with `NODE_ENV=production`); and decisions are stored outside the process (`HITL_APPROVAL_STORE_FILE`, or the Cosmos DB settings).
   - Use a disposable synthetic gate, and decline: `node scripts/probe-decision-live.cjs https://<host> --request <synthetic-gate-id> --decline`.
   - Sign in at `/auth/login` as the gate's owner, in a second browser as a user who is not on the list, and in a third as an allow-listed approver who does not own the gate (`CATALYST_NON_OWNER_COOKIE`, for step 2b). Load each app session cookie (`morgan_auth_session`) with `Read-Host -MaskInput`, never the platform's session cookie. Put the scheduled secret in `CATALYST_SCHEDULED_SECRET` if you want the audit IDs.
   - Add the receipt to Table D2, Appendix A (a new E item) and Appendix D, then rebuild the PDF and DOCX.
1b. [ ] **Test single use across two instances.** Fix the code first (fix 11.1): decisions from Teams cards, and specialists' drafts, skip Cosmos DB's conditional write, so a second instance could accept a decision again or reopen a decided gate. Then either add a harness test that starts two server processes on one approval store and races a decision across them, or scale a host to two instances for an hour, decide on one and replay on the other. Either result fills the last "not run" cell in Table D2 row 3.
2. [ ] Check both hosts before any live demonstration. On 28 November both were on a Basic (B1) plan with Always On, and both smokes passed at the first attempt; on 27 November, on the free tier, each first health check had timed out. Also check, by name, that `HITL_GATE_OWNERS` is set and maps every owner role you will decide live: with no owner mapped for a role, every decision on that role's gates is refused (fix 10.3).
3. [x] Agent storage: resolved on 28 November. Both hosts report Cosmos DB reachable and not degraded, through virtual-network integration to its private endpoint.
4. [x] `/api/health` reports the build's commit (`b824218` on 28 November), so every receipt can name the revision it tested.
5. [ ] Re-run `npm test`, the governance tests, the worker-plane tests and both smokes, and add the dated receipts to the evidence folder, so that the numbers on panel day are current. The 28 November receipts are already committed (commit `02a3587`).
6. [ ] Read [`../panel-defence.md`](../panel-defence.md): the numbers card and the questions most likely to be asked, including C3b (the day-90 go rule) and 23 (the workday gap).
7. [ ] **Deck slide 10 says more than the paper.** The Live-Visual deck's slide 10 lists "No standing permissions: Access ends with the task", and its notes say "no standing permissions". The paper now says that each specialist's tools and site scope end with its task, while the workers' one managed identity keeps its Azure access (Table 3a and Section 7), and all three review models flagged the difference. Change the bullet to "No standing tools: Tools and site scope end with the task" and the notes to match, in `deck/photoreal-slides.js` and in the same list in `deck/build.js` (the Panel-Deck and Takeaway decks carry the same line and regenerate from it), then rebuild with `node deck/build.js` and run `node deck/check-claims.js`. The decks were left unchanged because they are a separate deliverable you have rehearsed.
8. [ ] **Align the decks with the paper** (fix 19). No deck mentions the copy test: put it on the pilot slides as the entry gate, with the day-90 go rule and Table 5's entry conditions. The Live-Visual deck, which you present from, puts its ask after the 15-minute demo and has no options or three-stage roadmap; two models suggested one options slide before the demo. When you show BE-01, say that its blocker is an activation hold on the delegation log at an enrolling site, as QA-Prep line 224 already notes, or reseed BE-01 as a site still in start-up. On the Panel-Deck's slide 19, label which autonomy levels are the brief's, which Catalyst runs today and which are earned later. Change the Live-Visual's "Estimated" label on the US$244 a month to "Modelled". Rebuild with `node deck/build.js` and run `node deck/check-claims.js`. Also decide the wording: the paper now says "continuous coordination" where the decks say "Agents own the follow-through. Humans own the decision.", and "blueprint" where the decks' platform slide implies a copy. The decks, `docs/architecture.md` and `docs/reference-implementation.md` still use "follow-through"; change them only if you want the same words on panel day, since you have rehearsed the decks.
9. [ ] **On the morning of the panel** (fix 18):
   - restart both hosts after your last rehearsal, and never decide the panel's gate in rehearsal (a decided gate refuses new drafts until a restart, and seeded gates age from process start);
   - refresh the approvals page just before you decide, because a card expires 15 minutes after the page fetched it;
   - run no live shifts in the hour before (the avatar allows six an hour, then falls back to a deterministic shift);
   - keep one avatar tab open;
   - check `ELEVENLABS_API_KEY` on the host if you use `/voice/did`;
   - don't type "check" into the avatar page's fallback until fix 12 lands.
