'use strict';
// Captures the Catalyst Mission Control screens, and one real spoken-style exchange, for the demo back-up deck (deck\demo-slides.js).
//
//   node deck\capture-demo.js                 seed the server, run the voice exchange, capture every shot
//   node deck\capture-demo.js --only gates-card,cost    just those shots (a shot that continues another follows it)
//   node deck\capture-demo.js --no-seed --no-voice      keep the server's current activity
//   node deck\capture-demo.js --debug         also write shots/demo/debug/<id>.png: the picture with its numbered highlight boxes
//   node deck\capture-demo.js --list          print the shot ids
//
// It needs what capture-ui.js needs: a built Catalyst checkout (CATALYST_DECK_WORKTREE, default the Catalyst-Integrate checkout) running as a
// DEVELOPMENT server (it fakes the signed-in person, so no real person or token is ever on screen), started fresh and from an empty
// working directory so no earlier state shows. Give it the Voice Live settings (VOICELIVE_ENDPOINT and the rest) and az login, or run with
// --no-voice:
//
//   $env:NODE_ENV='development'; $env:PORT='4470'; $env:MORGAN_COST_AZURE_QUERY='off'; $env:AUTONOMOUS_WORKDAY_ENABLED='false'
//   cd <an empty folder>; node <worktree>\scripts\start-production.cjs
//
// If that server is also given the worker plane (FLUX_WORKER_GATEWAY_URL and FLUX_WORKER_GATEWAY_AUDIENCE, with az login holding Catalyst.Dispatch),
// the Flux "Start shift" and the avatar's shift run REAL short-lived specialist workers on the Diamond plane (synthetic data in real Azure services):
// each live shift takes one to two minutes and costs about 1.7 cents, priced from measured tokens. The script waits for them.
//
// What it does, in order: seeds one deterministic Flux shift for BE-01 (nothing is decided); presses Flux "Start shift" for BE-01 (a live shift:
// every screen after it shows measured worker usage); asks Catalyst four questions through the voice proxy (a text session against the real Voice
// Live service, the same path the avatar pages use; the second starts a live BE-01 shift, as the avatar can, and the last asks how it went once
// the shift has finished); then drives Chrome through the hash routes at 1440x900 and writes each picture, cropped to the content area (right of
// the navigation, below the top bar), into shots/demo with a Markdown text equivalent. Each shot lists its highlight boxes: the rectangles are read
// from the page (not drawn by eye) and stored as fractions of the cropped picture, so the deck draws them as native shapes. Each shot also keeps the
// text that is visible in the picture, so the deck can check that every number it quotes is on the screen.
//
// Rules the script enforces: it only reads and navigates. A click on anything that could record a decision, send a card or place a call is
// refused. Three clicks are deliberate: Flux "Start shift" (a real shift; it comes first because every screen after it should show what it counted),
// the Gates "Preview the Teams card" button (a read-only preview: it sends nothing) and the Impact "Show how the figure is built" unfold.
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const at = argv.indexOf(`--${name}`); return at >= 0 && argv[at + 1] && !argv[at + 1].startsWith('--') ? argv[at + 1] : fallback; };
const flag = (name) => argv.includes(`--${name}`);

const BASE = opt('base', process.env.BASE || 'http://localhost:4470');
const WORKTREE = process.env.CATALYST_DECK_WORKTREE || path.resolve(__dirname, '..', '..', 'Catalyst-Integrate');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = opt('out', path.join(__dirname, 'shots', 'demo'));
const VIEW = { width: 1440, height: 900 };
const NOTE = 'Synthetic demonstration data. People and portraits are fictional and illustrative.';

const FORBIDDEN = /approve|decline|cancel request|send|call|submit|sign|confirm/i;
const CONTENT = { left: 232, width: 1208 }; // right of the navigation
const crop = (top, height) => ({ left: CONTENT.left, top, width: CONTENT.width, height });
const BODY = crop(56, 700); // below the top bar
const RC = 'article.flux-wk[data-capability="recruitment.review"]'; // the recruitment specialist's worker card on the Flux screen

