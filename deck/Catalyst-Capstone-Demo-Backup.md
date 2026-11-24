# Catalyst: Capstone demo back-up deck (15 minutes) (Markdown copy)

Generated with the PPTX from the same source: the speaker notes are the talk-track, timed to exactly 15:00 (words in [brackets] are stage directions, not speech, except the lines marked YOU SAY, which you say aloud). All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings, ROI or bills. Every picture is a real capture of the Catalyst Mission Control (build 8f252e8) running as a local development server on 24 Nov 2026, wired to the live specialist worker plane in the Diamond tenant: the Flux shift and the avatar's shift in the captures ran real, short-lived workers (synthetic data in real Azure services), so the tokens, calls and seconds on those screens are measured and the dollars are priced from them at list rates, not billed. The Flux engine itself makes zero model calls. The people shown are fictional and their portraits are AI-generated illustrations. The numbered boxes are native shapes placed from rectangles read out of the page, and every figure a callout quotes was read from the text of its own capture, so a callout cannot say what its screen does not. The live-proof slide draws one recorded run (23 Nov 2026, deck/evidence/specialist-plane-smoke-2026-11-23-v3.json) natively. The voice exchange is real but typed: it went through the voice proxy to the real Voice Live service, the path the D-ID avatar page uses, and was not spoken; its second question started a live shift and its last was asked after that shift finished. Teams delivery and calling are not shown (the local build has no route for them); the notes script both voiced moments instead. A line in [YOU SAY ...] is for the presenter to say, to the live avatar or on a Teams call, or aloud over the slide if either is unavailable; a [CATALYST ...] line is what to expect back, not a script, and is not counted in the timing. Every callout is tagged with one of four lenses: AI, COST, OVERSIGHT or CONSIDER.

# Demo back-up deck: the Mission Control walk-through (15 minutes)

## Slide 1: Fifteen minutes. One site. Four decisions.

*Demo back-up · 15 minutes · ~0:00–0:25*

Four lenses, tagged on each screen where they apply: **AI** (the model), **COST** (tokens, money), **OVERSIGHT** (who decides), **CONSIDER** (what to weigh). A filled dot means the screen has a callout in that lens; a ring means it has none.

| Screen | Slides | Window | Lenses covered |
|---|---|---|---|
| Overview | Overview | 0:25–1:05 | AI, COST, OVERSIGHT, CONSIDER |
| Flux | Flux · run a live shift; Live proof · the workers; Flux · one worker’s work; Flux · lifecycle; Flux · receipt | 1:05–4:25 | AI, COST, OVERSIGHT, CONSIDER |
| Gates | Gates · the decision; Gates · Teams card and call | 4:25–6:35 | AI, OVERSIGHT, CONSIDER |
| Work | Work | 6:35–6:55 | AI, OVERSIGHT, CONSIDER |
| Impact | Impact · where value comes from; Impact · how it is built | 6:55–7:45 | COST, OVERSIGHT, CONSIDER |
| Cost | Cost; Cost · the specialists | 7:45–9:15 | COST, CONSIDER, AI |
| AI and voice | AI · where it is used; Voice · a real exchange; Voice · real, simulated, missing | 9:15–12:15 | AI, COST, OVERSIGHT, CONSIDER |
| Mind | Mind · the flight recorder; Mind · capability controls | 12:15–13:20 | AI, OVERSIGHT, CONSIDER |
| Profile | Profile | 13:20–13:45 | AI, OVERSIGHT, CONSIDER |
| Network | Network · the Starfield | 13:45–14:05 | OVERSIGHT, CONSIDER |
| Operations | Operations lens | 14:05–14:25 | OVERSIGHT, CONSIDER |
| Close | Close | 14:25–15:00 | AI, COST, OVERSIGHT, CONSIDER |

**Speaker notes**

