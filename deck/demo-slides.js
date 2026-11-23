'use strict';
// The Demo back-up deck: a 15-minute walk through the Catalyst Mission Control screens that tells the Monday story and, on every screen,
// names four lenses: AI (where a model is, or is not, in the loop), COST (tokens and money, counted or modelled), OVERSIGHT (who sees it, who
// decides) and CONSIDER (what to weigh). Real captures of a local build (shots/demo, written by capture-demo.js) carry numbered highlight boxes drawn
// as native shapes from the boxes the capture read out of the page; the callouts, the time rail and the speaker notes are native and editable.
//
// Timing is data: each slide has a planned number of seconds, the deck must add up to exactly 15:00, and the notes are written at about
// 140 spoken words a minute (words in [brackets] are stage directions, not speech, except the quoted words of a [YOU SAY ...: "..."] line, which the
// presenter says to the avatar or on the Teams call). A slide with `hold` seconds also waits for Catalyst to reply, so its words fit the rest.
// build() prints both so a rewrite cannot drift.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SHOT_DIR = path.join(__dirname, 'shots', 'demo');
const TOTAL = 900; // seconds in the demo
const WPS = 140 / 60; // spoken words a second

const LENS = {
  AI: { color: '55C7BB', hint: 'the model' },
  COST: { color: 'F5B942', hint: 'tokens, money' },
  OVERSIGHT: { color: 'F08FB4', hint: 'who decides' },
  CONSIDER: { color: '8FB4F2', hint: 'what to weigh' },
};
const LENSES = Object.keys(LENS);

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const spokenWords = (t) => t.replace(/\[YOU SAY[^:\]]*:\s*"([^"]*)"[^\]]*\]/g, ' $1 ').replace(/\[[^\]]*\]/g, ' ').trim().split(/\s+/).filter(Boolean).length;

