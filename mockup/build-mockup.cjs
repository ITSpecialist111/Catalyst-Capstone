'use strict';
// Builds the offline Catalyst Mission Control mock-up: ONE self-contained HTML file (mockup/catalyst-mission-control-mockup.html).
//
//   node mockup/build-mockup.cjs                    prepare real synthetic activity, snapshot every screen, write the mock-up and its Markdown index
//   node mockup/build-mockup.cjs --no-prepare       the server already holds the activity (a shift, the avatar exchange)
//   node mockup/build-mockup.cjs --only catalyst/cost,page/avatar   just those screens (for testing)
//   node mockup/build-mockup.cjs --previews         also write mockup/previews/*.png from the finished mock-up
//   node mockup/build-mockup.cjs --verify           compare each screen of the mock-up with the live page it was taken from
//   node mockup/build-mockup.cjs --save-live        keep the live screenshots in mockup/.live/ (git-ignored) to compare by eye
//
// What it snapshots is the REAL Mission Control, not a re-drawing of it: it opens each screen of a Catalyst development server in headless Chrome,
// waits for the screen to settle (reduced motion, so every animation is at its final frame), and serialises the page's own DOM. The mock-up inlines
// the product's own stylesheet, fonts and portraits, so it looks like the product because it IS the product's markup and CSS. Scripts are not copied:
// nothing is live, no network is used, and every control that would act is inert. A small runtime only switches between the captured screens.
//
// The server must be a DEVELOPMENT build of the Catalyst product (NODE_ENV=development fakes the signed-in person, so no real person or token is ever
// on screen), started fresh from an empty folder, with the worker plane wired if you want real specialist usage on screen (see deck/capture-demo.js).
// Capturing only reads and navigates. The four deliberate clicks are read-only ("Preview the Teams card", "Show how the figure is built", "Open the detail",
// "View as graph"); anything that could record a decision, send a card, place a call or start the workday is refused here. The preparation step before it
// does start two live synthetic shifts: one through the product's API, as a person would from the Flux panel, and one when the avatar is asked for it.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DECK_NM = path.join(ROOT, 'deck', 'node_modules');
const { chromium } = require(path.join(DECK_NM, 'playwright-core'));
const sharp = require(path.join(DECK_NM, 'sharp'));

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const at = argv.indexOf(`--${name}`); return at >= 0 && argv[at + 1] && !argv[at + 1].startsWith('--') ? argv[at + 1] : fallback; };
const flag = (name) => argv.includes(`--${name}`);

const BASE = opt('base', process.env.BASE || 'http://localhost:4470');
const WORKTREE = process.env.CATALYST_DECK_WORKTREE || path.resolve(ROOT, '..', 'Catalyst-Integrate');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_HTML = opt('out', path.join(__dirname, 'catalyst-mission-control-mockup.html'));
const PREVIEWS = path.join(__dirname, 'previews');
const VIEW = { width: 1440, height: 900 };
const ONLY = opt('only', '') ? opt('only').split(',') : null;

// Clicks the capture may make. Everything else that looks like an action is refused.
const READ_ONLY_CLICKS = new Set(['Preview the Teams card', 'Show how the figure is built', 'Open the detail', 'View as graph']);
const FORBIDDEN = /approve|decline|cancel request|send|call me|submit|sign|confirm|start study workday|start shift|start avatar/i;

