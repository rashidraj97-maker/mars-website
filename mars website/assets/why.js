/* Homepage: "Why MARS" strip under the hero, a clearer hero headline, and a new section order.
   Preview only: ?preview=why (headline A) or ?preview=why2 (headline B); kept while browsing, ?preview=off turns it off.
   WHY_LIVE = 'A' or 'B' shows it to everyone; false shows it to nobody. */
(function () {
  const WHY_LIVE = false;
  const q = location.search, m = /[?&]preview=why(2)?\b/.exec(q);
  let v = WHY_LIVE, pv = false;
  try {
    if (m) sessionStorage.setItem('mars_pv_why', m[1] ? 'B' : 'A');
    if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_why');
    const s = sessionStorage.getItem('mars_pv_why'); if (s) { v = s; pv = true; }
  } catch (e) { if (m) { v = m[1] ? 'B' : 'A'; pv = true; } }
  const why = document.getElementById('why');
  if (!v || !why) return;
  why.hidden = false;

  // hero: a headline that answers "what do I get", and one button per audience
  const H = {
    A: ['Learn the skills your job <span class="grad">actually needs.</span>',
        'Excel, Power BI, SQL, automation, SAP and AI, taught by Microsoft Certified Trainers with 31+ years in the classroom. We check your level first, teach with your real work, and keep helping after the course ends.'],
    B: ['Training built around <span class="grad">your real work.</span>',
        'Excel, Power BI, SQL, automation, SAP and AI for individuals and companies, taught by Microsoft Certified Trainers with 31+ years in the classroom. And our support does not end when the course does.'],
  }[v] || null;
  const hero = document.querySelector('main > section.hero');
  if (hero && H) {
    const h1 = hero.querySelector('h1'), lead = hero.querySelector('.lead'), cta = hero.querySelector('.cta');
    if (h1) h1.innerHTML = H[0];
    if (lead) lead.textContent = H[1];
    if (cta) {
      const a = cta.querySelector('.btn.prime'), b = cta.querySelector('.btn.glass');
      if (a) { a.href = 'courses.html'; a.innerHTML = 'I want to learn <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; }
      if (b) { b.href = '#corporate'; b.textContent = 'I’m training a team'; }
    }
  }

  // section order: courses and method first, proof next, services lower
  let anchor = document.querySelector('main > section.logos');
  ['courses', 'method', 'corporate', 'feedback', 'placed', 'demos', 'jobs', 'services', 'clients'].forEach(id => {
    const el = document.getElementById(id); if (el && anchor) { anchor.after(el); anchor = el; }
  });

  // "free demo" link: go to the demos block when it is on the page, otherwise to the courses page
  why.querySelectorAll('a[href="#demos"]').forEach(a => a.addEventListener('click', e => {
    const d = document.getElementById('demos'); if (!d || d.hidden) { e.preventDefault(); location.href = 'courses.html'; }
  }));

  if (pv) {
    const bar = document.createElement('div');
    bar.className = 'why-pv';
    bar.innerHTML = `<span>Preview · only you can see this</span><a href="?preview=why"${v === 'A' ? ' aria-current="true"' : ''}>Headline A</a><a href="?preview=why2"${v === 'B' ? ' aria-current="true"' : ''}>Headline B</a><a href="?preview=off">Turn off</a>`;
    document.body.appendChild(bar);
  }
})();
