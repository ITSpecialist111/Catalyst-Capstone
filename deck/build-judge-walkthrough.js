'use strict';
/**
 * Builds the standalone Panel Judge Walkthrough presentation & its Markdown companion:
 *   - deck/Catalyst-Judge-Walkthrough.pptx  (29 widescreen 13.333" x 7.5" slides, unencrypted ZIP)
 *   - deck/Catalyst-Judge-Walkthrough.md    (Complete text, captions & speaker notes)
 *
 * Combines:
 *   Part I   (Slides 02-12): Belgian Study-District Walkthrough ("The Monday Shift", Stops 01-11)
 *   Part II  (Slides 13-21): Key Catalyst Mission Control Screens with Captions & Explanations (offline, no live login needed)
 *   Part III (Slides 22-23): Catalyst Reference Architecture (MCRA layout) & Measured Worker-Plane Execution
 *   Part IV  (Slides 24-29): Consolidated Backup Slides (3-Stage Rollout + Copy Gate, Executive/Regulatory/Technical Q&A, Accessibility & Inclusion, Transparency Ledger)
 *
 * Enforces Graham Hosking's voice & Catalyst wording rules (British English, zero em/en dashes, zero banned words,
 * dollars always 'priced from measured usage' or 'modelled').
 */

const fs = require('fs');
const path = require('path');
const PptxGenJS = require('./node_modules/pptxgenjs');

const ROOT = path.resolve(__dirname, '..');
const JUDGE_SHOTS = path.join(__dirname, 'shots', 'judge');
const DEMO_SHOTS = path.join(__dirname, 'shots', 'demo');
const MOCKUP_PREVIEWS = path.join(ROOT, 'mockup', 'previews');
const REF_ARCH_PNG = path.join(ROOT, 'docs', 'images', 'catalyst-reference-architecture.png');