// ---------------------------------------------------------------- the screens
// id: the screen's route in the product ("catalyst/gates"), or "<route>--<state>" for a drill-down state, or "page/<name>" for a whole page.
const APP = (route, group, title, caption, extra = {}) => ({ id: route, kind: 'app', route, group, title, caption, ...extra });
const SCREENS = [
  APP('catalyst/overview', 'Catalyst lens', 'Overview', 'What is waiting on a person comes first; every figure carries a provenance badge.'),
  APP('catalyst/flux', 'Catalyst lens', 'Flux', 'One shift: the engine, its specialist workers, the lifecycle, the receipt board and the live-worker cards.', { settle: 5000 }),
  APP('catalyst/gates', 'Catalyst lens', 'Gates', 'The inbox of decisions waiting on a person and the open decision card: proposal, draft, clock, owner and escalation.'),
  APP('catalyst/work', 'Catalyst lens', 'Work', 'The board mirrors Flux. Decisions are made in Gates, never here.'),
  APP('catalyst/impact', 'Catalyst lens', 'Impact', 'Where the modelled value comes from: orbs per use case, each with its formula and evidence.', { settle: 5000 }),
  APP('catalyst/cost', 'Catalyst lens', 'Cost', 'What the run costs: modelled from counted usage and a rate card, and the specialists measured then priced.'),
  APP('catalyst/mind', 'Catalyst lens', 'Mind', 'The flight recorder: every tool call, in order, with its connector and call id; and the capability controls.'),
  APP('catalyst/network', 'Catalyst lens', 'Network', 'The Starfield: the people, agents, gates, studies and sites around Catalyst, with their portraits. "View as list" gives the same map as a list.', { settle: 8000, state: 'graph' }),
  APP('catalyst/voice', 'Catalyst lens', 'Voice', 'Avatar launcher, the tool-call rail, what is real, simulated or missing, and Teams call control.'),
  APP('catalyst/profile', 'Catalyst lens', 'Profile', 'The job description in plain words, and where Catalyst stops.'),
  APP('operations/portfolio', 'Operations lens', 'Portfolio', 'The sponsor\u2019s view: case KPIs against their targets.'),
  APP('operations/studies', 'Operations lens', 'Studies and sites', 'The studies and focus sites, with risk indicators and documents.'),
  APP('operations/signals', 'Operations lens', 'Signals', 'The operational signals the supervisor reads.'),
  APP('operations/regulatory', 'Operations lens', 'Regulatory', 'CTIS clocks drawn as ribbons, with the sourced EU median.'),
  APP('operations/systems', 'Operations lens', 'Systems', 'The thirteen systems landscape: which are live stand-ins and which are fixtures.'),
  APP('operations/people', 'Operations lens', 'People', 'The gates that have a named owner and an escalation contact, and the directory.'),
  APP('operations/digest', 'Operations lens', 'Digest', 'The study digest and the workday. Starting the workday is a person\u2019s action and is not pressed here.'),
  APP('catalyst/gates--teams-card', 'Drill-downs', 'Gates: the Teams card preview', 'The card an approver would receive in Teams, labelled Preview, not sent. Its decision buttons are bound to a digest.', { route: 'catalyst/gates', state: 'teams-card', previewFocus: '.gx-teams-preview' }),
  APP('catalyst/impact--unfolded', 'Drill-downs', 'Impact: how the figure is built', 'One click unfolds the modelled value into gross, haircut, net and cost to run.', { route: 'catalyst/impact', state: 'unfolded', settle: 5000 }),
  APP('catalyst/cost--workers-detail', 'Drill-downs', 'Cost: specialist workers in detail', 'The Inspect drawer for the specialist workers: the split, the failures and the modelled always-on comparison.', { route: 'catalyst/cost', state: 'workers-detail' }),
  APP('catalyst/network--list', 'Drill-downs', 'Network: the list twin', 'The same map as a listbox with roving focus. It is the default under reduced motion and Calm mode, in narrow windows and in forced colours, and the way to use the map with a keyboard or a screen reader.', { route: 'catalyst/network', state: 'list' }),
  { id: 'page/avatar', kind: 'page', route: 'voice', group: 'Avatar page and accessibility modes', title: 'Avatar: standard', caption: 'The Azure voice and avatar page before a session starts, with the recorded exchange in its transcript and activity log.', variant: {} },
  { id: 'page/avatar--large', kind: 'page', route: 'voice', group: 'Avatar page and accessibility modes', title: 'Avatar: large text', caption: 'Large text (and an extra-large setting) from the page\u2019s Accessibility settings.', variant: { fontSize: 'large' } },
  { id: 'page/avatar--contrast', kind: 'page', route: 'voice', group: 'Avatar page and accessibility modes', title: 'Avatar: extra-large text and high contrast', caption: 'Extra-large text with the high-contrast theme.', variant: { fontSize: 'x-large', highContrast: true } },
  { id: 'page/avatar--accessible', kind: 'page', route: 'voice', group: 'Avatar page and accessibility modes', title: 'Avatar: accessible mode', caption: 'Accessible mode hides the video stage so the conversation fills the page for a screen reader, with large type and high contrast.', variant: { accessibleMode: true, fontSize: 'large', highContrast: true } },
  { id: 'page/avatar--working', kind: 'page', route: 'voice', group: 'Avatar page and accessibility modes', title: 'Avatar: Catalyst is working', caption: 'The "Catalyst is working" cue while a tool runs. It is a polite live region that the page reveals by un-hiding it, a pattern some screen readers do not announce, and no screen reader was run. Staged: the page\u2019s own functions were driven and no session was running.', variant: { working: true } },
  { id: 'page/styleguide', kind: 'styleguide', route: 'styleguide', group: 'Design system', title: 'Style guide', caption: 'The component library the panels are built from, with its usage rules.' },
];

