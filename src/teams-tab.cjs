'use strict';

const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '..', 'public', 'teams');
const sdk = 'MicrosoftTeams-2.59.0.min.js';
const assets = new Map([
  [`/teams/${sdk}`, [sdk, 'text/javascript']],
  ['/teams/board.js', ['board.js', 'text/javascript']],
  ['/teams/theme.js', ['theme.js', 'text/javascript']],
  ['/teams/board.css', ['board.css', 'text/css']],
  ['/teams/TeamsJS-LICENSE.txt', ['TeamsJS-LICENSE.txt', 'text/plain']],
  ['/teams/Catalyst-personal.zip', ['Catalyst-personal.zip', 'application/zip']],
]);
const buffers = new Map();
let boardHtml;
const legal = new Map([
  ['/teams/privacy', 'Catalyst personal tab — privacy\n\nThe tab displays a fixed public synthetic receipt. It requests no sign-in, profile, messages, files or tenant data. The hosting service and Microsoft 365 may process ordinary connection and diagnostic information. Opening Mission Control leaves this tab; its operator sign-in is separate.'],
  ['/teams/terms', 'Catalyst personal tab — terms of use\n\nFor evaluation of synthetic study operations only. The example is not patient information, clinical advice, a human approval or a regulatory submission. Do not enter real information or use the sample for clinical decisions. Operator access and actions are governed separately.'],
]);
// Commercial Teams/M365 ancestors from Microsoft's tab prerequisites, not app validDomains.
const ancestors = [
  'https://teams.microsoft.com', 'https://*.teams.microsoft.com', 'https://*.cloud.microsoft',
  'https://*.microsoft365.com', 'https://*.office.com', 'https://outlook.office365.com',
  'https://outlook-sdf.office365.com',
].join(' ');
const locked = "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const originList = 'https://res.cdn.office.net/teams-js/validDomains/json/validDomains.json';
const tabPolicy = `default-src 'none'; script-src 'self'; style-src 'self'; connect-src ${originList}; frame-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors ${ancestors}`;
const escape = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

function boardPage() {
  // Only the checked-in, public generator output. No path, owner or run ID from the request.
  const sample = require('../public/sample.json');
  if (sample.sample !== true || sample.workflowId !== 'sample-shift') throw Error('Expected public synthetic sample');
  const rows = sample.board.map(item => `<li>
    <div><h3>${escape(item.capabilityId)}</h3><span class="state">${escape(item.state.replaceAll('-', ' '))}</span></div>
    <p>${escape(item.summary)}</p>
    <small>${item.owner ? `Human owner: ${escape(item.owner)}` : 'Local work board'} · ${escape(item.autonomy)}</small>
  </li>`).join('');
  const waiting = sample.board.filter(item => item.state === 'awaiting-human').length;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Catalyst | Site work board</title>
<script src="/teams/theme.js"></script><link rel="stylesheet" href="/teams/board.css">
<script defer src="/teams/${sdk}" integrity="sha384-uF/e/QuPrfS8PQH8Tn/GHTrmwnGuEB7wAGqVCVj8Y39Fgwsz86rr5w4sZ1EN1ewZ"></script>
<script defer src="/teams/board.js"></script></head><body><main>
<header><p class="eyebrow">Catalyst · Study operations</p><h1>Site work board</h1>
<p>Site ${escape(sample.siteId)} · ${escape(sample.scenario)} scenario · <strong>Synthetic sample</strong></p></header>
<dl><div><dt>Board items</dt><dd>${sample.board.length}</dd></div>
<div><dt>Awaiting a person</dt><dd>${waiting}</dd></div>
<div><dt>Temporary roles</dt><dd>${escape(sample.ledger.temporaryRoles)}</dd></div></dl>
<h2>Shift handoff</h2><ul>${rows}</ul>
<footer><h2>Operator workspace</h2><p>This board is read-only. Running a shift or reviewing a decision requires separate operator access.</p>
<a id="open-operator" href="/mission-control" target="_blank" rel="noopener noreferrer">Open Mission Control in browser ↗</a>
<p id="launch-status" role="status"></p><small>Source: public synthetic receipt <code>${escape(sample.workflowId)}</code>. Not a live site feed.</small></footer>
</main></body></html>`;
}

// Synchronous dispatch: true means the response is complete; false leaves parent headers untouched.
function handleTeamsTab(req, res) {
  const route = req.url.split('?', 1)[0];
  if (route !== '/teams' && !route.startsWith('/teams/')) return false;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', locked);
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET');
    res.end('GET only');
  } else if (route === '/teams' || route === '/teams/') {
    const body = boardHtml ??= boardPage();
    res.setHeader('Content-Security-Policy', tabPolicy);
    res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(body);
  } else if (assets.has(route)) {
    const [name, type] = assets.get(route);
    if (!buffers.has(name)) buffers.set(name, fs.readFileSync(path.join(dir, name)));
    if (type === 'application/zip') res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    res.setHeader('Content-Type', type === 'application/zip' ? type : `${type}; charset=utf-8`);
    res.end(buffers.get(name));
  } else if (legal.has(route)) {
    res.end(legal.get(route));
  } else {
    res.statusCode = 404;
    res.end('Unknown tab resource');
  }
  return true;
}

module.exports = { handleTeamsTab };
