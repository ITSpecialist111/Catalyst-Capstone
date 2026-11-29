// Runs in <head> before the page draws: marks the page as scripted, so sections hide for their reveal only when
// site.js will reveal them. Without scripts the whole paper shows at once. A reader who arrives at the cover starts
// without the page rail, which site.js shows once reading starts.
document.documentElement.classList.add('js');
if (!location.hash || location.hash === '#top') document.documentElement.classList.add('on-cover');
