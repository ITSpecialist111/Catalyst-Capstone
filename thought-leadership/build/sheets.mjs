// Parses the short edition's Markdown (governance-doesnt-copy-short.md) into sheets and renders their blocks for the
// print edition (16:9 PDF sheets) or the web edition. One source holds every word of both.
//
// Source format:
//   front matter        key: value lines between --- fences
//   <!-- sheet: p02 | summary | Executive summary -->    a printed page: id | layout classes | section mark
//   <!-- web: catalyst | In the build -->                a section that only the web edition shows
//   ## Headline                                          the sheet's statement headline
//   <!-- visual -->                                      what follows goes in the sheet's visual column
//   ::: name args ... :::                                directive blocks (not nested): heroes, decision, receipt,
//                                                        cols N, table CLASS, art NAME, figure FILE, timeline,
//                                                        video NAME, shot FILE, repos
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
    const layout = web ? ['web'] : parts[1].split(/\s+/);
    const mark = web ? parts[1] : parts[2] ?? '';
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
    case 'table': return renderMd(b.text).replace('<table>', `<table class="${b.arg}">`);
    case 'art': return `<figure class="art art-${b.arg}">${artSvg(b.arg)}${b.text ? `<figcaption>${inline(b.text)}</figcaption>` : ''}</figure>`;
    case 'figure': {
      const { keys, caption } = keyed(b.text);
      const src = target === 'print' && FIG_EDITS[b.arg]
        ? `data:image/svg+xml;base64,${Buffer.from(figureSvg(b.arg)).toString('base64')}`
        : `figures/${b.arg}`;
      const lazy = target === 'web' ? ' loading="lazy"' : '';
      return `<figure class="fig"><img src="${src}" alt="${escapeHtml(keys.alt ?? '')}"${lazy}><figcaption>${inline(caption)}</figcaption></figure>`;
    }
    case 'timeline': return `<ol class="timeline">${lineItems(b.text).map(([w, t]) => `<li><span class="when">${inline(w)}</span><span class="what">${inline(t)}</span></li>`).join('')}</ol>`;
    case 'video': {
      const { keys, caption } = keyed(b.text);
      const name = b.arg;
      if (target === 'web') {
        return `<figure class="clip-web"><video controls muted playsinline preload="metadata" poster="media/${name.replace('-clip', '-poster')}.jpg" data-autoplay>`
          + `<source src="media/${name}.mp4" type="video/mp4"><track kind="captions" src="media/${name}.vtt" srclang="en" label="English" default>`
          + `</video><figcaption>${inline(caption)}${keys.web ? ` ${inline(keys.web)}` : ''}</figcaption></figure>`;
      }
      return `<figure class="clip"><a class="still" href="${WEB_URL}#p04"><img src="media/${name.replace('-clip', '-poster')}.jpg" alt="${escapeHtml(keys.alt ?? '')}"><i class="play"></i></a>`
        + `<figcaption><span class="watch">Watch · ${escapeHtml(keys.length ?? '')}</span><span class="quote">${inline(keys.quote ?? '')}</span>${inline(caption)}`
        + `${keys.print ? ` <a href="${WEB_URL}#p04">${inline(keys.print)}</a>` : ''}</figcaption></figure>`;
    }
    case 'shot': {
      const { keys, caption } = keyed(b.text);
      return `<figure class="shot reveal"><img alt="${escapeHtml(keys.alt ?? '')}" loading="lazy" src="img/${b.arg}"><figcaption>${inline(caption)}</figcaption></figure>`;
    }
    case 'repos':
      return `<div class="repos reveal">${lineItems(b.text).map(([name, url, desc, access]) =>
        `<a class="repo" href="${url}" rel="noopener"><b>${escapeHtml(name)}</b><span>${inline(desc)}</span><em>${escapeHtml(access)}</em></a>`).join('')}</div>`;
    default: throw new Error(`unknown directive ::: ${b.type}`);
  }
}
export const renderZone = (blocks, target) => blocks.map((b) => renderBlock(b, target)).join('');
export const textOf = (s) => inline(s);