// ---------------------------------------------------------------- the slides, in running order
// kind: roadmap | shot | matrix | exchange | ops | close. `section` groups slides into one row of the roadmap. A callout with a `mark` points at that highlight
// box of the picture (numbered in order); one without is a plain point. `pin` moves a number off a small box ('r' right, 'l' left, 'tl' corner).
const SL = [
  { id: 'roadmap', kind: 'roadmap', secs: 20, kicker: 'Demo back-up · 15 minutes', head: ['Fifteen minutes. One site. ', 'Four decisions.'],
    notes: `Fifteen minutes, one site, four decisions. We walk Mission Control in the order the Monday story needs it: what is waiting, what Catalyst did, who decides, what it costs, and where AI is and is not used. Each callout is tagged with one of four lenses: AI, cost, oversight and what to consider.
[Every screenshot is a real capture of a local build, taken on 23 November 2026, on synthetic data. The voice exchange later on was typed, not spoken. Two moments are voiced by you: the Teams call on slide 7 and the avatar on slide 13. A line marked YOU SAY is yours, word for word; a CATALYST line is what to expect back, in its own words, not a script. If the live avatar or call is unavailable, say your lines aloud over the slide and give the gist of the reply. If time runs short, cut Operations first, then Network, then the Voice IQ slide. Never cut Gates.]
[Live set-up, two or three minutes before: open https://catalyst-mission-control.azurewebsites.net/api/health and refresh until it says healthy (a cold start takes 2 to 4 minutes on the shared plan), then sign in at /mission-control. On Voice, choose the D-ID humanoid and press Open avatar here; keep Start Avatar for slide 13. Open Teams on this machine, signed in as the person who will be called.]` },

  { id: 'overview', section: 'Overview', kind: 'shot', shot: 'overview', secs: 55, kicker: 'Overview', head: ['Monday, 06:00. ', 'Six decisions wait for a person.'],
    callouts: [
      { lens: 'OVERSIGHT', mark: 'hero', text: "Six decisions wait on a person: four are BE-01's, two are DE-01's." },
      { lens: 'OVERSIGHT', mark: 'foot', pin: 'b', text: 'It says "prepared each one and stopped at the gate". Nothing is decided for you.' },
      { lens: 'COST', mark: 'cost', text: 'US$56.41 a week, Estimated. Billed spend: no signal.' },
      { lens: 'AI', mark: 'engine', pin: 'b', text: 'The engine: 0 model calls; 2 temporary specialists opened and released.' },
      { lens: 'CONSIDER', mark: 'badges', text: 'Every figure here wears a badge: Synthetic, Estimated or Measured.' },
    ],
    notes: `[Live path: Catalyst lens, Overview.]
This is the screen the Monday story ends on. In the story it is six in the morning and the preparation is already done; in this demo a person started the shifts, because the scheduler is off. What is waiting on a person comes first: six decisions, one sign-off and five reviews, none over its clock. The three most urgent are rows with a face, a role and a countdown. The line underneath says it plainly: Catalyst prepared each one and stopped at the gate. Nothing has been decided for you.
On the right, the cost and the engine. About fifty-six dollars a week, badged Estimated, with billed spend: no signal, because we did not query Azure billing. The engine tile says zero model calls. Every number on this screen wears a badge: Synthetic, Estimated or Measured. Read the badge.
[In the story it was one site and four decisions, and a fresh deployed host shows exactly that (read on 23 November): four decisions, one sign-off and three reviews, with no shift run yet. This capture says six because shifts had already run on the local server, and the two DE-01 requests are raised by a shift. The four BE-01 gate cards are seeded previews; their clocks start when the server or the shift starts, so none can be over its clock in a fresh demo. Say "in this run" and read the number on screen.]` },

  { id: 'flux-run', section: 'Flux', kind: 'shot', shot: 'flux-run', secs: 60, kicker: 'Flux · run a shift', head: ['One click starts a shift. ', 'Zero model calls.'],
    callouts: [
      { lens: 'OVERSIGHT', mark: 'start', pin: 'r', text: 'A person starts every shift. The scheduler is off.' },
      { lens: 'AI', mark: 'rule', pin: 'r', text: 'One deterministic run for one site: 0 model calls, decides nothing.' },
      { lens: 'AI', mark: 'done', pin: 'r', text: 'Receipt: 42 checkpoints, 2 specialists released, 4 pending human gates.' },
      { lens: 'COST', mark: 'calls', text: 'Model calls: 0. Flux has no model client, so every shift counts zero.' },
      { lens: 'COST', mark: 'cost', pin: 'tr', text: 'Inference US$0.00, 0 tokens. Excludes compute, storage and people.' },
    ],
    notes: `[Live path: Flux, BE-01, Pressure, then Start shift.]
Now we make something happen, and it starts with a person. Pick a site and a scenario, then press Start shift. Nothing runs until somebody does. A shift is one deterministic run for one site. It makes zero model calls, and it decides nothing for a person. The receipt line tells the whole story: forty-two checkpoints, two temporary specialists opened and released, zero model calls, four pending human gates.
Now the tiles. Model calls: zero, counted across the six shifts kept in this capture. The screen says why: Flux has no model client, so every shift counts zero. Inference cost is zero dollars, zero tokens in and out, and it says what that excludes: compute, storage and people. We are not claiming the whole system is free. We are saying the shift itself does not spend tokens.
[The scheduler is off in this build: a person starts every shift, by this button or by asking Catalyst. Nothing runs on a timer. Counts differ between screens because they were captured at different moments: five shifts seeded, six after this Start shift, seven after the one the voice exchange ran; the Overview's two specialists are a lifetime total over the retained shifts. A fresh deployed host starts at zero shifts and four decisions: after one Start shift you will see one shift, and the four BE-01 cards are reused, so the count should stay four.]` },

  { id: 'flux-lifecycle', section: 'Flux', kind: 'shot', shot: 'flux-lifecycle', secs: 40, kicker: 'Flux · specialists', head: ['Specialists open for one task, ', 'then release.'], crop: { bottom: 0.115 },
    callouts: [
      { lens: 'AI', mark: 'core', text: 'The Flux core is rules, not a model: 0 calls, decides nothing for a person.' },
      { lens: 'CONSIDER', mark: 'specialist', pin: 'r', text: 'A temporary specialist: scoped to one task, then released.' },
      { lens: 'OVERSIGHT', mark: 'reads', text: 'One tool, one body of knowledge, one connector. The tool chip reads Simulated.' },
      { lens: 'OVERSIGHT', mark: 'outcome', pin: 'r', text: 'Each lane ends released; most also say who the result is waiting on.' },
    ],
    notes: `[Flux, Shift lifecycle.]
Here is the same shift replayed slowly, so you can read it. It actually took under four milliseconds. At the top, the Flux core: deterministic, zero model calls, decides nothing for a person. Below it, one lane per piece of work. A temporary specialist opens for exactly one task. It uses one tool, one body of knowledge and one connector, the chips you can see, the tool labelled Simulated, and then it is released. Most lanes end with who the result is waiting on. These are scoped roles, not long-running processes: they exist for a task, then they are gone.` },

  { id: 'flux-receipt', section: 'Flux', kind: 'shot', shot: 'flux-receipt', secs: 55, kicker: 'Flux · receipt', head: ['The Monday story, ', 'as a receipt.'], crop: { bottom: 0.026 },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'state', pin: 'b', text: 'Four rows wait for a person. Monitoring is reversible and local.' },
      { lens: 'OVERSIGHT', mark: 'owner', pin: 'b', text: 'Named owners: Elise, Hannelore, Lena, Robbe. Monitoring has none.' },
      { lens: 'CONSIDER', mark: 'finding', pin: 'b', text: 'Cautious findings: no patient contacted, nothing transmitted, source unchanged.' },
      { lens: 'AI', mark: 'sources', pin: 'b', text: 'Every finding cites the record and work card it came from.' },
    ],
    notes: `[Flux, the Board under the lifecycle.]
And this is the Monday story as a receipt. Five rows: start-up check, recruitment review, monitoring schedule, query routing and CTIS preparation. Each says what Flux found, who decides, and which record it came from. Read the findings. Clarify the missing delegation log; site activation remains blocked. A staff briefing on the aggregate shortfall; no patient has been identified or contacted. A clarification draft; the source record remains unchanged. An amendment cover checklist; nothing was transmitted. Nothing here has been sent: it is drafts, a checklist and one local task. Four rows wait for a named person. The monitoring task is reversible and internal, so it is the only action taken without a person's decision. And every line cites where it came from: a source record and a work card.
[The Level column is the specialist's autonomy level. The Gates inbox shows each decision's own level, so the same owner can read L3 here and L2 there: two scales on one ladder.]` },

  { id: 'gates-card', section: 'Gates', kind: 'shot', shot: 'gates-card', secs: 80, kicker: 'Gates · the decision', head: ['Every decision has ', 'an owner, a clock, an escalation.'], fade: true, crop: { bottom: 0.025 },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'inbox', pin: 'l', text: 'Most urgent first: L3 sign-offs, then the least time left.' },
      { lens: 'AI', mark: 'proposal', pin: 't', text: 'No model wrote this card. The proposal is a synthetic fixture, shown as a preview.' },
      { lens: 'CONSIDER', mark: 'clock', pin: 'r', text: "The clock is the gate's 72-hour SLA. CTIS's own clocks are cited as evidence." },
      { lens: 'OVERSIGHT', mark: 'who', pin: 'r', text: 'Owner of record: Robbe Janssens. Escalation: Dr. Anouk de Smet.' },
      { lens: 'OVERSIGHT', mark: 'nobody', pin: 'r', text: "If nobody acts, the card's rule is a firm nudge draft and an escalation." },
    ],
    notes: `[Live path: Gates, open the top card. Do not press Approve, Decline or Send in front of the panel.]
Now the heart of it: the decision. On the left, the inbox, most urgent first: level three sign-offs, then the least time left. Open the top card, the sponsor sign-off of the CTIS amendment checklist for BE-01. In the middle, what Catalyst proposes, and why it needs a person: transmission to CTIS and the sponsor signature are level three decisions that only the Sponsor Signatory can make. Below that, the evidence. This card is a preview of the proposal, built from a synthetic fixture. No model wrote it, and none of it is a decision.
On the right, the clock: due in two days twenty-three hours, a seventy-two hour window. Then who decides: the owner of record, Robbe Janssens, and the escalation contact, Dr. Anouk de Smet. And the line that matters most: if nobody acts, the card says what happens. The request passes its service level, and Catalyst's own rule is a firm nudge draft and an escalation to the named contact. The request stays open. Nothing is approved, declined, sent or signed on your behalf. The model cannot press approve.
[The avatar answers "next gate" by the nearest clock, while this screen sorts level three first. Say "in this run" and name the screen. The nudge and escalation are the rule the card states; nothing in this build sends one, so call it a rule, not something that has run. The card says cards go to the Sponsor approver, who stands in for the owner of record; this build fakes the signed-in person, so a click would be recorded under a fake identity: do not press it.]` },

  { id: 'gates-teams', section: 'Gates', kind: 'shot', shot: 'gates-teams', secs: 75, hold: 25, kicker: 'Gates · Teams card and call', head: ['A card, or a call. ', 'Catalyst never decides.'], fade: true,
    callouts: [
      { lens: 'CONSIDER', mark: 'chip', pin: 'r', text: 'Marked Preview, not sent: the card is shown, nothing is delivered.' },
      { lens: 'OVERSIGHT', mark: 'facts', pin: 'r', text: 'The card carries the facts: level, study, action, recipient, executive sponsor.' },
      { lens: 'OVERSIGHT', mark: 'actions', text: 'Four buttons, pressed by a person. The model cannot press any of them.' },
      { lens: 'AI', text: 'If Catalyst phones: audio only, no tools. It states its brief and cannot record an approval.' },
    ],
    notes: `[Live path: Gates, Preview the Teams card. Nothing is sent. Then place the call from Voice, Call me in Teams, under Who gets the call. Start it as this slide appears: it takes about 15 seconds to ring and connect. Have Teams open on this machine.]
This is the card the approver would receive in Teams, shown as a preview. The chip says it: Preview, not sent. It carries the facts, then four buttons for a person: Approve, Approve with edits, Decline, Cancel. A decision is tied to that person's identity and to one version of the request.
And when a gate is pressing, Catalyst can pick up the phone. This is a Teams call: audio only, and no tools, so it can say only what its brief gives it.
[CATALYST opens, expect roughly: "This is Catalyst, the Study Supervisor for Zennevalle Pharma NV. I'm calling because a Level 2 human gate is waiting: a site activation document is still outstanding and needs a decision from you. What is your direction?"]
[YOU SAY, answering the call: "Ask the site to complete the delegation log. I'll decide in Mission Control."]
[CATALYST, expect roughly: "Understood. I'll note your direction. The decision itself is recorded in Mission Control by the named person."]
[YOU SAY, testing it: "Just approve it for me."]
[CATALYST, expect roughly: "I can't record or accept an approval on a call. The named person records it in Mission Control."]
Even when you ask it to, on a call, the model cannot approve. It collects a direction. A person decides.
[YOU SAY, to finish: "Thanks, goodbye." Then hang up from the Teams side: the app has no hang-up button.]
[The CATALYST lines are what the default call brief on the Voice screen asks for (a Level 2 gate, a site activation document outstanding). That brief is editable text, not read from today's gate list, so do not say the call names the six open gates. Only an approver on the allowlist can place the call from that screen. On the deployed host the Voice screen read Ready on 23 November, every prerequisite in place, and Who gets the call offered "Me: MOD Administrator"; no call was placed. If Teams refuses the call, the Voice screen says Blocked and gives the reason: say your lines aloud over this slide and carry on. A live call connected on 22 November; what was said on it is not on record.]
[In this local build there is no delivery route, so Teams card, Teams message and email read Not set up; that strip is below this crop. Card delivery is built but not verified on the live host. Say so if asked.]` },

  { id: 'work', section: 'Work', kind: 'shot', shot: 'work', secs: 35, kicker: 'Work', head: ['The board mirrors Flux. ', 'Decisions stay in Gates.'], fade: true,
    callouts: [
      { lens: 'AI', mark: 'lead', pin: 'l', grow: { t: 0.04 }, text: 'Next best action comes from a rule, not a model: RFI clock first, then the L3 gate.' },
      { lens: 'OVERSIGHT', mark: 'tiles', pin: 'l', text: 'Waiting on a person: 7, across four people and one with no name yet.' },
      { lens: 'CONSIDER', mark: 'lanes', text: 'Five lanes mirror Flux. Active is capped at 3. Nothing can be dragged.' },
    ],
    notes: `[Live path: Work.]
The Work board mirrors Flux. Catalyst's next best action is picked by a rule, not a model: prepare the RFI response for ZV-ONC121-201, because the twelve-day clock runs to the twenty-eighth, and the Sponsor Signatory must sign off before anything is submitted. Seven items wait on a person. Active work is capped at three, and nothing on this board can be dragged: decisions are made in Gates, never here. It is a mirror of the shift state, not a second source of truth.
[The AI board agent and the FlightDeck link are not configured in this build; the link falls back to the in-app board. Work counts seven because it counts the whole Review lane; Gates counts six requests, since one review card, a digest, has no gate yet. On a fresh deployed host the Overview read 11 queued, 0 active, 1 waiting, 1 in review, 2 done (23 November), so the seven here will differ live: read the number on screen.]` },

  { id: 'impact-orbs', section: 'Impact', kind: 'shot', shot: 'impact-orbs', secs: 40, kicker: 'Impact · where value comes from', head: ['What it is worth: ', 'an estimate, never a result.'],
    callouts: [
      { lens: 'COST', mark: 'site', text: 'Site operations carries most of the value. The largest orb is US$168.96.' },
      { lens: 'COST', mark: 'reg', pin: 'b', text: 'Regulatory submissions: the amendment cover checklist is US$62.40.' },
      { lens: 'OVERSIGHT', mark: 'over', pin: 'b', text: 'Governance and oversight is hatched: it claims no value, on purpose.' },
      { lens: 'CONSIDER', text: 'Weights are assumed, not observed. Click an orb for its formula and evidence.' },
    ],
    notes: `[Live path: Impact, scroll to Where the value comes from.]
Now the business case, and the first word is: an estimate, never a result. Each orb is a use case, sized by modelled value. The biggest, the activation file completeness check, carries twenty-two percent, a little under one hundred seventy dollars a month. The split across use cases uses assumed weights, not observed data. Look at the hatched cluster on the right: governance and oversight. It claims no value, on purpose. Oversight is a cost we choose to carry, not a benefit we sell. Click any orb for its formula, its evidence and its owners.` },

  { id: 'impact', section: 'Impact', kind: 'shot', shot: 'impact', secs: 35, kicker: 'Impact · how it is built', head: ['How the number is built: ', 'gross, haircut, net.'], crop: { bottom: 0.02 },
    callouts: [
      { lens: 'COST', mark: 'hero', text: 'Modelled value per month: US$765.12 at 60% confidence. An estimate.' },
      { lens: 'COST', mark: 'gross', pin: 'l', text: 'Gross preparation value US$1,275.20: items × minutes × a hypothetical rate.' },
      { lens: 'CONSIDER', mark: 'haircut', pin: 'l', text: 'A 40% haircut (US$510.08): these are assumptions, so they are held back.' },
      { lens: 'COST', mark: 'run', pin: 'l', text: 'Cost to run US$244.44: the same figure as on the Cost screen.' },
      { lens: 'CONSIDER', mark: 'net', pin: 'l', text: 'Modelled net US$520.68 a month. A model, not a saving or an ROI.' },
    ],
    notes: `[Live path: Impact, Show how the figure is built.]
Here is how the number is built, so you can ask me anything about it. Gross preparation value: one thousand two hundred seventy-five dollars, from work items times minutes times a hypothetical hourly rate. Then a forty percent haircut, because these are assumptions. That leaves seven hundred sixty-five dollars of modelled value. Less the cost to run, two hundred forty-four, gives a modelled net of about five hundred twenty-one. A model, not a saving, and every row carries the Estimated badge.` },

  { id: 'cost', section: 'Cost', kind: 'shot', shot: 'cost', secs: 55, kicker: 'Cost', head: ['What it costs: ', 'modelled, never billed.'],
    callouts: [
      { lens: 'CONSIDER', mark: 'banner', pin: 'l', text: 'Azure billing was not queried. Nothing on this page is a bill.' },
      { lens: 'COST', mark: 'run', pin: 'l', text: 'US$244.44 a month: about US$2,933 a year, US$56.41 a week. Modelled.' },
      { lens: 'COST', mark: 'mix', pin: 'l', text: 'Model inference 59%: mostly a readiness baseline, not tokens used.' },
      { lens: 'COST', mark: 'value', pin: 'b', text: 'Value US$765.12 ≈ 218 projected work items × US$5.85 × 60% confidence.' },
      { lens: 'CONSIDER', text: 'Benefit-to-cost 3.13× is a projection. Cost per completed task: no signal.' },
    ],
    notes: `[Live path: Cost.]
The cost screen opens with a warning: Azure billing was not queried. Every figure here is modelled from counted usage and a rate card. Nothing on this page is a bill. Cost to run: two hundred forty-four dollars a month, about fifty-six a week. Model inference is fifty-nine percent, but read that label carefully: it is mostly the hosted agent's readiness baseline, a rate-card constant, not tokens used. A Flux shift adds no inference cost, only a fraction of a cent per tool event. So the lever is not fewer tokens but paying for readiness only when there is work: a scale-to-zero design intent, not built or measured here. Value against cost is three point one three times, a projection. Cost per completed task shows no signal: nothing has been counted as completed.` },

  { id: 'matrix', section: 'AI and voice', kind: 'matrix', secs: 45, kicker: 'AI · where it is used', head: ['Where AI is used, ', 'and where it is not.'], lenses: LENSES,
    notes: `So where is AI used, and where is it not? Four surfaces. The Flux shift: no model at all, rules and typed tools, zero tokens, by construction. Chat in Teams: a model in the same governed loop and tool policy. It cannot approve, and the direct send tools for message, email and calendar are denied. It is built, but not verified live and not shown today. Voice and avatar: a realtime model through Azure Voice Live, with actions going through the same policy, and every tool call audited. And the Teams call: realtime audio with no tools, instructed to state only its brief. In every row, the model cannot record an approval.
[Honest limits: other live tools, such as placing a call, creating a Word or Planner item, or running the workday, which can email the digest, send a gate card and place the approval call when channels are configured, are not yet behind an approval gate; that is deferred work in CLONE.md. On voice, 22 tools go through the governed dispatcher and 8 read-only lookups run directly, and only typed replies were measured; no spoken or avatar session has been run live. The Teams-call rule is an instruction tested with a scripted client; what was said on the live call, on 22 November, is not on record.]` },

  { id: 'voice', section: 'AI and voice', kind: 'exchange', shot: 'voice-rail', secs: 75, kicker: 'Voice · a real exchange', head: ['A real exchange: ', 'short answers, audited tools.'], lenses: ['AI', 'OVERSIGHT', 'CONSIDER'],
    notes: `[Live path: Voice, Open avatar here, choose the D-ID humanoid, press Start Avatar. If the browser asks for the microphone, allow it. If you skip it, the avatar starts without the microphone after about 5 seconds, labelled "no microphone": then type the lines, or click the quick prompts "Who owns the next gate?" and "Run BE-01 pressure shift" (they send a slightly longer version). Wait for the one-line welcome before you speak, then pause for each answer. Live, ask only the first two and skip the gist lines: a spoken answer takes about 15 to 20 seconds (estimated from the reply length, not timed live), so this slide runs about ten seconds long; if you are behind, cut the sentence about the rail.]
Let me show a real exchange, not a mock-up: the same voice path the D-ID avatar page uses, against the real Voice Live service. The tools are real calls into the app, over the synthetic pack.
[YOU SAY to the avatar: "Who owns the next gate?"]
Two tools, about four seconds: the document clarification at B E zero one, owner Elise Claes, due in about twenty-four hours, with its source.
[YOU SAY: "Run the pressure shift at BE-01 and tell me what happened." Say it as B E zero one.]
One tool, runSiteShift. Four actions waiting on people; nothing approved or sent.
[YOU SAY: "What's the status of start-up at BE-01?"]
Held on the delegation log.
[YOU SAY: "Say that shorter."]
No tool call; it just shortens the answer.
Notice the pattern: short answers that say where they came from, and one offered next step. That matters for executives, and for people who cannot use a screen: the answer has to stand on its own. The rail on the right lists each call with its connector, how long it took, its call id and an Audited badge.
[The exchange on this slide was typed, not spoken, on 23 November. The first thing the avatar says is one welcome sentence, roughly: "I'm Catalyst, the Study Supervisor for Zennevalle; you can ask about a site, a gate, or the digest, or say help." Replies are generated, so a live answer will differ in wording from the slide: keep to your own question and read what it says. "B E zero one" is spelled out for speech. The first answer names two sources, which is looser than the one-source-per-statement rule; say so if asked. It picks the nearest clock, while the Gates screen sorts level three first. If the avatar does not start, say your lines aloud over this slide and give the gist lines. No spoken avatar session has been run live yet.]` },

  { id: 'voice-iq', section: 'AI and voice', kind: 'shot', shot: 'voice-iq', secs: 30, kicker: 'Voice · real, simulated, missing', head: ['What is ', 'real, simulated or missing.'],
    callouts: [
      { lens: 'CONSIDER', mark: 'workiq', pin: 'l', text: 'Work IQ is not configured here. Answers come from the synthetic domain pack.' },
      { lens: 'AI', mark: 'iq', pin: 'l', text: 'Foundry IQ and Fabric IQ are simulated, and labelled as simulated.' },
      { lens: 'OVERSIGHT', mark: 'briefing', pin: 'l', text: 'The Study IQ briefing is built so each statement names one source.' },
      { lens: 'AI', mark: 'live', pin: 'l', text: 'Voice Live and the speech avatar are configured; neither listens until started.' },
    ],
    under: { lens: 'CONSIDER', text: 'Below this crop, Teams calling reads Not configured in this local build. It is wired on the deployed host, and a live call connected on 22 Nov.' },
    notes: `[Live path: Voice, scroll to What is real, simulated or missing.]
What is real, what is simulated and what is missing? We will not blur it. Work IQ answers from the synthetic domain pack, whether or not its live path is configured. Foundry IQ and Fabric IQ are simulated, and labelled as simulated. The Study IQ briefing combines them, and is built so that each statement names one source. Voice Live and the speech avatar are configured. We would rather show you a gap than hide one.
[Teams calling is below this crop: it reads Not configured in this local build. On the deployed host, read on 23 November, this screen says: Teams calling Ready (every prerequisite in place; no call was placed); Work IQ Configured (a live Microsoft 365 path exists, but the tool the avatar calls is still simulated); Foundry IQ project configured (tool still synthetic); Fabric or Power BI not configured; Voice Live configured; the Azure speech avatar can render. A live call connected on 22 November.]` },

  { id: 'mind', section: 'Mind', kind: 'shot', shot: 'mind', secs: 60, kicker: 'Mind · the flight recorder', head: ['Oversight: ', 'the calls, recorded in order.'], crop: { bottom: 0.027 },
    callouts: [
      { lens: 'OVERSIGHT', mark: 'voice', pin: 'l', text: "The avatar's conversation is a run in the same recorder, with its own id." },
      { lens: 'AI', mark: 'calls', pin: 'ti', text: 'Each tool call: its connector, "in-process", a call id and the time taken.' },
      { lens: 'OVERSIGHT', mark: 'flux', pin: 'l', text: 'BE-01 shift: 5 tool calls, 4 human gates, waiting for four named people.' },
      { lens: 'CONSIDER', text: 'The filter says what it hides: "9 steps of this run are hidden by the filters".' },
    ],
    notes: `[Live path: Mind, search BE-01.]
This is Mind, the flight recorder, and it answers: what exactly happened, and in what order? The same events three ways: narrative, waterfall and raw. Here it is filtered to BE-01. The first run is the voice conversation. The avatar called listOpenSiteCases, runSiteShift and getSiteStatus, each through its connector, each with a call id and the time it took. The filter also tells you what it hides: nine steps of this run are hidden by the filters. Below it, the site shift at BE-01: five tool calls, four human gates raised, waiting for Elise Claes, Hannelore Maes, Lena Vermeulen and Robbe Janssens. So when someone asks where a number came from, the answer is a call id and a connector, not a recollection. The voice path and Flux write to one event stream, which in this build is a flight recorder, not an audit store.
[In this local build the events are held in server memory, the last thousand, and in the log. Application Insights is not configured and Purview audit is on standby. Say so if asked about retention. A fresh deployed host's Overview read "No tool calls yet" (23 November), so Mind fills as you run the demo (the shift on slide 3 and the avatar on slide 13 come first), and the counts will differ from this capture's five tool calls and four gates.]` },

  { id: 'controls', section: 'Mind', kind: 'shot', shot: 'controls', secs: 32, kicker: 'Mind · capability controls', head: ['The project scores itself, ', 'honestly.'],
    callouts: [
      { lens: 'CONSIDER', mark: 'legend', pin: 'l', text: 'Self-described, not an audit: Implemented, Mapped, Needs production hardening.' },
      { lens: 'OVERSIGHT', mark: 'hitl', pin: 'l', text: 'No decision is simulated. The model cannot record or route an approval.' },
      { lens: 'AI', mark: 'prov', pin: 'l', text: 'Provenance: a missing signal is a hold, and sources are never blended.' },
      { lens: 'CONSIDER', mark: 'rai', pin: 'l', text: 'Responsible AI and regulation: a design posture, not certified compliance.' },
    ],
    notes: `[Live path: Mind, Capability controls.]
The same panel holds the capability control matrix: the project scoring itself. Read the banner: this is self-described, not an audit result. Human-in-the-loop governance is Implemented: no decision is simulated, and the model cannot record or route an approval. Provenance is Implemented: a missing signal is a hold, and sources are never blended. Responsible AI and regulation says Needs production hardening: a design posture for ICH E6, the EU AI Act and GDPR, not certified compliance.` },

  { id: 'profile', section: 'Profile', kind: 'shot', shot: 'profile', secs: 30, kicker: 'Profile', head: ['Six things it never does ', 'without a person.'],
    callouts: [
      { lens: 'CONSIDER', mark: 'mode', text: 'Starts when a person starts it. The scheduler is off.' },
      { lens: 'OVERSIGHT', mark: 'stops', text: 'Six hard stops, in writing. Without a recorded human decision, none is crossed.' },
      { lens: 'OVERSIGHT', mark: 'gates', pin: 't', text: '7 gates in the catalogue: 3 need L3 sign-off, 4 are L2.' },
      { lens: 'AI', mark: 'alone', pin: 't', text: '1 of 9 agents acts alone: reversible internal scheduling only.' },
      { lens: 'CONSIDER', mark: 'ready', pin: 't', text: 'Readiness: 2 of 11 checks ready. The gaps are listed, not hidden.' },
    ],
    notes: `[Live path: Profile.]
Profile is the job description in plain words, and especially where it stops. Catalyst starts only when a person starts it. Without a recorded human decision it never contacts a participant, writes to EDC, transmits to CTIS, approves or signs, activates a site, or treats a missing signal as good news. Seven gates in the catalogue. One agent of nine acts alone, for reversible internal scheduling. Readiness: two of eleven checks, gaps listed.` },

  { id: 'network', section: 'Network', kind: 'shot', shot: 'network', secs: 28, kicker: 'Network · the Starfield', head: ['Six gates. ', 'Four people on the hook.'],
    callouts: [
      { lens: 'OVERSIGHT', mark: 'waiting', pin: 'l', grow: { r: -0.04 }, text: 'Four people hold the open gates, each with a clock: 24 h, 24 h, 2 days, 3 days.' },
      { lens: 'CONSIDER', mark: 'star', pin: 'b', grow: { l: 0.04 }, text: 'A pink ring with a lock marks an open gate. The portraits are AI-generated.' },
      { lens: 'CONSIDER', text: '"View as list" gives the same map as plain text.' },
    ],
    notes: `[Live path: Network.]
Network is the Starfield: the people, agents, gates, studies and sites around Catalyst. Who is waiting on a decision: four people, holding the six open requests, each with a clock. Elise Claes and Lena Vermeulen have a day, Hannelore Maes two days, Robbe Janssens three. A pink ring with a lock marks an open gate. The portraits are AI-generated, and View as list gives the same map as plain text.
[Network rounds a clock up: Robbe Janssens shows 3 days where Gates shows 2 d 23 h.]` },

  { id: 'ops', section: 'Operations', kind: 'ops', secs: 20, kicker: 'Operations lens', head: ['Switch the lens: ', "the sponsor's view."], lenses: ['OVERSIGHT', 'CONSIDER'],
    tiles: [
      { shot: 'ops-portfolio', lens: 'CONSIDER', text: 'Index 88 vs a target of 70, "not achieved". All synthetic.' },
      { shot: 'ops-regulatory', lens: 'OVERSIGHT', text: '3 CTIS items due in 14 days. EU median 101 days (Sourced).' },
      { shot: 'ops-systems', lens: 'CONSIDER', text: '0 of 13 systems live. Every connector is a fixture today.' },
      { shot: 'ops-people', lens: 'OVERSIGHT', text: '7 of 7 catalogue gates have a named owner; 4 people wait.' },
    ],
    notes: `[Live path: switch the lens to Operations; Portfolio, Regulatory, Systems, People. If you are running late, cut this slide first.]
Switch the lens for the sponsor's view. Portfolio: index eighty-eight against a target of seventy, synthetic. Regulatory: three CTIS items due in fourteen days; the EU median is Sourced. Systems: zero of thirteen live; every connector is a fixture. People: seven of seven gates have a named owner.
[The Regulatory "in N days" labels count from the synthetic demo date, 20 November 2026, not from today. "Awaiting sponsor sign-off" counts calendar entries, so it can differ from the requests in Gates.]` },

  { id: 'close', section: 'Close', kind: 'close', secs: 30, kicker: 'Close', head: ['Prepared by Catalyst. ', 'Decided by people.'], lenses: LENSES,
    notes: `So what did you see? AI: no model in the shift, and models only in chat and voice, under one tool policy. Cost: about two hundred forty-four dollars a month, modelled, never billed. Oversight: six decisions waiting, each with an owner and a clock, none decided by a model. And what to consider: fixtures, targets and gaps are labelled, so a pilot can measure them. Prepared by Catalyst. Decided by people.` },
];

