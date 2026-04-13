/* ═══════════════════════════════════════════════════════
   VOLTTECH — main.js
   Core interactivity: theme, nav, reveal, counters,
   gallery filter, lightbox
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const html   = document.documentElement;
  const toggle = document.getElementById('themeToggle');

  /* ── 1. THEME ── */
  const savedTheme = localStorage.getItem('volttech-theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);

  toggle.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('volttech-theme', next);
    // Refresh particles with new colours (80ms delay lets CSS transition start)
    setTimeout(() => initParticles(next), 80);
  });

  /* ── 2. NAV SCROLL ── */
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  /* ── 3. SCROLL REVEAL ── */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });

  /* ── 4. COUNTER ANIMATION ── */
  function animateCounter(el) {
    const target   = +el.dataset.target;
    const duration = 1800;
    const start    = performance.now();

    (function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    })(start);
  }

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        counterObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.counter, .hc').forEach(el => {
    counterObserver.observe(el);
  });

  /* ── 5. GALLERY FILTER ── */
  document.querySelectorAll('.gf').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gf').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      document.querySelectorAll('.gal-item').forEach(item => {
        const show = filter === 'all' || item.dataset.cat === filter;
        item.classList.toggle('hidden', !show);
      });
    });
  });

  /* ── 6. LIGHTBOX ── */
  const lightbox = document.getElementById('lightbox');
  const lbTitle  = document.getElementById('lbTitle');
  const lbSub    = document.getElementById('lbSub');

  document.querySelectorAll('.gal-item').forEach(item => {
    item.addEventListener('click', () => {
      lbTitle.textContent = item.dataset.title || '';
      lbSub.textContent   = item.dataset.sub   || '';
      lightbox.classList.add('open');
    });
  });

  document.getElementById('lbClose').addEventListener('click', () => {
    lightbox.classList.remove('open');
  });
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) lightbox.classList.remove('open');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') lightbox.classList.remove('open');
  });

  /* ── 7. SMOOTH SCROLL for CTA buttons ── */
  document.querySelectorAll('[data-scroll]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ── 8. INIT ON LOAD ── */
  window.addEventListener('load', () => {
    // particles-config.js exposes initParticles()
    initParticles(html.getAttribute('data-theme'));
    // hero-animations.js exposes initHeroAnimations()
    initHeroAnimations();
  });

})();

/* ── HAMBURGER MENU ── */
(function(){
  const burger   = document.getElementById('hamburger');
  const links    = document.getElementById('navLinks');
  const backdrop = document.getElementById('mobBackdrop');

  if (!burger || !links || !backdrop) return;

  function openMenu(){
    burger.classList.add('open');
    links.classList.add('open');
    backdrop.classList.add('show');
    burger.setAttribute('aria-expanded','true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu(){
    burger.classList.remove('open');
    links.classList.remove('open');
    backdrop.classList.remove('show');
    burger.setAttribute('aria-expanded','false');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', () => {
    burger.classList.contains('open') ? closeMenu() : openMenu();
  });
  backdrop.addEventListener('click', closeMenu);

  /* Close on any nav link tap */
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
})();
