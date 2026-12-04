# Decks, evidence and visuals

**For offline panel judge review:** start with [`Catalyst-Judge-Walkthrough.pptx`](Catalyst-Judge-Walkthrough.pptx) ([Markdown companion](Catalyst-Judge-Walkthrough.md)), which combines all 11 Belgian study-district stops, 9 annotated Catalyst Mission Control screen guides, the Catalyst Reference Architecture, and 6 backup slides (rollout Copy Gate, executive/regulatory/technical Q&A, accessibility, and the transparency ledger) without requiring live tenant sign-in.

**For the executive PowerPoint route, use [Catalyst: the conditional shadow pilot](cxo-fallback/Catalyst-Capstone-CXO-Fallback.pptx) · [matching offline script](cxo-fallback/Catalyst-Capstone-CXO-Fallback.md) · [slide-level audit against the paper and receipts](cxo-fallback/delivery-audit.md).** It keeps the original Live artwork, six embedded films and five existing Morph transitions, then moves one native decision card from the demo tenant to the pilot host. The conditional ask is slide 16, **before** the demo. Slides 1–17: 13:09 spoken at 144 wpm, 16:50 stage budget in 20:00. The separate 15:00 product slot can run entirely from the local Demo Backup. Return to 20; 18–19 are hidden unless requested. This is a reviewer fallback, not a release or authorisation to read sponsor records.

The four original decks below are preserved, with their original notes, slide numbers, dates and Markdown companions. All sponsor data is synthetic. Read historical control claims against the [current Q&A](Catalyst-Capstone-QA-Prep.md), not as the verdict on a new host.

## The decks

| Deck | Slides | Use | Timing |
|---|---:|---|---|
| [Judge Walkthrough](Catalyst-Judge-Walkthrough.pptx) · [Markdown](Catalyst-Judge-Walkthrough.md) | 30 | Self-contained offline review deck for panel judges: all 11 Belgian study-district stops, 9 annotated Mission Control screen guides, Agent 365, the Catalyst Reference Architecture, Copy Gate verification grid, accessibility, and Q&A backup slides | Offline review |
| [Original Live-Visual](Catalyst-Capstone-Live-Visual.pptx) · [Markdown](Catalyst-Capstone-Live-Visual.md) | 17 | Source of the on-stage Monday-morning story, art and measured shift chart; predates the 28 Nov copy-test verdict | 15:15 spoken at 144 words a minute for the 20-minute slot; the slides after the demo add 3:00 |
| [Take-away](Catalyst-Capstone-Takeaway.pptx) · [Markdown](Catalyst-Capstone-Takeaway.md) | 48 | Visual slides with the detail behind them, for the panel to review afterwards. Its screenshots are real captures of build `c797907` on 21 November 2026, before the live workers; each screenshot slide names its build and day | Not timed |
| [Panel deck](Catalyst-Capstone-Panel-Deck.pptx) · [Markdown](Catalyst-Capstone-Panel-Deck.md) | 30 | The longer written case in parts. Part 1 (the problem and the business case) is about 20 minutes on stage, and 23:00 if every note is read | The Live-Visual deck is the timed on-stage version of Part 1 |
| [Demo back-up](Catalyst-Capstone-Demo-Backup.pptx) · [Markdown](Catalyst-Capstone-Demo-Backup.md) | 23 | A 15-minute walk through Mission Control for when the live demo cannot run. Every picture is a real capture of the product (build `8f252e8`, 24 November 2026) wired to the live worker plane. Each screen is read through four lenses: AI, cost, oversight and what to consider. The notes include what the presenter says to the avatar and in Teams | Exactly 15:00 |
| [Q&A prep](Catalyst-Capstone-QA-Prep.md) | n/a | Current decision, deployed-vs-local proof, hard questions and interpretation of the dated product captures | n/a |

The timing tags on the Live-Visual and Panel decks are generated from the speaker notes (at 144 words a minute), not typed in, so they cannot drift from the words. The Demo back-up is different: its slide times are set as data in `demo-script.js`, the build stops unless they add up to exactly 15:00, and its notes are written at about 140 words a minute.

