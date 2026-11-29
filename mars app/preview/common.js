/* Shared code for the app design previews (preview/1.html, 2.html, 3.html).
 * Loads the real course data from the same Apps Script as the app, draws the course sheet,
 * and sends every action (enroll, enquire, pay, my courses) to the real app at "/". */
window.MP = (function () {
  const API = (window.APP_CONFIG || {}).API_URL, CACHE = 'mars_app_data_v3';
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const amt = f => { const s = String(f ?? '').trim(); return /^(₹|rs\.?)?\s*[\d,]+(\.\d+)?$/i.test(s) ? Number(s.replace(/[^\d.]/g, '')) : 0; };
  const price = c => Number(c && c.Price) || amt(c && c.Fee);
  const inr = n => '₹' + Number(n).toLocaleString('en-IN');
  const fee = c => price(c) ? inr(price(c)) : 'Ask for fee';
  const dur = d => String(d || '').replace(/\s*\)\)+/g, ')').replace(/\s+/g, ' ').trim();
  const hours = d => (String(d || '').match(/\(([^)]*)\)/) || [, ''])[1];
  const months = d => String(d || '').split('(')[0].trim();
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const app = (hash, course) => '/' + (course ? '?course=' + encodeURIComponent(course) : '') + (hash ? '#' + hash : '');

  // a small coloured tile for each course
  function tile(t) {
    const s = norm(t), has = w => s.includes(w);
    if (has('excel') && !has('libre') && !has('open')) return { bg: '#107C41', fg: '#fff', l: 'X' };
    if (has('power bi')) return { bg: '#E8B500', fg: '#1B1B1B', l: 'BI' };
    if (has('sql')) return { bg: '#1F5FAD', fg: '#fff', l: 'SQL' };
    if (has('python') || has('machine')) return { bg: '#2E6BB0', fg: '#FFD43B', l: 'Py' };
    if (has('tally')) return { bg: '#1E3A8A', fg: '#fff', l: 'T' };
    if (has('sap') || has('netsuite')) return { bg: '#0A6ED1', fg: '#fff', l: 'ERP' };
    if (has('claude') || has('gen ai') || (has(' ai') && !has('mis'))) return { bg: '#6D4AFF', fg: '#fff', l: 'AI' };
    if (has('mis')) return { bg: '#0B1E3F', fg: '#FFC23C', l: 'MIS' };
    if (has('analytics')) return { bg: '#3B2A8F', fg: '#fff', l: 'DA' };
    if (has('google') || has('looker')) return { bg: '#188038', fg: '#fff', l: 'G' };
    if (has('vba') || has('power query') || has('power pivot')) return { bg: '#0E6B57', fg: '#fff', l: 'VB' };
    if (has('powerpoint') || has('presentation')) return { bg: '#C43E1C', fg: '#fff', l: 'P' };
    if (has('word') || has('writer')) return { bg: '#185ABD', fg: '#fff', l: 'W' };
    if (has('tableau')) return { bg: '#E8762D', fg: '#fff', l: 'Tb' };
    if (has('c++') || s === 'c programming' || has('web app')) return { bg: '#111827', fg: '#5EE3FF', l: '</>' };
    return { bg: '#2A6EB5', fg: '#fff', l: t.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() };
  }
  const tileHtml = (t, size) => { const k = tile(t); return `<span class="mp-tile" style="background:${k.bg};color:${k.fg};width:${size}px;height:${size}px;font-size:${Math.round(size / (k.l.length > 2 ? 3.1 : 2.4))}px">${esc(k.l)}</span>`; };

  let D = null;
  function load(cb) {
    let shown = false;
    try { const c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if (c && c.courses) { D = c; shown = true; cb(c); } } catch (e) {}
    if (!API) return;
    fetch(API + '?action=data', { cache: 'no-store' }).then(r => r.json()).then(d => {
      if (!d || !d.courses) return; D = d; try { localStorage.setItem(CACHE, JSON.stringify(d)); } catch (e) {}
      cb(d);
    }).catch(() => { if (!shown) { const m = $('#mpLoad'); if (m) m.textContent = 'Could not load courses. Check your internet and refresh.'; } });
  }
  const courses = () => (D ? D.courses : []).slice().sort((a, b) => (Number(a.Order) || 999) - (Number(b.Order) || 999));
  const find = t => courses().find(c => norm(c.Title) === norm(t));
  const search = q => { q = norm(q); return !q ? courses() : courses().filter(c => norm([c.Title, c.Category, c.Description].join(' ')).includes(q)); };
  const popular = n => { const all = courses(); const top = all.filter(c => /popular|new/i.test(c.Badge || '')); return top.concat(all.filter(c => !top.includes(c))).slice(0, n); };
  const cats = () => [...new Set(courses().map(c => c.Category).filter(Boolean))];

  // bottom sheet with the course details (same facts as the app's Details window)
  function openSheet(title) {
    const c = find(title); if (!c) return;
    const hl = String(c['Highlights (separate with |)'] || '').split('|').map(s => s.trim()).filter(Boolean);
    let s = $('#mpSheet');
    if (!s) { s = document.createElement('div'); s.id = 'mpSheet'; s.innerHTML = '<div class="mp-bg"></div><div class="mp-panel" role="dialog" aria-modal="true"></div>'; document.querySelector('.mp-dev').appendChild(s); s.querySelector('.mp-bg').onclick = closeSheet; }
    s.querySelector('.mp-panel').innerHTML = `<span class="mp-grab"></span><button class="mp-x" aria-label="Close">×</button>
      <div class="mp-sh-top">${tileHtml(c.Title, 56)}<div><span class="mp-cat">${esc(c.Category || 'Course')}</span><h2>${esc(c.Title)}</h2></div></div>
      ${c.Badge ? `<span class="mp-badge">${esc(c.Badge)}</span>` : ''}
      <div class="mp-facts">${[months(c.Duration), hours(c.Duration), 'Live online or classroom', 'Certificate'].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</div>
      ${c.Description ? `<p class="mp-desc">${esc(c.Description)}</p>` : ''}
      <div class="mp-batch"><div><b>2</b><span>classes a week</span></div><div><b>1.5 hrs</b><span>per class</span></div><div><b>3 hrs</b><span>live a week</span></div></div>
      ${hl.length ? `<h3>What you'll learn</h3><ul class="mp-hl">${hl.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      ${/^https:\/\//.test(c.Outline || '') ? `<a class="mp-pdf" href="${esc(c.Outline)}" target="_blank" rel="noopener">Download course outline (PDF)</a>` : ''}
      <div class="mp-foot"><div><span>Batch fee</span><b>${esc(fee(c))}</b></div><a class="mp-b2" href="${app('enquire', c.Title)}">Enquire</a><a class="mp-b1" href="${app('enroll', c.Title)}">Enroll</a></div>`;
    s.querySelector('.mp-x').onclick = closeSheet;
    s.classList.add('on');
  }
  function closeSheet() { const s = $('#mpSheet'); if (s) s.classList.remove('on'); }
  document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openSheet(o.dataset.open); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

  // "Live preview" bar to switch options
  function bar(n) {
    const b = document.createElement('div'); b.className = 'mp-bar';
    b.innerHTML = `<a href="./" aria-label="All options">‹ Options</a><span>Live preview · Option ${n} of 3</span><nav>${[1, 2, 3].map(i => `<a href="${i}.html"${i === n ? ' aria-current="page"' : ''}>${i}</a>`).join('')}</nav>`;
    document.body.prepend(b);
  }
  return { load, courses, find, search, popular, cats, openSheet, tileHtml, tile, fee, price, inr, dur, hours, months, esc, app, bar };
})();
