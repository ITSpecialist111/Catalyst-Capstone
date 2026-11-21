'use strict';
// Single source for the Catalyst Capstone decks: builds the PPTX files and their Markdown copies (speaker notes included).
//
//   node deck\build.js                       all three decks: Live-Visual, Takeaway and Panel (written into deck\)
//   node deck\build.js live                  only the Live-Visual deck; also `takeaway`, `panel` (names can be combined)
//   node deck\build.js live --out X.pptx     write one deck elsewhere; its .md copy follows the .pptx name
//   DECK=live node deck\build.js [out.pptx]  the older single-deck form, still accepted (no DECK = take-away deck)
//
// Photoreal plates, cut-outs and films come from art/photoreal (read only, see photoreal.js). pptxgenjs has no Morph or
// video-timing API, so after each deck is written postprocess_pptx.py adds them (needs Python 3 with lxml). Film poster frames and
// lengths come from ffmpeg/ffprobe on PATH; a film that is missing keeps its still. Nothing is written into art/photoreal; derived
// images are cached in node_modules/.cache/deck-build.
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

const DECKS = {
  live: { file: 'Catalyst-Capstone-Live-Visual.pptx', mdTitle: 'Catalyst: Capstone live visual deck' },
  takeaway: { file: 'Catalyst-Capstone-Takeaway.pptx', mdTitle: 'Catalyst: Capstone take-away deck' },
  panel: { file: 'Catalyst-Capstone-Panel-Deck.pptx', mdTitle: 'Catalyst: Capstone panel deck' },
};

// ---------------------------------------------------------------- Mission Control screenshots (OLD UI)
// The one place that maps screenshot keys to files. The redesigned UI will be re-captured later: replace the files in
// shots/crops (or point `dir` somewhere else); sizes are read from the files, so nothing else needs to change.
const SCREENSHOTS = {
  dir: path.join(__dirname, 'shots', 'crops'),
  file(key) { return path.join(this.dir, key + '.png'); },
  size(key) { const b = fs.readFileSync(this.file(key)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }, // PNG IHDR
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
    s.addText(FOOT, { x: 0.5, y: 5.28, w: 7.5, h: 0.22, fontFace: BODY, fontSize: 8, color: def.dark ? K.soft : K.muted, margin: 0 });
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
  md.push(`## Slide ${n}: ${def.title.replace(/\n/g, ' ')}\n\n*${def.kicker}${def.minutes ? ` · ~${def.minutes}` : ''}*\n\n${bodyMd.trim()}${pic}\n\n**Speaker notes**\n\n${def.notes.trim()}\n`);
}
function finish(s, def, bodyMd) {
  s.addNotes(def.notes.trim());
  reg(def, bodyMd);
}

// ---------------------------------------------------------------- Part 1: the problem
async function s01() {
  const def = { kicker: 'Capstone · Case Study 7', title: 'Every month is worth tens of millions.', dark: true, foot: false, minutes: '0:30',
    notes: `Good morning. I'm going to take you through one question: what would it be worth if the people running our clinical trials stopped spending their days chasing paper, and what would we need to trust before we let software help?
The case is a Brussels-area pharmaceutical sponsor with 120 concurrent trials across 900 European sites. Every month shaved from a Phase III programme is worth tens of millions of euros. That's the sentence I'd like you to keep in your head for the next twenty minutes.
What I'll show you is called Catalyst. It is an autonomous study supervisor. It owns the follow-through on site operations, right up to the point where a human has to decide. It never makes the decision. That boundary is the whole design.` };
  const s = base(def);
  s.addText('CAPSTONE · CASE STUDY 7', { x: 0.6, y: 0.55, w: 5, h: 0.3, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 5, color: K.cyan, margin: 0 });
  s.addText('Every month is worth tens of millions.', { x: 0.6, y: 1.05, w: 4.8, h: 1.7, fontFace: HEAD, fontSize: 38, bold: true, color: K.white, margin: 0, valign: 'top' });
  s.addText('Catalyst: an autonomous study supervisor for clinical-trial site operations. Agents own the follow-through. Humans own the decision.', { x: 0.6, y: 3.3, w: 4.7, h: 1.0, fontFace: BODY, fontSize: 15, color: K.soft, margin: 0, valign: 'top' });
  s.addText('Belgian pharmaceutical sponsor · BE · NL · DE · ES · PL\nEU CTR · CTIS · GDPR · ICH E6(R3) · EU AI Act', { x: 0.6, y: 4.45, w: 4.7, h: 0.6, fontFace: BODY, fontSize: 11, color: K.cyan, margin: 0 });
  V.plateCover(s, await PR.plate('H1'), { x: 5.55, y: 0, w: 4.45, h: 5.625 }, 0.62, 0.5, 'scene-work');
  cgiNote(s, K.soft, 0.6, 5.25);
  finish(s, def, '- Every month is worth tens of millions.\n- Catalyst: an autonomous study supervisor for clinical-trial site operations.\n- Agents own the follow-through. Humans own the decision.');
}

async function s02() {
  const def = { kicker: 'Today', title: 'Twenty minutes to decide, fifteen to see it, then your questions.', minutes: '0:30',
    notes: `Here's how we'll use the time. The first twenty minutes are the business conversation: the problem, what it costs, why the regulatory moment matters, and what we're proposing. I'll be explicit about what is a target and what is something we've actually measured.
Then fifteen minutes of live demo. One site, one shift, four human decisions. Everything on screen carries a label that says whether it is synthetic, a case assertion, or research-sourced. If a number doesn't have a label, ask me.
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
  const def = { kicker: 'The scale of the problem', title: 'One sponsor, 120 trials, 900 sites. A coordination problem, not a science problem.', dark: true, minutes: '1:00',
    notes: `Let me set the scene with four numbers from the case. A Brussels-area sponsor with 120 trials running at the same time, across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average.
Notice what kind of problem this is. Nothing here is about discovering a molecule. It's about coordination: who has the delegation log, which contract is stuck, which site is behind on enrolment, which query has been open for two weeks. At 900 sites, that is a lot of people holding a lot of small loose ends.
A note on honesty: these are the case's scenario figures. The seven months is a baseline we use, not an industry statistic we're quoting.` };
  const s = base(def); head(s, def);
  const st = [['120', 'concurrent trials in the portfolio'], ['900', 'European trial sites'], ['5', 'countries: BE, NL, DE,\nES, PL'], ['7 mo', 'average site start-up (case baseline)']];
  st.forEach(([v, l], i) => { const x = 0.5 + i * 2.3;   card(s, x, 1.85, 2.1, 2.2, { fill: K.panel, line: K.faint, noShadow: true }); stat(s, x + 0.2, 2.05, 1.8, v, l, { size: 46, vh: 0.95, lh: 0.9, lsize: 12.5 }); });
    s.addText('Scenario figures from Case Study 7. Zennevalle Pharma NV is a fictional sponsor; all names, sites and numbers in the demo are synthetic.', { x: 0.5, y: 4.4, w: 9, h: 0.4, fontFace: BODY, fontSize: 11, italic: true, color: K.soft, margin: 0 });
  finish(s, def, '- 120 concurrent trials; 900 European sites; 5 countries (BE, NL, DE, ES, PL)\n- 7 months average site start-up (case baseline)\n- Scenario figures from Case Study 7; sponsor is fictional.');
}

async function s04() {
  const def = { kicker: 'The problem', title: 'Your most expensive clinical people are chasing paper.', minutes: '1:30',
    notes: `Three symptoms, one root cause. Site start-up takes seven months because activation depends on dozens of documents, delegation logs, contracts and approvals, and someone has to notice which one is missing. Recruitment misses its target in about half of trials, and the shortfall is usually seen late. Monitoring is driven by the calendar rather than by risk, so visits happen when scheduled, not when a site actually needs attention.
The root cause is the same in all three: clinical research associates, data managers and site leads spend most of their time on follow-through. Chasing a document. Chasing a query. Chasing a visit date.
Nobody has capacity to own the follow-through, so it falls between people. That is the gap Catalyst fills. Notice that none of this needs a software system to make a medical decision.` };
  const s = base(def); head(s, def);
  const cols = [['FaFileAlt', 'Seven months to start up', 'Activation depends on documents, delegation logs, contracts and approvals. Someone must notice which one is missing, then chase it.'],
    ['FaUsers', 'Recruitment misses in half of trials', 'Shortfalls are spotted late, after the plan has already slipped. Case baseline: about half of trials miss targets.'],
    ['FaCalendarAlt', 'Monitoring follows the calendar', 'Visits are scheduled by date, not by risk, so effort lands where it is not needed and arrives late where it is.']];
  for (let i = 0; i < 3; i++) { const x = 0.5 + i * 3.05; card(s, x, 1.65, 2.9, 2.55, { bar: K.faint }); await bubble(s, cols[i][0], x + 0.25, 1.85, 0.55, K.ink, K.cyan);
    s.addText(cols[i][1], { x: x + 0.25, y: 2.5, w: 2.45, h: 0.55, fontFace: HEAD, fontSize: 15, bold: true, color: K.ink, margin: 0, valign: 'top' });
    s.addText(cols[i][2], { x: x + 0.25, y: 3.1, w: 2.45, h: 1.05, fontFace: BODY, fontSize: 11.5, color: '3F4E66', margin: 0, valign: 'top' }); }
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 4.45, w: 9, h: 0.62, fill: { color: K.ink }, line: { color: K.ink, width: 0 } });
  s.addText('CRAs spend most of their time chasing documents, queries and visit dates. Nobody owns the follow-through.', { x: 0.7, y: 4.45, w: 8.6, h: 0.62, fontFace: BODY, fontSize: 12, color: K.white, margin: 0, valign: 'middle' });
  finish(s, def, '- Start-up takes 7 months (documents, delegation logs, contracts, approvals)\n- Recruitment misses in half of trials (case baseline)\n- Monitoring follows the calendar, not the risk\n- CRAs spend most of their time chasing; nobody owns the follow-through');
}

async function s05() {
  const def = { kicker: 'Why it matters', title: 'A month shaved from a Phase III programme is worth tens of millions.', dark: true, minutes: '1:30',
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
  const def = { kicker: 'Why now', title: 'The regulator has already moved. Sponsors are now measured on speed and quality.', minutes: '1:30',
    notes: `Why this conversation, and why now? Because the regulatory ground has shifted under us in three steps.
CTIS has been mandatory for new applications since January 2023, and by January 2025 every trial had to be under the Clinical Trials Regulation. Performance is now published: the real median from submission to decision was 118 days in the first quarter of 2025.
Then ICH E6(R3) came into force in the EU on 23 July 2025. It asks for risk-based, proportionate quality management. A calendar-driven monitoring model is hard to defend against that. Annex 2 follows on 15 January 2027, about eight weeks from now.
The EU AI Act adds a layer: AI literacy obligations have applied since February 2025, and the high-risk obligations were pushed to December 2027 by the omnibus. So the window to build trust in how AI is used in trials is now, before the deadlines bite.` };
  const s = base(def); head(s, def);
  const ev = [['31 Jan 2023', 'CTIS mandatory for new trial applications'], ['30 Jan 2025', 'All trials under the CTR and CTIS'], ['23 Jul 2025', 'ICH E6(R3) in force in the EU: risk-based quality'], ['15 Jan 2027', 'E6(R3) Annex 2 effective'], ['2 Dec 2027', 'EU AI Act high-risk (Annex III)']];
  s.addShape(pres.shapes.LINE, { x: 0.8, y: 2.35, w: 8.4, h: 0, line: { color: K.faint, width: 2.5 } });
  ev.forEach(([d, t], i) => { const x = 0.6 + i * 1.78; s.addShape(pres.shapes.OVAL, { x: x + 0.62, y: 2.22, w: 0.26, h: 0.26, fill: { color: i === 2 ? K.amber : K.cyan }, line: { color: K.ink, width: 1.5 } });
    s.addText(d, { x, y: 1.75, w: 1.5, h: 0.35, fontFace: HEAD, fontSize: 12, bold: true, color: K.ink, align: 'center', margin: 0 });
    s.addText(t, { x, y: 2.6, w: 1.5, h: 0.95, fontFace: BODY, fontSize: 10.5, color: K.muted, align: 'center', margin: 0, valign: 'top' }); });
  card(s, 0.5, 3.75, 4.4, 1.2, { fill: K.ink, line: K.ink, noShadow: true });
  s.addText('118 days', { x: 0.7, y: 3.8, w: 2.2, h: 1.1, fontFace: HEAD, fontSize: 34, bold: true, color: K.amber, margin: 0, valign: 'middle' });
  s.addText('real median from CTIS submission to decision, Q1 2025 (ACT EU KPI report)', { x: 2.85, y: 3.85, w: 1.95, h: 1.0, fontFace: BODY, fontSize: 10.5, color: K.soft, margin: 0, valign: 'middle' });
  s.addText('Sources: ACT EU KPI report Jan–Mar 2025; EMA ICH E6(R3); Council of the EU AI Act timeline (29 Jun 2026 omnibus). Dates verified in the research pack.', { x: 5.2, y: 3.75, w: 4.3, h: 1.2, fontFace: BODY, fontSize: 10, italic: true, color: K.muted, margin: 0, valign: 'middle' });
  finish(s, def, '- 31 Jan 2023: CTIS mandatory for new applications\n- 30 Jan 2025: all trials under CTR/CTIS\n- 23 Jul 2025: ICH E6(R3) in force in the EU\n- 15 Jan 2027: E6(R3) Annex 2 effective\n- 2 Dec 2027: EU AI Act high-risk (Annex III) obligations after omnibus delay\n- Real median CTIS submission-to-decision: 118 days (Q1 2025, ACT EU)');
}

async function s07() {
  const def = { kicker: 'The honest nuance', title: 'Some clocks cannot be compressed. The work around them can.', minutes: '1:30',
    notes: `This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
On the left are the statutory clocks. Validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer, otherwise the application lapses in every member state concerned. No software shortens those, and we do not claim it will. In fact, a lapsed application is exactly why a submission agent must stop at a human sign-off.
On the right is where the seven months really leaks: a missing delegation log, a contract and budget loop that stalls, ethics and site paperwork nobody chased, queries that age, recruitment signals that arrive late, visits scheduled by hand.
The forty percent target lives entirely on the right-hand side. It's about the time we control, not the time the regulator controls.` };
  const s = base(def); head(s, def);
  card(s, 0.5, 1.65, 4.4, 3.2, { bar: K.red });
  s.addText('Fixed by regulation', { x: 0.75, y: 1.8, w: 4, h: 0.4, fontFace: HEAD, fontSize: 16, bold: true, color: K.ink, margin: 0 });
  s.addText(['Validation: up to 10 days', 'Part I assessment: 45 days', 'Part II assessment: 45 days (in parallel)', 'Request for information: sponsor replies within 12 days, or the application lapses in all member states', 'Real median to decision: 118 days'].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })),
    { x: 0.75, y: 2.3, w: 4, h: 2.4, fontFace: BODY, fontSize: 12, color: K.text, valign: 'top', paraSpaceAfter: 5, margin: 0 });
  card(s, 5.1, 1.65, 4.4, 3.2, { bar: K.green });
  s.addText('Where the 7 months leak', { x: 5.35, y: 1.8, w: 4.0, h: 0.4, fontFace: HEAD, fontSize: 16, bold: true, color: K.ink, margin: 0 });
  s.addText(['Missing delegation logs and site documents', 'Contract and budget loops that stall', 'Ethics and site paperwork nobody chased', 'Queries that age', 'Recruitment signals that arrive late', 'Monitoring visits booked by hand'].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })),
    { x: 5.35, y: 2.3, w: 4.0, h: 2.4, fontFace: BODY, fontSize: 12, color: K.text, valign: 'top', paraSpaceAfter: 5, margin: 0 });
  finish(s, def, '- Fixed by regulation: validation up to 10 days; Part I 45 days; Part II 45 days; RFI reply within 12 days or the application lapses; real median 118 days\n- Controllable: missing delegation logs and documents, contract and budget loops, site paperwork, query ageing, late recruitment signals, manual monitoring visits\n- The 40% start-up target lives on the controllable side.');
}