## How they are built

The distinct executive fallback builds from the **audited original package**, never via Office, and does not rewrite any of the four originals. See [source, rebuild and visual validation](cxo-fallback/README.md). The commands below are the original **four-deck** generator; do not run it to update the fallback or overwrite a labelled/author-edited original.

```powershell
npm --prefix deck ci                  # pptxgenjs, sharp, playwright-core and the rest of deck/package.json
node deck/build.js                    # all four decks and their Markdown copies, written into deck/
node deck/build.js demo               # one deck: live, takeaway, panel or demo (names can be combined)
node deck/check-claims.js             # the claims guard
```

`postprocess_pptx.py` adds the Morph transitions and the self-starting films that pptxgenjs cannot write, so the build needs Python 3 with `lxml`.

| File | What it does |
|---|---|
| [`build.js`](build.js) | The single source for the decks: slides, speaker notes and Markdown copies |
| [`facts.js`](facts.js) | Figures and dates that must read the same on every slide and in every note, such as the ACT EU median (101 days, July to September 2026). Change one here and rebuild |
| [`demo-script.js`](demo-script.js), [`demo-slides.js`](demo-slides.js) | The Demo back-up deck. The script holds what each slide says and for how long, and the build stops unless the slides add up to exactly 15:00 and every figure quoted is found in the text the capture read from its picture |
| [`photoreal.js`](photoreal.js), [`photoreal-slides.js`](photoreal-slides.js), [`proof-chart.js`](proof-chart.js) | The photoreal slides and the live-proof chart. The chart is drawn natively from [`evidence/specialist-plane-smoke-2026-11-23-v3.json`](evidence/specialist-plane-smoke-2026-11-23-v3.json), so a slide cannot quote a time or a figure the recording does not hold |
| [`capture-ui.js`](capture-ui.js), [`capture-demo.js`](capture-demo.js), [`capture.js`](capture.js) | Capture real screenshots of the product, and for the demo one real spoken-style exchange. They need a built product checkout running as a **development** server, which fakes the signed-in person, so it must never be exposed. Set `CATALYST_DECK_WORKTREE` to use a clean worktree |
| [`check-claims.js`](check-claims.js) | Exits with an error on 13 known wrong phrasings (for example that no system is live, that a shift's specialists are free, that a dollar figure was measured rather than priced, or that anything is "patented"). It scans the decks' Markdown, the Q&A sheet, the READMEs, the docs and the text read from every demo capture. Run it by hand: it is not part of `npm test` or the deck build |
| [`art.js`](art.js), [`prep_assets.py`](prep_assets.py) | The earlier blueprint-style illustrations and the cropping of their source images. `prep_assets.py` reads source images that are not in this repository |

## Evidence

[`evidence/`](evidence) holds copies of the saved proofs from the Diamond tenant: the plane's smoke runs of 23 November 2026 (including the run with a dissenting specialist, kept rather than discarded), two runs of Catalyst's own code driving a shift, and each deployed host dispatching 7 of 7 workers with its own managed identity. The originals and the runbook are in the product repository. Tokens, model calls and seconds in them are measured; dollars are those quantities priced at list rates, not a bill.

## Pictures

- [`art/photoreal/`](art/photoreal) holds the Blender renders (plates, cut-outs and films) with a Markdown description of each. They are labelled illustrative CGI on synthetic data, never photographs of a facility. The Blender projects are in a separate local workspace and are not in this repository; the 4K originals are regenerated from them and are not tracked.
- [`art/visual/`](art/visual) and the three PNGs beside it are the earlier blueprint-style illustrations.
- [`shots/demo/`](shots/demo) holds the real captures behind the Demo back-up deck, with a Markdown copy of each and a manifest that records the product wording and build they came from. Other captures are regenerable and ignored.
- [`gdw/`](gdw) holds a recreation of an earlier internal deck on governed digital workers, with its art direction and the prompts for its pictures. The source deck is not in this repository.
- The portraits in the product are AI-generated illustrations of fictional people.
