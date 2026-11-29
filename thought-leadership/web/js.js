// Runs in <head> before the page draws: marks the page as scripted, so sections hide for their reveal only when
// site.js will reveal them. Without scripts the whole paper shows at once.
document.documentElement.classList.add('js');
