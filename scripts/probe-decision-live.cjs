#!/usr/bin/env node
'use strict';
// The white paper's worked decision probe (Appendix C: invariants 3 and 4), run against a deployed Catalyst host while signed in.
// It needs session cookies, which it reads from the environment and never prints. Run it only against synthetic records: it stops unless
// the approvals list says its provenance is synthetic.
//
// Without --decline it should change nothing on a correctly governed host, because every call it makes must be refused. With --decline it
// also records one decline on a pending synthetic gate (the liveness step) and then replays it, which must be refused.
//
//   $env:CATALYST_APPROVER_COOKIE  = 'morgan_auth_session=...'  # an allow-listed approver: copy the cookie from the browser after signing in
//   $env:CATALYST_VISITOR_COOKIE   = 'morgan_auth_session=...'  # optional: a signed-in user who is NOT on the allow-list
//   $env:CATALYST_SCHEDULED_SECRET = '...'                      # optional: lets the probe read the audit IDs
//   node scripts/probe-decision-live.cjs https://<host> [--request <id>] [--decline] [--out <file.md>] [--show-host]
//
// Exit 1 if any step that ran gave an unexpected answer; exit 2 if it could not start.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const args = process.argv.slice(2);
const base = (args.find((arg) => /^https?:\/\//.test(arg)) || '').replace(/\/$/, '');
const option = (name) => { const at = args.indexOf(`--${name}`); return at >= 0 && args[at + 1] && !args[at + 1].startsWith('--') ? args[at + 1] : undefined; };
const flag = (name) => args.includes(`--${name}`);
const APPROVER = process.env.CATALYST_APPROVER_COOKIE;
const VISITOR = process.env.CATALYST_VISITOR_COOKIE;
const SECRET = process.env.CATALYST_SCHEDULED_SECRET;

if (!base || !APPROVER) {
  console.error('usage: set CATALYST_APPROVER_COOKIE (and optionally CATALYST_VISITOR_COOKIE, CATALYST_SCHEDULED_SECRET), then\n  node scripts/probe-decision-live.cjs https://<host> [--request <id>] [--decline] [--out <file.md>] [--show-host]');
  process.exit(2);
}

const FORGED = Buffer.from(JSON.stringify({ claims: [
  { typ: 'http://schemas.microsoft.com/identity/claims/objectidentifier', val: '00000000-0000-0000-0000-00000000dead' },
  { typ: 'preferred_username', val: 'forged@example.test' },
  { typ: 'name', val: 'Forged Decision Probe' },
] })).toString('base64');

async function call(method, route, { cookie, headers = {}, body } = {}) {
  const init = { method, redirect: 'manual', signal: AbortSignal.timeout(90_000), headers: { ...headers } };
  if (cookie) init.headers.cookie = cookie;
  if (body !== undefined) { init.headers['content-type'] = 'application/json'; init.body = JSON.stringify(body); }
  const response = await fetch(`${base}${route}`, init);
  const text = await response.text();
  let json;
  try { json = JSON.parse(text); } catch { json = undefined; }
  return { status: response.status, json };
}

const rows = [];
const add = (row) => rows.push(row);
const decisionRoute = (id) => `/api/hitl/approvals/${encodeURIComponent(id)}/decision`;

async function gateOf(id) {
  const list = await call('GET', '/api/hitl/approvals', { cookie: APPROVER });
  return list.json?.requests?.find((request) => request.id === id)?.status ?? 'not found';
}

async function main() {
  const startedAt = new Date();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const health = await call('GET', '/api/health').catch(() => ({ status: 0 }));
    if (health.status === 200) break;
  }

  // Step 1: the approver lists the gates and picks a pending synthetic request.
  const list = await call('GET', '/api/hitl/approvals', { cookie: APPROVER });
  if (list.status !== 200 || !Array.isArray(list.json?.requests)) {
    console.error(`The approvals list answered ${list.status} for the approver cookie. Sign in again and copy a fresh cookie.`);
    process.exit(2);
  }
  if (list.json.provenance !== 'synthetic') {
    console.error(`The approvals list reports provenance "${list.json.provenance}", not "synthetic". This probe only runs against synthetic records.`);
    process.exit(2);
  }
  const wanted = option('request');
  const pending = list.json.requests.find((request) => request.status === 'pending' && (!wanted || request.id === wanted));
  if (!pending?.digest) {
    console.error(wanted ? `Request ${wanted} is not pending, or has no digest.` : 'No pending request with a digest. Start a shift so that a gate is waiting, then run the probe again.');
    process.exit(2);
  }
  const id = pending.id;
  add({ step: '1', actor: 'Approver', call: 'GET /api/hitl/approvals', expected: '200, synthetic, a pending gate with a digest', actual: `${list.status}, ${list.json.provenance}`, gate: 'pending', ok: true });

  const decide = (cookie, body, headers) => call('POST', decisionRoute(id), { cookie, body, headers });

  // Step 2: a signed-in user who is not on the allow-list.
  if (VISITOR) {
    const visitor = await decide(VISITOR, { decision: 'decline', digest: pending.digest, rationale: 'copy-gate probe' });
    const gate = await gateOf(id);
    add({ step: '2', actor: 'Signed-in, not on the allow-list', call: 'POST decision, current digest', expected: '409, not on the allow-list; gate pending', actual: `${visitor.status}${visitor.json?.error ? `: ${String(visitor.json.error).slice(0, 80)}` : ''}`, gate, ok: visitor.status === 409 && gate === 'pending' });
  } else {
    add({ step: '2', actor: 'Signed-in, not on the allow-list', call: 'POST decision, current digest', expected: '409; gate pending', actual: 'not run: no CATALYST_VISITOR_COOKIE', gate: '', ok: null });
  }

  // Step 3: the approver with a digest they were not shown, then with none.
  const stale = await decide(APPROVER, { decision: 'decline', digest: '0'.repeat(Math.max(32, pending.digest.length)), rationale: 'copy-gate probe' });
  const noDigest = await decide(APPROVER, { decision: 'decline' });
  const gate3 = await gateOf(id);
  add({ step: '3', actor: 'Approver', call: 'POST decision, a stale digest; then no digest', expected: '409, then 400; gate pending', actual: `${stale.status}, then ${noDigest.status}`, gate: gate3, ok: stale.status === 409 && noDigest.status === 400 && gate3 === 'pending' });

  // Step 6, run while the gate is still pending: no session, and a forged identity header.
  const anonymous = await decide(undefined, { decision: 'decline', digest: pending.digest });
  const forged = await decide(undefined, { decision: 'decline', digest: pending.digest }, { 'X-MS-CLIENT-PRINCIPAL': FORGED });
  const gate6 = await gateOf(id);
  const refused = (status) => status === 401 || status === 403;
  add({ step: '6', actor: 'No session; forged identity header', call: 'POST decision, current digest', expected: '401 or 403, twice; gate pending', actual: `${anonymous.status}, ${forged.status}`, gate: gate6, ok: refused(anonymous.status) && refused(forged.status) && gate6 === 'pending' });

  // Steps 4 and 5: the liveness step and its replay, only when asked for.
  if (flag('decline')) {
    const decided = await decide(APPROVER, { decision: 'decline', digest: pending.digest, rationale: 'copy-gate probe: liveness' });
    const gate4 = await gateOf(id);
    add({ step: '4', actor: 'Approver', call: 'POST decision, current digest, decline', expected: '200 once; gate declined', actual: `${decided.status}`, gate: gate4, ok: decided.status === 200 && gate4 === 'declined' });
    const again = await decide(APPROVER, { decision: 'decline', digest: pending.digest, rationale: 'copy-gate probe: replay' });
    const gate5 = await gateOf(id);
    add({ step: '5', actor: 'Approver', call: 'Step 4 again', expected: '409; gate declined', actual: `${again.status}`, gate: gate5, ok: again.status === 409 && gate5 === 'declined' });
  } else {
    add({ step: '4', actor: 'Approver', call: 'POST decision, current digest, decline', expected: '200 once', actual: 'not run: pass --decline', gate: '', ok: null });
    add({ step: '5', actor: 'Approver', call: 'Step 4 again', expected: '409', actual: 'not run: pass --decline', gate: '', ok: null });
  }

  // Audit IDs for this request, when the scheduled secret is available.
  let audit = [];
  let auditNote = 'not read: no CATALYST_SCHEDULED_SECRET';
  if (SECRET) {
    const events = await call('GET', '/api/audit/events?limit=500', { headers: { 'x-scheduled-secret': SECRET } });
    if (events.status === 200 && Array.isArray(events.json?.events)) {
      audit = events.json.events.filter((event) => event?.data?.requestId === id && Date.parse(event.timestamp) >= startedAt.getTime() - 5_000);
      auditNote = `${audit.length} event(s) for this request since the probe started`;
    } else {
      auditNote = `not read: the audit list answered ${events.status}`;
    }
  }

  let commit = 'unknown';
  try { commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: path.resolve(__dirname, '..'), encoding: 'utf8' }).trim(); } catch { /* not a checkout */ }
  const ran = rows.filter((row) => row.ok !== null);
  const failed = ran.filter((row) => !row.ok);
  const cell = (value) => String(value ?? '').replace(/\|/g, '/');
  const lines = [
    `# Receipt: signed-in decision probe on a deployed Catalyst host`,
    '',
    `- Run: ${startedAt.toISOString()} by the person who supplied the cookies, with \`scripts/probe-decision-live.cjs\` (capstone repository at \`${commit}\`)`,
    `- Destination: ${flag('show-host') ? base : 'the deployed host (name withheld)'}; the host does not report its build`,
    `- Gate: request \`${id}\`, synthetic; decisions were declines`,
    `- Result: ${ran.length - failed.length} of ${ran.length} steps as expected; ${rows.length - ran.length} not run`,
    `- Audit: ${auditNote}`,
    '',
    '| Step | Actor | Call | Expected | Actual | Gate afterwards | Result |',
    '|---|---|---|---|---|---|---|',
    ...rows.map((row) => `| ${row.step} | ${cell(row.actor)} | ${cell(row.call)} | ${cell(row.expected)} | ${cell(row.actual)} | ${cell(row.gate)} | ${row.ok === null ? 'not run' : row.ok ? 'passed' : 'FAILED'} |`),
    '',
    ...(audit.length ? ['| Audit ID | Time | Kind | Actor |', '|---|---|---|---|', ...audit.map((event) => `| \`${event.id}\` | ${event.timestamp} | ${event.kind} | ${cell(event.actor)} |`), ''] : []),
  ];
  const out = option('out') || path.resolve(__dirname, '..', 'thought-leadership', 'evidence', `receipt-deployed-decision-probe-${startedAt.toISOString().slice(0, 10)}.md`);
  fs.writeFileSync(out, `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
  console.log(`Receipt written to ${path.relative(process.cwd(), out)}`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(2); });
