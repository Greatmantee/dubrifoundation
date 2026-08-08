/* ============================================================
   DUBRI TIMIYAN FOUNDATION — INNER PAGE RENDERERS v1.0
   Sprint 7. Extends the Sprint 6 architecture: every renderer
   binds an inner-page mount point to the shared DTFData models
   and re-runs on 'dtf:datachange'. Idempotent; mounts that
   don't exist on a page are skipped. Load after render.js.
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTFData;
  if (!D) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Schools registry table — grouped by state → LGA */
  function renderSchoolsTable() {
    const mount = document.getElementById('schools-table');
    if (!mount) return;
    const schools = D.get('schools');
    const rows = schools.map((s) => `
      <tr>
        <td>${esc(s.name)}${s.unconfirmedName ? ' <span class="badge">Name to confirm</span>' : ''}</td>
        <td>${esc(s.community)}</td>
        <td>${esc(s.lga)}</td>
        <td>${esc(s.state)}</td>
      </tr>`).join('');
    mount.innerHTML = `
      <table class="data-table">
        <thead><tr><th>School</th><th>Community</th><th>LGA</th><th>State</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
    const count = document.getElementById('schools-count');
    if (count) count.textContent = D.derive('schools.count');
    const comm = document.getElementById('communities-count');
    if (comm) comm.textContent = D.derive('communities.count');
  }

  /* Events → frozen timeline component (motion module arms it) */
  function renderEventsTimeline() {
    const mount = document.getElementById('events-timeline');
    if (!mount) return;
    const progs = Object.fromEntries(D.get('programmes').map((p) => [p.id, p.name]));
    const events = [...D.get('events')].sort((a, b) => a.date.localeCompare(b.date));
    mount.innerHTML = events.map((e) => `
      <div class="card card--timeline">
        <span class="timeline-date">${esc(e.label)} \u00B7 ${esc(progs[e.programme] || '')}</span>
        <h4 class="timeline-title">${esc(e.title)}</h4>
        <p>${esc(e.summary)} <span class="caption">\u2014 ${esc(e.location)}</span></p>
      </div>`).join('');
  }

  /* Year timeline (About page) */
  function renderYearTimeline() {
    const mount = document.getElementById('year-timeline');
    if (!mount) return;
    mount.innerHTML = D.get('timeline').map((t) => `
      <div class="card card--timeline">
        <span class="timeline-date">${esc(t.year)}</span>
        <h4 class="timeline-title">${esc(t.title)}</h4>
        <p>${esc(t.body)}</p>
      </div>`).join('');
  }

  /* Stories grid — frozen story cards */
  function renderStories() {
    const mount = document.getElementById('stories-grid');
    if (!mount) return;
    mount.innerHTML = D.get('stories').map((s) => `
      <article class="card card--story card--hover">
        <div class="story-media photo" aria-hidden="true"></div>
        <div class="story-body">
          <h3 class="story-title">${esc(s.title)}</h3>
          <p class="story-excerpt">${esc(s.excerpt)}</p>
          <div class="story-meta"><span>${esc(s.date)}</span><span>\u00B7</span><span>${esc(s.source)}</span></div>
        </div>
      </article>`).join('');
  }

  /* Partners — frozen partner cards */
  function renderPartners() {
    const mount = document.getElementById('partners-grid');
    if (!mount) return;
    mount.innerHTML = D.get('partners').map((p) => `
      <div class="card card--partner" style="flex-direction: column; gap: var(--space-2); padding: var(--space-6); text-align: center;">
        <span class="h4" style="margin:0; color: var(--ink);">${esc(p.name)}</span>
        <span class="caption">${esc(p.role)}</span>
      </div>`).join('');
  }

  /* Programme detail rows (Programmes page) */
  function renderProgrammeDetails() {
    const mount = document.getElementById('programmes-detail');
    if (!mount) return;
    mount.innerHTML = D.get('programmes').map((p) => `
      <div class="programme-detail" id="${esc(p.id)}">
        <span class="programme-num">${esc(p.num)}</span>
        <div>
          <h2 class="programme-name h3" style="margin: 0 0 var(--space-2);">${esc(p.name)}</h2>
          <p class="text-soft" style="margin: 0 0 var(--space-4); max-width: 44rem;">${esc(p.desc)}</p>
          <span class="badge badge--river">${esc(p.short)}</span>
        </div>
        <div class="photo photo--land" aria-hidden="true"><span class="photo-note">${esc(p.name)} \u00B7 Photo pending</span></div>
      </div>`).join('');
  }

  /* Founder facts (Founder page) */
  function renderFounderFacts() {
    const mount = document.getElementById('founder-facts');
    if (!mount) return;
    const f = D.get('founder');
    const facts = [
      ['Full name', f.alsoKnown],
      ['Education', f.education],
      ...f.offices.map((o, i) => [i === 0 ? 'Offices' : '', o]),
    ];
    mount.innerHTML = facts.map(([k, v]) => `
      <li><span class="fact-key">${esc(k)}</span><span class="fact-val">${esc(v)}</span></li>`).join('');
  }

  /* Media albums (Media Centre) — captions/albums from model */
  function renderMediaAlbums() {
    const mount = document.getElementById('media-albums');
    if (!mount) return;
    const events = Object.fromEntries(D.get('events').map((e) => [e.id, e]));
    mount.innerHTML = D.get('media').map((m) => {
      const ev = events[m.album] || {};
      return `
      <figure class="card card--gallery" style="margin:0;">
        <div class="gallery-media photo" ${m.src ? `style="background-image:url('${esc(m.src)}');background-size:cover;"` : ''}></div>
        <figcaption class="gallery-caption"><span>${esc(m.caption)}</span><span class="badge badge--brass">${esc(ev.label || 'Album')}</span></figcaption>
      </figure>`;
    }).join('');
  }

  function renderAll() {
    renderSchoolsTable();
    renderEventsTimeline();
    renderYearTimeline();
    renderStories();
    renderPartners();
    renderProgrammeDetails();
    renderFounderFacts();
    renderMediaAlbums();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAll);
  else renderAll();
  document.addEventListener('dtf:datachange', renderAll);
})();
