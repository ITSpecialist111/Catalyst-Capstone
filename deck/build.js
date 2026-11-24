'use strict';
// Single source for the Catalyst Capstone decks: builds the PPTX files and their Markdown copies (speaker notes included).
//
//   node deck\build.js                       all four decks: Live-Visual, Takeaway, Panel and Demo back-up (written into deck\)
//   node deck\build.js live                  only the Live-Visual deck; also `takeaway`, `panel`, `demo` (names can be combined)
//   node deck\build.js live --out X.pptx     write one deck elsewhere; its .md copy follows the .pptx name
//   DECK=live node deck\build.js [out.pptx]  the older single-deck form, still accepted (no DECK = take-away deck)
//
// Photoreal plates, cut-outs and films come from art/photoreal (read only, see photoreal.js). pptxgenjs has no Morph or
// video-timing API, so after each deck is written postprocess_pptx.py adds them (needs Python 3 with lxml). Film poster frames and
// lengths come from ffmpeg/ffprobe on PATH; a film that is missing keeps its still. Nothing is written into art/photoreal; derived
// images are cached in node_modules/.cache/deck-build.
// Mission Control screenshots (take-away deck) are the redesigned interface, captured by `node deck\capture-ui.js` into shots/ui.
// The demo back-up deck (15 minutes, demo-slides.js) uses its own captures, with numbered highlight boxes and one real voice exchange: `node deck\capture-demo.js` into shots/demo.
// Figures that change over time (the ACT EU median, the modelled pilot economics) live in facts.js.
// Slide content lives in this file (detail slides, screenshot slides) and in photoreal-slides.js (the photoreal slides).
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const fa = require('react-icons/fa');
const PR = require('./photoreal');
const { actEu: A, pilot: P, economics: E, text: T, plane: L } = require('./facts');
const PF = require('./proof-chart');
// One shift of five specialists, rounded the way the slides say it: the middle of the measured ranges in facts.js.
const SHIFT = { usd: `US$${((L.usd.low + L.usd.high) / 2).toFixed(3)}`, tokens: (Math.round((L.tokens.low + L.tokens.high) / 2000) * 1000).toLocaleString('en-GB'), runs: ({ 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' })[L.runs] || String(L.runs) };
// "about 9 to 14 s per specialist": the per-specialist half of the facts.js wording, so it follows facts.js.
const PER_SPEC = L.workerSeconds.text.split(', ').pop();

const DECKS = {
  live: { file: 'Catalyst-Capstone-Live-Visual.pptx', mdTitle: 'Catalyst: Capstone live visual deck' },
  takeaway: { file: 'Catalyst-Capstone-Takeaway.pptx', mdTitle: 'Catalyst: Capstone take-away deck' },
  panel: { file: 'Catalyst-Capstone-Panel-Deck.pptx', mdTitle: 'Catalyst: Capstone panel deck' },
  demo: { file: 'Catalyst-Capstone-Demo-Backup.pptx', mdTitle: 'Catalyst: Capstone demo back-up deck (15 minutes)' },
};

// ---------------------------------------------------------------- Mission Control screenshots (redesigned UI)
// The one place that maps screenshot keys to files. `node deck\capture-ui.js` writes shots/ui (PNGs plus manifest.json with the
// alt text and short caption of each shot). To use other captures, change `dir`: sizes, alt text and captions are read from
// there, so nothing else needs to change.
const SCREENSHOTS = {
  dir: path.join(__dirname, 'shots', 'ui'),
  _manifest: null,
  manifest() {
    if (!this._manifest) {
      const f = path.join(this.dir, 'manifest.json');
      if (!fs.existsSync(f)) throw new Error(`Mission Control screenshots not found in ${this.dir}. Capture them first: node deck\\capture-ui.js (it needs the Catalyst Mission Control server, see its header).`);
      this._manifest = JSON.parse(fs.readFileSync(f, 'utf8'));
    }
    return this._manifest;
  },
  meta(key) { const m = this.manifest()[key]; if (!m) throw new Error(`screenshot "${key}" is not in ${path.join(this.dir, 'manifest.json')}`); return m; },
  file(key) { return path.join(this.dir, this.meta(key).file); },
  size(key) { const b = fs.readFileSync(this.file(key)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }, // PNG IHDR
  alt(key) { return this.meta(key).alt; },
  caption(key) { return this.meta(key).caption; },
  build() { return this.manifest().overview.build; },
};
const CROP = (k) => SCREENSHOTS.file(k);

// ---------------------------------------------------------------- Live demo link (shown as text, hyperlink and QR code)
const DEMO_URL = 'https://catalyst-mission-control.azurewebsites.net/mission-control';
const DEMO_HOST = 'catalyst-mission-control.azurewebsites.net/mission-control';
const SHOWCASE_URL = 'https://ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io/mission-control?view=showcase';

const K = { ink: '0A1A33', panel: '12305A', faint: '1E4478', cyan: '5CC8E8', soft: '9FDDF2', amber: 'F5B942', white: 'FFFFFF',
  paper: 'F3F6FA', card: 'FFFFFF', text: '0A1A33', muted: '5B6B82', line: 'D5DEE9', green: '2E9E7B', red: 'C8453F' };
const HEAD = 'Georgia', BODY = 'Calibri';
const FOOT = 'Catalyst · Zennevalle Pharma NV (fictional sponsor) · synthetic demonstration data';
// Every screenshot slide says which capture it is: the build and the day are read from the capture manifest, and the captures predate the live workers.
const captureOf = () => `Catalyst build ${SCREENSHOTS.build()}, ${PF.dayOf(SCREENSHOTS.manifest().overview.capturedAt)}, before the live workers`;
const footUI = () => `Real capture, ${captureOf()} \u00B7 Zennevalle Pharma NV (fictional sponsor) \u00B7 synthetic data \u00B7 AI portraits`;

const iconCache = {};
async function icon(name, color) {
  const key = name + color;
  if (!iconCache[key]) {
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(fa[name], { color: '#' + color, size: '256' }));
    iconCache[key] = 'image/png;base64,' + (await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64');
  }
  return iconCache[key];
}

// ---------------------------------------------------------------- per-deck state
let pres, n, md, post, info, kind;
function startDeck(k) {
  kind = k;
  pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';
  pres.title = 'Catalyst: autonomous clinical-trial site operations (Capstone Case Study 7)';
  pres.author = 'Capstone panel';
  n = 0;
  md = [];
  timed = [];
  post = { slides: {}, dedupe: true }; // handed to postprocess_pptx.py: transitions, film timing
  info = {}; // per slide: pictures (file + alt), films, transition, for the Markdown copy
}
const slideInfo = (i) => (info[i] = info[i] || { pics: [], films: [], icons: 0, transition: '' });
const CGI_NOTE = 'Illustrative CGI render. Synthetic data.';
// Footer for slides that carry a render but no standard footer (covers).
function cgiNote(s, color, x, y, w = 4.4) {
  s.addText(CGI_NOTE, { x, y, w, h: 0.22, fontFace: BODY, fontSize: 9, italic: true, color, margin: 0, objectName: 'cgi-note' });
}

function base(def) {
  const s = pres.addSlide();
  n += 1;
  s._n = n;
  s._def = def;
  s.background = { color: def.bg || (def.dark ? K.ink : K.paper) };
  // Every picture is recorded (file + alt text) for the Markdown copy; icons are decorative.
  const add = s.addImage.bind(s);
  s.addImage = (o) => {
    const si = slideInfo(s._n);
    if (o.altText === '__decorative__') si.icons += 1;
    else si.pics.push({ file: o.src ? path.relative(__dirname, o.src) : o.path ? path.relative(__dirname, o.path) : 'embedded image', alt: o.altText || '', name: o.objectName || '' });
    return add(o);
  };
  if (def.foot !== false) {
    s.addText(def.footText || FOOT, { x: 0.5, y: 5.28, w: 7.5, h: 0.22, fontFace: BODY, fontSize: 8, color: def.dark ? K.soft : K.muted, margin: 0 });
    s.addText(String(n), { x: 9.0, y: 5.28, w: 0.5, h: 0.22, fontFace: BODY, fontSize: 8, color: def.dark ? K.soft : K.muted, align: 'right', margin: 0 });
    if (def.render) s.addText(CGI_NOTE, { x: 5.4, y: 5.28, w: 3.5, h: 0.22, fontFace: BODY, fontSize: 8, italic: true, color: def.dark ? K.soft : K.muted, align: 'right', margin: 0, objectName: 'cgi-note' });
  }
  return s;
}
function head(s, def) {
  const nm = def.pair ? { kick: '!!kicker', head: '!!headline' } : {}; // same names on both slides of a Morph pair
  s.addText(def.kicker.toUpperCase(), { x: 0.5, y: 0.3, w: 9, h: 0.25, fontFace: BODY, fontSize: 10, bold: true, charSpacing: 4, color: def.dark ? K.cyan : K.faint, margin: 0, objectName: nm.kick });
  s.addText(def.title, { x: 0.5, y: 0.55, w: def.titleW || 9, h: def.titleH || 0.95, fontFace: HEAD, fontSize: def.titleSize || 26, bold: true, color: def.dark ? K.white : K.ink, valign: 'top', margin: 0, objectName: nm.head });
}
async function bubble(s, name, x, y, d, bg, fg) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } });
  s.addImage({ data: await icon(name, fg), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5, altText: '__decorative__' });
}
const shadow = () => ({ type: 'outer', color: '000000', blur: 6, offset: 2, angle: 135, opacity: 0.12 });
function card(s, x, y, w, h, o = {}) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: o.fill || K.card }, line: { color: o.line || K.line, width: 0.75 }, shadow: o.noShadow ? undefined : shadow() });
  if (o.bar) s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.07, h, fill: { color: o.bar }, line: { color: o.bar, width: 0 } });
}
function stat(s, x, y, w, value, label, o = {}) {
  s.addText(value, { x, y, w, h: o.vh || 0.8, fontFace: HEAD, fontSize: o.size || 44, bold: true, color: o.color || K.cyan, margin: 0, valign: 'middle' });
  s.addText(label, { x, y: y + (o.vh || 0.8), w, h: o.lh || 0.55, fontFace: BODY, fontSize: o.lsize || 11.5, color: o.lcolor || K.soft, margin: 0, valign: 'top' });
}

// Transitions (applied by postprocess_pptx.py): Morph where adjacent slides share `!!`-named objects, Fade elsewhere.
function transition(s, type, ms) {
  post.slides[s._n] = Object.assign(post.slides[s._n] || {}, { transition: { type, ms: ms || (type === 'morph' ? 1800 : 700) } });
  slideInfo(s._n).transition = type === 'morph' ? `Morph (by object, ${ms || 1800} ms)` : 'Fade';
}
// Films: embedded with a poster frame (first frame), started automatically on slide entry, muted. `loop:false` plays once and
// holds the last frame; `chain:true` waits for the previous film on the slide to end. Returns false (and the slide keeps its
// still) when the file is absent, so slides can list a film before the render exists.
function film(s, o) {
  const f = PR.film(o.key);
  if (!f) { console.log(`  film ${o.key} not found: slide ${s._n} keeps its still`); return false; }
  const meta = PR.filmInfo(f.file);
  const cover = PR.posterOf(f.file);
  if (!cover) { console.log(`  film ${o.key}: ffmpeg unavailable, poster frame missing: slide ${s._n} keeps its still`); return false; }
  const name = o.name || 'film';
  const alt = o.alt || f.alt || `Film ${o.key} (illustrative CGI render).`;
  s.addMedia({ type: 'video', path: f.file, cover, x: o.x, y: o.y, w: o.w, h: o.h, objectName: name });
  const loop = o.loop === true;
  post.slides[s._n] = post.slides[s._n] || {};
  (post.slides[s._n].videos = post.slides[s._n].videos || []).push({ name, alt, loop, chain: !!o.chain, durMs: meta.durMs });
  slideInfo(s._n).films.push({ file: path.relative(__dirname, f.file), alt, loop, chain: !!o.chain, draft: f.draft, size: `${meta.width}x${meta.height}`, dur: (meta.durMs / 1000).toFixed(1) });
  return true;
}
// Timing tags are read off each slide's own notes (spoken words at the Demo deck's pace, to the nearest 15 s), never typed: a typed tag once read 1:30
// over a 3:45 talk-track. `minutes: true` marks a slide as timed; `minutes: 'm:ss'` is a fixed duration (the demo run-of-show is 15:00 by definition).
const PACE_WPM = 144;
let timed = [];
const spokenWordCount = (t) => t.replace(/\[[^\]]*\]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
const clock = (secs) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
function timingOf(def) {
  if (!def.minutes) return null;
  if (typeof def.minutes === 'string') return { text: def.minutes, secs: 0 };
  const secs = Math.max(15, Math.round(spokenWordCount(def.notes) / PACE_WPM * 4) * 15);
  return { text: clock(secs), secs };
}
function reg(def, bodyMd) {
  const si = slideInfo(n);
  const missing = si.pics.filter((p) => !p.alt.trim());
  if (missing.length) throw new Error(`slide ${n} (${def.title}): picture without alt text: ${missing.map((p) => p.file).join(', ')}`);
  const lines = [];
  for (const p of si.pics) lines.push(`- Picture: \`${p.file.replace(/\\/g, '/')}\`${p.name ? ` (object \`${p.name}\`)` : ''}. Alt text: ${p.alt}`);
  for (const f of si.films) lines.push(`- Film: \`${f.file.replace(/\\/g, '/')}\` (${f.size}, ${f.dur} s${f.draft ? ', draft' : ''}); poster frame, starts by itself on slide entry${f.chain ? ' (after the previous film on this slide ends)' : ''}, muted, ${f.loop ? 'loops' : 'plays once and holds its last frame'}. Alt text: ${f.alt}`);
  if (si.icons) lines.push(`- Decorative icons: ${si.icons} (marked decorative; the text beside them carries the meaning)`);
  if (si.transition) lines.push(`- Transition into this slide: ${si.transition}`);
  const pic = lines.length ? `\n\n${lines.join('\n')}` : '';
  const tag = timingOf(def);
  if (tag && tag.secs) timed.push({ n, secs: tag.secs, handoff: !!def.handoff });
  md.push(`## Slide ${n}: ${def.title.replace(/\n/g, ' ')}\n\n*${def.kicker}${tag ? ` · ~${tag.text}` : ''}*\n\n${bodyMd.trim()}${pic}\n\n**Speaker notes**\n\n${def.notes.trim()}\n`);
}
function finish(s, def, bodyMd) {
  s.addNotes(def.notes.trim());
  reg(def, bodyMd);
}

// ---------------------------------------------------------------- Part 1: the problem
async function s01() {
  const def = { kicker: 'The stakes', title: 'Every month is worth tens of millions.', dark: true, foot: false, minutes: true,
    notes: `That morning is the reason we are here, and it has a price. The question I'd like us to answer in the next twenty minutes is this: what would it be worth if the people running our clinical trials stopped spending their days chasing paper, and what would we need to trust before we let software help?
The case is a Brussels-area pharmaceutical sponsor with 120 concurrent trials across 900 European sites. Every month shaved from a Phase III programme is worth tens of millions of euros. That's the sentence I'd like you to keep in your head for the next twenty minutes.
What I'll show you is called Catalyst. It is an autonomous study supervisor. It owns the follow-through on site operations, right up to the point where a human has to decide. It never makes the decision. That boundary is the whole design.` };
  const s = base(def);
  s.addText('THE STAKES', { x: 0.6, y: 0.55, w: 5, h: 0.3, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 5, color: K.cyan, margin: 0 });
  s.addText('Every month\nis worth tens\nof millions.', { x: 0.6, y: 1.05, w: 4.8, h: 1.7, fontFace: HEAD, fontSize: 38, bold: true, color: K.white, margin: 0, valign: 'top' });
  s.addText('Euros per Phase III month: the case premise, not a result.', { x: 0.6, y: 2.98, w: 4.7, h: 0.3, fontFace: BODY, fontSize: 12, italic: true, color: K.soft, margin: 0, valign: 'top' });
  s.addText('Catalyst: an autonomous study supervisor for\nclinical-trial site operations. Agents own the\nfollow-through. Humans own the decision.', { x: 0.6, y: 3.5, w: 4.7, h: 1.0, fontFace: BODY, fontSize: 15, color: K.soft, margin: 0, valign: 'top' });
  s.addText('Belgian pharmaceutical sponsor · BE · NL · DE · ES · PL\nRegulatory frame: EU CTR · CTIS · GDPR · ICH E6(R3) · EU AI Act', { x: 0.6, y: 4.55, w: 4.7, h: 0.6, fontFace: BODY, fontSize: 11, color: K.cyan, margin: 0 });
  V.plateCover(s, await PR.plate('H1'), { x: 5.55, y: 0, w: 4.45, h: 5.625 }, 0.62, 0.5, 'scene-work');
  cgiNote(s, K.soft, 0.6, 5.25);
  finish(s, def, '- Every month is worth tens of millions.\n- Euros per Phase III month: the case premise, not a result.\n- Catalyst: an autonomous study supervisor for clinical-trial site operations.\n- Agents own the follow-through. Humans own the decision.');
}

async function s02() {
  const def = { kicker: 'Today', title: 'Twenty minutes to decide, fifteen to see it, then your questions.', minutes: true,
    notes: `Here's how we'll use the time. The first twenty minutes are the business conversation: the problem, what it costs, why the regulatory moment matters, and what we're proposing. I'll be explicit about what is a target and what is something we've actually measured.
Then fifteen minutes of live demo. One site, one shift, four human decisions. Every number on screen carries a provenance badge that says whether it is Synthetic, Estimated, Measured, a Target or Sourced. If a number doesn't have a badge, ask me.
The rest is yours. I expect both kinds of question, business and technical, and the last section of the deck is a cheat sheet for exactly that.` };
  const s = base(def); head(s, def);
  const segs = [[0.5, 2.9, K.faint, '20 min', 'Problem and business case', ['Problem and cost of delay', 'Why the regulatory moment matters', 'The idea, the controls, the economics', 'What we need from you'], 'FaBalanceScale'],
    [3.55, 2.9, K.cyan, '15 min', 'Live demo', ['One site, one shift', 'Four human decisions', 'Cost shown honestly'], 'FaPlay'],
    [6.6, 2.9, K.amber, 'Q&A', 'Questions', ['Business and risk', 'Technology and governance'], 'FaComments']];
  for (const [x, w, c, t, h2, items, ic] of segs) {
    card(s, x, 1.75, w, 3.2, { bar: c });
    await bubble(s, ic, x + 0.25, 1.95, 0.5, c, c === K.faint ? K.white : K.ink);
    s.addText(t, { x: x + 0.9, y: 1.95, w: w - 1.0, h: 0.5, fontFace: HEAD, fontSize: 20, bold: true, color: K.ink, margin: 0, valign: 'middle' });
    s.addText(h2, { x: x + 0.25, y: 2.65, w: w - 0.4, h: 0.4, fontFace: BODY, fontSize: 13, bold: true, color: K.faint, margin: 0 });
    s.addText(items.map((t2, i) => ({ text: t2, options: { bullet: true, breakLine: i < items.length - 1 } })), { x: x + 0.25, y: 3.15, w: w - 0.45, h: 1.7, fontFace: BODY, fontSize: 12, color: K.text, valign: 'top', paraSpaceAfter: 4 });
  }
  finish(s, def, '- 20 minutes: the problem and the business case\n- 15 minutes: live demo (one site, one shift, four human decisions)\n- Remainder: questions (business and risk; technology and governance)');
}

