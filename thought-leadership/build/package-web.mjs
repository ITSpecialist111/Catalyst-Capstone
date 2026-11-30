#!/usr/bin/env node
// Splits the built web edition (../web/dist) into what Azure Static Web Apps serves to anyone and what only the sign-in
// gate serves:
//   ../web/out/static  the files staticwebapp.config.json opens to signed-out visitors, and the config itself
//   ../web/out/api     the gate (../web/api), its policy (../web/access.json with the config's security headers) and
//                      every other file of the site, in content/
//   node package-web.mjs        (after build-web.mjs; ../web/deploy.ps1 runs it)
// Nothing becomes public unless the config names it in a route open to the anonymous role.
import fs from 'node:fs';
import path from 'node:path';
import { paperDir } from './text.mjs';

const WEB = path.join(paperDir, 'web');
const DIST = path.join(WEB, 'dist');
const OUT = path.join(WEB, 'out');
const API_SRC = path.join(WEB, 'api');
const API_FILES = ['host.json', 'package.json', 'package-lock.json'];

function walk(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = base ? `${base}/${e.name}` : e.name;
    return e.isDirectory() ? walk(path.join(dir, e.name), rel) : [rel];
  });
}

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

function main() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) throw new Error('web/dist is not built: run build-web.mjs first');
  const config = JSON.parse(fs.readFileSync(path.join(DIST, 'staticwebapp.config.json'), 'utf8'));
  const routes = config.routes ?? [];
  const gate = routes.find((r) => r.route === '/*');
  const api = routes.find((r) => r.route === '/api/*');
  if (gate?.rewrite !== '/api/paper' || JSON.stringify(gate.allowedRoles) !== '["authenticated"]'
    || JSON.stringify(api?.allowedRoles) !== '["authenticated"]') {
    throw new Error('staticwebapp.config.json must send /* to /api/paper, and /api/*, to signed-in visitors only');
  }
  const open = new Set(routes.filter((r) => r.allowedRoles?.includes('anonymous') && !r.route.includes('*')).map((r) => r.route.slice(1)));

  fs.rmSync(OUT, { recursive: true, force: true });
  const counts = { open: 0, gated: 0 };
  for (const rel of walk(DIST)) {
    const isOpen = rel === 'staticwebapp.config.json' || open.has(rel);
    copy(path.join(DIST, rel), path.join(OUT, isOpen ? 'static' : 'api/content', rel));
    counts[isOpen ? 'open' : 'gated'] += 1;
  }
  for (const rel of open) if (!fs.existsSync(path.join(OUT, 'static', rel))) throw new Error(`open route /${rel} has no file in web/dist`);
  // The deployment needs a default document. The /* rule sends "/" to the gate before this one is looked at; it only
  // asks the reader to sign in, so it gives nothing away if that rule were ever missing.
  copy(path.join(OUT, 'static', 'denied.html'), path.join(OUT, 'static', 'index.html'));

  for (const f of API_FILES) copy(path.join(API_SRC, f), path.join(OUT, 'api', f));
  for (const f of walk(path.join(API_SRC, 'src'))) copy(path.join(API_SRC, 'src', f), path.join(OUT, 'api', 'src', f));
  const access = JSON.parse(fs.readFileSync(path.join(WEB, 'access.json'), 'utf8'));
  const policy = { domains: access.domains ?? [], role: access.role ?? null, headers: config.globalHeaders ?? {} };
  fs.writeFileSync(path.join(OUT, 'api', 'policy.json'), `${JSON.stringify(policy, null, 2)}\n`);

  console.log(`package -> ${path.relative(process.cwd(), OUT)}: ${counts.open} open files, ${counts.gated} behind the gate `
    + `(admits ${policy.domains.map((d) => `@${d}`).join(', ') || 'no domain'}${policy.role ? ` and the ${policy.role} role` : ''})`);
}

main();
