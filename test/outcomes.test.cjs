'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {workday} = require('../src/supervisor.cjs');
const {summarize, economics, matrix} = require('../public/outcomes.js');
const sample = require('../public/sample.json');

const shift = scenario => workday(scenario, `test-outcomes-${scenario}`);

test('routine: cost only the one assigned check; unassigned work has no unit cost', async () => {
  const m = summarize(await shift('routine'));
  assert.deepEqual([m.active,m.total,m.pending,m.roles,m.holds], [1,1,0,0,0]);
  assert.equal(economics(m,'startup.check','checked').unitUsd, 8);
  assert.equal(economics(m,'ctis.prepare').unitUsd, null);
  assert.equal(m.rows.filter(r => r.minutes !== 0).length, 1);
});

test('pressure: distinguish preparation items from decisions, and apply both filters before dividing', async () => {
  const receipt = await shift('pressure');
  const m = summarize(receipt), all = economics(m), pending = economics(m,'all','awaiting-human');
  assert.deepEqual([m.total,m.active,m.roles,m.pending,m.cited,m.holds], [5,5,2,4,5,0]);
  assert.deepEqual([all.manual,all.assisted,all.manualUsd,all.assistedUsd,all.unitUsd], [100,63,80,50.4,10.08]);
  assert.deepEqual([pending.items,pending.manual,pending.assisted,pending.unitUsd], [4,85,53,10.6]);
  assert.equal(economics(m,'ctis.prepare','awaiting-human').assistedUsd, 16);
  assert.equal(economics(m,'ctis.prepare','scheduled-locally').unitUsd, null);
  assert.equal(m.rows.reduce((n,r) => n + r.minutes,0), all.manual - all.assisted);

  // The totals must follow the actual cards, not a lookup by scenario or an average of workstreams.
  const amended = summarize({...receipt, board:[...receipt.board,receipt.board.at(-1)]});
  assert.equal(economics(amended).unitUsd, 66.4 / 6);
});

test('missing: retain the recruitment hold without inventing an item, cost, or rubric award', async () => {
  const m = summarize(await shift('missing'));
  assert.deepEqual([m.total,m.pending,m.roles,m.holds], [2,2,0,1]);
  const held = m.rows.filter(r => r.held);
  assert.deepEqual(held.map(r => [r.id,r.assigned,r.minutes]), [['recruitment.review',0,0]]);
  assert.deepEqual(economics(m).breakdown.map(b => b.label), ['Site start-up','Query resolution']);
  const rows = matrix(m);
  assert.deepEqual(rows.map(r => r[0]), [
    'A1','A2','A3','A4','A5','A6','A7','B1','B2','B3','B4','B5','B6','B7','C1','C2','C3','D1','D2','D3'
  ]);
  assert.match(rows.find(([id]) => id === 'A3')[2], /2 pending decisions and 1 missing-signal hold/);
  assert.match(rows.at(-1)[3], /evidence of delivery or acceptance is still needed/);
});

// Only the DOM surface the renderer uses. No browser service, global mutation or fixture writes.
class Element {
  constructor(tag) {
    this.tag = tag; this.children = []; this.attrs = {}; this.listeners = {}; this.textContent = '';
  }
  append(...nodes) {
    if (this.tag === 'select' && !this.children.length) this.value = nodes[0]?.value;
    this.children.push(...nodes);
  }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  setAttribute(name,value) { this.attrs[name] = String(value); }
  addEventListener(name,fn) { this.listeners[name] = fn; }
  all(tag) { return [...(this.tag === tag ? [this] : []), ...this.children.flatMap(n => n.all(tag))]; }
  text() { return [this.textContent,...this.children.map(n => n.text())].join(' '); }
}

test('browser API: select SVG workstreams, change filters, then replace the sample with a missing-signal receipt', async () => {
  const ids = ['outcomeGraph','unitEconomics','paperMatrix'];
  const panels = Object.fromEntries(ids.map(id => [id, new Element('div')]));
  const document = {getElementById:id => panels[id], createElement:t => new Element(t), createElementNS:(_,t) => new Element(t)};
  const window = {};
  runInNewContext(readFileSync(require.resolve('../public/outcomes.js'),'utf8'), {window,document});
  window.outcomes.draw(sample);
  const {outcomeGraph:graph,unitEconomics:units,paperMatrix:paper} = panels;
  assert.match(graph.text(), /Public sample/);
  const points = graph.all('g'), ctis = points.at(-1);
  assert.equal(points.length,5);
  assert.equal(ctis.attrs.tabindex,'0');
  let prevented = false;
  ctis.listeners.keydown({key:' ',preventDefault(){ prevented = true; }});
  assert.ok(prevented);
  assert.equal(ctis.attrs['aria-pressed'],'true');
  assert.equal(points[0].attrs['aria-pressed'],'false');
  assert.match(graph.text(), /Sponsor signatory/);
  points[0].listeners.click();
  assert.match(graph.text(), /4\.2 months per site/);

  const change = (select,value) => { select.value = value; select.listeners.change(); };
  change(units.all('select')[0],'ctis.prepare');
  assert.match(units.text(), /1 of 5 items match/);
  change(units.all('select')[1],'scheduled-locally');
  assert.match(units.text(), /no denominator/i);
  assert.equal(paper.all('tbody')[0].children.length,20);
  change(paper.all('select')[0],'D');
  assert.match(paper.text(), /3 of 20 criteria/);
  assert.equal(paper.all('tbody')[0].children.length,3);

  window.outcomes.draw(await shift('missing'));
  change(graph.all('select')[0],'other');
  assert.equal(graph.all('g').length,3);
  assert.match(graph.text(), /Signal missing: held/);
  assert.doesNotMatch(graph.text(), /Public sample/);
  assert.equal(paper.all('tbody').length,1);
  window.outcomes.draw(null);
  assert.ok(ids.every(id => panels[id].text().includes('Awaiting a synthetic shift receipt')));
});
