#!/usr/bin/env node
// Builds the web edition of the 15-page paper into ../web/dist: one scrolling page whose sections reveal and animate as
// they come into view, with both PDFs to download, the Catalyst section and the Dragon's Den excerpt.
//   node build-web.mjs            (run build-short.mjs first so the PDF is current)
// Deploy: see ../web/README.md. The site is for invited reviewers only (staticwebapp.config.json).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { load, renderZone, textOf } from './sheets.mjs';
import { here, paperDir, tagEvidence, escapeHtml, figureSvg } from './text.mjs';

const WEB = path.join(paperDir, 'web');
const DIST = path.join(WEB, 'dist');
const STATIC = ['site.css', 'site.js', 'staticwebapp.config.json', 'robots.txt', 'denied.html'];
const MEDIA = ['dragons-den-clip.mp4', 'dragons-den-clip.vtt', 'dragons-den-poster.jpg', 'graham-hosking-headshot.jpg'];
const PDFS = ['governance-doesnt-copy-short.pdf', 'governance-doesnt-copy.pdf'];
const strip = (html) => html.replace(/<[^>]+>/g, '');

function section(s) {
  const head = `<div class="page-head reveal"><p class="kicker">${escapeHtml(s.mark)}</p><h2>${textOf(s.headline)}</h2></div>`;
  if (s.web) {
    const lede = renderZone(s.main.filter((b) => b.type === 'md'), 'web').replace(/<p>/g, '<p class="lede">');
    const rest = renderZone(s.main.filter((b) => b.type !== 'md'), 'web');
    return `<section class="catalyst" id="${s.id}"><div class="reveal"><p class="kicker">${escapeHtml(s.mark)}</p><h2>${textOf(s.headline)}</h2>${lede}</div>${rest}</section>`;
  }
  if (s.layout.includes('sources')) return `<section class="page sources" id="${s.id}">${head}<div class="reveal">${renderZone(s.main, 'web')}</div></section>`;
  if (s.layout.includes('flow')) return `<section class="page" id="${s.id}">${head}<div class="page-body flow reveal anim">${renderZone(s.main, 'web')}</div></section>`;
  return `<section class="page" id="${s.id}">${head}<div class="page-body"><div class="prose reveal">${renderZone(s.main, 'web')}</div>`
    + `<div class="visual reveal anim">${renderZone(s.visual, 'web')}</div></div></section>`;
}

function page(meta, sheets) {
  const cover = sheets.find((s) => s.layout.includes('cover'));
  const body = sheets.filter((s) => s !== cover);
  const printed = sheets.filter((s) => !s.web).length;
  const rail = body.filter((s) => !s.web).map((s) => `<a href="#${s.id}" title="${escapeHtml(strip(textOf(s.headline)))}">${Number(s.id.slice(1))}</a>`).join('');
  const short = `governance-doesnt-copy-short.pdf`;
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer">'
    + `<title>${escapeHtml(meta.title)} · ${escapeHtml(meta.author)}</title><link rel="stylesheet" href="site.css"></head><body>`
    + `<header class="topbar"><a class="brand" href="#top">${escapeHtml(meta.title)}<span>${escapeHtml(meta.author)}</span></a><span class="spacer"></span>`
    + `<a class="btn hide-sm" href="#catalyst">Catalyst</a><a class="btn" href="${short}" download>PDF</a><i class="progress"></i></header>`
    + `<nav class="rail" aria-label="Pages">${rail}</nav><main>`
    + `<section class="cover-hero anim" id="top"><div><p class="kicker">${escapeHtml(meta.kicker)}</p><h1>${escapeHtml(meta.title)}</h1>`
    + `<p class="subtitle">${escapeHtml(meta.subtitle)}</p><p class="byline"><img class="avatar" src="media/graham-hosking-headshot.jpg" alt="">`
    + `<span><strong>${escapeHtml(meta.author)}</strong><br>${escapeHtml(meta.affiliation)}</span></p><p class="thesis">${escapeHtml(meta.thesis)}</p>`
    + `<p class="actions"><a class="btn primary" href="#p02">Read the paper</a><a class="btn" href="${short}" download>Download the PDF, ${printed} pages</a>`
    + `<a class="btn" href="governance-doesnt-copy.pdf" download>Full edition, 33 pages</a></p><p class="note">${textOf(meta.web_note)}</p></div>`
    + `<div>${renderZone(cover.visual, 'web')}</div></section>`
    + body.map(section).join('')
    + `</main><footer><span>Version ${escapeHtml(meta.version)} · ${escapeHtml(meta.kicker.split(' · ').pop())} · ${escapeHtml(meta.kicker.split(' · ')[0])}</span><span>·</span>`
    + `<a href="${short}" download>PDF, ${printed} pages</a><a href="governance-doesnt-copy.pdf" download>Full edition, 33 pages</a><span>·</span>`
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
  const figures = new Set(sheets.flatMap((s) => [...s.main, ...s.visual]).filter((b) => b.type === 'figure').map((b) => b.arg));
  for (const f of figures) fs.writeFileSync(path.join(DIST, 'figures', f), figureSvg(f));
  fs.writeFileSync(path.join(DIST, 'index.html'), tagEvidence(page(meta, sheets)));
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
