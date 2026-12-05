/* Homepage: "Why MARS" cards below the "Professionals From Top Companies Trained By Us" section, and a new section order.
   The hero ("We enhance professionals.") is left exactly as it is.
   Preview only: ?preview=why (kept while browsing, ?preview=off turns it off). WHY_LIVE = true shows it to everyone. */
(function () {
  const WHY_LIVE = false;
  const q = location.search, m = /[?&]preview=why2?\b/.test(q);
  let on = WHY_LIVE, pv = false;
  try {
    if (m) sessionStorage.setItem('mars_pv_why', '1');
    if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_why');
    if (sessionStorage.getItem('mars_pv_why')) { on = true; pv = !WHY_LIVE; }
  } catch (e) { if (m) { on = true; pv = true; } }
  const why = document.getElementById('why');
  if (!on || !why) return;
  why.hidden = false;

  // runs after the class-videos block (assets/classreels.js) has been added below the logos
  function place() {
    const logos = document.querySelector('main > section.logos');
    if (!logos) return;
    logos.after(why);                                   // directly below "Professionals From Top Companies Trained By Us"
    let anchor = document.getElementById('inclass') || why;
    if (anchor.previousElementSibling !== why && anchor !== why) anchor = why;
    ['courses', 'method', 'corporate', 'feedback', 'placed', 'demos', 'jobs', 'services', 'clients'].forEach(id => {
      const el = document.getElementById(id); if (el) { anchor.after(el); anchor = el; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();

  // "free demo" link: go to the demos block when it is on the page, otherwise to the courses page
  why.querySelectorAll('a[href="#demos"]').forEach(a => a.addEventListener('click', e => {
    const d = document.getElementById('demos'); if (!d || d.hidden) { e.preventDefault(); location.href = 'courses.html'; }
  }));

  if (pv) {
    const bar = document.createElement('div');
    bar.className = 'why-pv';
    bar.innerHTML = '<span>Preview · only you can see this</span><a href="?preview=off">Turn off</a>';
    document.body.appendChild(bar);
  }
})();
