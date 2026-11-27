# Debug Support

The blueprint workspace includes VS Code launch configurations for the TypeScript generator CLI and wizard server.

## Current Workspace

Use these launch configurations after running the build task:

- `Debug CLI - Plan COO`
- `Debug Wizard Server`

## Generated Agent Repos

Generated agent repositories should include debug support appropriate to the selected runtime:

- TypeScript / Microsoft Agents SDK: Node launch configurations for the generated agent host and generated responses/workday smoke proof.
- Python / Microsoft Agent Framework: use `agent-dev-cli --pre`, `agentdev`, and AI Toolkit Agent Inspector wiring.
- Agent 365 / Microsoft 365 Agents Toolkit projects: keep `m365:doctor`, `m365:validate`, `m365:package`, and `m365:preview` commands available as generated npm scripts when the integration is enabled.

The AI Toolkit `agentdev` guidance currently applies to Python Agent Framework HTTP-server agents. For the TypeScript blueprint output, generated repos now emit VS Code Node debug assets plus Microsoft 365 Agents Toolkit validation tasks.
