#!/usr/bin/env node
// Builds the web edition of the 15-page paper into ../web/dist: one scrolling page whose sections reveal and animate as
// they come into view, with both PDFs to download, the Catalyst section and the Dragon's Den excerpt.
//   node build-web.mjs            (run build-short.mjs first so the PDF is current)
// Deploy: see ../web/README.md. Only readers signed in with a Microsoft work account, or invited, can open it: the
// sign-in rules are in ../web/staticwebapp.config.json and the gate in ../web/api.
//
// Beyond the 15-page edition's sheets, the web edition adds a chapter strip in the hero, the current section's name in
// the top bar, an opener where each numbered section starts, the statement sections in the source (<!-- web: ... |
// statement -->), figures and drawings that open full size, and tables as cards that stack on a phone. Every word comes
// from the source.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { load, renderZone, textOf } from './sheets.mjs';
import { paperDir, tagEvidence, escapeHtml, figureSvg } from './text.mjs';

const WEB = path.join(paperDir, 'web');
const DIST = path.join(WEB, 'dist');
const STATIC = ['site.css', 'site.js', 'js.js', 'favicon.svg', 'staticwebapp.config.json', 'robots.txt', 'denied.html'];
const MEDIA = ['dragons-den-clip.mp4', 'dragons-den-clip.vtt', 'dragons-den-poster.jpg', 'graham-hosking-headshot-192.jpg'];
const PDFS = ['governance-doesnt-copy-short.pdf', 'governance-doesnt-copy.pdf'];
const SHORT_PDF = 'governance-doesnt-copy-short.pdf';
const WIDE = new Set(['art', 'figure']);
const strip = (html) => html.replace(/<[^>]+>/g, '');
// Text taken from rendered HTML still holds its entities; decode them before escaping it again for an attribute.
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decode = (s) => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(amp|lt|gt|quot|apos|nbsp));/gi,
  (m, d, h, n) => (d ? String.fromCodePoint(Number(d)) : h ? String.fromCodePoint(parseInt(h, 16)) : NAMED[n.toLowerCase()]));
const plain = (html) => decode(strip(html));
// "1 · The business case" -> { num: '1', name: 'The business case' }
const splitMark = (mark) => { const m = /^(\d+) · (.+)$/.exec(mark); return m ? { num: m[1], name: m[2] } : { num: '', name: mark }; };

// On a section's first page its number and name replace the kicker, with a construction line that draws itself once.
function pageHead(s, first) {
  const { num, name } = splitMark(s.mark);
  const mark = first && num
    ? `<div class="opener"><span class="num" aria-hidden="true">${num.padStart(2, '0')}</span><span class="name">${escapeHtml(name)}</span><i class="rule"></i></div>`
    : `<p class="kicker">${escapeHtml(s.mark)}</p>`;
  return `<div class="page-head reveal">${mark}<h2>${textOf(s.headline)}</h2></div>`;
}

function section(s, first) {
  const data = s.mark ? ` data-mark="${escapeHtml(s.mark)}"` : '';
  if (s.layout.includes('statement')) {
    return `<section class="statement" id="${s.id}"><blockquote class="reveal">${renderZone(s.main, 'web')}</blockquote></section>`;
  }
  if (s.layout.includes('build')) {
    const lede = renderZone(s.main.filter((b) => b.type === 'md'), 'web').replace(/<p>/g, '<p class="lede">');
    const rest = renderZone(s.main.filter((b) => b.type !== 'md'), 'web');
    return `<section class="catalyst" id="${s.id}"${data}><div class="reveal"><p class="kicker">${escapeHtml(s.mark)}</p><h2>${textOf(s.headline)}</h2>${lede}</div>${rest}</section>`;
  }
  const cls = `page ${s.layout.map((l) => `l-${l}`).join(' ')}`;
  const head = pageHead(s, first);
  if (s.layout.includes('sources')) return `<section class="${cls}" id="${s.id}"${data}>${head}<div class="reveal">${renderZone(s.main, 'web')}</div></section>`;
  if (s.layout.includes('flow')) return `<section class="${cls}" id="${s.id}"${data}>${head}<div class="page-body flow reveal anim">${renderZone(s.main, 'web')}</div></section>`;
  // Drawings and figures get the full width under the headline, where their labels can be read; prose and the smaller
  // blocks follow in two columns, or one when nothing sits beside the prose.
  const wide = s.visual.filter((b) => WIDE.has(b.type));
  const side = renderZone(s.visual.filter((b) => !WIDE.has(b.type)), 'web');
  const band = wide.length ? `<div class="band reveal anim">${renderZone(wide, 'web')}</div>` : '';
  return `<section class="${cls}" id="${s.id}"${data}>${head}${band}<div class="page-body${side ? '' : ' solo'}"><div class="prose reveal">${renderZone(s.main, 'web')}</div>`
    + `${side ? `<div class="visual reveal anim">${side}</div>` : ''}</div></section>`;
}

