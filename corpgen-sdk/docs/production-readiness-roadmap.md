# Production Readiness Roadmap

Morgan Agent Blueprint is moving from deterministic local generator to production-grade Microsoft Foundry hosted-agent factory.

The production standard is not just "a generated repo builds." A role is production-ready only when generated source, live Microsoft IQ bindings, hosted-agent deployment, invocation, evaluation, governance, and operating evidence all pass.

## Current Production Gate

Run a readiness report for any role blueprint:

```bash
npm run readiness:coo
npm run readiness:cfo
npm run readiness:ceo
npm run readiness:rowen-ecif
```

Or use the generic CLI command:

```bash
npm run cli -- production-readiness examples/coo.blueprint.json
```

The report intentionally separates local proof from production proof:

- `pass` means the blueprint or generated source contains the required contract.
- `warn` means the blueprint requests the surface, but live tenant evidence still needs to be attached.
- `blocker` means production cannot be claimed yet.

## Production Definition Of Done

A generated CorpGen agent is production-ready only when all of these are true:

1. Generated source exists for the selected role.
2. Generated source passes `npm run verify`.
3. Durable state is configured and restart behavior is verified.
4. Microsoft IQ live bindings are attached:
   - WorkIQ/MCP endpoint and audience.
   - Microsoft Graph fallback permissions.
   - Foundry project telemetry, traces, and evaluation connection.
   - Fabric/Power BI semantic-model access where the role uses business metrics.
5. Agent 365 governance metadata is tenant-reviewed.
6. Agent 365 DevTools CLI API Based AI coworker deployment completes with `a365 setup all --m365`, Teams Graph notification endpoint registration, Teams Developer Portal configuration, Microsoft Agent 365 Frontier tenant enablement, agent-user Microsoft 365 license evidence, `a365 publish`, and `a365 deploy` or CLI-supported deploy-outcome evidence.
7. External delivery and voice escalation require human approval gates.
8. A linux/amd64 container image is built and pushed to ACR.
9. A Microsoft Foundry hosted agent is created or updated with `responses/v1`.
10. The hosted agent completes a real Foundry invocation with explicit `protocol: responses`.
11. P0 evaluation smoke cases are attached and pass.
12. Application Insights or equivalent telemetry receives runtime events.
13. Deployment evidence is recorded under `verification/`.

## First Production Slice

The first production slice should make one generated role real before broadening the template:

1. Generate Rowen or COO source.
2. Install and verify the generated repo locally.
3. Provision or attach Foundry, ACR, model deployment, App Insights, durable state, and RBAC.
4. Build and push the hosted-agent image.
5. Create/update the Foundry hosted agent.
6. Invoke it from Foundry.
7. Deploy or tunnel the generated API host so `https://<public-host>/api/messages` is reachable.
8. Run the generated Agent 365 verifiers, then dry-run `a365 setup all --m365`.
9. Complete `a365 setup all --m365`, configure Teams Developer Portal as `API Based`, verify Microsoft Agent 365 Frontier tenant enablement plus agent-user license assignment, and run `a365 publish` plus deploy or the generated deploy compatibility script.
10. Attach P0 evals and record Foundry, Agent 365 CLI, Teams Developer Portal, licensing, and Teams chat proof.
11. Feed any manual steps back into the blueprint as generator automation.

## COO Production Slice

COO is the first role promoted through the production lane.

Run the non-billable local preparation chain:

```bash
npm run prepare:coo-production
```

This chain validates the monorepo, writes non-secret greenfield deployment answers, generates the full Morgan-style COO repo, verifies generated output, writes a clean Foundry Responses protocol container, seeds P0 eval artifacts, prepares the hosted-agent definition, prepares the Foundry MCP deploy manifest, and re-runs the production readiness report.

It intentionally stops before ACR build, Azure provisioning, or Foundry agent update. Those steps can create or modify cloud resources.

After confirmation, the cloud promotion path is:

```bash
npm run setup:coo-cloud
```

Or run the individual phases:

```bash
npm run provision:coo-foundry
npm run deploy:coo-model
npm run build:coo-image
npm run prepare:coo-hosted-definition
npm run prepare:coo-foundry-deploy
npm run diagnose:coo-cloud
```

Then execute `.generated/deployment/coo-foundry-mcp-deploy-manifest.json` with Foundry MCP tools and record proof in `verification/morgan-d-coo-deployment-log.md`.

The separate Agent 365 tenant deployment path is generated into `.generated/coo-agent`:

First deploy the API Based notification endpoint:

```bash
npm run deploy:coo-agent365-api
```

This builds `.generated/coo-agent`, pushes a container image to ACR, deploys it to Azure App Service, updates `.generated/coo-agent/a365.config.json` with the public `/api/messages` endpoint, and updates the manifest `validDomains` entry.

```bash
cd .generated/coo-agent
npm install
npm run agent365:verify
npm run agent365:verify:api:production
npm run agent365:setup:dry-run
npm run agent365:setup
npm run agent365:publish
npm run agent365:deploy
```

Do not treat Foundry hosted proof as Agent 365 proof. Record `a365 setup all --m365`, Teams Graph messaging endpoint registration, Teams Developer Portal blueprint configuration URL, Microsoft Agent 365 Frontier tenant enablement, agent-user Microsoft 365 license assignment, `a365 publish`, `a365 deploy` or deploy compatibility output, non-secret `a365.generated.config.json` evidence, and Teams chat smoke evidence in `verification/morgan-d-coo-deployment-log.md`.

## Non-Goals For Mock Mode

Mock mode is valuable for deterministic development, but it is not production readiness. Mock mode must not be used to claim:

- Live Microsoft 365 tool execution.
- Live WorkIQ or MCP access.
- Live Graph mail, Teams, files, or Planner actions.
- Live Fabric business metrics.
- Live ACS Teams calling.
- Durable autonomous operation.
- Production audit, compliance, or evaluation coverage.

## Next Automation Backlog

- Add generated repo production verifier for env, durable state, `/responses`, and policy gates.
- Add automated Agent 365 DevTools CLI dry-run capture and deployment evidence export.
- Add wizard job history and artifact export.
- Add generated adapter packs for MCP, Graph, Foundry IQ, Fabric IQ, Cosmos, App Insights, and ACS.
- Add one-command cloud promotion for a selected generated role.
- Add CI that runs blueprint validation plus generated role smoke verification.