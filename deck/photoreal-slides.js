'use strict';
// Photoreal slides for the Live-Visual deck, reused by the Takeaway and Panel decks.
//
// Design: restrained, premium type on dark graphite or very light studio grey, one accent (the teal indicator lamp of the
// renders). The plates, cut-outs and films tell the story; all text is native and editable, never baked into an image.
// Morph: objects that continue across adjacent slides carry the same `!!name` (Selection Pane) on both slides. Morph moves,
// scales and dissolves the raster; only the films contain a true 3D geometry change.
const PR = require('./photoreal');
const { actEu: A, pilot: P, text: T } = require('./facts');

const C = {
  dark: '0F1213', light: 'E7E9EB', white: 'F4F6F7', ink: '14181B',
  mistD: 'AEB8BE', mistL: '55606A', tealD: '55C7BB', tealL: '09645E', hairD: '2C3338', hairL: 'C4CACF',
};
const F = { light: 'Segoe UI Light', semi: 'Segoe UI Semibold', body: 'Segoe UI' };

// Geometry (inches, slide 10 x 5.625). Windows are 16:9 so a plate or film is shown whole, flush to the right and bottom edge.
// FILM goes with a one-line headline, WIN2 with a two-line headline; text columns on the left stay at least 0.4in clear of them.
const FILM = { x: 3.1, y: 1.74375, w: 6.9, h: 3.88125 };
const WIN2 = { x: 3.5556, y: 2.0, w: 6.4444, h: 3.625 };
const COL = 2.2; // width of the left text column beside FILM
const H1 = 32, H2 = 28; // headline sizes: one line / two lines

