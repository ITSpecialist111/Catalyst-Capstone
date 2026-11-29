// Text helpers shared by the short edition's PDF build (build-short.mjs) and its web edition (build-web.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

export const here = path.dirname(fileURLToPath(import.meta.url));
export const paperDir = path.resolve(here, '..');

// Evidence tags such as [E15], [S4, S5] or [E11, E14, E15], styled wherever they appear outside code.
export const TAG = /\[(?:[ERLS]\d+)(?:,\s*[ERLS]\d+)*\]/g;
export function tagEvidence(html) {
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

// Status marks in the results matrix: [[passed]], [[notrun]], [[open]], [[manual]].
const STATUS = { passed: 'Passed', notrun: 'Not run', open: 'Open', manual: 'Manual' };
export const statusMarks = (html) => html.replace(/\[\[(passed|notrun|open|manual)\]\]/g, (_, k) => `<span class="st st-${k}"><i></i>${STATUS[k]}</span>`);

export const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The short edition refers to its own pages rather than to the full edition's appendices, so two figure labels change.
export const FIG_EDITS = {
  'fig1-copy-paths.svg': [['(Appendix A: E1, E2, E4 to E7)', '(E1, E2, E4 to E7)']],
  'fig4-rollout-copies.svg': [['Receipts (Table D2)', 'Receipts (page 12)']],
};
export function figureSvg(file) {
  let svg = fs.readFileSync(path.join(paperDir, 'figures', file), 'utf8').replace(/\r\n/g, '\n');
  for (const [from, to] of FIG_EDITS[file] ?? []) {
    if (!svg.includes(from)) throw new Error(`${file}: expected label "${from}" not found`);
    svg = svg.replace(from, to);
  }
  return svg;
}
export const artSvg = (name) => fs.readFileSync(path.join(paperDir, 'figures', 'art', `${name}.svg`), 'utf8').trim();

const md = new Marked({ gfm: true });
export const inline = (text) => statusMarks(md.parseInline(text));
export const block = (text) => statusMarks(md.parse(text));