async function s03() {
  const def = { kicker: 'The scale of the problem', title: 'One sponsor, 120 trials, 900 sites.\nA coordination problem, not a science problem.', titleSize: 24, dark: true, minutes: true,
    notes: `Back to that Monday: it was one site. Here is how many you have. Let me set the scene with four numbers from the case. A Brussels-area sponsor with 120 trials running at the same time, across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average.
Notice what kind of problem this is. Nothing here is about discovering a molecule. It's about coordination: who has the delegation log, which contract is stuck, which site is behind on enrolment, which query has been open for two weeks. At 900 sites, that is a lot of people holding a lot of small loose ends.
A note on honesty: these are the case's scenario figures. The seven months is a baseline we use, not an industry statistic we're quoting.` };
  const s = base(def); head(s, def);
  const st = [['120', 'concurrent trials in the portfolio'], ['900', 'European trial sites'], ['5', 'countries: BE, NL, DE,\nES, PL'], ['7 mo', 'average site start-up (case baseline)']];
  st.forEach(([v, l], i) => { const x = 0.5 + i * 2.3;   card(s, x, 1.85, 2.1, 2.2, { fill: K.panel, line: K.faint, noShadow: true }); stat(s, x + 0.2, 2.05, 1.8, v, l, { size: 46, vh: 0.95, lh: 0.9, lsize: 12.5 }); });
    s.addText('Scenario figures from Case Study 7. Zennevalle Pharma NV is a fictional sponsor; all names, sites and numbers in the demo are synthetic.', { x: 0.5, y: 4.4, w: 9, h: 0.4, fontFace: BODY, fontSize: 11, italic: true, color: K.soft, margin: 0 });
  finish(s, def, '- 120 concurrent trials; 900 European sites; 5 countries (BE, NL, DE, ES, PL)\n- 7 months average site start-up (case baseline)\n- Scenario figures from Case Study 7; sponsor is fictional.');
}

async function s04() {
  const def = { kicker: 'The problem', title: 'Your most expensive clinical\npeople are chasing paper.', minutes: true,
    notes: `Three symptoms, one root cause. Site start-up takes seven months because activation depends on dozens of documents, delegation logs, contracts and approvals, and someone has to notice which one is missing. Recruitment misses its target in about half of trials, and the shortfall is usually seen late. Monitoring is driven by the calendar rather than by risk, so visits happen when scheduled, not when a site actually needs attention.
The root cause is the same in all three: in the case, clinical research associates spend most of their time on follow-through, and data managers and site leads are drawn into the same loops. Chasing a document. Chasing a query. Chasing a visit date.
Nobody has capacity to own the follow-through, so it falls between people. That is the gap Catalyst fills. Notice that none of this needs a software system to make a medical decision.` };
  const s = base(def); head(s, def);
  const cols = [['FaFileAlt', 'Seven months\nto start up', 'Activation depends on documents, delegation logs, contracts and approvals. Someone must notice which one is missing, then chase it.'],
    ['FaUsers', 'Recruitment misses in half of trials', 'Shortfalls are spotted late, after the plan has already slipped. Case baseline: about half of trials miss targets.'],
    ['FaCalendarAlt', 'Monitoring follows\nthe calendar', 'Visits are scheduled by date, not by risk, so effort lands where it is not needed and arrives late where it is.']];
  for (let i = 0; i < 3; i++) { const x = 0.5 + i * 3.05; card(s, x, 1.65, 2.9, 2.55, { bar: K.faint }); await bubble(s, cols[i][0], x + 0.25, 1.85, 0.55, K.ink, K.cyan);
    s.addText(cols[i][1], { x: x + 0.25, y: 2.5, w: 2.45, h: 0.55, fontFace: HEAD, fontSize: 15, bold: true, color: K.ink, margin: 0, valign: 'top' });
    s.addText(cols[i][2], { x: x + 0.25, y: 3.1, w: 2.45, h: 1.05, fontFace: BODY, fontSize: 11.5, color: '3F4E66', margin: 0, valign: 'top' }); }
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 4.45, w: 9, h: 0.62, fill: { color: K.ink }, line: { color: K.ink, width: 0 } });
  s.addText('In the case, CRAs spend most of their time chasing documents, queries and visit dates. Nobody owns the follow-through.', { x: 0.7, y: 4.45, w: 8.6, h: 0.62, fontFace: BODY, fontSize: 12, color: K.white, margin: 0, valign: 'middle' });
  finish(s, def, '- Start-up takes 7 months (documents, delegation logs, contracts, approvals)\n- Recruitment misses in half of trials (case baseline)\n- Monitoring follows the calendar, not the risk\n- In the case, CRAs spend most of their time chasing; nobody owns the follow-through');
}

async function s05() {
  const def = { kicker: 'Why it matters', title: 'A month shaved from a Phase III programme is worth tens of millions.', dark: true, minutes: true,
    notes: `This is the number that makes a CFO lean forward. The case puts the value of each month removed from a Phase III programme at 20 to 40 million euros, earlier revenue plus recovered exclusivity. That figure is the case's own assertion, and I'm presenting it as such.
For an independent sense of scale, Tufts CSDD estimates a day of delay costs roughly 500 to 600 thousand dollars in unrealised sales on average, and trade press citing Tufts puts the direct cost of running a Phase III trial at about 56 thousand dollars a day. Those are different measures. I'm not adding them to the case figure. They tell us the order of magnitude is credible: delay is expensive.
The cost of inaction, in the case's words, is trials extended or abandoned, and rising outsourcing cost as CRA attrition bites.` };
  const s = base(def); head(s, def);
  s.addText('EUR 20–40M', { x: 0.5, y: 1.8, w: 5.3, h: 1.0, fontFace: HEAD, fontSize: 46, bold: true, color: K.amber, margin: 0, valign: 'middle' });
  s.addText('per month removed from a Phase III programme: earlier revenue plus recovered exclusivity. This is the case\'s stated value (a case assertion, not a measurement).', { x: 0.5, y: 3.0, w: 5.0, h: 1.2, fontFace: BODY, fontSize: 13, color: K.soft, margin: 0, valign: 'top' });
  card(s, 6.0, 1.75, 3.5, 2.55, { fill: K.panel, line: K.faint, noShadow: true });
  s.addText('Independent order of magnitude', { x: 6.2, y: 1.9, w: 3.1, h: 0.3, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 2, color: K.cyan, margin: 0 });
  s.addText([{ text: '≈ $500–600K', options: { bold: true, fontSize: 22, color: K.white, breakLine: true } }, { text: 'unrealised sales per day of delay, on average (Tufts CSDD)', options: { fontSize: 11, color: K.soft, breakLine: true } },
    { text: ' ', options: { fontSize: 6, breakLine: true } }, { text: '≈ $56K', options: { bold: true, fontSize: 22, color: K.white, breakLine: true } }, { text: 'direct cost per Phase III trial day (trade press citing Tufts)', options: { fontSize: 11, color: K.soft } }],
    { x: 6.2, y: 2.25, w: 3.1, h: 1.95, fontFace: BODY, margin: 0, valign: 'top' });
  s.addText('Different measures; we do not add them together.', { x: 0.5, y: 4.55, w: 9, h: 0.3, fontFace: BODY, fontSize: 11, italic: true, color: K.soft, margin: 0 });
  finish(s, def, '- EUR 20–40M per month removed from a Phase III programme (case assertion)\n- Tufts CSDD: about $500–600K unrealised sales per day of delay; about $56K direct cost per Phase III day\n- Different measures; not added together');
}

async function s06() {
  const def = { kicker: 'Why now', title: 'The regulator has already moved. Sponsors are now measured on speed and quality.', minutes: true,
    notes: `Why this conversation, and why now? Because the regulatory ground has shifted under us in three steps.
CTIS has been mandatory for new applications since January 2023, and by January 2025 every trial had to be under the Clinical Trials Regulation. Performance is now published: in the ACT EU report for ${A.period}, the real median from submission to decision for new initial applications was ${A.days} days. That is down from ${A.earlier.days} days in the previous quarter's report (${A.earlier.period}) and ${A.earliest.days} days in the ${A.earliest.period} report. They are different reports, so I'm not averaging them.
Then ICH E6(R3) came into force in the EU on 23 July 2025. It asks for risk-based, proportionate quality management. A calendar-driven monitoring model is hard to defend against that. Annex 2 follows on 15 January 2027: weeks away, not years.
The EU AI Act adds a layer: AI literacy obligations have applied since February 2025, and the high-risk obligations were pushed to December 2027 by the omnibus. So the window to build trust in how AI is used in trials is now, before the deadlines bite.
[Source for the median: ${T.source} (${A.url}). ${T.currencyCheck}]` };
  const s = base(def); head(s, def);
  const ev = [['31 Jan 2023', 'CTIS mandatory for new trial applications'], ['30 Jan 2025', 'All trials under the CTR and CTIS'], ['23 Jul 2025', 'ICH E6(R3) in force in the EU: risk-based quality'], ['15 Jan 2027', 'E6(R3) Annex 2 effective'], ['2 Dec 2027', 'EU AI Act high-risk (Annex III)']];
  s.addShape(pres.shapes.LINE, { x: 0.8, y: 2.35, w: 8.4, h: 0, line: { color: K.faint, width: 2.5 } });
  ev.forEach(([d, t], i) => { const x = 0.6 + i * 1.78; s.addShape(pres.shapes.OVAL, { x: x + 0.62, y: 2.22, w: 0.26, h: 0.26, fill: { color: i === 2 ? K.amber : K.cyan }, line: { color: K.ink, width: 1.5 } });
    s.addText(d, { x, y: 1.75, w: 1.5, h: 0.35, fontFace: HEAD, fontSize: 12, bold: true, color: K.ink, align: 'center', margin: 0 });
    s.addText(t, { x, y: 2.6, w: 1.5, h: 0.95, fontFace: BODY, fontSize: 10.5, color: K.muted, align: 'center', margin: 0, valign: 'top' }); });
  card(s, 0.5, 3.75, 4.4, 1.2, { fill: K.ink, line: K.ink, noShadow: true });
  s.addText(`${A.days} days`, { x: 0.7, y: 3.8, w: 2.1, h: 1.1, fontFace: HEAD, fontSize: 30, bold: true, color: K.amber, margin: 0, valign: 'middle' });
  s.addText(`real median, new initial applications, CTIS submission to decision, ${A.quarter.replace(' ', '\u00A0')} (ACT EU KPI report)`, { x: 2.95, y: 3.85, w: 1.85, h: 1.0, fontFace: BODY, fontSize: 10.5, color: K.soft, margin: 0, valign: 'middle' });
  s.addText(`Down from ${A.earlier.days} days (${A.earlier.quarter}) and ${A.earliest.days} days (${A.earliest.quarter}) in separate, earlier reports; none are averaged. Sources: ACT EU KPI report, ${A.period.replace(' to ', '–').replace(' ', '\u00A0')}, p. ${A.page}; EMA ICH E6(R3); Council of the EU AI Act timeline (29 Jun 2026 omnibus). Dates checked against these sources.`, { x: 5.2, y: 3.75, w: 4.3, h: 1.2, fontFace: BODY, fontSize: 10, italic: true, color: K.muted, margin: 0, valign: 'middle' });
  finish(s, def, `- 31 Jan 2023: CTIS mandatory for new applications\n- 30 Jan 2025: all trials under CTR/CTIS\n- 23 Jul 2025: ICH E6(R3) in force in the EU\n- 15 Jan 2027: E6(R3) Annex 2 effective\n- 2 Dec 2027: EU AI Act high-risk (Annex III) obligations after omnibus delay\n- Real median CTIS submission-to-decision: ${A.days} days (${A.quarter}, ACT EU KPI report for ${A.period}, p. ${A.page}); down from ${A.earlier.days} days (${A.earlier.quarter}) and ${A.earliest.days} days (${A.earliest.quarter}) in separate, earlier reports`);
}

async function s07() {
  const def = { kicker: 'The honest nuance', title: 'Some clocks cannot be compressed.\nThe work around them can.', minutes: true,
    notes: `This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
On the left are the statutory clocks. Validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer, otherwise the application lapses in every member state concerned. No software shortens those, and we do not claim it will. In fact, a lapsed application is exactly why a submission agent must stop at a human sign-off. The real median to a decision, ${A.days} days in the ACT EU report for ${A.period}, is a reference point and not something we claim to move.
On the right is where the seven months really leaks: a missing delegation log, a contract and budget loop that stalls, ethics and site paperwork nobody chased, queries that age, recruitment signals that arrive late, visits scheduled by hand.
The forty percent target lives entirely on the right-hand side: seven months to 4.2 is 2.8 months off the total, and all of it has to come from the controllable work. It's about the time we control, not the time the regulator controls, and whether it is achievable is what a pilot tests.` };
  const s = base(def); head(s, def);
  card(s, 0.5, 1.65, 4.4, 3.2, { bar: K.red });
  s.addText('Fixed by regulation', { x: 0.75, y: 1.8, w: 4, h: 0.4, fontFace: HEAD, fontSize: 16, bold: true, color: K.ink, margin: 0 });
  s.addText(['Validation: up to 10 days', 'Part I assessment: 45 days', 'Part II assessment: 45 days (in parallel)', 'Request for information: sponsor replies within 12 days, or the application lapses in all member states', `For scale, the real median to a decision: ${A.days} days (${A.quarter.replace(' ', '\u00A0')}, ACT EU)`].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })),
    { x: 0.75, y: 2.3, w: 4, h: 2.4, fontFace: BODY, fontSize: 12, color: K.text, valign: 'top', paraSpaceAfter: 5, margin: 0 });
  card(s, 5.1, 1.65, 4.4, 3.2, { bar: K.green });
  s.addText('Where the 7 months leak', { x: 5.35, y: 1.8, w: 4.0, h: 0.4, fontFace: HEAD, fontSize: 16, bold: true, color: K.ink, margin: 0 });
  s.addText(['Missing delegation logs and site documents', 'Contract and budget loops that stall', 'Ethics and site paperwork nobody chased', 'Queries that age', 'Recruitment signals that arrive late', 'Monitoring visits booked by hand'].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })),
    { x: 5.35, y: 2.3, w: 4.0, h: 2.4, fontFace: BODY, fontSize: 12, color: K.text, valign: 'top', paraSpaceAfter: 5, margin: 0 });
  s.addText('The 40% start-up target lives on the controllable side.', { x: 0.5, y: 4.95, w: 9, h: 0.25, fontFace: BODY, fontSize: 11, bold: true, color: K.faint, margin: 0 });
  finish(s, def, `- Fixed by regulation: validation up to 10 days; Part I 45 days; Part II 45 days; RFI reply within 12 days or the application lapses; for scale, the real median to a decision ${A.days} days (${A.quarter}, ACT EU)\n- Controllable: missing delegation logs and documents, contract and budget loops, site paperwork, query ageing, late recruitment signals, manual monitoring visits\n- The 40% start-up target lives on the controllable side.`);
}

// ---------------------------------------------------------------- Part 2: the business solution
async function s08() {
  const def = { kicker: 'The idea', title: 'Agents own the follow-through.\nHumans own the decision.', dark: true, render: true, titleSize: 30, titleH: 1.2, titleW: 9, minutes: true,
    notes: `Here's the idea in one sentence, and I'll ask you to hold me to it: agents own the follow-through, humans own the decision.
Catalyst notices, assembles the evidence, drafts, schedules reversible internal work, and routes to the named person. It stops at every point where judgement, accountability or the law requires a human.
We express that as autonomy levels. Level 2 means recommend: the agent proposes and site staff decide. Level 3 means act, but escalate blockers. Level 4 means autonomous, which we only allow for reversible, internal actions such as scheduling a remote review. Notice there is no level where the agent signs, submits, or touches a participant.` };
  const s = base(def); head(s, def);
  // The glass gate needs a light studio ground (on navy it disappears), so it stands on a grey panel like the plates.
  s.addShape(pres.shapes.RECTANGLE, { x: 5.4, y: 1.7, w: 4.6, h: 3.5, fill: { color: 'E7E9EB' }, line: { color: 'E7E9EB', width: 0 } });
  await V.cut(s, 'gate', 'b', { cx: 7.7, bottom: 4.95, objH: 3.2 }, { name: 'gate-human' });
  const lv = [['L2', 'Recommend', 'Agent proposes; site staff decide'], ['L3', 'Act, escalate blockers', 'Agent acts within scope; humans clear blockers'], ['L4', 'Autonomous', 'Reversible, internal actions only']];
  lv.forEach(([l, t, d], i) => { const y = 2.2 + i * 0.85; s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w: 0.8, h: 0.72, fill: { color: i === 2 ? K.cyan : K.faint }, line: { color: K.cyan, width: 1 } });
    s.addText(l, { x: 0.5, y, w: 0.8, h: 0.72, fontFace: HEAD, fontSize: 22, bold: true, color: i === 2 ? K.ink : K.white, align: 'center', valign: 'middle', margin: 0 });
    s.addText([{ text: t, options: { bold: true, fontSize: 14, color: K.white, breakLine: true } }, { text: d, options: { fontSize: 11, color: K.soft } }], { x: 1.5, y, w: 3.4, h: 0.72, fontFace: BODY, margin: 0, valign: 'middle' }); });
  s.addText('No level signs, submits or contacts a participant.', { x: 0.5, y: 4.85, w: 4.4, h: 0.25, fontFace: BODY, fontSize: 10.5, italic: true, color: K.amber, margin: 0 });
  finish(s, def, '- Agents own the follow-through. Humans own the decision.\n- L2 recommend; L3 act and escalate blockers; L4 autonomous for reversible, internal actions only\n- No level signs, submits or contacts a participant.');
}

