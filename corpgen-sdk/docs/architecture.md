# Architecture

Morgan Agent Blueprint is split into five layers:

1. Schemas describe agents, roles, tools, integrations, environments, verification, and federation.
2. The engine resolves blueprint input, templates, role packs, integration packs, and generated provenance.
3. The CLI exposes repeatable commands for inventory, validation, dry-run, generation, and verification.
4. The wizard provides a local form-driven experience with preview and diff review.
5. Verification checks prove generated repos compile, start in mock mode, expose expected endpoints, and run a deterministic workday proof.

The blueprint must produce generated repos that can run locally without tenant wiring, then opt into Microsoft 365, Agent 365, Azure, Foundry, Voice, ACS, Cosmos, and observability features through explicit integration toggles.