// ---------------------------------------------------------------- the shots
// id, route, alt (what the picture shows), caption, crop, marks (name -> where on the page; see locateInPage()), and how to get the page into state.
// `scrollTo` puts the first element starting with that text 62px below the top of the window; `scrollY` is an absolute scroll.
// The order is the capture order. Flux comes first: its Start shift is a live shift, and every screen after it (Overview, Cost, the voice exchange,
// Gates, Mind) should show what that shift counted. `afterVoice` marks the first shot taken after the voice exchange, so Mind can show the avatar's
// tool calls beside the Flux shifts. `continue` shots reuse the page of the shot before them.
const SHOTS = [
  { id: 'flux-run', route: 'catalyst/flux', viewport: { width: 1440, height: 1000 }, crop: crop(140, 800),
    prepare: async (page, h) => { await h.click(page, 'Start shift'); await page.waitForFunction(() => /finished: \d+ checkpoints/.test(document.body.innerText), null, { timeout: 300000 }); await page.waitForTimeout(2500); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(600); },
    alt: 'Flux after a real Start shift for BE-01 under pressure, run with live specialist workers: the site and scenario choice, the statement that the Flux engine makes 0 model calls and that each specialist with something to check also runs as a real short-lived worker, the line reporting the finished shift with how many workers delivered and their measured model calls, tokens and priced dollars, and the Worker plane card (gateway, queue, job, model).',
    caption: 'Flux: Start shift. The engine makes 0 model calls; the specialists run as real workers.',
    marks: { start: { find: 'Start shift', tag: 'button' }, rule: { find: 'A shift is one run for one site' }, done: { re: '^Shift \\w+ finished' }, plane: { find: 'Reachable: the gateway answered', up: 0 } } },
  { id: 'flux-lifecycle', continue: true, viewport: { width: 1440, height: 1000 }, crop: crop(56, 700),
    prepare: async (page, h) => { await h.scrollTo(page, 'Shift lifecycle', 62); },
    alt: 'Flux, the shift lifecycle: the Flux engine strip (deterministic, 0 model calls, deciding nothing for a person) beside the specialists strip (their measured calls, tokens and priced dollars), then one lane per piece of work: a tool, service or temporary specialist that opened, read one source, was released, and carries its live worker line (tokens, seconds, priced dollars and the live check) and who the result is waiting on.',
    caption: 'Flux: each lane opens for one task, a live worker checks it, then it is released.',
    marks: { core: { find: 'Flux engine', up: 1 }, specialist: { find: 'Temporary specialist', exact: true, up: 0 }, live: { find: 'Live worker: finished', nth: 0, up: 2 },
      outcome: { union: [{ find: 'Released', nth: 1, up: 1 }, { find: 'Waiting for Hannelore Maes', up: 1 }] } } },
  { id: 'flux-receipt', continue: true, viewport: { width: 1440, height: 1000 }, crop: crop(56, 700),
    prepare: async (page, h) => {
      await h.scrollTo(page, 'Work item', 112, 'th');
      // Every row of the board, whole: the crop is cut to the table, so the fifth row is never half drawn.
      const bottom = await page.evaluate(() => { const th = [...document.querySelectorAll('th')].find((el) => el.textContent.trim().startsWith('Work item')); const table = th && th.closest('table'); if (!table) throw new Error('no receipt board table'); return table.getBoundingClientRect().bottom; });
      SHOTS.find((s) => s.id === 'flux-receipt').crop = crop(56, Math.min(Math.max(Math.round(bottom) - 56 + 12, 600), 944));
    },
    alt: 'The Flux receipt board for the BE-01 shift: five work items with their level, state, owner, Flux\u2019s finding, the live check beside it and the source records behind each: the missing delegation log, the aggregate recruitment shortfall briefing, the reversible remote-review task, the data query clarification and the CTIS amendment cover checklist.',
    caption: 'The receipt board: what Flux found, what the live check says, and who decides.',
    marks: { state: { column: 'State' }, owner: { column: 'Owner' }, finding: { column: 'Flux' }, live: { column: 'Live check' }, sources: { column: 'Sources' } } },
  { id: 'flux-workers', continue: true, viewport: { width: 1440, height: 1000 }, crop: crop(56, 680),
    prepare: async (page) => {
      // The recruitment specialist's card, whole: its height follows what the worker wrote (findings, evidence), so the crop is cut to fit it.
      const height = await page.evaluate(() => { const el = document.querySelector('article.flux-wk[data-capability="recruitment.review"]'); if (!el) throw new Error('no worker card for recruitment.review'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); return el.getBoundingClientRect().height; });
      await page.waitForTimeout(600);
      SHOTS.find((s) => s.id === 'flux-workers').crop = crop(56, Math.min(Math.round(height) + 28, 900));
    },
    alt: 'Flux, one specialist worker\u2019s card, the recruitment review: Flux\u2019s note (deterministic, from the synthetic fixture) beside the live check the worker made against the stand-in systems, with its verdict on Flux\u2019s note, the evidence references it really read, the draft it wrote for a named person (not sent) and the execution that ran it, with its queue time, tokens, model calls, seconds and priced dollars.',
    caption: 'Flux: one worker\u2019s work: a verdict, the evidence it read, a draft that is not sent.',
    marks: { pills: { css: `${RC} .flux-wk-pills`, pad: 4 }, note: { union: [{ css: `${RC} .flux-wk-side[data-side="flux"] .flux-wk-statement` }, { css: `${RC} .flux-wk-side[data-side="flux"] .flux-wk-fine` }], pad: 4 },
      live: { union: [{ css: `${RC} .flux-wk-side[data-side="live"] .flux-wk-statement` }, { css: `${RC} .flux-wk-side[data-side="live"] .flux-wk-verdict` }], pad: 4 },
      evidence: { css: `${RC} .flux-refs`, pad: 4 }, draft: { css: `${RC} .flux-draft`, pad: 4 }, run: { css: `${RC} .flux-wk-metrics`, pad: 4 } } },
  { id: 'overview', route: 'catalyst/overview', crop: crop(56, 800),
    alt: 'Catalyst Overview: the headline strip (studies, sites, Flux shifts, gates, evidence), the Waiting on you hero with the decisions waiting and the three most urgent as rows with portraits, tiles for work in flight, weekly cost and modelled value, the engine tile (0 model calls, with the specialist workers\u2019 measured calls, tokens and priced dollars counted apart) and the Live systems row: how many of the 13 systems are live stand-ins.',
    caption: 'Overview: what is waiting on a person comes first.',
    marks: { hero: { find: 'Waiting on you', closest: '.ov-cell', trim: { bottom: 75 } }, foot: { find: 'Catalyst prepared each one', closest: '.ov-hero-foot' },
      cost: { find: 'What it costs per week', closest: '.ov-cell' }, engine: { find: 'The engine', closest: '.ov-cell' }, live: { find: 'Live systems', up: 2 },
      badges: { union: [{ find: 'Synthetic', minTop: 100, maxTop: 150, up: 1 }, { find: 'Estimated', minTop: 100, maxTop: 150, up: 1 }, { find: 'Measured', minTop: 100, maxTop: 150, up: 1 }] } } },
  { id: 'cost', route: 'catalyst/cost', crop: crop(56, 600),
    alt: 'Cost: a banner saying Azure billing was not queried and nothing on the page is a bill; cost to run per month with what it is made of; modelled value per month; benefit-to-cost; run rate per week; cost per completed task; all marked Estimated.',
    caption: 'Cost: every figure is modelled from counted usage and a rate card.',
    marks: { banner: { find: 'Azure billing not queried', closest: '.state-banner' }, run: { find: 'Cost to run, per month', closest: 'cat-kpi', trim: { bottom: 139 } }, mix: { find: 'What it is made of', closest: '.cost-hero-mix' },
      value: { find: 'Modelled value per month', closest: 'cat-kpi' } } },
  { id: 'cost-workers', continue: true, crop: crop(56, 790),
    prepare: async (page, h) => { await h.scrollTo(page, 'Specialist workers', 62, 'h2'); },
    alt: 'Cost, Specialist workers: tokens and seconds measured on the worker plane and priced at list rates, not billed, for the last 24 hours, the last 7 days and per shift that needed specialists (tokens, model calls, worker time, the queue time to start from zero), and below them the always-on comparison, marked modelled, not measured.',
    caption: 'Cost: what the specialists use, measured, then priced; the always-on comparison is modelled.',
    marks: { period: { find: 'Last 24 hours', up: 2 }, shift: { find: 'Per shift that needed specialists', up: 2 }, queue: { find: 'Queue to start', nth: 0, up: 2 }, compare: { find: 'The always-on comparison', up: 2 } } },
  { id: 'impact', route: 'catalyst/impact', prepare: async (page, h) => { await h.click(page, 'Show how the figure is built'); await page.waitForTimeout(1500); }, crop: crop(56, 700),
    alt: 'Impact with its figure unfolded: gross preparation value, the confidence haircut, the modelled value, the cost to run and the modelled net for the month, each drawn hatched because it is an estimate, with what the monthly cost is made of below.',
    caption: 'Impact: one click unfolds the figure into how it is built.',
    marks: { hero: { rect: { x: 264, y: 158, w: 1143, h: 165 } }, gross: { find: 'Gross preparation value', up: 2 }, haircut: { find: 'Confidence haircut', up: 2 }, run: { find: 'Cost to run', exact: true, up: 2 }, net: { find: 'Modelled net for the month', up: 2 } } },
  { id: 'impact-orbs', route: 'catalyst/impact', prepare: async (page, h) => { await h.scrollTo(page, 'Where the value comes from', 62, 'h2'); }, crop: crop(56, 760),
    alt: 'Impact, Where the value comes from: each orb is a use case, sized by its modelled value and grouped by domain; hatched orbs support other use cases and claim no value; a click on an orb opens its formula, evidence and owners.',
    caption: 'Impact: each orb is a use case, sized by modelled value.',
    marks: { site: { css: '[data-id="site-ops"]', pad: 2 }, reg: { css: '[data-id="regulatory"]', pad: 2 }, over: { css: '[data-id="oversight"]', pad: 2 } } },
  { id: 'gates-card', route: 'catalyst/gates', afterVoice: true, scrollTo: ['Waiting, most urgent first', 62], crop: crop(56, 720),
    alt: 'Gates: the inbox of requests waiting on a person, most urgent first, each saying a specialist draft is attached with its live-check verdict; and the open decision card for the CTIS sponsor sign-off at BE-01: what Catalyst proposes, the specialist\u2019s draft beside it (marked not sent, with the live-check verdict), the clock, the named owner of record and the escalation contact with portraits, and what happens if nobody acts.',
    caption: 'Gates: proposal, the specialist\u2019s draft, clock, owner, escalation, and what happens if nobody acts.',
    marks: { inbox: { find: 'Waiting, most urgent first', up: 2 }, proposal: { union: [{ find: 'What Catalyst proposes' }, { find: 'Prepared by' }] }, draft: { css: '.gx-draft', clip: true }, clock: { find: 'The clock', closest: 'section.gx-sec' },
      who: { find: 'Who decides', closest: 'section' }, nobody: { find: 'If nobody acts', closest: 'section' } } },
  { id: 'gates-teams', route: 'catalyst/gates', crop: crop(56, 760),
    prepare: async (page, h) => { await page.evaluate(() => window.scrollTo(0, 440)); await page.waitForTimeout(500); await h.click(page, 'Preview the Teams card'); await page.waitForTimeout(2000);
      await h.scrollTo(page, 'Preview of the card Teams receives', 62); },
    alt: 'Gates, Preview the Teams card: the card an approver would receive in Teams, labelled Preview, not sent: a Catalyst Level 3 gate with the request, its level and status, the study and site, the recipient and executive sponsor, the specialist\u2019s draft (not sent) with the live-check line and what the worker measurably used, then, below this picture, a notes box and the decision actions. Nothing is sent by the preview.',
    caption: 'The Teams card, as a preview: nothing is sent.',
    marks: { chip: { find: 'Preview, not sent', up: 1 }, facts: { union: [{ find: 'Level/status', up: 1 }, { find: 'Tool path', up: 1 }] }, draft: { union: [{ find: 'Specialist draft (not sent):' }, { re: 'Drafted by .*measured' }] } } },
  { id: 'work', route: 'catalyst/work', scrollY: 195, crop: crop(56, 700),
    alt: 'Work: Catalyst\u2019s next best action chosen from the board, four summary tiles (waiting on a person, nearest gate clock, held, running now) and the board of cards in five lanes mirroring the Flux shift state, with owners and portraits. Decisions are made in Gates, never here.',
    caption: 'Work: the board mirrors Flux. Decisions are made in Gates.',
    marks: { lead: { find: 'Prepare the ZV-ONC121-201', closest: 'section.wk-lead' }, tiles: { find: 'Waiting on a person', closest: '.wk-ribbon' }, lanes: { union: [{ find: 'Queued', up: 1 }, { find: 'Done', up: 1 }] } } },
  { id: 'mind', route: 'catalyst/mind', prepare: async (page, h) => { await page.getByLabel('Search recorded events').first().fill('BE-01'); await page.waitForTimeout(1500); await h.scrollTo(page, 'Flight recorder', 62, 'h2'); },
    crop: crop(56, 770),
    alt: 'Mind, the flight recorder filtered to BE-01 and read as a narrative: a Voice conversation run in which the avatar called its tools (each with its connector and call id, the one that started the shift returning in milliseconds), and the Flux shift at BE-01 with its ordered events, its specialist workers and the four human gates it raised, with the named people who own them.',
    caption: 'Mind: the avatar\u2019s tool calls and the Flux shift, in one flight recorder.',
    marks: { voice: { find: 'Voice conversation', closest: 'header.mind-run-head' }, calls: { union: [{ find: 'The avatar called', nth: 0, up: 1 }, { find: 'The avatar called', nth: -1, up: 1 }] }, flux: { find: 'Site shift at BE-01', closest: 'header.mind-run-head' } } },
  { id: 'controls', route: 'catalyst/mind/controls', prepare: async (page, h) => { await h.scrollTo(page, 'Capability control matrix', 62); }, crop: crop(56, 770),
    alt: 'Mind, Capability controls: the capability control matrix with each capability, what Catalyst does, the control around it, a status (Implemented, Mapped or Needs production hardening) and where to look, read as the project describing itself, not as an audit result.',
    caption: 'Capability controls: the project scoring itself, honestly.',
    marks: { legend: { union: [{ find: 'Implemented', maxTop: 200, up: 1 }, { find: 'Mapped', maxTop: 200, up: 1 }, { find: 'Needs production hardening', maxTop: 200, up: 1 }] },
      hitl: { find: 'Human-in-the-loop governance', closest: 'tr, [role=row]' }, prov: { find: 'Data, grounding and provenance', closest: 'tr, [role=row]' }, rai: { find: 'Responsible AI and regulation', closest: 'tr, [role=row]' } } },
  { id: 'voice', route: 'catalyst/voice', crop: crop(56, 720),
    alt: 'Voice: counters for tool calls from voice, simulated and failed calls and voice sessions; the avatar tile (Azure speech avatar or D-ID humanoid), which opens only on a click; and the rail listing each tool call from the voice conversation with its connector, whether it was simulated or in-process, its call id and an Audited badge.',
    caption: 'Voice: the avatar, and every tool call it makes, in the rail.',
    marks: { counters: { find: 'Tool calls from voice', closest: '.unfold' }, avatar: { find: 'Avatar', closest: '.voice-dock', child: 0, clip: true }, rail: { find: 'Avatar', closest: '.voice-dock', child: 1, clip: true } } },
  // The rail alone, from the top of its card, so the slide can set it beside the real exchange.
  { id: 'voice-rail', route: 'catalyst/voice', prepare: async (page, h) => { await h.scrollTo(page, 'Avatar', 80, 'h2'); }, crop: { left: 832, top: 56, width: 608, height: 700 },
    alt: 'Voice, the tool-call rail: each tool call the avatar made in the conversation, newest first, with its connector (the study domain pack or Flux), whether it was simulated or in-process, how long it took, its call id and an Audited badge, and the key that says dashed means simulated and solid means in-process or live.',
    caption: 'The rail: each call, its connector, its call id, Audited.',
    marks: { key: { find: 'Dashed', up: 1 }, rows: { union: [{ find: 'getSiteStatus', up: 3 }, { find: 'listHitlApprovalRequests', up: 3 }], pad: 6 } } },
  { id: 'voice-iq', route: 'catalyst/voice', prepare: async (page, h) => { await h.scrollTo(page, 'What is real, simulated or missing', 62, 'h2'); }, crop: crop(56, 525),
    alt: 'Voice, what is real, simulated or missing: each connector with its state and what that means: Work IQ not configured, Foundry IQ and Fabric IQ simulated from the synthetic domain pack, the Microsoft IQ briefing simulated with each statement naming one source, Voice Live and the speech avatar configured.',
    caption: 'The IQ layers: what is real, simulated or missing.',
    marks: { workiq: { find: 'Work IQ: Agent 365', up: 2 }, iq: { union: [{ find: 'Foundry IQ: knowledge', up: 2 }, { find: 'Fabric IQ: study data', up: 2 }] }, briefing: { find: 'Microsoft IQ: Study IQ', up: 2 },
      live: { union: [{ find: 'Voice Live: the spoken', up: 2 }, { find: 'Speech avatar: the talking', up: 2 }] } } },
  { id: 'network', route: 'catalyst/network', motion: true, prepare: async (page) => { await page.waitForTimeout(4500); }, crop: crop(56, 640),
    alt: 'Network, the Starfield: people as illustrative AI-generated portraits around Catalyst, with agents, gates, studies and sites as marks; a pink ring with a lock marks a person who owns a human gate with a request open; the list on the left shows who is waiting on a decision.',
    caption: 'Network: the Starfield. Portraits are AI-generated illustrations.',
    marks: { waiting: { find: 'Waiting on a decision', up: 3 }, star: { find: 'Everyone around Catalyst', closest: '.nw-stage', clip: true } } },
  { id: 'profile', route: 'catalyst/profile', crop: crop(56, 750),
    alt: 'Profile: Catalyst\u2019s job description and reporting line, the It stops here list of things it never does without a recorded human decision, and tiles for human gates (7), agents that act alone (1 of 9) and readiness (2 of 11 checks).',
    caption: 'Profile: what it is, what it may do alone, where it stops.',
    marks: { mode: { find: 'Starts when a person starts it', up: 2 }, stops: { find: 'It stops here', closest: 'section.pf-stops' }, gates: { find: 'Human gates', closest: '.unfold' }, alone: { find: 'Agents that act alone', closest: '.unfold' }, ready: { find: 'Readiness', closest: '.unfold' } } },
  // Tiles for the Operations mosaic: the top of each screen, cut to the content area, with no highlights.
  { id: 'ops-portfolio', route: 'operations/portfolio', crop: crop(56, 466),
    alt: 'Portfolio: the case KPI furthest from its target drawn from baseline to target, three more case KPIs and studies by health, with every current value synthetic and every target not achieved.', caption: 'Portfolio', marks: {} },
  { id: 'ops-regulatory', route: 'operations/regulatory', crop: crop(56, 466),
    alt: 'Regulatory: CTIS items due in 14 days, clocks paused by an RFI, items awaiting sponsor sign-off, the sourced EU median and the ICH E6(R3) Annex 2 countdown.', caption: 'Regulatory', marks: {} },
  { id: 'ops-systems', route: 'operations/systems', crop: crop(56, 466),
    alt: 'Systems: the systems landscape with 4 of 13 systems marked as live stand-ins (synthetic data held in real Azure services, probed just now) and the other 9 as fixtures, grouped by layer, with the data objects named; nothing reads a live sponsor system.', caption: 'Systems', marks: {} },
  { id: 'ops-people', route: 'operations/people', crop: crop(56, 466),
    alt: 'People: the gates that have a named owner and an escalation contact (7 of 7), the number of people, who can approve, and who is waiting on a decision, above the directory.', caption: 'People', marks: {} },
];

