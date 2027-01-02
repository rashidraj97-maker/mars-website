/**
 * marstraining.in – static website + "Ask MARS AI" chat API.
 * Static files are served straight from the assets; this code only runs for /api/* (and for paths with no file).
 *   GET  /api/catalog  compact course data (fees, offer, batches, EMI, hours) for the chat widget
 *   GET  /api/gallery  photo albums from the Drive folder "MARS Website Gallery" (saved copy, so the Gallery page shows them at once)
 *   GET  /course/<slug> Courses page with that course's link preview; the page opens the course (used by Share links)
 *                       Also the course's own page for Google: course name as the heading, description, Course schema
 *   GET  /sitemap-courses.xml  every course link, from the live course list (robots.txt points to it)
 *   GET  /api/jobs     live job alerts (Jooble; Adzuna and Careerjet switched off), see the jobs section below
 *   POST /api/chat     { messages: [{ role: 'user'|'assistant', content }] } -> { ok, reply, courses: [titles], callback, cert }
 * AI: Cloudflare Workers AI (free daily allowance). If it fails or the allowance is used up, the widget answers from its own rules.
 */
import SEO3 from './course-seo.js';   // SEO plan phase 3: titles, descriptions and full-page content for every other course
const DATA_URL = 'https://script.google.com/macros/s/AKfycbyXxbiBJtACn_OVfPzgAOb0vXe2xJJZUjW0ouAekolDCbmyvLh4OVPH4QVZKEcaXm72/exec?action=data';
const MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';
const ORIGINS = /^https:\/\/(www\.)?marstraining\.in$|^http:\/\/localhost(:\d+)?$/;
const CACHE_SECS = 600, MAX_MSGS = 8, MAX_LEN = 600, RATE_PER_10MIN = 40;

// Programmes made of modules (same list as the website's "Modules" window)
const DA = ['Advanced Excel', 'Excel VBA', 'Power BI', 'SQL', 'Python'], MIS = ['Advanced Excel', 'Excel VBA', 'Power BI'];
const MODULES = { 'data analytics': DA, 'data analytics with ai': DA.concat('Generative AI'), 'business analytics': DA.concat('Machine Learning'),
  'business analytics with gen ai': DA.concat('Machine Learning', 'Generative AI'), 'mis specialist': MIS, 'mis specialist with gen ai': MIS.concat('Generative AI'), 'mis with gen ai': MIS.concat('Generative AI'),
  'ms office': ['MS Word', 'MS PowerPoint', 'MS Excel'], 'ms office with gen ai': ['MS Excel', 'MS PowerPoint', 'MS Word', 'Generative AI'], 'complete ms office': ['MS Excel', 'MS PowerPoint', 'MS Word', 'MS Outlook'], 'advanced excel with ai': ['Advanced Excel', 'Generative AI'] };
const normT = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/* Course duration as typed in the Courses sheet, tidied for display: "1 Month(10 hours)" -> "1 month (10 hours)", "18 -20" -> "18–20", "60hours" -> "60 hours" */
const tidyDur = s => String(s || '').trim().replace(/\bMonths?\b/g, m => m.toLowerCase()).replace(/(\d)\s*[-–]\s*(\d)/g, '$1–$2').replace(/(\d)\s*(?:hours?|hrs?)\b\.?/gi, (m, d) => d + ' hours').replace(/\s*\(\s*/g, ' (').replace(/\s*\)/g, ')').replace(/\s{2,}/g, ' ');

const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra) });
const num = v => Number(String(v == null ? '' : v).replace(/[^\d.]/g, '')) || 0;
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const isoDay = v => { const s = String(v || '').trim(); let m = s.match(/^(\d{4})-(\d\d)-(\d\d)/); if (m) return `${m[1]}-${m[2]}-${m[3]}`; m = s.match(/^(\d{1,2})[-/ ]([A-Za-z]{3})[-/ ](\d{4})/); if (m) { const mi = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3; if (mi >= 0) return `${m[3]}-${String(mi + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`; } m = s.match(/^(\d\d)\/(\d\d)\/(\d{4})/); if (m) return `${m[3]}-${m[2]}-${m[1]}`; const t = Date.parse(s); return isNaN(t) ? '' : new Date(t + 5.5 * 3600e3).toISOString().slice(0, 10); };   // also "Tue Nov 10 2026 00:00:00 GMT+0530"
const niceDay = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? `${+m[3]} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1]} ${m[1]}` : ''; };
const todayIst = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

/* ---------- course data (from the MARS ENQUIRY sheet via Apps Script), cached ----------
 * Served from a saved copy so pages stay fast. A copy older than FRESH_SECS is refreshed in the background,
 * so a change in the sheet (offer, batches, fees) reaches the offer window and the chat within about a minute. */
let memo = null, refreshing = null;
const CAT_KEY = 'https://marstraining.in/__ai/catalog-v2', FRESH_SECS = 60;
/* GET /api/sheet?action=<read action>: the Apps Script's public read-only answers, cached at the edge so pages get them in
   about 0.1 s instead of 2-3 s. Refreshed in the background once a copy is over a minute old (sheet edits show within about
   a minute). Same answers the Apps Script already gives anyone; form submissions still go straight to the Apps Script. */
const SHEET_API = DATA_URL.split('?')[0], SHEET_ACTIONS = new Set(['data', 'offers', 'clients', 'outlines', 'demos', 'jobs', 'corpform']), SHEET_FRESH = 60;
/* After a quiet spell the saved copy can be hours old. If it is older than OLD_SECS the visitor waits for the sheet's current
   answer (2-3 s, "Loading fee…" shows meanwhile) instead of being given the old one. If the sheet does not answer in
   WAIT_SECS, the saved copy is still used, so the page never stays empty. */
const OLD_SECS = 300, WAIT_SECS = 7;
const waitFor = (p, secs) => { let t; return Promise.race([p, new Promise(r => { t = setTimeout(r, secs * 1000); })]).finally(() => clearTimeout(t)); };
const sheetMemo = {}, sheetBusy = {};
/* The same saved answers for every visitor, wherever they connect from (Cloudflare KV, binding SHARED). The edge cache above is separate in
   each data centre and is dropped when nobody visits; without this copy the next visitor waited 6-9 s for the sheet.
   Written at most every 15 minutes per answer. Without the binding everything works as before. */