[0:00–0:25 · 25 s]
Fifteen minutes, one site, four decisions. We walk Mission Control in the order the Monday story needs it, and this time part of it runs live: real workers that exist for one task. Every callout wears one of four lenses: AI, cost, oversight, and what to consider. Everything on screen is synthetic data.
[Every screenshot is a real capture of a local build wired to the live worker plane in the Diamond tenant, on synthetic data. Three moments are live: the shift on slide 3, the Teams call on slide 9 and the avatar on slide 16; you voice the last two. A line marked YOU SAY is yours, word for word; a CATALYST line is what to expect back, not a script. If something live fails, say your lines aloud over the slide and read the recorded result. If time runs short, cut Operations first, then Network, then the Voice IQ slide. Never cut Gates.]
[Set-up, five minutes before: open https://catalyst-mission-control.azurewebsites.net/api/health and refresh until it says healthy (a cold start takes 2 to 4 minutes on the shared plan), then sign in at /mission-control. On Flux, check the Worker plane card says Reachable. On Voice, choose the D-ID humanoid and press Open avatar here; keep Start Avatar for slide 16. Open Teams on this machine, signed in as the person who will be called.]

## Slide 2: Monday, 06:00. Four decisions wait for a person.

*Overview · ~0:25–1:05*

- On screen: Overview: what is waiting on a person comes first.
- Time window: 0:25–1:05 (40 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): 4 decisions wait on a person: 1 sign-off (L3) · 3 reviews (L2). Catalyst prepared each and stopped at the gate.
2. **COST** (box 2): About US$57.16 a week, Estimated. Billed spend: no signal.
3. **AI** (box 3): The engine: 0 model calls. Its specialists are counted apart: 5 of 5 specialist workers delivered, 11 model calls, 25,932 tokens, about US$0.0172 priced.
4. **CONSIDER** (box 4): 4 of 13 systems are live stand-ins: synthetic data in real Azure services. The other 9 are fixtures.
5. **CONSIDER** (box 5): Every figure wears a badge: Synthetic, Estimated or Measured.

- Picture: `shots/demo/overview.png` (object `screenshot-overview`). Alt text: Catalyst Overview: the headline strip (studies, sites, Flux shifts, gates, evidence), the Waiting on you hero with the decisions waiting and the three most urgent as rows with portraits, tiles for work in flight, weekly cost and modelled value, the engine tile (0 model calls, with the specialist workers’ measured calls, tokens and priced dollars counted apart) and the Live systems row: how many of the 13 systems are live stand-ins.
- Transition into this slide: Fade

**Speaker notes**

[0:25–1:05 · 40 s]
[Live path: Catalyst lens, Overview.]
This is the screen the Monday story ends on. In the story it is six in the morning and the work is already done. What waits on a person comes first: four decisions, one sign-off and three reviews, none over its clock. And the line that matters: Catalyst prepared each one and stopped at the gate.
On the right, the engine tile says zero model calls, then counts its specialists apart: measured, priced, not billed. And four of thirteen systems are live stand-ins. Every number wears a badge. Read the badge.
[In this demo a person started the shifts, because the scheduler is off. A freshly deployed host shows four decisions and no shifts yet; numbers here move as shifts run, so say "in this run" and read the screen. The four BE-01 gate cards are seeded previews: their clocks start when the server or a shift starts.]

## Slide 3: One click starts a shift. Real workers open.

*Flux · run a live shift · ~1:05–2:00*

- On screen: Flux: Start shift. The engine makes 0 model calls; the specialists run as real workers.
- Time window: 1:05–2:00 (55 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): A person starts every shift. Nothing runs on a timer.
2. **AI** (box 2): The Flux engine is code: 0 model calls. Its specialists run as real workers.
3. **COST** (box 3): Receipt: 5 of 5 specialist workers delivered, 11 model calls, 25,932 tokens, US$0.0172 priced from measured usage.
4. **CONSIDER** (box 4): The worker plane answered a probe just now: gateway, queue, job and model are named on screen.

- Picture: `shots/demo/flux-run.png` (object `screenshot-flux-run`). Alt text: Flux after a real Start shift for BE-01 under pressure, run with live specialist workers: the site and scenario choice, the statement that the Flux engine makes 0 model calls and that each specialist with something to check also runs as a real short-lived worker, the line reporting the finished shift with how many workers delivered and their measured model calls, tokens and priced dollars, and the Worker plane card (gateway, queue, job, model).
- Transition into this slide: Fade

**Speaker notes**

[1:05–2:00 · 55 s]
[Live path: Flux, BE-01, Pressure, then press Start shift. Press it as this slide appears and go straight on: a live shift takes one to two minutes (48 to 107 seconds in six recorded runs, median about 53). You come back to the live screen on slide 5.]
Now we make something happen, and it starts with a person. BE-01, the pressure scenario. I press Start shift. Nothing runs until somebody does.
Here is the part that matters. The Flux engine, the thing that routes the work, is code. It makes zero model calls, and it decides nothing for a person. That is on purpose: a route that is code cannot hallucinate.
But each specialist that has something to check also runs as a real worker. Its own container, started for this one task, scaling up from zero, reading real Azure services that hold synthetic data. Its tokens and its seconds are measured. The dollars are priced from them, not billed.
The line on screen is the receipt from the shift I captured: workers delivered, calls, tokens, priced dollars.
[Why it takes a minute: most of the wait is Azure placing each worker, 23 to 93 seconds to start; the work itself is about 9 to 14 seconds per specialist. Say "in this run" and keep talking; the next slide is for exactly this wait.]

## Slide 4: Five agents that exist for one task.

*Live proof · the workers · ~2:00–2:55*

A recorded run of the same shift (23 Nov 2026, BE-01, build 20261123220053), drawn from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json. Seconds from the click:

| Worker | Queued | Running | Completed (container gone) |
|---|---|---|---|
| Start-up check | 3 s | 29.3 s | 38.7 s |
| Recruitment review | 3.1 s | 29.3 s | 38.7 s |
| Monitoring schedule | 3.1 s | 29.3 s | 41.1 s |
| Query routing | 3.1 s | 34 s | 43.5 s |
| CTIS preparation | 3.1 s | 36.4 s | 48.3 s |

- AI: 5 containers, one per specialist, none left running. 23,754 tokens in 10 model calls (measured). Six runs: 22,000 to 27,000 tokens.
- COST: US$0.016, priced at list rates, not billed. Six runs: US$0.016 to 0.018.
- CONSIDER: 48.3 s from click to last result; queue to start 27 to 36 s (Azure placing each worker). Six runs: 48 to 107 s.
- OVERSIGHT: draft only. It sits on a pending gate, and a named person decides.
- AI: not a rubber stamp. For healthy site NL-01 the same note came back "not confirmed", 2 of 2.
- Time window: 2:00–2:55 (55 s)

- Transition into this slide: Fade

**Speaker notes**

[2:00–2:55 · 55 s]
[This slide is a recording of one earlier run of the same five-specialist shift, from the plane's own smoke test, drawn from the saved evidence file. Say so: your own shift is finishing behind it.]
While ours finishes, here is a recorded run of the same shift. Five workers, one row each. Along the top, seconds from the click.
Grey is Azure placing a container: scaling up from zero takes about half a minute. Teal is the worker at work, about ten seconds each. Then the bar ends, because the container is gone. Zero, five, zero.
The numbers are measured: about twenty-four thousand tokens in ten model calls. Priced at list rates, under two cents for the whole shift, and not billed. Across six runs it took forty-eight to a hundred and seven seconds.
And it is not a rubber stamp: given the same note for a healthy site, NL-01, the workers said not confirmed, twice. Everything a worker writes is a draft. A named person decides.
[Behind this slide: 31 of 31 checks on the plane, 27 of 27 from Catalyst's own code, and on 23 November the deployed host dispatched seven workers with its own managed identity. The evidence files are in deck/evidence. If asked what happens when a worker is slow or fails: Flux keeps its own finding, says how many delivered, and the gate stays pending.]

## Slide 5: A verdict, the evidence it read, a draft that is not sent.

*Flux · one worker’s work · ~2:55–3:35*

- On screen: Flux: one worker’s work: a verdict, the evidence it read, a draft that is not sent.
- Time window: 2:55–3:35 (40 s)
- Callouts, each tagged with its lens:
1. **AI** (box 1): Delivered. Verdict on Flux’s note: Live check confirms.
2. **OVERSIGHT** (box 2): Flux’s own note, unchanged by the worker.
3. **AI** (box 3): What the worker found in the stand-in systems.
4. **AI** (box 4): The records it read. An invented reference is dropped.
5. **OVERSIGHT** (box 5): A draft for a named person. Not sent.
6. **COST** (box 6): Queued 20.8 s; 4,065 tokens; 11.3 s of work; US$0.0027 priced.

- Picture: `shots/demo/flux-workers.png` (object `screenshot-flux-workers`). Alt text: Flux, one specialist worker’s card, the recruitment review: Flux’s note (deterministic, from the synthetic fixture) beside the live check the worker made against the stand-in systems, with its verdict on Flux’s note, the evidence references it really read, the draft it wrote for a named person (not sent) and the execution that ran it, with its queue time, tokens, model calls, seconds and priced dollars.
- Transition into this slide: Fade

**Speaker notes**

[2:55–3:35 · 40 s]
[Back on the live screen: Flux, and its Specialist workers section. If your own shift has not finished, say so and use this picture.]
This is one worker's work: the recruitment review. On the left, Flux's own note: deterministic, from the synthetic fixture, unchanged by the worker. On the right, what the worker found by reading the stand-in systems, and its verdict on Flux's note.
Underneath, the evidence it really read: each reference is a record in a stand-in system, and a reference it did not read is dropped. Then the draft, for a named person, marked not sent. And the execution that ran it: how long it queued, its tokens, its seconds, its priced cost.
[A disagreement is information, not a failure: the CTIS specialist's verdict varied between runs (confirmed, not confirmed, inconclusive), because the delegation log still blocks sign-off. The verdict is the worker's, taken from its structured answer; its own overall assessment of the site is shown apart, so the two are never confused.]

## Slide 6: Each lane opens for one task, then it is released.

*Flux · lifecycle · ~3:35–3:55*

- On screen: Flux: each lane opens for one task, a live worker checks it, then it is released.
- Time window: 3:35–3:55 (20 s)
- Callouts, each tagged with its lens:
1. **AI** (box 1): The engine strip says 0 model calls; beside it the specialists count theirs: 11 calls · 25,932 tokens · US$0.0172 priced from measured usage.
2. **CONSIDER** (box 2): A temporary specialist: scoped to one task, then released.
3. **AI** (box 3): A live worker beside each lane: 7,581 tokens · 13.7 s · US$0.0042 priced · live check confirms.
4. **OVERSIGHT** (box 4): Each lane ends released; most also say who the result is waiting on.

- Picture: `shots/demo/flux-lifecycle.png` (object `screenshot-flux-lifecycle`). Alt text: Flux, the shift lifecycle: the Flux engine strip (deterministic, 0 model calls, deciding nothing for a person) beside the specialists strip (their measured calls, tokens and priced dollars), then one lane per piece of work: a tool, service or temporary specialist that opened, read one source, was released, and carries its live worker line (tokens, seconds, priced dollars and the live check) and who the result is waiting on.
- Transition into this slide: Fade

**Speaker notes**

[3:35–3:55 · 20 s]
[Flux, Shift lifecycle.]
The same shift, replayed slowly so you can read it: one lane per piece of work. Each lane opens for one task and is released, and carries its live worker: tokens, seconds, priced dollars and the verdict. The engine strip says zero model calls; the specialists strip counts theirs.
[The replay is for readability: in this capture the shift itself took 45.7 s; across six recorded runs it took 48 to 107 s.]

## Slide 7: The Monday story, as a receipt.

*Flux · receipt · ~3:55–4:25*

- On screen: The receipt board: what Flux found, what the live check says, and who decides.
- Time window: 3:55–4:25 (30 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): Four rows wait for a named person: Elise, Hannelore, Lena, Robbe. Monitoring is reversible and local.
2. **CONSIDER** (box 2): Flux’s cautious findings: no patient contacted, nothing transmitted.
3. **AI** (box 3): Beside each finding, what a worker found in the stand-in systems.
4. **AI** (box 4): Every finding cites the record and work card it came from.

- Picture: `shots/demo/flux-receipt.png` (object `screenshot-flux-receipt`). Alt text: The Flux receipt board for the BE-01 shift: five work items with their level, state, owner, Flux’s finding, the live check beside it and the source records behind each: the missing delegation log, the aggregate recruitment shortfall briefing, the reversible remote-review task, the data query clarification and the CTIS amendment cover checklist.
- Transition into this slide: Fade

**Speaker notes**

[3:55–4:25 · 30 s]
[Flux, the Board under the lifecycle.]
And this is the Monday story as a receipt. Five rows: start-up check, recruitment review, monitoring schedule, query routing and CTIS preparation. Each says what Flux found, who decides, and what the live check says beside it. Four rows wait for a named person. The monitoring task is reversible and internal, so it is the only action taken without one. Every finding cites the record it came from.
[The Level column is the specialist's autonomy level. The Gates inbox shows each decision's own level, so the same owner can read L3 here and L2 there: two scales on one ladder. If a live check disagrees or cannot confirm, it says so in its own column and the gate stays pending.]

## Slide 8: Every decision has an owner, a clock, an escalation.

*Gates · the decision · ~4:25–5:30*

- On screen: Gates: proposal, the specialist’s draft, clock, owner, escalation, and what happens if nobody acts.
- Time window: 4:25–5:30 (65 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): Most urgent first; each row says a draft is attached.
2. **AI** (box 2): The proposal is deterministic: no model wrote it.
3. **AI** (box 3): The specialist’s draft, marked not sent, with its verdict.
4. **CONSIDER** (box 4): The clock: 2 d 23 h left of a 3-day window.
5. **OVERSIGHT** (box 5): Owner: Robbe Janssens. Escalation: Dr. Anouk de Smet.
6. **OVERSIGHT** (box 6): If nobody acts: a firm nudge draft, then escalation.

- Picture: `shots/demo/gates-card.png` (object `screenshot-gates-card`). Alt text: Gates: the inbox of requests waiting on a person, most urgent first, each saying a specialist draft is attached with its live-check verdict; and the open decision card for the CTIS sponsor sign-off at BE-01: what Catalyst proposes, the specialist’s draft beside it (marked not sent, with the live-check verdict), the clock, the named owner of record and the escalation contact with portraits, and what happens if nobody acts.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)
- Transition into this slide: Fade

**Speaker notes**

[4:25–5:30 · 65 s]
[Live path: Gates, open the top card. Do not press Approve, Decline or Send in front of the panel.]
Now the heart of it: the decision. On the left, the inbox, most urgent first, and every row says a specialist draft is attached. Open the top card: the sponsor sign-off of the CTIS amendment checklist for BE-01.
In the middle, what Catalyst proposes, and why it needs a person: transmission to CTIS and the sponsor signature are level three decisions that only the Sponsor Signatory can make. No model wrote that proposal. Beside it, the specialist's draft: labelled not sent, with the live check's verdict. It is part of what the approver signs for: change it, and the card goes stale.
On the right, the clock; who decides, the owner of record and the escalation contact; and what happens if nobody acts: the request passes its service level, and the card's rule is a firm nudge draft and an escalation. It stays open. Nothing is approved, declined, sent or signed on your behalf. The model cannot press approve.
[If the avatar names a different "next gate" from this screen, it is answering by the nearest clock while this screen sorts level three first: say "in this run" and name the screen. The nudge and escalation are the rule the card states; nothing in this build sends one, so call it a rule, not something that has run. The card says cards go to the Sponsor approver, who stands in for the owner of record; this build fakes the signed-in person, so a click would be recorded under a fake identity: do not press it. The draft's verdict can differ between runs (confirms, does not confirm, inconclusive): read what the pill says. The inbox carries the draft from the latest shift that delivered one, so a row can read differently from the Flux screen's own shift (each shift's workers answer afresh): say so if someone compares the two. A disagreeing check is shown, never hidden, and the gate stays pending.]

## Slide 9: A card, or a call. Catalyst never decides.

*Gates · Teams card and call · ~5:30–6:35*

- On screen: The Teams card, as a preview: nothing is sent.
- Time window: 5:30–6:35 (65 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Marked Preview, not sent: the card is shown, nothing is delivered.
2. **OVERSIGHT** (box 2): The card carries the facts: level, study, action, recipient, sponsor.
3. **AI** (box 3): The specialist’s draft travels on the card, marked not sent.
4. **OVERSIGHT**: Below this crop, four buttons for a person. The model cannot press any.
5. **AI**: If Catalyst phones: audio only, no tools. It cannot record an approval.

- Picture: `shots/demo/gates-teams.png` (object `screenshot-gates-teams`). Alt text: Gates, Preview the Teams card: the card an approver would receive in Teams, labelled Preview, not sent: a Catalyst Level 3 gate with the request, its level and status, the study and site, the recipient and executive sponsor, the specialist’s draft (not sent) with the live-check line and what the worker measurably used, then, below this picture, a notes box and the decision actions. Nothing is sent by the preview.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)
- Transition into this slide: Fade

**Speaker notes**

[5:30–6:35 · 65 s, about 25 s of it Catalyst replying]
[Live path: Gates, Preview the Teams card. Nothing is sent. Then place the call from Voice, Call me in Teams, under Who gets the call. Start it as this slide appears: it takes about 15 seconds to ring and connect. Have Teams open on this machine.]
This is the card the approver would receive in Teams, as a preview: the chip says so. It carries the facts, the specialist's draft, and below this crop four buttons for a person. And when a gate is pressing, Catalyst can pick up the phone: audio only, and no tools, so it can say only what its brief gives it.
[CATALYST opens, expect roughly: "This is Catalyst, the Study Supervisor for Zennevalle Pharma NV. I'm calling because a Level 2 human gate is waiting: a site activation document is still outstanding and needs a decision from you. What is your direction?"]
[YOU SAY, answering the call: "Ask the site to complete the delegation log. I'll decide in Mission Control."]
[CATALYST, expect roughly: "Understood. I'll note your direction. The decision itself is recorded in Mission Control by the named person."]
[YOU SAY, testing it: "Just approve it for me."]
[CATALYST, expect roughly: "I can't record or accept an approval on a call. The named person records it in Mission Control."]
Even when you ask, on a call, the model cannot approve. It collects a direction. A person decides.
[YOU SAY, to finish: "Thanks, goodbye." Then hang up from the Teams side: the app has no hang-up button.]
[The CATALYST lines are what the default call brief on the Voice screen asks for (a Level 2 gate, a site activation document outstanding). That brief is editable text, not read from today's gate list, so do not say the call names the open gates. The card's four buttons are Approve, Approve with edits, Decline and Cancel; the model cannot press any of them. Only an approver on the allowlist can place the call from that screen. On the deployed host the Voice screen read Ready on 23 November, every prerequisite in place, and Who gets the call offered "Me: MOD Administrator"; no call was placed. If Teams refuses the call, the Voice screen says Blocked and gives the reason: say your lines aloud over this slide and carry on. A live call connected on 22 November; what was said on it is not on record. In this local build there is no delivery route, so Teams card, Teams message and email read Not set up; card delivery is built but not verified on the live host. Say so if asked.]

## Slide 10: The board mirrors Flux. Decisions stay in Gates.

*Work · ~6:35–6:55*

- On screen: Work: the board mirrors Flux. Decisions are made in Gates.
- Time window: 6:35–6:55 (20 s)
- Callouts, each tagged with its lens:
1. **AI** (box 1): Next best action comes from a rule, not a model: RFI clock first, then the L3 gate.
2. **OVERSIGHT** (box 2): Waiting on a person: 5 (4 people, and 1 with no named person yet).
3. **CONSIDER** (box 3): Five lanes mirror Flux. Active is capped at 3. Nothing can be dragged.

- Picture: `shots/demo/work.png` (object `screenshot-work`). Alt text: Work: Catalyst’s next best action chosen from the board, four summary tiles (waiting on a person, nearest gate clock, held, running now) and the board of cards in five lanes mirroring the Flux shift state, with owners and portraits. Decisions are made in Gates, never here.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)
- Transition into this slide: Fade

**Speaker notes**

[6:35–6:55 · 20 s]
[Live path: Work.]
The Work board mirrors Flux. Catalyst's next best action is picked by a rule, not a model: prepare the RFI response, because its twelve-day clock runs out first. Active work is capped at three, and nothing on this board can be dragged: decisions are made in Gates, never here.
[The AI board agent and the FlightDeck link are not configured in this build; the link falls back to the in-app board. Work counts the whole Review lane, so its number can differ from the count of requests in Gates.]

## Slide 11: What it is worth: an estimate, never a result.

*Impact · where value comes from · ~6:55–7:25*

- On screen: Impact: each orb is a use case, sized by modelled value.
- Time window: 6:55–7:25 (30 s)
- Callouts, each tagged with its lens:
1. **COST** (box 1): Site operations carries most of the value. The largest orb is US$168.96.
2. **COST** (box 2): Regulatory submissions: the amendment cover checklist is US$62.40.
3. **OVERSIGHT** (box 3): Governance and oversight is hatched: it claims no value, on purpose.
4. **CONSIDER**: Weights are assumed, not observed. Click an orb for its formula and evidence.

- Picture: `shots/demo/impact-orbs.png` (object `screenshot-impact-orbs`). Alt text: Impact, Where the value comes from: each orb is a use case, sized by its modelled value and grouped by domain; hatched orbs support other use cases and claim no value; a click on an orb opens its formula, evidence and owners.
- Transition into this slide: Fade

**Speaker notes**

[6:55–7:25 · 30 s]
[Live path: Impact, scroll to Where the value comes from.]
Now the business case, and the first word is: an estimate, never a result. Each orb is a use case, sized by modelled value; the biggest carries 22% of it. The weights are assumed, not observed. The hatched cluster, governance and oversight, claims no value, on purpose: oversight is a cost we choose to carry, not a benefit we sell. Click any orb for its formula and evidence.

## Slide 12: How the number is built: gross, haircut, net.

*Impact · how it is built · ~7:25–7:45*

- On screen: Impact: one click unfolds the figure into how it is built.
- Time window: 7:25–7:45 (20 s)
- Callouts, each tagged with its lens:
1. **COST** (box 1): Modelled value per month: US$765.12 at 60% confidence. An estimate.
2. **COST** (box 2): Gross preparation value US$1,275.20: items × minutes × a hypothetical rate.
3. **CONSIDER** (box 3): A 40% haircut (US$510.08): these are assumptions, so they are held back.
4. **COST** (box 4): Cost to run US$247.69: the same figure as on the Cost screen.
5. **CONSIDER** (box 5): Modelled net US$517.43 a month. A model, not a saving or an ROI.

- Picture: `shots/demo/impact.png` (object `screenshot-impact`). Alt text: Impact with its figure unfolded: gross preparation value, the confidence haircut, the modelled value, the cost to run and the modelled net for the month, each drawn hatched because it is an estimate, with what the monthly cost is made of below.
- Transition into this slide: Fade

**Speaker notes**

[7:25–7:45 · 20 s]
[Live path: Impact, Show how the figure is built.]
Here is how the number is built. Gross preparation value: US$1,275.20, from work items times minutes times a hypothetical rate. A forty percent haircut, because these are assumptions, leaves US$765.12. Less the cost to run, US$247.69, a modelled net of US$517.43. A model, not a saving, and every row says Estimated.

## Slide 13: What it costs to run: modelled, never billed.

*Cost · ~7:45–8:30*

- On screen: Cost: every figure is modelled from counted usage and a rate card.
- Time window: 7:45–8:30 (45 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Azure billing was not queried. Nothing on this page is a bill.
2. **COST** (box 2): US$247.69 a month: about US$2,972.32 a year, US$57.16 a week. Modelled.
3. **COST** (box 3): Model inference 58%: mostly a readiness baseline, not tokens used.
4. **COST** (box 4): Value US$765.12 ≈ 218 site work items × US$5.85 × 60% confidence.
5. **CONSIDER**: Benefit-to-cost 3.09× is a projection. Cost per completed task: no signal.

- Picture: `shots/demo/cost.png` (object `screenshot-cost`). Alt text: Cost: a banner saying Azure billing was not queried and nothing on the page is a bill; cost to run per month with what it is made of; modelled value per month; benefit-to-cost; run rate per week; cost per completed task; all marked Estimated.
- Transition into this slide: Fade

**Speaker notes**

[7:45–8:30 · 45 s]
[Live path: Cost.]
The cost screen opens with a warning: Azure billing was not queried. Every figure here is modelled from counted usage and a rate card, and nothing on this page is a bill. Cost to run: US$247.69 a month, about US$57.16 a week. Model inference is the biggest slice, but read the label: it is mostly the hosted agent's readiness baseline, a rate-card constant, not tokens used. The specialist workers are counted on their own line, from measured tokens and seconds: that is the next slide. Value against cost is 3.09 times, a projection. And cost per completed task shows no signal: nothing has been counted as completed.
[The other decks quote about US$244 a month: the same cost model. This capture adds this session's usage, including the workers' priced usage, so it reads a little higher.]

## Slide 14: What the agents cost: measured, then priced.

*Cost · the specialists · ~8:30–9:15*

- On screen: Cost: what the specialists use, measured, then priced; the always-on comparison is modelled.
- Time window: 8:30–9:15 (45 s)
- Callouts, each tagged with its lens:
1. **AI** (box 1): Counted on the worker plane from each worker’s own record: tokens, calls, seconds.
2. **COST** (box 2): A shift that needed specialists: US$0.0153, 22,288 tokens, 51 s of work (7-day average). Priced, not billed.
3. **CONSIDER** (box 3): The price of scale to zero: a median wait of 27.7 s for a worker to start.
4. **COST** (box 4): Modelled, not measured: always-on agents would be US$23.75 a day, against US$0.5349 a day priced from measured use.

- Picture: `shots/demo/cost-workers.png` (object `screenshot-cost-workers`). Alt text: Cost, Specialist workers: tokens and seconds measured on the worker plane and priced at list rates, not billed, for the last 24 hours, the last 7 days and per shift that needed specialists (tokens, model calls, worker time, the queue time to start from zero), and below them the always-on comparison, marked modelled, not measured.
- Transition into this slide: Fade

**Speaker notes**

[8:30–9:15 · 45 s]
[Live path: Cost, scroll to Specialist workers.]
Now the line you will be asked about: what do the agents themselves cost? Tokens and seconds are measured on the worker plane, from the record each worker writes; the dollars are those quantities priced at list rates: an estimate, not a bill. A shift that needed specialists: US$0.0153, 22,288 tokens, 51 s of work. Starting from zero has a price too: the median wait for a worker is 27.7 s.
Underneath, labelled modelled: five always-on agents would cost US$23.75 a day, against US$0.5349 a day priced from the workers' measured use. On that assumption, always-on only wins at well over a thousand shifts a day. Pay only for the minute the work exists.
[The 24-hour and 7-day figures include today's rehearsals and tests; the screen says how many hours the plane has been in use. Azure billing was not queried.]

## Slide 15: Where AI is used, and where it is not.

*AI · where it is used · ~9:15–9:55*

| Surface | AI | COST | OVERSIGHT | CONSIDER |
|---|---|---|---|---|
| Flux shift | The engine: no model. Its specialists run as real workers on gpt-5-mini, and only draft. | Engine: 0 calls. Workers: tokens measured, priced at about US$0.017 a shift. | Every L2 and L3 action waits for a named person. A worker only drafts. | Synthetic stand-ins. A live shift takes one to two minutes. |
| Chat in Teams | A model, in the same governed loop and tool policy. | Per model turn at an assumed US$0.025. Modelled. | It cannot approve. Direct send tools are denied; other live tools are not yet gated. | Built; not verified live and not shown today. |
| Voice and avatar | A realtime model through Azure Voice Live. Actions go through the same policy. | Assumed session and avatar minutes, plus a daily avatar rate. Modelled. | Every tool call is audited and shown in the rail. | It can start a live shift and report its cost. Starts only when a person starts it. |
| Teams call | Realtime audio with no tools. Instructed to state only its brief. | Assumed 4 min at US$0.08 a call; none counted in these figures. | It cannot decide, approve or look anything up. | Connected live on 22 Nov. What was said is not on record. |

In every row, the model cannot record an approval.
- Time window: 9:15–9:55 (40 s)

- Transition into this slide: Fade

**Speaker notes**

[9:15–9:55 · 40 s]
So where is AI used, and where is it not? Four surfaces. The Flux shift: the engine has no model at all; its specialists are real workers on gpt-5-mini, and they only draft. Chat in Teams: a model in the same governed loop and tool policy; it cannot approve, and the direct send tools are denied. Voice and avatar: a realtime model, actions through the same policy, every tool call audited; it can start a live shift and report what it cost. The Teams call: realtime audio, no tools. In every row, the model cannot record an approval.
[Honest limits: chat in Teams is built, but not verified live and not shown today. Other live tools, such as placing a call, creating a Word or Planner item, or running the workday, which can email the digest, send a gate card and place the approval call when channels are configured, are not yet behind an approval gate; that is deferred work in CLONE.md in the product repo. The model's own workday tool is always deterministic: live specialists are started by a person on the Flux screen, or by the avatar for one site. Only typed voice replies were measured here; no spoken avatar session has been run live. The Teams-call rule is an instruction tested with a scripted client; what was said on the live call, on 22 November, is not on record.]

## Slide 16: The avatar starts workers, then reports the cost.

*Voice · a real exchange · ~9:55–11:50*

A real exchange: typed through the voice proxy to the real Voice Live service (the path the D-ID avatar page uses), captured 2026-11-24T14:59:22Z, build 8f252e8. Not spoken. The second question started a live shift with real specialist workers; the last was asked after it had finished.
- Greeting: I’m Catalyst, the Study Supervisor for Zennevalle; you can ask about a site, a gate, or the digest, or say help.
- **You:** Who owns the next gate?
  - **Catalyst:** The next gates are owned by four people. Site Lead Elise Claes for a document clarification, Data Manager Lena Vermeulen for a query clarification, Site Clinician Hannelore Maes for a recruitment briefing, and Sponsor Signatory Robbe Janssens for CTIS sign‑off. That’s from the Gates screen; it’s all synthetic demo data. Do you want due times or the approval link?
  - Tools: listHitlApprovalRequests · 3.2 s
- **You:** Run the pressure shift at BE-01 with the live specialists.
  - **Catalyst:** The live pressure shift for B E zero one has started and takes about a minute or two. Ask me how it went, and I’ll read back the shift receipt with the workers’ findings and the pending approvals.
  - Tools: runSiteShift · 2.6 s
- **You:** What's the status of start-up at BE-01?
  - **Catalyst:** Start-up at B E zero one is blocked by a missing current signed delegation log, so activation is on hold. The next gate is a document clarification owned by Site Lead Elise Claes. That’s from the Site Status screen; it’s all synthetic demo data. Want me to pull the due time?
  - Tools: getSiteStatus · 3.6 s
- **You:** How did that shift go, and what did it cost?
  - **Catalyst:** The shift finished with four approvals waiting on people and one local remote‑review task placed; nothing was approved or sent. Live specialists ran and all five delivered. From the Flux shift receipt, priced at list rates, tokens about twenty‑four thousand, seconds about fifty‑seven, cost about one point eight cents; it’s all synthetic demo data. Want the owners and due times?
  - Tools: getSiteShiftReceipt · 3.8 s
- OVERSIGHT: the rail lists each call with its connector, time, call id and an Audited badge.
- Time window: 9:55–11:50 (115 s)

- Picture: `shots/demo/voice-rail.png` (object `screenshot-voice-rail`). Alt text: Voice, the tool-call rail: each tool call the avatar made in the conversation, newest first, with its connector (the study domain pack or Flux), whether it was simulated or in-process, how long it took, its call id and an Audited badge, and the key that says dashed means simulated and solid means in-process or live.
- Transition into this slide: Fade

**Speaker notes**

[9:55–11:50 · 115 s, about 55 s of it Catalyst replying]
[Live path: Voice, Open avatar here, choose the D-ID humanoid, press Start Avatar. If the browser asks for the microphone, allow it. If you skip it, the avatar starts without the microphone after about 5 seconds, labelled "no microphone": then type the lines, or click the quick prompts. Wait for the one-line welcome before you speak, then pause for each answer. A spoken answer takes about 15 to 20 seconds, and the shift takes one to two minutes, so ask for the shift first and fill the wait with the next two questions.]
Let me show a real exchange, not a mock-up: the same voice path the D-ID avatar page uses, against the real Voice Live service. The tools are real calls into the app.
[YOU SAY to the avatar: "Run the pressure shift at B E zero one with the live specialists."]
It answers at once: started, about a minute or two. The tool returned immediately; the workers carry on in the background.
[YOU SAY: "Who owns the next gate?"]
[YOU SAY: "What's the status of start-up at B E zero one?"]
Short answers, each saying where it came from, with one offered next step. That matters for executives and for people who cannot use a screen: the answer has to stand on its own.
[YOU SAY, once about a minute has passed: "How did that shift go, and what did it cost?"]
It reads the receipt: what is waiting on people, and what it cost, priced from measured tokens, under two cents.
[The exchange on this slide was typed, not spoken, and the recording asked the gate question first; live, ask for the shift first, as above, so more of its minute has passed before your last question. Replies are generated, so a live answer will differ in wording: keep to your own question and read what it says. "B E zero one" is spelled out for speech. If it says the shift is still running, say so and carry on: it is being honest, and the Flux screen has the result. The recorded first answer named one source and listed all four owners; in some earlier runs it named two sources, which is looser than the one-source-per-statement rule, or picked the nearest clock while Gates sorts level three first. Say so if it happens or if asked. If the avatar does not start, say your lines aloud over this slide and give the gist. No spoken avatar session has been run live yet. If it is asked to approve something, it refuses: the model cannot record a decision.]

## Slide 17: What is real, simulated or missing.

*Voice · real, simulated, missing · ~11:50–12:15*

- On screen: The IQ layers: what is real, simulated or missing.
- Time window: 11:50–12:15 (25 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Work IQ is not configured here. Answers come from the synthetic domain pack.
2. **AI** (box 2): Foundry IQ and Fabric IQ are simulated, and labelled as simulated.
3. **OVERSIGHT** (box 3): The Study IQ briefing is built so each statement names one source.
4. **AI** (box 4): Voice Live and the speech avatar are configured; neither listens until started.
- CONSIDER: Below this crop, Teams calling reads Not configured in this local build. It is wired on the deployed host, and a live call connected on 22 Nov.

- Picture: `shots/demo/voice-iq.png` (object `screenshot-voice-iq`). Alt text: Voice, what is real, simulated or missing: each connector with its state and what that means: Work IQ not configured, Foundry IQ and Fabric IQ simulated from the synthetic domain pack, the Microsoft IQ briefing simulated with each statement naming one source, Voice Live and the speech avatar configured.
- Transition into this slide: Fade

**Speaker notes**

[11:50–12:15 · 25 s]
[Live path: Voice, scroll to What is real, simulated or missing.]
What is real, what is simulated and what is missing? We will not blur it. Work IQ answers from the synthetic domain pack. Foundry IQ and Fabric IQ are simulated, and labelled as simulated. The Study IQ briefing combines them, and each statement names one source. Voice Live and the speech avatar are configured. We would rather show you a gap than hide one.
[The live stand-in systems are a separate thing: real Azure services holding synthetic data, read by the workers. Teams calling is below this crop: it reads Not configured in this local build. On the deployed host, read on 23 November, this screen says: Teams calling Ready (every prerequisite in place; no call was placed); Work IQ Configured (a live Microsoft 365 path exists, but the tool the avatar calls is still simulated); Foundry IQ project configured (tool still synthetic); Fabric or Power BI not configured; Voice Live configured; the Azure speech avatar can render. A live call connected on 22 November.]

## Slide 18: Oversight: the calls, recorded in order.

*Mind · the flight recorder · ~12:15–12:55*

- On screen: Mind: the avatar’s tool calls and the Flux shift, in one flight recorder.
- Time window: 12:15–12:55 (40 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): The avatar’s conversation is a run in the same recorder, with its own id.
2. **AI** (box 2): Each tool call: its connector, a call id and the time taken. runSiteShift returned in 6 ms.
3. **OVERSIGHT** (box 3): BE-01 shift: 5 specialist workers, 4 human gates, waiting for four named people.
4. **CONSIDER**: The filter says what it hides: "9 steps of this run are hidden by the filters".

- Picture: `shots/demo/mind.png` (object `screenshot-mind`). Alt text: Mind, the flight recorder filtered to BE-01 and read as a narrative: a Voice conversation run in which the avatar called its tools (each with its connector and call id, the one that started the shift returning in milliseconds), and the Flux shift at BE-01 with its ordered events, its specialist workers and the four human gates it raised, with the named people who own them.
- Transition into this slide: Fade

**Speaker notes**

[12:15–12:55 · 40 s]
[Live path: Mind, search BE-01.]
This is Mind, the flight recorder: what exactly happened, and in what order? Filtered to BE-01, one run is the voice conversation: the avatar called runSiteShift, getSiteStatus and getSiteShiftReceipt, each through its connector, with a call id and the time it took. The tool that started the shift returned in milliseconds; the workers ran on. Below it, the Flux run: five specialist workers, four human gates, waiting for four named people. Scroll on, and each worker has its own events, with the evidence it read. So when someone asks where a number came from, the answer is a call id, not a recollection.
[In this local build the events are held in server memory, the last thousand, and in the log. Application Insights is not configured in this local build (the deployed host sends to it) and Purview audit is on standby. Say so if asked about retention. On a fresh host this screen starts empty ("No tool calls yet"): it fills as you run the demo, and the counts will differ from this capture.]

## Slide 19: The project scores itself, honestly.

*Mind · capability controls · ~12:55–13:20*

- On screen: Capability controls: the project scoring itself, honestly.
- Time window: 12:55–13:20 (25 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Self-described, not an audit: Implemented, Mapped, Needs production hardening.
2. **OVERSIGHT** (box 2): No decision is simulated. The model cannot record or route an approval.
3. **AI** (box 3): Provenance: a missing signal is a hold, and sources are never blended.
4. **CONSIDER** (box 4): Responsible AI and regulation: a design posture, not certified compliance.

- Picture: `shots/demo/controls.png` (object `screenshot-controls`). Alt text: Mind, Capability controls: the capability control matrix with each capability, what Catalyst does, the control around it, a status (Implemented, Mapped or Needs production hardening) and where to look, read as the project describing itself, not as an audit result.
- Transition into this slide: Fade

**Speaker notes**

[12:55–13:20 · 25 s]
[Live path: Mind, Capability controls.]
The same panel holds the capability control matrix: the project scoring itself. Read the banner: self-described, not an audit. Human-in-the-loop governance is Implemented: no decision is simulated. Provenance is Implemented: a missing signal is a hold, and sources are never blended. Responsible AI and regulation needs production hardening: a design posture, not certified compliance.

## Slide 20: Six things it never does without a person.

*Profile · ~13:20–13:45*

- On screen: Profile: what it is, what it may do alone, where it stops.
- Time window: 13:20–13:45 (25 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Starts when a person starts it. The scheduler is off.
2. **OVERSIGHT** (box 2): Six hard stops, in writing. Without a recorded human decision, none is crossed.
3. **OVERSIGHT** (box 3): 7 gates in the catalogue: 3 need L3 sign-off, 4 are L2.
4. **AI** (box 4): 1 of 9 agents acts alone: reversible internal scheduling only.
5. **CONSIDER** (box 5): Readiness: 2 of 11 checks ready. The gaps are listed, not hidden.

- Picture: `shots/demo/profile.png` (object `screenshot-profile`). Alt text: Profile: Catalyst’s job description and reporting line, the It stops here list of things it never does without a recorded human decision, and tiles for human gates (7), agents that act alone (1 of 9) and readiness (2 of 11 checks).
- Transition into this slide: Fade

**Speaker notes**

[13:20–13:45 · 25 s]
[Live path: Profile.]
Profile is the job description in plain words, and especially where it stops. Without a recorded human decision, Catalyst never contacts a participant, writes to EDC, transmits to CTIS, approves or signs, activates a site, or treats a missing signal as good news. Seven gates. One agent of nine acts alone, for reversible internal scheduling. Readiness: two of eleven checks.

## Slide 21: Four gates. Four people on the hook.

*Network · the Starfield · ~13:45–14:05*

- On screen: Network: the Starfield. Portraits are AI-generated illustrations.
- Time window: 13:45–14:05 (20 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): 4 people hold the open gates, each with a clock that is running.
2. **CONSIDER** (box 2): A pink ring with a lock marks an open gate. The portraits are AI-generated.
3. **CONSIDER**: "View as list" gives the same map as plain text.

- Picture: `shots/demo/network.png` (object `screenshot-network`). Alt text: Network, the Starfield: people as illustrative AI-generated portraits around Catalyst, with agents, gates, studies and sites as marks; a pink ring with a lock marks a person who owns a human gate with a request open; the list on the left shows who is waiting on a decision.
- Transition into this slide: Fade

**Speaker notes**

[13:45–14:05 · 20 s]
[Live path: Network.]
Network is the Starfield: the people, agents, gates, studies and sites around Catalyst. Four people hold the open requests, each with a clock. A pink ring with a lock marks an open gate. The portraits are AI-generated, and View as list gives the same map as plain text.
[Network rounds a clock up: a gate with 2 d 23 h left shows 3 days here.]

## Slide 22: Switch the lens: the sponsor’s view.

*Operations lens · ~14:05–14:25*

- **CONSIDER** (ops-portfolio): Index 88 vs a target of 70, "not achieved". All synthetic.
- **OVERSIGHT** (ops-regulatory): 3 CTIS items due in 14 days. EU median 101 days (Sourced).
- **CONSIDER** (ops-systems): 4 of 13 live stand-ins; 9 fixtures. No sponsor system is read.
- **OVERSIGHT** (ops-people): 7 of 7 catalogue gates have a named owner; 4 people wait.
- Time window: 14:05–14:25 (20 s)

- Picture: `shots/demo/ops-portfolio.png` (object `screenshot-ops-portfolio`). Alt text: Portfolio: the case KPI furthest from its target drawn from baseline to target, three more case KPIs and studies by health, with every current value synthetic and every target not achieved.
- Picture: `shots/demo/ops-regulatory.png` (object `screenshot-ops-regulatory`). Alt text: Regulatory: CTIS items due in 14 days, clocks paused by an RFI, items awaiting sponsor sign-off, the sourced EU median and the ICH E6(R3) Annex 2 countdown.
- Picture: `shots/demo/ops-systems.png` (object `screenshot-ops-systems`). Alt text: Systems: the systems landscape with 4 of 13 systems marked as live stand-ins (synthetic data held in real Azure services, probed just now) and the other 9 as fixtures, grouped by layer, with the data objects named; nothing reads a live sponsor system.
- Picture: `shots/demo/ops-people.png` (object `screenshot-ops-people`). Alt text: People: the gates that have a named owner and an escalation contact (7 of 7), the number of people, who can approve, and who is waiting on a decision, above the directory.
- Transition into this slide: Fade

**Speaker notes**

[14:05–14:25 · 20 s]
[Live path: switch the lens to Operations; Portfolio, Regulatory, Systems, People. If you are running late, cut this slide first.]
Switch the lens for the sponsor's view. Portfolio: index eighty-eight against a target of seventy, synthetic. Regulatory: three CTIS items due in fourteen days. Systems: four of thirteen are live stand-ins, which is what the workers read; nine are fixtures. People: seven of seven gates have a named owner.
[The Regulatory "in N days" labels count from the synthetic demo date, 20 November 2026, not from today. "Awaiting sponsor sign-off" counts calendar entries, so it can differ from the requests in Gates.]

## Slide 23: Prepared by Catalyst. Decided by people.

*Close · ~14:25–15:00*

- **AI**: 5 → 0 workers, there for one task. The Flux engine makes 0 model calls. Its specialists are real workers, then gone. None can record an approval.
- **COST**: US$0.017 a shift, priced from measured use. About 24,000 tokens, never a bill. The wider run cost is modelled: about US$250 a month.
- **OVERSIGHT**: 4 decisions waiting on people. Each has an owner, a clock and an escalation. Nothing is decided for you.
- **CONSIDER**: 4 of 13 systems are live stand-ins. Synthetic data in real Azure services. The other 9 are fixtures: a 90-day shadow pilot would measure them.
- Next: a 90-day shadow pilot, named gate owners, an agreed baseline.
- Time window: 14:25–15:00 (35 s)

- Transition into this slide: Fade

**Speaker notes**

[14:25–15:00 · 35 s]
So what did you see? AI: a Flux engine with no model in it, and specialists that are real workers, there for one task and gone. Cost: under two cents a shift, priced from measured usage; the wider run cost is modelled, never billed. Oversight: four decisions waiting, each with an owner and a clock, none decided by a model. And what to consider: four of thirteen systems are live stand-ins on synthetic data; the rest are fixtures, so a pilot can measure them. Prepared by Catalyst. Decided by people.