async function s09() {
  const def = { kicker: 'What Catalyst does', title: 'Five operations, each with an explicit autonomy level and a hard stop.', minutes: true,
    notes: `Five operations, taken straight from the case, and for each one I want you to look at the right-hand column, because that is the hard stop.
Site start-up, level 3: tracks regulatory and contract documents and raises a specific blocker. It cannot activate a site. The site lead owns missing evidence.
Recruitment, level 2: flags an aggregate shortfall and drafts a briefing for site staff. No access to health records, no prescreening, no eligibility decision, no participant contact.
Risk-based monitoring, level 4: turns an operational risk flag into a reversible remote-review task on the local board. It does not predict clinical risk and does not book anything externally.
Query resolution, level 3: routes a draft clarification with its source to the data manager. It cannot amend data in the EDC.
CTIS preparation, level 3: assembles the amendment cover checklist and a challenge for the sponsor to review. Only the sponsor signatory can sign, and nothing is transmitted.` };
  const s = base(def); head(s, def);
  const H = (t) => ({ text: t, options: { bold: true, color: K.white, fill: { color: K.ink }, fontFace: BODY, fontSize: 11 } });
  const C = (t, o = {}) => ({ text: t, options: { fontFace: BODY, fontSize: 10.5, color: K.text, valign: 'middle', ...o } });
  const rows = [[H('Operation'), H('Level'), H('Catalyst does'), H('Autonomy stops at')],
    [C('Site start-up', { bold: true }), C('L3', { bold: true, align: 'center' }), C('Tracks regulatory and contract documents; raises a specific blocker; drafts submissions'), C('Site lead owns missing evidence. It cannot activate a site.')],
    [C('Recruitment', { bold: true }), C('L2', { bold: true, align: 'center' }), C('Flags an aggregate shortfall; drafts a staff briefing'), C('No health-record access, prescreening, eligibility decision or participant contact.')],
    [C('Risk-based monitoring', { bold: true }), C('L4', { bold: true, align: 'center' }), C('Turns an operational flag into a reversible remote-review task'), C('No clinical risk prediction; no external booking.')],
    [C('Query resolution', { bold: true }), C('L3', { bold: true, align: 'center' }), C('Routes a draft clarification and its source to the data manager'), C('Cannot amend EDC data or adjudicate a medical query.')],
    [C('CTIS preparation', { bold: true }), C('L3', { bold: true, align: 'center' }), C('Assembles the amendment cover checklist and a sponsor review challenge'), C('Only the sponsor signatory signs. Nothing is transmitted.')]];
  s.addTable(rows, { x: 0.5, y: 1.65, w: 9, colW: [1.7, 0.7, 3.5, 3.1], valign: 'middle', rowH: [0.35, 0.57, 0.57, 0.57, 0.57, 0.57], border: { type: 'solid', pt: 0.75, color: K.line }, fill: { color: K.card }, margin: [0.04, 0.1, 0.04, 0.1] });
  s.addText('Autonomy levels come from the case brief. They are design intent, not regulatory validation.', { x: 0.5, y: 4.95, w: 9, h: 0.25, fontFace: BODY, fontSize: 10, italic: true, color: K.muted, margin: 0 });
  finish(s, def, '| Operation | Level | Catalyst does | Autonomy stops at |\n|---|---|---|---|\n| Site start-up | L3 | Tracks regulatory and contract documents; raises a blocker; drafts submissions | Site lead owns missing evidence; cannot activate a site |\n| Recruitment | L2 | Flags an aggregate shortfall; drafts a staff briefing | No health-record access, prescreening, eligibility decision or participant contact |\n| Risk-based monitoring | L4 | Reversible remote-review task from an operational flag | No clinical risk prediction; no external booking |\n| Query resolution | L3 | Routes a draft clarification and source to the data manager | Cannot amend EDC data or adjudicate a medical query |\n| CTIS preparation | L3 | Assembles amendment cover checklist and sponsor review challenge | Only the sponsor signatory signs; nothing is transmitted |');
}

// o.morph: Morph from the previous slide (the take-away deck puts the flux slide, a render of the dock, right before this one).
async function s10(o = {}) {
  const def = { kicker: 'The engine: Flux', title: 'Specialists exist only for the task: spun up, scoped, then released.', dark: true, render: true, pair: !!o.morph, minutes: true,
    notes: `Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
Four steps. An empty dock. A role opens, scoped to one site. A tool, a knowledge source and a connector attach for this task only. Then the evidence comes back, the bindings retract and the role is released. What remains is a receipt.
Three benefits: no idle specialists, no stale context, no standing permissions. And be precise about the zero: the Flux engine is deterministic code with no model client, so it makes zero model calls and cannot hallucinate a route. The specialists it opens are another matter, and the next slide shows them: real workers, measured.
[The picture shows the dock after the release: the module has moved out of its seat. It is a metaphor for a scoped role. If asked about idle cost: the gateway, which is not a specialist, keeps one small replica warm so the first call is not a cold start; no specialist runs between tasks.]` };
  const s = base(def); head(s, def);
  if (o.morph) {
    transition(s, 'morph', 1800);
    def.notes = `[Transition: PowerPoint Morph from the previous slide: the dock scene is carried over and scaled into the window on the right, and the seated module becomes the released one. Morph moves and dissolves the raster; it is not a 3D change.]\n${def.notes}`;
  }
  V.plateAt(s, await PR.plate('S2'), { x: 4.85, y: 1.65, w: 4.65, h: 2.615625 }, '!!scene');
  const labels = ['Dock waiting', 'Role opens, scoped to one site', 'Tool, knowledge, connector attach', 'Evidence returns; role released'];
  labels.forEach((t, i) => {
    const y = 1.65 + i * 0.66;
    s.addText(String(i + 1), { x: 0.5, y, w: 0.4, h: 0.5, fontFace: HEAD, fontSize: 22, bold: true, color: K.cyan, margin: 0, valign: 'middle' });
    s.addText(t, { x: 1.0, y, w: 3.7, h: 0.5, fontFace: BODY, fontSize: 12.5, bold: true, color: K.white, margin: 0, valign: 'middle' });
  });
  const b = [['No idle specialists', 'No specialist runs between tasks.'], ['No stale context', 'Each role starts clean.'], ['No standing permissions', 'Access ends with the task.'], ['Engine: 0 model calls', 'Routing is code, not a model.']];
  b.forEach(([t, d], i) => { const x = 0.5 + i * 2.25; s.addText([{ text: t, options: { bold: true, fontSize: 12, color: K.amber, breakLine: true } }, { text: d, options: { fontSize: 10.5, color: K.soft } }], { x, y: 4.5, w: 2.15, h: 0.7, fontFace: BODY, margin: 0, valign: 'top' }); });
  s.addText('The specialists are real, short-lived workers: next slide.', { x: 0.5, y: 4.15, w: 4.3, h: 0.28, fontFace: BODY, fontSize: 10, italic: true, color: K.soft, margin: 0 });
  finish(s, def, '- Dock waiting → role opens, scoped to one site → tool, knowledge and connector attach → evidence returns, role released\n' + b.map(([t, d]) => `- ${t}: ${d}`).join('\n') + '\n- The specialists are real, short-lived workers: next slide.');
}

// The live proof, after the Flux slide in the take-away and panel decks: one recorded shift drawn natively as a Gantt of its five specialist workers.
// proof-chart.js reads the saved evidence file and facts.js, so every time and figure here is on record; the Live-Visual deck draws the same chart in its own look.
async function sProof() {
  const f = PF.figures();
  const def = { kicker: 'Live proof · the specialist workers', title: 'Live proof: agents that exist for one task', titleSize: 24, titleH: 0.5, dark: true, minutes: true, footText: f.foot,
    notes: `[This slide is a recording of one earlier run of the same shift, drawn from the saved evidence file. If you have just started a live shift, say so: yours is finishing behind this slide.]
Here is what those specialists really are. Five workers, one row each; along the top, the seconds from the click. Grey is Azure placing a container, scaling up from zero. Light blue is the worker at work, ${PER_SPEC}: each exists for one task. Then the bar ends, because the container is gone: zero, five, zero. From click to last result it takes about a minute, and most of that is the grey.
The tokens and calls are measured: about twenty-four thousand tokens in ten model calls. Priced at list rates, that is under two cents for the whole shift, and it is not billed. And it is not a rubber stamp: given the same pressure note for a healthy site, NL-01, the workers said not confirmed, twice. Everything a worker writes is a draft, and a named person decides.
[While a live shift is running, say: "That clock is a minute or two: forty-eight to a hundred and seven seconds across six runs. Most of it is Azure placing each worker, twenty-three to ninety-three seconds to start; the work itself is ${PER_SPEC}. No specialist is left running between tasks, and that wait is the price of it." If a worker is slow or fails, Flux keeps its own finding, says how many workers delivered, and the gate stays pending.]
[Behind this slide: ${L.checks.smoke} checks on the plane, ${L.checks.proof} from Catalyst's own code, and on 23 November the deployed host dispatched seven workers with its own managed identity. In this recorded run the CTIS specialist judged Flux's note not borne out, because the delegation log still blocks sign-off; its verdict varied between runs, and a disagreement is information, not a failure. ${T.liveStandIns} ${T.alwaysOn} Nothing here is portfolio-scale operation.]` };
  const s = base(def); head(s, def);
  const put = (sl, text, o) => sl.addText(text, Object.assign({ margin: 0, fontFace: BODY, valign: 'top', fit: 'none' }, o));
  const th = { txt: put, panel: K.panel, frame: K.faint, grid: '2F5E96', grey: '7F8EA3', accent: K.cyan, ink: K.white, mist: K.soft, small: 8, label: 10,
    bigStyle: { fontFace: HEAD, fontSize: 24, bold: true, color: K.cyan }, labelStyle: { fontFace: BODY, fontSize: 9.5, color: K.soft }, lineStyle: { fontFace: BODY, fontSize: 9.5, color: K.white } };
  PF.drawChart(s, pres, th, { x: 0.5, y: 1.2, w: 6.0, h: 3.1 });
  PF.drawStats(s, th, 6.8, 1.2, 2.7);
  PF.drawLines(s, pres, th, 4.45);
  put(s, f.source, { x: 0.5, y: 5.0, w: 9, h: 0.2, fontSize: 8.5, italic: true, color: K.soft });
  finish(s, def, PF.markdown());
}

async function s11() {
  const def = { kicker: 'How a shift runs', title: 'Every shift is a traceable chain from signal to human decision.', minutes: true,
    notes: `Here's the whole flow on one line. Site signals come in: a document status, an aggregate recruitment figure, a monitoring flag. The study supervisor selects only the allowed subset of work for that site. Flux opens scoped specialists. They return findings, each linked to its source record and to the knowledge rule that produced it, onto a work board. Anything that needs judgement becomes a gate with a named owner. And the human decision is recorded.
The point for a risk or audit colleague is the last line. Every step is an ordered checkpoint with a workflow ID, a site scope, a source and an elapsed time. It's an audit trail in the spirit of good clinical practice by construction, not by reconstruction, and it makes no compliance claim by itself.` };
  const s = base(def); head(s, def);
  const steps = [['FaSignal', 'Site signals', 'Documents, aggregate enrolment, flags'], ['FaProjectDiagram', 'Supervisor', 'Picks the allowed work for this site'], ['FaCogs', 'Flux specialists', 'Scoped, temporary, released'], ['FaClipboardCheck', 'Work board', 'Findings linked to their sources'], ['FaUserCheck', 'Human gate', 'Named owner decides']];
  for (let i = 0; i < steps.length; i++) { const x = 0.5 + i * 1.84; card(s, x, 1.9, 1.66, 2.1, { bar: i === 4 ? K.amber : K.faint });
    await bubble(s, steps[i][0], x + 0.5, 2.05, 0.6, i === 4 ? K.amber : K.ink, i === 4 ? K.ink : K.cyan);
    s.addText(steps[i][1], { x: x + 0.12, y: 2.75, w: 1.4, h: 0.4, fontFace: HEAD, fontSize: 12.5, bold: true, color: K.ink, align: 'center', margin: 0 });
    s.addText(steps[i][2], { x: x + 0.12, y: 3.15, w: 1.4, h: 0.8, fontFace: BODY, fontSize: 10.5, color: K.muted, align: 'center', margin: 0, valign: 'top' });
    if (i < 4) s.addShape(pres.shapes.LINE, { x: x + 1.68, y: 2.95, w: 0.14, h: 0, line: { color: K.faint, width: 2, endArrowType: 'triangle' } }); }
  s.addText('Every step is an ordered checkpoint: workflow ID, site scope, source and elapsed time.', { x: 0.5, y: 4.3, w: 9, h: 0.4, fontFace: BODY, fontSize: 13, bold: true, color: K.faint, margin: 0 });
  finish(s, def, '- Site signals → study supervisor → Flux specialists → work board → human gate\n- Every step is an ordered checkpoint: workflow ID, site scope, source, elapsed time');
}

async function s12() {
  const def = { kicker: 'One shift · real runtime, synthetic data', title: 'One pressure shift at BE-01: five tasks, two temporary specialists, four human decisions.', dark: true, minutes: true,
    notes: `These are the numbers from the demo you're about to see, produced by the actual runtime. A pressure shift at our Belgian site: five work items selected, two temporary specialists created and released by the engine, 42 ordered checkpoints, and four decisions waiting for named humans. The engine's own count of model calls is zero.
When the worker plane is on, the five specialists also run as live workers, and those are counted apart: that was the recorded run on the live-proof slide, about ${SHIFT.tokens} tokens (measured) and about ${SHIFT.usd} (priced from them). [If asked why two specialists but five workers: the engine's receipt counts the two roles it opens as specialists, and the other three work items use a tool or a service; with the plane on, each of the five work items also runs on its own worker.]
Two other cases to keep in mind. A routine site gets one item and no specialist at all, so no worker is started and nothing is spent on one. And a site with a missing recruitment signal gets a hold: Catalyst does not treat silence as good news, it routes it to the study lead.
The data is synthetic. The behaviour, the counts and the governance are real code. That distinction matters and I'll come back to it on the honesty slide.` };
  const s = base(def); head(s, def);
  const st = [['5', 'work items'], ['2', 'temporary specialists'], ['4', 'human decisions pending'], ['42', 'ordered checkpoints'], ['0', 'engine model calls']];
  st.forEach(([v, l], i) => { const x = 0.5 + i * 1.84; card(s, x, 1.85, 1.66, 1.9, { fill: K.panel, line: i === 2 ? K.amber : K.faint, noShadow: true }); stat(s, x + 0.12, 2.0, 1.4, v, l, { size: 42, vh: 0.85, lh: 0.7, lsize: 11, color: i === 2 ? K.amber : K.cyan }); });
  s.addText([{ text: 'Routine site: ', options: { bold: true, color: K.white } }, { text: '1 item, no specialist.   ', options: { color: K.soft } }, { text: 'Missing signal (DE-01): ', options: { bold: true, color: K.white } }, { text: 'a hold, never good news.', options: { color: K.soft } }], { x: 0.5, y: 4.0, w: 9, h: 0.35, fontFace: BODY, fontSize: 13, margin: 0 });
  const noteS12 = 'The engine\u2019s own receipt for a deterministic shift on synthetic site data: BE-01 pressure shift, no workers. With the worker plane on, the live specialist workers are counted apart (see the live-proof slide).';
  s.addText(noteS12, { x: 0.5, y: 4.45, w: 9, h: 0.5, fontFace: BODY, fontSize: 10.5, italic: true, color: K.soft, margin: 0, valign: 'top' });
  finish(s, def, `- BE-01 pressure shift: 5 work items; 2 temporary specialists; 4 human decisions pending; 42 ordered checkpoints; 0 engine model calls\n- Routine site: 1 item, no specialist. Missing signal (DE-01): a hold, never good news.\n- ${noteS12}\n- Synthetic data; real runtime behaviour.`);
}

async function s13() {
  const def = { kicker: 'Safe by construction', title: 'A CMO can say yes because the software can never grant itself authority.', minutes: true,
    notes: `If you're the Chief Medical Officer, this is the slide that matters. Each risk on the left has a control on the right, and the controls are in code, not in a policy document.
Participant harm: recruitment works on aggregate signals only, no health records, no outreach. Unauthorised regulatory action: CTIS preparation stops at the sponsor signatory and nothing is transmitted. Data integrity: no writes to the EDC, queries are drafts for the data manager.
Self-approval is the one I want you to remember. The tools that record or send an approval are hidden from the model and denied by the dispatcher. A decision needs an authenticated human approver, and once made it is final.
Missing evidence becomes a hold, never an assumption. And every finding carries a source reference and a provenance label, which supports the transparency expectations of good clinical practice and the EU AI Act. We do not claim compliance.` };
  const s = base(def); head(s, def);
  const H = (t) => ({ text: t, options: { bold: true, color: K.white, fill: { color: K.ink }, fontFace: BODY, fontSize: 11 } });
  const C = (t, o = {}) => ({ text: t, options: { fontFace: BODY, fontSize: 10.5, color: K.text, valign: 'middle', ...o } });
  const rows = [[H('Risk'), H('Control in the design')],
    [C('Participant harm or contact', { bold: true }), C('Recruitment is L2 and uses aggregate signals only: no health records, no prescreening, no outreach.')],
    [C('Unauthorised regulatory action', { bold: true }), C('CTIS preparation only. The sponsor signatory signs; nothing is transmitted.')],
    [C('Data integrity', { bold: true }), C('No EDC writes. Queries are drafts routed to the data manager with their source.')],
    [C('Self-approval', { bold: true }), C('Approval tools are hidden from the model and denied by the dispatcher. Decisions need an authenticated approver and are final.')],
    [C('Missing or unknown evidence', { bold: true }), C('A missing signal is a hold, never inferred. Unknown tools are denied.')],
    [C('Auditability and transparency', { bold: true }), C('Ordered checkpoints, source references and provenance labels on every finding.')]];
  s.addTable(rows, { x: 0.5, y: 1.55, w: 9, colW: [2.6, 6.4], valign: 'middle', rowH: [0.33, 0.5, 0.5, 0.5, 0.55, 0.5, 0.5], border: { type: 'solid', pt: 0.75, color: K.line }, fill: { color: K.card }, margin: [0.03, 0.1, 0.03, 0.1] });
  finish(s, def, '| Risk | Control in the design |\n|---|---|\n| Participant harm or contact | Recruitment is L2, aggregate signals only; no health records, prescreening or outreach |\n| Unauthorised regulatory action | CTIS preparation only; sponsor signatory signs; nothing is transmitted |\n| Data integrity | No EDC writes; queries are drafts routed to the data manager |\n| Self-approval | Approval tools hidden from the model and denied; decisions need an authenticated approver and are final |\n| Missing or unknown evidence | A missing signal is a hold; unknown tools are denied |\n| Auditability and transparency | Ordered checkpoints, source references, provenance labels |');
}

