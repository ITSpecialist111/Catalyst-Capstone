'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const {handleTeamsTab} = require('../src/teams-tab.cjs');
const manifest = require('../teams/manifest.json');
const sample = require('../public/sample.json');

async function host(t) {
  const server = http.createServer((req, res) => {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
    if (!handleTeamsTab(req, res)) {
      res.statusCode = 418; // stand-in parent; not wired to live auth/shift/tenant services
      res.end('parent');
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return (route, method = 'GET', headers = {}) => new Promise((resolve, reject) => {
    const r = http.request({host:'127.0.0.1', port:server.address().port, path:route, method, headers}, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const bytes = Buffer.concat(chunks);
        resolve({status:res.statusCode, headers:res.headers, bytes, body:bytes.toString()});
      });
    });
    r.on('error', reject).end();
  });
}

test('personal manifest loads the fixed receipt and all dependencies without sign-in', async t => {
  const get = await host(t);
  const [tab] = manifest.staticTabs;
  assert.deepEqual(tab.scopes, ['personal']);
  const content = new URL(tab.contentUrl);
  assert.equal(content.protocol, 'https:');
  assert.deepEqual(manifest.validDomains, [content.hostname]);
  assert.equal(new URL(tab.websiteUrl).href, `${content.origin}/mission-control`);
  assert.ok(!['permissions','devicePermissions','webApplicationInfo','authorization','bots','composeExtensions']
    .some(field => field in manifest));
  const page = await get(content.pathname + '?scoutTheme=dark');
  assert.equal(page.status, 200);
  assert.match(page.body, /Synthetic sample/);
  for (const row of sample.board) {
    assert.ok(page.body.includes(row.capabilityId));
    assert.ok(page.body.includes(row.summary));
  }
  assert.ok(page.body.includes(`<dt>Awaiting a person</dt><dd>${sample.board.filter(x => x.state === 'awaiting-human').length}</dd>`));
  assert.match(page.body, /href="\/mission-control" target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(page.body, /<iframe|\/api\/|\/auth\/|\/mission\.js|<form\b/i);
  const refs = Array.from(page.body.matchAll(/(?:src|href)="(\/teams\/[^"]+)"/g), m => m[1]);
  assert.ok(refs.length > 1);
  for (const url of refs) {
    const asset = await get(url);
    assert.equal(asset.status, 200, url);
    assert.match(asset.headers['content-type'], url.endsWith('.js') ? /javascript/ : /css/);
    if (url.includes('MicrosoftTeams')) {
      const sri = 'sha384-' + createHash('sha384').update(asset.body).digest('base64');
      assert.ok(page.body.includes(`integrity="${sri}"`));
    }
  }
  for (const key of ['privacyUrl','termsOfUseUrl']) {
    const url = new URL(manifest.developer[key]);
    assert.equal(url.origin, content.origin);
    assert.equal((await get(url.pathname)).status, 200);
  }
  const withInput = await get('/teams?siteId=OTHER&workflowId=private&next=https://example.com', 'GET',
    {authorization:'Bearer unused-test-sentinel', cookie:'unused-test-sentinel=1'});
  assert.equal(withInput.body, page.body);
  assert.equal(withInput.headers['set-cookie'], undefined);
  const zip = await get('/teams/Catalyst-personal.zip');
  assert.equal(zip.status, 200);
  assert.equal(zip.headers['content-type'], 'application/zip');
  assert.match(zip.headers['content-disposition'], /^attachment;/);
  assert.deepEqual(zip.bytes, fs.readFileSync(path.join(__dirname, '../teams/Catalyst-personal.zip')));
});

test('only tab HTML permits Microsoft framing; methods and non-allowlisted paths fail closed', async t => {
  const get = await host(t);
  for (const p of ['/teams', '/teams/']) {
    const {headers} = await get(p);
    assert.equal(headers['x-frame-options'], undefined);
    const policy = headers['content-security-policy'];
    const list = policy.match(/frame-ancestors ([^;]+)/)[1].split(' ');
    assert.ok(list.includes('https://teams.microsoft.com') && list.includes('https://*.cloud.microsoft'));
    for (const origin of list) {
      assert.match(origin, /^https:\/\/(?:\*\.cloud\.microsoft|(?:\*\.)?teams\.microsoft\.com|\*\.microsoft365\.com|\*\.office\.com|outlook(?:-sdf)?\.office365\.com)$/);
    }
    assert.match(policy, /frame-src 'none'/);
    assert.match(policy, /connect-src https:\/\/res\.cdn\.office\.net\/teams-js\/validDomains\/json\/validDomains\.json;/);
  }
  for (const p of ['/mission-control', '/auth/complete', '/api/shift', '/teamster']) {
    const {status, headers} = await get(p);
    assert.equal(status, 418);
    assert.equal(headers['x-frame-options'], 'DENY');
    assert.equal(headers['content-security-policy'], "frame-ancestors 'none'");
  }
  for (const p of ['/teams/mission.js', '/teams/sample.json', '/teams/../mission-control', '/teams/%2e%2e/operator/records.json', '/teams/.gitattributes']) {
    const {status, headers} = await get(p);
    assert.equal(status, 404, p);
    assert.equal(headers['x-frame-options'], 'DENY');
  }
  for (const method of ['POST', 'HEAD', 'OPTIONS', 'DELETE']) {
    const {status, headers} = await get('/teams', method);
    assert.equal(status, 405);
    assert.equal(headers.allow, 'GET');
    assert.equal(headers['x-frame-options'], 'DENY');
  }
});

test('host readiness and deliberate external handoff; host failure leaves a normal new-window link', async () => {
  const script = fs.readFileSync(path.join(__dirname, '../public/teams/board.js'), 'utf8');
  const origin = new URL(manifest.staticTabs[0].contentUrl).origin;
  const launches = [];
  let click, ready = false, hint = {};
  const link = {addEventListener: (_, cb) => { click = cb; }, removeEventListener: () => { click = null; }};
  const app = {
    initialize: async () => {},
    registerOnThemeChangeHandler: () => {},
    notifySuccess: async () => { ready = true; },
    openLink: async url => { launches.push(url); throw Error('Host declined'); },
  };
  const context = {window:{location:{origin}, microsoftTeams:{app}}, URL,
    document:{getElementById: id => id === 'open-operator' ? link : hint}};
  await vm.runInNewContext(script, context);
  assert.equal(ready, true);
  assert.deepEqual(launches, []);
  let prevented = false;
  click({preventDefault: () => { prevented = true; }});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(prevented, true);
  assert.deepEqual(launches, [manifest.staticTabs[0].websiteUrl]);
  assert.equal(click, null);
  assert.match(hint.textContent, /copy its address/);
  ready = false;
  app.initialize = async () => { throw Error('No host'); };
  await vm.runInNewContext(script, context);
  assert.equal(ready, false);
  assert.equal(click, null);
});

test('pinned Microsoft UMD bundle exchanges initialize, ready and external-link messages with an offline test host', async () => {
  const appOrigin = new URL(manifest.staticTabs[0].contentUrl).origin;
  const hostOrigin = 'https://teams.microsoft.com';
  const traffic = [], listeners = {}, link = {}, status = {};
  const hostWindow = {postMessage(msg) {
    traffic.push(msg);
    const args = msg.func === 'initialize' ? ['content', 'web', undefined, '2.59.0']
      : msg.func === 'executeDeepLink' ? [true] : [];
    queueMicrotask(() => listeners.message({source:hostWindow, origin:hostOrigin,
      data:{id:msg.id, uuid:msg.uuid, args}}));
  }};
  const document = {referrer:hostOrigin+'/', documentElement:{style:{}}, getElementsByTagName:() => [],
    getElementById:id => id === 'open-operator' ? link : status, addEventListener(){}};
  link.addEventListener = (_, callback) => { link.click = callback; };
  const window = {document, location:new URL('/teams', appOrigin), parent:hostWindow, top:hostWindow,
    addEventListener:(name, fn) => { listeners[name] = fn; }, removeEventListener(){},
    navigator:{userAgent:'Mozilla/5.0', language:'en-US'}, crypto:require('node:crypto').webcrypto, performance};
  window.self = window;
  const ctx = vm.createContext({window, self:window, document, URL, URLSearchParams, navigator:window.navigator,
    crypto:window.crypto, DOMException, performance, setTimeout, clearTimeout, console, AbortController,
    fetch:async () => ({ok:true, json:async () => ({validOrigins:['teams.microsoft.com']})})});
  const run = name => vm.runInContext(fs.readFileSync(path.join(__dirname, '../public/teams', name), 'utf8'), ctx);
  run('MicrosoftTeams-2.59.0.min.js');
  await run('board.js');
  assert.ok(traffic.some(r => r.func === 'initialize'));
  assert.ok(traffic.some(r => r.func === 'appInitialization.success'));
  assert.ok(!traffic.some(r => r.func === 'executeDeepLink' || r.func === 'getContext'));
  link.click({preventDefault(){}});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(traffic.find(r => r.func === 'executeDeepLink').args[0], `${appOrigin}/mission-control`);
});
