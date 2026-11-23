# Catalyst: Capstone demo back-up deck (15 minutes) (Markdown copy)

Generated with the PPTX from the same source: the speaker notes are the talk-track, timed to exactly 15:00 (words in [brackets] are stage directions, not speech, except the lines marked YOU SAY, which you say aloud). All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings, ROI or bills. Every picture is a real capture of the Catalyst Mission Control (build 361c239) running as a local development server on 23 November 2026; the people shown are fictional and their portraits are AI-generated illustrations. The numbered boxes are native shapes placed from rectangles read out of the page. The voice exchange is real but typed: it went through the voice proxy to the real Voice Live service, the path the D-ID avatar page uses, and was not spoken. Teams delivery and calling are not shown (the local build has no route for them); the notes script both voiced moments instead. A line in [YOU SAY ...] is for the presenter to say, to the live avatar or on a Teams call, or aloud over the slide if either is unavailable; a [CATALYST ...] line is what to expect back, not a script, and is not counted in the timing. Every callout is tagged with one of four lenses: AI, COST, OVERSIGHT or CONSIDER.

# Demo back-up deck: the Mission Control walk-through (15 minutes)

## Slide 1: Fifteen minutes. One site. Four decisions.

*Demo back-up · 15 minutes · ~0:00–0:20*

Four lenses, tagged on each screen where they apply: **AI** (the model), **COST** (tokens, money), **OVERSIGHT** (who decides), **CONSIDER** (what to weigh). A filled dot means the screen has a callout in that lens; a ring means it has none.

| Screen | Slides | Window | Lenses covered |
|---|---|---|---|
| Overview | Overview | 0:20–1:15 | AI, COST, OVERSIGHT, CONSIDER |
| Flux | Flux · run a shift; Flux · specialists; Flux · receipt | 1:15–3:50 | AI, COST, OVERSIGHT, CONSIDER |
| Gates | Gates · the decision; Gates · Teams card and call | 3:50–6:25 | AI, OVERSIGHT, CONSIDER |
| Work | Work | 6:25–7:00 | AI, OVERSIGHT, CONSIDER |
| Impact | Impact · where value comes from; Impact · how it is built | 7:00–8:15 | COST, OVERSIGHT, CONSIDER |
| Cost | Cost | 8:15–9:10 | COST, CONSIDER |
| AI and voice | AI · where it is used; Voice · a real exchange; Voice · real, simulated, missing | 9:10–11:40 | AI, COST, OVERSIGHT, CONSIDER |
| Mind | Mind · the flight recorder; Mind · capability controls | 11:40–13:12 | AI, OVERSIGHT, CONSIDER |
| Profile | Profile | 13:12–13:42 | AI, OVERSIGHT, CONSIDER |
| Network | Network · the Starfield | 13:42–14:10 | OVERSIGHT, CONSIDER |
| Operations | Operations lens | 14:10–14:30 | OVERSIGHT, CONSIDER |
| Close | Close | 14:30–15:00 | AI, COST, OVERSIGHT, CONSIDER |

**Speaker notes**

