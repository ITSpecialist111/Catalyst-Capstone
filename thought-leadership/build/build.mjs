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

// ---------- HTML and PDF ----------

const CSS = `
@page { size: A4; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 9.8pt; line-height: 1.45; color: #1F2933; margin: 0; }
h1 { font-size: 27pt; line-height: 1.15; color: #0B2545; margin: 30pt 0 6pt; }
.subtitle { font-size: 14pt; line-height: 1.3; color: #0E7C74; font-weight: 600; margin: 0 0 18pt; }
h2 { font-size: 15pt; color: #0B2545; margin: 20pt 0 7pt; padding-bottom: 3pt; border-bottom: 1.4pt solid #13A89E; break-after: avoid; }
h2.new-page { break-before: page; margin-top: 0; }
h3 { font-size: 11.5pt; color: #0B2545; margin: 14pt 0 5pt; break-after: avoid; }
p { margin: 0 0 7pt; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 8pt 15pt; padding: 0; }
li { margin: 0 0 3pt; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 11pt; font-size: 7.9pt; line-height: 1.32; }
th, td { border: 0.6pt solid #C9D2DA; padding: 3pt 4pt; vertical-align: top; text-align: left; }
th { background: #E6F6F4; color: #0B2545; font-weight: 600; }
tr { break-inside: avoid; }
td:empty { width: 42%; }
p:has(+ table), p:has(+ figure), p:has(+ pre) { break-after: avoid; }
code { font-family: Consolas, 'Cascadia Mono', monospace; font-size: 0.88em; background: #F1F3F5; padding: 0 1.5pt; border-radius: 2pt; overflow-wrap: anywhere; }
pre { background: #F4F6F8; border: 0.6pt solid #D5DBE1; padding: 6pt 8pt; font-size: 7.6pt; line-height: 1.35; white-space: pre-wrap; break-inside: avoid; }
pre code { background: none; padding: 0; font-size: 1em; }
figure { margin: 10pt 0 3pt; text-align: center; break-inside: avoid; }
figure img { width: 100%; }
p > em:only-child { color: #5B6770; }
hr { border: none; border-top: 0.6pt solid #D5DBE1; margin: 12pt 0; }
hr:has(+ h2.new-page) { display: none; } /* a rule before a forced page break can only strand itself on a blank page */
a { color: #0B5CAD; text-decoration: none; }
.repo-path { color: inherit; }
.contents { margin: 0 0 14pt; padding: 8pt 12pt; background: #F4F6F8; border-left: 3pt solid #13A89E; }
.contents h2 { border: none; margin: 0 0 4pt; padding: 0; font-size: 11pt; }
.contents ul { columns: 2; column-gap: 18pt; margin: 0; padding: 0; list-style: none; font-size: 9pt; }
.contents li { margin: 0 0 1.5pt; }
`;

function buildHtml(tokens) {
  const titles = sectionTitles(tokens);
  const contents = `<nav class="contents"><h2>Contents</h2><ul>${titles.map((t) => `<li><a href="#${slug(t)}">${t}</a></li>`).join('')}</ul></nav>\n`;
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
        return `${prefix}<h${token.depth} id="${slug(token.text)}"${cls}>${inner}</h${token.depth}>\n`;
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
  const body = marked.parser(tokens);
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Governance Doesn't Copy</title>`
    + `<base href="${pathToFileURL(paperDir + path.sep).href}"><style>${CSS}</style></head><body>${body}</body></html>`;
}