let KV = null;
const kvRead = async k => { if (!KV) return null; try { return await KV.get(k, 'json'); } catch (e) { return null; } };
const kvWrite = async (k, v) => { if (!KV) return; try { const o = await KV.get(k, 'json'); if (!o || v.at - o.at > 900e3) await KV.put(k, JSON.stringify(v)); } catch (e) { console.log('shared copy', k, String(e && e.message || e)); } };
async function sheetLoad(action) {
  const r = await fetch(SHEET_API + '?action=' + action, { redirect: 'follow', cf: { cacheTtl: 0 } });
  const body = await r.text(); JSON.parse(body);                     // only keep real JSON answers
  const at = Date.now(); sheetMemo[action] = { at, body };
  await caches.default.put(new Request('https://marstraining.in/__cache/sheet-' + action), new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=604800', 'X-At': String(at) } }));
  await kvWrite('sheet-' + action, sheetMemo[action]);
  return sheetMemo[action];
}
async function sheetAction(action, ctx, maxAge = Infinity) {
  let m = sheetMemo[action], src = 'memo';
  if (!m || Date.now() - m.at > SHEET_FRESH * 1000) {   // nothing in memory, or old: another visit may have saved a newer copy
    const hit = await caches.default.match(new Request('https://marstraining.in/__cache/sheet-' + action)), at = hit ? Number(hit.headers.get('X-At')) || 0 : 0;
    if (hit && (!m || at > m.at)) { src = 'cache'; m = sheetMemo[action] = { at, body: await hit.text() }; } }
  if (!m) { const k = await kvRead('sheet-' + action); if (k && k.at && k.body) { src = 'shared'; m = sheetMemo[action] = k; } }
  if (!m) return { body: (await sheetLoad(action)).body, src: 'sheet' };
  if (Date.now() - m.at > maxAge * 1000) {   // too old to show: this visit gets the current answer
    const load = sheetLoad(action).catch(e => { console.log('sheet wait', action, String(e && e.message || e)); return null; }); ctx.waitUntil(load);
    const f = await waitFor(load, WAIT_SECS); if (f) { m = f; src = 'sheet'; }
  } else if (Date.now() - m.at > SHEET_FRESH * 1000 && !sheetBusy[action]) {
    sheetBusy[action] = sheetLoad(action).catch(e => console.log('sheet refresh', action, String(e && e.message || e))).finally(() => { sheetBusy[action] = null; });
    ctx.waitUntil(sheetBusy[action]);
  }
  return { body: m.body, src, age: Math.round((Date.now() - m.at) / 1000) };
}
/* maxAge (seconds): wait for the sheet when the saved copy is older than this; left out = never wait (the page must open at once) */
/* Course page made from an old saved list: it opens at once, then takes the current fee, batch and links from the refreshed page */
const FRESH_FEE = `<script>addEventListener('load',function(){fetch('/api/catalog',{cache:'reload'}).then(function(){return fetch(location.pathname,{cache:'reload'})}).then(function(r){return r.ok?r.text():''}).then(function(t){if(!t)return;var n=new DOMParser().parseFromString(t,'text/html');['.cp-facts','.cp-box'].forEach(function(k){var a=document.querySelector(k),b=n.querySelector(k);if(a&&b&&a.innerHTML!==b.innerHTML)a.innerHTML=b.innerHTML})}).catch(function(){})})</script>`;
async function catalog(ctx, maxAge = Infinity) {
  if (!memo || Date.now() - memo.at > FRESH_SECS * 1000) {
    const hit = await caches.default.match(new Request(CAT_KEY));
    if (hit) { try { const j = await hit.json(); if (j && j.data && (!memo || j.at > memo.at)) memo = { at: j.at, data: j.data }; } catch (e) { /* ignore a bad copy */ } }
  }
  if (!memo) { const k = await kvRead('catalog-v2'); if (k && k.at && k.data) memo = k; }
  if (!memo) return loadCatalog(ctx);
  if (Date.now() - memo.at > maxAge * 1000) {
    const load = loadCatalog(ctx).catch(e => { console.log('catalog wait', String(e && e.message || e)); return null; }); ctx.waitUntil(load);
    await waitFor(load, WAIT_SECS);
  } else if (Date.now() - memo.at > FRESH_SECS * 1000 && !refreshing) {
    refreshing = loadCatalog(ctx).catch(e => console.log('catalog refresh', String(e && e.message || e))).finally(() => { refreshing = null; });
    ctx.waitUntil(refreshing);
  }
  return memo.data;
}
async function loadCatalog(ctx) {
  const r = await fetch(DATA_URL, { redirect: 'follow', cf: { cacheTtl: 0 } });
  const d = await r.json();
  if (!d || !Array.isArray(d.courses)) throw new Error('no course data');
  const S = d.settings || {}, today = todayIst();
  const courses = d.courses.filter(c => c.Title && num(c.Fee) > 0 && !/^test$/i.test(String(c.Title).trim())).map(c => {
    const t = String(c.Title).trim(), fee = num(c.Fee), price = num(c.Price) || fee, o = c.Offer || null;
    return { t, cat: String(c.Category || ''), dur: tidyDur(c.Duration), fee, price, off: o ? String(o.label || '') : '', offName: o ? String(o.name || '') : '', offEnd: o ? isoDay(o.end) : '',
      badge: String(c.Badge || ''), desc: String(c.Description || '').replace(/\s*\((?:about\s*)?\d+(?:\s*[–-]\s*\d+)?\s*hours\)/gi, '').slice(0, 260), hl: String(c['Highlights (separate with |)'] || '').split('|').map(x => x.trim()).filter(Boolean).slice(0, 6),
      mods: MODULES[normT(t)] || null, emi: ((d.emi || {})[t] || []).map(p => ({ n: p.n, extra: p.extra, total: p.total, first: (p.amounts || [])[0] || Math.ceil(p.total / p.n), amounts: p.amounts || [] })) };
  });
  const batches = (d.batches || []).map(b => ({ course: String(b.course || ''), start: isoDay(b.start), timing: String(b.timing || ''), mode: String(b.mode || ''), left: b.left }))
    .filter(b => b.course && b.start && b.start >= today && b.left !== 0).sort((a, b) => a.start < b.start ? -1 : 1);
  const offer = (d.offers || [])[0] || null;
  const data = {
    at: today, courses, batches,
    offer: offer ? { name: offer.name, text: offer.text, discount: offer.discount, end: isoDay(offer.end) } : null,
    hours: String(S.office_hours || 'Mon to Thu: 10:30 AM – 7:30 PM|Friday: On call|Sat & Sun: 9:30 AM – 6:30 PM').split('|').map(x => x.trim()).filter(Boolean),
    phones: String(S.appointment_phones || '98702 59245|74396 02303|70444 70064').split('|').map(x => x.trim()).filter(x => x.replace(/\D/g, '').length >= 10),
    whatsapp: String(S.whatsapp || '919870259245'), email: 'contactus@marstraining.in', app: String(S.app_url || 'https://app.marstraining.in'),
    lateSmall: num(S.late_fee_small) || 250, lateBig: num(S.late_fee_big) || 500, lateLimit: num(S.late_fee_limit) || 10000,
    popup: { on: /^(yes|on|true|1)$/i.test(String(S.popup_show || '').trim()), until: isoDay(S.popup_until), img: String(S.popup_image || '').trim(), btn: String(S.popup_button || '').trim(), msg: String(S.popup_message || '').trim(), link: String(S.popup_link || '').trim() },   // batch poster popup (Settings tab)
    faqs: (d.faqs || []).filter(f => f.Question && f.Answer).slice(0, 12).map(f => ({ q: String(f.Question).slice(0, 160), a: String(f.Answer).slice(0, 360) }))
  };
  const at = Date.now(); memo = { at, data }; ctx.waitUntil(kvWrite('catalog-v2', { at, data }));
  ctx.waitUntil(caches.default.put(new Request(CAT_KEY), new Response(JSON.stringify({ at, data }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${CACHE_SECS}` } })));
  return data;
}

/* ---------- Gallery albums from the Drive folder (via Apps Script), cached ----------
 * Apps Script takes about 2 seconds to answer, so the Gallery page used to show the Drive albums (e.g. "Corporate Clients")
 * a few seconds after the rest. The worker keeps a saved copy (kept for a day) and refreshes it in the background
 * when it is older than GAL_FRESH, so new uploads still appear within a few minutes. */
let gmemo = null, grefreshing = null;
const GAL_URL = DATA_URL.replace('action=data', 'action=gallery'), GAL_KEY = 'https://marstraining.in/__ai/gallery-v1', GAL_FRESH = 300;
async function gallery(ctx) {
  if (!gmemo) {
    const hit = await caches.default.match(new Request(GAL_KEY));
    if (hit) { try { const j = await hit.json(); if (j && j.data) gmemo = { at: j.at, data: j.data }; } catch (e) { /* ignore a bad copy */ } }
  }
  if (!gmemo) return loadGallery(ctx);
  if (Date.now() - gmemo.at > GAL_FRESH * 1000 && !grefreshing) {
    grefreshing = loadGallery(ctx).catch(e => console.log('gallery refresh', String(e && e.message || e))).finally(() => { grefreshing = null; });
    ctx.waitUntil(grefreshing);
  }
  return gmemo.data;
}
async function loadGallery(ctx) {
  const r = await fetch(GAL_URL, { redirect: 'follow', cf: { cacheTtl: 0 } });
  const d = await r.json();
  if (!d || !Array.isArray(d.events)) throw new Error('no gallery data');
  const data = { ok: true, events: d.events.map(e => ({ t: String(e.t || ''), s: String(e.s || ''), d: String(e.d || ''), y: Number(e.y) || 0,
    ids: (Array.isArray(e.ids) ? e.ids : []).map(String).filter(x => /^[\w-]{10,}$/.test(x)) })).filter(e => e.t && e.ids.length) };
  const at = Date.now(); gmemo = { at, data };
  ctx.waitUntil(caches.default.put(new Request(GAL_KEY), new Response(JSON.stringify({ at, data }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=86400' } })));
  return data;
}

/* ---------- the assistant's brief ---------- */
function systemPrompt(D, recent) {
  const emi = c => c.emi.length ? 'EMI ' + c.emi.map(p => `${p.n} parts (+${inr(p.extra)})`).join(' or ') : 'full payment only';
  const lines = D.courses.map(c => `- ${c.t} | ${c.cat} | ${c.dur} | fee ${inr(c.fee)}${c.price < c.fee ? ` | offer price ${inr(c.price)}` : ''} | ${emi(c)}${c.mods ? ' | modules: ' + c.mods.join(' + ') : ''}`);
  const asked = normT(recent), detail = D.courses.filter(c => asked.includes(normT(c.t)) || (c.mods && c.mods.some(m => asked.includes(normT(m))))).slice(0, 3)
    .map(c => `* ${c.t}: ${c.desc}${c.hl.length ? ' Topics: ' + c.hl.join('; ') + '.' : ''}`);
  const batches = D.batches.length ? D.batches.map(b => `- ${b.course}: starts ${niceDay(b.start)}, ${b.timing}${b.mode ? ', ' + b.mode : ''}${b.left ? `, ${b.left} seats left` : ''}`).join('\n') : '- none announced right now';
  return `You are "MARS Assistant", the friendly course advisor on the website of MARS Training & Solution, an ISO 9001:2015 certified computer and IT training institute in Kolkata, India. Today is ${niceDay(D.at)}.

RULES
- Help only with MARS: courses, fees, offers, batches, EMI, timings, location, certificates, enrolling, corporate training. For anything else, politely say you can only help with MARS courses.
- Use ONLY the facts below. Never invent courses, fees, discounts, dates, trainers, placements or job guarantees. If a fact is not listed, say you are not sure and suggest WhatsApp or a call back.
- Reply in the same language and script as the visitor (English, Hindi, Hinglish or Bengali).
- Be short and warm: 2 to 5 sentences, or a short "- " bullet list. Use **bold** for course names and prices. Write natural sentences: never copy the fact lines or use "|" separators. No tables, no headings, no links (buttons and course cards are added for you).
- Fees: give the offer price when there is one, plus the regular fee and the offer end date. The offer applies to full payment; EMI is on the regular fee plus the EMI extra.
- Never mention course hours; give the duration in months only.
- Late fee: an installment paid after its due date + 5 days gets ${inr(D.lateSmall)} added (course total up to ${inr(D.lateLimit)}) or ${inr(D.lateBig)} (above).
- To enroll, the visitor taps the Enroll button (opens our app). For a human: WhatsApp us or ask for a call back.
- You cannot see student records yourself, but this chat can fetch a certificate. Never say you are not able or not authorized to help with a certificate. If the visitor wants their own certificate (download, copy, hard copy, lost, when ready), ask them to type their Enrollment ID (looks like MARS-2611-0012) and the mobile number they enrolled with, right here in the chat (for a certificate issued before November 2026: the certificate ID printed on it), and add [[certificate]]. Add [[certificate]] also when someone asks how to verify a MARS certificate.
- Finish EVERY reply with one last line exactly like [[courses: Exact Title | Exact Title]] naming at most 2 course titles from the list: only the course the visitor asked about, or the one or two you recommend most (or [[courses: ]] if none, and always [[courses: ]] for certificate questions). Add [[callback]] ONLY when the visitor explicitly asks to be called or contacted, never on your own.

FACTS
Offer: ${D.offer ? `${D.offer.name}: ${D.offer.discount} off${D.offer.end ? ' till ' + niceDay(D.offer.end) : ''} (${D.offer.text})` : 'no offer running'}
Courses (title | area | duration | fee | offer price | payment | modules):
${lines.join('\n')}
Upcoming batches:
${batches}
- Other courses: the student picks a preferred start date when enrolling; batches usually start within 2-3 weeks. Weekday and weekend options.
Mode: live online from anywhere, or classroom at our Kolkata centre (Ground Floor, P-74 Nani Gopal Roy Chowdhury Avenue, CIT Road, Kolkata 700014). Same trainer and certificate.
Office hours: ${D.hours.join('; ')}. Call / WhatsApp ${D.phones.join(' | ')}. WhatsApp chat +${D.whatsapp}. Email ${D.email}.
Certificate: every course ends with an exam. After the student completes the course, passes the exam and pays all fees, MARS issues a Course Completion certificate (ID like MARS-2026-CL-1540). It is emailed as a PDF and can be downloaded any time from the Certificate page on this website (Enrollment ID + registered mobile number), from My Courses in our app, or right here in this chat. Hard copy: request it on the Certificate page or in this chat and collect it from our office 10 days later. Certificates issued before November 2026 (IDs like MARS2023-CL-662) are also available: download them on the Certificate page with the certificate ID + name, or type the certificate ID here. Employers can verify any MARS certificate on the Certificate page or in this chat with the certificate ID and the candidate's name.
Companies: on-site or online corporate training; they can fill the Corporate Training enquiry form.
${D.faqs.length ? 'FAQs:\n' + D.faqs.map(f => `Q: ${f.q} A: ${f.a}`).join('\n') : ''}
${detail.length ? 'Details of courses being discussed:\n' + detail.join('\n') : ''}`;
}

/* ---------- light abuse protection: same-site only, ~40 messages / 10 min per visitor ---------- */
async function tooMany(req) {
  const ip = req.headers.get('CF-Connecting-IP') || 'x', slot = Math.floor(Date.now() / 600e3);
  const key = new Request(`https://marstraining.in/__ai/rl/${encodeURIComponent(ip)}/${slot}`), c = caches.default;
  const hit = await c.match(key), n = hit ? Number(await hit.text()) || 0 : 0;
  if (n >= RATE_PER_10MIN) return true;
  await c.put(key, new Response(String(n + 1), { headers: { 'Cache-Control': 'public, max-age=660' } }));
  return false;
}

async function chat(req, env, ctx) {
  const origin = req.headers.get('Origin') || '';
  if (origin && !ORIGINS.test(origin)) return json({ ok: false, error: 'Not allowed' }, 403);
  if (Number(req.headers.get('Content-Length') || 0) > 12000) return json({ ok: false, error: 'Too long' }, 413);
  if (await tooMany(req)) return json({ ok: false, fallback: true, error: 'Too many messages. Please wait a few minutes or WhatsApp us.' }, 429);
  let body; try { body = await req.json(); } catch (e) { return json({ ok: false, error: 'Bad request' }, 400); }
  const msgs = (Array.isArray(body.messages) ? body.messages : []).filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-MAX_MSGS).map(m => ({ role: m.role, content: m.content.replace(/\[\[[^\]]*\]\]/g, '').slice(0, MAX_LEN) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ ok: false, error: 'Bad request' }, 400);
  let D; try { D = await catalog(ctx, 1800); } catch (e) { return json({ ok: false, fallback: true, error: 'data' }, 503); }
  const recent = msgs.slice(-4).map(m => m.content).join(' ');
  try {
    const run = env.AI.run(MODEL, { messages: [{ role: 'system', content: systemPrompt(D, recent) }].concat(msgs), max_tokens: 450, temperature: 0.3 });
    const out = await Promise.race([run, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 25000))]);
    let text = String((out && (out.response ?? out.result?.response)) || '').trim();
    if (!text) throw new Error('empty');
    const tags = [...text.matchAll(/\[\[\s*(courses|callback|certificate)\s*:?\s*([^\]]*)\]\]/gi)];
    const titles = new Set(D.courses.map(c => c.t));
    const courses = [...new Set(tags.filter(t => /courses/i.test(t[1])).flatMap(t => t[2].split('|').map(x => x.trim())).filter(x => titles.has(x)))].slice(0, 2);
    const callback = tags.some(t => /callback/i.test(t[1])) && /call|phone|contact|ring|baat|fon|ফোন|কল|कॉल|फोन|बात/i.test(msgs[msgs.length - 1].content);   // only when they asked for it
    // certificate questions get the Certificate page buttons (decided here too, not only by the AI) and only the course cards the visitor named
    const lastQ = msgs[msgs.length - 1].content, cert = /certi|\bcert\b|सर्टिफिकेट|सर्टिफिकेट|प्रमाण ?पत्र|সার্টিফিকেট|সার্টিফিকেট|সনদ/i.test(lastQ) || tags.some(t => /certificate/i.test(t[1]));
    text = text.replace(/\[\[[^\]]*\]\]/g, '').replace(/\n{3,}/g, '\n\n').trim();
    return json({ ok: true, reply: text, courses: cert ? courses.filter(t => normT(lastQ).includes(normT(t))) : courses, callback, cert });
  } catch (e) {
    console.log('AI error', String(e && e.message || e));
    return json({ ok: false, fallback: true, error: 'ai' }, 503);
  }
}

/* ---------- shared course links: marstraining.in/course/<slug> ----------
 * Sent by the website's Share button. Serves the Courses page (which then opens that course's details window)
 * with the link preview (title, fee, duration) WhatsApp and email apps show for that course. */
const slugOf = t => normT(String(t || '').replace(/\+\+/g, 'pp')).replace(/ /g, '-');   // C++ -> cpp (same as site.js)
/* Renamed courses: old and new links both open the course */
const SLUG_ALIAS = { 'mis-with-gen-ai': 'mis-specialist-with-gen-ai', 'mis-specialist-with-gen-ai': 'mis-with-gen-ai',
  'sap-fico-with-mm-and-sd-integration': 'sap-fico-with-mm-and-sd-integrartion' };   // the new SAP address works while the course list still has the old name
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/* ---------- Search-friendly course pages (SEO plan, phase 1) ----------
 * Live for everyone since 15 Dec 2026 (SEO_LIVE). With SEO_LIVE = false it is a preview again: ?preview=seo (a mars_pv_seo cookie keeps it while browsing; ?preview=off ends it).
 * Short titles with the course name first, descriptions that say what you learn, "<Course> Course in Kolkata" as the heading,
 * links to related courses, and the trust banner, offer line and job-oriented line placed in the page itself so nothing jumps while it loads. */
const SEO_LIVE = true;   /* live 15 Dec 2026 */
const SEO_META = {   // Google's description line (about 155 characters)
  'data analytics': 'Learn Advanced Excel, VBA, Power BI, SQL and Python on real business data. Live online or classroom in Kolkata. ISO 9001:2015, 31 years.',
  'business analytics': 'Use Excel, Power BI, SQL, Python and machine learning to solve business problems. Classroom in Kolkata or live online. 1,000+ Google reviews.',
  'data analytics with ai': 'Data Analytics with AI: Excel, VBA, Power BI, SQL and Python plus ChatGPT and Copilot for faster analysis. Live online or classroom in Kolkata.',
  'business analytics with gen ai': 'Business Analytics with Gen AI: Excel, Power BI, SQL, Python, machine learning and AI tools. Live online or classroom in Kolkata. ISO 9001:2015.',
  'power bi': 'Power BI course in Kolkata or live online: Power Query, data modelling, DAX, interactive dashboards and Row-Level Security. ISO 9001:2015, 31 years.'
};
const RELATED = {   // course -> related courses (links on its page and in its course window)
  'data analytics': ['Business Analytics', 'Data Analytics with AI', 'Advanced Excel', 'SQL', 'Power BI', 'Python with AI'],
  'business analytics': ['Data Analytics', 'Business Analytics with Gen AI', 'Power BI', 'SQL', 'Machine Learning (ML)'],
  'data analytics with ai': ['Data Analytics', 'Business Analytics with Gen AI', 'Gen AI (ChatGPT, Gemini & Copilot)'],
  'business analytics with gen ai': ['Business Analytics', 'Data Analytics with AI', 'Machine Learning (ML)'],
  'advanced excel': ['Data Analytics', 'Business Analytics', 'Power BI', 'VBA/Macros'],
  'sql': ['Data Analytics', 'Business Analytics', 'Power BI'],
  'power bi': ['Data Analytics', 'Business Analytics', 'Advanced Excel', 'SQL'],
  'python with ai': ['Data Analytics', 'Business Analytics', 'Machine Learning (ML)'],
  'machine learning ml': ['Business Analytics', 'Python with AI']
};
/* ---------- SAP course pages (SEO plan for SAP FICO, MM and SD) ----------
 * Full course pages for the six SAP courses (content from the "Course Pages" tab), titles and descriptions aimed at
 * "SAP FICO / MM / SD course in Kolkata" and "SAP consultant training in Kolkata", SAP-to-SAP related links, and a
 * User Level vs Consultant Level table on the MM and SD pages.
 * Live 19 Dec 2026. The Integration course was renamed in the Courses tab on the same day (spelling fixed); its old address
 * /course/sap-fico-with-mm-and-sd-integrartion moves to the new one with a 301 (SLUG_MOVED). */
