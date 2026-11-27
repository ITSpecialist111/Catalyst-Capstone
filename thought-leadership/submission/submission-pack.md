# Section D submission pack: *Governance Doesn't Copy*

## Cover note

| | |
|---|---|
| **Artifact** | *Governance Doesn't Copy: Keeping agent authority intact when digital workers are forked, generated and cloned on Azure* |
| **Format** | White paper / architecture guidance (Section D accepted format) |
| **Author** | Graham Hosking, Azure Master Architect Program, FY27 cohort |
| **Version and date** | 1.0, 30 November 2026 |
| **Length** | About 4,800 words of prose in the body (sections 1 to 8), plus about 2,000 words in its tables; about 9,500 words in total with front matter, references and three appendices; three figures; 22 pages as PDF |
| **Files** | [`../governance-doesnt-copy.md`](../governance-doesnt-copy.md) (source), [`../governance-doesnt-copy.pdf`](../governance-doesnt-copy.pdf) and [`../governance-doesnt-copy.docx`](../governance-doesnt-copy.docx), built by [`../build/`](../build) |
| **Supporting material** | Evidence notes and receipts in [`../evidence/`](../evidence); the CorpGen SDK snapshot ([`../../corpgen-sdk/`](../../corpgen-sdk)); the capstone reference build in this repository |
| **Frozen version** | Record the commit hash of this repository at submission: `__________` |

**Summary.** Microsoft Research's CorpGen paper (February 2026) defined the capability architecture of digital employees; it did not define who such a worker may act for, or who answers for what it does. The author built four related digital workers between March and November 2026: a digital CFO, an agent factory, a fork for an internal funding process, and the Catalyst capstone. Each time the work was copied, by fork, by generator or by clone, the features arrived and the authority controls did not. The paper explains why: controls are negative space, and post-copy checks test what should happen. It then specifies a copy test, seven invariants each with a safety probe and a liveness probe, run against the destination before release. Finally, it describes an Azure pattern that makes the test small enough to run on every copy, with measured usage and list-priced costs.

**How it meets the format.** The paper runs to about 4,800 words of structured prose in the body, with the specifics carried in its tables. It is sourced through 16 external references (research, Microsoft Learn, standards and regulation) and an 18-item evidence register with commits, test receipts and SHA-256 hashes. It is reusable beyond the originating engagement: Table 3, the copy gate, Appendix B and Appendix C are written for any team that copies agents.

## Ownership of insight, evidence and recommendation

- **Insight.** The paper's insight is that authority controls fail to propagate on copy paths because they are defined by what must not happen, and that in the November copies the only enforced authority that arrived intact was a small versioned package that travelled whole, with its tests, into the new build. This comes from the author's own audit of his estate on 8 August 2026 and from his clone of Catalyst in November 2026.
- **Engagement evidence.** All of the evidence comes from the author's own builds, commits, audits and test runs, and from his presentation of Morgan ECIF Director at an internal Dragon's Den judged by EMEA leadership, where it was one of three finalists. No customer data or customer engagement is claimed.
- **Recommendation.** The recommendation, to make release conditional on the destination passing the seven-invariant copy test and to keep authority in three places, is the author's own.

## AI-use disclosure

AI tools assisted with research, drafting, figure layout and checking. A three-model review (Anthropic Claude Opus 5.5, OpenAI GPT-6.2 Astra and Google Gemini 4 Carbon, run through a multi-model review harness) critiqued the thesis and the draft against the Section D descriptors. The author directed the work, chose the thesis, supplied and confirmed the engagement evidence, and reviewed every claim against the sources listed in Appendix A.

## Data and confidentiality

- Catalyst uses a fictional sponsor and synthetic records. The ECIF Director ran in a demonstration tenant on deterministic demonstration data. Morgan's finance figures are deterministic demonstration fixtures; its first Flux task read resource inventory and cost data from the author's own Azure tenant. No customer, partner, patient or funding data is used or disclosed.
- No tenant, subscription or application identifiers appear in the paper, and the deployed host's name is withheld from the receipts. The SDK snapshot was scanned and redacted (see [`../../corpgen-sdk/PROVENANCE.md`](../../corpgen-sdk/PROVENANCE.md)).
- The paper names no internal Microsoft tools or process details beyond "an internal funding process".

