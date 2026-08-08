/* ============================================================
   DUBRI TIMIYAN FOUNDATION — RENDER LAYER v1.0
   Sprint 6. Binds the frozen interface to DTFData models.
   Nothing here invents content or structure: each renderer
   fills an existing frozen section from the store, and re-runs
   automatically on 'dtf:datachange'. Load order matters:
     shell.js → dtf-data.js → render.js → motion.js
   (render populates before motion tags reveals/counters).
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTFData;
  if (!D) return;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* |text| in titles renders as the italic-brass clause */
  const richTitle = (t) => esc(t).replace(/\|([^|]+)\|/g, '<em>$1</em>');

  const ICONS = {
    school: '<path d="M4 19V8l8-4 8 4v11"/><path d="M9 19v-6h6v6"/>',
    award: '<path d="M12 3l2.5 5.3 5.5.8-4 4 1 5.9-5-2.8-5 2.8 1-5.9-4-4 5.5-.8z"/>',
    book: '<path d="M4 6h7a3 3 0 0 1 3 3v10a2 2 0 0 0-2-2H4z"/><path d="M20 6h-6v11a2 2 0 0 1 2 2h4z"/>',
    river: '<path d="M3 13c3-4 6 4 9 0s6 4 9 0"/><path d="M3 18c3-4 6 4 9 0s6 4 9 0"/>',
    community: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8" stroke-dasharray="2 4"/>',
  };
  const iconSvg = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${ICONS[name] || ICONS.river}</svg>`;

  /* ----------------------------------------------------------
     RENDERERS — one per section, all idempotent
     ---------------------------------------------------------- */

  function renderHero() {
    const f = D.get('foundation');
    const heroCopy = document.querySelector('.hero-copy');
    if (!heroCopy || !f) return;
    heroCopy.querySelector('.eyebrow').textContent = f.hero.eyebrow;
    heroCopy.querySelector('.hero-title').innerHTML = richTitle(f.hero.title);
    heroCopy.querySelector('.hero-lede').textContent = f.hero.lede;
    const meta = heroCopy.querySelector('.hero-meta');
    if (meta) {
      meta.innerHTML = [
        { strong: `Founded ${f.founded}`, sub: f.origin },
        { strong: '9,500+', sub: 'Students impacted across the Niger Delta' },
        { strong: 'Education first', sub: 'Before everything' },
      ].map((m) => `<span class="hero-meta-item"><strong>${esc(m.strong)}</strong>${esc(m.sub)}</span>`).join('');
    }
  }

  function renderStats() {
    const ledger = document.querySelector('.impact-ledger');
    if (!ledger) return;
    ledger.innerHTML = D.get('stats').map((s) => {
      const r = D.stat(s);
      return `<div class="impact-cell">
        <div class="impact-figure">${esc(r.prefix)}${Number(r.value).toLocaleString()}${r.suffix ? `<span class="suffix">${esc(r.suffix)}</span>` : ''}</div>
        <p class="impact-label">${esc(r.label)}</p>
      </div>`;
    }).join('');
    const foot = document.querySelector('.impact-footnote');
    if (foot) foot.textContent = D.get('statsFootnote');
  }

  function renderStory() {
    const fo = D.get('founder');
    const body = document.querySelector('.story-body');
    if (!body || !fo) return;
    body.querySelector('.story-prose').innerHTML = fo.story.map((p) => `<p>${esc(p)}</p>`).join('');
    const q = body.querySelector('.story-pull .quote');
    if (q) q.innerHTML = `\u201C${esc(fo.quote)}\u201D<span class="quote-attribution">\u2014 ${esc(fo.name)}, Founder</span>`;
    const cap = document.querySelector('.story-figure .photo-caption');
    if (cap) cap.textContent = fo.portraitCaption;
  }

  function renderProgrammes() {
    const progs = D.get('programmes');
    const index = document.querySelector('.programme-index');
    if (index) {
      index.innerHTML = progs.map((p) => `
        <a class="programme-row" href="programmes.html#${esc(p.id)}" data-programme="${esc(p.id)}">
          <span class="programme-num">${esc(p.num)}</span>
          <span><h3 class="programme-name">${esc(p.name)}</h3><p>${esc(p.desc)}</p></span>
          <span class="programme-arrow" aria-hidden="true">\u2192</span>
        </a>`).join('');
    }
    /* Mega menu + mobile submenu draw from the same model */
    const mega = document.querySelector('#mega-programmes .mega-items');
    if (mega) {
      mega.innerHTML = progs.map((p) => `
        <li class="mega-item"><a href="programmes.html#${esc(p.id)}" data-programme="${esc(p.id)}">
          <span class="icon-wrap" aria-hidden="true">${iconSvg(p.icon)}</span>
          <span><span class="mega-item-title">${esc(p.name)}</span><span class="mega-item-desc">${esc(p.short)}</span></span>
        </a></li>`).join('');
    }
    const msub = document.getElementById('msub-prog');
    if (msub) msub.innerHTML = progs.map((p) => `<li><a href="programmes.html#${esc(p.id)}">${esc(p.name)}</a></li>`).join('');
  }

  function renderGallery() {
    const tiles = document.querySelectorAll('.gallery-mosaic .photo');
    const media = D.get('media');
    tiles.forEach((tile, i) => {
      const m = media[i];
      if (!m) return;
      const note = tile.querySelector('.photo-note');
      if (note) note.textContent = m.caption;
      tile.setAttribute('data-album', m.album);
      if (m.src) {
        tile.style.backgroundImage = `url("${m.src}")`;
        tile.style.backgroundSize = 'cover';
        tile.style.backgroundPosition = 'center';
      }
    });
  }

  function renderFooterAndCta() {
    const f = D.get('foundation');
    const brandP = document.querySelector('.footer-brand p');
    if (brandP) brandP.textContent = f.mission;
    const cta = document.querySelector('.cta-panel');
    if (cta) {
      cta.querySelector('.eyebrow').textContent = f.cta.eyebrow;
      cta.querySelector('.cta-title').innerHTML = richTitle(f.cta.title);
      cta.querySelector('p').textContent = f.cta.body;
    }
    document.querySelectorAll('.mobile-nav-footer .caption, .loader-word').forEach((el) => { el.textContent = f.motto; });
    const copyright = document.querySelector('.footer-bottom span');
    if (copyright) copyright.textContent = `\u00A9 ${new Date().getFullYear()} ${f.name}`;
  }

  /* ----------------------------------------------------------
     BOOT + REACTIVITY
     Re-render on any data change; re-arm motion counters so
     new figures still Surge. (Reveal tags survive re-render of
     untouched nodes; rebuilt nodes are re-tagged.)
     ---------------------------------------------------------- */
  function renderAll() {
    renderHero();
    renderStats();
    renderStory();
    renderProgrammes();
    renderGallery();
    renderFooterAndCta();
  }

  function boot() {
    renderAll();
    document.addEventListener('dtf:datachange', () => {
      renderAll();
      /* Rebuilt stats/rows need reveal + counter re-arming.
         motion.js exposes nothing re-runnable by design (frozen),
         so mark rebuilt nodes visible immediately — data updates
         after load should feel instant, not re-animated. */
      document.querySelectorAll('.impact-cell, .programme-row').forEach((el) => {
        el.classList.add('reveal', 'is-visible');
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