function readPngDims(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50) {
    throw new Error(`Expected valid PNG file: ${filePath}`);
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function addContainedImage(pres, slide, imgPath, boxX, boxY, boxW, boxH, matColor) {
  if (matColor) {
    slide.addShape(pres.shapes.RECTANGLE, {
      x: boxX, y: boxY, w: boxW, h: boxH,
      fill: { color: matColor }, line: { color: matColor, width: 0 },
    });
  }
  const { width, height } = readPngDims(imgPath);
  const imgRatio = width / height;
  const boxRatio = boxW / boxH;
  let fitW;
  let fitH;
  if (imgRatio > boxRatio) {
    fitW = boxW;
    fitH = boxW / imgRatio;
  } else {
    fitH = boxH;
    fitW = boxH * imgRatio;
  }
  const fitX = boxX + (boxW - fitW) / 2;
  const fitY = boxY + (boxH - fitH) / 2;
  slide.addImage({ path: imgPath, x: fitX, y: fitY, w: fitW, h: fitH });
}

const OUT_PPTX = path.join(__dirname, 'Catalyst-Judge-Walkthrough.pptx');
const OUT_MD = path.join(__dirname, 'Catalyst-Judge-Walkthrough.md');

const C = {
  navy: '09162A',
  navyCard: '10233F',
  navyBorder: '1E3A5F',
  lightBg: 'F4F7FA',
  white: 'FFFFFF',
  ink: '0F172A',
  slate: '334155',
  mutedDark: '9FB3C8',
  mutedLight: '475569',
  cyan: '38BDF8',
  cyanDark: '0284C7',
  cyanTint: 'E0F2FE',
  amber: 'F5B942',
  amberDark: 'B45309',
  amberTint: 'FEF3C7',
  green: '34D399',
  greenDark: '047857',
  greenTint: 'ECFDF5',
  borderLight: 'CBD5E1',
};

const FONT_HEAD = 'Trebuchet MS';
const FONT_BODY = 'Calibri';

function build() {
  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 inches
  pres.author = 'Graham Hosking';
  pres.company = 'Microsoft · Azure Master Architect Program FY27';
  pres.subject = 'Catalyst (Case Study 7) Panel Judge Review Pack';
  pres.title = 'Catalyst: Belgian Study-District Walkthrough, Mission Control & Reference Architecture';

  const mdSections = [];

  function recordMd(num, kicker, title, bullets, caption, notes) {
    const lines = [
      `## Slide ${String(num).padStart(2, '0')}: ${title}`,
      '',
      `*${kicker}*`,
      '',
      ...bullets.map((b) => `- ${b}`),
    ];
    if (caption) {
      lines.push('', `**Screen / Visual Caption:** ${caption}`);
    }
    if (notes) {
      lines.push('', '**Explanation & Speaker Notes**', '', notes);
    }
    lines.push('');
    mdSections.push(lines.join('\n'));
  }

  function addFooter(s, num, total, dark, rightTag) {
    const fg = dark ? C.mutedDark : C.mutedLight;
    s.addText(`Catalyst · Case Study 7 (Synthetic Data) · Panel Judge Review Pack`, {
      x: 0.45, y: 7.12, w: 7.5, h: 0.24, margin: 0,
      fontFace: FONT_BODY, fontSize: 9.5, color: fg,
    });
    s.addText(`${rightTag}   |   Slide ${String(num).padStart(2, '0')} / ${total}`, {
      x: 8.1, y: 7.12, w: 4.78, h: 0.24, margin: 0, align: 'right',
      fontFace: FONT_BODY, fontSize: 9.5, bold: true, color: fg,
    });
  }

  const TOTAL = 29;
  let slideNo = 0;

  // =========================================================================
  // SLIDE 01: COVER & JUDGE REVIEW GUIDE
  // =========================================================================
  {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.navy };

    // Subtle framing border
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.35, y: 0.32, w: 12.63, h: 6.86,
      fill: { color: C.navy, transparency: 100 },
      line: { color: C.navyBorder, width: 1.25 },
    });

    s.addText('AZURE MASTER ARCHITECT CAPSTONE · CASE STUDY 7 · JUDGE REVIEW PACK', {
      x: 0.65, y: 0.62, w: 11.8, h: 0.28, margin: 0,
      fontFace: FONT_HEAD, fontSize: 11, bold: true, charSpacing: 3, color: C.cyan,
    });
    s.addText('Catalyst: Autonomous Study Supervision Under Human Control', {
      x: 0.65, y: 0.98, w: 11.8, h: 0.85, margin: 0,
      fontFace: FONT_HEAD, fontSize: 33, bold: true, color: C.white,
    });
    s.addText('A self-contained offline walkthrough of the Belgian study district, Catalyst Mission Control, the Azure Reference Architecture, and panel backup material. No live tenant sign-in is required.', {
      x: 0.65, y: 1.92, w: 11.4, h: 0.62, margin: 0,
      fontFace: FONT_BODY, fontSize: 14.5, color: C.mutedDark,
    });

    const parts = [
      ['PART I · SLIDES 02 TO 12', 'Belgian Study-District Walkthrough', 'Eleven camera stops from a fictional Belgian canal at 06:00 through the staffed trial centre, five study pavilions, dispatch conservatory, and operator laptop to the CMO pilot mandate.', C.cyan],
      ['PART II · SLIDES 13 TO 21', 'Catalyst Mission Control Screens', 'Captured screens from the working product with plain-English captions showing what operators and human gate owners look at, how SHA-256 digests bind drafts, and where AI stops.', C.amber],
      ['PART III · SLIDES 22 TO 23', 'Reference Architecture & Live Proof', 'Full Microsoft-style Reference Architecture mapping Flux (0 model calls), Python Agent Framework workers, Cost Management, Agent 365 observability, Entra ID, and measured runs.', C.green],
      ['PART IV · SLIDES 24 TO 29', 'Rollout, Q&A, Accessibility & Ledger', 'Three-stage Belgian pilot roadmap with the 7-invariant Copy Gate, executive/regulatory/technical Q&A cards, WCAG 2.2 AA & avatar accessibility modes, and our full disclosure ledger.', C.cyan],
    ];

    parts.forEach(([k, t, desc, accent], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.65 + col * 6.08;
      const y = 2.75 + row * 1.78;
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w: 5.88, h: 1.58,
        fill: { color: C.navyCard },
        line: { color: accent, width: 1.5 },
      });
      s.addText(k, { x: x + 0.22, y: y + 0.14, w: 5.4, h: 0.24, margin: 0, fontFace: FONT_HEAD, fontSize: 10, bold: true, charSpacing: 2, color: accent });
      s.addText(t, { x: x + 0.22, y: y + 0.40, w: 5.4, h: 0.34, margin: 0, fontFace: FONT_HEAD, fontSize: 16.5, bold: true, color: C.white });
      s.addText(desc, { x: x + 0.22, y: y + 0.78, w: 5.44, h: 0.68, margin: 0, fontFace: FONT_BODY, fontSize: 11.5, color: C.mutedDark, valign: 'top' });
    });

    s.addText('Provenance key used throughout:  Source (case brief / cited report)  ·  Target (unachieved case goal)  ·  Measured (recorded tokens, calls, seconds, tests)  ·  Priced (measured usage at list rates, not billed)  ·  Modelled (projection from stated assumptions)  ·  Synthetic (fictional Zennevalle Pharma NV data).', {
      x: 0.65, y: 6.44, w: 12.0, h: 0.42, margin: 0,
      fontFace: FONT_BODY, fontSize: 10.5, italic: true, color: C.mutedDark,
    });
    s.addNotes('Welcome to the Catalyst Judge Review Pack for Case Study 7. Rather than requiring judges to sign into a shared live demonstration tenant, this deck brings together the complete Belgian study-district walkthrough, annotated captures of Catalyst Mission Control, the Azure Reference Architecture, and the backup Q&A slides in one self-contained package.');

    recordMd(
      slideNo,
      'Cover & Review Guide',
      'Catalyst: Autonomous Study Supervision Under Human Control',
      parts.map(([k, t, d]) => `**${k} (${t}):** ${d}`),
      'Four-part judge review pack covering the Belgian study-district walkthrough, Mission Control screens, Reference Architecture, and Q&A backups.',
      'This deck provides panel judges with a complete offline review path alongside the gated Section D white-paper website and the repository source.'
    );
  }

  // =========================================================================
  // PART I: BELGIAN STUDY-DISTRICT WALKTHROUGH (STOPS 01 TO 11 -> SLIDES 02 TO 12)
  // =========================================================================
  const townStops = [
    {
      file: '01-monday.png',
      layout: 'split',
      stop: 'STOP 01 OF 11 · BELFRY REACH (BELGIAN CANAL AT DAWN)',
      title: 'Four human decisions wait before breakfast.',
      lead: 'At 06:00 on Monday, instead of chasing loose ends across disconnected trackers, a clinical operations lead sees four prepared decisions at Belgian site BE-01, each with a named owner, source evidence, and a service clock.',
      bullets: [
        'Catalyst spots the missing delegation-log signature, drafts the staff recruitment note, prepares the query clarification, and assembles the CTIS checklist.',
        'Nothing was signed, nothing was transmitted to a regulator, and no patient was contacted.',
        'The ask up front: approve a 90-day read-only shadow pilot in Belgium, not access to live clinical decisions today.',
      ],
      metrics: [
        ['4', 'Pending human gates at BE-01 (Synthetic · Recorded)', C.amber],
        ['90 days', 'Proposed read-only Belgian shadow pilot (CMO mandate)', C.cyan],
      ],
      caption: 'Belfry Reach: dawn over a fictional Belgian canal city linking the quay to the trial campus across the tram bridge.',
      notes: 'Open on the human outcome before naming any Azure service. Six o\'clock is an illustrative scene of design intent: in the recorded synthetic shift at BE-01, one person starts the shift and four decisions wait for named humans.',
    },
    {
      file: '02-towpath.png',
      layout: 'panoramic',
      stop: 'STOP 02 OF 11 · LOCKKEEPER\'S QUAY (MONDAY HANDOFF)',
      title: 'The activation file is there. The signature is not.',
      lead: 'Descending to the canal quay exposes a classic start-up failure: version two of the delegation log sits in the electronic trial file, yet it is unsigned.',
      bullets: [
        'A naive checklist that marks "delegation log uploaded" gives the morning shift the wrong answer.',
        'Catalyst\'s Start-up Specialist (L3) verifies version and signature status in the eTMF stand-in and routes a specific clarification draft to Site Lead Elise Claes.',
        'Hard boundary: Catalyst flags the blocker; it cannot open or activate the trial site.',
      ],
      metrics: [
        ['Draft v2', 'Unsigned delegation log caught in eTMF stand-in', C.cyan],
        ['Site Lead', 'Owns the missing-signature follow-up (Elise Claes)', C.amber],
      ],
      caption: 'Lockkeeper\'s Quay: walking along the canal towpath toward the tram bridge, examining one concrete site-activation blocker.',
      notes: 'An unsigned draft proves someone prepared a document, not that anyone authorised it. That single unsigned log later prevents the CTIS specialist from confirming amendment readiness.',
    },
    {
      file: '03-stakes.png',
      layout: 'split',
      stop: 'STOP 03 OF 11 · TRAM BRIDGE (SCALE & COMMERCIAL STAKES)',
      title: 'Seven months to open a site across 900 locations.',
      lead: 'Case Study 7 spans 120 concurrent trials and 900 European sites across Belgium, the Netherlands, Germany, Spain, and Poland, where every critical-path Phase III month is valued at EUR 20 to 40 million.',
      bullets: [
        'Case baselines: 7-month average site start-up, 50% of trials missing recruitment targets, and calendar-driven monitoring.',
        'Statutory EU CTR clocks are fixed by law (10d validation, 45d Part I/II, 12d RFI deadline; 101-day ACT EU Q3 2026 median).',
        'Cutting start-up 40% (7.0 to 4.2 months, a target) means recovering 2.8 months purely inside controllable sponsor preparation.',
      ],
      metrics: [
        ['120 / 900', 'Concurrent trials & European sites (Case Source · E15)', C.cyan],
        ['101 days', 'ACT EU Q3 2026 submission-to-decision median (Sourced)', C.cyan],
      ],
      caption: 'Tram Bridge: crossing from the town quay toward the staffed clinical study centre while separating sponsor prep time from statutory review.',
      notes: 'Never promise to compress regulator assessment time. Distinguish site readiness from moving the whole Phase III programme critical path.',
    },
    {
      file: '04-square.png',
      layout: 'panoramic',
      stop: 'STOP 04 OF 11 · MARKET SQUARE (CONSULTATIVE DISCOVERY)',
      title: 'Would extending the existing clinical tracker be enough?',
      lead: 'Before introducing an agentic layer, test the simpler option: if one validated CTMS already joins the source document, owner, and next action, use it.',
      bullets: [
        'Clinical research associates do not want another isolated inbox to check every morning.',
        'Catalyst earns its place only where handoffs span separate systems: eTMF documents, CTMS visits, EDC queries, and CTIS calendars.',
        'Pilot discipline: measure request-to-ready time and human gate wait against the site team\'s existing handover baseline.',
      ],
      metrics: [
        ['4 systems', 'Cross-checked per shift (eTMF, CTMS, EDC, CTIS view)', C.cyan],
        ['Weeks 1 to 2', 'Agree baseline & denominators with Clinical Ops first', C.amber],
      ],
      caption: 'Market Square: passing the Belgian town gables on the approach to the clinic while weighing simpler non-AI alternatives.',
      notes: 'Rubric C1 and A2 reward conceding where native vendor workflows suffice and positioning Catalyst strictly for the cross-system coordination gap.',
    },
    {
      file: '05-boundary.png',
      layout: 'split',
      stop: 'STOP 05 OF 11 · LANTERN VESTIBULE (THE AUTHORITY SEAM)',
      title: 'Agents own continuous coordination. Humans own the decision.',
      lead: 'At the staffed study-centre counter, work delegates forward while accountability stays anchored with named clinical roles under ICH E6(R3) Good Clinical Practice.',
      bullets: [
        'Four of five Case Study 7 streams stop at a human gate: Site Lead, Site Clinician, Data Manager, and Sponsor Signatory.',
        'Only Risk-Based Monitoring (L4) acts alone, strictly limited to placing a reversible remote-review task on the internal board.',
        'When a review SLA expires, the gate nudges and escalates; silence never triggers automatic sign-off.',
      ],
      metrics: [
        ['4 of 5', 'Workstreams stop at a named human approval gate', C.amber],
        ['1 stream', 'Reversible internal monitoring task (zero external booking)', C.cyan],
      ],
      caption: 'Lantern Vestibule: the staffed study-centre counter where prepared drafts wait for accountable clinical reviewers.',
      notes: 'An assistant in chat acts for the person typing; a workflow supervisor crossing teams cannot borrow chat-user authority and must enforce explicit role gates.',
    },
    {
      file: '06-workday.png',
      layout: 'panoramic',
      stop: 'STOP 06 OF 11 · FIVE COURTS (SELECTIVE WORKER ALLOCATION)',
      title: 'Five sites in the workday. Only two needed cloud specialists.',
      lead: 'Behind the clinic, five study pavilions represent the recorded 24 November five-site workday run on the deployed Agent 365 host under managed identity.',
      bullets: [
        'Deterministic Flux rules evaluated all five sites with zero model calls before requesting any compute.',
        'Pressure site BE-01 started 5 specialist workers; incomplete-data site DE-01 started 2 (holding missing recruitment data); routine sites NL-01, ES-01, and PL-01 started 0 workers.',
        'All 7 ephemeral containers delivered grounded findings using 36,675 tokens in 47s wall-clock time, then scaled back to zero.',
      ],
      metrics: [
        ['5 + 2 + 0', 'Workers launched across BE-01, DE-01 & 3 routine sites (Measured · E25)', C.green],
        ['0 calls', 'Model calls made by the deterministic Flux selector', C.cyan],
      ],
      caption: 'Five Courts: five study pavilions around the courtyard illustrating selective specialist dispatch across heterogeneous site states.',
      notes: 'The five pavilions illustrate the five EU sites in the recorded receipt (E25), not physical proximity. Routine sites spend zero specialist tokens.',
    },
    {
      file: '07-lifetime.png',
      layout: 'split',
      stop: 'STOP 07 OF 11 · DISPATCH CONSERVATORY (TASK LIFETIME & DISSENT)',
      title: 'The specialist container ends. Its cited evidence stays.',
      lead: 'Inside the glass dispatch hall, each task runs in a fresh Python Microsoft Agent Framework container on gpt-5-mini, reads one site\'s stand-ins, writes its create-only receipt, and terminates.',
      bullets: [
        'Measured scale-from-zero start took 23 to 93 seconds across six runs, followed by 10 to 14 seconds of reasoning: suited to study shifts, not live chat.',
        'Healthy-site negative control (NL-01): given a false pressure note, workers returned "not-confirmed" 2 of 2 times.',
        'Retained dissent run: the CTIS worker refused to confirm readiness at BE-01 because the delegation log remained unsigned.',
      ],
      metrics: [
        ['1 task', 'Lifetime of each ephemeral Container Apps Job execution', C.cyan],
        ['48 to 107 s', 'Dispatch-to-last-result across 6 measured 5-worker shifts', C.green],
      ],
      caption: 'Dispatch Conservatory: task lamps go dark once a worker exits, while the supervisor station retains the cited receipt beside the closed gate.',
      notes: 'Surfacing disagreement between a deterministic flag and a live document check is the core reason to run bounded model-backed specialists.',
    },
    {
      file: '08-copy-test.png',
      layout: 'panoramic',
      stop: 'STOP 08 OF 11 · SEAL ARCADE (WHY GOVERNANCE DOESN\'T COPY)',
      title: '42 inherited tests passed while anyone in the tenant could approve.',
      lead: 'Two brick portals mark the lesson of our Section D white paper: features, prompts, and UI promises copy cleanly from a blueprint, while host-bound authority controls silently drop.',
      bullets: [
        'On 28 November (commit b824218), we bound gates to named owners, added 15-minute HMAC cards, verified call-back tokens, and moved both hosts onto VNet-integrated Basic B1.',
        'Verified receipts: 7/7 local owner/digest probe, 8/8 anonymous smokes on both deployed hosts, 90/90 host governance, and 87/87 worker tests.',
        'Candid disclosure: 7 open code-review gaps (E26) and a signed-in live-host probe remain gated before any pilot touches sponsor data.',
      ],
      metrics: [
        ['7/7 · 8/8', 'Local owner probe & deployed anonymous host smokes (Measured)', C.green],
        ['7 open gaps', 'Disclosed in White Paper §6 & gated before pilot (Observed · E26)', C.amber],
      ],
      caption: 'Seal Arcade: two verification portals contrasting local decision-owner proof against deployed host boundary checks.',
      notes: 'A destination host that refuses everyone fails the Copy Test too: every invariant requires both an invalid path refused and a rightful owner action succeeding once.',
    },
    {
      file: '09-economics.png',
      layout: 'split',
      stop: 'STOP 09 OF 11 · OPERATIONS LOGGIA (TOKEN & STAFF ECONOMICS)',
      title: 'At 2.4 cents for five sites, associate time decides the case.',
      lead: 'Overlooking the study courts from the operations gallery puts token spend in executive proportion: specialist compute and tokens cost pennies, so net staff time returned after review is the real test.',
      bullets: [
        'Five-site workday (7 workers, 36,675 tokens): 2.4 US cents priced from measured usage; single 5-worker pressure shifts averaged ~1.7 US cents.',
        'Five-site monthly pilot model: ~US$244/mo run cost (59% chat/voice readiness) vs ~US$765/mo preparation value after a 40% confidence haircut (break-even ~70 items/mo).',
        '900-site scale illustration (Modelled): ~US$16/day for daily ephemeral shifts vs ~US$2,850/day for 600 standing hosted agents.',
      ],
      metrics: [
        ['2.4c / ~1.7c', '5-site workday & 5-worker shift (Priced from measured usage)', C.green],
        ['~US$244 / mo', 'Modelled 5-site pilot run cost (59% readiness; not billed)', C.cyan],
      ],
      caption: 'Operations Loggia: approaching the open operations window while comparing priced worker cents against modelled monthly readiness.',
      notes: 'Ask the CFO\'s own question first: if reviewing and correcting drafts consumes the minutes saved, cheap tokens will not save the business case. The 90-day pilot measures net time returned.',
    },
    {
      file: '10-mission-control.png',
      layout: 'panoramic',
      stop: 'STOP 10 OF 11 · OPERATOR\'S DESK (HANDOFF TO MISSION CONTROL)',
      title: 'Over the operator\'s shoulder: Catalyst\'s Starfield on the glass.',
      lead: 'Crossing through the open office window brings the camera onto the operator\'s laptop displaying Catalyst Mission Control\'s Network / Starfield map of people, studies, sites, and open human gates.',
      bullets: [
        'Pink lock rings highlight the exact named clinical owners holding open decisions, visualising human accountability rather than hidden model weights.',
        'In live delivery, clicking the laptop opens Mission Control; for offline panel review, Slides 13 to 21 walk every Mission Control screen directly.',
        'Every action on screen remains read-only preparation until an authenticated gate owner records a decision.',
      ],
      metrics: [
        ['4 owners', 'Locked pink rings marking active human gate holders', C.amber],
        ['Slides 13-21', 'Complete offline walkthrough of Mission Control next', C.cyan],
      ],
      caption: 'Operator\'s Desk: looking over the study coordinator\'s shoulder into Catalyst Mission Control before stepping inside the screens.',
      notes: 'This stop bridges the Belgian town narrative directly into the Mission Control interface screens in Part II without requiring judges to sign into the live host.',
    },
    {
      file: '11-decision.png',
      layout: 'split',
      stop: 'STOP 11 OF 11 · PILOT TERRACE (THE CMO\'S CONDITIONAL MANDATE)',
      title: 'Approve a 90-day Belgian shadow pilot. Not a 900-site rollout.',
      lead: 'Back on the rooftop terrace overlooking the belfry and river, the journey closes on a bounded, evidence-gated mandate for the Head of Clinical Development and Chief Medical Officer.',
      bullets: [
        'Scope: 90 days, read-only shadow alongside two studies across five Belgian sites, with zero writes to validated clinical systems.',
        'Before reading sponsor record one: close the 7 open gaps, confirm EU-only processing & blinded separation, bind study/site gate owners, agree baseline & value thresholds, and pass an independent Copy Test on the pilot host.',
        'Immediate stop rule: halt on any scope leakage or false authority; advance at Day 90 only with clinical-quality sign-off.',
      ],
      metrics: [
        ['2 studies · 5 sites', 'Bounded 90-day read-only Belgian shadow pilot scope', C.cyan],
        ['Day-90 Gate', 'Independent Copy Test + clinical-quality sign-off + value thresholds', C.amber],
      ],
      caption: 'Pilot Terrace: rooftop view across the Belgian river city, framing the conditional entry and exit gates for Clinical Development.',
      notes: 'Close Part I on the exact governance contract from Table 5 of Governance Doesn\'t Copy, then step into Part II to inspect the Mission Control screens.',
    },
  ];

  townStops.forEach((st) => {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.navy };
    const imgPath = path.join(JUDGE_SHOTS, st.file);

    if (st.layout === 'split') {
      // Left 38% narrative column, Right 60% large framed 16:9 plate + caption box
      s.addText(st.stop, {
        x: 0.48, y: 0.36, w: 5.0, h: 0.24, margin: 0,
        fontFace: FONT_HEAD, fontSize: 8.2, bold: true, charSpacing: 1.3, color: C.cyan,
      });
      s.addText(st.title, {
        x: 0.48, y: 0.66, w: 4.85, h: 1.14, margin: 0,
        fontFace: FONT_HEAD, fontSize: st.title.length > 48 ? 19.5 : 21.0, bold: true, color: C.white, valign: 'top',
      });
      s.addText(st.lead, {
        x: 0.48, y: 1.88, w: 4.85, h: 1.00, margin: 0,
        fontFace: FONT_BODY, fontSize: 11.8, color: C.mutedDark, valign: 'top',
      });

      s.addText(
        st.bullets.map((b, idx) => ({
          text: b,
          options: { bullet: true, breakLine: idx < st.bullets.length - 1 },
        })),
        {
          x: 0.48, y: 2.96, w: 4.85, h: 2.28, margin: 0,
          fontFace: FONT_BODY, fontSize: 11.0, color: C.white, valign: 'top', paraSpaceAfter: 6,
        }
      );

      // Two metric cards bottom-left
      st.metrics.forEach(([mv, ml, mc], mi) => {
        const mx = 0.48 + mi * 2.48;
        s.addShape(pres.shapes.RECTANGLE, {
          x: mx, y: 5.38, w: 2.36, h: 1.42,
          fill: { color: C.navyCard }, line: { color: mc, width: 1.25 },
        });
        s.addText(mv, { x: mx + 0.14, y: 5.48, w: 2.08, h: 0.42, margin: 0, fontFace: FONT_HEAD, fontSize: 16.5, bold: true, color: mc });
        s.addText(ml, { x: mx + 0.14, y: 5.94, w: 2.08, h: 0.76, margin: 0, fontFace: FONT_BODY, fontSize: 9.8, color: C.mutedDark, valign: 'top' });
      });

      // Right 16:9 image (w=7.36, h=4.14) + caption card underneath
      s.addShape(pres.shapes.RECTANGLE, {
        x: 5.50, y: 0.72, w: 7.40, h: 4.18,
        fill: { color: C.navyCard }, line: { color: C.cyan, width: 1.5 },
      });
      s.addImage({ path: imgPath, x: 5.52, y: 0.74, w: 7.36, h: 4.14 });

      s.addShape(pres.shapes.RECTANGLE, {
        x: 5.50, y: 5.04, w: 7.40, h: 1.76,
        fill: { color: C.navyCard }, line: { color: C.navyBorder, width: 1.0 },
      });
      s.addText('SCENE CAPTION & ARCHITECTURAL CONTEXT', {
        x: 5.68, y: 5.16, w: 7.0, h: 0.22, margin: 0,
        fontFace: FONT_HEAD, fontSize: 9, bold: true, charSpacing: 2, color: C.cyan,
      });
      s.addText(st.caption, {
        x: 5.68, y: 5.42, w: 7.04, h: 0.46, margin: 0,
        fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: C.white, valign: 'top',
      });
      s.addText(st.notes, {
        x: 5.68, y: 5.90, w: 7.04, h: 0.80, margin: 0,
        fontFace: FONT_BODY, fontSize: 10.2, italic: true, color: C.mutedDark, valign: 'top',
      });
    } else {
      // Panoramic layout: Header top, large 16:9 image left (w=7.68, h=4.32), 3 structured cards right, caption bar bottom
      s.addText(st.stop, {
        x: 0.48, y: 0.36, w: 12.3, h: 0.22, margin: 0,
        fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyan,
      });
      s.addText(st.title, {
        x: 0.48, y: 0.62, w: 12.3, h: 0.46, margin: 0,
        fontFace: FONT_HEAD, fontSize: 24, bold: true, color: C.white,
      });
      s.addText(st.lead, {
        x: 0.48, y: 1.12, w: 12.3, h: 0.44, margin: 0,
        fontFace: FONT_BODY, fontSize: 12, color: C.mutedDark,
      });

      s.addShape(pres.shapes.RECTANGLE, {
        x: 0.48, y: 1.66, w: 7.72, h: 4.36,
        fill: { color: C.navyCard }, line: { color: C.cyan, width: 1.5 },
      });
      s.addImage({ path: imgPath, x: 0.50, y: 1.68, w: 7.68, h: 4.32 });

      // Right stack: 2 metric tiles + bullet card
      st.metrics.forEach(([mv, ml, mc], mi) => {
        const my = 1.66 + mi * 1.02;
        s.addShape(pres.shapes.RECTANGLE, {
          x: 8.38, y: my, w: 4.50, h: 0.90,
          fill: { color: C.navyCard }, line: { color: mc, width: 1.25 },
        });
        s.addText(mv, { x: 8.54, y: my + 0.08, w: 4.18, h: 0.36, margin: 0, fontFace: FONT_HEAD, fontSize: 16.5, bold: true, color: mc });
        s.addText(ml, { x: 8.54, y: my + 0.46, w: 4.18, h: 0.36, margin: 0, fontFace: FONT_BODY, fontSize: 9.8, color: C.mutedDark });
      });

      s.addShape(pres.shapes.RECTANGLE, {
        x: 8.38, y: 3.72, w: 4.50, h: 2.30,
        fill: { color: C.navyCard }, line: { color: C.navyBorder, width: 1.0 },
      });
      s.addText('KEY TAKEAWAYS AT THIS STOP', {
        x: 8.54, y: 3.84, w: 4.18, h: 0.22, margin: 0,
        fontFace: FONT_HEAD, fontSize: 9, bold: true, charSpacing: 2, color: C.cyan,
      });
      s.addText(
        st.bullets.map((b, idx) => ({
          text: b,
          options: { bullet: true, breakLine: idx < st.bullets.length - 1 },
        })),
        {
          x: 8.54, y: 4.12, w: 4.18, h: 1.80, margin: 0,
          fontFace: FONT_BODY, fontSize: 10.5, color: C.white, valign: 'top', paraSpaceAfter: 5,
        }
      );

      // Bottom caption strip
      s.addShape(pres.shapes.RECTANGLE, {
        x: 0.48, y: 6.14, w: 12.40, h: 0.78,
        fill: { color: C.navyCard }, line: { color: C.navyBorder, width: 1.0 },
      });
      s.addText(`Caption: ${st.caption}  |  ${st.notes}`, {
        x: 0.64, y: 6.22, w: 12.08, h: 0.62, margin: 0,
        fontFace: FONT_BODY, fontSize: 10.2, color: C.mutedDark, valign: 'middle',
      });
    }

    s.addNotes(`${st.lead}\n\n${st.notes}`);
    addFooter(s, slideNo, TOTAL, true, 'Part I · Belgian Study-District Walkthrough');
    recordMd(
      slideNo,
      st.stop,
      st.title,
      [
        `**Scene Lead:** ${st.lead}`,
        ...st.bullets,
        ...st.metrics.map(([mv, ml]) => `**Key Figure (${mv}):** ${ml}`),
      ],
      st.caption,
      st.notes
    );
  });

  // =========================================================================
  // PART II: INSIDE CATALYST MISSION CONTROL (SLIDES 13 TO 21)
  // =========================================================================
  function addSingleMcSlide(kicker, title, subtitle, imgFile, imgDir, caption, cards, notes) {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.lightBg };

    s.addText(kicker, { x: 0.48, y: 0.34, w: 12.3, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyanDark });
    s.addText(title, { x: 0.48, y: 0.58, w: 12.3, h: 0.44, margin: 0, fontFace: FONT_HEAD, fontSize: 20.5, bold: true, color: C.ink });
    s.addText(subtitle, { x: 0.48, y: 1.05, w: 12.3, h: 0.34, margin: 0, fontFace: FONT_BODY, fontSize: 11.2, color: C.slate });

    // Left 16:9 screenshot frame (w=8.16, h=4.59)
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.48, y: 1.48, w: 8.20, h: 4.63,
      fill: { color: C.navy }, line: { color: C.borderLight, width: 1.5 },
    });
    addContainedImage(pres, s, path.join(imgDir, imgFile), 0.50, 1.50, 8.16, 4.59, C.navy);

    // Caption bar below screenshot
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.48, y: 6.20, w: 8.20, h: 0.72,
      fill: { color: C.white }, line: { color: C.borderLight, width: 1.0 },
    });
    s.addText(`Screen Caption: ${caption}`, {
      x: 0.62, y: 6.26, w: 7.92, h: 0.60, margin: 0,
      fontFace: FONT_BODY, fontSize: 10, color: C.slate, valign: 'middle',
    });

    // Right 3 explanatory cards
    cards.forEach(([tag, head, body, borderCol, bgCol], ci) => {
      const cy = 1.48 + ci * 1.84;
      s.addShape(pres.shapes.RECTANGLE, {
        x: 8.86, y: cy, w: 4.00, h: 1.72,
        fill: { color: bgCol }, line: { color: borderCol, width: 1.5 },
      });
      s.addText(tag, { x: 9.04, y: cy + 0.12, w: 3.64, h: 0.20, margin: 0, fontFace: FONT_HEAD, fontSize: 9, bold: true, charSpacing: 1.5, color: borderCol });
      s.addText(head, { x: 9.04, y: cy + 0.34, w: 3.64, h: 0.30, margin: 0, fontFace: FONT_HEAD, fontSize: 13.5, bold: true, color: C.ink });
      s.addText(body, { x: 9.04, y: cy + 0.66, w: 3.64, h: 0.96, margin: 0, fontFace: FONT_BODY, fontSize: 10.5, color: C.slate, valign: 'top' });
    });

    s.addNotes(notes);
    addFooter(s, slideNo, TOTAL, false, 'Part II · Catalyst Mission Control');
    recordMd(slideNo, kicker, title, cards.map(([t, h, b]) => `**${t} (${h}):** ${b}`), caption, notes);
  }

  function addDualMcSlide(kicker, title, subtitle, leftSpec, rightSpec, bottomTakeaway, notes, rightFooterTag) {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.lightBg };

    s.addText(kicker, { x: 0.48, y: 0.34, w: 12.3, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyanDark });
    s.addText(title, { x: 0.48, y: 0.58, w: 12.3, h: 0.44, margin: 0, fontFace: FONT_HEAD, fontSize: 20.5, bold: true, color: C.ink });
    s.addText(subtitle, { x: 0.48, y: 1.05, w: 12.3, h: 0.34, margin: 0, fontFace: FONT_BODY, fontSize: 11.2, color: C.slate });

    [leftSpec, rightSpec].forEach((sp, idx) => {
      const x = 0.48 + idx * 6.26;
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: 1.46, w: 6.12, h: 4.74,
        fill: { color: C.white }, line: { color: sp.accent, width: 1.5 },
      });
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: 1.46, w: 6.12, h: 0.34,
        fill: { color: sp.accent }, line: { color: sp.accent, width: 0 },
      });
      s.addText(sp.header, {
        x: x + 0.14, y: 1.50, w: 5.84, h: 0.26, margin: 0,
        fontFace: FONT_HEAD, fontSize: 10.5, bold: true, color: C.white,
      });
      // Fit image inside [x+0.10, 1.86, 5.92, 3.33] preserving exact native PNG aspect ratio on a dark mat
      addContainedImage(pres, s, sp.path, x + 0.10, 1.86, 5.92, 3.33, C.navy);
      s.addText(sp.caption, {
        x: x + 0.14, y: 5.26, w: 5.84, h: 0.88, margin: 0,
        fontFace: FONT_BODY, fontSize: 10.2, color: C.slate, valign: 'top',
      });
    });

    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.48, y: 6.32, w: 12.38, h: 0.62,
      fill: { color: C.navy }, line: { color: C.navy, width: 0 },
    });
    s.addText(bottomTakeaway, {
      x: 0.66, y: 6.38, w: 12.02, h: 0.50, margin: 0,
      fontFace: FONT_BODY, fontSize: 10.8, bold: true, color: C.white, valign: 'middle',
    });

    s.addNotes(notes);
    addFooter(s, slideNo, TOTAL, false, rightFooterTag || 'Part II · Catalyst Mission Control');
    const cleanTakeaway = bottomTakeaway.replace(/^Why it matters:\s*/i, '');
    recordMd(
      slideNo, kicker, title,
      [`**${leftSpec.header}:** ${leftSpec.caption}`, `**${rightSpec.header}:** ${rightSpec.caption}`, `**Why it matters:** ${cleanTakeaway}`],
      `${leftSpec.header} alongside ${rightSpec.header}`,
      notes
    );
  }

  // Slide 13: Overview
  addSingleMcSlide(
    'MISSION CONTROL · SCREEN 01 OF 09 · OVERVIEW (#/catalyst/overview)',
    'Overview: what waits on a human comes first, and every figure carries a badge.',
    'The executive home screen surfaces human accountability, cost transparency, and system provenance at a single glance.',
    'mc-overview.png',
    JUDGE_SHOTS,
    'Catalyst Mission Control Overview (recorded synthetic session, build 05c0ae6): headline strip, Waiting-on-you hero card, weekly cost & modelled value tiles, 0-call engine tile, and 4/13 live stand-in indicator.',
    [
      ['1 · HUMAN OVERSIGHT FIRST', 'Waiting on You Hero Card', 'Leads with the 4 pending human decisions (1 Level 3 regulatory sign-off and 3 Level 2 operational reviews), showing owner portraits and SLA clocks with zero auto-approvals.', C.amberDark, C.amberTint],
      ['2 · PROVENANCE BY DESIGN', 'Explicit Badges on Every Number', 'Every metric wears a Synthetic, Estimated, Measured, Target, or Sourced badge so an executive never mistakes a fixture or projection for an audited result.', C.cyanDark, C.cyanTint],
      ['3 · ENGINE VS WORKERS', '0 Engine Calls · Measured Workers', 'The Flux engine tile reads 0 model calls by construction, while counting the 5 ephemeral workers separately (25,932 tokens, ~US$0.0172 priced from measured usage).', C.greenDark, C.greenTint],
    ],
    'Overview is designed for a clinical operations leader at 06:00: instead of raw agent logs, it puts the four waiting human decisions front and centre and labels the provenance of every figure.'
  );

  // Slide 14: Flux Run & Shift Lifecycle
  addDualMcSlide(
    'MISSION CONTROL · SCREEN 02 OF 09 · FLUX RUN & LIFECYCLE (#/catalyst/flux)',
    'Flux panel: a person starts the shift, and temporary specialists release back to zero.',
    'Nothing runs on a hidden timer by default: an operator triggers BE-01 Pressure and watches five scoped worker lanes execute and disappear.',
    {
      header: 'A · Flux Shift Control & Worker-Plane Status',
      path: path.join(JUDGE_SHOTS, 'mc-flux-top.png'),
      accent: C.cyanDark,
      caption: 'Selects site BE-01 (Pressure). Shows the deterministic Flux engine making 0 model calls while probing the live Azure worker gateway, queue, Container Apps Job, and gpt-5-mini deployment.',
    },
    {
      header: 'B · Shift Lifecycle (Open -> Verify -> Draft -> Release)',
      path: path.join(DEMO_SHOTS, 'flux-lifecycle.png'),
      accent: C.greenDark,
      caption: 'Replays each temporary lane opening for a single scoped check, recording measured tokens, seconds, and priced cents before releasing back to 0 running containers and naming who owns the next gate.',
    },
    'Why it matters: Routing is deterministic code (0 LLM calls), while reasoning runs in isolated Azure Container Apps Jobs that vanish the moment their task completes.',
    'Across six recorded 5-worker shifts for BE-01, wall-clock time was 48 to 107 seconds (23 to 93 seconds of KEDA container placement from zero plus 10 to 14 seconds of reasoning per specialist).'
  );

  // Slide 15: Specialist Worker Card & Receipt Board
  addDualMcSlide(
    'MISSION CONTROL · SCREEN 03 OF 09 · SPECIALIST GROUNDING & RECEIPT BOARD',
    'Inside one specialist: Flux\'s rule note beside a cited, non-rubber-stamp check.',
    'Each Python Agent Framework worker verifies live Azure stand-in records, strips unread citations, and preserves disagreement openly.',
    {
      header: 'A · One Specialist\'s Work (Recruitment Review at BE-01)',
      path: path.join(DEMO_SHOTS, 'flux-workers.png'),
      accent: C.cyanDark,
      caption: 'Left: Flux\'s untouched deterministic note. Right: live Cosmos DB CTMS check (14 enrolled vs 24 planned), verbatim ctms: evidenceRefs read, unsent staff draft for Hannelore Maes, and 4,065 measured tokens ($0.0027 priced).',
    },
    {
      header: 'B · The Five-Stream Shift Receipt Board',
      path: path.join(DEMO_SHOTS, 'flux-receipt.png'),
      accent: C.amberDark,
      caption: 'Aligns all five Case Study 7 streams with their autonomy ceiling, named human owner (Elise, Hannelore, Lena, Robbe), Flux finding, live check verdict, and exact source records.',
    },
    'Why it matters: Workers cannot overwrite Flux\'s baseline or fabricate citations. When the CTIS worker spotted the unsigned delegation log blocking sign-off, Catalyst surfaced the contradiction.',
    'Every tool read registers its evidenceRef in task memory; any cited reference not actually read during that run is stripped, and an ungrounded finding fails closed.'
  );

  // Slide 16: Gates Panel
  addSingleMcSlide(
    'MISSION CONTROL · SCREEN 04 OF 09 · GATES INBOX & DECISION CARD (#/catalyst/gates)',
    'Gates: what the human in the loop sees, and why only they can decide.',
    'Every L2 and L3 action stops here with its deterministic proposal, digest-bound specialist draft, SLA clock, and named role owner.',
    'mc-gates.png',
    JUDGE_SHOTS,
    'Gates panel with the Level 3 CTIS substantial-modification checklist open for BE-01: priority inbox on the left, proposal + specialist draft in the centre, and named owner Robbe Janssens + escalation Dr Anouk de Smet on the right.',
    [
      ['1 · PRIORITY INBOX', 'Sorted by Risk & Clock', 'Lists every pending human gate across the study, placing Level 3 regulatory sign-offs first and indicating where a grounded specialist draft is attached.', C.cyanDark, C.cyanTint],
      ['2 · SHA-256 DIGEST BINDING', 'Stale Cards Are Refused', 'The specialist\'s draft is hashed into the gate\'s SHA-256 content digest and 15-minute HMAC card: if new site evidence arrives, clicking an older card fails closed as stale.', C.amberDark, C.amberTint],
      ['3 · NAMED ACCOUNTABILITY', 'Owner, Clock & Escalation', 'Names Sponsor Signatory Robbe Janssens (HITL_GATE_OWNERS), tracks the 3-day window, and escalates overdue items to Dr Anouk de Smet without ever auto-approving.', C.greenDark, C.greenTint],
    ],
    'Gates enforces the core governance rule: preparation is not permission. Approval tools sit in NEVER_MODEL_TOOLS, and non-owners receive HTTP 409 ("not this gate\'s owner").'
  );

  // Slide 17: Gates Teams Card Preview & Phone Bridge
  addSingleMcSlide(
    'MISSION CONTROL · SCREEN 05 OF 09 · TEAMS CARD PREVIEW & ZERO-TOOL CALLING',
    'Meeting approvers in Microsoft Teams or by phone without loosening the gate.',
    'Whether an approver reviews an Adaptive Card in Teams or answers an urgent voice call, the model still cannot record an approval.',
    'mc-gates-teams.png',
    JUDGE_SHOTS,
    'Gates Teams Adaptive Card preview (stamped "Preview, not sent"): shows study/site context, recipient, executive sponsor, grounded specialist draft, measured worker footprint, and digest-bound human action buttons.',
    [
      ['1 · SAFE PREVIEW MODE', 'Explicitly Stamped "Preview, Not Sent"', 'Operators and judges can inspect the exact Adaptive Card payload an approver receives in Microsoft Teams without transmitting external messages.', C.cyanDark, C.cyanTint],
      ['2 · DIGEST-BOUND ACTIONS', 'Four Human Buttons Only', 'Approve, Approve with edits, Decline, and Cancel carry per-action SHA-256 digests; the language model has zero tool path to invoke them.', C.amberDark, C.amberTint],
      ['3 · ZERO-TOOL PHONE BRIDGE', 'Spoken "Approve It" Is Refused', 'When Catalyst places an outbound ACS Teams call (gpt-realtime-mini), the bridge runs audio-only with zero tools: asking it to approve on the call is refused.', C.greenDark, C.greenTint],
    ],
    'Same Catalyst, same gates across every human surface: a convenient channel never downgrades the authority check.'
  );

  // Slide 18: Work Board & Impact Waterfall
  addDualMcSlide(
    'MISSION CONTROL · SCREEN 06 OF 09 · WORK BOARD & IMPACT WATERFALL',
    'Rule-picked 12-day RFI priority on Work, and a 40% haircut on modelled Impact.',
    'Operational triage follows explicit statutory deadlines, while financial value modelling applies conservative upfront discounts.',
    {
      header: 'A · Work Board (#/catalyst/work)',
      path: path.join(JUDGE_SHOTS, 'mc-work.png'),
      accent: C.cyanDark,
      caption: 'Five lanes mirror Flux, active items cap at 3, and Next Best Action is chosen by a rule (the 12-day statutory RFI deadline first). Drag-and-drop is disabled so decisions stay in Gates.',
    },
    {
      header: 'B · Impact Waterfall Unfolded (#/catalyst/impact)',
      path: path.join(JUDGE_SHOTS, 'mc-impact-unfolded.png'),
      accent: C.amberDark,
      caption: 'Unfolds US$1,275/mo gross preparation time across 5 sites, applies an immediate 40% confidence haircut (-US$510) to US$765/mo modelled value, and assigns hatched governance orbs US$0 value.',
    },
    'Why it matters: Neither operational triage nor business-case value relies on black-box optimism; governance is treated as a cost we choose to carry, never inflated ROI.',
    'Break-even on modelled run cost (~US$244/mo) requires roughly 70 site work items a month (32% of the projected 218 five-site items) after the 40% haircut.'
  );

  // Slide 19: Cost Management & Specialist Worker Detail
  addDualMcSlide(
    'MISSION CONTROL · SCREEN 07 OF 09 · COST MANAGEMENT & WORKER USAGE',
    'Cost panel: readiness is modelled, and specialist shifts are priced in cents.',
    'Opens with a plain banner that Azure billing was not queried, separating host readiness from measured ephemeral worker runs.',
    {
      header: 'A · Platform Run-Cost Model (#/catalyst/cost)',
      path: path.join(JUDGE_SHOTS, 'mc-cost.png'),
      accent: C.cyanDark,
      caption: 'Displays US$259.31/mo (US$59.84/wk), adding this session\'s counted shifts and voice turns onto the ~US$244/mo idle baseline: 56% model inference + 14% avatar readiness vs cents for workers.',
    },
    {
      header: 'B · Specialist Workers Usage & Always-On Comparison',
      path: path.join(DEMO_SHOTS, 'cost-workers.png'),
      accent: C.greenDark,
      caption: 'Reads durable usage from the worker plane: ~US$0.015 to US$0.017 per 5-worker shift priced from ~22k-27k measured tokens, contrasted against a modelled US$23.75/day for 5 standing agents.',
    },
    'Why it matters: Ephemeral Container Apps Jobs remain cheaper than five standing hosted agents up to roughly 1,300 shifts per day, trading a ~28s median cold start for near-zero idle specialist spend.',
    'All dollar figures are priced from measured tokens and compute seconds at public list rates or modelled from stated assumptions, never presented as an Azure invoice.'
  );

  // Slide 20: Voice, Avatar & Agent Mind Flight Recorder
  addDualMcSlide(
    'MISSION CONTROL · SCREEN 08 OF 09 · VOICE RAIL & AGENT MIND FLIGHT RECORDER',
    'Audited voice tool calls and one chronological flight recorder across surfaces.',
    'Spoken or typed avatar turns invoke the exact same governed tool loop and appear alongside Flux worker events under correlation IDs.',
    {
      header: 'A · Voice & Avatar Audited Tool Rail (#/catalyst/voice)',
      path: path.join(DEMO_SHOTS, 'voice-rail.png'),
      accent: C.cyanDark,
      caption: 'Recorded 4-turn Voice Live exchange: answers gate-owner queries, starts a live BE-01 shift asynchronously in milliseconds so voice never stalls, and stamps every tool call Audited.',
    },
    {
      header: 'B · Agent Mind Flight Recorder (#/catalyst/mind)',
      path: path.join(DEMO_SHOTS, 'mind.png'),
      accent: C.amberDark,
      caption: 'Filtered to BE-01: unifies the voice conversation run and the 5-worker Flux shift in chronological order with call IDs and latencies, above the self-scored Capability Control Matrix.',
    },
    'Why it matters: When an auditor or clinical quality lead asks where a number or draft came from, the answer is a correlated call ID and redacted source record, never a model recollection.',
    'The Voice panel also displays an explicit transparency table distinguishing live Voice Live / Speech services from simulated Foundry IQ and Fabric IQ domain-pack answers.'
  );

  // Slide 21: Operations Lens 2x2 Sponsor View
  {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.lightBg };

    const kicker = 'MISSION CONTROL · SCREEN 09 OF 09 · OPERATIONS LENS (#/operations/*)';
    const title = 'Flipping the lens: from supervising the AI worker to supervising the trials.';
    s.addText(kicker, { x: 0.48, y: 0.32, w: 12.3, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyanDark });
    s.addText(title, { x: 0.48, y: 0.56, w: 12.3, h: 0.42, margin: 0, fontFace: FONT_HEAD, fontSize: 22, bold: true, color: C.ink });

    const opsCards = [
      ['Portfolio (#/operations/portfolio)', 'mc-ops-portfolio.png', 'Tracks Case Study 7 KPIs from baseline toward target, labelling every current value Synthetic and every target Not achieved.'],
      ['Regulatory (#/operations/regulatory)', 'mc-ops-regulatory.png', 'Draws CTIS clocks as ribbons alongside the sourced 101-day EU median (ACT EU Q3 2026) and the ICH E6(R3) Annex 2 timeline.'],
      ['Systems Landscape (#/operations/systems)', 'mc-ops-systems.png', 'Shows 4 of 13 clinical systems running as live Azure stand-ins (Blob eTMF + Cosmos CTMS, EDC, CTIS) and 9 as synthetic fixtures.'],
      ['People & Gate Directory (#/operations/people)', 'mc-ops-people.png', 'Confirms 7 of 7 catalogue gates have a named clinical owner and escalation contact before any shift runs.'],
    ];

    opsCards.forEach(([h, f, cap], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.48 + col * 6.26;
      const y = 1.08 + row * 2.94;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: 6.12, h: 2.80, fill: { color: C.white }, line: { color: C.borderLight, width: 1.25 } });
      s.addText(h, { x: x + 0.14, y: y + 0.08, w: 5.84, h: 0.24, margin: 0, fontFace: FONT_HEAD, fontSize: 11, bold: true, color: C.ink });
      addContainedImage(pres, s, path.join(JUDGE_SHOTS, f), x + 0.14, y + 0.34, 5.84, 1.92, C.navy);
      s.addText(cap, { x: x + 0.14, y: y + 2.30, w: 5.84, h: 0.44, margin: 0, fontFace: FONT_BODY, fontSize: 9.4, color: C.slate, valign: 'top' });
    });

    s.addNotes('Switching the top-left toggle from Catalyst to Operations gives the Head of Clinical Development the sponsor view across Portfolio, Regulatory, Systems, and People.');
    addFooter(s, slideNo, TOTAL, false, 'Part II · Catalyst Mission Control');
    recordMd(slideNo, kicker, title, opsCards.map(([h, , c]) => `**${h}:** ${c}`), '2x2 sponsor view of Operations lens: Portfolio, Regulatory, Systems, and People.', 'Separates AI telemetry (Catalyst lens) from clinical trial supervision (Operations lens).');
  }

  // =========================================================================
  // PART III: REFERENCE ARCHITECTURE & MEASURED EXECUTION (SLIDES 22 TO 23)
  // =========================================================================
  // Slide 22: Full MCRA-Style Catalyst Reference Architecture
  {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.white };

    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.36, y: 0.12, w: 12.61, h: 0.28,
      fill: { color: C.lightBg }, line: { color: C.borderLight, width: 0.75 },
    });
    s.addText('Static overview of Slide 1 from docs/Catalyst-Reference-Architecture.pptx  ·  Open the standalone 4-slide PPTX for live hover descriptions & clickable doc links.', {
      x: 0.48, y: 0.14, w: 12.37, h: 0.24, margin: 0, align: 'center',
      fontFace: FONT_BODY, fontSize: 9.2, bold: true, color: C.cyanDark,
    });
    addContainedImage(pres, s, REF_ARCH_PNG, 0.36, 0.44, 12.61, 6.58, null);
    addFooter(s, slideNo, TOTAL, false, 'Part III · Reference Architecture');
    s.addNotes('This slide embeds the complete Catalyst Reference Architecture built in the Microsoft Reference Architecture layout. For interactive hover descriptions and 3 deep-dive sequence/economics/security slides, open docs/Catalyst-Reference-Architecture.pptx in the repository.');
    recordMd(
      slideNo,
      'PART III · ARCHITECTURE · MICROSOFT REFERENCE ARCHITECTURE LAYOUT',
      'Catalyst Reference Architecture: Flux, Worker Plane, Cost Management, Agent 365 & Entra ID',
      [
        '**Mission Control & Gates:** Sponsor Gate Owners (L2/L3), Executive Governance, SHA-256 digest-bound approvals, Agent Mind flight recorder, and 5 Case Study 7 streams.',
        '**Flux Engine & Worker Plane:** 0-call deterministic selector -> keyless Entra JWT (`Catalyst.Dispatch`) -> `catalyst-flux-gateway` -> Storage Queue + KEDA -> Python 3.12 Microsoft Agent Framework jobs -> 4 Private-Link clinical stand-ins.',
        '**Agent 365, MCP, Cost & Copy Gate:** 4 Agent 365 MCP servers with `mcpPolicy.ts` read-verb filter, `PreCallBudgetGuard`, and the 7-invariant bidirectional Copy Test (`docs/Catalyst-Reference-Architecture.pptx`).',
      ],
      'Complete Catalyst Reference Architecture diagram (interactive source in docs/Catalyst-Reference-Architecture.pptx).',
      'Shows how every Capstone component and Azure service connects across Sweden Central and East US 2 with zero shared secrets.'
    );
  }

  // Slide 23: Measured Worker-Plane Execution & Two-Plane Topology Summary
  {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.navy };

    const kicker = 'PART III · LIVE WORKER-PLANE PROOF (RECORDED 23 NOV 2026 · SITE BE-01)';
    const title = 'Five ephemeral containers from zero: 23,754 measured tokens, 1.62 US cents priced.';
    s.addText(kicker, { x: 0.48, y: 0.36, w: 12.3, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyan });
    s.addText(title, { x: 0.48, y: 0.62, w: 12.3, h: 0.46, margin: 0, fontFace: FONT_HEAD, fontSize: 20.5, bold: true, color: C.white });

    const rows = [
      [
        { text: 'Specialist Worker (Job Execution)', options: { bold: true, fill: { color: '16325B' }, color: C.cyan } },
        { text: 'Queued', options: { bold: true, fill: { color: '16325B' }, color: C.cyan, align: 'center' } },
        { text: 'Running (Cold Start)', options: { bold: true, fill: { color: '16325B' }, color: C.cyan, align: 'center' } },
        { text: 'Completed & Gone', options: { bold: true, fill: { color: '16325B' }, color: C.cyan, align: 'center' } },
        { text: 'Stand-in Read Scope & Output', options: { bold: true, fill: { color: '16325B' }, color: C.cyan } },
      ],
      ['1. Start-up Specialist (startup.check)', '3.0 s', '29.3 s', '38.7 s (9.4 s work)', 'Blob eTMF + Cosmos CTMS -> Draft for Site Lead (L3 gate)'],
      ['2. Recruitment Specialist (recruitment.review)', '3.1 s', '29.3 s', '38.7 s (9.4 s work)', 'Cosmos CTMS aggregate counts -> Briefing for Clinician (L2 gate)'],
      ['3. Monitoring Specialist (monitoring.schedule)', '3.1 s', '29.3 s', '41.1 s (11.8 s work)', 'Cosmos CTMS risk indicators -> Internal review card (L4 reversible)'],
      ['4. Data Query Specialist (query.route)', '3.1 s', '34.0 s', '43.5 s (9.5 s work)', 'Cosmos EDC open queries -> Clarification for Data Manager (L3 gate)'],
      ['5. CTIS Prep Specialist (ctis.prepare)', '3.1 s', '36.4 s', '48.3 s (11.9 s work)', 'Cosmos CTIS calendar + eTMF -> Checklist + dissent flag (L3 gate)'],
    ];

    s.addTable(rows, {
      x: 0.48, y: 1.24, w: 12.37,
      colW: [3.25, 1.05, 1.85, 1.95, 4.27],
      rowH: 0.46,
      fontFace: FONT_BODY, fontSize: 10.5, color: C.white,
      fill: { color: C.navyCard },
      border: { type: 'solid', pt: 0.75, color: C.navyBorder },
      valign: 'middle',
    });

    const proofCards = [
      ['0 -> 5 -> 0 CONTAINERS', 'Zero Idle Specialist Compute', 'Across 6 live BE-01 shifts: 22,189 to 26,635 measured tokens in 10 to 11 calls, priced at US$0.016 to US$0.018 per shift. Plane returned to 0 running executions every time.', C.green],
      ['TWO AZURE RESOURCE GROUPS', 'Private Data Plane + B1 VNet', 'Sweden Central supervisor hosts (Basic B1, VNet + Cosmos PE) dispatch via keyless Entra JWT to East US 2 ACA workers reading Blob & Cosmos across 3 private endpoints.', C.cyan],
      ['VERIFIED SMOKE RECEIPTS', '31/31 Plane · 27/27 Host · 7/7 Day', 'Saved JSON receipts in deck/evidence/ verify token/role refusals, closure site scoping, citation membership, healthy-site negative control, and 5-site managed-identity dispatch.', C.amber],
    ];

    proofCards.forEach(([k, h, b, col], i) => {
      const x = 0.48 + i * 4.18;
      s.addShape(pres.shapes.RECTANGLE, { x, y: 4.32, w: 4.00, h: 2.48, fill: { color: C.navyCard }, line: { color: col, width: 1.5 } });
      s.addText(k, { x: x + 0.18, y: 4.46, w: 3.64, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 1.5, color: col });
      s.addText(h, { x: x + 0.18, y: 4.74, w: 3.64, h: 0.32, margin: 0, fontFace: FONT_HEAD, fontSize: 14.5, bold: true, color: C.white });
      s.addText(b, { x: x + 0.18, y: 5.12, w: 3.64, h: 1.54, margin: 0, fontFace: FONT_BODY, fontSize: 10.8, color: C.mutedDark, valign: 'top' });
    });

    s.addNotes('Drawn directly from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json. Shows the exact trade-off of ephemeral Container Apps Jobs: ~27 to 36s KEDA cold start in exchange for zero standing specialist containers and ~1.7c per shift.');
    addFooter(s, slideNo, TOTAL, true, 'Part III · Measured Worker-Plane Evidence');
    recordMd(slideNo, kicker, title, proofCards.map(([k, h, b]) => `**${k} (${h}):** ${b}`), 'Measured 5-specialist execution timeline from deck/evidence/specialist-plane-smoke-2026-11-23-v3.json.', 'Proves real container isolation, measured token usage, and automatic teardown to zero.');
  }

  // =========================================================================
  // PART IV: BACKUP & PANEL Q&A SLIDES (SLIDES 24 TO 29)
  // =========================================================================
  // Slide 24: Backup 1 - Three-Stage Rollout & Copy Gate
  {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.lightBg };

    const kicker = 'BACKUP SLIDE 01 OF 06 · ROLLOUT ROADMAP & GOVERNANCE COPY GATE';
    const title = 'Earn autonomy in three stages, gated by the 7-invariant Copy Test.';
    s.addText(kicker, { x: 0.48, y: 0.36, w: 12.3, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyanDark });
    s.addText(title, { x: 0.48, y: 0.62, w: 12.3, h: 0.46, margin: 0, fontFace: FONT_HEAD, fontSize: 23, bold: true, color: C.ink });

    const stages = [
      [
        'STAGE 1 · DAYS 1 TO 90',
        'Read-Only Shadow Pilot (Belgium)',
        C.cyanDark, C.cyanTint,
        [
          'Scope: 2 studies, 5 Belgian sites, read-only alongside clinical staff; zero changes to validated systems.',
          'Before Record 1: fix & retest the 7 open gaps (E26), verify EU-only processing & blinded separation, secure Quality/Privacy scope sign-off, and pass the independent Copy Test on the pilot host.',
          'Weeks 1-2: lock baseline denominators & two Day-90 value thresholds.',
        ],
      ],
      [
        'STAGE 2 · POST DAY-90 GO',
        'Supervised Human Gates',
        C.amberDark, C.amberTint,
        [
          'Entry Gate: Head of Clinical Dev recommendation + CMO approval on both value thresholds (net prep time returned & draft acceptance without rework) + independent clinical-quality sign-off.',
          'Copy Gate Re-Run: bind sponsor gate owners by study and site, and prove rightful owner single-use decisions + non-owner refusals on the live host.',
          'All L2/L3 human gates remain mandatory.',
        ],
      ],
      [
        'STAGE 3 · PORTFOLIO EXPANSION',
        'Scaling Toward 120 Studies / 900 Sites',
        C.greenDark, C.greenTint,
        [
          'Load & Pacing Gate: load-test batch pacing behind the gateway\'s 40-message queue cap and Foundry regional token quotas.',
          'Formal Validation: complete GxP computerised-system validation (ICH E6 R3), qualified electronic signature integration, and EU AI Act classification.',
          'Every new study, host, or domain runs the Copy Gate in CI/release.',
        ],
      ],
    ];

    stages.forEach(([stK, stH, bCol, bgCol, items], i) => {
      const x = 0.48 + i * 4.18;
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.28, w: 4.00, h: 4.72, fill: { color: C.white }, line: { color: bCol, width: 1.5 } });
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.28, w: 4.00, h: 0.68, fill: { color: bgCol }, line: { color: bCol, width: 1.0 } });
      s.addText(stK, { x: x + 0.16, y: 1.36, w: 3.68, h: 0.20, margin: 0, fontFace: FONT_HEAD, fontSize: 9, bold: true, charSpacing: 1.5, color: bCol });
      s.addText(stH, { x: x + 0.16, y: 1.58, w: 3.68, h: 0.30, margin: 0, fontFace: FONT_HEAD, fontSize: 13.5, bold: true, color: C.ink });
      s.addText(
        items.map((it, idx) => ({ text: it, options: { bullet: true, breakLine: idx < items.length - 1 } })),
        { x: x + 0.16, y: 2.10, w: 3.68, h: 3.74, margin: 0, fontFace: FONT_BODY, fontSize: 10.8, color: C.slate, valign: 'top', paraSpaceAfter: 8 }
      );
    });

    const stopRuleText = 'Immediate Stop Rule Across Every Stage: Halt immediately on any scope leakage (reading outside approved study/site scope) or false authority (any non-owner decision or unbacked approval claim).';
    s.addShape(pres.shapes.RECTANGLE, { x: 0.48, y: 6.16, w: 12.36, h: 0.72, fill: { color: C.navy }, line: { color: C.navy, width: 0 } });
    s.addText(stopRuleText, {
      x: 0.66, y: 6.22, w: 12.0, h: 0.60, margin: 0, fontFace: FONT_BODY, fontSize: 10.8, bold: true, color: C.amber, valign: 'middle',
    });

    s.addNotes('Consolidates Slide 19 of the Panel Deck with Table 5 of Governance Doesn\'t Copy so the rollout roadmap and the Section D white paper align word for word.');
    addFooter(s, slideNo, TOTAL, false, 'Part IV · Backup Slides');
    recordMd(
      slideNo,
      kicker,
      title,
      [
        ...stages.map(([k, h, , , it]) => `**${k} · ${h}:** ${it.join(' ')}`),
        `**${stopRuleText}**`,
      ],
      'Three-stage Belgian pilot-to-portfolio roadmap with Copy Test entry/exit gates.',
      'Aligns the deck roadmap directly with Table 5 of the Section D white paper.'
    );
  }

  // Helper for Backup Q&A Grid Slides (Slides 25, 26, 27)
  function addQaBackupSlide(kicker, title, qaItems, notes) {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.lightBg };

    s.addText(kicker, { x: 0.48, y: 0.34, w: 12.3, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyanDark });
    s.addText(title, { x: 0.48, y: 0.58, w: 12.3, h: 0.44, margin: 0, fontFace: FONT_HEAD, fontSize: 22.5, bold: true, color: C.ink });

    qaItems.forEach(([role, q, a, col], idx) => {
      const c = idx % 2;
      const r = Math.floor(idx / 2);
      const x = 0.48 + c * 6.24;
      const y = 1.16 + r * 1.94;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: 6.12, h: 1.80, fill: { color: C.white }, line: { color: col, width: 1.25 } });
      s.addText(`${role.toUpperCase()}  ·  ${q}`, {
        x: x + 0.16, y: y + 0.12, w: 5.80, h: 0.42, margin: 0,
        fontFace: FONT_HEAD, fontSize: 11.2, bold: true, color: C.ink, valign: 'top',
      });
      s.addText(a, {
        x: x + 0.16, y: y + 0.58, w: 5.80, h: 1.12, margin: 0,
        fontFace: FONT_BODY, fontSize: 10.2, color: C.slate, valign: 'top',
      });
    });

    s.addNotes(notes);
    addFooter(s, slideNo, TOTAL, false, 'Part IV · Backup Q&A');
    recordMd(slideNo, kicker, title, qaItems.map(([r, q, a]) => `**${r} ("${q}"):** ${a}`), 'Structured panel Q&A backup grid.', notes);
  }

  // Slide 25: Backup 2 - Executive & Commercial Q&A
  addQaBackupSlide(
    'BACKUP SLIDE 02 OF 06 · EXECUTIVE, COMMERCIAL & STAKEHOLDER Q&A',
    'Questions from the executive side: value, alternatives, accountability, and staff.',
    [
      ['CFO', 'What financial return did you measure?', 'Zero sponsor return has been measured yet. EUR 20 to 40M per Phase III month is the case premise, and ~US$765/mo (after a 40% haircut) vs ~US$244/mo run cost is a 5-site model. The 90-day shadow pilot measures net associate minutes returned after review and rework.', C.cyanDark],
      ['Clinical Dev', 'Why not buy a workflow module inside our CTMS?', 'If one validated suite already spans the handoff and shows source-linked owner readiness, use it. Catalyst is proposed only for the cross-system gap across eTMF files, CTMS visits, EDC queries, and CTIS preparation calendars.', C.cyanDark],
      ['CMO', 'What happens when a specialist is confidently wrong?', 'It cannot execute past a gate: no site activation, no EHR access, no participant contact, no EDC edits, and no CTIS filing. Unread citations fail closed, Flux\'s rule note stays untouched beside the worker\'s check, and a named human decides.', C.amberDark],
      ['COO', 'Who is accountable when a deadline slips?', 'The named human gate owner (mapped via HITL_GATE_OWNERS), backed by SLA clocks and escalation to clinical leadership. Catalyst prepares the packet; sponsor accountability under ICH E6(R3) never transfers to software.', C.amberDark],
      ['Operations', 'Does CRO contracting change the monitoring business case?', 'Yes. Under fixed-price CRO contracts, reduced monitoring effort benefits the CRO unless contract terms change. That commercial dependency is why we recommend discovery and a 5-site shadow pilot before portfolio funding.', C.greenDark],
      ['Site Staff', 'How does this affect clinical research associates?', 'It targets repetitive document and query chasing rather than clinical judgement. Whether associates actually get net time back once review and corrections are counted is tested directly against the pilot\'s pre-agreed threshold.', C.greenDark],
    ],
    'Restate the questioner\'s concern first, separate measured facts from modelled assumptions, and concede commercial or statutory limits cleanly.'
  );

  // Slide 26: Backup 3 - Regulatory, Cost & Data Q&A
  addQaBackupSlide(
    'BACKUP SLIDE 03 OF 06 · REGULATORY, DATA PRIVACY & TOKEN COST Q&A',
    'Regulation, statutory clocks, EU AI Act posture, and data boundaries.',
    [
      ['Regulatory', 'Does Catalyst shorten CTIS regulatory approval clocks?', 'No. Validation (up to 10 days), Part I/II assessment (45 days each), and the 12-day RFI lapse window are statutory; the ACT EU Q3 2026 median was 101 days. Catalyst targets avoidable sponsor preparation delay before submission and during 12-day RFIs.', C.cyanDark],
      ['Quality / GCP', 'Is Catalyst a GxP-validated clinical system?', 'No. This build runs on synthetic data and Entra sign-in, not qualified electronic signatures (EU Annex 11 / 21 CFR Part 11). Passing black-box governance probes is an engineering entry gate, not GxP validation.', C.amberDark],
      ['Privacy / DPO', 'Where does data live, and how is patient privacy protected?', 'The demo uses synthetic data only, and Recruitment (L2) reads aggregate site counts with zero EHR or patient data. Because our demo worker plane runs in East US 2, moving workers and model processing to EU-only regions is a mandatory pre-pilot gate.', C.greenDark],
      ['Compliance', 'How does this align with the EU AI Act?', 'Each use case requires formal sponsor classification. By construction, Catalyst avoids participant profiling, keeps humans in the decision loop (Article 14 oversight), binds approvals to fresh digests to counter automation bias, and labels every AI output.', C.cyanDark],
      ['Trial Integrity', 'How do you prevent unblinded data leakage?', 'Unblinded IRT/randomisation systems are excluded from agent bindings. Before reading any sponsor record, independent testing of blinded-role separation on the pilot host is a non-negotiable entry condition.', C.amberDark],
      ['FinOps', 'Why is 59% of the monthly pilot cost readiness rather than tokens?', 'A 5-worker shift uses ~24,000 measured tokens (~1.7 US cents priced), whereas keeping conversational chat and voice responsive all day carries a modelled US$4.75/day baseline. Ephemeral jobs eliminate idle specialist cost.', C.greenDark],
    ],
    'Keep the Q3 2026 ACT EU 101-day median citation exact, and state the East US 2 -> EU residency migration requirement proactively.'
  );

  // Slide 27: Backup 4 - Technical & Security Q&A
  addQaBackupSlide(
    'BACKUP SLIDE 04 OF 06 · TECHNICAL ARCHITECTURE & SECURITY Q&A',
    'Determinism, container isolation, MCP verb governance, and portfolio scale.',
    [
      ['Chief Architect', 'Why not use an LLM router or agent graph framework to route specialists?', 'Checking whether a site flag or missing-signature state exists is deterministic logic. Keeping Flux as a 7.5 KB zero-model-call kernel eliminates hallucinated routing loops and idle router token burn.', C.cyanDark],
      ['Security', 'How do you stop prompt injection from reading another site or approving?', 'Three layers: (1) worker tools bind site_id in Python closure at mint time with no site argument in the tool schema; (2) approval tools sit in NEVER_MODEL_TOOLS; (3) inbound M365 notifications are wrapped in linear-time neutralised delimiters on a read-only allowlist.', C.amberDark],
      ['Platform Lead', 'How are Agent 365 MCP servers prevented from sending emails?', 'ToolingManifest.json registers Mail, Calendar, Teams, and Word MCP servers, and mcpPolicy.ts strips server prefixes to allow only read verbs (get/list/search/read/query) under USE_AGENTIC_AUTH=true, failing closed on write or unknown verbs.', C.greenDark],
      ['Cloud Ops', 'What happens when a specialist worker times out or Foundry throttles?', 'Each job has a 150s cap and PreCallBudgetGuard. On timeout or gateway backpressure (queue cap 40), Flux retains its deterministic finding, marks the live check unavailable, and leaves the human gate safely pending.', C.cyanDark],
      ['Identity Lead', 'Do specialists have separate Azure Managed Identities per site?', 'No, and we state that plainly: workers share one job managed identity with least-privilege storage/Cosmos RBAC, while per-site isolation is enforced by gateway task minting and closure-bound readers.', C.amberDark],
      ['SRE', 'Is 900-site portfolio scale proven by this build?', 'No. Scale-to-zero mechanics are built and measured across 5 synthetic sites, but 900 sites require batch pacing behind the 40-message queue limit and formal load testing prior to Stage 3.', C.greenDark],
    ],
    'Technical panellists test whether you know where your abstractions end: naming shared worker MI + closure scoping and the 40-message queue cap demonstrates deep ownership.'
  );

  // Slide 28: Backup 5 - Accessibility & Inclusive Design (Measured vs Unproved)
  addDualMcSlide(
    'BACKUP SLIDE 05 OF 06 · ACCESSIBILITY & INCLUSIVE DESIGN (MEASURED VS UNPROVED)',
    'Accessibility built in and browser-tested across avatar and Mission Control.',
    'Serves executives and people who use voice or keyboard navigation: measured at 3 viewports, with plain limits on what was not user-tested.',
    {
      header: 'A · Avatar Stage + Streaming Text (#/voice)',
      path: path.join(MOCKUP_PREVIEWS, 'page__avatar.png'),
      accent: C.cyanDark,
      caption: 'Streams live text beside the Azure Speech or D-ID speaking face for lip-reading and reading along; VoiceTurnGate trims spoken replies to 32 to 76 words in 1.2 to 2.5 seconds.',
    },
    {
      header: 'B · Accessible Mode, 150% Text & 16.1:1 High Contrast',
      path: path.join(MOCKUP_PREVIEWS, 'page__avatar--accessible.png'),
      accent: C.greenDark,
      caption: 'Hides the video stage so ARIA live-region transcripts fill the screen; verified 125%/150% text scaling and 16.1:1 High Contrast under a 64-check browser test at 1440, 1024, and 390 px (commit 05c0ae6).',
    },
    'Mission Control WCAG 2.2 AA: 118 computed contrast pairs, keyboard Starfield list twin, Calm mode + prefers-reduced-motion, never colour alone. Limitation: measured by axe/browser tests, not user-tested with screen-reader or deaf/hard-of-hearing participants.',
    'On 24 November 2026 we caught that Large text and High contrast scaled only body font size and left glass surfaces behind; commit 05c0ae6 fixed both avatar pages and locked them under a 64-check browser suite.',
    'Part IV · Accessibility & Inclusion'
  );

  // Slide 29: Backup 6 - Transparency Ledger (Real, Synthetic, Open Pre-Pilot Disclosures)
  {
    slideNo += 1;
    const s = pres.addSlide();
    s.background = { color: C.navy };

    const kicker = 'BACKUP SLIDE 06 OF 06 · ARCHITECTURAL CANDOUR & TRANSPARENCY LEDGER';
    const title = 'What is live, what is synthetic, and what remains gated before pilot.';
    s.addText(kicker, { x: 0.48, y: 0.36, w: 12.3, h: 0.22, margin: 0, fontFace: FONT_HEAD, fontSize: 9.5, bold: true, charSpacing: 2, color: C.cyan });
    s.addText(title, { x: 0.48, y: 0.62, w: 12.3, h: 0.46, margin: 0, fontFace: FONT_HEAD, fontSize: 23, bold: true, color: C.white });

    const cols = [
      [
        'BUILT, LIVE & MEASURED',
        C.green,
        [
          'Deterministic @corpgen/flux-runtime (0 model calls; byte-identical across 4 locations; 13/13 clean-copy checks).',
          'Ephemeral Python Microsoft Agent Framework workers on ACA Jobs + KEDA (31/31 smoke; 22k-27k tokens, ~1.7c priced/shift).',
          '4 live Azure stand-in stores behind Private Endpoints (Blob eTMF + Cosmos CTMS, EDC, CTIS) + B1 VNet hosts (build b824218).',
          '90/90 governance harness, 87/87 worker pytest, 8/8 anonymous smokes on both hosts, and 7/7 local owner/digest probe.',
        ],
      ],
      [
        'SYNTHETIC & MODELLED',
        C.cyan,
        [
          'Fictional sponsor Zennevalle Pharma NV, studies, 5 sites, AI-illustrated staff portraits, and stand-in records.',
          '9 of 13 clinical systems represented as deterministic domain-pack fixtures; Foundry/Fabric IQ tools simulated.',
          'Monthly pilot cost (~US$244/mo) and 40%-haircut preparation value (~US$765/mo) are rate-card models, never Azure bills.',
          'Case Study 7 targets (40% faster start-up, 75% recruitment, -30% monitoring cost) are goals to test, not results.',
        ],
      ],
      [
        'DISCLOSED OPEN PRE-PILOT GAPS (E26)',
        C.amber,
        [
          'Run the signed-in decision probe on the deployed host and test 2-instance Cosmos contention across Teams/draft paths.',
          'Bind gate owners by study and site (not role alone) and tie Teams Adaptive Card sender IDs to bot auth tokens.',
          'Lock off external delivery on model/chat-started workdays and align USE_AGENTIC_AUTH=true on the web host.',
          'Enforce EU-only worker/model residency, test blinded separation, and complete sponsor GxP / EU AI Act validation.',
        ],
      ],
    ];

    cols.forEach(([ch, col, items], i) => {
      const x = 0.48 + i * 4.18;
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.28, w: 4.00, h: 5.48, fill: { color: C.navyCard }, line: { color: col, width: 1.5 } });
      s.addText(ch, { x: x + 0.18, y: 1.44, w: 3.64, h: 0.28, margin: 0, fontFace: FONT_HEAD, fontSize: 11, bold: true, charSpacing: 1.2, color: col });
      s.addText(
        items.map((it, idx) => ({ text: it, options: { bullet: true, breakLine: idx < items.length - 1 } })),
        { x: x + 0.18, y: 1.84, w: 3.64, h: 4.74, margin: 0, fontFace: FONT_BODY, fontSize: 10.6, color: C.white, valign: 'top', paraSpaceAfter: 9 }
      );
    });

    s.addNotes('Keep this final backup slide ready for any sceptical challenge: disclosing the exact 7 open E26 gaps unprompted proves architectural rigour and sets clear entry gates before touching sponsor records.');
    addFooter(s, slideNo, TOTAL, true, 'Part IV · Transparency Ledger');
    recordMd(slideNo, kicker, title, cols.map(([h, , it]) => `**${h}:** ${it.join(' ')}`), 'Three-column ledger separating Built & Measured, Synthetic & Modelled, and Open Pre-Pilot Disclosures (E26).', 'Closes the review pack with complete engineering candour.');
  }

  // Write Markdown companion first, then PPTX
  const mdHeader = [
    '# Catalyst: Panel Judge Walkthrough (Belgian Study District, Mission Control, Reference Architecture & Backups)',
    '',
    'Markdown companion to [`Catalyst-Judge-Walkthrough.pptx`](Catalyst-Judge-Walkthrough.pptx). Designed so panel judges can review the entire Catalyst (Case Study 7) experience offline without signing into the live demonstration tenant.',
    '',
    '*All sponsor data (fictional Zennevalle Pharma NV), sites, portraits, and clinical records are synthetic. Case improvements are targets, not achieved clinical results. Worker tokens, model calls, and compute seconds are measured; dollar figures are priced from measured usage at public list rates or modelled from stated assumptions, never billed.*',
    '',
    ...mdSections,
  ].join('\n');

  fs.writeFileSync(OUT_MD, mdHeader, 'utf8');
  return pres.writeFile({ fileName: OUT_PPTX }).then(() => {
    console.log(`Built ${OUT_PPTX} (${slideNo} slides) and ${OUT_MD}`);
  });
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
