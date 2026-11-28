# Section D submission pack: *Governance Doesn't Copy*

## Cover note

| | |
|---|---|
| **Artifact** | *Governance Doesn't Copy: Scaling clinical-trial agents without losing control of approvals: what building Catalyst on Azure taught me* |
| **Format** | White paper / architecture guidance (Section D accepted format) |
| **Author** | Graham Hosking, Azure Master Architect Program, FY27 cohort |
| **Version and date** | 1.0, 30 November 2026 |
| **Length** | An executive summary of about 540 words; about 9,700 words of prose in the body (sections 1 to 8), plus about 3,600 words in its tables; about 19,300 words in total with front matter, references and three appendices; four figures; 32 pages as PDF |
| **Files** | [`../governance-doesnt-copy.pdf`](../governance-doesnt-copy.pdf) is the copy of record. [`../governance-doesnt-copy.docx`](../governance-doesnt-copy.docx) is built from the same source, [`../governance-doesnt-copy.md`](../governance-doesnt-copy.md), by [`../build/`](../build) |
| **Supporting material** | Evidence notes and receipts in [`../evidence/`](../evidence); the CorpGen SDK snapshot ([`../../corpgen-sdk/`](../../corpgen-sdk)); the decision probe ([`../../scripts/probe-decision-live.cjs`](../../scripts/probe-decision-live.cjs)); the capstone reference build in this repository |
| **Frozen version** | Record the commit hash of this repository at submission: `__________` |

**Summary.** Case Study 7 describes a Belgian sponsor that runs 120 trials across 900 sites in five countries, where each month removed from a Phase III programme is worth EUR 20–40 million; its Head of Clinical Development sponsors the work and its Chief Medical Officer holds approval authority. The brief asks for trial-operations agents: a study-level supervisor per protocol, site agents with delegated scopes, and approval gates held by data managers and medical monitors. That orchestration multiplies the agent, so the sponsor's rollout is a series of copies. Catalyst, the author's capstone answer, continues a line of digital workers he began with Morgan: after evaluating the case with a fresh prototype, he built the product on that line's reusable chassis, copying the Mission Control of Morgan ECIF Director, an earlier digital worker, keeping its platform, and replacing its domain and engine with ones built for the case. The engine is Flux, a pattern he built in November, which pays for the work rather than for standing agents: it starts a specialist built for one task only where a site's signals call for one, and on one synthetic workday the three routine sites started none. On the day the copy was recorded as verified, with 42 tests passing, anyone signed in to the demonstration tenant could approve; the next day the author found nine governance defects in it, six already in the source and three from code he wrote while rebuilding it. Tracing the chassis back through a fork and an agent factory, the paper finds the same pattern on every copy: the features arrived, and the authority controls arrived only where the source already held them, because we write tests for the controls we can see. It specifies a copy test, seven invariants each with a safety probe and a liveness probe, run against the destination build on its host before release. It describes Flux, the Azure pattern that keeps the test small and ties the bill to the work, whose runtime was the one part tested as a copy before Catalyst took it, with measured usage and list-priced costs at the case's scale. And it recommends the copy test as a necessary exit criterion for the capstone's Belgian shadow pilot and each stage after it, alongside its clinical-quality sign-off, and for every build, host and study, with what the pilot should record against the brief's four success measures. It says plainly that Catalyst does not yet pass every cell: the four gaps that blocked release on 27 November were fixed and retested the next day, and the signed-in probe on a deployed host is still to run.

**How it meets the format.** The paper is structured prose with the specifics carried in its tables. It is sourced through 18 external references (research, Microsoft Learn, standards and regulation) and a 25-item evidence register with commits, test receipts and SHA-256 hashes. It is reusable beyond the originating engagement: Table 3a, the copy gate, Table 5, Appendix B and Appendix C are written for any team that copies agents or rolls them out to new hosts, organisations and people.

**Why this format.** The contribution is a finding and a release test, not a component: a copy carries its source's gaps as faithfully as its safeguards, and the seven-invariant copy test lets another architect check their own agents on their own hosts. That is an argument, its evidence and a method, which a white paper carries. The code that produced the evidence is part of the capstone, which the panel assesses separately, with its documentation scored in B6, so it is cited here as evidence and not submitted as the artifact.

**One artifact.** The submission is the paper alone. The blog post, the session kit, the LinkedIn article and the planned public repository are channels for it, listed in the dissemination tracker below. None is attached or submitted as a second artifact.

**Publication path.** The paper's "Status and publication path" section names it. Inside Microsoft, where no public release is needed: a recorded session for an internal architecture community, and a copy submitted to the internal architecture library. In public, after release approval and intellectual-property review: a companion post for the Azure Architecture Blog on Microsoft Tech Community, and a LinkedIn article. The tracker below records what has actually happened.

## Ownership of insight, evidence and recommendation

