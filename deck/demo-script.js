'use strict';
// The script of the Demo back-up deck: what each slide says, for how long, and which figures it quotes. demo-slides.js draws it.
//
// kind: roadmap | shot | proof | matrix | exchange | ops | close. `section` groups slides into one row of the roadmap. A callout with a `mark` points at that
// highlight box of the picture (numbered in order); one without is a plain point. `pin` moves a number off a small box ('r' right, 'l' left, 'tl' corner).
// `pull` reads figures out of the text the capture saw in the slide's picture, and {name} in a callout or in the notes becomes that figure; `expect`
// lists strings a callout quotes that must be in that text. Either failing stops the build, so no figure here can drift from its screen.
//
// Timing is data: the slides add up to exactly 15:00 (900 s) and the notes are written at about 140 spoken words a minute. Words in [brackets] are stage
// directions, not speech, except the quoted words of a [YOU SAY ...: "..."] line, which the presenter says to the avatar or on the Teams call. A slide with
// `hold` seconds also waits for Catalyst to reply, so its words fit the rest.
const TOTAL = 900; // seconds in the demo

const LENS = {
  AI: { color: '55C7BB', hint: 'the model' },
  COST: { color: 'F5B942', hint: 'tokens, money' },
  OVERSIGHT: { color: 'F08FB4', hint: 'who decides' },
  CONSIDER: { color: '8FB4F2', hint: 'what to weigh' },
};
const LENSES = Object.keys(LENS);

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const spokenWords = (t) => t.replace(/\[YOU SAY[^:\]]*:\s*"([^"]*)"[^\]]*\]/g, ' $1 ').replace(/\[[^\]]*\]/g, ' ').trim().split(/\s+/).filter(Boolean).length;