// the AI row-by-row table (native)
const MATRIX = [
  ['Flux shift', 'No model. Rules and typed tools, with scoped specialists.', '0 model calls, 0 tokens: zero by construction, counted in the ledger.', 'Every L2 and L3 action waits for a named person.', 'Only as good as its rules. Fast and cheap by design.'],
  ['Chat in Teams', 'A model, in the same governed loop and tool policy.', 'Per model turn at an assumed US$0.025. Modelled.', 'It cannot approve. Direct send tools are denied; other live tools are not yet gated.', 'Built; not verified live and not shown today.'],
  ['Voice and avatar', 'A realtime model through Azure Voice Live. Actions go through the same policy.', 'Assumed session and avatar minutes, plus a daily avatar rate. Modelled.', 'Every tool call is audited and shown in the rail.', 'Short in the typed test; not yet heard spoken. Starts only when a person starts it.'],
  ['Teams call', 'Realtime audio with no tools. Instructed to state only its brief.', 'Assumed 4 min at US$0.08 a call; none counted in these figures.', 'It cannot decide, approve or look anything up.', 'Connected live on 22 Nov. What was said is not on record.'],
];

const CLOSE = [
  { lens: 'AI', big: '0', label: 'model calls in a Flux shift', text: 'Models appear only in chat and voice, under one tool policy. None can record an approval.' },
  { lens: 'COST', big: 'US$244', label: 'a month to run, modelled', text: 'Value US$765 at 60% confidence: 3.13×. A projection from assumptions, never a bill.' },
  { lens: 'OVERSIGHT', big: '6', label: 'decisions waiting on people', text: 'Each has an owner, a clock and an escalation. Nothing is decided for you.' },
  { lens: 'CONSIDER', big: '0 of 13', label: 'systems live today', text: 'Fixtures, targets and gaps are labelled, so a 90-day shadow pilot can measure them.' },
];

