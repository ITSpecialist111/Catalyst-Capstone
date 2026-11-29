#!/usr/bin/env node
// Builds the white paper's PDF (HTML printed by Microsoft Edge) and DOCX (docx-js) from its Markdown source.
//   npm ci && node build.mjs            both
//   node build.mjs --pdf | --docx       one of them
// The repository is private, so links to repository paths are printed as plain text; web links stay live.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';

const here = path.dirname(fileURLToPath(import.meta.url));
const paperDir = path.resolve(here, '..');
const SOURCE = path.join(paperDir, 'governance-doesnt-copy.md');
const OUT_PDF = path.join(paperDir, 'governance-doesnt-copy.pdf');
const OUT_DOCX = path.join(paperDir, 'governance-doesnt-copy.docx');
const OUT_HTML = path.join(here, 'out', 'governance-doesnt-copy.html');
const FOOTER_TEXT = "Governance Doesn't Copy · Graham Hosking · Version 1.0";

const args = process.argv.slice(2);
const wantPdf = !args.includes('--docx') || args.includes('--pdf');
const wantDocx = !args.includes('--pdf') || args.includes('--docx');

const markdown = fs.readFileSync(SOURCE, 'utf8');
const isExternal = (href) => /^(https?:|mailto:)/i.test(href || '');
const slug = (text) => text.toLowerCase().replace(/[`*_]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const startsNewPage = (text) => /^(1\.\s|References|Appendix )/.test(text);
// The first of these H2s ends the title block: H2s before it render as the subtitle, and the contents list starts at it.
const FRONT = new Set(['Executive summary', 'Abstract']);
const decode = (s) => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// Typographic quotes for prose. A double quote opens when it follows a space or an opening bracket and precedes a non-space;
// otherwise it closes, so a quote that starts a token after bold text still closes correctly.
function smartQuotes(text) {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const prev = i === 0 ? '' : text[i - 1];
    const next = text[i + 1] ?? '';
    if (ch === '"') out += (prev === '' || /[\s([{\u2014\u2013-]/.test(prev)) && next && !/\s/.test(next) ? '\u201C' : '\u201D';
    else if (ch === "'") out += (prev === '' || /[\s([{]/.test(prev)) && /[A-Za-z]/.test(next) && !/^'(s|t|re|ll|ve|d|m)\b/.test(text.slice(i)) ? '\u2018' : '\u2019';
    else out += ch;
  }
  return out;
}

function lex() {
  const marked = new Marked({ gfm: true });
  const tokens = marked.lexer(markdown);
  marked.walkTokens(tokens, (token) => {
    if ((token.type === 'text' || token.type === 'escape') && !token.tokens) token.text = smartQuotes(decode(token.text));
  });
  return tokens;
}

function sectionTitles(tokens) {
  const titles = [];
  let afterFrontMatter = false;
  for (const token of tokens) {
    if (token.type !== 'heading' || token.depth !== 2) continue;
    if (FRONT.has(token.text)) afterFrontMatter = true;
    if (afterFrontMatter) titles.push(token.text.replace(/[`*]/g, ''));
  }
  return titles;
}

// ---------- Theme ----------

// "Blueprint": ink, cyan and amber are the Catalyst deck's colours. Amber is kept for the places where a person
// decides, as the human gate is drawn in the architecture figure. Display type is Bahnschrift (DIN), prose is Constantia.
const T = {
  ink: '0A1A33', panel: '12305A', cyan: '5CC8E8', cyanInk: '0A6F96', soft: '9FDDF2', amber: 'F5B942', amberInk: '8A5A00',
  amberWash: 'FDF6E6', text: '1C2533', muted: '5A6878', rule: 'D3DEE6', code: 'F3F7FA',
};
const FONT = { display: 'Bahnschrift', body: 'Constantia', mono: 'Cascadia Mono' };
const DECISION_LEAD = 'The decision I ask';
// PDF typesetting only, tuned to the current pagination: each figure listed here is set after the next N blocks,
// as a float would be, so the text fills the page instead of leaving a gap. The Markdown and the DOCX keep every
// figure where the text introduces it. Re-check the page gaps after any edit to the text.
const PDF_FLOAT = { 'fig5-21-november-review.svg': 3, 'fig2-four-layers.svg': 2, 'fig4-rollout-copies.svg': 2 };
const markNumber = (html) => html.replace(/^(\d+\.|Appendix [A-Z]\.)(\s)/, '<span class="secno">$1</span>$2');
const TAG = /\[(?:[ERLS]\d+)(?:,\s*[ERLS]\d+)*\]/g;
const isTableTitle = (token) => token.tokens?.[0]?.type === 'strong' && /^Table [A-Z]?\d+[a-z]?\./.test(token.tokens[0].text);

