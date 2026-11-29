# Evidence notes: working records behind *Governance Doesn't Copy*

These notes quote the passages that the white paper relies on from my own working records. Some of those records sit in private repositories, or are not yet committed to version control. Each one has a SHA-256 hash taken on 27 November 2026, or on 28 November for the Flux records added then (E23, E24), so a reviewer who is given the file can confirm it is the one quoted here. Quotations are verbatim, except that tenant, subscription, host and environment identifiers have been removed.

| Paper ID | Record | Repository and status | SHA-256 (taken 27 or 28 Nov 2026) |
|---|---|---|---|
| E2 | `docs/morgan-flux-ephemeral-agents.md` | Morgan D-CFO, working tree, not committed | `b72d3c95dc2bc88b1786dd47b54ff17c977cdbf187cccfe13408a13be661f5c1` |
| E2 | `verification/morgan-flux-diamond-p0-v1.json` | Morgan D-CFO, working tree, not committed | `50afc9a70f25431eb7b5d225f3822306d018847abe12448a444de222a48a4e79` |
| E4, E5 | `docs/morgan-next-level-plan.md` | Morgan D-CFO, working tree, not committed | `d7b94921b43b23c2997dea1afd3da5550eca32caec5bb8b363f23261e9fa662a` |
| E10 | The governance skill file (its path names an internal tool, so the path is withheld) | Morgan D-CFO, working tree, not committed | `0f37aa947c98453f3a51fc442e843c6de3b4cf164e2def8ce871cdad92fd1921` |
| E1 | `docs/governance-and-hitl.md` | Morgan D-CFO, commit `a977d26` (11 Jul 2026), public | `ad0ea91070cff795e869664c0b867a0f20f818ab2cf62a9d79efb617983fdcd6` |
| E7 | `CLONE.md` | Catalyst Mission Control (private), commit `6a3f4b8` (24 Nov 2026) | `29de61356bcc872e24e9b634ea22d0d32b72cd2db3988ef200a219005248885a` |
| E7 (Table D1 sources) | `src/index.ts` | Morgan ECIF Director (private), working tree; this file is committed | `3ff9459ccba7c70d532b080590776984bbb630db6b358a13e2e1ac53ed285cb3` |
| E7 (Table D1 sources) | `src/tools/index.ts` | Morgan ECIF Director (private), working tree, changed by the 8 August fix | `8c468aed5e71b7a64c5e0d73237d84c3eaef711a1c338b1e6d8923ebea9bd52d` |
| E7 (Table D1 sources) | `src/mission/agenticKanban.ts` | Morgan ECIF Director (private), working tree | `4fff54f26cdcc9b662c7807f93a6d2466f531b3573e35b857a2df62e28bdc4b9` |
| E11 | `docs/specialist-worker-plane.md` | Catalyst Mission Control (private), commit `dd28e70` (23 Nov 2026) | `bb01d2809203d8c23e794168c0293f0c0187e9e53a5e7249646a9dcf3e7e8f1b` |
| E23 | `docs/morgan-flux-feature-catalogue.md` | Morgan D-CFO, working tree, not committed (hash taken 28 Nov 2026) | `f0c594b521e2bd697898edf635b25481642bbea4fe4c4debf39bdceea6caf6d0` |
| E23 | `src/orchestrator/ephemeralModelRouter.ts` | Morgan D-CFO, working tree, not committed (hash taken 28 Nov 2026) | `04931f65aed638d775782bcbd9f3523b5f9cacc807b4ea31f56a83c1a4e1418d` |
| E24 | `scripts/test-flux-portability.cjs` | Morgan D-CFO, working tree, not committed (hash taken 28 Nov 2026) | `c08de56da7397d5e5201bbef5f9662a2ca3ee7cb48cf6d029c157df1fe47f7bb` |

## E4: the estate audit, 8 August 2026

From section 13 of the audit, on the ECIF Director fork:

> "Audited `Morgan-ECIF-Director` against the seven governance invariants and the eight known Wave 0 defects. **Result: 0 of 7 crown jewels present, 6 of 8 defects inherited, 0 tests.**"

> "`recordHitlApprovalDecision` is exported inside `HITL_APPROVAL_TOOL_DEFINITIONS`, which is spread directly into `getAllTools()` — the list handed to the model. [...] **The model can approve its own L2 and L3 gates.**"

> "[...] `handleHitlApprovalShortcut` matched a regex over **plain chat text** (`approve|approved|yes|go ahead|decline|…`) and, on a match, called `recordHitlApprovalDecision` with **`decidedBy: 'Morgan chat sponsor'` hardcoded**."

