'use strict';
// The Demo back-up deck: a 15-minute walk through the Catalyst Mission Control screens that tells the Monday story and, on every screen,
// names four lenses: AI (where a model is, or is not, in the loop), COST (tokens and money, counted or modelled), OVERSIGHT (who sees it, who
// decides) and CONSIDER (what to weigh). Real captures of a local build (shots/demo, written by capture-demo.js) carry numbered highlight boxes drawn
// as native shapes from the boxes the capture read out of the page; the callouts, the time rail and the speaker notes are native and editable.
// The local build is wired to the live specialist worker plane on the Diamond tenant, so Flux, Cost, Gates and the voice exchange show real,
// short-lived workers (synthetic data in real Azure services). One native slide, the proof, draws a recorded run from deck/evidence.
//
// This file draws. What is said, and for how long, is data in demo-script.js: each slide has a planned number of seconds, the deck must add up to
// exactly 15:00, and the notes are written at about 140 spoken words a minute (words in [brackets] are stage directions, not speech, except the quoted
// words of a [YOU SAY ...: "..."] line, which the presenter says to the avatar or on the Teams call). A slide with `hold` seconds also waits for Catalyst
// to reply, so its words fit the rest. build() prints both so a rewrite cannot drift.
//
// A deck that quotes a number the screen does not show is the failure this file is built to prevent. A slide may `pull` figures out of the text its
// picture shows ({name} in a callout or in the notes becomes the figure the capture read), and a callout or tile may list the strings it quotes (`expect`):
// each must be in the text the capture read from that picture, or the build stops and says which.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { TOTAL, LENS, LENSES, SL, MATRIX, CLOSE, fmt, spokenWords } = require('./demo-script');
const RECORDED = require('./evidence/specialist-plane-smoke-2026-11-23-v3.json'); // the recorded run the proof slide draws

const SHOT_DIR = path.join(__dirname, 'shots', 'demo');
const WPS = 140 / 60; // spoken words a second
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayOf = (iso) => { const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };

module.exports = function demo(ctx) {
  const { base, finish, transition, V } = ctx;
  const { txt, C, F } = V;
  const pres = () => ctx.pres;
  const INK = C.white, MIST = C.mistD, TEAL = C.tealD, DARK = C.dark, HAIR = C.hairD;
  const ZEBRA = '14191C', PANEL = '161B1E', GREY = '3B464D';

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

  // ------------------------------------------------------------ figures pulled from the captures, and the check that every quoted figure is on screen
  const plain = (text) => String(text || '').replace(/\u00A0/g, ' ');
  function resolve(sl, m, problems) {
    const meta = sl.shot ? m[sl.shot] : null;
    const vals = {};
    for (const [name, re] of Object.entries(sl.pull || {})) {
      const hit = meta && meta.text ? re.exec(plain(meta.text)) : null;
      if (!hit) throw new Error(`demo deck: slide "${sl.id}" could not read "${name}" from the text of ${sl.shot} (nothing matches ${re}); re-capture, or change the pattern`);
      // A pattern with named groups gives several figures from one anchored line (so they all belong to the same element); otherwise group 1 is the figure.
      if (hit.groups) Object.assign(vals, hit.groups); else vals[name] = hit[1];
    }
    const fill = (text) => text.replace(/\{(\w+)\}/g, (all, k) => {
      if (!(k in vals)) throw new Error(`demo deck: slide "${sl.id}" uses {${k}} but pulls no such figure`);
      return vals[k];
    });
    const items = [...(sl.callouts || []).map((c) => [c, sl.shot]), ...(sl.tiles || []).map((c) => [c, c.shot])];
    for (const [item, shot] of items) {
      const text = plain(m[shot] && m[shot].text);
      for (const want of [].concat(item.expect || [])) if (!text.includes(want)) problems.push(`slide "${sl.id}" quotes "${want}", which is not in the text of ${shot}`);
    }
    return { ...sl, notes: fill(sl.notes), callouts: sl.callouts && sl.callouts.map((c) => ({ ...c, text: fill(c.text) })), tiles: sl.tiles && sl.tiles.map((c) => ({ ...c, text: fill(c.text) })) };
  }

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
  const FOOT_SHOT = (m) => `Real capture, local build ${m.overview.build} on the live worker plane, ${dayOf(m.overview.capturedAt)} · synthetic data · AI portraits`;
  const FOOT_PLAIN = 'Catalyst · Zennevalle Pharma NV (fictional sponsor) · synthetic demonstration data';
  const FOOT_PROOF = `Recorded run, ${dayOf(RECORDED.runAt)} · synthetic data in real Azure services · dollars priced from measured usage, not billed`;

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
  const typo = (text) => text.replace(/"([^"]*)"/g, '\u201C$1\u201D').replace(/'/g, '\u2019');
  const polish = (text) => typo(text)
    .replace(/sign-off/g, `sign${NBH}off`).replace(/in-process/g, `in${NBH}process`)
    .replace(/ × /g, ` ×${NBSP}`)
    .replace(/, (?=\d)/g, `,${NBSP}`)
    .replace(/(\d[\d.,]*%?|US\$[\d.,]+) (model calls|calls|tokens|days|day|h|of|a week|a month|decisions|gates|people|agents|checks|s|min)\b/g, `$1${NBSP}$2`)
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
    const perLine = Math.max(20, Math.floor(textW / 0.0745)); // characters a line of 9.5 pt holds
    const heights = callouts.map((c) => 0.17 + Math.ceil(c.text.length / perLine) * 0.158);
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
    const lx = Math.min(6.95, g.x + g.w + 0.3); // a narrow picture leaves the legend more room
    drawLegend(s, sl.callouts, lx, 9.5 - lx, g, AREA);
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

  // ------------------------------------------------------------ the proof: a recorded shift, drawn as a Gantt of its five workers
  const WORKERS = [['startup.check', 'Start-up check'], ['recruitment.review', 'Recruitment review'], ['monitoring.schedule', 'Monitoring schedule'], ['query.route', 'Query routing'], ['ctis.prepare', 'CTIS preparation']];
  function proofSlide(s, sl, i) {
    const at = (id, status) => {
      const e = RECORDED.timeline.find((x) => x.specialist === id && x.status === status);
      if (!e) throw new Error(`demo deck: the recorded run has no "${status}" time for ${id}`);
      return e.atSeconds;
    };
    const runs = WORKERS.map(([id, name]) => ({ name, queued: at(id, 'queued'), running: at(id, 'running'), done: at(id, 'completed') }));
    const mm = RECORDED.measured;
    const R = pres().shapes;
    const P = { x: 0.5, y: 1.2, w: 6.0, h: 3.1 };
    const X0 = 2.1, AXIS = 60, K = 4.1 / AXIS; // x of 0 s, seconds drawn, inches a second
    const tx = (sec) => X0 + sec * K;
    const top = P.y + 0.45, pitch = 0.33, floor = P.y + 2.68, chartH = 0.46;
    s.addShape(R.RECTANGLE, { x: P.x, y: P.y, w: P.w, h: P.h, fill: { color: PANEL }, line: { color: HAIR, width: 0.75 }, objectName: 'chart-frame' });
    // axis labels and gridlines first, so the bars sit on top
    txt(s, 'WORKER', { x: P.x + 0.12, y: P.y + 0.1, w: 1, h: 0.16, fontSize: 7.5, bold: true, charSpacing: 2, color: MIST, objectName: 'axis-worker' });
    [0, 10, 20, 30, 40, 50, 60].forEach((sec) => {
      txt(s, sec === 60 ? '60 s' : String(sec), { x: tx(sec) - 0.25, y: P.y + 0.1, w: 0.5, h: 0.16, fontSize: 7.5, color: MIST, align: 'center', objectName: 'axis-tick' });
      s.addShape(R.LINE, { x: tx(sec), y: P.y + 0.32, w: 0, h: floor - P.y - 0.32, line: { color: HAIR, width: 0.5, dashType: 'dash' }, objectName: 'gridline' });
    });
    runs.forEach((r, k) => {
      const y = top + k * pitch;
      txt(s, r.name, { x: P.x + 0.12, y: y - 0.03, w: 1.45, h: 0.24, fontSize: 9.5, color: INK, objectName: `worker-${k + 1}` });
      s.addShape(R.RECTANGLE, { x: tx(r.queued), y, w: Math.max(tx(r.running) - tx(r.queued), 0.02), h: 0.17, fill: { color: GREY }, objectName: 'bar-queued' });
      s.addShape(R.RECTANGLE, { x: tx(r.running), y, w: Math.max(tx(r.done) - tx(r.running), 0.02), h: 0.17, fill: { color: TEAL }, objectName: 'bar-running' });
      s.addShape(R.OVAL, { x: tx(r.done) + 0.05, y: y + 0.025, w: 0.12, h: 0.12, fill: { color: PANEL }, line: { color: TEAL, width: 1 }, objectName: 'released' });
    });
    // the containers running at each moment: a step chart on the same time axis, from zero up to five and back to zero
    const stamps = [...new Set([0, AXIS, ...runs.flatMap((r) => [r.running, r.done])])].sort((a, b) => a - b);
    for (let q = 0; q < stamps.length - 1; q++) {
      const a = stamps[q], b = stamps[q + 1];
      const n = runs.filter((r) => r.running <= a && b <= r.done).length;
      if (n) s.addShape(R.RECTANGLE, { x: tx(a), y: floor - (n / runs.length) * chartH, w: tx(b) - tx(a), h: (n / runs.length) * chartH, fill: { color: TEAL, transparency: 55 }, line: { color: TEAL, width: 0.75 }, objectName: 'running-count' });
    }
    txt(s, [{ text: 'CONTAINERS', options: { breakLine: true } }, { text: 'RUNNING' }], { x: P.x + 0.12, y: floor - chartH + 0.02, w: 1.1, h: 0.32, fontSize: 7.5, bold: true, charSpacing: 1, color: MIST, objectName: 'count-label' });
    txt(s, String(runs.length), { x: X0 - 0.3, y: floor - chartH - 0.08, w: 0.24, h: 0.18, fontSize: 8, color: MIST, align: 'right', objectName: 'count-max' });
    txt(s, '0', { x: X0 - 0.3, y: floor - 0.1, w: 0.24, h: 0.18, fontSize: 8, color: MIST, align: 'right', objectName: 'count-zero' });
    // legend
    const ly = P.y + 2.85;
    s.addShape(R.RECTANGLE, { x: P.x + 0.12, y: ly + 0.04, w: 0.1, h: 0.1, fill: { color: GREY }, objectName: 'legend-queued' });
    txt(s, 'Azure starts a worker (scale from zero)', { x: P.x + 0.28, y: ly, w: 2.1, h: 0.2, fontSize: 8, color: INK });
    s.addShape(R.RECTANGLE, { x: P.x + 2.5, y: ly + 0.04, w: 0.1, h: 0.1, fill: { color: TEAL }, objectName: 'legend-running' });
    txt(s, 'the worker at work', { x: P.x + 2.66, y: ly, w: 1.3, h: 0.2, fontSize: 8, color: INK });
    s.addShape(R.OVAL, { x: P.x + 4.0, y: ly + 0.03, w: 0.12, h: 0.12, fill: { color: PANEL }, line: { color: TEAL, width: 1 }, objectName: 'legend-released' });
    txt(s, 'released: the container is gone', { x: P.x + 4.18, y: ly, w: 1.75, h: 0.2, fontSize: 8, color: INK });

    // four measured figures
    const six = '22,000 to 27,000';
    const stats = [
      { lens: 'AI', big: `${runs.length} \u2192 0`, label: 'containers: one per specialist, gone when its task is done' },
      { lens: 'AI', big: mm.totalTokens.toLocaleString('en-GB'), label: `tokens in ${mm.modelCalls} model calls, measured. Six runs: ${six}` },
      { lens: 'COST', big: `US$${mm.pricedUsd.toFixed(3)}`, label: 'priced at list rates, not billed. Six runs: US$0.016 to 0.018' },
      { lens: 'CONSIDER', big: `${Math.round(mm.wallClockSeconds)} s`, label: 'click to last result. Six runs: 48 to 107 s, most of it Azure starting a worker' },
    ];
    stats.forEach((st, k) => {
      const y = 1.2 + k * 0.9, x = 6.8;
      txt(s, [tag(st.lens)], { x, y, w: 2.7, h: 0.16, objectName: `stat-${k + 1}-lens` });
      txt(s, st.big, { x, y: y + 0.14, w: 2.7, h: 0.4, fontFace: F.light, fontSize: 24, color: INK, valign: 'middle', objectName: `stat-${k + 1}` });
      txt(s, polish(st.label), { x, y: y + 0.54, w: 2.7, h: 0.32, fontSize: 8.5, color: MIST, objectName: `stat-${k + 1}-label` });
    });
    // two lines that keep the proof honest
    const notes = [
      { lens: 'OVERSIGHT', x: 0.5, text: 'Draft only. It sits on a pending gate, and a named person decides.' },
      { lens: 'AI', x: 3.6, text: 'Not a rubber stamp: for healthy site NL-01 the same note came back "not confirmed", 2 of 2.' },
    ];
    notes.forEach((n, k) => {
      s.addShape(R.RECTANGLE, { x: n.x, y: 4.5, w: 0.04, h: 0.42, fill: { color: LENS[n.lens].color }, objectName: 'bullet' });
      txt(s, [{ ...tag(n.lens), options: { ...tag(n.lens).options, breakLine: true } }, { text: typo(n.text), options: { fontSize: 9, color: INK } }], { x: n.x + 0.12, y: 4.47, w: 2.8, h: 0.5, objectName: `proof-note-${k + 1}` });
    });
    chrome(s, i, FOOT_PROOF);
    const when = (r) => `| ${r.name} | ${r.queued} s | ${r.running} s | ${r.done} s |`;
    return `A recorded run of the same shift (${dayOf(RECORDED.runAt)}, ${RECORDED.site}, build ${RECORDED.build}), drawn from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json. Seconds from the click:\n\n| Worker | Queued | Running | Completed (container gone) |\n|---|---|---|---|\n${runs.map(when).join('\n')}\n\n`
      + `- AI: ${runs.length} containers, one per specialist, none left running. ${mm.totalTokens.toLocaleString('en-GB')} tokens in ${mm.modelCalls} model calls (measured). Six runs: ${six} tokens.\n`
      + `- COST: US$${mm.pricedUsd.toFixed(3)}, priced at list rates, not billed. Six runs: US$0.016 to 0.018.\n`
      + `- CONSIDER: ${mm.wallClockSeconds} s from click to last result; queue to start ${Math.min(...mm.queueToStartMs.map((v) => v / 1000)).toFixed(0)} to ${Math.max(...mm.queueToStartMs.map((v) => v / 1000)).toFixed(0)} s (Azure placing each worker). Six runs: 48 to 107 s.\n`
      + `- OVERSIGHT: draft only. It sits on a pending gate, and a named person decides.\n`
      + `- AI: not a rubber stamp. For healthy site NL-01 the same note came back "not confirmed", 2 of 2.\n- Time window: ${win(sl)} (${sl.secs} s)`;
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
      runs.push({ text: 'YOU  ', options: { fontSize: 7, bold: true, charSpacing: 2, color: MIST } });
      runs.push({ text: typo(e.ask), options: { fontSize: 9.5, bold: true, color: INK, breakLine: true } });
      runs.push({ text: 'CATALYST  ', options: { fontSize: 7, bold: true, charSpacing: 2, color: TEAL } });
      runs.push({ text: typo(e.reply), options: { fontSize: 8.5, color: INK, breakLine: true } });
      runs.push({ text: `AI · ${e.tools.length ? e.tools.join(', ') : 'no tool call'} · reply in ${(e.ms / 1000).toFixed(1)} s`, options: { fontFace: 'Consolas', fontSize: 7.5, color: LENS.AI.color, breakLine: !last, paraSpaceAfter: last ? 0 : 5 } });
    });
    txt(s, runs, { x: 0.5, y: 1.1, w: 5.65, h: 3.3, objectName: 'transcript' });
    const rail = m[sl.shot];
    const ph = 3.45, pw = (rail.width / rail.height) * ph;
    const px = 9.5 - pw;
    s.addShape(pres().shapes.RECTANGLE, { x: px - 0.025, y: 1.095, w: pw + 0.05, h: ph + 0.05, fill: { color: PANEL }, line: { color: HAIR, width: 0.75 }, objectName: 'frame' });
    s.addImage({ path: path.join(SHOT_DIR, rail.file), x: px, y: 1.12, w: pw, h: ph, altText: rail.alt, objectName: `screenshot-${sl.shot}` });
    txt(s, [tag('OVERSIGHT'), { text: '  each call: connector, time, call id, Audited', options: { fontSize: 8.5, color: INK } }], { x: px - 0.025, y: 4.64, w: pw + 0.05, h: 0.3, objectName: 'rail-caption' });
    s.addShape(pres().shapes.RECTANGLE, { x: 0.5, y: 4.52, w: 0.04, h: 0.4, fill: { color: LENS.CONSIDER.color }, objectName: 'bullet' });
    txt(s, [tag('CONSIDER'), { text: `  ${typo('Typed, not spoken: through the voice proxy to the real Voice Live service, the path the D-ID avatar page uses. The second question started a live shift.')}`, options: { fontSize: 9, color: INK } }], { x: 0.65, y: 4.52, w: 5.5, h: 0.42, objectName: 'typed-note' });
    chrome(s, i, FOOT_SHOT(m));
    const md = turns.map((e) => `- **You:** ${e.ask}\n  - **Catalyst:** ${e.reply}\n  - Tools: ${e.tools.length ? e.tools.join(', ') : 'none'} · ${(e.ms / 1000).toFixed(1)} s`).join('\n');
    return `A real exchange: typed through the voice proxy to the real Voice Live service (the path the D-ID avatar page uses), captured ${v.capturedAt}, build ${v.build}. Not spoken. The second question started a live shift with real specialist workers; the last was asked after it had finished.\n- Greeting: ${v.exchange[0].reply}\n${md}\n- OVERSIGHT: the rail lists each call with its connector, time, call id and an Audited badge.\n- Time window: ${win(sl)} (${sl.secs} s)`;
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
      txt(s, c.label, { x, y: 2.7, w: 2.1, h: 0.4, fontFace: F.semi, fontSize: 11, color: INK, valign: 'top' });
      txt(s, polish(c.text), { x, y: 3.2, w: 2.15, h: 1.15, fontSize: 10, color: MIST });
    });
    txt(s, [{ text: 'Next: ' }, { text: 'a 90-day shadow pilot, named gate owners, an agreed baseline.', options: { fontFace: F.semi, color: TEAL } }], { x: 0.5, y: 4.4, w: 9, h: 0.35, fontFace: F.light, fontSize: 16, color: INK, objectName: 'next-step' });
    chrome(s, i, FOOT_PLAIN);
    return `${CLOSE.map((c) => `- **${c.lens}**: ${c.big} ${c.label}. ${c.text}`).join('\n')}\n- Next: a 90-day shadow pilot, named gate owners, an agreed baseline.\n- Time window: ${win(sl)} (${sl.secs} s)`;
  }

  // ------------------------------------------------------------ the deck
  async function build() {
    const m = manifest();
    const problems = [];
    const slides = SL.map((sl) => resolve(sl, m, problems));
    if (problems.length) throw new Error(`demo deck: callouts quote figures the captures do not show:\n  ${problems.join('\n  ')}\nRe-capture (node deck\\capture-demo.js), or change the callouts.`);
    const report = [];
    for (let i = 0; i < slides.length; i++) {
      const sl = slides[i];
      const def = slideDef(sl);
      const s = base(def);
      head(s, sl);
      if (i > 0) transition(s, 'fade');
      let body;
      if (sl.kind === 'roadmap') body = roadmapSlide(s, sl, i);
      else if (sl.kind === 'shot') body = await shotSlide(s, sl, i, m);
      else if (sl.kind === 'proof') body = proofSlide(s, sl, i);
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

  return { build, captureBuild: () => manifest().overview.build, captureDay: () => dayOf(manifest().overview.capturedAt), SL, spokenWords, fmt };
};
