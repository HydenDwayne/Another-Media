/* Another Media — interactions */
(() => {
  'use strict';

  /* ---------- Loader ---------- */
  window.addEventListener('load', () => {
    setTimeout(() => document.getElementById('loader')?.classList.add('is-done'), 700);
  });

  /* ---------- Year ---------- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Nav scroll state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 30);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const toggleMenu = (open) => {
    const isOpen = open ?? !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', isOpen);
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };
  burger?.addEventListener('click', () => toggleMenu());
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- Lazy + autoplay case videos ---------- */
  const cases = document.querySelectorAll('.case[data-video]');
  const loadVideo = (card) => {
    const v = card.querySelector('video');
    if (!v || v.dataset.loaded) return Promise.resolve(v);
    v.dataset.loaded = '1';
    const src = document.createElement('source');
    src.src = card.dataset.video;
    src.type = 'video/mp4';
    v.appendChild(src);
    v.load();
    return v.play().catch(() => {});
  };

  // Hover (desktop): play
  cases.forEach(card => {
    card.addEventListener('mouseenter', async () => {
      await loadVideo(card);
      card.classList.add('is-playing');
    });
    card.addEventListener('mouseleave', () => {
      const v = card.querySelector('video');
      card.classList.remove('is-playing');
      if (v) { try { v.pause(); } catch {} }
    });
  });

  // Touch / mobile: autoplay when in view
  const isTouch = matchMedia('(hover: none)').matches;
  if (isTouch) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach(async (e) => {
        const card = e.target;
        const v = card.querySelector('video');
        if (e.isIntersecting) {
          await loadVideo(card);
          card.classList.add('is-playing');
        } else {
          card.classList.remove('is-playing');
          if (v) { try { v.pause(); } catch {} }
        }
      });
    }, { threshold: 0.6 });
    cases.forEach(c => vio.observe(c));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.stat__num');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10) || 0;
      const dur = 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));

  /* ---------- Custom cursor ---------- */
  const cursor = document.getElementById('cursor');
  if (cursor && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.querySelectorAll('a, button, .case').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }

  /* ---------- Smooth in-page anchors (offset for fixed nav) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