const SLUG_MOVED = { 'sap-fico-with-mm-and-sd-integrartion': 'sap-fico-with-mm-and-sd-integration' };
const isSap = t => /^sap (fico|mm|sd|pp)\b/.test(normT(t));
const SAP_NAME = { 'sap fico with mm and sd integrartion': 'SAP FICO with MM and SD Integration' };   // the old spelling, in case it comes back in a sheet
const sapName = t => SAP_NAME[normT(t)] || t;
const SAP_SEO = {   // [Google title, main heading before "in Kolkata", Google description, opening sentence on the page]
  'sap fico': ['SAP FICO Course in Kolkata (S/4HANA) | MARS Training', 'SAP FICO Course',
    'SAP FICO course in Kolkata on S/4HANA: general ledger, payables, receivables, asset accounting and controlling, hands-on. Classroom or live online.',
    'SAP Financial Accounting and Controlling on S/4HANA: general ledger, accounts payable and receivable, asset accounting, cost centres and profit centres, practised hands-on in SAP.'],
  'sap mm user level': ['SAP MM Course in Kolkata (User Level, S/4HANA) | MARS', 'SAP MM Course (User Level)',
    'SAP MM course in Kolkata for end users: master data, purchase orders, goods receipt, inventory and invoice verification in S/4HANA. Classroom or online.',
    'SAP S/4HANA Materials Management for end users: master data, the full procure-to-pay cycle, goods receipt, inventory and invoice verification, practised hands-on in SAP.'],
  'sap mm consultant level': ['SAP MM Consultant Training in Kolkata (S/4HANA) | MARS', 'SAP MM Consultant Training',
    'SAP MM consultant training in Kolkata: S/4HANA configuration, procure-to-pay, stock transfer and FI, SD and EWM integration, with a capstone project.',
    'Consultant-level SAP MM on S/4HANA: configuration, procure-to-pay, stock transport orders, valuation and integration with FI, SD and EWM, ending in a capstone project.'],
  'sap sd user level': ['SAP SD Course in Kolkata (User Level, S/4HANA) | MARS', 'SAP SD Course (User Level)',
    'SAP SD course in Kolkata for end users: order-to-cash, sales orders, delivery, billing, pricing and returns in SAP S/4HANA. Classroom or live online.',
    'SAP S/4HANA Sales & Distribution for end users: sales orders, pricing, delivery, billing, returns and credit memos, practised hands-on in SAP.'],
  'sap sd consultant level': ['SAP SD Consultant Training in Kolkata (S/4HANA) | MARS', 'SAP SD Consultant Training',
    'SAP SD consultant training in Kolkata: order-to-cash configuration, pricing, shipping, billing and MM and FI integration in S/4HANA. Classroom or online.',
    'Consultant-level SAP SD on S/4HANA: sales document configuration, pricing procedures, availability check, credit management, shipping, billing and MM and FI integration.'],
  'sap pp user level': ['SAP PP Course in Kolkata & Online (S/4HANA) | MARS', 'SAP PP Course (User Level)',
    'SAP PP course for beginners: 24 hours of SAP Production Planning on S/4HANA with BOM, routing, MRP and production orders. Kolkata classroom or online.',
    'SAP S/4HANA Production Planning for end users: BOMs, routings, demand, MRP, production orders, confirmations and production reports, practised hands-on in SAP.'],
  'sap pp consultant level': ['SAP PP Consultant Training, Kolkata & Online | MARS', 'SAP PP Consultant Training',
    'SAP PP consultant training on S/4HANA: 54 hours of configuration, MRP, MM, SD, QM and FI/CO integration, and a capstone. Kolkata or live online.',
    'Consultant-level SAP PP on S/4HANA: planning strategies, MRP, production order configuration, capacity planning and integration with MM, SD, QM and FI/CO, ending in a capstone project.'],
  'sap fico with mm and sd integration': ['SAP FICO with MM & SD Integration Course, Kolkata | MARS', 'SAP FICO with MM & SD Integration Course',
    'SAP FICO with MM and SD integration in Kolkata: FI, CO, procure-to-pay, order-to-cash, GST and a capstone project on S/4HANA. Classroom or online.',
    'SAP Financial Accounting and Controlling on S/4HANA with procure-to-pay (MM) and order-to-cash (SD) integration, Indian GST and period-end closing, ending in a two-part capstone project.']
};
const sapSeo = t => SAP_SEO[normT(sapName(t))] || null;
const SAP_RELATED = {
  'sap fico': ['SAP FICO with MM and SD Integration', 'SAP MM (User Level)', 'SAP SD (User Level)', 'SAP Business One'],
  'sap fico with mm and sd integration': ['SAP FICO', 'SAP MM (Consultant Level)', 'SAP SD (Consultant Level)'],
  'sap mm user level': ['SAP MM (Consultant Level)', 'SAP PP (User Level)', 'SAP SD (User Level)', 'SAP FICO'],
  'sap mm consultant level': ['SAP MM (User Level)', 'SAP PP (Consultant Level)', 'SAP FICO with MM and SD Integration', 'SAP SD (Consultant Level)'],
  'sap sd user level': ['SAP SD (Consultant Level)', 'SAP FICO', 'SAP MM (User Level)', 'SAP FICO with MM and SD Integration'],
  'sap sd consultant level': ['SAP SD (User Level)', 'SAP FICO with MM and SD Integration', 'SAP MM (Consultant Level)'],
  'sap pp user level': ['SAP PP (Consultant Level)', 'SAP MM (User Level)', 'SAP SD (User Level)', 'SAP FICO'],
  'sap pp consultant level': ['SAP PP (User Level)', 'SAP MM (Consultant Level)', 'SAP SD (Consultant Level)', 'SAP FICO with MM and SD Integration']
};
/* related course titles for a course, matched to the course list by either spelling */
/* ---------- SEO plan phase 3: every remaining course gets its own full page (Dec 2026) ----------
 * course-seo.js holds, per course: Google title and description, main heading, opening sentence, modules, projects, roles,
 * trainers, FAQs, related courses and blog articles. The nine pages done earlier (Data Analytics, Business Analytics, Power BI
 * and the six SAP pages) keep their titles and text; they only get blog links and fuller Course details for Google.
 * Preview: ?preview=seo3 (a mars_pv_seo3 cookie keeps it while browsing; ?preview=off ends it). SEO3_LIVE = true: everyone. */
const SEO3_LIVE = true;   /* live 24 Dec 2026 */
/* Course pages without trainer names: the trainer for each batch changes, so "Your trainers" describes the MARS faculty in
   general (with a link to the Trainers section) and Google's Course details carry no instructor names.
   Preview: ?preview=notrainer (a mars_pv_notr cookie keeps it while browsing; ?preview=names shows the current page with names and
   ends it, ?preview=off too). NOTR_LIVE = true: everyone. */
const NOTR_LIVE = true;   /* live 25 Dec 2026 */
const notrOn = req => { if (NOTR_LIVE) return true; const q = new URL(req.url).searchParams; return q.get('preview') !== 'off' && q.get('preview') !== 'names' && (q.get('preview') === 'notrainer' || /(?:^|;\s*)mars_pv_notr=1(?:;|$)/.test(req.headers.get('Cookie') || '')); };
const seo3On = req => { const q = new URL(req.url).searchParams; return q.get('preview') !== 'off' && (SEO3_LIVE || q.get('preview') === 'seo3' || /(?:^|;\s*)mars_pv_seo3=1(?:;|$)/.test(req.headers.get('Cookie') || '')); };
const PAGE2_KEEP = new Set(['data analytics', 'business analytics', 'power bi', 'sap fico', 'sap fico with mm and sd integration', 'sap mm user level', 'sap mm consultant level', 'sap sd user level', 'sap sd consultant level', 'sap pp user level', 'sap pp consultant level']);
const seoKey = t => normT(String(t || '').replace(/\+\+/g, 'pp'));   // "C++ Programming" -> "cpp programming" (normT alone would make it "c programming")
const seo3Of = (t, on) => on ? SEO3.courses[seoKey(sapName(t))] || SEO3.courses[seoKey(t)] || null : null;
const cw = n => /\b(course|program|programme|training)$/i.test(n) ? n : n + ' course';   // "Tally course", but "Career ... Program"
const relTitles = (t, on) => SAP_RELATED[normT(sapName(t))] || ((seo3Of(t, on) || {}).related) || RELATED[normT(t)] || [];   // phase 3 lists win in preview; the nine earlier pages keep theirs
const findCourse = (d, t) => d && (d.courses.find(x => x.t === t) || d.courses.find(x => normT(x.t) === normT(t) || normT(sapName(x.t)) === normT(t)));   // exact name first (C and C++ look the same to normT)
const SAP_LEVELS = {   // User Level vs Consultant Level, on the SAP MM, SD and PP pages
  mm: { user: 'SAP MM (User Level)', cons: 'SAP MM (Consultant Level)', rows: [
    ['Best for', 'Purchase, stores and inventory staff who use SAP every day', 'Graduates, engineers and SAP users aiming for SAP MM consultant roles'],
    ['What you learn', 'Master data, purchase requisitions and orders, goods receipt, stock movements, invoice verification and reports', 'Everything in User Level plus configuration, release strategy, pricing, stock transport orders, and FI, SD and EWM integration'],
    ['Outcome', 'Run procure-to-pay confidently as an SAP MM user', 'Configure, test and support SAP MM on S/4HANA, with a capstone project and interview preparation']] },
  sd: { user: 'SAP SD (User Level)', cons: 'SAP SD (Consultant Level)', rows: [
    ['Best for', 'Sales, billing and customer-service staff who use SAP every day', 'Graduates and SAP users aiming for SAP SD consultant roles'],
    ['What you learn', 'Customer and material data, sales orders, delivery, post goods issue, billing, pricing, returns and reports', 'Everything in User Level plus configuration, pricing procedures, availability check, credit management, output and MM and FI integration'],
    ['Outcome', 'Run order-to-cash confidently as an SAP SD user', 'Configure and support SAP SD on S/4HANA, with an end-to-end case study and interview preparation']] },
  pp: { user: 'SAP PP (User Level)', cons: 'SAP PP (Consultant Level)', rows: [
    ['Best for', 'Students, freshers and working professionals who want to run production planning in SAP', 'Experienced professionals and aspiring SAP PP consultants'],
    ['What you learn', 'BOMs, routings, demand, MRP, production orders, confirmations, goods movements and reports', 'Configuration of planning and production, repetitive, process and Kanban production, and MM, SD, QM, PM and FI/CO integration'],
    ['Outcome', 'Run plan-to-produce confidently as an SAP PP user', 'Configure, test and support SAP PP on S/4HANA, with a capstone project and interview preparation']] }
};
function sapLevels(k, d) {
  const m = k.match(/^sap (mm|sd|pp) (user|consultant) level$/); if (!m) return '';
  const L = SAP_LEVELS[m[1]], u = findCourse(d, L.user), c = findCourse(d, L.cons); if (!u || !c) return '';
  const head = x => `<a href="/course/${slugOf(x.t)}">${esc(x.t)}</a>`;
  return `<h2>SAP ${m[1].toUpperCase()}: User Level or Consultant Level?</h2><div class="cp-tw"><table class="cp-t"><thead><tr><th scope="col"></th><th scope="col">${head(u)}</th><th scope="col">${head(c)}</th></tr></thead><tbody>
      ${L.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('\n      ')}
      <tr><th scope="row">Duration</th><td>${esc(u.dur || '')}</td><td>${esc(c.dur || '')}</td></tr>
      <tr><th scope="row">Fee</th><td>${u.fee ? inr(u.fee) : 'On request'}</td><td>${c.fee ? inr(c.fee) : 'On request'}</td></tr>
    </tbody></table></div>`;
}
const JR_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M8.5 13.5l2.3 2.3 4.7-4.8"/></svg>';
const courseWord = name => /\b(course|program|programme)$/i.test(name) ? name : name + ' Course';
const seoTitle = name => { const b = courseWord(name); for (const t of [`${b} in Kolkata & Online | MARS`, `${b} in Kolkata | MARS`, `${b} | MARS Training`]) if (t.length <= 60) return t; return `${b} | MARS`; };
const seoMeta = (c, desc) => {
  if (SEO_META[normT(c.t)]) return SEO_META[normT(c.t)];
  const first = ((desc.match(/^[\s\S]*?[.!?](?=\s|$)/) || [desc])[0] || '').trim();
  for (const tail of [' Live online or classroom in Kolkata. ISO 9001:2015, 31 years.', ' Live online or classroom in Kolkata.', '']) if (first && (first + tail).length <= 160) return first + tail;
  return (first || desc).slice(0, 157).replace(/[\s,;:]+\S*$/, '') + '…';
};
/* The running offer line, made here so it is in the page from the start (the website's script sees it and does not add another) */
async function offerBarHtml(ctx) {
  try {
    const d = JSON.parse((await sheetAction('offers', ctx)).body);
    const t = ((d && d.ok && d.offers) || []).map(o => String(o.text || '').trim()).filter(Boolean);
    if (!t.length) return '';
    const one = t.map(x => `<span>${esc(x)}</span>`).join('<i aria-hidden="true">✦</i>') + '<i aria-hidden="true">✦</i>';
    return `<a class="obar" id="obar" target="_blank" rel="noopener" href="https://app.marstraining.in/#courses" aria-label="${attr('Current offers: ' + t.join('. ') + '. Open the app to enroll.')}"><b class="ol">Offer</b><span class="ow"><span class="ot" style="--n:${t.join(' ').length}">${one}${one}</span></span><span class="oc">Enroll now →</span></a>`;
  } catch (e) { return ''; }
}
/* ---------- Full course pages, SEO plan phase 2 ----------
 * /course/data-analytics and /course/business-analytics become complete course pages: at a glance, tools, projects (from the MARS
 * course outlines), career roles, why MARS, trainers, a learner review, Data Analytics vs Business Analytics, FAQs and related courses.
 * The course window no longer opens by itself on these pages and the full catalogue sits behind "Browse all courses".
 * Preview: ?preview=page2 (a mars_pv_page2 cookie keeps it while browsing; ?preview=off ends it). PAGE2_LIVE = true: everyone. */
