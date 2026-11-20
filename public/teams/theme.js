(() => {
  const param = new URLSearchParams(window.location.search).get('scoutTheme');
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme',
    ['default', 'light', 'dark', 'contrast'].includes(param) ? param : preferred);
})();