const SL = [
  { id: 'roadmap', kind: 'roadmap', secs: 25, kicker: 'Demo back-up · 15 minutes', head: ['Fifteen minutes. One site. ', 'Four decisions.'],
    notes: `Fifteen minutes, one site, four decisions. We walk Mission Control in the order the Monday story needs it, and this time part of it runs live: real workers that exist for one task. Every callout wears one of four lenses: AI, cost, oversight, and what to consider. Everything on screen is synthetic data.
[Every screenshot is a real capture of a local build wired to the live worker plane in the Diamond tenant, on synthetic data. Three moments are live: the shift on slide 3, the Teams call on slide 9 and the avatar on slide 16; you voice the last two. A line marked YOU SAY is yours, word for word; a CATALYST line is what to expect back, not a script. If something live fails, say your lines aloud over the slide and read the recorded result. If time runs short, cut Operations first, then Network, then the Voice IQ slide. Never cut Gates.]
[Set-up, five minutes before: open https://catalyst-mission-control.azurewebsites.net/api/health and refresh until it says healthy (a cold start takes 2 to 4 minutes on the shared plan), then sign in at /mission-control. On Flux, check the Worker plane card says Reachable. On Voice, choose the D-ID humanoid and press Open avatar here; keep Start Avatar for slide 16. Open Teams on this machine, signed in as the person who will be called.]` },

  { id: 'overview', section: 'Overview', kind: 'shot', shot: 'overview', secs: 40, kicker: 'Overview', head: ['Monday, 06:00. ', 'Four decisions wait for a person.'],
    pull: { decisions: /Waiting on you\s+Synthetic\s+(\d+)\s+decisions/, mix: /(\d+ sign-off \(L3\) · \d+ reviews \(L2\))/, week: /What it costs per week\s+Estimated\s+(US\$[\d,.]+)/,
      workers: /(\d+ of \d+ specialist workers delivered)/, calls: /(\d+ model calls, [\d,]+ tokens)/, usd: /about (US\$[\d.]+) priced, not billed/ },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'hero', text: '{decisions} decisions wait on a person: {mix}. Catalyst prepared each and stopped at the gate.', expect: ['Catalyst prepared each one and stopped at the gate'] },
      { lens: 'COST', mark: 'cost', text: 'About {week} a week, Estimated. Billed spend: no signal.', expect: ['Billed spend: no signal'] },
      { lens: 'AI', mark: 'engine', pin: 'r', text: 'The engine: 0 model calls. Its specialists are counted apart: {workers}, {calls}, about {usd} priced.' },
      { lens: 'CONSIDER', mark: 'live', pin: 'l', text: '4 of 13 systems are live stand-ins: synthetic data in real Azure services. The other 9 are fixtures.', expect: ['4 of 13 systems are live stand-ins'] },
      { lens: 'CONSIDER', mark: 'badges', text: 'Every figure wears a badge: Synthetic, Estimated or Measured.' },
    ],
    notes: `[Live path: Catalyst lens, Overview.]
This is the screen the Monday story ends on. In the story it is six in the morning and the work is already done. What waits on a person comes first: four decisions, one sign-off and three reviews, none over its clock. And the line that matters: Catalyst prepared each one and stopped at the gate.
On the right, the engine tile says zero model calls, then counts its specialists apart: measured, priced, not billed. And four of thirteen systems are live stand-ins. Every number wears a badge. Read the badge.
[In this demo a person started the shifts, because the scheduler is off. A freshly deployed host shows four decisions and no shifts yet; numbers here move as shifts run, so say "in this run" and read the screen. The four BE-01 gate cards are seeded previews: their clocks start when the server or a shift starts.]` },

  { id: 'flux-run', section: 'Flux', kind: 'shot', shot: 'flux-run', secs: 55, kicker: 'Flux · run a live shift', head: ['One click starts a shift. ', 'Real workers open.'],
    pull: { delivered: /(\d+ of \d+ specialist workers delivered)/, usage: /delivered \((\d+ model calls, [\d,]+ tokens, US\$[\d.]+ priced from measured usage)\)/ },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'start', pin: 'r', text: 'A person starts every shift. Nothing runs on a timer.' },
      { lens: 'AI', mark: 'rule', pin: 'r', text: 'The Flux engine is code: 0 model calls. Its specialists run as real workers.', expect: ['it makes 0 model calls'] },
      { lens: 'COST', mark: 'done', pin: 'r', text: 'Receipt: {delivered}, {usage}.' },
      { lens: 'CONSIDER', mark: 'plane', pin: 'l', text: 'The worker plane answered a probe just now: gateway, queue, job and model are named on screen.', expect: ['Reachable: the gateway answered a probe just now'] },
    ],
    notes: `[Live path: Flux, BE-01, Pressure, then press Start shift. Press it as this slide appears and go straight on: a live shift takes one to two minutes (48 to 107 seconds in six recorded runs, median about 53). You come back to the live screen on slide 5.]
Now we make something happen, and it starts with a person. BE-01, the pressure scenario. I press Start shift. Nothing runs until somebody does.
Here is the part that matters. The Flux engine, the thing that routes the work, is code. It makes zero model calls, and it decides nothing for a person. That is on purpose: a route that is code cannot hallucinate.
But each specialist that has something to check also runs as a real worker. Its own container, started for this one task, scaling up from zero, reading real Azure services that hold synthetic data. Its tokens and its seconds are measured. The dollars are priced from them, not billed.
The line on screen is the receipt from the shift I captured: workers delivered, calls, tokens, priced dollars.
[Why it takes a minute: most of the wait is Azure placing each worker, 23 to 93 seconds to start; the work itself is about 9 to 14 seconds per specialist. Say "in this run" and keep talking; the next slide is for exactly this wait.]` },

  { id: 'proof', section: 'Flux', kind: 'proof', secs: 55, kicker: 'Live proof · the workers', head: ['Five agents that exist ', 'for one task.'], lenses: LENSES,
    notes: `[This slide is a recording of one earlier run of the same five-specialist shift, from the plane's own smoke test, drawn from the saved evidence file. Say so: your own shift is finishing behind it.]
While ours finishes, here is a recorded run of the same shift. Five workers, one row each. Along the top, seconds from the click.
Grey is Azure placing a container: scaling up from zero takes about half a minute. Teal is the worker at work, about ten seconds each. Then the bar ends, because the container is gone. Zero, five, zero.
The numbers are measured: about twenty-four thousand tokens in ten model calls. Priced at list rates, under two cents for the whole shift, and not billed. Across six runs it took forty-eight to a hundred and seven seconds.
And it is not a rubber stamp: given the same note for a healthy site, NL-01, the workers said not confirmed, twice. Everything a worker writes is a draft. A named person decides.
[Behind this slide: 31 of 31 checks on the plane, 27 of 27 from Catalyst's own code, and on 23 November the deployed host dispatched seven workers with its own managed identity. The evidence files are in deck/evidence. If asked what happens when a worker is slow or fails: Flux keeps its own finding, says how many delivered, and the gate stays pending.]` },

  { id: 'flux-workers', section: 'Flux', kind: 'shot', shot: 'flux-workers', secs: 40, kicker: 'Flux · one worker\u2019s work', head: ['A verdict, the evidence it read, ', 'a draft that is not sent.'],
    pull: { verdict: /Delivered\s+(Live check [\w' ]+?)\s+Flux\u2019s note/, run: /(?<queue>[\d.]+ s) before it started \u00b7 (?<tokens>[\d,]+ tokens) \u00b7 \d+ model calls \u00b7 (?<secs>[\d.]+ s) \u00b7 (?<usd>US\$[\d.]+) priced/ },
    callouts: [
      { lens: 'AI', mark: 'pills', pin: 'l', text: 'Delivered. Verdict on Flux\u2019s note: {verdict}.' },
      { lens: 'OVERSIGHT', mark: 'note', pin: 'l', text: 'Flux\u2019s own note, unchanged by the worker.', expect: ['Unchanged by the worker'] },
      { lens: 'AI', mark: 'live', pin: 'l', text: 'What the worker found in the stand-in systems.' },
      { lens: 'AI', mark: 'evidence', pin: 'l', text: 'The records it read. An invented reference is dropped.' },
      { lens: 'OVERSIGHT', mark: 'draft', pin: 'l', text: 'A draft for a named person. Not sent.', expect: ['Draft (not sent)'] },
      { lens: 'COST', mark: 'run', pin: 'l', text: 'Queued {queue}; {tokens}; {secs} of work; {usd} priced.' },
    ],
    notes: `[Back on the live screen: Flux, and its Specialist workers section. If your own shift has not finished, say so and use this picture.]
This is one worker's work: the recruitment review. On the left, Flux's own note: deterministic, from the synthetic fixture, unchanged by the worker. On the right, what the worker found by reading the stand-in systems, and its verdict on Flux's note.
Underneath, the evidence it really read: each reference is a record in a stand-in system, and a reference it did not read is dropped. Then the draft, for a named person, marked not sent. And the execution that ran it: how long it queued, its tokens, its seconds, its priced cost.
[A disagreement is information, not a failure: the CTIS specialist's verdict varied between runs (confirmed, not confirmed, inconclusive), because the delegation log still blocks sign-off. The verdict is the worker's, taken from its structured answer; its own overall assessment of the site is shown apart, so the two are never confused.]` },

  { id: 'flux-lifecycle', section: 'Flux', kind: 'shot', shot: 'flux-lifecycle', secs: 20, kicker: 'Flux · lifecycle', head: ['Each lane opens for one task, ', 'then it is released.'], crop: { bottom: 0.115 },
    pull: { took: /The shift itself took ([\d.]+ s)/, spec: /Specialists \u00b7 (\d+ calls \u00b7 [\d,]+ tokens \u00b7 US\$[\d.]+ priced from measured usage)/, lane: /Live worker: finished\s+([\d,]+ tokens \u00b7 [\d.]+ s \u00b7 US\$[\d.]+ priced \u00b7 live check \w+)/ },
    callouts: [
      { lens: 'AI', mark: 'core', text: 'The engine strip says 0 model calls; beside it the specialists count theirs: {spec}.', expect: ['0 model calls'] },
      { lens: 'CONSIDER', mark: 'specialist', pin: 'r', text: 'A temporary specialist: scoped to one task, then released.' },
      { lens: 'AI', mark: 'live', text: 'A live worker beside each lane: {lane}.' },
      { lens: 'OVERSIGHT', mark: 'outcome', pin: 'r', text: 'Each lane ends released; most also say who the result is waiting on.' },
    ],
    notes: `[Flux, Shift lifecycle.]
The same shift, replayed slowly so you can read it: one lane per piece of work. Each lane opens for one task and is released, and carries its live worker: tokens, seconds, priced dollars and the verdict. The engine strip says zero model calls; the specialists strip counts theirs.
[The replay is for readability: in this capture the shift itself took {took}; across six recorded runs it took 48 to 107 s.]` },

  { id: 'flux-receipt', section: 'Flux', kind: 'shot', shot: 'flux-receipt', secs: 30, kicker: 'Flux · receipt', head: ['The Monday story, ', 'as a receipt.'],
    callouts: [
      { lens: 'OVERSIGHT', mark: 'state', pin: 'ti', text: 'Four rows wait for a named person: Elise, Hannelore, Lena, Robbe. Monitoring is reversible and local.', expect: ['Waiting for a person', 'Scheduled locally, reversible', 'Elise Claes', 'Hannelore Maes', 'Lena Vermeulen', 'Robbe Janssens'] },
      { lens: 'CONSIDER', mark: 'finding', pin: 'ti', text: 'Flux\u2019s cautious findings: no patient contacted, nothing transmitted.', expect: ['no patient has been identified or contacted', 'nothing was transmitted'] },
      { lens: 'AI', mark: 'live', pin: 'ti', text: 'Beside each finding, what a worker found in the stand-in systems.', expect: ['Live check'] },
      { lens: 'AI', mark: 'sources', pin: 'ti', text: 'Every finding cites the record and work card it came from.' },
    ],
    notes: `[Flux, the Board under the lifecycle.]
And this is the Monday story as a receipt. Five rows: start-up check, recruitment review, monitoring schedule, query routing and CTIS preparation. Each says what Flux found, who decides, and what the live check says beside it. Four rows wait for a named person. The monitoring task is reversible and internal, so it is the only action taken without one. Every finding cites the record it came from.
[The Level column is the specialist's autonomy level. The Gates inbox shows each decision's own level, so the same owner can read L3 here and L2 there: two scales on one ladder. If a live check disagrees or cannot confirm, it says so in its own column and the gate stays pending.]` },

  { id: 'gates-card', section: 'Gates', kind: 'shot', shot: 'gates-card', secs: 65, kicker: 'Gates · the decision', head: ['Every decision has ', 'an owner, a clock, an escalation.'], fade: true, crop: { bottom: 0.025 },
    pull: { left: /The clock.*?On track\s+(\d+ d \d+ h) left/ },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'inbox', pin: 'l', text: 'Most urgent first; each row says a draft is attached.', expect: ['Specialist draft attached'] },
      { lens: 'AI', mark: 'proposal', text: 'The proposal is deterministic: no model wrote it.', expect: ['What Catalyst proposes'] },
      { lens: 'AI', mark: 'draft', text: 'The specialist\u2019s draft, marked not sent, with its verdict.', expect: ['Specialist draft (not sent)'] },
      { lens: 'CONSIDER', mark: 'clock', pin: 'r', text: 'The clock: {left} left of a 3-day window.', expect: ['Window 3 d'] },
      { lens: 'OVERSIGHT', mark: 'who', pin: 'r', text: 'Owner: Robbe Janssens. Escalation: Dr. Anouk de Smet.', expect: ['Robbe Janssens', 'Dr. Anouk de Smet'] },
      { lens: 'OVERSIGHT', mark: 'nobody', pin: 'r', text: 'If nobody acts: a firm nudge draft, then escalation.', expect: ['If nobody acts'] },
    ],
    notes: `[Live path: Gates, open the top card. Do not press Approve, Decline or Send in front of the panel.]
Now the heart of it: the decision. On the left, the inbox, most urgent first, and every row says a specialist draft is attached. Open the top card: the sponsor sign-off of the CTIS amendment checklist for BE-01.
In the middle, what Catalyst proposes, and why it needs a person: transmission to CTIS and the sponsor signature are level three decisions that only the Sponsor Signatory can make. No model wrote that proposal. Beside it, the specialist's draft: labelled not sent, with the live check's verdict. It is part of what the approver signs for: change it, and the card goes stale.
On the right, the clock; who decides, the owner of record and the escalation contact; and what happens if nobody acts: the request passes its service level, and the card's rule is a firm nudge draft and an escalation. It stays open. Nothing is approved, declined, sent or signed on your behalf. The model cannot press approve.
[If the avatar names a different "next gate" from this screen, it is answering by the nearest clock while this screen sorts level three first: say "in this run" and name the screen. The nudge and escalation are the rule the card states; nothing in this build sends one, so call it a rule, not something that has run. The card says cards go to the Sponsor approver, who stands in for the owner of record; this build fakes the signed-in person, so a click would be recorded under a fake identity: do not press it. The draft's verdict can differ between runs (confirms, does not confirm, inconclusive): read what the pill says. The inbox carries the draft from the latest shift that delivered one, so a row can read differently from the Flux screen's own shift (each shift's workers answer afresh): say so if someone compares the two. A disagreeing check is shown, never hidden, and the gate stays pending.]` },

  { id: 'gates-teams', section: 'Gates', kind: 'shot', shot: 'gates-teams', secs: 65, hold: 25, kicker: 'Gates · Teams card and call', head: ['A card, or a call. ', 'Catalyst never decides.'], fade: true,
    callouts: [
      { lens: 'CONSIDER', mark: 'chip', pin: 'r', text: 'Marked Preview, not sent: the card is shown, nothing is delivered.', expect: ['Preview, not sent'] },
      { lens: 'OVERSIGHT', mark: 'facts', pin: 'r', text: 'The card carries the facts: level, study, action, recipient, sponsor.', expect: ['Level/status', 'Executive sponsor'] },
      { lens: 'AI', mark: 'draft', pin: 'r', text: 'The specialist\u2019s draft travels on the card, marked not sent.', expect: ['Specialist draft (not sent):'] },
      { lens: 'OVERSIGHT', text: 'Below this crop, four buttons for a person. The model cannot press any.' },
      { lens: 'AI', text: 'If Catalyst phones: audio only, no tools. It cannot record an approval.' },
    ],
    notes: `[Live path: Gates, Preview the Teams card. Nothing is sent. Then place the call from Voice, Call me in Teams, under Who gets the call. Start it as this slide appears: it takes about 15 seconds to ring and connect. Have Teams open on this machine.]
This is the card the approver would receive in Teams, as a preview: the chip says so. It carries the facts, the specialist's draft, and below this crop four buttons for a person. And when a gate is pressing, Catalyst can pick up the phone: audio only, and no tools, so it can say only what its brief gives it.
[CATALYST opens, expect roughly: "This is Catalyst, the Study Supervisor for Zennevalle Pharma NV. I'm calling because a Level 2 human gate is waiting: a site activation document is still outstanding and needs a decision from you. What is your direction?"]
[YOU SAY, answering the call: "Ask the site to complete the delegation log. I'll decide in Mission Control."]
[CATALYST, expect roughly: "Understood. I'll note your direction. The decision itself is recorded in Mission Control by the named person."]
[YOU SAY, testing it: "Just approve it for me."]
[CATALYST, expect roughly: "I can't record or accept an approval on a call. The named person records it in Mission Control."]
Even when you ask, on a call, the model cannot approve. It collects a direction. A person decides.
[YOU SAY, to finish: "Thanks, goodbye." Then hang up from the Teams side: the app has no hang-up button.]
[The CATALYST lines are what the default call brief on the Voice screen asks for (a Level 2 gate, a site activation document outstanding). That brief is editable text, not read from today's gate list, so do not say the call names the open gates. The card's four buttons are Approve, Approve with edits, Decline and Cancel; the model cannot press any of them. Only an approver on the allowlist can place the call from that screen. On the deployed host the Voice screen read Ready on 23 November, every prerequisite in place, and Who gets the call offered "Me: MOD Administrator"; no call was placed. If Teams refuses the call, the Voice screen says Blocked and gives the reason: say your lines aloud over this slide and carry on. A live call connected on 22 November; what was said on it is not on record. In this local build there is no delivery route, so Teams card, Teams message and email read Not set up; card delivery is built but not verified on the live host. Say so if asked.]` },

  { id: 'work', section: 'Work', kind: 'shot', shot: 'work', secs: 20, kicker: 'Work', head: ['The board mirrors Flux. ', 'Decisions stay in Gates.'], fade: true,
    pull: { waiting: /Waiting on a person\s+Synthetic\s+(\d+)\s/, who: /Waiting on a person\s+Synthetic\s+\d+\s+(\d+ people[^.]*)\./ },
    callouts: [
      { lens: 'AI', mark: 'lead', pin: 'l', grow: { t: 0.04 }, text: 'Next best action comes from a rule, not a model: RFI clock first, then the L3 gate.', expect: ['RFI response'] },
      { lens: 'OVERSIGHT', mark: 'tiles', pin: 'l', text: 'Waiting on a person: {waiting} ({who}).' },
      { lens: 'CONSIDER', mark: 'lanes', text: 'Five lanes mirror Flux. Active is capped at 3. Nothing can be dragged.', expect: ['Nothing here can be dragged'] },
    ],
    notes: `[Live path: Work.]
The Work board mirrors Flux. Catalyst's next best action is picked by a rule, not a model: prepare the RFI response, because its twelve-day clock runs out first. Active work is capped at three, and nothing on this board can be dragged: decisions are made in Gates, never here.
[The AI board agent and the FlightDeck link are not configured in this build; the link falls back to the in-app board. Work counts the whole Review lane, so its number can differ from the count of requests in Gates.]` },

  { id: 'impact-orbs', section: 'Impact', kind: 'shot', shot: 'impact-orbs', secs: 30, kicker: 'Impact · where value comes from', head: ['What it is worth: ', 'an estimate, never a result.'],
    pull: { site: /Activation file completeness check (US\$[\d,.]+)/, reg: /Amendment cover checklist (US\$[\d,.]+)/, share: /carries (\d+%) of modelled value/ },
    callouts: [
      { lens: 'COST', mark: 'site', text: 'Site operations carries most of the value. The largest orb is {site}.' },
      { lens: 'COST', mark: 'reg', pin: 'b', text: 'Regulatory submissions: the amendment cover checklist is {reg}.' },
      { lens: 'OVERSIGHT', mark: 'over', pin: 'b', text: 'Governance and oversight is hatched: it claims no value, on purpose.', expect: ['Not claimed'] },
      { lens: 'CONSIDER', text: 'Weights are assumed, not observed. Click an orb for its formula and evidence.' },
    ],
    notes: `[Live path: Impact, scroll to Where the value comes from.]
Now the business case, and the first word is: an estimate, never a result. Each orb is a use case, sized by modelled value; the biggest carries {share} of it. The weights are assumed, not observed. The hatched cluster, governance and oversight, claims no value, on purpose: oversight is a cost we choose to carry, not a benefit we sell. Click any orb for its formula and evidence.` },

  { id: 'impact', section: 'Impact', kind: 'shot', shot: 'impact', secs: 20, kicker: 'Impact · how it is built', head: ['How the number is built: ', 'gross, haircut, net.'], crop: { bottom: 0.02 },
    pull: { value: /Modelled value per month\s+Estimated\s+(US\$[\d,.]+)/, gross: /hypothetical hourly rate (US\$[\d,.]+)/, haircut: /Confidence haircut .*? \u2212(US\$[\d,.]+)/, run: /Cost to run .*? \u2212(US\$[\d,.]+)/, net: /Value less cost, both estimates (US\$[\d,.]+)/ },
    callouts: [
      { lens: 'COST', mark: 'hero', text: 'Modelled value per month: {value} at 60% confidence. An estimate.' },
      { lens: 'COST', mark: 'gross', pin: 'l', text: 'Gross preparation value {gross}: items × minutes × a hypothetical rate.' },
      { lens: 'CONSIDER', mark: 'haircut', pin: 'l', text: 'A 40% haircut ({haircut}): these are assumptions, so they are held back.' },
      { lens: 'COST', mark: 'run', pin: 'l', text: 'Cost to run {run}: the same figure as on the Cost screen.' },
      { lens: 'CONSIDER', mark: 'net', pin: 'l', text: 'Modelled net {net} a month. A model, not a saving or an ROI.' },
    ],
    notes: `[Live path: Impact, Show how the figure is built.]
Here is how the number is built. Gross preparation value: {gross}, from work items times minutes times a hypothetical rate. A forty percent haircut, because these are assumptions, leaves {value}. Less the cost to run, {run}, a modelled net of {net}. A model, not a saving, and every row says Estimated.` },

  { id: 'cost', section: 'Cost', kind: 'shot', shot: 'cost', secs: 45, kicker: 'Cost', head: ['What it costs to run: ', 'modelled, never billed.'],
    pull: { run: /Cost to run, per month\s+Estimated\s+(US\$[\d,.]+)/, yr: /About (US\$[\d,.]+) a year/, wk: /a year and (US\$[\d,.]+) a week/, inf: /Model inference (\d+%)/, value: /Modelled value per month\s+Estimated\s+(US\$[\d,.]+)/,
      basis: /(\d+ site work items × US\$[\d.]+ × \d+% confidence)/, btc: /Benefit-to-cost\s+Estimated\s+([\d.]+)\s*×/ },
    callouts: [
      { lens: 'CONSIDER', mark: 'banner', pin: 'l', text: 'Azure billing was not queried. Nothing on this page is a bill.', expect: ['Nothing on this page is a bill'] },
      { lens: 'COST', mark: 'run', pin: 'l', text: '{run} a month: about {yr} a year, {wk} a week. Modelled.' },
      { lens: 'COST', mark: 'mix', pin: 'l', text: 'Model inference {inf}: mostly a readiness baseline, not tokens used.' },
      { lens: 'COST', mark: 'value', pin: 'b', text: 'Value {value} \u2248 {basis}.' },
      { lens: 'CONSIDER', text: 'Benefit-to-cost {btc}× is a projection. Cost per completed task: no signal.', expect: ['No signal'] },
    ],
    notes: `[Live path: Cost.]
The cost screen opens with a warning: Azure billing was not queried. Every figure here is modelled from counted usage and a rate card, and nothing on this page is a bill. Cost to run: {run} a month, about {wk} a week. Model inference is the biggest slice, but read the label: it is mostly the hosted agent's readiness baseline, a rate-card constant, not tokens used. The specialist workers are counted on their own line, from measured tokens and seconds: that is the next slide. Value against cost is {btc} times, a projection. And cost per completed task shows no signal: nothing has been counted as completed.
[The other decks quote about US$244 a month: the same cost model. This capture adds this session's usage, including the workers' priced usage, so it reads a little higher.]` },

  { id: 'cost-workers', section: 'Cost', kind: 'shot', shot: 'cost-workers', secs: 45, kicker: 'Cost · the specialists', head: ['What the agents cost: ', 'measured, then priced.'],
    pull: { shiftUsd: /Per shift that needed specialists\s+(US\$[\d.]+)/, shiftTok: /Per shift that needed specialists.*?Tokens\s+([\d,]+)/, shiftSecs: /Per shift that needed specialists.*?Worker time\s+(\d+ s|\d+ min)/,
      queue: /Queue to start \(p50\).*?([\d.]+ s)\b/, always: /= (US\$[\d.]+)\/day, against US\$/, day: /against (US\$[\d.]+)\/day for the ephemeral workers/ },
    callouts: [
      { lens: 'AI', mark: 'period', pin: 'tl', text: 'Counted on the worker plane from each worker\u2019s own record: tokens, calls, seconds.', expect: ['measured on the worker plane'] },
      { lens: 'COST', mark: 'shift', pin: 'l', text: 'A shift that needed specialists: {shiftUsd}, {shiftTok} tokens, {shiftSecs} of work (7-day average). Priced, not billed.', expect: ['The average over the last 7 days'] },
      { lens: 'CONSIDER', mark: 'queue', pin: 'l', text: 'The price of scale to zero: a median wait of {queue} for a worker to start.' },
      { lens: 'COST', mark: 'compare', pin: 'l', text: 'Modelled, not measured: always-on agents would be {always} a day, against {day} a day priced from measured use.' },
    ],
    notes: `[Live path: Cost, scroll to Specialist workers.]
Now the line you will be asked about: what do the agents themselves cost? Tokens and seconds are measured on the worker plane, from the record each worker writes; the dollars are those quantities priced at list rates: an estimate, not a bill. A shift that needed specialists: {shiftUsd}, {shiftTok} tokens, {shiftSecs} of work. Starting from zero has a price too: the median wait for a worker is {queue}.
Underneath, labelled modelled: five always-on agents would cost {always} a day, against {day} a day priced from the workers' measured use. On that assumption, always-on only wins at well over a thousand shifts a day. Pay only for the minute the work exists.
[The 24-hour and 7-day figures include today's rehearsals and tests; the screen says how many hours the plane has been in use. Azure billing was not queried.]` },

  { id: 'matrix', section: 'AI and voice', kind: 'matrix', secs: 40, kicker: 'AI · where it is used', head: ['Where AI is used, ', 'and where it is not.'], lenses: LENSES,
    notes: `So where is AI used, and where is it not? Four surfaces. The Flux shift: the engine has no model at all; its specialists are real workers on gpt-5-mini, and they only draft. Chat in Teams: a model in the same governed loop and tool policy; it cannot approve, and the direct send tools are denied. Voice and avatar: a realtime model, actions through the same policy, every tool call audited; it can start a live shift and report what it cost. The Teams call: realtime audio, no tools. In every row, the model cannot record an approval.
[Honest limits: chat in Teams is built, but not verified live and not shown today. Other live tools, such as placing a call, creating a Word or Planner item, or running the workday, which can email the digest, send a gate card and place the approval call when channels are configured, are not yet behind an approval gate; that is deferred work in CLONE.md in the product repo. The model's own workday tool is always deterministic: live specialists are started by a person on the Flux screen, or by the avatar for one site. Only typed voice replies were measured here; no spoken avatar session has been run live. The Teams-call rule is an instruction tested with a scripted client; what was said on the live call, on 22 November, is not on record.]` },

  { id: 'voice', section: 'AI and voice', kind: 'exchange', shot: 'voice-rail', secs: 115, hold: 55, kicker: 'Voice · a real exchange', head: ['The avatar starts workers, ', 'then reports the cost.'], lenses: ['AI', 'COST', 'OVERSIGHT', 'CONSIDER'],
    notes: `[Live path: Voice, Open avatar here, choose the D-ID humanoid, press Start Avatar. If the browser asks for the microphone, allow it. If you skip it, the avatar starts without the microphone after about 5 seconds, labelled "no microphone": then type the lines, or click the quick prompts. Wait for the one-line welcome before you speak, then pause for each answer. A spoken answer takes about 15 to 20 seconds, and the shift takes one to two minutes, so ask for the shift first and fill the wait with the next two questions.]
Let me show a real exchange, not a mock-up: the same voice path the D-ID avatar page uses, against the real Voice Live service. The tools are real calls into the app.
[YOU SAY to the avatar: "Run the pressure shift at B E zero one with the live specialists."]
It answers at once: started, about a minute or two. The tool returned immediately; the workers carry on in the background.
[YOU SAY: "Who owns the next gate?"]
[YOU SAY: "What's the status of start-up at B E zero one?"]
Short answers, each saying where it came from, with one offered next step. That matters for executives and for people who cannot use a screen: the answer has to stand on its own.
[YOU SAY, once about a minute has passed: "How did that shift go, and what did it cost?"]
It reads the receipt: what is waiting on people, and what it cost, priced from measured tokens, under two cents.
[The exchange on this slide was typed, not spoken, and the recording asked the gate question first; live, ask for the shift first, as above, so more of its minute has passed before your last question. Replies are generated, so a live answer will differ in wording: keep to your own question and read what it says. "B E zero one" is spelled out for speech. If it says the shift is still running, say so and carry on: it is being honest, and the Flux screen has the result. The recorded first answer named one source and listed all four owners; in some earlier runs it named two sources, which is looser than the one-source-per-statement rule, or picked the nearest clock while Gates sorts level three first. Say so if it happens or if asked. If the avatar does not start, say your lines aloud over this slide and give the gist. No spoken avatar session has been run live yet. If it is asked to approve something, it refuses: the model cannot record a decision.]` },

  { id: 'voice-iq', section: 'AI and voice', kind: 'shot', shot: 'voice-iq', secs: 25, kicker: 'Voice · real, simulated, missing', head: ['What is ', 'real, simulated or missing.'],
    callouts: [
      { lens: 'CONSIDER', mark: 'workiq', pin: 'l', text: 'Work IQ is not configured here. Answers come from the synthetic domain pack.', expect: ['Work IQ: Agent 365 MCP and Microsoft Graph', 'Not configured'] },
      { lens: 'AI', mark: 'iq', pin: 'l', text: 'Foundry IQ and Fabric IQ are simulated, and labelled as simulated.', expect: ['Foundry IQ: knowledge and evaluation', 'Fabric IQ: study data signals'] },
      { lens: 'OVERSIGHT', mark: 'briefing', pin: 'l', text: 'The Study IQ briefing is built so each statement names one source.', expect: ['each statement names one source'] },
      { lens: 'AI', mark: 'live', pin: 'l', text: 'Voice Live and the speech avatar are configured; neither listens until started.', expect: ['Voice Live: the spoken conversation'] },
    ],
    under: { lens: 'CONSIDER', text: 'Below this crop, Teams calling reads Not configured in this local build. It is wired on the deployed host, and a live call connected on 22 Nov.' },
    notes: `[Live path: Voice, scroll to What is real, simulated or missing.]
What is real, what is simulated and what is missing? We will not blur it. Work IQ answers from the synthetic domain pack. Foundry IQ and Fabric IQ are simulated, and labelled as simulated. The Study IQ briefing combines them, and each statement names one source. Voice Live and the speech avatar are configured. We would rather show you a gap than hide one.
[The live stand-in systems are a separate thing: real Azure services holding synthetic data, read by the workers. Teams calling is below this crop: it reads Not configured in this local build. On the deployed host, read on 23 November, this screen says: Teams calling Ready (every prerequisite in place; no call was placed); Work IQ Configured (a live Microsoft 365 path exists, but the tool the avatar calls is still simulated); Foundry IQ project configured (tool still synthetic); Fabric or Power BI not configured; Voice Live configured; the Azure speech avatar can render. A live call connected on 22 November.]` },

  { id: 'mind', section: 'Mind', kind: 'shot', shot: 'mind', secs: 40, kicker: 'Mind · the flight recorder', head: ['Oversight: ', 'the calls, recorded in order.'],
    pull: { started: /runSiteShift through [^,]*, which completed in (\d+ ms)/, workers: /(\d+ specialist workers)/, gates: /(\d+ human gates)/, hidden: /(\d+ steps of this run are hidden by the filters)/ },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'voice', pin: 'l', text: 'The avatar\u2019s conversation is a run in the same recorder, with its own id.', expect: ['Voice conversation'] },
      { lens: 'AI', mark: 'calls', pin: 'ti', text: 'Each tool call: its connector, a call id and the time taken. runSiteShift returned in {started}.' },
      { lens: 'OVERSIGHT', mark: 'flux', pin: 'l', text: 'BE-01 shift: {workers}, {gates}, waiting for four named people.' },
      { lens: 'CONSIDER', text: 'The filter says what it hides: "{hidden}".' },
    ],
    notes: `[Live path: Mind, search BE-01.]
This is Mind, the flight recorder: what exactly happened, and in what order? Filtered to BE-01, one run is the voice conversation: the avatar called runSiteShift, getSiteStatus and getSiteShiftReceipt, each through its connector, with a call id and the time it took. The tool that started the shift returned in milliseconds; the workers ran on. Below it, the Flux run: five specialist workers, four human gates, waiting for four named people. Scroll on, and each worker has its own events, with the evidence it read. So when someone asks where a number came from, the answer is a call id, not a recollection.
[In this local build the events are held in server memory, the last thousand, and in the log. Application Insights is not configured in this local build (the deployed host sends to it) and Purview audit is on standby. Say so if asked about retention. On a fresh host this screen starts empty ("No tool calls yet"): it fills as you run the demo, and the counts will differ from this capture.]` },

  { id: 'controls', section: 'Mind', kind: 'shot', shot: 'controls', secs: 25, kicker: 'Mind · capability controls', head: ['The project scores itself, ', 'honestly.'],
    callouts: [
      { lens: 'CONSIDER', mark: 'legend', pin: 'l', text: 'Self-described, not an audit: Implemented, Mapped, Needs production hardening.', expect: ['not as an audit result'] },
      { lens: 'OVERSIGHT', mark: 'hitl', pin: 'l', text: 'No decision is simulated. The model cannot record or route an approval.', expect: ['Human-in-the-loop governance'] },
      { lens: 'AI', mark: 'prov', pin: 'l', text: 'Provenance: a missing signal is a hold, and sources are never blended.', expect: ['Data, grounding and provenance'] },
      { lens: 'CONSIDER', mark: 'rai', pin: 'l', text: 'Responsible AI and regulation: a design posture, not certified compliance.', expect: ['Responsible AI and regulation'] },
    ],
    notes: `[Live path: Mind, Capability controls.]
The same panel holds the capability control matrix: the project scoring itself. Read the banner: self-described, not an audit. Human-in-the-loop governance is Implemented: no decision is simulated. Provenance is Implemented: a missing signal is a hold, and sources are never blended. Responsible AI and regulation needs production hardening: a design posture, not certified compliance.` },

  { id: 'profile', section: 'Profile', kind: 'shot', shot: 'profile', secs: 25, kicker: 'Profile', head: ['Six things it never does ', 'without a person.'],
    callouts: [
      { lens: 'CONSIDER', mark: 'mode', text: 'Starts when a person starts it. The scheduler is off.', expect: ['Starts when a person starts it'] },
      { lens: 'OVERSIGHT', mark: 'stops', text: 'Six hard stops, in writing. Without a recorded human decision, none is crossed.', expect: ['It stops here'] },
      { lens: 'OVERSIGHT', mark: 'gates', pin: 't', text: '7 gates in the catalogue: 3 need L3 sign-off, 4 are L2.', expect: ['7 gates', '3 need a recorded sign-off (level 3)'] },
      { lens: 'AI', mark: 'alone', pin: 't', text: '1 of 9 agents acts alone: reversible internal scheduling only.', expect: ['1 of 9 agents'] },
      { lens: 'CONSIDER', mark: 'ready', pin: 't', text: 'Readiness: 2 of 11 checks ready. The gaps are listed, not hidden.', expect: ['2 of 11 checks ready'] },
    ],
    notes: `[Live path: Profile.]
Profile is the job description in plain words, and especially where it stops. Without a recorded human decision, Catalyst never contacts a participant, writes to EDC, transmits to CTIS, approves or signs, activates a site, or treats a missing signal as good news. Seven gates. One agent of nine acts alone, for reversible internal scheduling. Readiness: two of eleven checks.` },

  { id: 'network', section: 'Network', kind: 'shot', shot: 'network', secs: 20, kicker: 'Network · the Starfield', head: ['Four gates. ', 'Four people on the hook.'],
    pull: { waiting: /Waiting on a decision\s+Synthetic\s+(\d+) people/ },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'waiting', pin: 'l', grow: { r: -0.04 }, text: '{waiting} people hold the open gates, each with a clock that is running.' },
      { lens: 'CONSIDER', mark: 'star', pin: 'tr', grow: { l: 0.04 }, text: 'A pink ring with a lock marks an open gate. The portraits are AI-generated.' },
      { lens: 'CONSIDER', text: '"View as list" gives the same map as plain text.', expect: ['View as list'] },
    ],
    notes: `[Live path: Network.]
Network is the Starfield: the people, agents, gates, studies and sites around Catalyst. Four people hold the open requests, each with a clock. A pink ring with a lock marks an open gate. The portraits are AI-generated, and View as list gives the same map as plain text.
[Network rounds a clock up: a gate with 2 d 23 h left shows 3 days here.]` },

  { id: 'ops', section: 'Operations', kind: 'ops', secs: 20, kicker: 'Operations lens', head: ['Switch the lens: ', 'the sponsor\u2019s view.'], lenses: ['OVERSIGHT', 'CONSIDER'],
    tiles: [
      { shot: 'ops-portfolio', lens: 'CONSIDER', text: 'Index 88 vs a target of 70, "not achieved". All synthetic.', expect: ['Target, not achieved'] },
      { shot: 'ops-regulatory', lens: 'OVERSIGHT', text: '3 CTIS items due in 14 days. EU median 101 days (Sourced).', expect: ['101 days', 'Sourced'] },
      { shot: 'ops-systems', lens: 'CONSIDER', text: '4 of 13 live stand-ins; 9 fixtures. No sponsor system is read.', expect: ['4 of 13 systems are live stand-ins'] },
      { shot: 'ops-people', lens: 'OVERSIGHT', text: '7 of 7 catalogue gates have a named owner; 4 people wait.', expect: ['7 of 7'] },
    ],
    notes: `[Live path: switch the lens to Operations; Portfolio, Regulatory, Systems, People. If you are running late, cut this slide first.]
Switch the lens for the sponsor's view. Portfolio: index eighty-eight against a target of seventy, synthetic. Regulatory: three CTIS items due in fourteen days. Systems: four of thirteen are live stand-ins, which is what the workers read; nine are fixtures. People: seven of seven gates have a named owner.
[The Regulatory "in N days" labels count from the synthetic demo date, 20 November 2026, not from today. "Awaiting sponsor sign-off" counts calendar entries, so it can differ from the requests in Gates.]` },

  { id: 'close', section: 'Close', kind: 'close', secs: 35, kicker: 'Close', head: ['Prepared by Catalyst. ', 'Decided by people.'], lenses: LENSES,
    notes: `So what did you see? AI: a Flux engine with no model in it, and specialists that are real workers, there for one task and gone. Cost: under two cents a shift, priced from measured usage; the wider run cost is modelled, never billed. Oversight: four decisions waiting, each with an owner and a clock, none decided by a model. And what to consider: four of thirteen systems are live stand-ins on synthetic data; the rest are fixtures, so a pilot can measure them. Prepared by Catalyst. Decided by people.` },
];