const PAGE2_LIVE = true;   /* live 15 Dec 2026 */
const page2On = req => { const q = new URL(req.url).searchParams; return q.get('preview') !== 'off' && (PAGE2_LIVE || q.get('preview') === 'page2' || /(?:^|;\s*)mars_pv_page2=1(?:;|$)/.test(req.headers.get('Cookie') || '')); };
const CP_TEAM = ['rashid rizwi', 'biswajit paul', 'ashirwad patil', 'sanjay shah', 'asif iqbal', 'zeeshan'];   // who teaches the Data Analytics and Business Analytics batches (names as in the Trainers tab)
const CP_TRAINERS = [
  { name: 'Prof. Rashid Rizwi', img: '/assets/trainers/rashid-rizwi.jpg', role: 'Founder & Lead Trainer · Microsoft Office Specialist (MOS) · MCA', line: 'Designed the MARS analytics programs around 31 years of corporate training in Excel, VBA, Power BI and MIS dashboards.', skills: 'Advanced Excel, VBA Macros, Power Query, Power Pivot, Power BI, Tableau' },
  { name: 'Biswajit Paul', img: '/assets/trainers/biswajit.jpg', role: 'Data Analytics & AI Trainer · 20+ years experience', line: 'Ran a 36-hour Excel + AI program at Orient Paper (C.K. Birla Group), rated 4.6/5 and repeated the next month.', skills: 'Power BI, DAX, Python, SAS, Machine Learning, Fabric' }
];
const CP = {
  'data analytics': {
    kw: 'data analytics', who: 'Built for students, freshers and graduates aiming for data analyst roles, working professionals in MIS, accounts, finance, sales, HR and operations, and managers who want data-driven reporting.',
    level: 'Beginner to advanced', load: '60 live sessions of 1.5–2 hours, about 2.5–3 hours a week',
    tools: [
      ['Advanced Excel', '28 hours', 'Formulas, lookups, dynamic arrays, Pivot Tables and MIS dashboards on real sales, finance and HR data.'],
      ['Excel VBA & Macros', '22 hours', 'One-click automation, UserForms, multi-file consolidation, PDF reports and Outlook emails.'],
      ['Power BI', '20 hours', 'Power Query, star-schema data models, DAX time intelligence for the Indian financial year, and secure sharing.'],
      ['SQL Server', '18 hours', 'Database design, joins, CTEs, window functions, stored procedures, query tuning and AI-assisted SQL.'],
      ['Python with AI', '24 hours', 'pandas, matplotlib, SQL and API integration, machine-learning basics and generative AI for analysis.']
    ],
    projects: [
      ['Monthly Sales & Profitability MIS Dashboard', 'Excel', 'Turn a raw sales register into an interactive MIS dashboard with Pivot Tables, Slicers, Timelines and dynamic charts.'],
      ['Automated Branch MIS Pipeline', 'Excel VBA', 'Consolidate branch files into a master report with one click, split regional summaries into PDFs and email them through Outlook.'],
      ['Sales Performance Dashboard with Row-Level Security', 'Power BI', 'Model sales, product, customer and calendar tables, add Indian financial-year YTD and MTD measures, and publish it so each regional manager sees only their territory.'],
      ['Customer Segmentation & Profitability Query Pack', 'SQL Server', 'Write executive queries for ABC customer segmentation, profitability and top products per category with joins, CTEs and window functions, then speed them up with indexes.'],
      ['Sales Forecast & Customer Churn Model', 'Python', 'Pull SQL data into pandas, clean it, and train and evaluate a regression model for sales forecasting and a classification model for customer churn.'],
      ['Capstone: End-to-End Corporate Analytics Project', 'All five tools', 'A SQL database, a Python cleaning and prediction layer, a secured multi-page Power BI dashboard and a one-click VBA MIS workbook, presented to your trainer for review.']
    ],
    roles: [
      ['Data Analyst', 'Cleans, analyses and explains business data with Excel, SQL, Power BI and Python.'],
      ['MIS Executive / MIS Analyst', 'Builds and automates the daily, weekly and monthly reports a business runs on.'],
      ['Power BI / BI Developer', 'Designs data models and interactive dashboards for managers.'],
      ['Reporting Analyst', 'Owns accurate, on-time reporting for finance, sales, HR or operations.'],
      ['Business Analyst (entry level)', 'Uses data to support decisions and process improvements.']
    ],
    outline: true
  },
  'business analytics': {
    kw: 'business analytics', who: 'Built for working professionals, managers and team leads, MIS and reporting professionals moving into analytics, MBA students and fresh graduates, and business owners who want to make decisions from data.',
    level: 'Intermediate to advanced', load: 'Live classes every week, with weekday and weekend batches',
    tools: [
      ['Advanced Excel', '', 'Functions, lookups, data validation, professional subtotal and Pivot Table reports, and charts.'],
      ['Excel VBA & Macros', '', 'Automation, user-defined functions, UserForms, add-ins and data exchange with MS Access.'],
      ['Power BI', '', 'Shaping and combining data, data models and DAX, interactive reports and dashboards, and direct connectivity.'],
      ['SQL', '', 'Relational databases, queries and subqueries, joins, views, indexes and transactions.'],
      ['Statistics & Python', '', 'Descriptive statistics, probability, hypothesis testing, NumPy, pandas, Matplotlib and Seaborn.'],
      ['Machine Learning', '', 'Regression, decision trees, random forests, Naive Bayes, SVM, K-Means clustering and PCA in scikit-learn.']
    ],
    projects: [
      ['Sales MIS Report Pack', 'Excel', 'Multi-level subtotal reports, Pivot Tables with running totals and % of parent, calculated fields and one slicer driving several reports.'],
      ['Interactive Business Dashboard', 'Power BI', 'Shape and combine Excel and database sources, build relationships and DAX measures, and publish an interactive dashboard.'],
      ['Business Database Analysis', 'SQL', 'Answer everyday reporting questions with joins, subqueries and views on a relational business database.'],
      ['A/B Test & Hypothesis Testing', 'Statistics', 'Compare two versions of a campaign or process with t-tests and p-values, and explain whether the difference is real.'],
      ['Exploratory Data Analysis (EDA) Project', 'Python', 'Clean a real dataset, treat missing values, find patterns with Matplotlib and Seaborn, and present the findings.'],
      ['Customer Segmentation & Prediction Model', 'Machine Learning', 'Group customers with K-Means clustering and build a regression or classification model, from data preparation to evaluation.']
    ],
    roles: [
      ['Business Analyst', 'Turns business data into clear recommendations for managers.'],
      ['Data Analyst', 'Analyses sales, cost and customer data with Excel, SQL, Power BI and Python.'],
      ['Business Intelligence Analyst', 'Builds the dashboards and measures leadership tracks.'],
      ['Analytics roles in finance, sales, HR and operations', 'Brings forecasting and testing into an existing function.'],
      ['Managers and team leads', 'Lead with numbers: set targets, test ideas and track results.']
    ],
    outline: true   // outline PDF checked 24 Dec 2026: current phone numbers, no outside links
  }
};
/* Trainer cards from the Trainers tab, in the order of CP_TEAM; Md Zeeshan shows "MD" instead of a photo (as on the Trainers section) */
function cpTrainers(rows, team) {
  const list = (team && team.length ? team : CP_TEAM).map(k => (rows || []).find(t => t && t.name && (normT(t.name).includes(normT(k)) || normT(k).includes(normT(t.name))))).filter(Boolean);
  const cards = list.length ? list.map(t => ({ name: String(t.name), img: /^md\.?\s+zeeshan$/i.test(String(t.name).trim()) ? '' : String(t.photo || ''),
    role: [t.role, t.exp].filter(Boolean).join(' · '), line: String(t.field || ''), skills: String(t.skills || '') })) : CP_TRAINERS;
  const ini = n => /^md\.?\s+zeeshan$/i.test(n.trim()) ? 'MD' : n.replace(/^(prof|dr|mr|mrs|ms)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const pic = u => { const m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/.exec(u); return m ? `https://lh3.googleusercontent.com/d/${encodeURIComponent(m[1])}=w200` : u; };   // a Drive share link is a page, not a picture
  return cards.map(t => `<div class="cp-trc">${t.img ? `<img src="${attr(pic(t.img))}" alt="${attr(t.name + ', MARS trainer')}" width="88" height="88" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : `<span class="cp-ini" role="img" aria-label="${attr(t.name)}">${esc(ini(t.name))}</span>`}<div><h3>${esc(t.name)}</h3><small>${esc(t.role)}</small>${t.line ? `<p>${esc(t.line)}</p>` : ''}${t.skills ? `<p class="cp-skills">${esc(t.skills)}</p>` : ''}</div></div>`).join('');
}
/* The "Course Pages" tab of the MARS ENQUIRY sheet (Apps Script ?action=coursepages): one row per item, Section = Intro, Level,
   Classes, Outline, Tool, Project, Role, Trainer or FAQ. A course with an Intro row there gets a full page; anything the tab leaves
   out comes from the built-in text above (CP). {fee} and {duration} in an FAQ answer are filled in from the Courses tab. */
function cpSettings(title, rows, s3) {
  const k = normT(title), k2 = normT(sapName(title)), base = CP[k] || (s3 && s3.who ? s3 : null), r = (rows || []).filter(x => x && (normT(x.course) === k || normT(x.course) === k2));   // either spelling of a course name
  const by = sec => r.filter(x => String(x.section).toLowerCase() === sec).sort((a, b) => (a.order || 999) - (b.order || 999));
  const one = sec => (by(sec)[0] || {}).text || '';
  if (!base && !one('intro')) return null;
  const P = Object.assign({ kw: String(title || '').trim() || k, who: '', level: '', load: '', tools: [], projects: [], roles: [], outline: false }, base || {});   // course name as written ("Power BI", not "power bi")
  if (one('intro')) P.who = one('intro');
  if (one('level')) P.level = one('level');
  if (one('classes')) P.load = one('classes');
  if (by('outline').length) P.outline = /^y/i.test(one('outline'));
  if (by('tool').length) P.tools = by('tool').map(x => [x.title, x.detail, x.text]);
  if (by('project').length) P.projects = by('project').map(x => [x.title, x.detail, x.text]);
  if (by('role').length) P.roles = by('role').map(x => [x.title, x.text]);
  if (by('trainer').length) P.team = by('trainer').map(x => x.title).filter(Boolean);
  if (by('faq').length) P.faq = by('faq').map(x => [x.title, x.text]);
  if (s3 && s3.blogs) P.blogs = s3.blogs;   // phase 3: articles from the MARS blog (also on the nine earlier pages)
  return P;
}
/* MARS blog articles for a course, newest first, read from assets/blog-posts.js (the daily article list), so each new
   article shows on its course page without editing course-seo.js. Kept in memory for 10 minutes. */
let postsMemo = null;
async function blogPosts(env, origin) {
  if (postsMemo && Date.now() - postsMemo.at < 600e3) return postsMemo.list;
  let list = [];
  try {
    const r = await env.ASSETS.fetch(new Request(origin + '/assets/blog-posts.js'));
    const t = r.ok ? await r.text() : '';
    const q = "'(?:[^'\\\\]|\\\\.)*'";
    const rx = new RegExp(`slug:\\s*(${q}),\\s*title:\\s*(${q}),\\s*cat:\\s*${q},\\s*course:\\s*(${q})`, 'g');
    const un = x => x.slice(1, -1).replace(/\\'/g, "'").replace(/\\\\/g, '\\');
    for (const m of t.matchAll(rx)) list.push({ slug: un(m[1]), title: un(m[2]), course: un(m[3]) });
  } catch (e) { list = []; }
  postsMemo = { at: Date.now(), list };
  return list;
}
/* trainer names (as in the Trainers tab) for a course team, for the Course details Google reads */
const teamNames = (rows, team) => (team || []).map(k => (rows || []).find(t => t && t.name && (normT(t.name).includes(normT(k)) || normT(k).includes(normT(t.name))))).filter(Boolean).map(t => String(t.name).trim());
/* "4.5 hours", "45 minutes" -> PT4H30M / PT45M */
const isoDur = s => { const m = String(s || '').match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?)\b/i); if (!m) return ''; const n = Number(m[1]); if (/^m/i.test(m[2])) return 'PT' + Math.round(n) + 'M'; const h = Math.floor(n), mm = Math.round((n - h) * 60); return 'PT' + (h ? h + 'H' : '') + (mm ? mm + 'M' : '') || ''; };
const dispName = (t, on) => { const s3 = seo3Of(t, on); return isSap(t) ? sapName(t) : (s3 && s3.name) || t; };
function coursePage2(c, d, b, outlines, trainers, pages, s3, posts, notr) {
  const k = normT(c.t), P = cpSettings(c.t, pages, s3); if (!P) return null;
  const sap = isSap(c.t), nm = sap ? sapName(c.t) : (s3 && s3.name) || c.t, kw = sap ? nm : P.kw;   // SAP pages: the course name as written, spelling fixed
  const da = d.courses.find(x => normT(x.t) === 'data analytics'), ba = d.courses.find(x => normT(x.t) === 'business analytics');
  const app = tab => 'https://app.marstraining.in/?course=' + encodeURIComponent(c.t) + '#' + tab;
  const out = P.outline ? (outlines || {})[c.t] || Object.entries(outlines || {}).find(([t]) => normT(t) === k)?.[1] || '' : '';
  const offer = c.price < c.fee;
  const feeLine = c.fee ? `${inr(c.price)}${offer ? ` <s>${inr(c.fee)}</s> <em>${esc(c.off || 'Offer price')}</em>` : ''}` : 'Fee on request';
  const emi = (c.emi || []).map(e => e.n).filter(Boolean), emiText = emi.length > 1 ? emi.slice(0, -1).join(', ') + ' or ' + emi[emi.length - 1] : String(emi[0] || '');
  const batch = b ? niceDay(b.start) + (b.timing ? ' · ' + b.timing : '') : 'New batches every few weeks';
  const feeAns = c.fee ? `The ${nm} course fee is ${inr(c.fee)}.${offer ? ` With the current offer it is ${inr(c.price)} on full payment${c.offEnd ? ' until ' + niceDay(c.offEnd) : ''}.` : ''}${emi.length ? ` You can also pay in ${emiText} installments.` : ''} Batches run in the classroom in Kolkata and live online.` : 'Please ask us for the current fee and offer.';
  const faq = k !== 'data analytics' && k !== 'business analytics' ? [] : k === 'data analytics' ? [
    ['What is the fee for the Data Analytics course in Kolkata?', feeAns],
    ['How long is the Data Analytics course?', `${c.dur ? c.dur.replace(/^(\d)/, m => m) + '. ' : ''}That is 60 live sessions of 1.5–2 hours, about 2.5–3 hours a week, so you can study alongside a job or college.`],
    ['Can I learn data analytics in 3 months?', 'You can learn one tool well in 2–3 months, for example Advanced Excel, Power BI or SQL, each about 2.5 months at MARS. Becoming job-ready as a data analyst usually needs all of them plus real projects, which is why this program runs for 10 months.'],
    ['Do I need a coding or IT background?', 'No. Basic computer knowledge is enough: using a keyboard and mouse, managing files and basic arithmetic. The course starts from Excel fundamentals and builds up to SQL and Python step by step.'],
    ['Can I join online from outside Kolkata?', 'Yes. Batches run in the classroom at our Kolkata centre on CIT Road and live online, so you can join from anywhere in India, with weekday and weekend timings.'],
    ['What certificate will I get?', 'After all five tracks and the capstone project you take the MARS course completion assessment and receive the MARS Training & Solution Course Completion Certificate. MARS is an ISO 9001:2015 certified training organisation.'],
    ['Does MARS help with placement?', 'Yes. MARS offers placement assistance for learners, and the final module covers interview preparation and building a portfolio around your capstone project.'],
    ['Should I choose Data Analytics or Business Analytics?', 'Choose Data Analytics to build reports, dashboards and data pipelines with Excel, VBA, Power BI, SQL and Python. Choose Business Analytics if you also want statistics and machine learning to guide business decisions. The comparison above shows the differences.']
  ] : [
    ['What is the fee for the Business Analytics course in Kolkata?', feeAns],
    ['What does a business analyst do?', 'A business analyst turns business data into decisions: finding trends in sales, costs or customers, testing ideas, forecasting results and presenting clear recommendations to managers. Everyday tools include Excel, Power BI and SQL, and increasingly Python and machine learning.'],
    ['What skills will I learn in this course?', 'Advanced Excel and VBA, Power BI dashboards, SQL, statistics and hypothesis testing, Python for data analysis, and machine-learning models such as regression, decision trees, random forests and K-Means clustering.'],
    ['How long is the Business Analytics course?', `${c.dur ? c.dur + ', ' : ''}with live classes every week and weekday or weekend batches, so you can study alongside your job.`],
    ['Who should join the Business Analytics course?', 'Working professionals, managers and team leads, MIS and reporting professionals moving into analytics, MBA students and fresh graduates, and business owners who want to make decisions from data.'],
    ['Can I join online from outside Kolkata?', 'Yes. Batches run in the classroom at our Kolkata centre on CIT Road and live online, so you can join from anywhere in India.'],
    ['Does MARS help with placement?', 'Yes. MARS offers placement assistance for learners, including interview preparation.'],
    ['Should I choose Business Analytics or Data Analytics?', 'Choose Business Analytics if you want statistics and machine learning to guide business decisions. Choose Data Analytics to focus on reports, dashboards and data pipelines with Excel, VBA, Power BI, SQL and Python. The comparison above shows the differences.']
  ];
  const faqUse = P.faq && P.faq.length ? P.faq.map(([q, a]) => [q, String(a).replace(/\{fee\}/gi, feeAns).replace(/\{duration\}/gi, c.dur || '')]).filter(([q, a]) => q && a) : faq;
  const ck = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  const cmp = da && ba && (k === 'data analytics' || k === 'business analytics') ? `<div class="cp-tw"><table class="cp-t"><thead><tr><th scope="col"></th><th scope="col">Data Analytics</th><th scope="col">Business Analytics</th></tr></thead><tbody>
      <tr><th scope="row">Best for</th><td>Graduates, career switchers and MIS or reporting staff who want analyst roles</td><td>Working professionals, managers and MBA students who make or support business decisions</td></tr>
      <tr><th scope="row">Tools</th><td>Advanced Excel, VBA, Power BI, SQL, Python</td><td>Advanced Excel, VBA, Power BI, SQL, Python</td></tr>
      <tr><th scope="row">Extra depth</th><td>Automation, data pipelines and AI-assisted analysis</td><td>Statistics, hypothesis testing and machine learning</td></tr>
      <tr><th scope="row">Duration</th><td>${esc(da.dur)}</td><td>${esc(ba.dur)}</td></tr>
      <tr><th scope="row">Fee</th><td>${da.fee ? inr(da.fee) : 'On request'}</td><td>${ba.fee ? inr(ba.fee) : 'On request'}</td></tr>
      <tr><th scope="row">With AI</th><td><a href="/course/data-analytics-with-ai">Data Analytics with AI</a></td><td><a href="/course/business-analytics-with-gen-ai">Business Analytics with Gen AI</a></td></tr>
    </tbody></table></div>` : '';
  const rel = relTitles(c.t, !!s3).map(t => findCourse(d, t)).filter(Boolean);
  const own = s3 ? (posts || []).filter(x => x.course === c.t).map(x => [x.slug, x.title]) : [];   // newest articles about this course first
  const blogs = [...own, ...(P.blogs || []).map(x => [x, (SEO3.blogs || {})[x]])].filter((x, i, a) => x[1] && a.findIndex(y => y[0] === x[0]) === i).slice(0, 3);
  const html = `
<section class="cp" id="course-page" aria-label="${attr(nm)} course details"><div class="wrap">
  <div class="cp-grid">
    <div class="cp-main">
      <h2>${esc(cw(nm))} at a glance</h2>
      <p class="cp-lead">${esc(P.who)}</p>
      <dl class="cp-facts">
        <div><dt>Duration</dt><dd>${esc(c.dur || '')}</dd></div>
        <div><dt>Classes</dt><dd>${esc(P.load)}</dd></div>
        <div><dt>Next batch</dt><dd>${esc(batch)}</dd></div>
        <div><dt>Mode</dt><dd>Classroom in Kolkata or live online</dd></div>
        <div><dt>Level</dt><dd>${esc(P.level)}</dd></div>
        <div><dt>Certificate</dt><dd>MARS Course Completion Certificate · ISO 9001:2015 certified institute</dd></div>
      </dl>
    </div>
    <aside class="cp-box" aria-label="Fee and enrolment">
      <span class="cp-k">Course fee</span>
      <div class="cp-fee">${feeLine}</div>
      ${offer ? '<p class="cp-note">Offer price on full payment</p>' : ''}${emi.length ? `<p class="cp-note">Or pay in ${emiText} easy installments</p>` : ''}
      <a class="btn prime" href="${attr(app('enroll'))}" target="_blank" rel="noopener">Enroll now</a>
      <a class="btn line" href="${attr(app('enquire'))}" target="_blank" rel="noopener">Free counselling</a>
      ${out ? `<a class="btn line" href="${attr(out)}" target="_blank" rel="noopener">Course outline (PDF)</a>` : ''}
      <a class="cp-small" href="/refund-policy">Fee refund &amp; cancellation policy</a>
    </aside>
  </div>

  ${P.tools.length ? `<h2>${P.learnH ? `${esc(P.learnH)} ${esc(cw(nm))}` : `${sap ? 'Modules covered in the' : 'Tools you will learn in the'} ${esc(nm)} course`}</h2>
  <div class="cp-tools">${P.tools.map(([n, h, t]) => `<div class="cp-tool"><h3>${esc(n)}${h ? ` <span>${esc(h)}</span>` : ''}</h3><p>${esc(t)}</p></div>`).join('')}</div>` : ''}

  ${P.projects.length ? `<h2>${/cbse|icse/i.test(nm) ? 'Practice tasks and projects' : 'Projects and case studies'}</h2>
  <p class="cp-sub">${P.projSub ? esc(P.projSub) : sap ? 'Every module includes hands-on practice in SAP on realistic business scenarios. These are the main exercises and projects you complete.' : `Every module ends with hands-on practice on realistic business data. These are the main projects you build${k === 'data analytics' ? ', ending with a capstone that joins all five tools' : ''}.`}</p>
  <ol class="cp-proj">${P.projects.map(([n, tool, t]) => `<li><span class="cp-tag">${esc(tool)}</span><h3>${esc(n)}</h3><p>${esc(t)}</p></li>`).join('')}</ol>` : ''}

  ${s3 && s3.online ? `<h2>${esc(s3.online.h)}</h2>
  <p class="cp-sub">${esc(s3.online.p)}</p>
  <ul class="cp-roles">${s3.online.items.map(([n, t]) => `<li>${ck}<div><b>${esc(n)}</b><span>${esc(t)}</span></div></li>`).join('')}</ul>
  <p class="cp-sub" style="margin-top:20px">Training a team? <a href="/corporate-training">See MARS corporate training</a> at your office or live online.</p>` : ''}

  ${P.roles.length ? `<h2>${esc(P.rolesH || 'Career roles this course prepares you for')}</h2>
  <ul class="cp-roles">${P.roles.map(([n, t]) => `<li>${ck}<div><b>${esc(n)}</b><span>${esc(t)}</span></div></li>`).join('')}</ul>` : ''}

  <h2>Why learn ${esc(kw)} at MARS Training</h2>
  <ul class="cp-why">
    <li><b>31 years</b><span>of corporate and professional training</span></li>
    <li><b>ISO 9001:2015</b><span>certified training organisation</span></li>
    <li><b>4 lakh+</b><span>participants trained</span></li>
    <li><b>500+</b><span>corporate clients</span></li>
    <li><b>1,000+</b><span>Google reviews</span></li>
  </ul>
  <p class="cp-sub">${/cbse|icse/i.test(nm) ? 'Classes are practical: students do every task themselves in class, with time for doubts in every module.' : 'Classes are practical and corporate-oriented: real-world assignments and case studies from sales, finance, HR, inventory and operations, with doubt-clearing sessions at the end of every module.'}</p>

  ${notr ? `<h2>Your trainers</h2>
  <p class="cp-sub">Your batch is taught by one of the experienced MARS corporate trainers, assigned according to the batch schedule and mode (online or classroom). <a href="/#trainers">Meet the MARS trainers</a>.</p>`
  : (P.team || (CP[k] ? CP_TEAM : [])).length ? `<h2>Your trainers</h2>
  <div class="cp-tr">${cpTrainers(trainers, P.team || CP_TEAM)}</div>` : ''}

  <h2>What learners say</h2>
  ${CP[k] ? `<div class="cp-rev">
    <div class="cp-vid"><video controls preload="none" playsinline poster="/assets/reviews/debjit-paul-clean.jpg" width="1280" height="720"><source src="/assets/reviews/debjit-paul-clean.mp4" type="video/mp4"></video></div>
    <div class="cp-revt"><b>Debjit Paul</b><span>Data Analytics course · Classroom, Kolkata</span><p>Debjit shares his experience of learning Data Analytics at MARS: the training, the trainers and the hands-on practice.</p>
      <a href="https://search.google.com/local/reviews?placeid=ChIJA2Tq7_ax5zsRdXed0byIdqg" target="_blank" rel="noopener">Read 1,000+ reviews on Google</a> · <a href="/reviews">More learner reviews</a></div>
  </div>` : `<div class="cp-rev cp-rev1"><div class="cp-revt"><b>1,000+ Google reviews</b><p>Read what MARS learners and corporate teams say about our trainers, classes and support.</p>
      <a href="https://search.google.com/local/reviews?placeid=ChIJA2Tq7_ax5zsRdXed0byIdqg" target="_blank" rel="noopener">Read reviews on Google</a> · <a href="/reviews">More learner reviews</a></div></div>`}

  ${cmp ? `<h2>Data Analytics or Business Analytics?</h2>${cmp}` : ''}${sap ? sapLevels(normT(c.t), d) : ''}

${faqUse.length ? `<h2>${esc(cw(nm))}${s3 && s3.faqWhere != null ? esc(s3.faqWhere) : ' in Kolkata'}: frequently asked questions</h2>
  <div class="cp-faq">${faqUse.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>` : ''}

  ${rel.length ? `<h2>Related courses</h2><p class="cp-rel">${sap || /^sap /.test(k) ? '<a href="/sap-training-in-kolkata">Compare all SAP courses</a>' : ''}${/cbse|icse/i.test(nm) ? '<a href="/computer-classes-for-school-students">Compare all CBSE and ICSE classes</a>' : ''}${/\bai\b|machine learning/i.test(nm) ? '<a href="/ai-courses-in-kolkata">Compare all AI courses</a>' : ''}${rel.map(x => { const n = sap ? sapName(x.t) : dispName(x.t, !!s3); return `<a href="/course/${slugOf(x.t)}">${esc(/\b(course|program|programme)$/i.test(n) ? n : n + ' course')}</a>`; }).join('')}</p>` : ''}
  ${blogs.length ? `<h2>Related reading from the MARS blog</h2><ul class="cp-blog">${blogs.map(([u, t]) => `<li><a href="/blog/${attr(u)}">${esc(t)}<span>Read the article</span></a></li>`).join('')}</ul>` : ''}
  <div class="cp-end"><div><h2>Start your ${esc(kw)} journey</h2><p>Talk to a counsellor about batches, fees and whether this course fits your goals.</p></div>
    <div class="cp-acts"><a class="btn prime" href="${attr(app('enroll'))}" target="_blank" rel="noopener">Enroll now</a><a class="btn line" href="${attr(app('enquire'))}" target="_blank" rel="noopener">Free counselling</a><a class="btn line" href="/courses">Browse all courses</a></div></div>
</div></section>`;
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqUse.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  return { html, faqLd: faqUse.length ? faqLd : null, app, P, nm };
}
/* GET /courses (wrangler.jsonc sends it here first): the Courses page with the running offer line already at the top, so the page
   does not jump down when the website's script would add it. Preview: ?preview=obar (cookie mars_pv_obar keeps it); OBAR_LIVE = true: everyone. */
const OBAR_LIVE = true;   /* live 15 Dec 2026 */
const obarOn = req => { const q = new URL(req.url).searchParams; return q.get('preview') !== 'off' && (OBAR_LIVE || q.get('preview') === 'obar' || /(?:^|;\s*)mars_pv_obar=1(?:;|$)/.test(req.headers.get('Cookie') || '')); };
const steadyClass = html => html.replace(/<html([^>]*)>/, (m, a) => /\bpv-obar\b/.test(a) ? m : /class="/.test(a) ? m.replace('class="', 'class="pv-obar ') : `<html${a} class="pv-obar">`);   // style.css keeps room for the course count
async function coursesPage(req, env, ctx) {
  const url = new URL(req.url), q = url.searchParams;
  const on = obarOn(req);
  if (!on || req.method !== 'GET') return env.ASSETS.fetch(req);
  let page = await env.ASSETS.fetch(new Request(url.origin + '/courses.html'));   // a clean request: never a "not modified" answer without the page
  if (page.status >= 300 && page.status < 400 && page.headers.get('Location')) page = await env.ASSETS.fetch(new Request(new URL(page.headers.get('Location'), url.origin)));
  if (page.status !== 200) return env.ASSETS.fetch(req);
  let html = await page.text();
  const bar = await offerBarHtml(ctx);
  if (bar && !/id="obar"/.test(html)) html = html.replace(/<body([^>]*)>/, `<body$1>\n${bar}`);
  html = steadyClass(html);
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': OBAR_LIVE ? 'public, max-age=120' : 'private, no-store' } });
}
/* GET / and every other page with the menu (BAR_PAGES): the running offer line is already at the top, so the page does not drop when it opens. The page never waits more than 0.3 s
   for the offers: if they are late or anything fails, the plain page is sent and the website's script adds the line as before. */
const BAR_PAGES = /^\/($|(corporate-training|blog)(\/[a-z0-9-]+)?$|(downloads|exam|gallery|jobs|reviews|certificate|join|corporate-enquiry|refund-policy|sap-training-in-kolkata|computer-classes-for-school-students|ai-courses-in-kolkata)$)/;   // same list as run_worker_first in wrangler.jsonc
async function homePage(req, env, ctx) {
  if (new URL(req.url).searchParams.get('preview') === 'off') return env.ASSETS.fetch(req);
  try {
    const u = new URL(req.url); u.search = '';
    const page = await env.ASSETS.fetch(new Request(u));   // a clean request: never a "not modified" answer without the page
    if (page.status !== 200 || !/text\/html/.test(page.headers.get('Content-Type') || '')) return env.ASSETS.fetch(req);
    const hub = /^\/(sap-training-in-kolkata|computer-classes-for-school-students|ai-courses-in-kolkata)$/.test(u.pathname);   // SAP and school pages: course hours as they are in the course list now
    const [bar, list] = await Promise.all([Promise.race([offerBarHtml(ctx), new Promise(r => setTimeout(r, 300, ''))]), hub ? Promise.race([catalog(ctx).catch(() => null), new Promise(r => setTimeout(r, 300, null))]) : null]);
    if (!bar && !list) return env.ASSETS.fetch(req);
    let html = await page.text(); const hd = new Headers(page.headers);
    ['ETag', 'Content-Length', 'Last-Modified'].forEach(k => hd.delete(k)); hd.set('Cache-Control', 'public, max-age=120');
    if (list) html = html.replace(/<!--dur:([a-z0-9-]+)-->.*?<!--\/dur-->/g, (m, s) => { const c = list.courses.find(x => slugOf(x.t) === s || slugOf(sapName(x.t)) === s); return c && c.dur ? esc(c.dur) : m; });
    return new Response(!bar || /id="obar"/.test(html) ? html : html.replace(/<body([^>]*)>/, (m) => m + '\n' + bar), { status: 200, headers: hd });
  } catch (e) { return env.ASSETS.fetch(req); }
}
async function coursePage(req, env, ctx, slug) {
  const origin = new URL(req.url).origin, q = new URL(req.url).searchParams;
  const pv = q.get('preview') !== 'off' && (SEO_LIVE || q.get('preview') === 'seo' || /(?:^|;\s*)mars_pv_seo=1(?:;|$)/.test(req.headers.get('Cookie') || ''));
  let page = await env.ASSETS.fetch(new Request(origin + '/courses.html'));
  if (page.status >= 300 && page.status < 400 && page.headers.get('Location')) page = await env.ASSETS.fetch(new Request(new URL(page.headers.get('Location'), origin)));
  let html = await page.text();
  let c = null, b = null, known = false, oldList = false; const early = {};   // known: the course list loaded, so "no match" really means no such course
  if (page2On(req)) for (const a of ['coursepages', 'outlines', 'trainers']) ctx.waitUntil(early[a] = sheetAction(a, ctx).catch(() => ({ body: '{}' })));   // all at the same time
  try { let d = await catalog(ctx); known = true; oldList = !!memo && Date.now() - memo.at > OLD_SECS * 1000;   // never wait here: the page must open at once (FRESH_FEE below brings the current fee)
    const find = l => l.courses.find(x => slugOf(x.t) === slug) || l.courses.find(x => slugOf(x.t) === SLUG_ALIAS[slug]) || l.courses.find(x => slugOf(x.t).startsWith(slug + '-')) || null;
    c = find(d); if (!c && !SLUG_MOVED[slug]) { d = await catalog(ctx, FRESH_SECS); c = find(d); }   // a course just added to the sheet: look at the current list before saying it is not there
    if (c) b = d.batches.find(x => normT(x.course) === normT(c.t)) || null; } catch (e) { /* preview falls back to the general one */ }
  if (known && !c && SLUG_MOVED[slug]) return Response.redirect(origin + '/course/' + SLUG_MOVED[slug] + new URL(req.url).search, 301);   // renamed course: old address moves for good
  const sapS = c ? sapSeo(c.t) : null;   // SAP courses: their own titles, headings and descriptions
  const s3on = seo3On(req), s3 = c ? seo3Of(c.t, s3on) : null;   // phase 3 (preview ?preview=seo3)
  const ntOn = notrOn(req);   // no trainer names on course pages (preview ?preview=notrainer)
  const name = c ? (s3 && s3.name) || sapName(c.t) : slug.split('-').map(w => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ');
  const cdesc = (sapS && sapS[3]) || (s3 && s3.lead) || (c && c.desc) || '';   // SAP preview: the page's own opening sentence   // the Courses sheet's description (the four analytics courses got their new text there on 15 Dec)
  const fee = c && c.fee ? (c.price < c.fee ? `${inr(c.price)} (offer, regular ${inr(c.fee)})` : inr(c.fee)) : '';
  const desc = sapS ? sapS[2] : s3 && s3.meta ? s3.meta : pv && c ? seoMeta(c, cdesc) : [fee && 'Fee ' + fee, c && c.dur, b && 'Next batch ' + niceDay(b.start), 'Live online or classroom in Kolkata', 'Certificate'].filter(Boolean).join(' · ')
    + (c && c.desc ? '. ' + c.desc : '');
  const title = `${name} | MARS Training & Solution`, img = origin + '/assets/logo.png', link = SITE + '/course/' + (c ? slugOf(c.t) : slug);
  const pageTitle = c ? (sapS ? sapS[0] : s3 && s3.title ? s3.title : pv ? seoTitle(name) : `${name} Course in Kolkata & Online | MARS Training & Solution`) : title;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${attr(pageTitle)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${attr(desc.slice(0, 300))}">`)
    .replace(/<meta property="og:[^>]*>\s*/g, '')
    .replace(/<link rel="canonical"[^>]*>\s*/g, '')
    .replace(/<head>/, `<head>\n<base href="/">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="MARS Training & Solution">\n<meta property="og:title" content="${attr(pv && c ? pageTitle : title)}">\n<meta property="og:description" content="${attr(desc.slice(0, 300))}">\n<meta property="og:url" content="${attr(link)}">\n<meta property="og:image" content="${attr(img)}">\n<meta name="twitter:card" content="summary">\n<link rel="canonical" href="${attr(link)}">`);
  if (c) {
    // Search engines read this page as the course's own page: its name as the main heading, what it covers, and Course details (schema.org).
    // The details window still opens on top; closing it brings back the normal Courses heading (site.js).
    const d0 = cdesc.length >= 255 ? cdesc.slice(0, (cdesc.lastIndexOf('. ') + 1) || 255) : cdesc;   // the saved description is cut at 260 letters: end on a full sentence
    const intro = `${d0 ? d0.replace(/\s*$/, '').replace(/([^.!?])$/, '$1.') + ' ' : ''}${c.dur ? 'Duration: ' + c.dur + '. ' : ''}Live online from anywhere${pv ? ' in India' : ''}, or in the classroom at our Kolkata centre, with a certificate after the final exam.`;
    let rel = '';
    if (pv) {
      const d = await catalog(ctx).catch(() => null);
      const links = relTitles(c.t, s3on).map(t => findCourse(d, t)).filter(Boolean)
        .map(x => { const n = dispName(x.t, s3on); return `<a href="/course/${slugOf(x.t)}" data-course="${attr(x.t)}">${esc(/\b(course|program|programme)$/i.test(n) ? n : n + ' course')}</a>`; });
      if (links.length) rel = `\n    <p class="crel" id="course-rel"><span>Related courses:</span> ${links.join('<i aria-hidden="true"> · </i>')}</p>`;
    }
    html = html.replace(/(<section class="page-hero">[\s\S]*?)(<h1>[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>)/, (m, pre, orig) =>
      `${pv && !/class="jrl"/.test(pre) ? pre.replace(/(<span class="pill">[\s\S]*?<\/span>)/, `$1<span class="jrl">${JR_ICON}<span>Every MARS course is <b>job-oriented</b> and built around <b>current industry demand and market requirements</b>.</span></span>`) : pre}`
      + (pv ? `<h1 id="course-h1">${esc(s3 && s3.h1 ? s3.h1 : sapS ? sapS[1] : courseWord(name))} <span class="grad">${esc((s3 && s3.h1Where) || 'in Kolkata')}</span></h1>` : `<h1 id="course-h1">${esc(name)} <span class="grad">course.</span></h1>`)
      + `\n    <p id="course-intro">${esc(intro)}</p>${rel}\n    <template id="hero-orig" data-title="Courses | MARS Training &amp; Solution">${orig}</template>`)
      ;
  } else if (known) {
    html = html.replace('</head>', '<meta name="robots" content="noindex">\n</head>');   // no such course (typo or removed course): keep it out of Google
  }
  let pages = null;
  if (c && page2On(req)) { try { pages = (JSON.parse((await early.coursepages).body) || {}).rows || []; } catch (e) { pages = []; } }
  let p2x = null;   // phase 3: modules, level and trainers for the Course details
  if (c && page2On(req) && (PAGE2_KEEP.has(normT(sapName(c.t))) || s3) && cpSettings(c.t, pages, s3)) {
    // full course page (phase 2): course content in the page, the catalogue behind "Browse all courses", no window opening by itself
    const d = await catalog(ctx).catch(() => null);
    let outlines = {}, trainers = []; try { outlines = (JSON.parse((await early.outlines).body) || {}).outlines || {}; } catch (e) {}
    try { trainers = (JSON.parse((await early.trainers).body) || {}).trainers || []; } catch (e) {}
    const posts = s3on ? await blogPosts(env, origin) : [];
    const p2 = d && coursePage2(c, d, b, outlines, trainers, pages, s3, posts, ntOn);
    if (p2 && s3on) p2x = { name: p2.nm, level: p2.P.level, team: ntOn ? [] : teamNames(trainers, p2.P.team || (CP[normT(c.t)] ? CP_TEAM : [])), teaches: p2.P.tools.map(t => t[0]).filter(Boolean), sections: p2.P.tools };
    if (p2) {
      html = html.replace(/<html([^>]*)>/, (m, a) => /class="/.test(a) ? m.replace('class="', 'class="cpage ') : `<html${a} class="cpage">`)
        .replace(/(<p class="crel" id="course-rel">[\s\S]*?<\/p>)/, `$1\n    <div class="cta"><a class="btn prime" href="${attr(p2.app('enroll'))}" target="_blank" rel="noopener">Enroll now</a><a class="btn ghost" href="${attr(p2.app('enquire'))}" target="_blank" rel="noopener">Free counselling</a></div>`)
        .replace(/(<\/div><\/section>\s*)(<section><div class="wrap">\s*<div class="tools">)/, (m, end, cat) => `${end}${p2.html}\n  <section id="catalog" hidden>${cat.slice('<section>'.length)}`)
        .replace('</head>', `${p2.faqLd ? ld(p2.faqLd) : ''}\n</head>`);
      if (new URL(req.url).searchParams.get('preview') === 'page2' && !PAGE2_LIVE) html = html.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
    }
  }
  if (c) html = html.replace('</head>', `${ld(courseLd(pv ? Object.assign({}, c, { desc: cdesc }) : c, link, p2x || (s3 ? { name } : null)))}\n</head>`);
  if (s3on && !SEO3_LIVE && q.get('preview') === 'seo3') html = html.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
  if (ntOn && !NOTR_LIVE && q.get('preview') === 'notrainer') html = html.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
  if (pv) {
    // the trust banner space is kept from the start (style.css, html.pv-seo), the offer line is already in the page, preview copies stay out of Google
    html = html.replace(/<html([^>]*)>/, (m, a) => /\bpv-seo\b/.test(a) ? m : /class="/.test(a) ? m.replace('class="', 'class="pv-seo ') : `<html${a} class="pv-seo">`);
    const bar = await offerBarHtml(ctx);
    if (bar) html = html.replace(/<body([^>]*)>/, `<body$1>\n${bar}`);
    if (q.get('preview') === 'seo' && !SEO_LIVE) html = html.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
  }
  if (obarOn(req)) html = steadyClass(html);
  if (c && oldList) html = html.replace('</body>', () => FRESH_FEE + '\n</body>');
  const hd = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': (pv && !SEO_LIVE) || (page2On(req) && !PAGE2_LIVE) || (s3on && !SEO3_LIVE) || (ntOn && !NOTR_LIVE) ? 'private, no-store' : oldList ? 'public, max-age=0, must-revalidate' : 'public, max-age=300' });
  if (q.get('preview') === 'seo3') hd.append('Set-Cookie', 'mars_pv_seo3=1; Path=/; SameSite=Lax; Secure');
  else if (q.get('preview') === 'notrainer') hd.append('Set-Cookie', 'mars_pv_notr=1; Path=/; SameSite=Lax; Secure');
  else if (q.get('preview') === 'names') hd.append('Set-Cookie', 'mars_pv_notr=; Path=/; Max-Age=0; SameSite=Lax; Secure');
  else if (q.get('preview') === 'off') { hd.append('Set-Cookie', 'mars_pv_seo3=; Path=/; Max-Age=0; SameSite=Lax; Secure'); hd.append('Set-Cookie', 'mars_pv_notr=; Path=/; Max-Age=0; SameSite=Lax; Secure'); }
  return new Response(html, { status: 200, headers: hd });
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const SITE = 'https://marstraining.in';
const ADDRESS = { '@type': 'PostalAddress', streetAddress: 'Ground Floor, P-74 Nani Gopal Roy Chowdhury Avenue, CIT Road', addressLocality: 'Kolkata', addressRegion: 'West Bengal', postalCode: '700014', addressCountry: 'IN' };
const PROVIDER = { '@type': 'EducationalOrganization', '@id': SITE + '/#org', name: 'MARS Training & Solution', url: SITE + '/', logo: SITE + '/assets/logo.png', address: ADDRESS, areaServed: { '@type': 'Country', name: 'India' } };
/* schema.org Course (Google "Course info"): name, description, provider, price, online + classroom instances with the course hours */
function courseLd(c, link, x) {
  const hrs = (String(c.dur).match(/(\d+(?:\.\d+)?)\s*(?:[–-]\s*\d+\s*)?hours/i) || [])[1];
  const work = Object.assign(hrs ? { courseWorkload: 'PT' + Math.round(Number(hrs)) + 'H' } : {},
    x && x.team && x.team.length ? { instructor: x.team.map(n => ({ '@type': 'Person', name: n })) } : {});
  const more = !x ? {} : Object.assign(x.level ? { educationalLevel: x.level } : {}, x.teaches && x.teaches.length ? { teaches: x.teaches } : {},
    x.sections && x.sections.length ? { syllabusSections: x.sections.map(([n, h, t]) => Object.assign({ '@type': 'Syllabus', name: n, description: t }, isoDur(h) ? { timeRequired: isoDur(h) } : {})) } : {});
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Course', '@id': link + '#course', name: (x && x.name) || c.t, ...more, description: (c.desc || `${c.t} course by MARS Training & Solution, Kolkata.`).slice(0, 300), url: link, inLanguage: 'en-IN',
      ...(c.cat ? { about: c.cat } : {}), provider: PROVIDER, educationalCredentialAwarded: 'MARS Course Completion Certificate',
      offers: [{ '@type': 'Offer', category: 'Paid', price: c.price || c.fee, priceCurrency: 'INR', url: link }],
      hasCourseInstance: [{ '@type': 'CourseInstance', courseMode: 'Online', ...work },
        { '@type': 'CourseInstance', courseMode: 'Onsite', location: { '@type': 'Place', name: 'MARS Training & Solution, Kolkata', address: ADDRESS }, ...work }] },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Courses', item: SITE + '/courses' },
      { '@type': 'ListItem', position: 3, name: (x && x.name) || c.t, item: link }] }] };
}
/* /sitemap-courses.xml: one link per course on the website, made from the live course list (so new courses are added by themselves) */
async function courseSitemap(ctx) {
  const d = await catalog(ctx), seen = new Set();
  const urls = d.courses.map(c => slugOf(c.t)).filter(s => s && !seen.has(s) && seen.add(s));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(s => `<url><loc>${SITE}/course/${s}</loc><priority>0.8</priority></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}

/* ---------- Live job alerts: GET /api/jobs?cat=<key>&loc=kolkata|india ----------
 * Pulls the latest openings from Adzuna, Jooble and Careerjet with their official publisher APIs, merges them,
 * removes duplicates and keeps the newest first. Each category + location is saved for 6 hours, so the sources are asked
 * at most 4 times a day per search. Keys are Cloudflare secrets (Settings > Variables and Secrets of the mars-website worker):
 *   ADZUNA_APP_ID + ADZUNA_APP_KEY   (developer.adzuna.com)
 *   JOOBLE_KEY                       (jooble.org/api/about)
 *   CAREERJET_KEY                    (Careerjet Publisher account > API key)
 * A source without a key is skipped; with no keys at all the answer says so (the page then shows sample cards).
 * JOB_SOURCES below says which sources are used: Jooble only since Dec 2026 (Careerjet refuses servers without a fixed IP,
 * Adzuna has no keys yet). Set one to true to turn it back on. */
const JOB_SOURCES = { jooble: true, adzuna: false, careerjet: false };
const JOB_CATS = {
  mis: ['MIS executive', 'MIS analyst', 'MIS'],
  data: ['data analyst', 'data analytics'],
  sap: ['SAP FICO', 'SAP MM', 'SAP SD'],
  sql: ['SQL developer', 'database administrator'],
  ai: ['generative AI', 'AI engineer'],
  excel: ['Power BI', 'advanced excel', 'excel'],
  gsheets: ['google apps script', 'google sheets'],
  it: ['business analyst', 'data engineer'],
};
// a job is kept only when its title fits the chosen skill
const JOB_FIT = {
  mis: /\bmis\b|reporting|\breports?\b|dashboard|excel|power ?bi|data|analyst/i,
  data: /data|analyt|\bbi\b|power ?bi|tableau|\bsql\b|python|insight/i,
  sap: /\bsap\b/i,
  sql: /sql|database|\bdba\b|oracle|postgres|mysql|data engineer/i,
  ai: /\bai\b|artificial|machine learning|\bml\b|gen ?ai|\bllm|prompt|data scien|nlp/i,
  excel: /excel|power ?bi|\bbi\b|dashboard|\bmis\b|reporting/i,
  gsheets: /google sheets?|apps script|gsheets?|google workspace|appsheet/i,
  it: /analyst|data|engineer|developer|software|\bit\b|programmer|consultant/i,
};
const JOB_SECS = 6 * 3600, JOB_DAYS = 30;   // each list is saved 6 hours, so Jooble's limited key lasts longer
// keep only openings in India (some sources fill gaps with US or other jobs)
const KOL = /kolk?att?a|kolkota|calcutta|howrah|salt ?lake|new ?town|rajarhat|bidhannagar|sector ?v\b|dum ?dum|barasat|garia|behala|jadavpur|park street|sealdah|esplanade|ballygunge|tollygunge|hooghly|durgapur|west bengal|\bwb\b/i;
const IN_PLACE = /\b(india|kolkatta|kolkota|kolkata|calcutta|howrah|salt lake|new town|durgapur|siliguri|asansol|kharagpur|bhubaneswar|ranchi|patna|guwahati|delhi|new delhi|ncr|noida|gurgaon|gurugram|ghaziabad|faridabad|mumbai|navi mumbai|thane|pune|bengaluru|bangalore|hyderabad|secunderabad|chennai|ahmedabad|vadodara|surat|jaipur|lucknow|kanpur|indore|bhopal|nagpur|chandigarh|mohali|kochi|cochin|trivandrum|thiruvananthapuram|coimbatore|mysore|mysuru|mangalore|visakhapatnam|vijayawada|nashik|raipur|dehradun|ludhiana|amritsar|west bengal|maharashtra|karnataka|tamil nadu|telangana|gujarat|rajasthan|uttar pradesh|odisha|orissa|jharkhand|bihar|assam|kerala|haryana|punjab|madhya pradesh|andhra pradesh|remote)\b/i;
const NOT_IN = /\b(united states|usa|u\.s\.|united kingdom|uk|canada|australia|singapore|dubai|uae|germany|philippines)\b|,\s*[A-Z]{2}$/;
const jtext = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const jexp = t => { const s = String(t || ''); let m = s.match(/(\d{1,2})\s*(?:-|–|to)\s*(\d{1,2})\s*\+?\s*(?:yrs?|years?)/i); if (m) return `${m[1]}–${m[2]} yrs`;
  m = s.match(/(\d{1,2})\s*\+\s*(?:yrs?|years?)/i) || s.match(/(?:minimum|min\.?|at least)\s*(\d{1,2})\s*(?:yrs?|years?)/i); if (m) return `${m[1]}+ yrs`;
  return /\bfreshers?\b/i.test(s) ? 'Fresher' : ''; };
const jday = v => { const d = new Date(v); return isNaN(d) ? '' : d.toISOString().slice(0, 10); };
// job sites spell Kolkata many ways (Kolkatta, Kolkota, Calcutta...): always show "Kolkata", and drop repeated parts ("Kolkata, Kolkata")
const kolfix = s => String(s || '').replace(/\b(?:kolk?att?a|kolkota)\b/gi, 'Kolkata');
const jplace = s => { const seen = new Set(); return kolfix(s).replace(/\bcalcutta\b/gi, 'Kolkata').split(/\s*,\s*/).filter(p => p && !seen.has(p.toLowerCase()) && seen.add(p.toLowerCase())).join(', '); };
async function adzuna(env, q, loc) {
  if (!env.ADZUNA_APP_ID || !env.ADZUNA_APP_KEY) return null;
  const u = new URL('https://api.adzuna.com/v1/api/jobs/in/search/1');
  Object.entries({ app_id: env.ADZUNA_APP_ID, app_key: env.ADZUNA_APP_KEY, results_per_page: 20, what_phrase: q, sort_by: 'date', max_days_old: JOB_DAYS, 'content-type': 'application/json' }).forEach(([k, v]) => u.searchParams.set(k, v));
  if (loc === 'kolkata') u.searchParams.set('where', 'Kolkata');
  const r = await fetch(u); if (!r.ok) throw new Error('adzuna ' + r.status);
  return ((await r.json()).results || []).map(j => ({ title: jtext(j.title), company: jtext(j.company && j.company.display_name), location: jtext(j.location && j.location.display_name),
    posted: jday(j.created), link: j.redirect_url, exp: jexp(j.title + ' ' + j.description), salary: j.salary_min ? inr(j.salary_min) + (j.salary_max && j.salary_max !== j.salary_min ? '–' + inr(j.salary_max) : '') + ' a year' : '', src: 'Adzuna' }));
}
async function jooble(env, q, loc) {
  if (!env.JOOBLE_KEY) return null;
  // India keys are issued on in.jooble.org; try it first, then the global address
  const tried = [];
  for (const host of ['https://in.jooble.org', 'https://jooble.org']) {
    const r = await fetch(host + '/api/' + env.JOOBLE_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ keywords: q, location: loc === 'kolkata' ? 'Kolkata' : 'India', radius: loc === 'kolkata' ? '40' : undefined, page: '1' }) });
    if (!r.ok) { tried.push(host.replace('https://', '') + ' ' + r.status); if (r.status === 429) break; continue; }   // 429 = too many requests: stop asking for now
    const d = await r.json().catch(() => ({}));
    if (loc === 'kolkata') {   // also the general India results, keeping the Kolkata ones
      try { const r2 = await fetch(host + '/api/' + env.JOOBLE_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ keywords: q + ' Kolkata', location: '', page: '1' }) });
        if (r2.ok) { const d2 = await r2.json().catch(() => ({})); d.jobs = (d.jobs || []).concat(d2.jobs || []); } } catch (e) {}
    }
    const list = (d.jobs || []).map(j => ({ title: jtext(j.title), company: jtext(j.company), location: jtext(j.location), posted: jday(j.updated), link: j.link,
      exp: jexp(j.title + ' ' + j.snippet), salary: jtext(j.salary), src: 'Jooble' }));
    if (list.length) return list;
    tried.push(host.replace('https://', '') + ' 0 results');
  }
  throw new Error('jooble: ' + tried.join(', '));
}
// Jooble refuses bursts (429), so its searches for one skill run one after another, and stop at the first refusal
async function joobleAll(env, qs, loc) {
  if (!env.JOOBLE_KEY) return null;
  const all = []; let err;
  for (const q of qs) { try { all.push(...(await jooble(env, q, loc) || [])); } catch (e) { err = e; if (/ 429/.test(e.message)) break; } }
  if (!all.length && err) throw err;
  return all;
}
async function careerjet(env, q, loc, ip, ua) {
  // Careerjet v4: API key from the Publisher account, sent as Basic auth (key + ":")
  const key = env.CAREERJET_KEY || env.CAREERJET_AFFID;
  if (!key) return null;
  const params = { locale_code: 'en_IN', keywords: q, location: loc === 'kolkata' ? 'Kolkata' : 'India', user_ip: ip || '1.1.1.1', user_agent: ua || 'Mozilla/5.0', sort: 'date', pagesize: 20, page_size: 20 };
  // Careerjet blocks Cloudflare's servers (525 on https, 403 on http, Dec 2026), so the search goes through the MARS Apps Script
  // (action careerjetRelay in Code.gs, on Google's servers), which asks Careerjet with this key and passes the answer back
  const r = await fetch(DATA_URL.split('?')[0], { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'careerjetRelay', key, q: params }) })
    .catch(e => ({ ok: false, status: 'relay unreachable' }));
  if (!r.ok) throw new Error('careerjet relay ' + r.status);
  const w = await r.json().catch(() => ({}));
  if (!w.ok) throw new Error('careerjet ' + (w.status || w.error || 'no answer') + ' ' + String(w.body || '').replace(/\s+/g, ' ').slice(0, 140));   // Careerjet's own reason (never contains the key)
  let d = {}; try { d = JSON.parse(w.body || '{}'); } catch (e) {}
  return (d.jobs || d.results || []).map(j => ({ title: jtext(j.title), company: jtext(j.company), location: jtext(j.locations || j.location), posted: jday(j.date || j.posted_at), link: j.url || j.link,
    exp: jexp(j.title + ' ' + j.description), salary: jtext(j.salary), src: 'Careerjet' }));
}
async function jobs(req, env, ctx, url) {
  const cat = JOB_CATS[url.searchParams.get('cat')] ? url.searchParams.get('cat') : 'mis', loc = url.searchParams.get('loc') === 'india' ? 'india' : 'kolkata';
  const key = new Request(`https://marstraining.in/__jobs/v12/${cat}/${loc}`);
  // the last list that had jobs is also kept for 3 days, so a skill never shows empty when a job site refuses for a while
  const keep = new Request(`https://marstraining.in/__jobs/keep/${cat}/${loc}`), old9 = new Request(`https://marstraining.in/__jobs/v9/${cat}/${loc}`);
  const fix = d => { (d.jobs || []).forEach(j => { j.location = jplace(j.location); j.title = kolfix(j.title); }); return d; };
  const save = (k, d, secs) => ctx.waitUntil(caches.default.put(k, new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + secs } })));
  const hit = await caches.default.match(key); if (hit) return json(fix(await hit.json()), 200, { 'Cache-Control': 'public, max-age=300' });
  const on = { jooble: JOB_SOURCES.jooble && !!env.JOOBLE_KEY, adzuna: JOB_SOURCES.adzuna && !!env.ADZUNA_APP_ID, careerjet: JOB_SOURCES.careerjet && !!(env.CAREERJET_KEY || env.CAREERJET_AFFID) };
  if (!on.jooble && !on.adzuna && !on.careerjet) return json({ ok: true, sample: true, cat, loc, jobs: [] });
  const ip = req.headers.get('CF-Connecting-IP'), ua = req.headers.get('User-Agent');
  // a source that just refused (Jooble 429) or cannot be reached (Careerjet 525) is left alone for a while, so every tab answers fast
  const rest = n => new Request(`https://marstraining.in/__jobs/rest/${n}`);
  const [jRest, cRest] = await Promise.all([caches.default.match(rest('jooble')), caches.default.match(rest('careerjet-relay2'))]);
  const calls = on.jooble ? [jRest ? Promise.reject(new Error('jooble: resting after 429')) : joobleAll(env, JOB_CATS[cat], loc)] : [];
  JOB_CATS[cat].forEach(q => { if (on.adzuna) calls.push(adzuna(env, q, loc)); if (on.careerjet && !cRest) calls.push(careerjet(env, q, loc, ip, ua)); });
  calls.forEach(p => p && p.catch && p.catch(() => {}));
  const got = await Promise.allSettled(calls), seen = new Set(), list = [], cut = new Date(Date.now() - JOB_DAYS * 864e5).toISOString().slice(0, 10);
  const raw = {}, places = {};
  got.forEach(g => { if (g.status !== 'fulfilled' || !g.value) return; g.value.forEach(j => {
    raw[j.src] = (raw[j.src] || 0) + 1; if (Object.keys(places).length < 12) places[j.location || '?'] = 1;
    if (!j.title || !/^https?:\/\//.test(j.link || '')) return; if (j.posted && j.posted < cut) return;
    if (NOT_IN.test(j.location || '') || !(IN_PLACE.test(j.location || '') || KOL.test(j.location || ''))) return;
    if (JOB_FIT[cat] && !JOB_FIT[cat].test(j.title)) return;
    if (/page not found|^n\/?a$|^null$|^undefined$/i.test(j.company || '')) j.company = '';
    if (loc === 'kolkata' && !(KOL.test(j.location || '') || /remote/i.test(j.location || ''))) return;
    j.location = jplace(j.location); j.title = kolfix(j.title);
    const k = normT(j.title) + '|' + normT(j.company) + '|' + normT(j.location).split(' ')[0]; if (seen.has(k)) return; seen.add(k); list.push(j); }); });
  list.sort((a, b) => (b.posted || '').localeCompare(a.posted || ''));
  const why = got.filter(g => g.status === 'rejected').map(g => String(g.reason && g.reason.message || g.reason).slice(0, 80));
  if (why.some(w => /^jooble: .* 429/.test(w))) save(rest('jooble'), { at: Date.now() }, 1800);   // rest 30 minutes
  // Careerjet only accepts requests from server IPs listed in the Publisher account ("Unauthorized access from IP"); Cloudflare and
  // Google have no fixed IP, so after that answer it rests a day; a wrong key or a block rests 6 hours
  if (why.some(w => /^careerjet 403 .*Unauthorized access from IP/i.test(w))) save(rest('careerjet-relay2'), { at: Date.now() }, 24 * 3600);
  else if (why.some(w => /^careerjet (40[13]|52\d)/.test(w))) save(rest('careerjet-relay2'), { at: Date.now() }, 6 * 3600);
  if (on.jooble && jRest) why.push('jooble: resting after 429'); if (on.careerjet && cRest) why.push('careerjet: resting after an error (wrong key or blocked)');
  const answered = src => !src || !why.some(w => w.toLowerCase().startsWith(String(src).toLowerCase()));   // true when that source answered this time
  const out = { ok: true, cat, loc, at: new Date().toISOString(), jobs: list.slice(0, 40) };
  if (list.length && why.length) {   // a source failed this time: keep its last good jobs alongside the fresh ones
    const was = await caches.default.match(keep).then(m => m ? m.json() : null).catch(() => null);
    const have = new Set(list.map(j => j.link));
    ((was && was.jobs) || []).forEach(j => { if (j && j.link && !have.has(j.link) && !(j.posted && j.posted < cut) && !answered(j.src)) { have.add(j.link); list.push(j); } });
    list.sort((a, b) => (b.posted || '').localeCompare(a.posted || '')); out.jobs = fix({ jobs: list.slice(0, 40) }).jobs;
  }
  if (list.length) { save(key, out, JOB_SECS); save(keep, out, 3 * 86400); return json(out, 200, { 'Cache-Control': 'public, max-age=300' }); }
  out.why = [...new Set(why)]; out.found = raw; out.places = Object.keys(places);
  // nothing came back (usually a job site refusing for a while): show the last list that had jobs, and ask again in 30 minutes
  const prev = (await caches.default.match(keep)) || (await caches.default.match(old9));
  if (prev) { const p = fix(await prev.json()); if ((p.jobs || []).length) { p.stale = true; p.why = out.why; save(key, p, 1800); return json(p, 200, { 'Cache-Control': 'public, max-age=300' }); } }
  // still nothing: borrow the jobs that fit this skill (and place) from every other saved list
  const keys = []; Object.keys(JOB_CATS).forEach(c => ['kolkata', 'india'].forEach(l => ['keep', 'v12', 'v11', 'v10', 'v9'].forEach(v => keys.push(`https://marstraining.in/__jobs/${v}/${c}/${l}`))));
  const pool = await Promise.all(keys.map(k => caches.default.match(new Request(k)).then(m => m ? m.json() : null).catch(() => null)));
  const links = new Set(), lent = [];
  pool.forEach(d => ((d && d.jobs) || []).forEach(j => {
    if (!j || !j.title || links.has(j.link) || (JOB_FIT[cat] && !JOB_FIT[cat].test(j.title))) return;
    if (loc === 'kolkata' && !(KOL.test(j.location || '') || /remote/i.test(j.location || ''))) return;
    links.add(j.link); lent.push(j); }));
  if (lent.length) {
    lent.sort((a, b) => (b.posted || '').localeCompare(a.posted || ''));
    const b = fix({ ok: true, cat, loc, at: out.at, borrowed: true, why: out.why, jobs: lent.slice(0, 40) });
    save(key, b, 1800); return json(b, 200, { 'Cache-Control': 'public, max-age=300' });
  }
  if (out.why.length) save(key, out, 300);   // a refusal with no saved list: wait 5 minutes before asking the job sites again
  return json(out, 200, { 'Cache-Control': 'public, max-age=300' });
}

