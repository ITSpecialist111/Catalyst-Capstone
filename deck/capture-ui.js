'use strict';
// Captures the redesigned Catalyst Mission Control for the Capstone decks.
//
//   node deck\capture-ui.js                          every shot, after seeding the dev server
//   node deck\capture-ui.js --only overview,gates    just those shots (derived tiles follow their source shot)
//   node deck\capture-ui.js --no-seed                keep the server's current activity (Flux receipts expire after 15 minutes)
//   node deck\capture-ui.js --list                   print the shot ids
//
// What it needs: a built copy of the final Catalyst code (the Catalyst-Integrate checkout by default; set CATALYST_DECK_WORKTREE to use a clean
// worktree, which keeps stale local state out of the pictures) running as a DEVELOPMENT server, which fakes the
// signed-in person so every panel renders and no real person or token is ever on screen. Start it fresh before a capture batch (the
// server keeps its activity in memory, and every extra Flux shift nudges the modelled cost):
//
//   cd <the worktree you are capturing from>
//   npm run build   (the capture reads the built dist)
//   $env:NODE_ENV='development'; $env:PORT='4470'; $env:MORGAN_COST_AZURE_QUERY='off'; $env:AUTONOMOUS_WORKDAY_ENABLED='false'
//   node scripts/start-production.cjs
//
// This script seeds that server (one Flux shift per focus site; nothing is ever decided), drives it with Chrome through the hash routes,
// and writes 1440x900 PNGs (the two Flux shots 1440x1000) into shots/ui with a Markdown text equivalent for each picture and a manifest.json that build.js reads for
// alt text and captions. shots/ is git-ignored (regenerable); the decks embed the pictures.
//
// Rules the script enforces: it only reads and navigates. A click on anything that could record a decision, send a card or place a call
// is refused. Flux "Start shift" is the one deliberate click (a real shift, as a person would run it); it runs last because every shift
// adds counted usage and so moves the modelled cost by a few cents.
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { actEu: A } = require('./facts');

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const at = argv.indexOf(`--${name}`); return at >= 0 && argv[at + 1] && !argv[at + 1].startsWith('--') ? argv[at + 1] : fallback; };
const flag = (name) => argv.includes(`--${name}`);

const BASE = opt('base', process.env.BASE || 'http://localhost:4470');
const WORKTREE = process.env.CATALYST_DECK_WORKTREE || path.resolve(__dirname, '..', '..', 'Catalyst-Integrate');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = opt('out', path.join(__dirname, 'shots', 'ui'));
const VIEW = { width: 1440, height: 900 };

// Clicks that may never happen here: they record a decision, send something, or place a call.
const FORBIDDEN = /approve|decline|cancel request|send|call|submit|sign|confirm/i;
const NOTE = 'Synthetic demonstration data. People and portraits are fictional and illustrative.';
const SHELL = { left: 232, top: 56, width: 1208, height: 466 }; // content area below the top bar and right of the navigation, 2.59:1

