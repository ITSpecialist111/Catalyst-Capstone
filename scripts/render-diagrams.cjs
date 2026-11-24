'use strict';
// Draws docs/images/architecture-topology.svg (and, with --png, the same picture as a PNG) from the data below.
//
//   node scripts/render-diagrams.cjs            write the SVG
//   node scripts/render-diagrams.cjs --png      also write the PNG (needs deck/node_modules and Chrome, see deck/package.json)
//
// The picture says what runs where and what is real, so every card carries one of five states: a live Azure service, a live stand-in that holds
// synthetic data, a simulated or fixture source, something designed but not built, or a person. Text is wrapped here with a deliberately wide
// character width and the script fails when a card's text does not fit, so the SVG holds up in any system font (GitHub shows it with its own).
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs', 'images');
const FONT = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const CHAR = 0.57; // average glyph width as a fraction of the font size (wide on purpose)

// Rows, top to bottom. Each row's label sits 14 px above its panel; the height of the picture follows from them.
const W = 1800;
const R1 = 138, H1 = 150;
const P2 = R1 + H1 + 66, HP2 = 286;
const P3 = P2 + HP2 + 66, HP3 = 506;
const Y4 = P3 + HP3 + 36, R4 = Y4 + 14, H4 = 112;
const LY = R4 + H4 + 40;
const H = LY + 30;