// ---------------------------------------------------------------- helpers
const helpers = {
  async click(page, name) {
    if (!['Start shift', 'Preview the Teams card', 'Show how the figure is built'].includes(name) && FORBIDDEN.test(name)) throw new Error(`refusing to click "${name}"`);
    for (const role of ['button', 'tab', 'radio']) {
      const target = page.getByRole(role, { name, exact: false }).first();
      if (await target.count()) { await target.click({ timeout: 15000 }); return; }
    }
    throw new Error(`no control named "${name}"`);
  },
  // Scroll so the first element whose own text starts with `text` (optionally of a given tag) sits `offset` px below the top of the window.
  async scrollTo(page, text, offset = 62, tag = '*') {
    const y = await page.evaluate(([t, tg]) => {
      const norm = (e) => (e.textContent || '').trim().replace(/\s+/g, ' ');
      const els = [...document.querySelectorAll(tg)].filter((e) => e.children.length < 4 && norm(e).startsWith(t) && e.getBoundingClientRect().width > 0);
      const el = els[0] || null;
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    }, [text, tag]);
    if (y === null) throw new Error(`scroll target not found: ${text}`);
    await page.evaluate((top) => window.scrollTo(0, top), Math.max(0, y - offset));
    await page.waitForTimeout(600);
  },
};

