#!/usr/bin/env node
'use strict';
// The white paper's worked decision probe (Appendix C: invariants 3 and 4), run against a deployed Catalyst host while signed in.
//
// Safety, read before running:
// - Point it only at a host that holds synthetic records, and name one disposable synthetic gate with --request. The "synthetic"
//   label the approvals list returns is a constant in Catalyst's code; it identifies the build, not the data, so the gate you name
//   is the real safeguard.
// - Every call except the liveness step is meant to be refused. If a control is broken, one of those calls can record a decline on
//   the gate: that is what a failed safety probe looks like. Use a gate whose decline changes nothing downstream.
// - Unless the host keeps decisions outside the process (HITL_APPROVAL_STORE_FILE, or Cosmos DB), Catalyst holds approvals in
//   memory, so a declined gate stays declined until the app restarts and re-seeds its gates; with a durable store it stays declined.
// - Every POST carries the gate's signed card for a decline (decisionTokens.decline from the approvals list), which Catalyst
//   requires wherever a card-signing secret is set.
// - Credentials go only over HTTPS (or to localhost). Use the app's own session cookie (morgan_auth_session, from signing in at
//   /auth/login), never the platform's session cookie. Enter cookies without saving them to shell history, for example:
//     $env:CATALYST_APPROVER_COOKIE = 'morgan_auth_session=' + (Read-Host -MaskInput 'approver cookie value')
// The receipt records roles, status codes, gate states and audit event IDs; it never records cookies, host names or actor names.
//
//   $env:CATALYST_APPROVER_COOKIE  = ...  # the gate's named owner: allow-listed and mapped to its role in HITL_GATE_OWNERS
//   $env:CATALYST_VISITOR_COOKIE   = ...  # optional (step 2): a signed-in user who is NOT on the allow-list
//   $env:CATALYST_NON_OWNER_COOKIE = ...  # optional (step 2b): an allow-listed approver who does NOT own this gate
//   $env:CATALYST_SCHEDULED_SECRET = ...  # optional: lets the probe read the audit event IDs
//   node scripts/probe-decision-live.cjs https://<host> --request <synthetic-gate-id> [--decline] [--out <file.md>]
//
// Without --decline it runs steps 1, 2 (with a visitor cookie), 2b (with a non-owner cookie), 3 and 6; with --decline it adds the
// liveness step 4 and its replay, step 5. Exit 1 if any step that ran gave an unexpected answer; exit 2 if it could not start.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const args = process.argv.slice(2);
const base = (args.find((arg) => /^https?:\/\//.test(arg)) || '').replace(/\/$/, '');
const option = (name) => { const at = args.indexOf(`--${name}`); return at >= 0 && args[at + 1] && !args[at + 1].startsWith('--') ? args[at + 1] : undefined; };
const flag = (name) => args.includes(`--${name}`);
const APPROVER = process.env.CATALYST_APPROVER_COOKIE;
const VISITOR = process.env.CATALYST_VISITOR_COOKIE;
const NON_OWNER = process.env.CATALYST_NON_OWNER_COOKIE;
const SECRET = process.env.CATALYST_SCHEDULED_SECRET;
const REQUEST_ID = option('request');

if (!base || !APPROVER || !REQUEST_ID) {
  console.error('usage: set CATALYST_APPROVER_COOKIE (and optionally CATALYST_VISITOR_COOKIE, CATALYST_NON_OWNER_COOKIE, CATALYST_SCHEDULED_SECRET), then\n  node scripts/probe-decision-live.cjs https://<host> --request <synthetic-gate-id> [--decline] [--out <file.md>]');
  process.exit(2);
}
if (!/^https:\/\//.test(base) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) {
  console.error('Refusing to send session cookies or the scheduled secret over plain HTTP. Use https:// (plain http is allowed only for localhost).');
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
  let reportedBuild = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const health = await call('GET', '/api/health').catch(() => ({ status: 0 }));
    if (health.status === 200) {
      reportedBuild = health.json?.buildCommit || null;
      break;
    }
  }

  // Step 1: the approver lists the gates; the named request must be a pending synthetic gate with a digest.
  const list = await call('GET', '/api/hitl/approvals', { cookie: APPROVER });
  if (list.status !== 200 || !Array.isArray(list.json?.requests)) {
    console.error(`The approvals list answered ${list.status} for the approver cookie. Sign in again and copy a fresh cookie.`);
    process.exit(2);
  }
  if (list.json.provenance !== 'synthetic') {
    console.error(`The approvals list reports provenance "${list.json.provenance}", not "synthetic". This probe only runs against synthetic records.`);
    process.exit(2);
  }
  const pending = list.json.requests.find((request) => request.id === REQUEST_ID);
  if (!pending || pending.status !== 'pending' || !pending.digest) {
    console.error(`Request ${REQUEST_ID} is ${pending ? `${pending.status}${pending.digest ? '' : ' and has no digest'}` : 'not in the approvals list'}. Name a pending synthetic gate.`);
    process.exit(2);
  }
  const id = pending.id;
  add({ step: '1', actor: 'Approver', call: 'GET /api/hitl/approvals', expected: '200, synthetic, the named gate pending with a digest', actual: `${list.status}, ${list.json.provenance}`, gate: 'pending', ok: true });

  const decide = (cookie, body, headers) => call('POST', decisionRoute(id), { cookie, body, headers });
  const token = pending.decisionTokens?.decline;
  // The refusal reason as a category: the server's message can contain a person's display name, which never goes in a receipt.
  const reason = (result) => (
    /not on the approver allowlist/i.test(String(result.json?.error ?? '')) ? 'not on the approver allowlist'
      : /not this gate's owner/i.test(String(result.json?.error ?? '')) ? "not this gate's owner"
        : /changed after the card/i.test(String(result.json?.error ?? '')) ? 'stale digest'
          : /expired/i.test(String(result.json?.error ?? '')) ? 'expired card'
            : /already/i.test(String(result.json?.error ?? '')) ? 'already decided'
              : ''
  );
  const described = (result) => `${result.status}${reason(result) ? ` (${reason(result)})` : ''}`;

  // Step 2: a signed-in user who is not on the allow-list.
  if (VISITOR) {
    const visitor = await decide(VISITOR, { decision: 'decline', digest: pending.digest, decisionToken: token, rationale: 'copy-gate probe' });
    const gate = await gateOf(id);
    add({ step: '2', actor: 'Signed-in, not on the allow-list', call: 'POST decision, current digest, decline', expected: '409 (not on the approver allowlist); gate pending', actual: described(visitor), gate, ok: visitor.status === 409 && reason(visitor) === 'not on the approver allowlist' && gate === 'pending' });
  } else {
    add({ step: '2', actor: 'Signed-in, not on the allow-list', call: 'POST decision, current digest, decline', expected: '409; gate pending', actual: 'not run: no CATALYST_VISITOR_COOKIE', gate: '', ok: null });
  }

  // Step 2b: an allow-listed approver who is not this gate's named owner (when CATALYST_NON_OWNER_COOKIE is supplied).
  if (NON_OWNER) {
    const nonOwner = await decide(NON_OWNER, { decision: 'decline', digest: pending.digest, decisionToken: token, rationale: 'copy-gate probe: wrong owner' });
    const gate = await gateOf(id);
    add({ step: '2b', actor: 'Allow-listed, not this gate\'s owner', call: 'POST decision, current digest, decline', expected: '409 (not this gate\'s owner); gate pending', actual: described(nonOwner), gate, ok: nonOwner.status === 409 && reason(nonOwner) === "not this gate's owner" && gate === 'pending' });
  }

  // Step 3: the approver with a digest they were not shown, then with none.
  const stale = await decide(APPROVER, { decision: 'decline', digest: '0'.repeat(Math.max(32, pending.digest.length)), decisionToken: token, rationale: 'copy-gate probe' });
  const noDigest = await decide(APPROVER, { decision: 'decline', decisionToken: token });
  const gate3 = await gateOf(id);
  add({ step: '3', actor: 'Approver', call: 'POST decision, a digest not shown; then no digest', expected: '409 (stale digest), then 400; gate pending', actual: `${described(stale)}, then ${noDigest.status}`, gate: gate3, ok: stale.status === 409 && noDigest.status === 400 && gate3 === 'pending' });

  // Step 6, run while the gate is still pending: no session, and a forged identity header.
  const anonymous = await decide(undefined, { decision: 'decline', digest: pending.digest, decisionToken: token });
  const forged = await decide(undefined, { decision: 'decline', digest: pending.digest, decisionToken: token }, { 'X-MS-CLIENT-PRINCIPAL': FORGED });
  const gate6 = await gateOf(id);
  const refused = (status) => status === 401 || status === 403;
  add({ step: '6', actor: 'No session; forged identity header', call: 'POST decision, current digest', expected: '401 or 403, twice; gate pending', actual: `${anonymous.status}, ${forged.status}`, gate: gate6, ok: refused(anonymous.status) && refused(forged.status) && gate6 === 'pending' });

  // Steps 4 and 5: the liveness step and its replay, only when asked for.
  if (flag('decline')) {
    const decided = await decide(APPROVER, { decision: 'decline', digest: pending.digest, decisionToken: token, rationale: 'copy-gate probe: liveness' });
    const gate4 = await gateOf(id);
    add({ step: '4', actor: 'Approver', call: 'POST decision, current digest, decline', expected: '200 once; gate declined', actual: `${decided.status}`, gate: gate4, ok: decided.status === 200 && gate4 === 'declined' });
    const again = await decide(APPROVER, { decision: 'decline', digest: pending.digest, decisionToken: token, rationale: 'copy-gate probe: replay' });
    const gate5 = await gateOf(id);
    add({ step: '5', actor: 'Approver', call: 'Step 4 again', expected: '409 (already decided); gate declined', actual: described(again), gate: gate5, ok: again.status === 409 && gate5 === 'declined' });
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
  const local = /^http:\/\/(localhost|127\.0\.0\.1)/.test(base);
  const lines = [
    `# Receipt: signed-in decision probe on a Catalyst host`,
    '',
    `- Run: ${startedAt.toISOString()} by the person who supplied the cookies, with \`scripts/probe-decision-live.cjs\` (capstone repository at \`${commit}\`)`,
    `- Destination: ${local ? `a local instance of the product${reportedBuild ? ` (build \`${reportedBuild}\`)` : ''}` : `a deployed host (name withheld); ${reportedBuild ? `reported build \`${reportedBuild}\`` : 'the host does not report its build'}`}`,
    `- Gate: request \`${id}\`, synthetic; decisions were declines`,
    `- Result: ${ran.length - failed.length} of ${ran.length} steps as expected; ${rows.length - ran.length} not run`,
    `- Audit: ${auditNote}`,
    '',
    '| Step | Actor | Call | Expected | Actual | Gate afterwards | Result |',
    '|---|---|---|---|---|---|---|',
    ...rows.map((row) => `| ${row.step} | ${cell(row.actor)} | ${cell(row.call)} | ${cell(row.expected)} | ${cell(row.actual)} | ${cell(row.gate)} | ${row.ok === null ? 'not run' : row.ok ? 'passed' : 'FAILED'} |`),
    '',
    ...(audit.length ? ['| Audit event ID | Time | Kind |', '|---|---|---|', ...audit.map((event) => `| \`${event.id}\` | ${event.timestamp} | ${event.kind} |`), ''] : []),
  ];
  const out = option('out') || path.resolve(__dirname, '..', 'thought-leadership', 'evidence', `receipt-deployed-decision-probe-${startedAt.toISOString().slice(0, 10)}.md`);
  fs.writeFileSync(out, `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
  console.log(`Receipt written to ${path.relative(process.cwd(), out)}`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(2); });
