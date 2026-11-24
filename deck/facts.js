'use strict';
// Figures and dates that change with time or must read the same on every slide, in every speaker note and in every Markdown copy.
// Change them here and rebuild (node deck\build.js). build.js, photoreal-slides.js and the Markdown copies read this file.

// ACT EU median from submission to decision for new initial clinical-trial applications. Checked against the report itself.
// Each report is cited by its own period: an earlier or later report is never averaged or blended with it.
const actEu = {
  days: 101,
  period: 'July to September 2026',
  quarter: 'Q3 2026',
  asOf: '30 September 2026',
  page: 2,
  title: 'ACT EU, Monitoring the European clinical trials environment',
  url: 'https://accelerating-clinical-trials.europa.eu/document/download/1271bfdd-8830-479c-8e3a-2ada45477c30_en?filename=ACT%20EU%20KPI%20Report_September_2026.pdf',
  earlier: { days: 109, period: 'April to June 2026', quarter: 'Q2 2026' },
  earliest: { days: 118, period: 'January to March 2025', quarter: 'Q1 2025' },
};

// Modelled pilot economics, as the redesigned Mission Control states them on its Impact and Cost screens (the build id is in the screenshot manifest).
// Every figure is a modelled estimate on synthetic data: preparation time only, nothing measured, billed or achieved.
const pilot = {
  items: 218, // site work items a month
  usdPerItem: 5.85,
  confidencePct: 60,
  valuePerMonth: 765, // about; the screens show US$765.12
  costPerMonth: 244, // about; the screens show US$244.44 to US$244.57 as shifts are added
  ratio: 3.1, // about; the screens show 3.13x
};

// The cost model behind those figures, read from the product itself (getCatalystCostDashboard() on the default rate card with the Azure
// billing query off, Catalyst-Integrate 361c239): weekly figures are exact, monthly ones are rounded as on the screens. Every one is an
// estimate except the Flux ledger zero, which is counted (the Measured badge). Break-even is computed the way the Cost screen words it.
const economics = {
  weekly: 56.35, // US$ a week; times 52 / 12 gives the 244.18 a month before any shift is run
  costPerItem: 1.12, // US$ a month run cost divided by the 218 projected site work items
  breakEven: { items: 42, pct: 19, adjustedItems: 70, adjustedPct: 32 }, // site work items a month, before and after the 60% confidence adjustment
  rates: { turn: 0.025, tool: 0.003, hostedBaselineDaily: 4.75, avatarDaily: 1.2, computeDaily: 1.75, storageDaily: 0.35 }, // US$, the rate card
  mix: { inference: 59, compute: 22, avatar: 15, storage: 4 }, // percent of the weekly run rate; Flux shifts add 0
};

// The live specialist worker plane, measured on the Diamond tenant on 23 November 2026 (Catalyst-Capstone-Mission-Control docs/evidence, and the copies in
// deck/evidence). Ranges are over six saved runs of five specialists for BE-01. Tokens, model calls and seconds are measured; every dollar is
// those quantities priced at list rates (an estimate of cost, not a bill). The data in the stand-in systems is synthetic.
const plane = {
  runs: 6,
  specialists: 5,
  model: 'gpt-5-mini (reasoning effort low) through Microsoft Foundry, run by a Microsoft Agent Framework agent',
  compute: 'Azure Container Apps Job, one execution per specialist, scale to zero (0.5 vCPU, 1 GiB, a 79 MB image)',
  tokens: { low: 22189, high: 26635, text: 'about 22,000 to 27,000' },
  modelCalls: { low: 10, high: 11, text: '10 to 11' },
  workerSeconds: { low: 50.3, high: 58.1, text: 'about 50 to 58 s of work in all, about 9 to 14 s per specialist' },
  usd: { low: 0.016, high: 0.018, text: 'about US$0.016 to US$0.018' },
  usdCents: 'about 1.7 cents',
  wallSeconds: { low: 48, high: 107, median: 53, text: '48 to 107 s, median about 53 s' },
  queueToStartSeconds: { low: 23, high: 93, text: '23 to 93 s' },
  slowestAvatarStartedShiftSeconds: 121, // before the worker deadline was raised from 120 s to 240 s: all five hit it and Flux fell back honestly
  alwaysOn: { specialists: 5, usdPerDayEach: 4.75, usdPerDay: 23.75 }, // MODELLED: the cost model's hosted-agent baseline, one per specialist
  breakEvenShiftsPerDay: 1300, // 23.75 / 0.0179: above this many shifts a day, always-on would be cheaper. Modelled.
  liveStandIns: 4,
  systemsTotal: 13,
  standIns: 'eTMF (Azure Blob Storage), CTMS, EDC and the CTIS preparation calendar (Azure Cosmos DB), over private endpoints with a managed identity',
  checks: { smoke: '31 of 31', proof: '27 of 27', host: '7 of 7 workers delivered when the deployed host dispatched them with its own managed identity (23 November)' },
  negativeControl: { site: 'NL-01', verdicts: '2 of 2 not-confirmed', quote: 'Delegation log present and signed in eTMF; CTMS shows no activation blockers, but Flux\'s \'missing delegation log\' is not supported by records.' },
  verdictRange: 'confirmed for 4 or 5 of 5 on BE-01; the CTIS specialist sometimes judges its note not borne out or inconclusive because the delegation log still blocks sign-off',
  evidence: ['specialist-plane-smoke-2026-11-23.json', 'specialist-plane-smoke-2026-11-23-v2-dissent.json', 'specialist-plane-smoke-2026-11-23-v2.json', 'specialist-plane-smoke-2026-11-23-v3.json', 'catalyst-live-flux-2026-11-23.json', 'catalyst-live-flux-2026-11-23-v2.json', 'catalyst-live-host-managed-identity-2026-11-23.json'],
};

