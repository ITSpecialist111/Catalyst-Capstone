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

// Phrases used on more than one slide, so the wording cannot drift.
const text = {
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
  scaleToZero: 'The intended production pattern is queue-driven workers that scale to zero (Container Apps jobs with KEDA); that is design intent, not built or measured here.',
  proxy: `The ${pilot.items} is a five-site proxy: the shift's fixture signals repeated each workday, an assumption about volume, not a count of unique outcomes.`,
  currencyCheck: `Currency check: the ${actEu.period} report (data to ${actEu.asOf}) was the latest ACT EU report when this deck was built. Say "in the ${actEu.period} report" and name it. The earlier reports (${actEu.earlier.days} days for ${actEu.earlier.period}, ${actEu.earliest.days} days for ${actEu.earliest.period}) are separate and are never averaged or blended. ACT EU publishes one each quarter, so look for a newer one before you present.`,
};

module.exports = { actEu, pilot, economics, text };
