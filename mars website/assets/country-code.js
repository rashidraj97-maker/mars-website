/* Country code box with flags in front of a mobile number (the same one as in the Share window): India +91 by default, any country can
 * be chosen. MARS_CC.attach(input, iso) puts it in front of an existing input; MARS_CC.full(input) gives the whole number with its
 * country code, digits only ('' = not valid). Used on the Exam and Certificates pages. */
window.MARS_CC = (() => {
  // [ISO code, country, dialling code]; the first group is shown at the top of the list
  const CC_TOP = 'IN AE SA QA OM KW BH BD NP LK US GB CA AU SG'.split(' ');
  const CC_ALL = ('AF Afghanistan 93|AL Albania 355|DZ Algeria 213|AD Andorra 376|AO Angola 244|AG Antigua and Barbuda 1|AR Argentina 54|AM Armenia 374|' +
    'AU Australia 61|AT Austria 43|AZ Azerbaijan 994|BS Bahamas 1|BH Bahrain 973|BD Bangladesh 880|BB Barbados 1|BY Belarus 375|BE Belgium 32|BZ Belize 501|' +
    'BJ Benin 229|BT Bhutan 975|BO Bolivia 591|BA Bosnia and Herzegovina 387|BW Botswana 267|BR Brazil 55|BN Brunei 673|BG Bulgaria 359|BF Burkina Faso 226|' +
    'BI Burundi 257|KH Cambodia 855|CM Cameroon 237|CA Canada 1|CV Cape Verde 238|CF Central African Republic 236|TD Chad 235|CL Chile 56|CN China 86|' +
    'CO Colombia 57|KM Comoros 269|CG Congo 242|CD Congo (DRC) 243|CR Costa Rica 506|CI Côte d\u2019Ivoire 225|HR Croatia 385|CU Cuba 53|CY Cyprus 357|' +
    'CZ Czechia 420|DK Denmark 45|DJ Djibouti 253|DM Dominica 1|DO Dominican Republic 1|EC Ecuador 593|EG Egypt 20|SV El Salvador 503|GQ Equatorial Guinea 240|' +
    'ER Eritrea 291|EE Estonia 372|SZ Eswatini 268|ET Ethiopia 251|FJ Fiji 679|FI Finland 358|FR France 33|GA Gabon 241|GM Gambia 220|GE Georgia 995|' +
    'DE Germany 49|GH Ghana 233|GR Greece 30|GD Grenada 1|GT Guatemala 502|GN Guinea 224|GW Guinea-Bissau 245|GY Guyana 592|HT Haiti 509|HN Honduras 504|' +
    'HK Hong Kong 852|HU Hungary 36|IS Iceland 354|IN India 91|ID Indonesia 62|IR Iran 98|IQ Iraq 964|IE Ireland 353|IL Israel 972|IT Italy 39|JM Jamaica 1|' +
    'JP Japan 81|JO Jordan 962|KZ Kazakhstan 7|KE Kenya 254|KI Kiribati 686|XK Kosovo 383|KW Kuwait 965|KG Kyrgyzstan 996|LA Laos 856|LV Latvia 371|' +
    'LB Lebanon 961|LS Lesotho 266|LR Liberia 231|LY Libya 218|LI Liechtenstein 423|LT Lithuania 370|LU Luxembourg 352|MO Macao 853|MG Madagascar 261|' +
    'MW Malawi 265|MY Malaysia 60|MV Maldives 960|ML Mali 223|MT Malta 356|MH Marshall Islands 692|MR Mauritania 222|MU Mauritius 230|MX Mexico 52|' +
    'FM Micronesia 691|MD Moldova 373|MC Monaco 377|MN Mongolia 976|ME Montenegro 382|MA Morocco 212|MZ Mozambique 258|MM Myanmar 95|NA Namibia 264|NR Nauru 674|' +
    'NP Nepal 977|NL Netherlands 31|NZ New Zealand 64|NI Nicaragua 505|NE Niger 227|NG Nigeria 234|MK North Macedonia 389|NO Norway 47|OM Oman 968|' +
    'PK Pakistan 92|PW Palau 680|PS Palestine 970|PA Panama 507|PG Papua New Guinea 675|PY Paraguay 595|PE Peru 51|PH Philippines 63|PL Poland 48|' +
    'PT Portugal 351|PR Puerto Rico 1|QA Qatar 974|RO Romania 40|RU Russia 7|RW Rwanda 250|KN Saint Kitts and Nevis 1|LC Saint Lucia 1|' +
    'VC Saint Vincent and the Grenadines 1|WS Samoa 685|SM San Marino 378|ST São Tomé and Príncipe 239|SA Saudi Arabia 966|SN Senegal 221|RS Serbia 381|' +
    'SC Seychelles 248|SL Sierra Leone 232|SG Singapore 65|SK Slovakia 421|SI Slovenia 386|SB Solomon Islands 677|SO Somalia 252|ZA South Africa 27|' +
    'KR South Korea 82|SS South Sudan 211|ES Spain 34|LK Sri Lanka 94|SD Sudan 249|SR Suriname 597|SE Sweden 46|CH Switzerland 41|SY Syria 963|TW Taiwan 886|' +
    'TJ Tajikistan 992|TZ Tanzania 255|TH Thailand 66|TL Timor-Leste 670|TG Togo 228|TO Tonga 676|TT Trinidad and Tobago 1|TN Tunisia 216|TR Türkiye 90|' +
    'TM Turkmenistan 993|TV Tuvalu 688|UG Uganda 256|UA Ukraine 380|AE United Arab Emirates 971|GB United Kingdom 44|US United States 1|UY Uruguay 598|' +
    'UZ Uzbekistan 998|VU Vanuatu 678|VE Venezuela 58|VN Vietnam 84|YE Yemen 967|ZM Zambia 260|ZW Zimbabwe 263').split('|').map(x => { const m = x.match(/^(\w\w) (.+) (\d+)$/); return [m[1], m[2], m[3]]; });
  const CC_BY = Object.fromEntries(CC_ALL.map(c => [c[0], c]));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FLAG = k => `/assets/flags/${k.toLowerCase()}.png`;   // open-source flag-icons set (MIT licence, assets/flags/LICENSE.txt)
  const css = `.ccx-ph{display:flex;gap:8px}.ccx-ph input{flex:1;min-width:0}
.ccx-b{flex:none;display:flex;align-items:center;gap:8px;padding:0 12px;border:1px solid #CBD5E1;border-radius:12px;background:#F7F9FC;color:#0B1630;font:600 16px Inter,sans-serif;cursor:pointer}
.ccx-b::after{content:'';width:6px;height:6px;border-right:2px solid #5E6E86;border-bottom:2px solid #5E6E86;transform:translateY(-2px) rotate(45deg)}
.ccx-b[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}
.ccx-b:focus-visible,.ccx-b[aria-expanded=true]{outline:none;border-color:#2A6EB5;box-shadow:0 0 0 3px rgba(42,110,181,.15)}
.ccx-b img,.ccx-l img{flex:none;width:20px;height:15px;border-radius:3px;box-shadow:0 0 0 1px rgba(11,22,48,.14)}
.ccx-p{border:1px solid #D5DEEA;border-radius:14px;background:#fff;box-shadow:0 16px 36px -18px rgba(6,14,32,.4);overflow:hidden}
.ccx-p[hidden]{display:none}
.jform .ccx-p input,.ccx-p input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #E6ECF4;border-radius:0;padding:11px 14px;font:400 16px Inter,sans-serif;outline:none;box-shadow:none}
.ccx-l{list-style:none;margin:0;padding:4px 0 6px;max-height:236px;overflow:auto;overscroll-behavior:contain;color:#0B1630}
.ccx-l li[role=option]{display:flex;align-items:center;gap:10px;padding:9px 14px;font-size:15px;cursor:pointer}
.ccx-l li[role=option]:hover,.ccx-l li.on{background:#EEF4FC}
.ccx-l li[aria-selected=true]{font-weight:700}
.ccx-l em{margin-left:auto;font-style:normal;font-weight:600;color:#5E6E86}
.ccx-g{padding:9px 14px 3px;font-size:12px;font-weight:600;color:#64748B}
.ccx-n{padding:12px 14px;font-size:14px;color:#5E6E86}`;
  const row = (c, cur, g) => `<li role="option" id="ccx-${g}-${c[0]}" data-cc="${c[0]}" aria-selected="${c[0] === cur}"><img src="${FLAG(c[0])}" alt="" width="20" height="15" loading="lazy"><span>${esc(c[1])}</span><em>+${c[2]}</em></li>`;
  const list = (cur, q) => { q = String(q || '').trim().toLowerCase().replace(/^\+/, '');
    if (!q) return `<li class="ccx-g" role="presentation">Common countries</li>${CC_TOP.map(k => row(CC_BY[k], cur, 't')).join('')}<li class="ccx-g" role="presentation">All countries</li>${CC_ALL.map(c => row(c, cur, 'a')).join('')}`;
    const hit = CC_ALL.filter(c => /^\d+$/.test(q) ? c[2].startsWith(q) : c[1].toLowerCase().split(/[\s(-]+/).some(w => w.startsWith(q)) || c[1].toLowerCase().startsWith(q) || c[0].toLowerCase() === q);
    return hit.length ? hit.map(c => row(c, cur, 'a')).join('') : '<li class="ccx-n" role="presentation">No country found</li>'; };
  /* number typed after the chosen country code -> the full number. India: a 10-digit number (0, 91 or +91 in front is fine).
   * A number typed with + or 00 in front keeps its own code. */
  function number(k, v) {
    const raw = String(v || '').trim(), d = raw.replace(/\D/g, ''), cc = (CC_BY[k] || CC_BY.IN)[2]; if (!d) return '';
    if (/^\+|^00/.test(raw)) { const n = raw.startsWith('00') ? d.slice(2) : d; return /^[1-9]\d{7,14}$/.test(n) ? n : ''; }
    if (cc === '91') { const n = d.replace(/^(91|0)(?=\d{10}$)/, ''); return n.length === 10 ? '91' + n : /^[1-9]\d{10,14}$/.test(d) ? d : ''; }
    let n = d.replace(/^0+/, ''); if (n.startsWith(cc) && n.length - cc.length >= 8) n = n.slice(cc.length);   // country code typed again
    return /^[1-9]\d{7,14}$/.test(cc + n) ? cc + n : '';
  }
  const iso = i => i.dataset.cc || 'IN';
  const err = i => iso(i) === 'IN' ? 'Please enter your 10-digit mobile number, or choose your country code if your number is from outside India.' : `Please check the mobile number for ${CC_BY[iso(i)][1]} (+${CC_BY[iso(i)][2]}).`;
  function attach(input, k, onPick) {
    if (!input || input.closest('.ccx-ph')) return;
    if (!document.getElementById('ccx-css')) { const st = document.createElement('style'); st.id = 'ccx-css'; st.textContent = css; document.head.appendChild(st); }
    if (!CC_BY[k]) k = 'IN';
    const lb = input.closest('label'), w = document.createElement('span'), b = document.createElement('button'), p = document.createElement('div');
    if (lb) lb.htmlFor = input.id;   // a tap on the label goes to the number, not to the country button
    w.className = 'ccx-ph'; input.replaceWith(w); b.type = 'button'; b.className = 'ccx-b'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false');
    p.className = 'ccx-p'; p.hidden = true;
    p.innerHTML = '<input type="search" placeholder="Search country or code" aria-label="Search country or code" autocomplete="off" role="combobox" aria-controls="ccxl" aria-expanded="true"><ul class="ccx-l" id="ccxl" role="listbox" aria-label="Country code"></ul>';
    w.append(b, input); (lb || w).after(p);
    const q = p.querySelector('input'), ul = p.querySelector('ul'); let act = -1;
    const set = x => { const c = CC_BY[x]; input.dataset.cc = x; b.innerHTML = `<img src="${FLAG(x)}" alt="" width="20" height="15"><b>+${c[2]}</b>`; b.setAttribute('aria-label', `Country code: ${c[1]} +${c[2]}`); };
    const opts = () => [...ul.querySelectorAll('[role=option]')];
    const mark = i => { const o = opts(); o.forEach(x => x.classList.remove('on')); act = Math.max(0, Math.min(i, o.length - 1)); if (o[act]) { o[act].classList.add('on'); o[act].scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', o[act].id); } };
    const draw = () => { ul.innerHTML = list(iso(input), q.value); act = -1; q.removeAttribute('aria-activedescendant'); if (q.value.trim()) mark(0); };
    const shut = back => { p.hidden = true; b.setAttribute('aria-expanded', 'false'); if (back) b.focus(); };
    const pick = x => { if (!CC_BY[x]) return; set(x); shut(); input.focus(); if (onPick) onPick(x); };
    b.onclick = e => { e.preventDefault(); if (!p.hidden) return shut(); q.value = ''; draw(); p.hidden = false; b.setAttribute('aria-expanded', 'true'); q.focus({ preventScroll: true }); };
    q.oninput = e => { e.stopPropagation(); draw(); };
    q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark(act + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Enter') { e.preventDefault(); const o = opts()[act]; if (o) pick(o.dataset.cc); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(true); } };
    ul.onclick = e => { const o = e.target.closest('[role=option]'); if (o) pick(o.dataset.cc); };
    document.addEventListener('click', e => { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) shut(); });
    set(k);
  }
  return { attach, number, iso, err, full: i => number(iso(i), i.value) };
})();