async function s14() {
  const def = { kicker: 'The business case', title: 'What it is worth, and what we will not claim until a pilot measures it.', minutes: true,
    notes: `Here is the business case with its boundaries drawn clearly.
On the left, the three targets from the case. Site start-up from seven months to 4.2, forty percent faster. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. Not one is an achieved result, and the demo labels them that way.
On the right, the only economic figure the product computes, and it is modest on purpose. Mission Control models a pilot month of ${P.items} site work items, a five-site proxy. Each is worth US$${P.usdPerItem.toFixed(2)} of preparation time, and we count ${P.confidencePct} percent of that, a confidence adjustment. That gives about US$${P.valuePerMonth} a month of modelled value. Against it, the modelled platform run cost is about US$${P.costPerMonth} a month, from counted usage and a rate card; it leaves out people time, validation and implementation. That is about ${P.ratio} times, and every one of those figures is labelled Estimated on screen. It is an illustration of method. It is not savings, it is not ROI and it is not a bill: the Cost screen says Azure billing was not queried.
The honest message for a CFO: the value case rests on the case's figures, and the pilot exists to turn them into measurements.` };
  const s = base(def); head(s, def);
  const targets = [['Site start-up', '7 mo', '4.2 mo', 1.0, 0.6], ['Trials meeting recruitment target', '50%', '75%', 0.5, 0.75], ['Monitoring cost index', '100', '70', 1.0, 0.7]];
  s.addText('CASE TARGETS (NOT ACHIEVED)', { x: 0.5, y: 1.6, w: 4.6, h: 0.25, fontFace: BODY, fontSize: 10, bold: true, charSpacing: 3, color: K.faint, margin: 0 });
  targets.forEach(([t, a, b, w1, w2], i) => { const y = 1.95 + i * 1.0; s.addText(t, { x: 0.5, y, w: 4.6, h: 0.25, fontFace: BODY, fontSize: 11.5, bold: true, color: K.ink, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: y + 0.3, w: 3.2 * w1, h: 0.2, fill: { color: K.muted }, line: { color: K.muted, width: 0 } });
    s.addText('baseline ' + a, { x: 0.5 + 3.2 * w1 + 0.1, y: y + 0.27, w: 1.2, h: 0.26, fontFace: BODY, fontSize: 10, color: K.muted, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: y + 0.55, w: 3.2 * w2, h: 0.2, fill: { color: K.card }, line: { color: K.faint, width: 1.25, dashType: 'dash' } });
    s.addText('target ' + b, { x: 0.5 + 3.2 * w2 + 0.1, y: y + 0.52, w: 1.2, h: 0.26, fontFace: BODY, fontSize: 10, bold: true, color: K.faint, margin: 0 }); });
  card(s, 5.3, 1.6, 4.2, 3.35, { fill: K.ink, line: K.ink, noShadow: true });
  s.addText('MODELLED PILOT ECONOMICS (ESTIMATES)', { x: 5.5, y: 1.75, w: 3.9, h: 0.25, fontFace: BODY, fontSize: 10, bold: true, charSpacing: 2, color: K.cyan, margin: 0 });
  s.addText([{ text: `About ${P.ratio}×`, options: { fontFace: HEAD, fontSize: 28, bold: true, color: K.amber, breakLine: true } }, { text: 'modelled value divided by modelled cost, per month', options: { fontSize: 11, color: K.soft, breakLine: true } },
    { text: `US$${P.valuePerMonth} ÷ US$${P.costPerMonth}`, options: { fontFace: HEAD, fontSize: 18, bold: true, color: K.white, breakLine: true } }, { text: `about US$${P.valuePerMonth} a month of modelled value, about US$${P.costPerMonth} a month to run`, options: { fontSize: 11, color: K.soft, breakLine: true } },
    { text: `${P.items} site work items × US$${P.usdPerItem.toFixed(2)} × ${P.confidencePct}% confidence. Preparation time only.`, options: { fontSize: 11, color: K.soft, breakLine: true } },
    { text: 'Not savings. Not ROI. Azure billing not queried; no billed spend is claimed.', options: { fontSize: 11, bold: true, color: K.amber } }], { x: 5.5, y: 2.05, w: 3.9, h: 2.8, fontFace: BODY, margin: 0, valign: 'middle', paraSpaceAfter: 6 });
  finish(s, def, `- Case targets (not achieved): start-up 7 to 4.2 months (-40%); trials meeting recruitment target about 50% to 75%; monitoring cost -30%\n- Modelled pilot economics (estimates, not results): ${T.economics}; basis ${T.basis}\n- Not savings; not ROI; Azure billing not queried; no billed spend is claimed`);
}

// The Monday story, line by line: each sentence of the opening maps to something Catalyst is designed to do and to the screen that shows it.
async function sMap() {
  const def = { kicker: 'Back to the opening', title: 'The Monday story, line by line.', titleH: 0.5, minutes: true,
    notes: `This slide is for the reader. It takes the opening story one line at a time and shows what Catalyst is designed to do behind each line, and which screen in the demo shows it.
Nothing in the story is a result. It is design intent, told as a picture, and every row is something you can see on synthetic data: in the demo someone starts a shift at the Belgian site BE-01, and it produces five work items, two temporary specialists and four decisions waiting for named people, none of them decided. Each draft is a preview on a pending gate, not a finished document. The decision windows of 24, 24, 48 and 72 hours are the ones in the gate catalogue; the owners are the Site Lead, the Data Manager, the Site Clinician and the Sponsor Signatory.
The last row is the one to remember: no signature, no submission and no participant contact, and the model cannot record an approval. A person must.` };
  const s = base(def); head(s, def);
  s.addText([{ text: 'Design intent, not a result. ', options: { bold: true, color: K.ink } }, { text: 'In the demo someone starts the shift, each draft is a preview on a pending gate, and nothing is signed, sent or submitted.', options: { color: K.text } }],
    { x: 0.5, y: 1.08, w: 9, h: 0.4, fontFace: BODY, fontSize: 10.5, italic: true, margin: 0, valign: 'top' });
  const H = (t) => ({ text: t, options: { bold: true, color: K.white, fill: { color: K.ink }, fontFace: BODY, fontSize: 10 } });
  const C = (t, o = {}) => ({ text: t, options: { fontFace: BODY, fontSize: 9.5, color: K.text, valign: 'middle', ...o } });
  const data = [
    ['Nothing is on fire.', 'Each shift reads typed site signals and opens only the specialists they call for. A routine site gets one item, no specialist and nothing for a person.', 'Overview, Flux'],
    ['A missing document was spotted.', 'Site start-up (L3) tracks regulatory and contract documents and raises a specific blocker to the Site Lead. It cannot activate a site.', 'Gates, Work'],
    ['The briefing is already drafted.', 'Recruitment (L2) flags an aggregate shortfall and drafts a staff briefing, shown in the demo as a preview on its gate. No health records, no participant contact.', 'Gates'],
    ['The query has its clarification ready.', 'Query resolution (L3) drafts an administrative clarification for the Data Manager, a preview on its gate in the demo. It cannot amend EDC data.', 'Gates, Work'],
    ['The checklist is assembled.', 'CTIS preparation (L3) prepares the amendment cover checklist for the Sponsor Signatory, a pending gate in the demo. Only the Sponsor Signatory signs; nothing is transmitted.', 'Gates, Regulatory'],
    ['One small thing was just done.', 'Risk-based monitoring (L4) places one reversible, internal remote-review task on the work board.', 'Work'],
    ['Four decisions, each with an owner, the evidence and a clock.', 'Every gate names an owner of record and an escalation contact, lists its evidence and has a decision window (24, 24, 48 and 72 hours in the demo).', 'Gates, Overview'],
    ['Nothing was signed or submitted.', 'Hard stops: no signature, no submission, no participant contact. The model cannot record an approval; a person must.', 'Gates, Mind'],
  ];
  // Short words, and the last two words of a cell, stay with what follows them: no row ends a line on "the" or leaves one word alone.
  const glue = (t) => t.replace(/\b(a|an|the|to|of|on|in|no|or|and|by|for|its) (?=\S)/gi, '$1\u00A0').replace(/ (\S+)$/, '\u00A0$1');
  const rows = [[H('In the story'), H('What Catalyst is designed to do'), H('Where you see it')], ...data.map(([a, b, c]) => [C(a, { bold: true }), C(glue(b)), C(c, { color: K.faint, bold: true })])];
  s.addTable(rows, { x: 0.5, y: 1.68, w: 9, colW: [2.35, 5.35, 1.3], valign: 'middle', rowH: [0.28, ...data.map(() => 0.38)], border: { type: 'solid', pt: 0.75, color: K.line }, fill: { color: K.card }, margin: [0.02, 0.1, 0.02, 0.1] });
  finish(s, def, '| In the story | What Catalyst is designed to do | Where you see it |\n|---|---|---|\n' + data.map(([a, b, c]) => `| ${a} | ${b} | ${c} |`).join('\n') + '\n\nDesign intent, not a result. In the demo someone starts the shift, each draft is a preview on a pending gate, and nothing is signed, sent or submitted.');
}

// Token economics in detail: three kinds of number, each with its own provenance, then the honest reading of where the money goes.
async function sTok() {
  const R = E.rates, M = E.mix, cap = (t) => t[0].toUpperCase() + t.slice(1);
  const lead = kind === 'takeaway'
    ? 'This is the detail behind the token-economics slide before it, with each number\'s provenance in its own column.'
    : 'This slide follows the live proof and lays out where the tokens go and what they cost, with each number\'s provenance in its own column; the business-case slide later in this deck carries the value side.';
  const def = { kicker: 'The economics · tokens', title: 'Where the tokens go, and the modelled cost.', titleH: 0.5, minutes: true,
    notes: `${lead}
On the left, what the agents use, and what that is worth in dollars. Tokens, calls and seconds are measured; the dollars are priced from them. The Flux engine itself is deterministic code with no model client, so it makes zero model calls: that zero is by construction. But its specialists can run as live workers, and those we count: five specialists for one site took ${L.tokens.text} tokens in ${L.modelCalls.text} model calls and ${L.workerSeconds.text}, over ${SHIFT.runs} live runs on synthetic data. The dollars, ${L.usd.text} a shift, are those quantities priced at list rates: an estimate of cost, not a bill. In the middle, the rate card the model multiplies counts by: assumptions, not Azure's prices, and the turn price is per model turn, not per token. On the right, what the model produces: about US$${E.weekly.toFixed(0)} a week, about US$${P.costPerMonth} a month of modelled platform run cost before any shift is run; shifts add their priced worker usage on top.
Read the unit economics as a CFO would. ${T.unit[0].toUpperCase() + T.unit.slice(1)}. On modelled run cost alone, Catalyst breaks even at ${T.breakEven}.
The dark box at the bottom is the honest part. Where it goes: ${T.readiness}. So the claim is not that waiting is free; it is that the work costs ${L.usdCents} a shift at list rates, and any saving would come from fewer idle hours. What it leaves out: people time, validation and implementation. What it is not: a bill.
[If asked: ${T.scaleToZero} ${T.alwaysOn} ${T.proxy} The Cost screen says Azure billing was not queried. The four baselines map to its categories Model inference (chat and Voice Live), Avatar and Speech, Compute and hosting, and Storage and observability; read the live shares there, because they move with what has been run. Once shifts have run, the workers' priced usage also feeds the Flux runtime line, so that screen reads a little higher than these baseline figures.]` };
  const s = base(def); head(s, def);
  const cols = [{ x: 0.5, w: 2.75, tag: 'MEASURED, THEN PRICED', color: K.green }, { x: 3.4, w: 2.5, tag: 'ASSUMED · RATE CARD', color: K.faint }, { x: 6.05, w: 3.45, tag: 'ESTIMATED · MODELLED RUN COST', color: K.amber }];
  const y = 1.2, h = 2.55;
  cols.forEach((c) => { card(s, c.x, y, c.w, h, { bar: c.color }); s.addText(c.tag, { x: c.x + 0.22, y: y + 0.1, w: c.w - 0.3, h: 0.22, fontFace: BODY, fontSize: 9, bold: true, charSpacing: 1.5, color: K.faint, margin: 0 }); });
  const body = (text, o = {}) => ({ text, options: { fontFace: BODY, fontSize: 9.5, color: K.text, breakLine: true, paraSpaceAfter: 3, ...o } });
  const NB = '\u00A0';
  // What the slide shows is what the Markdown copy says: each column's text is built once and used for both.
  const col1 = (sp) => `${cap(L.tokens.text)}${sp}tokens in ${L.modelCalls.text}${sp}model${sp}calls and about ${Math.round(L.workerSeconds.low)}${sp}to${sp}${Math.round(L.workerSeconds.high)}${sp}s of work (${SHIFT.runs} live runs, synthetic data). Tokens and seconds are measured; dollars are priced at list rates, not billed.`;
  const engineLine = 'The Flux engine itself: 0 model calls (no model client).';
  const rates = [['Model turn: ', `US$${R.turn}`], ['Tool call: ', `US$${R.tool}`], ['Hosted-agent readiness: ', `US$${R.hostedBaselineDaily.toFixed(2)}/day`], ['Avatar readiness: ', `US$${R.avatarDaily.toFixed(2)}/day`], ['Compute and hosting: ', `US$${R.computeDaily.toFixed(2)}/day`], ['Storage and telemetry: ', `US$${R.storageDaily.toFixed(2)}/day`]];
  const ratesLine = 'A price per model turn, not per token. Rates are assumptions in the model, not Azure prices.';
  const runCost = `Platform run cost, US$${E.weekly} a week: hosted-agent readiness ${M.inference}%, compute and hosting ${M.compute}%, avatar readiness ${M.avatar}%, storage and telemetry ${M.storage}%. Worker usage adds to it once shifts run.`;
  s.addText([
    { text: `≈${SHIFT.usd}`, options: { fontFace: HEAD, fontSize: 26, bold: true, color: K.ink, breakLine: true } },
    { text: 'a shift, five specialist workers', options: { fontFace: BODY, fontSize: 11, color: K.muted, breakLine: true, paraSpaceAfter: 3 } },
    body(col1(NB)),
    body(engineLine, { breakLine: false }),
  ], { x: 0.72, y: y + 0.36, w: 2.3, h: h - 0.42, fontFace: BODY, margin: 0, valign: 'top' });
  const rate = (a, b) => [{ text: a, options: { fontFace: BODY, fontSize: 9.5, color: K.text, breakLine: false } }, { text: b, options: { fontFace: BODY, fontSize: 9.5, bold: true, color: K.ink, breakLine: true, paraSpaceAfter: 5 } }];
  s.addText([
    ...rates.flatMap(([a, b]) => rate(a, b)),
    { text: ratesLine, options: { fontFace: BODY, fontSize: 9, italic: true, color: K.muted } },
  ], { x: 3.62, y: y + 0.4, w: 2.2, h: h - 0.46, fontFace: BODY, margin: 0, valign: 'top' });
  s.addText([
    { text: `≈US$${P.costPerMonth}`, options: { fontFace: HEAD, fontSize: 28, bold: true, color: K.ink, breakLine: false } }, { text: ' a month', options: { fontFace: BODY, fontSize: 11, color: K.muted, breakLine: true } },
    body(runCost),
    body(`${cap(T.unit)}.`),
    body(`Run-cost break-even: ${T.breakEven}.`, { breakLine: false }),
  ], { x: 6.27, y: y + 0.36, w: 3.1, h: h - 0.42, fontFace: BODY, margin: 0, valign: 'top' });
  const honest = [
    ['Where it goes. ', `${cap(T.readiness)}, so any saving would come from fewer idle hours. ${T.scaleToZero}`],
    ['Always-on comparison. ', T.alwaysOn],
    ['What it leaves out, and what it is not. ', `People time, validation and implementation. ${T.proxy} Modelled or priced, not billed: Azure billing was not queried.`],
  ];
  card(s, 0.5, 3.85, 9, 1.28, { fill: K.ink, line: K.ink, noShadow: true });
  s.addText(honest.flatMap(([lead, text], i) => [{ text: lead, options: { bold: true, color: K.amber } }, { text, options: { color: K.soft, breakLine: i < honest.length - 1 } }]),
    { x: 0.68, y: 3.87, w: 8.7, h: 1.24, fontFace: BODY, fontSize: 9.5, margin: 0, valign: 'middle', paraSpaceAfter: 3 });
  finish(s, def, `| Measured, then priced | Assumed · rate card | Estimated · modelled run cost |\n|---|---|---|\n| ≈${SHIFT.usd} a shift, five specialist workers. ${col1(' ')} ${engineLine} | ${rates.map(([a, b]) => `${a}${b}`).join('. ')}. ${ratesLine} | ≈US$${P.costPerMonth} a month. ${runCost} ${cap(T.unit)}. Run-cost break-even: ${T.breakEven}. |\n\n${honest.map(([lead, text]) => `**${lead.trim()}** ${text}`).join('\n\n')}`);
}