// ---------- HTML and PDF ----------

const CSS = `
@page { size: A4; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: ${FONT.body}, Cambria, Georgia, serif; font-size: 9.8pt; line-height: 1.45; color: #${T.text}; margin: 0; font-variant-numeric: lining-nums; }
h1, h2, h3, h4, table, .cover, .contents, .tag, .caption, .tcap { font-family: ${FONT.display}, 'Segoe UI', Arial, sans-serif; }
h2 { position: relative; font-size: 15.5pt; font-weight: 600; line-height: 1.2; color: #${T.ink}; margin: 20pt 0 7pt; padding-top: 5pt; border-top: 1.6pt solid #${T.ink}; break-after: avoid; }
h2::before { content: ''; position: absolute; left: 0; top: -1.6pt; width: 44pt; height: 1.6pt; background: #${T.cyan}; }
h2.new-page { break-before: page; margin-top: 0; }
h3 { font-size: 11.2pt; font-weight: 600; color: #${T.ink}; margin: 13pt 0 4pt; break-after: avoid; }
h3::before { content: ''; display: inline-block; width: 4.5pt; height: 4.5pt; margin: 0 6pt 1.8pt 0; background: #${T.cyan}; vertical-align: middle; }
.secno { color: #${T.cyanInk}; }
p { margin: 0 0 7pt; orphans: 3; widows: 3; }
strong { color: #${T.ink}; }
ul, ol { margin: 0 0 8pt 15pt; padding: 0; }
li { margin: 0 0 3pt; }
li::marker { color: #${T.cyanInk}; }
ol > li::marker { font-family: ${FONT.display}, sans-serif; font-weight: 600; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 11pt; font-size: 7.9pt; line-height: 1.32; border-top: 1.4pt solid #${T.ink}; border-bottom: 1pt solid #${T.ink}; }
th, td { border: 0; border-bottom: 0.5pt solid #${T.rule}; padding: 3pt 4pt; vertical-align: top; text-align: left; }
th { color: #${T.ink}; font-weight: 600; border-bottom: 0.8pt solid #${T.ink}; }
td strong { font-weight: 600; }
tr { break-inside: avoid; }
td:empty { width: 42%; }
table.register td:first-child { color: #${T.cyanInk}; font-weight: 600; white-space: nowrap; }
table.register td:last-child { color: #${T.panel}; }
p:has(+ table), p:has(+ figure), p:has(+ pre) { break-after: avoid; }
code { font-family: '${FONT.mono}', Consolas, monospace; font-size: 0.88em; background: #${T.code}; padding: 0 1.5pt; border-radius: 1.5pt; overflow-wrap: anywhere; }
pre { background: #${T.code}; border-left: 2pt solid #${T.cyan}; padding: 6pt 9pt; font-size: 7.6pt; line-height: 1.35; white-space: pre-wrap; break-inside: avoid; }
pre code { background: none; padding: 0; font-size: 1em; }
figure { margin: 10pt 0 3pt; text-align: center; break-inside: avoid; }
figure img { width: 100%; }
.caption { margin: 2pt 0 8pt; padding-left: 7pt; border-left: 1.6pt solid #${T.cyan}; font-size: 8.4pt; line-height: 1.4; color: #${T.muted}; }
.caption em { font-style: normal; }
.tcap { margin: 10pt 0 4pt; font-size: 8.6pt; line-height: 1.38; color: #${T.muted}; }
.tcap strong { font-weight: 600; color: #${T.ink}; }
.tag { font-size: 0.86em; color: #${T.cyanInk}; letter-spacing: 0.01em; }
hr { border: none; border-top: 0.6pt solid #${T.rule}; margin: 12pt 0; }
hr:has(+ h2) { display: none; } /* every section heading carries its own rule, and a rule before a forced page break would strand itself on a blank page */
a { color: #${T.cyanInk}; text-decoration: none; }
.repo-path { color: inherit; }
.cover { position: relative; overflow: hidden; margin: 0 0 12pt; padding: 20pt 22pt 15pt; background: #${T.ink}; color: #FFFFFF; break-inside: avoid; }
.cover svg { position: absolute; }
.cover .grid { left: 0; top: 0; }
.cover .art { right: 22pt; bottom: 15pt; width: 132pt; }
.cover .mark { position: absolute; width: 8pt; height: 8pt; border: 0 solid #${T.cyan}; }
.cover .tl { top: 6pt; left: 6pt; border-width: 0.8pt 0 0 0.8pt; }
.cover .tr { top: 6pt; right: 6pt; border-width: 0.8pt 0.8pt 0 0; }
.cover .bl { bottom: 6pt; left: 6pt; border-width: 0 0 0.8pt 0.8pt; }
.cover .br { bottom: 6pt; right: 6pt; border-width: 0 0.8pt 0.8pt 0; }
.cover h1, .cover p { position: relative; }
.cover h1 { font-size: 30pt; font-weight: 600; line-height: 1.06; letter-spacing: -0.005em; color: #FFFFFF; margin: 0 0 7pt; }
.cover .subtitle { font-size: 13pt; font-weight: 300; line-height: 1.3; color: #${T.soft}; margin: 0 0 11pt; }
.cover .subtitle::after { content: ''; display: block; width: 34pt; height: 2pt; margin-top: 10pt; background: #${T.cyan}; }
.cover p { max-width: 300pt; font-size: 8.6pt; color: #C5D3E0; margin: 0 0 2pt; }
.cover p strong { color: #FFFFFF; font-weight: 600; }
.cover hr { display: none; }
.contents { margin: 0 0 12pt; padding: 7pt 0 5pt; border-top: 1.2pt solid #${T.ink}; border-bottom: 0.6pt solid #${T.rule}; }
.contents h2 { border: none; margin: 0 0 5pt; padding: 0; font-size: 7.6pt; letter-spacing: 0.07em; text-transform: uppercase; color: #${T.cyanInk}; }
.contents h2::before { display: none; }
.contents ul { columns: 2; column-gap: 22pt; margin: 0; padding: 0; list-style: none; font-size: 8.7pt; line-height: 1.32; }
.contents li { margin: 0 0 2pt; padding-left: 14pt; text-indent: -14pt; break-inside: avoid; }
.contents a { color: #${T.ink}; }
.contents .secno { display: inline-block; min-width: 11.5pt; text-indent: 0; font-weight: 600; }
.decision { margin: 2pt 0 9pt; padding: 7pt 10pt 3pt 11pt; background: #${T.amberWash}; border-left: 2.6pt solid #${T.amber}; }
.decision ul { margin-bottom: 4pt; }
.decision li::marker { color: #${T.amberInk}; }
`;