const C = { bg: '#0b0f17', panel: '#0f1522', panelStroke: '#27324d', card: '#141c2c', text: '#eef2f9', sub: '#b4bdd0', teal: '#36c2b4', amber: '#f5b942', grey: '#8b95a8', dim: '#6b7488', blue: '#6ea8fe' };
const STATUS = {
  live: { stroke: C.teal, tag: 'LIVE', tagColor: C.teal, dash: '' },
  standin: { stroke: C.teal, tag: 'LIVE STAND-IN, SYNTHETIC DATA', tagColor: C.amber, dash: '' },
  third: { stroke: C.teal, tag: 'LIVE, THIRD PARTY', tagColor: C.teal, dash: '' },
  sim: { stroke: C.grey, tag: 'SIMULATED', tagColor: C.sub, dash: '7 5' },
  fixture: { stroke: C.grey, tag: 'FIXTURES', tagColor: C.sub, dash: '7 5' },
  none: { stroke: C.dim, tag: 'NOT BUILT OR NOT RUN', tagColor: C.sub, dash: '2 5' },
  person: { stroke: C.amber, tag: 'PERSON', tagColor: C.amber, dash: '' },
  info: { stroke: C.panelStroke, tag: '', tagColor: C.sub, dash: '' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function wrap(text, width, size) {
  const max = Math.max(8, Math.floor(width / (size * CHAR)));
  const lines = []; let line = '';
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

const parts = [];
const add = (s) => parts.push(s);
const problems = [];

function panel({ x, y, w, h, title, sub }) {
  add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${C.panel}" stroke="${C.panelStroke}" stroke-width="1.5"/>`);
  add(`<text x="${x + 20}" y="${y + 30}" font-size="15" font-weight="700" fill="${C.text}" letter-spacing="0.2">${esc(title)}</text>`);
  if (sub) {
    const lines = wrap(sub, w - 40, 12.5);
    lines.forEach((l, i) => add(`<text x="${x + 20}" y="${y + 50 + i * 17}" font-size="12.5" fill="${C.sub}">${esc(l)}</text>`));
    if (lines.length > 1) problems.push(`panel "${title}": the sub-title wraps to ${lines.length} lines and the cards below assume one`);
  }
}

function card({ x, y, w, h, title, body, status = 'live', bodySize = 12.5 }) {
  const s = STATUS[status];
  add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${C.card}" stroke="${s.stroke}" stroke-width="${status === 'info' ? 1.25 : 2}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`);
  let cy = y + 27;
  if (s.tag) { add(`<text x="${x + 16}" y="${cy}" font-size="10.5" font-weight="700" fill="${s.tagColor}" letter-spacing="0.9">${esc(s.tag)}</text>`); cy += 21; }
  for (const line of wrap(title, w - 32, 15.5)) { add(`<text x="${x + 16}" y="${cy}" font-size="15.5" font-weight="700" fill="${C.text}">${esc(line)}</text>`); cy += 20; }
  cy += 2;
  for (const line of wrap(body, w - 32, bodySize)) { add(`<text x="${x + 16}" y="${cy}" font-size="${bodySize}" fill="${C.sub}">${esc(line)}</text>`); cy += bodySize + 5; }
  const used = cy - (bodySize + 5) + 12 - y;
  if (used > h) problems.push(`card "${title}" needs ${Math.round(used)}px but is ${h}px high`);
}

function arrow({ x1, y1, x2, y2, label, both = false, labelAt = 0.5, labelW }) {
  add(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.blue}" stroke-width="2.25" marker-end="url(#ah)"${both ? ' marker-start="url(#ah-start)"' : ''}/>`);
  if (!label) return;
  const lx = x1 + (x2 - x1) * labelAt, ly = y1 + (y2 - y1) * labelAt;
  const lines = Array.isArray(label) ? label : [label];
  const widest = labelW || Math.max(...lines.map((l) => l.length)) * 11 * CHAR + 18;
  const hgt = lines.length * 15 + 8;
  add(`<rect x="${lx - widest / 2}" y="${ly - hgt / 2}" width="${widest}" height="${hgt}" rx="6" fill="${C.bg}" stroke="${C.panelStroke}"/>`);
  lines.forEach((l, i) => add(`<text x="${lx}" y="${ly - hgt / 2 + 17 + i * 15}" font-size="11" text-anchor="middle" fill="${C.text}">${esc(l)}</text>`));
}

const rowLabel = (x, y, text) => add(`<text x="${x}" y="${y}" font-size="12" font-weight="700" fill="${C.teal}" letter-spacing="1.4">${esc(text)}</text>`);

// ------------------------------------------------------------------ the picture
add(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d" font-family="${FONT}">`);
add(`<title id="t">Catalyst on Azure: where each part runs</title>`);
add(`<desc id="d">A topology of the Catalyst capstone. People and channels (an approver, Mission Control, the avatar pages, Microsoft Teams) reach two App Service hosts: catalyst-mission-control, with its reasoning loop, governance layer, deterministic Flux engine, voice proxy, and provenance and audit, and catalyst-a365, the Agent 365 AI-teammate host. The hosts use Microsoft and partner services: Azure AI Foundry with Voice Live, Azure Speech avatar, D-ID, Azure Communication Services, Microsoft Graph and Entra ID, plus simulated Work IQ, Foundry IQ, Fabric IQ and Microsoft IQ tools. Catalyst dispatches specialist tasks with its managed identity to a gateway Container App, which writes a task to Cosmos DB and a message to a queue. KEDA starts a Container Apps Job, one task per execution, which calls a gpt-5-mini model and reads four live stand-in systems with read-only tools, then writes its result to Blob Storage. Every card is marked as a live Azure service, a live stand-in with synthetic data, simulated or a fixture, not built, or a person.</desc>`);
add(`<defs><marker id="ah" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="${C.blue}"/></marker><marker id="ah-start" markerWidth="10" markerHeight="8" refX="1" refY="4" orient="auto-start-reverse"><path d="M10,0 L0,4 L10,8 z" fill="${C.blue}"/></marker></defs>`);
add(`<rect width="${W}" height="${H}" fill="${C.bg}"/>`);
add(`<text x="40" y="54" font-size="30" font-weight="700" fill="${C.text}">Catalyst on Azure: where each part runs</text>`);
add(`<text x="40" y="82" font-size="14" fill="${C.sub}">Zennevalle Pharma NV (fictional) · Capstone Case Study 7 · Diamond tenant · all data is synthetic, and every figure is labelled synthetic, estimated or measured</text>`);

// Row 1: people and channels
rowLabel(40, R1 - 14, 'PEOPLE AND CHANNELS');
card({ x: 40, y: R1, w: 340, h: H1, title: 'Approver, site lead, executive', status: 'person', body: 'Every L2 and L3 gate has a named human owner who signs in with Entra. The model can never record a decision.' });
card({ x: 410, y: R1, w: 340, h: H1, title: 'Mission Control in a browser', status: 'live', body: 'Catalyst lens: Overview, Flux, Gates, Work, Impact, Cost, Mind, Network, Voice, Profile. Operations lens: seven clinical views.' });
card({ x: 780, y: R1, w: 340, h: H1, title: 'Avatar pages in a browser', status: 'live', body: 'An Azure Speech avatar and a D-ID presenter, with the transcript streaming beside the voice. Accessible mode, text size and high contrast.' });
card({ x: 1230, y: R1, w: 530, h: H1, title: 'Microsoft Teams', status: 'live', body: 'Gate cards are built and unit-tested; delivery to a real recipient was not verified live. The approver decides against the digest shown. Catalyst can also place a call to the approver (one connected on 22 Nov); that call has no lookup tools.' });

// Row 2: the hosts
panel({ x: 40, y: P2, w: 1150, h: HP2, title: 'catalyst-mission-control', sub: 'Azure App Service F1 (one plan), Sweden Central · Node 22, Express, Microsoft 365 Agents SDK · keyless: managed identity in Azure' });
const sy = P2 + 66, sh = HP2 - 82, sw = 213;
[
  ['Reasoning loop', 'Azure OpenAI tool calling inside the Agents SDK host. Zod validates the clinical, portfolio, report, IQ and Flux tool inputs.'],
  ['Governance', 'Unknown tools are refused; the email, message and calendar tools are draft-only. Approval tools are hidden from and denied to the model. A decision carries the digest the approver saw.'],
  ['Flux engine', 'Deterministic. Decides which specialists run and keeps every finding, owner and gate level. Makes zero model calls.'],
  ['Voice proxy', 'VoiceTurnGate decides when a reply starts. The prompt asks for 20 to 40 words; replies measured 32 to 76. Tool calls are shown beside the voice.'],
  ['Provenance, cost, audit', 'Synthetic, Estimated, Measured, Target or Sourced on every figure. One redaction path and a correlation ID on every event.'],
].forEach(([t, b], i) => card({ x: 54 + i * (sw + 11), y: sy, w: sw, h: sh, title: t, body: b, status: 'live', bodySize: 12 }));
panel({ x: 1230, y: P2, w: 530, h: HP2, title: 'catalyst-a365', sub: 'A second App Service on the same F1 plan' });
card({ x: 1244, y: sy, w: 502, h: sh, title: 'Agent 365 AI teammate', status: 'live', body: 'Its own blueprint and messaging endpoint on the Agent 365 SDK. The same governed loop; notifications get a read-only tool allowlist and produce drafts only. Its managed identity can dispatch workers. Creating the instance in Teams is an admin step, and Teams chat starting a shift was not verified.' });

// Row 3: services and the worker plane
panel({ x: 40, y: P3, w: 900, h: HP3, title: 'Microsoft and partner services', sub: 'Reached with a managed identity or a scoped key; nothing is stored in code' });
const cw = 284, ch = 142, cx0 = 54, cy0 = P3 + 66;
[
  ['Azure AI Foundry, gpt-5', 'Voice Live holds the spoken conversation and does not answer by itself. gpt-realtime-mini speaks on Teams calls. East US 2.', 'live'],
  ['Azure Speech avatar', 'The talking face on the Azure avatar page. Speech runs in East US 2.', 'live'],
  ['D-ID presenter', 'A second, third-party talking face on the D-ID page. Its client key is restricted to the Catalyst host.', 'third'],
  ['Azure Communication Services', 'Call Automation places the call into Teams through a Teams resource account bound to this ACS resource. Europe data location.', 'live'],
  ['Microsoft Graph', 'Where configured: people lookup, mail and Teams chat. Delivery to a real recipient was not verified live.', 'live'],
  ['Microsoft Entra ID', 'Sign-in, managed identities and the gateway roles Dispatch and Admin. No real signed-in session on record.', 'live'],
].forEach(([t, b, st], i) => card({ x: cx0 + (i % 3) * (cw + 8), y: cy0 + Math.floor(i / 3) * (ch + 10), w: cw, h: ch, title: t, body: b, status: st, bodySize: 12 }));
const iqY = cy0 + 2 * (ch + 10);
card({ x: 54, y: iqY, w: 872, h: P3 + HP3 - iqY - 14, title: 'Work IQ, Foundry IQ, Fabric IQ and Microsoft IQ tools', status: 'sim', body: 'Always answered from the synthetic domain pack, whatever is configured. Each statement names one source, and the Voice panel lists what is configured, simulated or missing.', bodySize: 12 });

const WX = 980, WW = 780, WA = 186, GAP = 46, WB = HP3 - (66 + WA + GAP) - 14;
panel({ x: WX, y: P3, w: WW, h: HP3, title: 'Ephemeral specialist worker plane', sub: 'Container Apps, East US 2, private data plane. A specialist exists only while its task runs' });
card({ x: WX + 14, y: P3 + 66, w: 236, h: WA, title: 'catalyst-flux-gateway', status: 'live', body: 'The only public entry. Validates the Entra token itself. Mints persona, tools, limits and scope from a server-owned catalogue; any extra field is refused.', bodySize: 12 });
card({ x: WX + 270, y: P3 + 66, w: 236, h: WA, title: 'Cosmos DB and Queue Storage', status: 'live', body: 'Task state and usage in Cosmos. The task message waits in a queue that refuses new work at 40.', bodySize: 12 });
card({ x: WX + 526, y: P3 + 66, w: 240, h: WA, title: 'catalyst-specialist-job', status: 'live', body: 'KEDA starts one Container Apps Job execution per task, 0.5 vCPU and 1 GiB, up to 10 at once, and back to zero. Microsoft Agent Framework agent.', bodySize: 12 });
const wy = P3 + 66 + WA + GAP;
card({ x: WX + 14, y: wy, w: 330, h: WB, title: 'Four systems, read-only and site-scoped', status: 'standin', body: 'eTMF on Blob Storage; CTMS, EDC and the CTIS preparation calendar on Cosmos DB. Private endpoints and managed identity. Every tool result carries an evidence reference.', bodySize: 12 });
card({ x: WX + 364, y: wy, w: 190, h: WB, title: 'gpt-5-mini', status: 'live', body: 'Through Foundry. At most 150 s, 3,000 output tokens and 8 tool calls per task.', bodySize: 12 });
card({ x: WX + 574, y: wy, w: 192, h: WB, title: 'Blob, create-only', status: 'live', body: 'The result lands as a draft on a pending gate. A named person decides; nothing is sent or approved by a model.', bodySize: 12 });

// Row 4: observability, fixtures, not built
rowLabel(40, Y4, 'AROUND THE EDGES');
card({ x: 40, y: R4, w: 560, h: H4, title: 'Observability and audit', status: 'info', body: 'Application Insights and Log Analytics; audit events with correlation IDs; every tool call in Agent Mind.', bodySize: 12 });
card({ x: 620, y: R4, w: 560, h: H4, title: 'The other nine of thirteen systems', status: 'fixture', body: 'Answer from the Catalyst domain pack and are labelled fixtures. No sponsor system is read.', bodySize: 12 });
card({ x: 1200, y: R4, w: 560, h: H4, title: 'Designed, not built or not run', status: 'none', body: '900-site scale; FlightDeck on Dataverse; Teams chat starting a shift; durable state; L2 gates on the Teams call, Planner, Word and callbacks.', bodySize: 12 });

// Arrows between rows, then inside the worker plane. Arrows between rows end at a panel's edge, so none crosses text.
arrow({ x1: 580, y1: R1 + H1, x2: 580, y2: P2, label: 'HTTPS, Entra sign-in', labelW: 130 });
arrow({ x1: 950, y1: R1 + H1, x2: 950, y2: P2, label: ['WebSocket: voice', 'and transcript'], labelW: 122 });
arrow({ x1: 1495, y1: R1 + H1, x2: 1495, y2: P2, both: true, label: 'cards, messages, a call', labelW: 150 });
arrow({ x1: 490, y1: P2 + HP2, x2: 490, y2: P3, label: 'managed identity', labelW: 112 });
arrow({ x1: 1100, y1: P2 + HP2, x2: 1100, y2: P3, both: true, label: ['Entra token, no secret:', 'task out, result back'], labelW: 152 });
// Gateway to Cosmos and queue to job, left to right.
arrow({ x1: WX + 250, y1: P3 + 66 + WA / 2, x2: WX + 270, y2: P3 + 66 + WA / 2 });
arrow({ x1: WX + 506, y1: P3 + 66 + WA / 2, x2: WX + 526, y2: P3 + 66 + WA / 2 });
// The job's three connections leave it on one bus and drop straight into their cards.
const busY = P3 + 66 + WA + 16, jobX = WX + 646;
const drops = [[WX + 179, 'read-only tools', 104], [WX + 459, 'model', 56], [WX + 670, 'result', 56]];
const bus = (x1, y1, x2, y2) => add(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.blue}" stroke-width="2.25"/>`);
bus(jobX, P3 + 66 + WA, jobX, busY);
bus(drops[0][0], busY, drops[2][0], busY);
drops.forEach(([x, label, lw]) => arrow({ x1: x, y1: busY, x2: x, y2: wy, label, labelAt: 0.5, labelW: lw }));

// Key
add(`<text x="40" y="${LY + 5}" font-size="12" font-weight="700" fill="${C.sub}">KEY</text>`);
[['live', 'Live Azure service'], ['standin', 'Live stand-in, synthetic data'], ['sim', 'Simulated or fixture'], ['none', 'Not built or not run'], ['person', 'A person']].forEach(([st, label], i) => {
  const lx = 96 + i * 300, s = STATUS[st];
  add(`<rect x="${lx}" y="${LY - 8}" width="34" height="18" rx="5" fill="${C.card}" stroke="${s.stroke}" stroke-width="2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`);
  add(`<text x="${lx + 44}" y="${LY + 5}" font-size="12.5" fill="${C.sub}">${esc(label)}</text>`);
});
add('</svg>');

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
fs.mkdirSync(OUT_DIR, { recursive: true });
const svgPath = path.join(OUT_DIR, 'architecture-topology.svg');
fs.writeFileSync(svgPath, parts.join('\n') + '\n');
console.log(`wrote ${path.relative(ROOT, svgPath)} (${W}x${H}, ${Math.round(fs.statSync(svgPath).size / 1024)} KB)`);

if (process.argv.includes('--png')) {
  (async () => {
    const { chromium } = require(path.join(ROOT, 'deck', 'node_modules', 'playwright-core'));
    const chrome = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    const browser = await chromium.launch({ executablePath: chrome, headless: true });
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
    await page.goto('file:///' + svgPath.replace(/\\/g, '/'));
    const pngPath = path.join(OUT_DIR, 'architecture-topology.png');
    await page.screenshot({ path: pngPath, type: 'png' });
    await browser.close();
    console.log(`wrote ${path.relative(ROOT, pngPath)} (${Math.round(fs.statSync(pngPath).size / 1024)} KB)`);
  })();
}
