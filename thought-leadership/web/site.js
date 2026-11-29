// Web edition behaviour: reveal sections as they scroll into view, count the hero numbers up, light the page rail and
// fill the progress bar. No libraries, no cookies, no tracking.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const countUp = (el) => {
    const text = el.dataset.value || el.textContent;
    const m = /(\d[\d,]*(?:\.\d+)?)/.exec(text);
    if (!m || reduced) return;
    const target = Number(m[1].replace(/,/g, ''));
    const decimals = (m[1].split('.')[1] || '').length;
    const commas = m[1].includes(',');
    const fmt = (v) => {
      const s = v.toFixed(decimals);
      return commas ? Number(s).toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : s;
    };
    const start = performance.now();
    const dur = 1100;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - (1 - t) ** 3;
      el.textContent = text.replace(m[1], fmt(target * eased));
      if (t < 1) requestAnimationFrame(step); else el.textContent = text;
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      e.target.querySelectorAll('.hv').forEach(countUp);
      io.unobserve(e.target);
    }
  }, { threshold: 0.18 });
  document.querySelectorAll('.reveal, .anim').forEach((el) => io.observe(el));

  const rail = new Map(Array.from(document.querySelectorAll('.rail a')).map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      rail.forEach((a) => a.classList.remove('on'));
      rail.get(e.target.id)?.classList.add('on');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));

  const bar = document.querySelector('.progress');
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    if (bar) bar.style.width = `${(p * 100).toFixed(2)}%`;
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // The Dragon's Den excerpt plays without sound, captions on, while at least 60% of it is on screen, and pauses below
  // that. A reader's own pause wins, and readers who ask for less motion start it themselves.
  if (!reduced) {
    document.querySelectorAll('video[data-autoplay]').forEach((v) => {
      let byScroll = false;
      v.addEventListener('pause', () => { if (!byScroll && !v.ended) v.dataset.readerPaused = '1'; byScroll = false; });
      new IntersectionObserver(([e]) => {
        const shown = e.intersectionRatio >= 0.6;
        if (shown && v.paused && !v.ended && !v.dataset.readerPaused) v.play().catch(() => {});
        else if (!shown && !v.paused) { byScroll = true; v.pause(); }
      }, { threshold: [0, 0.6] }).observe(v);
    });
  }
})();