- **Insight.** A hand copy carries whatever its source held on the day it was taken, safeguards and gaps alike, and a generator carries only what its templates emit. The tests written for a copy check the controls that can be seen in it, so a control that never arrived fails nothing. Every copy therefore has to be tested against a fixed list of what must hold, as built, on its own host, in both directions. The author first stated the core of this in his working record on 8 August 2026, after auditing his estate: the governance layer was "the one thing that does not replicate". His clone of Catalyst's chassis in November, and his check on 27 November of where each of the clone's nine defects came from (six inherited, three new), refined it into the claim the paper makes. Flux, the pattern he built in November, supplies the positive case: its runtime, the one part he had tested as a copy away from its source before Catalyst took it, arrived byte-identical in every copy that carries it. The case's orchestration, which multiplies the agent, is why it matters for the capstone.
- **Engagement evidence.** All of the evidence comes from the author's own builds, commits, audits and test runs: above all Catalyst, his capstone answer to Case Study 7, and the builds its chassis came from. It also draws on his presentation of the Morgan work at an internal Dragon's Den judged by EMEA leadership, where it was one of three finalists. Catalyst's sponsor is fictional and its records synthetic; no customer data or customer engagement is claimed, and no stakeholders were interviewed.
- **Recommendation.** Make the seven-invariant copy test, run against the destination build on the host it will run on, a necessary exit criterion for the capstone's Belgian shadow pilot and each stage after it, alongside its clinical-quality sign-off, and for every build, host and study; pay for the work rather than for standing agents; and keep authority in three places. The author first recorded the core of this as a decision on 8 August 2026: to build a conformance suite first, an executable version of his audit that scores any worker.

## AI-use disclosure

AI tools assisted with research, drafting, figure layout and checking. Models from three vendors (Anthropic Claude Opus 5.5, OpenAI GPT-6.2 Astra and Google Gemini 4 Carbon, run through a multi-model review harness) critiqued the thesis and the drafts against the Section D descriptors, proposed wording including the title, and prompted the author to run the decision probe in Appendix C. In the final review they also debated the central claim. The author verified every finding against primary evidence before applying it, and rejected findings that did not hold: for example, one model inferred that most of the clone's defects came from new code, and the source history showed that six of nine were inherited. The audits, the builds, the evidence, the seven invariants and the recommendation are the author's.

## Data and confidentiality

- Catalyst uses a fictional sponsor and synthetic records. The ECIF Director ran in a demonstration tenant on deterministic demonstration data. Morgan's finance figures are deterministic demonstration fixtures; its first Flux task read the resource inventory and cost data of one resource group in the author's demonstration tenant, read-only. No customer, partner, patient or funding data appears in the paper or its evidence notes.
- No tenant, subscription or application identifiers appear in the paper, and the deployed hosts' names are withheld from the receipts. The SDK snapshot was scanned and redacted (see [`../../corpgen-sdk/PROVENANCE.md`](../../corpgen-sdk/PROVENANCE.md)).
- The paper names no internal Microsoft tools or process details beyond "an internal funding process".
- Flux, the pattern in Sections 5 and 6, is being prepared for Microsoft's intellectual-property review. So the paper adds no implementation detail beyond those sections, and nothing about Flux goes outside Microsoft until that review and release approval are complete (tracker steps 2 and 2a).

## Dissemination tracker (D3)

D3 scores real publication and reach, so this table records only what has actually happened. Fill in the links, dates and reach as each step lands. Do not mark a step done until it is. Steps 3, 4 and 8 stay inside Microsoft and need no public release, but go ahead only once step 2a confirms that internal sharing is fine; a booking discloses nothing, so book step 3 now. Steps 5 to 7 are public and wait for steps 2 and 2a.

| Step | Channel | What to do | Evidence to record | Status |
|---|---|---|---|---|
| 1 | Programme | Submit the white paper (one artifact) by the deadline, two weeks before panel day. This is the graduation requirement, separate from dissemination | Submission receipt, date, frozen commit | Planned for 30 Nov 2026 |
| 2 | Sign-off | Get manager approval for public release and confirm who holds the copyright, through the open-source release process if required | Approval email or record | To do; start now |
| 2a | Intellectual-property review | Submit Flux to Microsoft's intellectual-property review, and get a written answer on which channels may carry the paper (the internal library, a recorded session, the practitioner trial) and how much of Flux may appear in public | The submission receipt; the written answer | To do; start now |
| 3 | Internal architecture community or guild | Book, then deliver [`../dissemination/guild-session-kit.md`](../dissemination/guild-session-kit.md), recorded, with the live decision-probe demo, to architects outside the programme | The booking; then date, audience, attendance, recording link, questions asked | Book now; deliver after step 2a, within 4 weeks |
| 4 | Internal architecture library | Submit the paper to the internal architecture library | Submission receipt, then the library link and date | Submit after step 2a |
| 5 | Tech Community | Submit [`../dissemination/tech-community-blog.md`](../dissemination/tech-community-blog.md) to the Azure Architecture Blog (or the Microsoft Foundry Blog) | Submission receipt, then the publication URL and date | To do after steps 2 and 2a |
| 6 | Curated public GitHub repository | Publish the paper, figures, evidence notes and the probe specification, and the runtime if step 2a allows it, under the licence the reviews set | Repository URL, first-publish date | To do after steps 2 and 2a |
| 7 | LinkedIn | Publish [`../dissemination/linkedin-article.md`](../dissemination/linkedin-article.md), linking the paper | URL, date, reactions and comments from architects outside the programme | To do after steps 2, 2a and 6 |
| 8 | Practitioner trial | Ask two architects outside the programme to run the seven probes against one of their own agents | Names (with permission), what they found | Within 4 weeks, after step 2a |

The author's working checklist for release and panel preparation is in [`author-checklist.md`](author-checklist.md). It is not part of the submission.

## Receipt log

| Date | Event | Link or reference |
|---|---|---|
| | | |
