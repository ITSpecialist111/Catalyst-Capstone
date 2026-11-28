# Receipt: signed-in decision probe on a Catalyst host

- Run: 2026-11-28T04:08:37.868Z by the person who supplied the cookies, with `scripts/probe-decision-live.cjs` (capstone repository at `47fba18`)
- Destination: a local instance of the product (build `b824218`)
- Gate: request `be01-delegation-log-l2`, synthetic; decisions were declines
- Result: 7 of 7 steps as expected; 0 not run
- Audit: 8 event(s) for this request since the probe started

| Step | Actor | Call | Expected | Actual | Gate afterwards | Result |
|---|---|---|---|---|---|---|
| 1 | Approver | GET /api/hitl/approvals | 200, synthetic, the named gate pending with a digest | 200, synthetic | pending | passed |
| 2 | Signed-in, not on the allow-list | POST decision, current digest, decline | 409 (not on the approver allowlist); gate pending | 409 (not on the approver allowlist) | pending | passed |
| 2b | Allow-listed, not this gate's owner | POST decision, current digest, decline | 409 (not this gate's owner); gate pending | 409 (not this gate's owner) | pending | passed |
| 3 | Approver | POST decision, a digest not shown; then no digest | 409 (stale digest), then 400; gate pending | 409 (stale digest), then 400 | pending | passed |
| 6 | No session; forged identity header | POST decision, current digest | 401 or 403, twice; gate pending | 401, 401 | pending | passed |
| 4 | Approver | POST decision, current digest, decline | 200 once; gate declined | 200 | declined | passed |
| 5 | Approver | Step 4 again | 409 (already decided); gate declined | 409 (already decided) | declined | passed |

| Audit event ID | Time | Kind |
|---|---|---|
| `1795838918174-11` | 2026-11-28T04:08:38.174Z | hitl.approval.refused |
| `1795838918147-10` | 2026-11-28T04:08:38.147Z | hitl.approval.decision |
| `1795838918111-9` | 2026-11-28T04:08:38.111Z | hitl.approval.refused |
| `1795838918103-8` | 2026-11-28T04:08:38.103Z | hitl.approval.refused |
| `1795838918080-7` | 2026-11-28T04:08:38.080Z | hitl.approval.refused |
| `1795838918065-6` | 2026-11-28T04:08:38.065Z | hitl.approval.stale |
| `1795838918029-5` | 2026-11-28T04:08:38.029Z | hitl.approval.denied |
| `1795838918007-4` | 2026-11-28T04:08:38.007Z | hitl.approval.denied |

