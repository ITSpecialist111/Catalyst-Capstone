'use strict';
// Captures real screenshots of the locally running Catalyst Mission Control (dev-mode fake principal, localhost only).
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:4399';
const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const log = [];
  const shot = async (name, sel, opts = {}) => {
    try {
      const el = await page.$(sel);
      if (!el) { log.push(`MISSING ${name} ${sel}`); return; }
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(opts.wait || 700);
      await el.screenshot({ path: path.join(OUT, name + '.png') });
      log.push(`ok ${name}`);
    } catch (e) { log.push(`ERR ${name} ${e.message.slice(0, 80)}`); }
  };
  await page.goto(BASE + '/mission-control', { waitUntil: 'networkidle', timeout: 60000 });
  await page.addStyleTag({ content: 'nav[aria-label], [role="contentinfo"], footer { display: none !important; }' });
  await page.waitForTimeout(2500);
  // Dismiss any sign-in overlay if present (dev principal should avoid it).
  await page.screenshot({ path: path.join(OUT, '00-viewport.png') });
  await shot('01-portfolio', '#portfolioCommand');
  await shot('02-registry', '#studyRegistry');
  await shot('03-trends', '#trendsPanel');
  await shot('04-regulatory', '#regulatoryCalendar');
  await shot('05-systems', '#systemsLandscape');
  await shot('06-team', '#teamDirectory');
  // Run a real Flux shift for BE-01 pressure.
  try {
    await page.selectOption('#fluxSite', 'BE-01');
    await page.selectOption('#fluxScenario', 'pressure');
    await page.click('#fluxStart');
    await page.waitForFunction(() => { const b = document.getElementById('fluxReceiptBadge'); return b && /receipt|complete|done|ready/i.test(b.textContent || '') ; }, null, { timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(4000);
    log.push('shift started');
  } catch (e) { log.push('ERR shift ' + e.message.slice(0, 80)); }
  await shot('07-flux-console', '#fluxConsole', { wait: 1200 });
  await page.waitForTimeout(2500);
  await shot('08-gates', '#gateBoard');
  await shot('09-kanban', '#autonomousKanban');
  await shot('10-starfield', '#betaStarfield', { wait: 2500 });
  await shot('11-agent-mind', '#agentMind');
  await shot('12-approvals', '#hitlApprovals');
  await shot('13-teams-call', '#teamsCallControl');
  await shot('14-cost', '#costOfMorgan');
  await shot('15-economics', '#agentUnitEconomics');
  await shot('16-roadmap', '#cfoImpactGraph');
  await shot('17-governance', '#governanceObservability');
  for (const [name, url, sel] of [['20-cost-dashboard', '/mission-control/costs', null], ['21-voice-avatar', '/voice', null], ['22-did-avatar', '/voice/did', null], ['23-approvals-page', '/mission-control/approvals', null]]) {
    try { await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 45000 }); await page.waitForTimeout(2500); await page.screenshot({ path: path.join(OUT, name + '.png') }); log.push('ok ' + name); }
    catch (e) { log.push(`ERR ${name} ${e.message.slice(0, 80)}`); }
  }
  await browser.close();
  console.log(log.join('\n'));
})();
