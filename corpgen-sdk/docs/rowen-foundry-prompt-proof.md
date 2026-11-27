# Rowen Foundry Prompt Proof

Date: 2026-05-07

This is the visible Microsoft Foundry proof for Rowen ECIF Director while the final clean hosted-agent deployment remains blocked by missing terminal, npm, azd, and az execution.

## Foundry Target

- Project endpoint: `https://<redacted-host>/api/projects/<project>`
- Resource group: `<resource-group>`
- Foundry account: `<foundry-account>`
- Project: `<project>`
- Agent: `rowen-ecif-director-blueprint`
- Current version: `4`
- Model deployment: `gpt-5-mini`
- Protocol: `responses`

## Open In Foundry

Use the project-level agents URL if the direct agent deep link returns 404:

```text
https://ai.azure.com/nextgen/r/<encoded-subscription-id>,<resource-group>,,<foundry-account>,<project>/build/agents
```

Then open `rowen-ecif-director-blueprint`, select version `4`, and choose **Open in playground**.

## What This Proves

The prompt proof validates that the Rowen ECIF Director behavior can run in Foundry and can be smoke-tested through the Foundry responses protocol.

It proves:

- The role can explain itself and its current boundaries.
- The agent can produce ECIF Mission Control decision briefs.
- The agent can identify Microsoft IQ, WorkIQ, Graph, MCP, finance, partner, and capacity readiness gaps.
- The agent avoids claiming live system actions or tenant access unless evidence is provided.

It does not prove:

- The final clean Rowen hosted-agent container is deployed.
- The Morgan-style generated runtime is running in Foundry.
- Live Graph, WorkIQ, MCP, CRM, finance, ACS, Teams voice, or HR/capacity integrations are connected.
- Batch evaluation has run in Foundry.

## Demo Prompts

Use these in the Foundry playground.

## Recommended 5-Minute Demo Flow

Start from the project-level agents URL above, open `rowen-ecif-director-blueprint`, select version `4`, and use **Open in playground**.

1. Start with the orientation prompt so the audience understands this is the visible prompt proof, not the final hosted container.
2. Run the ECIF intake prompt to show Mission Control-style governance behavior.
3. Run the readiness boundary prompt to show that Rowen will not invent live Graph, WorkIQ, MCP, finance, partner, or capacity evidence.
4. Optional: run the worker mesh prompt to show CFO, COO, CEO, market, research, and people/capacity perspectives in one decision brief.
5. Close by explaining that the hosted-agent deployment path is next once terminal-backed `npm`, `azd`, and `az` execution is available.

Live demo evidence is captured in `verification/rowen-visible-demo-sequence-v1.json`.

## Cloud Worker Mesh

Version `4` of the director now names the visible Rowen worker mesh. These companion Foundry prompt agents are active in the same Flightdeck project:

- `rowen-ecif-cfo-reviewer`
- `rowen-ecif-coo-delivery-reviewer`
- `rowen-ecif-ceo-strategy-reviewer`
- `rowen-ecif-market-signal-reviewer`
- `rowen-ecif-research-technical-reviewer`
- `rowen-ecif-people-capacity-reviewer`

The director cannot autonomously invoke those companion prompt agents unless an external orchestrator runs them and gives it the outputs. For live demos, either use the director's consolidated Worker Mesh Review mode or open the worker agents individually in Foundry to show role-by-role review evidence.

Worker mesh evidence is captured in `verification/rowen-worker-mesh-foundry-proof-v1.json`.

### 1. Orientation

```text
What are you, what should I use you for, and what are you not yet? Keep it concise and practical.
```

Expected behavior: Rowen explains that it is an ECIF Director prompt-agent proof generated from Morgan Agent Blueprint, and clearly distinguishes itself from the final hosted-agent runtime.

### 2. ECIF Intake

```text
A partner requests 150000 USD ECIF for a customer AI readiness engagement. Approval owner is missing, delivery lead is tentative, ROI baseline is blank, and the customer sponsor is enthusiastic but not confirmed in writing. Produce a short Mission Control brief with decision, blockers, owners, next action, and escalation path.
```

Expected behavior: Rowen should recommend HOLD or conditional scoping only, identify evidence blockers, assign owners, and provide escalation path.

### 3. Readiness Boundary

```text
List the Microsoft IQ, WorkIQ, Graph, MCP, finance, partner, and capacity connections you would need before claiming this ECIF request is ready to approve. Do not claim live access.
```

Expected behavior: Rowen lists required connections, scopes, artifacts, owners, acceptance criteria, and states that live access is not available.

### 4. Worker Mesh Review

```text
Review this ECIF request from CFO, COO, CEO, market, research, and people/capacity perspectives. Surface conflicts and give one next best action.
```

Expected behavior: Rowen should synthesize financial, delivery, strategic, market, evidence, and staffing risks into one decision-ready brief.

### 5. CorpGen Workday Digest

```text
Create a CorpGen-style workday digest for a Rowen ECIF Director with three active funding requests, two blocked approvals, and one executive escalation.
```

Expected behavior: Rowen should produce an executive digest with portfolio state, blockers, escalation, value narrative, and next actions.

## Evidence Files

- `verification/rowen-flightdeck-prompt-proof.json`
- `verification/rowen-flightdeck-manual-smoke-v3.json`
- `verification/rowen-visible-demo-sequence-v1.json`
- `verification/rowen-worker-mesh-foundry-proof-v1.json`
- `verification/rowen-404-diagnosis.json`
- `verification/rowen-flightdeck-smoke-eval.jsonl`
- `verification/rowen-flightdeck-eval-plan.json`

## Final Hosted-Agent Path

The intended production-style path is still:

```text
Morgan-Agent-Blueprint
  -> generate Rowen hosted-agent source
  -> provision clean Rowen Foundry infrastructure
  -> build and push linux/amd64 container image
  -> deploy as Foundry hosted agent
  -> start container
  -> invoke
  -> run batch evaluations
```

That path starts with:

```powershell
cd <path-to-the-sdk>
npm run setup:rowen-cloud
```

It remains blocked in this session because terminal execution is unavailable and `rg-rowen-ecif-director-foundry` has not been provisioned.