// Decorative only: a blueprint grid, corner marks, and two isometric stacks of four layers. In the copy, the top
// (governance) layer is an outline that did not arrive.
function coverArt() {
  const lines = [];
  for (let x = 0; x <= 720; x += 9) lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="320" stroke-opacity="${x % 45 ? 0.07 : 0.16}"/>`);
  for (let y = 0; y <= 320; y += 9) lines.push(`<line x1="0" y1="${y}" x2="720" y2="${y}" stroke-opacity="${y % 45 ? 0.07 : 0.16}"/>`);
  const grid = `<svg class="grid" aria-hidden="true" width="720" height="320" viewBox="0 0 720 320" xmlns="http://www.w3.org/2000/svg"><g stroke="#${T.cyan}" stroke-width="0.5">${lines.join('')}</g></svg>`;
  const plate = (cx, cy, colour, ghost) => {
    const w = 30; const h = 15; const t = 3.5;
    const top = `${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`;
    const left = `${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + t} ${cx - w},${cy + t}`;
    const right = `${cx + w},${cy} ${cx},${cy + h} ${cx},${cy + h + t} ${cx + w},${cy + t}`;
    if (ghost) return `<polygon points="${top}" fill="none" stroke="#${colour}" stroke-opacity="0.75" stroke-dasharray="2.2 1.8"/>`;
    return `<g stroke="#${colour}" fill="#${colour}"><polygon points="${left}" fill-opacity="0.32"/><polygon points="${right}" fill-opacity="0.14"/><polygon points="${top}" fill-opacity="0.2"/></g>`;
  };
  const stack = (cx, ghostTop) => [100, 82, 64].map((cy) => plate(cx, cy, T.cyan)).join('') + plate(cx, 46, T.amber, ghostTop);
  const art = `<svg class="art" aria-hidden="true" viewBox="6 26 148 98" xmlns="http://www.w3.org/2000/svg"><g stroke-width="0.8" stroke-linejoin="round">`
    + `${stack(40, false)}${stack(120, true)}`
    + `<path d="M74 92 H86 M82 88.5 L86 92 L82 95.5" fill="none" stroke="#${T.soft}" stroke-width="0.9" stroke-opacity="0.8"/></g></svg>`;
  const marks = ['tl', 'tr', 'bl', 'br'].map((c) => `<i class="mark ${c}"></i>`).join('');
  return grid + marks + art;
}

function tagEvidence(html) {
  let inCode = 0;
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      if (/^<(pre|code)\b/i.test(part)) inCode += 1;
      else if (/^<\/(pre|code)>/i.test(part)) inCode = Math.max(0, inCode - 1);
      return part;
    }
    return inCode ? part : part.replace(TAG, (m) => `<span class="tag">${m}</span>`);
  }).join('');
}

function floatFigures(tokens) {
  const out = [...tokens];
  const isCaption = (t) => t?.type === 'paragraph' && t.tokens.length === 1 && t.tokens[0].type === 'em';
  for (const [file, blocks] of Object.entries(PDF_FLOAT)) {
    const at = out.findIndex((t) => t.type === 'paragraph' && t.tokens.some((x) => x.type === 'image' && x.href.endsWith(`/${file}`)));
    if (at < 0) { console.warn(`warning: ${file} is not in the paper, so it is not floated`); continue; }
    let end = at + 1;
    while (out[end]?.type === 'space') end += 1;
    if (isCaption(out[end])) end += 1;
    const figure = out.splice(at, end - at);
    let to = at;
    for (let passed = 0; to < out.length && passed < blocks; to += 1) if (out[to].type !== 'space') passed += 1;
    out.splice(to, 0, ...figure);
  }
  return out;
}

function buildHtml(tokens) {
  const titles = sectionTitles(tokens);
  const contents = `<nav class="contents"><h2>Contents</h2><ul>${titles.map((t) => `<li><a href="#${slug(t)}">${markNumber(t)}</a></li>`).join('')}</ul></nav>\n`;
  let seenAbstract = false;
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading(token) {
        const inner = this.parser.parseInline(token.tokens);
        if (token.depth === 2 && !seenAbstract && !FRONT.has(token.text)) return `<p class="subtitle">${inner}</p>\n`;
        let prefix = '';
        if (token.depth === 2 && !seenAbstract && FRONT.has(token.text)) { seenAbstract = true; prefix = contents; }
        const cls = token.depth === 2 && startsNewPage(token.text) ? ' class="new-page"' : '';
        return `${prefix}<h${token.depth} id="${slug(token.text)}"${cls}>${token.depth === 2 ? markNumber(inner) : inner}</h${token.depth}>\n`;
      },
      paragraph(token) {
        const inner = this.parser.parseInline(token.tokens);
        const caption = token.tokens.length === 1 && token.tokens[0].type === 'em';
        const cls = caption ? ' class="caption"' : isTableTitle(token) ? ' class="tcap"' : '';
        return `<p${cls}>${inner}</p>\n`;
      },
      link(token) {
        const inner = this.parser.parseInline(token.tokens);
        if (isExternal(token.href) || token.href.startsWith('#')) return `<a href="${token.href}">${inner}</a>`;
        return `<span class="repo-path">${inner}</span>`;
      },
      image(token) {
        return `<figure><img src="${token.href}" alt="${token.text.replace(/"/g, '&quot;')}"></figure>`;
      },
    },
  });
  let body = marked.parser(tokens);
  const cut = body.indexOf('<nav class="contents">');
  if (cut > 0) body = `<header class="cover">${coverArt()}${body.slice(0, cut)}</header>\n${body.slice(cut)}`;
  const lead = body.indexOf(`<p><strong>${DECISION_LEAD}`);
  const leadEnd = lead >= 0 ? body.indexOf('</ul>', lead) : -1;
  if (leadEnd > 0) body = `${body.slice(0, lead)}<div class="decision">${body.slice(lead, leadEnd + 5)}</div>${body.slice(leadEnd + 5)}`;
  else console.warn(`warning: no paragraph starts with "${DECISION_LEAD}", so the decision panel is not drawn`);
  body = body.replace(/<table>(\s*<thead>\s*<tr>\s*<th>ID<\/th>)/g, '<table class="register">$1');
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Governance Doesn't Copy</title>`
    + `<base href="${pathToFileURL(paperDir + path.sep).href}"><style>${CSS}</style></head><body>${tagEvidence(body)}</body></html>`;
}

