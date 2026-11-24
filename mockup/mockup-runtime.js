/* Offline mock-up runtime. It only switches between the captured screens and says "not live" for any control that would act.
   No network, no storage, no product code: the screens are static snapshots of the real Mission Control. */
(function () {
  'use strict';
  var data = JSON.parse(document.getElementById('mockup-data').textContent);
  var screens = data.screens, meta = data.meta, assets = data.assets || {};
  var byId = {};
  screens.forEach(function (s) { byId[s.id] = s; });
  var app = document.getElementById('app');
  var frame = document.getElementById('mockup-page');
  var bar = document.getElementById('mockup-bar');
  var toastEl = document.getElementById('mockup-toast');
  var current = null;
  var toastTimer = 0;

  // Inside a page snapshot (the avatar page, the style guide) links and controls are inert too; they tell the parent.
  var PAGE_GUARD = '<script>function mockupScroll(){document.querySelectorAll("[data-mockup-scroll]").forEach(function(n){n.scrollTop=Number(n.getAttribute("data-mockup-scroll"))})}mockupScroll();addEventListener("load",mockupScroll);' +
    'document.addEventListener("click",function(e){var a=e.target.closest("a[href]");if(a){e.preventDefault();parent.postMessage({mockup:"link",href:a.getAttribute("href")},"*");return;}' +
    'var c=e.target.closest("button,summary,select,input,textarea,label,[role=button],[role=tab],[role=radio]");if(c){e.preventDefault();parent.postMessage({mockup:"inert"},"*");}},true);<\/script>';

  // Large images are stored once in the payload; screens refer to them by token. A whole page takes the product stylesheet from this document.
  var mainCss = (document.getElementById('mockup-css') || {}).textContent || '';
  function expand(html) {
    return html.replace(/mockcss-main/g, function () { return mainCss; }).replace(/mockasset-([0-9a-f]{12})/g, function (m, key) { return assets[key] || ''; });
  }
  function resolve(id) {
    if (byId[id]) return id;
    var parts = id.split('/');
    while (parts.length > 1) { parts.pop(); var p = parts.join('/'); if (byId[p]) return p; }
    return null;
  }
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3600);
  }
  function show(id, fromUser) {
    var s = byId[id];
    if (!s) return;
    current = id;
    if (s.kind === 'app') {
      frame.hidden = true; frame.removeAttribute('srcdoc');
      app.hidden = false;
      // The product keeps state such as the open Inspect drawer in attributes of #app, so every screen sets the full set afresh.
      Array.prototype.slice.call(app.attributes).forEach(function (a) { if (a.name !== 'id') app.removeAttribute(a.name); });
      Object.keys(s.appAttrs || {}).forEach(function (k) { if (k !== 'id') app.setAttribute(k, s.appAttrs[k]); });
      app.innerHTML = expand(s.html);
      app.querySelectorAll('[data-mockup-scroll]').forEach(function (n) { n.scrollTop = Number(n.getAttribute('data-mockup-scroll')); });
      Object.keys(s.attrs || {}).forEach(function (k) { document.documentElement.setAttribute(k, s.attrs[k]); });
      document.title = (s.docTitle || s.title) + ' (offline mock-up)';
      window.scrollTo(0, 0);
      // A drill-down state opens on the part that is its point, as the product's own button does.
      if (s.focus) { var target = app.querySelector(s.focus); if (target) target.scrollIntoView({ block: 'center' }); }
    } else {
      app.hidden = true;
      frame.hidden = false;
      frame.title = s.title + ' (offline mock-up)';
      frame.srcdoc = expand(s.html.replace(/<\/body>\s*<\/html>\s*$/i, PAGE_GUARD + '</body></html>'));
      document.title = s.title + ' (offline mock-up)';
    }
    if (fromUser) { try { history.replaceState(null, '', '#/' + id); } catch (e) { location.hash = '#/' + id; } }
    renderBar();
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var open = false;
  function renderBar() {
    var s = byId[current] || {};
    var groups = [];
    screens.forEach(function (x) { if (groups.indexOf(x.group) < 0) groups.push(x.group); });
    var menu = '<div class="mu-menu" id="mu-menu" role="dialog" aria-label="Mock-up screens"' + (open ? '' : ' hidden') + '>' +
      '<button class="mu-close" type="button" aria-label="Close the screens menu" data-mu="close">\u00d7</button>' +
      '<h2>Catalyst Mission Control: offline mock-up</h2>' +
      '<p>Static snapshots of the real screens, on synthetic data. Nothing here is live: use the rail, the lens switch or this list to move between screens; every other control is inert.</p>' +
      groups.map(function (g) {
        return '<h3>' + esc(g) + '</h3>' + screens.filter(function (x) { return x.group === g; }).map(function (x) {
          return '<button class="mu-item" type="button" data-mu="go" data-id="' + esc(x.id) + '"' + (x.id === current ? ' aria-current="true"' : '') + '><b>' + esc(x.title) + '</b><span>' + esc(x.caption) + '</span></button>';
        }).join('');
      }).join('') +
      '<div class="mu-foot">Captured ' + esc(meta.capturedAt) + ' from build ' + esc(meta.build) + ' of the Catalyst product, running as a local development server on synthetic data. People and portraits are fictional and illustrative. Press Esc to close.</div></div>';
    bar.setAttribute('data-pos', s.kind === 'app' ? 'bottom' : 'top');
    bar.innerHTML = '<button class="mu-pill" type="button" data-mu="toggle" aria-expanded="' + open + '" aria-controls="mu-menu"><span class="mu-dot" aria-hidden="true"></span><span class="mu-tag">Offline mock-up</span><span class="mu-now">' + esc(s.title || '') + '</span></button>' + menu;
  }
  bar.addEventListener('click', function (e) {
    var t = e.target.closest('[data-mu]');
    if (!t) return;
    var act = t.getAttribute('data-mu');
    if (act === 'toggle') { open = !open; renderBar(); if (open) { var first = bar.querySelector('.mu-item[aria-current="true"]') || bar.querySelector('.mu-item'); if (first) first.focus(); } else bar.querySelector('.mu-pill').focus(); }
    else if (act === 'close') { open = false; renderBar(); bar.querySelector('.mu-pill').focus(); }
    else if (act === 'go') { open = false; show(t.getAttribute('data-id'), true); }
  });
  // A drill-down screen (an open drawer, an unfolded figure) closes back to the screen it came from.
  function closeDrill() {
    var base = current && current.indexOf('--') > 0 ? current.split('--')[0] : null;
    if (base && byId[base]) { show(base, true); return true; }
    return false;
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (open) { open = false; renderBar(); bar.querySelector('.mu-pill').focus(); return; }
    if (app.getAttribute('data-inspect') === 'open') closeDrill();
  });

  // The product's own toggles that open a state captured as its own screen. Everything else that acts stays inert.
  var TOGGLES = [
    [/^Preview the Teams card/, 'catalyst/gates--teams-card'],
    [/^Show how the figure is built/, 'catalyst/impact--unfolded'],
    [/^Open the detail/, 'catalyst/cost--workers-detail'],
    [/^View as graph/, 'catalyst/network'],
    [/^View as list/, 'catalyst/network--list'],
  ];

  // The product's own navigation (rail items, the lens switch, links between panels) works between the captured screens.
  app.addEventListener('click', function (e) {
    if (e.target.closest('.inspect-close')) { e.preventDefault(); if (!closeDrill()) toast('Static mock-up: this drawer is part of the screen you are viewing.'); return; }
    var control = e.target.closest('button');
    if (control) {
      var label = (control.textContent || '').replace(/\s+/g, ' ').trim();
      for (var i = 0; i < TOGGLES.length; i += 1) {
        if (TOGGLES[i][0].test(label) && byId[TOGGLES[i][1]] && current !== TOGGLES[i][1]) { e.preventDefault(); show(TOGGLES[i][1], true); return; }
      }
      if (/^(Collapse|Hide)/.test(label) && closeDrill()) { e.preventDefault(); return; }
    }
    var lens = e.target.closest('.lens-option');
    if (lens) { e.preventDefault(); show(lens.getAttribute('data-lens') === 'operations' ? 'operations/portfolio' : 'catalyst/overview', true); return; }
    var a = e.target.closest('a[href]');
    if (a) {
      var href = a.getAttribute('href');
      if (href.indexOf('#/') === 0) { e.preventDefault(); var id = resolve(href.slice(2).split('?')[0]); if (id) show(id, true); else toast('That screen is not part of this mock-up.'); return; }
      if (/^\/(voice|avatar)(\/|\?|$)/.test(href)) { e.preventDefault(); show('page/avatar', true); return; }
      if (href === '/mission-control/styleguide') { e.preventDefault(); show('page/styleguide', true); return; }
      if (href.charAt(0) === '#') return; // in-page anchors, such as the skip link
      e.preventDefault(); toast('This link leaves the mock-up and is not live here.'); return;
    }
    var ctl = e.target.closest('button, summary, select, input, textarea, label, [role=button], [role=tab], [role=radio], [role=switch]');
    if (ctl) { e.preventDefault(); toast('Static mock-up: this control is not live. Use the rail, the lens switch or the Offline mock-up menu.'); }
  }, true);
  app.addEventListener('submit', function (e) { e.preventDefault(); toast('Static mock-up: nothing is submitted.'); }, true);

  window.addEventListener('message', function (e) {
    var m = e.data;
    if (!m || !m.mockup) return;
    if (m.mockup === 'inert') { toast('Static mock-up: this control is not live. Use the Offline mock-up menu to move between screens.'); return; }
    if (m.mockup === 'link') {
      var href = String(m.href || '');
      if (/^\/mission-control(\/?|#.*)$/.test(href)) { show('catalyst/overview', true); return; }
      if (/^\/mission-control\/styleguide/.test(href)) { show('page/styleguide', true); return; }
      toast('This link leaves the mock-up and is not live here.');
    }
  });
  window.addEventListener('hashchange', function () {
    var id = resolve(location.hash.replace(/^#\/?/, '').split('?')[0]);
    if (id && id !== current) show(id, false);
  });

  var start = resolve(location.hash.replace(/^#\/?/, '').split('?')[0]) || (byId['catalyst/overview'] ? 'catalyst/overview' : screens[0].id);
  show(start, false);
})();