// A shot: id, route (hash route), alt (what the picture shows, for screen readers and the Markdown copies), caption (short, for the slide),
// optional async prepare(page, helpers), `continue` (reuse the previous page), `motion` (leave animation on: the Starfield needs it),
// `viewport` (another window size). A tile is not captured: it is cut from another shot (`derive`).
const SHOTS = [
  { id: 'overview', route: 'catalyst/overview',
    alt: 'Catalyst Overview: a hero for the decisions waiting on a person, with the three most urgent as rows with portraits, four supporting numbers (work in flight, weekly cost, modelled value, the engine) and a provenance badge on every figure.',
    caption: 'Overview: the first screen. Every number has a provenance badge.' },
  { id: 'overview-unfolded', route: 'catalyst/overview', prepare: async (page, h) => { await h.click(page, 'Show detail: Waiting on you'); await page.waitForTimeout(1500); await h.scrollTo(page, 'Waiting on you', 70); },
    alt: 'The Overview waiting-on-you headline unfolded into its key numbers (sign-offs, reviews, over SLA, oldest wait, next deadline, decided so far), each with a provenance badge: one click opens the detail behind a number.',
    caption: 'One click unfolds a headline into the numbers behind it.' },
  { id: 'gates', route: 'catalyst/gates', prepare: async (page, h) => { await h.scrollTo(page, 'Waiting, most urgent first', 62); },
    alt: 'Gates: the list of requests waiting on a person, most urgent first, and the open decision card with what Catalyst proposes, the clock, the named owner and the escalation contact with portraits, and what happens if nobody acts.',
    caption: 'Gates: decision card, clock, owner of record, escalation contact.' },
  { id: 'gates-catalogue', route: 'catalyst/gates', prepare: async (page, h) => { await h.click(page, 'Gate catalogue'); await page.waitForTimeout(1500); await h.scrollTo(page, 'Gate catalogue', 70); },
    alt: 'Gates, Gate catalogue tab: the autonomy levels L2, L3 and L4 and the gates, each with an owner, an escalation contact, a clock, what Catalyst may do and where it stops.',
    caption: 'Gate catalogue: seven gates, four in view; owner and clock for each.' },
  { id: 'work', route: 'catalyst/work', prepare: async (page, h) => { await h.scrollTo(page, 'Board', 62, 'h2'); },
    alt: 'Work: the board of cards in five lanes (queued, active, waiting, review, done), mirroring the Flux shift state, with owners and portraits. Decisions are made in Gates, never here.',
    caption: 'Work: the board mirrors Flux. Decisions are made in Gates.' },
  { id: 'network', route: 'catalyst/network', motion: true, prepare: async (page) => { await page.waitForTimeout(4500); },
    alt: 'Network: the Starfield, with people as illustrative portraits and agents, gates, studies and sites as marks around Catalyst; a pink ring with a lock marks a person who owns a human gate with a request open.',
    caption: 'Network: the Starfield. Most portraits are AI-generated.' },
  { id: 'impact', route: 'catalyst/impact',
    alt: 'Impact: modelled value per month divided by cost to run per month gives a modelled return, with the confidence applied, assisted hours and people served, all marked Estimated, and the statement of what the page does not claim.',
    caption: 'Impact: modelled value, modelled cost, modelled return.' },
  { id: 'impact-orbs', route: 'catalyst/impact', prepare: async (page, h) => { await h.scrollTo(page, 'Where the value comes from', 62, 'h2'); },
    alt: 'Impact, Orbs view: each orb is a use case sized by its modelled value and grouped by domain; hatched orbs support other use cases and claim no value. Click one for its formula, evidence and owners.',
    caption: 'Impact: each orb is a use case, sized by modelled value.' },
  { id: 'cost', route: 'catalyst/cost',
    alt: 'Cost: cost to run per month, modelled value per month, benefit-to-cost and weekly run rate, all marked Estimated, under a banner saying Azure billing was not queried and nothing on the page is a bill.',
    caption: 'Cost: every figure is modelled from counted usage and a rate card.' },
  { id: 'cost-breakdown', route: 'catalyst/cost/breakdown', prepare: async (page, h) => { await h.scrollTo(page, 'Breakdown', 62, 'h3'); },
    alt: 'Cost with its breakdown open: the weekly run rate as a waterfall by category, largest first, drawn hatched because every bar is modelled, with the categories that had no spend this week listed below.',
    caption: 'Cost, breakdown open. Hatched bars are modelled, not billed.' },
  { id: 'mind', route: 'catalyst/mind', prepare: async (page, h) => { await page.getByLabel('Search recorded events').first().fill('BE-01'); await page.waitForTimeout(1500); await h.scrollTo(page, 'Flight recorder', 62, 'h2'); },
    alt: 'Mind: the flight recorder filtered to BE-01, narrative view: the ordered events of a Flux shift at BE-01 (pressure scenario), its five tool calls, and the four human gates it raised with the named people who own them.',
    caption: 'Mind: flight recorder for the BE-01 shift: ordered events, four gates.' },
  { id: 'voice', route: 'catalyst/voice', prepare: async (page, h) => { await h.click(page, 'All sources'); await page.waitForTimeout(1500); await h.scrollTo(page, 'Avatar', 62, 'h2'); },
    alt: 'Voice: the avatar tile, which opens only on a click, beside the tool-call rail listing each call with its connector and whether it was simulated or in-process. This local build has no Azure voice endpoint, so the tile says so, and the rail shows all sources because no voice session is running.',
    caption: 'Voice: tool calls land in the rail (all sources; no session running).' },
  { id: 'voice-teams', route: 'catalyst/voice', prepare: async (page, h) => { await h.scrollTo(page, 'Call me in Teams', 62, 'h2'); },
    alt: 'Voice, Call me in Teams: the readiness checks for a Teams call (Azure Communication Services, public callback host, realtime voice model, Teams resource account, tenant step) all marked missing on this local build, and the call button disabled.',
    caption: 'Teams call control: setup is incomplete here, so the button is off.' },
  { id: 'regulatory', route: 'operations/regulatory',
    alt: `Regulatory: CTIS items due in 14 days, clocks paused by an RFI, items awaiting sponsor sign-off, the sourced EU median of ${A.days} days (ACT EU, ${A.period}) with the earlier ${A.earlier.days}-day report shown separately, and the ICH E6(R3) Annex 2 countdown.`,
    caption: `Regulatory: EU median ${A.days} days (${A.quarter}), sourced.` },
  { id: 'regulatory-clocks', route: 'operations/regulatory', prepare: async (page, h) => { await h.scrollTo(page, 'CTIS clocks', 62, 'h2'); },
    alt: 'Regulatory, CTIS clocks: one ribbon per submission, solid where done or running, dashed where forecast, hatched for the RFI response window, with the demo date and the end-of-year clock stop marked.',
    caption: 'CTIS clocks: solid done or running, dashed forecast, hatched RFI window.' },
  { id: 'portfolio', route: 'operations/portfolio',
    alt: 'Portfolio: the case KPI furthest from its target as a bullet bar from baseline to target, three more case KPIs, studies by health, and the plain statement of what the page does not claim.',
    caption: 'Portfolio: baseline, synthetic current value, target. Never "achieved".' },
  { id: 'studies', route: 'operations/studies',
    alt: 'Studies and sites: studies needing attention, enrolment against plan, TMF completeness, and the named studies grouped by health with enrolment against plan.',
    caption: 'Studies and sites: enrolment against plan, and the signals behind it.' },
  // Flux last: its Start shift is a real click and adds counted usage. The window is taller (1440x1000) so all five lanes and the whole receipt board fit.
  { id: 'flux', route: 'catalyst/flux', viewport: { width: 1440, height: 1000 }, prepare: async (page, h) => { await h.click(page, 'Start shift'); await page.waitForFunction(() => /finished: \d+ checkpoints/.test(document.body.innerText), null, { timeout: 60000 }); await page.waitForTimeout(2500); await h.scrollTo(page, 'Shift lifecycle', 62); },
    alt: 'Flux after a real Start shift for BE-01 under pressure: five capability lanes, two of them temporary specialists that opened, read one source each and were released, with who each result is waiting on.',
    caption: 'Flux after Start shift: specialists open for a task, then release.' },
  { id: 'flux-receipt', continue: true, viewport: { width: 1440, height: 1000 }, prepare: async (page, h) => { await h.scrollTo(page, 'Receipt: BE-01', 62); },
    alt: 'The Flux receipt for the BE-01 shift, from an earlier build before the live specialist workers: the Flux engine made 0 model calls; five work items, two temporary specialists, four requests waiting for a named person and no holds, with the board of findings and who decides each.',
    caption: 'Earlier build, no workers: the engine made 0 model calls; 4 requests waiting for a person.' },
  // Tiles for the four-up mosaic: cut from the shots above (no new capture).
  { id: 'tile-overview', derive: { from: 'overview', crop: SHELL }, alt: 'Detail of Catalyst Overview: the waiting-on-you hero with the most urgent decisions and the story strip of studies, sites, Flux shifts, gates and evidence.', caption: 'Overview' },
  { id: 'tile-flux', derive: { from: 'flux', crop: SHELL }, alt: 'Detail of Flux after a shift: the shift lifecycle with temporary specialists opening and releasing.', caption: 'Flux' },
  { id: 'tile-gates', derive: { from: 'gates', crop: SHELL }, alt: 'Detail of Gates: the inbox of requests waiting on a person and the open decision card.', caption: 'Gates' },
  { id: 'tile-network', derive: { from: 'network', crop: { left: 576, top: 330, width: 832, height: 321 } }, alt: 'Detail of the Network Starfield: illustrative portraits of people around Catalyst, with studies and sites as marks.', caption: 'Network' },
  // For the Blender artist: the screen texture to swap into the monitor renders (1920x1080, the shape CATALYST_SCREEN expects).
  { id: 'handoff-screen-overview', route: 'catalyst/overview', viewport: { width: 1920, height: 1080 },
    alt: 'Catalyst Overview at 1920x1080, for use as the monitor screen texture in the Blender scenes.', caption: 'Overview at 1920x1080 (hand-off for the monitor renders).' },
];

