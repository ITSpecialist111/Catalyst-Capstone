# Documentation index

Start with [the README](../README.md). This folder holds the longer write-ups behind it. Several are dated records of what was true on the day they were written, and say so at the top; they are kept because they show how the claims were tightened.

## Current

| Document | What it is |
|---|---|
| [Catalyst-Reference-Architecture.pptx](Catalyst-Reference-Architecture.pptx) · [Markdown](Catalyst-Reference-Architecture.md) | The 4-slide editable Microsoft-style Reference Architecture (hover tooltips + external links) covering Mission Control, the deterministic 0-LLM Flux engine, ephemeral Python Agent Framework workers, Cost Management, Agent 365 observability, Entra ID, and the 7-invariant Copy Gate |
| [architecture.md](architecture.md) | The topology of Catalyst on Azure, the layers and their state, one live shift as a sequence, how an action is governed, the provenance labels, and a table of the decisions and the alternatives that were rejected |
| [security-and-responsible-ai.md](security-and-responsible-ai.md) | The stated threat model: what is protected, the trust boundaries, each threat with its control and how it was verified, the responsible-AI measures, and what is not covered |
| [panel-evidence.md](panel-evidence.md) | The earlier evidence index for the twenty criteria, with the under-two-minute demonstration. The [README's rubric alignment](../README.md#6-rubric-alignment) supersedes it for navigation; it remains the source of the demo sequence |
| [reference-implementation.md](reference-implementation.md) | The repository's original README, kept whole: the deterministic Node reference implementation, its commands, the hosted showcase, the portable core and the carry-over from Morgan |
| [reviewer.md](reviewer.md) | How to review one synthetic draft with an Ed25519 signature in the reference implementation |
| [images/](images) | The architecture topology as SVG and PNG, regenerated with `node scripts/render-diagrams.cjs --png` |

## Dated records and background

| Document | What it is |
|---|---|
| [avatar.md](avatar.md) | The reference implementation's talking-avatar briefing: the batch Azure presenter, the D-ID adapter and what each proves. Describes the v3 reference implementation, not the product's live avatar pages |
| [diamond-service-parity.md](diamond-service-parity.md) | A read-only inspection of which Azure services power Mission Control, dated 19 November 2026. Read it with the later update in the crosswalk below |
| [ecif-catalyst-parity.md](ecif-catalyst-parity.md) | A crosswalk from Morgan's ECIF Mission Control to Catalyst, dated 19 November 2026, with an update of 24 November on the live specialist workers. Read the update sections first |
| [ecif-source-catalogue.md](ecif-source-catalogue.md) | An inventory of the source Catalyst inherited: Morgan's ECIF Director Mission Control. Background, not an acceptance test |

## In the product repository

The deployed product keeps its own documentation in [Catalyst-Capstone-Mission-Control](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/tree/integrate):

| Document | What it is |
|---|---|
| [`CLONE.md`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/CLONE.md) | The estate, how to rebuild and deploy it, what was verified and when, the known limits, and the decision log |
| [`docs/specialist-worker-plane.md`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/specialist-worker-plane.md) | The runbook for the ephemeral worker plane: what is real, the control model, the resources, what it measured and how it fails |
| [`docs/design/catalyst-design-language.md`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/design/catalyst-design-language.md) | The design language, including the accessibility rules |
| [`docs/design/component-decisions.md`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/design/component-decisions.md) | Every interface component choice and what else was considered |
| [`docs/catalyst-domain-contract.md`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/catalyst-domain-contract.md) | The vocabulary, invariants and ownership of the Catalyst domain |
| [`docs/agent365-registration-runbook.md`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/blob/integrate/docs/agent365-registration-runbook.md) | The steps to register the AI teammate with Agent 365 |
| [`docs/evidence/`](https://github.com/ITSpecialist111/Catalyst-Capstone-Mission-Control/tree/integrate/docs/evidence) | The saved proofs; copies are in [`deck/evidence/`](../deck/evidence) |
