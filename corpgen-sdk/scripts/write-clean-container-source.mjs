import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
const blueprintPath = args.blueprint || 'examples/coo.blueprint.json';
const blueprint = JSON.parse(await readFile(blueprintPath, 'utf8'));
const outputRoot = args.output || `.generated/${blueprint.name}-clean-container-agent`;
const modelDeploymentName = args.model || process.env.MODEL_DEPLOYMENT_NAME || 'gpt-5-mini';
const role = blueprint.role || {};
const createdAt = new Date().toISOString();
const agentName = args['agent-name'] || blueprint.name;
const loggerName = slug(agentName);

await mkdir(outputRoot, { recursive: true });
await mkdir(path.join(outputRoot, '.foundry'), { recursive: true });
await writeFile(path.join(outputRoot, 'requirements.txt'), buildRequirements(), 'utf8');
await writeFile(path.join(outputRoot, 'main.py'), buildPythonSource({ blueprint, role, agentName, modelDeploymentName, loggerName }), 'utf8');
await writeFile(path.join(outputRoot, 'Dockerfile'), buildDockerfile(), 'utf8');
await writeFile(path.join(outputRoot, '.env.template'), buildEnvTemplate({ agentName, modelDeploymentName }), 'utf8');
await writeFile(path.join(outputRoot, 'agent.yaml'), buildAgentYaml({ blueprint, role, agentName, modelDeploymentName }), 'utf8');
await writeFile(path.join(outputRoot, '.foundry', 'agent-metadata.yaml'), buildFoundryMetadata({ blueprint, role, createdAt, agentName }), 'utf8');
await writeFile(path.join(outputRoot, 'README.md'), buildReadme({ blueprint, role }), 'utf8');

console.log(JSON.stringify({
  ok: true,
  outputRoot: path.resolve(outputRoot),
  blueprint: blueprint.name,
  runtime: 'python:3.12-slim',
  protocol: 'responses/1.0.0',
  protocolLibrary: 'azure-ai-agentserver-responses==1.0.0b5',
  port: 8088
}, null, 2));

function buildRequirements() {
  return 'azure-ai-agentserver-responses==1.0.0b5\n';
}

