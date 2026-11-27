# Foundry Cloud Deployment Blueprint

This blueprint is cloud-first. Local generation creates a source package and container build context; the runtime target is Microsoft Foundry hosted agents.

Morgan D-CFO is the canonical hosted-agent reference. Generated business-role agents should follow Morgan's real container contract: listen on `0.0.0.0:8088`, expose `GET /responses/health`, handle `POST /responses`, build a linux/amd64 image, and create a Foundry `kind: hosted` agent from that image. Prompt agents are acceptable only as visible proof surfaces while hosted deployment is blocked.

The Rowen ECIF Director clean-container proof now validates the cloud template path independently of Morgan D-CFO. `rowen-ecif-director-clean-container:5` runs in the North Central US Foundry project from image `<redacted-host>/rowen-ecif-director:20260508protocol02`, built with the official `azure-ai-agentserver-responses` protocol library, and completed a real Foundry Responses invocation. The proof artifact is `verification/rowen-clean-hosted-container-proof-20260508.json`.

## Deployment Shape

```text
Business role blueprint
  -> generated hosted-agent source
  -> linux/amd64 container image
  -> Azure Container Registry
  -> Microsoft Foundry hosted agent
  -> started hosted-agent container
  -> Foundry invocation and evaluation
```

## Greenfield Versus Existing Project

A greenfield deployment cannot assume the human already has tenant IDs, subscriptions, Foundry projects, hosted-agent capability hosts, ACR, or model deployments. The blueprint must therefore collect only the minimum missing values, then proceed automatically.

An existing-project deployment should auto-detect as much as possible from Azure CLI, Azure Developer CLI, environment variables, and `.foundry/agent-metadata.yaml`, then ask only for gaps.

## Human Questionnaire Contract

Run the questionnaire before a cloud deployment:

```bash
npm run configure:rowen-ecif
```

The script writes:

```text
.generated/deployment/rowen-ecif-director.foundry.answers.json
```

That file is ignored by git because it is deployment-environment state. It must not contain secrets.

Required questions:

| Field | Why it is needed | Auto-fill source |
| --- | --- | --- |
| Deployment mode | Chooses existing Foundry project or greenfield provisioning path | Default `existing-foundry` |
| Environment name | Selects `.foundry` environment and deployment namespace | Default `dev` |
| Azure tenant ID | Resolves Azure subscription and RBAC scope | Azure CLI / `AZURE_TENANT_ID` |
| Microsoft 365 tenant ID | Resolves Agent 365, Graph, WorkIQ, and MCP tenant boundary | Defaults to Azure tenant for single-tenant tests |
| Azure subscription ID | Scopes resource discovery, ACR, and project creation | Azure CLI / `AZURE_SUBSCRIPTION_ID` |
| Azure location | Region for greenfield project and hosted-agent capability | Default `northcentralus` |
| Resource group | Foundry, ACR, and monitoring resource grouping | `AZURE_RESOURCE_GROUP` / azd |
| Foundry project endpoint | Required for existing-project deploy and invoke | `AZURE_AI_PROJECT_ENDPOINT` / azd |
| Foundry account/project name | Required for greenfield tracking and portal links | Environment or role default |
| Hosted agents enabled | Confirms capability host requirement | Default `yes` |
| Azure Container Registry | Image build and push target | `AZURE_CONTAINER_REGISTRY_NAME` / azd |
| Container repository | Image repository name | Role default |
| Container build method | Cloud ACR build or local Docker build | Default `cloud-acr-build` |
| Model deployment name | Foundry model backing Rowen | Environment variable if set |
| Target agent name | Foundry hosted-agent identity | Role default |
| MCP endpoint/audience | WorkIQ/MCP runtime binding | Environment variable if set |
| Hosted-agent env payload confirmation | Required because hosted env vars are difficult to change later | Human confirmation only |

## Known Test Context