// Each code in an evidence tag links to its entry in the sources, with the entry as its tooltip.
function linkEvidence(html) {
  const entries = new Map();
  const withIds = html.replace(/<li><span class="tag">\[([ERLS]\d+)\]<\/span>([\s\S]*?)<\/li>/g, (m, code, rest) => {
    entries.set(code, plain(rest).replace(/\s+/g, ' ').trim());
    return `<li id="ref-${code}"><span class="tag">[${code}]</span>${rest}</li>`;
  });
  return withIds.replace(/<span class="tag">\[([^\]]+)\]<\/span>/g, (m, codes, offset, all) => {
    if (all.slice(Math.max(0, offset - 30), offset).includes('<li id="ref-')) return m;
    // A link cannot sit inside another link (the repository cards are links).
    if (all.lastIndexOf('<a ', offset) > all.lastIndexOf('</a>', offset)) return m;
    const linked = codes.split(/,\s*/).map((c) => (entries.has(c)
      ? `<a href="#ref-${c}" title="${escapeHtml(`${c}: ${entries.get(c)}`)}">${c}</a>` : c)).join(', ');
    return `<span class="tag">[${linked}]</span>`;
  });
}

// Every cell carries its column heading, so a table can stack into one card per row on a phone; each table and its
// title sit in a card.
function tableCards(html) {
  const labelled = html.replace(/<table([^>]*)>([\s\S]*?)<\/table>/g, (m, attrs, inner) => {
    const heads = [...inner.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((x) => plain(x[1]).trim());
    const body = inner.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, cells) => {
      let i = 0;
      return `<tr>${cells.replace(/<td([^>]*)>([\s\S]*?)<\/td>/g, (t, a, content) => `<td${a} data-label="${escapeHtml(heads[i++] ?? '')}"><span class="cell">${content}</span></td>`)}</tr>`;
    });
    // A first column of row numbers joins the second as the row's title when the table stacks.
    const cls = heads[0] === '#' ? (/class="/.test(attrs) ? attrs.replace(/class="([^"]*)"/, 'class="$1 numbered"') : `${attrs} class="numbered"`) : attrs;
    return `<table${cls}>${body}</table>`;
  });
  return labelled.replace(/(<p class="tcap">[\s\S]*?<\/p>\s*)?(<table[\s\S]*?<\/table>)/g,
    (m, cap, table) => `<div class="table-card">${cap ?? ''}<div class="table-scroll">${table}</div></div>`);
}