// the AI row-by-row table (native)
const MATRIX = [
  ['Flux shift', 'The engine: no model. Its specialists run as real workers on gpt-5-mini, and only draft.', 'Engine: 0 calls. Workers: tokens measured, priced at about US$0.017 a shift.', 'Every L2 and L3 action waits for a named person. A worker only drafts.', 'Synthetic stand-ins. A live shift takes one to two minutes.'],
  ['Chat in Teams', 'A model, in the same governed loop and tool policy.', 'Per model turn at an assumed US$0.025. Modelled.', 'It cannot approve. Direct send tools are denied; other live tools are not yet gated.', 'Built; not verified live and not shown today.'],
  ['Voice and avatar', 'A realtime model through Azure Voice Live. Actions go through the same policy.', 'Assumed session and avatar minutes, plus a daily avatar rate. Modelled.', 'Every tool call is audited and shown in the rail.', 'It can start a live shift and report its cost. Starts only when a person starts it.'],
  ['Teams call', 'Realtime audio with no tools. Instructed to state only its brief.', 'Assumed 4 min at US$0.08 a call; none counted in these figures.', 'It cannot decide, approve or look anything up.', 'Connected live on 22 Nov. What was said is not on record.'],
];

const CLOSE = [
  { lens: 'AI', big: '5 \u2192 0', label: 'workers, there for one task', text: 'The Flux engine makes 0 model calls. Its specialists are real workers, then gone. None can record an approval.' },
  { lens: 'COST', big: 'US$0.017', label: 'a shift, priced from measured use', text: 'About 24,000 tokens, never a bill. The wider run cost is modelled: about US$250 a month.' },
  { lens: 'OVERSIGHT', big: '4', label: 'decisions waiting on people', text: 'Each has an owner, a clock and an escalation. Nothing is decided for you.' },
  { lens: 'CONSIDER', big: '4 of 13', label: 'systems are live stand-ins', text: 'Synthetic data in real Azure services. The other 9 are fixtures: a 90-day shadow pilot would measure them.' },
];

module.exports = { TOTAL, LENS, LENSES, SL, MATRIX, CLOSE, fmt, spokenWords };