> "The ECIF Director README states its operating contract as: *'No external send happens without HITL approval. No dollar-bearing action happens without sponsor approval.'* **Both claims were false in the code.**"

> "[...] This repo's governance hardening pass landed **2026-07-11**. The fork was taken before the entire governance layer existed, and nothing has been back-ported."

From the inheritance table in the same section, the identity-header defect the fork also carried:

> "G10 forgeable `X-MS-CLIENT-PRINCIPAL` | **YES** [...]"

On the fix the same day (item E2 in the audit), made in the working tree, and what it left open:

> "Verified after the change: model-facing HITL tool list is read-only; deny guard present; no code path records a decision from chat"

> "**This stops self-approval. It does not make the gate sound.** Both remaining paths still have **no approver allowlist, no signed decision token, no digest or version check, no expiry, and no single-use reservation**"

The same open item reappears in Catalyst Mission Control's decision log (E7): "Closes plan item E5: the clone only checked for a non-empty name, so any signed-in tenant user (or any Teams sender) could approve."

From the crown-jewels table in the same section, the invariants the fork lacked (Morgan's column omitted):

> "CJ1 | Tool policy fails closed | `src/governance/toolPolicy.ts` | **ABSENT**"
> "CJ4 | Identity-bound signed approvals | [...] | **0 / 0 / 0**"
> "CJ5 | Structural provenance | `provenance` | **0**"
> "CJ7 | Redaction + correlation IDs | `src/governance/redaction.ts` / `correlationId` | **ABSENT** / 97"

## E7: where each row of Table D1 came from, and the record of 20 to 24 November

Checked on 27 November 2026 against the ECIF Director's working tree, the blueprint Catalyst Mission Control was built from, and its git history. Six rows were already in the source:

- Row 1, no approver allow-list: the open item E5 above.
- Row 3, header trust: the open item G10 above. The defect became exploitable on the Agent 365 host because that host runs with platform authentication off. From Catalyst Mission Control's decision log: "[the Agent 365 host] had platform authentication off, so any caller could send a forged header and be treated as a signed-in tenant user on every guarded route, including gate decisions and the model."
- Row 4, anonymous `/responses`: `src/index.ts` lists `'/responses'` among the paths that skip authentication. `git log -S` dates that line to the fork's first commit (10 May 2026).
- Row 7, a refusal shown as "completed": the 8 August fix in `src/tools/index.ts` returns `{ status: 'denied', reason: ... }` with no error key. Catalyst Mission Control's decision log: "The dispatcher returns `{status:'denied'}` with no error key, so a model attempt at an approval tool looked like a success".
- Row 8, the proof flag and the health check: `src/mission/agenticKanban.ts` sets `dataverseBacked: true` (added in a commit of 16 May 2026), and `src/index.ts` reports `durableMemory: agentStorage.configured`, which is configuration, not reachability.
- Row 9, raw text: the source has no redaction module (CJ7 above). The Agent 365 exporter that also carried raw text arrived with the merge.

Three rows came from code written during the rebuild, per Catalyst Mission Control's decision log:

- Row 2: "The first client omitted it, so every approval from the new UI would have returned 400 under the digest check above."
- Row 5: the new interface's panels.
- Row 6: the Agent 365 SDK 2.0 merge, "With `USE_AGENTIC_AUTH` off nothing intercepted a notification, so it would have run the full chat tool loop".

The 42 tests behind "Verified 20 Nov 2026" are those at Catalyst Mission Control's last commit that day (`5bdabb5`, 15:28 UTC): 8 in `test/domain.test.cjs`, 7 in `test/flux.test.cjs`, 16 in `test/mission.test.cjs` and 11 in `test/tools.test.cjs`. None came from the source: the baseline commit (`a1097f7`, taken from the ECIF Director's full working tree) contains no test files, and every test file was added on the morning of 20 November (`f8bc063` at 08:52 UTC and `1c71050` at 09:10 UTC). Their approval tests include refusals, quoted by name: "NEVER_MODEL_TOOLS stay hidden from the model and denied by the dispatcher", "HITL seeds mirror domain gates and the approval controls are unchanged" (the approval tools are not visible to the model), "a recorded HITL decision is final: no second decision, no unknown request", "D3: a decision without an authenticated approver identity is rejected and leaves the gate pending" and "model tools validate input and never approve anything". None refuses a decision made by someone who is not an approver; the code had no allow-list to refuse with.