// Phrases used on more than one slide, so the wording cannot drift.
const text = {
  engineZero: 'The Flux engine itself is deterministic code with no model client: it makes zero model calls, so it cannot hallucinate a route.',
  specialistsLive: `Its specialists can run as real, short-lived workers: each is its own Azure Container Apps Job execution that scales from zero and back to zero, a Microsoft Agent Framework agent on ${plane.model.split(' through')[0]}, with read-only tools over the live stand-in systems. Their tokens and seconds are measured.`,
  shiftNumbers: `A five-specialist shift measured ${plane.tokens.text} tokens in ${plane.modelCalls.text} model calls and ${plane.workerSeconds.text}: ${plane.usd.text} at list rates (${plane.usdCents}), over ${plane.runs} live runs. Dollars are priced from measured usage, not billed.`,
  wait: `From click to the last result took ${plane.wallSeconds.text}; most of that is Azure placing each worker (${plane.queueToStartSeconds.text} to start) and the work itself is about 9 to 14 s per specialist.`,
  alwaysOn: `Modelled, not measured: five always-on hosted agents at the cost model's baseline of US$${plane.alwaysOn.usdPerDayEach.toFixed(2)} a day each would be US$${plane.alwaysOn.usdPerDay.toFixed(2)} a day, so on that assumption ephemeral workers are cheaper until about ${plane.breakEvenShiftsPerDay.toLocaleString('en-GB')} shifts a day.`,
  liveStandIns: `${plane.liveStandIns} of ${plane.systemsTotal} systems are live stand-ins: ${plane.standIns}. They hold synthetic data. The other ${plane.systemsTotal - plane.liveStandIns} are fixtures, and no sponsor system is read.`,
  notRubberStamp: `The live check is not a rubber stamp: given the same pressure note for a healthy site (${plane.negativeControl.site}), ${plane.negativeControl.verdicts}.`,
  drafts: 'A specialist only drafts. The draft sits on a pending gate, inside what the approver sees and signs for, and a named person decides. Nothing is approved, sent or signed by a model.',
  proofLine: `Live proof, 23 November 2026: ${plane.checks.smoke} plane checks and ${plane.checks.proof} checks from Catalyst's own code, on the Diamond tenant.`,
  medianShort: `${actEu.days} days (${actEu.quarter})`,
  medianReport: `${actEu.days} days in the ${actEu.period} report`,
  earlierSeparate: `${actEu.earlier.days} days in a separate, earlier report (${actEu.earlier.period}) and ${actEu.earliest.days} days in the earliest (${actEu.earliest.period})`,
  source: `${actEu.title}, ${actEu.period}, page ${actEu.page}`,
  economics: `about US$${pilot.valuePerMonth} a month of modelled value against about US$${pilot.costPerMonth} a month of modelled running cost, about ${pilot.ratio}x`,
  basis: `${pilot.items} site work items a month × US$${pilot.usdPerItem.toFixed(2)} × ${pilot.confidencePct}% confidence, preparation time only`,
  notClaimed: 'estimates only: not savings, not ROI, nothing measured, billed or achieved',
  unit: `about US$${economics.costPerItem.toFixed(2)} to support a site work item, against US$${pilot.usdPerItem.toFixed(2)} of modelled preparation-time value (before the ${pilot.confidencePct}% confidence adjustment)`,
  breakEven: `about ${economics.breakEven.adjustedItems} site work items a month (${economics.breakEven.adjustedPct}% of the ${pilot.items} projected) after the ${pilot.confidencePct}% confidence adjustment, and about ${economics.breakEven.items} (${economics.breakEven.pct}%) before it`,
  readiness: `${economics.mix.inference}% of the modelled run cost is the readiness baseline of the hosted agent behind chat and voice, not work`,
  scaleToZero: 'Queue-driven workers that scale to zero (Azure Container Apps Jobs with KEDA) are built and measured: see the live proof of 23 November 2026. What is still design intent is running them at portfolio scale.',
  proxy: `The ${pilot.items} is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes.`,
  currencyCheck: `Currency check: the ${actEu.period} report (data to ${actEu.asOf}) was the latest ACT EU report when this deck was built. Say "in the ${actEu.period} report" and name it. The earlier reports (${actEu.earlier.days} days for ${actEu.earlier.period}, ${actEu.earliest.days} days for ${actEu.earliest.period}) are separate and are never averaged or blended. ACT EU publishes one each quarter, so look for a newer one before you present.`,
};

module.exports = { actEu, pilot, economics, plane, text };
