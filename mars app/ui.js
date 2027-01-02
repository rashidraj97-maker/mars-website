/* MARS app design: Day & Night switch and the featured-course card on the home page.
 * The mode (night by default) is set in <head> before the page paints; this adds the switch and keeps it remembered. */
(function () {
  const H = document.documentElement;
  /* banner glow: GLOW = '' (none) or '1'..'4'; ?glow=N previews an option */
  const GLOW = '', gq = (location.search.match(/[?&]glow=(\d)/) || [])[1];
  if (gq || GLOW) H.dataset.glow = gq || GLOW;
  const _H = H, $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Night / Day switch in the top bar ---------- */
  const MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  const SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const sw = document.createElement('button');
  sw.type = 'button'; sw.className = 'msw'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', 'Night mode');
  // phone status-bar colour follows the mode (a festival theme keeps its own colour)
  const tint = () => { const m = $('meta[name=theme-color]'), b = $('.bar'); if (m && !(b && b.classList.contains('fest'))) m.content = H.dataset.scheme === 'day' ? '#FAF7F2' : '#06122A'; };
  const draw = () => {
    const night = H.dataset.scheme !== 'day';
    sw.setAttribute('aria-checked', night);
    sw.innerHTML = `<span class="trk"><span class="kb">${night ? MOON : SUN}</span></span><span class="lb">${night ? 'Night' : 'Day'}</span>`;
    tint();
  };
  sw.addEventListener('click', () => {
    H.dataset.scheme = H.dataset.scheme === 'day' ? 'night' : 'day';
    try { localStorage.setItem('mars_mode', H.dataset.scheme); } catch (e) {}
    draw();
  });
  draw();
  const acts = $('.bar .bar-acts'); if (acts) acts.prepend(sw);

  /* ---------- Fixed top rows: tell the page how tall they are, so jumps to a section stop below them ---------- */
  const top = $('#topfix');
  if (top && window.ResizeObserver) new ResizeObserver(() => H.style.setProperty('--topfix', top.offsetHeight + 'px')).observe(top);

  /* ---------- Featured course card under the home banner ----------
   * Shows the course named in the Settings sheet (key: featured_course); otherwise Advanced MIS Specialist with Gen AI;
   * otherwise the first course marked New or Popular. Hidden when none of them is on sale. */
  const data = () => (typeof D !== 'undefined' && D && D.courses) ? D : null;
  const set = () => (typeof S !== 'undefined' && S) ? S : {};
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const amt = f => { const s = String(f ?? '').trim(); return /^(₹|rs\.?)?\s*[\d,]+(\.\d+)?$/i.test(s) ? Number(s.replace(/[^\d.]/g, '')) : 0; };
  const fee = c => { const n = Number(c.Price) || amt(c.Fee); return n ? '₹' + n.toLocaleString('en-IN') : 'Ask for fee'; };
  function feat() {
    const d = data(), hero = $('#courses .hero'); if (!d || !hero) return false;
    const want = norm(set().featured_course || 'Advanced MIS Specialist with Gen AI');
    const c = d.courses.find(x => norm(x.Title) === want) || d.courses.find(x => /new|popular/i.test(x.Badge || ''));
    let el = $('#featCard');
    if (!c) { if (el) el.remove(); return true; }
    if (!el) { el = document.createElement('button'); el.type = 'button'; el.id = 'featCard'; el.className = 'fcard'; hero.after(el); }
    el.dataset.open = c.Title;
    el.innerHTML = `<span class="fnew">${esc((c.Badge || 'Featured').toUpperCase())}</span><b>${esc(c.Title)}</b><small>${esc(String(c.Duration || '').replace(/\)\)+/g, ')'))}</small><span class="frow"><span><small>Batch fee</small><em>${esc(fee(c))}</em></span><span class="fgo">View course →</span></span>`;
    return true;
  }
  // the courses arrive from the sheet after the page opens (saved copy first, then the latest): draw when each arrives
  let last = null;
  const tick = setInterval(() => { const d = data(); if (d && d !== last && feat()) { last = d; tint(); } }, 300);
  setTimeout(() => clearInterval(tick), 60000);
})();