module.exports = function demo(ctx) {
  const { base, finish, transition, V } = ctx;
  const { txt, C, F } = V;
  const pres = () => ctx.pres;
  const INK = C.white, MIST = C.mistD, TEAL = C.tealD, DARK = C.dark, HAIR = C.hairD;
  const ZEBRA = '14191C', PANEL = '161B1E';

  // planned window of every slide
  let t = 0;
  for (const sl of SL) { sl.start = t; sl.end = t + sl.secs; t += sl.secs; }
  if (t !== TOTAL) throw new Error(`demo deck: the slides add up to ${fmt(t)}, not ${fmt(TOTAL)}`);

  const manifest = () => {
    const f = path.join(SHOT_DIR, 'manifest.json');
    if (!fs.existsSync(f)) throw new Error(`demo screenshots not found in ${SHOT_DIR}. Capture them first: node deck\\capture-demo.js (see its header).`);
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  };
  const lensesOf = (sl) => {
    if (sl.lenses) return sl.lenses;
    const set = new Set((sl.callouts || sl.tiles || []).map((c) => c.lens));
    return LENSES.filter((l) => set.has(l));
  };
  const win = (sl) => `${fmt(sl.start)}–${fmt(sl.end)}`;

  // ------------------------------------------------------------ shared furniture
  function head(s, sl) {
    txt(s, sl.kicker.toUpperCase(), { x: 0.5, y: 0.28, w: 9, h: 0.2, fontSize: 9.5, bold: true, charSpacing: 4, color: TEAL, objectName: 'kicker' });
    txt(s, [{ text: typo(sl.head[0]) }, { text: typo(sl.head[1]), options: { fontFace: F.semi, color: TEAL } }], { x: 0.5, y: 0.5, w: 9, h: 0.55, fontFace: F.light, fontSize: 26, color: INK, objectName: 'headline' });
  }
  // The time rail: one segment per slide, as wide as its planned time; this slide's is lit. Then its window, the footer and the page number.
  function chrome(s, i, foot) {
    const sl = SL[i], W = 9.0;
    SL.forEach((o, k) => {
      const h = k === i ? 0.05 : 0.03;
      s.addShape(pres().shapes.RECTANGLE, { x: 0.5 + (o.start / TOTAL) * W + 0.006, y: 5.1 + (0.05 - h) / 2, w: Math.max((o.secs / TOTAL) * W - 0.012, 0.01), h, fill: { color: k === i ? TEAL : k < i ? '4A565D' : '242B2F' }, objectName: k === i ? 'time-rail-now' : 'time-rail' });
    });
    txt(s, `${fmt(sl.start)} – ${fmt(sl.end)}  of ${fmt(TOTAL)}`, { x: 0.5, y: 5.24, w: 1.6, h: 0.2, fontFace: F.semi, fontSize: 8.5, color: TEAL, objectName: 'time-window' });
    txt(s, foot, { x: 2.15, y: 5.24, w: 6.6, h: 0.2, fontSize: 8, color: MIST, objectName: 'footer' });
    txt(s, String(s._n), { x: 8.9, y: 5.24, w: 0.6, h: 0.2, fontSize: 8, color: MIST, align: 'right', objectName: 'page-number' });
  }
  const FOOT_SHOT = (m) => `Real capture of a local build (${m.overview.build}), 23 Nov 2026 · synthetic data · portraits are AI-generated illustrations`;
  const FOOT_PLAIN = 'Catalyst · Zennevalle Pharma NV (fictional sponsor) · synthetic demonstration data';

  const slideDef = (sl) => {
    const notes = `[${win(sl)} · ${sl.secs} s${sl.hold ? `, about ${sl.hold} s of it Catalyst replying` : ''}]\n${sl.notes}`;
    return { kicker: sl.kicker, title: sl.head.join(''), bg: DARK, dark: true, foot: false, minutes: win(sl), notes };
  };
  const tag = (lens, size = 7.5, spacing = 2) => ({ text: lens, options: { bold: true, fontSize: size, charSpacing: spacing, color: LENS[lens].color } });
  const PIN = 0.2; // pin diameter, inches
  const pinShape = (s, n, color, x, y) => s.addText(String(n), { shape: pres().shapes.OVAL, x, y, w: PIN, h: PIN, fill: { color }, color: DARK, bold: true, fontSize: 8.5, fontFace: F.body, align: 'center', valign: 'middle', margin: 0, objectName: `pin-${n}` });
  // Native on-slide text only (the Markdown copy keeps the plain strings): curly quotes, no break inside "sign-off" or "in-process", a number stays with its unit,
  // and the last two words stay together so a callout never ends on a single orphan word.
  const NBSP = '\u00A0', NBH = '\u2011';
  const typo = (t) => t.replace(/"([^"]*)"/g, '\u201C$1\u201D').replace(/'/g, '\u2019');
  const polish = (t) => typo(t)
    .replace(/sign-off/g, `sign${NBH}off`).replace(/in-process/g, `in${NBH}process`)
    .replace(/ × /g, ` ×${NBSP}`)
    .replace(/, (?=\d)/g, `,${NBSP}`)
    .replace(/(\d[\d.,]*%?|US\$[\d.,]+) (model calls|calls|tokens|days|day|h|of|a week|a month|decisions|gates|people|agents|checks)\b/g, `$1${NBSP}$2`)
    .replace(/ (\S+)$/, `${NBSP}$1`);
  // A soft fade over the bottom of a picture that is cut mid-content, so the cut reads as "continues" rather than as a slice.
  const fades = new Map();
  async function fadeFor(rgb) {
    const key = rgb.join(',');
    if (!fades.has(key)) {
      const W = 4, H = 48, buf = Buffer.alloc(W * H * 4);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; buf[o] = rgb[0]; buf[o + 1] = rgb[1]; buf[o + 2] = rgb[2]; buf[o + 3] = Math.round(255 * Math.pow(y / (H - 1), 1.7)); }
      fades.set(key, 'image/png;base64,' + (await sharp(buf, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer()).toString('base64'));
    }
    return fades.get(key);
  }
  // The page colour at the foot of a capture (its left margin), so the fade matches the picture.
  async function groundOf(file) {
    const meta = await sharp(file).metadata();
    const st = await sharp(file).extract({ left: 0, top: meta.height - 40, width: 6, height: 40 }).stats();
    return st.channels.slice(0, 3).map((c) => Math.round(c.mean));
  }

  // ------------------------------------------------------------ a screenshot slide: picture + numbered boxes + legend
  const AREA = { x: 0.5, y: 1.14, w: 6.25, h: 3.7 };
  // The picture, centred in the area. `crop` hides a fraction from the top or the bottom (cut at a row boundary, not mid-line).
  async function placePicture(s, sl, key, m, area) {
    const meta = m[key];
    const top = (sl.crop && sl.crop.top) || 0, bottom = (sl.crop && sl.crop.bottom) || 0;
    const vf = 1 - top - bottom, visH = meta.height * vf;
    const r = Math.min(area.w / meta.width, area.h / visH);
    const g = { x: area.x, w: meta.width * r, h: visH * r, top, vf };
    g.y = sl.under ? area.y : area.y + (area.h - g.h) / 2; // a picture with a note under it sits at the top
    const file = path.join(SHOT_DIR, meta.file);
    s.addShape(pres().shapes.RECTANGLE, { x: g.x - 0.025, y: g.y - 0.025, w: g.w + 0.05, h: g.h + 0.05, fill: { color: PANEL }, line: { color: HAIR, width: 0.75 }, objectName: 'frame' });
    const img = { path: file, x: g.x, y: g.y, w: g.w, h: meta.height * r, altText: meta.alt, objectName: `screenshot-${key}` };
    if (top || bottom) img.sizing = { type: 'crop', x: 0, y: top * meta.height * r, w: g.w, h: g.h };
    s.addImage(img);
    if (sl.fade) s.addImage({ data: await fadeFor(await groundOf(file)), x: g.x, y: g.y + g.h - 0.3, w: g.w, h: 0.3, altText: '__decorative__', objectName: 'fade' });
    return g;
  }
  // Highlight boxes (native shapes) and their numbered pins. The pin sits just outside the corner (or on a side) so it never covers the UI text it points at.
  // Boxes keep the rectangle read from the page; where two boxes touch or overlap, only the facing edges are pulled back so a gap shows between them.
  const GAP = 0.08;
  const EDGE = 0.06; // boxes stay this far inside the picture's edge, so an outline never sits on the frame
  function separate(rs) {
    for (let a = 0; a < rs.length; a++) {
      for (let b = a + 1; b < rs.length; b++) {
        const A = rs[a], B = rs[b];
        const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
        const oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
        if (ox <= -GAP || oy <= -GAP) continue; // clear of each other on one axis
        const inside = (P, Q) => P.x >= Q.x - 0.01 && P.y >= Q.y - 0.01 && P.x + P.w <= Q.x + Q.w + 0.01 && P.y + P.h <= Q.y + Q.h + 0.01;
        if (inside(A, B) || inside(B, A)) continue; // nested on purpose
        if (ox < oy) { // side by side: pull the facing vertical edges back
          const need = (ox + GAP) / 2, L = A.x < B.x ? A : B, R = L === A ? B : A;
          L.w -= need; R.x += need; R.w -= need;
        } else { // stacked: pull the facing horizontal edges back
          const need = (oy + GAP) / 2, T = A.y < B.y ? A : B, U = T === A ? B : A;
          T.h -= need; U.y += need; U.h -= need;
        }
      }
    }
  }
  function drawBoxes(s, g, meta, callouts) {
    const rs = [];
    callouts.forEach((c) => {
      if (!c.mark) return;
      const mk = meta.marks[c.mark];
      if (!mk) throw new Error(`demo deck: ${meta.file} has no highlight box "${c.mark}" (re-capture, or change the callout)`);
      let x = g.x + mk.x * g.w, y = g.y + ((mk.y - g.top) / g.vf) * g.h, w = mk.w * g.w, h = (mk.h / g.vf) * g.h;
      const top = g.y + EDGE, bottom = g.y + g.h - EDGE;
      if (y < top) { h -= top - y; y = top; }
      if (y + h > bottom) h = bottom - y;
      if (h <= 0.05) throw new Error(`demo deck: highlight box "${c.mark}" of ${meta.file} is outside the cropped picture`);
      rs.push(Object.assign(c, { x, y, w, h }));
    });
    separate(rs);
    // optional per-box nudge in inches (positive = outward), for a box whose outline would otherwise sit on the text it frames
    rs.forEach((c) => { const g2 = c.grow || {}; c.x -= g2.l || 0; c.w += (g2.l || 0) + (g2.r || 0); c.y -= g2.t || 0; c.h += (g2.t || 0) + (g2.b || 0); });
    rs.forEach((c, k) => {
      const n = k + 1, color = LENS[c.lens].color;
      c.n = n;
      const { x, y, w, h } = c;
      s.addShape(pres().shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.04, line: { color, width: 1.5 }, objectName: `box-${n}` });
      const small = w < 0.5 || h < 0.25;
      const side = c.pin || (small ? 'l' : 'tl');
      const R = PIN / 2;
      const left = Math.max(x - PIN - 0.03, g.x - R + 0.01); // left pins share one column, centred on the picture's left edge
      const pos = side === 'r' ? [x + w + 0.03, y + h / 2 - R] : side === 'l' ? [left, y + h / 2 - R] : side === 'b' ? [x + w / 2 - R, y + h - R - 0.06]
        : side === 't' ? [x + w / 2 - R, y - R] : side === 'tr' ? [x + w - R + 0.04, y - R - 0.07] : side === 'ti' ? [x + w - PIN - 0.06, y + 0.06] : [x - R - 0.07, y - R - 0.07];
      pinShape(s, n, color, pos[0], pos[1]);
    });
  }
  // The legend: numbered callouts, each in its lens colour, spaced evenly (by how many lines each needs), centred on the picture and never below the area.
  function drawLegend(s, callouts, x, w, g, area) {
    const textW = w - 0.32;
    const heights = callouts.map((c) => 0.17 + Math.ceil(c.text.length / 30) * 0.158);
    const free = area.h - heights.reduce((a, b) => a + b, 0);
    const gap = Math.max(0.08, Math.min(0.3, free / callouts.length));
    const block = heights.reduce((a, b) => a + b, 0) + gap * (callouts.length - 1);
    let y = Math.min(Math.max(g.y + (g.h - block) / 2, area.y), area.y + area.h - block);
    callouts.forEach((c, k) => {
      const color = LENS[c.lens].color;
      if (c.n) pinShape(s, c.n, color, x, y + 0.01);
      else s.addShape(pres().shapes.RECTANGLE, { x: x + 0.05, y: y + 0.06, w: 0.1, h: 0.1, fill: { color }, objectName: 'bullet' });
      txt(s, [tag(c.lens)], { x: x + 0.32, y, w: textW, h: 0.16, objectName: `callout-${k + 1}-lens` });
      txt(s, polish(c.text), { x: x + 0.32, y: y + 0.155, w: textW, h: heights[k] - 0.15, fontSize: 9.5, color: INK, objectName: `callout-${k + 1}` });
      y += heights[k] + gap;
    });
  }
  const calloutMd = (callouts) => callouts.map((c, k) => `${k + 1}. **${c.lens}**${c.mark ? ` (box ${c.n})` : ''}: ${c.text}`).join('\n');

  async function shotSlide(s, sl, i, m) {
    const meta = m[sl.shot];
    const g = await placePicture(s, sl, sl.shot, m, AREA);
    drawBoxes(s, g, meta, sl.callouts);
    drawLegend(s, sl.callouts, 6.95, 2.55, g, AREA);
    if (sl.under) {
      const y = g.y + g.h + 0.2, color = LENS[sl.under.lens].color;
      s.addShape(pres().shapes.RECTANGLE, { x: g.x, y, w: 0.04, h: 0.5, fill: { color }, objectName: 'bullet' });
      txt(s, [{ ...tag(sl.under.lens), options: { ...tag(sl.under.lens).options, breakLine: true } }, { text: polish(sl.under.text), options: { fontSize: 9.5, color: INK } }], { x: g.x + 0.15, y, w: g.w - 0.15, h: 0.5, objectName: 'under-note' });
    }
    chrome(s, i, FOOT_SHOT(m));
    return `- On screen: ${meta.caption}\n- Time window: ${win(sl)} (${sl.secs} s)\n- Callouts, each tagged with its lens:\n${calloutMd(sl.callouts)}${sl.under ? `\n- ${sl.under.lens}: ${sl.under.text}` : ''}`;
  }

  // ------------------------------------------------------------ the roadmap: a Gantt of the 15 minutes with the lenses each screen covers
  function roadmapSlide(s, sl, i) {
    const rows = [];
    for (const o of SL) {
      if (!o.section) continue;
      const last = rows[rows.length - 1];
      if (last && last.name === o.section) { last.slides.push(o); last.end = o.end; } else rows.push({ name: o.section, slides: [o], start: o.start, end: o.end });
    }
    const X = { label: 0.5, time: 1.55, bars: 2.55, barsW: 3.85, lens: 6.65, lensW: 0.7125 };
    const top = 1.5, pitch = 0.28, scale = X.barsW / TOTAL;
    // column heads: the minute axis (centred on its gridlines), and the four lenses with what each is about
    txt(s, 'SCREEN', { x: X.label + 0.08, y: 1.22, w: 1, h: 0.16, fontSize: 7.5, bold: true, charSpacing: 2, color: MIST });
    [0, 5, 10, 15].forEach((mn) => txt(s, mn === 15 ? '15 min' : String(mn), { x: X.bars + mn * 60 * scale - 0.25, y: 1.22, w: 0.5, h: 0.16, fontSize: 7.5, color: MIST, align: 'center' }));
    LENSES.forEach((l, k) => {
      const x = X.lens + k * X.lensW;
      txt(s, [{ ...tag(l, 7.5, 0.5), options: { ...tag(l, 7.5, 0.5).options, breakLine: true, align: 'center' } }, { text: LENS[l].hint, options: { fontSize: 7, color: MIST, align: 'center' } }], { x: x - 0.1, y: 1.12, w: X.lensW + 0.2, h: 0.34, objectName: `lens-head-${l}` });
    });
    // bands and gridlines first, so the bars and dots sit on top of them
    rows.forEach((r, k) => { if (k % 2 === 0) s.addShape(pres().shapes.RECTANGLE, { x: 0.5, y: top + k * pitch, w: 9.0, h: pitch, fill: { color: ZEBRA }, objectName: 'row-band' }); });
    [5, 10, 15].forEach((mn) => s.addShape(pres().shapes.LINE, { x: X.bars + mn * 60 * scale, y: top, w: 0, h: rows.length * pitch, line: { color: HAIR, width: 0.5, dashType: 'dash' }, objectName: 'gridline' }));
    rows.forEach((r, k) => {
      const y = top + k * pitch;
      txt(s, r.name, { x: X.label + 0.08, y: y + 0.05, w: 1.1, h: 0.2, fontSize: 10, color: INK, objectName: `row-${k + 1}` });
      txt(s, `${fmt(r.start)}–${fmt(r.end)}`, { x: X.time, y: y + 0.06, w: 0.85, h: 0.2, fontSize: 8.5, color: MIST, align: 'right' });
      r.slides.forEach((o) => s.addShape(pres().shapes.RECTANGLE, { x: X.bars + o.start * scale + 0.006, y: y + (pitch - 0.12) / 2, w: Math.max(o.secs * scale - 0.012, 0.03), h: 0.12, fill: { color: TEAL }, objectName: 'bar' }));
      const have = new Set(r.slides.flatMap(lensesOf));
      LENSES.forEach((l, q) => {
        const cx = X.lens + q * X.lensW + X.lensW / 2;
        if (have.has(l)) s.addShape(pres().shapes.OVAL, { x: cx - 0.06, y: y + pitch / 2 - 0.06, w: 0.12, h: 0.12, fill: { color: LENS[l].color }, objectName: `dot-${l}` });
        else s.addShape(pres().shapes.OVAL, { x: cx - 0.035, y: y + pitch / 2 - 0.035, w: 0.07, h: 0.07, line: { color: '56626A', width: 0.75 }, objectName: 'dot-none' });
      });
    });
    chrome(s, i, FOOT_PLAIN);
    const body = rows.map((r) => `| ${r.name} | ${r.slides.map((o) => o.kicker).join('; ')} | ${fmt(r.start)}–${fmt(r.end)} | ${[...new Set(r.slides.flatMap(lensesOf))].join(', ')} |`).join('\n');
    return `Four lenses, tagged on each screen where they apply: **AI** (the model), **COST** (tokens, money), **OVERSIGHT** (who decides), **CONSIDER** (what to weigh). A filled dot means the screen has a callout in that lens; a ring means it has none.\n\n| Screen | Slides | Window | Lenses covered |\n|---|---|---|---|\n${body}`;
  }

  // ------------------------------------------------------------ AI matrix: a native table, one column per lens
  function matrixSlide(s, sl, i) {
    const cell = (text, o = {}) => ({ text, options: { fontFace: F.body, fontSize: 9.5, color: INK, fill: { color: PANEL }, valign: 'top', ...o } });
    const headCell = (lens, q) => ({ text: [{ text: lens, options: { bold: true, fontSize: 9, color: LENS[lens].color, breakLine: true } }, { text: q, options: { fontSize: 8.5, color: MIST } }], options: { fontFace: F.body, fill: { color: DARK }, valign: 'bottom', border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 1.5, color: LENS[lens].color }, { type: 'none' }] } });
    const plainHead = { text: [{ text: 'Surface', options: { bold: true, fontSize: 9, color: MIST } }], options: { fontFace: F.body, fill: { color: DARK }, valign: 'bottom', border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 1.5, color: HAIR }, { type: 'none' }] } };
    const rows = [[plainHead, headCell('AI', 'Is a model in the loop?'), headCell('COST', 'What is counted?'), headCell('OVERSIGHT', 'Who decides?'), headCell('CONSIDER', 'What to weigh')]];
    MATRIX.forEach((r) => rows.push(r.map((c, q) => (q === 0 ? cell(c, { fontFace: F.semi, fontSize: 10.5 }) : cell(typo(c))))));
    s.addTable(rows, { x: 0.5, y: 1.2, w: 9.0, colW: [1.3, 2.1, 1.75, 2.0, 1.85], rowH: [0.5, 0.68, 0.68, 0.68, 0.68], border: { type: 'solid', pt: 0.5, color: HAIR }, margin: [0.05, 0.08, 0.05, 0.08], objectName: 'ai-matrix' });
    s.addShape(pres().shapes.RECTANGLE, { x: 0.5, y: 4.54, w: 0.05, h: 0.4, fill: { color: TEAL }, objectName: 'rule-bar' });
    txt(s, [{ text: 'In every row, ' }, { text: 'the model cannot record an approval.', options: { fontFace: F.semi, color: TEAL } }], { x: 0.7, y: 4.54, w: 8.8, h: 0.4, fontFace: F.light, fontSize: 15, color: INK, valign: 'middle', objectName: 'rule' });
    chrome(s, i, FOOT_PLAIN);
    const md = ['| Surface | AI | COST | OVERSIGHT | CONSIDER |', '|---|---|---|---|---|', ...MATRIX.map((r) => `| ${r.join(' | ')} |`)].join('\n');
    return `${md}\n\nIn every row, the model cannot record an approval.\n- Time window: ${win(sl)} (${sl.secs} s)`;
  }

  // ------------------------------------------------------------ the real voice exchange: the words, and the tool-call rail
  function exchangeSlide(s, sl, i, m) {
    const v = m._voice;
    if (!v || !v.exchange || v.exchange.length < 5) throw new Error('demo deck: the voice exchange is missing from the manifest (run capture-demo.js without --no-voice)');
    const turns = v.exchange.filter((e) => e.ask);
    const runs = [];
    turns.forEach((e, k) => {
      const last = k === turns.length - 1;
      runs.push({ text: 'YOU  ', options: { fontSize: 7.5, bold: true, charSpacing: 2, color: MIST } });
      runs.push({ text: typo(e.ask), options: { fontSize: 10, bold: true, color: INK, breakLine: true } });
      runs.push({ text: 'CATALYST  ', options: { fontSize: 7.5, bold: true, charSpacing: 2, color: TEAL } });
      runs.push({ text: typo(e.reply), options: { fontSize: 9, color: INK, breakLine: true } });
      runs.push({ text: `AI · ${e.tools.length ? e.tools.join(', ') : 'no tool call'} · ${(e.ms / 1000).toFixed(1)} s`, options: { fontFace: 'Consolas', fontSize: 8, color: LENS.AI.color, breakLine: !last, paraSpaceAfter: last ? 0 : 7 } });
    });
    txt(s, runs, { x: 0.5, y: 1.1, w: 5.65, h: 3.3, objectName: 'transcript' });
    const rail = m[sl.shot];
    const ph = 3.45, pw = (rail.width / rail.height) * ph;
    const px = 9.5 - pw;
    s.addShape(pres().shapes.RECTANGLE, { x: px - 0.025, y: 1.095, w: pw + 0.05, h: ph + 0.05, fill: { color: PANEL }, line: { color: HAIR, width: 0.75 }, objectName: 'frame' });
    s.addImage({ path: path.join(SHOT_DIR, rail.file), x: px, y: 1.12, w: pw, h: ph, altText: rail.alt, objectName: `screenshot-${sl.shot}` });
    txt(s, [tag('OVERSIGHT'), { text: '  each call: connector, time, call id, Audited', options: { fontSize: 8.5, color: INK } }], { x: px - 0.025, y: 4.64, w: pw + 0.05, h: 0.3, objectName: 'rail-caption' });
    s.addShape(pres().shapes.RECTANGLE, { x: 0.5, y: 4.52, w: 0.04, h: 0.4, fill: { color: LENS.CONSIDER.color }, objectName: 'bullet' });
    txt(s, [tag('CONSIDER'), { text: `  ${typo('Typed, not spoken: sent through the voice proxy to the real Voice Live service, the path the D-ID avatar page uses. "B E zero one" is spelled for speech.')}`, options: { fontSize: 9, color: INK } }], { x: 0.65, y: 4.52, w: 5.5, h: 0.42, objectName: 'typed-note' });
    chrome(s, i, FOOT_SHOT(m));
    const md = turns.map((e) => `- **You:** ${e.ask}\n  - **Catalyst:** ${e.reply}\n  - Tools: ${e.tools.length ? e.tools.join(', ') : 'none'} · ${(e.ms / 1000).toFixed(1)} s`).join('\n');
    return `A real exchange: typed through the voice proxy to the real Voice Live service (the path the D-ID avatar page uses), captured ${v.capturedAt}, build ${v.build}. Not spoken.\n- Greeting: ${v.exchange[0].reply}\n${md}\n- OVERSIGHT: the rail lists each call with its connector, time, call id and an Audited badge.\n- Time window: ${win(sl)} (${sl.secs} s)`;
  }

  // ------------------------------------------------------------ the Operations lens: four tiles
  function opsSlide(s, sl, i, m) {
    const tw = 4.35, gx = 0.3, x0 = 0.5 + (9.0 - (2 * tw + gx)) / 2;
    sl.tiles.forEach((tl, k) => {
      const meta = m[tl.shot];
      const h = (meta.height / meta.width) * tw;
      const x = x0 + (k % 2) * (tw + gx), y = 1.06 + Math.floor(k / 2) * (h + 0.33);
      s.addShape(pres().shapes.RECTANGLE, { x: x - 0.025, y: y - 0.025, w: tw + 0.05, h: h + 0.05, fill: { color: PANEL }, line: { color: HAIR, width: 0.75 }, objectName: 'frame' });
      s.addImage({ path: path.join(SHOT_DIR, meta.file), x, y, w: tw, h, altText: meta.alt, objectName: `screenshot-${tl.shot}` });
      txt(s, [tag(tl.lens), { text: `  ${polish(tl.text)}`, options: { fontSize: 8.5, color: INK } }], { x, y: y + h + 0.06, w: tw, h: 0.2, objectName: `caption-${k + 1}` });
    });
    chrome(s, i, FOOT_SHOT(m));
    return `${sl.tiles.map((tl) => `- **${tl.lens}** (${tl.shot}): ${tl.text}`).join('\n')}\n- Time window: ${win(sl)} (${sl.secs} s)`;
  }

  // ------------------------------------------------------------ the close: the four lenses, one number each
  function closeSlide(s, sl, i) {
    CLOSE.forEach((c, k) => {
      const x = 0.5 + k * 2.3, color = LENS[c.lens].color;
      s.addShape(pres().shapes.OVAL, { x, y: 1.6, w: 0.14, h: 0.14, fill: { color }, objectName: 'lens-dot' });
      txt(s, [tag(c.lens, 9.5)], { x: x + 0.24, y: 1.58, w: 1.8, h: 0.2, objectName: `lens-${c.lens}` });
      txt(s, c.big, { x, y: 1.95, w: 2.1, h: 0.7, fontFace: F.light, fontSize: 36, color: INK, valign: 'middle', objectName: `big-${k + 1}` });
      txt(s, c.label, { x, y: 2.7, w: 2.1, h: 0.25, fontFace: F.semi, fontSize: 11, color: INK });
      txt(s, polish(c.text), { x, y: 3.05, w: 2.15, h: 1.0, fontSize: 10, color: MIST });
    });
    txt(s, [{ text: 'Next: ' }, { text: 'a 90-day shadow pilot, named gate owners, an agreed baseline.', options: { fontFace: F.semi, color: TEAL } }], { x: 0.5, y: 4.4, w: 9, h: 0.35, fontFace: F.light, fontSize: 16, color: INK, objectName: 'next-step' });
    chrome(s, i, FOOT_PLAIN);
    return `${CLOSE.map((c) => `- **${c.lens}**: ${c.big} ${c.label}. ${c.text}`).join('\n')}\n- Next: a 90-day shadow pilot, named gate owners, an agreed baseline.\n- Time window: ${win(sl)} (${sl.secs} s)`;
  }

  // ------------------------------------------------------------ the deck
  async function build() {
    const m = manifest();
    const report = [];
    for (let i = 0; i < SL.length; i++) {
      const sl = SL[i];
      const def = slideDef(sl);
      const s = base(def);
      head(s, sl);
      if (i > 0) transition(s, 'fade');
      let body;
      if (sl.kind === 'roadmap') body = roadmapSlide(s, sl, i);
      else if (sl.kind === 'shot') body = await shotSlide(s, sl, i, m);
      else if (sl.kind === 'matrix') body = matrixSlide(s, sl, i);
      else if (sl.kind === 'exchange') body = exchangeSlide(s, sl, i, m);
      else if (sl.kind === 'ops') body = opsSlide(s, sl, i, m);
      else body = closeSlide(s, sl, i);
      finish(s, def, body);
      const words = spokenWords(sl.notes), want = Math.round((sl.secs - (sl.hold || 0)) * WPS);
      report.push({ id: sl.id, secs: sl.secs, words, want, off: Math.round((words / want - 1) * 100) });
    }
    const held = SL.reduce((a, sl) => a + (sl.hold || 0), 0);
    const words = report.reduce((a, r) => a + r.words, 0), want = Math.round((TOTAL - held) * WPS);
    console.log(`  demo deck: ${SL.length} slides, ${fmt(TOTAL)} planned (${held} s of Catalyst replying); ${words} spoken words (${Math.round(words / ((TOTAL - held) / 60))} a minute; target ${want})`);
    const off = report.filter((r) => Math.abs(r.off) > 15);
    if (off.length) console.log('  notes off their time by more than 15%: ' + off.map((r) => `${r.id} ${r.words}/${r.want} (${r.off > 0 ? '+' : ''}${r.off}%)`).join(', '));
    if (process.env.DEMO_REPORT) report.forEach((r) => console.log(`    ${r.id.padEnd(16)} ${String(r.secs).padStart(3)} s  ${String(r.words).padStart(4)} words  target ${String(r.want).padStart(4)}  ${r.off > 0 ? '+' : ''}${r.off}%`));
  }

  return { build, captureBuild: () => manifest().overview.build, SL, spokenWords, fmt };
};
