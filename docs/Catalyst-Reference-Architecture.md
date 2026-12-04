# Catalyst Reference Architecture (Markdown Companion)

Companion to [`Catalyst-Reference-Architecture.pptx`](Catalyst-Reference-Architecture.pptx) and [`images/catalyst-reference-architecture.png`](images/catalyst-reference-architecture.png). Built on the Microsoft Reference Architecture layout so panel judges can inspect how Case Study 7, Mission Control, the deterministic Flux engine, the ephemeral Python worker plane, Cost Management, Agent 365 observability, Microsoft Entra ID, and the 7-invariant Copy Gate connect on Azure.

All sponsor records (Zennevalle Pharma NV), sites, and people are synthetic. Case improvements are targets, not achieved clinical outcomes. Worker tokens, calls, and compute seconds are measured; dollar figures are priced from measured usage at public list rates or modelled from stated assumptions, never billed.

![Catalyst Reference Architecture](images/catalyst-reference-architecture.png)

## Slide 1: Master Catalyst Reference Architecture

- **Study Operations & Human Oversight (Mission Control):**
  - **Sponsor Gate Owners (L2 / L3):** Site Lead (Elise Claes), Site Clinician (Hannelore Maes), Data Manager (Lena Vermeulen), Sponsor Signatory (Robbe Janssens, escalating to Dr Anouk de Smet).
  - **Executive Governance:** Head of Clinical Development (executive sponsor) and Chief Medical Officer (approval authority).
  - **Catalyst Mission Control & Agent Mind:** `Catalyst` and `Operations` lenses, SHA-256 digest-bound approvals, 15-minute HMAC-SHA256 signed cards, chronological flight recorder, and provenance chips (`Synthetic`, `Measured`, `Priced`, `Modelled`, `Target`, `Sourced`).
  - **Five Case Study 7 Workstreams:** Start-Up (`L3`, no site activation), Recruitment (`L2`, aggregate trends only, zero EHR or participant contact), Risk-Based Monitoring (`L4`, reversible internal review only), Query Resolution (`L3`, drafts only, zero EDC edits), and CTIS Preparation (`L3`, cover checklist, human signs).
- **Human Surfaces, Microsoft 365 MCP & Agent 365:**
  - **Voice, Avatar & Calling:** Azure AI Services Voice Live (`gpt-5`) with `VoiceTurnGate`, Azure Speech and D-ID avatars with verified accessibility modes, and an audio-only ACS Teams Call Automation bridge (`gpt-realtime-mini`) with zero tools.
  - **Four Agent 365 MCP Servers (`ToolingManifest.json`):** `mcp_MailTools`, `mcp_CalendarTools`, `mcp_TeamsServer`, and `mcp_WordServer`, governed by `mcpPolicy.ts` (read-only verb allowlist under `USE_AGENTIC_AUTH=true`) and `notificationPolicy.ts` (linear-time untrusted input wrapping).
  - **Agent 365 (`catalyst-a365`):** Agent 365 SDK 2.0 teammate host, OpenTelemetry observability exporter, and blueprint identity.
  - **Authority & Gate Enforcement Bus:** `HITL_GATE_OWNERS`, `NEVER_MODEL_TOOLS`, constant-time secret comparison, and `auth-sweep` (`90/90` governance tests).
- **Flux Deterministic Engine (`0` Model Calls):**
  - **CorpGen Flux Kernel:** `@corpgen/flux-runtime` (`7,553` bytes, byte-identical across four locations), `manifest.json`, and `workcards.json`.
  - **2-Stage Trigger Filter:** In the 24 November five-site live workday, `BE-01` started `5` workers, `DE-01` started `2`, and routine sites `NL-01`, `ES-01`, and `PL-01` started `0` workers and used `0` engine tokens; missing signals become explicit holds.
  - **Task Minting Gateway (`catalyst-flux-gateway`):** Validates keyless Entra JWTs (`Catalyst.Dispatch`), rejects extra caller fields with `HTTP 422`, mints persona/tools/limits from `catalogue.py`, and hashes a canonical `SHA-256` digest (queue cap `40`).
