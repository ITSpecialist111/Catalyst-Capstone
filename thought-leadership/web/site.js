// Web edition behaviour: reveal blocks as they scroll into view, count single-figure hero numbers up, light the page
// rail, name the section in the top bar, open figures full size, play the excerpt while it is on screen and fill the
// progress bar. No libraries, no cookies, no tracking.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero numbers with a single figure count up once; values that hold two figures, such as "EUR 20M to 40M" or
  // "1 in 2", stay as printed, so the page never shows a number the paper does not state.
  const countUp = (el) => {
    const text = el.dataset.value || el.textContent;
    if ((text.match(/\d[\d,.]*/g) || []).length !== 1) return;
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
    const dur = 900;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - (1 - t) ** 3;
      el.textContent = text.replace(m[1], fmt(target * eased));
      if (t < 1) requestAnimationFrame(step); else el.textContent = text;
    };
    requestAnimationFrame(step);
  };

  // A block reveals as soon as any of it is on screen, however tall it is.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      e.target.querySelectorAll('.hv').forEach(countUp);
      io.unobserve(e.target);
    }
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal, .anim').forEach((el) => io.observe(el));

  // Loops in a graphic run only while it is on screen (site.css pauses them otherwise).
  const onscreen = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('onscreen', e.isIntersecting);
  });
  document.querySelectorAll('.anim').forEach((el) => onscreen.observe(el));

  // The page rail lights the page being read, and the top bar names its section.
  const rail = new Map(Array.from(document.querySelectorAll('.rail a')).map((a) => [a.getAttribute('href').slice(1), a]));
  const now = document.querySelector('.topbar .now');
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      if (rail.has(e.target.id)) {
        rail.forEach((a) => { a.classList.remove('on'); a.removeAttribute('aria-current'); });
        const a = rail.get(e.target.id);
        a.classList.add('on');
        a.setAttribute('aria-current', 'location');
      }
      if (now && e.target.id === 'top') now.classList.remove('on');
      else if (now && e.target.dataset.mark && now.textContent !== e.target.dataset.mark) {
        now.classList.remove('on');
        now.textContent = e.target.dataset.mark;
        requestAnimationFrame(() => now.classList.add('on'));
      } else if (now && e.target.dataset.mark) now.classList.add('on');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));

  // Figures and the screenshot open full size in a dialog; Escape, Close or a click outside the image closes it.
  const box = document.querySelector('dialog.lightbox');
  if (box && typeof box.showModal === 'function') {
    const img = box.querySelector('img');
    const cap = box.querySelector('.cap');
    let opener = null;
    const open = (wrap, from) => {
      const src = wrap.querySelector('img');
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      cap.innerHTML = wrap.closest('figure').querySelector('figcaption')?.innerHTML ?? '';
      opener = from;
      box.showModal();
    };
    document.querySelectorAll('.zoomwrap').forEach((wrap) => {
      const btn = wrap.querySelector('.zoom');
      btn.addEventListener('click', () => open(wrap, btn));
      wrap.querySelector('img').addEventListener('click', () => open(wrap, btn));
    });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => { opener?.focus(); });
  } else {
    document.querySelectorAll('.zoom').forEach((b) => { b.hidden = true; });
  }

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
