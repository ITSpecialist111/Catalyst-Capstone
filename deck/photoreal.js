'use strict';
// Photoreal asset registry for the Catalyst Capstone decks.
// Resolves stable plate / cut-out / film names to files under art/photoreal (read only), takes alt text from
// MANIFEST.md, trims cut-out pose pairs to one shared registration box (so Morph pairs line up), and finds
// film clips (skipped when absent). Nothing here writes into art/photoreal; derived files go to the build cache.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const sharp = require('sharp');

const ROOT = path.join(__dirname, 'art', 'photoreal');
const CACHE = path.join(__dirname, 'node_modules', '.cache', 'deck-build');
fs.mkdirSync(CACHE, { recursive: true });

const used = new Set(); // every asset the build touched, to report unused renders at the end

// ---------------------------------------------------------------- MANIFEST (alt text, intended slides)
let manifest = null;
function loadManifest() {
  if (manifest) return manifest;
  manifest = {};
  const f = path.join(ROOT, 'MANIFEST.md');
  if (!fs.existsSync(f)) return manifest;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    if (!line.startsWith('| [')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    const m = /^\[([^\]]+)\]/.exec(cells[0] || '');
    if (!m || cells.length < 5) continue;
    manifest[m[1]] = { intended: cells[1], recipe: cells[2], alt: cells[4] };
  }
  return manifest;
}
function manifestAlt(rel) {
  const row = loadManifest()[rel.replace(/\\/g, '/')];
  return row ? row.alt : '';
}