For this workspace, Azure auth currently resolves a default subscription and tenant. The questionnaire can detect these through Azure CLI when the user is logged in. The Microsoft 365 tenant defaults to the same Entra tenant unless the human overrides it.

Detected during blueprint work:

| Value | Detected setting |
| --- | --- |
| Azure subscription name | `<subscription-name>` |
| Azure subscription ID | `<subscription-id>` |
| Azure/Microsoft 365 tenant ID | `<tenant-id>` |

These IDs are not secrets, but secrets and tokens must never be written into generated answers or source files.

Model discovery during blueprint work:

| Item | Evidence |
| --- | --- |
| Candidate model | Foundry catalog returns `gpt-5-mini` with `chat-completion` and `responses` tasks. |
| North Central US quota | Subscription quota includes `gpt-5-mini` GlobalStandard with non-zero limit and zero current usage at discovery time. |
| Seeded model deployment name | `rowen-gpt-5-mini` |
| Seeded ACR name | `<seeded-registry-name>` |

Discovered Rowen/Foundry resource posture (resource names from the author's demonstration tenant replaced with placeholders):

| Resource group | Relevant resources | Current use |
| --- | --- | --- |
| `<existing-web-app-group>` | A Voice Live AI resource, the web app and its App Service plan | Existing Rowen app/AI resource group; no Foundry project or ACR detected. |
| `<shared-foundry-group>` | A Foundry account and project, and a container registry | Existing Foundry project plus ACR; viable reusable test target if the human chooses shared infrastructure. |
| `<morgan-group>` | Morgan's Voice Live Foundry project and App Service | Existing Morgan Foundry project; no ACR detected in the same group. |
| `<avatar-group>` | An avatar Foundry project | Existing avatar Foundry project; no ACR detected in the same group. |
| `<bridge-group>` | A container registry, a Container Apps environment and a bridge app | Existing ACR and container-hosting support; no Foundry project detected. |

Preferred Rowen path: provision or attach a Foundry project and ACR for Rowen rather than deploying Rowen into unrelated shared projects. Shared targets such as `<shared-foundry-group>` are acceptable only when the human explicitly chooses reuse for testing.

Chosen test path: create clean Rowen Foundry infrastructure in a new resource group (the scripts default to `rg-rowen-ecif-director-foundry`). The existing web-app group remains a discovered web/voice resource group and is not the greenfield hosted-agent target.

Generate the greenfield answer seed with:

```bash
npm run configure:rowen-ecif:greenfield
```

Then provision with:

```bash
npm run provision:rowen-foundry
```

The provision script uses Azure CLI, Azure Developer CLI, and the Azure AI starter template with hosted agents enabled. It writes infrastructure into `.generated/cloud/rowen-foundry`, creates or reuses `rg-rowen-ecif-director-foundry`, ensures the seeded ACR exists, and writes non-secret provisioned values such as ACR login server and Foundry project endpoint back into the answers file when available.

Naming note: existing Azure resources use `Rowan`, while the blueprint role is `Rowen ECIF Director`. New blueprint-owned Foundry resources use `rowen` to match the generated agent identity.

Run the full setup process with:

```bash
npm run setup:rowen-cloud
```

The setup runner executes install, greenfield answer seeding, readiness diagnosis, Foundry provisioning, model deployment, Rowen source preparation, ACR cloud image build, hosted-agent definition generation, evaluation smoke artifact seeding, MCP deploy manifest generation, and final diagnosis. It writes `.generated/deployment/rowen-cloud-setup-report.json` and stops at the exact failed phase.

Run readiness diagnosis at any point with:

```bash
npm run diagnose:rowen-cloud
```

## Self-Running Flow

The intended low-interaction command chain is:

```bash
npm run setup:rowen-cloud
```

Lower-level phase commands remain available for targeted reruns: `configure:rowen-ecif:greenfield`, `provision:rowen-foundry`, `deploy:rowen-model`, `prepare:rowen-source`, `build:rowen-image`, `prepare:rowen-hosted-definition`, `seed:rowen-evals`, `prepare:rowen-foundry-deploy`, and `diagnose:rowen-cloud`.

After the generated source exists and the answers file has no `requiredBeforeCloudDeploy` entries, the cloud runner can proceed:

```text
1. Read .generated/deployment/rowen-ecif-director.foundry.answers.json.
2. If deploymentMode is greenfield-foundry, provision the Foundry project with hosted agents enabled and ensure ACR exists.
3. Deploy or reuse the seeded `rowen-gpt-5-mini` model deployment with `npm run deploy:rowen-model`.
4. Build and push a linux/amd64 image from .generated/rowen-ecif-director-agent with `npm run build:rowen-image`.
5. Create or update the Foundry hosted agent with responses/v1.
6. Start the hosted-agent container.
7. Invoke Rowen from Foundry.
8. Create or attach evaluation smoke cases.
9. Write pass/error evidence to verification/rowen-ecif-director-deployment-log.md.
```

After setup, Copilot should execute `.generated/deployment/rowen-foundry-mcp-deploy-manifest.json` using the Foundry MCP tools in order: `agent_update`, `agent_container_control`, `agent_container_status_get`, and `agent_invoke`.

For vNext hosted agents, a version reaching `active` is not enough proof. The template must verify the ACR tag exists and then complete a real invocation. Container start/status tooling can return `404` for vNext-style agents; use `agent_get` for version status and `agent_invoke` or the documented Responses endpoint for runtime proof. When using the MCP invoke helper for vNext Responses agents, pass `protocol: responses` explicitly; helper auto-detection returned internal errors in one Rowen retest while explicit protocol invocation completed.

## Control-Plane And Command Channels

When command execution is flaky, separate the failure by channel before changing deployment code:

1. **Copilot/VS Code terminal bridge**: `execution_subagent` can fail before any shell starts when no executable terminal tool or session ID is available. That blocks `npm`, `az`, `azd`, and local `git` commands from this chat surface, but it does not prove Azure is unreachable.
2. **Azure MCP**: subscription and management APIs may still work. On 2026-05-08, Azure MCP listed subscription `<subscription-id>` successfully while terminal execution was unavailable.
3. **Foundry MCP**: Foundry agent APIs may still work. On 2026-05-08, Foundry MCP returned `rowen-ecif-director-clean-container:5` as active with image `20260508protocol02`.
4. **Foundry project connections**: inspect these before assuming ACR or observability is missing. The North Central US project currently has App Insights connection `appi-<redacted>` and managed-identity ACR connection `acr-xosh6klb5pqcy` targeting `<redacted-host>`.
5. **Browser Cloud Shell**: useful as an interactive escape hatch, but the portal session can disconnect or emit authorization/download errors independent of MCP health. Reconnect it when needed, then use marker files for evidence when terminal canvas output cannot be read.

Practical rule: if Azure MCP and Foundry MCP respond but `execution_subagent` cannot run `pwd`, the blocker is the local agent terminal runner, not the Foundry or Azure backend.

Prepare the Foundry hosted-agent update payload after an image exists. If `npm run build:rowen-image` has updated the answers file, the image argument can be omitted; otherwise pass it explicitly:

```bash
npm run prepare:rowen-hosted-definition -- --image <acr-login-server>/rowen-ecif-director:<tag>
```

The payload is written to `.generated/deployment/rowen-ecif-director.hosted-agent-definition.json` and matches the Foundry hosted-agent schema: `kind`, `image`, `cpu`, `memory`, `container_protocol_versions`, and non-secret `environment_variables`.

## Clean Container Lessons From Rowen

The successful Rowen proof adds these non-negotiable checks to the template:

1. Use the official Responses protocol library for clean hosted containers when possible. The Rowen proof uses `azure-ai-agentserver-responses==1.0.0b5` with `ResponsesAgentServerHost`, `ResponsesServerOptions`, and `TextResponse`.
2. Build from the generated source directory. `az acr build --file Dockerfile <workdir>` can fail before packing context if `Dockerfile` is resolved from the caller's directory. The Cloud Shell fallback now runs `pushd "$WORKDIR"` and then `az acr build --file Dockerfile .`.
3. Verify the tag before `agent_update`. Version 4 was `active` in Foundry while tag `20260508protocol01` did not exist in ACR; invocation then failed. The fixed script checks `az acr repository show-tags` for the exact tag.
4. Run local protocol parity before blaming Foundry. The Rowen source was imported, started on `0.0.0.0:8088`, accepted POST `/responses`, returned HTTP 200, and included Rowen content before the final hosted invoke.
5. Assign the identities created for the new hosted version. The version 5 instance principal and blueprint principal needed Foundry account access (`Azure AI User`) plus ACR pull/read access before the generic internal invoke error cleared.
6. Record both failures and fixes. The final proof stores active version, image tag, RBAC principals, local parity markers, Foundry response ID, conversation ID, and request ID in `verification/rowen-clean-hosted-container-proof-20260508.json`.

These lessons are enforced by the automation too. `scripts/write-rowen-clean-container-source.mjs` now emits the official Python Responses protocol library path, `scripts/build-push-rowen-image.mjs` builds from the generated source directory, verifies the exact ACR repository tag, and records tag verification in the answers file. `scripts/diagnose-rowen-cloud-readiness.mjs` checks the clean protocol runner, generated protocol source, pinned image tags, linux/amd64 platform, tag verification, and proof markers before a Rowen deployment can be treated as ready.

The self-running Rowen setup path now follows that same route: `scripts/setup-rowen-cloud.mjs` generates the clean protocol container source, the hosted-agent definition emits the Python container's model variables, and `scripts/prepare-rowen-foundry-deploy-manifest.mjs` produces a vNext MCP sequence of `agent_update`, `agent_get`, and `agent_invoke` with `protocol: responses`.

## Greenfield Provisioning Questions

When `deploymentMode` is `greenfield-foundry`, ask the human for:

- Project name.
- Azure location, defaulting to `northcentralus` for hosted-agent preview readiness.
- Whether to enable hosted agents, default `yes`.
- Subscription and resource group confirmation.
- Permission confirmation: Owner, Contributor, or Azure AI Owner.

The deployment runner should stop if Azure CLI, Azure Developer CLI, login, subscription, hosted-agent capability, or RBAC prerequisites are missing.

## Existing Project Questions

When `deploymentMode` is `existing-foundry`, ask only for values that cannot be detected:

- Foundry project endpoint.
- Azure Container Registry name or login server.
- Model deployment name.
- Target agent name.
- Confirmation that non-secret environment variables can be sent in the hosted-agent payload.

## Non-Secret Policy

The questionnaire may store IDs, names, endpoints, and non-secret flags. It must not store:

- Client secrets.
- Certificate private keys.
- ACS connection strings.
- Cosmos connection strings.
- Application Insights connection strings.
- Graph, MCP, or Foundry access tokens.

Use Key Vault, managed identity, or secure deployment settings for secrets.

## Cloud Completion Criteria

A Rowen cloud deployment is complete only when all of these are true:

- Rowen generated source exists.
- Rowen generated source passes `npm run verify`.
- Container image is built for linux/amd64 and pushed to ACR.
- `rowen-gpt-5-mini` model deployment exists in the Rowen Foundry account.
- Hosted-agent definition payload is generated from confirmed answers and the pushed image.
- Copilot MCP deploy manifest is generated and unblocked.
- Foundry hosted agent is created or updated with the pushed image.
- Hosted-agent container reaches `Running`.
- Rowen responds to an invocation from Foundry.
- Evaluation smoke cases are attached or created.
- Pass/error evidence is recorded in the Rowen deployment log.

The Rowen protocol-library proof satisfies the hosted-container invocation criterion for a minimal self-contained clean container. The full generated Rowen source still needs the self-running greenfield setup path to run once terminal-backed npm/azd execution is available.