/* ===== Old addresses (only reached for addresses that are NOT a page of the current site) =====
 * The site before Nov 2026 was WordPress. Google still lists some of its pages, and the spam pages a hacker added
 * to it in May 2026. Old real pages: 301 to the matching new page, so visitors and Google rankings carry over.
 * Spam pages: 410 Gone, so Google removes them faster than with a plain 404. Everything else stays a normal 404. */
const OLD_PAGES = [
  [/^\/wp-content\/uploads\/.*course-outline/i, '/courses'],
  [/^\/wp-content\/uploads\/.*feedback/i, '/reviews'],
  [/^\/wp-content\/uploads\//i, '/blog'],
  [/^\/(category\/(blogs?|news)|author|tag|feed)(\/|$)/, '/blog'],
  [/^\/how-to-calculate-difference-between-two-date-in-excel-datedif(\/|$)/, '/blog/datedif-in-excel-difference-between-two-dates'],
  [/^\/hot-performance-issues-solution-in-excel-workbooks(\/|$)/, '/blog/excel-file-running-slow-how-to-fix'],
  [/^\/(how-to-[a-z0-9-]+|hot-performance-issues-solution-in-excel-workbooks|create-a-pivottable-with-an-external-data-source-without-opening-file)(\/|$)/, '/blog'],
  [/^\/advance-excel(\/|$)/, '/course/advanced-excel'],
  [/^\/excel-vba(\/|$)/, '/course/vba-macros'],
  [/^\/mis-excel-dashboard(\/|$)/, '/course/mis-reporting-dashboards'],
  [/^\/(course|category\/course|ms-office-365|ms-word-basic-to-advance|tableau|open-office|ms-teams|post-training-supportno-conditions-apply)(\/|$)/, '/courses'],
  [/^\/testimonials?(\/|$)/, '/reviews'],
  [/^\/(product|product-tag|product-category)\/[a-z0-9-]+\/?$/, '/#services'],
  [/^\/(services|shop)\/?$/, '/#services'],
  [/^\/downloads\/$/, '/downloads'],
  [/^\/about(-us)?\/?$/, '/#about'],
  [/^\/(corporate|corporate-trainings|corporate-training-kolkata)\/?$/, '/corporate-training'],
  [/^\/contact(-us)?\/?$/, '/#contact'],
  [/^\/faqs?\/?$/, '/'],
  [/^\/home\d*\/?$/, '/'],                       // /home2/: the old site's second home page
  [/^\/videos?\/?$/, 'https://www.youtube.com/@marstrainingsolution9774'],   // the old Videos page listed our YouTube tutorials
  [/^\/gallery\/$/, '/gallery'],
];
const SPAM = [
  /[A-Z]{3,}/,                                   // /ndr/VIDEO-…, /TOGEL-…: the hacked pages all use CAPITAL slugs
  /^\/\d{5,}\/?$/,                               // /120217417
  /^\/(?=[^/]*[A-Z])[A-Z0-9-]{6,}\/?$/,          // /LK21-17-2758 (capitals, digits and dashes only)
  /^\/(products|items|hg|e|reserve|shop\/pg)(\/|$)/,
  /^\/cate-/,
  /^\/ctg\//,                                    // /ctg/search/similarImageSearchResultView/?ctgItemCd=…
  /^\/zxc[a-z]*\.xml$/i,                         // the hacker's sitemaps
  /^\/(sitemap_index|wp-sitemap|post-sitemap|page-sitemap|product-sitemap)[^/]*\.xml$/i,
  /^\/(wp-login\.php|wp-admin|wp-json|wp-includes|xmlrpc\.php)/i,
];
/* Old WordPress addresses on the home page: /?p=526, /?page_id=1183, /?product=…, /?s=… The new site never uses these
   parameters (it uses ?utm_…, ?fbclid and friends, which still open the home page), but they used to show the home page,
   so Google kept them as duplicates. 410 Gone tells it to drop them. In Search Console they had 1 click in 16 months (Dec 2026).
   wrangler.jsonc sends "/" to this worker first (run_worker_first) so these rules see the home page at all. */
const WP_QUERY = /^(p|page_id|attachment_id|cat|tag|author|m|s|post_type|feed|replytocom|preview_id|product|product_cat|product_tag|add-to-cart|post|page)$/;
const gone = () => new Response('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page removed</title><p style="font:16px system-ui;margin:40px">This page no longer exists. <a href="/">Go to MARS Training &amp; Solution</a></p>',
  { status: 410, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'public, max-age=86400' } });
