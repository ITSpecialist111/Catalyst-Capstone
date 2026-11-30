// The gate in front of the web edition of Governance Doesn't Copy.
//
// Azure Static Web Apps signs every visitor in with Microsoft Entra ID before a request reaches this function
// (staticwebapp.config.json sends every path that is not public here, signed in only). The platform passes who the
// visitor is in the x-ms-client-principal header, which it sets itself and strips from incoming requests. The gate
// admits anyone signed in with an address in one of the domains in policy.json (a Microsoft work account) and anyone
// invited with the reviewer role, and serves them the paper's files. Anyone else is told how to get in.
//
// policy.json and content/ are written by build/package-web.mjs; only the files it puts in content/ can be served.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
};

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function readPolicy(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const domains = (raw.domains ?? []).map((d) => String(d).trim().toLowerCase()).filter(Boolean);
  const role = raw.role ? String(raw.role) : null;
  if (!domains.length && !role) throw new Error(`${file} admits nobody`);
  return { domains: new Set(domains), role, headers: raw.headers ?? {} };
}

// Every file under dir, keyed by its path on the site ("index.html", "media/clip.mp4").
function listFiles(dir, base = '') {
  const files = new Map();
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const key = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) for (const [k, v] of listFiles(path.join(dir, e.name), key)) files.set(k, v);
    else if (e.isFile()) files.set(key, path.join(dir, e.name));
  }
  return files;
}

// The decoded x-ms-client-principal, or null when it is missing or unreadable.
function readPrincipal(header) {
  if (!header) return null;
  try {
    const p = JSON.parse(Buffer.from(header, 'base64').toString('utf8'));
    return p && typeof p === 'object' ? p : null;
  } catch {
    return null;
  }
}

// 'admit', 'refuse' or 'signin'. Microsoft Entra ID gives the signed-in address as userDetails; other providers give a
// user name, so only Entra ID addresses are checked against the domains. The match is exact: a subdomain or a longer
// name that ends in the same letters is refused.
function decide(principal, policy) {
  if (!principal) return 'signin';
  const roles = Array.isArray(principal.userRoles) ? principal.userRoles : [];
  if (policy.role && roles.includes(policy.role)) return 'admit';
  if (principal.identityProvider !== 'aad') return 'refuse';
  const m = /^[^@\s]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/i.exec(String(principal.userDetails ?? '').trim());
  return m && policy.domains.has(m[1].toLowerCase()) ? 'admit' : 'refuse';
}

// The file a request asks for, as a key of the file list, or null. Keys are looked up exactly, so "..", encoded
// separators and folder names never reach the file system.
function siteKey(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url, 'https://site.invalid').pathname);
  } catch {
    return null;
  }
  if (pathname === '/') return 'index.html';
  return pathname.length > 1 ? pathname.slice(1) : null;
}

// A single "bytes=" range as { start, end }, 'unsatisfiable', or null to send the whole file.
function byteRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header ?? '').trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start;
  let end;
  if (m[1] === '') {
    const suffix = Number(m[2]);
    if (suffix === 0) return 'unsatisfiable';
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  return start > end || start >= size ? 'unsatisfiable' : { start, end };
}

function page(title, heading, lead, detail, actions) {
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + `<meta name="robots" content="noindex, nofollow"><title>${escapeHtml(title)} · Governance Doesn’t Copy</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">`
    + '<link rel="stylesheet" href="/site.css"></head><body><section class="cover-hero" style="min-height:100vh;grid-template-columns:1fr"><div>'
    + `<p class="kicker">Architecture guidance white paper</p><h1>${escapeHtml(heading)}</h1><p class="subtitle">${lead}</p>`
    + `${detail ? `<p class="byline">${detail}</p>` : ''}<p class="actions">${actions}</p></div></section></body></html>`;
}

function createGate(root = path.join(__dirname, '..')) {
  const policy = readPolicy(path.join(root, 'policy.json'));
  const files = listFiles(path.join(root, 'content'));
  if (!files.has('index.html')) throw new Error('content/index.html is missing');
  const cache = new Map();
  const addresses = [...policy.domains].map((d) => `@${d}`).join(' or ');

  const load = (key) => {
    if (!cache.has(key)) {
      const body = fs.readFileSync(files.get(key));
      const etag = `"${crypto.createHash('sha256').update(body).digest('base64url').slice(0, 22)}"`;
      cache.set(key, { body, etag, type: TYPES[path.extname(key).toLowerCase()] ?? 'application/octet-stream' });
    }
    return cache.get(key);
  };
  const html = (status, body) => ({
    status,
    headers: { ...policy.headers, 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-store' },
    body: Buffer.from(body),
  });

  function handle({ method = 'GET', url, principal, range, ifNoneMatch }) {
    const who = readPrincipal(principal);
    const verdict = decide(who, policy);
    if (verdict === 'signin') {
      let back = '/';
      try { back = new URL(url, 'https://site.invalid').pathname; } catch { /* keep "/" */ }
      return {
        status: 302,
        headers: { ...policy.headers, Location: `/.auth/login/aad?post_login_redirect_uri=${encodeURIComponent(back)}`, 'Cache-Control': 'no-store' },
      };
    }
    if (verdict === 'refuse') {
      const shown = who.userDetails ? `You are signed in as <strong>${escapeHtml(who.userDetails)}</strong>. ` : '';
      return html(403, page('Microsoft work account needed', 'Governance Doesn’t Copy',
        `This paper opens for anyone signed in with a Microsoft work account: an address ending in ${escapeHtml(addresses)}.`,
        `${shown}Sign out, then sign in again with your work account. If Graham Hosking sent you an invitation, open its link and sign in with the account it names.`,
        '<a class="btn primary" href="/.auth/logout?post_logout_redirect_uri=/">Sign out</a>'));
    }
    const key = siteKey(url);
    if (!key || !files.has(key)) {
      return html(404, page('Page not found', 'Page not found', 'There is no page at this address.', '',
        '<a class="btn primary" href="/">Open the paper</a>'));
    }
    const file = load(key);
    const size = file.body.length;
    const headers = {
      ...policy.headers,
      'Content-Type': file.type,
      ETag: file.etag,
      'Accept-Ranges': 'bytes',
      // Each reader's copy is private to them, and the page itself is checked again on every visit.
      'Cache-Control': key.endsWith('.html') ? 'private, no-cache' : 'private, max-age=3600',
    };
    const head = method === 'HEAD';
    if (ifNoneMatch && ifNoneMatch.split(/\s*,\s*/).includes(file.etag)) return { status: 304, headers };
    const r = range ? byteRange(range, size) : null;
    if (r === 'unsatisfiable') return { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } };
    if (r) {
      return {
        status: 206,
        headers: { ...headers, 'Content-Range': `bytes ${r.start}-${r.end}/${size}` },
        body: head ? undefined : file.body.subarray(r.start, r.end + 1),
      };
    }
    return { status: 200, headers, body: head ? undefined : file.body };
  }

  return { handle };
}

module.exports = { createGate, decide, readPrincipal, siteKey, byteRange };