The release gate the next day, from the decision log's "Release gate and live state (21 Nov 2026)": "Gate on `integrate` at `77cc586`, before the cutover: `npm run build` passes and `npm test` passes (159 of 159, including the auth boundary and route-guard sweep). `npm run check:ui` is clean and the UI unit tests pass (423 of 423)." Commit `77cc586` is dated 21 November 2026 at 15:31 UTC, and every commit that fixed a row of Table D1 precedes it, including `02a9b07` (the proof flag, 08:44 UTC), `9fb4c7d` (the approver allow-list and digest-bound decisions, 08:56 UTC), `1883836` (the review findings on the Agent 365 merge: redaction, denials shown as denied and the notification guard, 12:00 UTC) and `11f0b6a` (the forged header and `POST /responses`, 13:42 UTC). No governance fix was committed between the gate and the end of 22 November. The 159 are every node test file at that commit (19 files); the 88 and 90 counted on 27 and 28 November (E8, E20) are the six governance test files only. New governance tests that day, quoted by name: "every route either refuses an anonymous caller or is on the public list", "a forged X-MS-CLIENT-PRINCIPAL header opens nothing that an anonymous caller cannot reach" and "a gate decision over HTTP is bound to the approver allowlist and to the digest, and is single-use" (`test/auth-sweep.test.cjs`); "an empty approver allowlist denies everyone; listed object ids and emails are accepted case-insensitively" and "decisions need an allowlisted approver and the digest of what they were shown; refusals leave the gate pending" (`test/hitl-governance.test.cjs`); "agent events and audit events are redacted at the source, so every sink sees the same text" (`test/redaction.test.cjs`); "an email notification is drafted through the governed loop with the read-only subset and nothing is sent" (`test/agent365.test.cjs`); and, in the interface suite, "the model can never record an approval from the UI: decideGate demands a trusted event" (`test/ui/safety.test.cjs`).

