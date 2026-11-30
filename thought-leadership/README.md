# Governance Doesn't Copy

*Autonomy under control in regulated clinical trials: what building Catalyst on Azure taught me*

Graham Hosking · Azure Master Architect Program, FY27 cohort · Section D thought leadership artifact

**Status:** version 1.0, prepared for submission on 30 November 2026. Not yet published. Format: white paper and architecture guidance. Publication path: inside Microsoft first, once the intellectual-property review clears internal sharing, with a recorded internal architecture-community session and a copy in the internal architecture library; then, once release approval and intellectual-property review are complete, a companion post for the Azure Architecture Blog on Microsoft Tech Community and a LinkedIn article.

## What it says

Case Study 7 describes a highly regulated sponsor that runs 120 trials across 900 sites, where sites take seven months to start up and each month removed from a Phase III programme is worth EUR 20 to 40 million. The paper is about how such a sponsor can give agents agency and autonomy and still keep them under control. It starts with the business case: the baseline, the targets, the cost of two designs, and the one decision it asks of the Chief Medical Officer, a 90-day, read-only Belgian shadow pilot with five conditions before the first sponsor record is read. Then it shows Catalyst, my capstone answer, which takes on the continuous coordination of site work: AI orchestrates, deterministic rules pick the specialists, specialists prepare, and people decide. The brief's design multiplies the agent, so rolling it out is a series of copies. Catalyst continues a line of digital workers I began with Morgan. After evaluating the case with a fresh prototype, I built the product on that line's reusable chassis, using Morgan ECIF Director as the blueprint: I kept its platform and replaced its domain and its engine with ones built for the case. It passed 42 tests while anyone signed in to the demonstration tenant could approve. The next day I found nine governance defects in it: six were already in the source, and three came from code I wrote while rebuilding it.

The paper traces that chassis back through a fork and an agent factory, the CorpGen SDK (my own work, not affiliated with the CorpGen authors or Microsoft Research), and finds the same thing on every copy: the features arrived, and the authority controls arrived only where the source already held them, gaps included. The tests written for each copy could not tell the difference, because we write tests for the controls we can see. The paper explains why, specifies a copy test that the destination must pass before it ships (seven invariants, each with a probe that must be refused and a legitimate path that must still work exactly once), and describes Flux, the Azure pattern I built in November. Flux pays for the work rather than for standing agents: it starts a specialist built for one task only where a site's signals call for one, and removes it when the task is done. On one synthetic workday the three routine sites started none, and the day's specialist work came to about 2.4 US cents, priced from measured usage. Flux also keeps the test small enough to run on every copy: its runtime is the one part I had tested as a copy before Catalyst took it, and it arrived byte-identical in every copy I checked. The paper recommends the copy test as a necessary exit criterion for the capstone's Belgian shadow pilot and each stage after it, alongside its clinical-quality sign-off, and for every build, host and study, and says what the pilot should record against the brief's four success measures. It also says where Catalyst does not yet pass: the four gaps that blocked release on 27 November were fixed and retested on 28 November, a final review of the fixed code found seven more, now open, and the signed-in probe on a deployed host is still to run.

**A control survives a copy only if its absence fails a test.**

## Read it

| File | What it is |
|---|---|
| [`governance-doesnt-copy-short.pdf`](governance-doesnt-copy-short.pdf) | The 15-page edition: one 16:9 sheet per page, a statement headline and one visual on each, from the same evidence |
| [`governance-doesnt-copy.pdf`](governance-doesnt-copy.pdf) | The full edition, 33 pages, with every receipt, the evidence register, the templates and Catalyst's copy-test record |
| [`governance-doesnt-copy.docx`](governance-doesnt-copy.docx) | The full edition as a Word document |
| [`governance-doesnt-copy-short.md`](governance-doesnt-copy-short.md), [`governance-doesnt-copy.md`](governance-doesnt-copy.md) | The two sources; the PDFs, the DOCX and the web edition are generated from them |
| [Web edition](https://lively-mud-05fffaa0f.6.azurestaticapps.net/) | The 15-page edition as one animated page, with 20 seconds of my pitch at the Dragon's Den final; opens for anyone signed in with a Microsoft work account ([`web/README.md`](web/README.md)) |

In ten minutes: the 15-page edition, or the full edition's executive summary and then Sections 1, 3 and 7 (the business case, the economics and the pilot). In twenty: add Table 2 and Table 3a in Section 2 (the brief's five agents and what Flux does for the sponsor), Figure 3 in Section 4 (the 21 November review), Table 4 in Section 6 (the copy test), Tables 5 and 1 for the pilot's exit criteria and what it records, and Appendices C and D (the worked probe, Catalyst's results and the receipts).

## Folder map

