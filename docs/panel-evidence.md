# Panel evidence | Catalyst, Case Study 7

**Recommendation:** pilot supervised site coordination in Belgium, not automated clinical decisions. The supplied case sets a seven-month activation baseline across a sponsor running 120 trials and 900 sites. A 40% improvement would imply **4.2 months**, not an achieved result. Recruitment attainment of 75% and 30% lower monitoring cost are also **case targets**. Establish denominators and a comparator with Clinical Development before a pilot.

## Under-two-minute demonstration

| Time | Show | Say |
|---|---|---|
| 0:00–0:20 | Open the pressure shift Mission Control on its headline, not the architecture. | “Four decisions are still with people. Catalyst could schedule an internal review, but it could not contact a participant or file an amendment.” |
| 0:20–0:50 | Open the CTIS card and show its source and sponsor role. | “Preparation is not permission. Replacing the document invalidates a decision tied to its digest.” |
| 0:50–1:20 | Compare pressure against routine; expand the lifecycle in the report. | “Same supervisor. Two temporary specialists here, none there. The engine is code, so we don't pay a model to check whether a flag is present.” |
| 1:20–1:50 | Show one country-level handoff and a measured run receipt. | “Five synthetic sites prove the handoff contract, not the benefits at 900 sites. Fund a Belgian shadow pilot; retain the human gates.” |

Rehearse with a clock; these are allotted times, not a measured presentation result. If the browser fails, open the paired `brief.md`. If execution fails on stage, open a previously saved receipt and label it **recorded**, not live.

**Update, 24 Nov 2026: the specialists can now also run live.** The demonstration above, `npm run evaluate` and the local commands in the README use this repository's deterministic reference implementation: the engine and its in-process specialists make zero model calls. The deployed Catalyst product (the Catalyst-Capstone-Mission-Control repository) can additionally run each specialist as a real, short-lived Azure Container Apps Job execution that scales from zero and back to zero, calling gpt-5-mini through Foundry with read-only, site-scoped tools over four live stand-in systems that hold synthetic data. That was proved on the Diamond tenant on 23 November 2026: the plane's smoke test passed 31 of 31 checks (including a negative control: the same pressure note for healthy site NL-01 came back “not confirmed”, 2 of 2), Catalyst's own code passed 27 of 27, and the deployed host dispatched 7 of 7 workers with its own managed identity. Measured over six runs of five specialists for BE-01: about 22,000 to 27,000 tokens, 10 to 11 model calls, 48 to 107 s from click to last result; priced at list rates that is about US$0.016 to US$0.018 a shift, an estimate and not a bill. The engine still makes zero model calls, every worker output is a draft on a pending gate, and nothing was run at portfolio scale. The evidence is in the Catalyst-Capstone-Mission-Control repository (`docs/specialist-worker-plane.md`, `docs/evidence/`) and, as copies, in `deck/evidence/`.

## Twenty criteria, evidence and gaps

Short descriptions below are an evidence index, not substitute scoring descriptors. The [pinned participant rubric](https://github.com/ITSpecialist111/Capstone-v2-Catalyst/blob/68eb6d1b6d1dc8deb0ef42bab00687b8f234ffe2/CAPSTONE-RUBRIC.md) is authoritative. The [README's rubric alignment](../README.md#6-rubric-alignment) is the current, fuller map from each criterion to what was built, the evidence and the gap; this table is the earlier index and the source of the demonstration above.

| Criterion | Evidence to show or obtain |
|---|---|
| A1 Architecture | Factory definition, scoped adapters, supervisor and role lifecycle. Show how a site boundary limits a failure. No 900-site load proof. |
| A2 Trade-offs | Rules vs model for flag checks; ephemeral vs permanent specialists; local receipts vs managed durable storage. Explain the cost and failure trade-off of each. Ephemeral workers cost about US$0.016 to US$0.018 a shift (priced at list rates from usage measured on the live plane, not billed) but take 48 to 107 s, mostly Azure starting each worker from zero; the always-on comparison (US$23.75 a day for five hosted agents) is modelled, never measured. |
| A3 Security and responsible AI | Cross-site denials, fail-closed missing facts, no patient records, expiring signed draft, replay rejection. Tampering by a local administrator and real identity governance remain out of scope. |
| A4 Implementation | Five work streams under pressure and a reduced routine flow; bring the actual result files. Declare precisely which external actions are disabled. |
| A5 Operations | Run `npm run evaluate`; show local p50/p95, decision counts, specialist counts and zero inference in the local engine. For the live worker plane show the measured wall-clock (48 to 107 s in six runs) and the priced cents a shift. No SLA, billed cloud cost or pilot KPI is claimed. |
| A6 AI and evaluation | Defend why routing needs no inference (the engine is code) and why the specialists' model-backed live check is separate, measured (10 to 11 calls, about 24,000 tokens a shift) and tested with a negative control. The cost/quality router is a what-if, not a model contest. Before production, use a frozen blinded set, human adjudication, two approved models and actual latency/token receipts. |
| A7 Autonomy | Change the event case: the supervisor selects different capabilities and creates/releases different workers. A missing signal produces a hold rather than a guessed answer. |
| B1 Narrative | Open with avoidable site delay, compare options, recommend a bounded pilot, close with the sponsor decision. |
| B2 Audience | CMO: what cannot happen; CFO: cost per completed handoff; architect: how tenant, scope and permission checks work. |
| B3 Demo | Follow the 110-second sequence above; keep the Markdown fallback open. |
| B4 Q&A | “Does this improve site activation?” Answer: the case supplies the target; this implementation measures local coordination, not clinical outcomes. |
| B5 Delivery | Time the hook and finish with sufficient Q&A. Confirm the panel's actual slot; don't infer it from older v2 material. |
| B6 Written communication | Use the v3 guide, presenter flow and native evidence. Check the existing v2 presenter materials for stale claims before use. |
| B7 Numbers | Contrast zero vs two specialists and the measured local timings. Label all targets, financial models and recorded runs. |
| C1 Discovery | Ask sponsor, site lead, CRA and CMO where elapsed time is lost; get a baseline for activation time, recruitment attainment, monitoring cost and CTIS time. |
| C2 Disagreement | If a sponsor requests automated submission, restate their speed goal, demonstrate the held draft, and agree how to measure preparation time without removing sign-off. |
| C3 Influence | Recommend two synthetic-to-shadow transitions: read-only scope first, then independent clinical-quality sign-off. Stop if scope leakage or false authority is observed. |
| D1 Substance | Use the portable supervisor plus gate tests as a reference accelerator. Add the author's own verified engagement observation; do not fabricate one. |
| D2 Publish-readiness | Provide reproducible setup, source and limitations; review IP, privacy and publication rights, especially for private programme material. |
| D3 Reach | Choose one artifact and obtain genuine acceptance, publication or delivery evidence. Local files and an unsubmitted repository are not dissemination. |

**Programme gates:** A and B are 35 points each, C and D 15 each. Section floors: 21, 21, 9 and 9 respectively; no individual criterion may score 1. Distinction starts at 90 only if all floors are cleared. One artifact is due at least two weeks before panel day; two reviewers assess it, and the panel receives it five business days beforehand. Confirm panel date and masterclass attendance requirements with the programme. Only the assessors award scores.