// ---------------------------------------------------------------- helpers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// For looking at a difference by eye: the live page each screen was taken from (git-ignored).
const saveLive = (id, png) => { const dir = path.join(__dirname, '.live'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, `${id.replace(/\//g, '__')}.png`), png); };
const plain = (t) => String(t || '').replace(/\u00A0/g, ' ');
const dataUri = (buf, mime) => `data:${mime};base64,${buf.toString('base64')}`;
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };

function buildId() { try { return execFileSync('git', ['-C', WORKTREE, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch { return 'unknown'; } }

const assetCache = new Map();
async function inlineAsset(url) {
  if (assetCache.has(url)) return assetCache.get(url);
  const res = await fetch(new URL(url, BASE));
  if (!res.ok) throw new Error(`asset ${url}: HTTP ${res.status}`);
  const ext = path.extname(new URL(url, BASE).pathname).toLowerCase();
  const mime = (res.headers.get('content-type') || MIME[ext] || 'application/octet-stream').split(';')[0];
  const out = dataUri(Buffer.from(await res.arrayBuffer()), MIME[ext] || mime);
  assetCache.set(url, out);
  return out;
}
// Replaces every local /path asset the markup refers to (img src, svg image href, css url()) with a data URI.
async function inlineAssets(html) {
  const urls = new Set();
  for (const m of html.matchAll(/\b(?:src|href|xlink:href|poster)=["'](\/[^"'#?]+\.(?:jpg|jpeg|png|webp|svg|gif))(?:\?[^"']*)?["']/gi)) urls.add(m[1]);
  for (const m of html.matchAll(/url\((?:&quot;|["'])?(\/[^)"'&]+\.(?:jpg|jpeg|png|webp|svg|gif|woff2))(?:&quot;|["'])?\)/gi)) urls.add(m[1]);
  let out = html;
  for (const u of urls) {
    let data; try { data = await inlineAsset(u); } catch (e) { console.log(`  asset skipped: ${e.message}`); continue; }
    out = out.split(u).join(data);
  }
  return out;
}

// ---------------------------------------------------------------- real synthetic activity
function seed() {
  const out = execFileSync(process.execPath, ['scripts/dev-seed.cjs', '--base', BASE, '--sites', 'BE-01'], { cwd: WORKTREE, timeout: 120000 }).toString();
  console.log(out.trim().split('\n').slice(-1)[0]);
}
async function postJson(route, body, ms) {
  const res = await fetch(`${BASE}${route}`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  const text = (await res.text()).trim();
  if (!res.ok) throw new Error(`${route}: HTTP ${res.status} ${text.slice(0, 160)}`);
  return JSON.parse(text);
}
// One live BE-01 shift started the way a person starts it from the Flux panel: real specialist workers on the Diamond plane (synthetic data).
async function liveShift() {
  const receipt = await postJson('/api/mission-control/flux/shift', { siteId: 'BE-01', scenario: 'pressure' }, 330000);
  const w = receipt.workers || {};
  console.log(`live shift: ${w.completed ?? '?'} of ${w.requested ?? '?'} specialist workers delivered, ${receipt.modelCalls ?? '?'} model calls`);
}
async function shiftIds() {
  const res = await fetch(`${BASE}/api/mission-control/flux/shifts`);
  if (!res.ok) throw new Error(`the shift list answered HTTP ${res.status}`);
  return ((await res.json()).shifts || []).map((s) => s.workflowId);
}
// The same four questions as the demo back-up deck, typed through the voice proxy to the real Voice Live service (the path the D-ID page uses).
// The second asks for a live shift; the last is asked once that shift has finished. (Same flow as deck/capture-demo.js.)
const VOICE_ASKS = ['Who owns the next gate?', 'Run the pressure shift at BE-01 with the live specialists.', "What's the status of start-up at BE-01?", 'How did that shift go, and what did it cost?'];
async function voiceExchange() {
  const WebSocket = require(path.join(WORKTREE, 'node_modules', 'ws'));
  const ws = new WebSocket(`${BASE.replace(/^http/, 'ws')}/api/voice?source=did&voiceStyle=neutral`);
  const log = []; const waiters = []; let tools = [];
  ws.on('message', (data, bin) => {
    if (bin) return;
    let e; try { e = JSON.parse(data.toString()); } catch { return; }
    log.push(e);
    if (e.type === 'morgan.tool.started') tools.push(e.name);
    for (const w of waiters.slice()) if (w.test(e)) { waiters.splice(waiters.indexOf(w), 1); w.resolve(e); }
  });
  const waitFor = (test, ms, label) => new Promise((resolve, reject) => {
    const w = { test, resolve }; waiters.push(w);
    setTimeout(() => { const i = waiters.indexOf(w); if (i >= 0) { waiters.splice(i, 1); reject(new Error(`voice: timed out waiting for ${label}`)); } }, ms);
  });
  const send = (o) => ws.send(JSON.stringify(o));
  const isFinal = (e) => e.type === 'response.done' && !((e.response && e.response.output) || []).some((o) => o.type === 'function_call');
  await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); setTimeout(() => rej(new Error('voice: websocket did not open')), 15000); });
  await waitFor((e) => e.type === 'session.updated', 30000, 'session.updated');
  const replyOf = (from) => log.slice(from).filter((e) => e.type === 'response.audio_transcript.done' || e.type === 'response.text.done').map((e) => e.transcript || e.text).filter(Boolean).pop() || '';
  const out = []; let mark = log.length;
  send({ type: 'catalyst.greet' }); await waitFor(isFinal, 60000, 'greeting'); await sleep(200);
  out.push({ ask: null, reply: replyOf(mark), tools: [], ms: 0 });
  const before = new Set(await shiftIds()); let startedAt = 0;
  for (const [k, ask] of VOICE_ASKS.entries()) {
    if (k === VOICE_ASKS.length - 1) {
      const deadline = Date.now() + 300000; let fresh = [];
      while (Date.now() < deadline) { fresh = (await shiftIds()).filter((id) => !before.has(id)); if (fresh.length) break; await sleep(4000); }
      if (!fresh.length) throw new Error('voice: the shift the avatar started did not finish within 5 minutes');
      console.log(`voice: the avatar's shift finished ${Math.round((Date.now() - startedAt) / 1000)} s after it was asked for`);
    }
    mark = log.length; tools = []; const start = Date.now();
    send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: ask }] } }); send({ type: 'response.create' });
    await waitFor(isFinal, 90000, `reply to "${ask}"`); await sleep(200);
    if (k === 1) startedAt = start;
    out.push({ ask, reply: replyOf(mark), tools: [...new Set(tools)], ms: Date.now() - start });
    console.log(`voice ok: ${ask.slice(0, 40)} (${Date.now() - start} ms)`);
  }
  ws.close();
  return out;
}