- **Azure Cloud Topology (Diamond Subscription):**
  - **Persistent Supervisor Plane (`rg-morgan-clone-diamond`, Sweden Central):** `catalyst-mission-control` and `catalyst-a365` on Linux **Basic B1** (`Always On`), regional VNet `vnet-catalyst-clone-pmwavw45`, and Private Endpoint `pe-cosmos-morgan-clone` (`agentStorage.backend=cosmos`, `reachable=true`).
  - **Ephemeral Worker Plane (`rg-morgan-ephemeral-diamond`, East US 2):** VNet `morgandia-vnet-7qrlivt5`, Queue `catalyst-specialist-tasks`, **KEDA** (`5s` poll, max `10`), `catalyst-specialist-job` (**Python 3.12 · Microsoft Agent Framework · `FoundryChatClient` on `gpt-5-mini`**), and three Private Endpoints (`pe-blob`, `pe-queue`, `pe-cosmos`) with public access disabled.
  - **Azure PaaS Services:** Microsoft Foundry (`gpt-5`, `gpt-5-mini`), Voice Live & Speech, Azure Communication Services, RBAC-only Key Vault (`kv-cap3-did-dia943d` via `pe-cap3-did`), Azure Container Registry, Cosmos DB & Blob Storage, and Application Insights + Log Analytics.
- **Data Governance, Grounding & Microsoft Entra ID:**
  - Closure-bound site tools (no `site_id` argument exposed to the model), verbatim `evidenceRef` set-membership check, single source-redaction pipeline (`a***@domain`), EU-only pilot residency gate, blinded data separation, and keyless Managed Identity / cached JWKS auth.
- **Cross-Cutting Safety, Cost Management & Copy Gate:**
  - **Safety Boundary:** Preparation is not permission; never activates a site, signs CTIS, contacts patients, reads EHR, or edits EDC.
  - **Cost Management & Token Economics:** `PreCallBudgetGuard` (`30k` tokens, `8` tools, `$0.05` cap), `0` engine calls, `~1.7` US cents per 5-worker shift priced from measured usage (`22,189` to `26,635` tokens), `~US$244/month` modelled pilot run cost (59% readiness) vs `~US$765/month` modelled preparation value (after 40% haircut), and `~US$16/day` ephemeral vs `~US$2,850/day` standing across 900 sites (modelled).
  - **Copy Gate (`Governance Doesn't Copy`):** 7-invariant bidirectional black-box suite (`7/7` local probe, `8/8` anonymous smokes on both hosts, `31/31` worker-plane smoke) plus `7` disclosed open pre-pilot items (`E26`) gated before reading any sponsor record.

## Slide 2: End-to-End Live Shift & Ephemeral Specialist Execution Sequence

- **1 · Supervisor & Deterministic Selection (`0` LLM):**
  - Signed-in operator triggers the `BE-01` Pressure shift on `catalyst-mission-control`.
  - Portable `@corpgen/flux-runtime` (`7.5 KB`) evaluates `workcards.json` and `manifest.json` with zero model calls in the router, so routes cannot hallucinate.
  - Any null non-document signal becomes an explicit hold rather than a guess (`24 Nov` 5-site workday: `BE-01` started `5`, `DE-01` started `2`, and routine sites `NL-01`, `ES-01`, and `PL-01` started `0` workers).
- **2 · Keyless Entra Bridge & Gateway Minting:**
  - App Service Managed Identity acquires an Entra JWT for `api://catalyst-flux-gateway` (`Catalyst.Dispatch` role), validated via cached RS256 JWKS with zero shared secrets.
  - Closed request schema refuses extra caller fields (`HTTP 422`); server-owned `catalogue.py` mints persona, read tools, and limits, hashed into a canonical `SHA-256` idempotency digest.
- **3 · KEDA Scale-from-Zero & Python Agent Framework:**
  - Storage Queue `catalyst-specialist-tasks` (cap `40`) wakes KEDA (`5s` poll) to launch one isolated Python 3.12 Azure Container Apps Job container (`0.5 vCPU`, `1 GiB`, `150s` timeout, Cosmos DB ETag lease).
  - Runs Microsoft Agent Framework (`FoundryChatClient` on `gpt-5-mini`) with closure-bound site tools over Private Endpoints.
- **4 · Verbatim Grounding, Dissent Preservation & Create-Only Output:**
  - Every tool read records a verbatim `evidenceRef` (`etmf:`, `ctms:`, `edc:`, `ctis:`); unread citations are stripped and a finding with zero valid refs fails closed.
  - Structured `fluxNoteVerdict` (`confirmed`, `not-confirmed`, `inconclusive`) is preserved alongside Flux's note, including the retained dissent run where the CTIS worker flagged an unsigned delegation log blocking sign-off.
  - Output and measured usage are written create-only to Blob Storage, and the container exits (`0` running).
