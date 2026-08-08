/* ============================================================
   DUBRI TIMIYAN FOUNDATION — MOTION ENGINE v1.0
   Sprint 5. Pairs with motion.css. HTML remains frozen:
   this engine tags existing markup at runtime and injects the
   intro sequence — it never restructures the page.
   Principles: FLOW · RIPPLE · DRIFT · CURRENT · SURGE
   Discipline: transform/opacity only · one rAF loop ·
   IntersectionObserver everywhere · reduced-motion = stillness.
   ============================================================ */
(function () {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================
     1. THE RIVER INTRO  (SURGE — the one loud moment)
     Homepage only, once per session, skippable.
     Timeline:
       0.0s  dark water
       0.2s  main channel draws (FLOW)
       1.0s  school lights ignite along it, staggered
       1.2s  counter climbs: 1 → 100 → 1,000 → 9,500+
       4.2s  pull-back: tributaries reveal the Delta, tagline
       5.8s  fade — homepage enters on its own Current
     ========================================================== */
  function buildIntro() {
    const el = document.createElement('div');
    el.className = 'intro';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Introduction');
    el.innerHTML = `
      <div class="intro-stage">
        <svg class="intro-river" viewBox="0 0 880 300" fill="none" aria-hidden="true">
          <path class="intro-main" d="M20 170 C 140 90, 250 240, 380 160 S 620 70, 740 150 S 830 190, 862 168"/>
          <path class="intro-branch" d="M380 160 C 420 220, 470 250, 540 268"/>
          <path class="intro-branch" d="M540 120 C 600 70, 660 60, 730 52"/>
          <path class="intro-branch" d="M250 205 C 290 250, 350 272, 430 282"/>
          <path class="intro-branch" d="M660 130 C 710 180, 760 210, 820 232"/>
          <g class="intro-lights"></g>
        </svg>
        <div class="intro-count" aria-live="polite"><span class="n">1</span> <span class="w">life changed</span></div>
        <div class="intro-tagline">Impacting Society <em>Differently</em></div>
      </div>
      <button class="intro-skip" type="button">Skip intro</button>`;
    return el;
  }

  function runIntro() {
    const isHome = !!document.querySelector('.hero');
    if (!isHome || reduced || sessionStorage.getItem('dtf-intro')) return;
    introActive = true; /* commit: the intro will play, so it owns the hero reveal */

    /* The intro supersedes the Sprint 2 loader on the homepage */
    const loader = document.querySelector('.loader');
    if (loader) loader.remove();

    const intro = buildIntro();
    document.body.appendChild(intro);
    document.body.style.overflow = 'hidden';

    /* Lights: sampled along the main channel — one light, one school */
    const main = intro.querySelector('.intro-main');
    const lightsGroup = intro.querySelector('.intro-lights');
    const LIGHTS = 17;
    const len = main.getTotalLength();
    for (let i = 0; i < LIGHTS; i++) {
      const p = main.getPointAtLength((len / (LIGHTS + 1)) * (i + 1));
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('class', 'intro-light');
      c.setAttribute('cx', p.x.toFixed(1));
      c.setAttribute('cy', p.y.toFixed(1));
      c.setAttribute('r', '3.5');
      c.style.setProperty('--d', `${1000 + i * 110}ms`);
      lightsGroup.appendChild(c);
    }

    /* Counter climb — logarithmic Surge: 1 → 100 → 1,000 → 9,500+ */
    const nEl = intro.querySelector('.intro-count .n');
    const wEl = intro.querySelector('.intro-count .w');
    const beats = [
      { to: 1,    word: 'life changed',        at: 1200 },
      { to: 100,  word: 'lives changed',        at: 1900 },
      { to: 1000, word: 'lives changed',        at: 2650 },
      { to: 9500, word: 'students reached', plus: true, at: 3400 },
    ];
    const timers = [];
    beats.forEach((b, i) => {
      timers.push(setTimeout(() => {
        const from = i === 0 ? 0 : beats[i - 1].to;
        const dur = 620;
        const t0 = performance.now();
        (function step(t) {
          const p = Math.min((t - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.round(from + (b.to - from) * eased);
          nEl.textContent = val.toLocaleString() + (b.plus && p === 1 ? '+' : '');
          if (p < 1) requestAnimationFrame(step);
        })(t0);
        wEl.textContent = b.word;
      }, b.at));
    });

    const finish = (fast) => {
      timers.forEach(clearTimeout);
      sessionStorage.setItem('dtf-intro', '1');
      intro.classList.add('is-done');
      document.body.style.overflow = '';
      revealHero(); /* hero animates in as the intro curtain lifts */
      setTimeout(() => intro.remove(), fast ? 300 : 1000);
    };

    intro.classList.add('is-playing');
    timers.push(setTimeout(() => intro.classList.add('is-pullback'), 4200)); // the Delta reveal
    timers.push(setTimeout(() => finish(false), 6100));
    intro.querySelector('.intro-skip').addEventListener('click', () => finish(true));
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { finish(true); document.removeEventListener('keydown', esc); }
    });
  }

  /* ==========================================================
     HERO ENTRANCE (deterministic)
     The hero is above the fold and is the payoff of the intro.
     It must never depend on the scroll observer: on an intro
     visit it reveals as the intro lifts; otherwise it reveals
     on load. Selectors mirror the hero rows in revealTargets so
     the choreography (classes + stagger) is byte-for-byte the
     same — only the trigger is made deterministic.
     ========================================================== */
  const HERO_SEL = '.hero-copy > *, .hero-figure';
  let heroRevealed = false;
  let introActive = false; /* true only while the intro is actually playing */
  function revealHero() {
    if (heroRevealed) return;
    heroRevealed = true;
    document.querySelectorAll(HERO_SEL).forEach((el) => el.classList.add('is-visible'));
  }

  /* ==========================================================
     2. CURRENT — scroll reveals
     Frozen HTML is tagged at runtime; nothing is restructured.
     ========================================================== */
  const revealTargets = [
    ['.section-header', 'reveal'],
    ['.impact-cell', 'reveal reveal--soft'],
    ['.story-figure', 'reveal reveal--left'],
    ['.story-body', 'reveal reveal--right'],
    ['.programme-row', 'reveal reveal--soft'],
    ['.programmes-figure', 'reveal reveal--right'],
    ['.gallery-mosaic .photo', 'reveal reveal--scale'],
    ['.cta-panel', 'reveal'],
    ['.hero-copy > *', 'reveal reveal--soft'],
    ['.hero-figure', 'reveal reveal--scale'],
  ];

  function armReveals() {
    revealTargets.forEach(([sel, cls]) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        cls.split(' ').forEach(c => el.classList.add(c));
        /* Stagger siblings downstream */
        el.style.setProperty('transition-delay', `${Math.min(i, 6) * 90}ms`);
      });
    });
    /* Ribbon under every section h2 — FLOW, drawn once */
    document.querySelectorAll('.section-header .h2, .section-header h2').forEach((h) => {
      if (!h.parentElement.querySelector('.ribbon')) {
        const r = document.createElement('span');
        r.className = 'ribbon';
        r.setAttribute('aria-hidden', 'true');
        h.after(r);
      }
    });

    if (reduced || !('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal, .ribbon').forEach(el => el.classList.add('is-visible'));
      heroRevealed = true; /* stillness path already showed the hero */
      return;
    }
    const heroEls = new Set(document.querySelectorAll(HERO_SEL));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        const rb = e.target.parentElement && e.target.parentElement.querySelector(':scope > .ribbon');
        if (rb) rb.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    /* Hero is driven by revealHero(), never by scroll intersection. */
    document.querySelectorAll('.reveal').forEach(el => { if (!heroEls.has(el)) io.observe(el); });

    /* If no intro will play this load (return visit, non-home, or
       the intro was skipped before reveals armed), reveal the hero
       now on the next frame so above-the-fold never waits on scroll. */
    if (!introActive) requestAnimationFrame(revealHero);
  }

  /* ==========================================================
     3. SURGE — impact counters
     Parses frozen markup ("9,500+", "₦500k", "34") and counts
     up on first sight. One surge per viewport: the ledger cells
     share a single trigger so they climb together, once.
     ========================================================== */
  function armCounters() {
    const figures = Array.from(document.querySelectorAll('.impact-figure'));
    if (!figures.length) return;

    /* Prepare a figure once: locate the numeric run, isolate it in a
       dedicated span so counting only ever rewrites that text node —
       prefix (e.g. ₦) and the existing .suffix span are left in place,
       never reconstructed. Returns a per-figure counting context, or
       null if the figure holds no number. Idempotent. */
    const prepare = (el) => {
      if (el._counter) return el._counter;
      /* The numeric run is the figure's text content minus any prefix
         symbol and minus the .suffix span (which lives after it). */
      const suffixEl = el.querySelector('.suffix');
      /* Text belonging to the figure itself (excludes the suffix span). */
      let ownText = '';
      el.childNodes.forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE) ownText += n.nodeValue;
        else if (n.nodeType === Node.ELEMENT_NODE && !n.classList.contains('suffix')) ownText += n.textContent;
      });
      const m = ownText.replace(/[,\s]/g, '').match(/^([₦$]?)(\d+(?:\.\d+)?)$/);
      if (!m) return (el._counter = null);
      const prefix = m[1] || '';
      const end = parseFloat(m[2]);
      const finalText = end.toLocaleString();

      /* Rebuild the figure's own portion as: [prefix][num span], then
         re-append the untouched suffix span. Done once, at final value. */
      const numSpan = document.createElement('span');
      numSpan.className = 'impact-figure-num';
      numSpan.textContent = finalText;
      /* Remove only the figure's own nodes (keep the suffix element). */
      Array.from(el.childNodes).forEach((n) => { if (n !== suffixEl) el.removeChild(n); });
      if (prefix) el.insertBefore(document.createTextNode(prefix), suffixEl || null);
      el.insertBefore(numSpan, suffixEl || null);

      return (el._counter = { numSpan, end, finalText });
    };

    const setFinal = (el) => {
      const c = prepare(el);
      if (c) c.numSpan.textContent = c.finalText;
    };

    const animate = (el) => {
      const c = prepare(el);
      if (!c || reduced) { setFinal(el); return; }
      /* Reserve the numeric run's final width so the trailing suffix
         (+, k) stays anchored and nothing shifts as digits grow.
         Measured at the final value, which prepare() already set. */
      const w = c.numSpan.getBoundingClientRect().width;
      if (w) { c.numSpan.style.display = 'inline-block'; c.numSpan.style.minWidth = Math.ceil(w) + 'px'; }
      const dur = 1400;
      const t0 = performance.now();
      (function step(t) {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        c.numSpan.textContent = Math.round(c.end * eased).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
        else { c.numSpan.textContent = c.finalText; el.classList.add('is-counting'); }
      })(t0);
    };

    /* Deterministic final state when we won't (or can't) animate. */
    if (reduced || !('IntersectionObserver' in window)) {
      figures.forEach(setFinal);
      return;
    }
    /* Establish final layout up front so width reservation is exact,
       then the numeric span is what actually climbs. */
    figures.forEach(prepare);
    const ledger = figures[0].closest('.impact-ledger') || figures[0];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        figures.forEach((f, i) => setTimeout(() => animate(f), i * 120));
        io.disconnect();
      });
    }, { threshold: 0.4 });
    io.observe(ledger);
  }

  /* ==========================================================
     4. RIPPLE — press feedback on every button and marker
     ========================================================== */
  function armRipples() {
    if (reduced) return;
    document.addEventListener('pointerdown', (e) => {
      const host = e.target.closest('.btn, .map-marker-hit');
      if (!host) return;
      host.classList.add('ripple-host');
      const r = host.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 1.2;
      const wave = document.createElement('span');
      wave.className = 'ripple-wave';
      wave.style.width = wave.style.height = size + 'px';
      wave.style.left = (e.clientX - r.left - size / 2) + 'px';
      wave.style.top = (e.clientY - r.top - size / 2) + 'px';
      host.appendChild(wave);
      wave.addEventListener('animationend', () => wave.remove());
    }, { passive: true });
  }

  /* ==========================================================
     5. DRIFT + CURRENT — hero parallax
     One passive rAF loop, ±14px max, transforms only.
     ========================================================== */
  function armParallax() {
    if (reduced) return;
    const fig = document.querySelector('.hero-figure');
    if (!fig) return;
    let ticking = false;
    const update = () => {
      const y = Math.min(window.scrollY, 800);
      fig.style.setProperty('--py', (y * -0.045).toFixed(2));
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ==========================================================
     6. TIMELINE PROGRESSION (module)
     Arms any frozen .timeline: spine draws downstream, brass
     lights ignite card by card. Active on pages that have one.
     ========================================================== */
  function armTimelines() {
    document.querySelectorAll('.timeline').forEach((tl) => {
      tl.classList.add('motion-armed');
      if (reduced || !('IntersectionObserver' in window)) {
        tl.classList.add('is-visible');
        tl.querySelectorAll('.card--timeline').forEach(c => c.classList.add('is-visible'));
        return;
      }
      const spineIO = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { tl.classList.add('is-visible'); spineIO.disconnect(); } });
      }, { threshold: 0.1 });
      spineIO.observe(tl);
      const cardIO = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); cardIO.unobserve(e.target); } });
      }, { threshold: 0.3 });
      tl.querySelectorAll('.card--timeline').forEach(c => cardIO.observe(c));
    });
  }

  /* ==========================================================
     7. INTERACTIVE MAP TRANSITIONS (module API)
     The map page (Sprint 6 content) calls:
       DTFMotion.map.armMarkers(svg)   — staggered Surge pop-in
       DTFMotion.map.select(marker)    — Ripple rings + active
       DTFMotion.map.openPanel(el)     — Current crossfade
     ========================================================== */
  const MapMotion = {
    armMarkers(svg) {
      const markers = svg.querySelectorAll('.map-marker');
      markers.forEach((m, i) => m.style.setProperty('--d', `${i * 70}ms`));
      if (reduced || !('IntersectionObserver' in window)) {
        markers.forEach(m => m.classList.add('is-visible'));
        return;
      }
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { markers.forEach(m => m.classList.add('is-visible')); io.disconnect(); } });
      }, { threshold: 0.3 });
      io.observe(svg);
    },
    select(marker) {
      marker.closest('svg').querySelectorAll('.map-marker.is-active').forEach(m => m.classList.remove('is-active'));
      marker.classList.add('is-active');
      if (reduced) return;
      const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      ring.setAttribute('class', 'map-ring is-rippling');
      ring.setAttribute('cx', marker.getAttribute('cx'));
      ring.setAttribute('cy', marker.getAttribute('cy'));
      ring.setAttribute('r', 12);
      marker.parentNode.appendChild(ring);
      ring.addEventListener('animationend', () => ring.remove());
    },
    openPanel(el) {
      el.classList.remove('is-open');
      void el.offsetWidth; /* restart transition */
      el.classList.add('is-open');
    },
  };

  /* ==========================================================
     BOOT
     ========================================================== */
  function boot() {
    runIntro();
    armReveals();
    armCounters();
    armRipples();
    armParallax();
    armTimelines();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.DTFMotion = { map: MapMotion };
})();