module.exports = function visuals(ctx) {
  const { base, finish, transition, film, CGI_NOTE, DEMO_URL, DEMO_HOST } = ctx;

  // ------------------------------------------------------------ helpers
  const ink = (dark) => (dark ? C.white : C.ink);
  const mist = (dark) => (dark ? C.mistD : C.mistL);
  const teal = (dark) => (dark ? C.tealD : C.tealL);
  // A soft line break reads as nothing to text extraction ("studysupervisor"), so the run before it gets a trailing space.
  const txt = (s, text, o) => {
    if (Array.isArray(text)) {
      text = text.map((r, i) => {
        const next = text[i + 1];
        return next && next.options && next.options.softBreakBefore && !/\s$/.test(r.text) ? { ...r, text: r.text + ' ' } : r;
      });
    }
    return s.addText(text, Object.assign({ margin: 0, fontFace: F.body, valign: 'top', fit: 'none' }, o));
  };

  function kicker(s, text, dark) {
    txt(s, text.toUpperCase(), { x: 0.5, y: 0.5, w: 7, h: 0.22, fontSize: 9.5, bold: true, charSpacing: 4, color: teal(dark), objectName: '!!kicker' });
  }
  function headline(s, content, dark, o = {}) {
    txt(s, content, Object.assign({ x: 0.5, y: 0.76, w: 9, h: 0.9, fontFace: F.light, fontSize: H1, color: ink(dark), objectName: '!!headline', lineSpacingMultiple: 0.95 }, o));
  }
  const hero = (dark, extra = {}) => ({ options: Object.assign({ fontFace: F.semi, color: teal(dark) }, extra) });
  // Two lines on purpose: "Illustrative CGI render." / "Synthetic data." keeps the footer inside narrow columns.
  function note(s, dark, o = {}) {
    const lines = o.text ? [o.text] : ['Illustrative CGI render.', 'Synthetic data.'];
    txt(s, lines.map((t, i) => ({ text: t, options: { breakLine: i < lines.length - 1 } })), { x: o.x === undefined ? 0.5 : o.x, y: o.y === undefined ? 5.05 : o.y, w: o.w || 2.3, h: o.h || 0.36, fontSize: 9, color: mist(dark), objectName: 'render-note' });
  }
  function plateAt(s, pl, r, name) {
    s.addImage({ path: pl.file, src: pl.src, x: r.x, y: r.y, w: r.w, h: r.h, altText: pl.alt, objectName: name });
  }
  // A 16:9 plate covering a rectangle, cropped (never stretched) around a focus point (0-1).
  function plateCover(s, pl, r, fx, fy, name) {
    const wf = Math.max(r.w, (r.h * 16) / 9), hf = (wf * 9) / 16;
    s.addImage({ path: pl.file, src: pl.src, x: r.x, y: r.y, w: wf, h: hf, sizing: { type: 'crop', x: (wf - r.w) * fx, y: (hf - r.h) * fy, w: r.w, h: r.h }, altText: pl.alt, objectName: name });
  }
  async function cut(s, name, pose, p, o = {}) {
    const c = await PR.cutout(name, pose, { shadow: o.shadow !== false });
    const g = PR.place(c, p);
    s.addImage({ path: c.file, src: c.src, x: g.x, y: g.y, w: g.w, h: g.h, altText: o.alt || c.alt, objectName: o.name || '!!' + name });
    return g;
  }
  const go = (s, o) => {
    if (o && o.morph) {
      transition(s, 'morph', o.ms || 1800);
      const m = MORPH_NOTE[s._def.id];
      if (m) s._def.notes = `${m}\n${s._def.notes}`;
    } else if (o && o.fade) transition(s, 'fade');
  };
  const defOf = (id, kickerText, title, dark, extra = {}) => Object.assign({ id, kicker: kickerText, title, dark, bg: dark ? C.dark : C.light, foot: false, minutes: '', notes: NOTES[id] }, extra);
  const plain = (t) => t.replace(/\n/g, ' ');

  // Stage directions for slides entered by Morph (added to the notes only when the Morph is on). Honest wording: Morph moves,
  // scales and dissolves the raster; it is not a 3D change. Only the films contain a true 3D geometry change.
  const MORPH_NOTE = {
    portfolio: '[Transition: PowerPoint Morph. The opening picture scales and dissolves into this one. Morph moves and fades the render; it is not a 3D change.]',
    clocks: '[Transition: PowerPoint Morph. The vial and the foil pack, the work, shrink and move to the right; the gate, the part that does not move, fades in on the left. Morph scales and dissolves the render; it is not a 3D change.]',
    idea: '[Transition: PowerPoint Morph. The single gate from the previous slide scales and dissolves into the row of gates. Morph moves and fades the render; it is not a 3D change.]',
    components: '[Transition: PowerPoint Morph. The four controls dissolve into four display tiles from the same camera. Morph dissolves the raster; it is not a 3D change.]',
    flux: '[Transition: PowerPoint Morph between two renders of the same dock from the same camera: the module that was seated has moved out. Morph dissolves the raster; it is not a 3D change.]',
    cockpit: '[Transition: PowerPoint Morph. The dock scene scales and dissolves into the four physical controls, the first frame of the film that follows. Morph dissolves the raster; it is not a 3D change. The film that follows does reshape the geometry.]',
  };

  // ------------------------------------------------------------ notes: the talk-tracks are kept; sentences that described
  // the old illustrations are adapted to what is on screen now, and stage directions are in [brackets].
  const NOTES = {
    work: `Good morning. I'm going to take you through one question: what would it be worth if the people running our clinical trials stopped spending their days chasing paper, and what would we need to trust before we let software help?
The case is a Brussels-area pharmaceutical sponsor with 120 concurrent trials across 900 European sites. Every month shaved from a Phase III programme is worth tens of millions of euros. Keep that sentence in your head.
What I'll show you is called Catalyst: an autonomous study supervisor that owns the follow-through on site operations, right up to the point where a human has to decide. It never makes the decision. That boundary is the whole design.
[The picture is an illustrative CGI render on synthetic data, not a photograph of a real facility. The short film starts by itself, plays once and holds: a slow focus pull from the foil pack to the sample vial.]`,
    portfolio: `Four numbers from the case set the scene. A Brussels-area sponsor with 120 trials running at the same time, across 900 sites in Belgium, the Netherlands, Germany, Spain and Poland. Site start-up takes seven months on average.
Notice what kind of problem this is. Nothing here is about discovering a molecule. It's coordination: who has the delegation log, which contract is stuck, which site is behind on enrolment, which query has been open for two weeks. At 900 sites that is a lot of people holding a lot of small loose ends.
A note on honesty: these are the case's scenario figures. The seven months is a baseline we use, not an industry statistic. The rows of sample tubes are a metaphor, not a count of trials or sites.`,
    paper: `Three symptoms, one root cause. Start-up takes seven months because activation depends on documents, delegation logs, contracts and approvals, and someone has to notice which one is missing. Recruitment misses its target in about half of trials, and the shortfall is spotted late. Monitoring follows the calendar rather than the risk.
The root cause is the same: clinical research associates, data managers and site leads spend most of their time on follow-through. Chasing a document, a query, a visit date. Nobody has capacity to own the follow-through, so it falls between people. That is the gap Catalyst fills. None of it needs software to make a medical decision.`,
    clocks: `This is the slide I'd most like a regulatory colleague to challenge, because it's where an over-promise would live.
At the top left are the statutory clocks: validation within ten days, Part I and Part II assessments within 45 days each, and a request for information gives the sponsor twelve days to answer or the application lapses in every member state concerned. No software shortens those, and we do not claim it will. In the ACT EU report for ${A.period}, the real median from submission to decision was ${A.days} days, down from ${A.earlier.days} days in the previous quarter's report (${A.earlier.period}) and ${A.earliest.days} days in the ${A.earliest.period} report. They are different reports, so I'm not averaging them.
Below them is where the seven months really leaks: documents, contracts, queries, scheduling. The forty percent target lives entirely in that controllable work. It is about the time we control, not the time the regulator controls. In the picture, the gate is the part that does not move, and the vial and the foil pack, the work around it, are the part that can.
[Source for the median: ${T.source} (${A.url}). ${T.currencyCheck}]`,
    idea: `Here is the idea in one sentence, and I'll ask you to hold me to it: agents own the follow-through, humans own the decision.
[The film starts by itself: the camera advances along a row of closed glass gates, each with an amber lamp. No gate opens. It is an illustrative CGI render.]
Everything Catalyst does on its own, monitoring, drafting, preparing, checking and routing, happens up to a gate like these. Signature, submission and participant contact stop there and a human decides.
We express it as autonomy levels. Level two recommends and site staff decide. Level three acts and escalates blockers. Level four is autonomous, and only for reversible, internal actions such as scheduling a remote review. No level signs, submits or touches a participant. Be precise about this out loud: Catalyst prepares work up to the gate.`,
    ops: `Five operations, taken straight from the case. For each one, think about where it stops. Picture each as a keyed module at the dock: it has its own level and its own hard stop.
Site start-up, level three: tracks regulatory and contract documents and raises a specific blocker; it cannot activate a site. Recruitment, level two: flags an aggregate shortfall and drafts a briefing for site staff; no health-record access, no prescreening, no participant contact. Risk-based monitoring, level four: turns an operational flag into a reversible remote-review task. Query resolution, level three: routes a draft clarification to the data manager; it cannot amend EDC data. CTIS preparation, level three: assembles the amendment cover checklist for the sponsor; only the sponsor signatory signs, and nothing is transmitted.`,
    flux: `This is the architectural idea behind the efficiency story. Rather than keep a standing team of specialist agents running all day, Flux creates a specialist only when a task needs one.
A module sits in its keyed seat only for the task: a role opens, scoped to one site, a tool, a knowledge source and a connector attach for this task only, evidence comes back, and the role is released. What remains is a receipt.
No idle agents, no stale context, no standing permissions. Be precise about the claim: these specialists are logical runtime roles, not separately deployed containers, and Flux itself makes zero model calls: it is deterministic and has no model client. The module is a metaphor for a scoped role.`,
    cockpit: `[Switch to the live Mission Control here.]
If a digital worker is going to own real jobs, somebody has to be able to see what she is doing. Mission Control is that view. The film starts by itself: four machined controls take the shape of Mission Control components, a KPI, a pending approval, the operating graph and a work card, and then the camera moves through the monitor into a Mission Control screen. It is a render for orientation, and it shows an earlier build of the interface. What you will see next is the real application, the redesigned Mission Control, running on synthetic Zennevalle data.
In the live app, open the Catalyst lens on Overview. It is simple first: the Waiting-on-you hero, the decisions waiting on a person, none of them decided for you; four supporting numbers, work in flight, what it costs per week, the modelled value per month and the engine, which has made zero model calls; and a provenance badge on every number: Synthetic, Estimated, Measured, Target or Sourced. Every headline unfolds into the detail behind it. The menu reads Overview, Flux, Gates, Work, Impact, Cost, Mind, Network, Voice and Profile, and the Operations lens holds the portfolio, studies and sites, signals, regulatory, systems, people and digest.
The line to land: this is the cockpit for a digital worker. A person can supervise a worker they can see.`,
    controls: `A digital worker needs a cockpit, so here is what that means in two steps. First, four physical controls on a light grey surface: a status light, a latched gate, an optic and a blank ticket. They stand for four things a supervisor needs at a glance. They have no display faces yet.
[This is an illustrative CGI render, not a product photograph. The next slide is a PowerPoint Morph into the same scene.]`,
    components: `Each control becomes a component of Mission Control: a KPI card, a pending human request, the operating graph, and a work card for one unit of work. The tiles are crops of an earlier build of Mission Control on synthetic data. The same four components exist in the redesigned interface you will see in the live app, a headline number with its provenance badge, a request waiting in Gates, the Network graph and a card on the Work board, but they look different there. The number of nodes in the graph is a count of graph nodes, not of trials or sites.
[For the live deck: the film A4_widget_morph reshapes the geometry of these four controls in 3D.]`,
    trace: `Trust in a digital worker rests on evidence, so this shows what every shift leaves behind. Follow the chain on the left: a signal, its scope, its source, a finding, a gate, a decision, a receipt, and at the end, audit ready. The strip of paper is that receipt.
The key phrase is ordered trace. Every checkpoint carries a workflow ID, a site scope, a source reference and an elapsed time. If a number or an approval cannot be traced, it does not count. For anyone worried about good clinical practice, an audit or EU AI Act transparency, this is the slide to show: the worker doesn't just do the job, it leaves a record an auditor can follow. That is evidence of traceability, not a compliance claim.`,
    surfaces: `[Show the Teams, voice and avatar path only if it is configured; otherwise describe it and do not claim a live call or session.]
There is one governed core, and three human surfaces: Teams, voice, and an avatar. The monitor on the desk stands for any of them. The design choice that matters is what is shared. It is the same Catalyst underneath, with the same tools and the same gates on every surface. The avatar is not a separate, looser bot. A request that needs an approval needs the same approval whether it arrives in chat, on a call or through the avatar. People choose how they want to engage; the controls don't change.
[The monitor in the render shows an earlier build of the interface; the live app is the redesigned Mission Control.]`,
    chassis: `Now the part that makes this a platform and not a one-off. Underneath Catalyst is a chassis. Read the stack on the left from the bottom: the governance foundation is fixed. On top sit swappable domain layers. Finance is a digital CFO worker, which we built the same way. Clinical site operations is Catalyst. And the top layer is a next domain, an empty slot waiting for the next job.
On the right, a module leaves its seat on the same optical core and returns: the domain is swappable, the chassis never moves. Flux runs the work, governance stays fixed, the domain changes. When someone asks what about another process, the answer is that we change the domain layer and keep the controls.`,
    targets: `Here are the business case boundaries, drawn clearly. Three targets from the case. Site start-up from seven months to 4.2, forty percent faster, and the statutory clocks do not move. Trials reaching their recruitment target from about half to seventy-five percent. Monitoring cost down thirty percent. These are targets. None is an achieved result, and the demo labels them that way. The controls in the picture have no display faces yet, on purpose: nothing has been measured.
The only economic figure the product computes is modest on purpose: a modelled estimate of about US$${P.valuePerMonth} a month of preparation-time value, at ${P.confidencePct} percent confidence, against about US$${P.costPerMonth} a month to run, labelled Estimated. It is modelled, not billed spend, and it is not savings or ROI.
The ask is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline, so that in ninety days we argue about evidence rather than impressions.`,
    close: `Close on the idea. Look at the picture: one closed gate in close-up. The amber lamp says a decision is waiting, and the keyway beside it is empty: the key is held by a named human, not by Catalyst. That is the point. Catalyst takes the follow-through, the chasing and the assembling, and leaves every decision with a named human.
The next step is small and safe: a ninety-day shadow pilot, named gate owners, and an agreed baseline. Thank you, and let's take your questions.
[Illustrative CGI render on synthetic data. Nothing is being opened, approved or submitted.]`,
  };

  // ------------------------------------------------------------ slides
  async function work(o) {
    const def = defOf('work', 'Capstone · Case Study 7', 'Every month is worth tens of millions.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'Every month is worth ' }, Object.assign({ text: 'tens of millions.' }, hero(true))], true, { fontSize: 34, h: 0.62 });
    txt(s, 'Euros per Phase III month: the case premise, not a result.', { x: 0.5, y: 1.4, w: 6, h: 0.25, fontSize: 11, italic: true, color: C.mistD });
    plateAt(s, await PR.plate('H1'), FILM, '!!scene');
    film(s, Object.assign({ key: 'A5', name: 'film-work', loop: false }, FILM));
    txt(s, [
      { text: 'Catalyst', options: { bold: true, color: C.white, breakLine: true } },
      { text: 'An autonomous study' },
      { text: 'supervisor for clinical-trial', options: { softBreakBefore: true } },
      { text: 'site operations.', options: { softBreakBefore: true, breakLine: true } },
      { text: ' ', options: { fontSize: 9, breakLine: true } },
      { text: 'Agents own', options: { color: C.mistD } },
      { text: 'the follow-through.', options: { color: C.mistD, softBreakBefore: true, breakLine: true } },
      { text: ' ', options: { fontSize: 5, breakLine: true } },
      { text: 'Humans own', options: { color: C.mistD } },
      { text: 'the decision.', options: { color: C.mistD, softBreakBefore: true } },
    ], { x: 0.5, y: 1.84, w: 2.3, h: 2.8, fontSize: 11.5, color: C.mistD, paraSpaceAfter: 3 });
    note(s, true);
    finish(s, def, '- Every month is worth tens of millions.\n- Euros per Phase III month: the case premise, not a result.\n- Catalyst: an autonomous study supervisor for clinical-trial site operations.\n- Agents own the follow-through. Humans own the decision.');
    return s;
  }

  async function portfolio(o) {
    const def = defOf('portfolio', 'The scale of the problem', '120 trials. 900 sites.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    plateCover(s, await PR.plate('S4'), { x: 3.95, y: 0, w: 6.05, h: 5.625 }, 0.62, 0.5, '!!scene');
    txt(s, [
      { text: '120', options: { color: C.white } }, { text: ' trials.', options: { color: C.mistD, breakLine: true } },
      { text: '900', options: { color: C.white } }, { text: ' sites.', options: { color: C.mistD } },
    ], { x: 0.5, y: 0.9, w: 3.3, h: 1.9, fontFace: F.light, fontSize: 44, objectName: '!!headline', lineSpacingMultiple: 0.95 });
    txt(s, [
      { text: 'Five countries: BE, NL, DE, ES, PL.', options: { breakLine: true } },
      { text: 'Seven months average site start-up' },
      { text: '(case baseline).', options: { softBreakBefore: true } },
    ], { x: 0.5, y: 3.0, w: 3.1, h: 1.0, fontSize: 12, color: C.mistD, paraSpaceAfter: 4 });
    txt(s, 'Scenario figures from Case Study 7. Zennevalle\u00A0Pharma\u00A0NV is a fictional sponsor; every name, site and number is synthetic. The tubes are a\u00A0metaphor, not a count of trials or sites.', { x: 0.5, y: 3.88, w: 3.1, h: 1.05, fontSize: 10, italic: true, color: C.mistD });
    note(s, true);
    finish(s, def, '- 120 trials. 900 sites.\n- Five countries: BE, NL, DE, ES, PL. Seven months average site start-up (case baseline).\n- Scenario figures from Case Study 7; the sponsor is fictional; the tubes are a metaphor, not a count.');
    return s;
  }

  async function paper(o) {
    const def = defOf('paper', 'The problem', 'The most expensive clinical people are chasing paper.', false);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, false);
    headline(s, [{ text: 'The most expensive clinical people', options: { breakLine: true } }, Object.assign({ text: 'are chasing paper.' }, hero(false))], false, { w: 6.4, h: 0.95, fontSize: H2 });
    txt(s, 'Nobody owns the follow-through.', { x: 0.5, y: 2.75, w: 4.3, h: 0.4, fontFace: F.semi, fontSize: 16, color: C.ink });
    txt(s, [
      { text: 'Seven months to start up a site (case baseline).', options: { breakLine: true } },
      { text: 'Recruitment misses its target in about half of trials (case\u00A0baseline).', options: { breakLine: true } },
      { text: 'Monitoring follows the calendar, not the risk.', options: {} },
    ], { x: 0.5, y: 3.3, w: 4.3, h: 1.2, fontSize: 12, color: C.mistL, paraSpaceAfter: 5 });
    await cut(s, 'blister', 'a', { cx: 6.5, bottom: 4.85, objW: 2.7 }, { name: '!!blister' });
    await cut(s, 'vial', 'a', { cx: 8.3, bottom: 4.75, objH: 3.6 }, { name: '!!vial' });
    note(s, false);
    finish(s, def, '- The most expensive clinical people are chasing paper.\n- Nobody owns the follow-through.\n- Seven months to start up a site (case baseline); recruitment misses its target in about half of trials; monitoring follows the calendar, not the risk.');
    return s;
  }

  async function clocks(o) {
    const def = defOf('clocks', 'The honest nuance', 'Some clocks cannot be compressed. The work around them can.', false);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, false);
    headline(s, [{ text: 'Some clocks cannot be compressed.', options: { breakLine: true } }, Object.assign({ text: 'The work around them can.' }, hero(false))], false, { w: 7.0, h: 0.95, fontSize: H2 });
    txt(s, [
      { text: 'FIXED BY REGULATION', options: { bold: true, fontSize: 9, charSpacing: 3, color: C.tealL, breakLine: true } },
      { text: 'Validation up to 10 days. Part I 45 days. Part II 45 days.', options: { fontSize: 11, color: C.mistL } },
      { text: 'A request for information must be answered within 12 days.', options: { fontSize: 11, color: C.mistL, softBreakBefore: true } },
      { text: `Real median, submission to decision, for scale: ${A.days} days (${A.quarter.replace(' ', '\u00A0')}, ACT EU).`, options: { fontSize: 11, color: C.mistL, softBreakBefore: true } },
    ], { x: 0.5, y: 2.2, w: 4.4, h: 1.3, paraSpaceAfter: 3 });
    txt(s, [
      { text: 'THE CONTROLLABLE WORK', options: { bold: true, fontSize: 9, charSpacing: 3, color: C.tealL, breakLine: true } },
      { text: 'Documents, contracts, queries,', options: { fontSize: 11, color: C.mistL } },
      { text: 'scheduling, recruitment signals.', options: { fontSize: 11, color: C.mistL, softBreakBefore: true, breakLine: true } },
      { text: 'The 40% start-up target lives here.', options: { fontSize: 11, bold: true, color: C.ink } },
    ], { x: 0.5, y: 3.7, w: 4.4, h: 1.0, paraSpaceAfter: 3 });
    await cut(s, 'gate', 'a', { cx: 6.25, bottom: 4.7, objH: 2.85 }, { name: '!!gate' });
    await cut(s, 'blister', 'b', { cx: 7.85, bottom: 4.7, objW: 1.35 }, { name: '!!blister' });
    await cut(s, 'vial', 'b', { cx: 8.9, bottom: 4.65, objH: 1.5 }, { name: '!!vial' });
    txt(s, 'FIXED', { x: 5.25, y: 4.95, w: 2.0, h: 0.2, fontSize: 9.5, bold: true, charSpacing: 3, color: C.mistL, align: 'center' });
    txt(s, 'CONTROLLABLE', { x: 7.125, y: 4.95, w: 2.5, h: 0.2, fontSize: 9.5, bold: true, charSpacing: 3, color: C.mistL, align: 'center' });
    note(s, false);
    finish(s, def, `- Fixed by regulation: validation up to 10 days; Part I 45 days; Part II 45 days; reply to a request for information within 12 days; real median, submission to decision, for scale: ${A.days} days (${A.quarter}, ACT EU).\n- The controllable work: documents, contracts, queries, scheduling, recruitment signals. The 40% start-up target lives here.`);
    return s;
  }

  async function idea(o) {
    const def = defOf('idea', 'The idea', 'Agents own the follow-through.\nHumans own the decision.', false);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, false);
    headline(s, [{ text: 'Agents own the follow-through.', options: { breakLine: true } }, Object.assign({ text: 'Humans own the decision.' }, hero(false))], false, { w: 6.2, h: 0.95, fontSize: H2 });
    const lv = [['L2', 'Recommend', ['The agent proposes;', 'site staff decide.']], ['L3', 'Act, escalate blockers', ['The agent acts within scope;', 'humans clear blockers.']], ['L4', 'Autonomous', ['Reversible, internal', 'actions only.']]];
    lv.forEach(([l, t, d], i) => {
      const y = 2.02 + i * 0.8;
      txt(s, l, { x: 0.5, y, w: 0.5, h: 0.4, fontFace: F.light, fontSize: 20, color: C.tealL, valign: 'top' });
      txt(s, [{ text: t, options: { bold: true, fontSize: 12.5, color: C.ink, breakLine: true } }, { text: d[0], options: { fontSize: 10.5, color: C.mistL } }, { text: d[1], options: { fontSize: 10.5, color: C.mistL, softBreakBefore: true } }], { x: 1.05, y, w: 2.3, h: 0.72 });
    });
    txt(s, [{ text: 'No level signs, submits' }, { text: 'or contacts a participant.', options: { softBreakBefore: true } }], { x: 0.5, y: 4.4, w: 2.8, h: 0.45, fontSize: 10.5, italic: true, color: C.tealL });
    // The row of gates is the same object as the single gate of the previous slide (Morph name !!gate): one gate becomes many.
    plateAt(s, await PR.plate('H3'), WIN2, '!!gate');
    film(s, Object.assign({ key: 'A2', name: 'film-gates', loop: false }, WIN2));
    note(s, false);
    finish(s, def, '- Agents own the follow-through. Humans own the decision.\n- L2 recommend; L3 act and escalate blockers; L4 autonomous for reversible, internal actions only.\n- No level signs, submits or contacts a participant.');
    return s;
  }

  const OPS = [['Site start-up', 'L3', 'Cannot activate a site.'], ['Recruitment', 'L2', 'No health records, no participant contact.'],
    ['Risk-based monitoring', 'L4', 'Reversible, internal tasks only.'], ['Query resolution', 'L3', 'Cannot amend EDC data.'], ['CTIS preparation', 'L3', 'Sponsor signs; nothing is transmitted.']];

  async function ops(o) {
    const def = defOf('ops', 'What Catalyst does', 'Five operations. Each with an autonomy level and a hard stop.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'Five operations.', options: { breakLine: true } }, Object.assign({ text: 'Each with an autonomy level and a hard stop.' }, hero(true))], true, { h: 0.95, fontSize: H2 });
    // Rows are as tall as their text (title + one or two lines) with an even gap, so nothing crowds and nothing orphans.
    const BREAKS = { Recruitment: ['No health records,', 'no participant contact.'], 'CTIS preparation': ['Sponsor signs;', 'nothing is transmitted.'] };
    let y = 2.02;
    OPS.forEach(([name, lvl, stop]) => {
      const lines = BREAKS[name] || [stop];
      const h = 0.22 + 0.165 * lines.length;
      txt(s, lvl, { x: 0.5, y, w: 0.5, h: 0.4, fontFace: F.light, fontSize: 20, color: C.tealD });
      txt(s, [{ text: name, options: { bold: true, fontSize: 12, color: C.white, breakLine: true } }, ...lines.map((t, k) => ({ text: t, options: { fontSize: 10, color: C.mistD, softBreakBefore: k > 0 } }))], { x: 1.05, y, w: 2.3, h });
      y += h + 0.07;
    });
    txt(s, [{ text: 'Autonomy levels are design intent,' }, { text: 'not regulatory validation.', options: { softBreakBefore: true } }], { x: 0.5, y: y + 0.03, w: 2.9, h: 0.32, fontSize: 9, italic: true, color: C.mistD });
    plateAt(s, await PR.plate((o && o.plate) || 'S1'), WIN2, '!!scene');
    note(s, true);
    finish(s, def, OPS.map(([n, l, st]) => `- ${n} (${l}): ${st}`).join('\n') + '\n- Autonomy levels are design intent, not regulatory validation.');
    return s;
  }

  const BENEFITS = [['No idle agents', 'Nothing runs between tasks.'], ['No stale context', 'Each role starts clean.'], ['No standing permissions', 'Access ends with the task.'], ['0 model calls', 'Flux makes none.']];

  async function flux(o) {
    const def = defOf('flux', 'The engine: Flux', 'No standing agents.\nFlux specialists exist only for the task.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'No standing agents.', options: { breakLine: true } }, Object.assign({ text: 'Flux specialists exist only for the task.' }, hero(true))], true, { h: 0.95, fontSize: H2 });
    BENEFITS.forEach(([t, d], i) => {
      txt(s, [{ text: t, options: { bold: true, fontSize: 12, color: C.white, breakLine: true } }, { text: d, options: { fontSize: 10.5, color: C.mistD } }], { x: 0.5, y: 2.0 + i * 0.59, w: 2.6, h: 0.5 });
    });
    txt(s, [{ text: 'Logical runtime roles,' }, { text: 'not separate containers.', options: { softBreakBefore: true } }], { x: 0.5, y: 4.4, w: 2.6, h: 0.4, fontSize: 10, italic: true, color: C.mistD });
    plateAt(s, await PR.plate((o && o.plate) || 'S2'), WIN2, '!!scene');
    note(s, true);
    finish(s, def, '- No standing agents. Flux specialists exist only for the task.\n' + BENEFITS.map(([t, d]) => `- ${t}: ${d}`).join('\n') + '\n- Logical runtime roles, not separate containers.');
    return s;
  }

  // o.noA4: the controls-to-components beat is shown as the two slides before (take-away deck), so only the A3 film plays here.
  async function cockpit(o) {
    const noA4 = !!(o && o.noA4);
    const def = defOf('cockpit', 'Live demo · 15 minutes', 'Mission Control: the cockpit for a digital worker.', true);
    if (noA4) def.notes = def.notes.replace(/The film starts by itself: four machined controls[^.]*\. /, 'The film starts by itself: the camera moves through the monitor into a Mission Control screen. ');
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'Mission Control: ' }, Object.assign({ text: 'the cockpit for a digital worker.' }, hero(true))], true, { fontSize: 30, h: 0.62 });
    // The first frame of A4 is the S5 scene. The plate under the film gives the Morph from the previous slide something to land on,
    // and it is the still shown if the film cannot play.
    const hasA4 = !noA4 && !!PR.film('A4');
    if (hasA4) plateAt(s, await s5plate(), FILM, '!!scene');
    const ok4 = hasA4 && film(s, Object.assign({ key: 'A4', name: 'film-controls', loop: false, alt: 'Film: four machined controls reshape into four display tiles, a KPI, a pending request, the operating graph and a work card, drawn from an earlier build of the interface. Illustrative CGI render.' }, FILM));
    const ok3 = film(s, Object.assign({ key: 'A3', name: 'film-screen', loop: false, chain: ok4, alt: 'Film: the camera dollies from an oblique view of a desk monitor to a front-on view that fills the frame with a Mission Control screen, an earlier build of the interface, on synthetic data. Illustrative CGI render.' }, FILM));
    if (!hasA4 && !ok3) plateAt(s, await PR.plate('H4'), FILM, '!!scene');
    txt(s, noA4
      ? [{ text: 'The camera moves through the monitor into a Mission Control screen, on synthetic data.' }]
      : [
        { text: 'Four machined controls' },
        { text: 'take the shape of', options: { softBreakBefore: true } },
        { text: 'Mission Control components.', options: { softBreakBefore: true, breakLine: true } },
        { text: ' ', options: { fontSize: 6, breakLine: true } },
        { text: 'Then the camera enters' },
        { text: 'a Mission Control screen,', options: { softBreakBefore: true } },
        { text: 'on synthetic data.', options: { softBreakBefore: true } },
      ], { x: 0.5, y: 1.84, w: COL, h: 1.6, fontSize: 11, color: C.mistD });
    txt(s, noA4 ? 'The screen in the render is an earlier build of the interface.' : 'The screen and tiles in the renders are an earlier build of the interface.', { x: 0.5, y: noA4 ? 2.62 : 3.3, w: COL, h: 0.5, fontSize: 9, italic: true, color: C.mistD });
    // The link breaks at the dots and slashes of the address, one part per line, each part clickable.
    const dot = DEMO_HOST.indexOf('.'), slash = DEMO_HOST.indexOf('/');
    const link = { url: DEMO_URL, tooltip: 'Open Mission Control' };
    const part = (t, last) => ({ text: t, options: { color: C.tealD, underline: { style: 'sng' }, hyperlink: link, breakLine: !last } });
    txt(s, [
      { text: 'Switch to the live app', options: { bold: true, color: C.white, fontSize: 11.5, breakLine: true } },
      part(DEMO_HOST.slice(0, dot)), part(DEMO_HOST.slice(dot, slash)), part(DEMO_HOST.slice(slash), true),
    ], { x: 0.5, y: noA4 ? 3.3 : 3.9, w: COL, h: 1.1, fontSize: 12, paraSpaceAfter: 2 });
    note(s, true);
    finish(s, def, `- Mission Control: the cockpit for a digital worker.\n- ${noA4 ? 'The camera moves through the monitor into a Mission Control screen, on synthetic data.' : 'Four machined controls take the shape of Mission Control components; then the camera enters a Mission Control screen, on synthetic data.'}\n- The screen in the render is an earlier build of the interface.\n- Live app: ${DEMO_URL}\n- Switch to the live demo here.`);
    return s;
  }

  const CONTROLS = ['A status light', 'A latched gate', 'An optic', 'A blank ticket'];
  const COMPONENTS = ['A KPI card', 'A pending human request', 'The operating graph', 'A work card'];
  // The MANIFEST alt text calls the surface graphite; in the render it is light grey.
  const s5plate = async () => Object.assign({}, await PR.plate('S5'), { alt: 'Four physical controls on a light grey surface before their display faces are revealed: a status light, a latched gate, an optic and a blank ticket. Illustrative CGI render.' });

  // Take-away deck: a Morph pair, physical controls (S5) then real components (S6), same camera.
  async function controls(o) {
    const def = defOf('controls', 'Mission Control · the cockpit', 'Start with four physical controls.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'Start with ' }, Object.assign({ text: 'four physical controls.' }, hero(true))], true, { fontSize: 30, h: 0.62 });
    plateAt(s, await s5plate(), FILM, '!!scene');
    txt(s, CONTROLS.map((t, i) => ({ text: t, options: { color: C.white, breakLine: i < CONTROLS.length - 1 } })), { x: 0.5, y: 1.75, w: 2.2, h: 1.5, fontSize: 12, paraSpaceAfter: 6 });
    txt(s, 'No display faces yet.', { x: 0.5, y: 3.6, w: 2.2, h: 0.3, fontSize: 10, italic: true, color: C.mistD });
    note(s, true);
    finish(s, def, '- Start with four physical controls.\n' + CONTROLS.map((t) => `- ${t}`).join('\n') + '\n- No display faces yet.');
    return s;
  }

  async function components(o) {
    const def = defOf('components', 'Mission Control · the cockpit', 'Each becomes an interface component.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'Each becomes ' }, Object.assign({ text: 'an interface component.' }, hero(true))], true, { fontSize: 30, h: 0.62 });
    const s6 = await PR.plate('S6');
    plateAt(s, Object.assign({}, s6, { alt: 'Four flat glass and metal display tiles on a light grey surface showing a KPI, a pending request, the operating graph and a work card, drawn from an earlier build of the interface. Illustrative CGI render.' }), FILM, '!!scene');
    txt(s, COMPONENTS.map((t, i) => ({ text: t, options: { color: C.white, breakLine: i < COMPONENTS.length - 1 } })), { x: 0.5, y: 1.75, w: 2.2, h: 1.5, fontSize: 12, paraSpaceAfter: 6 });
    txt(s, 'Illustrative components, drawn from an earlier build of the interface.', { x: 0.5, y: 3.6, w: 2.2, h: 0.75, fontSize: 10, italic: true, color: C.mistD });
    note(s, true);
    finish(s, def, '- Each becomes an interface component.\n' + COMPONENTS.map((t) => `- ${t}`).join('\n') + '\n- Illustrative components, drawn from an earlier build of the interface (synthetic data).');
    return s;
  }

  const STEPS = ['Signal', 'Scope', 'Source', 'Finding', 'Gate', 'Decision', 'Receipt', 'Audit ready'];

  async function trace(o) {
    const def = defOf('trace', 'The audit trail', 'Every shift leaves an ordered trace.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'Every shift leaves ' }, Object.assign({ text: 'an ordered trace.' }, hero(true))], true, { fontSize: H1, h: 0.62 });
    txt(s, STEPS.map((t, i) => ({ text: `0${i + 1}   ${t}`, options: { breakLine: i < STEPS.length - 1, color: i === STEPS.length - 1 ? C.tealD : C.white } })), { x: 0.5, y: 1.85, w: COL, h: 2.3, fontSize: 11.5, paraSpaceAfter: 4 });
    txt(s, [{ text: 'Every checkpoint carries' }, { text: 'a workflow ID, a site scope,', options: { softBreakBefore: true } }, { text: 'a source and an elapsed time.', options: { softBreakBefore: true, breakLine: true } }, { text: 'Traceability, not a compliance claim.', options: { italic: true } }], { x: 0.5, y: 3.95, w: 2.5, h: 0.95, fontSize: 10, color: C.mistD, paraSpaceAfter: 2 });
    plateAt(s, await PR.plate('S3'), FILM, '!!scene');
    note(s, true);
    finish(s, def, '- Every shift leaves an ordered trace.\n- ' + STEPS.join(' → ') + '\n- Every checkpoint carries a workflow ID, a site scope, a source and an elapsed time.');
    return s;
  }

  async function surfaces(o) {
    const def = defOf('surfaces', 'One governed core', 'Same Catalyst, same gates, different human surfaces.', false);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, false);
    headline(s, [{ text: 'Same Catalyst, same gates,', options: { breakLine: true } }, Object.assign({ text: 'different human surfaces.' }, hero(false))], false, { fontSize: H2, h: 0.95 });
    ['Teams', 'Voice', 'Avatar'].forEach((t, i) => txt(s, t, { x: 0.5, y: 2.02 + i * 0.55, w: 2.4, h: 0.45, fontFace: F.light, fontSize: 24, color: C.ink }));
    txt(s, [{ text: 'The same approval is needed' }, { text: 'on every channel.', options: { softBreakBefore: true, breakLine: !!(o && o.takeaway) } }, ...(o && o.takeaway ? [{ text: 'Status: next two slides.', options: { softBreakBefore: true } }] : [])], { x: 0.5, y: 3.95, w: 2.8, h: o && o.takeaway ? 0.6 : 0.5, fontSize: 10.5, color: C.mistL });
    txt(s, [{ text: 'The monitor in the render shows' }, { text: 'an earlier build of Mission Control.', options: { softBreakBefore: true } }], { x: 0.5, y: o && o.takeaway ? 4.62 : 4.5, w: 2.8, h: 0.4, fontSize: 9, italic: true, color: C.mistL });
    const h4 = await PR.plate('H4');
    plateAt(s, Object.assign({}, h4, { alt: 'A desk with a monitor showing an earlier build of Mission Control, a keyboard and a mouse. Illustrative CGI render.' }), WIN2, '!!scene');
    note(s, false);
    finish(s, def, '- Teams. Voice. Avatar.\n- Same Catalyst, same gates, different human surfaces.\n- A request that needs an approval needs the same approval on every surface.\n- The monitor in the render shows an earlier build of the interface.');
    return s;
  }

  const LAYERS = [['Next domain', 'An empty slot'], ['Clinical site operations', 'Catalyst'], ['Finance', 'A digital CFO worker'], ['Governance foundation', 'Fixed']];

  async function chassis(o) {
    const def = defOf('chassis', 'The platform', 'The chassis is fixed. The domain is swappable.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'The chassis is fixed. ' }, Object.assign({ text: 'The domain is swappable.' }, hero(true))], true, { fontSize: H1, h: 0.62 });
    LAYERS.forEach(([t, d], i) => {
      txt(s, [{ text: t.toUpperCase(), options: { bold: true, fontSize: 8, charSpacing: 1, color: i === 3 ? C.tealD : C.mistD, breakLine: true } }, { text: d, options: { fontSize: 11.5, color: C.white } }], { x: 0.5, y: 1.9 + i * 0.62, w: COL, h: 0.5 });
    });
    plateAt(s, await PR.plate('H2'), FILM, '!!scene');
    film(s, Object.assign({ key: 'A1', name: 'film-chassis', loop: true }, FILM));
    note(s, true);
    finish(s, def, '- The chassis is fixed. The domain is swappable.\n' + LAYERS.map(([t, d]) => `- ${t}: ${d}`).join('\n'));
    return s;
  }

  async function targets(o) {
    const def = defOf('targets', 'The business case', 'Targets, not results.', false);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, false);
    headline(s, [{ text: 'Targets, ' }, Object.assign({ text: 'not results.' }, hero(false))], false, { fontSize: 36, h: 0.7 });
    const T = [['Site start-up', '7 → 4.2', 'months', ['40% faster activation.', 'Statutory clocks', 'do not move.']], ['Recruitment', '75%', 'of trials on target', ['From about half today', '(case baseline).', 'A measured baseline', 'comes first.']], ['Monitoring', '−30%', 'cost', ['Risk-based,', 'not calendar-driven.']]];
    T.forEach(([label, n, u, d], i) => {
      const x = 0.5 + i * 2.0;
      txt(s, label.toUpperCase(), { x, y: 1.75, w: 1.9, h: 0.2, fontSize: 8.5, bold: true, charSpacing: 3, color: C.tealL });
      txt(s, [{ text: n, options: { fontFace: F.light, fontSize: 28, color: C.ink, breakLine: true } }, { text: u, options: { fontSize: 11, bold: true, color: C.ink } }], { x, y: 2.0, w: 1.85, h: 0.9 });
      txt(s, d.map((t, k) => ({ text: t, options: { softBreakBefore: k > 0 } })), { x, y: 2.95, w: 1.85, h: 0.8, fontSize: 10, color: C.mistL });
    });
    txt(s, 'Case targets from the brief. None is an achieved result.', { x: 0.5, y: 3.88, w: 5.7, h: 0.25, fontSize: 10, italic: true, color: C.tealL });
    txt(s, [{ text: 'A 90-day shadow pilot, named gate owners,', options: { breakLine: true } }, { text: 'and an agreed baseline.' }], { x: 0.5, y: 4.32, w: 5.7, h: 0.6, fontFace: F.semi, fontSize: 14, color: C.ink });
    const s5 = await PR.plate('S5');
    plateCover(s, Object.assign({}, s5, { alt: 'Detail of a render: two machined controls on a light grey surface, a dark one with a small amber light and a pale one with a vent grille; neither has a display face yet. Illustrative CGI render.' }), { x: 6.75, y: 0, w: 3.25, h: 5.625 }, 0.78, 0.5, '!!scene');
    note(s, false);
    finish(s, def, '- Targets, not results.\n' + T.map(([h, n, u, d]) => `- ${h}: ${n} ${u} (case target). ${d.join(' ')}`).join('\n') + '\n- Case targets from the brief. None is an achieved result.\n- A 90-day shadow pilot, named gate owners, and an agreed baseline.');
    return s;
  }

  async function close(o) {
    const def = defOf('close', 'Close', 'The follow-through, without the decision.', true);
    const s = base(def); go(s, o);
    kicker(s, def.kicker, true);
    headline(s, [{ text: 'The follow-through,', options: { breakLine: true } }, Object.assign({ text: 'without the decision.' }, hero(true))], true, { fontSize: H2, w: 4.7, h: 0.95 });
    plateCover(s, await PR.plate('S7'), { x: 5.4, y: 0, w: 4.6, h: 5.625 }, 0.5, 0.5, '!!scene');
    txt(s, [{ text: 'Next step: a 90-day shadow pilot,' }, { text: 'named gate owners, an agreed baseline.', options: { softBreakBefore: true } }], { x: 0.5, y: 2.3, w: 4.6, h: 0.8, fontSize: 13, color: C.mistD });
    txt(s, 'Questions?', { x: 0.5, y: 3.5, w: 4.2, h: 0.6, fontFace: F.light, fontSize: 28, color: C.tealD });
    note(s, true);
    finish(s, def, '- The follow-through, without the decision.\n- Next step: a 90-day shadow pilot, named gate owners, an agreed baseline.\n- Questions?');
    return s;
  }

  const liveOrder = [() => work(), () => portfolio({ morph: true }), () => paper({ fade: true }), () => clocks({ morph: true }), () => idea({ morph: true }),
    () => ops({ fade: true }), () => flux({ morph: true }), () => cockpit({ morph: true }), () => trace({ fade: true }), () => surfaces({ fade: true }),
    () => chassis({ fade: true }), () => targets({ fade: true }), () => close({ fade: true })];

  return { work, portfolio, paper, clocks, idea, ops, flux, cockpit, controls, components, trace, surfaces, chassis, targets, close, liveOrder, C, F, FILM, WIN2, txt, plateAt, plateCover, cut, note, plain };
};