// ---------------------------------------------------------------- Part 2: the business solution
async function s08() {
  const def = { kicker: 'The idea', title: 'Agents own the follow-through.\nHumans own the decision.', dark: true, render: true, titleSize: 30, titleH: 1.2, titleW: 9, minutes: '1:00',
    notes: `Here's the idea in one sentence, and I'll ask you to hold me to it: agents own the follow-through, humans own the decision.
Catalyst notices, assembles the evidence, drafts, schedules reversible internal work, and routes to the named person. It stops at every point where judgement, accountability or the law requires a human.
We express that as autonomy levels. Level 2 means recommend: the agent proposes and site staff decide. Level 3 means act, but escalate blockers. Level 4 means autonomous, which we only allow for reversible, internal actions such as scheduling a remote review. Notice there is no level where the agent signs, submits, or touches a participant.` };
  const s = base(def); head(s, def);
  // The glass gate needs a light studio ground (on navy it disappears), so it stands on a grey panel like the plates.
  s.addShape(pres.shapes.RECTANGLE, { x: 5.4, y: 1.6, w: 4.6, h: 3.6, fill: { color: 'E7E9EB' }, line: { color: 'E7E9EB', width: 0 } });
  await V.cut(s, 'gate', 'b', { cx: 7.7, bottom: 4.95, objH: 3.2 }, { name: 'gate-human' });
  const lv = [['L2', 'Recommend', 'Agent proposes; site staff decide'], ['L3', 'Act, escalate blockers', 'Agent acts within scope; humans clear blockers'], ['L4', 'Autonomous', 'Reversible, internal actions only']];
  lv.forEach(([l, t, d], i) => { const y = 2.2 + i * 0.85; s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w: 0.8, h: 0.72, fill: { color: i === 2 ? K.cyan : K.faint }, line: { color: K.cyan, width: 1 } });
    s.addText(l, { x: 0.5, y, w: 0.8, h: 0.72, fontFace: HEAD, fontSize: 22, bold: true, color: i === 2 ? K.ink : K.white, align: 'center', valign: 'middle', margin: 0 });
    s.addText([{ text: t, options: { bold: true, fontSize: 14, color: K.white, breakLine: true } }, { text: d, options: { fontSize: 11, color: K.soft } }], { x: 1.5, y, w: 3.4, h: 0.72, fontFace: BODY, margin: 0, valign: 'middle' }); });
  s.addText('No level signs, submits or contacts a participant.', { x: 0.5, y: 4.85, w: 4.4, h: 0.25, fontFace: BODY, fontSize: 10.5, italic: true, color: K.amber, margin: 0 });
  finish(s, def, '- Agents own the follow-through. Humans own the decision.\n- L2 recommend; L3 act and escalate blockers; L4 autonomous for reversible, internal actions only\n- No level signs, submits or contacts a participant.');
}

