/* =========================================================
   Portfolio interactions — vanilla JS, no dependencies
   ========================================================= */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Dynamic age & year ---------- */
  const DOB = new Date(2000, 4, 26); // 26 May 2000
  const today = new Date();
  let age = today.getFullYear() - DOB.getFullYear();
  const hadBirthday = today.getMonth() > DOB.getMonth() ||
    (today.getMonth() === DOB.getMonth() && today.getDate() >= DOB.getDate());
  if (!hadBirthday) age--;
  $('#age').textContent = age;
  $('#year').textContent = today.getFullYear();

  /* ---------- Image fallback: use SVG placeholder until you add your .jpg ---------- */
  $$('img[data-fallback]').forEach(img => {
    const useFallback = () => { img.onerror = null; img.src = img.dataset.fallback; };
    img.onerror = useFallback;
    if (img.complete && img.naturalWidth === 0) useFallback();
  });

  /* ---------- Text reveal: split hero name into letters ---------- */
  $$('[data-split]').forEach(el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    [...text].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? ' ' : c;
      s.style.animationDelay = `${0.15 + i * 0.05}s`;
      el.appendChild(s);
    });
  });

  /* ---------- Scroll-triggered reveal ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = el.closest('.cards, .gallery') ? `${(i % 3) * 0.1}s` : '';
      io.observe(el);
    });
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Nav: scrolled state, mobile menu, active link ---------- */
  const nav = $('#nav'), toggle = $('#navToggle'), menu = $('#navMenu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const sections = $$('main section[id]');
  const links = $$('a', menu);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${e.target.id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- Scroll progress, timeline fill, back-to-top ---------- */
  const bar = $('#progress'), toTop = $('#toTop'), timeline = $('#timeline');
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = `${max > 0 ? (h.scrollTop / max) * 100 : 0}%`;
    nav.classList.toggle('scrolled', h.scrollTop > 40);
    toTop.classList.toggle('show', h.scrollTop > 600);

    const r = timeline.getBoundingClientRect();
    const p = (window.innerHeight * 0.6 - r.top) / r.height;
    timeline.style.setProperty('--tl-progress', `${Math.min(1, Math.max(0, p)) * 100}%`);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------- Floating glowing particles (canvas) ---------- */
  const canvas = $('#particles');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let w, h, dots = [], raf;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(dpr, dpr);
      w = innerWidth; h = innerHeight;
      const count = Math.round(Math.min(70, (w * h) / 22000)); // fewer on small screens
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.8 + 0.4, vy: -(Math.random() * 0.25 + 0.05),
        vx: (Math.random() - 0.5) * 0.15, a: Math.random() * 0.5 + 0.2,
        hue: Math.random() > 0.5 ? '255,138,0' : '255,211,107'
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      dots.forEach(d => {
        d.x += d.vx; d.y += d.vy;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        if (d.x < -10) d.x = w + 10; else if (d.x > w + 10) d.x = -10;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${d.hue},${d.a})`;
        ctx.shadowColor = `rgba(${d.hue},.9)`; ctx.shadowBlur = 12;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(resize, 200); });
    // Pause when tab hidden to save battery
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf); else draw();
    });
  }
})();