async function s15() {
  const def = { kicker: 'Path to value (proposal)', title: 'Earn autonomy in stages: shadow first, then supervised, then scale.', minutes: true,
    notes: `How would we actually start? We would not switch anything on. We earn autonomy in stages.
Phase one, the first ninety days, is a shadow pilot. Catalyst is read-only on two studies across five sites. It drafts, humans do the work as they do today, and we compare. The most important output is an agreed baseline, because without a baseline from Clinical Operations and Finance, we can't prove anything later.
Phase two, months three to six, is supervised: live gate handoffs at level two and three, and we measure activation days, query ageing, and how long a gate waits for its owner.
Phase three, months six to twelve, is scale: more studies, level four for the reversible monitoring tasks, and the validation and independent assurance work that any production use would need.
This is a proposal. The exit criteria are what stop us from scaling on enthusiasm instead of evidence.` };
  const s = base(def); head(s, def);
  const ph = [['0–90 days', 'Shadow pilot', ['Read-only on 2 studies, 5 sites', 'Catalyst drafts; people work as today', 'Agree the baseline with Clin Ops and Finance'], 'Exit: baseline agreed; findings match human review'],
    ['Months 3–6', 'Supervised gates', ['Live L2/L3 handoffs to named owners', 'Measure activation days, query ageing, gate wait time', 'Independent review of every decision path'], 'Exit: measured change on controllable time'],
    ['Months 6–12', 'Scale up', ['More studies and countries', 'L4 reversible monitoring tasks', 'Validation and assurance for production'], 'Exit: sponsor and quality sign-off']];
  ph.forEach(([w, t, items, ex], i) => { const x = 0.5 + i * 3.05; card(s, x, 1.65, 2.9, 3.3, { bar: [K.cyan, K.faint, K.ink][i] });
    s.addText(w.toUpperCase(), { x: x + 0.25, y: 1.78, w: 2.5, h: 0.25, fontFace: BODY, fontSize: 10, bold: true, charSpacing: 3, color: K.faint, margin: 0 });
    s.addText(t, { x: x + 0.25, y: 2.05, w: 2.5, h: 0.45, fontFace: HEAD, fontSize: 17, bold: true, color: K.ink, margin: 0 });
    s.addText(items.map((q, j) => ({ text: q, options: { bullet: true, breakLine: j < items.length - 1 } })), { x: x + 0.25, y: 2.6, w: 2.45, h: 1.6, fontFace: BODY, fontSize: 11, color: K.text, valign: 'top', paraSpaceAfter: 4, margin: 0 });
    s.addText(ex, { x: x + 0.25, y: 4.3, w: 2.5, h: 0.55, fontFace: BODY, fontSize: 10.5, bold: true, color: K.faint, margin: 0, valign: 'top' }); });
  finish(s, def, '- 0–90 days: shadow pilot. Read-only on 2 studies and 5 sites; agree the baseline with Clin Ops and Finance. Exit: baseline agreed; findings match human review.\n- Months 3–6: supervised gates. Live L2/L3 handoffs; measure activation days, query ageing, gate wait time. Exit: measured change on controllable time.\n- Months 6–12: scale with assurance. More studies; L4 reversible monitoring tasks; validation. Exit: sponsor and quality sign-off.\n- This is a proposal.');
}

async function s16(o = {}) {
  const def = { kicker: 'The ask', title: 'Three decisions we need from this panel.', dark: true, minutes: true,
    notes: `So what do we need from you? Three decisions, and none of them is a technology purchase.
One: sponsor a ninety-day shadow pilot on two studies. Read-only, no change to validated systems.
Two: name the human gate owners and their service levels. This is the part that makes the design real. Catalyst routes to named people with a time limit, so someone has to be named: for example the Head of Clinical Development as executive sponsor, the CMO's delegates for approval, the data manager, the site leads and the sponsor signatory.
Three: agree the baseline and the measures with Clinical Operations and Finance before we start, so that in ninety days we are arguing about evidence rather than impressions.
That is the end of the business section. ${o.takeaway ? 'The demo screens are earlier in this deck, and the questions and backup follow.' : "I'm going to hand over to the demo."} If you remember one thing: agents own the follow-through, humans own the decision.` };
  const s = base(def); head(s, def);
  const asks = [['1', 'Sponsor a 90-day shadow pilot', 'Two studies, five sites, read-only. No change to validated systems.'], ['2', 'Name the human gate owners and service levels', 'Executive sponsor, CMO delegates, data manager, site leads, sponsor signatory.'], ['3', 'Agree the baseline and measures first', 'Clinical Operations and Finance agree what we measure before we start.']];
  asks.forEach(([nn, t, d], i) => { const y = 1.55 + i * 1.05; s.addText(nn, { x: 0.5, y, w: 0.9, h: 0.9, fontFace: HEAD, fontSize: 48, bold: true, color: K.amber, margin: 0, valign: 'middle' });
    s.addText([{ text: t, options: { bold: true, fontSize: 18, color: K.white, breakLine: true } }, { text: d, options: { fontSize: 12, color: K.soft } }], { x: 1.5, y, w: 8, h: 0.9, fontFace: BODY, margin: 0, valign: 'middle' }); });
  s.addText(o.takeaway ? 'Questions and backup follow.' : 'Now: the live demo.', { x: 0.5, y: 4.8, w: 9, h: 0.25, fontFace: BODY, fontSize: 12, bold: true, color: K.cyan, margin: 0 });
  finish(s, def, '1. Sponsor a 90-day shadow pilot (two studies, five sites, read-only)\n2. Name the human gate owners and service levels\n3. Agree the baseline and measures with Clinical Operations and Finance first');
}

// ---------------------------------------------------------------- Part 3: demo
// The run-of-show is the demo back-up deck's own plan, read from D.SL (the slides, their sections and their seconds): consecutive slides of one section are one row,
// the same rows as the demo roadmap, so the times in this slide and its notes cannot drift when that deck is re-budgeted.
const DEMO_ROW = {
  Roadmap: 'Four lenses on every screen: AI, cost, oversight, what to consider.',
  Overview: 'The Waiting-on-you hero. Catalyst prepared each decision and stopped at the gate.',
  Flux: 'Start the BE-01 shift. Live workers run 1 to 2 min. The engine: 0 model calls.',
  Gates: 'Decision card, Teams card and scripted call. Never press Approve, Decline or Send.',
  Work: 'The board mirrors Flux. Decisions stay in Gates.',
  Impact: 'What it is worth, and how the number is built. An estimate, never a result.',
  Cost: 'Modelled run cost, never billed; the specialists priced from measured tokens.',
  'AI and voice': 'Where AI is used; the avatar starts a shift and reports its cost; real, simulated, missing.',
  Mind: 'The flight recorder, and the controls the project scores itself on.',
  Profile: 'Where it stops: what it never does without a person.',
  Network: 'Who is on the hook for each open gate.',
  Operations: 'The sponsor\u2019s view: portfolio, regulatory, systems, people.',
  Close: 'Prepared by Catalyst. Decided by people.',
};
const DEMO_SAY = {
  Roadmap: 'the roadmap of the four lenses, which are AI, cost, oversight and what to consider.',
  Overview: 'Overview. Start with the Waiting-on-you hero: the decisions waiting on a person, none of them decided for you. Point at the provenance badge on every number: Synthetic, Estimated, Measured, Target or Sourced.',
  Flux: 'Flux. Choose BE-01, pressure, press Start shift. A live shift takes one to two minutes, so talk through the live-proof slide while it runs. Then point at the engine\'s zero model calls beside the specialists\' own count of tokens and model calls, and at the four requests waiting for a person.',
  Gates: 'Gates. Open a decision card: what Catalyst proposes, the specialist\'s draft, the clock, the named owner and the escalation contact, and what happens if nobody acts. Preview the Teams card, then take the Teams call: your lines for it are in the Demo back-up deck\'s notes. Say plainly that the model cannot press approve, and never press Approve, Decline or Send in front of the panel.',
  Work: 'Work: the board mirrors Flux, and decisions stay in Gates.',
  Impact: `Impact: about US$${P.valuePerMonth} a month of modelled value, at ${P.confidencePct} percent confidence, and how the number is built. An estimate, never a result.`,
  Cost: `Cost: the modelled run cost, about US$${P.costPerMonth} a month before any shift is run (a screen that has run shifts reads a little higher), never billed. The specialist workers have their own line there: tokens and seconds counted, priced at about ${SHIFT.usd} a shift, not billed.`,
  'AI and voice': 'where AI is and is not used, an exchange with the avatar through the real Voice Live service, which starts a shift and reports its cost (your lines are in the Demo back-up deck\'s notes), and what is real, simulated or missing.',
  Mind: 'Mind, the flight recorder, and the capability controls.',
  Profile: 'Profile: where it stops.',
  Network: 'Network: who is on the hook.',
  Operations: `the Operations lens, where the ACT EU median of ${A.days} days from the ${A.period} report is marked Sourced.`,
  Close: 'the close: prepared by Catalyst, decided by people.',
};
function demoRows() {
  const rows = [];
  for (const sl of D.SL) {
    const name = sl.section || (sl.kind === 'roadmap' ? 'Roadmap' : sl.kicker);
    const last = rows[rows.length - 1];
    if (last && last.name === name) { last.end = sl.end; last.slides.push(sl); } else rows.push({ name, start: sl.start, end: sl.end, slides: [sl] });
  }
  return rows;
}

async function s17() {
  const plan = demoRows(), total = plan[plan.length - 1].end;
  const say = (r) => DEMO_SAY[r.name] || r.slides.map((o) => o.kicker).join('; ');
  const run = plan.map((r) => [D.fmt(r.start), r.name, DEMO_ROW[r.name] || r.slides.map((o) => o.kicker).join('; ')]);
  const def = { kicker: `Demo run-of-show · ${Math.round(total / 60)} minutes`, title: 'One site, one shift, four human decisions.', dark: true, minutes: D.fmt(total),
    notes: `Run-of-show for the demo, with timings read from the Demo back-up deck's own plan. The full walk-through, a slide for every screen with its own speaker notes, is the Demo back-up deck: present from it, or use it as the script for the live app. Keep to one story: a Belgian site is under pressure, Catalyst runs a shift, and the decisions land on named humans. Open the live app on the Catalyst lens: the menu reads Overview, Flux, Gates, Work, Impact, Cost, Mind, Network, Voice and Profile, and the Operations lens sits behind the lens switch.
${plan.map((r) => `${D.fmt(r.start)} to ${D.fmt(r.end)}: ${say(r)}`).join('\n')}
[The times are generated from the Demo back-up deck's plan (${D.SL.length} slides, ${D.fmt(total)}), so they follow it if it is re-budgeted. Counts such as how many decisions are waiting depend on what has been run in the live app. Say "in this run" and read the badge. If time runs short, cut Operations first, then Network, then the Voice IQ slide. Never cut Gates.]` };
  const s = base(def); head(s, def);
  const fs = run.length > 11 ? 9.5 : 10;
  const H = (t) => ({ text: t, options: { bold: true, color: K.ink, fill: { color: K.cyan }, fontFace: BODY, fontSize: fs, valign: 'middle' } });
  const C = (t, o = {}) => ({ text: t, options: { fontFace: BODY, fontSize: fs, color: K.white, fill: { color: K.panel }, valign: 'middle', ...o } });
  const rows = [[H('Time'), H('Screen'), H('What to show and say')], ...run.map(([t, p, d]) => [C(t, { bold: true }), C(p), C(d)])];
  s.addTable(rows, { x: 0.5, y: 1.25, w: 9, colW: [0.8, 1.7, 6.5], rowH: Math.min(0.31, 3.85 / rows.length), border: { type: 'solid', pt: 0.5, color: K.faint }, margin: [0.02, 0.1, 0.02, 0.1] });
  finish(s, def, '| Time | Screen | What to show and say |\n|---|---|---|\n' + run.map(([t, p, d]) => `| ${t} | ${p} | ${d} |`).join('\n') + `\n\nThe full walk-through is the Demo back-up deck (Catalyst-Capstone-Demo-Backup.pptx): a slide per screen, timed to exactly ${D.fmt(total)}, with speaker notes. These rows and times are generated from its plan.`);
}

async function s18() {
  const def = { kicker: 'Demo safety net', title: 'If something breaks, the story still works.', minutes: true,
    notes: `Contingencies, so a hiccup never becomes the story.
If anything fails, present from the Demo back-up deck: the same screens as real captures, with the speaker notes timed to fifteen minutes. If sign-in fails, use the public Catalyst showcase, which is a fixed synthetic example that needs no login. It runs an earlier build of the interface, so menu names and layout differ: say so. If the Flux shift is slow, open a recent shift receipt from Flux, under Recent shifts, rather than starting a new one: it shows the same counts. A shift with live specialist workers takes one to two minutes (48 to 107 seconds across six runs), most of it Azure starting each worker, so press Start shift early and talk through the live-proof slide while it runs. If a worker is slow or fails, Flux keeps its own finding and says how many workers delivered. Receipts are held for only about fifteen minutes, so start a shift shortly before you present, to have a fresh one to reopen. If the avatar misbehaves, switch between the Azure speech avatar and the D-ID humanoid on the Voice screen, or simply skip to Mind and the audit trail. If the avatar or the Teams call will not start at all, say your lines aloud over the Demo back-up deck: its notes carry them word for word, and its slides carry the recorded exchange.
And one rule for the whole demo: never improvise a number. Every figure has a provenance badge. Read the badge aloud and you are always on solid ground.` };
  const s = base(def); head(s, def);
  const rows = [['FaPlayCircle', 'Anything fails', 'Present from the Demo back-up deck: the same screens as real captures, notes timed to 15:00.'], ['FaLock', 'Sign-in fails', 'Use the public showcase: a fixed synthetic example, no login, earlier interface build.'], ['FaHistory', 'Shift is slow', 'Reopen a recent shift receipt (Flux, Recent shifts; kept about 15 minutes): same counts, no new run.'], ['FaMicrophone', 'Avatar or voice fails', 'Switch avatar provider (Azure or D-ID) on Voice, or say your lines aloud over the back-up deck: its notes carry them.'], ['FaTag', 'Unsure about a number', 'Read the badge aloud: Synthetic, Estimated, Measured, Target or Sourced.']];
  for (let i = 0; i < rows.length; i++) { const y = 1.2 + i * 0.67; card(s, 0.5, y, 9, 0.58, { bar: K.faint }); await bubble(s, rows[i][0], 0.7, y + 0.07, 0.44, K.ink, K.cyan);
    s.addText(rows[i][1], { x: 1.4, y, w: 2.6, h: 0.58, fontFace: HEAD, fontSize: 13, bold: true, color: K.ink, margin: 0, valign: 'middle' });
    s.addText(rows[i][2], { x: 4.1, y, w: 5.3, h: 0.58, fontFace: BODY, fontSize: 11.5, color: K.text, margin: 0, valign: 'middle' }); }
  s.addText([
    { text: 'Live: ', options: { bold: true, breakLine: false } },
    { text: DEMO_HOST, options: { hyperlink: { url: DEMO_URL, tooltip: 'Open Mission Control' }, breakLine: true } },
    { text: 'Public showcase: ', options: { bold: true, breakLine: false } },
    { text: 'ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io/mission-control?view=showcase', options: { hyperlink: { url: SHOWCASE_URL, tooltip: 'Open the public showcase (no login)' } } },
  ], { x: 0.5, y: 4.62, w: 9, h: 0.5, fontFace: BODY, fontSize: 10, color: K.muted, margin: 0, valign: 'top', paraSpaceAfter: 2 });
  finish(s, def, '- Anything fails: present from the Demo back-up deck (the same screens as real captures, notes timed to 15:00)\n- Sign-in fails: use the public showcase (fixed synthetic example, no login, earlier interface build)\n- Shift is slow: reopen a recent shift receipt (Flux, Recent shifts; kept about 15 minutes): same counts, no new run\n- Avatar or voice fails: switch avatar provider (Azure or D-ID) on Voice, or say your lines aloud over the back-up deck (its notes carry them word for word)\n- Unsure about a number: read the badge aloud (Synthetic, Estimated, Measured, Target or Sourced)\n- Live: ' + DEMO_URL + '\n- Public showcase: ' + SHOWCASE_URL);
}

// ---------------------------------------------------------------- Part 4: Q&A
async function s19() {
  const def = { kicker: 'Questions', title: 'Two rooms, one set of answers.', dark: true, render: true, titleSize: 32, titleW: 4.6, titleH: 1.3, minutes: '',
    notes: `Over to you. I expect two kinds of question, from the business side and from the technical side, and the answers should be the same in both rooms: what we're claiming, what we're not, and where the boundary sits.
The next slides are a cheat sheet. If a question gets close to a claim we can't support, such as savings, validation, regulatory acceptance, say so plainly. It's the most credible thing you can do.
[The monitor in the render shows an earlier build of the interface; the live app is the redesigned Mission Control.]` };
  const s = base(def); head(s, def);
  const h4 = await PR.plate('H4');
  V.plateCover(s, Object.assign({}, h4, { alt: 'A desk with a monitor showing an earlier build of Mission Control, cropped at the left edge, with a keyboard and a mouse. Illustrative CGI render.' }), { x: 5.4, y: 0, w: 4.6, h: 5.2 }, 0.62, 0.5, 'scene-cockpit');
  s.addText('The monitor in the render shows an earlier build of the interface.', { x: 0.5, y: 4.95, w: 4.6, h: 0.25, fontFace: BODY, fontSize: 9, italic: true, color: K.soft, margin: 0 });
  s.addText([{ text: 'Business and risk', options: { bold: true, color: K.amber, fontSize: 22, breakLine: true } }, { text: 'Return, accountability, people, cost, regulators', options: { color: K.soft, fontSize: 14, breakLine: true } }, { text: ' ', options: { fontSize: 10, breakLine: true } },
    { text: 'Technology and governance', options: { bold: true, color: K.cyan, fontSize: 22, breakLine: true } }, { text: 'Determinism, isolation, approvals, scale, data, observability', options: { color: K.soft, fontSize: 14 } }], { x: 0.5, y: 2.3, w: 4.6, h: 2.7, fontFace: BODY, margin: 0, valign: 'top' });
  finish(s, def, '- Business and risk: return, accountability, people, cost, regulators\n- Technology and governance: determinism, isolation, approvals, scale, data, observability\n- The monitor in the render shows an earlier build of the interface.');
}

