# Microsoft Agent 365 Preview Compatibility

Last reviewed: 2026-05-08

This project tracks Microsoft Agent 365 and Microsoft 365 Agents Toolkit as preview-moving dependencies. Refresh this file before changing generated Microsoft 365 agent scaffolding.

## Current Direction

- Use Microsoft 365 Agents Toolkit for project scaffolding, validation, packaging, publishing, environment management, and Microsoft 365 app lifecycle actions.
- Use Microsoft 365 Agents SDK for custom engine agents that need to surface across Microsoft 365 Copilot, Teams, web, email, SMS, and other channels.
- Use Agent 365 SDK as an enterprise layer over agents built with any agent framework: identity, Work IQ/MCP access, observability, notifications, security, lifecycle, and blueprint governance.
- Do not base new generated projects on TeamsFx SDK patterns. Microsoft docs state TeamsFx SDK is deprecated for new Microsoft 365 Copilot extensions, Microsoft 365 agents, and modern Teams app scenarios.
- Keep Microsoft Agent Framework / Foundry support as a generated runtime option, but separate it from the Agent 365 governance layer.

## Current Package Anchors

Registry checks on 2026-05-06 found:

| Package | Current package/version observed | Blueprint use |
| --- | --- | --- |
| `@microsoft/m365agentstoolkit-cli` | `1.1.10` | Optional external CLI for generated repo lifecycle checks: `atk doctor`, `atk validate`, `atk package`, `atk upgrade`. |
| `@microsoft/m365agentsplayground` | `0.2.24` | Preferred local Microsoft 365 Agents Playground package name. |
| `@microsoft/teams-app-test-tool` | `0.2.24`, with alpha `0.2.25-alpha.20260427-8ab7f58.0` | Backward-compatibility path only; registry text points users toward `@microsoft/m365agentsplayground`. |
| `@microsoft/agents-hosting` | `1.5.1` observed; generated repos pin `1.4.2` | Microsoft Agents SDK JavaScript hosting package used by Morgan-style custom engine agents. The generator pins `1.4.2` until the preview/beta line clears the transitive `axios` and `uuid` audit findings. |
| `Microsoft.Agents.A365.DevTools.Cli` | `--prerelease` dotnet global tool | Agent 365 DevTools CLI used by generated repos for `a365 setup all`, `a365 publish`, and `a365 deploy`. |
| `@microsoft/opentelemetry` | `1.0.1` | Agent 365 observability SDK anchor emitted into generated repos. |
| `@microsoft/agents-a365-observability` | `1.0.0` | Agent 365 observability package emitted into generated repos. |
| `@microsoft/agents-a365-runtime` | `1.0.0` | Agent 365 runtime package emitted into generated repos. |
| `@microsoft/agents-a365-observability-hosting` | `1.0.0` | Agent 365 observability hosting package emitted into generated repos. |

## Toolkit Concepts To Model

- `atk new` supports app/agent creation with capabilities such as `declarative-agent`, `basic-custom-engine-agent`, and `weather-agent`.
- `atk provision`, `atk deploy`, `atk package`, `atk validate`, `atk publish`, `atk preview`, and `atk upgrade` should be modeled as optional lifecycle checks for generated repos.
- Generated repositories should include an `appPackage` and environment model where Microsoft 365 publishing is enabled.
- Generated repositories should be able to use Microsoft 365 Agents Playground for local agent testing without a developer tenant, tunneling service, or app/bot registration.
- MCP plugin generation should support Microsoft 365 Agents Toolkit v6.3.x-or-later behavior for adding tools from an MCP server to declarative agents.

## Agent 365 Blueprint Implications

Agent 365 defines a tenant-approved agent blueprint as a governed template for agent instances. The Morgan Agent Blueprint generator should therefore generate two related things:

1. A deployable custom engine agent repository.
2. Metadata and CLI artifacts that can map to an Agent 365 blueprint: capabilities, Work IQ/MCP tool access, security and compliance constraints, audit requirements, lifecycle metadata, governance policy hooks, `a365.config.template.json`, `manifest/manifest.json`, and Agent 365 MCP `ToolingManifest.json` entries.

Foundry hosted Responses proof is not sufficient Agent 365 proof. A production role also needs recorded API Based AI coworker `a365 setup all --m365`, Teams Graph notification endpoint registration, Teams Developer Portal blueprint configuration, Microsoft Agent 365 Frontier tenant enablement, agent-user Microsoft 365 license assignment, `a365 publish`, and `a365 deploy` or CLI-supported deploy outcome evidence plus non-secret IDs from `a365.generated.config.json`.

Production test note from 2026-05-09: installed Agent365 CLI `1.1.176+f58fdbcd84` completed standard non-M365 `a365 setup all` for the COO blueprint, reported `publish` as a blueprint-based no-op, and did not expose a top-level `deploy` command. The guided setup doc and Teams Developer Portal flow require an API Based AI coworker path for Microsoft 365 message delivery: `a365.config.json` must contain a real HTTPS `messagingEndpoint`, setup must run with `--m365`, and the Teams Developer Portal blueprint URL must be configured as `API Based` with that notification URL. Microsoft Learn's create-instance troubleshooting also makes tenant Frontier enablement and agent-user licensing part of the instance-creation proof: if Teams cannot create/request an instance, verify Microsoft Agent 365 Frontier is enabled for the tenant, and assign appropriate Microsoft 365 licenses such as E5/equivalent, Teams Enterprise, and Microsoft 365 Copilot where required. The generator now emits an API Based readiness verifier plus a deploy compatibility wrapper.

## Refresh Checklist

Before changing Microsoft 365/Agent 365 scaffolding:

1. Search Microsoft Learn for Microsoft Agent 365 SDK and CLI.
2. Search Microsoft Learn for Microsoft 365 Agents Toolkit overview and CLI.
3. Search Microsoft Learn for Microsoft 365 Agents SDK custom engine agents.
4. Check the `microsoft/Agent365-devTools` repository for CLI command and manifest shape changes.
5. Check registry metadata for `@microsoft/m365agentstoolkit-cli`, `@microsoft/m365agentsplayground`, `@microsoft/agents-hosting`, and Agent 365 SDK packages.
6. Re-run generated repo package validation with the latest compatible `atk` CLI where available.
7. Re-run generated repo `npm run agent365:verify`, `npm run agent365:verify:api:production`, and `a365 setup all --m365 --dry-run` where tenant prerequisites and a public messaging endpoint exist.
8. Update this file with the review date and any breaking changes.

## Source Pages Reviewed

- Microsoft Agent 365 SDK and CLI: `https://learn.microsoft.com/microsoft-agent-365/developer/`
- Microsoft 365 Agents Toolkit overview: `https://learn.microsoft.com/microsoftteams/platform/toolkit/overview-agents-toolkit`
- Microsoft 365 Agents Toolkit CLI: `https://learn.microsoft.com/microsoftteams/platform/toolkit/microsoft-365-agents-toolkit-cli`
- Create and deploy an agent with Microsoft 365 Agents SDK: `https://learn.microsoft.com/microsoft-365/copilot/extensibility/create-deploy-agents-sdk`
- Build plugins from an MCP server for Microsoft 365 Copilot: `https://learn.microsoft.com/microsoft-365/copilot/extensibility/build-mcp-plugins`
- Agent365 DevTools repository: `https://github.com/microsoft/Agent365-devTools`
- Agent instance creation and troubleshooting: `https://learn.microsoft.com/en-us/microsoft-agent-365/developer/create-instance#cant-create-agent-instance-in-teams`