// ---------------------------------------------------------------- helpers
const helpers = {
  async click(page, name) {
    if (name !== 'Start shift' && FORBIDDEN.test(name)) throw new Error(`refusing to click "${name}"`);
    for (const role of ['button', 'tab', 'radio']) {
      const target = page.getByRole(role, { name, exact: false }).first();
      if (await target.count()) { await target.click({ timeout: 15000 }); return; }
    }
    throw new Error(`no control named "${name}"`);
  },
  // Scroll so the first element whose text starts with `text` (optionally of a given tag) sits `offset` px below the top of the window.
  async scrollTo(page, text, offset = 62, tag = '*') {
    const y = await page.evaluate(([t, tg]) => {
      const els = [...document.querySelectorAll(tg)].filter((e) => e.children.length < 4 && (e.textContent || '').trim().replace(/\s+/g, ' ').startsWith(t));
      const el = els.find((e) => e.getBoundingClientRect().width > 0) || null;
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    }, [text, tag]);
    if (y === null) throw new Error(`scroll target not found: ${text}`);
    await page.evaluate((top) => window.scrollTo(0, top), Math.max(0, y - offset));
    await page.waitForTimeout(600);
  },
};

function seed() {
  const out = execFileSync(process.execPath, ['scripts/dev-seed.cjs', '--base', BASE], { cwd: WORKTREE, timeout: 120000 }).toString();
  console.log(out.trim().split('\n').slice(-2).join('\n'));
}

