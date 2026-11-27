# Morgan Agent Blueprint

Morgan Agent Blueprint is a wizard and CLI generator for creating complete Microsoft Foundry hosted-agent source projects based on the Morgan D-CFO reference architecture.

The generated project is not the final runtime location. It is the source package and container build context that gets pushed to Azure Container Registry and then hosted in Microsoft Foundry as a hosted agent.

Blueprints may optionally declare a bounded read-only ephemeral worker contract. This emits data contracts and an ACA Jobs planning file for an operator-owned Morgan control plane; it does not deploy ACA Jobs, configure identities or RBAC, or authorize capabilities beyond the operator catalog. Optional Flux Ledger model-routing and measured model-cost fields preserve historical payloads while recording operator-owned, evidence-driven economics; prompts and agents cannot choose models, endpoints, prices, identities, or permissions. Agent 365 blueprint instances, Foundry hosted containers, and ACA Jobs remain separate runtime paths.

The first targets are CFO, COO, CEO, and Rowen ECIF Director digital-worker proof templates. The generator keeps Morgan as a read-only reference, extracts generic platform patterns, and emits new role-specific repositories with deterministic mock mode, generated provenance, Mission Control, Microsoft IQ, WorkIQ/MCP readiness, Azure comms readiness, Beta Starfield, CorpGen proof, worker mesh, Agent 365 metadata, and verification reports.

## Packages

- `packages/engine` - deterministic generator core.
- `packages/cli` - command-line entry point for inventory, validation, dry-run, and generation.
- `packages/wizard` - local React wizard shell.
- `packages/wizard-server` - local API for preview, generation, and verification.
- `packages/schemas` - shared JSON schemas and TypeScript schema helpers.

## Standalone Flux cores (opt-in)

Add `fluxCore: { manifest, packs }` to a normal blueprint, or start with `examples/facilities.blueprint.json`.
This selects the **standalone core instead of the hosted scaffold**. No platform features, finance tools,
deployment metadata or operator credentials are copied. Without `fluxCore`, generation is unchanged.
`manifest` has `schemaVersion: 1`, `id`, `packIds` and a `missions` map of mission IDs to ordered capability IDs.
Supply only selected packs; each has `id` and `capabilities`, each capability has `id`, `kind`, `connection`
and `description`. Studio and CLI use the same runtime validator for IDs, kinds, pack references and mission grants.

From the Factory root with existing build dependencies (PowerShell):

```powershell
$env:npm_config_offline = 'true'
npm run validate
$out = Join-Path '.generated' ('facilities-' + [guid]::NewGuid())
node packages/cli/dist/index.js validate examples/facilities.blueprint.json
node packages/cli/dist/index.js generate examples/facilities.blueprint.json $out
node "$out/src/run.cjs" brief demo-1
node "$out/src/run.cjs" vendor-contact demo-2        # expected exit 1: unknown mission
node "$out/src/run.cjs" brief demo-3 vendor-contact  # expected exit 1: denied capability
```

In Studio select **Facilities (read-only Flux core)** and **Preview** or **Generate**. **Author Flux definition**
opens editable manifest/packs JSON, starting from the selected file (or the Facilities fixture when no Flux definition
exists). Edits affect preview and generation but not the source blueprint. Use a new or empty output folder to protect
operator files. No cloud readiness or pricing estimate is needed for this output.

Copy the generated `src/`, `vendor/flux-runtime/`, `domain/` and `operator/` directories as a unit.
The generated README explains how to replace the domain JSON and supply explicit operator bindings for a new project.
Only two public synthetic connections have bundled fixture bindings; new connections have no grants by default.
No npm install, Factory checkout or registry is needed to run it with Node 20+. On success stdout contains
`coreId`, `workflowId`, `runtimeVersion`, `findings` (`capabilityId`, `summary`, `sources`) and `events`
(`kind`, `capabilityId`). On denial the CLI exits nonzero and writes the reason to stderr.

## Local Wizard

Run the API and web wizard in separate terminals:

```bash
npm run server
npm run wizard
```

The wizard opens at `http://127.0.0.1:5174/` and calls the local API on `http://127.0.0.1:8787/` to load catalog data, preview a generation plan, and write a complete generated agent repository.

## Cost Forecast

Previewing a blueprint now calculates a persona-based planning estimate before generation. The Studio shows daily, monthly, and yearly ranges, usage assumptions, top monthly cost drivers, and configuration levers so a builder can compare COO, CFO, CEO, and other templates before writing the repo.

The estimate is also available through the wizard API:

```bash
curl -X POST http://127.0.0.1:8787/api/cost-estimate \
	-H "Content-Type: application/json" \
	-d '{"blueprintPath":"examples/coo.blueprint.json"}'
```