function buildPythonSource({ blueprint, role, agentName, modelDeploymentName, loggerName }) {
  const autonomyPrinciples = role.autonomyPrinciples?.length ? role.autonomyPrinciples : [
    'Choose the next best task from cadence, risk, dependencies, memory, and available tools.',
    'Use tools before making operational claims.',
    'Record meaningful work so Mission Control and end-of-day proof stay current.'
  ];
  const escalationRules = role.escalationRules?.length ? role.escalationRules : [
    'Request human approval before external stakeholder communications or urgent calls.',
    'Escalate blocked work when a required source or owner is unavailable.',
    'Never treat unverifiable demo data as production fact.'
  ];
  const successMeasures = role.successMeasures?.length ? role.successMeasures : [
    'Operating cadence maintained',
    'Evidence captured',
    'Risks escalated',
    'Stakeholder-ready narrative produced'
  ];

  return `import asyncio
import logging
import os

from azure.ai.agentserver.responses import (
    CreateResponse,
  InMemoryResponseProvider,
    ResponseContext,
    ResponsesAgentServerHost,
    ResponsesServerOptions,
    TextResponse,
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("${escapePy(loggerName)}")

AGENT_NAME = os.environ.get("BLUEPRINT_AGENT_NAME", "${escapePy(agentName)}")
MODEL_NAME = os.environ.get("AZURE_AI_MODEL_DEPLOYMENT_NAME") or os.environ.get("MODEL_DEPLOYMENT_NAME", "${escapePy(modelDeploymentName)}")
PORT = int(os.environ.get("PORT", "8088"))
USE_FOUNDRY_RESPONSE_STORAGE = os.environ.get("USE_FOUNDRY_RESPONSE_STORAGE", "false").lower() == "true"
BLUEPRINT_NAME = "${escapePy(blueprint.name)}"
DISPLAY_NAME = "${escapePy(blueprint.displayName)}"
ROLE_TITLE = "${escapePy(role.title || blueprint.displayName)}"
ROLE_DOMAIN = "${escapePy(role.domain || 'Enterprise Operations')}"
ROLE_SUMMARY = "${escapePy(role.personaSummary || blueprint.description)}"
ROLE_MANDATE = "${escapePy(role.mandate || blueprint.description)}"
AUTONOMY_PRINCIPLES = ${JSON.stringify(autonomyPrinciples)}
SUCCESS_MEASURES = ${JSON.stringify(successMeasures)}
ESCALATION_RULES = ${JSON.stringify(escalationRules)}

response_store = None if USE_FOUNDRY_RESPONSE_STORAGE else InMemoryResponseProvider()
app = ResponsesAgentServerHost(options=ResponsesServerOptions(default_fetch_history_count=1), store=response_store)


@app.response_handler
async def handler(
    request: CreateResponse,
    context: ResponseContext,
    _cancellation_signal: asyncio.Event,
):
    user_input = await context.get_input_text() or ""
    logger.info("Processing request %s with %s", context.response_id, AGENT_NAME)
    return TextResponse(context, request, text=build_mission_control_brief(user_input))


def build_mission_control_brief(user_input: str) -> str:
    normalized = user_input.lower()
    urgency = "high" if any(term in normalized for term in ["urgent", "blocked", "risk", "escalate", "missed", "late"]) else "normal"
    lines = [
        f"{DISPLAY_NAME} clean hosted-container proof",
        "",
        f"Role: {ROLE_TITLE} for {ROLE_DOMAIN}",
        f"Mandate: {ROLE_MANDATE}",
        f"Input urgency: {urgency}",
        "",
        "Mission Control proof:",
        "- Operating cadence: ready for deterministic proof mode.",
        "- Microsoft IQ: WorkIQ, Foundry IQ, and Fabric IQ surfaces are declared but require live tenant binding before production claims.",
        "- WorkIQ/MCP: not called by this clean container unless observations are supplied in the request.",
        "- Graph/Teams/Fabric/ACS: not called by this clean container without configured adapters and approvals.",
        "- Worker mesh: CFO, COO, CEO, research, market signals, people capacity, and avatar perspectives are available as handoff contracts.",
        "",
        "Recommended COO-style operating actions:" if "coo" in BLUEPRINT_NAME.lower() or "operations" in ROLE_DOMAIN.lower() else "Recommended operating actions:",
        "- Identify the owner, dependency, due date, risk, and evidence needed for the next best action.",
        "- Separate facts from assumptions and label demo data clearly.",
        "- Escalate material blockers with options and evidence.",
        "- Record completion proof for every autonomous work item.",
        "",
        "Autonomy principles used:",
        *[f"- {principle}" for principle in AUTONOMY_PRINCIPLES[:4]],
        "",
        "Escalation rules:",
        *[f"- {rule}" for rule in ESCALATION_RULES[:4]],
        "",
        "Success measures:",
        *[f"- {measure}" for measure in SUCCESS_MEASURES[:5]],
        "",
        "Next best action: run the full generated repository smoke test, attach live Microsoft IQ adapters, then deploy this clean protocol container to Foundry for invocation and evaluation evidence.",
        "",
        "Boundary: this clean container proves the hosted Responses protocol and role operating contract. It does not claim live Graph, MCP, Teams, Fabric, ACS, finance, CRM, or worker-agent calls.",
        f"Protocol: azure-ai-agentserver-responses on port 8088; model hint {MODEL_NAME}.",
    ]
    return "\\n".join(lines)


if __name__ == "__main__":
  app.run(host="0.0.0.0", port=PORT)
`;
}

