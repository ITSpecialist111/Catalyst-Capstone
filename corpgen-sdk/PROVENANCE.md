# CorpGen SDK: provenance of this snapshot

This folder is a curated snapshot of the **CorpGen SDK**, the agent factory I built to turn the digital-employee architecture in Microsoft Research's CorpGen paper into generated, governed workers. The SDK and its `@corpgen/flux-runtime` package are my own work; they are not affiliated with, or endorsed by, the CorpGen paper's authors or Microsoft Research. The code calls itself *Morgan Agent Blueprint* and the private upstream repository is `ITSpecialist111/CorpGen-Agent-Factory`. It is copied here so the capstone holds the whole lineage: the SDK, the core it generated for Catalyst ([`../core`](../core)), and the blueprint that core was generated from ([`../capstone.blueprint.json`](../capstone.blueprint.json)).

## What it is built on

Jaye A., Kumankumah N. B., Biringa C., Patel A. S., Vesal S., Julienne D., Siska C., Meléndez Luján M. R., Twum-Barimah A., Velazco M. and Chen T. *CORPGEN: Simulating Corporate Environments with Autonomous Digital Employees in Multi-Horizon Task Environments.* Microsoft Research, February 2026. [arXiv:2602.14229](https://arxiv.org/abs/2602.14229).

The paper describes the capability architecture of a digital employee: persistent identity, hierarchical planning, isolated sub-agents, tiered memory, adaptive summarisation and experiential learning. It does not publish a harness, and it does not define who may authorise what. This SDK adds that authority layer: blueprint validation, operator-owned capability bindings, readiness gates, planning cost estimates and, in Flux mode, a runtime-enforced capability boundary.

## Source of the snapshot

| | |
|---|---|
| Source | local worktree `Morgan-Agent-Blueprint.worktrees/ephemeral-p0`, branch `feature/ephemeral-agent-factory-p0` |
| Base commit | `0111b6e67416449166782523f8e796af258f88c2` (10 May 2026), plus uncommitted Flux and ephemeral-worker work from November 2026 (16 modified and 13 new files at snapshot time) |
| Snapshot taken | 27 November 2026 |
| Shared runtime | `packages/flux-runtime/index.cjs` (`@corpgen/flux-runtime` 1.0.0) is byte-identical to [`../core/vendor/flux-runtime/index.cjs`](../core/vendor/flux-runtime/index.cjs), to the copy vendored in the Catalyst Mission Control product (`src/flux/core/vendor/flux-runtime/index.cjs`, private repository) and to Morgan D-CFO's `vendor/flux-runtime/index.cjs` (working tree, not committed). SHA-256 `b780af77862f5fa994853f27f1cbd7ac5dcf1309566a46e4f4d09689c92b27b6`, 7,553 bytes, checked on 27 November 2026. Its tests live only here, in `packages/flux-runtime/test/`. |

## What was left out, and why

| Left out | Reason |
|---|---|
| `node_modules/`, `dist/`, `*.tsbuildinfo` | Dependencies and build output; `npm ci` and `npm run build` recreate them |
| `.generated/` | Generated repositories, datasets, evaluators and results; derived, and possibly sensitive |
| `.sensitive-sync/` | Sensitive synchronisation bundle |
| `.foundry/` | Hosted-agent metadata tied to a tenant |
| `verification/` | Deployment journals and proof receipts that name tenant resources. The SDK's README still links to one of them; that file is deliberately not here |
| `.github/`, `.vscode/`, `.git` | A nested workflow would not run here; editor settings; the worktree pointer |
| `docs/ai-agent-handoff-instructions.md`, `docs/copilot-session-summary.md` | Session handover notes holding tenant identifiers and a deployed host name |
| Three tenant-specific container deployment helpers in `scripts/` | They embed deployment details for one tenant |

## What was changed, and why

Every change is a redaction of a tenant identifier, a resource name or a host name. No logic was changed.

- `package.json`: one configuration script was removed because its command embedded tenant identifiers. The other scripts that depend on it need deployment answers that are not part of this snapshot.
- `docs/foundry-cloud-deployment-blueprint.md`: the subscription name, subscription ID and tenant ID became `<subscription-name>`, `<subscription-id>` and `<tenant-id>`; two host names became `<redacted-host>`; one Application Insights resource name became `appi-<redacted>`; and the table of resource groups and resources discovered in the author's demonstration tenant now uses placeholders.
- `docs/rowen-foundry-prompt-proof.md`: the project endpoint host, the resource group, the Foundry account, the project name, a local path and a portal link that encoded the subscription ID became placeholders.
- `packages/engine/src/generatorTemplates.ts`: one example agent-blueprint GUID in a documentation string became `00000000-0000-0000-0000-000000000000`.

After these changes, a scan of every file found no non-placeholder GUIDs, encoded subscription IDs, email addresses, keys, connection strings, Azure host names, discovered resource names or `onmicrosoft.com` domains. The GUIDs that remain are placeholders such as `11111111-1111-4111-8111-111111111111`. Two build scripts keep a default container-registry name, used only when no deployment answers are supplied. An earlier version of this snapshot missed the portal link, the subscription name and the resource table; the walkthrough review of 27 November 2026 found them.

## Verified here

On 27 November 2026, with Node.js v24.19.0, inside this folder:

```powershell
npm ci --no-audit --no-fund    # 150 packages
npm run validate               # build, typecheck and tests: exit 0
npm test                       # 17 tests, 17 pass
```

| Package | Tests | Pass |
|---|---:|---:|
| `@morgan-blueprint/engine` | 7 | 7 |
| `@corpgen/flux-runtime` | 3 | 3 |
| `@morgan-blueprint/schemas` | 6 | 6 |
| `@morgan-blueprint/wizard-server` | 1 | 1 |

`node packages/flux-runtime/test/runtime.test.cjs` needs no install: the runtime has no dependencies.

## Known limits

- **Governance is only partly emitted.** Flux-mode generation emits a capability boundary that the runtime enforces: before any adapter runs, it rejects unknown missions, capabilities not granted to the mission, missing bindings and a tenant or scope mismatch, and it rejects findings that cite no source. Ordinary generated agents still only map and document approval boundaries; they do not get an enforced per-tool approval policy. This is the gap described in the white paper [*Governance Doesn't Copy*](../thought-leadership/README.md).
- **The capability-trace "nothing lost" matrix is incomplete.** `docs/nothing-lost-matrix.md` still marks its rows *Pending*.
- **No cloud path in this snapshot.** Cloud setup commands need deployment answers and tenant resources that were left out; treat them as documentation.
- **There is no licence file in this folder yet.** The author intends to release a curated public kit under the MIT licence once the copyright holder and open-source release approval are confirmed. Until a `LICENSE` file is added here, do not redistribute this folder outside the capstone.

## How it relates to Catalyst

`../capstone.blueprint.json` declares a `fluxCore` with the `trial-operations` pack and five capabilities. This SDK's Flux mode generated [`../core`](../core) from it, and `npm run factory:check` in the repository root regenerates the core into a temporary folder for comparison. Morgan's finance pack and Catalyst's trial-operations pack run on the same versioned runtime: the domain changes, the authority boundary does not.
