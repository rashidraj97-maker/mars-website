/* App design preview: runs only when the app was opened with ?theme=1 to 9 (kept for this browser tab).
 * Adds the preview bar and each design's extra home-screen blocks. Everything else is the real app, restyled by theme-N.css. */
(function () {
  const T = document.documentElement.dataset.theme; if (!T) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMES = { 1: 'Midnight Premium', 2: 'Clean & Bright', 3: 'Career Path', 4: 'Ivory Editorial', 5: 'Ocean Glass', 6: 'Bright & Playful', 7: 'Aurora Neon', 8: 'Royal Black & Gold', 9: 'Story Mode', 10: 'Day & Night' };
  const EXTRA = { 1: 'feat', 2: 'quick', 3: 'path', 4: 'feat', 5: 'quick', 6: 'path', 7: 'feat', 8: 'feat', 9: 'stories', 10: 'feat' }[T];

  // preview bar: which option, switch, exit
  const bar = document.createElement('div'); bar.className = 'pvbar';
  bar.innerHTML = `<span><i>Preview · </i><b>Option ${T}</b><i> · ${NAMES[T]}</i></span><nav>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<a href="?theme=${i}${location.hash}"${String(i) === T ? ' aria-current="page"' : ''}>${i}</a>`).join('')}<a href="?theme=0${location.hash}" class="x" title="Back to today's design">Exit</a></nav>`;
  document.body.prepend(bar);

  // Option 10: night / day switch in the top bar (remembered on this phone)
  if (T === '10') {
    const H = document.documentElement, MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>', SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    const sw = document.createElement('button'); sw.type = 'button'; sw.className = 'pv-mode'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', 'Night mode');
    const draw = () => { const n = H.dataset.mode !== 'day'; sw.setAttribute('aria-checked', n); sw.innerHTML = `<span class="trk"><span class="kb">${n ? MOON : SUN}</span></span><span class="lb">${n ? 'Night' : 'Day'}</span>`;
      const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = n ? '#06122A' : '#FAF7F2'; };
    sw.addEventListener('click', () => { H.dataset.mode = H.dataset.mode === 'day' ? 'night' : 'day'; try { localStorage.setItem('mars_mode', H.dataset.mode); } catch (e) {} draw(); });
    draw();
    const put = () => { const a = document.querySelector('.bar .bar-acts'); if (a) a.prepend(sw); else setTimeout(put, 100); }; put();
  }

  const get = () => (typeof D !== 'undefined' && D && D.courses) ? D : null;
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const find = t => { const d = get(); return d && d.courses.find(c => norm(c.Title) === norm(t)); };
  const amt = f => { const s = String(f ?? '').trim(); return /^(₹|rs\.?)?\s*[\d,]+(\.\d+)?$/i.test(s) ? Number(s.replace(/[^\d.]/g, '')) : 0; };
  const fee = c => { const n = Number(c.Price) || amt(c.Fee); return n ? '₹' + n.toLocaleString('en-IN') : 'Ask for fee'; };
  const dur = c => String(c.Duration || '').replace(/\)\)+/g, ')');
  const home = () => $('#courses .hero');

  function when(cb) { const t = setInterval(() => { if (get() && home()) { clearInterval(t); cb(); } }, 120); }

  // Option 1: a featured-course card right under the hero
  function feat() {
    const c = find('Advanced MIS Specialist with Gen AI') || get().courses.find(x => /new|popular/i.test(x.Badge || ''));
    if (!c || $('#pvFeat')) return;
    const el = document.createElement('button'); el.type = 'button'; el.id = 'pvFeat'; el.className = 'pv-feat'; el.dataset.open = c.Title;
    el.innerHTML = `<span class="pv-new">${esc((c.Badge || 'Featured').toUpperCase())}</span><b>${esc(c.Title)}</b><small>${esc(dur(c))}</small><span class="pv-row"><span><small>Batch fee</small><em>${esc(fee(c))}</em></span><span class="pv-go">View course →</span></span>`;
    home().after(el);
  }

  // Option 2: eight one-tap shortcuts under the hero
  function quick() {
    if ($('#pvQuick')) return;
    const I = {
      book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
      cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      head: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1z"/>',
      card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
      emi: '<path d="M12 3v18M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
      play: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
      cert: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 21l5-3 5 3-1.5-7"/>',
      faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>'
    };
    const items = [
      ['All courses', 'book', '#E3EEFB', '#1F5FA0', 'href="#" data-scroll="listWrap"'],
      ['Batches', 'cal', '#FFF4D6', '#8A5A00', 'href="#" data-scroll="batchWrap"'],
      ['Counselling', 'head', '#E3F7EA', '#157A3C', 'href="#enquire"'],
      ['Pay fees', 'card', '#EEE9FF', '#5B3FD6', 'href="#enroll"'],
      ['My EMIs', 'emi', '#FDE8EC', '#B4233F', 'href="#learn"'],
      ['Demo videos', 'play', '#E1F5F8', '#0E6E7E', 'href="https://marstraining.in/#demos"'],
      ['Certificate', 'cert', '#FFF0E3', '#A8500C', 'href="https://marstraining.in/certificate.html"'],
      ['FAQs', 'faq', '#E6F0E3', '#3C6E1F', 'href="#faqs"']
    ];
    const el = document.createElement('div'); el.id = 'pvQuick'; el.className = 'pv-quick';
    el.innerHTML = items.map(([l, i, bg, fg, at]) => `<a ${at}><i style="background:${bg};color:${fg}"><svg viewBox="0 0 24 24">${I[i]}</svg></i>${l}</a>`).join('');
    el.addEventListener('click', e => { const a = e.target.closest('[data-scroll]'); if (!a) return; e.preventDefault(); const t = document.getElementById(a.dataset.scroll); if (t && !t.hidden) t.scrollIntoView({ behavior: 'smooth' }); else $('#listWrap').scrollIntoView({ behavior: 'smooth' }); });
    home().after(el);
  }

  // Option 3: "What do you want to become?" goal chips and a step-by-step path card
  const PATHS = [
    { role: 'MIS Executive', course: 'Advanced MIS Specialist with Gen AI', steps: ['Advanced Excel', 'Power BI', 'Excel VBA & Macros', 'SQL with AI', 'Gen AI with MS Office'] },
    { role: 'Data Analyst', course: 'Data Analytics', steps: ['Advanced Excel', 'Excel VBA', 'Power BI', 'SQL', 'Python & statistics'] },
    { role: 'Accountant', course: 'Tally', steps: ['Company, ledgers & groups', 'Accounting vouchers', 'Inventory', 'GST invoices & reports', 'Balance sheet & P&L'] },
    { role: 'AI-ready Professional', course: 'Gen AI (ChatGPT, Gemini & Copilot)', steps: ['AI with Excel formulas', 'AI data analysis & VBA', 'PowerPoint with AI', 'AI images & voice-overs', 'Word with AI & resumes'] }
  ];
  let pick = 0;
  function path() {
    const h = home(); if (!h || $('#pvPath')) return;
    // the app keeps filling #heroT / #heroS / #skills from the sheet, so leave them in place (hidden by theme-3.css) and add our own
    const top = document.createElement('div'); top.className = 'pv-h3';
    top.innerHTML = '<h1>What do you want to become?</h1><p>Pick a goal. We will show you the path, the course and the fee.</p>';
    h.prepend(top);
    const roles = document.createElement('div'); roles.className = 'pv-roles'; roles.id = 'pvRoles';
    h.appendChild(roles);
    const card = document.createElement('section'); card.id = 'pvPath'; card.className = 'pv-path'; card.setAttribute('aria-live', 'polite');
    h.after(card);
    roles.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { pick = +b.dataset.i; drawPath(); } });
    drawPath();
  }
  function drawPath() {
    const p = PATHS[pick], c = find(p.course);
    $('#pvRoles').innerHTML = PATHS.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === pick}">${esc(x.role)}</button>`).join('');
    $('#pvPath').innerHTML = `<span class="pv-k">YOUR PATH</span><h2>${esc(p.role)}</h2>
      <ol>${p.steps.map((s, i) => `<li style="animation-delay:${i * 60}ms"><i>${i + 1}</i>${esc(s)}</li>`).join('')}</ol>
      ${c ? `<button type="button" class="pv-sum" data-open="${esc(c.Title)}"><span><b>${esc(c.Title)}</b><small>${esc(dur(c))}</small></span><em>${esc(fee(c))}</em></button>
      <div class="pv-acts"><button type="button" class="btn" data-buy="${esc(c.Title)}">Start this path</button><button type="button" class="btn line" data-ask="${esc(c.Title)}">Free counselling</button></div>` : ''}`;
  }

  // Option 9: Instagram-style category "stories" above the banner
  const SC = ['#F43F5E', '#7C3AED', '#0EA5E9', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#14B8A6'];
  function stories() {
    const h = home(); if (!h || $('#pvStories')) return;
    const cats = [...new Set(get().courses.map(c => c.Category).filter(Boolean))];
    const nw = get().courses.find(c => /new/i.test(c.Badge || ''));
    const ini = t => t.replace(/&/g, ' ').split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const el = document.createElement('div'); el.id = 'pvStories'; el.className = 'pv-stories';
    el.innerHTML = (nw ? `<button type="button" data-open="${esc(nw.Title)}"><span class="ring"><span style="background:linear-gradient(135deg,#FFC23C,#F43F5E)">NEW</span></span><small>${esc(nw.Title)}</small></button>` : '') +
      cats.map((c, i) => `<button type="button" data-cat="${esc(c)}"><span class="ring"><span style="background:${SC[i % SC.length]}">${esc(ini(c))}</span></span><small>${esc(c)}</small></button>`).join('') +
      `<button type="button" data-go="enquire"><span class="ring"><span style="background:#111827">?</span></span><small>Ask us</small></button>`;
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.querySelector('.ring').classList.add('seen'); if (b.dataset.cat) requestAnimationFrame(() => $('#listWrap').scrollIntoView({ behavior: 'smooth' })); });
    h.before(el);
  }

  // Options 7 to 9: cards glide in as they scroll into view
  if (+T >= 7 && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const st = document.createElement('style');
    st.textContent = '.pv-rv{opacity:0;transform:translateY(22px) scale(.98)}.pv-rv.in{opacity:1;transform:none;transition:opacity .55s ease,transform .55s cubic-bezier(.2,.8,.2,1)}';
    document.head.appendChild(st);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
    const scan = () => document.querySelectorAll('.cc4:not(.pv-rv),.stat:not(.pv-rv),.cat:not(.pv-rv),.faq:not(.pv-rv),.how li:not(.pv-rv),.quote:not(.pv-rv)').forEach(el => { el.classList.add('pv-rv'); io.observe(el); });
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); scan();
  }

  when(() => { if (EXTRA === 'feat') feat(); if (EXTRA === 'quick') quick(); if (EXTRA === 'path') path(); if (EXTRA === 'stories') stories(); });
})();
