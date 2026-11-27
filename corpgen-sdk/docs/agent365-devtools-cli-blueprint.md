# Agent 365 DevTools CLI Blueprint Path

The Foundry hosted Responses proof and the Agent 365 tenant deployment proof are separate gates.

A generated Morgan blueprint repository now includes Agent365 DevTools CLI and SDK artifacts:

- `a365.config.template.json` for `a365 setup all`
- `a365.config.json` for API Based AI coworker setup with a real `messagingEndpoint`
- `agent365.sdk.json` for the generated SDK/CLI evidence map
- `manifest/manifest.json` for Microsoft 365 app packaging
- `ToolingManifest.json` with Agent 365 MCP fields
- `manifest/agenticUserTemplateManifest.json` for the agentic user template
- `src/agent365Sdk.ts` for SDK package/status evidence
- `/api/messages` and `/api/agent365/status` runtime routes
- `verification/agent365-cli-readiness.mjs` for local Agent 365 contract checks
- `verification/agent365-api-readiness.mjs` for API Based notification endpoint checks
- `docs/agent365-cli-deployment.md` for the generated repo deployment runbook

## CLI Flow

Install or update the preview CLI:

```bash
dotnet tool install --global Microsoft.Agents.A365.DevTools.Cli --prerelease
# or
dotnet tool update --global Microsoft.Agents.A365.DevTools.Cli --prerelease
```

Validate prerequisites:

```bash
a365 -h
az account show
npm run agent365:verify
npm run agent365:verify:api:production
```

Run a dry-run before applying tenant changes:

```bash
a365 setup all --m365 --dry-run
```

API Based AI coworker setup requires `a365.config.json` with `aiTeammate=false`, `useBlueprint=true`, and `messagingEndpoint=https://<public-host>/api/messages`.

For the COO production slice, `npm run deploy:coo-agent365-api` deploys `.generated/coo-agent` as an Azure App Service container and writes the resulting public `/api/messages` URL back to `a365.config.json`.

## Tenant And Licensing Gate

Microsoft Learn's create-instance troubleshooting calls out two production prerequisites that are separate from the API endpoint and CLI setup:

- If the agent appears in Teams but **Request Instance/Create Instance** is unavailable or fails, the likely root cause is that Microsoft Agent 365 Frontier is not enabled for the tenant. A tenant administrator must verify or enable Frontier before instance creation can complete.
- Agent users need the appropriate Microsoft 365 licenses to use Microsoft 365 services. Common requirements include Microsoft 365 E5 or equivalent, Teams Enterprise, and Microsoft 365 Copilot when Copilot features are used.

Treat tenant Frontier enablement and agent-user license assignment as production evidence. Record the evidence before claiming the Teams/Admin Center hiring flow is complete.

Production Agent 365 proof requires these commands to complete and be recorded:

```bash
a365 setup all --m365
a365 publish
a365 deploy
```

Observed on 2026-05-09 with Agent365 CLI `1.1.176+f58fdbcd84`: `setup all` creates/registers blueprint-based agents, `publish` reports that there is nothing to publish for blueprint-based agents, and no top-level `deploy` command is exposed. Generated repos therefore include `verification/agent365-deploy-compat.mjs`, which runs `a365 deploy` when available and otherwise records the current CLI's blueprint-registration behavior.

After setup, open `https://dev.teams.microsoft.com/tools/agent-blueprint/<agentBlueprintId>/configuration`, set Agent Type to `API Based`, set Notification URL to the configured `messagingEndpoint`, and save.

Record non-secret evidence from `a365.generated.config.json`, CLI output, Teams Developer Portal configuration, tenant Frontier enablement, agent-user license assignment, package publishing, deployment, Microsoft 365/Teams hiring validation, and Teams chat smoke testing in the role deployment log.
