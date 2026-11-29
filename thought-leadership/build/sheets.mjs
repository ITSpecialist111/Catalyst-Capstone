// Parses the short edition's Markdown (governance-doesnt-copy-short.md) into sheets and renders their blocks for the
// print edition (16:9 PDF sheets) or the web edition. One source holds every word of both.
//
// Source format:
//   front matter        key: value lines between --- fences
//   <!-- sheet: p02 | summary | Executive summary -->    a printed page: id | layout classes | section mark
//   <!-- web: catalyst | build | In the build -->        a section only the web edition shows: id | kind | mark;
//                                                        kinds: build (the Catalyst section), statement (one line,
//                                                        set large between sections)
//   ## Headline                                          the sheet's statement headline
//   <!-- visual -->                                      what follows goes in the sheet's visual column
//   ::: name args ... :::                                directive blocks (not nested): heroes, decision, receipt,
//                                                        cols N, table CLASS, art NAME, figure FILE, timeline,
//                                                        video NAME, shot FILE, repos, bars. A last argument of
//                                                        "print" or "web" keeps the block to that edition.
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { paperDir, inline, statusMarks, escapeHtml, figureSvg, artSvg, FIG_EDITS } from './text.mjs';

export const SOURCE = path.join(paperDir, 'governance-doesnt-copy-short.md');
export const WEB_URL = 'https://lively-mud-05fffaa0f.6.azurestaticapps.net/';

const md = new Marked({ gfm: true });
md.use({
  renderer: {
    image(token) {
      const alt = escapeHtml(token.text);
      return token.href.startsWith('media/graham-hosking-headshot')
        ? `<img class="author-photo" src="${token.href}" alt="${alt}">`
        : `<img src="${token.href}" alt="${alt}">`;
    },
  },
});

// Table titles ("**Table 2. ...**") become captions, and the table that follows takes the matching tbl-N class.
function captionTables(html) {
  let pending = null;
  return html.replace(/<p><strong>Table (\d+)\.|<table>/g, (m, n) => {
    if (n) { pending = n; return `<p class="tcap"><strong>Table ${n}.`; }
    if (pending) { const cls = `tbl-${pending}`; pending = null; return `<table class="${cls}">`; }
    return m;
  });
}
const renderMd = (text) => captionTables(statusMarks(md.parse(text)));

function parseZone(text) {
  const out = [];
  const lines = text.split('\n');
  let buf = [];
  const flush = () => { if (buf.join('').trim()) out.push({ type: 'md', text: buf.join('\n') }); buf = []; };
  for (let i = 0; i < lines.length; i += 1) {
    const m = /^::: (\w+)(?: (.*))?$/.exec(lines[i]);
    if (!m) { buf.push(lines[i]); continue; }
    flush();
    const body = [];
    for (i += 1; i < lines.length && lines[i] !== ':::'; i += 1) body.push(lines[i]);
    if (i >= lines.length) throw new Error(`directive ::: ${m[1]} is not closed`);
    out.push({ type: m[1], arg: (m[2] ?? '').trim(), text: body.join('\n').trim() });
  }
  flush();
  return out;
}

export function load() {
  const text = fs.readFileSync(SOURCE, 'utf8').replace(/\r\n/g, '\n');
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!fm) throw new Error('front matter missing');
  const meta = Object.fromEntries(fm[1].split('\n').filter(Boolean).map((l) => {
    const i = l.indexOf(':');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  }));
  const body = text.slice(fm[0].length);
  const marks = [...body.matchAll(/^<!-- (sheet|web): (.+?) -->$/gm)];
  const sheets = marks.map((m, i) => {
    const chunk = body.slice(m.index + m[0].length, i + 1 < marks.length ? marks[i + 1].index : body.length);
    const parts = m[2].split('|').map((s) => s.trim());
    const web = m[1] === 'web';
    const id = parts[0];
    const layout = web ? ['web', parts[1]] : parts[1].split(/\s+/);
    const mark = parts[2] ?? '';
    const lines = chunk.split('\n');
    const h = lines.findIndex((l) => l.startsWith('## '));
    const headline = h >= 0 ? lines[h].slice(3).trim() : '';
    const rest = (h >= 0 ? lines.slice(h + 1) : lines).join('\n').replace(/<!-- (?!visual -->)[\s\S]*?-->/g, '');
    const [main, visual = ''] = rest.split(/^<!-- visual -->$/m);
    return { id, web, layout, mark, headline, main: parseZone(main), visual: parseZone(visual) };
  });
  return { meta, sheets };
}