// Runs in the page. Resolves one mark spec to a rectangle in window pixels, or null. A spec is { find | re | css, tag, nth, exact, minTop, maxTop, up, closest,
// child, trim: {left, top, right, bottom}, pad }, { rect: {x,y,w,h} } (window pixels), { union: [spec, ...] } or { column: 'Header' } (a table column, from its
// header to the foot of its table). `trim` takes pixels off the found box, so a container that holds a neighbour's box stops short of it.
// `find` picks the innermost visible element whose own text starts with the string (or equals it, with exact); `re` matches the text against a pattern; `css` is a selector.
// A label is found, not the panel that contains it; `up` then climbs to its pill or card, `closest` to a named container, `child` to its nth child.
function locateInPage(spec) {
  const norm = (e) => (e.textContent || '').trim().replace(/\s+/g, ' ');
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
  const one = (sp) => {
    if (sp.rect) return { left: sp.rect.x, top: sp.rect.y, right: sp.rect.x + sp.rect.w, bottom: sp.rect.y + sp.rect.h };
    if (sp.css) {
      const el = document.querySelector(sp.css);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    }
    if (sp.column) {
      const heads = [...document.querySelectorAll('th, [role=columnheader]')].filter((e) => norm(e).startsWith(sp.column) && visible(e));
      const hd = heads[0];
      if (!hd) return null;
      const r = hd.getBoundingClientRect();
      const tb = hd.closest('table, [role=table], [role=grid]');
      const bottom = tb ? tb.getBoundingClientRect().bottom : r.top + 500;
      return { left: r.left, top: r.top, right: r.right, bottom };
    }
    const re = sp.re ? new RegExp(sp.re) : null;
    const hit = (e) => (re ? re.test(norm(e)) : sp.exact ? norm(e) === sp.find : norm(e).startsWith(sp.find));
    let cands = [...document.querySelectorAll(sp.tag || '*')].filter((e) => visible(e) && hit(e));
    if (sp.maxTop !== undefined) cands = cands.filter((e) => e.getBoundingClientRect().top < sp.maxTop);
    if (sp.minTop !== undefined) cands = cands.filter((e) => e.getBoundingClientRect().top >= sp.minTop);
    cands = cands.filter((e) => !cands.some((o) => o !== e && e.contains(o)));
    let el = cands[sp.nth < 0 ? cands.length + sp.nth : (sp.nth || 0)]; // a negative nth counts from the last match
    if (!el) return null;
    for (let i = 0; i < (sp.up || 0) && el.parentElement; i++) el = el.parentElement;
    if (sp.closest) { const c = el.closest(sp.closest); if (c) el = c; }
    if (sp.child !== undefined && el.children[sp.child]) el = el.children[sp.child];
    const r = el.getBoundingClientRect();
    const t = sp.trim || {};
    return { left: r.left + (t.left || 0), top: r.top + (t.top || 0), right: r.right - (t.right || 0), bottom: r.bottom - (t.bottom || 0) };
  };
  const parts = (spec.union || [spec]).map(one).filter(Boolean);
  if (!parts.length) return null;
  const u = parts.reduce((a, b) => ({ left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) }));
  const pad = spec.pad === undefined ? 5 : spec.pad;
  return { x: u.left - pad, y: u.top - pad, w: u.right - u.left + 2 * pad, h: u.bottom - u.top + 2 * pad };
}