async function buildPdf(tokens) {
  fs.mkdirSync(path.dirname(OUT_HTML), { recursive: true });
  fs.writeFileSync(OUT_HTML, buildHtml(floatFigures(tokens)));
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(OUT_HTML).href, { waitUntil: 'load' });
    await page.evaluate(() => Promise.all(Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; })))));
    const broken = await page.evaluate(() => Array.from(document.images).filter((img) => !img.naturalWidth).map((img) => img.src));
    if (broken.length) throw new Error(`images failed to load: ${broken.join(', ')}`);
    await page.pdf({
      path: OUT_PDF,
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `<div style="font-family:${FONT.display},'Segoe UI',Arial,sans-serif;font-size:7.3pt;letter-spacing:0.02em;color:#${T.muted};width:calc(100% - 36mm);margin:0 18mm;padding-top:4pt;border-top:0.5pt solid #${T.rule};display:flex;justify-content:space-between;"><span>${FOOTER_TEXT}</span><span><span style="display:inline-block;width:4pt;height:4pt;margin:0 5pt 0.6pt 0;background:#${T.cyan};"></span><span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
      margin: { top: '17mm', bottom: '17mm', left: '18mm', right: '18mm' },
    });
  } finally {
    await browser.close();
  }
  console.log(`PDF  -> ${path.relative(process.cwd(), OUT_PDF)}`);
}

// ---------- DOCX ----------

async function buildDocx(tokens) {
  const d = await import('docx');
  const {
    Document, Packer, Paragraph, TextRun, ExternalHyperlink, InternalHyperlink, Bookmark, Table, TableRow, TableCell, WidthType,
    BorderStyle, ShadingType, ImageRun, AlignmentType, LevelFormat, HeadingLevel, Footer, PageNumber, TabStopType,
  } = d;

  const PAGE = { width: 11906, height: 16838, margin: 1134 };
  const CONTENT = PAGE.width - 2 * PAGE.margin;
  const BODY = 20;
  const TABLE_TEXT = 16;
  const DISPLAY_BOLD = `${FONT.display} SemiBold`;
  const NUMBER = /^(\d+\.|Appendix [A-Z]\.)(\s[\s\S]*)$/;
  const tagSplit = new RegExp(`(${TAG.source})`);
  const tagWhole = new RegExp(`^${TAG.source}$`);
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const noBorders = { top: none, bottom: none, left: none, right: none };
  const tableNoBorders = { ...noBorders, insideHorizontal: none, insideVertical: none };
  const headingLevel = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3, 4: HeadingLevel.HEADING_4 };
  let numberingInstance = 0;

  const plain = (inline) => (inline || []).map((t) => (t.tokens ? plain(t.tokens) : t.text || '')).join('');

  function runs(inline, style = {}) {
    const out = [];
    for (const t of inline || []) {
      switch (t.type) {
        case 'text':
        case 'escape':
          if (t.tokens?.length) out.push(...runs(t.tokens, style));
          else {
            out.push(...t.text.split(tagSplit).filter(Boolean).map((piece) => new TextRun(tagWhole.test(piece)
              ? { text: piece, ...style, font: FONT.display, color: T.cyanInk, size: Math.round((style.size || BODY) * 0.86) }
              : { text: piece, ...style })));
          }
          break;
        case 'strong': out.push(...runs(t.tokens, { ...style, bold: true })); break;
        case 'em': out.push(...runs(t.tokens, { ...style, italics: true })); break;
        case 'del': out.push(...runs(t.tokens, { ...style, strike: true })); break;
        case 'codespan':
          out.push(new TextRun({ ...style, text: t.text, font: 'Consolas', size: (style.size || BODY) - 2, shading: { type: ShadingType.CLEAR, color: 'auto', fill: T.code } }));
          break;
        case 'link':
          if (isExternal(t.href)) out.push(new ExternalHyperlink({ link: t.href, children: runs(t.tokens, { ...style, style: 'Hyperlink' }) }));
          else out.push(...runs(t.tokens, style));
          break;
        case 'br': out.push(new TextRun({ break: 1 })); break;
        case 'html': case 'image': break;
        default: if (t.text) out.push(new TextRun({ text: t.text, ...style }));
      }
    }
    return out;
  }

  function imageParagraph(token) {
    const png = path.join(paperDir, token.href.replace(/\.svg$/i, '.png'));
    const data = fs.readFileSync(png);
    const w = data.readUInt32BE(16);
    const h = data.readUInt32BE(20);
    const width = 640;
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 60 },
      keepNext: true,
      children: [new ImageRun({
        type: 'png', data, transformation: { width, height: Math.round(width * h / w) },
        altText: { title: path.basename(png), description: token.text, name: path.basename(png, '.png') },
      })],
    });
  }

  function listParagraphs(list, level = 0) {
    const out = [];
    const reference = list.ordered ? 'numbers' : 'bullets';
    const instance = list.ordered ? ++numberingInstance : 0;
    for (const item of list.items) {
      let first = true;
      for (const child of item.tokens) {
        if (child.type === 'list') { out.push(...listParagraphs(child, level + 1)); continue; }
        if (child.type === 'space') continue;
        const inline = child.tokens || [{ type: 'text', text: child.text || '' }];
        out.push(new Paragraph({
          numbering: first ? { reference, level, ...(list.ordered ? { instance } : {}) } : undefined,
          indent: first ? undefined : { left: 720 * (level + 1) },
          spacing: { after: 60 },
          children: runs(inline),
        }));
        first = false;
      }
    }
    return out;
  }

  function tableBlock(t) {
    const cols = t.header.length;
    const lengths = Array.from({ length: cols }, (_, i) => Math.max(plain(t.header[i].tokens).length, ...t.rows.map((r) => plain(r[i]?.tokens).length)));
    const weights = lengths.map((n) => Math.max(5, Math.sqrt(n)));
    const sum = weights.reduce((a, b) => a + b, 0);
    const widths = weights.map((w) => Math.floor((CONTENT * w) / sum));
    widths[cols - 1] += CONTENT - widths.reduce((a, b) => a + b, 0);
    const register = plain(t.header[0].tokens) === 'ID';
    const rule = (size, color) => ({ style: BorderStyle.SINGLE, size, color });
    const cell = (c, i, header, last) => new TableCell({
      borders: { left: none, right: none, top: header ? rule(12, T.ink) : none, bottom: header ? rule(6, T.ink) : rule(last ? 8 : 4, last ? T.ink : T.rule) },
      width: { size: widths[i], type: WidthType.DXA },
      margins: { top: 50, bottom: 50, left: 80, right: 80 },
      children: [new Paragraph({ children: runs(c?.tokens || [], {
        size: TABLE_TEXT,
        font: header ? DISPLAY_BOLD : FONT.display,
        ...(header ? { color: T.ink } : {}),
        ...(register && !header && i === 0 ? { color: T.cyanInk, bold: true } : {}),
        ...(register && !header && i === cols - 1 ? { color: T.panel } : {}),
      }) })],
    });
    return new Table({
      width: { size: CONTENT, type: WidthType.DXA },
      columnWidths: widths,
      borders: tableNoBorders,
      rows: [
        new TableRow({ tableHeader: true, cantSplit: true, children: t.header.map((c, i) => cell(c, i, true, false)) }),
        ...t.rows.map((r, n) => new TableRow({ cantSplit: true, children: Array.from({ length: cols }, (_, i) => cell(r[i], i, false, n === t.rows.length - 1)) })),
      ],
    });
  }

  // A full-width, single-cell table: the title plate and the decision panel are drawn this way so that their
  // shading and rules hold together across paragraphs and list items.
  const plate = (paragraphs, { fill, left, margins }) => new Table({
    width: { size: CONTENT, type: WidthType.DXA },
    columnWidths: [CONTENT],
    borders: tableNoBorders,
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      width: { size: CONTENT, type: WidthType.DXA },
      borders: { ...noBorders, ...(left ? { left } : {}) },
      shading: { fill, type: ShadingType.CLEAR, color: 'auto' },
      margins,
      children: paragraphs,
    })] })],
  });

  function coverBlock(front) {
    const lines = { font: FONT.display, size: 17, color: 'C5D3E0' };
    const paragraphs = [];
    for (const t of front) {
      if (t.type === 'heading' && t.depth === 1) {
        paragraphs.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(t.tokens, { color: 'FFFFFF' }) }));
      } else if (t.type === 'heading') {
        paragraphs.push(new Paragraph({ spacing: { after: 140 }, children: runs(t.tokens, { font: `${FONT.display} Light`, size: 26, color: T.soft }) }));
        paragraphs.push(new Paragraph({
          indent: { right: CONTENT - 1500 }, spacing: { after: 200, line: 60, lineRule: 'exact' },
          border: { bottom: { style: BorderStyle.SINGLE, size: 16, color: T.cyan, space: 1 } }, children: [],
        }));
      } else if (t.type === 'paragraph') {
        paragraphs.push(new Paragraph({ spacing: { after: 40 }, children: t.tokens.flatMap((x) => (x.type === 'strong'
          ? [new TextRun({ ...lines, text: plain(x.tokens), bold: true, color: 'FFFFFF' })]
          : runs([x], lines))) }));
      }
    }
    return plate(paragraphs, { fill: T.ink, margins: { top: 400, bottom: 320, left: 400, right: 400 } });
  }

  const decisionPanel = (paragraphs) => plate(paragraphs, {
    fill: T.amberWash, left: { style: BorderStyle.SINGLE, size: 24, color: T.amber }, margins: { top: 140, bottom: 40, left: 220, right: 180 },
  });

  function numberedRuns(token) {
    const [first, ...rest] = token.tokens;
    const m = first?.type === 'text' && !first.tokens?.length ? NUMBER.exec(first.text) : null;
    return m ? [new TextRun({ text: m[1], color: T.cyanInk }), ...runs([{ ...first, text: m[2] }]), ...runs(rest)] : runs(token.tokens);
  }

  function contentsEntry(title) {
    const style = { font: FONT.display, size: 18, color: T.ink };
    const m = NUMBER.exec(title);
    if (!m) return new Paragraph({ spacing: { after: 20 }, children: [new InternalHyperlink({ anchor: slug(title), children: [new TextRun({ ...style, text: title })] })] });
    // A section number is followed by a tab to a hanging indent, so the titles align as they do in the PDF.
    const digits = /^\d/.test(m[1]);
    return new Paragraph({
      indent: digits ? { left: 360, hanging: 360 } : { left: 1140, hanging: 1140 },
      spacing: { after: 20 },
      children: [new InternalHyperlink({ anchor: slug(title), children: [
        new TextRun({ ...style, text: m[1], color: T.cyanInk, bold: true }),
        new TextRun({ ...style, text: `\t${m[2].trimStart()}` }),
      ] })],
    });
  }

  // Two columns, as in the PDF: a borderless row of two cells, filled down the left one first.
  function contentsTable(titles) {
    const half = Math.floor(titles.length / 2);
    const width = Math.floor(CONTENT / 2);
    const column = (list, size) => new TableCell({
      width: { size, type: WidthType.DXA }, borders: noBorders, margins: { top: 0, bottom: 0, left: 0, right: 200 }, children: list.map(contentsEntry),
    });
    return new Table({
      width: { size: CONTENT, type: WidthType.DXA },
      columnWidths: [width, CONTENT - width],
      borders: tableNoBorders,
      rows: [new TableRow({ cantSplit: true, children: [column(titles.slice(0, half), width), column(titles.slice(half), CONTENT - width)] })],
    });
  }

  const titles = sectionTitles(tokens).map(smartQuotes);
  const children = [];
  const frontEnd = tokens.findIndex((t) => t.type === 'heading' && t.depth === 2 && FRONT.has(t.text));
  if (frontEnd > 0) children.push(coverBlock(tokens.slice(0, frontEnd)), new Paragraph({ spacing: { after: 120 }, children: [] }));
  let seenAbstract = false;
  let decision = null;
  const closeDecision = () => { children.push(decisionPanel(decision), new Paragraph({ spacing: { after: 60 }, children: [] })); decision = null; };
  for (const token of tokens.slice(Math.max(frontEnd, 0))) {
    if (decision && token.type !== 'space' && token.type !== 'list') closeDecision();
    switch (token.type) {
      case 'heading': {
        if (token.depth === 2 && !seenAbstract && FRONT.has(token.text)) {
          seenAbstract = true;
          children.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: 'Contents', font: DISPLAY_BOLD, size: 16, color: T.cyanInk, allCaps: true, characterSpacing: 30 })] }));
          children.push(contentsTable(titles), new Paragraph({ spacing: { after: 60 }, children: [] }));
        }
        const text = token.depth === 2 ? numberedRuns(token) : runs(token.tokens);
        children.push(new Paragraph({
          heading: headingLevel[token.depth] || HeadingLevel.HEADING_4,
          pageBreakBefore: token.depth === 2 && startsNewPage(token.text),
          children: token.depth === 2 ? [new Bookmark({ id: slug(token.text), children: text })] : text,
        }));
        break;
      }
      case 'paragraph': {
        const images = token.tokens.filter((t) => t.type === 'image');
        if (images.length) { images.forEach((img) => children.push(imageParagraph(img))); break; }
        if (token.tokens.length === 1 && token.tokens[0].type === 'em') {
          children.push(new Paragraph({
            spacing: { before: 40, after: 200 }, indent: { left: 160 },
            border: { left: { style: BorderStyle.SINGLE, size: 12, color: T.cyan, space: 6 } },
            children: runs(token.tokens[0].tokens, { font: FONT.display, size: 17, color: T.muted }),
          }));
          break;
        }
        if (isTableTitle(token)) {
          children.push(new Paragraph({
            spacing: { before: 120, after: 80 }, keepNext: true,
            children: token.tokens.flatMap((x) => (x.type === 'strong'
              ? runs(x.tokens, { font: DISPLAY_BOLD, size: 17, color: T.ink })
              : runs([x], { font: FONT.display, size: 17, color: T.muted }))),
          }));
          break;
        }
        const paragraph = new Paragraph({ spacing: { after: 120 }, children: runs(token.tokens) });
        if (token.tokens[0]?.type === 'strong' && plain(token.tokens[0].tokens).startsWith(DECISION_LEAD)) decision = [paragraph];
        else children.push(paragraph);
        break;
      }
      case 'list': (decision || children).push(...listParagraphs(token)); break;
      case 'table': children.push(tableBlock(token), new Paragraph({ spacing: { after: 60 }, children: [] })); break;
      case 'code':
        token.text.split('\n').forEach((line, i, all) => children.push(new Paragraph({
          spacing: { after: 0, line: 240 }, keepLines: true, keepNext: i < all.length - 1, indent: { left: 160 },
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: T.code },
          border: { left: { style: BorderStyle.SINGLE, size: 12, color: T.cyan, space: 6 } },
          children: [new TextRun({ text: line || ' ', font: 'Consolas', size: 15 })],
        })));
        children.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
        break;
      case 'blockquote':
        token.tokens.filter((t) => t.tokens).forEach((t) => children.push(new Paragraph({ indent: { left: 360 }, children: runs(t.tokens, { italics: true }) })));
        break;
      default: break; // hr, space and html carry no content in the document
    }
  }
  if (decision) closeDecision();
  if (!seenAbstract) console.warn('warning: no Executive summary heading, so the DOCX has no contents list');

  const doc = new Document({
    creator: 'Graham Hosking',
    title: "Governance Doesn't Copy",
    description: 'Autonomy under control in regulated clinical trials: what building Catalyst on Azure taught me',
    styles: {
      default: { document: { run: { font: FONT.body, size: BODY, color: T.text }, paragraph: { spacing: { line: 276 } } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 60, color: T.ink, font: DISPLAY_BOLD }, paragraph: { spacing: { before: 0, after: 100 }, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 30, color: T.ink, font: DISPLAY_BOLD }, paragraph: { spacing: { before: 360, after: 140 }, keepNext: true, outlineLevel: 1, border: { top: { style: BorderStyle.SINGLE, size: 12, color: T.ink, space: 4 } } } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 22, color: T.ink, font: DISPLAY_BOLD }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 2 } },
        { id: 'Heading4', name: 'Heading 4', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 20, color: T.ink, font: DISPLAY_BOLD }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 3 } },
      ],
    },
    numbering: {
      config: [
        { reference: 'bullets', levels: [0, 1, 2].map((level) => ({ level, format: LevelFormat.BULLET, text: level === 1 ? '\u25E6' : '\u2022', alignment: AlignmentType.LEFT, style: { run: { color: T.cyanInk }, paragraph: { indent: { left: 720 * (level + 1) - 360, hanging: 300 } } } })) },
        { reference: 'numbers', levels: [0, 1, 2].map((level) => ({ level, format: LevelFormat.DECIMAL, text: `%${level + 1}.`, alignment: AlignmentType.LEFT, style: { run: { color: T.cyanInk, font: DISPLAY_BOLD }, paragraph: { indent: { left: 720 * (level + 1) - 360, hanging: 360 } } } })) },
      ],
    },
    sections: [{
      properties: { page: { size: { width: PAGE.width, height: PAGE.height }, margin: { top: PAGE.margin, right: PAGE.margin, bottom: PAGE.margin, left: PAGE.margin } } },
      footers: {
        default: new Footer({ children: [new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: CONTENT }],
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: T.rule, space: 4 } },
          children: [
            new TextRun({ text: FOOTER_TEXT, size: 15, color: T.muted, font: FONT.display }),
            new TextRun({ children: ['\tPage ', PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES], size: 15, color: T.muted, font: FONT.display }),
          ],
        })] }),
      },
      children,
    }],
  });
  // Constantia's default figures are old-style. The PDF sets lining figures in CSS; docx-js has no option for it,
  // so it is added to the document defaults in styles.xml after packing.
  const { unzipSync, zipSync, strFromU8, strToU8 } = await import('fflate');
  const parts = unzipSync(new Uint8Array(await Packer.toBuffer(doc)));
  const styles = strFromU8(parts['word/styles.xml']);
  const lining = styles.replace(/(<w:rPrDefault><w:rPr>[\s\S]*?)(<\/w:rPr>)/, '$1<w14:numForm w14:val="lining"/>$2');
  if (lining === styles || !styles.includes('xmlns:w14=')) throw new Error('could not set lining figures in word/styles.xml');
  parts['word/styles.xml'] = strToU8(lining);
  fs.writeFileSync(OUT_DOCX, zipSync(parts, { level: 6 }));
  console.log(`DOCX -> ${path.relative(process.cwd(), OUT_DOCX)}`);
}

const tokens = lex();
if (wantPdf) await buildPdf(tokens);
if (wantDocx) await buildDocx(tokens);
