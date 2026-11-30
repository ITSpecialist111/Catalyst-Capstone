// Runs in <head> before the page draws: marks the page as scripted, so sections hide for their reveal only when
// site.js will reveal them. Without scripts the whole paper shows at once. A reader who arrives at the cover starts
// without the page rail, which site.js shows once reading starts.
{
  const root = document.documentElement;
  root.classList.add('js');
  const atTop = !location.hash || location.hash === '#top';
  if (atTop) root.classList.add('on-cover');
  // The cover's intro plays once per tab, on a fresh visit that opens at the top, and never for a reader who asks for
  // less motion. It is recorded as seen before it is armed, so if the browser cannot store that, it does not play.
  // Reloads, back and forward and links to a section show the finished cover.
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (atTop && (!nav || nav.type === 'navigate') && !matchMedia('(prefers-reduced-motion: reduce)').matches
      && !sessionStorage.getItem('gdc-intro')) {
      sessionStorage.setItem('gdc-intro', '1');
      root.classList.add('intro');
    }
  } catch { /* storage unavailable: the finished cover */ }
}