// Runs in the page. The text that is visible inside a clip rectangle (window pixels), in reading order, so the deck can check that every number a
// callout quotes really is in the picture.
function visibleTextIn(clip) {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  // Text that is on the page but not in the picture: display none, hidden, transparent, the body of a closed <details> (its boxes keep stale positions that
  // overlap whatever is visible there), or a visually-hidden helper (a clipped or 1px box).
  const unseen = (el) => {
    const details = el.closest('details');
    if (details && !details.open && !el.closest('summary')) return true;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return true;
      if (cs.position === 'absolute' && cs.clip && cs.clip !== 'auto') return true;
      if (cs.clipPath && /inset\((50|100)%/.test(cs.clipPath)) return true;
      if (cs.overflow !== 'visible') { const r = e.getBoundingClientRect(); if (r.width <= 2 || r.height <= 2) return true; }
    }
    return false;
  };
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    const el = node.parentElement;
    if (!text || !el || el.closest('script, style, noscript') || unseen(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const hit = [...range.getClientRects()].some((r) => r.width > 0 && r.height > 0 && r.right > clip.left && r.left < clip.left + clip.width && r.bottom > clip.top && r.top < clip.top + clip.height);
    if (hit) out.push(text);
  }
  return out.join(' ');
}

function seed() {
  // BE-01 only: the Monday story is one site and four decisions, and a freshly deployed host starts with exactly that.
  const out = execFileSync(process.execPath, ['scripts/dev-seed.cjs', '--base', BASE, '--sites', 'BE-01'], { cwd: WORKTREE, timeout: 120000 }).toString();
  console.log(out.trim().split('\n').slice(-2).join('\n'));
}

function buildId() {
  try { return execFileSync('git', ['-C', WORKTREE, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch { return 'unknown'; }
}

// Four questions through the voice proxy, the way the avatar pages ask them: a text session against the real Voice Live service (the D-ID path).
// The second asks for a live BE-01 shift (the tool answers at once: "started"); the last is asked once that shift has finished and reads its outcome
// and cost. Returns the exact exchange: the question, the reply, the tools the avatar called and the time to the reply.
async function shiftIds() {
  const res = await fetch(`${BASE}/api/mission-control/flux/shifts`);
  if (!res.ok) throw new Error(`voice: the shift list answered HTTP ${res.status}`);
  return ((await res.json()).shifts || []).map((s) => s.workflowId);
}
const VOICE_ASKS = [
  'Who owns the next gate?',
  'Run the pressure shift at BE-01 with the live specialists.',
  "What's the status of start-up at BE-01?",
  'How did that shift go, and what did it cost?',
];
async function voiceExchange() {
  const WebSocket = require(path.join(WORKTREE, 'node_modules', 'ws'));
  const url = `${BASE.replace(/^http/, 'ws')}/api/voice?source=did&voiceStyle=neutral`;
  const ws = new WebSocket(url);
  const t0 = Date.now();
  const log = [];
  const waiters = [];
  let tools = [];
  ws.on('message', (data, bin) => {
    if (bin) return;
    let e; try { e = JSON.parse(data.toString()); } catch { return; }
    log.push(e);
    if (e.type === 'morgan.tool.started') tools.push(e.name);
    for (const w of waiters.slice()) if (w.test(e)) { waiters.splice(waiters.indexOf(w), 1); w.resolve(e); }
  });
  const waitFor = (test, ms, label) => new Promise((resolve, reject) => {
    const w = { test, resolve };
    waiters.push(w);
    setTimeout(() => { const i = waiters.indexOf(w); if (i >= 0) { waiters.splice(i, 1); reject(new Error(`voice: timed out waiting for ${label}`)); } }, ms);
  });
  const send = (o) => ws.send(JSON.stringify(o));
  const isFinal = (e) => e.type === 'response.done' && !((e.response && e.response.output) || []).some((o) => o.type === 'function_call');
  await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); setTimeout(() => rej(new Error('voice: websocket did not open')), 15000); });
  await waitFor((e) => e.type === 'session.updated', 30000, 'session.updated');
  const replyOf = (from) => log.slice(from).filter((e) => e.type === 'response.audio_transcript.done' || e.type === 'response.text.done').map((e) => e.transcript || e.text).filter(Boolean).pop() || '';
  const out = [];
  let mark = log.length;
  send({ type: 'catalyst.greet' });
  await waitFor(isFinal, 60000, 'greeting');
  await new Promise((r) => setTimeout(r, 200));
  out.push({ ask: null, reply: replyOf(mark), tools: [], ms: Date.now() - t0 });
  const before = new Set(await shiftIds());
  let startedAt = 0;
  for (const [k, ask] of VOICE_ASKS.entries()) {
    if (k === VOICE_ASKS.length - 1) {
      // Let the shift the avatar started finish before asking how it went, so the answer is the outcome, not "still running".
      const deadline = Date.now() + 300000;
      let fresh = [];
      while (Date.now() < deadline) { fresh = (await shiftIds()).filter((id) => !before.has(id)); if (fresh.length) break; await new Promise((r) => setTimeout(r, 4000)); }
      if (!fresh.length) throw new Error('voice: the shift the avatar started did not finish within 5 minutes');
      console.log(`voice: the avatar's shift finished ${Math.round((Date.now() - startedAt) / 1000)} s after it was asked for`);
    }
    mark = log.length; tools = [];
    const start = Date.now();
    send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: ask }] } });
    send({ type: 'response.create' });
    await waitFor(isFinal, 90000, `reply to "${ask}"`);
    await new Promise((r) => setTimeout(r, 200));
    if (k === 1) startedAt = start;
    const reply = replyOf(mark);
    out.push({ ask, reply, tools: [...new Set(tools)], ms: Date.now() - start, words: (reply.match(/\b[\w'\u2019-]+\b/g) || []).length });
    console.log(`voice ok: ${ask.slice(0, 40)} (${Date.now() - start} ms, ${tools.length} tool call(s))`);
  }
  ws.close();
  return out;
}

async function debugOverlay(file, shot, marks, size) {
  const names = Object.keys(marks);
  if (!names.length) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}">${names.map((n, i) => {
    const m = marks[n];
    const x = m.x * size.w, y = m.y * size.h, w = m.w * size.w, h = m.h * size.h;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#F5B942" stroke-width="3"/><circle cx="${x + 2}" cy="${y + 2}" r="13" fill="#F5B942"/><text x="${x + 2}" y="${y + 7}" font-size="16" font-weight="bold" text-anchor="middle" fill="#14181B" font-family="Arial">${i + 1}</text><text x="${x + 20}" y="${y + 18}" font-size="14" fill="#F5B942" font-family="Arial">${n}</text>`;
  }).join('')}</svg>`;
  fs.mkdirSync(path.join(OUT, 'debug'), { recursive: true });
  await sharp(file).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]).toFile(path.join(OUT, 'debug', `${shot.id}.png`));
}

(async () => {
  if (flag('list')) { console.log(SHOTS.map((s) => s.id).join('\n')); return; }
  const only = opt('only', '') ? opt('only').split(',') : null;
  const needed = new Set(SHOTS.filter((s) => !only || only.includes(s.id)).map((s) => s.id));
  for (let i = SHOTS.length - 1; i > 0; i--) if (needed.has(SHOTS[i].id) && SHOTS[i].continue) needed.add(SHOTS[i - 1].id); // a chain of continued shots needs every link
  const todo = SHOTS.filter((s) => needed.has(s.id));
  const health = await fetch(`${BASE}/api/health`).then((r) => r.status).catch(() => 0);
  if (health !== 200) throw new Error(`no Catalyst server answered at ${BASE} (start a fresh development server, see the header of this file)`);
  fs.mkdirSync(OUT, { recursive: true });

  const build = buildId();
  const stamp = new Date().toISOString().replace(/\..*/, 'Z');
  const manifestFile = path.join(OUT, 'manifest.json');
  const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};

  if (!flag('no-seed')) seed();
  let voiceDone = flag('no-voice');
  const runVoice = async () => {
    voiceDone = true;
    try { manifest._voice = { capturedAt: stamp, build, exchange: await voiceExchange() }; } catch (e) { console.log(`voice exchange skipped: ${e.message}`); }
  };

  const browser = await chromium.launch({ executablePath: CHROME, headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run', '--no-default-browser-check'] });
  const pages = new Map();
  const pageFor = async (shot) => {
    const viewport = shot.viewport || VIEW;
    const key = `${viewport.width}x${viewport.height}:${shot.motion ? 'motion' : 'still'}`;
    if (!pages.has(key)) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: shot.motion ? 'no-preference' : 'reduce', locale: 'en-GB' });
      const page = await context.newPage();
      page.on('pageerror', (e) => console.log(`page error: ${String(e.message).slice(0, 140)}`));
      pages.set(key, page);
    }
    return pages.get(key);
  };
  try {
    let page = null;
    for (const shot of todo) {
      try {
        if (shot.afterVoice && !voiceDone) await runVoice();
        if (!shot.continue) {
          page = await pageFor(shot);
          await page.goto('about:blank');
          await page.goto(`${BASE}/mission-control#/${shot.route}`, { waitUntil: 'load', timeout: 60000 });
          await page.waitForTimeout(3500);
        }
        if (shot.scrollTo) await helpers.scrollTo(page, shot.scrollTo[0], shot.scrollTo[1]);
        if (shot.scrollY !== undefined) { await page.evaluate((y) => window.scrollTo(0, y), shot.scrollY); await page.waitForTimeout(600); }
        if (shot.prepare) await shot.prepare(page, helpers);
        await page.waitForTimeout(500);
        const c = shot.crop;
        const file = path.join(OUT, `${shot.id}.png`);
        await page.screenshot({ path: file, clip: { x: c.left, y: c.top, width: c.width, height: c.height } });
        const marks = {};
        for (const [name, spec] of Object.entries(shot.marks || {})) {
          const r = await page.evaluate(locateInPage, spec);
          if (!r) { console.log(`  mark not found: ${shot.id}.${name}`); continue; }
          // To fractions of the cropped picture, clipped to it; a box that is mostly outside the crop is dropped with a warning.
          const x0 = Math.max(r.x, c.left), y0 = Math.max(r.y, c.top), x1 = Math.min(r.x + r.w, c.left + c.width), y1 = Math.min(r.y + r.h, c.top + c.height);
          const kept = Math.max(0, x1 - x0) * Math.max(0, y1 - y0) / (r.w * r.h);
          if (kept < 0.6 && !spec.clip) { console.log(`  mark outside the crop (${Math.round(kept * 100)}% inside): ${shot.id}.${name}`); continue; }
          if (kept < 0.05) { console.log(`  mark outside the crop (${Math.round(kept * 100)}% inside): ${shot.id}.${name}`); continue; }
          marks[name] = { x: +((x0 - c.left) / c.width).toFixed(4), y: +((y0 - c.top) / c.height).toFixed(4), w: +((x1 - x0) / c.width).toFixed(4), h: +((y1 - y0) / c.height).toFixed(4) };
        }
        const route = shot.route ? `#/${shot.route}` : manifest[SHOTS[SHOTS.indexOf(shot) - 1].id].route;
        const text = await page.evaluate(visibleTextIn, c);
        manifest[shot.id] = { file: `${shot.id}.png`, alt: shot.alt, caption: shot.caption, capturedAt: stamp, build, route, width: c.width, height: c.height, marks, text };
        fs.writeFileSync(path.join(OUT, `${shot.id}.png.md`), [
          `# ${shot.id}.png`, '', `![${shot.alt}](${shot.id}.png)`, '',
          `- **Shows:** ${shot.caption}`, `- **Route:** \`${route}\``,
          ...(Object.keys(marks).length ? [`- **Highlight boxes (fractions of the picture):** ${Object.entries(marks).map(([k, m]) => `${k} (${m.x}, ${m.y}, ${m.w} x ${m.h})`).join('; ')}`] : []),
          `- **Capture:** ${c.width}x${c.height}, headless Chrome, development server of the Catalyst build ${build}, ${stamp}. Seeded with one deterministic Flux shift for BE-01, then live shifts with real specialist workers (synthetic data in real Azure services); nothing was decided.`,
          `- **Alt text:** ${shot.alt}`, `- **Text visible in the picture:** ${text}`, '', NOTE, ''].join('\n'));
        if (flag('debug')) await debugOverlay(file, shot, marks, { w: c.width, h: c.height });
        console.log(`ok ${shot.id}${Object.keys(marks).length ? ` (${Object.keys(marks).length} marks)` : ''}`);
      } catch (e) {
        console.log(`ERR ${shot.id}: ${String(e.message).split('\n')[0].slice(0, 180)}`);
      }
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
})().catch((e) => { console.error(e.message); process.exit(1); });
