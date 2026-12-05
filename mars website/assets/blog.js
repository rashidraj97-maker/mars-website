/* MARS Blog page: topic filter for the article cards (the cards are written into blog.html by tools/build-blog.js).
   Old links such as blog.html#xlookup-vs-vlookup are sent to the article's own page (/blog/xlookup-vs-vlookup). */
(function () {
  const list = document.getElementById('blogList'), chips = document.getElementById('blogChips');
  if (!list) return;
  const cards = [...list.querySelectorAll('.bl-card')];
  const slug = decodeURIComponent(location.hash.slice(1));
  if (slug && cards.some(c => c.getAttribute('href') === '/blog/' + slug)) { location.replace('/blog/' + slug); return; }
  if (!chips) return;
  const cats = ['All'].concat([...new Set(cards.map(c => c.dataset.cat))]);
  chips.innerHTML = cats.map((c, i) => `<button type="button" data-c="${c.replace(/"/g, '&quot;')}"${i ? '' : ' class="on"'}>${c.replace(/</g, '&lt;')}</button>`).join('');
  chips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    chips.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    cards.forEach(c => { c.hidden = !(b.dataset.c === 'All' || c.dataset.cat === b.dataset.c); });
  });
})();
