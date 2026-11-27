# Evidence notes: working records behind *Governance Doesn't Copy*

These notes quote the passages that the white paper relies on from my own working records. Some of those records sit in private repositories, or are not yet committed to version control. Each one has a SHA-256 hash taken on 27 November 2026, so a reviewer who is given the file can confirm it is the one quoted here. Quotations are verbatim, except that tenant, subscription and host identifiers have been removed.

| Paper ID | Record | Repository and status | SHA-256 (27 Nov 2026) |
|---|---|---|---|
| E2 | `docs/morgan-flux-ephemeral-agents.md` | Morgan D-CFO, working tree, not committed | `b72d3c95dc2bc88b1786dd47b54ff17c977cdbf187cccfe13408a13be661f5c1` |
| E2 | `verification/morgan-flux-diamond-p0-v1.json` | Morgan D-CFO, working tree, not committed | `50afc9a70f25431eb7b5d225f3822306d018847abe12448a444de222a48a4e79` |
| E4, E5 | `docs/morgan-next-level-plan.md` | Morgan D-CFO, working tree, not committed | `d7b94921b43b23c2997dea1afd3da5550eca32caec5bb8b363f23261e9fa662a` |
| E10 | `skills/corpgen-governance/SKILL.md` (the governance skill) | Morgan D-CFO, working tree, not committed | `0f37aa947c98453f3a51fc442e843c6de3b4cf164e2def8ce871cdad92fd1921` |
| E1 | `docs/governance-and-hitl.md` | Morgan D-CFO, commit `a977d26` (11 Jul 2026), public | `ad0ea91070cff795e869664c0b867a0f20f818ab2cf62a9d79efb617983fdcd6` |
| E7 | `CLONE.md` | Catalyst Mission Control (private), commit `6a3f4b8` (24 Nov 2026) | `29de61356bcc872e24e9b634ea22d0d32b72cd2db3988ef200a219005248885a` |
| E11 | `docs/specialist-worker-plane.md` | Catalyst Mission Control (private), commit `dd28e70` (23 Nov 2026) | `bb01d2809203d8c23e794168c0293f0c0187e9e53a5e7249646a9dcf3e7e8f1b` |

## E4: the estate audit, 8 August 2026

From section 13 of the audit, on the ECIF Director fork:

> "Audited `Morgan-ECIF-Director` against the seven governance invariants and the eight known Wave 0 defects. **Result: 0 of 7 crown jewels present, 6 of 8 defects inherited, 0 tests.**"

> "`recordHitlApprovalDecision` is exported inside `HITL_APPROVAL_TOOL_DEFINITIONS`, which is spread directly into `getAllTools()` — the list handed to the model. [...] **The model can approve its own L2 and L3 gates.**"

> "[...] `handleHitlApprovalShortcut` matched a regex over **plain chat text** (`approve|approved|yes|go ahead|decline|…`) and, on a match, called `recordHitlApprovalDecision` with **`decidedBy: 'Morgan chat sponsor'` hardcoded**."

> "The ECIF Director README states its operating contract as: *'No external send happens without HITL approval. No dollar-bearing action happens without sponsor approval.'* **Both claims were false in the code.**"

> "ECIF's last commit is **2026-06-08**. This repo's governance hardening pass landed **2026-07-11**. The fork was taken before the entire governance layer existed, and nothing has been back-ported."

> "So the deployed artifact was built from a working tree that is not, and has never been, in version control."

On the fix the same day (item E2 in the audit), and what it left open:

> "Verified after the change: model-facing HITL tool list is read-only; deny guard present; no code path records a decision from chat"

> "**This stops self-approval. It does not make the gate sound.** Both remaining paths still have **no approver allowlist, no signed decision token, no digest or version check, no expiry, and no single-use reservation**"

The same open item reappears in the Catalyst clone's decision log (E7): "Closes plan item E5: the clone only checked for a non-empty name, so any signed-in tenant user (or any Teams sender) could approve."

Containment, confirmed by the author on 27 November 2026: the ECIF Director ran in a Microsoft demonstration tenant on deterministic demonstration data, and no real partner, customer or funding data was involved.

## E5: the factory, 8 August 2026

Section 12 of the same record compares a generated COO agent with Morgan in a table:

| | Morgan D-CFO | Generated COO agent |
|---|---|---|
| Source size | ~30,000 lines | ~1,100 lines |
| Fail-closed tool policy | yes | 0 references |
| HITL approvals | yes (signed, digest-bound) | 0 references |
| L2/L3 gate | enforced | none |

It concludes:

> "**The factory generates a role-shaped scaffold, not a governed worker.** The capability matrix *maps* the governance capabilities; generation does not *emit* them."

And the conclusion the paper builds on:

> "The governance layer is the differentiated asset **and it is the one thing that does not replicate**. It failed to reach the ECIF fork (hand-copied before it existed) and it fails to reach generated agents [...] Two independent propagation paths, both losing exactly the same thing."

## E10: the August corrections

From the decision log of the same record, 8 August 2026:

> "**QA CORRECTION — "nothing sends" was not a platform guarantee.** [...] "Never send to a customer" is enforced by prompt text alone — so a **daily Sent Items check** was added as the detective control."

> "**QA CORRECTION — provenance laundering was unaddressed.** External customer email summarised into `timeline.md`/`board.md` becomes trusted internal ground truth on the next run, stripping the external tag. Now: external text enters files only as `[EXTERNAL — UNTRUSTED]` quoted blocks; no card is created from external content unattended; imperatives in external content are reportable facts, never actions"

## E2: the first live Flux proof, 18 November 2026

From the receipt `verification/morgan-flux-diamond-p0-v1.json` (identifiers removed):

| Field | Value |
|---|---|
| `testedAt` | 2026-11-18 21:21:54 UTC |
| `task.status` | completed |
| `model.inputTokens` / `outputTokens` / `totalTokens` | 2,129 / 2,065 / 4,194 |
| `model.measuredCostUsd` | 0.00839205 (the field name says "measured"; the value is the token count priced at list rates, not a bill) |
| `job.replicaTimeoutSeconds` | 900 |

From the Flux design record: one queue item triggered a Container Apps job execution from zero; the managed identity reached the model and the read-only inventory and cost sources; a duplicate dispatch resolved to the same task; KEDA returned the plane to zero; no write capability was available. The record also states its own boundary: this was a smoke producer inside the private network, not Morgan's deployed application dispatching work end to end.

## How to verify

1. Obtain the file from the author, compute its SHA-256 (for example `Get-FileHash -Algorithm SHA256 <file>` in PowerShell) and compare it with the table above.
2. For committed records, check out the stated commit and compare.
3. For the measurements, the Catalyst evidence files are in [`../../deck/evidence/`](../../deck/evidence), and the figures used in the paper are in [`../../deck/facts.js`](../../deck/facts.js).
