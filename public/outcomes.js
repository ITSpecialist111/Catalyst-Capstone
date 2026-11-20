'use strict';

(() => {
  // Minutes are illustrative preparation budgets per work item, not case KPIs or timings.
  const streams = [
    {id:'startup.check', label:'Site start-up', field:'document', owner:'Site lead', manual:18, assisted:10,
      target:'Case target: 40% less time to activation. From a 7-month baseline, that would be 4.2 months per site. Compare like sites from the same start milestone; a checklist is not an activation.'},
    {id:'recruitment.review', label:'Recruitment support', field:'cohortBehind', owner:'Site clinician', manual:25, assisted:15,
      target:'Case target: reach 75% of planned recruitment. Compare aggregate enrolment with the site target for the same period. A staff briefing does not count as an enrolment.'},
    {id:'monitoring.schedule', label:'Risk-based monitoring', field:'monitoringFlag', owner:'Clinical research associate', manual:15, assisted:10,
      target:'Case target: 30% lower monitoring cost. Compare cost per monitored site over equivalent periods and risk mix. A locally scheduled review is not an avoided visit.'},
    {id:'query.route', label:'Query resolution', field:'queryOutstanding', owner:'Data manager', manual:12, assisted:8,
      target:'Pilot question: how many days elapse per resolved query? Establish a baseline with the data manager. A routed clarification is not a closed query.'},
    {id:'ctis.prepare', label:'CTIS preparation', field:'amendmentReady', owner:'Sponsor signatory', manual:30, assisted:20,
      target:'Pilot question: how much preparation time is needed per amendment packet? Compare like amendments. A draft checklist is neither sponsor sign-off nor submission.'}
  ];
  const rate = 48; // Hypothetical USD per preparation hour, not a wage or a service tariff.
  const groups = {A:'Technical design', B:'Communication', C:'Stakeholder engagement', D:'Contribution'};
  const states = {'awaiting-human':'Awaiting human review', 'checked':'Checked locally', 'scheduled-locally':'Scheduled locally'};
  const money = n => n == null ? 'Not applicable' : `USD ${n.toFixed(2)}`;
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  function summarize(receipt) {
    if (![receipt?.board, receipt?.events, receipt?.holds].every(Array.isArray)) return null;
    const {board, events, holds} = receipt;
    const rows = streams.map(s => {
      const items = board.filter(b => b?.capabilityId === s.id);
      return {...s, items, assigned:items.length, pending:items.filter(i => i.state === 'awaiting-human').length,
        citations:items.reduce((n, i) => n + (Array.isArray(i.sources) ? i.sources.length : 0), 0),
        held:holds.some(h => typeof h === 'string' && h.startsWith(`Missing ${s.field} signal:`)),
        minutes:items.length * (s.manual - s.assisted)};
    });
    const site = /^[A-Z]{2}-[0-9]{2}$/.test(receipt.siteId) ? receipt.siteId : 'unspecified site';
    const scenario = ['pressure','routine','missing'].includes(receipt.scenario) ? receipt.scenario : 'unspecified scenario';
    const calls = receipt.ledger?.modelCalls;
    return {rows, basis:`${receipt.sample ? 'Public sample' : 'Synthetic shift'} · ${site} · ${scenario}`,
      total:board.length, active:rows.filter(r => r.assigned).length, events:events.length, holds:holds.length,
      pending:rows.reduce((n,r) => n + r.pending, 0), roles:events.filter(e => e?.kind === 'specialist-created').length,
      cited:board.filter(b => Array.isArray(b?.sources) && b.sources.length > 0).length,
      calls:Number.isSafeInteger(calls) && calls >= 0 ? calls : null};
  }

  function economics(model, stream = 'all', state = 'all') {
    let items = 0, pending = 0, manual = 0, assisted = 0;
    const breakdown = [];
    for (const row of model.rows) {
      if (stream !== 'all' && stream !== row.id) continue;
      const matched = row.items.filter(i => state === 'all' || i.state === state);
      if (!matched.length) continue;
      items += matched.length;
      pending += matched.filter(i => i.state === 'awaiting-human').length;
      manual += row.manual * matched.length;
      assisted += row.assisted * matched.length;
      breakdown.push({label:row.label, n:matched.length, manual:row.manual, assisted:row.assisted});
    }
    const assistedUsd = assisted * rate / 60;
    return {items, pending, manual, assisted, manualUsd:manual * rate / 60, assistedUsd,
      unitUsd:items ? assistedUsd / items : null, breakdown};
  }

  function matrix(m) {
    const ctis = m.rows.find(r => r.id === 'ctis.prepare');
    return [
      ['A1','Architecture',`Trace the site-scoped plan across ${count(m.active,'assigned workstream')}.`,'One site receipt is not a scale test.'],
      ['A2','Design trade-offs',`Compare fixed checks with ${count(m.roles,'temporary specialist')} created for this shift.`,'Compare alternative designs on the same workload.'],
      ['A3','Security and responsible AI',`Inspect ${count(m.pending,'pending decision')} and ${count(m.holds,'missing-signal hold')}.`,'A human gate is not proof of consent or identity.'],
      ['A4','Implementation',`${m.cited} of ${m.total} work items carry source references.`,'References do not validate clinical accuracy.'],
      ['A5','Operations',`The shift contains ${count(m.events,'runtime event')}.`,'Use repeated runs for latency percentiles and reliability.'],
      ['A6','AI and evaluation',`Model calls in this receipt: ${m.calls ?? 'not recorded'}. Compare deterministic checks with a drafting alternative.`,'Model quality needs a blinded, adjudicated comparison.'],
      ['A7','Autonomy',`${count(m.active,'workstream')} selected; ${count(m.holds,'signal hold')}. Compare with another scenario.`,'A missing signal must not authorise work.'],
      ['B1','Narrative','Start with the activation delay; use the graph to connect a work item to a pilot question.','The proposed pilot is not an achieved outcome.'],
      ['B2','Audience','Show the clinician a human gate and the finance lead the cost per prepared item.','Validate both explanations with their intended audience.'],
      ['B3','Demonstration',`Use this ${m.total}-item board and keep the shift brief as a fallback.`,'Rehearse the transition to the recorded example.'],
      ['B4','Questions and answers','Contrast a prepared checklist with a signed, submitted amendment.','Collect actual questions and test the answers.'],
      ['B5','Delivery','Rehearse one workstream selection and leave time for questions.','Presentation timing is not recorded here.'],
      ['B6','Written communication','Compare the end-of-shift brief with the board and its source references.','Have a reviewer check clarity and currency.'],
      ['B7','Quantitative reasoning',`Separate ${count(m.total,'receipt item')} from the assumed preparation minutes.`,'No observed savings or clinical KPI is supplied.'],
      ['C1','Discovery','Ask the site lead where activation time is lost; agree the start and end milestones.','A fixture does not establish a pilot baseline.'],
      ['C2','Handling disagreement',`Use the sponsor boundary: ${count(ctis.pending,'CTIS item')} awaiting review in this shift.`,'Demonstrate the boundary; document the stakeholder response separately.'],
      ['C3','Influence','Propose a read-only shadow pilot with independent review before expansion.','The receipt is not stakeholder acceptance.'],
      ['D1','Substance','Explain a reusable site-scoped check and how it stops on missing evidence.','Add an independently verified engagement example.'],
      ['D2','Publication readiness','Pair a reproducible synthetic run with its assumptions and limitations.','Obtain privacy and publication clearance separately.'],
      ['D3','Reach','Identify an audience and a channel for a cleared artifact.','Independent evidence of delivery or acceptance is still needed.']
    ];
  }

  function el(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function box(cls, ...children) {
    const n = el('div', null, cls);
    n.append(...children);
    return n;
  }
  function card(value, label) {
    return box('cost-card', el('b', value), el('span', label));
  }
  function entry(title, body) {
    return box('compact-item', el('b', title), el('p', body));
  }
  function select(label, options) {
    const control = el('select');
    const wrapper = el('label', `${label}: `);
    for (const [value, text] of options) {
      const option = el('option', text);
      option.value = value;
      control.append(option);
    }
    wrapper.append(control);
    return {wrapper, control};
  }
  function svg(tag, attrs, text) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k,v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text != null) n.textContent = text;
    return n;
  }
  function renderGraph(root, m) {
    const filter = select('Show workstreams', [['all','All workstreams'],['assigned','Assigned this shift'],['other','Not assigned this shift']]);
    const chart = svg('svg', {class:'roi-graph', viewBox:'0 0 540 330', role:'group', 'aria-label':'Illustrative preparation minutes difference by workstream'});
    const detail = box('roi-detail');
    detail.setAttribute('aria-live', 'polite');
    root.replaceChildren(el('p', `${m.basis} · ${count(m.total,'work item')} · ${count(m.holds,'missing-signal hold')}`,'small'),
      el('p','How much preparation time might change? Each point shows the assumed manual minutes minus assisted minutes, multiplied by this shift’s item count. It does not measure clinical benefit or financial return.'),
      box('sf-toolbar', filter.wrapper), el('p','Select a point for the case target, denominator and owner. Keyboard: Tab to a point, then press Enter or Space.','small'),
      box('roi-body', box('roi-graph-shell', chart), detail));
    let selected = null;
    function plot() {
      const shown = m.rows.filter(r => filter.control.value === 'all' || (filter.control.value === 'assigned') === Boolean(r.assigned));
      const max = Math.max(10, ...m.rows.map(r => r.minutes));
      const x = value => 175 + 315 * value / max;
      chart.replaceChildren(svg('text',{x:175,y:22,class:'roi-axis-label'},'Preparation difference (minutes, illustrative)'));
      for (const value of [0,max/2,max]) {
        chart.append(svg('line',{x1:x(value),x2:x(value),y1:52,y2:298,class:'roi-grid-line'}),
          svg('text',{x:x(value),y:45,'text-anchor':'middle',class:'roi-axis-label'},String(value)));
      }
      const nodes = [];
      function choose(row) {
        selected = row.id;
        for (const [id, n] of nodes) {
          n.setAttribute('class', id === selected ? 'roi-node active' : 'roi-node');
          n.setAttribute('aria-pressed', String(id === selected));
        }
        detail.replaceChildren(entry(row.label, `${count(row.assigned,'work item')} · ${count(row.pending,'pending decision')} · ${count(row.citations,'source reference')}. ${row.held ? 'Signal missing: held for the study lead.' : !row.assigned ? 'No assignment in this receipt.' : ''}`),
          entry('Preparation model',`${row.assigned} × (${row.manual} manual − ${row.assisted} assisted minutes per item) = ${row.minutes} minutes. Both time budgets are assumptions, not measured labour.`),
          entry('Break-even test', row.assigned ? `At an assumed USD ${rate}/hour, ${row.minutes} minutes would be worth ${money(row.minutes * rate / 60)}. Added costs above that would outweigh the modelled time difference for this workstream this shift.` : 'No assigned items to model.'),
          entry(`Pilot measure · ${row.owner}`, row.target));
      }
      shown.forEach((row, i) => {
        const y = 76 + i * 53;
        const n = svg('g',{class:'roi-node', role:'button', tabindex:0, 'aria-label':`${row.label}, ${count(row.assigned,'item')}, ${row.minutes} illustrative minutes`});
        n.append(svg('rect',{x:0,y:y-21,width:539,height:42,fill:'transparent'}),
          svg('text',{x:8,y:y+4},row.label), svg('line',{x1:x(0),x2:x(row.minutes),y1:y,y2:y,class:'roi-axis'}),
          svg('circle',{cx:x(row.minutes),cy:y,r:8,fill:row.assigned ? 'var(--teal)' : 'var(--muted)'}),
          svg('text',{x:x(row.minutes)+15,y:y+4},String(row.minutes)));
        n.addEventListener('click', () => choose(row));
        n.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(row); }
        });
        nodes.push([row.id,n]);
        chart.append(n);
      });
      if (shown.length) choose(shown.find(r => r.id === selected) || shown[0]);
      else detail.replaceChildren(entry('No matching workstreams','Choose another filter to inspect a workstream.'));
    }
    filter.control.addEventListener('change', plot);
    plot();
  }

  function renderEconomics(root, m) {
    const stream = select('Workstream', [['all','All workstreams'], ...m.rows.map(r => [r.id,r.label])]);
    const state = select('Work item status', [['all','All statuses'], ...Object.entries(states)]);
    const result = box('alignment-list');
    result.setAttribute('aria-live','polite');
    root.replaceChildren(el('p',`${m.basis} · ${count(m.total,'work item')}. Unit: one assigned preparation item, not one completed clinical outcome.`),
      box('sf-toolbar', stream.wrapper, state.wrapper), result,
      entry('Cost basis',`Illustration only: minutes × USD ${rate} per hour ÷ 60. Both paths use the same assumed labour rate. Excludes hosting, inference, sign-off and implementation. No billed spend, realised savings or total ROI is available.`));
    function update() {
      const e = economics(m, stream.control.value, state.control.value);
      result.replaceChildren(el('p',`${e.items} of ${m.total} items match · ${count(e.pending,'pending decision')}`,'small'));
      if (!e.items) {
        result.append(entry('No matching items','There is no denominator for a unit cost. Change a filter to compare items.'));
        return;
      }
      result.append(box('cost-summary', card(money(e.manualUsd),'Manual preparation estimate'),
        card(money(e.assistedUsd),'Assisted preparation estimate'), card(money(e.unitUsd),'Assisted estimate per item')),
        entry('Minutes behind the comparison', e.breakdown.map(b => `${b.label}: ${b.n} × (${b.manual} manual / ${b.assisted} assisted)`).join('; ') + ` minutes. Total: ${e.manual} manual / ${e.assisted} assisted minutes.`));
    }
    for (const s of [stream,state]) s.control.addEventListener('change', update);
    update();
  }

  function renderCostDrivers(root, m, receipt) {
    const e = economics(m), l = receipt.ledger || {};
    const diff = e.manualUsd - e.assistedUsd, max = Math.max(0.01, ...m.rows.map(r => r.assigned * r.assisted * rate / 60));
    const bars = box('cost-bars');
    for (const r of m.rows) {
      const usd = r.assigned * r.assisted * rate / 60;
      const fill = box('cost-fill'); fill.style.width = `${Math.max(usd ? 3 : 0, Math.round(100 * usd / max))}%`;
      const track = box('cost-track', fill);
      bars.append(box('cost-bar-row', el('b', r.label), track, el('span', `${money(usd)} · ${count(r.assigned,'item')}`)));
    }
    const row = (cat, value, basis, kind) => box('compact-item', el('span', kind, 'status-dot ' + (kind === 'measured' ? 'ready' : 'partial')), el('b', `${cat}: ${value}`), el('p', basis));
    root.replaceChildren(el('p', `${m.basis}. Modelled labour is separated from measured usage and from unavailable billing.`),
      box('cost-summary', card(money(e.manualUsd),'Modelled manual preparation'), card(money(e.assistedUsd),'Modelled assisted preparation'),
        card(money(diff),'Modelled gross difference'), card(e.manual ? `${(e.assisted / e.manual * 100).toFixed(0)}%` : 'n/a','Assisted share of manual time'),
        card(money(e.unitUsd),'Assisted estimate per item')),
      el('h3','Modelled preparation cost by workstream'), bars,
      el('h3','Cost categories and their evidence'),
      row('Inference', `${l.modelCalls ?? 'not recorded'} model calls, ${l.inputTokens ?? '—'} in / ${l.outputTokens ?? '—'} out tokens`, 'Counted by the deterministic shift runtime. Zero model use is not zero platform cost.', 'measured'),
      row('Usage drivers', `${count(m.active,'workstream')}, ${count(m.roles,'temporary specialist')}, ${count(m.events,'runtime event')}, ${count(m.cited,'source-linked item')}`, 'Counted from this receipt.', 'measured'),
      row('People time', `${money(e.assistedUsd)} assisted vs ${money(e.manualUsd)} manual`, `Assumed minutes at USD ${rate}/hour. Not payroll, a tariff or realised savings.`, 'modelled'),
      row('Hosting, storage and network', 'not measured here', 'Container Apps, registry and storage billing is outside the receipt.', 'unavailable'),
      row('Voice, avatar and telephony', 'not measured here', 'Speech, D-ID and ACS are separate channels with separate meters.', 'unavailable'),
      row('Azure billed actual', 'see Azure Cost Management', 'Shown only when the billing probe succeeds. Access denied or not queried means unknown, not USD 0.', 'unavailable'),
      entry('Break-even test', diff > 0 ? `Added recurring cost above ${money(diff)} for this shift would outweigh the modelled preparation difference. Compare at the same item count and a verified rate.` : 'No assigned items, so there is no modelled difference.'),
      entry('Not a return', 'No observed benefit, case KPI or total ROI is claimed. Case targets remain targets until measured in a pilot.'));
  }

  function renderMatrix(root, m) {
    const rows = matrix(m);
    const filter = select('Rubric section',[['all','All sections'], ...Object.entries(groups)]);
    const table = el('table', null, 'small');
    const caption = el('caption');
    caption.setAttribute('aria-live','polite');
    const header = el('tr');
    for (const title of ['Criterion','Evidence to inspect','Limit or next step']) {
      const cell = el('th',title); cell.scope = 'col'; header.append(cell);
    }
    const head = el('thead'); head.append(header);
    const body = el('tbody'); table.append(caption,head,body);
    root.replaceChildren(el('p',`${m.basis}. These rows map programme criteria to evidence or work still needed. They do not award scores.`),
      box('sf-toolbar',filter.wrapper), table);
    function update() {
      const matches = rows.filter(([id]) => filter.control.value === 'all' || id[0] === filter.control.value);
      caption.textContent = `${matches.length} of ${rows.length} criteria`;
      body.replaceChildren(...matches.map(([id,label,proof,limit]) => {
        const tr = el('tr'), th = el('th',`${id} · ${label}`);
        th.scope = 'row';
        tr.append(th,el('td',proof,'compact-item'),el('td',limit,'compact-item'));
        return tr;
      }));
    }
    filter.control.addEventListener('change', update);
    update();
  }

  function draw(receipt) {
    const model = summarize(receipt);
    for (const [id, render] of [['outcomeGraph',renderGraph],['unitEconomics',renderEconomics],['costDrivers',(r,m) => renderCostDrivers(r,m,receipt)],['paperMatrix',renderMatrix]]) {
      const root = document.getElementById(id);
      if (!root) continue;
      if (model) render(root,model);
      else root.replaceChildren(el('p','Awaiting a synthetic shift receipt.','small'));
    }
  }
  if (typeof window !== 'undefined') window.outcomes = {draw};
  if (typeof module !== 'undefined' && module.exports) module.exports = {draw,summarize,economics,matrix};
})();
