#!/usr/bin/env node
// Builds the 15-page edition of the white paper: one 16:9 sheet per page, printed to PDF by Microsoft Edge.
//   node build-short.mjs
// Source: ../governance-doesnt-copy-short.md (see sheets.mjs for its format). Output: ../governance-doesnt-copy-short.pdf
// and out/governance-doesnt-copy-short.html. Blocks marked "fit" are scaled down, never below 80%, if their text
// would overflow the sheet; the build reports every block it scaled.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { load, renderZone, textOf } from './sheets.mjs';
import { here, paperDir, tagEvidence, escapeHtml } from './text.mjs';

const OUT_HTML = path.join(here, 'out', 'governance-doesnt-copy-short.html');
const OUT_PDF = path.join(paperDir, 'governance-doesnt-copy-short.pdf');
const CSS = fs.readFileSync(path.join(here, 'sheet.css'), 'utf8').replace(/^\uFEFF/, '');

// Diagonal hatching for the sheet's binding strip, as on a drawing sheet.
const HATCH = '<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="0 0 11 520"><g stroke="#C7D3DE" stroke-width="0.55">'
  + Array.from({ length: 132 }, (_, i) => `<line x1="0" y1="${-11 + 4 * i}" x2="11" y2="${4 * i}"/>`).join('') + '</g></svg>';
const pad = (n) => String(n).padStart(2, '0');

function chrome(sheet, n, total, meta) {
  return '<div class="frame"></div>'
    + `<div class="hatch">${HATCH}</div><i class="tick t"></i><i class="tick b"></i><i class="tick r"></i><i class="corner tl"></i><i class="corner tr"></i>`
    + (sheet.mark ? `<div class="sectionmark">${escapeHtml(sheet.mark)}</div>` : '')
    + `<div class="titleblock"><div>Title<b>${escapeHtml(meta.running_title)}</b></div><div>Author<b>${escapeHtml(meta.author_short)}</b></div>`
    + `<div>Rev<b>${escapeHtml(meta.version)}</b></div><div>Date<b>${escapeHtml(meta.date)}</b></div><div class="pg">Page<b>${pad(n)} / ${pad(total)}</b></div></div>`;
}

function sheetHtml(sheet, n, total, meta) {
  const cls = `sheet ${sheet.layout.join(' ')}`;
  if (sheet.layout.includes('cover')) {
    const note = renderZone(sheet.main, 'print').replace(/<p>/g, '<p class="note">');
    return `<section class="${cls}" id="${sheet.id}">${chrome(sheet, n, total, meta)}<div class="body"><div class="cover-text">`
      + `<div class="kicker">${escapeHtml(meta.kicker)}</div><h1>${escapeHtml(meta.title)}</h1><p class="subtitle">${escapeHtml(meta.subtitle)}</p>`
      + `<p class="byline"><strong>${escapeHtml(meta.author)}</strong> · ${escapeHtml(meta.affiliation)}</p>`
      + `<div style="margin-top:22pt"><p class="thesis">${escapeHtml(meta.thesis)}</p></div>${note}</div>`
      + `<div class="visual">${renderZone(sheet.visual, 'print')}</div></div></section>`;
  }
  const head = `<header><div class="kicker">${escapeHtml(sheet.mark)}</div><h2 class="headline">${textOf(sheet.headline)}</h2></header>`;
  const body = sheet.layout.includes('flow')
    ? `<div class="body fit">${renderZone(sheet.main, 'print')}</div>`
    : `<div class="body"><div class="prose fit">${renderZone(sheet.main, 'print')}</div>`
      + `<div class="visual${sheet.layout.includes('summary') ? ' side' : ''} fit">${renderZone(sheet.visual, 'print')}</div></div>`;
  return `<section class="${cls}" id="${sheet.id}">${chrome(sheet, n, total, meta)}${head}${body}</section>`;
}

export function buildHtml() {
  const { meta, sheets } = load();
  const printed = sheets.filter((s) => !s.web);
  const body = printed.map((s, i) => sheetHtml(s, i + 1, printed.length, meta)).join('\n');
  return { pages: printed.length, html: `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Governance Doesn't Copy: ${printed.length}-page edition</title>`
    + `<base href="${pathToFileURL(paperDir + path.sep).href}"><style>${CSS}</style></head><body>${tagEvidence(body)}</body></html>` };
}

async function main() {
  const { pages, html } = buildHtml();
  fs.mkdirSync(path.dirname(OUT_HTML), { recursive: true });
  fs.writeFileSync(OUT_HTML, html);
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.emulateMedia({ media: 'print' });
    await page.goto(pathToFileURL(OUT_HTML).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => Promise.all(Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; })))));
    const broken = await page.evaluate(() => Array.from(document.images).filter((img) => !img.naturalWidth).map((img) => img.src.slice(0, 80)));
    if (broken.length) throw new Error(`images failed to load: ${broken.join(', ')}`);
    const scaled = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('.fit')) {
        const over = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
        let zoom = 1;
        while (over() && zoom > 0.8) { zoom = Math.round((zoom - 0.01) * 100) / 100; el.style.zoom = String(zoom); }
        if (zoom < 1 || over()) out.push({ sheet: el.closest('section').id, block: el.className, zoom, overflows: over() });
      }
      return out;
    });
    for (const s of scaled) console.log(`fit: ${s.sheet} ${s.block} at ${Math.round(s.zoom * 100)}%${s.overflows ? ' STILL OVERFLOWS' : ''}`);
    if (scaled.some((s) => s.overflows)) process.exitCode = 1;
    await page.pdf({ path: OUT_PDF, width: '13.333in', height: '7.5in', printBackground: true, preferCSSPageSize: true });
  } finally {
    await browser.close();
  }
  console.log(`PDF  -> ${path.relative(process.cwd(), OUT_PDF)} (${pages} sheets)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(here, 'build-short.mjs')) await main();