function qaSlide(def, qa, accent) {
  return async () => {
    const s = base(def); head(s, def);
    qa.forEach(([q, a], i) => { const col = i % 2, row = Math.floor(i / 2); const x = 0.5 + col * 4.65, y = 1.3 + row * 1.25;
          card(s, x, y, 4.35, 1.15, { bar: accent });
          s.addText([{ text: q, options: { bold: true, fontSize: 12.5, color: K.ink, breakLine: true } }, { text: a, options: { fontSize: 10, color: '33425A' } }], { x: x + 0.18, y: y + 0.05, w: 4.05, h: 1.05, fontFace: BODY, margin: 0, valign: 'top', paraSpaceAfter: 2 }); });
    finish(s, def, qa.map(([q, a]) => `- **${q}** ${a}`).join('\n'));
  };
}
const qa1 = [['What is the return?', `Targets, not results: start-up 7 to 4.2 months, 75% recruitment, −30% monitoring cost. A Phase III month is worth EUR 20–40M (case assertion). We show only a modelled estimate (about US$${P.valuePerMonth} of value, at ${P.confidencePct}% confidence, vs US$${P.costPerMonth} of cost a month); the pilot measures it.`],
  ['Why not another CTMS or RBQM module?', 'Those systems record and score. Catalyst is the follow-through layer across them: it notices, assembles evidence and routes to the named human. It sits on top; it does not replace them.'],
  ['What happens when it is wrong?', 'It cannot act past a gate: no EDC writes, no participant contact, no CTIS transmission. Every finding is source-linked, a human decides, and missing evidence becomes a hold.'],
  ['Who is accountable?', 'The named human gate owner. Catalyst prepares; the sponsor signatory signs; the CMO holds approval authority.'],
  ['What does it do to our CRAs?', 'It is designed to take the chasing, not the judgement, and could free time for risk-based work. Whether that happens, and whether it means redeployment, is something the pilot should test, not something we assert.'],
  ['How fast can we start?', 'A 90-day shadow pilot: read-only, two studies, five sites, no change to validated systems. The first deliverable is an agreed baseline.']];
const qa2 = [['Does it shorten CTIS approval?', `No. Statutory clocks (10-day validation; 45-day Part I and Part II in parallel) do not move; the real median was ${A.days} days in the ${A.period} ACT EU report. Catalyst targets the avoidable delay around them; the pilot would measure it.`],
  ['What does it cost to run?', `Modelled at about US$${P.costPerMonth} a month to run (Estimated; no people time or validation). The Flux engine makes zero model calls; a shift's live workers use about ${SHIFT.tokens} tokens (measured), about ${SHIFT.usd} priced. Azure billing is not queried: modelled or priced, not billed.`],
  ['Is the EU AI Act a problem?', 'It needs a formal classification per use case. Design stance: a human decides, transparency where participants are touched, no profiling of participants. AI literacy has applied since Feb 2025; Annex III obligations are now 2 Dec 2027.'],
  ['Is it GxP-validated?', 'No. This is a reference implementation on synthetic data. Validation belongs to the pilot-to-production path.'],
  ['Where does the data live?', 'The demo uses synthetic data only. In production: the sponsor tenant and an EU region. Catalyst needs no health records (recruitment uses aggregate signals); any study data stays under ethics-committee approvals, with blinded data kept separate.'],
  ['Why Belgium, and why now?', 'The case sponsor is Brussels-area, so Belgium is its home market. ICH E6(R3) has been in force since 23 Jul 2025 and CTIS performance is published, so sponsors are expected to show risk-based quality management.']];
const qa3 = [['Is this an LLM agent?', 'The Flux engine is not: it is deterministic code, typed signals and a fixed manifest. Its specialists can run as live workers, each a Microsoft Agent Framework agent on gpt-5-mini through Foundry, and they only draft. Chat and voice are separate model channels.'],
  ['How do you stop hallucinated routing?', 'Routing is code, not prompt. The supervisor selects from a fixed manifest; unknown tools are denied; a missing signal produces a hold.'],
  ['How are specialists isolated?', 'Each live specialist is its own Container Apps Job execution. Its tools are read-only and site-scoped; the gateway mints its powers, so a caller cannot widen them (422), and an invented evidence reference is dropped. With the plane off, it is a scoped in-process role.'],
  ['What stops the model approving?', 'Approval-recording and card-sending tools are hidden from the model and denied by the dispatcher. A decision needs an authenticated approver identity, and it is final.'],
  ['Does it scale to 900 sites?', 'Not proven: five specialists for one site is not a load test. The queue-driven workers that scale to zero (Container Apps Jobs with KEDA) are built and measured; running them at portfolio scale is design intent, and a load test comes before 900 sites.'],
  ['How do you observe it?', 'Mind, the flight recorder, shows every tool call and its connector. Ordered checkpoints carry correlation IDs; audit events back them, and on the deployed host Application Insights receives them too (the local demo build does not send to it); every figure has a provenance badge.']];

// The three question slides, shared by the take-away and panel decks.
const QA_DEFS = [
  [{ kicker: 'Business and risk (1 of 2)', title: 'Questions from the executive side.', minutes: '', notes: 'Practise these answers out loud. Each one names the limit first, then what the pilot would do about it. If a question drifts toward a claim we cannot support (savings, validation, regulatory acceptance), agree with the limit.' }, qa1, K.faint],
  [{ kicker: 'Business and risk (2 of 2)', title: 'Regulation, cost and data.', minutes: '', notes: `The CTIS answer is the one to get exactly right: statutory clocks do not move. Quote the real median of ${A.days} days from the ACT EU report for ${A.period}, and name the report. On the AI Act, say a formal classification is needed per use case, and describe the design stance. Do not claim compliance. On cost, give the modelled figure, about US$${P.costPerMonth} a month, and say it is an estimate: Azure billing is not queried. If asked what an agent run costs, the specialists' tokens are measured: about ${SHIFT.tokens} tokens a shift, which is about ${SHIFT.usd} priced at list rates, not billed.\n[${T.currencyCheck}]` }, qa2, K.amber],
  [{ kicker: 'Technology and governance', title: 'Questions from the technical side.', minutes: '', notes: `Technical panel members will probe determinism and isolation. The engine is deterministic code; its specialists are real, short-lived workers on Azure Container Apps Jobs, built and measured, reading four live stand-in systems that hold synthetic data (the other nine of thirteen are fixtures). The honest line on scale is that five specialists for one site is not a load test: the scale-to-zero design is built and measured, running it at portfolio scale is design intent, and a load test comes before 900 sites. For approvals, the key fact is that the approval tools are hidden from the model and denied by the dispatcher, and decisions need an authenticated approver.` }, qa3, K.cyan],
];

async function s23(o = {}) {
  const def = { kicker: 'Technical backup', title: 'Built on the Microsoft stack, with the governance in code.', minutes: '',
    notes: `For the technical panel members. Three layers, and a worker plane beside them.
The experience layer is Mission Control, a web app on Azure App Service, with Entra sign-in, plus Teams. The agent layer is the Catalyst supervisor and the Flux engine, which runs deterministic shifts against a domain pack and connectors; the HITL approval module sits here. The services layer is Azure OpenAI and Voice Live for voice, Azure Speech for the avatar, D-ID as an alternative avatar, Azure Communication Services for Teams calling, Cosmos DB for state, Storage, and, on the deployed host, Application Insights with Log Analytics (the local demo build does not send to them).
Beside them runs the specialist worker plane. A gateway accepts only an Entra token for its own app registration and mints each worker's powers from a catalogue. An Azure Container Apps Job, triggered from a queue by KEDA, runs one execution per specialist: a Microsoft Agent Framework agent on gpt-5-mini through Foundry, with read-only, site-scoped tools. It reads four live stand-in systems with a managed identity over private endpoints: the eTMF on Blob Storage, and the CTMS, EDC and CTIS preparation calendar on Cosmos DB. They hold synthetic data. The other nine of thirteen systems are fixtures, and no sponsor system is read.
Be ready to say what is live and what is not: the Flux engine and the governance behaviour are real; the worker plane is real on Azure, proven on 23 November (${L.checks.smoke} checks on the plane, ${L.checks.proof} from Catalyst's own code, and the deployed host dispatching seven workers with its own managed identity); the Azure services are real where they are configured${o.takeaway ? ', and a local build such as the one in the screenshots has no Azure voice endpoint and no Teams calling set up' : ''}; Teams calling is wired on the deployed host, where a live call connected on 22 November, but what was said is not on record; the data in the stand-ins and the sponsor connectors are synthetic; Microsoft Graph and WorkIQ are live only where configured. Not claimed: portfolio-scale operation, or a validated GxP system.` };
  const s = base(def); head(s, def);
  const layer = (y, label, color, items) => { s.addText(label, { x: 0.5, y, w: 1.6, h: 0.62, fontFace: HEAD, fontSize: 12.5, bold: true, color: K.ink, margin: 0, valign: 'middle' });
    items.forEach((t, i) => { const w = 7.3 / items.length - 0.1; s.addShape(pres.shapes.RECTANGLE, { x: 2.2 + i * (w + 0.1), y, w, h: 0.62, fill: { color }, line: { color: K.faint, width: 0.75 } });
      s.addText(t, { x: 2.2 + i * (w + 0.1) + 0.05, y, w: w - 0.1, h: 0.62, fontFace: BODY, fontSize: 10.5, color: color === K.ink ? K.white : K.ink, align: 'center', valign: 'middle', margin: 0 }); }); };
  layer(1.6, 'Experience', K.card, ['Mission Control (App Service, Entra sign-in)', 'Teams and calling (calling wired on the deployed host)', 'Voice and avatar pages']);
  layer(2.3, 'Agents', K.ink, ['Catalyst supervisor', 'Flux engine: deterministic code, no model client', 'HITL approvals and tool policy']);
  layer(3.0, 'Worker plane', K.soft, ['Gateway: Entra token only; it mints each worker\u2019s powers', 'Container Apps Job (KEDA): one execution per specialist', 'Agent Framework agent, gpt-5-mini via Foundry; read-only tools']);
  layer(3.7, 'Services', K.card, ['Azure OpenAI, Voice Live, Speech avatar', 'ACS (Teams calling, wired on the deployed host), D-ID option', 'Cosmos, Storage; App Insights and Log Analytics (deployed host)']);
  s.addText(`Live: the Flux engine and governance; the worker plane on Azure, reading ${L.liveStandIns} of ${L.systemsTotal} systems as live stand-ins (eTMF on Blob Storage; CTMS, EDC and the CTIS calendar on Cosmos DB) that hold synthetic data. The other ${L.systemsTotal - L.liveStandIns} are fixtures; no sponsor system is read. Graph and WorkIQ: live only where configured.`, { x: 0.5, y: 4.5, w: 9, h: 0.6, fontFace: BODY, fontSize: 10.5, italic: true, color: K.muted, margin: 0, valign: 'top' });
  finish(s, def, `- Experience: Mission Control (App Service, Entra sign-in), Teams and calling (calling wired on the deployed host), voice and avatar pages\n- Agents: Catalyst supervisor; Flux engine (deterministic code, no model client); HITL approvals and tool policy\n- Worker plane: gateway (Entra token only; it mints each worker's powers); Container Apps Job triggered by KEDA, one execution per specialist; Microsoft Agent Framework agent on gpt-5-mini through Foundry with read-only, site-scoped tools\n- Services: Azure OpenAI, Voice Live, Speech avatar; ACS (Teams calling, wired on the deployed host); D-ID option; Cosmos, Storage; App Insights and Log Analytics (deployed host)\n- Live: the Flux engine and governance; the worker plane on Azure, reading ${L.liveStandIns} of ${L.systemsTotal} systems as live stand-ins (eTMF on Blob Storage; CTMS, EDC and the CTIS calendar on Cosmos DB) that hold synthetic data. The other ${L.systemsTotal - L.liveStandIns} are fixtures; no sponsor system is read. Graph and WorkIQ: live only where configured.`);
}

async function s24(o = {}) {
  const def = { kicker: 'Honesty slide', title: 'Real, synthetic, and not claimed.', minutes: '',
    notes: `Keep this slide close. It answers the credibility question before it's asked.
Real: the runtime executes, the counts and checkpoints come from code, the governance behaviours are enforced, the regulatory timelines are sourced, and the Azure services run where they are configured. The specialist workers are real too: each is its own short-lived Azure Container Apps Job execution calling gpt-5-mini through Foundry, with tokens, model calls and seconds measured. On 23 November the plane passed ${L.checks.smoke} checks, Catalyst's own code ${L.checks.proof}, and the deployed host dispatched seven workers with its own managed identity. On the deployed host Teams calling is wired: a live call connected on 22 November, though what was said is not on record.${o.takeaway ? ' The screenshots come from a local build with no Azure voice endpoint and no Teams calling, which is why the Voice screen says not configured.' : ''}
Synthetic: Zennevalle Pharma, its sites, people and their portraits, studies, the current values on the scoreboard, the modelled value and cost, and the names of the systems. The data in the ${L.liveStandIns} live stand-in systems is synthetic too, even though the Azure services that hold it are real; the other ${L.systemsTotal - L.liveStandIns} of ${L.systemsTotal} systems are fixtures. They are there to make the story concrete, and the modelled figures are labelled Estimated.
Not claimed: any patient data, any CTIS submission, any EDC write, any sponsor system read, any realised savings or ROI, any billed spend (the dollars on the workers are priced from measured usage, not billed), GxP validation, an AI Act classification, or operation at portfolio scale. Nor do we claim what was said on a Teams call, Teams or Graph delivery, or a signed-in avatar session: none of those is verified on the live host. If someone pushes on one of these, agree with them. It is our position, not a weakness.` };
  const s = base(def); head(s, def);
  const azure = o.takeaway ? 'Azure services where configured (not in the local build shown); Teams calling wired on the deployed host' : 'Azure services where configured; Teams calling wired on the deployed host';
  const cols = [['Real', K.green, ['Flux engine and its ordered checkpoints', 'Specialist workers: real, short-lived, on Azure; tokens and seconds measured', 'Governance: hidden approval tools, final decisions, holds', 'Regulatory timelines and sources', azure]],
    ['Synthetic', K.amber, ['Zennevalle Pharma NV, sites, people (and their portraits), studies', `The data in the ${L.liveStandIns} live stand-in systems (real Azure services)`, `Clinical-system and vendor names; ${L.systemsTotal - L.liveStandIns} of ${L.systemsTotal} systems are fixtures`, 'Scoreboard \u201Ccurrent\u201D values; modelled value and cost (Estimated)', 'Site signals and documents']],
    ['Not claimed', K.red, ['Patient data, CTIS submission, EDC writes', 'A sponsor system read; portfolio-scale operation', 'Realised savings, ROI or billed spend', 'Targets as achieved results', 'GxP validation or an EU AI Act classification', 'A signed-in avatar session, Teams or Graph delivery, call content']]];
  cols.forEach(([t, c, items], i) => { const x = 0.5 + i * 3.05; card(s, x, 1.55, 2.85, 3.4, { bar: c });
    s.addText(t, { x: x + 0.25, y: 1.7, w: 2.5, h: 0.45, fontFace: HEAD, fontSize: 18, bold: true, color: K.ink, margin: 0 });
    s.addText(items.map((q, j) => ({ text: q, options: { bullet: true, breakLine: j < items.length - 1 } })), { x: x + 0.25, y: 2.25, w: 2.45, h: 2.6, fontFace: BODY, fontSize: 11, color: K.text, valign: 'top', paraSpaceAfter: 5, margin: 0 }); });
  finish(s, def, `- Real: the Flux engine and its ordered checkpoints; the specialist workers (real, short-lived Azure workers; tokens and seconds measured); governance behaviour; regulatory timelines and sources; ${azure}\n- Synthetic: the sponsor, sites, people (and their portraits), studies; the data in the ${L.liveStandIns} live stand-in systems (real Azure services); ${L.systemsTotal - L.liveStandIns} of ${L.systemsTotal} systems are fixtures; scoreboard current values; modelled value and cost (Estimated); system names; site signals\n- Not claimed: patient data, CTIS submission, EDC writes; a sponsor system read; portfolio-scale operation; realised savings, ROI or billed spend (worker dollars are priced from measured usage); targets as achieved results; GxP validation; AI Act classification; a signed-in avatar session, Teams or Graph delivery, or what was said on a Teams call`);
}

async function s25() {
  const def = { kicker: 'Cheat sheet', title: 'The hard questions, honestly answered.', minutes: '',
    notes: `Quick-fire answers for the moments when someone leans in. Each is one line you can say without hesitation.
Show me the savings. There are none measured yet, only targets and a modelled estimate of preparation time: about US$${P.valuePerMonth} a month of value, at ${P.confidencePct} percent confidence, against about US$${P.costPerMonth} a month to run. Where does seven months come from? It's the case's baseline, not an industry statistic. Can it cut CTIS time? Not the statutory part. Will regulators accept it? We have not asked, and acceptance would depend on validation and the sponsor's quality system. Is the recruitment target realistic? It's the case target; the pilot should test it against a measured baseline. Could it replace the CRA? No. It takes the chasing, and the CRA keeps the judgement.
If you only remember one pattern, it's this: agree with the limit, then say what the pilot would do about it.` };
  const s = base(def); head(s, def);
  const H = (t) => ({ text: t, options: { bold: true, color: K.white, fill: { color: K.ink }, fontFace: BODY, fontSize: 11 } });
  const C = (t, o = {}) => ({ text: t, options: { fontFace: BODY, fontSize: 10.5, color: K.text, valign: 'middle', ...o } });
  const rows = [[H('If they ask'), H('Say')],
    [C('Show me the savings.', { bold: true }), C(`None are measured yet. We have targets and a modelled estimate: about US$${P.valuePerMonth} of value (at ${P.confidencePct}% confidence) against about US$${P.costPerMonth} of cost a month. The pilot measures it.`)],
    [C('Where does 7 months come from?', { bold: true }), C('It is the case baseline, not an industry statistic. Step one of the pilot is to measure our own.')],
    [C('Can it cut CTIS time?', { bold: true }), C('Not the statutory clocks. It targets the avoidable delay around them; the pilot would measure it.')],
    [C('Will regulators accept it?', { bold: true }), C('We have not asked. It depends on validation and the sponsor quality system. It cannot decide or sign.')],
    [C('Is 75% recruitment realistic?', { bold: true }), C('It is the case target. We would test it against a measured baseline.')],
    [C('Does it replace CRAs?', { bold: true }), C('No. It is designed to take the chasing; people keep the judgement.')]];
  s.addTable(rows, { x: 0.5, y: 1.4, w: 9, colW: [3.0, 6.0], valign: 'middle', rowH: [0.33, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], border: { type: 'solid', pt: 0.75, color: K.line }, fill: { color: K.card }, margin: [0.03, 0.1, 0.03, 0.1] });
  finish(s, def, `| If they ask | Say |\n|---|---|\n| Show me the savings. | None are measured yet: targets and a modelled estimate (about US$${P.valuePerMonth} of value, at ${P.confidencePct}% confidence, against about US$${P.costPerMonth} of cost a month). The pilot measures it. |\n| Where does 7 months come from? | The case baseline, not an industry statistic. Step one is to measure our own. |\n| Can it cut CTIS time? | Not the statutory clocks; it targets the avoidable delay around them, and the pilot would measure it. |\n| Will regulators accept it? | Not asked. Depends on validation and the sponsor quality system; it cannot decide or sign. |\n| Is 75% recruitment realistic? | It is the case target; test against a measured baseline. |\n| Does it replace CRAs? | No. It is designed to take the chasing; people keep the judgement. |`);
}