async function buildPdf(tokens) {
  fs.mkdirSync(path.dirname(OUT_HTML), { recursive: true });
  fs.writeFileSync(OUT_HTML, buildHtml(tokens));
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
      footerTemplate: `<div style="font-family:'Segoe UI',Arial,sans-serif;font-size:7.5pt;color:#5B6770;width:100%;padding:0 18mm;display:flex;justify-content:space-between;"><span>${FOOTER_TEXT}</span><span><span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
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
  const NAVY = '0B2545';
  const BODY = 20;
  const TABLE_TEXT = 15;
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
          else out.push(new TextRun({ text: t.text, ...style }));
          break;
        case 'strong': out.push(...runs(t.tokens, { ...style, bold: true })); break;
        case 'em': out.push(...runs(t.tokens, { ...style, italics: true })); break;
        case 'del': out.push(...runs(t.tokens, { ...style, strike: true })); break;
        case 'codespan':
          out.push(new TextRun({ ...style, text: t.text, font: 'Consolas', size: (style.size || BODY) - 2, shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F1F3F5' } }));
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
    const border = { style: BorderStyle.SINGLE, size: 4, color: 'C9D2DA' };
    const borders = { top: border, bottom: border, left: border, right: border };
    const cell = (c, i, header) => new TableCell({
      borders,
      width: { size: widths[i], type: WidthType.DXA },
      margins: { top: 50, bottom: 50, left: 80, right: 80 },
      shading: header ? { fill: 'E6F6F4', type: ShadingType.CLEAR, color: 'auto' } : undefined,
      children: [new Paragraph({ children: runs(c?.tokens || [], { size: TABLE_TEXT, ...(header ? { bold: true, color: NAVY } : {}) }) })],
    });
    return new Table({
      width: { size: CONTENT, type: WidthType.DXA },
      columnWidths: widths,
      rows: [
        new TableRow({ tableHeader: true, cantSplit: true, children: t.header.map((c, i) => cell(c, i, true)) }),
        ...t.rows.map((r) => new TableRow({ cantSplit: true, children: Array.from({ length: cols }, (_, i) => cell(r[i], i, false)) })),
      ],
    });
  }

  const titles = sectionTitles(tokens);
  const children = [];
  let seenAbstract = false;
  for (const token of tokens) {
    switch (token.type) {
      case 'heading': {
        if (token.depth === 2 && !seenAbstract && !FRONT.has(token.text)) {
          children.push(new Paragraph({ spacing: { after: 280 }, children: runs(token.tokens, { size: 28, bold: true, color: '0E7C74' }) }));
          break;
        }
        if (token.depth === 2 && !seenAbstract && FRONT.has(token.text)) {
          seenAbstract = true;
          children.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun('Contents')] }));
          titles.forEach((title) => children.push(new Paragraph({
            indent: { left: 360 }, spacing: { after: 20 },
            children: [new InternalHyperlink({ anchor: slug(title), children: [new TextRun({ text: smartQuotes(title), style: 'Hyperlink' })] })],
          })));
        }
        const text = runs(token.tokens);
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
        const caption = token.tokens.length === 1 && token.tokens[0].type === 'em';
        children.push(new Paragraph({
          spacing: { after: caption ? 200 : 120 },
          alignment: caption ? AlignmentType.CENTER : undefined,
          children: runs(token.tokens, caption ? { color: '5B6770', size: 18 } : {}),
        }));
        break;
      }
      case 'list': children.push(...listParagraphs(token)); break;
      case 'table': children.push(tableBlock(token), new Paragraph({ spacing: { after: 60 }, children: [] })); break;
      case 'code':
        token.text.split('\n').forEach((line, i, all) => children.push(new Paragraph({
          spacing: { after: 0, line: 240 }, keepLines: true, keepNext: i < all.length - 1,
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F4F6F8' },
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

  const doc = new Document({
    creator: 'Graham Hosking',
    title: "Governance Doesn't Copy",
    description: 'Scaling clinical-trial agents without losing control of approvals: what building Catalyst on Azure taught me',
    styles: {
      default: { document: { run: { font: 'Arial', size: BODY, color: '1F2933' }, paragraph: { spacing: { line: 276 } } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 52, bold: true, color: NAVY, font: 'Arial' }, paragraph: { spacing: { before: 480, after: 120 }, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 30, bold: true, color: NAVY, font: 'Arial' }, paragraph: { spacing: { before: 360, after: 140 }, keepNext: true, outlineLevel: 1, border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: '13A89E', space: 2 } } } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 23, bold: true, color: NAVY, font: 'Arial' }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 2 } },
        { id: 'Heading4', name: 'Heading 4', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 21, bold: true, color: NAVY, font: 'Arial' }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 3 } },
      ],
    },
    numbering: {
      config: [
        { reference: 'bullets', levels: [0, 1, 2].map((level) => ({ level, format: LevelFormat.BULLET, text: level === 1 ? '\u25E6' : '\u2022', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720 * (level + 1) - 360, hanging: 300 } } } })) },
        { reference: 'numbers', levels: [0, 1, 2].map((level) => ({ level, format: LevelFormat.DECIMAL, text: `%${level + 1}.`, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720 * (level + 1) - 360, hanging: 360 } } } })) },
      ],
    },
    sections: [{
      properties: { page: { size: { width: PAGE.width, height: PAGE.height }, margin: { top: PAGE.margin, right: PAGE.margin, bottom: PAGE.margin, left: PAGE.margin } } },
      footers: {
        default: new Footer({ children: [new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: CONTENT }],
          children: [
            new TextRun({ text: FOOTER_TEXT, size: 15, color: '5B6770' }),
            new TextRun({ children: ['\tPage ', PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES], size: 15, color: '5B6770' }),
          ],
        })] }),
      },
      children,
    }],
  });
  fs.writeFileSync(OUT_DOCX, await Packer.toBuffer(doc));
  console.log(`DOCX -> ${path.relative(process.cwd(), OUT_DOCX)}`);
}

const tokens = lex();
if (wantPdf) await buildPdf(tokens);
if (wantDocx) await buildDocx(tokens);
