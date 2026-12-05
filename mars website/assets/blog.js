/* MARS Blog page: list of articles with category filter, and the article reader (blog.html#slug). */
(function () {
  const posts = (window.MARS_POSTS || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const list = document.getElementById('blogList'), chips = document.getElementById('blogChips'),
    reader = document.getElementById('blogPost'), hero = document.getElementById('blogHero');
  if (!list || !reader) return;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = d => { const t = new Date(d + 'T00:00:00'); return isNaN(t) ? d : t.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const ico = { 'Excel': 'M4 4h16v16H4zM4 9h16M9 4v16', 'Power BI': 'M5 20V12M10 20V8M15 20V4M20 20v-6', 'Gen AI': 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z', 'Career': 'M3 8h18v12H3zM8 8V5h8v3' };
  const svg = c => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ico[c] || ico.Excel}"/></svg>`;
  const meta = p => `<span class="bl-cat">${esc(p.cat)}</span><span>${fmt(p.date)}</span><span>${p.read} min read</span>`;

  // category chips
  const cats = ['All'].concat([...new Set(posts.map(p => p.cat))]);
  chips.innerHTML = cats.map((c, i) => `<button type="button" data-c="${esc(c)}"${i ? '' : ' class="on"'}>${esc(c)}</button>`).join('');
  const draw = c => {
    const show = posts.filter(p => c === 'All' || p.cat === c);
    list.innerHTML = show.map((p, i) => `<a class="bl-card rv in" href="#${esc(p.slug)}" style="--d:${(i % 3) * 0.06}s">
      <span class="bl-art bl-${esc(p.cat).toLowerCase().replace(/[^a-z]+/g, '')}">${svg(p.cat)}</span>
      <span class="bl-meta">${meta(p)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><span class="bl-more">Read article →</span></a>`).join('')
      || '<p class="bl-empty">No articles in this category yet.</p>';
  };
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; chips.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.c); });
  draw('All');

  // article reader
  const baseTitle = document.title;
  const route = () => {
    const slug = decodeURIComponent(location.hash.slice(1)), p = posts.find(x => x.slug === slug);
    document.body.classList.toggle('bl-reading', !!p);
    reader.hidden = !p; hero.hidden = !!p; document.getElementById('blogIndex').hidden = !!p;
    if (!p) { document.title = baseTitle; return; }
    const i = posts.indexOf(p), more = posts.filter(x => x !== p).slice(0, 2);
    const share = encodeURIComponent(p.title + ' – ' + location.href.split('#')[0] + '#' + p.slug);
    reader.innerHTML = `<div class="wrap bl-wrap">
      <a class="bl-back" href="#">← All articles</a>
      <div class="bl-meta">${meta(p)}</div>
      <h1>${esc(p.title)}</h1>
      <div class="bl-by"><span class="bl-av">M</span><span><b>MARS Training Team</b>MARS Training &amp; Solution, Kolkata</span>
        <a class="bl-share" href="https://wa.me/?text=${share}" target="_blank" rel="noopener">Share on WhatsApp</a></div>
      <article class="bl-body">${p.body}</article>
      <div class="bl-cta"><div><b>Want to learn this hands-on?</b><span>Live classes with practice files, a certificate and placement support.</span></div>
        <a class="btn acc" href="courses.html">See courses</a><a class="btn glass" data-enquire href="index.html#contact">Enquire now</a></div>
      ${more.length ? `<h2 class="bl-next-h">More articles</h2><div class="bl-grid">${more.map(m => `<a class="bl-card" href="#${esc(m.slug)}"><span class="bl-meta">${meta(m)}</span><h3>${esc(m.title)}</h3><p>${esc(m.excerpt)}</p><span class="bl-more">Read article →</span></a>`).join('')}</div>` : ''}
    </div>`;
    document.title = p.title + ' | MARS Blog';
    scrollTo({ top: 0, behavior: 'instant' });
    // enquire buttons in the article get the same WhatsApp / app link as the rest of the site
    const src = document.querySelector('#nav [data-enquire]:not([data-enroll])');
    reader.querySelectorAll('[data-enquire]').forEach(a => { if (src) { a.href = src.href; a.target = '_blank'; a.rel = 'noopener'; } });
  };
  addEventListener('hashchange', route); route();
})();
