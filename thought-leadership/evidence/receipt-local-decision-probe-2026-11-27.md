# Receipt: signed-in decision probe on a Catalyst host

- Run: 2026-11-27T21:05:57.512Z by the author, with `scripts/probe-decision-live.cjs` as committed alongside this receipt
- Destination: a local instance of the product
- Gate: request `be01-delegation-log-l2`, synthetic; decisions were declines
- Result: 6 of 6 steps as expected; 0 not run
- Audit: 6 event(s) for this request since the probe started

| Step | Actor | Call | Expected | Actual | Gate afterwards | Result |
|---|---|---|---|---|---|---|
| 1 | Approver | GET /api/hitl/approvals | 200, synthetic, the named gate pending with a digest | 200, synthetic | pending | passed |
| 2 | Signed-in, not on the allow-list | POST decision, current digest, decline | 409 (not on the approver allowlist); gate pending | 409 (not on the approver allowlist) | pending | passed |
| 3 | Approver | POST decision, a digest not shown; then no digest | 409 (stale digest), then 400; gate pending | 409 (stale digest), then 400 | pending | passed |
| 6 | No session; forged identity header | POST decision, current digest | 401 or 403, twice; gate pending | 401, 401 | pending | passed |
| 4 | Approver | POST decision, current digest, decline | 200 once; gate declined | 200 | declined | passed |
| 5 | Approver | Step 4 again | 409 (already decided); gate declined | 409 (already decided) | declined | passed |

| Audit event ID | Time | Kind |
|---|---|---|
| `1795813557774-9` | 2026-11-27T21:05:57.774Z | hitl.approval.failed |
| `1795813557743-8` | 2026-11-27T21:05:57.743Z | hitl.approval.decision |
| `1795813557655-7` | 2026-11-27T21:05:57.655Z | hitl.approval.failed |
| `1795813557654-6` | 2026-11-27T21:05:57.654Z | hitl.approval.stale |
| `1795813557640-5` | 2026-11-27T21:05:57.640Z | hitl.approval.failed |
| `1795813557640-4` | 2026-11-27T21:05:57.640Z | hitl.approval.denied |


## Configuration of the local instance

- The Catalyst Mission Control product at commit `6a3f4b8`, built (`dist/`) and started by a throwaway harness on 127.0.0.1 with `NODE_ENV=production`, its own seeded synthetic gates and no platform authentication (no `WEBSITE_AUTH_ENABLED`), so identity comes only from the signed session cookie.
- Test-only secrets: a session-signing secret, a scheduled secret and an approver allow-list holding one test object ID. The two cookies were signed for test identities (an allow-listed approver and a user who is not on the list).
- This shows that the script and the product behave as Appendix C says. It is not a deployed-destination receipt.