function page(meta, sheets) {
  const cover = sheets.find((s) => s.layout.includes('cover'));
  const body = sheets.filter((s) => s !== cover);
  const printedCount = sheets.filter((s) => !s.web).length;
  const rail = body.filter((s) => !s.web).map((s) => {
    const title = escapeHtml(plain(textOf(s.headline)));
    return `<a href="#${s.id}" title="${title}" aria-label="Page ${Number(s.id.slice(1))}: ${title}">${Number(s.id.slice(1))}</a>`;
  }).join('');
  // The chapter strip: the executive summary and each numbered section, at its first page.
  const firsts = [];
  for (const s of body.filter((x) => !x.web && !x.layout.includes('sources'))) if (!firsts.some((f) => f.mark === s.mark)) firsts.push(s);
  const chapters = firsts.map((s) => {
    const { num, name } = splitMark(s.mark);
    return `<a href="#${s.id}">${num ? `<b>${num}</b>` : ''}<span>${escapeHtml(name)}</span></a>`;
  }).join('') + '<a class="build" href="#catalyst"><span>In the build</span></a>'
    + `<a class="pdf" href="${SHORT_PDF}" download><b>PDF</b><span>${printedCount} pages</span></a>`;
  const seen = new Set();
  const sections = body.map((s) => {
    const first = !s.web && /^\d+ · /.test(s.mark) && !seen.has(s.mark);
    seen.add(s.mark);
    return section(s, first);
  }).join('');
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer">'
    + `<title>${escapeHtml(meta.title)} · ${escapeHtml(meta.author)}</title><link rel="icon" href="favicon.svg" type="image/svg+xml"><script src="js.js"></script><link rel="stylesheet" href="site.css"></head><body>`
    + '<a class="skip" href="#p02">Skip to the paper</a>'
    + `<header class="topbar"><a class="brand" href="#top">${escapeHtml(meta.title)}<span>${escapeHtml(meta.author)}</span></a>`
    // The section being read, which also leads back to the chapter strip (on a phone it stands in for the title).
    + '<a class="now" href="#contents"><span class="vh">Contents. Now reading: </span><span class="now-t"></span></a><span class="spacer"></span>'
    + `<a class="btn hide-sm" href="#catalyst">Catalyst</a><a class="btn" href="${SHORT_PDF}" download>PDF</a><i class="progress"></i></header><main>`
    + `<section class="cover-hero" id="top">${['tl', 'tr', 'bl', 'br'].map((c) => `<i class="mark ${c}" aria-hidden="true"></i>`).join('')}`
    + `<div class="cover-text"><p class="kicker">${escapeHtml(meta.kicker)}</p><h1>${escapeHtml(meta.title)}</h1>`
    + `<p class="subtitle">${escapeHtml(meta.subtitle)}</p><p class="byline"><img class="avatar" src="media/graham-hosking-headshot-192.jpg" alt="" width="48" height="48">`
    + `<span><strong>${escapeHtml(meta.author)}</strong><br>${escapeHtml(meta.affiliation)}</span></p><p class="thesis">${escapeHtml(meta.thesis)}</p>`
    + `<p class="actions"><a class="btn primary" href="#p02">Read the paper</a><a class="btn" href="${SHORT_PDF}" download>Download the PDF, ${printedCount} pages</a>`
    + `<a class="btn" href="governance-doesnt-copy.pdf" download>Full edition, 33 pages</a></p><p class="note">${textOf(meta.web_note)}</p></div>`
    // The chapter strip comes before the large drawing in the source, so a page painted before the drawing has
    // arrived already has its strip and nothing moves when the rest loads; the stylesheet places both.
    + `<nav class="chapters" id="contents" aria-label="Contents">${chapters}</nav>`
    // The cover drawing has its own intro (site.js), so it stays out of the general reveal.
    + `<div class="cover-art">${renderZone(cover.visual, 'web')}</div></section>`
    + sections
    // The Close button calls close() itself: the site's content security policy allows no form submissions.
    + '<dialog class="lightbox" aria-label="Enlarged figure"><button class="close" type="button">Close</button><div class="pan in"></div><p class="cap"></p></dialog>'
    // The rail is fixed to the side of the screen, so it comes after the paper for keyboard and screen-reader users.
    + `</main><nav class="rail" aria-label="Pages">${rail}</nav><footer><span>Version ${escapeHtml(meta.version)} · ${escapeHtml(meta.kicker.split(' · ').pop())} · ${escapeHtml(meta.kicker.split(' · ')[0])}</span><span>·</span>`
    + `<a href="${SHORT_PDF}" download>PDF, ${printedCount} pages</a><a href="governance-doesnt-copy.pdf" download>Full edition, 33 pages</a><span>·</span>`
    + `<span>${textOf(meta.web_footer)}</span></footer><script src="site.js"></script></body></html>`;
}

function main() {
  const { meta, sheets } = load();
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, 'figures'), { recursive: true });
  fs.mkdirSync(path.join(DIST, 'media'), { recursive: true });
  for (const f of STATIC) fs.copyFileSync(path.join(WEB, f), path.join(DIST, f));
  fs.cpSync(path.join(WEB, 'img'), path.join(DIST, 'img'), { recursive: true });
  for (const f of MEDIA) fs.copyFileSync(path.join(paperDir, 'media', f), path.join(DIST, 'media', f));
  for (const f of PDFS) fs.copyFileSync(path.join(paperDir, f), path.join(DIST, f));
  const figures = new Set(sheets.flatMap((s) => [...s.main, ...s.visual]).filter((b) => b.type === 'figure').map((b) => b.arg.split(' ')[0]));
  for (const f of figures) fs.writeFileSync(path.join(DIST, 'figures', f), figureSvg(f));
  // The web shows the headshot at 48 to 96 px, so it uses a 192 px copy; the PDF keeps the full-size photo.
  const html = linkEvidence(tagEvidence(tableCards(page(meta, sheets)))).replaceAll('media/graham-hosking-headshot.jpg', 'media/graham-hosking-headshot-192.jpg');
  fs.writeFileSync(path.join(DIST, 'index.html'), html);
  let commit = 'unknown';
  try {
    commit = execSync('git rev-parse --short HEAD', { cwd: paperDir }).toString().trim();
    if (execSync('git status --porcelain -- .', { cwd: paperDir }).toString().trim()) commit += '+changes';
  } catch { /* not a git checkout */ }
  fs.writeFileSync(path.join(DIST, 'version.json'), `${JSON.stringify({ edition: 'web', version: meta.version, commit, built: new Date().toISOString() }, null, 2)}\n`);
  const size = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
  console.log(`web  -> ${path.relative(process.cwd(), DIST)} (${(size(DIST) / 1048576).toFixed(1)} MB, commit ${commit})`);
}

main();