// ---------------------------------------------------------------- in-page code (stringified into the page, so each function must be self-contained)
// Inner scroll positions (the avatar page keeps its transcript scrolled to the newest answer) are written to attributes so the mock-up can restore them.
// The app's markup, with canvases drawn as images and live form state written back to attributes. Returns the app's inner HTML and the <html> attributes.
function snapshotAppInPage() {
  const app = document.getElementById('app');
  const marked = [];
  app.querySelectorAll('*').forEach((el) => { if (el.scrollTop > 0 && el.scrollHeight > el.clientHeight) { el.setAttribute('data-mockup-scroll', String(Math.round(el.scrollTop))); marked.push(el); } });
  const clone = app.cloneNode(true);
  marked.forEach((el) => el.removeAttribute('data-mockup-scroll'));
  const srcCanvases = [...app.querySelectorAll('canvas')], dstCanvases = [...clone.querySelectorAll('canvas')];
  srcCanvases.forEach((c, i) => {
    const img = document.createElement('img');
    img.className = c.className;
    const style = c.getAttribute('style') || '';
    const rect = c.getBoundingClientRect();
    img.setAttribute('style', `${style}${/width/.test(style) ? '' : `width:${rect.width}px;`}${/height/.test(style) ? '' : `height:${rect.height}px;`}`);
    img.setAttribute('role', 'img');
    img.setAttribute('alt', c.getAttribute('aria-label') || 'Snapshot of an interactive canvas');
    try { img.src = c.toDataURL('image/webp', 0.9); } catch { /* a tainted canvas: leave it empty */ }
    dstCanvases[i].replaceWith(img);
  });
  const srcInputs = [...app.querySelectorAll('input, textarea, select')], dstInputs = [...clone.querySelectorAll('input, textarea, select')];
  srcInputs.forEach((el, i) => {
    const d = dstInputs[i];
    if (el.tagName === 'INPUT') { if (el.type === 'checkbox' || el.type === 'radio') { el.checked ? d.setAttribute('checked', '') : d.removeAttribute('checked'); } else d.setAttribute('value', el.value); }
    else if (el.tagName === 'TEXTAREA') d.textContent = el.value;
    else if (el.tagName === 'SELECT') [...d.options].forEach((o, k) => { el.options[k].selected ? o.setAttribute('selected', '') : o.removeAttribute('selected'); });
  });
  clone.querySelectorAll('script, noscript').forEach((n) => n.remove());
  const attrs = {}; for (const a of document.documentElement.attributes) attrs[a.name] = a.value;
  // State such as the open Inspect drawer lives in attributes of #app, so all of them are kept, not only the class.
  const appAttrs = {}; for (const a of app.attributes) appAttrs[a.name] = a.value;
  return { html: clone.innerHTML, appClass: app.className, appAttrs, attrs, title: document.title };
}
// A whole page (the avatar page, the style guide): the document with canvases drawn as images, scripts removed and form state kept.
function snapshotPageInPage() {
  const marked = [];
  document.documentElement.querySelectorAll('*').forEach((el) => { if (el.scrollTop > 0 && el.scrollHeight > el.clientHeight) { el.setAttribute('data-mockup-scroll', String(Math.round(el.scrollTop))); marked.push(el); } });
  const clone = document.documentElement.cloneNode(true);
  marked.forEach((el) => el.removeAttribute('data-mockup-scroll'));
  const srcCanvases = [...document.querySelectorAll('canvas')], dstCanvases = [...clone.querySelectorAll('canvas')];
  srcCanvases.forEach((c, i) => {
    const img = document.createElement('img');
    img.className = c.className; img.id = c.id;
    const rect = c.getBoundingClientRect();
    img.setAttribute('style', `${c.getAttribute('style') || ''};width:${rect.width}px;height:${rect.height}px;`);
    img.setAttribute('alt', '');
    try { img.src = c.toDataURL('image/webp', 0.9); } catch { /* tainted */ }
    dstCanvases[i].replaceWith(img);
  });
  clone.querySelectorAll('script, noscript').forEach((n) => n.remove());
  return '<!doctype html>' + clone.outerHTML;
}

