# Governance Doesn't Copy

*Keeping agent authority intact when digital workers are forked, generated and cloned on Azure*

Graham Hosking · Azure Master Architect Program, FY27 cohort · Section D thought leadership artifact

**Status:** version 1.0, prepared for submission on 30 November 2026. Not yet published. Format: white paper and architecture guidance. Publication path, subject to release approval: a companion post for the Azure Architecture Blog on Microsoft Tech Community, a LinkedIn article and a recorded internal architecture-community session.

## What it says

Between March and November 2026 I built three related digital workers on Azure, and an agent factory, extracted from Morgan, that generates new ones: Morgan, a digital CFO; the CorpGen SDK, the factory (my own work, not affiliated with the CorpGen authors or Microsoft Research); Morgan ECIF Director, a fork for an internal funding process; and Catalyst, my capstone, a study supervisor for clinical-trial site operations. Each time the work was copied, by fork, by generator or by clone, the features arrived, and the authority controls arrived only where the source already held them, gaps included. The tests written for each copy could not tell the difference, because we write tests for the controls we can see. The paper explains why, specifies a copy test that the destination must pass before it ships (seven invariants, each with a probe that must be refused and a legitimate path that must still work exactly once), and describes an Azure pattern that keeps the test small enough to run on every copy. It also says where the author's own build does not yet pass.

**A control survives a copy only if its absence fails a test.**

## Read it

| File | What it is |
|---|---|
| [`governance-doesnt-copy.pdf`](governance-doesnt-copy.pdf) | The paper, for reading and review |
| [`governance-doesnt-copy.docx`](governance-doesnt-copy.docx) | The same paper as a Word document |
| [`governance-doesnt-copy.md`](governance-doesnt-copy.md) | The source; the PDF and DOCX are generated from it |

In twenty minutes: the abstract and key takeaways, Tables 3a and 3b in Section 4 (the copy test, and Catalyst's results), the Section 7 plan for Monday, and Appendix C (the worked probe and the receipt).

## Folder map

| Path | What it holds |
|---|---|
| [`figures/`](figures) | The three figures, as SVG source and PNG renders |
| [`evidence/`](evidence) | Excerpts and SHA-256 hashes of the working records, and the receipts of the 27 November runs: governance tests, worker-plane tests, both deployed hosts' smokes and the local decision probe |
| [`dissemination/`](dissemination) | Drafts for Tech Community and LinkedIn, and a kit for a 20-minute guild session |
| [`submission/submission-pack.md`](submission/submission-pack.md) | Cover note, ownership and AI-use statements, data statement, the publication path, the D3 tracker and the receipt log |
| [`submission/author-checklist.md`](submission/author-checklist.md) | The author's working list for dates, release approval and panel preparation; not part of the submission |
| [`panel-defence.md`](panel-defence.md) | The numbers card and the questions a panel is most likely to ask |
| [`build/`](build) | Builds the PDF and DOCX from the source |

The CorpGen SDK snapshot that the paper discusses is in [`../corpgen-sdk/`](../corpgen-sdk/PROVENANCE.md).

## How the evidence is labelled

Every number in the paper carries a label: Observed, Measured, Priced, Modelled, Target, Synthetic or Author-reported. Dollar figures are measured usage priced at list rates, never a bill. Catalyst's sponsor, sites, people and records are fictional. Appendix A of the paper lists each evidence item with its source; working records that are not yet in public version control are identified by SHA-256 hash in [`evidence/working-records.md`](evidence/working-records.md).

## Rebuild the PDF and DOCX

Needs Node 20 or later and Microsoft Edge (the PDF is printed by Edge through Playwright).

```powershell
cd thought-leadership/build
npm ci
node build.mjs            # both; or --pdf or --docx
```

Re-render the figure PNGs after editing an SVG with `sharp` at 192 dpi (the decks' `node_modules` already include it). On Windows, run the DOCX validator in Python's UTF-8 mode (`$env:PYTHONUTF8 = "1"`).

## Run the decision probe

Appendix C's worked probe runs with [`../scripts/probe-decision-live.cjs`](../scripts/probe-decision-live.cjs):

```powershell
$env:CATALYST_APPROVER_COOKIE = 'morgan_auth_session=' + (Read-Host -MaskInput 'approver cookie value')
node scripts/probe-decision-live.cjs https://<host> --request <synthetic-gate-id> [--decline] [--out <file.md>]
```

It sends credentials only over HTTPS (plain HTTP only to `localhost`), refuses to start without a named synthetic gate, stops unless the approvals list labels its records synthetic, and records roles, status codes, gate states and, given the scheduled secret, the audit event IDs. It never records cookies, host names or actor names. Without `--decline` every call it makes should be refused; with it, it also records one decline and its replay. Use a disposable gate: if a control is broken, a call that should be refused can record a decline. Against a local instance it passed 6 of 6 on 27 November ([receipt](evidence/receipt-local-decision-probe-2026-11-27.md)); its run against a deployed host, signed in, is still to do.

## Known limitations

- The evidence is one lineage of builds by one author: evidence, not a law.
- Catalyst's data is synthetic, the live samples are small, and the dollars are priced, not billed.
- The probes that need a signed-in approver have run in the test harness and against a local instance, not against a deployed host.
- Catalyst does not yet pass its own copy gate: approval expiry is not built, and single use holds only within one process.
- Some working records are not yet in version control; their hashes are given so they can be checked later.
- Section 7 of the paper lists the open gaps in Catalyst and in the SDK.

## Licence and rights

No licence is granted yet. The author intends to publish a curated public kit (the paper, the figures, the runtime package and the probe specification) under the MIT licence once the copyright holder and open-source release approval are confirmed. The SDK is the author's own work and is not affiliated with, or endorsed by, the authors of the CorpGen paper or Microsoft Research.