const lineItems = (text) => text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).split(' | ').map((s) => s.trim()));
function keyed(text) {
  const keys = {};
  const rest = [];
  for (const l of text.split('\n')) {
    const m = /^(alt|quote|print|web|length): (.*)$/.exec(l);
    if (m) keys[m[1]] = m[2]; else if (l.trim()) rest.push(l);
  }
  return { keys, caption: rest.join(' ') };
}

// Renders one block for 'print' or 'web'.
export function renderBlock(b, target) {
  switch (b.type) {
    case 'md': return renderMd(b.text);
    case 'heroes': {
      const items = lineItems(b.text);
      return `<div class="heroes" style="--n:${b.arg || items.length}">${items.map(([v, l, k]) =>
        `<div class="hero"><div class="hv" data-value="${escapeHtml(v)}">${escapeHtml(v)}</div><div class="hl">${inline(l)}</div><div class="hk">${inline(k)}</div></div>`).join('')}</div>`;
    }
    case 'decision': case 'receipt': return `<div class="${b.type}">${renderMd(b.text)}</div>`;
    case 'cols': return target === 'print' ? `<div class="cols" style="columns:${b.arg}">${renderMd(b.text)}</div>` : `<div class="cols">${renderMd(b.text)}</div>`;
    // Amber marks a person deciding, so a gate column's "No gate" is set apart.
    case 'table': return renderMd(b.text).replace('<table>', `<table class="${b.arg}">`).replace(/<td>No gate<\/td>/g, '<td class="none">No gate</td>');
    case 'art': {
      // On the web every drawing but the cover's opens full size, where its labels can be read on a phone.
      const svg = target === 'web' && b.arg !== 'cover'
        ? `<div class="zoomwrap">${artSvg(b.arg)}<button class="zoom" type="button" aria-label="Enlarge the drawing">Enlarge</button></div>`
        : artSvg(b.arg);
      return `<figure class="art art-${b.arg}">${svg}${b.text ? `<figcaption>${inline(b.text)}</figcaption>` : ''}</figure>`;
    }
    case 'figure': {
      const { keys, caption } = keyed(b.text);
      const src = target === 'print' && FIG_EDITS[b.arg]
        ? `data:image/svg+xml;base64,${Buffer.from(figureSvg(b.arg)).toString('base64')}`
        : `figures/${b.arg}`;
      if (target === 'web') {
        const label = /^Figure \d+/.exec(caption)?.[0] ?? 'the figure';
        // Intrinsic size from the drawing's viewBox, so the page does not jump when the image loads.
        const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(figureSvg(b.arg));
        const dims = vb ? ` width="${vb[1]}" height="${vb[2]}"` : '';
        return `<figure class="fig"><div class="zoomwrap"><img src="${src}" alt="${escapeHtml(keys.alt ?? '')}"${dims} loading="lazy">`
          + `<button class="zoom" type="button" aria-label="Enlarge ${label}">Enlarge</button></div><figcaption>${inline(caption)}</figcaption></figure>`;
      }
      return `<figure class="fig"><img src="${src}" alt="${escapeHtml(keys.alt ?? '')}"><figcaption>${inline(caption)}</figcaption></figure>`;
    }
    case 'bars': {
      // Web only: horizontal bars that grow once in view. Lines: "- label | value as printed | number".
      if (target !== 'web') return '';
      const items = lineItems(b.text).filter((x) => x.length >= 3);
      const max = Math.max(...items.map((x) => Number(x[2])));
      const note = b.text.split('\n').filter((l) => l.trim() && !l.startsWith('- ')).join(' ');
      // Zero-based and to scale: a bar a few pixels long is the point when one value is half a per cent of the other.
      return `<figure class="bars">${items.map(([label, value, n]) => {
        const w = (100 * Number(n)) / max;
        return `<div class="bar"><span class="bl">${inline(label)}</span><span class="track"><i style="--w:${w.toFixed(2)}%"></i></span><span class="bv">${escapeHtml(value)}</span></div>`;
      }).join('')}${note ? `<figcaption>${inline(note)}</figcaption>` : ''}</figure>`;
    }
    case 'timeline': return `<ol class="timeline">${lineItems(b.text).map(([w, t]) => `<li><span class="when">${inline(w)}</span><span class="what">${inline(t)}</span></li>`).join('')}</ol>`;
    case 'video': {
      const { keys, caption } = keyed(b.text);
      const name = b.arg;
      if (target === 'web') {
        return `<figure class="clip-web"><video controls muted playsinline preload="none" poster="media/${name.replace('-clip', '-poster')}.jpg" data-autoplay>`
          + `<source src="media/${name}.mp4" type="video/mp4"><track kind="captions" src="media/${name}.vtt" srclang="en" label="English" default>`
          + `</video><figcaption>${inline(caption)}${keys.web ? ` ${inline(keys.web)}` : ''}</figcaption></figure>`;
      }
      return `<figure class="clip"><a class="still" href="${WEB_URL}#p04"><img src="media/${name.replace('-clip', '-poster')}.jpg" alt="${escapeHtml(keys.alt ?? '')}"><i class="play"></i></a>`
        + `<figcaption><span class="watch">Watch · ${escapeHtml(keys.length ?? '')}</span><span class="quote">${inline(keys.quote ?? '')}</span>${inline(caption)}`
        + `${keys.print ? ` <a href="${WEB_URL}#p04">${inline(keys.print)}</a>` : ''}</figcaption></figure>`;
    }
    case 'shot': {
      const { keys, caption } = keyed(b.text);
      // A PNG's width and height sit at bytes 16 to 23 of its header.
      let dims = '';
      try {
        const head = fs.readFileSync(path.join(paperDir, 'web', 'img', b.arg)).subarray(0, 24);
        if (head.toString('latin1', 12, 16) === 'IHDR') dims = ` width="${head.readUInt32BE(16)}" height="${head.readUInt32BE(20)}"`;
      } catch { /* size unknown: the browser lays it out when it loads */ }
      return `<figure class="shot reveal"><div class="zoomwrap"><img alt="${escapeHtml(keys.alt ?? '')}"${dims} loading="lazy" src="img/${b.arg}">`
        + `<button class="zoom" type="button" aria-label="Enlarge the screenshot">Enlarge</button></div><figcaption>${inline(caption)}</figcaption></figure>`;
    }
    case 'repos':
      return `<div class="repos reveal">${lineItems(b.text).map(([name, url, desc, access]) =>
        `<a class="repo" href="${url}" rel="noopener"><b>${escapeHtml(name)}</b><span>${inline(desc)}</span><em>${escapeHtml(access)}</em></a>`).join('')}</div>`;
    default: throw new Error(`unknown directive ::: ${b.type}`);
  }
}
// A trailing "print" or "web" argument keeps a block to one edition.
function forTarget(b, target) {
  const m = /^(.*?)\s*\b(print|web)$/.exec(b.arg);
  if (!m) return b;
  return m[2] === target ? { ...b, arg: m[1] } : null;
}
export const renderZone = (blocks, target) => blocks.map((b) => forTarget(b, target)).filter(Boolean).map((b) => renderBlock(b, target)).join('');
export const textOf = (s) => inline(s);