async function s26() {
  const def = { kicker: 'Close', title: 'The follow-through,\nwithout the decision.', dark: true, foot: false, titleSize: 28, titleH: 1.3, titleW: 4.8, minutes: '',
    notes: `Close on the idea, and on the morning we started with: Monday, six o'clock, and only the decisions left. Catalyst takes the follow-through, the chasing and the assembling, and leaves every decision with a named human. The ask is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline.
Thank you, and let's take your questions.` };
  const s = base(def); head(s, def);
  s.addText('Only the decisions are left.', { x: 0.5, y: 2.0, w: 4.8, h: 0.3, fontFace: BODY, fontSize: 13, bold: true, color: K.cyan, margin: 0 });
  s.addText('Next step: a 90-day shadow pilot,\nnamed gate owners, an agreed baseline.', { x: 0.5, y: 2.55, w: 4.8, h: 0.9, fontFace: BODY, fontSize: 15, color: K.soft, margin: 0, valign: 'top' });
  s.addText('Questions?', { x: 0.5, y: 3.5, w: 4.8, h: 0.6, fontFace: HEAD, fontSize: 24, bold: true, color: K.amber, margin: 0 });
  V.plateCover(s, await PR.plate('S7'), { x: 5.4, y: 0, w: 4.6, h: 5.625 }, 0.5, 0.5, 'scene-interlock');
  cgiNote(s, K.soft, 0.5, 5.25);
  finish(s, def, '- The follow-through, without the decision.\n- Only the decisions are left.\n- Next step: a 90-day shadow pilot, named gate owners, an agreed baseline.\n- Questions?');
}

// ---------------------------------------------------------------- Capstone: screenshot slides (redesigned Mission Control)
// A screenshot in a dark frame. The visible caption defaults to the short one in the capture manifest; the alt text is always the
// manifest's description. A taller shot is cropped from the top.
function shotImg(s, key, x, y, w, caption, o = {}) {
  const [pw, ph] = SCREENSHOTS.size(key);
  const natural = w * ph / pw; // height at the full width, aspect preserved
  const h = Math.min(natural, o.maxH || 2.75);
  const alt = SCREENSHOTS.alt(key);
  s.addShape(pres.shapes.RECTANGLE, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.08, fill: { color: K.ink }, line: { color: K.faint, width: 0.75 }, shadow: shadow() });
  // A taller screenshot is cropped from the top: the image is placed at its natural size, the frame shows the first h inches.
  if (natural > h + 0.01) s.addImage({ path: CROP(key), x, y, w, h: natural, sizing: { type: 'crop', x: 0, y: 0, w, h }, altText: alt });
  else s.addImage({ path: CROP(key), x, y, w, h, altText: alt });
  const cap = caption === undefined ? SCREENSHOTS.caption(key) : caption;
  if (cap) s.addText(cap, { x, y: y + h + 0.08, w, h: 0.26, fontFace: BODY, fontSize: 9.5, italic: true, color: K.muted, margin: 0 });
  return h;
}
const shotBullets = (bullets) => (bullets && bullets.length ? bullets.map((b) => `- ${b}`).join('\n') + '\n' : '');
function shotSlide(def, shots, bullets, mdText) {
  return async () => {
    def.footText = footUI();
    const s = base(def); head(s, def);
    shots.forEach((sh) => shotImg(s, sh.key, sh.x, sh.y, sh.w, sh.caption, sh.maxH ? { maxH: sh.maxH } : {}));
    if (bullets && bullets.length) s.addText(bullets.map((b, i) => ({ text: b, options: { bullet: true, breakLine: i < bullets.length - 1 } })), { x: 0.5, y: def.bulletsY || 4.72, w: 9, h: def.bulletsH || 0.5, fontFace: BODY, fontSize: 10.5, color: K.text, valign: 'top', margin: 0, paraSpaceAfter: 2 });
    finish(s, def, mdText || shotBullets(bullets) + shots.map((sh) => `- Screenshot: ${sh.caption === undefined ? SCREENSHOTS.caption(sh.key) : sh.caption}`).join('\n') + `\n- Real capture, ${captureOf()}.`);
  };
}

// The four-screenshot Mission Control mosaic (redesigned UI): crops of four screens. Used by the take-away deck.
async function v08() {
  const def = { kicker: 'Mission Control', title: 'Mission Control: the cockpit for a digital worker.', foot: false, minutes: '',
    notes: `[Switch to the live Mission Control here.]
If a digital worker is going to own real jobs, somebody has to be able to see what she is doing. Mission Control is that view, and these are real screenshots of the redesigned interface running on synthetic Zennevalle data. The tiles are crops of four screens. It is simple first: the Overview opens with what is waiting on a person, every number carries a provenance badge, and every headline unfolds into the detail behind it.
Top left, Overview: the Waiting-on-you hero, and the strip that runs from studies and sites through Flux shifts and gates to evidence. Top right, Flux: a shift lifecycle in which temporary specialists open for a task and are released. Bottom left, Gates: the decisions waiting on a person, with a decision card, the clock and the owner of record. Bottom right, Network: the Starfield, with AI-generated portraits of the fictional people around Catalyst, and the agents, gates, studies and sites.
The line to land: this is the cockpit for a digital worker. A person can supervise a worker they can see.` };
  const s = base(def); s.background = { color: 'F4F3EF' };
  s.addText('Mission Control: the cockpit for a digital worker.', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontFace: HEAD, fontSize: 22, bold: true, color: K.ink, margin: 0, valign: 'top' });
  const tiles = [['tile-overview', 0.5, 1.05], ['tile-flux', 5.1, 1.05], ['tile-gates', 0.5, 3.2], ['tile-network', 5.1, 3.2]];
  for (const [k, x, y] of tiles) {
    const w = 4.4, hh = 1.7; const [pw, ph] = SCREENSHOTS.size(k);
    s.addShape(pres.shapes.RECTANGLE, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: hh + 0.08, fill: { color: K.ink }, line: { color: K.faint, width: 0.75 }, shadow: shadow() });
    // Show the top of each tile: placed at its natural height for this width, cropped to the tile.
    s.addImage({ path: CROP(k), x, y, w, h: w * ph / pw, sizing: { type: 'crop', x: 0, y: 0, w, h: hh }, altText: SCREENSHOTS.alt(k) });
    s.addText(SCREENSHOTS.caption(k), { x, y: y + hh + 0.07, w, h: 0.22, fontFace: BODY, fontSize: 9.5, bold: true, color: K.faint, margin: 0 });
  }
  s.addText('Switch to the live demo.', { x: 0.5, y: 5.28, w: 2.15, h: 0.25, fontFace: 'Segoe Script', fontSize: 11, italic: true, color: K.faint, margin: 0 });
  s.addText(`Real capture, ${captureOf()} \u00B7 synthetic data \u00B7 AI portraits`, { x: 2.7, y: 5.3, w: 6.2, h: 0.22, fontFace: BODY, fontSize: 8, color: K.muted, align: 'right', margin: 0 });
  s.addText(String(n), { x: 9.0, y: 5.3, w: 0.5, h: 0.22, fontFace: BODY, fontSize: 8, color: K.muted, align: 'right', margin: 0 });
  finish(s, def, `- Real screenshots of the redesigned Mission Control on synthetic data: Overview, Flux, Gates, Network (crops of four screens).\n- Fictional people with AI-generated portraits.\n- Real capture, ${captureOf()}.`);
}

