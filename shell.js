/* ============================================================
   DUBRI TIMIYAN FOUNDATION — SHELL ENGINE v1.0
   Sprint 2. Pairs with shell.css. No page content.
   Providers: Scroll · Theme · Nav · MegaMenu · MobileNav ·
   Loader · RouteTransitions
   ============================================================ */
(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     SCROLL PROVIDER
     One rAF-throttled scroll loop. Everything subscribes here —
     no component attaches its own scroll listener.
     ---------------------------------------------------------- */
  const Scroll = (() => {
    let lastY = window.scrollY;
    let ticking = false;
    const subs = [];

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const dir = y > lastY ? 'down' : y < lastY ? 'up' : 'none';
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(y / max, 1) : 0;
        subs.forEach(fn => fn({ y, dir, progress, delta: y - lastY }));
        lastY = y;
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return {
      subscribe(fn) { subs.push(fn); fn({ y: lastY, dir: 'none', progress: 0, delta: 0 }); },
    };
  })();

  /* Scroll progress thread */
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    Scroll.subscribe(({ progress }) => {
      progressBar.style.setProperty('--scroll-progress', progress.toFixed(4));
    });
  }

  /* Smooth in-page anchors that respect the fixed nav */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height-compact')) || 64;
    const top = target.getBoundingClientRect().top + window.scrollY - navH - 12;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ----------------------------------------------------------
     THEME PROVIDER
     Watches sections marked data-theme="dark|light" and tells
     the navbar which surface it is currently floating over.
     ---------------------------------------------------------- */
  const nav = document.querySelector('.nav');
  const Theme = (() => {
    const themed = Array.from(document.querySelectorAll('[data-theme]'));
    function current() {
      const probe = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height-compact')) || 64) / 2;
      for (const el of themed) {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom >= probe) return el.dataset.theme;
      }
      return 'light';
    }
    return { current };
  })();

  /* ----------------------------------------------------------
     STICKY NAV BEHAVIOR
     - Solid glass after 24px of scroll
     - Hides scrolling down (past 200px), returns scrolling up
     - Adapts contrast to the section beneath (Theme provider)
     - Never hides while the mega menu or mobile nav is open
     ---------------------------------------------------------- */
  let navLocked = false; // true while a menu is open
  if (nav) {
    Scroll.subscribe(({ y, dir, delta }) => {
      nav.classList.toggle('nav--solid', y > 24);
      nav.classList.toggle('nav--on-dark', Theme.current() === 'dark');
      if (navLocked) { nav.classList.remove('nav--hidden'); return; }
      if (dir === 'down' && y > 200 && Math.abs(delta) > 2) nav.classList.add('nav--hidden');
      else if (dir === 'up') nav.classList.remove('nav--hidden');
    });
  }

  /* ----------------------------------------------------------
     MEGA MENU
     Hover intent on desktop, click/Enter toggle, Esc closes,
     focus is looped sensibly, outside click closes.
     ---------------------------------------------------------- */
  document.querySelectorAll('[data-mega-trigger]').forEach((trigger) => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!panel) return;
    let hoverTimer = null;

    const open = () => {
      panel.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      navLocked = true;
    };
    const close = () => {
      panel.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      navLocked = false;
    };
    const toggle = () => (panel.classList.contains('is-open') ? close() : open());

    trigger.addEventListener('click', toggle);
    /* Hover intent: 120ms in, 260ms grace out */
    trigger.addEventListener('mouseenter', () => {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(open, 120);
    });
    [trigger, panel].forEach((el) => {
      el.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => {
          if (!panel.matches(':hover') && !trigger.matches(':hover')) close();
        }, 260);
      });
      el.addEventListener('mouseenter', () => clearTimeout(hoverTimer));
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); trigger.focus(); } });
    document.addEventListener('click', (e) => {
      if (!panel.contains(e.target) && !trigger.contains(e.target)) close();
    });
    /* Close when focus leaves the panel (keyboard users) */
    panel.addEventListener('focusout', (e) => {
      if (!panel.contains(e.relatedTarget) && e.relatedTarget !== trigger) close();
    });
  });

  /* ----------------------------------------------------------
     MOBILE NAVIGATION
     Full-screen drawer, staggered links, focus trap,
     body scroll lock, Esc closes, submenu accordions.
     ---------------------------------------------------------- */
  const burger = document.querySelector('.nav-burger');
  const drawer = document.querySelector('.mobile-nav');
  if (burger && drawer) {
    const focusables = () => drawer.querySelectorAll('a, button, input, [tabindex]:not([tabindex="-1"])');
    const setOpen = (openState) => {
      drawer.classList.toggle('is-open', openState);
      burger.setAttribute('aria-expanded', String(openState));
      document.body.style.overflow = openState ? 'hidden' : '';
      navLocked = openState;
      if (openState) {
        const f = focusables();
        if (f.length) f[0].focus();
      } else burger.focus();
    };
    burger.addEventListener('click', () => setOpen(!drawer.classList.contains('is-open')));
    document.addEventListener('keydown', (e) => {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab') {
        const f = focusables();
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); burger.focus(); e.preventDefault(); }
      }
    });
    /* Submenu accordions */
    drawer.querySelectorAll('[data-sub-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sub = document.getElementById(btn.getAttribute('aria-controls'));
        if (!sub) return;
        const openNow = sub.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(openNow));
      });
    });
    /* Close the drawer when a link inside is chosen */
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* ----------------------------------------------------------
     LOADING SCREEN
     The river draws itself, lights appear, then it yields.
     Shown once per session; skipped entirely for reduced motion.
     ---------------------------------------------------------- */
  const loader = document.querySelector('.loader');
  if (loader) {
    const seen = sessionStorage.getItem('dtf-loaded');
    if (reduced || seen) {
      loader.remove();
    } else {
      const MIN_SHOW = 1900; // let the river finish drawing
      const t0 = performance.now();
      window.addEventListener('load', () => {
        const wait = Math.max(0, MIN_SHOW - (performance.now() - t0));
        setTimeout(() => {
          loader.classList.add('is-done');
          sessionStorage.setItem('dtf-loaded', '1');
          setTimeout(() => loader.remove(), 700);
        }, wait);
      });
    }
  }

  /* ----------------------------------------------------------
     ROUTE TRANSITIONS
     Internal link clicks sweep the river-deep curtain up,
     then navigate. Every page entering plays .page-enter.
     External links, new tabs, hash links, and downloads pass.
     ---------------------------------------------------------- */
  const curtain = document.querySelector('.route-curtain');
  if (curtain && !reduced) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      const isInternal =
        a.origin === location.origin &&
        !href.startsWith('#') &&
        !a.hasAttribute('download') &&
        a.target !== '_blank' &&
        !e.metaKey && !e.ctrlKey && !e.shiftKey;
      if (!isInternal || a.pathname === location.pathname) return;
      e.preventDefault();
      curtain.classList.add('is-covering');
      setTimeout(() => { location.href = a.href; }, 480);
    });
    /* Restore state when returning via back/forward cache */
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) curtain.classList.remove('is-covering');
    });
  }

  /* Mark <main> for the enter animation */
  const main = document.querySelector('.page-main');
  if (main) main.classList.add('page-enter');
})();
