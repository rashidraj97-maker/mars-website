/* "Share" on every course card: a small window asks for Name, Email and/or WhatsApp number (at least one of the two)
 * and sends the course details: fee, duration, next batch, payment options, outline PDF link, demo class link (only when the
 * course has one), the course page link, office address, hours and phone numbers.
 * The email is written and sent by the MARS server (action shareCourse) from the sheet; WhatsApp opens on the visitor's phone/PC
 * with the same details ready to send (sending from MARS's own number would need the WhatsApp Business API). */
(function () {
  if (window.__marsShare) return; window.__marsShare = true;
  const PREVIEW = !!window.MARS_SHARE_PREVIEW;
  /* Installments with their amounts and EMI charge (from the EMI Plans tab) in every share; offers never apply to installments (live 19 Dec 2026). */
  const EMI_ON = true;
  // one EMI plan -> { n, total, extra, amounts } (amounts worked out like the server does when only the first payment is known)
  const toPlan = p => { if (!p || !(p.n > 1) || !(p.total > 0)) return null;
    let a = Array.isArray(p.amounts) && p.amounts.length === p.n ? p.amounts.map(Number) : null;
    if (!a) { const first = Number(p.first) || Math.ceil(p.total / p.n), rest = p.total - first, each = Math.floor(rest / (p.n - 1)); a = [first]; for (let i = 1; i < p.n; i++) a.push(i === p.n - 1 ? rest - each * (p.n - 2) : each); }
    return { n: p.n, total: Number(p.total), extra: Number(p.extra) || 0, amounts: a }; };
  /* Advanced Excel courses: "Basic Excel is included complimentary with this course." near the top of the WhatsApp message (live 20 Dec 2026) */
  const BXL_LINE = 'Basic Excel is included complimentary with this course.';
  /* WhatsApp number: a hint line under the box, too long to fit inside it as placeholder text (live 22 Dec 2026) */
  const WA_HINT = '10-digit mobile number; country code mandatory for international numbers';
  /* Country code picker in front of the WhatsApp number (India +91 by default; any country can be chosen).
   * Preview: ?preview=cc (kept while browsing, ?preview=off turns it off); CC_LIVE = true shows it to everyone. */
  const CC_LIVE = false;
  const CC_ON = (() => { let on = CC_LIVE; const q = location.search;
    try { if (/[?&]preview=cc\b/.test(q)) sessionStorage.setItem('mars_pv_cc', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_cc'); if (sessionStorage.getItem('mars_pv_cc') === '1') on = true; }
    catch (e) { if (/[?&]preview=cc\b/.test(q)) on = true; }
    return on; })();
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
  // flag pictures: open-source flag-icons set (MIT licence, assets/flags/LICENSE.txt); full address so the app can show them too
  const FLAG = k => `${SITE_URL}/assets/flags/${k.toLowerCase()}.png`;
  const ccRow = (c, cur) => `<li role="option" id="shp-cc-${c[0]}" data-cc="${c[0]}" aria-selected="${c[0] === cur}"><img src="${FLAG(c[0])}" alt="" width="20" height="15" loading="lazy"><span>${esc(c[1])}</span><em>+${c[2]}</em></li>`;
  const ccList = (cur, q) => { q = String(q || '').trim().toLowerCase().replace(/^\+/, '');
    if (!q) return `<li class="sc-ccg" role="presentation">Common countries</li>${CC_TOP.map(k => ccRow(CC_BY[k], cur)).join('')}<li class="sc-ccg" role="presentation">All countries</li>${CC_ALL.map(c => ccRow(c, cur)).join('')}`;
    const hit = CC_ALL.filter(c => /^\d+$/.test(q) ? c[2].startsWith(q) : c[1].toLowerCase().split(/[\s(-]+/).some(w => w.startsWith(q)) || c[1].toLowerCase().startsWith(q) || c[0].toLowerCase() === q);
    return hit.length ? hit.map(c => ccRow(c, cur)).join('') : '<li class="sc-ccn" role="presentation">No country found</li>'; };
  // number typed after the chosen country code -> full number for wa.me ('' = not valid). A number typed with + or 00 in front keeps its own code.
  const waNumCC = (k, v) => { const raw = String(v || '').trim(), d = raw.replace(/\D/g, ''), cc = (CC_BY[k] || CC_BY.IN)[2];
    if (!d) return '';
    if (/^\+|^00/.test(raw) || cc === '91') return waNum(raw);   // India: 10-digit mobile, as before
    let n = d.replace(/^0+/, ''); if (n.startsWith(cc) && (cc + n).length > 15) n = n.slice(cc.length);   // country code typed twice
    return /^[1-9]\d{7,14}$/.test(cc + n) ? cc + n : ''; };
  const ADDRESS = 'Ground Floor, P-74, Nani Gopal Roy Chowdhury Avenue, CIT Road, Kolkata – 700014';
  const FIRST_PHONE = '98702 59245';   // shown first in the share message, before the numbers from the sheet
  const SITE_URL = 'https://marstraining.in', APP_URL = 'https://app.marstraining.in/?install=1';
  const digits = p => String(p).replace(/\D/g, '').slice(-10);
  // WhatsApp number typed in the Share box -> full number with country code for wa.me ('' = not valid)
  // 10-digit Indian mobile (also with 0 or 91 in front) -> 91XXXXXXXXXX; '+' or '00' in front, or 11-15 digits -> kept as an international number
  const waNum = v => { const raw = String(v || '').trim(), d = raw.replace(/\D/g, '');
    if (!d) return '';
    if (/^\+|^00/.test(raw)) { const n = raw.startsWith('00') ? d.slice(2) : d; return /^[1-9]\d{7,14}$/.test(n) ? n : ''; }
    const ind = d.replace(/^(91|0)(?=\d{10}$)/, '');
    if (/^[6-9]\d{9}$/.test(ind)) return '91' + ind;
    return /^[1-9]\d{10,14}$/.test(d) ? d : ''; };
  const waShow = n => n.startsWith('91') && n.length === 12 ? '+91 ' + n.slice(2, 7) + ' ' + n.slice(7) : '+' + n;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const isAdvExcel = t => /^advanced? excel\b/.test(norm(t));   // Advanced Excel, ... with AI, ... & Gen Ai, ... for HR Professionals
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let D = null; const catP = fetch((window.MARS_AI_API || '') + '/api/catalog').then(r => r.json()).then(d => { D = d; }).catch(() => {});   // fees, offers, EMI plans

  const ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  // add "Share" after Enquire on every card (cards are drawn and re-drawn by the filters)
  const addLinks = () => document.querySelectorAll('.cc4 .lk').forEach(lk => {
    if (lk.querySelector('[data-share]')) return;
    const t = lk.closest('.cc4').querySelector('h3'); if (!t) return;
    const tag = lk.querySelector('button') ? 'button type="button"' : 'a href="#"';   // the app's links are buttons
    lk.insertAdjacentHTML('beforeend', `<${tag} data-share="${esc(t.textContent.trim())}">${ICON}Share</${tag.split(' ')[0]}>`);
  });
  new MutationObserver(addLinks).observe(document.body, { childList: true, subtree: true }); addLinks();

  // demo videos: the website already has them (demoFor); the app fetches the same list from the MARS server
  let APP_DEMOS = null;
  const API = window.APP_CONFIG && window.APP_CONFIG.API_URL;
  if (typeof demoFor !== 'function' && API) fetch(API + '?action=demos').then(r => r.json()).then(d => { APP_DEMOS = (d && d.demos) || []; }).catch(() => {});
  const demoLink = title => {
    let v = null;
    try { if (typeof demoFor === 'function') v = demoFor(title); } catch (e) {}
    if (!v && APP_DEMOS) v = APP_DEMOS.find(x => x && x.course && norm(x.course) === norm(title));
    return v && /^[\w-]+$/.test(v.id || '') ? (v.kind === 'yt' ? 'https://youtu.be/' + v.id : 'https://drive.google.com/file/d/' + v.id + '/view') : '';
  };
  const siteOutline = t => { try { return typeof outlineFor === 'function' ? outlineFor(t) || outlineFor(String(t).trim()) : ''; } catch (e) { return ''; } };   // the website's own outline list
  const day = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? +m[3] + ' ' + MON[+m[2] - 1] : ''; };
  const nice = t => String(t || '').toLowerCase().replace(/\b(sat|sun|mon|tue|wed|thu|fri)\b/g, w => w[0].toUpperCase() + w.slice(1)).replace(/(\d)\s*(am|pm)\b/g, (m, d, x) => d + ' ' + x.toUpperCase()).replace(/\s*,\s*/g, ', ').replace(/(\d)\s*to\s*(\d)/g, '$1 – $2');

  // everything the message needs for one course (website: its own data; app: MARS_SHARE_INFO)
  function details(title, card) {
    const c = D && D.courses ? D.courses.find(x => norm(x.t) === norm(title)) : null;
    let w = null; try { if (typeof catOf === 'function') w = catOf(title); } catch (e) {}
    const app = window.MARS_SHARE_INFO ? window.MARS_SHARE_INFO(title) || {} : {};
    const out = card && card.querySelector('.lk a[download]');
    const fee = app.fee || (c ? c.fee : w && w.fee) || 0, price = app.price || (c ? c.price : w && w.price) || fee;
    const offEnd = app.offEnd || (c && c.offEnd) || '';
    const batch = app.batch || (D && D.batches || []).find(b => norm(b.course) === norm(title)) || (w && w.batch) || null;
    const emi = app.emi || (w && w.emi) || (c && c.emi || []).map(p => p.n);
    const plans = (app.plans || (c && c.emi) || []).map(toPlan).filter(Boolean).filter((p, i, a) => a.findIndex(q => q.n === p.n) === i).sort((x, y) => x.n - y.n);
    return { title, fee, price, offEnd, dur: app.dur || (c && c.dur) || '', batch, emi: [...new Set(emi)].filter(n => n > 1), plans,
      outline: app.outline || siteOutline(title) || (out ? out.href : ''), demo: demoLink(title),
      hours: (D && D.hours) || ['Mon to Thu: 10:30 AM – 7:30 PM', 'Friday: On call', 'Sat & Sun: 9:30 AM – 6:30 PM'],
      phones: [FIRST_PHONE, ...((D && D.phones) || ['74396 02303', '70444 70064'])].filter((p, i, a) => a.findIndex(q => digits(q) === digits(p)) === i) };
  }
  const slug = t => norm(String(t || '').replace(/\+\+/g, 'pp')).replace(/ /g, '-');   // same as site.js slugOf (C++ -> cpp)
  const dl = u => { const m = /\/d\/([\w-]{20,})|[?&]id=([\w-]{20,})/.exec(u || ''); return m ? 'https://drive.google.com/uc?export=download&id=' + (m[1] || m[2]) : u; };
  const phone = p => { const d = String(p).replace(/\D/g, '').slice(-10); return d.length === 10 ? '+91 ' + d.slice(0, 5) + ' ' + d.slice(5) : p; };

  /* The message (WhatsApp formatting: *bold*). Only lines that apply to this course are included. */
  function message(x, name) {
    const L = [];
    L.push(`Hi ${name ? name.split(/\s+/)[0] : 'there'} 👋`, 'Greetings from *MARS Training & Solution*!', '', `Thank you for your interest in *${x.title}*. Here are the complete course details:`, '');
    if (isAdvExcel(x.title)) L.push(`🎁 *${BXL_LINE}*`, '');
    if (x.fee) L.push(x.price < x.fee ? `💰 *Fee:* ${inr(x.price)} ~${inr(x.fee)}~ (${Math.round((1 - x.price / x.fee) * 100)}% off${x.offEnd ? ', offer till ' + day(x.offEnd) : ''})` : `💰 *Fee:* ${inr(x.fee)}`);
    else L.push('💰 *Fee:* please call us');
    if (x.dur) L.push(`⏳ *Duration:* ${x.dur}`);
    if (x.batch && x.batch.start) L.push(`📅 *Next batch:* ${day(x.batch.start)}${x.batch.timing ? ' · ' + nice(x.batch.timing) : ''}${x.batch.left > 0 && x.batch.left <= 5 ? ` (only ${x.batch.left} seats left)` : ''}`);
    if (EMI_ON && x.plans.length) {
      L.push('💳 *Pay in installments (EMI):*');
      x.plans.forEach(p => L.push(`• ${p.n} installments: ${p.amounts.map(inr).join(' + ')} = ${inr(p.total)}${p.extra ? ` (includes ${inr(p.extra)} EMI charge)` : ''}`));
      L.push(x.price < x.fee ? `_The offer price is for full payment only. Installments are on the regular fee of ${inr(x.fee)} plus the EMI charge; no discount or offer applies to them._` : '_No discount or offer applies to installment payments._');
    } else if (x.emi.length) L.push(`💳 *Easy payment:* pay in ${x.emi.join(' or ')} installments`);
    L.push('🏫 Live online from anywhere, or classroom in Kolkata', '🎓 Certificate on completion', '');
    L.push(`📄 *Course outline (PDF):*\n${x.outline ? dl(x.outline) : 'ask us and we will send it'}`);
    if (x.demo) L.push(`▶️ *Watch a demo class:*\n${x.demo}`);
    L.push(`🔎 *See full course details:*\n${SITE_URL}/course/${slug(x.title)}`, `📚 *Explore other courses:*\n${SITE_URL}/courses`, '');
    L.push(`🌐 *Visit our website:*\n${SITE_URL}`, `📲 *Download the MARS app:*\n${APP_URL}`, '');
    L.push(`📍 ${ADDRESS}`, '', `🕘 ${x.hours.join(' | ')}`, '', `📞💬 *Call / WhatsApp:*\n${x.phones.map(phone).join(' | ')}`, '', 'Reply to this message or call us to book your seat. 🙂');
    return L.join('\n');
  }

  const css = `#shp{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:16px;font:15px/1.45 Inter,system-ui,sans-serif;color:#0B1630}
#shp[hidden]{display:none}#shp .sc-bg{position:absolute;inset:0;background:rgba(6,14,32,.55);backdrop-filter:blur(3px)}
#shp .sc-win{position:relative;width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fff;border-radius:22px;box-shadow:0 40px 90px -20px rgba(0,0,0,.5);animation:shp .35s cubic-bezier(.2,1,.3,1)}
@keyframes shp{from{opacity:0;transform:translateY(14px) scale(.97)}}
#shp .sc-head{padding:20px 22px 16px;background:linear-gradient(140deg,#06122A,#123170 60%,#2A6EB5);color:#fff;position:relative}
#shp .sc-head small{display:block;color:#AFC0DE;font-size:12px;letter-spacing:.06em;text-transform:uppercase;font-weight:700}
#shp .sc-head h3{margin:4px 0 2px;font:800 21px/1.2 "Plus Jakarta Sans",Inter,sans-serif;color:#fff}
#shp .sc-head p{margin:0;color:#C9D6EE;font-size:13.5px}
#shp .sc-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,.15);color:#fff;font-size:19px;cursor:pointer}
#shp form{margin:0!important;padding:18px 22px 20px!important;display:grid;gap:12px;background:none;box-shadow:none;border:0;max-width:none}
#shp label{display:grid;gap:5px;font-size:13px;font-weight:600;color:#33415C}
#shp label i{font-style:normal;font-weight:500;color:#8A97AB}
#shp input{font:15px Inter,sans-serif;padding:11px 13px;border:1px solid #D5DEEA;border-radius:12px;outline:none}
#shp input:focus{border-color:#2A6EB5;box-shadow:0 0 0 3px rgba(42,110,181,.15)}
#shp .sc-hint{font-size:12px;font-weight:500;line-height:1.4;color:#5E6E86}
#shp .sc-fld{display:grid;gap:5px}#shp .sc-ph{display:flex;gap:8px}#shp .sc-ph input{flex:1;min-width:0}
#shp .sc-cc{flex:none;display:flex;align-items:center;gap:8px;padding:0 12px 0 12px;border:1px solid #D5DEEA;border-radius:12px;background:#F7F9FC;color:#0B1630;font:600 15px Inter,sans-serif;cursor:pointer}
#shp .sc-cc::after{content:'';width:6px;height:6px;border-right:2px solid #5E6E86;border-bottom:2px solid #5E6E86;transform:translateY(-2px) rotate(45deg)}
#shp .sc-cc[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}
#shp .sc-cc:focus-visible,#shp .sc-cc[aria-expanded=true]{outline:none;border-color:#2A6EB5;box-shadow:0 0 0 3px rgba(42,110,181,.15)}
#shp .sc-cc img,#shp .sc-ccl img{flex:none;border-radius:3px;box-shadow:0 0 0 1px rgba(11,22,48,.14)}
#shp .sc-ccp{border:1px solid #D5DEEA;border-radius:14px;background:#fff;box-shadow:0 16px 36px -18px rgba(6,14,32,.4);overflow:hidden}
#shp .sc-ccp[hidden]{display:none}
#shp input.sc-ccs{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #E6ECF4;border-radius:0;padding:11px 13px}
#shp input.sc-ccs:focus{box-shadow:none}
#shp .sc-ccl{list-style:none;margin:0;padding:4px 0 6px;max-height:236px;overflow:auto;overscroll-behavior:contain}
#shp .sc-ccl li[role=option]{display:flex;align-items:center;gap:10px;padding:8px 13px;font-size:14px;cursor:pointer}
#shp .sc-ccl li[role=option]:hover,#shp .sc-ccl li.on{background:#EEF4FC}
#shp .sc-ccl li[aria-selected=true]{font-weight:700}
#shp .sc-ccl em{margin-left:auto;font-style:normal;font-weight:600;color:#5E6E86}
#shp .sc-ccg{padding:9px 13px 3px;font-size:12px;font-weight:600;color:#8A97AB}
#shp .sc-ccn{padding:12px 13px;font-size:13.5px;color:#5E6E86}
#shp .sc-note{font-size:12.5px;color:#5E6E86;background:#F4F7FC;border-radius:10px;padding:8px 11px}
#shp .sc-err{color:#B91C1C;font-size:13px;font-weight:600}
#shp .sc-go{border:0;border-radius:14px;padding:13px;font:700 15px Inter,sans-serif;color:#fff;background:linear-gradient(100deg,#2A6EB5,#7B61FF);cursor:pointer}
#shp .sc-go:disabled{opacity:.6}
#shp .sc-ok{padding:20px 22px 22px}#shp .sc-ok h4{margin:0 0 6px;font:800 18px "Plus Jakarta Sans",Inter,sans-serif}
#shp .sc-ok ul{margin:0 0 12px;padding-left:18px;font-size:14px}
#shp .sc-st{margin:0 0 10px;font-size:14px}#shp .sc-bad{color:#B91C1C}#shp details summary{cursor:pointer;font-weight:600;color:#2A6EB5;font-size:13.5px}
#shp pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12.5px/1.5 Inter,sans-serif;background:#F4F7FC;border:1px solid #E1E8F2;border-radius:12px;padding:12px;margin:8px 0 0;max-height:260px;overflow:auto}
@media(max-width:560px){#shp{place-items:end center;padding:0}#shp .sc-win{width:100%;border-radius:22px 22px 0 0}}`;

  // The website fetches the outline and demo lists from the MARS server a moment after the page opens. Start that as soon as
  // the Share window opens and, if the visitor is quicker, wait for it (at most 4 s) so the message always has the outline link.
  let readyP = null;
  const ready = () => readyP || (readyP = Promise.race([Promise.all([catP,
    typeof loadOutlines === 'function' && typeof OUTLINES === 'object' && !Object.keys(OUTLINES).length ? loadOutlines() : 0,
    typeof loadDemos === 'function' && typeof DEMOS !== 'undefined' && !DEMOS.length ? loadDemos() : 0]).catch(() => {}), new Promise(r => setTimeout(r, 4000))]));
  let root;
  function open(title, card) {
    ready();
    if (!root) { root = document.createElement('div'); root.id = 'shp'; document.body.appendChild(root); const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
    root.hidden = false; document.body.style.overflow = 'hidden';
    root.innerHTML = `<div class="sc-bg" data-x></div><div class="sc-win" role="dialog" aria-modal="true" aria-labelledby="shp-t">
      <div class="sc-head"><button type="button" class="sc-x" data-x aria-label="Close">×</button><small>Share course details</small><h3 id="shp-t">${esc(title)}</h3>
      <p>We'll send the outline, fee, duration, office address, timings and contact numbers.</p></div>
      <form novalidate><label><span>Person name <i>(optional)</i></span><input name="name" autocomplete="name" placeholder="e.g. Rahul Sharma"></label>
      <label><span>Email ID</span><input name="email" type="email" autocomplete="email" placeholder="name@example.com"></label>
      ${CC_ON ? `<div class="sc-fld"><label for="shp-wa">WhatsApp number</label><div class="sc-ph">` +
        `<button type="button" class="sc-cc" aria-haspopup="listbox" aria-expanded="false" aria-label="Country code: India +91"><img src="${FLAG('IN')}" alt="" width="20" height="15"><b class="sc-ccv">+91</b></button><input type="hidden" name="cc" value="IN">` +
        `<input id="shp-wa" name="wa" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="Mobile number" aria-describedby="shp-wah"></div>` +
        `<div class="sc-ccp" hidden><input class="sc-ccs" type="search" placeholder="Search country or code" aria-label="Search country or code" autocomplete="off" role="combobox" aria-controls="shp-ccl" aria-expanded="true"><ul class="sc-ccl" id="shp-ccl" role="listbox" aria-label="Country code"></ul></div>` +
        `<small class="sc-hint" id="shp-wah">${WA_HINT}</small></div>`
      : `<label><span>WhatsApp number</span><input name="wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="Mobile number" aria-describedby="shp-wah"><small class="sc-hint" id="shp-wah">${WA_HINT}</small></label>`}
      <div class="sc-note">Fill in the email, the WhatsApp number or both. We send to whatever you fill.</div>
      <div class="sc-err" hidden></div><button class="sc-go" type="submit">Send course details</button></form></div>`;
    const f = root.querySelector('form'), er = root.querySelector('.sc-err');
    if (CC_ON) ccPicker(f);
    root.onclick = e => { if (e.target.closest('[data-x]')) close(); };
    f.onsubmit = e => {
      e.preventDefault();
      const name = f.name.value.trim(), email = f.email.value.trim(), waIn = f.wa.value.trim(), wa = CC_ON ? waNumCC(f.cc.value, waIn) : waNum(waIn);
      const fail = m => { er.textContent = m; er.hidden = false; };
      const waErr = () => fail(!CC_ON ? 'Please enter a 10-digit Indian mobile number, or an international number with its country code (e.g. +971 50 123 4567).'
        : f.cc.value === 'IN' ? 'Please enter a 10-digit mobile number, or choose the country code for a number outside India.'
        : `Please check the WhatsApp number for ${CC_BY[f.cc.value][1]} (+${CC_BY[f.cc.value][2]}).`);
      if (CC_ON && waIn && !wa) return waErr();   // a mistyped number: say so, even when no email was given
      if (!email && !wa) return fail('Please fill in an email ID or a WhatsApp number (or both).');
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Please check the email ID.');
      if (waIn && !wa) return waErr();
      const btn = f.querySelector('.sc-go'); btn.disabled = true; btn.textContent = 'Sending…';
      if (details(title, card).outline && D) send(); else ready().then(send);   // outline list or course data (fees, EMI) still loading: wait for it
      function send() {
      const x = details(title, card), msg = message(x, name), waUrl = wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg) : '';
      if (waUrl) window.open(waUrl, '_blank', 'noopener');   // WhatsApp opens with the message ready
      const done = (r, err) => {
        const mailed = r && r.ok && r.emailed;
        root.querySelector('.sc-win').innerHTML = `<div class="sc-head"><button type="button" class="sc-x" data-x aria-label="Close">×</button><small>Share course details</small><h3>${mailed || (wa && !err) ? 'Course details sent ✓' : 'Could not send'}</h3></div>
        <div class="sc-ok">${email ? (mailed ? `<p class="sc-st">📧 Emailed to <b>${esc(email)}</b>, with the course outline PDF attached.</p>` : `<p class="sc-st sc-bad">📧 The email could not be sent${err ? ': ' + esc(err) : ''}.</p>`) : ''}
        ${wa ? `<p class="sc-st">💬 WhatsApp opened with the message for <b>${esc(waShow(wa))}</b>. Press <b>Send</b> there.</p><a class="sc-go" style="display:block;text-align:center;text-decoration:none;margin:4px 0 12px" href="${esc(waUrl)}" target="_blank" rel="noopener">Didn't open? Send on WhatsApp</a>` : ''}
        <details><summary>See the message</summary><pre>${esc(msg)}</pre></details></div>`;
      };
      const API = (window.APP_CONFIG && window.APP_CONFIG.API_URL) || (typeof SITE !== 'undefined' && SITE.api) || '';
      if (!API) return done(null, 'no server');
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'shareCourse', course: title, name, email, wa: wa.startsWith('91') && wa.length === 12 ? wa.slice(2) : wa }) })
        .then(r => r.json()).then(r => done(r, r.ok ? '' : r.error)).catch(() => done(null, 'network error, please try again'));
      }
    };
    setTimeout(() => f.name.focus(), 50);
  }
  // country code list: opens under the number, search by country name or code, arrow keys + Enter, Esc closes the list only
  function ccPicker(f) {
    const btn = f.querySelector('.sc-cc'), pan = f.querySelector('.sc-ccp'), q = pan.querySelector('.sc-ccs'), ul = pan.querySelector('.sc-ccl');
    let act = -1;
    const opts = () => [...ul.querySelectorAll('[role=option]')];
    const mark = i => { const o = opts(); o.forEach(x => x.classList.remove('on')); act = Math.max(0, Math.min(i, o.length - 1));
      if (o[act]) { o[act].classList.add('on'); o[act].scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', o[act].id); } };
    const draw = () => { ul.innerHTML = ccList(f.cc.value, q.value); act = -1; q.removeAttribute('aria-activedescendant'); if (q.value.trim()) mark(0); };
    const shut = back => { pan.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); };
    const pick = k => { const c = CC_BY[k]; if (!c) return; f.cc.value = k; btn.querySelector('img').src = FLAG(k); btn.querySelector('.sc-ccv').textContent = '+' + c[2];
      btn.setAttribute('aria-label', `Country code: ${c[1]} +${c[2]}`); shut(); f.wa.focus(); };
    btn.onclick = () => { if (!pan.hidden) return shut(); q.value = ''; draw(); pan.hidden = false; btn.setAttribute('aria-expanded', 'true');
      const sel = ul.querySelector('[aria-selected="true"]'); if (sel) sel.scrollIntoView({ block: 'nearest' }); q.focus(); };
    q.oninput = draw;
    q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark(act + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Enter') { e.preventDefault(); const o = opts()[act]; if (o) pick(o.dataset.cc); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(true); } };
    ul.onclick = e => { const o = e.target.closest('[role=option]'); if (o) pick(o.dataset.cc); };
    f.closest('.sc-win').addEventListener('click', e => { if (!pan.hidden && !e.target.closest('.sc-ccp, .sc-cc')) shut(); });
  }
  function close() { root.hidden = true; root.innerHTML = ''; document.body.style.overflow = ''; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root && !root.hidden) close(); });
  document.addEventListener('click', e => { const a = e.target.closest('[data-share]'); if (!a) return; e.preventDefault(); e.stopImmediatePropagation(); open(a.dataset.share, a.closest('.cc4') || [...document.querySelectorAll('.cc4')].find(c => (c.querySelector('h3') || {}).textContent === a.dataset.share)); }, true);
})();
