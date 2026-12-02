/* ============================================================
   Erfan Ebrahimi — CV · plain JS, no frameworks
   ============================================================ */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('theme', next);
  });

  /* ---------- nav: scrolled state, progress bar, active link ---------- */
  const nav = $('#nav'), burger = $('#burger'), links = $('#navLinks'), progress = $('#progress');
  const navAnchors = $$('a', links);
  const sections = navAnchors.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const timeline = $('#timeline');

  function closeMenu() {
    links.classList.remove('open');
    nav.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    nav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  navAnchors.forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 24);

    const max = root.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    let current = '';
    sections.forEach(s => { if (y >= s.offsetTop - innerHeight * .35) current = s.id; });
    navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));

    // timeline line draws as you read through it
    const r = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
    timeline.style.setProperty('--progress', reduceMotion ? 1 : p.toFixed(3));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- counters ---------- */
  const counters = $$('[data-count]');
  function countUp(el) {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const dur = 1400, t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    (function step(now) {
      const t = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(ease(t) * target);
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (!reduceMotion) counters.forEach(el => { el.textContent = '0'; });

  /* ---------- reveal on scroll (staggered within each group) ---------- */
  const reveals = $$('.reveal');
  reveals.forEach(el => {
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.setProperty('--i', Math.min(siblings.indexOf(el), 5));
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));

  /* make sure everything is visible when printing / saving as PDF */
  addEventListener('beforeprint', () => {
    reveals.forEach(el => el.classList.add('in'));
    counters.forEach(el => { el.textContent = el.dataset.count; });
  });

  /* ---------- print / save as PDF ---------- */
  $$('[data-print]').forEach(b => b.addEventListener('click', () => window.print()));

  /* ---------- copy email ---------- */
  $('#copyEmail').addEventListener('click', async () => {
    const email = 'ce.erfanebrahimi@gmail.com';
    try { await navigator.clipboard.writeText(email); toast('Email address copied'); }
    catch { location.href = 'mailto:' + email; }
  });

  $('#year').textContent = new Date().getFullYear();
})();
