'use strict';

(() => {
  const targets = {
    'teams-test': 'Consented Teams showcase operator',
    'acs-test': 'Catalyst app-owned test receiver'
  };
  const states = {
    disabled: 'Calling is disabled.',
    'configuration-error': 'Call configuration is invalid. No attempt is available.',
    ready: 'Configured for one supervised attempt. No connection has been verified.',
    'dial-requested': 'Dial requested. Connection is not confirmed.',
    connected: 'Connection reported. This is a one-way briefing, not a conversation.',
    'stopping-or-unconfirmed': 'Stop requested or call outcome uncertain. Disconnection is not confirmed.',
    'awaiting-disconnect': 'Hang-up accepted. Waiting for the disconnect event.',
    disconnected: 'Disconnection reported.',
    'create-failed': 'Call creation failed. The attempt has been spent.'
  };
  const uuid = value => typeof value === 'string' &&
    /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value);
  const terminal = state => state === 'disconnected' || state === 'create-failed';
  const invalid = () => { throw Error('Invalid telephony receipt'); };

  // Only the owner receives callId and event flags. Keep the opaque handle out of all view data.
  function readStatus(v) {
    if (v?.enabled === false && ['disabled', 'configuration-error'].includes(v.state))
      return {receipt: Object.freeze({state: v.state}), callId: null};
    if (v?.enabled !== true || typeof v.mode !== 'string' || !Object.hasOwn(targets, v.mode) || v.targetName !== targets[v.mode] ||
        typeof v.state !== 'string' || !Object.hasOwn(states, v.state) || ['disabled', 'configuration-error'].includes(v.state) ||
        v.attemptsRemaining !== (v.state === 'ready' ? 1 : 0) ||
        !Number.isSafeInteger(v.maxDurationSeconds) || v.maxDurationSeconds < 1 || v.maxDurationSeconds > 60) invalid();
    const receipt = {state: v.state, mode: v.mode, targetName: v.targetName,
      attemptsRemaining: v.attemptsRemaining, maxDurationSeconds: v.maxDurationSeconds};
    if (Object.hasOwn(v, 'callId')) {
      if (!uuid(v.callId) || receipt.attemptsRemaining !== 0 ||
          ![v.connected, v.briefingCompleted, v.disconnected].every(b => typeof b === 'boolean')) invalid();
      Object.assign(receipt, {connected: v.connected, briefingCompleted: v.briefingCompleted, disconnected: v.disconnected});
    }
    return {receipt: Object.freeze(receipt), callId: v.callId ?? null};
  }

  function transport(api) {
    async function request(op, body, expected) {
      const options = {method: body === undefined ? 'GET' : 'POST', redirect: 'error', cache: 'no-store'};
      if (body !== undefined) Object.assign(options, {headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      const r = await api('/api/telephony/' + op, options);
      if (!r.ok || r.status !== expected) invalid();
      return r.json();
    }
    return {
      status: () => request('status', undefined, 200),
      prepare: () => request('prepare', {}, 200),
      start: challenge => request('start', {challenge, confirmed: true}, 202),
      stop: callId => request('stop', {callId}, 202)
    };
  }

  function createController(api, {now = Date.now, onChange = () => {}} = {}) {
    const http = transport(api), pending = new Set(), history = [];
    let receipt = null, callId = null, review = null, challenge = null, needsStatus = true;
    let version = 0, closed = false, issue = '';
    function discard() { review = challenge = null; }
    function snapshot() {
      if (review && now() >= review.expires) discard();
      const idle = !closed && !pending.size;
      return {receipt, review, history: history.slice(), pending: [...pending], needsStatus, issue,
        canPrepare: idle && !needsStatus && !review && receipt?.state === 'ready',
        canConfirm: idle && !needsStatus && !!review,
        canRefresh: !closed && !pending.has('status') && !pending.has('prepare'),
        canStop: !closed && !!callId && !terminal(receipt.state) && !pending.has('stop')};
    }
    const changed = () => { if (!closed) onChange(snapshot()); };
    const record = message => {
      history.push(new Date(now()).toISOString() + ' · ' + message);
      if (history.length > 12) history.shift();
    };
    const gates = {status: 'canRefresh', prepare: 'canPrepare', start: 'canConfirm', stop: 'canStop'};
    async function perform(op, consent) {
      if (!snapshot()[gates[op]] || (op === 'start' && consent !== true)) { changed(); return; }
      const handle = op === 'start' ? challenge : callId;
      if (op === 'start') discard(); // Consume before awaiting anything, even on an ambiguous transport failure.
      const at = op === 'status' ? version : ++version;
      pending.add(op);
      changed();
      try {
        const v = await http[op](handle);
        const next = readStatus(v);
        if (closed) return;
        if (at !== version) {
          if (op !== 'status') record(`${op} · ${v.state} (earlier response)`);
          return;
        }
        if (op === 'prepare') {
          if (v.state !== 'ready' || v.mode !== receipt.mode || !uuid(v.challenge) ||
              !Number.isSafeInteger(v.expires) || v.expires <= now() ||
              ![v.disclosure, v.briefing].every(s => typeof s === 'string' && s.trim())) invalid();
          challenge = v.challenge;
          review = Object.freeze({disclosure: v.disclosure, briefing: v.briefing, expires: Math.min(v.expires, now() + 60_000)});
        } else if (op !== 'status' && (!next.callId || v.attemptsRemaining !== 0 ||
            (op === 'stop' && next.callId !== handle))) invalid();
        if (next.receipt.state !== 'ready' || receipt?.mode !== next.receipt.mode) discard();
        // A read during a slow start can reveal the reserved owner handle. Don't let a late
        // acknowledgement replace that observation (or a simultaneous stop) with an older state.
        if (op !== 'status' || (pending.has('start') && !pending.has('stop') && next.callId) ||
            terminal(next.receipt.state) || next.receipt.state === 'awaiting-disconnect') ++version;
        ({receipt, callId} = next);
        needsStatus = false;
        issue = '';
        record(`${op} · ${v.state}`);
      } catch {
        if (closed) return;
        if (at !== version) {
          if (op !== 'status') record(`${op} · response unconfirmed`);
          return;
        }
        if (op !== 'status') ++version;
        discard();
        needsStatus = true; // Keep a last-known owner handle for an explicit best-effort stop.
        issue = `${op} · ${['start', 'stop'].includes(op) ? 'outcome unconfirmed; refresh status' : 'unavailable; refresh status'}.`;
        record(issue);
      } finally {
        pending.delete(op);
        changed();
      }
    }
    return {
      snapshot, refresh: () => perform('status'), prepare: () => perform('prepare'),
      confirm: consent => perform('start', consent), stop: () => perform('stop'),
      cancel() { discard(); changed(); },
      close() { closed = true; discard(); callId = null; }
    };
  }

  const mounts = new WeakMap();
  async function mount(container, api) {
    mounts.get(container)?.();
    const doc = container.ownerDocument;
    function node(tag, text = '') {
      const el = doc.createElement(tag); el.textContent = text; return el;
    }
    function button(text, fn) {
      const b = node('button', text); b.type = 'button'; b.onclick = fn; return b;
    }
    const status = node('p'), evidence = node('p'), reviewBox = node('fieldset');
    status.setAttribute('role', 'status');
    const target = node('p'), disclosure = node('p'), briefing = node('blockquote'), expires = node('p');
    const consent = node('input'), label = node('label');
    consent.type = 'checkbox';
    label.append(consent, ' I have reviewed the recipient and briefing and authorize this one potentially billable call.');
    reviewBox.append(node('legend', 'Review before placing a call'), target, disclosure, briefing, expires, label);
    const records = node('ol'), log = node('details');
    log.append(node('summary', 'Redacted request receipts (this view only)'), records);
    let timer, lastReview;
    const controller = createController(api, {onChange: draw});
    const refresh = button('Refresh call status', () => controller.refresh());
    const prepare = button('Prepare supervised call', () => controller.prepare());
    const confirm = button('Confirm and place one call', () => controller.confirm(consent.checked));
    const cancel = button('Cancel preparation', () => controller.cancel());
    const stop = button('Stop this call', () => controller.stop());
    consent.onchange = () => draw(controller.snapshot());
    reviewBox.append(node('br'), confirm, cancel);
    container.replaceChildren(node('h3', 'Channel readiness'),
      node('p', 'Browser voice — Open Azure voice & avatar for an operator-owned live session. Batch briefing playback is not proof of realtime audio.'),
      node('p', 'D-ID avatar — The separate, supervised D-ID stage has its own budget and presenter binding. Checking call status never opens a vendor session.'),
      node('h3', 'Teams calling · fixed one-way briefing'),
      status, evidence, refresh, prepare, stop, reviewBox, log);
    function draw(s) {
      const r = s.receipt;
      const mode = r?.mode === 'teams-test' ? 'Teams test' : r?.mode === 'acs-test' ? 'ACS loopback (not Teams)' : '';
      status.textContent = [
        s.pending.length ? `${s.pending.join(', ')} in progress.` : '',
        s.issue,
        r ? `Last reported: ${mode ? mode + ' · ' : ''}${states[r.state]}` : 'No call status received.'
      ].filter(Boolean).join(' ');
      evidence.textContent = !mode ? '' : [
        `Fixed recipient: ${r.targetName}. Attempts remaining: ${r.attemptsRemaining}. Stop deadline: ${r.maxDurationSeconds} seconds.`,
        r.connected === undefined ? (r.attemptsRemaining === 0 ? 'Owner-only stop and event details are not available to this session.' : '') :
          `Server events — connected: ${observed(r.connected)}; briefing completed: ${observed(r.briefingCompleted)}; disconnected: ${observed(r.disconnected)}.`
      ].filter(Boolean).join(' ');
      if (s.review !== lastReview) {
        clearTimeout(timer);
        lastReview = s.review;
        consent.checked = false;
        target.textContent = s.review ? `Fixed recipient: ${r.targetName}. ${r.mode === 'teams-test' ?
          'Proceed only if this recipient has already opted in.' : 'Use only the supervised app-owned receiver.'}` : '';
        disclosure.textContent = s.review?.disclosure || '';
        briefing.textContent = s.review?.briefing || '';
        expires.textContent = s.review ? 'Confirmation expires at ' + new Date(s.review.expires).toLocaleTimeString() + '.' : '';
        if (s.review) timer = setTimeout(() => draw(controller.snapshot()), Math.max(0, s.review.expires - Date.now()));
      }
      reviewBox.hidden = !s.review;
      refresh.disabled = !s.canRefresh;
      prepare.disabled = !s.canPrepare;
      confirm.disabled = !s.canConfirm || !consent.checked;
      stop.disabled = !s.canStop;
      records.replaceChildren(...s.history.map(entry => node('li', entry)));
    }
    function observed(flag) { return flag ? 'observed' : 'not observed'; }
    mounts.set(container, () => { clearTimeout(timer); controller.close(); });
    await controller.refresh();
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = {createController, mount};
  else globalThis.channelControls = Object.freeze({mount});
})();