[0:00–0:20 · 20 s]
Fifteen minutes, one site, four decisions. We walk Mission Control in the order the Monday story needs it: what is waiting, what Catalyst did, who decides, what it costs, and where AI is and is not used. Each callout is tagged with one of four lenses: AI, cost, oversight and what to consider.
[Every screenshot is a real capture of a local build, taken on 23 November 2026, on synthetic data. The voice exchange later on was typed, not spoken. Two moments are voiced by you: the Teams call on slide 7 and the avatar on slide 13. A line marked YOU SAY is yours, word for word; a CATALYST line is what to expect back, in its own words, not a script. If the live avatar or call is unavailable, say your lines aloud over the slide and give the gist of the reply. If time runs short, cut Operations first, then Network, then the Voice IQ slide. Never cut Gates.]
[Live set-up, two or three minutes before: open https://catalyst-mission-control.azurewebsites.net/api/health and refresh until it says healthy (a cold start takes 2 to 4 minutes on the shared plan), then sign in at /mission-control. On Voice, choose the D-ID humanoid and press Open avatar here; keep Start Avatar for slide 13. Open Teams on this machine, signed in as the person who will be called.]

## Slide 2: Monday, 06:00. Six decisions wait for a person.

*Overview · ~0:20–1:15*

- On screen: Overview: what is waiting on a person comes first.
- Time window: 0:20–1:15 (55 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): Six decisions wait on a person: four are BE-01's, two are DE-01's.
2. **OVERSIGHT** (box 2): It says "prepared each one and stopped at the gate". Nothing is decided for you.
3. **COST** (box 3): US$56.41 a week, Estimated. Billed spend: no signal.
4. **AI** (box 4): The engine: 0 model calls; 2 temporary specialists opened and released.
5. **CONSIDER** (box 5): Every figure here wears a badge: Synthetic, Estimated or Measured.

- Picture: `shots/demo/overview.png` (object `screenshot-overview`). Alt text: Catalyst Overview: the headline strip (studies, sites, Flux shifts, gates, evidence), the Waiting on you hero with six decisions and the three most urgent as rows with portraits, and tiles for work in flight, weekly cost, modelled value and the engine (0 model calls), each with a provenance badge.
- Transition into this slide: Fade

**Speaker notes**

[0:20–1:15 · 55 s]
[Live path: Catalyst lens, Overview.]
This is the screen the Monday story ends on. In the story it is six in the morning and the preparation is already done; in this demo a person started the shifts, because the scheduler is off. What is waiting on a person comes first: six decisions, one sign-off and five reviews, none over its clock. The three most urgent are rows with a face, a role and a countdown. The line underneath says it plainly: Catalyst prepared each one and stopped at the gate. Nothing has been decided for you.
On the right, the cost and the engine. About fifty-six dollars a week, badged Estimated, with billed spend: no signal, because we did not query Azure billing. The engine tile says zero model calls. Every number on this screen wears a badge: Synthetic, Estimated or Measured. Read the badge.
[In the story it was one site and four decisions, and a fresh deployed host shows exactly that (read on 23 November): four decisions, one sign-off and three reviews, with no shift run yet. This capture says six because shifts had already run on the local server, and the two DE-01 requests are raised by a shift. The four BE-01 gate cards are seeded previews; their clocks start when the server or the shift starts, so none can be over its clock in a fresh demo. Say "in this run" and read the number on screen.]

## Slide 3: One click starts a shift. Zero model calls.

*Flux · run a shift · ~1:15–2:15*

- On screen: Flux: Start shift. 0 model calls, US$0.00 of inference.
- Time window: 1:15–2:15 (60 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): A person starts every shift. The scheduler is off.
2. **AI** (box 2): One deterministic run for one site: 0 model calls, decides nothing.
3. **AI** (box 3): Receipt: 42 checkpoints, 2 specialists released, 4 pending human gates.
4. **COST** (box 4): Model calls: 0. Flux has no model client, so every shift counts zero.
5. **COST** (box 5): Inference US$0.00, 0 tokens. Excludes compute, storage and people.

- Picture: `shots/demo/flux-run.png` (object `screenshot-flux-run`). Alt text: Flux after a real Start shift for BE-01 under pressure: the site and scenario choice, the statement that a shift is one deterministic run that makes 0 model calls and decides nothing for a person, the line reporting the finished shift, and tiles for model calls (0), inference cost (US$0.00 with 0 tokens in and out), specialists opened and shifts retained.
- Transition into this slide: Fade

**Speaker notes**

[1:15–2:15 · 60 s]
[Live path: Flux, BE-01, Pressure, then Start shift.]
Now we make something happen, and it starts with a person. Pick a site and a scenario, then press Start shift. Nothing runs until somebody does. A shift is one deterministic run for one site. It makes zero model calls, and it decides nothing for a person. The receipt line tells the whole story: forty-two checkpoints, two temporary specialists opened and released, zero model calls, four pending human gates.
Now the tiles. Model calls: zero, counted across the six shifts kept in this capture. The screen says why: Flux has no model client, so every shift counts zero. Inference cost is zero dollars, zero tokens in and out, and it says what that excludes: compute, storage and people. We are not claiming the whole system is free. We are saying the shift itself does not spend tokens.
[The scheduler is off in this build: a person starts every shift, by this button or by asking Catalyst. Nothing runs on a timer. Counts differ between screens because they were captured at different moments: five shifts seeded, six after this Start shift, seven after the one the voice exchange ran; the Overview's two specialists are a lifetime total over the retained shifts. A fresh deployed host starts at zero shifts and four decisions: after one Start shift you will see one shift, and the four BE-01 cards are reused, so the count should stay four.]

## Slide 4: Specialists open for one task, then release.

*Flux · specialists · ~2:15–2:55*

- On screen: Flux: specialists open for one task, then release.
- Time window: 2:15–2:55 (40 s)
- Callouts, each tagged with its lens:
1. **AI** (box 1): The Flux core is rules, not a model: 0 calls, decides nothing for a person.
2. **CONSIDER** (box 2): A temporary specialist: scoped to one task, then released.
3. **OVERSIGHT** (box 3): One tool, one body of knowledge, one connector. The tool chip reads Simulated.
4. **OVERSIGHT** (box 4): Each lane ends released; most also say who the result is waiting on.

- Picture: `shots/demo/flux-lifecycle.png` (object `screenshot-flux-lifecycle`). Alt text: Flux, the shift lifecycle: Flux core, deterministic with 0 model calls and deciding nothing for a person, then lanes for each capability: a tool or service lane that ran once, and temporary specialists that opened for this shift, read one source and were released, with who each result is waiting on.
- Transition into this slide: Fade

**Speaker notes**

[2:15–2:55 · 40 s]
[Flux, Shift lifecycle.]
Here is the same shift replayed slowly, so you can read it. It actually took under four milliseconds. At the top, the Flux core: deterministic, zero model calls, decides nothing for a person. Below it, one lane per piece of work. A temporary specialist opens for exactly one task. It uses one tool, one body of knowledge and one connector, the chips you can see, the tool labelled Simulated, and then it is released. Most lanes end with who the result is waiting on. These are scoped roles, not long-running processes: they exist for a task, then they are gone.

## Slide 5: The Monday story, as a receipt.

*Flux · receipt · ~2:55–3:50*

- On screen: The receipt board: what Flux found, and who decides.
- Time window: 2:55–3:50 (55 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): Four rows wait for a person. Monitoring is reversible and local.
2. **OVERSIGHT** (box 2): Named owners: Elise, Hannelore, Lena, Robbe. Monitoring has none.
3. **CONSIDER** (box 3): Cautious findings: no patient contacted, nothing transmitted, source unchanged.
4. **AI** (box 4): Every finding cites the record and work card it came from.

- Picture: `shots/demo/flux-receipt.png` (object `screenshot-flux-receipt`). Alt text: The Flux receipt board for the BE-01 shift: five work items with their level, state, owner, finding and the source records behind each: the missing delegation log, the aggregate recruitment shortfall briefing, the reversible remote-review task, the data query clarification and the CTIS amendment cover checklist.
- Transition into this slide: Fade

**Speaker notes**

[2:55–3:50 · 55 s]
[Flux, the Board under the lifecycle.]
And this is the Monday story as a receipt. Five rows: start-up check, recruitment review, monitoring schedule, query routing and CTIS preparation. Each says what Flux found, who decides, and which record it came from. Read the findings. Clarify the missing delegation log; site activation remains blocked. A staff briefing on the aggregate shortfall; no patient has been identified or contacted. A clarification draft; the source record remains unchanged. An amendment cover checklist; nothing was transmitted. Nothing here has been sent: it is drafts, a checklist and one local task. Four rows wait for a named person. The monitoring task is reversible and internal, so it is the only action taken without a person's decision. And every line cites where it came from: a source record and a work card.
[The Level column is the specialist's autonomy level. The Gates inbox shows each decision's own level, so the same owner can read L3 here and L2 there: two scales on one ladder.]

## Slide 6: Every decision has an owner, a clock, an escalation.

*Gates · the decision · ~3:50–5:10*

- On screen: Gates: proposal, evidence, clock, owner, escalation, and what happens if nobody acts.
- Time window: 3:50–5:10 (80 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): Most urgent first: L3 sign-offs, then the least time left.
2. **AI** (box 2): No model wrote this card. The proposal is a synthetic fixture, shown as a preview.
3. **CONSIDER** (box 3): The clock is the gate's 72-hour SLA. CTIS's own clocks are cited as evidence.
4. **OVERSIGHT** (box 4): Owner of record: Robbe Janssens. Escalation: Dr. Anouk de Smet.
5. **OVERSIGHT** (box 5): If nobody acts, the card's rule is a firm nudge draft and an escalation.

- Picture: `shots/demo/gates-card.png` (object `screenshot-gates-card`). Alt text: Gates: the inbox of requests waiting on a person, most urgent first, and the open decision card for the CTIS sponsor sign-off at BE-01: what Catalyst proposes, the evidence, the clock, the named owner of record and the escalation contact with portraits, and what happens if nobody acts.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)
- Transition into this slide: Fade

**Speaker notes**

[3:50–5:10 · 80 s]
[Live path: Gates, open the top card. Do not press Approve, Decline or Send in front of the panel.]
Now the heart of it: the decision. On the left, the inbox, most urgent first: level three sign-offs, then the least time left. Open the top card, the sponsor sign-off of the CTIS amendment checklist for BE-01. In the middle, what Catalyst proposes, and why it needs a person: transmission to CTIS and the sponsor signature are level three decisions that only the Sponsor Signatory can make. Below that, the evidence. This card is a preview of the proposal, built from a synthetic fixture. No model wrote it, and none of it is a decision.
On the right, the clock: due in two days twenty-three hours, a seventy-two hour window. Then who decides: the owner of record, Robbe Janssens, and the escalation contact, Dr. Anouk de Smet. And the line that matters most: if nobody acts, the card says what happens. The request passes its service level, and Catalyst's own rule is a firm nudge draft and an escalation to the named contact. The request stays open. Nothing is approved, declined, sent or signed on your behalf. The model cannot press approve.
[The avatar answers "next gate" by the nearest clock, while this screen sorts level three first. Say "in this run" and name the screen. The nudge and escalation are the rule the card states; nothing in this build sends one, so call it a rule, not something that has run. The card says cards go to the Sponsor approver, who stands in for the owner of record; this build fakes the signed-in person, so a click would be recorded under a fake identity: do not press it.]

## Slide 7: A card, or a call. Catalyst never decides.

*Gates · Teams card and call · ~5:10–6:25*

- On screen: The Teams card, as a preview: nothing is sent.
- Time window: 5:10–6:25 (75 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Marked Preview, not sent: the card is shown, nothing is delivered.
2. **OVERSIGHT** (box 2): The card carries the facts: level, study, action, recipient, executive sponsor.
3. **OVERSIGHT** (box 3): Four buttons, pressed by a person. The model cannot press any of them.
4. **AI**: If Catalyst phones: audio only, no tools. It states its brief and cannot record an approval.

- Picture: `shots/demo/gates-teams.png` (object `screenshot-gates-teams`). Alt text: Gates, Preview the Teams card: the card an approver would receive in Teams, labelled Preview, not sent: a Catalyst Level 3 gate with the request, its level and status, the study and site, the evidence, a notes box and the decision actions. Nothing is sent by the preview.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)
- Transition into this slide: Fade

**Speaker notes**

[5:10–6:25 · 75 s, about 25 s of it Catalyst replying]
[Live path: Gates, Preview the Teams card. Nothing is sent. Then place the call from Voice, Call me in Teams, under Who gets the call. Start it as this slide appears: it takes about 15 seconds to ring and connect. Have Teams open on this machine.]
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
[In this local build there is no delivery route, so Teams card, Teams message and email read Not set up; that strip is below this crop. Card delivery is built but not verified on the live host. Say so if asked.]

## Slide 8: The board mirrors Flux. Decisions stay in Gates.

*Work · ~6:25–7:00*

- On screen: Work: the board mirrors Flux. Decisions are made in Gates.
- Time window: 6:25–7:00 (35 s)
- Callouts, each tagged with its lens:
1. **AI** (box 1): Next best action comes from a rule, not a model: RFI clock first, then the L3 gate.
2. **OVERSIGHT** (box 2): Waiting on a person: 7, across four people and one with no name yet.
3. **CONSIDER** (box 3): Five lanes mirror Flux. Active is capped at 3. Nothing can be dragged.

- Picture: `shots/demo/work.png` (object `screenshot-work`). Alt text: Work: Catalyst’s next best action chosen from the board, four summary tiles (waiting on a person, nearest gate clock, held, running now) and the board of cards in five lanes mirroring the Flux shift state, with owners and portraits. Decisions are made in Gates, never here.
- Decorative icons: 1 (marked decorative; the text beside them carries the meaning)
- Transition into this slide: Fade

**Speaker notes**

[6:25–7:00 · 35 s]
[Live path: Work.]
The Work board mirrors Flux. Catalyst's next best action is picked by a rule, not a model: prepare the RFI response for ZV-ONC121-201, because the twelve-day clock runs to the twenty-eighth, and the Sponsor Signatory must sign off before anything is submitted. Seven items wait on a person. Active work is capped at three, and nothing on this board can be dragged: decisions are made in Gates, never here. It is a mirror of the shift state, not a second source of truth.
[The AI board agent and the FlightDeck link are not configured in this build; the link falls back to the in-app board. Work counts seven because it counts the whole Review lane; Gates counts six requests, since one review card, a digest, has no gate yet. On a fresh deployed host the Overview read 11 queued, 0 active, 1 waiting, 1 in review, 2 done (23 November), so the seven here will differ live: read the number on screen.]

## Slide 9: What it is worth: an estimate, never a result.

*Impact · where value comes from · ~7:00–7:40*

- On screen: Impact: each orb is a use case, sized by modelled value.
- Time window: 7:00–7:40 (40 s)
- Callouts, each tagged with its lens:
1. **COST** (box 1): Site operations carries most of the value. The largest orb is US$168.96.
2. **COST** (box 2): Regulatory submissions: the amendment cover checklist is US$62.40.
3. **OVERSIGHT** (box 3): Governance and oversight is hatched: it claims no value, on purpose.
4. **CONSIDER**: Weights are assumed, not observed. Click an orb for its formula and evidence.

- Picture: `shots/demo/impact-orbs.png` (object `screenshot-impact-orbs`). Alt text: Impact, Where the value comes from: each orb is a use case, sized by its modelled value and grouped by domain; hatched orbs support other use cases and claim no value; a click on an orb opens its formula, evidence and owners.
- Transition into this slide: Fade

**Speaker notes**

[7:00–7:40 · 40 s]
[Live path: Impact, scroll to Where the value comes from.]
Now the business case, and the first word is: an estimate, never a result. Each orb is a use case, sized by modelled value. The biggest, the activation file completeness check, carries twenty-two percent, a little under one hundred seventy dollars a month. The split across use cases uses assumed weights, not observed data. Look at the hatched cluster on the right: governance and oversight. It claims no value, on purpose. Oversight is a cost we choose to carry, not a benefit we sell. Click any orb for its formula, its evidence and its owners.

## Slide 10: How the number is built: gross, haircut, net.

*Impact · how it is built · ~7:40–8:15*

- On screen: Impact: one click unfolds the figure into how it is built.
- Time window: 7:40–8:15 (35 s)
- Callouts, each tagged with its lens:
1. **COST** (box 1): Modelled value per month: US$765.12 at 60% confidence. An estimate.
2. **COST** (box 2): Gross preparation value US$1,275.20: items × minutes × a hypothetical rate.
3. **CONSIDER** (box 3): A 40% haircut (US$510.08): these are assumptions, so they are held back.
4. **COST** (box 4): Cost to run US$244.44: the same figure as on the Cost screen.
5. **CONSIDER** (box 5): Modelled net US$520.68 a month. A model, not a saving or an ROI.

- Picture: `shots/demo/impact.png` (object `screenshot-impact`). Alt text: Impact with its figure unfolded: gross preparation value, the confidence haircut, the modelled value, the cost to run and the modelled net for the month, each drawn hatched because it is an estimate, with what the monthly cost is made of below.
- Transition into this slide: Fade

**Speaker notes**

[7:40–8:15 · 35 s]
[Live path: Impact, Show how the figure is built.]
Here is how the number is built, so you can ask me anything about it. Gross preparation value: one thousand two hundred seventy-five dollars, from work items times minutes times a hypothetical hourly rate. Then a forty percent haircut, because these are assumptions. That leaves seven hundred sixty-five dollars of modelled value. Less the cost to run, two hundred forty-four, gives a modelled net of about five hundred twenty-one. A model, not a saving, and every row carries the Estimated badge.

## Slide 11: What it costs: modelled, never billed.

*Cost · ~8:15–9:10*

- On screen: Cost: every figure is modelled from counted usage and a rate card.
- Time window: 8:15–9:10 (55 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Azure billing was not queried. Nothing on this page is a bill.
2. **COST** (box 2): US$244.44 a month: about US$2,933 a year, US$56.41 a week. Modelled.
3. **COST** (box 3): Model inference 59%: mostly a readiness baseline, not tokens used.
4. **COST** (box 4): Value US$765.12 ≈ 218 projected work items × US$5.85 × 60% confidence.
5. **CONSIDER**: Benefit-to-cost 3.13× is a projection. Cost per completed task: no signal.

- Picture: `shots/demo/cost.png` (object `screenshot-cost`). Alt text: Cost: a banner saying Azure billing was not queried and nothing on the page is a bill; cost to run per month with what it is made of; modelled value per month; benefit-to-cost; run rate per week; cost per completed task; all marked Estimated.
- Transition into this slide: Fade

**Speaker notes**

[8:15–9:10 · 55 s]
[Live path: Cost.]
The cost screen opens with a warning: Azure billing was not queried. Every figure here is modelled from counted usage and a rate card. Nothing on this page is a bill. Cost to run: two hundred forty-four dollars a month, about fifty-six a week. Model inference is fifty-nine percent, but read that label carefully: it is mostly the hosted agent's readiness baseline, a rate-card constant, not tokens used. A Flux shift adds no inference cost, only a fraction of a cent per tool event. So the lever is not fewer tokens but paying for readiness only when there is work: a scale-to-zero design intent, not built or measured here. Value against cost is three point one three times, a projection. Cost per completed task shows no signal: nothing has been counted as completed.

## Slide 12: Where AI is used, and where it is not.

*AI · where it is used · ~9:10–9:55*

| Surface | AI | COST | OVERSIGHT | CONSIDER |
|---|---|---|---|---|
| Flux shift | No model. Rules and typed tools, with scoped specialists. | 0 model calls, 0 tokens: zero by construction, counted in the ledger. | Every L2 and L3 action waits for a named person. | Only as good as its rules. Fast and cheap by design. |
| Chat in Teams | A model, in the same governed loop and tool policy. | Per model turn at an assumed US$0.025. Modelled. | It cannot approve. Direct send tools are denied; other live tools are not yet gated. | Built; not verified live and not shown today. |
| Voice and avatar | A realtime model through Azure Voice Live. Actions go through the same policy. | Assumed session and avatar minutes, plus a daily avatar rate. Modelled. | Every tool call is audited and shown in the rail. | Short in the typed test; not yet heard spoken. Starts only when a person starts it. |
| Teams call | Realtime audio with no tools. Instructed to state only its brief. | Assumed 4 min at US$0.08 a call; none counted in these figures. | It cannot decide, approve or look anything up. | Connected live on 22 Nov. What was said is not on record. |

In every row, the model cannot record an approval.
- Time window: 9:10–9:55 (45 s)

- Transition into this slide: Fade

**Speaker notes**

[9:10–9:55 · 45 s]
So where is AI used, and where is it not? Four surfaces. The Flux shift: no model at all, rules and typed tools, zero tokens, by construction. Chat in Teams: a model in the same governed loop and tool policy. It cannot approve, and the direct send tools for message, email and calendar are denied. It is built, but not verified live and not shown today. Voice and avatar: a realtime model through Azure Voice Live, with actions going through the same policy, and every tool call audited. And the Teams call: realtime audio with no tools, instructed to state only its brief. In every row, the model cannot record an approval.
[Honest limits: other live tools, such as placing a call, creating a Word or Planner item, or running the workday, which can email the digest, send a gate card and place the approval call when channels are configured, are not yet behind an approval gate; that is deferred work in CLONE.md. On voice, 22 tools go through the governed dispatcher and 8 read-only lookups run directly, and only typed replies were measured; no spoken or avatar session has been run live. The Teams-call rule is an instruction tested with a scripted client; what was said on the live call, on 22 November, is not on record.]

## Slide 13: A real exchange: short answers, audited tools.

*Voice · a real exchange · ~9:55–11:10*

A real exchange: typed through the voice proxy to the real Voice Live service (the path the D-ID avatar page uses), captured 2026-11-23T09:02:43Z, build 361c239. Not spoken.
- Greeting: I’m Catalyst, the Study Supervisor for Zennevalle; you can ask about a site, a gate, or the digest, or say help.
- **You:** Who owns the next gate?
  - **Catalyst:** The next gate is the BE zero one document clarification. It belongs to the Site Lead, Elise Claes, and is due in about twenty four hours. That is from the Gates screen and open site cases, and it is synthetic demo data. Do you want the other owners too?
  - Tools: listHitlApprovalRequests, listOpenSiteCases · 4.3 s
- **You:** Run the pressure shift at BE-01 and tell me what happened.
  - **Catalyst:** The shift placed one remote review and left four actions waiting on people. Nothing was approved or sent. That is from the Flux shift receipt, and it is synthetic demo data. Do you want the owners and deadlines now?
  - Tools: runSiteShift · 2.5 s
- **You:** What's the status of start-up at BE-01?
  - **Catalyst:** Start-up is held on the delegation log at B E zero one. The Site Lead needs to clarify it; everything else is on file. That is from the site status screen, and it is synthetic demo data. Want me to tee up the clarification draft?
  - Tools: getSiteStatus · 2.7 s
- **You:** Say that shorter.
  - **Catalyst:** B E zero one start-up is on hold for the delegation log. Site Lead Elise Claes must clarify. That is from the site status screen, synthetic demo data. Do you want me to stage the draft?
  - Tools: none · 1.5 s
- OVERSIGHT: the rail lists each call with its connector, time, call id and an Audited badge.
- Time window: 9:55–11:10 (75 s)

- Picture: `shots/demo/voice-rail.png` (object `screenshot-voice-rail`). Alt text: Voice, the tool-call rail: each tool call the avatar made in the conversation, newest first, with its connector (the study domain pack or Flux), whether it was simulated or in-process, how long it took, its call id and an Audited badge, and the key that says dashed means simulated and solid means in-process or live.
- Transition into this slide: Fade

**Speaker notes**

[9:55–11:10 · 75 s]
[Live path: Voice, Open avatar here, choose the D-ID humanoid, press Start Avatar. If the browser asks for the microphone, allow it. If you skip it, the avatar starts without the microphone after about 5 seconds, labelled "no microphone": then type the lines, or click the quick prompts "Who owns the next gate?" and "Run BE-01 pressure shift" (they send a slightly longer version). Wait for the one-line welcome before you speak, then pause for each answer. Live, ask only the first two and skip the gist lines: a spoken answer takes about 15 to 20 seconds (estimated from the reply length, not timed live), so this slide runs about ten seconds long; if you are behind, cut the sentence about the rail.]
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
[The exchange on this slide was typed, not spoken, on 23 November. The first thing the avatar says is one welcome sentence, roughly: "I'm Catalyst, the Study Supervisor for Zennevalle; you can ask about a site, a gate, or the digest, or say help." Replies are generated, so a live answer will differ in wording from the slide: keep to your own question and read what it says. "B E zero one" is spelled out for speech. The first answer names two sources, which is looser than the one-source-per-statement rule; say so if asked. It picks the nearest clock, while the Gates screen sorts level three first. If the avatar does not start, say your lines aloud over this slide and give the gist lines. No spoken avatar session has been run live yet.]

## Slide 14: What is real, simulated or missing.

*Voice · real, simulated, missing · ~11:10–11:40*

- On screen: The IQ layers: what is real, simulated or missing.
- Time window: 11:10–11:40 (30 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Work IQ is not configured here. Answers come from the synthetic domain pack.
2. **AI** (box 2): Foundry IQ and Fabric IQ are simulated, and labelled as simulated.
3. **OVERSIGHT** (box 3): The Study IQ briefing is built so each statement names one source.
4. **AI** (box 4): Voice Live and the speech avatar are configured; neither listens until started.
- CONSIDER: Below this crop, Teams calling reads Not configured in this local build. It is wired on the deployed host, and a live call connected on 22 Nov.

- Picture: `shots/demo/voice-iq.png` (object `screenshot-voice-iq`). Alt text: Voice, what is real, simulated or missing: each connector with its state and what that means: Work IQ not configured, Foundry IQ and Fabric IQ simulated from the synthetic domain pack, the Microsoft IQ briefing simulated with each statement naming one source, Voice Live and the speech avatar configured.
- Transition into this slide: Fade

**Speaker notes**

[11:10–11:40 · 30 s]
[Live path: Voice, scroll to What is real, simulated or missing.]
What is real, what is simulated and what is missing? We will not blur it. Work IQ answers from the synthetic domain pack, whether or not its live path is configured. Foundry IQ and Fabric IQ are simulated, and labelled as simulated. The Study IQ briefing combines them, and is built so that each statement names one source. Voice Live and the speech avatar are configured. We would rather show you a gap than hide one.
[Teams calling is below this crop: it reads Not configured in this local build. On the deployed host, read on 23 November, this screen says: Teams calling Ready (every prerequisite in place; no call was placed); Work IQ Configured (a live Microsoft 365 path exists, but the tool the avatar calls is still simulated); Foundry IQ project configured (tool still synthetic); Fabric or Power BI not configured; Voice Live configured; the Azure speech avatar can render. A live call connected on 22 November.]

## Slide 15: Oversight: the calls, recorded in order.

*Mind · the flight recorder · ~11:40–12:40*

- On screen: Mind: the avatar’s tool calls and the Flux shift, in one flight recorder.
- Time window: 11:40–12:40 (60 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): The avatar's conversation is a run in the same recorder, with its own id.
2. **AI** (box 2): Each tool call: its connector, "in-process", a call id and the time taken.
3. **OVERSIGHT** (box 3): BE-01 shift: 5 tool calls, 4 human gates, waiting for four named people.
4. **CONSIDER**: The filter says what it hides: "9 steps of this run are hidden by the filters".

- Picture: `shots/demo/mind.png` (object `screenshot-mind`). Alt text: Mind, the flight recorder filtered to BE-01 and read as a narrative: a Voice conversation run in which the avatar called the three tools that match the filter (each with its connector and call id), and the Flux shift at BE-01 with its ordered events and the four human gates it raised, with the named people who own them.
- Transition into this slide: Fade

**Speaker notes**

[11:40–12:40 · 60 s]
[Live path: Mind, search BE-01.]
This is Mind, the flight recorder, and it answers: what exactly happened, and in what order? The same events three ways: narrative, waterfall and raw. Here it is filtered to BE-01. The first run is the voice conversation. The avatar called listOpenSiteCases, runSiteShift and getSiteStatus, each through its connector, each with a call id and the time it took. The filter also tells you what it hides: nine steps of this run are hidden by the filters. Below it, the site shift at BE-01: five tool calls, four human gates raised, waiting for Elise Claes, Hannelore Maes, Lena Vermeulen and Robbe Janssens. So when someone asks where a number came from, the answer is a call id and a connector, not a recollection. The voice path and Flux write to one event stream, which in this build is a flight recorder, not an audit store.
[In this local build the events are held in server memory, the last thousand, and in the log. Application Insights is not configured and Purview audit is on standby. Say so if asked about retention. A fresh deployed host's Overview read "No tool calls yet" (23 November), so Mind fills as you run the demo (the shift on slide 3 and the avatar on slide 13 come first), and the counts will differ from this capture's five tool calls and four gates.]

## Slide 16: The project scores itself, honestly.

*Mind · capability controls · ~12:40–13:12*

- On screen: Capability controls: the project scoring itself, honestly.
- Time window: 12:40–13:12 (32 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Self-described, not an audit: Implemented, Mapped, Needs production hardening.
2. **OVERSIGHT** (box 2): No decision is simulated. The model cannot record or route an approval.
3. **AI** (box 3): Provenance: a missing signal is a hold, and sources are never blended.
4. **CONSIDER** (box 4): Responsible AI and regulation: a design posture, not certified compliance.

- Picture: `shots/demo/controls.png` (object `screenshot-controls`). Alt text: Mind, Capability controls: the capability control matrix with each capability, what Catalyst does, the control around it, a status (Implemented, Mapped or Needs production hardening) and where to look, read as the project describing itself, not as an audit result.
- Transition into this slide: Fade

**Speaker notes**

[12:40–13:12 · 32 s]
[Live path: Mind, Capability controls.]
The same panel holds the capability control matrix: the project scoring itself. Read the banner: this is self-described, not an audit result. Human-in-the-loop governance is Implemented: no decision is simulated, and the model cannot record or route an approval. Provenance is Implemented: a missing signal is a hold, and sources are never blended. Responsible AI and regulation says Needs production hardening: a design posture for ICH E6, the EU AI Act and GDPR, not certified compliance.

## Slide 17: Six things it never does without a person.

*Profile · ~13:12–13:42*

- On screen: Profile: what it is, what it may do alone, where it stops.
- Time window: 13:12–13:42 (30 s)
- Callouts, each tagged with its lens:
1. **CONSIDER** (box 1): Starts when a person starts it. The scheduler is off.
2. **OVERSIGHT** (box 2): Six hard stops, in writing. Without a recorded human decision, none is crossed.
3. **OVERSIGHT** (box 3): 7 gates in the catalogue: 3 need L3 sign-off, 4 are L2.
4. **AI** (box 4): 1 of 9 agents acts alone: reversible internal scheduling only.
5. **CONSIDER** (box 5): Readiness: 2 of 11 checks ready. The gaps are listed, not hidden.

- Picture: `shots/demo/profile.png` (object `screenshot-profile`). Alt text: Profile: Catalyst’s job description and reporting line, the It stops here list of things it never does without a recorded human decision, and tiles for human gates (7), agents that act alone (1 of 9) and readiness (2 of 11 checks).
- Transition into this slide: Fade

**Speaker notes**

[13:12–13:42 · 30 s]
[Live path: Profile.]
Profile is the job description in plain words, and especially where it stops. Catalyst starts only when a person starts it. Without a recorded human decision it never contacts a participant, writes to EDC, transmits to CTIS, approves or signs, activates a site, or treats a missing signal as good news. Seven gates in the catalogue. One agent of nine acts alone, for reversible internal scheduling. Readiness: two of eleven checks, gaps listed.

## Slide 18: Six gates. Four people on the hook.

*Network · the Starfield · ~13:42–14:10*

- On screen: Network: the Starfield. Portraits are AI-generated illustrations.
- Time window: 13:42–14:10 (28 s)
- Callouts, each tagged with its lens:
1. **OVERSIGHT** (box 1): Four people hold the open gates, each with a clock: 24 h, 24 h, 2 days, 3 days.
2. **CONSIDER** (box 2): A pink ring with a lock marks an open gate. The portraits are AI-generated.
3. **CONSIDER**: "View as list" gives the same map as plain text.

- Picture: `shots/demo/network.png` (object `screenshot-network`). Alt text: Network, the Starfield: people as illustrative AI-generated portraits around Catalyst, with agents, gates, studies and sites as marks; a pink ring with a lock marks a person who owns a human gate with a request open; the list on the left shows who is waiting on a decision.
- Transition into this slide: Fade

**Speaker notes**

[13:42–14:10 · 28 s]
[Live path: Network.]
Network is the Starfield: the people, agents, gates, studies and sites around Catalyst. Who is waiting on a decision: four people, holding the six open requests, each with a clock. Elise Claes and Lena Vermeulen have a day, Hannelore Maes two days, Robbe Janssens three. A pink ring with a lock marks an open gate. The portraits are AI-generated, and View as list gives the same map as plain text.
[Network rounds a clock up: Robbe Janssens shows 3 days where Gates shows 2 d 23 h.]

## Slide 19: Switch the lens: the sponsor's view.

*Operations lens · ~14:10–14:30*

- **CONSIDER** (ops-portfolio): Index 88 vs a target of 70, "not achieved". All synthetic.
- **OVERSIGHT** (ops-regulatory): 3 CTIS items due in 14 days. EU median 101 days (Sourced).
- **CONSIDER** (ops-systems): 0 of 13 systems live. Every connector is a fixture today.
- **OVERSIGHT** (ops-people): 7 of 7 catalogue gates have a named owner; 4 people wait.
- Time window: 14:10–14:30 (20 s)

- Picture: `shots/demo/ops-portfolio.png` (object `screenshot-ops-portfolio`). Alt text: Portfolio: the case KPI furthest from its target drawn from baseline to target, three more case KPIs and studies by health, with every current value synthetic and every target not achieved.
- Picture: `shots/demo/ops-regulatory.png` (object `screenshot-ops-regulatory`). Alt text: Regulatory: CTIS items due in 14 days, clocks paused by an RFI, items awaiting sponsor sign-off, the sourced EU median and the ICH E6(R3) Annex 2 countdown.
- Picture: `shots/demo/ops-systems.png` (object `screenshot-ops-systems`). Alt text: Systems: zero of 13 systems live, 13 systems in the landscape, 34 data objects named; every connector is a fixture and nothing reads a live sponsor system.
- Picture: `shots/demo/ops-people.png` (object `screenshot-ops-people`). Alt text: People: the gates that have a named owner and an escalation contact (7 of 7), the number of people, who can approve, and who is waiting on a decision, above the directory.
- Transition into this slide: Fade

**Speaker notes**

[14:10–14:30 · 20 s]
[Live path: switch the lens to Operations; Portfolio, Regulatory, Systems, People. If you are running late, cut this slide first.]
Switch the lens for the sponsor's view. Portfolio: index eighty-eight against a target of seventy, synthetic. Regulatory: three CTIS items due in fourteen days; the EU median is Sourced. Systems: zero of thirteen live; every connector is a fixture. People: seven of seven gates have a named owner.
[The Regulatory "in N days" labels count from the synthetic demo date, 20 November 2026, not from today. "Awaiting sponsor sign-off" counts calendar entries, so it can differ from the requests in Gates.]

## Slide 20: Prepared by Catalyst. Decided by people.

*Close · ~14:30–15:00*

- **AI**: 0 model calls in a Flux shift. Models appear only in chat and voice, under one tool policy. None can record an approval.
- **COST**: US$244 a month to run, modelled. Value US$765 at 60% confidence: 3.13×. A projection from assumptions, never a bill.
- **OVERSIGHT**: 6 decisions waiting on people. Each has an owner, a clock and an escalation. Nothing is decided for you.
- **CONSIDER**: 0 of 13 systems live today. Fixtures, targets and gaps are labelled, so a 90-day shadow pilot can measure them.
- Next: a 90-day shadow pilot, named gate owners, an agreed baseline.
- Time window: 14:30–15:00 (30 s)

- Transition into this slide: Fade

**Speaker notes**

[14:30–15:00 · 30 s]
So what did you see? AI: no model in the shift, and models only in chat and voice, under one tool policy. Cost: about two hundred forty-four dollars a month, modelled, never billed. Oversight: six decisions waiting, each with an owner and a clock, none decided by a model. And what to consider: fixtures, targets and gaps are labelled, so a pilot can measure them. Prepared by Catalyst. Decided by people.