function buildId() {
  try { return execFileSync('git', ['-C', WORKTREE, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch { return 'unknown'; }
}

(async () => {
  if (flag('list')) { console.log(SHOTS.map((s) => s.id).join('\n')); return; }
  const only = opt('only', '') ? opt('only').split(',') : null;
  const wanted = (s) => !only || only.includes(s.id);
  // A `continue` shot needs its predecessor's page; a tile needs its source shot.
  const needed = new Set(SHOTS.filter(wanted).map((s) => s.id));
  SHOTS.forEach((s, i) => { if (needed.has(s.id) && s.continue) needed.add(SHOTS[i - 1].id); if (needed.has(s.id) && s.derive) needed.add(s.derive.from); });
  const todo = SHOTS.filter((s) => needed.has(s.id));
  const health = await fetch(`${BASE}/api/health`).then((r) => r.status).catch(() => 0);
  if (health !== 200) throw new Error(`no Catalyst server answered at ${BASE} (start the Deck worktree in development mode, see the header of this file)`);
  if (!flag('no-seed')) seed();
  fs.mkdirSync(OUT, { recursive: true });

  const build = buildId();
  const stamp = new Date().toISOString().replace(/\..*/, 'Z');
  const manifestFile = path.join(OUT, 'manifest.json');
  const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};

  const record = (shot, extra) => {
    manifest[shot.id] = { file: `${shot.id}.png`, alt: shot.alt, caption: shot.caption, capturedAt: stamp, build, ...extra };
    fs.writeFileSync(path.join(OUT, `${shot.id}.png.md`), [
      `# ${shot.id}.png`, '', `![${shot.alt}](${shot.id}.png)`, '',
      `- **Shows:** ${shot.caption}`,
      ...(extra.route ? [`- **Route:** \`${extra.route}\` (scrolled ${extra.scrollY} px)`] : []),
      ...(extra.from ? [`- **Cut from:** \`${extra.from}.png\`, region ${JSON.stringify(extra.crop)}`] : []),
      `- **Capture:** ${extra.width}x${extra.height}, headless Chrome, development server of the Catalyst Deck build ${build}, ${stamp}. Seeded with one Flux shift per focus site; nothing was decided.`,
      `- **Alt text:** ${shot.alt}`, '', NOTE, ''].join('\n'));
  };

  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run', '--no-default-browser-check'],
  });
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
      if (shot.derive) continue;
      try {
        if (!shot.continue) {
          page = await pageFor(shot);
          await page.goto('about:blank');
          await page.goto(`${BASE}/mission-control#/${shot.route}`, { waitUntil: 'load', timeout: 60000 });
          await page.waitForTimeout(3500);
        }
        if (shot.prepare) await shot.prepare(page, helpers);
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(OUT, `${shot.id}.png`) });
        const scrollY = await page.evaluate(() => Math.round(window.scrollY));
        const route = shot.route ? `#/${shot.route}` : manifest[SHOTS[SHOTS.indexOf(shot) - 1].id].route;
        const viewport = shot.viewport || VIEW;
        record(shot, { route, scrollY, width: viewport.width, height: viewport.height });
        console.log(`ok ${shot.id} (scroll ${scrollY})`);
      } catch (e) {
        console.log(`ERR ${shot.id}: ${String(e.message).split('\n')[0].slice(0, 160)}`);
      }
    }
    for (const shot of todo.filter((s) => s.derive)) {
      try {
        const { from, crop } = shot.derive;
        await sharp(path.join(OUT, `${from}.png`)).extract(crop).toFile(path.join(OUT, `${shot.id}.png`));
        record(shot, { from, crop, width: crop.width, height: crop.height });
        console.log(`ok ${shot.id} (cut from ${from})`);
      } catch (e) {
        console.log(`ERR ${shot.id}: ${String(e.message).split('\n')[0].slice(0, 160)}`);
      }
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
})().catch((e) => { console.error(e.message); process.exit(1); });
