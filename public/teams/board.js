'use strict';
(async () => {
  const app = window.microsoftTeams?.app;
  const link = document.getElementById('open-operator');
  const status = document.getElementById('launch-status');
  const operatorUrl = new URL('/mission-control', window.location.origin).href;
  try {
    // Let TeamsJS detect iframe OR native clients and validate its own host origins.
    await app.initialize();
  } catch {
    // The sample and ordinary new-window link also work in a standalone browser.
    return;
  }
  link.addEventListener('click', function launch(event) {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    app.openLink(operatorUrl).catch(() => {
      link.removeEventListener('click', launch);
      status.textContent = 'The host could not open the link. Select it again or copy its address to your browser.';
    });
  });
  app.registerOnThemeChangeHandler(theme => {
    document.documentElement.setAttribute('data-theme',
      theme === 'dark' || theme === 'contrast' ? theme : 'light');
  });
  await app.notifySuccess();
})().catch(() => {
  document.getElementById('launch-status').textContent = 'Host integration is unavailable. The synthetic board is still readable.';
});
