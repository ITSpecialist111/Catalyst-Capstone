'use strict';
// Guard against the claims the live worker plane made untrue. It scans the generated Markdown copies of the decks, the Q&A prep sheet, the READMEs and docs
// for phrases that say the Flux specialists cost nothing, are only roles, or that no system is live, and exits 1 with file:line for each hit.
//
//   node deck\check-claims.js
//
// The Flux ENGINE still makes zero model calls: that is true and allowed. What is not allowed is a zero that reads as the cost of a shift, or the old
// "0 of 13 live", or specialists described as logical roles when the worker plane is on. Extend BANNED when a new wrong claim is found.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FILES = [
  ...fs.readdirSync(__dirname).filter((f) => /^Catalyst-Capstone-.*\.md$/.test(f)).map((f) => path.join(__dirname, f)),
  path.join(__dirname, 'Catalyst-Judge-Walkthrough.md'),
  path.join(ROOT, 'docs', 'Catalyst-Reference-Architecture.md'),
  path.join(__dirname, 'cxo-fallback', 'Catalyst-Capstone-CXO-Fallback.md'),
  ...[
    path.join(__dirname, 'frontier', 'Presenter-brief.md'),
    path.join(__dirname, 'frontier', 'README.md'),
    path.join(__dirname, 'frontier', 'rehearsal', 'Catalyst-The-Monday-Shift-Rehearsal.md'),
    path.join(__dirname, 'frontier', 'rehearsal', 'Catalyst-The-Monday-Shift-Presenter-Cut.md'),
    path.join(__dirname, 'frontier', 'rehearsal', 'Catalyst-Architecture-and-Design-Choices.md'),
  ].filter((p) => fs.existsSync(p)),
  // The text read out of each Demo capture is the product's own wording: a wrong claim on the screen is caught here too.
  ...(fs.existsSync(path.join(__dirname, 'shots', 'demo')) ? fs.readdirSync(path.join(__dirname, 'shots', 'demo')).filter((f) => f.endsWith('.png.md')).map((f) => path.join(__dirname, 'shots', 'demo', f)) : []),
  path.join(ROOT, 'README.md'),
  path.join(__dirname, 'README.md'),
  ...['README.md', 'SCREENS.md'].map((f) => path.join(ROOT, 'mockup', f)).filter((f) => fs.existsSync(f)),
  ...(fs.existsSync(path.join(ROOT, 'docs')) ? fs.readdirSync(path.join(ROOT, 'docs')).filter((f) => f.endsWith('.md')).map((f) => path.join(ROOT, 'docs', f)) : []),
  // The Section D white paper and its companions.
  ...['', 'dissemination', 'submission', 'evidence'].flatMap((dir) => {
    const at = path.join(ROOT, 'thought-leadership', dir);
    return fs.existsSync(at) ? fs.readdirSync(at).filter((f) => f.endsWith('.md')).map((f) => path.join(at, f)) : [];
  }),
];

const BANNED = [
  [/\b(0|zero) of 13 (systems )?(are |is )?live\b/i, 'no system is live: four of thirteen are live stand-ins'],
  [/\bInference\s+(cost\s+)?US\$0\.00\b|US\$0\.00 of inference/i, 'a Flux shift costs nothing: its specialists have a measured cost'],
  [/\bno AI cost\b|\bcosts? nothing\b|(?<![-\w])zero cost\b/i, 'no AI cost: workers use measured tokens'],
  [/\b(not separately deployed|logical runtime roles?|logical roles?, not (separately )?deployed)/i, 'specialists are only logical roles: they run as real workers when the plane is on'],
  [/scale[- ]to[- ]zero[^.\n]{0,60}(design intent|not (yet )?built)/i, 'scale to zero is built and measured; only portfolio scale is design intent'],
  [/\bFlux (shift )?(adds|costs|has) (no|zero) (inference|tokens|cost)/i, 'a shift has specialist tokens and dollars, measured'],
  [/\b0 tokens\b/i, 'a live shift counts tokens: say the engine uses none'],
  // Dollars are never measured: tokens, calls and seconds are measured, and the dollars are priced from them at list rates. No engine-scoping excuse.
  [/\bmeasured (cost|spend|dollars?|US\$)|US\$[\d.,]+(\/day| a day| a shift)?,? (is |are )?measured\b|\bagainst (a )?measured US\$|\bcosts? measured\b/i, 'dollars are priced from measured use, never "measured"', false],
  [/\b(spend|costs?|dollars?) (is|are) measured\b|\b(seconds|tokens)(,| and) (cost|dollars?|spend) (is |are )?measured\b|\bmeasured[^.\n]{0,40}\bcosts? about US\$|\bcost\?\s+It is measured\b|\bWorkers: measured,? priced\b/i, 'dollars are priced from measured use, never "measured": tokens and seconds are the measured part', false],
  [/\bnothing runs between tasks\b/i, 'the gateway keeps one replica warm: say "no specialist runs between tasks"', false],
  [/\bdid the overnight work\b/i, 'the scheduler is off by default: the engine does not run overnight by itself', false],
  [/\bworker (spend|usage) is counted apart\b|apart from the modelled run[- ]rate/i, 'worker usage has its own panel and also feeds the Flux runtime line of the run cost', false],
  // Nothing is filed, so a patent claim would be false. A quoted mention, as in guidance that says never to write "patent pending", is allowed.
  [/(?<!["'“‘`])\bpatent[- ]pending\b|(?<!["'“‘`])\bpatented\b/i, 'nothing is filed: never call Flux or Catalyst "patent pending" or "patented"', false],
];

// A hit is fine when the same line scopes the zero to the engine, to the plane being off, or to an earlier build.
const SCOPED = /\b(engine|plane is off|no worker plane|workers? (are|is) off|earlier build|earlier capture|deterministic shift|when no worker)\b/i;

let bad = 0;
for (const file of FILES) {
  fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, i) => {
    for (const [re, why, allowScope = true] of BANNED) {
      if (re.test(line) && !(allowScope && SCOPED.test(line))) {
        bad += 1;
        console.log(`${path.relative(ROOT, file)}:${i + 1}: ${why}\n    ${line.trim().slice(0, 220)}`);
      }
    }
  });
}
console.log(bad ? `\n${bad} line(s) carry a claim the live worker plane made untrue.` : `claims check: ${FILES.length} files clean`);
process.exit(bad ? 1 : 0);