async function s09() {
  const def = { kicker: 'What Catalyst does', title: 'Five operations, each with an explicit autonomy level and a hard stop.', minutes: '1:30',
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
  const def = { kicker: 'The engine: Flux', title: 'Specialists exist only for the task: spun up, scoped, then released.', dark: true, render: true, pair: !!o.morph, minutes: '1:30',
    notes: `This is the architectural idea behind the efficiency story. Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
Left to right in the lifecycle. First, an empty dock, nothing running. Second, a role opens, scoped to one site. Third, a tool, a knowledge source and a connector are attached to it for this task only. Fourth, the evidence comes back, the bindings retract and the role is released. What remains is a receipt. The picture shows the dock after the release: the module has moved out of its seat.
Three benefits. No idle agents, so no idle cost. No stale context carried from one task to the next, so no drift. And no standing permissions: an agent can only touch what it was handed for the length of the task.
Be precise about the claim: these specialists are logical runtime roles, not separately deployed containers. And the deterministic checks make zero model calls, so tokens are only spent where reasoning is actually needed.` };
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
  const b = [['No idle agents', 'Nothing runs between tasks.'], ['No stale context', 'Each role starts clean.'], ['No standing permissions', 'Access ends with the task.'], ['0 model calls', 'For deterministic checks.']];
  b.forEach(([t, d], i) => { const x = 0.5 + i * 2.25; s.addText([{ text: t, options: { bold: true, fontSize: 12, color: K.amber, breakLine: true } }, { text: d, options: { fontSize: 10.5, color: K.soft } }], { x, y: 4.5, w: 2.15, h: 0.7, fontFace: BODY, margin: 0, valign: 'top' }); });
  finish(s, def, '- Dock waiting → role opens, scoped to one site → tool, knowledge and connector attach → evidence returns, role released (the picture shows the dock after the release)\n- No idle agents; no stale context; no standing permissions\n- Specialists are logical runtime roles, not separate containers\n- 0 model calls for deterministic checks');
}

async function s11() {
  const def = { kicker: 'How a shift runs', title: 'Every shift is a traceable chain from signal to human decision.', minutes: '1:00',
    notes: `Here's the whole flow on one line. Site signals come in: a document status, an aggregate recruitment figure, a monitoring flag. The study supervisor selects only the allowed subset of work for that site. Flux opens scoped specialists. They return findings, each linked to its source record and to the knowledge rule that produced it, onto a work board. Anything that needs judgement becomes a gate with a named owner. And the human decision is recorded.
The point for a risk or audit colleague is the last line. Every step is an ordered checkpoint with a workflow ID, a site scope, a source and an elapsed time. It's a GCP-style audit trail by construction, not by reconstruction.` };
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
  const def = { kicker: 'One real shift', title: 'One pressure shift at BE-01: five tasks, two temporary specialists, four human decisions.', dark: true, minutes: '1:00',
    notes: `These are the numbers from the demo you're about to see, produced by the actual runtime. A pressure shift at our Belgian site: five work items selected, two temporary specialists created and released, 42 ordered checkpoints, and four decisions waiting for named humans. Zero model calls.
Two other cases to keep in mind. A routine site gets one item and no specialist at all, so the cost is close to nothing. And a site with a missing recruitment signal gets a hold: Catalyst does not treat silence as good news, it routes it to the study lead.
The data is synthetic. The behaviour, the counts and the governance are real code. That distinction matters and I'll come back to it on the honesty slide.` };
  const s = base(def); head(s, def);
  const st = [['5', 'work items'], ['2', 'temporary specialists'], ['4', 'human decisions pending'], ['42', 'ordered checkpoints'], ['0', 'model calls']];
  st.forEach(([v, l], i) => { const x = 0.5 + i * 1.84; card(s, x, 1.85, 1.66, 1.9, { fill: K.panel, line: i === 2 ? K.amber : K.faint, noShadow: true }); stat(s, x + 0.12, 2.0, 1.4, v, l, { size: 42, vh: 0.85, lh: 0.7, lsize: 11, color: i === 2 ? K.amber : K.cyan }); });
  s.addText([{ text: 'Routine site: ', options: { bold: true, color: K.white } }, { text: '1 item, no specialist.   ', options: { color: K.soft } }, { text: 'Missing signal (DE-01): ', options: { bold: true, color: K.white } }, { text: 'a hold, never good news.', options: { color: K.soft } }], { x: 0.5, y: 4.0, w: 9, h: 0.35, fontFace: BODY, fontSize: 13, margin: 0 });
  s.addText('Produced by the runtime on synthetic site data: BE-01 pressure shift.', { x: 0.5, y: 4.5, w: 9, h: 0.35, fontFace: BODY, fontSize: 10.5, italic: true, color: K.soft, margin: 0 });
  finish(s, def, '- BE-01 pressure shift: 5 work items; 2 temporary specialists; 4 human decisions pending; 42 ordered checkpoints; 0 model calls\n- Routine site: 1 item, no specialist. Missing signal (DE-01): a hold.\n- Synthetic data; real runtime behaviour.');
}

async function s13() {
  const def = { kicker: 'Safe by construction', title: 'A CMO can say yes because the software can never grant itself authority.', minutes: '1:30',
    notes: `If you're the Chief Medical Officer, this is the slide that matters. Each risk on the left has a control on the right, and the controls are in code, not in a policy document.
Participant harm: recruitment works on aggregate signals only, no health records, no outreach. Unauthorised regulatory action: CTIS preparation stops at the sponsor signatory and nothing is transmitted. Data integrity: no writes to the EDC, queries are drafts for the data manager.
Self-approval is the one I want you to remember. The tools that record or send an approval are hidden from the model and denied by the dispatcher. A decision needs an authenticated human approver, and once made it is final.
Missing evidence becomes a hold, never an assumption. And every finding carries a source reference and a provenance label, which is what GCP and EU AI Act transparency expectations ask for.` };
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
  const def = { kicker: 'The business case', title: 'What it is worth, and what we will not claim until a pilot measures it.', minutes: '1:30',
    notes: `Here is the business case with its boundaries drawn clearly.
On the left, the three targets from the case. Site start-up from seven months to 4.2, forty percent faster. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. Not one is an achieved result, and the demo labels them that way.
On the right, the only economic figure the demo actually computes, and it's modest on purpose. For the Belgian pressure shift we model preparation time: 100 minutes manual versus 63 minutes assisted, at an assumed 48 dollars an hour. That's 80 dollars versus about 50, a modelled gross difference of about 30 dollars for the shift. It is an illustration of method. It is not savings, it is not ROI, and we do not show billed cloud spend because we have not been granted billing read access.
The honest message for a CFO: the value case rests on the case's figures, and the pilot exists to turn them into measurements.` };
  const s = base(def); head(s, def);
  const targets = [['Site start-up', '7 mo', '4.2 mo', 1.0, 0.6], ['Trials meeting recruitment target', '50%', '75%', 0.5, 0.75], ['Monitoring cost index', '100', '70', 1.0, 0.7]];
  s.addText('CASE TARGETS (NOT ACHIEVED)', { x: 0.5, y: 1.6, w: 4.6, h: 0.25, fontFace: BODY, fontSize: 10, bold: true, charSpacing: 3, color: K.faint, margin: 0 });
  targets.forEach(([t, a, b, w1, w2], i) => { const y = 1.95 + i * 1.0; s.addText(t, { x: 0.5, y, w: 4.6, h: 0.25, fontFace: BODY, fontSize: 11.5, bold: true, color: K.ink, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: y + 0.3, w: 3.2 * w1, h: 0.2, fill: { color: K.muted }, line: { color: K.muted, width: 0 } });
    s.addText('baseline ' + a, { x: 0.5 + 3.2 * w1 + 0.1, y: y + 0.27, w: 1.2, h: 0.26, fontFace: BODY, fontSize: 10, color: K.muted, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: y + 0.55, w: 3.2 * w2, h: 0.2, fill: { color: K.card }, line: { color: K.cyan, width: 1.25, dashType: 'dash' } });
    s.addText('target ' + b, { x: 0.5 + 3.2 * w2 + 0.1, y: y + 0.52, w: 1.2, h: 0.26, fontFace: BODY, fontSize: 10, bold: true, color: K.faint, margin: 0 }); });
  card(s, 5.3, 1.6, 4.2, 3.35, { fill: K.ink, line: K.ink, noShadow: true });
  s.addText('MODELLED PREPARATION TIME (ILLUSTRATIVE)', { x: 5.5, y: 1.75, w: 3.9, h: 0.25, fontFace: BODY, fontSize: 10, bold: true, charSpacing: 2, color: K.cyan, margin: 0 });
  s.addText([{ text: '100 → 63 min', options: { fontFace: HEAD, fontSize: 28, bold: true, color: K.amber, breakLine: true } }, { text: 'BE-01 pressure shift: manual vs assisted preparation minutes', options: { fontSize: 11, color: K.soft, breakLine: true } },
    { text: 'USD 80.00 → 50.40', options: { fontFace: HEAD, fontSize: 18, bold: true, color: K.white, breakLine: true } }, { text: 'at an assumed USD 48/hour', options: { fontSize: 11, color: K.soft, breakLine: true } }, { text: 'Modelled gross difference: USD 29.60', options: { fontSize: 11, color: K.soft, breakLine: true } },
    { text: 'Not savings. Not ROI. No billed spend is claimed.', options: { fontSize: 11, bold: true, color: K.amber } }], { x: 5.5, y: 2.05, w: 3.9, h: 2.8, fontFace: BODY, margin: 0, valign: 'middle', paraSpaceAfter: 6 });
  finish(s, def, '- Case targets (not achieved): start-up 7 → 4.2 months (-40%); trials meeting recruitment target about 50% → 75%; monitoring cost -30%\n- Modelled preparation time (illustrative): BE-01 pressure shift 100 → 63 minutes; USD 80.00 → 50.40 at an assumed USD 48/hour; modelled gross difference USD 29.60\n- Not savings; not ROI; no billed spend is claimed');
}

async function s15() {
  const def = { kicker: 'Path to value (proposal)', title: 'Earn autonomy in stages: shadow first, then supervised, then scale.', minutes: '1:00',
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

async function s16() {
  const def = { kicker: 'The ask', title: 'Three decisions we need from this panel.', dark: true, minutes: '1:00',
    notes: `So what do we need from you? Three decisions, and none of them is a technology purchase.
One: sponsor a ninety-day shadow pilot on two studies. Read-only, no change to validated systems.
Two: name the human gate owners and their service levels. This is the part that makes the design real. Catalyst routes to named people with a time limit, so someone has to be named: for example the Head of Clinical Development as executive sponsor, the CMO's delegates for approval, the data manager, the site leads and the sponsor signatory.
Three: agree the baseline and the measures with Clinical Operations and Finance before we start, so that in ninety days we are arguing about evidence rather than impressions.
That is the end of the business section. I'm going to hand over to the demo. If you remember one thing: agents own the follow-through, humans own the decision.` };
  const s = base(def); head(s, def);
  const asks = [['1', 'Sponsor a 90-day shadow pilot', 'Two studies, five sites, read-only. No change to validated systems.'], ['2', 'Name the human gate owners and service levels', 'Executive sponsor, CMO delegates, data manager, site leads, sponsor signatory.'], ['3', 'Agree the baseline and measures first', 'Clinical Operations and Finance agree what we measure before we start.']];
  asks.forEach(([nn, t, d], i) => { const y = 1.55 + i * 1.05; s.addText(nn, { x: 0.5, y, w: 0.9, h: 0.9, fontFace: HEAD, fontSize: 48, bold: true, color: K.amber, margin: 0, valign: 'middle' });
    s.addText([{ text: t, options: { bold: true, fontSize: 18, color: K.white, breakLine: true } }, { text: d, options: { fontSize: 12, color: K.soft } }], { x: 1.5, y, w: 8, h: 0.9, fontFace: BODY, margin: 0, valign: 'middle' }); });
  s.addText('Now: the live demo.', { x: 0.5, y: 4.8, w: 9, h: 0.25, fontFace: BODY, fontSize: 12, bold: true, color: K.cyan, margin: 0 });
  finish(s, def, '1. Sponsor a 90-day shadow pilot (two studies, five sites, read-only)\n2. Name the human gate owners and service levels\n3. Agree the baseline and measures with Clinical Operations and Finance first');
}

// ---------------------------------------------------------------- Part 3: demo
async function s17() {
  const def = { kicker: 'Demo run-of-show · 15 minutes', title: 'One site, one shift, four human decisions.', dark: true, minutes: '15:00',
    notes: `Run-of-show for the demo, with timings. Keep to one story: a Belgian site is under pressure, Catalyst runs a shift, four decisions land on named humans.
Zero to two minutes: Portfolio command. 120 trials, 900 sites, and the scoreboard with baseline, a synthetic current value and the target in separate cells. Point at the dashed target styling: not achieved.
Two to four: Studies and sites. Show BE-01 under pressure and DE-01 with the missing recruitment signal.
Four to eight: the Flux shift console. Choose BE-01, pressure, press Start shift. Narrate as specialists open and release, and point at zero model calls.
Eight to ten: the gate board and approvals. Four decisions, four named owners. Say plainly: the model cannot press approve.
Ten to twelve: cost and economics. Measured versus modelled versus unavailable.
Twelve to thirteen and a half: the Starfield and Agent Mind for the audit trail.
Last ninety seconds: ask Catalyst by voice, who owns the next gate?` };
  const s = base(def); head(s, def);
  const H = (t) => ({ text: t, options: { bold: true, color: K.ink, fill: { color: K.cyan }, fontFace: BODY, fontSize: 10.5, valign: 'middle' } });
  const C = (t, o = {}) => ({ text: t, options: { fontFace: BODY, fontSize: 10.5, color: K.white, fill: { color: K.panel }, valign: 'middle', ...o } });
  const rows = [[H('Time'), H('Panel'), H('What to show and say')],
    [C('0:00', { bold: true }), C('Portfolio command'), C('120 trials, 900 sites. Baseline vs synthetic current vs target (dashed: not achieved).')],
    [C('2:00', { bold: true }), C('Studies and sites'), C('BE-01 under pressure; DE-01 missing recruitment signal.')],
    [C('4:00', { bold: true }), C('Flux shift console'), C('Start BE-01 pressure shift. Specialists open and release. 0 model calls. 4 gates.')],
    [C('8:00', { bold: true }), C('Gate board and approvals'), C('Four decisions, four named owners. The model cannot approve.')],
    [C('10:00', { bold: true }), C('Cost and economics'), C('Measured vs modelled vs unavailable. No ROI claimed.')],
    [C('12:00', { bold: true }), C('Starfield and Agent Mind'), C('Ordered checkpoints, source and provenance: the audit trail.')],
    [C('13:30', { bold: true }), C('Voice'), C('Ask: who owns the next human gate?')]];
  s.addTable(rows, { x: 0.5, y: 1.4, w: 9, colW: [0.8, 2.3, 5.9], rowH: 0.43, border: { type: 'solid', pt: 0.5, color: K.faint }, margin: [0.03, 0.1, 0.03, 0.1] });
  finish(s, def, '| Time | Panel | What to show and say |\n|---|---|---|\n| 0:00 | Portfolio command | 120 trials, 900 sites; baseline vs synthetic current vs target (dashed: not achieved) |\n| 2:00 | Studies and sites | BE-01 under pressure; DE-01 missing recruitment signal |\n| 4:00 | Flux shift console | Start BE-01 pressure shift; specialists open and release; 0 model calls; 4 gates |\n| 8:00 | Gate board and approvals | Four decisions, four named owners; the model cannot approve |\n| 10:00 | Cost and economics | Measured vs modelled vs unavailable; no ROI claimed |\n| 12:00 | Starfield and Agent Mind | Ordered checkpoints, source, provenance |\n| 13:30 | Voice | Ask: who owns the next human gate? |');
}

async function s18() {
  const def = { kicker: 'Demo safety net', title: 'If something breaks, the story still works.', minutes: '1:00',
    notes: `Contingencies, so a hiccup never becomes the story.
If sign-in fails, use the public Catalyst showcase, which is a fixed synthetic example that needs no login. If the live shift console is slow, open a recent shift receipt from the history rather than starting a new one: it shows the same counts. If the avatar misbehaves, switch to the voice-only mode or the Azure avatar toggle, or simply skip to the audit trail.
And one rule for the whole demo: never improvise a number. Every figure has a provenance badge. Read the badge aloud and you are always on solid ground.` };
  const s = base(def); head(s, def);
  const rows = [['FaLock', 'Sign-in fails', 'Use the public showcase (fixed synthetic example, no login).'], ['FaHistory', 'Shift console is slow', 'Reopen a recent shift receipt from history: same counts, no new run.'], ['FaMicrophone', 'Avatar or voice misbehaves', 'Use voice-only or switch avatar provider; or go straight to the audit trail.'], ['FaTag', 'Unsure about a number', 'Read the provenance badge aloud: synthetic, case assertion or research-sourced.']];
  for (let i = 0; i < rows.length; i++) { const y = 1.3 + i * 0.82; card(s, 0.5, y, 9, 0.7, { bar: K.faint }); await bubble(s, rows[i][0], 0.7, y + 0.09, 0.52, K.ink, K.cyan);
    s.addText(rows[i][1], { x: 1.4, y, w: 2.6, h: 0.72, fontFace: HEAD, fontSize: 13, bold: true, color: K.ink, margin: 0, valign: 'middle' });
    s.addText(rows[i][2], { x: 4.1, y, w: 5.3, h: 0.72, fontFace: BODY, fontSize: 11.5, color: K.text, margin: 0, valign: 'middle' }); }
  s.addText([
    { text: 'Live: ', options: { bold: true, breakLine: false } },
    { text: DEMO_HOST, options: { hyperlink: { url: DEMO_URL, tooltip: 'Open Mission Control' }, breakLine: true } },
    { text: 'Public showcase: ', options: { bold: true, breakLine: false } },
    { text: 'ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io', options: { hyperlink: { url: SHOWCASE_URL, tooltip: 'Open the public showcase (no login)' } } },
  ], { x: 0.5, y: 4.6, w: 9, h: 0.5, fontFace: BODY, fontSize: 10, color: K.muted, margin: 0, valign: 'top', paraSpaceAfter: 2 });
  finish(s, def, '- Sign-in fails: use the public showcase (fixed synthetic example, no login)\n- Shift console slow: reopen a recent shift receipt\n- Avatar or voice misbehaves: voice-only or switch provider; or go to the audit trail\n- Unsure about a number: read the provenance badge aloud\n- Live: ' + DEMO_URL + '\n- Public showcase: ' + SHOWCASE_URL);
}

// ---------------------------------------------------------------- Part 4: Q&A
async function s19() {
  const def = { kicker: 'Questions', title: 'Two rooms, one set of answers.', dark: true, render: true, titleSize: 32, titleW: 4.6, titleH: 1.3, minutes: '',
    notes: `Over to you. I expect two kinds of question, from the business side and from the technical side, and the answers should be the same in both rooms: what we're claiming, what we're not, and where the boundary sits.
The next slides are a cheat sheet. If a question gets close to a claim we can't support, such as savings, validation, regulatory acceptance, say so plainly. It's the most credible thing you can do.` };
  const s = base(def); head(s, def);
  V.plateCover(s, await PR.plate('H4'), { x: 5.4, y: 0, w: 4.6, h: 5.2 }, 0.62, 0.5, 'scene-cockpit');
  s.addText([{ text: 'Business and risk', options: { bold: true, color: K.amber, fontSize: 22, breakLine: true } }, { text: 'Return, accountability, people, cost, regulators', options: { color: K.soft, fontSize: 14, breakLine: true } }, { text: ' ', options: { fontSize: 10, breakLine: true } },
    { text: 'Technology and governance', options: { bold: true, color: K.cyan, fontSize: 22, breakLine: true } }, { text: 'Determinism, isolation, approvals, scale, data, observability', options: { color: K.soft, fontSize: 14 } }], { x: 0.5, y: 2.3, w: 4.6, h: 2.7, fontFace: BODY, margin: 0, valign: 'top' });
  finish(s, def, '- Business and risk: return, accountability, people, cost, regulators\n- Technology and governance: determinism, isolation, approvals, scale, data, observability');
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
const qa1 = [['What is the return?', 'Targets, not results: start-up 7 to 4.2 months, 75% of trials meeting recruitment, -30% monitoring cost. The case values a Phase III month at EUR 20–40M. The pilot exists to measure it; today we claim only modelled preparation time.'],
  ['Why not another CTMS or RBQM module?', 'Those systems record and score. Catalyst is the follow-through layer across them: it notices, assembles evidence and routes to the named human. It sits on top; it does not replace them.'],
  ['What happens when it is wrong?', 'It cannot act past a gate: no EDC writes, no participant contact, no CTIS transmission. Every finding is source-linked, a human decides, and missing evidence becomes a hold.'],
  ['Who is accountable?', 'The named human gate owner. Catalyst prepares; the sponsor signatory signs; the CMO holds approval authority.'],
  ['What does it do to our CRAs?', 'It removes the chasing, not the judgement, and frees time for risk-based work. Whether that translates to redeployment is something the pilot should test, not something we assert.'],
  ['How fast can we start?', 'A 90-day shadow pilot: read-only, two studies, five sites, no change to validated systems. The first deliverable is an agreed baseline.']];
const qa2 = [['Does it shorten CTIS approval?', 'No. Statutory clocks (10 + 45 + 45 days; real median 118 days in Q1 2025) do not move. We cut avoidable delay around them: complete packages and RFI replies inside the 12-day limit.'],
  ['What does it cost to run?', 'Deterministic shifts use zero model calls. Model spend appears only where reasoning is used (voice, drafting). Billed Azure actuals are not claimed until billing read access is granted.'],
  ['Is the EU AI Act a problem?', 'It needs a formal classification per use case. Design stance: a human decides, transparency where participants are touched, no profiling of participants. AI literacy has applied since Feb 2025; Annex III obligations are now 2 Dec 2027.'],
  ['Is it GxP-validated?', 'No. This is a reference implementation on synthetic data. Validation belongs to the pilot-to-production path.'],
  ['Where does the data live?', 'The demo uses synthetic data only. In production: the sponsor tenant, an EU region, health data under ethics-committee approvals, blinded data kept separate.'],
  ['Why Belgium, and why now?', 'ICH E6(R3) has been in force since 23 Jul 2025 and CTIS performance is published. Sponsors are expected to show risk-based quality management.']];
const qa3 = [['Is this an LLM agent?', 'The shift is a deterministic runtime: typed signals select a mission subset and Flux opens scoped specialists with typed tools. LLMs are used only in separate channels such as voice and drafting.'],
  ['How do you stop hallucinated routing?', 'Routing is code, not prompt. The supervisor selects from a fixed manifest; unknown tools are denied; a missing signal produces a hold.'],
  ['How are specialists isolated?', 'Each opens with a scope (tenant, site), one tool, one knowledge source and one connector, checked at open and released at close. They are logical runtime roles, not containers.'],
  ['What stops the model approving?', 'Approval-recording and card-sending tools are hidden from the model and denied by the dispatcher. A decision needs an authenticated approver identity, and it is final.'],
  ['Does it scale to 900 sites?', 'Not proven: five scoped sites is not a load test. The target design is per-site scopes with queue-driven workers that scale to zero. The pilot would prove it.'],
  ['How do you observe it?', 'Ordered checkpoints with correlation IDs, audit events, Application Insights, and a provenance stamp on every source.']];

async function s23() {
  const def = { kicker: 'Technical backup', title: 'Built on the Microsoft stack, with the governance in code.', minutes: '',
    notes: `For the technical panel members. Three layers.
The experience layer is Mission Control, a web app on Azure App Service, with Entra sign-in, plus Teams. The agent layer is the Catalyst supervisor and the Flux runtime, running deterministic shifts against a domain pack and connectors; the HITL approval module sits here. The services layer is Azure OpenAI and Voice Live for voice, Azure Speech for the avatar, D-ID as an alternative avatar, Azure Communication Services for Teams calling, Cosmos DB for state, Storage, and Application Insights with Log Analytics.
Be ready to say what is live and what is not: the Flux runtime, the governance behaviour and the Azure services are real; the sponsor data and connectors to clinical systems are synthetic fixtures; Microsoft Graph and WorkIQ are live only where configured.` };
  const s = base(def); head(s, def);
  const layer = (y, label, color, items) => { s.addText(label, { x: 0.5, y, w: 1.6, h: 0.9, fontFace: HEAD, fontSize: 12.5, bold: true, color: K.ink, margin: 0, valign: 'middle' });
    items.forEach((t, i) => { const w = 7.3 / items.length - 0.1; s.addShape(pres.shapes.RECTANGLE, { x: 2.2 + i * (w + 0.1), y, w, h: 0.9, fill: { color }, line: { color: K.faint, width: 0.75 } });
      s.addText(t, { x: 2.2 + i * (w + 0.1) + 0.05, y, w: w - 0.1, h: 0.9, fontFace: BODY, fontSize: 10.5, color: color === K.ink ? K.white : K.ink, align: 'center', valign: 'middle', margin: 0 }); }); };
  layer(1.65, 'Experience', K.card, ['Mission Control (App Service, Entra sign-in)', 'Teams and calling', 'Voice and avatar pages']);
  layer(2.65, 'Agents', K.ink, ['Catalyst supervisor', 'Flux runtime: scoped, temporary specialists', 'HITL approvals and tool policy']);
  layer(3.65, 'Services', K.card, ['Azure OpenAI, Voice Live, Speech avatar', 'ACS (Teams calling), D-ID option', 'Cosmos, Storage, App Insights, Log Analytics']);
  s.addText('Live: Flux runtime, governance, Azure services. Synthetic: sponsor data and clinical connectors. Graph and WorkIQ: live only where configured.', { x: 0.5, y: 4.72, w: 9, h: 0.3, fontFace: BODY, fontSize: 10.5, italic: true, color: K.muted, margin: 0 });
  finish(s, def, '- Experience: Mission Control (App Service, Entra sign-in), Teams and calling, voice and avatar pages\n- Agents: Catalyst supervisor; Flux runtime; HITL approvals and tool policy\n- Services: Azure OpenAI, Voice Live, Speech avatar; ACS; D-ID option; Cosmos, Storage, App Insights, Log Analytics\n- Live: Flux runtime, governance behaviour, Azure services. Synthetic: sponsor data and clinical-system connectors.');
}

async function s24() {
  const def = { kicker: 'Honesty slide', title: 'Real, synthetic, and not claimed.', minutes: '',
    notes: `Keep this slide close. It answers the credibility question before it's asked.
Real: the runtime executes, the counts and checkpoints come from code, the governance behaviours are enforced, the regulatory timelines are sourced, and the Azure services really run.
Synthetic: Zennevalle Pharma, its sites, people, studies, the current values on the scoreboard, and the names of the systems. They are there to make the story concrete.
Not claimed: any patient data, any CTIS submission, any EDC write, any realised savings or ROI, any billed spend, GxP validation, or an AI Act classification. If someone pushes on one of these, agree with them. It is our position, not a weakness.` };
  const s = base(def); head(s, def);
  const cols = [['Real', K.green, ['Flux runtime executes and produces ordered checkpoints', 'Governance behaviour: hidden approval tools, final decisions, holds', 'Regulatory timelines and sources', 'Azure services provisioned: voice, avatar, state (Teams calling not yet connected)']],
    ['Synthetic', K.amber, ['Zennevalle Pharma NV, sites, people, studies', 'Scoreboard "current" values', 'Clinical-system and vendor names', 'Site signals and documents']],
    ['Not claimed', K.red, ['Patient data, CTIS submission, EDC writes', 'Realised savings, ROI or billed spend', 'GxP validation', 'EU AI Act classification']]];
  cols.forEach(([t, c, items], i) => { const x = 0.5 + i * 3.05; card(s, x, 1.55, 2.85, 3.4, { bar: c });
    s.addText(t, { x: x + 0.25, y: 1.7, w: 2.5, h: 0.45, fontFace: HEAD, fontSize: 18, bold: true, color: K.ink, margin: 0 });
    s.addText(items.map((q, j) => ({ text: q, options: { bullet: true, breakLine: j < items.length - 1 } })), { x: x + 0.25, y: 2.25, w: 2.45, h: 2.6, fontFace: BODY, fontSize: 11.5, color: K.text, valign: 'top', paraSpaceAfter: 6, margin: 0 }); });
  finish(s, def, '- Real: Flux runtime and checkpoints; governance behaviour; regulatory timelines and sources; Azure services\n- Synthetic: the sponsor, sites, people, studies; scoreboard current values; system names; site signals\n- Not claimed: patient data, CTIS submission, EDC writes; realised savings, ROI or billed spend; GxP validation; AI Act classification');
}

async function s25() {
  const def = { kicker: 'Cheat sheet', title: 'The hard questions, honestly answered.', minutes: '',
    notes: `Quick-fire answers for the moments when someone leans in. Each is one line you can say without hesitation.
Show me the savings. There are none measured yet, only targets and a modelled preparation difference. Where does seven months come from? It's the case's baseline, not an industry statistic. Can it cut CTIS time? Not the statutory part. Will regulators accept it? We have not asked, and acceptance would depend on validation and the sponsor's quality system. Is the recruitment target realistic? It's the case target; the pilot should test it against a measured baseline. Could it replace the CRA? No. It takes the chasing, and the CRA keeps the judgement.
If you only remember one pattern, it's this: agree with the limit, then say what the pilot would do about it.` };
  const s = base(def); head(s, def);
  const H = (t) => ({ text: t, options: { bold: true, color: K.white, fill: { color: K.ink }, fontFace: BODY, fontSize: 11 } });
  const C = (t, o = {}) => ({ text: t, options: { fontFace: BODY, fontSize: 10.5, color: K.text, valign: 'middle', ...o } });
  const rows = [[H('If they ask'), H('Say')],
    [C('Show me the savings.', { bold: true }), C('None are measured yet. We have targets and a modelled preparation difference. The pilot measures it.')],
    [C('Where does 7 months come from?', { bold: true }), C('It is the case baseline, not an industry statistic. Step one of the pilot is to measure our own.')],
    [C('Can it cut CTIS time?', { bold: true }), C('Not the statutory clocks. It cuts avoidable delay around them.')],
    [C('Will regulators accept it?', { bold: true }), C('We have not asked. It depends on validation and the sponsor quality system. It cannot decide or sign.')],
    [C('Is 75% recruitment realistic?', { bold: true }), C('It is the case target. We would test it against a measured baseline.')],
    [C('Does it replace CRAs?', { bold: true }), C('No. It takes the chasing; people keep the judgement.')]];
  s.addTable(rows, { x: 0.5, y: 1.4, w: 9, colW: [3.0, 6.0], valign: 'middle', rowH: [0.33, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], border: { type: 'solid', pt: 0.75, color: K.line }, fill: { color: K.card }, margin: [0.03, 0.1, 0.03, 0.1] });
  finish(s, def, '| If they ask | Say |\n|---|---|\n| Show me the savings. | None are measured yet: targets and a modelled preparation difference. The pilot measures it. |\n| Where does 7 months come from? | The case baseline, not an industry statistic. Step one is to measure our own. |\n| Can it cut CTIS time? | Not the statutory clocks; it cuts avoidable delay around them. |\n| Will regulators accept it? | Not asked. Depends on validation and the sponsor quality system; it cannot decide or sign. |\n| Is 75% recruitment realistic? | It is the case target; test against a measured baseline. |\n| Does it replace CRAs? | No. It takes the chasing; people keep the judgement. |');
}

async function s26() {
  const def = { kicker: 'Close', title: 'The follow-through,\nwithout the decision.', dark: true, foot: false, titleSize: 28, titleH: 1.3, titleW: 4.8, minutes: '',
    notes: `Close on the idea. Catalyst takes the follow-through, the chasing and the assembling, and leaves every decision with a named human. The ask is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline.
Thank you, and let's take your questions.` };
  const s = base(def); head(s, def);
  s.addText('Next step: a 90-day shadow pilot, named gate owners, an agreed baseline.', { x: 0.5, y: 2.3, w: 4.8, h: 0.9, fontFace: BODY, fontSize: 15, color: K.soft, margin: 0, valign: 'top' });
  s.addText('Questions?', { x: 0.5, y: 3.15, w: 4.8, h: 0.6, fontFace: HEAD, fontSize: 24, bold: true, color: K.amber, margin: 0 });
  V.plateCover(s, await PR.plate('S7'), { x: 5.4, y: 0, w: 4.6, h: 5.625 }, 0.5, 0.5, 'scene-interlock');
  cgiNote(s, K.soft, 0.5, 5.25);
  finish(s, def, '- The follow-through, without the decision.\n- Next step: a 90-day shadow pilot, named gate owners, an agreed baseline.\n- Questions?');
}

// ---------------------------------------------------------------- Capstone: screenshot slides
function shotImg(s, key, x, y, w, caption, o = {}) {
  const [pw, ph] = SCREENSHOTS.size(key);
  const natural = w * ph / pw; // height at the full width, aspect preserved
  const h = Math.min(natural, o.maxH || 2.75);
  s.addShape(pres.shapes.RECTANGLE, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.08, fill: { color: K.ink }, line: { color: K.faint, width: 0.75 }, shadow: shadow() });
  // A taller screenshot is cropped from the top: the image is placed at its natural size, the frame shows the first h inches.
  if (natural > h + 0.01) s.addImage({ path: CROP(key), x, y, w, h: natural, sizing: { type: 'crop', x: 0, y: 0, w, h }, altText: caption });
  else s.addImage({ path: CROP(key), x, y, w, h, altText: caption });
  if (caption) s.addText(caption, { x, y: y + h + 0.08, w, h: 0.26, fontFace: BODY, fontSize: 9.5, italic: true, color: K.muted, margin: 0 });
  return h;
}
function shotSlide(def, shots, bullets, mdText) {
  return async () => {
    const s = base(def); head(s, def);
    shots.forEach((sh) => shotImg(s, sh.key, sh.x, sh.y, sh.w, sh.caption));
    if (bullets && bullets.length) s.addText(bullets.map((b, i) => ({ text: b, options: { bullet: true, breakLine: i < bullets.length - 1 } })), { x: 0.5, y: 4.72, w: 9, h: 0.5, fontFace: BODY, fontSize: 10.5, color: K.text, valign: 'top', margin: 0, paraSpaceAfter: 2 });
    finish(s, def, mdText || shots.map((sh) => `- Screenshot: ${sh.caption}`).join('\n'));
  };
}

// The four-screenshot Mission Control mosaic (real captures, old UI). Used by the take-away deck.
async function v08() {
  const def = { kicker: 'Mission Control', title: 'Mission Control: the cockpit for a digital worker.', foot: false, minutes: '',
    notes: `[Switch to the live Mission Control here.]
If a digital worker is going to own real jobs, somebody has to be able to see what she is doing. Mission Control is that view, and these are real screenshots of it running on synthetic Zennevalle data.
Top left, portfolio command: 120 trials, 900 sites, with the scoreboard showing baseline, a synthetic current value and the target, and the target is always labelled not achieved. Top right, the Flux shift console: an ordered list of checkpoints and the temporary specialists opening and being released. Bottom left, the gate board: seven human gates, each with an owner, a level, an SLA and where autonomy stops. Bottom right, the site Kanban.
The line to land: this is the cockpit for a digital worker. A person can supervise a worker they can see.` };
  const s = base(def); s.background = { color: 'F4F3EF' };
  s.addText('Mission Control: the cockpit for a digital worker.', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontFace: HEAD, fontSize: 22, bold: true, color: K.ink, margin: 0, valign: 'top' });
  const tiles = [['portfolio-a', 0.5, 1.05, 'Portfolio command'], ['flux-a', 5.1, 1.05, 'Flux shift console'], ['gates', 0.5, 3.2, 'Gate board'], ['kanban', 5.1, 3.2, 'Site Kanban']];
  for (const [k, x, y, cap] of tiles) {
    const w = 4.4, hh = 1.7; const [pw, ph] = SCREENSHOTS.size(k);
    s.addShape(pres.shapes.RECTANGLE, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: hh + 0.08, fill: { color: K.ink }, line: { color: K.faint, width: 0.75 }, shadow: shadow() });
    // Show the top of each screenshot: placed at its natural height for this width, cropped to the tile.
    s.addImage({ path: CROP(k), x, y, w, h: w * ph / pw, sizing: { type: 'crop', x: 0, y: 0, w, h: hh }, altText: cap });
    s.addText(cap, { x, y: y + hh + 0.07, w, h: 0.22, fontFace: BODY, fontSize: 9.5, bold: true, color: K.faint, margin: 0 });
  }
  s.addText('Switch to the live demo.', { x: 0.5, y: 5.28, w: 4.5, h: 0.25, fontFace: 'Segoe Script', fontSize: 11, italic: true, color: K.faint, margin: 0 });
  finish(s, def, '- Real screenshots of Mission Control on synthetic data: portfolio command, Flux shift console, gate board, site Kanban.');
}

const SD = {
  portfolio: shotSlide({ kicker: 'Mission Control · Portfolio command', title: 'Portfolio command: 120 trials, 900 sites, and a scoreboard that never shows a target as achieved.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `This is the portfolio command panel from Mission Control, a real screenshot on synthetic data. The tiles are the portfolio: 120 trials, 900 sites, 684 active, 216 in start-up, 12 named studies. The phase bar and the therapeutic-area table are internally consistent.
Below, the scoreboard. Each KPI shows a baseline, a synthetic current value and the target in separate cells, each with its provenance badge: case assertion, synthetic, or research-sourced. The targets say target, not achieved. The 118-day CTIS median is the real EU reference figure, labelled research-sourced.` },
    [{ key: 'portfolio-a', x: 0.5, y: 1.55, w: 4.35, caption: 'Portfolio tiles, phases and areas' }, { key: 'portfolio-b', x: 5.15, y: 1.55, w: 4.35, caption: 'Scoreboard: baseline, synthetic current, target' }],
    ['Every figure carries a provenance badge: synthetic, case assertion or research-sourced.', 'Targets are styled as targets and labelled "not achieved".']),
  flux: shotSlide({ kicker: 'Mission Control · Flux shift console', title: 'One BE-01 pressure shift: 42 ordered checkpoints, 2 temporary specialists, 4 human gates, 0 model calls.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `A real run of the Flux shift console for the Belgian site under pressure, executed by the actual runtime. On the left, the ordered checkpoints: shift started, plan selected, work assigned, then for each task a scope check, the tool, knowledge and connector attaching, a source read, resources released. On the right, the two temporary specialists, each opened and released, and the attached resources, each with its release.
Below is the receipt: five work items, with autonomy level, state, a named human owner and the finding with its source reference. Four are awaiting a human; the monitoring task is scheduled locally and reversible. Zero model calls, and nothing was approved, signed or submitted.` },
    [{ key: 'flux-a', x: 0.5, y: 1.55, w: 4.35, caption: 'Ordered checkpoints and temporary specialists' }, { key: 'flux-b', x: 5.15, y: 1.55, w: 4.35, caption: 'Receipt: work items, owners and pending human decisions' }],
    ['Every checkpoint carries a workflow ID, site scope, source and elapsed time.', 'Nothing is approved, signed or submitted by the shift.']),
  gates: shotSlide({ kicker: 'Mission Control · Gates and approvals', title: 'Seven human gates: a named owner, an SLA, a level, and where autonomy stops.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `This is where the human-in-the-loop design becomes concrete. The gate board lists seven gates. Each has a named owner and an escalation, an SLA, a level, what Catalyst may do, and, most importantly, where autonomy stops. After the Flux shift, the pending gates appear here, linked to the approval queue.
On the right, the approvals surface. Each card has the recipient, the tool and the reason a named human must approve. Approve, approve with edits, or decline. The decision is recorded by the human approver; the model has no way to record or send an approval.` },
    [{ key: 'gates', x: 0.5, y: 1.5, w: 5.0, caption: 'Gate board' }, { key: 'approvals', x: 5.7, y: 1.5, w: 3.8, caption: 'Approval queue' }],
    ['Decisions are recorded by the authenticated approver, never by Catalyst.']),
  kanban: shotSlide({ kicker: 'Mission Control · Site Kanban and Starfield', title: 'Work is visible: a site Kanban and a Starfield of studies, sites, gates and specialists.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `Two ways to see the work. On the left, the site Kanban: queued, active, waiting, review and done. Cards come from the domain pack and the latest Flux receipt, each with an owner, the tools and the sub-agents involved. The next action at the top is the RFI response, because the twelve-day clock is the most urgent.
On the right, the Starfield: 140 nodes in the operating graph, including Catalyst at the core, studies, sites, human gates, regulators and the Flux specialist layer. It is a way of seeing how everything connects, rather than a list.` },
    [{ key: 'kanban', x: 0.5, y: 1.5, w: 4.6, caption: 'Site Kanban' }, { key: 'starfield', x: 5.3, y: 1.5, w: 4.2, caption: 'Starfield: the operating graph' }],
    ['The next action at the top is chosen by clock: the 12-day RFI window.']),
  registry: shotSlide({ kicker: 'Mission Control · Studies and sites', title: 'Twelve studies and five focus sites, with enrolment, KRIs and the missing document that holds BE-01.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `The study and site registry. On the left, twelve named studies, with phase, stage, health, and enrolment against plan. On the right, the focus sites. BE-01, our site under pressure, is enrolment-behind with a red enrolment-velocity indicator, a third of queries over fourteen days old, and a delegation log missing, which holds activation. DE-01 shows no signal for recruitment, and the board says so: a missing signal is a hold, never good news.` },
    [{ key: 'registry-a', x: 0.5, y: 1.5, w: 4.35, caption: 'Named studies: health and enrolment vs plan' }, { key: 'registry-b', x: 5.15, y: 1.5, w: 4.35, caption: 'Focus sites: KRIs, queries, documents' }],
    ['A missing signal at DE-01 is shown as a hold, not as good news.']),
  regulatory: shotSlide({ kicker: 'Mission Control · Regulatory and CTIS calendar', title: 'The CTIS calendar uses the real statutory clocks, with sponsor sign-off shown as pending.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `The regulatory calendar. The four tiles are the real clocks: ten days to validate, 45 days for Part I, twelve days to answer a request for information, and the real median of 118 days to a decision. They carry source links. The entries below are synthetic, but they obey those clocks, and each shows its sponsor sign-off status. The RFI row shows days remaining. Catalyst tracks the clocks and prepares the packet; it cannot sign or transmit.` },
    [{ key: 'regulatory', x: 0.5, y: 1.5, w: 4.7, caption: 'Statutory clocks and the CTIS calendar' }, { key: 'trends', x: 5.4, y: 1.5, w: 4.1, caption: 'Trends: start-up funnel, enrolment, query ageing, TMF' }],
    ['Clocks and sources are real; the calendar entries are synthetic.']),
  cost: shotSlide({ kicker: 'Mission Control · Cost and economics', title: 'Cost shown honestly: an estimate, 0 model calls, no claimed return.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `Cost of Catalyst. The run-rate is an estimate, marked estimate mode, because billed actuals need billing read access that has not been granted. Deterministic Flux shifts make no model calls; the model cost is the voice and chat channels.
The unit economics panel is the one to read carefully. It says in its own header: no observed work items yet, assumption-based model only. The business-case figures on it, the annual net value and the value-to-cost ratio, come from assumed preparation minutes at an assumed hourly rate. They are a target-case estimate, not an observed or achieved result, and we do not claim a return. We would rather show a smaller, true number than a large, unsupported one.` },
    [{ key: 'cost', x: 0.5, y: 1.5, w: 4.35, caption: 'Cost of Catalyst (estimate mode)' }, { key: 'economics', x: 5.15, y: 1.5, w: 4.35, caption: 'Unit economics: assumption-based model only' }],
    ['The annual business-case figures are assumption-based targets, not observed results. No return is claimed.']),
  avatar: shotSlide({ kicker: 'Surfaces · Avatar and voice', title: 'The same Catalyst on the voice and avatar pages: Azure and D-ID options, same prompts, same gates.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `Two presenter pages. Left, the Azure voice and avatar page; right, the D-ID avatar page. Both show Catalyst, prompt chips such as run a BE-01 pressure shift or who owns the next gate, and the conversation panel. These screenshots show the pages ready to connect, not a live avatar session.
The design point stands: same Catalyst, same tools, same gates, a different surface. A live avatar session depends on the Azure voice and avatar services and, for D-ID, a current agent and browser key. We would rehearse the live session before the day rather than claim it here.` },
    [{ key: 'voice', x: 0.5, y: 1.5, w: 4.35, caption: 'Azure voice and avatar page (ready to connect)' }, { key: 'did', x: 5.15, y: 1.5, w: 4.35, caption: 'D-ID avatar page (ready to connect)' }],
    ['Screenshots show the pages before a session starts; they do not show a live avatar.']),
  teams: shotSlide({ kicker: 'Surfaces · Teams autonomous calls', title: 'Teams call control: Catalyst can ring a named approver, with a brief that forbids acting during the call.', titleSize: 22, titleH: 0.9, minutes: '',
    notes: `This is the Teams call control, the path for an autonomous call to a named approver when a human gate is waiting. The call brief is prepared in advance: open as Catalyst, say a gate is waiting, ask for the approver's direction, and do not contact a participant, sign for the sponsor, write to EDC or submit to CTIS during the call.
Be straightforward with the panel about status: in this environment the panel shows setup incomplete, because Teams calling needs the Azure Communication Services connection and a Teams resource account, and a Teams administrator has to authorise the ACS resource. So we show the design and the controls, and we do not claim a live Teams call.` },
    [{ key: 'teams', x: 0.5, y: 1.5, w: 9.0, caption: 'Teams call control: brief and status (setup incomplete in this environment)' }],
    ['Status is honest: the bridge shows "setup incomplete". No live Teams call is claimed.']),
};

// ---------------------------------------------------------------- the photoreal slides live in photoreal-slides.js
const V = require('./photoreal-slides')({
  get pres() { return pres; },
  K, HEAD, BODY, FOOT, CGI_NOTE, DEMO_URL, DEMO_HOST, SCREENSHOTS,
  base, finish, transition, film, shadow, slideInfo,
  get kind() { return kind; },
  get n() { return n; },
});

// ---------------------------------------------------------------- deck assembly
const sec = (t) => md.push(`\n# ${t}\n`);

async function buildLive() {
  startDeck('live');
  sec('Live visual deck');
  for (const f of V.liveOrder) await f();
}

async function buildTakeaway() {
  startDeck('takeaway');
  sec('Take-away deck: visual slides with detail behind them');
  // Morph pairs: opening picture -> portfolio, the dock (S1) -> the lifecycle slide (S2), controls (S5) -> components (S6).
  const order = [() => V.work(), () => V.portfolio({ morph: true }), s05, () => V.paper(), s04, s06, () => V.clocks(), s07, () => V.idea(), () => V.ops({ plate: 'H2' }), s09,
    () => V.flux({ plate: 'S1' }), () => s10({ morph: true }), s11, s12, () => V.controls(), () => V.components({ morph: true }), () => V.cockpit({ noA4: true }), v08,
    SD.portfolio, SD.flux, SD.gates, SD.kanban, SD.registry, SD.regulatory, SD.cost, () => V.trace(), s13, () => V.surfaces(), SD.avatar, SD.teams, () => V.chassis(), s23,
    s14, () => V.targets(), s15, s16];
  for (const f of order) await f();
  sec('Questions and backup');
  await qaSlide({ kicker: 'Business and risk (1 of 2)', title: 'Questions from the executive side.', minutes: '', notes: 'Practise these answers out loud. Each one names the limit first, then what the pilot would do about it. If a question drifts toward a claim we cannot support (savings, validation, regulatory acceptance), agree with the limit.' }, qa1, K.faint)();
  await qaSlide({ kicker: 'Business and risk (2 of 2)', title: 'Regulation, cost and data.', minutes: '', notes: 'The CTIS answer is the one to get exactly right: statutory clocks do not move. Quote the real median of 118 days from the ACT EU report. On the AI Act, say a formal classification is needed per use case, and describe the design stance. Do not claim compliance.' }, qa2, K.amber)();
  await qaSlide({ kicker: 'Technology and governance', title: 'Questions from the technical side.', minutes: '', notes: 'Technical panel members will probe determinism and isolation. The honest line on scale is that five scoped sites is not a load test; the design is built to scale to zero, and the pilot proves it. For approvals, the key fact is that the approval tools are hidden from the model and denied by the dispatcher, and decisions need an authenticated approver.' }, qa3, K.cyan)();
  await s24();
  await V.close();
}

async function buildPanel() {
  startDeck('panel');
  sec('Part 1: The problem and the business case (about 20 minutes)');
  for (const f of [s01, s02, s03, s04, s05, s06, s07]) await f();
  for (const f of [s08, s09, s10, s11, s12, s13, s14, s15, s16]) await f();
  sec('Part 2: Live demo (15 minutes)');
  await s17(); await s18();
  sec('Part 3: Questions and technical backup');
  await s19();
  await qaSlide({ kicker: 'Business and risk (1 of 2)', title: 'Questions from the executive side.', minutes: '', notes: 'Practise these answers out loud. Each one names the limit first, then what the pilot would do about it. If a question drifts toward a claim we cannot support (savings, validation, regulatory acceptance), agree with the limit.' }, qa1, K.faint)();
  await qaSlide({ kicker: 'Business and risk (2 of 2)', title: 'Regulation, cost and data.', minutes: '', notes: 'The CTIS answer is the one to get exactly right: statutory clocks do not move. Quote the real median of 118 days from the ACT EU report. On the AI Act, say a formal classification is needed per use case, and describe the design stance. Do not claim compliance.' }, qa2, K.amber)();
  await qaSlide({ kicker: 'Technology and governance', title: 'Questions from the technical side.', minutes: '', notes: 'Technical panel members will probe determinism and isolation. The honest line on scale is that five scoped sites is not a load test; the design is built to scale to zero, and the pilot proves it. For approvals, the key fact is that the approval tools are hidden from the model and denied by the dispatcher, and decisions need an authenticated approver.' }, qa3, K.cyan)();
  await s23(); await s24(); await s25(); await s26();
}

const BUILDERS = { live: buildLive, takeaway: buildTakeaway, panel: buildPanel };
const MD_INTRO = {
  live: 'Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility; screenshots are real captures of Mission Control on synthetic data. Speaker notes included.',
  takeaway: 'Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility; screenshots are real captures of Mission Control on synthetic data. Speaker notes included.',
  panel: 'Generated with the PPTX from the same source. All sponsor data is synthetic (fictional Zennevalle Pharma NV). Targets are targets, not results. Pictures are illustrative CGI renders (Blender, synthetic data), never photographs of a real facility. Speaker notes included.',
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
  if (!want.length) want = legacy || process.env.DECK ? [process.env.DECK === 'live' ? 'live' : process.env.DECK === 'panel' ? 'panel' : 'takeaway'] : ['live', 'takeaway', 'panel'];
  if (outArg && want.length > 1) throw new Error('--out needs a single deck name');
  for (const k of want) {
    console.log(`building ${k} ...`);
    await BUILDERS[k]();
    await finalize(k, outArg || legacy || path.join(__dirname, DECKS[k].file));
  }
  const unused = PR.unusedAssets();
  if (unused.length) console.log('photoreal assets not used by any deck: ' + unused.join(', '));
})().catch((e) => { console.error(e); process.exit(1); });
