// Web edition behaviour: the cover's intro, reveal blocks as they scroll into view, count single-figure hero numbers
// up, light the page rail, name the section in the top bar, open figures full size, play the excerpt while it is on
// screen and fill the progress bar. No libraries, no cookies, no tracking.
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

  // The cover's intro (js.js decides whether it plays): it starts once at least half the drawing is in the top
  // four-fifths of the screen and the page is drawing steadily, and ends when its last animation does, with a timer as
  // the backstop. Any click or key press, or leaving the page, ends it at once.
  const hero = document.querySelector('.cover-hero');
  if (hero && document.documentElement.classList.contains('intro')) {
    let timer = 0;
    let ended = false;
    const play = () => {
      if (ended) return;
      hero.classList.add('play');
      if (hero.getAnimations) Promise.all(hero.getAnimations({ subtree: true }).map((a) => a.finished)).then(finish, () => {});
      timer = setTimeout(finish, 6000);
    };
    const start = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio < 0.5) return;
      start.disconnect();
      // The page's first paint can hold up a frame for a few hundred milliseconds, which would land the first layers
      // together, so the build waits for two frames in a row each within 50 ms of the last (1.5 s at most).
      const t0 = performance.now();
      let last = 0;
      let calm = 0;
      const tick = (t) => {
        calm = last && t - last < 50 ? calm + 1 : 0;
        last = t;
        if (calm >= 2 || t - t0 > 1500) play(); else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: [0, 0.5], rootMargin: '0px 0px -20% 0px' });
    const finish = () => {
      ended = true;
      clearTimeout(timer);
      start.disconnect();
      hero.classList.add('done');
      document.documentElement.classList.remove('intro');
      removeEventListener('click', finish, true);
      removeEventListener('keydown', finish, true);
      removeEventListener('pagehide', finish);
    };
    addEventListener('click', finish, true);
    addEventListener('keydown', finish, true);
    addEventListener('pagehide', finish);
    start.observe(hero.querySelector('.cover-art'));
  }

  // Loops in a graphic run only while it is on screen (site.css pauses them otherwise).
  const onscreen = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('onscreen', e.isIntersecting);
  });
  document.querySelectorAll('.anim').forEach((el) => onscreen.observe(el));

  // The page rail lights the page being read and the top bar names its section. Sections outside the rail (the cover,
  // the statement and the Catalyst section) light no page, and the rail stays out of the way while the cover, which
  // has its own chapter strip, is on screen.
  const root = document.documentElement;
  const rail = new Map(Array.from(document.querySelectorAll('.rail a')).map((a) => [a.getAttribute('href').slice(1), a]));
  const now = document.querySelector('.topbar .now');
  const nowText = now?.querySelector('.now-t');
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      root.classList.toggle('on-cover', e.target.id === 'top');
      const current = rail.get(e.target.id);
      rail.forEach((a) => { if (a !== current) { a.classList.remove('on'); a.removeAttribute('aria-current'); } });
      if (current) { current.classList.add('on'); current.setAttribute('aria-current', 'location'); }
      if (!nowText) continue;
      if (e.target.id === 'top') now.classList.remove('on');
      else if (e.target.dataset.mark && nowText.textContent !== e.target.dataset.mark) {
        now.classList.remove('on');
        nowText.textContent = e.target.dataset.mark;
        requestAnimationFrame(() => now.classList.add('on'));
      } else if (e.target.dataset.mark) now.classList.add('on');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));

  // Figures, drawings and the screenshot open full size in a dialog; Escape, Close or a click outside the image closes
  // it, and focus returns to the button. A drawing opens as a finished copy. A citation in the enlarged caption closes
  // the dialog and goes to its entry in the sources.
  const box = document.querySelector('dialog.lightbox');
  if (box && typeof box.showModal === 'function') {
    const pan = box.querySelector('.pan');
    const cap = box.querySelector('.cap');
    let opener = null;
    let follow = null;
    const open = (wrap, from) => {
      const src = wrap.querySelector('img, svg');
      let view;
      if (src.localName === 'img') {
        view = new Image();
        view.src = src.currentSrc || src.src;
        view.alt = src.alt;
      } else {
        view = src.cloneNode(true);
      }
      pan.replaceChildren(view);
      cap.innerHTML = wrap.closest('figure')?.querySelector('figcaption')?.innerHTML ?? '';
      opener = from;
      follow = null;
      box.showModal();
      pan.scrollTo(0, 0);
    };
    document.querySelectorAll('.zoomwrap').forEach((wrap) => {
      const btn = wrap.querySelector('.zoom');
      btn.addEventListener('click', () => open(wrap, btn));
      wrap.querySelector('img, svg').addEventListener('click', () => open(wrap, btn));
    });
    box.querySelector('.close').addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    cap.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      follow = a.getAttribute('href');
      box.close();
    });
    box.addEventListener('close', () => {
      const entry = follow && document.getElementById(follow.slice(1));
      if (!entry) { opener?.focus(); return; }
      if (location.hash === follow) entry.scrollIntoView({ block: 'start' });
      else location.hash = follow;
      entry.setAttribute('tabindex', '-1');
      entry.focus({ preventScroll: true });
    });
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
