# Original Morgan D-CFO Blueprint Coverage

Review date: 2026-05-06

This ledger maps the original Morgan D-CFO system to the reusable Morgan Agent Blueprint output. The goal is not to hardcode Morgan's tenant secrets or live production adapters; it is to preserve every architectural subsystem as either generated working mock-mode code or an explicit readiness contract that can be connected later.

| Original Morgan system | Original source evidence | Blueprint output and verification |
| --- | --- | --- |
| Agent runtime loop and tool-call orchestration | `src/agent.ts`, `src/persona.ts`, `src/tools/index.ts` | Generates `src/agent.ts`, `src/persona.ts`, `src/tools.ts`, `/api/agent/turn`, `/responses`, and smoke checks for agent replies. |
| Role, job description, autonomy rules, and behavior contract | `src/persona.ts`, `src/mission/missionControl.ts` | Generates role packs, `missionJobDescription`, operating model docs, autonomy rules, escalation rules, and success measures for CFO, COO, CEO, and future roles. |
| Express host, health, mission routes, auth gates, and readiness | `src/index.ts`, `src/easyAuth.ts`, `src/webSession.ts`, `src/microsoftWebAuth.ts` | Generates `src/index.ts`, `src/security.ts`, health/readiness routes, scheduled-secret readiness, approval boundaries, and auth readiness status. Live EasyAuth wiring remains an adapter boundary. |
| Mission Control operating system | `src/mission/missionControl.ts`, `src/mission/mission-control.html` | Generates `src/missionControl.ts`, `src/mission-control.html`, `/api/mission-control`, task ledger, key tasks, readiness state, and Starfield evidence. |
| CorpGen workday, proof records, digest status, and EOD pattern | `src/mission/missionControl.ts`, `scripts/verify-production-workday.ps1` | Generates `runCorpGenWorkday`, digest delivery status, task record proof, `/api/mission-control/run-workday`, and generated smoke checks. |
| Finance and report tools | `src/tools/financialTools.ts`, `src/tools/reportTools.ts` | Generates deterministic finance/report tool catalog and implementations: P&L, budget actuals, KPIs, anomalies, trends, insights, budget report, weekly briefing, and Teams-safe formatting. |
| Microsoft IQ command layer | `src/tools/iqTools.ts`, `src/tools/index.ts`, `src/mission/mindmap.ts` | Generates WorkIQ, Foundry IQ, Fabric IQ capability map and briefing tools with smoke assertions. |
| WorkIQ MCP and Microsoft Graph connector pattern | `src/tools/mcpToolSetup.ts`, `ToolingManifest.json` | Generates `ToolingManifest.json`, MCP server catalog, WorkIQ readiness, Graph fallback readiness, MCP tool markers, and Agent 365 metadata. Live OBO/client-credential invocation remains an adapter boundary. |
| Agent 365 identity, mailbox, calendar, and invite surface | `src/tools/identityTools.ts`, `manifest/agenticUserTemplateManifest.json` | Generates `getMorganIdentity`, agentic user manifest, mailbox/invite placeholders, and identity readiness. |
| Scheduler, proactive monitor, callbacks, and timer option | `src/scheduler/autonomousWorkdayScheduler.ts`, `src/scheduler/autonomousCallback.ts`, `src/scheduler/proactiveMonitor.ts`, `azure-function-trigger/src/weeklyBriefing.ts` | Generates `src/scheduler.ts`, scheduler status, callback schedule/list/cancel contracts, Azure Functions readiness flag, and callback tool coverage. Live timers and Azure Functions deployment remain adapter boundaries. |
| Voice Live avatar and browser voice shell | `src/voice/voice.html`, `src/voice/voiceProxy.ts`, `src/voice/avatarRoutes.ts`, `src/voice/voiceTools.ts` | Generates `src/voice.html`, `/voice`, `/avatar`, `/api/voice/status`, speech/avatar readiness, and static voice shell. Live WebRTC media remains an adapter boundary. |
| ACS Call Automation and Teams federation | `src/voice/acsBridge.ts` | Generates `src/comms.ts`, `/api/mission-control/teams-call/status`, federation admin command, realtime endpoint readiness, and governed call placeholders. Live media bridge remains an adapter boundary. |
| Sub-agent federation and specialist workers | `src/orchestrator/subAgents.ts`, `src/persona.ts` | Generates `src/federation.ts`, CFO/COO/CEO mesh plus Cassidy, Avatar, AI Kanban, Research, Market Signals, and HR Analytics specialist slots with handoff contracts. |
| Beta Starfield / Agent Mind graph | `src/mission/mindmap.ts`, `src/mission/mission-control.html`, `src/observability/agentEvents.ts` | Generates Starfield graph nodes and links for job, tools, Microsoft IQ, WorkIQ, Azure comms, governance, key tasks, and worker mesh. |
| Cost, ROI, and value dashboard | `src/mission/costModel.ts`, `src/mission/cost-dashboard.html` | Generates `src/valueModel.ts`, `src/value-dashboard.html`, `/mission-control/costs`, `/api/mission-control/costs`, and value smoke assertions. Live Azure Cost Management remains an adapter boundary. |
| Storage and durable mission state | `src/storage/agentStorage.ts`, `src/mission/missionControl.ts` | Generates `src/storage.ts`, Mission Control storage readiness, memory fallback, file/Cosmos readiness, and smoke assertions. Live Cosmos persistence remains an adapter boundary. |
| Observability, audit, and AgentEvent stream | `src/observability/agentAudit.ts`, `src/observability/agentEvents.ts` | Generates `src/observability.ts`, event buffer, event stats, Mission Control recent events, and App Insights readiness. Live OpenTelemetry/App Insights export remains an adapter boundary. |
| Foundry hosted-agent and Responses contract | `src/foundry/responsesAdapter.ts`, `agent.yaml` | Generates `agent.yaml`, `.foundry/agent-metadata.yaml`, `Dockerfile`, `/responses`, and hosted-agent metadata. Live deploy/eval is handled after model/project configuration. |
| Agent 365 governance and manifests | `agent.yaml`, `ToolingManifest.json`, `manifest/agenticUserTemplateManifest.json` | Generates `agent365.blueprint.json`, `manifest/agenticUserTemplateManifest.json`, `ToolingManifest.json`, security constraints, audit requirements, and governance hooks. |
| Deployment, copy-static, and proof scripts | `package.json`, `scripts/copy-static.cjs`, `scripts/deploy-avatar-ui.ps1`, `scripts/deploy-appservice-zip.cjs` | Generates package scripts, static copy script, Dockerfile, VS Code tasks, launch configs, generated smoke test, and root `verify:e2e` proof. Live App Service deployment is intentionally not hardcoded into every generated repo. |
| Wizard and reusable blueprint control plane | Morgan source plus new blueprint requirements | Blueprint workspace provides schema, CLI, wizard shell, wizard server, inventory export, nothing-lost matrix, generated-output verifier, and multi-role examples. |

## Current Intentional Boundaries

The blueprint now preserves the Morgan D-CFO architecture end to end in deterministic mode. These parts are intentionally readiness-only until a tenant, resource group, model deployment, and secrets are supplied:

- Live Agent 365 MCP OBO/client-credential invocation.
- Live Microsoft Graph mail, Teams, Planner, SharePoint, and People calls.
- Live ACS Call Automation media bridge and Azure OpenAI realtime audio.
- Live Voice Live / WebRTC avatar media.
- Live EasyAuth enforcement and Microsoft web auth callbacks.
- Live Cosmos durable state.
- Live Application Insights / OpenTelemetry export.
- Live Azure Cost Management queries.
- Live Foundry deployment, invocation, evaluation, and tracing.

The verifier treats those as explicit adapter boundaries, not missing blueprint coverage.