## Dissemination tracker (D3)

D3 scores real publication and reach, so this table records only what has actually happened. Fill in the links, dates and reach as each step lands. Do not mark a step done until it is.

| Step | Channel | What to do | Evidence to record | Status |
|---|---|---|---|---|
| 1 | Programme | Submit the white paper (one artifact) by the deadline | Submission receipt, date, frozen commit | Planned for 30 Nov 2026 |
| 2 | Sign-off | Get manager approval for public release and confirm who holds the copyright, through the open-source release process if required | Approval email or record | To do |
| 3 | Curated public GitHub repository | Publish the paper, figures, evidence notes, the MIT-licensed runtime and the probe specification | Repository URL, first-publish date | To do after step 2 |
| 4 | LinkedIn | Publish [`../dissemination/linkedin-article.md`](../dissemination/linkedin-article.md), linking the repository | URL, date, reactions and comments from architects outside the programme | To do after step 3 |
| 5 | Tech Community | Submit [`../dissemination/tech-community-blog.md`](../dissemination/tech-community-blog.md) to the Azure Architecture Blog (or the Microsoft Foundry Blog) | Submission receipt, then the publication URL and date | To do after step 2 |
| 6 | Internal architecture community or guild | Deliver [`../dissemination/guild-session-kit.md`](../dissemination/guild-session-kit.md), recorded | Date, audience, attendance, recording link, questions asked | Book within 4 weeks |
| 7 | Practitioner trial | Ask two architects outside the programme to run the seven probes against one of their own agents | Names (with permission), what they found | Within 4 weeks |

## Before anything is made public

1. Get manager approval (step 2) and settle who holds the copyright: the author or Microsoft.
2. Commit the author's untracked working records to a private branch of the Morgan repository, so that the hashes in Appendix A are anchored in version control: `docs/morgan-next-level-plan.md`, `docs/morgan-flux-ephemeral-agents.md`, `verification/morgan-flux-diamond-p0-v1.json` and the governance skill file (`…/skills/corpgen-governance/SKILL.md`).
3. In the public repository, publish the runtime package and the probe specification only. The full SDK snapshot stays in the private capstone repository until it has its own review.
4. Close, or re-verify, the open gaps that Section 7 describes generically (a few model-callable actions and two call-back routes not yet behind the same controls), then describe them in the past tense.
5. Replace `[link]` in the blog post and the LinkedIn article with the public URL.
6. Add each publication to the paper's document history with its date and link.

## Before panel day

1. **Run the signed-in decision probe on the deployed host.** It is the one receipt both reviewers in the multi-model check said would lift D1 to a 5. Sign in to Mission Control as the allow-listed approver (the demonstration tenant's MOD Administrator), and in a second browser as another demonstration user who is not on the list. Copy each session cookie (`morgan_auth_session`, or `AppServiceAuthSession` if you signed in through `/.auth/login/aad`) into `CATALYST_APPROVER_COOKIE` and `CATALYST_VISITOR_COOKIE`, put the scheduled secret in `CATALYST_SCHEDULED_SECRET` if you want the audit IDs, make sure a synthetic gate is pending, then run `node scripts/probe-decision-live.cjs https://<host> --decline`. It writes a receipt to `evidence/`. Add it to Table 3 (the D surface for invariants 3 and 4), Appendix A and Appendix C, then rebuild the PDF and DOCX.
2. Warm the deployed host before any live demonstration: it runs on a free-tier plan, and on 27 November the first health check timed out and the second took 26.5 seconds while it started from cold.
3. Check agent storage on the deployed host. On 27 November its health check reported agent storage as degraded: access to Cosmos DB was blocked (HTTP 403), which usually means the Cosmos DB network firewall.
4. Consider making `/api/health` report the build's commit, so that every receipt can name the revision it tested.
5. Re-run `npm test`, the governance tests and the no-credential smoke, and add the receipts to the evidence folder, so the numbers on panel day are current.
6. Read [`../panel-defence.md`](../panel-defence.md): the numbers card and the questions most likely to be asked.

## Receipt log

| Date | Event | Link or reference |
|---|---|---|
| | | |
