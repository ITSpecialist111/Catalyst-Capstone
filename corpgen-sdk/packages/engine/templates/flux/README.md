# Standalone Flux core

Requires Node.js 20+. No install, account, registry, build or source checkout is needed.
Copy `src/`, `vendor/flux-runtime/`, `domain/` and `operator/` together into an empty directory.
The lock file is generation metadata; it is not needed to run.

1. Replace `domain/manifest.json` with your core ID, selected pack IDs and missions (ordered lists of approved capability IDs). Keep `schemaVersion: 1`.
2. Replace `domain/packs.json` with those packs. Each capability has an `id`, `kind` (`tool`, `service` or `specialist`), logical `connection` and `description`. These are data, not code or permissions.
3. Replace `operator/bindings.cjs` and remove any unused synthetic records. This trusted local module exports `{tenantId, scopeId, bindings}`. Use deployment-controlled identity/scope; do not take them from mission input. Do not copy real credentials. Each connection needs an explicit `capabilityIds` grant and an `async execute({capabilityId, workflowId, tenantId, scopeId, role})` returning `{summary, sources}`. `role` is optional; cite the actual evidence used.
4. Run `node src/run.cjs <missionId> <workflowId> [capabilityId ...]`. Without a subset, the runtime uses the mission's approved list. Unknown missions, disallowed capabilities and missing grants fail closed. For programmatic discovery, use `core.discover(missionId)` on the same core constructed in `src/run.cjs`.

The Facilities example uses only two local fixture records: `node src/run.cjs brief demo-1` prints cited findings. `node src/run.cjs vendor-contact demo-2` and `node src/run.cjs brief demo-3 vendor-contact` must fail. No adapter contacts vendors. Other domains have no bindings by default.
