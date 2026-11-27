# Morgan Agent Blueprint Implementation Passes

Review date: 2026-05-06

This plan turns Morgan D-CFO from a one-off working agent into a reusable blueprint generator for CFO, COO, CEO, and future digital workers. Each pass has a concrete acceptance gate so the recursive loop can prove that nothing important was lost.

## Pass 0 - Current Preview Guard

Goal: keep Microsoft Agent 365, Microsoft 365 Agents Toolkit, Microsoft Agents SDK, and Foundry assumptions current.

Build items:
- Refresh package anchors with `npm run check:m365`.
- Keep `docs/microsoft-agent-365-preview-compatibility.md` dated.
- Keep generated scaffolds aligned to Microsoft 365 Agents Toolkit and Agent 365 governance, not legacy TeamsFx-first patterns.

Acceptance:
- Preview package check runs.
- Any generated Microsoft scaffold references the compatibility doc and supports Toolkit validation commands.

## Pass 1 - Inventory And Nothing-Lost Matrix

Goal: inventory Morgan read-only and convert observed systems into a machine-readable traceability contract.

Build items:
- Source-file scan.
- Endpoint catalog.
- Environment catalog.
- Role-bound term catalog.
- Canonical capability matrix.

Acceptance:
- `.generated/morgan-inventory/nothing-lost-matrix.md` and `.json` exist.
- All Morgan source groups are marked observed or intentionally partial.

## Pass 2 - Blueprint Schema And Role Contract

Goal: make role, autonomy, tools, integrations, governance, and verification configurable.

Build items:
- Extend feature IDs for CorpGen harness, Microsoft IQ, Beta Starfield, agent federation, and Azure comms.
- Role packs for CFO, COO, CEO, and specialist workers.
- Job description and operating contract emitted into generated repos.

Acceptance:
- `examples/coo.blueprint.json` validates.
- Generated repo contains role-specific job description, autonomy principles, escalation rules, and success measures.

## Pass 3 - Mission Control Operating Loop

Goal: generate the core worker operating system.

Build items:
- Mission Control snapshot.
- Operating cadence.
- Key tasks.
- CorpGen-style workday run.
- EOD/digest proof object.
- Task record ledger.

Acceptance:
- Generated repo exposes `/api/mission-control` and `/api/mission-control/run-workday`.
- `npm run verify` in generated repo proves a workday run returns task evidence and digest status.

## Pass 4 - Tool Dispatcher And Microsoft IQ

Goal: generate a deterministic tool layer that can later be replaced with live tenant data.

Build items:
- Tool catalog.
- Microsoft IQ capability map.
- WorkIQ, Foundry IQ, and Fabric IQ demo adapters.
- Finance/report/action tool stubs.
- Trace events for tool calls.

Acceptance:
- Generated repo exposes `/api/tools`, `/api/workiq/status`, and `/api/microsoft-iq`.
- Tool calls record audit/Agent Mind events.

## Pass 5 - MCP, Graph, And WorkIQ Connectors

Goal: preserve Morgan's Agent 365 MCP and Microsoft Graph patterns in generated repos.

Build items:
- Tooling manifest.
- WorkIQ server access map.
- Graph fallback readiness contract.
- OBO/client-credential notes.
- Tenant-safe placeholders only.

Acceptance:
- Generated repo contains `ToolingManifest.json` and `.env.template` placeholders for MCP/Graph.
- Readiness endpoints distinguish live MCP/Graph from deterministic demo mode.

## Pass 6 - Beta Starfield / Agent Mind

Goal: generate a visible operating graph, not only JSON APIs.

Build items:
- Starfield graph model.
- Agent Mind nodes for role, tasks, tools, Microsoft IQ, WorkIQ, Azure comms, governance, and worker mesh.
- Static Mission Control page.

Acceptance:
- Generated repo serves `/mission-control` and `/api/mission-control/mindmap`.
- Smoke verification confirms the graph has nodes and links.

## Pass 7 - Azure Comms And Voice Readiness

Goal: preserve Azure Communication Services, Teams federation, realtime endpoint, and voice/avatar contracts.

Build items:
- ACS/Teams calling readiness model.
- Federation admin command template.
- Teams-call status endpoint.
- Voice/avatar env placeholders.
- Future live-call adapter boundary.

Acceptance:
- Generated repo exposes `/api/mission-control/teams-call/status`.
- Status reports ACS, host, realtime, federation resource, and video roadmap readiness separately.

## Pass 8 - Worker Mesh And Sub-Agent Federation

Goal: generate multi-worker organizations, not single-role shells.

Build items:
- CFO, COO, CEO role mesh.
- Handoff contract.
- Signed evidence placeholder.
- Specialist agent slots for Avatar, Kanban, Research, Market, HR, and IT/Operations.

Acceptance:
- Generated repo exposes worker mesh in Mission Control.
- Handoff objects name source, target, reason, expected output, and evidence requirement.

## Pass 9 - Storage, Observability, And Governance

Goal: make enterprise controls visible before live deployment.

Build items:
- In-memory ledger with durable storage boundary.
- Application Insights readiness.
- Agent 365 governance metadata.
- Audit requirements and policy hooks.
- Human approval boundaries.

Acceptance:
- Generated repo contains `agent365.blueprint.json` and event/audit APIs.
- Mission Control shows readiness for storage, observability, policy, and approval controls.

## Pass 10 - Foundry / Responses Hosting

Goal: make generated repos deployment-ready for Microsoft Foundry hosted-agent patterns.

Build items:
- `agent.yaml` with hosted/responses metadata.
- `/responses` compatibility endpoint.
- Dockerfile and `.foundry/agent-metadata.yaml` for hosted-agent/container handoff.
- Model-selection placeholders that do not overwrite user env values.

Acceptance:
- Generated repo starts locally and accepts a `/responses` smoke request.
- Deployment artifacts are present but inert until configured.

## Pass 11 - Wizard Wiring

Goal: make the local wizard generate complete worker repos without editing JSON by hand.

Build items:
- Role selection.
- Capability toggles.
- Agent 365 integration selectors.
- Plan preview.
- Inventory/matrix panel.
- Generate/verify job history.

Acceptance:
- Wizard calls server APIs for catalog, plan, inventory, matrix, and generation.
- Generated file list is previewed before write.

## Pass 12 - Verification, CI, And Recursive Expansion

Goal: enforce the nothing-lost loop every time templates change.

Build items:
- Generated repo verifier.
- Matrix-to-backlog converter.
- CI workflow.
- Snapshot tests for generated files.
- Artifact diff report.

Acceptance:
- `npm run verify:e2e` in the blueprint workspace validates schema, build, inventory, generated repo, and smoke checks.
- New Morgan capabilities cannot be added without either template coverage or an intentional backlog entry.

## Current Build Target

This pass implements the first material blueprint build: generated worker repos now include a reusable agent turn loop, Mission Control operating loop, role/job contract, finance/report/identity tools, Microsoft IQ tool catalog, WorkIQ/MCP manifest, Azure comms readiness, voice/avatar readiness shell, value dashboard, storage/security readiness, callback scheduler contract, Beta Starfield graph, CorpGen workday proof, expanded worker mesh, Foundry `/responses` endpoint, Agent 365 metadata, Foundry metadata, Dockerfile, original Morgan coverage ledger, generated debug/tasks, generated-output wiring verification, and smoke verification.