// ---------------------------------------------------------------- stills
function findStill(key, suffix) {
  const re = new RegExp('^' + key + '_.*' + suffix + '\\.png$');
  const hit = fs.readdirSync(ROOT).filter((n) => re.test(n)).sort()[0];
  return hit ? path.join(ROOT, hit) : null;
}
// plate('H1') -> { key, file (JPEG derived into the build cache, q92 4:4:4: keeps the deck small), src (original PNG), alt }
// 1920x1080; the stable key prefix means a re-rendered plate drops in unchanged. Pass { png: true } to embed the PNG as is.
async function plate(key, o = {}) {
  const src = findStill(key, o.hires ? '_2160' : '_1080') || findStill(key, '_1080');
  if (!src) throw new Error('photoreal plate not found: ' + key);
  used.add(path.basename(src));
  const base = path.basename(src).replace('_2160', '_1080');
  const alt = o.alt || manifestAlt(base) || manifestAlt(path.basename(src)) || key + ' render';
  let file = src;
  if (!o.png) {
    const st = fs.statSync(src);
    const h = crypto.createHash('sha1').update(src + st.size + Math.round(st.mtimeMs)).digest('hex').slice(0, 10);
    file = path.join(CACHE, `plate-${key}-${h}.jpg`);
    if (!fs.existsSync(file)) {
      let img = sharp(src).removeAlpha();
      if (o.hires) img = img.resize(2400, 1350, { fit: 'inside' });
      await img.jpeg({ quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(file);
    }
  }
  return { key, file, src, alt };
}

// ---------------------------------------------------------------- cut-outs (RGBA, identical 16:9 registration)
// Pose A and pose B share an alt text; the pose is in the file name. Component pairs differ by pose (hardware vs UI).
const CUT_ALT = {
  blister: 'A six-pocket foil blister card of grey capsules.',
  vial: 'A closed, unbranded sample vial with a barcode label.',
  core: 'A clear optical sphere on a graphite base ringed by five removable, teal-indicated modules.',
  gate: 'A closed glass interlock gate in a dark metal frame with an amber lamp.',
  monitor: 'A desktop monitor on a metal stand showing Mission Control on synthetic data.',
  pod: 'A removable machined cassette module with a teal indicator.',
  receipt: 'A rolled paper evidence strip with registration marks beside a fine light guide.',
  kpi: { a: 'A machined white KPI block with a teal indicator.', b: 'A flat glass and metal tile showing the Mission Control node-count KPI.' },
  gatecard: { a: 'A machined keyed block with a steel key and an amber lamp.', b: 'A flat tile showing a pending human approval request card from Mission Control.' },
  orbwidget: { a: 'A glass optical puck standing on a table.', b: 'A flat glass tile showing the Mission Control operating graph.' },
  ticket: { a: 'A machined white ticket block with a teal indicator.', b: 'A flat tile showing a queued site start-up work card from the Mission Control Kanban.' },
};
const union = (u, b) => (u ? { x0: Math.min(u.x0, b.x0), y0: Math.min(u.y0, b.y0), x1: Math.max(u.x1, b.x1), y1: Math.max(u.y1, b.y1) } : b);
async function readRGBA(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}
function alphaBox(img, thr) {
  let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) {
    const row = y * img.w * 4;
    for (let x = 0; x < img.w; x++) {
      if (img.data[row + x * 4 + 3] > thr) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  return { x0, y0, x1, y1 };
}
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const cutCache = {};

// cutout('gate', 'a', { shadow }) -> { file (derived png in the build cache), src (original), w, h (px),
//   obj:{x0,y0,x1,y1} (the object itself inside the derived image), alt }.
// The artist's 16:9 canvases carry floor shading across the whole frame in the _shadow series, so they only sit seamlessly
// when used full-frame. To place an object anywhere, the derived PNG is cropped around the object (union of poses A and B,
// so both poses keep identical registration) and the shadow is feathered to nothing before the crop edge. The object's own
// pixels are never touched. Plain series (shadow:false): the alpha is already clean, it is only cropped.
async function cutout(name, pose, o = {}) {
  const dir = path.join(ROOT, 'cutouts');
  const sfx = o.shadow ? '_shadow' : '';
  const file = (p, s) => path.join(dir, `${name}_${p}${s}.png`);
  if (!fs.existsSync(file(pose, sfx))) throw new Error(`photoreal cut-out not found: ${name}_${pose}${sfx}`);
  const poses = ['a', 'b'].filter((p) => fs.existsSync(file(p, '')));
  const sig = ['a', 'b'].flatMap((p) => ['', '_shadow'].filter((s) => fs.existsSync(file(p, s))).map((s) => { const st = fs.statSync(file(p, s)); return `${p}${s}${st.size}-${Math.round(st.mtimeMs)}`; })).join('|');
  const key = `${name}|${pose}|${sfx}|${sig}|v3`;
  if (!cutCache[key]) {
    let objBox = null, meta = null;
    for (const p of poses) {
      const img = await readRGBA(file(p, ''));
      meta = { w: img.w, h: img.h };
      objBox = union(objBox, alphaBox(img, 150));
    }
    const ow = objBox.x1 - objBox.x0 + 1, oh = objBox.y1 - objBox.y0 + 1;
    let crop, prot;
    if (o.shadow) {
      crop = {
        x0: Math.max(0, Math.round(objBox.x0 - 0.35 * ow)), x1: Math.min(meta.w - 1, Math.round(objBox.x1 + 0.35 * ow)),
        y0: Math.max(0, Math.round(objBox.y0 - 0.06 * oh)), y1: Math.min(meta.h - 1, Math.round(objBox.y1 + 0.32 * oh)),
      };
      const inf = 0.03;
      prot = { x0: objBox.x0 - inf * ow, x1: objBox.x1 + inf * ow, y0: objBox.y0 - inf * oh, y1: objBox.y1 + inf * oh };
    } else {
      const pad = 6;
      crop = { x0: Math.max(0, objBox.x0 - pad), x1: Math.min(meta.w - 1, objBox.x1 + pad), y0: Math.max(0, objBox.y0 - pad), y1: Math.min(meta.h - 1, objBox.y1 + pad) };
    }
    const cw = crop.x1 - crop.x0 + 1, ch = crop.y1 - crop.y0 + 1;
    const hash = crypto.createHash('sha1').update(key + JSON.stringify([crop, objBox])).digest('hex').slice(0, 10);
    const out = path.join(CACHE, `cut-${name}-${pose}${sfx}-${hash}.png`);
    if (!fs.existsSync(out)) {
      const img = await readRGBA(file(pose, sfx));
      const buf = Buffer.alloc(cw * ch * 4);
      for (let y = 0; y < ch; y++) {
        const sy = y + crop.y0;
        for (let x = 0; x < cw; x++) {
          const sx = x + crop.x0, si = (sy * img.w + sx) * 4, di = (y * cw + x) * 4;
          let a = img.data[si + 3];
          if (o.shadow && a > 0) {
            const dxl = prot.x0 - sx, dxr = sx - prot.x1, dyt = prot.y0 - sy, dyb = sy - prot.y1;
            const dx = Math.max(dxl, dxr, 0), dy = Math.max(dyt, dyb, 0);
            if (dx > 0 || dy > 0) {
              const mx = dxl > 0 ? prot.x0 - crop.x0 : prot.x1 < crop.x1 ? crop.x1 - prot.x1 : 1;
              const my = dyt > 0 ? prot.y0 - crop.y0 : prot.y1 < crop.y1 ? crop.y1 - prot.y1 : 1;
              const r = Math.hypot(dx / Math.max(1, mx), dy / Math.max(1, my));
              a = Math.round(a * (1 - smooth(0.3, 1.0, r)));
            }
          }
          buf[di] = img.data[si]; buf[di + 1] = img.data[si + 1]; buf[di + 2] = img.data[si + 2]; buf[di + 3] = a;
        }
      }
      await sharp(buf, { raw: { width: cw, height: ch, channels: 4 } }).png({ compressionLevel: 9 }).toFile(out);
    }
    cutCache[key] = { out, cw, ch, obj: { x0: objBox.x0 - crop.x0, y0: objBox.y0 - crop.y0, x1: objBox.x1 - crop.x0, y1: objBox.y1 - crop.y0 } };
  }
  const c = cutCache[key];
  used.add(path.basename(file(pose, sfx)));
  const base = CUT_ALT[name];
  const alt = o.alt || (base && typeof base === 'object' ? base[pose] : base) || manifestAlt(`cutouts/${name}_${pose}${sfx}.png`) || name;
  return { name, pose, file: c.out, src: file(pose, sfx), w: c.cw, h: c.ch, obj: c.obj, alt };
}
// Placement helper: size a cut-out by its OBJECT box (not the padded frame) and anchor it by the object's bottom
// centre, so pose A and pose B of an object (and the different objects on one slide) can share a floor line.
//   place(cut, { cx, bottom, objH })  or  place(cut, { cx, cy, objW })
function place(cut, p) {
  const ow = cut.obj.x1 - cut.obj.x0 + 1, oh = cut.obj.y1 - cut.obj.y0 + 1;
  const k = p.objH ? p.objH / oh : p.objW / ow; // inches per pixel
  const ocx = (cut.obj.x0 + cut.obj.x1) / 2, ocy = (cut.obj.y0 + cut.obj.y1) / 2;
  const w = cut.w * k, h = cut.h * k;
  const x = p.cx - ocx * k;
  const y = p.bottom !== undefined ? p.bottom - (cut.obj.y1 + 1) * k : p.cy - ocy * k;
  return { x, y, w, h, k };
}

// Mean luminance (0-255) of a region of a plate, given as fractions of the frame. Used to pick legible ink.
async function lumaOf(file, fx0, fy0, fx1, fy1) {
  const meta = await sharp(file).metadata();
  const left = Math.max(0, Math.floor(fx0 * meta.width)), top = Math.max(0, Math.floor(fy0 * meta.height));
  const width = Math.max(1, Math.min(meta.width - left, Math.ceil((fx1 - fx0) * meta.width)));
  const height = Math.max(1, Math.min(meta.height - top, Math.ceil((fy1 - fy0) * meta.height)));
  const st = await sharp(file).extract({ left, top, width, height }).removeAlpha().stats();
  const [r, g, b] = st.channels.map((c) => c.mean);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// ---------------------------------------------------------------- films
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
// film('A1') -> { file, draft } | null. Prefers the final folder (video/) over draft720; null when absent.
function film(prefix) {
  const hits = walk(path.join(ROOT, 'video')).filter((f) => new RegExp('^' + prefix + '_.*\\.mp4$', 'i').test(path.basename(f)));
  if (!hits.length) return null;
  hits.sort((a, b) => (/draft/i.test(a) ? 1 : 0) - (/draft/i.test(b) ? 1 : 0) || a.localeCompare(b));
  used.add(path.basename(hits[0]));
  const rel = path.relative(ROOT, hits[0]).replace(/\\/g, '/');
  return { file: hits[0], draft: /draft/i.test(hits[0]), alt: manifestAlt(rel) };
}
function tool(name, args) {
  try { return execFileSync(name, args, { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch (e) { return null; }
}
function filmInfo(file) {
  const out = tool('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', file]);
  if (!out) return { durMs: 5000, width: 1280, height: 720, fps: '' };
  const j = JSON.parse(out.toString());
  const s = (j.streams || [])[0] || {};
  return { durMs: Math.round(parseFloat((j.format || {}).duration || '5') * 1000), width: s.width || 1280, height: s.height || 720, fps: s.r_frame_rate || '' };
}
// First frame of a film as a 1280x720 PNG data URI (the poster shown before playback and in any viewer that cannot play it).
// null when ffmpeg is unavailable.
function posterOf(file) {
  const st = fs.statSync(file);
  const out = path.join(CACHE, 'poster-' + crypto.createHash('sha1').update(file + st.size + Math.round(st.mtimeMs)).digest('hex').slice(0, 10) + '.png');
  if (!fs.existsSync(out)) {
    const r = tool('ffmpeg', ['-y', '-v', 'error', '-i', file, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos,format=rgb24', out]);
    if (r === null && !fs.existsSync(out)) return null;
  }
  return fs.existsSync(out) ? 'image/png;base64,' + fs.readFileSync(out).toString('base64') : null;
}

// ---------------------------------------------------------------- scrim
// A horizontal graphite-to-clear gradient (a PNG in the build cache) for the left edge of a full-bleed plate, so slide type stays legible
// whatever the render does there. Stops are [position 0-1, opacity 0-1] pairs; the object is decorative.
async function scrim(stops) {
  const st = stops || [[0, 0.78], [0.45, 0.5], [0.8, 0.12], [1, 0]];
  const key = crypto.createHash('sha1').update(JSON.stringify(st)).digest('hex').slice(0, 8);
  const file = path.join(CACHE, `scrim-${key}.png`);
  if (!fs.existsSync(file)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">${st.map(([o, a]) => `<stop offset="${o}" stop-color="#0F1213" stop-opacity="${a}"/>`).join('')}</linearGradient></defs><rect width="1920" height="1080" fill="url(#g)"/></svg>`;
    await sharp(Buffer.from(svg)).png().toFile(file);
  }
  return { file };
}

// ---------------------------------------------------------------- unused-asset report
// Cut-outs are reported per object (both poses, plain and shadow series count as one); drafts are ignored.
function unusedAssets() {
  const fam = (f) => f.replace(/_(a|b)(_shadow)?\.png$/, '');
  const usedFam = new Set([...used].map(fam));
  const all = new Set();
  for (const f of fs.readdirSync(ROOT)) if (/_1080\.png$/.test(f)) all.add(f);
  for (const f of walk(path.join(ROOT, 'cutouts'))) if (/\.png$/.test(f) && !/\.png\.md$/.test(f)) all.add(fam(path.basename(f)));
  for (const f of walk(path.join(ROOT, 'video'))) if (/\.mp4$/.test(f) && !/draft/i.test(f)) all.add(path.basename(f));
  return [...all].filter((f) => !used.has(f) && !usedFam.has(f)).sort();
}

module.exports = { ROOT, CACHE, plate, cutout, place, film, filmInfo, posterOf, lumaOf, manifestAlt, scrim, unusedAssets, tool };
