'use strict';
// Blueprint-style isometric illustrations (label-free; slides add native text labels).
const sharp = require('sharp');
const path = require('path');

const C = { ink: '0A1A33', panel: '12305A', faint: '1E4478', line: '5CC8E8', soft: '9FDDF2', amber: 'F5B942', white: 'FFFFFF' };
const S = 26; // unit size in px
const COS = Math.cos(Math.PI / 6), SIN = Math.sin(Math.PI / 6);

function iso(ox, oy) {
  return (x, y, z = 0) => [ox + (x - y) * COS * S, oy + (x + y) * SIN * S - z * S];
}
const pts = (arr) => arr.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

function cube(P, x, y, z, w, d, h, o = {}) {
  const stroke = o.stroke || C.line, fill = o.fill || C.panel, sw = o.sw || 1.6, op = o.op ?? 0.92;
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
  const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : '';
  const f = (poly, shade) => `<polygon points="${pts(poly)}" fill="#${fill}" fill-opacity="${op * shade}" stroke="#${stroke}" stroke-width="${sw}" stroke-linejoin="round"${dash}/>`;
  return f(left, 0.75) + f(right, 0.55) + f(top, 1);
}
function line(a, b, o = {}) {
  return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#${o.c || C.line}" stroke-width="${o.w || 1.2}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''} stroke-opacity="${o.op ?? 0.9}" stroke-linecap="round"/>`;
}
function grid(P, n, step = 1, o = {}) {
  let g = '';
  for (let i = 0; i <= n; i += step) {
    g += line(P(i, 0), P(i, n), { c: C.faint, w: 1, op: o.op ?? 0.7 });
    g += line(P(0, i), P(n, i), { c: C.faint, w: 1, op: o.op ?? 0.7 });
  }
  return g;
}
function orb(p, r, o = {}) {
  return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="#${o.fill || C.ink}" stroke="#${o.c || C.line}" stroke-width="${o.w || 2}"/>`;
}
function diamond(p, r, o = {}) {
  const a = [[p[0], p[1] - r], [p[0] + r, p[1]], [p[0], p[1] + r], [p[0] - r, p[1]]];
  return `<polygon points="${pts(a)}" fill="#${o.fill || C.ink}" stroke="#${o.c || C.soft}" stroke-width="${o.w || 2}"/>`;
}
function wrap(w, h, inner, bg) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg ? `<rect width="${w}" height="${h}" fill="#${bg}"/>` : ''}${inner}</svg>`);
}
async function save(name, svg, w, h) {
  const file = path.join(__dirname, 'art', name);
  await sharp(svg, { density: 192 }).resize(w * 2, h * 2).png().toFile(file);
  return file;
}

// Study estate: hub plus five site cubes and an amber human gate.
async function estate() {
  const W = 760, H = 560, P = iso(380, 120);
  let g = grid(P, 14, 1);
  const hub = P(7, 7);
  const sites = [[2, 2], [11, 2], [2, 11], [11, 11], [7, 12.4]];
  for (const [sx, sy] of sites) g += line(P(sx + 0.5, sy + 0.5), P(7.5, 7.5), { dash: '6 6', op: 0.7 });
  // Sort back-to-front by x+y for painter's order.
  const items = sites.map(([sx, sy]) => ({ k: sx + sy, svg: cube(P, sx, sy, 0, 1.6, 1.6, 1.4) }));
  items.push({ k: 14, svg: cube(P, 6, 6, 0, 2, 2, 3.6, { fill: C.faint, sw: 2.4 }) });
  items.sort((a, b) => a.k - b.k);
  g += items.map((i) => i.svg).join('');
  // Antenna ring above hub and amber gate by the first site.
  g += orb(P(7, 7, 5), 10, { c: C.soft });
  g += line(P(7, 7, 3.6), P(7, 7, 4.8), { c: C.soft, w: 2 });
  g += orb(P(2.8, 2.8, 2.6), 11, { c: C.amber }) + line(P(2.8, 2.8, 1.4), P(2.8, 2.8, 2.45), { c: C.amber, w: 2 });
  return save('estate.png', wrap(W, H, g), W / 2, H / 2);
}

// Flux lifecycle: empty dock -> forming -> attached bindings -> receipt marker.
async function lifecycle() {
  const W = 1200, H = 360, base = 110, step = 285;
  let g = '';
  const mk = (i) => iso(120 + i * step, base);
  for (let i = 0; i < 4; i++) g += grid(mk(i), 4, 1, { op: 0.5 });
  let P = mk(0);
  g += cube(P, 1, 1, 0, 2, 2, 0.15, { dash: '5 5', op: 0.2, sw: 1.4 });
  P = mk(1);
  g += cube(P, 1, 1, 0, 2, 2, 1.0, { op: 0.55, dash: '4 4' });
  P = mk(2);
  g += cube(P, 1, 1, 0, 2, 2, 2);
  const c3 = P(2, 2, 2);
  g += line(c3, P(0.1, 0.1, 3.6), { dash: '5 5' }) + line(c3, P(2, 0.1, 4.2), { dash: '5 5' }) + line(c3, P(3.9, 0.2, 3.5), { dash: '5 5' });
  g += orb(P(0.1, 0.1, 3.6), 13) + diamond(P(2, 0.1, 4.2), 15) + `<rect x="${(P(3.9, 0.2, 3.5)[0] - 13).toFixed(1)}" y="${(P(3.9, 0.2, 3.5)[1] - 13).toFixed(1)}" width="26" height="26" rx="6" fill="#${C.ink}" stroke="#${C.amber}" stroke-width="2"/>`;
  P = mk(3);
  g += cube(P, 1.6, 1.6, 0, 0.8, 0.8, 0.5, { fill: C.faint, sw: 2 });
  return save('lifecycle.png', wrap(W, H, g), W / 2, H / 2);
}

// Human gate: an agent cube advances and stops at an amber gate.
async function gate() {
  const W = 760, H = 420, P = iso(300, 100);
  let g = grid(P, 10, 1);
  g += cube(P, 1, 4, 0, 1.4, 1.4, 1.4);
  g += line(P(2.6, 4.7, 0.7), P(5.1, 4.7, 0.7), { dash: '7 6', c: C.soft, w: 2 });
  const gx = 5.6;
  g += line(P(gx, 3.6, 0), P(gx, 3.6, 3), { c: C.amber, w: 5 }) + line(P(gx, 6, 0), P(gx, 6, 3), { c: C.amber, w: 5 }) + line(P(gx, 3.6, 3), P(gx, 6, 3), { c: C.amber, w: 5 });
  g += `<polygon points="${pts([P(gx, 3.6, 3), P(gx, 6, 3), P(gx, 6, 2.5), P(gx, 3.6, 2.5)])}" fill="#${C.amber}" fill-opacity="0.18"/>`;
  g += cube(P, 8, 4.2, 0, 1.2, 1.2, 1.0, { dash: '5 5', op: 0.25, sw: 1.3 });
  g += orb(P(gx, 4.8, 3.9), 12, { c: C.amber, fill: C.ink });
  return save('gate.png', wrap(W, H, g), W / 2, H / 2);
}

(async () => {
  require('fs').mkdirSync(path.join(__dirname, 'art'), { recursive: true });
  console.log(await estate(), await lifecycle(), await gate());
})();
