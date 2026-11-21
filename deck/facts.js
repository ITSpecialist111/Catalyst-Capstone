'use strict';
// Figures and dates that change with time or must read the same on every slide, in every speaker note and in every Markdown copy.
// Change them here and rebuild (node deck\build.js). build.js, photoreal-slides.js and the Markdown copies read this file.

// ACT EU median from submission to decision for new initial clinical-trial applications. Checked against the report itself.
// Each report is cited by its own period: an earlier or later report is never averaged or blended with it.
const actEu = {
  days: 109,
  period: 'April to June 2026',
  quarter: 'Q2 2026',
  asOf: '30 June 2026',
  page: 2,
  title: 'ACT EU, Monitoring the European clinical trials environment',
  url: 'https://accelerating-clinical-trials.europa.eu/document/download/31d5899d-b359-46d1-aa36-d6ac384a9c0a_en?filename=ACT%20EU%20KPI%20Report_June_2026.docx.pdf',
  earlier: { days: 118, period: 'January to March 2025', quarter: 'Q1 2025' },
  // Published after the report the decks cite (data to 30 September 2026). It appears in presenter notes only, so nobody is caught out.
  later: { days: 101, period: 'July to September 2026', asOf: '30 September 2026',
    url: 'https://accelerating-clinical-trials.europa.eu/document/download/1271bfdd-8830-479c-8e3a-2ada45477c30_en?filename=ACT%20EU%20KPI%20Report_September_2026.pdf' },
};

// Modelled pilot economics, as the redesigned Mission Control states them on its Impact and Cost screens (build f982c94).
// Every figure is a modelled estimate on synthetic data: preparation time only, nothing measured, billed or achieved.
const pilot = {
  items: 218, // site work items a month
  usdPerItem: 5.85,
  confidencePct: 60,
  valuePerMonth: 765, // about; the screens show US$765.12
  costPerMonth: 244, // about; the screens show US$244.44 to US$244.57 as shifts are added
  ratio: 3.1, // about; the screens show 3.13x
};

// Phrases used on more than one slide, so the wording cannot drift.
const text = {
  medianShort: `${actEu.days} days (${actEu.quarter})`,
  medianReport: `${actEu.days} days in the ${actEu.period} report`,
  earlierSeparate: `${actEu.earlier.days} days in a separate, earlier report (${actEu.earlier.period})`,
  source: `${actEu.title}, ${actEu.period}, page ${actEu.page}`,
  economics: `about US$${pilot.valuePerMonth} a month of modelled value against about US$${pilot.costPerMonth} a month of modelled running cost, about ${pilot.ratio}x`,
  basis: `${pilot.items} site work items a month × US$${pilot.usdPerItem.toFixed(2)} × ${pilot.confidencePct}% confidence, preparation time only`,
  notClaimed: 'estimates only: not savings, not ROI, nothing measured, billed or achieved',
  laterCheck: `Later report: ACT EU has since published a ${actEu.later.period} report (data to ${actEu.later.asOf}) with a median of ${actEu.later.days} days. The slides cite the ${actEu.period} report (${actEu.days} days) and name it. The reports are separate and are never averaged or blended, so say "in the ${actEu.period} report", not "the latest".`,
};

module.exports = { actEu, pilot, text };