const helpers = {
  async clickText(page, text, tag) {
    if (FORBIDDEN.test(text) && !READ_ONLY_CLICKS.has(text)) throw new Error(`refused to click "${text}"`);
    const ok = await page.evaluate(({ text, tag }) => {
      const els = [...document.querySelectorAll(tag || 'button, a, [role=button], summary')];
      const el = els.find((e) => (e.textContent || '').replace(/\s+/g, ' ').trim().startsWith(text) && e.offsetParent !== null);
      if (!el) return false; el.scrollIntoView({ block: 'center' }); el.click(); return true;
    }, { text, tag });
    if (!ok) throw new Error(`no "${text}" control on the page`);
  },
  // Walks down the page so anything rendered on scroll exists, then back to the top.
  async primeLazy(page) {
    const h = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
    for (let y = 0; y < h; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await sleep(160); }
    await page.evaluate(() => window.scrollTo(0, 0)); await sleep(500);
  },
};

// ---------------------------------------------------------------- capture
async function capture(browser, screens, voice) {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 2, colorScheme: 'dark', reducedMotion: 'reduce', locale: 'en-GB' });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log(`  page error: ${String(e.message).slice(0, 140)}`));
  const out = [];
  // The product stylesheet is read once from the app itself: every app screen, and the style guide, use it.
  await page.goto(`${BASE}/mission-control#/catalyst/overview`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => document.querySelector('link[rel=stylesheet]'), null, { timeout: 30000 });
  const css = await page.evaluate(async () => { const links = [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href); const texts = []; for (const h of links) texts.push(await (await fetch(h)).text()); return { hrefs: links, text: texts.join('\n') }; });
  for (const sc of screens) {
    try {
      if (sc.kind === 'app') {
        await page.goto('about:blank');
        await page.goto(`${BASE}/mission-control#/${sc.route}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForFunction(() => { const r = document.querySelector('#panel-root'); return r && r.children.length > 0; }, null, { timeout: 30000 }).catch(() => {});
        await sleep(sc.settle || 3500);
        // Some panels probe live systems and show a static skeleton until the answer arrives. Wait for it, so neither the snapshot nor its reference shows a loading state.
        await page.waitForFunction(() => document.querySelectorAll('#panel-root .skeleton, #panel-root [aria-busy="true"]').length === 0, null, { timeout: 25000 }).catch(() => {});
        await sleep(600);
        await helpers.primeLazy(page);
        if (sc.state === 'teams-card') { await helpers.clickText(page, 'Preview the Teams card'); await sleep(1500); }
        if (sc.state === 'unfolded') { await helpers.clickText(page, 'Show how the figure is built'); await sleep(1800); }
        if (sc.state === 'workers-detail') { await helpers.clickText(page, 'Open the detail'); await sleep(1800); }
        // Under reduced motion the Network panel opens on its list twin; the graph is one read-only click away.
        if (sc.state === 'graph') { await helpers.clickText(page, 'View as graph'); await sleep(5000); }
        await page.evaluate(() => window.scrollTo(0, 0)); await sleep(400);
        const live = await page.screenshot({ type: 'png', scale: 'css' });
        const snap = await page.evaluate(snapshotAppInPage);
        if (flag('save-live')) saveLive(sc.id, live);
        out.push({ ...sc, snap, live, text: plain(await page.evaluate(() => document.getElementById('app').innerText)).replace(/\s+/g, ' ').trim().slice(0, 1500) });
        console.log(`ok ${sc.id} (${Math.round(snap.html.length / 1024)} KB of markup)`);
      } else if (sc.kind === 'styleguide') {
        await page.goto('about:blank');
        await page.goto(`${BASE}/mission-control/styleguide`, { waitUntil: 'load', timeout: 60000 });
        await sleep(5000);
        await helpers.primeLazy(page);
        const live = await page.screenshot({ type: 'png', scale: 'css' });
        if (flag('save-live')) saveLive(sc.id, live);
        const html = await page.evaluate(snapshotPageInPage);
        out.push({ ...sc, pageHtml: html, live });
        console.log(`ok ${sc.id} (${Math.round(html.length / 1024)} KB)`);
      } else {
        await page.goto('about:blank');
        await page.goto(`${BASE}/${sc.route}`, { waitUntil: 'load', timeout: 60000 });
        await sleep(4500);
        // Drive the page's own functions with the recorded exchange, so the transcript, activity log and cues are the product's own markup.
        await page.evaluate(({ exchange, variant }) => {
          if (typeof accessibilityPrefs !== 'undefined') {
            accessibilityPrefs.fontSize = variant.fontSize || 'normal'; accessibilityPrefs.highContrast = Boolean(variant.highContrast); accessibilityPrefs.accessibleMode = Boolean(variant.accessibleMode);
            applyAccessibilityPrefs();
          }
          exchange.forEach((item, k) => {
            if (item.ask) addTranscript('user', item.ask);
            (item.tools || []).forEach((name, j) => upsertActivity({ id: `ex-${k}-${j}`, name, status: 'completed', preview: `${name} returned.`, connector: name.includes('Flux') || /Shift/.test(name) ? 'Flux' : 'Study domain pack', mode: 'in-process', durationMs: Math.max(3, Math.round(item.ms / 600)) }));
            addTranscript('assistant', item.reply);
          });
          if (variant.working) { upsertActivity({ id: 'working-1', name: 'runSiteShift', status: 'running', preview: 'Starting the live specialist workers for BE-01.' }); setStatus('Catalyst is working', true); }
          else setStatus('Disconnected', false);
        }, { exchange: voice, variant: sc.variant || {} });
        await sleep(1200);
        const live = await page.screenshot({ type: 'png', scale: 'css' });
        if (flag('save-live')) saveLive(sc.id, live);
        const html = await page.evaluate(snapshotPageInPage);
        out.push({ ...sc, pageHtml: html, live });
        console.log(`ok ${sc.id} (${Math.round(html.length / 1024)} KB)`);
      }
    } catch (e) {
      console.log(`ERR ${sc.id}: ${String(e.message).split('\n')[0].slice(0, 200)}`);
    }
  }
  await context.close();
  return { shots: out, css };
}

// ---------------------------------------------------------------- assemble
const BAR_CSS = fs.readFileSync(path.join(__dirname, 'mockup-runtime.css'), 'utf8');
const RUNTIME_JS = fs.readFileSync(path.join(__dirname, 'mockup-runtime.js'), 'utf8');

// Each large image is stored once. Screens carry a short token instead, and the runtime swaps the data back in when a screen is shown.
const BIG_ASSET = /data:(?:image|font)\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{3000,}/g;
function shareAssets(html, assets) {
  return html.replace(BIG_ASSET, (uri) => {
    const key = crypto.createHash('sha1').update(uri).digest('hex').slice(0, 12);
    assets[key] = uri;
    return `mockasset-${key}`;
  });
}

async function assemble({ shots, css }, meta) {
  let cssText = css.text;
  for (const m of [...cssText.matchAll(/url\((["']?)(\/[^)"']+\.woff2)\1\)/g)]) cssText = cssText.split(m[0]).join(`url(${await inlineAsset(m[2])})`);
  const stylePaths = new Set(css.hrefs.map((h) => new URL(h).pathname));
  // A whole page cannot load anything from the server when it is opened from a file: its stylesheet becomes the mock-up's own (one copy, by token)
  // and the preload hints, which would only fail, are dropped.
  const offlinePage = (html) => html
    .replace(/<link\b[^>]*\brel=["'](?:preload|modulepreload|prefetch)["'][^>]*>\s*/gi, '')
    .replace(/<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi, (tag) => { const href = (tag.match(/\bhref=["']([^"']+)["']/) || [])[1]; return href && stylePaths.has(href.split('?')[0]) ? '<style>mockcss-main</style>' : tag; });
  const screens = [];
  const assets = {};
  for (const s of shots) {
    const base = { id: s.id, kind: s.kind === 'app' ? 'app' : 'page', group: s.group, title: s.title, caption: s.caption, route: s.route || s.id, focus: s.previewFocus || null };
    if (s.kind === 'app') screens.push({ ...base, html: shareAssets(await inlineAssets(s.snap.html), assets), appAttrs: s.snap.appAttrs, attrs: s.snap.attrs, docTitle: s.snap.title });
    else screens.push({ ...base, html: shareAssets(await inlineAssets(offlinePage(s.pageHtml)), assets) });
  }
  const payload = JSON.stringify({ meta, assets, screens }).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const first = shots.find((s) => s.kind === 'app');
  const html = `<!doctype html>
<html lang="en" data-lens="catalyst" data-solid="false" data-calm="false">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Catalyst Mission Control: offline mock-up</title>
<meta name="description" content="A static, offline mock-up of Catalyst Mission Control: snapshots of the real screens on synthetic data. Nothing here is live.">
<style id="mockup-css">${cssText}</style>
<style>${BAR_CSS}</style>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<div id="app" class="${first ? first.snap.appClass : 'app'}"></div>
<iframe id="mockup-page" title="Mock-up page" hidden></iframe>
<div id="mockup-bar"></div>
<div id="mockup-toast" role="status" aria-live="polite"></div>
<script id="mockup-data" type="application/json">${payload}</script>
<script>${RUNTIME_JS}</script>
</body>
</html>
`;
  fs.writeFileSync(OUT_HTML, html);
  return { bytes: Buffer.byteLength(html), screens };
}

function writeIndex(meta, shots) {
  const groups = [...new Set(shots.map((s) => s.group))];
  const lines = [
    '# Catalyst Mission Control: offline mock-up (screen index)', '',
    `This is the Markdown copy of what \`catalyst-mission-control-mockup.html\` contains. It was built on ${meta.capturedAt} from build \`${meta.build}\` of the Catalyst Mission Control product, running as a local development server on synthetic data. Nothing in the mock-up is live.`, '',
    ...groups.flatMap((g) => [`## ${g}`, '', '| Screen | Opens at | What it shows |', '|---|---|---|', ...shots.filter((s) => s.group === g).map((s) => `| ${s.title} | \`#/${s.id}\` | ${s.caption} |`), '']),
    'Open a screen directly with `catalyst-mission-control-mockup.html#/<id>`, for example `#/catalyst/cost`.', '',
  ];
  fs.writeFileSync(path.join(__dirname, 'SCREENS.md'), lines.join('\n'));
}

// ---------------------------------------------------------------- previews and verification
async function renderMockup(browser, ids, perScreen) {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'reduce', locale: 'en-GB' });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 140))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 140)); });
  const fileUrl = 'file:///' + OUT_HTML.replace(/\\/g, '/');
  const results = [];
  for (const id of ids) {
    await page.goto('about:blank');
    await page.goto(`${fileUrl}#/${id}`, { waitUntil: 'load' });
    await sleep(700);
    results.push(await perScreen(page, id));
  }
  await context.close();
  return { results, errors };
}
async function diffScore(a, b) {
  const A = await sharp(a).resize(VIEW.width, VIEW.height, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  const B = await sharp(b).resize(VIEW.width, VIEW.height, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  let diff = 0, sum = 0;
  for (let i = 0; i < A.length; i += 3) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); sum += d; if (d > 24) diff++; }
  return { meanAbs: +(sum / (A.length / 3)).toFixed(2), pctDiffering: +((diff / (A.length / 3)) * 100).toFixed(2) };
}