function legacy(url) {
  const p = url.pathname;
  if ((p === '/' || p === '/index.php') && [...url.searchParams.keys()].some(k => WP_QUERY.test(k))) return gone();
  if (/^\/blog\/gen-ai-at-work-safely(\.html)?\/?$/.test(p)) return Response.redirect(url.origin + '/blog/how-to-use-ai-for-daily-office-work', 301);   // merged into that article, Dec 2026
  if (p === '/' || p.startsWith('/api/') || p.startsWith('/assets/') || p.startsWith('/blog/')) return null;
  for (const [re, to] of OLD_PAGES) if (re.test(p)) return Response.redirect(/^https?:/.test(to) ? to : url.origin + to, 301);
  if (SPAM.some(re => re.test(p))) return gone();
  return null;
}

export default {
  async fetch(req, env, ctx) {
    KV = env.SHARED || null;
    const url = new URL(req.url);
    if (url.pathname === '/api/catalog' && req.method === 'GET') {
      try { return json(await catalog(ctx, OLD_SECS), 200, { 'Cache-Control': 'public, max-age=60' }); } catch (e) { return json({ ok: false, error: 'data' }, 503); }
    }
    if (url.pathname === '/api/sheet' && req.method === 'GET') {
      const action = url.searchParams.get('action') || '';
      if (!SHEET_ACTIONS.has(action)) return json({ ok: false, error: 'Unknown action' }, 400);
      try { const t = Date.now(), r = await sheetAction(action, ctx, OLD_SECS);
        return new Response(r.body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=30',
          'Server-Timing': `sheet;desc="${r.src}";dur=${Date.now() - t}`, 'Timing-Allow-Origin': '*', 'X-Sheet-Age': String(r.age ?? 0) } }); }
      catch (e) { return json({ ok: false, error: 'data' }, 503); }
    }
    if (url.pathname === '/api/gallery' && req.method === 'GET') {
      try { return json(await gallery(ctx), 200, { 'Cache-Control': 'public, max-age=120' }); } catch (e) { return json({ ok: false, events: [] }, 503); }
    }
    if (url.pathname === '/api/jobs' && req.method === 'GET') {
      try { return await jobs(req, env, ctx, url); } catch (e) { return json({ ok: false, jobs: [] }, 503); }
    }
    if (url.pathname === '/api/chat') return req.method === 'POST' ? chat(req, env, ctx) : json({ ok: false, error: 'Use POST' }, 405);
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
    if (/^\/feedback(\.html)?\/?$/i.test(url.pathname)) return Response.redirect(url.origin + '/reviews' + url.search, 301);   // old link (page renamed to Reviews)
    if (url.pathname === '/sitemap-courses.xml') {
      try { return await courseSitemap(ctx); } catch (e) { return new Response('Course list not available, try again later', { status: 503, headers: { 'Retry-After': '600' } }); }
    }
    if (url.pathname === '/courses') return coursesPage(req, env, ctx);
    const cm = url.pathname.match(/^\/course\/([a-z0-9-]+)\/?$/i);
    if (cm && req.method === 'GET') return coursePage(req, env, ctx, cm[1].toLowerCase());
    const old = legacy(url);   // old WordPress addresses and hacked spam pages (only reached when no page of the site matches)
    if (old) return old;
    if (BAR_PAGES.test(url.pathname) && req.method === 'GET') return homePage(req, env, ctx);
    return env.ASSETS.fetch(req);
  }
};
