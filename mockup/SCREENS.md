# Catalyst Mission Control: offline mock-up (screen index)

This is the Markdown copy of what `catalyst-mission-control-mockup.html` contains. It was built on 2026-11-24T18:28:48Z from build `05c0ae6` of the Catalyst Mission Control product, running as a local development server on synthetic data. Nothing in the mock-up is live.

## Catalyst lens

| Screen | Opens at | What it shows |
|---|---|---|
| Overview | `#/catalyst/overview` | What is waiting on a person comes first; every figure carries a provenance badge. |
| Flux | `#/catalyst/flux` | One shift: the engine, its specialist workers, the lifecycle, the receipt board and the live-worker cards. |
| Gates | `#/catalyst/gates` | The inbox of decisions waiting on a person and the open decision card: proposal, draft, clock, owner and escalation. |
| Work | `#/catalyst/work` | The board mirrors Flux. Decisions are made in Gates, never here. |
| Impact | `#/catalyst/impact` | Where the modelled value comes from: orbs per use case, each with its formula and evidence. |
| Cost | `#/catalyst/cost` | What the run costs: modelled from counted usage and a rate card, and the specialists measured then priced. |
| Mind | `#/catalyst/mind` | The flight recorder: every tool call, in order, with its connector and call id; and the capability controls. |
| Network | `#/catalyst/network` | The Starfield: the people, agents, gates, studies and sites around Catalyst, with their portraits. "View as list" gives the same map as a list. |
| Voice | `#/catalyst/voice` | Avatar launcher, the tool-call rail, what is real, simulated or missing, and Teams call control. |
| Profile | `#/catalyst/profile` | The job description in plain words, and where Catalyst stops. |

## Operations lens

| Screen | Opens at | What it shows |
|---|---|---|
| Portfolio | `#/operations/portfolio` | The sponsor’s view: case KPIs against their targets. |
| Studies and sites | `#/operations/studies` | The studies and focus sites, with risk indicators and documents. |
| Signals | `#/operations/signals` | The operational signals the supervisor reads. |
| Regulatory | `#/operations/regulatory` | CTIS clocks drawn as ribbons, with the sourced EU median. |
| Systems | `#/operations/systems` | The thirteen systems landscape: which are live stand-ins and which are fixtures. |
| People | `#/operations/people` | The gates that have a named owner and an escalation contact, and the directory. |
| Digest | `#/operations/digest` | The study digest and the workday. Starting the workday is a person’s action and is not pressed here. |

## Drill-downs

| Screen | Opens at | What it shows |
|---|---|---|
| Gates: the Teams card preview | `#/catalyst/gates--teams-card` | The card an approver would receive in Teams, labelled Preview, not sent. Its decision buttons are bound to a digest. |
| Impact: how the figure is built | `#/catalyst/impact--unfolded` | One click unfolds the modelled value into gross, haircut, net and cost to run. |
| Cost: specialist workers in detail | `#/catalyst/cost--workers-detail` | The Inspect drawer for the specialist workers: the split, the failures and the modelled always-on comparison. |
| Network: the list twin | `#/catalyst/network--list` | The same map as a listbox with roving focus. It is the default under reduced motion and Calm mode, in narrow windows and in forced colours, and the way to use the map with a keyboard or a screen reader. |

## Avatar page and accessibility modes

| Screen | Opens at | What it shows |
|---|---|---|
| Avatar: standard | `#/page/avatar` | The Azure voice and avatar page before a session starts, with the recorded exchange in its transcript and activity log. |
| Avatar: large text | `#/page/avatar--large` | Large text (and an extra-large setting) from the page’s Accessibility settings. |
| Avatar: extra-large text and high contrast | `#/page/avatar--contrast` | Extra-large text with the high-contrast theme. |
| Avatar: accessible mode | `#/page/avatar--accessible` | Accessible mode hides the video stage so the conversation fills the page for a screen reader, with large type and high contrast. |
| Avatar: Catalyst is working | `#/page/avatar--working` | The "Catalyst is working" cue while a tool runs. It is a polite live region that the page reveals by un-hiding it, a pattern some screen readers do not announce, and no screen reader was run. Staged: the page’s own functions were driven and no session was running. |

## Design system

| Screen | Opens at | What it shows |
|---|---|---|
| Style guide | `#/page/styleguide` | The component library the panels are built from, with its usage rules. |

Open a screen directly with `catalyst-mission-control-mockup.html#/<id>`, for example `#/catalyst/cost`.
