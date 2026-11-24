'use strict';
// The live-proof chart shared by the Live-Visual, Take-away and Panel decks: a native Gantt of the five specialist workers of one recorded shift, the
// containers running at each moment as a step chart under it, then four figures and two honest lines. Everything is read from the saved evidence file and
// from facts.js, so a slide cannot quote a time or a figure the recording does not hold. Each deck passes its own theme (fonts and colours).
// The demo back-up deck draws its own version of this slide (demo-slides.js).
const RECORDED = require('./evidence/specialist-plane-smoke-2026-11-23-v3.json');
const { plane } = require('./facts');

const FILE = 'specialist-plane-smoke-2026-11-23-v3.json';
const WORKERS = [['startup.check', 'Start-up check'], ['recruitment.review', 'Recruitment review'], ['monitoring.schedule', 'Monitoring schedule'], ['query.route', 'Query routing'], ['ctis.prepare', 'CTIS preparation']];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WORD = { 2: 'two', 5: 'five', 6: 'six', 10: 'ten' };
const dayOf = (iso) => { const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const num = (n) => n.toLocaleString('en-GB');

// The recorded timeline, one row per worker: seconds from the click at which it was queued, started and finished.
function recorded() {
  const at = (id, status) => {
    const e = RECORDED.timeline.find((x) => x.specialist === id && x.status === status);
    if (!e) throw new Error(`proof chart: the recorded run has no "${status}" time for ${id}`);
    return e.atSeconds;
  };
  const runs = WORKERS.map(([id, name]) => ({ name, queued: at(id, 'queued'), running: at(id, 'running'), done: at(id, 'completed') }));
  return { runs, mm: RECORDED.measured };
}

// The four figures, the two honest lines, the source and the footer: one wording for every deck.
function figures() {
  const { runs, mm } = recorded();
  const nc = RECORDED.negativeControl.verdicts;
  if (!nc.length || nc.some((v) => v.fluxNoteVerdict !== 'not-confirmed')) throw new Error('proof chart: the negative control in the evidence is no longer "not confirmed" for every specialist');
  const runsWord = WORD[plane.runs] || String(plane.runs);
  const usdMid = (plane.usd.low + plane.usd.high) / 2;
  const stats = [
    { big: `${runs.length} \u2192 0`, label: 'containers: one per specialist, each gone when its task is done' },
    { big: `\u2248${num(Math.round(mm.totalTokens / 1000) * 1000)}`, label: `tokens in ${mm.modelCalls} model calls, measured (this run ${num(mm.totalTokens)}; ${runsWord} runs: ${plane.tokens.text})` },
    { big: `\u2248US$${usdMid.toFixed(3)}`, label: `a shift, priced at list rates, not billed (${runsWord} runs: US$${plane.usd.low.toFixed(3)} to US$${plane.usd.high.toFixed(3)})` },
    { big: `${plane.wallSeconds.low}\u2013${plane.wallSeconds.high} s`, label: `click to last result in ${runsWord} runs; ${plane.queueToStartSeconds.text.replace(' s', '')} s of it is Azure starting a worker from zero` },
  ];
  const control = `Not a rubber stamp: the same pressure note for healthy site ${RECORDED.negativeControl.site} came back \u201Cnot confirmed\u201D, ${nc.length} of ${nc.length}.`;
  const draft = 'Draft only. It sits on a pending gate and a named person decides; a model approves, sends and signs nothing.';
  const source = `Source: deck/evidence/${FILE} \u00B7 recorded ${dayOf(RECORDED.runAt)}, site ${RECORDED.site}, build ${RECORDED.build}. Seconds from the click.`;
  const foot = `Synthetic data in real Azure services \u00B7 dollars priced from measured usage, not billed \u00B7 recorded ${dayOf(RECORDED.runAt)}`;
  return { stats, control, draft, source, foot, runsWord };
}

// The Gantt and the step chart. th: { txt, panel, frame, grid, grey, accent, ink, mist, small, label }. P: the chart frame in inches.
function drawChart(s, pres, th, P) {
  const { runs } = recorded();
  const R = pres.shapes;
  const X0 = P.x + 1.6, AXIS = 60, PER_S = 4.1 / AXIS; // x of 0 s, seconds drawn, inches a second
  const tx = (sec) => X0 + sec * PER_S;
  const top = P.y + 0.45, pitch = 0.33, floor = P.y + 2.68, chartH = 0.46;
  s.addShape(R.RECTANGLE, { x: P.x, y: P.y, w: P.w, h: P.h, fill: { color: th.panel }, line: { color: th.frame, width: 0.75 }, objectName: 'chart-frame' });
  th.txt(s, 'WORKER', { x: P.x + 0.12, y: P.y + 0.1, w: 1, h: 0.16, fontSize: th.small, bold: true, charSpacing: 2, color: th.mist, objectName: 'axis-worker' });
  [0, 10, 20, 30, 40, 50, 60].forEach((sec) => {
    th.txt(s, sec === 60 ? '60 s' : String(sec), { x: tx(sec) - 0.25, y: P.y + 0.1, w: 0.5, h: 0.16, fontSize: th.small, color: th.mist, align: 'center', objectName: 'axis-tick' });
    s.addShape(R.LINE, { x: tx(sec), y: P.y + 0.32, w: 0, h: floor - P.y - 0.32, line: { color: th.grid, width: 0.5, dashType: 'dash' }, objectName: 'gridline' });
  });
  runs.forEach((r, k) => {
    const y = top + k * pitch;
    th.txt(s, r.name, { x: P.x + 0.12, y: y - 0.03, w: 1.45, h: 0.24, fontSize: th.label, color: th.ink, objectName: `worker-${k + 1}` });
    s.addShape(R.RECTANGLE, { x: tx(r.queued), y, w: Math.max(tx(r.running) - tx(r.queued), 0.02), h: 0.17, fill: { color: th.grey }, line: { color: th.grey, width: 0 }, objectName: 'bar-queued' });
    s.addShape(R.RECTANGLE, { x: tx(r.running), y, w: Math.max(tx(r.done) - tx(r.running), 0.02), h: 0.17, fill: { color: th.accent }, line: { color: th.accent, width: 0 }, objectName: 'bar-running' });
    s.addShape(R.OVAL, { x: tx(r.done) + 0.05, y: y + 0.025, w: 0.12, h: 0.12, fill: { color: th.panel }, line: { color: th.accent, width: 1 }, objectName: 'released' });
  });
  // The containers running at each moment, on the same time axis: from zero up to five and back to zero.
  const stamps = [...new Set([0, AXIS, ...runs.flatMap((r) => [r.running, r.done])])].sort((a, b) => a - b);
  for (let q = 0; q < stamps.length - 1; q++) {
    const a = stamps[q], b = stamps[q + 1];
    const n = runs.filter((r) => r.running <= a && b <= r.done).length;
    if (n) s.addShape(R.RECTANGLE, { x: tx(a), y: floor - (n / runs.length) * chartH, w: tx(b) - tx(a), h: (n / runs.length) * chartH, fill: { color: th.accent, transparency: 55 }, line: { color: th.accent, width: 0.75 }, objectName: 'running-count' });
  }
  th.txt(s, [{ text: 'CONTAINERS', options: { breakLine: true } }, { text: 'RUNNING' }], { x: P.x + 0.12, y: floor - chartH + 0.02, w: 1.1, h: 0.32, fontSize: th.small, bold: true, charSpacing: 1, color: th.mist, objectName: 'count-label' });
  th.txt(s, String(runs.length), { x: X0 - 0.3, y: floor - chartH - 0.08, w: 0.24, h: 0.18, fontSize: th.small, color: th.mist, align: 'right', objectName: 'count-max' });
  th.txt(s, '0', { x: X0 - 0.3, y: floor - 0.1, w: 0.24, h: 0.18, fontSize: th.small, color: th.mist, align: 'right', objectName: 'count-zero' });
  const ly = P.y + 2.85;
  s.addShape(R.RECTANGLE, { x: P.x + 0.12, y: ly + 0.04, w: 0.1, h: 0.1, fill: { color: th.grey }, line: { color: th.grey, width: 0 }, objectName: 'legend-queued' });
  th.txt(s, 'Azure starts a worker (scale from zero)', { x: P.x + 0.28, y: ly, w: 2.3, h: 0.2, fontSize: th.small + 0.5, color: th.ink });
  s.addShape(R.RECTANGLE, { x: P.x + 2.65, y: ly + 0.04, w: 0.1, h: 0.1, fill: { color: th.accent }, line: { color: th.accent, width: 0 }, objectName: 'legend-running' });
  th.txt(s, 'the worker at work', { x: P.x + 2.81, y: ly, w: 1.3, h: 0.2, fontSize: th.small + 0.5, color: th.ink });
  s.addShape(R.OVAL, { x: P.x + 4.2, y: ly + 0.03, w: 0.12, h: 0.12, fill: { color: th.panel }, line: { color: th.accent, width: 1 }, objectName: 'legend-released' });
  th.txt(s, 'released: container gone', { x: P.x + 4.38, y: ly, w: 1.55, h: 0.2, fontSize: th.small + 0.5, color: th.ink });
}

// The four figures down the right. th.bigStyle and th.labelStyle carry the fonts; X is the left edge, W the width.
function drawStats(s, th, X, Y, W, pitch = 0.9) {
  figures().stats.forEach((st, k) => {
    const y = Y + k * pitch;
    th.txt(s, st.big, Object.assign({ x: X, y, w: W, h: 0.42, valign: 'middle', objectName: `stat-${k + 1}` }, th.bigStyle));
    th.txt(s, st.label, Object.assign({ x: X, y: y + 0.44, w: W, h: 0.44, objectName: `stat-${k + 1}-label` }, th.labelStyle));
  });
}

// The two lines that keep the proof honest, side by side under the chart.
function drawLines(s, pres, th, y, xs = [0.5, 3.55], ws = [2.9, 2.8]) {
  const f = figures();
  [f.control, f.draft].forEach((text, k) => {
    s.addShape(pres.shapes.RECTANGLE, { x: xs[k], y: y + 0.02, w: 0.04, h: 0.46, fill: { color: th.accent }, line: { color: th.accent, width: 0 }, objectName: 'bullet' });
    th.txt(s, text.replace(/(\d) of (\d)/, '$1\u00A0of\u00A0$2'), Object.assign({ x: xs[k] + 0.12, y, w: ws[k], h: 0.5, objectName: `proof-note-${k + 1}` }, th.lineStyle));
  });
}

// The Markdown copy of the slide body: the recorded timeline, the figures and the two lines.
function markdown() {
  const { runs } = recorded();
  const f = figures();
  const rows = runs.map((r) => `| ${r.name} | ${r.queued} s | ${r.running} s | ${r.done} s |`).join('\n');
  return `A recorded run of one shift (${dayOf(RECORDED.runAt)}, ${RECORDED.site}, build ${RECORDED.build}), drawn natively from deck/evidence/${FILE}. Grey is Azure starting a worker from zero, the accent bar is the worker at work, and the bar ends when the container is gone. Seconds from the click:\n\n| Worker | Queued | Running | Completed (container gone) |\n|---|---|---|---|\n${rows}\n\n`
    + `- ${f.stats[0].big} ${f.stats[0].label}.\n- ${f.stats[1].big} ${f.stats[1].label}.\n- ${f.stats[2].big} ${f.stats[2].label}.\n- ${f.stats[3].big} ${f.stats[3].label}.\n`
    + `- ${f.control}\n- ${f.draft}\n- ${f.source} Synthetic data in real Azure services; dollars priced from measured usage, not billed.`;
}

module.exports = { FILE, recordedAt: RECORDED.runAt, recorded, figures, drawChart, drawStats, drawLines, markdown, dayOf };