Generated agent repositories include `cost-estimate.json` with the same planning totals and assumptions. The numbers are pre-deployment guidance only; validate real Azure, Microsoft 365, Fabric, Agent 365, Foundry, and model-meter costs against the tenant, region, SKU, and observed usage before production approval.

## Production Readiness

Use the production readiness report to separate local proof, scaffolded cloud contracts, and true production blockers:

```bash
npm run readiness:coo
npm run readiness:cfo
npm run readiness:ceo
npm run readiness:rowen-ecif
```

See `docs/production-readiness-roadmap.md` for the production definition of done and the first cloud promotion slice.

For the COO production slice, run the non-billable local preparation chain:

```bash
npm run prepare:coo-production
```

That prepares deployment answers, the full generated COO repo, the clean Foundry Responses container, P0 eval artifacts, hosted-agent definition, and Foundry MCP deploy manifest. It stops before cloud image build or Foundry agent update.

To continue COO through cloud setup and image promotion after reviewing Azure cost/resource impact:

```bash
npm run setup:coo-cloud
```

## Preview Dependency Policy

Microsoft Agent 365 and Microsoft 365 Agents Toolkit are preview-moving surfaces. Refresh `docs/microsoft-agent-365-preview-compatibility.md` before changing generated Microsoft 365 scaffolding.

Run:

```bash
npm run check:m365
```

## Cloud Configuration

Morgan D-CFO is now the canonical hosted-agent reference. The reusable blueprint should generate real Foundry hosted-agent source packages, while prompt agents remain fast visible proofs. See `docs/morgan-hosted-first-blueprint.md` for the target architecture and Morgan handoff commands.

Before deploying a generated agent to Microsoft Foundry, run the role setup. It collects or reuses deployment answers, provisions Foundry infrastructure, deploys the model, generates source, builds and pushes the hosted-agent image, prepares the Foundry hosted-agent definition, seeds evaluation smoke artifacts, prepares the Copilot/Foundry MCP deploy manifest, and writes readiness evidence.

For Rowen:

```bash
npm run setup:rowen-cloud
```

The answers, setup report, readiness report, hosted-agent definition, and MCP deploy manifest are written under `.generated/deployment/` and are ignored by git. See `docs/foundry-cloud-deployment-blueprint.md` for the greenfield and existing-project flow.

## First Inventory Commands

When this folder is opened directly as a workspace, run:

```bash
npm install
npm run build
npm run configure:rowen-ecif
npm run inventory:morgan
npm run plan:coo
npm run plan:cfo
npm run plan:ceo
npm run plan:rowen-ecif
npm run generate:coo
npm run generate:cfo
npm run generate:ceo
npm run generate:rowen-ecif
npm run prepare:rowen-ecif
npm run verify:generated
npm run verify:e2e
```

Inventory artifacts are written to `.generated/morgan-inventory`.

## Planned Workflow

1. Inventory Morgan D-CFO read-only.
2. Map capabilities into schemas and template packs.
3. Generate CFO, COO, and CEO proof repos in deterministic mock mode.
4. Verify generated file wiring, Foundry metadata, container handoff, endpoints, workday, Microsoft IQ, Starfield, and worker mesh checks.
5. Repeat until the nothing-lost matrix is complete.

See `docs/implementation-passes.md` for the full implementation pass plan.
See `docs/morgan-hosted-first-blueprint.md` for the Morgan-hosted-first architecture decision and generated-agent runtime contract.
See `docs/foundry-cloud-deployment-blueprint.md` for the self-contained Microsoft Foundry hosted-agent deployment contract and questionnaire.
See `docs/production-readiness-roadmap.md` for the production gate model and live Microsoft IQ promotion path.
See `docs/original-morgan-coverage.md` for the subsystem-by-subsystem coverage ledger from the original Morgan D-CFO implementation into the reusable blueprint.
See `verification/rowen-ecif-director-deployment-log.md` for the Rowen ECIF Director deployment journal, pass log, and current blockers.

## Rowen Cloud Deployment Model

Rowen ECIF Director is intended to run as a Microsoft Foundry hosted agent. The local/generated repo is a build artifact, not the destination.

Cloud flow:

1. Run `npm run setup:rowen-cloud`.
2. Ask Copilot to execute `.generated/deployment/rowen-foundry-mcp-deploy-manifest.json` with Foundry MCP tools.
3. Start the hosted agent container in Foundry.
4. Invoke the Foundry agent and attach evaluation/test cases.

Do not treat `prepare:rowen-ecif` as a cloud deployment. It only creates and verifies the deployable source package.

Use `npm run setup:rowen-cloud` as the setup entry point. Use the lower-level commands only when rerunning a failed phase.
