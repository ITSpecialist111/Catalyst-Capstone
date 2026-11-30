// Runs in <head> before the page draws: marks the page as scripted, so sections hide for their reveal only when
// site.js will reveal them. Without scripts the whole paper shows at once. A reader who arrives at the cover starts
// without the page rail, which site.js shows once reading starts.
{
  const root = document.documentElement;
  root.classList.add('js');
  const atTop = !location.hash || location.hash === '#top';
  if (atTop) root.classList.add('on-cover');
  // The cover's intro plays whenever the page opens at the top, a reload included, for a reader who has not asked for
  // less motion. Back and forward and links to a section show the finished cover.
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (atTop && (!nav || nav.type === 'navigate' || nav.type === 'reload') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('intro');
    }
  } catch { /* the finished cover */ }
}
