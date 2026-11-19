// Isolated receiver fixture, not an operator route. Supply a private, already-authenticated ACS CallAgent.
// The receiver cannot start, transfer or add participants to a call and never unmutes.
export function listenOnce(agent, expectedSource, schedule = setTimeout) {
  if (!/^8:acs:[\da-f-]{36}_[\w-]{1,128}$/i.test(expectedSource)) throw new Error('Expected app-owned ACS source');
  let taken = false, expired = false, call, timer, connected = false, resolve;
  const result = new Promise(r => { resolve = r; });
  const finish = outcome => {
    clearTimeout(timer);
    agent.off('incomingCall', incoming);
    call?.off('stateChanged', changed);
    resolve({outcome, connected, disconnected: call?.state === 'Disconnected'});
  };
  const close = async () => {
    expired = true;
    agent.off('incomingCall', incoming);
    if (call && call.state !== 'Disconnected') {
      try { await call.hangUp(); } catch { /* Do not expose SDK diagnostics. */ }
    }
    finish('receiver-timeout-or-stop');
  };
  const changed = () => {
    if (call.state === 'Connected') connected = true;
    if (call.state === 'Disconnected') finish('disconnected');
  };
  async function incoming({incomingCall}) {
    if (expired || taken || incomingCall?.callerInfo?.identifier?.communicationUserId !== expectedSource) return;
    taken = true;
    agent.off('incomingCall', incoming);
    clearTimeout(timer);
    timer = schedule(close, 50_000);
    try {
      call = await incomingCall.accept({audioOptions: {muted: true}});
      if (expired) { await close(); return; }
      call.on('stateChanged', changed);
      changed();
    } catch { finish('accept-failed'); }
  }
  agent.on('incomingCall', incoming);
  timer = schedule(close, 120_000);
  return {result, stop: close};
}
