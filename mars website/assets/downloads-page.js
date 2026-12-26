/* Downloads page: lists the resources from assets/downloads.js and unlocks them with the download password.
   Files are stored encrypted (AES-256-GCM, key = PBKDF2-SHA256 of the password); they are decrypted here, in the browser. */
(function () {
  const D = window.MARS_DOWNLOADS, list = document.getElementById('dlList'), chips = document.getElementById('dlChips'), dlg = document.getElementById('dlDlg');
  if (!D || !list || !dlg) return;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const enc = new TextEncoder(), subtle = window.crypto && window.crypto.subtle;
  const waMsg = 'Hi MARS, please share the password for the Downloads on your website.';
  const waLink = () => (typeof wa === 'function' ? wa(waMsg) : 'https://wa.me/919870259245?text=' + encodeURIComponent(waMsg));
  const KEY = 'mars_dl_pw';

  // cards
  // files marked pv:true are shown only in preview (?preview=downloads), until they are approved
  let pvOn = false; try { pvOn = sessionStorage.getItem('mars_pv_downloads') === '1' || /[?&]preview=downloads\b/.test(location.search); } catch (e) { pvOn = /[?&]preview=downloads\b/.test(location.search); }
  const items = (D.items || []).filter(i => !i.pv || pvOn);
  list.innerHTML = items.map(it => `<article class="dl-card" data-cat="${esc(it.cat)}" data-sub="${esc(it.sub || '')}">
      <span class="dl-ic dl-${esc(it.type).toLowerCase().replace(/[^a-z]/g, '')}">${esc(it.type)}</span>
      <div class="dl-txt"><span class="bl-cat">${esc(it.cat)}${it.sub ? ' \u00B7 ' + esc(it.sub) : ''}</span><h3>${esc(it.title)}</h3><p>${esc(it.desc)}</p>
        <span class="dl-meta">${esc(it.type)} file · ${esc(it.size)}</span></div>
      <button type="button" class="btn pri dl-btn" data-id="${esc(it.id)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Download</button>
    </article>`).join('') || '<p class="bl-empty">New resources are coming soon.</p>';
  if (chips) {
    // tabs: one per category (Assignments last); a category whose files have a "sub" (e.g. Assignments > Adv Excel & BI) gets a row of sub-tabs
    const cats = ['All'].concat([...new Set(items.map(i => i.cat))].sort((a, b) => (a === 'Assignments') - (b === 'Assignments')));
    chips.innerHTML = cats.length > 2 ? cats.map((c, i) => `<button type="button" data-c="${esc(c)}"${i ? '' : ' class="on"'}>${esc(c)}</button>`).join('') : '';
    const subRow = document.createElement('div'); subRow.className = 'chips dl-sub'; subRow.hidden = true; subRow.setAttribute('aria-label', 'Filter by sub-topic');
    (chips.closest('.bl-top') || chips).insertAdjacentElement('afterend', subRow);
    const show = (cat, sub) => list.querySelectorAll('.dl-card').forEach(c => { c.hidden = !(cat === 'All' || (c.dataset.cat === cat && (!sub || c.dataset.sub === sub))); });
    const pick = cat => {
      chips.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.c === cat));
      const subs = cat === 'All' ? [] : [...new Set(items.filter(i => i.cat === cat && i.sub).map(i => i.sub))];
      subRow.hidden = !subs.length;
      subRow.innerHTML = subs.map((s, i) => `<button type="button" data-s="${esc(s)}"${i ? '' : ' class="on"'}>${esc(s)}</button>`).join('');
      show(cat, subs[0] || '');
    };
    chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.c); });
    subRow.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      subRow.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      show((chips.querySelector('button.on') || {}).dataset.c || 'All', b.dataset.s);
    });
    if (/^#assignments$/i.test(location.hash) && cats.includes('Assignments')) pick('Assignments');   // marstraining.in/downloads#assignments opens the tab
  }
  // WhatsApp icon next to the WhatsApp links: preview with ?preview=waicon (?preview=off to stop), set WA_ICON_LIVE = true to show to everyone
  const WA_ICON_LIVE = true;
  let waIcon = WA_ICON_LIVE;
  try {
    if (/[?&]preview=waicon\b/.test(location.search)) sessionStorage.setItem('mars_pv_waicon', '1');
    if (/[?&]preview=off\b/.test(location.search)) sessionStorage.removeItem('mars_pv_waicon');
    waIcon = waIcon || sessionStorage.getItem('mars_pv_waicon') === '1';
  } catch (e) { waIcon = waIcon || /[?&]preview=waicon\b/.test(location.search); }
  const WA_SVG = '<svg class="dl-wa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.3-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3z"/></svg>';
  document.querySelectorAll('[data-dl-wa]').forEach(a => {
    a.href = waLink(); a.target = '_blank'; a.rel = 'noopener';
    if (waIcon && !a.querySelector('.dl-wa-ico')) { a.insertAdjacentHTML('afterbegin', WA_SVG); a.classList.add('dl-wa-link'); }
  });

  // crypto
  const keyFor = async (pw, salt) => subtle.deriveKey({ name: 'PBKDF2', salt: unb64(salt), iterations: D.iter, hash: 'SHA-256' },
    await subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const open = async (pw, salt, iv, data) => new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await keyFor(pw, salt), data));
  const checkPw = async pw => { try { return new TextDecoder().decode(await open(pw, D.check.salt, D.check.iv, unb64(D.check.data))) === 'MARS-OK'; } catch (e) { return false; } };
  const MIME = { PDF: 'application/pdf', Excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', Word: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', PowerPoint: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ZIP: 'application/zip', CSV: 'text/csv' };
  // a file with its own key (k) opens with that key, but only after checkPw has accepted the download password
  async function fetchAndSave(it, pw) {
    const r = await fetch(it.file, { cache: 'force-cache' }); if (!r.ok) throw new Error('file');
    const plain = await open(it.k || pw, it.salt, it.iv, new Uint8Array(await r.arrayBuffer()));
    const url = URL.createObjectURL(new Blob([plain], { type: MIME[it.type] || 'application/octet-stream' }));
    const a = document.createElement('a'); a.href = url; a.download = it.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // password window
  const form = dlg.querySelector('form'), inp = dlg.querySelector('input[type=password]'), err = dlg.querySelector('.dl-err'),
    go = dlg.querySelector('.dl-go'), name = dlg.querySelector('.dl-name');
  let current = null;
  const busy = (on, label) => { go.disabled = on; go.textContent = label || 'Unlock & download'; };
  async function start(it) {
    current = it; err.textContent = ''; name.textContent = it.title;
    let saved = ''; try { saved = sessionStorage.getItem(KEY) || ''; } catch (e) {}
    if (saved && await checkPw(saved)) { try { await fetchAndSave(it, saved); return; } catch (e) { /* fall through and ask */ } }
    inp.value = ''; busy(false);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => inp.focus(), 50);
  }
  list.addEventListener('click', e => { const b = e.target.closest('.dl-btn'); if (!b) return; const it = items.find(x => x.id === b.dataset.id); if (it) start(it); });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!current) return;
    if (!subtle) { err.textContent = 'Please open this page in an up-to-date browser (Chrome, Edge, Safari or Firefox).'; return; }
    const pw = inp.value.trim(); if (!pw) { err.textContent = 'Please enter the password.'; return; }
    busy(true, 'Checking…'); err.textContent = '';
    if (!(await checkPw(pw))) { busy(false); err.textContent = 'That password is not correct. Please check it, or ask us for it on WhatsApp.'; inp.select(); return; }
    try { sessionStorage.setItem(KEY, pw); } catch (e2) {}
    busy(true, 'Downloading…');
    try { await fetchAndSave(current, pw); dlg.close ? dlg.close() : dlg.removeAttribute('open'); }
    catch (e3) { err.textContent = 'The download did not complete. Please try again.'; }
    busy(false);
  });
  dlg.querySelectorAll('[data-dl-close]').forEach(b => b.addEventListener('click', () => (dlg.close ? dlg.close() : dlg.removeAttribute('open'))));
  dlg.addEventListener('click', e => { if (e.target === dlg && dlg.close) dlg.close(); });
})();
