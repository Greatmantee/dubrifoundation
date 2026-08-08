/* ============================================================
   DUBRI TIMIYAN FOUNDATION — DATA LAYER v1.0
   Sprint 6. Single source of truth for every section.
   Architecture:
     · Seed models below (from the verified content database)
     · Optional remote override: data.json at site root — if it
       exists it deep-merges over the seed (GitHub-as-database
       ready: point the fetch at the GitHub API later, exactly
       like the Fit Point sync layer)
     · Reactive store: DTFData.get / DTFData.update / subscribe
       — any change dispatches 'dtf:datachange' and the page
       re-renders. Nothing downstream hardcodes content.
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     SEED MODELS — verified against official statements,
     GbaramatuVoice, PENGlobal, OUTLOOK coverage (Feb–Jul 2026)
     ---------------------------------------------------------- */
  const seed = {

    foundation: {
      name: 'Dubri Timiyan Foundation',
      shortName: 'Dubri Timiyan',
      motto: 'Impacting Society Differently',
      founded: 2024,
      origin: 'Gbaramatu Kingdom',
      states: ['Delta', 'Bayelsa'],
      mission: 'Advancing quality education across the riverine communities of the Niger Delta — impacting society differently.',
      hero: {
        eyebrow: 'A foundation of the Niger Delta',
        title: 'Where the river goes, |education follows.|', /* |…| renders italic-brass */
        lede: 'Across the riverine communities of the Niger Delta, one foundation travels school to school — carrying mentorship, materials, and the belief that a child of nobody can become somebody.',
      },
      cta: {
        eyebrow: 'Join the current',
        title: 'The river doesn\u2019t stop. |Neither do we.|',
        body: 'Partner with the Foundation, volunteer on an outreach, or help carry the next programme further downstream than the last.',
      },
    },

    founder: {
      name: 'Comrade Doubra Timiyan',
      role: 'Founder & Chief Executive',
      alsoKnown: 'Comr. Timiyan Jeremiah Doubrah',
      education: 'History & International Studies, Delta State University, Abraka',
      offices: ['Speaker, Gbaramatu Kingdom Youth Council', 'Former President, National Association of Gbaramatu Kingdom Students (2020)', 'Secretary, Kokodiagbene Education Committee'],
      quote: 'We want a Niger Delta where a child of nobody becomes somebody.',
      portraitCaption: 'Comrade Doubra Timiyan, among students — never above them',
      story: [
        'For students growing up in the riverine communities of the Niger Delta, dreams compete with distance. Schools sit far apart, learning materials are scarce, and career guidance rarely travels this far downstream. Yet in every classroom the Foundation reaches, the same thing is found waiting: ambition.',
        'So the Foundation goes to them — by boat, community by community, school by school. Facilitators sit with students and talk about the futures available to them: medicine, engineering, technology, education, enterprise. For many young people, it is the first time anyone has asked what they want to become.',
        'What began in 2024 as a single excursion from Gbaramatu Kingdom now moves through Delta and Bayelsa — and reaches toward the whole of the Niger Delta.',
      ],
    },

    programmes: [
      { id: 'awareness',  num: '01', name: 'Educational Awareness',      short: 'Career seminars & school visits',      desc: 'Career seminars and school visits that put real guidance in front of students who have never been offered any.', icon: 'school' },
      { id: 'scholarships', num: '02', name: 'Scholarships',             short: 'Rewarding academic excellence',        desc: 'University scholarships and excellence awards that turn academic effort into opportunity.', icon: 'award' },
      { id: 'support',    num: '03', name: 'Educational Support',        short: 'Books, materials & computers',         desc: 'Books, writing materials, and computers placed directly into the schools that need them most.', icon: 'book' },
      { id: 'experiential', num: '04', name: 'Experiential Learning',    short: 'Excursions beyond the classroom',      desc: 'Excursions that take learning beyond the classroom — history, culture, and the wider world firsthand.', icon: 'river' },
      { id: 'leadership', num: '05', name: 'Leadership & Community',     short: 'Mentorship, sports & volunteering',    desc: 'Mentorship, sports, and volunteering that build the next generation of community builders.', icon: 'community' },
    ],

    /* Statistics — value may be a number, or a {derive} rule
       computed from other models so figures can never drift
       out of sync with the data that proves them. */
    stats: [
      { id: 'students',    value: 9500, suffix: '+', label: 'Students reached through documented outreach.' },
      { id: 'schools',     derive: 'schools.count', label: 'Schools visited.' },
      /* Pinned, not derived: official statement claims 4 LGAs (incl.
         Sagbama), but no verified school in the list sits in Sagbama.
         Confirm with the Foundation, then switch to derive if resolved. */
      { id: 'lgas',        value: 4, label: 'Riverine LGAs reached.' },
      { id: 'scholarship', value: 500, prefix: '\u20A6', suffix: 'k', label: 'Scholarships awarded.' },
    ],
    statsFootnote: 'Figures derived from documented Dubri Timiyan Foundation outreach activities. Updated periodically as programmes are completed.',

    events: [
      { id: 'excursion-2024', date: '2024-05', label: 'Apr\u2013May 2024', programme: 'experiential', title: 'Asaba Excursion — Leisure Park & Film Village', location: 'Asaba, Delta', summary: 'First flagship activity: cultural and historical exposure for students of Gbaramatu Kingdom.' },
      { id: 'outreach-2026', date: '2026-02-23', label: 'Feb 23\u201328, 2026', programme: 'awareness', title: 'Career Choice & Its Effects on Rural Communities', location: '21+ communities, Delta & Bayelsa', summary: 'Flagship six-day outreach: 34 schools, 9,500+ students, materials distributed, two HP computers donated.', flagship: true },
      { id: 'keyangbene-2026', date: '2026-02-27', label: 'Feb 27, 2026', programme: 'support', title: 'Materials Distribution — Keyangbene Primary School', location: 'Gbaramatu Kingdom, Delta', summary: 'Academic materials distributed to pupils at the grassroots.' },
      { id: 'sports-2026', date: '2026-03-27', label: 'Mar 27, 2026', programme: 'leadership', title: 'Ebiabu Inter-House Sports Sponsorship', location: 'Kokodiagbene, Delta', summary: 'Sponsored Blue House at the 10th Annual Inter-House Athletics — 3rd place finish.' },
      { id: 'scholarship-2026', date: '2026-07-04', label: 'Jul 4, 2026', programme: 'scholarships', title: '\u20A6500,000 Scholarship Award — DELSU', location: 'Abraka, Delta', summary: 'Ten students awarded \u20A650,000 each for academic excellence; Foundation received the NUIS Award.' },
    ],

    timeline: [
      { year: '2024', title: 'The vision sets out', body: 'Foundation launches from Gbaramatu Kingdom; first educational excursion to Asaba; the philosophy is announced — education first.' },
      { year: '2025', title: 'The current gathers', body: 'Growing awareness and community expansion across the riverine communities.' },
      { year: '2026', title: 'The river widens', body: 'Six-day regional outreach: 34 schools, 9,500+ students, scholarships, computer donations, and national recognition.' },
    ],

    schools: [
      /* Warri South-West, Delta */
      { name: 'Ogbe-Ijoh Secondary School', community: 'Ogbe-Ijoh', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Isaba Primary School', community: 'Isaba', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Isaba Secondary School', community: 'Isaba', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Pepe-ama Primary School', community: 'Pepper Ama', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Kokodiagbene Secondary School', community: 'Kokodiagbene', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Ebiabu Primary School I', community: 'Kokodiagbene', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Ebiabu-Ama Primary School II', community: 'Kokodiagbene', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Fiyewei Primary School', community: 'Gbaramatu Kingdom', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Gbaraun Grammar School', community: 'Gbaraun', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Okerenkoko Primary School', community: 'Okerenkoko', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Okerenkoko Secondary School', community: 'Okerenkoko', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Jeijei Primary School', community: 'Jeijei', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Uge Primary School', community: 'Uge', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Zoualauwa Iba Primary School', community: 'Gbaramatu Kingdom', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Opuedebubor Primary School', community: 'Opuede', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Okpeleama Primary School', community: 'Okpeleama', lga: 'Warri South-West', state: 'Delta' },
      { name: 'Opuede Primary School', community: 'Opuede', lga: 'Warri South-West', state: 'Delta' },
      { name: 'School — Benikrukru', community: 'Benikrukru', lga: 'Warri South-West', state: 'Delta', unconfirmedName: true },
      { name: 'School — Kenyagbene', community: 'Kenyagbene', lga: 'Warri South-West', state: 'Delta', unconfirmedName: true },
      { name: 'School — Igoba', community: 'Igoba', lga: 'Warri South-West', state: 'Delta', unconfirmedName: true },
      { name: 'School — Tebujor', community: 'Tebujor', lga: 'Warri South-West', state: 'Delta', unconfirmedName: true },
      { name: 'School — Ibafan', community: 'Ibafan', lga: 'Warri South-West', state: 'Delta', unconfirmedName: true },
      { name: 'School — Ijaghala', community: 'Ijaghala', lga: 'Warri South-West', state: 'Delta', unconfirmedName: true },
      /* Burutu, Delta */
      { name: 'Ayakoromo Grammar School', community: 'Ayakoromo', lga: 'Burutu', state: 'Delta' },
      { name: 'Burutu Grammar School', community: 'Burutu', lga: 'Burutu', state: 'Delta' },
      { name: 'Sokebolou Secondary School', community: 'Sokebolou', lga: 'Burutu', state: 'Delta' },
      { name: 'Torububou Primary School', community: 'Obotobo I', lga: 'Burutu', state: 'Delta' },
      { name: 'Demeateide Primary School', community: 'Obotobo II', lga: 'Burutu', state: 'Delta' },
      { name: 'Ogulagha Secondary School', community: 'Ogulagha', lga: 'Burutu', state: 'Delta' },
      { name: 'Benja Light Nursery & Primary School', community: 'Burutu LGA', lga: 'Burutu', state: 'Delta' },
      /* Bayelsa */
      { name: 'Aghoro Primary School', community: 'Aghoro', lga: 'Ekeremor', state: 'Bayelsa' },
      { name: 'Aghoro Secondary School', community: 'Aghoro', lga: 'Ekeremor', state: 'Bayelsa' },
      { name: 'Agge Community Secondary School', community: 'Agge', lga: 'Ekeremor', state: 'Bayelsa' },
      { name: 'CSS School, Agoro', community: 'Agoro', lga: 'Ekeremor', state: 'Bayelsa' },
    ],

    partners: [
      { name: 'Tantita Security Service Nigeria Ltd', role: 'Principal sponsor' },
      { name: 'BeBlack Tech Hub', role: 'Technology partner' },
      { name: 'High Chief (Engr.) Kestin Ebimorbowei Pondi, FNSE', role: 'Chairman, Board of Trustees' },
    ],

    stories: [
      { id: 'lighting-the-path', title: 'Lighting the Path for Rural Dreams', source: 'GbaramatuVoice', date: '2026-03', excerpt: 'Inside the Foundation\u2019s journey across Delta\u2019s riverine communities — five days, hundreds of conversations, one message: dreams are valid here.' },
      { id: 'day-one', title: 'Day One: Four Schools, One Current', source: 'PENGlobal Social', date: '2026-02', excerpt: 'The outreach begins in Ogbe-Ijoh and ends the day in Burutu — career expositions and free materials at every stop.' },
      { id: 'delsu-scholarship', title: 'Ten Scholars, One Award', source: 'PENGlobal Community', date: '2026-07', excerpt: '\u20A6500,000 in scholarships presented at the Izon Cultural Day — and a NUIS Award for the Foundation.' },
    ],

    /* Media albums — each maps to a gallery tile by shot type.
       src stays null until photographs are added; the renderer
       falls back to the graded placeholder surface. */
    media: [
      { id: 'arrival',   shot: 'wide',   ratio: '16:9', caption: 'Wide \u00B7 arrival \u00B7 the boat reaches the community', album: 'outreach-2026', src: 'images/gallery-arrival-1600.jpg' },
      { id: 'exchange',  shot: 'medium', ratio: '4:3',  caption: 'Medium \u00B7 exchange \u00B7 facilitators among students', album: 'outreach-2026', src: 'images/gallery-scale-1400.jpg' },
      { id: 'detail-1',  shot: 'close',  ratio: '4:3',  caption: 'Close \u00B7 detail \u00B7 materials changing hands', album: 'outreach-2026', src: 'images/gallery-materials-1480.jpg' },
      { id: 'detail-2',  shot: 'close',  ratio: '4:3',  caption: 'Close \u00B7 detail \u00B7 the scholarship presentation', album: 'scholarship-2026', src: 'images/gallery-scholarship-1480.jpg' },
      { id: 'community', shot: 'wide',   ratio: '21:9', caption: 'Wide \u00B7 community \u00B7 the Kokodiagbene football match', album: 'outreach-2026', src: 'images/gallery-community-1480.jpg' },
    ],
  };

  /* ----------------------------------------------------------
     DERIVED VALUES — statistics computed from the models
     ---------------------------------------------------------- */
  const derivations = {
    'schools.count': (d) => d.schools.length,
    'communities.count': (d) => new Set(d.schools.map(s => s.community)).size,
    'communities.lgas': (d) => new Set(d.schools.map(s => s.lga)).size,
    'states.count': (d) => new Set(d.schools.map(s => s.state)).size,
  };

  /* ----------------------------------------------------------
     REACTIVE STORE
     ---------------------------------------------------------- */
  let state = seed;
  const subs = [];

  function deepMerge(base, patch) {
    if (Array.isArray(patch) || typeof patch !== 'object' || patch === null) return patch;
    const out = { ...base };
    for (const k of Object.keys(patch)) out[k] = deepMerge(base ? base[k] : undefined, patch[k]);
    return out;
  }

  const DTFData = {
    get(path) {
      if (!path) return state;
      return path.split('.').reduce((o, k) => (o == null ? o : o[k]), state);
    },
    derive(rule) {
      const fn = derivations[rule];
      return fn ? fn(state) : null;
    },
    /* Resolve a stat model into { prefix, value, suffix, label } */
    stat(s) {
      const value = 'derive' in s ? this.derive(s.derive) : s.value;
      return { prefix: s.prefix || '', value, suffix: s.suffix || '', label: s.label };
    },
    communities() {
      const map = new Map();
      state.schools.forEach((s) => {
        if (!map.has(s.community)) map.set(s.community, { community: s.community, lga: s.lga, state: s.state, schools: [] });
        map.get(s.community).schools.push(s.name);
      });
      return Array.from(map.values());
    },
    update(patch) {
      state = deepMerge(state, patch);
      subs.forEach((fn) => fn(state));
      document.dispatchEvent(new CustomEvent('dtf:datachange', { detail: { state } }));
    },
    subscribe(fn) { subs.push(fn); },
  };

  /* ----------------------------------------------------------
     OPTIONAL REMOTE OVERRIDE — data.json (GitHub-DB ready)
     Silent no-op if the file doesn't exist or we're on file://
     ---------------------------------------------------------- */
  if (location.protocol.startsWith('http')) {
    fetch('data.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((remote) => { if (remote) DTFData.update(remote); })
      .catch(() => {});
  }

  window.DTFData = DTFData;
})();