| Path | What it holds |
|---|---|
| [`figures/`](figures) | The five figures, as SVG source and PNG renders, and in [`figures/art/`](figures/art) the 15-page edition's four isometric illustrations |
| [`media/`](media/README.md) | Stills and a 20-second excerpt of my pitch at the Dragon's Den final, with captions and the record of where each came from and how it may be used |
| [`web/`](web/README.md) | The web edition's styles, script, sign-in gate, access rules, deployment and invitations; `web/dist/` and `web/out/` are built, not edited |
| [`evidence/`](evidence) | Excerpts and SHA-256 hashes of the working records; the receipts of the 27 November runs and of the 28 November re-runs after the fixes (governance tests, worker-plane tests, both deployed hosts' smokes and the local decision probe); and the 28 November re-run of Flux's clean-copy acceptance |
| [`dissemination/`](dissemination) | Drafts for Tech Community and LinkedIn, and a kit for a 20-minute guild session |
| [`submission/submission-pack.md`](submission/submission-pack.md) | Cover note, ownership and AI-use statements, data statement, the publication path, the D3 tracker and the receipt log |
| [`submission/author-checklist.md`](submission/author-checklist.md) | The author's working list for dates, release approval and panel preparation; not part of the submission |
| [`panel-defence.md`](panel-defence.md) | The numbers card and the questions a panel is most likely to ask |
| [`build/`](build) | Builds the full edition's PDF and DOCX, the 15-page PDF and the web edition from the sources |

The CorpGen SDK snapshot that the paper discusses is in [`../corpgen-sdk/`](../corpgen-sdk/PROVENANCE.md).

## How the evidence is labelled

Every number in the paper carries a label: Observed, Measured, Priced, Modelled, Target, Synthetic or Author-reported. Dollar figures are measured usage priced at list rates, never a bill. Catalyst's sponsor, sites, people and records are fictional. Appendix A of the paper lists each evidence item with its source; working records that are not yet in public version control are identified by SHA-256 hash in [`evidence/working-records.md`](evidence/working-records.md).

## Rebuild the PDF and DOCX

Needs Node 20 or later and Microsoft Edge (the PDF is printed by Edge through Playwright).

```powershell
cd thought-leadership/build
npm ci
node build.mjs            # the full edition: both; or --pdf or --docx
node build-short.mjs      # the 15-page edition
node build-web.mjs        # the web edition, into web/dist (after build-short.mjs)
../web/deploy.ps1         # deploys it behind the sign-in gate and checks it signed out
```

The 15-page edition's source, `governance-doesnt-copy-short.md`, is Markdown in sheets: each `<!-- sheet: -->` marker starts a page, and `:::` blocks place its numbers, tables, figures and the excerpt (the format is described at the top of `build/sheets.mjs`). Blocks that would overflow a sheet are scaled down, never below 80%, and the build names each one it scaled.

Re-render the figure PNGs after editing an SVG with `sharp` at 192 dpi (the decks' `node_modules` already include it). On Windows, run the DOCX validator in Python's UTF-8 mode (`$env:PYTHONUTF8 = "1"`).

The look uses Bahnschrift for headings, tables and captions and Constantia for prose, both shipped with Windows. The PDF embeds them; Word on another system substitutes its own fonts in the DOCX. In the PDF only, three figures are set a few paragraphs after the text that introduces them, so the text fills the page instead of leaving a gap. `PDF_FLOAT` in `build/build.mjs` sets how far each one moves, so after editing the text, rebuild and look at the pages around Figures 3, 4 and 5.

## Run the decision probe

Appendix C's worked probe runs with [`../scripts/probe-decision-live.cjs`](../scripts/probe-decision-live.cjs):

```powershell
$env:CATALYST_APPROVER_COOKIE = 'morgan_auth_session=' + (Read-Host -MaskInput 'approver cookie value')
node scripts/probe-decision-live.cjs https://<host> --request <synthetic-gate-id> [--decline] [--out <file.md>]
```

It sends credentials only over HTTPS (plain HTTP only to `localhost`), refuses to start without a named synthetic gate, stops unless the approvals list labels its records synthetic, and records roles, status codes, gate states and, given the scheduled secret, the audit event IDs. It never records cookies, host names or actor names. Without `--decline` every call it makes should be refused; with it, it also records one decline and its replay. Use a disposable gate: if a control is broken, a call that should be refused can record a decline. Against a local instance it passed 6 of 6 on 27 November ([receipt](evidence/receipt-local-decision-probe-2026-11-27.md)), and 7 of 7 on 28 November, after the fixes, including step 2b, which needs a second allow-listed approver who does not own the gate in `CATALYST_NON_OWNER_COOKIE` ([receipt](evidence/receipt-local-decision-probe-2026-11-28.md)); its run against a deployed host, signed in, is still to do.

## Known limitations

- The evidence is one capstone case and one lineage of builds by one author: evidence, not a law.
- Catalyst's sponsor is fictional, its data is synthetic and no stakeholders were interviewed; it is not a validated GxP system, and its approvals are not qualified electronic signatures.
- The live samples are small, and the dollars are priced, not billed.
- The probes that need a signed-in approver have run in the test harness and against a local instance, not against a deployed host.
- Catalyst does not yet pass its own copy gate. The four gaps that blocked release on 27 November were fixed and retested on 28 November. A final review of the fixed code then found seven more, now open (evidence item E26). Still missing are, among others, the signed-in probe on a deployed host and a test of two instances sharing the approval store.
- Some working records are not yet in version control; their hashes are given so they can be checked later.
- Sections 6 and 7 and Appendix D of the paper list the open gaps in Catalyst and in the SDK.

## Licence and rights

No licence is granted yet. A curated public kit may follow release approval and intellectual-property review, which will decide its contents and its licence. The SDK is the author's own work and is not affiliated with, or endorsed by, the authors of the CorpGen paper or Microsoft Research.
