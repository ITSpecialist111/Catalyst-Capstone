# Executive PowerPoint fallback

**Open [the presentation](Catalyst-Capstone-CXO-Fallback.pptx) or [the offline presenter script](Catalyst-Capstone-CXO-Fallback.md).** Keep the [product capture deck](../Catalyst-Capstone-Demo-Backup.pptx) beside it. Files are for invited reviewers only; this edition is neither a public release nor evidence of sponsor-data readiness.

| Route | What to do |
|---|---|
| 20-minute business slot | Slides **1–17**: 13:09 spoken at 144 wpm, **16:50** including slide budgets, 3:10 reserved. Make the conditional decision on **16**. |
| Separate 15-minute demo | From **17**, read a saved synthetic receipt and a pending gate. If any dependency fails, use the local capture deck; its six-stop offline route is in the script. No new work, outgoing call, decision or send. |
| Return | Advance from 17 to **20**, the 0:35 Monday close. **18–19 are hidden**, available from the slide navigator for trace/channel questions. If no demo is scheduled, jump directly from **16 to 20**. |

[Delivery audit](delivery-audit.md) lists the original slide numbers, assets, stale versus missing claims, both editions of the paper, scoped receipts and the recommended changes. The [Q&A sheet](../Catalyst-Capstone-QA-Prep.md) answers the release, value and accountability challenges.

## Reproduce locally

From the repository root, with Python and `python-pptx`/`lxml` available:

```powershell
python -B .\deck\cxo-fallback\build.py           # writes this PPTX and its Markdown, only
python -B .\deck\cxo-fallback\build.py --check   # byte-for-byte regeneration in memory; no writes
python -B .\deck\cxo-fallback\verify.py          # resolved relationships, slide order/notes, receipts, media, Morph, links
```

- [`show.py`](show.py) holds narration, presenter cues, stage budgets and receipt links. [`build.py`](build.py) applies named text edits to the real Live package; it creates three native slides and updates the actual show order. It does **not** reconstruct the photographs/CGI, flatten slides, need the application or call any web service.
- The source PPTX is read into memory only if its SHA-256 matches the audited 24 November file. A previously generated fallback or script that has been edited or labelled is not overwritten. If a check fails, keep the modified file and review the new input; do not strip a label to make a build work. The original four decks, internal `gdw` reference and paper are not generator outputs.
- Verified with Python 3.14.0, `python-pptx` 1.0.2 and `lxml` 6.0.2. The Markdown SHA marker guards the output pair; it is an integrity check, not a signature or release approval.

## Native PowerPoint visual QA

Requires Windows desktop PowerPoint. Pillow makes the contact sheets; FFmpeg checks actual animation frames. These commands create disposable presentation copies under the repo's **ignored** `.local\cxo-deck-qa` area. No original or deliverable is opened in Office. Only the staged copy is opened read-only, without a window or save. The optional two-slide video crops that copy **in memory**, exports the clip, then discards it. No slide show, sign-in or deployed service is needed.

```powershell
pwsh -NoProfile -File .\deck\cxo-fallback\render.ps1 -Original
pwsh -NoProfile -File .\deck\cxo-fallback\render.ps1 -BridgeVideo
python -B .\deck\cxo-fallback\verify.py --images --motion
```

**Verified:** all 20 slides exported natively at 1600×900. All 20 notes match the script, all package relationships resolve internally, identical original media bytes include all six films, and the original four PPTX hashes still match. The derived PPTX SHA-256 is `32836e0d2926b6a2c66502292c85e043ae28d30eabd64e09a033b199daec7ee9`. Morph into 15 is **by object**, 1.15 seconds, with a Fade fallback. PowerPoint recognised the effect and exported intermediate frames: the same decision card's left edge moved through **31, 83, 120, 170, 217** in a 400-pixel-wide frame, rather than dissolving between endpoints.

**Visual correction loop:** the first native render exposed a wrapped demo title, dead-link underlining and a break inside “clinical quality.” We shortened the title, removed the misleading styling and reflowed the decision slide. We also relabelled both tests on slide 15 as **pilot-host** tests, brought the final ask back onto the dark part of the closing image, and rendered the full deck again.

The independent projection review prompted three final changes: **12** puts “Flux engine: 0 calls · Specialists: 15 calls” on a dark nameplate over the old dial label; **15** marks the amber destination card “REQUIRED, NOT YET PROVEN” and states what the pilot host must accept; **20** repeats “90-day read-only pilot · 2 studies · 5 sites” and asks who owns each gate. The matching notes distinguish each requirement from an observation. Text-to-plate contrast for the dial legend, pilot status and close scope is **11.05:1, 6.83:1 and 14.56:1** respectively. Slides 1–17 total **1,893 words / 13:09**; the stage budget remains **16:50**.

Working QA paths (relative to repo root, not published):

- `.local\cxo-deck-qa\original\contact-sheet.jpg` — preserved Live, 17 slides.
- `.local\cxo-deck-qa\fallback\contact-sheet.jpg` — all 20 revised slides.
- `.local\cxo-deck-qa\fallback\bridge-and-decision.jpg` — 13–16 at a larger size.
- `.local\cxo-deck-qa\fallback\projection-fixes.jpg` — the revised dial (12), required test (15), pilot decision (16) and post-demo ask (20).
- `.local\cxo-deck-qa\fallback\bridge-motion-strip.jpg` and `bridge-native.mp4` — actual PowerPoint bridge frames/clip; `slide-01.png` … `slide-20.png` are the full individual exports.

The test covers the local PowerPoint engine, visual end states and actual motion of the added bridge. It is not a timed human rehearsal, a test of every playback client or proof of a deployed signed-in decision. Without Morph or video, the two still states and the matching Markdown preserve the point.