(async () => {
  if (flag('list')) { console.log(SCREENS.map((s) => s.id).join('\n')); return; }
  const health = await fetch(`${BASE}/api/health`).then((r) => r.status).catch(() => 0);
  if (health !== 200) throw new Error(`no Catalyst server answered at ${BASE} (start a fresh development server, see the header of this file)`);
  const screens = SCREENS.filter((s) => !ONLY || ONLY.includes(s.id));
  const build = buildId();
  const capturedAt = new Date().toISOString().replace(/\..*/, 'Z');

  let voice = [];
  if (!flag('no-prepare')) {
    seed();
    await liveShift();
    try { voice = await voiceExchange(); fs.writeFileSync(path.join(__dirname, '.voice-exchange.json'), JSON.stringify(voice, null, 2)); } catch (e) { console.log(`voice exchange skipped: ${e.message}`); }
  }
  if (!voice.length && fs.existsSync(path.join(__dirname, '.voice-exchange.json'))) voice = JSON.parse(fs.readFileSync(path.join(__dirname, '.voice-exchange.json'), 'utf8'));

  const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run', '--no-default-browser-check'] });
  try {
    const got = await capture(browser, screens, voice);
    const meta = { build, capturedAt, base: 'a local development server of the Catalyst product (synthetic data)' };
    const { bytes } = await assemble(got, meta);
    console.log(`wrote ${path.relative(ROOT, OUT_HTML)} (${(bytes / 1048576).toFixed(1)} MB, ${got.shots.length} screens)`);
    if (!ONLY) writeIndex(meta, got.shots);

    if (flag('previews') || flag('verify')) {
      const ids = got.shots.map((s) => s.id);
      const liveBy = new Map(got.shots.filter((s) => s.live).map((s) => [s.id, s.live]));
      if (flag('previews')) fs.mkdirSync(PREVIEWS, { recursive: true });
      const { results, errors } = await renderMockup(browser, ids, async (page, id) => {
        // The like-for-like score is taken with the "Offline mock-up" pill hidden. Previews keep the pill, so nobody takes a screenshot for the live
        // product, and some scroll to the part that is the point of the screen.
        await page.addStyleTag({ content: '#mockup-bar{visibility:hidden!important}' });
        // The reference shot is taken at the top of the page, so the comparison is too (some states open scrolled to their point).
        await page.evaluate(() => window.scrollTo(0, 0));
        await sleep(200);
        const shot = await page.screenshot({ type: 'png' });
        const score = liveBy.has(id) ? await diffScore(liveBy.get(id), shot) : null;
        if (flag('previews')) {
          await page.addStyleTag({ content: '#mockup-bar{visibility:visible!important}' });
          const def = SCREENS.find((s) => s.id === id);
          if (def && def.previewFocus) await page.evaluate((sel) => { const el = document.querySelector(sel); if (el) { el.style.scrollMarginTop = '72px'; el.scrollIntoView({ block: 'start' }); } }, def.previewFocus);
          await sleep(300);
          await sharp(await page.screenshot({ type: 'png' })).png({ palette: true, quality: 92, compressionLevel: 9, effort: 8 }).toFile(path.join(PREVIEWS, `${id.replace(/\//g, '__')}.png`));
        }
        return { id, score };
      });
      if (flag('verify')) {
        console.log('\nlike-for-like check: the mock-up rendered at 1440x900 against the live page it was taken from');
        for (const r of results) if (r.score) console.log(`  ${r.id.padEnd(34)} mean difference ${String(r.score.meanAbs).padStart(5)} / 255, ${String(r.score.pctDiffering).padStart(5)}% of pixels differ visibly`);
      }
      if (errors.length) console.log(`page errors in the mock-up: ${[...new Set(errors)].slice(0, 6).join(' | ')}`);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