function buildDockerfile() {
  return `FROM python:3.12-slim
WORKDIR /app
COPY . user_agent/
WORKDIR /app/user_agent
RUN pip install --no-cache-dir -r requirements.txt
RUN python -m py_compile main.py
EXPOSE 8088
CMD ["python", "main.py"]
`;
}

function buildEnvTemplate({ agentName, modelDeploymentName }) {
  return `HOST=0.0.0.0
AZURE_AI_MODEL_DEPLOYMENT_NAME=${modelDeploymentName}
MODEL_DEPLOYMENT_NAME=${modelDeploymentName}
M365_AGENT_BLUEPRINT_MODE=mock
BLUEPRINT_AGENT_NAME=${agentName}
MicrosoftAppTenantId=
MCP_PLATFORM_ENDPOINT=
`;
}

function buildAgentYaml({ blueprint, role, agentName, modelDeploymentName }) {
  return `name: ${blueprint.name}
description: ${quoteYaml(blueprint.description)}
protocol: responses
runtime:
  port: 8088
  entrypoint: python main.py
container_protocol_versions:
  - protocol: responses
    version: 1.0.0
environment_variables:
  - name: AZURE_AI_MODEL_DEPLOYMENT_NAME
    value: ${quoteYaml(modelDeploymentName)}
  - name: MODEL_DEPLOYMENT_NAME
    value: ${quoteYaml(modelDeploymentName)}
  - name: M365_AGENT_BLUEPRINT_MODE
    value: mock
  - name: BLUEPRINT_AGENT_NAME
    value: ${quoteYaml(agentName)}
role:
  title: ${quoteYaml(role.title || blueprint.displayName)}
  domain: ${quoteYaml(role.domain || '')}
`;
}

function buildFoundryMetadata({ blueprint, role, createdAt, agentName }) {
  return `agentName: ${agentName}
displayName: ${blueprint.displayName}
createdAt: ${createdAt}
deploymentType: hosted
protocol: responses/1.0.0
protocolLibrary: azure-ai-agentserver-responses==1.0.0b5
port: 8088
role:
  title: ${quoteYaml(role.title || blueprint.displayName)}
  domain: ${quoteYaml(role.domain || '')}
container:
  dockerfile: Dockerfile
  imageRepository: ${blueprint.name}
  platform: linux/amd64
  runtime: python:3.12-slim
`;
}

function buildReadme({ blueprint, role }) {
  return `# ${blueprint.displayName} Clean Hosted Container

This generated source is the clean-container production slice for ${role.title || blueprint.displayName}. It follows the Microsoft Foundry hosted-agent Responses protocol using the official \`azure-ai-agentserver-responses==1.0.0b5\` library.

The container listens on port 8088 through the protocol host and handles the Foundry Responses protocol through \`ResponsesAgentServerHost\`.

Build with Azure Container Registry cloud build from this folder:

~~~bash
az acr build --registry <acr-name> --image ${blueprint.name}:<timestamp> --platform linux/amd64 --file Dockerfile .
az acr repository show-tags --name <acr-name> --repository ${blueprint.name} --query "contains(@, '<timestamp>')" -o tsv
~~~

After the tag exists, create a vNext Foundry hosted-agent version with \`responses/1.0.0\`, assign the generated hosted identities Foundry and ACR access, and require a real invocation before calling the deployment clean.
`;
}

function quoteYaml(value) {
  return JSON.stringify(String(value || ''));
}

function escapePy(value) {
  return String(value || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, '\\n');
}

function slug(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
}

function parseArgs(values) {
  const parsed = {};
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (!value.startsWith('--')) continue;
    const [rawKey, inlineValue] = value.slice(2).split('=');
    if (inlineValue !== undefined) {
      parsed[rawKey] = inlineValue;
      continue;
    }
    const next = values[index + 1];
    if (!next || next.startsWith('--')) {
      parsed[rawKey] = true;
    } else {
      parsed[rawKey] = next;
      index += 1;
    }
  }
  return parsed;
}