The worker plane, from the decision log's rows of 23 and 24 November. What changed: "Flux specialists can run as real, short-lived workers on a separate plane ... They are read-only, site-scoped and draft-only; the engine keeps making zero model calls." Why, in the log's words: "The specialists were logical roles in one process; the capstone needs dynamic, ephemeral agents", whose usage is measured rather than asserted. (The log's own sentence ends on cost; it predates the 24 November sweep that stopped calling dollars measured, and this paper says that usage is measured and the dollars priced.) Who may start them: "a signed-in person by default ... The model only through `runSiteShift` with `liveWorkers: true` and an hourly allowance (`FLUX_TOOL_LIVE_SHIFTS_PER_HOUR`, default 6, fails closed) ... The scheduler, the scheduled-secret route and the end-of-day run stay deterministic unless `AUTONOMOUS_WORKDAY_WORKERS=on`." Why: "A model or a timer must not be able to spend money or start workloads without a person choosing it." The code at the same commit, `src/factory/liveBudget.ts`, is more exact about scheduled calls: "The workday route. A person pressing the button chose live workers unless the request declines them; a call made with the scheduled secret runs them only when its body asks (workers:'on') or the operator opted in." The 24 November workday (E25) was such a call: its request body asked for `"workers": "on"`, with `"deliverDigest": false`.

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

The decision the paper's copy test comes from, in the same record's decision log for 8 August 2026:

> "**Build the governance conformance suite (K4) first** | §13's audit was run by hand and found a live repo where the model could approve its own dollar-bearing gates. That has to be a command, not an afternoon. It gates factory generation, scores ECIF, [...] and — critically — makes the claim demonstrable to someone who is not us"

> "**K4** | **Conformance suite** | **The highest-leverage new thing in this document.** An executable version of §13's audit that scores *any* worker 0–7 on the crown jewels."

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
| Priced cost | US$0.00839205: the token count priced at list rates, not a bill. The receipt's own field name calls it "measured"; it is priced |
| `mutationMode` and scope | read-only; one resource group in the author's demonstration tenant |
| `job.replicaTimeoutSeconds` | 900 |

From the Flux design record: one queue item triggered a Container Apps job execution from zero; the managed identity reached the model and the read-only inventory and cost sources; a duplicate dispatch resolved to the same task; KEDA returned the plane to zero; no write capability was available. The record also states its own boundary: this was a smoke producer inside the private network, not Morgan's deployed application dispatching work end to end.

From the same record, its vocabulary and its rule on authority:

> "**Morgan Flux** is the name for Morgan's dynamic specialist-agent system.
> - **Core Morgan** is the persistent orchestration and accountability plane.
> - A **Flux Agent** is one temporary, task-bounded specialist with an injected persona and a server-approved capability set.
> - A **Flux Cycle** is dispatch → claim → execute → evidence commit → teardown.
> - The **Flux Ledger** stores task outcomes, token usage, latency, model cost, provenance, and model-routing decisions."

> "The model may propose task decomposition and persona wording. It cannot mint a tool implementation, endpoint, tenant, identity, RBAC role, secret, or mutation authority."

## E23: Flux as built, 18 and 19 November 2026

From `docs/morgan-flux-feature-catalogue.md`, the status of each part at the end of the session (the environment's name is removed):

> "**P0: on-demand inventory and cost worker** | **Verified live in [the demonstration tenant].** A private producer triggered one worker, which read two Azure sources, saved evidence and scaled back to zero. This did not test the CFO web app."

> "**P1: shared Regulation Analyst** | **Implemented and image-tested, not deployed.** The rules and reviewer lifecycle ran against synthetic purchase facts."

> "**Orb Atlas: desktop lifecycle visualisation** | **Built and browser-tested locally.** The interface distinguishes an illustrated scenario, a recorded [demonstration tenant] result and events actually observed by Morgan."

> "**Factory blueprint and model steering** | **Implemented and tested.** The Factory generates contracts, not permissions. The model router uses recorded outcomes, but no live head-to-head model comparison was performed."

On the ledger's model steering:

> "Once a profile has at least three observations, its observed success rate must meet its quality floor. If none qualify, routing fails rather than silently selecting an unsuitable model."

> "This is the session's **self-learning** feature: prior outcomes inform a bounded choice among operator-approved models. It is not model retraining, and a completed task with evidence is not an independent grade of answer quality."

The router's code agrees: a profile with fewer than three recorded outcomes stays eligible, one with three or more must meet its quality floor, and if none remains it throws "All eligible model profiles are below their observed quality floors." (`src/orchestrator/ephemeralModelRouter.ts`).

On Orb Atlas, the view of the cycle:

> "A dotted route appears before a specialist forms. Labels explain the proposed job, purpose, status and time-to-live; smaller orbs attach for its tools, knowledge and connectors. Signals show requests, replies and evidence transfers. During teardown, bindings retract before the temporary agent disappears."

On the shared reviewer:

> "Each gets a stable request ID and a caller-bound finding with a source, revision and section. [...] Duplicate messages do not reopen completed work; expired, cancelled or mismatched requests cannot unblock it."

> "These lab findings make **zero model calls** and confer no authority to spend money, change access, retain data or certify compliance."

On using Flux for another customer's core, two of its four steps:

> "1. **Copy the portable output, not this repository.** Take the Factory-generated core, pack definitions and bundled runtime. Do not copy `.env`, managed identities, prior findings, finance policy, tenant settings or the [demonstration tenant's] release scripts."

> "4. **Prove the boundary before going live.** Run one cited mission, try a forbidden action, omit a connection, and try the same work under a different tenant or scope. A denied plan must not invoke even its first tool."

## E24: Flux's clean-copy acceptance, 19 and 28 November 2026

From the same catalogue, the first run:

> "**Clean-copy acceptance (19 November 2026).** Factory CLI and Studio accept an opt-in `fluxCore: { manifest, packs }`; older blueprints keep their existing generator. Independent QA generated Facilities and Library projects and relocated the output outside both repositories. Facilities returned separate work-order and contract citations and rejected vendor contact; Library returned a shelf finding only after its own adapter was bound. Cross-tenant, cross-scope, missing-binding and inherited-finance requests made zero connector calls. The three runtime distribution files matched byte-for-byte across Factory, Morgan and the copies."

The re-run on 28 November 2026, against the SDK snapshot in the capstone repository, is the receipt [`receipt-flux-portability-2026-11-28.txt`](receipt-flux-portability-2026-11-28.txt): 13 checks passed, and the six instrumented refusals reached no connector.

## How to verify

1. Obtain the file from the author, compute its SHA-256 (for example `Get-FileHash -Algorithm SHA256 <file>` in PowerShell) and compare it with the table above.
2. For committed records, check out the stated commit and compare.
3. For the measurements, the Catalyst evidence files are in [`../../deck/evidence/`](../../deck/evidence), and the figures used in the paper are in [`../../deck/facts.js`](../../deck/facts.js).
4. The 27 and 28 November 2026 test, smoke and probe receipts behind Table D2, and the 28 November re-run of Flux's portability harness (E24), are in this folder (the files named `receipt-…`).
