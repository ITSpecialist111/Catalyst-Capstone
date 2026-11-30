// Tests for the gate: who it admits, that only listed files can be served, and byte ranges for the video.
// Run from web/api: node --test
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createGate } = require('../src/gate');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
fs.mkdirSync(path.join(root, 'content', 'media'), { recursive: true });
fs.writeFileSync(path.join(root, 'content', 'index.html'), '<p>paper</p>');
fs.writeFileSync(path.join(root, 'content', 'media', 'clip.mp4'), Buffer.from('0123456789'));
fs.writeFileSync(path.join(root, 'secret.txt'), 'outside content');
fs.writeFileSync(path.join(root, 'policy.json'), JSON.stringify({
  domains: ['microsoft.com'], role: 'reviewer', headers: { 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex' },
}));
const gate = createGate(root);
test.after(() => fs.rmSync(root, { recursive: true, force: true }));

const principal = (p) => Buffer.from(JSON.stringify({ userRoles: ['anonymous', 'authenticated'], ...p })).toString('base64');
const aad = (userDetails) => principal({ identityProvider: 'aad', userDetails });
const get = (url, who, extra = {}) => gate.handle({ url: `https://site.example${url}`, principal: who, ...extra });

test('admits Microsoft work addresses, in any letter case', () => {
  for (const address of ['alias@microsoft.com', 'First.Last@Microsoft.COM']) {
    const res = get('/', aad(address));
    assert.equal(res.status, 200, address);
    assert.equal(res.body.toString(), '<p>paper</p>');
  }
});

test('refuses other addresses, look-alike domains and other providers', () => {
  for (const who of [
    aad('someone@outlook.com'),
    aad('someone@sub.microsoft.com'),
    aad('someone@notmicrosoft.com'),
    aad('someone@microsoft.com.example.org'),
    aad('microsoft.com'),
    principal({ identityProvider: 'github', userDetails: 'someone@microsoft.com' }),
  ]) {
    assert.equal(get('/', who).status, 403);
  }
});

test('admits anyone holding the invited reviewer role', () => {
  const invited = principal({ identityProvider: 'aad', userDetails: 'guest@example.org', userRoles: ['authenticated', 'reviewer'] });
  assert.equal(get('/', invited).status, 200);
});

test('sends a missing or unreadable principal to sign in, back to the same page', () => {
  for (const who of [undefined, '', 'not base64 json']) {
    const res = get('/media/clip.mp4', who);
    assert.equal(res.status, 302);
    assert.equal(res.headers.Location, '/.auth/login/aad?post_login_redirect_uri=%2Fmedia%2Fclip.mp4');
  }
});

test('the refusal page shows the address safely', () => {
  const res = get('/', aad('<b>x</b>@outlook.com'));
  assert.equal(res.status, 403);
  assert.match(res.body.toString(), /&lt;b&gt;x&lt;\/b&gt;@outlook\.com/);
  assert.doesNotMatch(res.body.toString(), /<b>x<\/b>/);
});

test('serves only listed files', () => {
  const who = aad('alias@microsoft.com');
  for (const url of ['/../secret.txt', '/%2e%2e/secret.txt', '/..%2fsecret.txt', '/policy.json', '/content/index.html', '/media/', '/media', '/api/paper']) {
    assert.equal(get(url, who).status, 404, url);
  }
  assert.equal(get('/media/clip.mp4', who).status, 200);
});

test('serves byte ranges for the video', () => {
  const who = aad('alias@microsoft.com');
  const part = get('/media/clip.mp4', who, { range: 'bytes=2-5' });
  assert.equal(part.status, 206);
  assert.equal(part.headers['Content-Range'], 'bytes 2-5/10');
  assert.equal(part.body.toString(), '2345');
  assert.equal(get('/media/clip.mp4', who, { range: 'bytes=-3' }).body.toString(), '789');
  assert.equal(get('/media/clip.mp4', who, { range: 'bytes=7-' }).body.toString(), '789');
  assert.equal(get('/media/clip.mp4', who, { range: 'bytes=20-' }).status, 416);
  assert.equal(get('/media/clip.mp4', who, { method: 'HEAD' }).body, undefined);
});

test('answers a matching ETag with 304, and every response carries the security headers', () => {
  const who = aad('alias@microsoft.com');
  const first = get('/', who);
  assert.equal(get('/', who, { ifNoneMatch: first.headers.ETag }).status, 304);
  for (const res of [first, get('/', aad('x@outlook.com')), get('/missing', who), get('/', undefined)]) {
    assert.equal(res.headers['X-Frame-Options'], 'DENY');
    assert.equal(res.headers['X-Robots-Tag'], 'noindex');
  }
});
