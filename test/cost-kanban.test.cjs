'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {workday} = require('../src/supervisor.cjs');

class El {
  constructor(tag) { this.tag = tag; this.children = []; this.textContent = ''; this.className = ''; this.style = {}; this.dataset = {}; }
  append(...n) { this.children.push(...n); }
  replaceChildren(...n) { this.children = []; this.append(...n); }
  setAttribute() {}
  addEventListener() {}
  querySelectorAll() { return []; }
  text() { return [this.textContent, ...this.children.map(n => n.text())].join(' '); }
}
const ids = {};
const document = {getElementById: id => ids[id] ||= new El('div'), createElement: t => new El(t), createElementNS: (_, t) => new El(t), querySelectorAll: () => []};

test('cost drivers keep modelled, measured and unavailable evidence apart', async () => {
  const window = {};
  runInNewContext(readFileSync(require.resolve('../public/outcomes.js'), 'utf8'), {window, document});
  window.outcomes.draw(await workday('pressure', 'cost-drivers'));
  const t = ids.costDrivers.text();
  assert.match(t, /Modelled gross difference/);
  assert.match(t, /USD 29\.60/);
  assert.match(t, /0 model calls/);
  assert.match(t, /Unknown, not USD 0|unknown, not USD 0/);
  assert.match(t, /No observed benefit/);
});

test('kanban lanes show holds, human waits, unrequested work and per-card evidence', async () => {
  const ctx = {window: {}, document, starfield: {draw() {}, replay() {}}, milestones: {}};
  const result = runInNewContext(readFileSync(require.resolve('../public/panels.js'), 'utf8') + ';panels', ctx);
  for (const [name, lanes] of [['missing', [1, 2, 0, 0]], ['pressure', [0, 4, 1, 0]]]) {
    result.draw(await workday(name, 'kanban-' + name), false, true);
    const cols = ids.board.children;
    assert.equal(cols.length, 5);
    const counts = cols.map(c => Number(c.children[0].children[1].textContent));
    assert.deepEqual(counts.slice(0, 4), lanes);
  }
  assert.match(ids.board.text(), /Owner: /);
  assert.match(ids.kanbanSummary.text(), /Temporary specialists/);
});