- **5 · SHA-256 Digest-Bound Human Gate & Measured Timing:**
  - Specialist drafts attach to the pending gate and update its `SHA-256` content digest so stale cards are refused automatically.
  - Measured across `6` `BE-01` shifts: `48` to `107s` wall clock (`23` to `93s` KEDA cold start; `10` to `14s` model/tool work). Zero clinical signatures, EDC writes, or participant outreach execute without a named person.

## Slide 3: Cost Management, Token Economics & Agent 365 Observability

- **Measured & List-Priced Specialist Usage:**
  - Routing engine: `0` tokens by construction.
  - `6` `BE-01` pressure shifts (`5` workers each): `22,189` to `26,635` tokens, `10` to `11` model calls, `50` to `58s` compute; priced from measured usage at list rates: `US$0.016` to `US$0.018` per shift (`~1.7` US cents).
  - `24 Nov` 5-site live workday: `7` workers, `36,675` tokens = `US$0.0241` priced from measured usage.
- **Pilot Cost Model vs 900-Site Scale (Modelled):**
  - Monthly pilot run cost: `~US$244/month` (modelled, not billed; `59%` is chat/voice host readiness at `US$4.75/day`) against `~US$765/month` modelled preparation-time value after a `40%` realism haircut (`US$1,275` gross; break-even `~70` items/month).
  - Across `900` sites (modelled): `~US$16/day` ephemeral workers vs `~US$2,850/day` for `600` standing agents (`5` specialists × `120` studies).
- **Runtime Spend & Budget Guardrails:**
  - `PreCallBudgetGuard` (`ChatMiddleware` in Python worker) estimates input tokens and clamps `max_tokens` before every call (`30,000` tokens, `3,000` output tokens, `8` tool calls, `US$0.05` ceiling).
  - Queue cap `40` at gateway and `FLUX_TOOL_LIVE_SHIFTS_PER_HOUR = 6` on chat-initiated shifts.
- **Agent 365 SDK 2.0, MCP Verb Governance & Correlated Observability:**
  - `catalyst-a365` runs Agent 365 SDK 2.0 with OpenTelemetry exporter, Application Insights, and Log Analytics.
  - Four Microsoft Agent 365 MCP servers (`mcp_MailTools`, `mcp_CalendarTools`, `mcp_TeamsServer`, `mcp_WordServer`) governed by `mcpPolicy.ts` read-verb filter (`USE_AGENTIC_AUTH=true`) and single source-redaction flight recorder (`a***@domain`).

## Slide 4: Five Trust Boundaries, The 7-Invariant Copy Test & Pre-Pilot Disclosures

- **Verified Controls at Build `b824218` (28 November Hardening):**
  - Boundary 1 (Browser to Host): EasyAuth + HMAC session; `auth-sweep` checks every route (`8/8` anonymous smokes on both live hosts).
  - Boundary 2 (Model to Tools): Approvals in `NEVER_MODEL_TOOLS`; mail/Teams/calendar draft-only; live-contact tools staged at L2 gates.
  - Boundary 3 (Gate Decisions): Named role owner (`HITL_GATE_OWNERS`) + `15m` HMAC card + `SHA-256` digest (`7/7` local decision probe).
  - Boundaries 4 & 5 (Worker Plane & Webhooks): Keyless Entra JWT, private endpoints, closure-bound scope, OIDC/Entra webhook auth (`6/6`).
  - Automated suites: `90/90` governance harness, `87/87` worker pytest, `31/31` plane smoke, `13/13` clean-copy portability.
- **Candid Pre-Pilot Disclosures (White Paper §6, Table D2 & D3):**
  - Run signed-in decision probe on pilot host and add conditional Cosmos writes across 2+ instances on Teams/draft paths.
  - Bind gate owners by study + site (not role alone) and bind Teams card sender to bot token.
  - Lock off delivery on model-started workdays, align `USE_AGENTIC_AUTH=true` on web host, cover full rationale/long drafts in card digest, and route `3` remaining console lines through redaction.
  - Confirm EU-only model processing/storage, blinded-data separation test, and sponsor Quality/Privacy GxP review before reading sponsor data.
- **The 7-Invariant Black-Box Copy Gate:**
  - 1. Authenticated Entry · 2. Model Cannot Approve · 3. Stale, Expired & Replayed Cards Refused · 4. Only Named Gate Owner Decides · 5. No Unauthorised External Side Effect · 6. Bounded Task Scope & Spend · 7. Redacted, Correlated Audit Trail.
  - Bidirectional rule (both invalid refusal and valid owner action verified on destination host) and immediate stop rule on the 90-day read-only Belgian shadow pilot (`2` studies, `5` sites).