const SD = {
  overview: shotSlide({ kicker: 'Mission Control · Overview', title: 'Overview: what is waiting on a person comes first, and every number says where it came from.', titleSize: 22, titleH: 0.9, minutes: '', bulletsY: 4.64, bulletsH: 0.6,
    notes: `This is the first screen of the redesigned Mission Control, a real capture on synthetic Zennevalle data, with AI-generated portraits of fictional people. It is simple first. The hero is the one thing that matters to a person: the decisions waiting on you. In this capture there are six open requests across the focus sites, one level-three sign-off and five level-two reviews, none over its SLA; the BE-01 shift on the Flux slide raised four of them. The three most urgent are shown as rows, each with the owner of record. Underneath are four supporting numbers: work in flight, what it costs per week, the modelled value per month, and the engine, whose own count of model calls is zero. Work in flight counts the active, waiting and review cards, ten in this capture; the queued and done cards are not in flight. The tool-call list further down says Live, every 5 seconds: that is a refresh indicator, and the data is synthetic.
Every number carries a provenance badge. Synthetic means it comes from the synthetic domain pack. Estimated means modelled from stated assumptions. Measured means counted by running code. Target and Sourced are the other two kinds. And every headline unfolds: on the right, one click opens the waiting-on-you hero into the numbers behind it, the sign-offs and the reviews, how many are over their SLA, the oldest wait, the next deadline and how many have been decided so far.
The sentence on the screen is the one to read aloud: Catalyst prepared each one and stopped at the gate. Nothing has been decided for you.
[This capture is an earlier build. Its engine tile is the engine's own count, zero model calls; in the current app the live specialist workers are counted beside it: tokens and seconds measured, dollars priced, not billed. See the live-proof slide.]` },
    [{ key: 'overview', x: 0.5, y: 1.55, w: 4.35 }, { key: 'overview-unfolded', x: 5.15, y: 1.55, w: 4.35 }],
    ['Every number has a provenance badge (Synthetic, Estimated and Measured here; Target and Sourced on other screens).', 'Catalyst prepared each decision and stopped at the gate. Nothing is decided on the person\u2019s behalf.', 'Earlier build: the engine tile is the engine\u2019s own 0 model calls; live specialist workers are counted apart.']),
  flux: shotSlide({ kicker: 'Mission Control · Flux', title: 'Flux: one BE-01 shift, two temporary specialists, four requests waiting for a person, 0 engine model calls.', titleSize: 22, titleH: 0.9, minutes: '', bulletsY: 4.85,
    notes: `A real run of Flux, started by a real click on Start shift for the Belgian site under pressure and executed by the actual runtime on synthetic data. This capture is an earlier build, from before the live specialist workers: it is a deterministic shift. On the left is the shift lifecycle: Flux core on top, which is deterministic and decides nothing for a person, then five capability lanes, two of which are temporary specialists. Each of those opened for one task, read one source and was released. The lifecycle is replayed for readability: the shift itself took a few milliseconds. The run form above this crop reports 42 ordered checkpoints, and each result says who it is waiting on, apart from the monitoring task, which is scheduled locally and reversible.
The L2, L3 and L4 tags on the lanes are the capability's autonomy level; the level on a gate in Gates is the gate's own. On the right is the receipt: zero model calls, five work items, two temporary specialists, four requests waiting for a named person, and no holds. The board lists the findings and who decides each. Zero model calls is true of the engine by construction: Flux is deterministic and has no model client. Since this capture the specialists can also run as live workers, and their tokens and priced cost are counted apart, as on the live-proof slide. Nothing was approved, signed or submitted.` },
    [{ key: 'flux', x: 0.5, y: 1.5, w: 4.2, maxH: 3.0 }, { key: 'flux-receipt', x: 5.3, y: 1.5, w: 4.2, maxH: 3.0, caption: 'Earlier build, no workers: 0 engine model calls.' }],
    ['Earlier build, a deterministic shift: the engine makes 0 model calls. The live specialist workers came later (see Live proof).', 'Counts are from this capture, a real Start shift on synthetic data. Nothing is approved, signed or submitted by the shift.']),
  gates: shotSlide({ kicker: 'Mission Control · Gates', title: 'Gates: every decision has a named owner, a clock and a rule for what happens if nobody acts.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `This is where the human-in-the-loop design becomes concrete. On the left is the Gates screen: the requests waiting on a person, most urgent first, and the open decision card. The card shows what Catalyst proposes, why it needs a person, the evidence, the clock, the owner of record and the escalation contact, and what happens if nobody acts. In this capture it is a level-three sponsor sign-off on a CTIS amendment checklist: Catalyst assembled it, and nothing has been transmitted and no signature has been applied while sign-off is pending. The evidence chips include the clocks for this kind of submission: validation 6 days and Part I assessment 38 days, marked as a substantial modification. That matches the ribbon the Regulatory screen draws for the same amendment, and it is not the 10 and 45 days that apply to a new initial application. If nobody acts, the request stays open and, past its SLA, Catalyst drafts a firm nudge and escalates to the named contact. Nothing is approved, declined, sent or signed on anyone's behalf.
On the right is the gate catalogue: seven gates, each with an owner, an escalation contact, a clock, what Catalyst may do and where it stops; the cards above the table summarise them by autonomy level, four at L2, three at L3 and none at L4. The level on a gate is the gate's own, while the L2, L3 and L4 tags on the Flux lanes are the capability's autonomy level, so the same piece of work can carry two levels. The decision is recorded by an authenticated human approver: approve, edit and approve, or decline. In this build the cards go to the Sponsor approver, who stands in for the owner of record. The model has no way to record or send an approval. The people shown are fictional, with AI-generated portraits.` },
    [{ key: 'gates', x: 0.5, y: 1.55, w: 4.35 }, { key: 'gates-catalogue', x: 5.15, y: 1.55, w: 4.35 }],
    ['By design, an authenticated person approves, edits or declines; the model cannot record an approval.', 'The open card is an L3 sponsor sign-off: Catalyst prepared it; nothing is sent until a person decides.']),
  work: shotSlide({ kicker: 'Mission Control · Work and Network', title: 'Work and Network: the board mirrors Flux, and the Starfield shows who is connected to what.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `Two ways to see the work. On the left, Work: the board has five lanes, queued, active, waiting, review and done, and it mirrors the state of the Flux shift. Cards carry an owner, the tools and the specialists involved. Nothing on the board can be dragged, because decisions are made in Gates, never here. Above the board, outside this crop, Catalyst shows its next best action, chosen from the board; in this capture it is the RFI response: the twelve-day clock runs to 28 November, and the Sponsor Signatory must sign off before anything is submitted. The Power App, FlightDeck, is not configured in this build, so this is the in-app view of the same records.
On the right, Network: the Starfield. Most people are shown as AI-generated portraits of fictional people, and a few as initials; the agents, gates, studies and sites are marks around Catalyst. A pink ring with a lock marks a person who owns a human gate with a request open. It is a way of seeing how everything connects, rather than a list.` },
    [{ key: 'work', x: 0.5, y: 1.55, w: 4.35 }, { key: 'network', x: 5.15, y: 1.55, w: 4.35 }],
    ['Cards move only when Flux does: nothing on the board can be dragged, and decisions are made in Gates.', 'A pink ring with a lock marks a person who owns a human gate with a request open.']),
  operations: shotSlide({ kicker: 'Mission Control · Operations lens', title: 'Operations lens: the portfolio against the case targets, and the studies and sites behind it.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `Switch the lens and Mission Control becomes the sponsor's operations view. On the left, Portfolio: the case targets, each drawn from its baseline to its target with a synthetic current value in between. The one furthest from its target comes first, the monitoring cost index. Every target says target, not achieved, and the page ends with a plain statement of what it does not claim. The current values are synthetic: they show how the scoreboard works and are not a measured result from any real trial.
On the right, Studies and sites: the studies needing attention, enrolment against plan, TMF completeness, and the twelve named studies grouped by health. They are twelve of the 120 trials. Among the headline tiles, two of the five focus sites need attention: BE-01 under pressure, and DE-01 with a missing signal. A missing signal is shown as a hold, never as good news.` },
    [{ key: 'portfolio', x: 0.5, y: 1.55, w: 4.35 }, { key: 'studies', x: 5.15, y: 1.55, w: 4.35 }],
    ['Every case target is a target: none has been achieved, and every current value is synthetic.', 'The Operations lens sits behind the lens switch; Catalyst is the other lens.']),
  regulatory: shotSlide({ kicker: 'Mission Control · Regulatory', title: `Regulatory: sourced EU median ${A.days} days (${A.quarter}), with each CTIS clock drawn as a ribbon.`, titleSize: 22, titleH: 0.9, minutes: '',
    notes: `The tiles at the top are the dates that matter, counted from the demo date: CTIS items due in the next fourteen days, clocks paused by a request for information, items awaiting sponsor sign-off, the EU median from submission to decision for new initial applications, and the countdown to ICH E6(R3) Annex 2 on 15 January 2027. The median and the Annex 2 date carry the Sourced badge. The median is ${A.days} days, from the ACT EU report for ${A.period}; the earlier report, ${A.earlier.days} days for ${A.earlier.period}, is shown separately and never blended. The days-away figure counts from the demo date, which is synthetic, and the items awaiting sponsor sign-off are calendar entries, so the count can differ from the number of requests in Gates.
Below, the CTIS clocks, one ribbon per submission: solid where done or running, dashed where forecast, hatched for the RFI response window, with the demo date and the end-of-year clock stop marked. The submissions are synthetic, and the clocks drawn are the demo's model of the Clinical Trials Regulation timelines, for example six days to validate and 38 for Part I for a substantial modification, and twelve days to answer a request for information. Check any specific clock against the regulation for its submission type before relying on it. The readiness checks lower on the same screen are design postures, not compliance claims. Catalyst tracks the clocks and prepares the packet; it cannot sign or transmit.
[${T.currencyCheck}]` },
    [{ key: 'regulatory', x: 0.5, y: 1.55, w: 4.35 }, { key: 'regulatory-clocks', x: 5.15, y: 1.55, w: 4.35 }],
    [`The ${A.days}-day median is Sourced (ACT EU, ${A.period}); the earlier ${A.earlier.days}-day report is shown separately, never blended.`, 'The Annex 2 date is Sourced; its days-away count runs from the synthetic demo date, and every submission is synthetic.']),
  cost: async () => {
    const def = { kicker: 'Mission Control · Impact and Cost', title: 'Impact and Cost: estimates, not savings, bills or ROI.', titleSize: 22, titleH: 0.5, minutes: '', footText: footUI(),
      notes: `Impact and Cost are the same numbers from two sides, and they tie out. The figures across the top are the modelled ones: about US$${P.valuePerMonth} a month of value, from ${P.items} site work items a month at US$${P.usdPerItem.toFixed(2)} each of preparation time, at ${P.confidencePct} percent confidence, against about US$${P.costPerMonth} a month to run Catalyst. That is about ${P.ratio} times. All of it is labelled Estimated on screen.
Below, on the left, the Impact orbs: each orb is a use case, sized by its modelled value and grouped by domain. Hatched orbs support other use cases and claim no value. Click one for its formula, evidence and owners. On the right, Cost with its breakdown open: the weekly run rate as a waterfall by category, largest first, drawn hatched because every bar is modelled.
Read the banner at the top of the Cost screen aloud: Azure billing was not queried, so nothing on the page is a bill. Impact says it too: nothing is measured, billed or achieved, and the value is preparation time, not an outcome such as an activation or a closed query. Assisted hours are equivalent effort, not time handed back, and the cost per completed task reads No signal. Some categories, such as model inference and the avatar, carry a modelled baseline, so they show a cost even though no voice session ran in this build: it is a rate-card model, not measured usage. The Flux engine makes zero model calls, and this earlier build's Cost screen counted Flux shifts at US$0.00 on that basis. Since this capture the live specialist workers have their own line, counted from measured tokens and seconds and priced at list rates: about ${SHIFT.usd} a shift, an estimate and not a bill. We would rather show a smaller, true number than a large, unsupported one.` };
    const s = base(def); head(s, def);
    s.addText('MODELLED ESTIMATES, ROUNDED · PREPARATION TIME ONLY · AZURE BILLING NOT QUERIED', { x: 0.5, y: 1.1, w: 9, h: 0.2, fontFace: BODY, fontSize: 9, bold: true, charSpacing: 2, color: K.faint, margin: 0 });
    const cells = [[`US$${P.valuePerMonth}`, 'modelled value a month'], [`US$${P.costPerMonth}`, 'modelled cost to run a month'], [`${P.ratio}×`, 'value divided by cost'], [`${P.confidencePct}%`, `confidence · ${P.items} items × US$${P.usdPerItem.toFixed(2)}`]];
    cells.forEach(([v, l], i) => {
      const x = 0.5 + i * 2.25;
      s.addText(v, { x, y: 1.36, w: 2.1, h: 0.45, fontFace: HEAD, fontSize: 24, bold: true, color: K.ink, margin: 0, valign: 'middle' });
      s.addText(l, { x, y: 1.82, w: 2.1, h: 0.34, fontFace: BODY, fontSize: 9.5, color: K.muted, margin: 0, valign: 'top' });
    });
    const noteCost = `Earlier build: its Cost screen counts Flux shifts at US$0.00 (0 model calls, 0 tokens). The live specialist workers now have their own line: tokens and seconds measured, priced at about ${SHIFT.usd} a shift.`;
    s.addText([{ text: 'Earlier build: ', options: { bold: true, color: K.ink } }, { text: noteCost.slice('Earlier build: '.length), options: { color: K.text } }], { x: 0.5, y: 2.05, w: 9, h: 0.34, fontFace: BODY, fontSize: 9.5, italic: true, margin: 0, valign: 'top' });
    const capOrbs = 'Impact: each orb is a use case, sized by modelled value (per month).';
    const capBreakdown = 'Cost breakdown, per week (about US$56): hatched bars are modelled.';
    shotImg(s, 'impact-orbs', 0.5, 2.5, 4.35, capOrbs, { maxH: 2.3 });
    shotImg(s, 'cost-breakdown', 5.15, 2.5, 4.35, capBreakdown, { maxH: 2.3 });
    finish(s, def, `- Modelled estimates, rounded (all Estimated): about US$${P.valuePerMonth} of modelled value a month; about US$${P.costPerMonth} of modelled cost to run a month; about ${P.ratio}x; ${P.confidencePct}% confidence applied; basis ${T.basis}\n- Azure billing is not queried: these are modelled figures, not a bill; nothing is saved or achieved\n- ${noteCost}\n- Screenshot: ${capOrbs}\n- Screenshot: ${capBreakdown}\n- Real capture, ${captureOf()}.`);
  },
  voice: shotSlide({ kicker: 'Mission Control · Voice and Mind', title: 'Voice and Mind: tool calls are listed in the rail and kept in the flight recorder.', titleSize: 22, titleH: 0.9, minutes: '', bulletsY: 4.64, bulletsH: 0.6,
    notes: `Two screens, one idea: you can see what Catalyst is doing. On the left, Voice: an avatar tile that opens only on a click, beside the rail of tool calls. Every call is listed with its connector and whether it was simulated or in-process; the same Flux read can be tagged simulated in Flux and in-process here, and both mean the connector runs inside the app on synthetic data. In this capture no voice session is running, so the rail has been switched to All sources to show calls: by default it lists only calls from voice, and stays empty until someone talks. The tile says Voice Live is not configured: this local build has no Azure voice endpoint and no speech avatar, so there is no talking face. That is the honest state, and we do not claim a live avatar session here. The presenter is a synthetic, AI-generated avatar of a fictional role, not a real person. It can be the Azure speech avatar or the D-ID humanoid: same prompts, same tools, same gates.
On the right, Mind, the flight recorder, filtered to the BE-01 shift. The same recorded events can be read as a narrative, a waterfall or raw. Here are the shift's ordered events and the four human gates it raised, each with the named person who owns it. Tool calls are Measured, and the count of model calls by the Flux engine is zero by construction, because the engine has no model client; the specialist workers' calls are counted apart (this capture predates them: its specialists read fixtures in process, in milliseconds, where a live worker reads the stand-in systems and takes seconds). It is the audit trail: if a call or a number cannot be traced here, it does not count.` },
    [{ key: 'voice', x: 0.5, y: 1.55, w: 4.35 }, { key: 'mind', x: 5.15, y: 1.55, w: 4.35 }],
    ['This local build has no Azure voice endpoint: the tile says so, and no live avatar session is claimed.', 'Each call shows whether its connector is simulated or in-process; in-process calls still read synthetic data.', 'Earlier build, before the live workers: here the specialists read fixtures in process, in milliseconds.']),
  teams: async () => {
    const def = { kicker: 'Mission Control · Voice, Call me in Teams', title: 'Teams call control: built, but setup is incomplete in this build, so no live call is claimed.', titleSize: 22, titleH: 0.9, minutes: '', footText: footUI(),
      notes: `This is the Teams call control on the Voice screen: click-to-call, where Catalyst phones a person you choose, for example a named approver when a human gate is waiting. A call starts only when you press the button. The call brief is prepared in advance: open as Catalyst, say a gate is waiting, ask for the approver's direction, and do not contact a participant, sign for the sponsor, write to EDC or submit to CTIS during the call.
Be straightforward with the panel about status. In this capture the readiness checks for a Teams call are all missing, so the button is off: Teams calling needs an Azure Communication Services connection, a public callback host, a realtime voice model, a Teams resource account and a Teams administrator's step to authorise the ACS resource. This is a local build, so we show the design and the controls, and we do not claim a live Teams call from these screenshots. On the deployed host the setup is in place: a live call connected on 22 November, though what was said is not on record.` };
    const s = base(def); head(s, def);
    shotImg(s, 'voice-teams', 0.5, 1.55, 5.3, undefined, { maxH: 3.4 });
    const shows = ['The Call me in Teams button stays off until the readiness checks pass.', 'On this local build all five are missing: Azure Communication Services, a public callback host, a realtime voice model, a Teams resource account and the tenant step.', 'A call starts only when you press the button.'];
    const design = ['The call brief, prepared in advance, forbids signing, EDC writes or CTIS submission during the call.', 'No live Teams call is shown in these screenshots.'];
    const head13 = (text, before) => ({ text, options: { fontFace: HEAD, fontSize: 13, bold: true, color: K.ink, breakLine: true, paraSpaceBefore: before, paraSpaceAfter: 6 } });
    const bul = (t, last, bold) => ({ text: t, options: { bullet: true, bold: !!bold, fontFace: BODY, fontSize: 11, color: K.text, breakLine: !last, paraSpaceAfter: 6 } });
    s.addText([head13('What the screen shows', 0), ...shows.map((t) => bul(t, false)), head13('By design, not in this view', 8), bul(design[0], false), bul(design[1], true, true)],
      { x: 6.1, y: 1.5, w: 3.4, h: 3.4, fontFace: BODY, valign: 'middle', margin: 0 });
    finish(s, def, shows.map((t) => `- ${t}`).join('\n') + '\n' + design.map((t) => `- By design (not in this view): ${t}`).join('\n') + `\n- Screenshot: ${SCREENSHOTS.caption('voice-teams')}\n- Real capture, ${captureOf()}.`);
  },
};

// ---------------------------------------------------------------- the photoreal slides live in photoreal-slides.js
const V = require('./photoreal-slides')({
  get pres() { return pres; },
  K, HEAD, BODY, FOOT, CGI_NOTE, DEMO_URL, DEMO_HOST, SCREENSHOTS,
  base, finish, transition, film, shadow, slideInfo,
  get kind() { return kind; },
  get n() { return n; },
});
// The demo back-up deck (15 minutes, real captures from shots/demo) lives in demo-slides.js.
const D = require('./demo-slides')({
  get pres() { return pres; },
  base, finish, transition, V,
});

// ---------------------------------------------------------------- deck assembly
const sec = (t) => md.push(`\n# ${t}\n`);

async function buildLive() {
  startDeck('live');
  const hdr = md.length;
  sec('Live visual deck');
  for (const f of V.liveOrder) await f();
  const total = timed.reduce((a, t) => a + t.secs, 0);
  // The 20-minute business slot ends at the hand-over to the live demo; the slides after the demo are the close.
  const handoff = timed.find((t) => t.handoff);
  const before = handoff ? timed.filter((t) => t.n <= handoff.n).reduce((a, t) => a + t.secs, 0) : total;
  md[hdr] = `\n# Live visual deck (the business talk up to the hand-over to the demo is ${clock(before)} spoken at ${PACE_WPM} words a minute, for the 20-minute slot; the slides after the demo add ${clock(total - before)})\n`;
  console.log(`  live deck: ${timed.length} slides; business talk ${clock(before)} of the 20:00 slot, ${clock(total - before)} more after the demo${before > 20 * 60 ? '  ** OVER THE 20-MINUTE SLOT **' : ''}`);
}

async function buildTakeaway() {
  startDeck('takeaway');
  sec('Take-away deck: visual slides with detail behind them');
  // The reading order follows the talk: the Monday story, the problem and the stats, the idea and the efficiencies, the engine and the token economics,
  // then the demo screens and the close. Morph pairs: the Monday phone (hook -> today), tubes -> vials (portfolio -> work), the dock (flux -> s10),
  // controls -> components.
  const order = [() => V.hook(), () => V.today({ morph: true }),
    () => V.portfolio(), () => V.work({ morph: true }), s05, () => V.paper(), s04, s06, () => V.clocks(), s07, () => V.idea(),
    () => V.targets(), s14,
    () => V.ops({ plate: 'H2' }), s09,
    () => V.flux({ plate: 'S1' }), () => s10({ morph: true }), sProof, () => V.tokens(), sTok, s11, s12,
    () => V.controls(), () => V.components({ morph: true }), () => V.cockpit({ noA4: true }), v08,
    SD.overview, SD.flux, SD.gates, SD.work, SD.operations, SD.regulatory, SD.cost, () => V.trace(), s13, () => V.surfaces({ takeaway: true }), SD.voice, SD.teams, sMap, () => V.chassis(), () => s23({ takeaway: true }),
    s15, () => s16({ takeaway: true })];
  for (const f of order) await f();
  sec('Questions and backup');
  for (const [d, q, c] of QA_DEFS) await qaSlide(d, q, c)();
  await s24({ takeaway: true });
  await V.close({ plate: 'S7' });
}

async function buildPanel() {
  startDeck('panel');
  const hdr = md.length;
  sec('Part 1: The problem and the business case (about 20 minutes)');
  for (const f of [() => V.hook(), () => V.today({ morph: true }), s01, s02, s03, s04, s05, s06, s07]) await f();
  for (const f of [s08, s09, s10, sProof, sTok, s11, s12, s13, s14, s15, s16]) await f();
  const part1 = timed.reduce((a, t) => a + t.secs, 0);
  md[hdr] = `\n# Part 1: The problem and the business case (about 20 minutes on stage; ${clock(part1)} if every note is read in full at ${PACE_WPM} words a minute: the Live-Visual deck is the timed on-stage version)\n`;
  console.log(`  panel part 1: ${timed.length} slides, ${clock(part1)} if every note is read in full`);
  sec('Part 2: Live demo (15 minutes)');
  await s17(); await s18();
  sec('Part 3: Questions and technical backup');
  await s19();
  for (const [d, q, c] of QA_DEFS) await qaSlide(d, q, c)();
  await s23(); await s24(); await s25(); await s26();
}

async function buildDemo() {
  startDeck('demo');
  sec('Demo back-up deck: the Mission Control walk-through (15 minutes)');
  await D.build();
}

const BUILDERS = { live: buildLive, takeaway: buildTakeaway, panel: buildPanel, demo: buildDemo };
const STORY_NOTE = 'The opening Monday-morning story is an illustrative scene of design intent, not a result.';
// The live-proof slide: one recorded run of the specialist worker plane, drawn natively from deck/evidence.
const PROOF_NOTE = `The live-proof slide draws one recorded run of the specialist worker plane (${PF.dayOf(PF.recordedAt)}, synthetic data in real Azure services) natively from deck/evidence/${PF.FILE}: tokens, model calls and seconds are measured, and dollars are priced from them at list rates, not billed. The Flux engine itself makes zero model calls.`;
const MD_INTRO = {
  live: `Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings or ROI. ${STORY_NOTE} Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility; the renders of the Mission Control screen show an earlier build of the interface. ${PROOF_NOTE} Speaker notes included.`,
  get takeaway() {
    return `Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings or ROI. ${STORY_NOTE} Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility; the renders of the Mission Control screen show an earlier build of the interface. Screenshots are real captures of the redesigned Mission Control (Catalyst build ${SCREENSHOTS.build()}, ${PF.dayOf(SCREENSHOTS.manifest().overview.capturedAt)}, local server, synthetic data), taken before the live specialist workers: each screenshot slide names its capture build and day, and says so where a capture would otherwise mislead. The people shown are fictional and their portraits are AI-generated illustrations. ${PROOF_NOTE} Speaker notes included.`;
  },
  panel: `Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings or ROI. ${STORY_NOTE} Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility; the monitor render shows an earlier build of the interface. ${PROOF_NOTE} Speaker notes included.`,
  get demo() {
    return `Generated with the PPTX from the same source: the speaker notes are the talk-track, timed to exactly 15:00 (words in [brackets] are stage directions, not speech, except the lines marked YOU SAY, which you say aloud). All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Modelled values are estimates, not savings, ROI or bills. Every picture is a real capture of the Catalyst Mission Control (build ${D.captureBuild()}) running as a local development server on ${D.captureDay()}, wired to the live specialist worker plane in the Diamond tenant: the Flux shift and the avatar's shift in the captures ran real, short-lived workers (synthetic data in real Azure services), so the tokens, calls and seconds on those screens are measured and the dollars are priced from them at list rates, not billed. The Flux engine itself makes zero model calls. The people shown are fictional and their portraits are AI-generated illustrations. The numbered boxes are native shapes placed from rectangles read out of the page, and every figure a callout quotes was read from the text of its own capture, so a callout cannot say what its screen does not. The live-proof slide draws one recorded run (${PF.dayOf(PF.recordedAt)}, deck/evidence/${PF.FILE}) natively. The voice exchange is real but typed: it went through the voice proxy to the real Voice Live service, the path the D-ID avatar page uses, and was not spoken; its second question started a live shift and its last was asked after that shift finished. Teams delivery and calling are not shown (the local build has no route for them); the notes script both voiced moments instead. A line in [YOU SAY ...] is for the presenter to say, to the live avatar or on a Teams call, or aloud over the slide if either is unavailable; a [CATALYST ...] line is what to expect back, not a script, and is not counted in the timing. Every callout is tagged with one of four lenses: AI, COST, OVERSIGHT or CONSIDER.`;
  },
};

// Write the deck, then add Morph transitions and film autoplay (postprocess_pptx.py), then the Markdown copy.
async function finalize(k, out) {
  await pres.writeFile({ fileName: out });
  const spec = path.join(PR.CACHE, path.basename(out) + '.post.json');
  fs.writeFileSync(spec, JSON.stringify(post));
  let ran = false;
  for (const py of ['python', 'py', 'python3']) {
    try { execFileSync(py, [path.join(__dirname, 'postprocess_pptx.py'), out, spec], { stdio: 'inherit' }); ran = true; break; } catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  if (!ran) throw new Error('Python 3 (with lxml) is required for Morph transitions and film autoplay: postprocess_pptx.py could not run');
  const md0 = out.replace(/\.pptx$/i, '.md');
  fs.writeFileSync(md0, `# ${DECKS[k].mdTitle} (Markdown copy)\n\n${MD_INTRO[k]}\n${md.join('\n')}`);
  const mb = (fs.statSync(out).size / 1048576).toFixed(1);
  console.log(`wrote ${path.basename(out)}: ${n} slides, ${mb} MB (+ ${path.basename(md0)})`);
}

(async () => {
  const args = process.argv.slice(2);
  const oi = args.indexOf('--out');
  const outArg = oi >= 0 ? args.splice(oi, 2)[1] : null;
  let want = args.filter((a) => BUILDERS[a]);
  const legacy = args.find((a) => /\.pptx$/i.test(a)); // older form: [out.pptx], DECK=live selects the live deck
  if (!want.length) want = legacy || process.env.DECK ? [process.env.DECK === 'live' ? 'live' : process.env.DECK === 'panel' ? 'panel' : 'takeaway'] : ['live', 'takeaway', 'panel', 'demo'];
  if (outArg && want.length > 1) throw new Error('--out needs a single deck name');
  for (const k of want) {
    console.log(`building ${k} ...`);
    await BUILDERS[k]();
    await finalize(k, outArg || legacy || path.join(__dirname, DECKS[k].file));
  }
  const unused = PR.unusedAssets();
  if (unused.length) console.log('photoreal assets not used by any deck: ' + unused.join(', '));
})().catch((e) => { console.error(e); process.exit(1); });
