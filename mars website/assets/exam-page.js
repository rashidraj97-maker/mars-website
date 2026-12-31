/* MARS website: Online exam page (Services > Exam, /exam). Also opened from My courses in the MARS app (?id=ENROLLMENT-ID).
 * Enrollment ID + mobile -> every check (fees, course completed, exam opened by MARS, exam open), then the next step:
 * exam fee (Razorpay), the timed exam (answers saved as you go), the result and, on a pass, the certificate download.
 * Every rule is checked on the server (Apps Script, action "exam"); this page only shows what the server says. */
(() => {
  const root = document.getElementById('exApp'); if (!root) return;
  const CFG = typeof SITE !== 'undefined' ? SITE : (window.SITE || {});   // site.js settings (a top-level const, so not on window)
  const API = CFG.api || '';
  const fv = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = ['A', 'B', 'C', 'D'], SKEY = 'mars_exam_web_sess', MKEY = 'mars_exam_web_me';
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = n => String(n).padStart(2, '0'), num = v => Math.round(v * 100) / 100;
  const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const fmtDay = s => { if (!s) return '-'; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return d ? `${pad(d)} ${MON[m - 1]} ${y}` : String(s); };
  const fmtD = ts => { if (!ts) return '-'; const d = new Date(ts); return `${pad(d.getDate())} ${MON[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtDur = s => `${Math.floor(s / 60)}m ${pad(s % 60)}s`;
  const clock = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  const keep = (box, k, v) => { try { if (v === undefined) return JSON.parse(box.getItem(k) || 'null'); if (v === null) box.removeItem(k); else box.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const local = (k, v) => keep(window.localStorage, k, v), tab = (k, v) => keep(window.sessionStorage, k, v);
  const initials = n => String(n || '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || 'M';
  const WA = CFG.whatsapp || '919870259245';
  const waLink = (id, why) => `https://wa.me/${WA}?text=${encodeURIComponent(`Hi, about my online exam (${why}). ID: ${id}`)}`;
  const api = b => !API ? Promise.resolve({ ok: false, error: 'The exam is not connected yet.' })
    : fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'exam' }, b)) }).then(r => r.json())
      .catch(() => ({ ok: false, error: 'Could not connect. Please check your internet and try again.' }));
  const certLookup = (id, phone) => fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'certLookup', id, phone, hardcopy: false }) })
    .then(r => r.json()).catch(() => ({ ok: false }));
  /* Printed certificate (Rs 100, collected from the office), offered after passing. false hides the order box. */
  const HC_ON = true;
  const toTop = () => { const hd = document.querySelector('.head'), y = root.getBoundingClientRect().top + scrollY - ((hd && hd.offsetHeight) || 0) - 12; scrollTo({ top: Math.max(0, y), behavior: 'instant' }); };

  /* ---------- state ---------- */
  const q = new URLSearchParams(location.search), me = tab(MKEY) || {};
  const ui = { step: 'login', id: String(q.get('id') || me.id || '').trim().toUpperCase(), ph: me.ph || '', err: '', busy: false, st: null, agree: false, payMsg: '', paidOk: false, done: null, cert: null, review: false, confirm: false, note: '' };
  let sess = local(SKEY);   // the running exam: { attemptId, token, endsAt, offset, questions, answers, marks, i, kind, course, id }
  if (sess && !(sess.attemptId && sess.token && Array.isArray(sess.questions) && sess.questions.length)) { sess = null; local(SKEY, null); }
  /* Sample exam: a free practice run of the real exam (any course with Sample Exam = Yes in Exam Settings). Nothing is recorded.
   * false hides the sample card. */
  const SAMPLE_ON = true;
  /* Preview (?preview=sample): also lists the samples set to Preview in Exam Settings, and shows the explanations after submitting. */
  const SMP_PV = (() => { try { if (q.get('preview') === 'sample') sessionStorage.setItem('mars_pv_sample', '1'); return sessionStorage.getItem('mars_pv_sample') === '1'; } catch (e) { return false; } })();
  const SMP_WHY = true;   // explanations under each answer after a sample (false hides them)
  Object.assign(ui, { smp: null, smpC: '', sdone: null, smpCat: '', smpQ: '' });
  /* Many samples (more than SMP_FLAT) are grouped into category tabs, using each course's Category from the Courses sheet
   * (via /api/catalog). A course not in the catalog goes under "Other courses". With SMP_FLAT or fewer, one button per course. */
  const SMP_FLAT = 6;
  let smpCats = null;   // [{ name, list: [sample] }] or null for the flat layout
  const ckey = t => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const smpOf = () => (ui.smp || []).find(x => x.course === ui.smpC) || (ui.smp || [])[0];
  /* Older batches: participants listed in the sheet's OLD BI EXAM / OLD SQL EXAM tabs sign in with Participant ID + name.
   * Opened with the switch above the form, or directly with /exam?old=1. false hides the switch. */
  const OLD_ON = true;
  Object.assign(ui, { old: OLD_ON && (q.has('old') || (!q.get('id') && !!me.old)), name: me.name || '', oc: '' });
  const who = () => ui.old ? { id: ui.id, old: true, name: ui.name, course: ui.oc } : { id: ui.id, phone: ui.ph };
  const idName = () => ui.old ? 'Participant ID' : 'Enrollment ID';
  const now = () => Date.now() + ((sess && sess.offset) || 0);

  /* ---------- screens ---------- */
  function vLogin() {
    return `<form class="jform xp-form" id="xpLogin" novalidate>
      <h2>Check your exam</h2>
      ${OLD_ON ? `<div class="xp-who2" role="group" aria-label="How to sign in"><button type="button" data-xp="mode" data-c="" aria-pressed="${!ui.old}">Enrollment ID<small>and mobile number</small></button><button type="button" data-xp="mode" data-c="old" aria-pressed="${ui.old}">Participant ID<small>and name (older batches)</small></button></div>` : ''}
      ${ui.old ? `<label>Participant ID *<input id="xpId" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. MARS-123-ABC" value="${esc(ui.id)}"></label>
      <label>Your name *<input id="xpNm" required autocomplete="name" autocapitalize="words" spellcheck="false" placeholder="As given to MARS" value="${esc(ui.name)}"></label>` : `<label>Enrollment ID *<input id="xpId" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. MARS-2611-0123" value="${esc(ui.id)}"></label>
      <label>Registered mobile number *<input id="xpPh" required type="tel" inputmode="numeric" autocomplete="tel" placeholder="The 10-digit number you enrolled with" value="${esc(ui.ph)}"></label>`}
      ${ui.err ? `<p class="err" role="alert">${esc(ui.err)}</p>` : ''}
      <button class="btn prime" type="submit"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Checking…' : 'Check my exam'}</button>
      <p class="small">${ui.old ? 'For participants of older batches whose name is on the MARS exam list. Type your Participant ID and name, then take your exam here.' : 'We check your Enrollment ID and mobile number, then show whether your exam is open and what to do next.'}</p>
    </form>${smpCard()}`;
  }
  /* ---------- sample exam screens ---------- */
  function smpCard() {
    const x = smpOf(); if (!SAMPLE_ON || !x) return '';
    const many = ui.smp.length > 1, same = ui.smp.every(y => y.cnt === x.cnt && y.dur === x.dur && y.pass === x.pass);
    const facts = same ? `<ul class="xp-facts"><li><b>${x.cnt}</b>questions</li><li><b>${x.dur}</b>minutes</li><li><b>${x.pass}%</b>to pass</li></ul>` : '';
    if (!many) return `<div class="jform xp-smp" id="xpSmp"><h2>Try a sample exam</h2>
      <p>New to online exams? Take a free ${esc(x.course)} sample first. It works exactly like the real exam: timer, question list, Submit and instant marking. No sign-in needed, and nothing is recorded.</p>
      ${facts}<button type="button" class="btn prime" data-xp="smp" data-c="${esc(x.course)}">Try the sample exam</button></div>`;
    const head = `<div class="jform xp-smp" id="xpSmp"><h2>Try a sample exam</h2>
      <p>New to online exams? Take a free sample first. It works exactly like the real exam: timer, question list, Submit and instant marking. No sign-in needed, and nothing is recorded.</p>
      ${facts ? facts.replace('<ul class="xp-facts">', '<ul class="xp-facts" aria-label="Each sample">') : ''}`;
    if (!smpCats) return head + `<p class="xp-pickl">Choose your course</p>
      <div class="xp-subjs">${ui.smp.map(y => `<button type="button" class="btn prime" data-xp="smp" data-c="${esc(y.course)}"${same ? '' : ` title="${y.cnt} questions, ${y.dur} minutes, ${y.pass}% to pass"`}>${esc(y.course)}</button>`).join('')}</div></div>`;
    if (!smpCats.some(c => c.name === ui.smpCat)) ui.smpCat = smpCats[0].name;
    const searching = !!ui.smpQ.trim();
    return head + `<div class="xp-cfind"><label for="xpSmpQ">Choose your course</label>
        <input id="xpSmpQ" type="search" autocomplete="off" spellcheck="false" placeholder="Search ${ui.smp.length} courses" value="${esc(ui.smpQ)}" aria-controls="xpSmpList"></div>
      <div class="xp-ctabs" role="tablist" aria-label="Course categories">${smpCats.map((c, i) => { const on = !searching && c.name === ui.smpCat;
        return `<button type="button" role="tab" id="xpCt${i}" class="xp-ctab" aria-selected="${on}" aria-controls="xpSmpList" tabindex="${on || (searching && !i) ? 0 : -1}" data-xp="smpcat" data-c="${esc(c.name)}">${esc(c.name)}<span>${c.list.length}</span></button>`; }).join('')}</div>
      <div class="xp-clist" id="xpSmpList" role="tabpanel"${searching ? '' : ` aria-labelledby="xpCt${smpCats.findIndex(c => c.name === ui.smpCat)}"`}>${smpList(same)}</div></div>`;
  }
  function smpList(same) {   // the course buttons for the open tab, or every match when searching
    const q = ckey(ui.smpQ), list = q ? ui.smp.filter(y => ckey(y.course).includes(q)) : (smpCats.find(c => c.name === ui.smpCat) || smpCats[0]).list;
    if (same == null) { const x = ui.smp[0]; same = ui.smp.every(y => y.cnt === x.cnt && y.dur === x.dur && y.pass === x.pass); }
    if (!list.length) return `<p class="xp-cnone">No course matches "${esc(ui.smpQ.trim())}". Try a shorter word, such as Excel, SAP or Python.</p>`;
    return list.map(y => `<button type="button" class="xp-cbtn" data-xp="smp" data-c="${esc(y.course)}"${same ? '' : ` title="${y.cnt} questions, ${y.dur} minutes, ${y.pass}% to pass"`}>${esc(y.course)}</button>`).join('');
  }
  function smpGroup(cat) {   // category tabs, in the order the Courses sheet lists them; courses keep that order inside each tab
    if (!ui.smp || ui.smp.length <= SMP_FLAT) return null;
    const info = {}; (cat || []).forEach((c, i) => { const k = ckey(c.t); if (!(k in info)) info[k] = { cat: String(c.cat || '').trim(), i }; });
    const out = [], by = {}, OTHER = 'Other courses';
    ui.smp.map((y, j) => ({ y, j, m: info[ckey(y.course)] })).sort((a, b) => (a.m ? a.m.i : 1e6 + a.j) - (b.m ? b.m.i : 1e6 + b.j)).forEach(({ y, m }) => {
      const n = (m && m.cat) || OTHER;
      if (!by[n]) { by[n] = { name: n, list: [] }; if (n !== OTHER) out.push(by[n]); }
      by[n].list.push(y);
    });
    if (by[OTHER]) out.push(by[OTHER]);
    return out.length > 1 ? out : null;
  }
  const smpRedraw = () => { const c = fv('xpSmp'); if (c) c.outerHTML = smpCard(); };   // only the sample card, so the login form keeps what is typed
  function vSmpIntro() {
    const x = smpOf();
    const rows = [['Course', x.course], ['Questions', `${x.cnt}, on different topics, from easy to advanced`], ['Time', `${x.dur} minutes`], ['Marks', `${x.mk} per correct answer, ${x.total} in total`], ['Wrong answer', x.neg ? `minus ${x.neg} mark${x.neg === 1 ? '' : 's'}` : 'No negative marking'], ['Pass mark', `${x.pass}% (${x.passMarks} marks)`]];
    return `<div class="jform xp-card"><h2>Sample exam</h2>
      <div class="xp-box go"><b>Practise before your real exam</b>
        <dl class="xp-rules">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <ul class="xp-notes"><li>This is a practice run with the same screen, timer and marking as the real exam.</li><li>Pick one answer for each question. Use the numbered list to jump between questions, and mark any for review.</li><li>The timer starts when you tap Start sample exam. The exam submits itself when the time runs out.</li><li>Your result is not recorded and no certificate is made.</li></ul>
        ${ui.err ? `<p class="err" role="alert">${esc(ui.err)}</p>` : ''}
        <button class="btn prime" data-xp="smpgo"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Starting…' : 'Start sample exam'}</button></div>
      <button type="button" class="linkbtn" data-xp="out">Back</button></div>`;
  }
  function vSmpDone() {
    const d = ui.sdone, r = d.result, n = r.ok + r.bad + r.skip || 1;
    return `<div class="jform xp-card xp-done">
      <div class="xp-res ${r.pass ? 'ok' : 'no'}"><span class="xp-tag">${r.pass ? 'Passed' : 'Not passed'}</span><div class="xp-big">${r.score}<small> / ${r.total}</small></div><p>${r.pct}% scored, ${r.passPct}% needed to pass</p></div>
      ${r.auto ? '<p class="small">Time ran out, so your sample exam was submitted automatically.</p>' : ''}
      <div class="xp-brk" aria-hidden="true"><i class="g" style="width:${r.ok / n * 100}%"></i><i class="r" style="width:${r.bad / n * 100}%"></i></div>
      <p class="xp-brl"><span><b>${r.ok}</b> correct</span><span><b>${r.bad}</b> wrong${r.neg && r.bad ? ` (minus ${num(r.bad * r.neg)})` : ''}</span><span><b>${r.skip}</b> not answered</span></p>
      <dl class="xp-rules">${[['Exam', `${d.course} sample exam`], ['Total marks', `${r.score} out of ${r.total}`], ['Percentage', `${r.pct}%`], ['Result', r.pass ? 'Pass' : 'Fail'], ['Submitted', fmtD(r.at)], ['Time taken', fmtDur(r.secs)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${d.review ? `<button type="button" class="linkbtn" data-xp="review">${ui.review ? 'Hide the answers' : SMP_WHY ? 'See the correct answers and explanations' : 'See the correct answers'}</button>` : ''}
      ${d.review && ui.review ? `<div class="xp-rev">${sheetHtml(d.review, SMP_WHY)}</div>` : ''}
      <div class="xp-box info"><b>This was a sample exam.</b><span>Nothing was recorded. Your real exam works the same way. It opens once your course and fees are complete, and you take it here with your Enrollment ID.</span>
        <div class="xp-btns"><button class="btn pri" data-xp="smpagain">Take the sample again</button><button class="btn line" data-xp="out">Check my real exam</button></div></div>
    </div>`;
  }
  const who3 = (name, id, course) => `<div class="xp-who"><span class="xp-av" aria-hidden="true">${esc(initials(name))}</span><div><b>${esc(name)}</b><span>${esc(id)} · ${esc(course)}</span></div></div>`;
  const ck = (ok, label, val, hint) => `<li class="xp-ck ${ok ? 'ok' : 'no'}"><span class="xp-ic" aria-hidden="true">${ok ? '✓' : '✕'}</span><div><b>${label}</b><span>${val}</span>${hint ? `<small>${hint}</small>` : ''}</div></li>`;
  function checksHtml(r) {
    const c = r.checks || {}, f = c.fees || {}, co = c.course || {}, i = r.info;
    const rows = r.old ? [ck(true, 'Participant ID and name', 'Matched')] : [
      ck(f.ok, 'Course fee', f.ok ? 'Fully paid' : f.balance > 0 ? `${inr(f.balance)} due` : 'Not fully paid', f.ok ? '' : 'Pay the balance in the MARS app under My courses.'),
      ck(co.ok, 'Course', co.ok ? `Completed on ${fmtDay(co.done)}` : 'Not marked completed yet', co.ok ? '' : 'Your trainer marks it when your batch ends.'),
      ck(!!c.access, 'Exam opened for you', c.access ? 'Yes' : 'Not yet', c.access ? '' : 'MARS opens your exam once your batch is complete.')
    ];
    if (c.exam && (r.old || (c.access && f.ok && co.ok))) rows.push(ck(c.exam.ok, `${esc(r.course)} exam`, c.exam.ok ? 'Open' : esc(c.exam.msg), ''));
    if (i && c.exam && c.exam.ok) rows.push(ck(!i.needFee || !!i.credit, 'Attempts', i.needFee ? (i.credit ? (i.credit.granted ? 'Extra attempt given by MARS' : `Exam fee paid (${inr(i.credit.amt)})`) : esc(i.why)) : `${i.freeUsed} of ${i.free} free attempts used`,
      r.old ? '' : i.inWin ? `Free attempts can be used until ${fmtDay(i.last)} (${i.daysLeft} day${i.daysLeft === 1 ? '' : 's'} left).` : `Your exam window ended on ${fmtDay(i.last)}.`));
    return `<ul class="xp-cks">${rows.join('')}</ul>`;
  }
  function actionHtml(r) {
    const i = r.info, s = r.status;
    if (s === 'fee_due') return `<div class="xp-box warn"><b>Clear your course fee to take the exam.</b><span>You have ${inr(r.checks.fees.balance)} left to pay. Pay it in the MARS app, then check again here.</span><a class="btn pri" href="https://app.marstraining.in/#learn" target="_blank" rel="noopener">Pay in the MARS app</a></div>`;
    if (s === 'not_completed') return `<div class="xp-box info"><b>Your exam opens after your course is completed.</b><span>Once your trainer marks your batch completed and MARS opens your exam, you can take it here.</span></div>`;
    if (s === 'not_opened') return `<div class="xp-box info"><b>MARS has not opened your exam yet.</b><span>We open it once your batch is complete. Then you can take it here or from My courses in the MARS app.</span><a class="xp-lnk" href="${waLink(r.id, 'when will it open')}" target="_blank" rel="noopener">Ask us on WhatsApp</a></div>`;
    if (s === 'not_ready') return `<div class="xp-box info"><b>${esc(r.checks.exam.msg)}</b><span>Please contact MARS.</span><a class="xp-lnk" href="${waLink(r.id, 'exam not open')}" target="_blank" rel="noopener">Ask us on WhatsApp</a></div>`;
    if (s === 'resume') return `<div class="xp-box info"><b>Your exam is already running.</b><span>The timer did not stop. Carry on where you left off.</span><button class="btn prime" data-xp="begin"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Opening…' : 'Continue my exam'}</button></div>`;
    if (s === 'pay') return `<div class="xp-box pay"><b>Exam fee</b><span>${esc(i.why)} To take the exam again, please pay the exam fee.</span>
      <div class="xp-amt"><span>Exam fee for one attempt</span><b>${inr(i.fee)}</b></div>
      ${ui.payMsg ? `<p class="err" role="alert">${esc(ui.payMsg)}</p>` : ''}
      <button class="btn prime" data-xp="pay"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Please wait…' : `Pay ${inr(i.fee)}`}</button>
      <small>Pay securely with UPI, card or net banking (Razorpay). The exam opens only after the payment is confirmed. A failed or pending payment does not open it.</small></div>`;
    if (s === 'ready') {
      const R = i.rules, attempt = !i.needFee ? `Free attempt ${i.freeUsed + 1} of ${i.free}` : i.credit && i.credit.granted ? 'Extra attempt given by MARS' : `Paid attempt (${inr((i.credit && i.credit.amt) || i.fee)} received)`;
      const rows = [['Questions', `${R.cnt}, picked at random`], ['Time', `${R.dur} minutes`], ['Marks', `${R.mk} per correct answer, ${R.total} in total`], ['Wrong answer', R.neg ? `minus ${R.neg} mark${R.neg === 1 ? '' : 's'}` : 'No negative marking'], ['Pass mark', `${R.pass}% (${R.passMarks} marks)`], ['This attempt', attempt]];
      return `<div class="xp-box go">${ui.paidOk ? '<p class="xp-ok" role="status">Payment confirmed. Your exam is ready.</p>' : ''}<b>Your exam is ready</b>
        <dl class="xp-rules">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <ul class="xp-notes"><li>The timer starts when you tap Start exam and keeps running if you close the page. Starting uses this attempt.</li><li>Your answers are saved as you go. You can move between questions and mark any for review.</li><li>The exam submits itself when the time runs out. Unanswered questions get zero.</li></ul>
        ${ui.err ? `<p class="err" role="alert">${esc(ui.err)}</p>` : ''}
        <label class="xp-agree"><input type="checkbox" id="xpAgree"${ui.agree ? ' checked' : ''}> I have read the instructions</label>
        <button class="btn prime" data-xp="begin" id="xpBegin"${ui.agree && !ui.busy ? '' : ' disabled'}>${ui.busy ? 'Starting…' : 'Start exam'}</button></div>`;
    }
    return '';
  }
  function certHtml(name, course, certNo, hc) {
    const c = ui.cert;
    const btns = !c ? '<p class="small">Getting your certificate…</p>'
      : c.ready ? `<div class="xp-btns"><a class="btn prime" href="${esc(c.download)}" rel="noopener">Download certificate (PDF)</a><a class="btn line" href="${esc(c.view)}" target="_blank" rel="noopener">View</a></div>`
      : `<p class="small">${esc(c.reason || 'Your certificate is being prepared. Please check again in a few minutes.')}</p>${ui.old ? '<button type="button" class="btn line" data-xp="recheck">Check again</button>' : `<a class="btn line" href="certificate.html?id=${encodeURIComponent(ui.id)}">Open the certificate page</a>`}`;
    return `<div class="xp-cert"><span class="xp-tag">Course completion certificate</span><b>${esc(name)}</b><span>${esc(course)}</span>${certNo ? `<small>Certificate ID: ${esc(certNo)}</small>` : ''}${btns}</div>${ui.old ? '' : hcHtml(hc)}`;
  }
  /* "Order Hard Copy of Certificate" (only after passing), or the order confirmation once paid */
  function hcHtml(hc) {
    if (!HC_ON) return '';
    hc = ui.hc || hc || { ordered: false, fee: 100, days: 10 };
    if (hc.ordered) return `<div class="xp-box go xp-hc">${ui.hcNew ? '<p class="xp-ok" role="status">Payment received. Your hard copy order is confirmed.</p>' : ''}<b>Hard copy ordered</b>
      <dl class="xp-rules">${[['Order date', hc.date], ['Certificate ID', hc.certNo], ['Amount paid', inr(hc.amount)], ['Transaction ID', hc.txn], ['Order status', hc.status]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <span>Collect your printed certificate from the MARS office on or after <b>${esc(hc.collectFrom)}</b>. Please bring your Enrollment ID.</span></div>`;
    return `<div class="xp-box pay xp-hc"><b>Want a printed certificate?</b><span>Order a hard copy for ${inr(hc.fee)}, paid online. Collect it from the MARS office ${hc.days} days after ordering. Your digital certificate stays available to download either way.</span>
      ${ui.hcMsg ? `<p class="err" role="alert">${esc(ui.hcMsg)}</p>` : ''}
      <button class="btn prime" data-xp="hc"${ui.busy ? ' disabled' : ''}>${ui.hcBusy ? 'Please wait…' : 'Order Hard Copy of Certificate'}</button>
      <small>Pay securely with UPI, card or net banking (Razorpay). The order is confirmed only after the payment succeeds.</small></div>`;
  }
  function vStatus() {
    const r = ui.st;
    if (r.status === 'choose') return `<div class="jform xp-card"><h2>Choose your exam</h2>${who3(r.name, r.id, 'Older batch')}
      <p>You are on the list for ${r.courses.length} exams. Each one has its own attempts and certificate.</p>
      <div class="xp-pick">${r.courses.map(x => `<button type="button" class="btn ${x.passed ? 'line' : 'prime'}" data-xp="pick" data-c="${esc(x.course)}"${ui.busy ? ' disabled' : ''}>${esc(x.course)}${x.passed ? ' (passed): get certificate' : ' exam'}</button>`).join('')}</div>
      <button type="button" class="linkbtn" data-xp="out">Check another ${idName()}</button></div>`;
    const other = ui.old && ui.oc ? '<button type="button" class="linkbtn" data-xp="pickagain">Choose the other exam</button>' : '';
    if (r.status === 'passed') return `<div class="jform xp-card"><h2>You have passed</h2>${who3(r.name, r.id, r.course)}
      ${certHtml(r.name, r.course, r.certNo, r.hc)}${r.passedOn ? `<p class="small">Passed on ${esc(r.passedOn)}. Your certificate was also emailed to you.</p>` : ''}
      ${other}<button type="button" class="linkbtn" data-xp="out">Check another ${idName()}</button></div>`;
    const h = { ready: 'You can take your exam', resume: 'Your exam is running', pay: 'Exam fee needed', fee_due: 'Course fee pending', not_completed: 'Course not completed yet', not_opened: 'Exam not opened yet', not_ready: 'Exam not open yet' }[r.status] || 'Your exam';
    return `<div class="jform xp-card"><h2>${h}</h2>${who3(r.name, r.id, r.course)}
      ${checksHtml(r)}${actionHtml(r)}
      ${other}<button type="button" class="linkbtn" data-xp="out">Check another ${idName()}</button></div>`;
  }
  function vExam() {
    const s = sess, i = s.i, qn = s.questions[i], n = s.questions.length, left = Math.max(0, Math.round((s.endsAt - now()) / 1000)), done = Object.keys(s.answers).length;
    return `<div class="xp-exam">
    <div class="xp-bar"><div><b>${esc(s.course)}${s.sample ? '<span class="xp-stag">Sample</span>' : ''}</b><span>${done} of ${n} answered</span></div><span id="xpTm" class="xp-tm${left < 60 ? ' low' : ''}" role="timer" aria-label="Time left">${clock(left)}</span></div>
    <div class="xp-prog" aria-hidden="true"><i style="width:${done / n * 100}%"></i></div>
    ${ui.note ? `<p class="xp-note">${esc(ui.note)}</p>` : ''}
    <div class="xp-qcard">
      <p class="xp-qn">Question ${i + 1} of ${n}${qn.tp ? `<span class="xp-tp">${esc(qn.tp)}</span>` : ''}</p>
      <h3 class="xp-qt">${esc(qn.t)}</h3>
      <div class="xp-opts" role="radiogroup" aria-label="Answer options">${qn.o.map((o, p) => `<button type="button" class="xp-opt" role="radio" aria-checked="${s.answers[i] === p}" data-xp="opt" data-a="${p}"><span class="xp-ol">${L[p]}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="xp-act"><button class="btn line" data-xp="prev"${i ? '' : ' disabled'}>Back</button><button class="btn line${s.marks[i] ? ' on' : ''}" data-xp="mark" aria-pressed="${!!s.marks[i]}">${s.marks[i] ? 'Marked for review' : 'Mark for review'}</button><button class="btn pri" data-xp="next">${i < n - 1 ? 'Save & next' : 'Finish'}</button></div>
      ${s.answers[i] != null ? '<button type="button" class="linkbtn" data-xp="clear">Clear my answer</button>' : ''}
    </div>
    <div class="xp-pal-h"><b>All questions</b><span class="xp-lg"><span><i class="xp-d a"></i>Answered</span><span><i class="xp-d m"></i>Marked</span><span><i class="xp-d"></i>Not answered</span></span></div>
    <div class="xp-pal">${s.questions.map((_, k) => `<button class="xp-pq${s.answers[k] != null ? ' a' : ''}${s.marks[k] ? ' m' : ''}${k === i ? ' cur' : ''}" data-xp="jump" data-a="${k}" aria-label="Question ${k + 1}${s.answers[k] != null ? ', answered' : ''}${s.marks[k] ? ', marked' : ''}">${k + 1}</button>`).join('')}</div>
    ${ui.err ? `<p class="err" role="alert">${esc(ui.err)}</p>` : ''}
    <button class="btn prime xp-sub" data-xp="submit">Submit exam</button>
    </div>`;
  }
  function vConfirm() {
    const n = sess.questions.length, a = Object.keys(sess.answers).length, m = Object.keys(sess.marks).length;
    return `<div class="xp-ov" id="xpOv"><div class="xp-sheet" role="dialog" aria-modal="true" aria-labelledby="xpCf"><h3 id="xpCf">Submit your exam?</h3>
      <p class="xp-brl"><span><b>${a}</b> answered</span><span><b>${n - a}</b> not answered</span><span><b>${m}</b> marked for review</span></p>
      <p class="small">You can't change your answers after submitting.</p>
      <div class="xp-btns"><button class="btn line" data-xp="stay"${ui.busy ? ' disabled' : ''}>Back to exam</button><button class="btn prime" data-xp="final"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Submitting…' : 'Submit now'}</button></div></div></div>`;
  }
  const sheetHtml = (list, why) => (list || []).map((x, k) => `<article><h4>${k + 1}. ${esc(x.t)}</h4>
    <p>Your answer: <b>${x.pick == null ? 'Not answered' : esc((x.o || [])[x.pick] ?? '-')}</b></p>${x.r !== 'ok' && x.a >= 0 ? `<p>Correct answer: <b>${esc(x.o[x.a])}</b></p>` : ''}
    <span class="xp-pill ${x.r === 'ok' ? 'ok' : x.r === 'bad' ? 'no' : ''}">${x.r === 'ok' ? 'Correct' : x.r === 'bad' ? 'Wrong' : 'Not answered'}</span>${why && x.x ? `<p class="xp-why"><b>Why:</b> ${esc(x.x)}</p>` : ''}</article>`).join('');
  function vDone() {
    const d = ui.done, r = d.result, n = r.ok + r.bad + r.skip || 1, nx = d.next;
    const next = r.pass ? certHtml(d.name, d.course, d.certNo, d.hc)
      : `<div class="xp-box info"><b>Not passed this time.</b><span>${nx ? (nx.needFee ? `${esc(nx.why)} Your next attempt needs the ${inr(nx.fee)} exam fee.` : `You have ${nx.freeLeft} free attempt${nx.freeLeft === 1 ? '' : 's'} left${nx.last ? `, until ${fmtDay(nx.last)}` : ''}.`) : 'Check your exam again to see your next step.'}</span><button class="btn pri" data-xp="recheck">Take the exam again</button></div>`;
    return `<div class="jform xp-card xp-done">
      <div class="xp-res ${r.pass ? 'ok' : 'no'}"><span class="xp-tag">${r.pass ? 'Passed' : 'Not passed'}</span><div class="xp-big">${r.score}<small> / ${r.total}</small></div><p>${r.pct}% scored, ${r.passPct}% needed to pass</p></div>
      ${r.auto ? '<p class="small">Time ran out, so your exam was submitted automatically.</p>' : ''}
      ${next}
      <div class="xp-brk" aria-hidden="true"><i class="g" style="width:${r.ok / n * 100}%"></i><i class="r" style="width:${r.bad / n * 100}%"></i></div>
      <p class="xp-brl"><span><b>${r.ok}</b> correct</span><span><b>${r.bad}</b> wrong${r.neg && r.bad ? ` (minus ${num(r.bad * r.neg)})` : ''}</span><span><b>${r.skip}</b> not answered</span></p>
      <dl class="xp-rules">${[['Name', d.name], [d.old ? 'Participant ID' : 'Enrollment ID', d.id], ['Course', d.course], ['Attempt', r.kind === 'Free' ? 'Free' : r.kind === 'Paid' ? `Paid (${r.pid})` : r.kind], ['Submitted', fmtD(r.at)], ['Time taken', fmtDur(r.secs)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${d.review ? `<button type="button" class="linkbtn" data-xp="review">${ui.review ? 'Hide the answers' : 'See the correct answers'}</button>` : ''}
      ${d.review && ui.review ? `<div class="xp-rev">${sheetHtml(d.review)}</div>` : ''}
    </div>`;
  }

  /* ---------- render ---------- */
  function render() {
    const examOn = !!sess, hd = document.querySelector('.head');
    if (hd) document.documentElement.style.setProperty('--xp-top', (hd.offsetHeight + 10) + 'px');   // the timer bar stays just below the sticky header
    document.body.classList.toggle('xp-on', examOn);
    document.body.classList.toggle('xp-focus', !examOn && (ui.step === 'done' || ui.step === 'sdone'));   // the result: just the result, no banner or side notes
    root.innerHTML = examOn ? vExam() : ui.step === 'done' ? vDone() : ui.step === 'sdone' && ui.sdone ? vSmpDone() : ui.step === 'sintro' && smpOf() ? vSmpIntro() : ui.step === 'status' && ui.st ? vStatus() : vLogin();
    document.getElementById('xpOv')?.remove();
    if (examOn && ui.confirm) { document.body.insertAdjacentHTML('beforeend', vConfirm()); document.querySelector('#xpOv .btn')?.focus(); }
  }
  const busy = b => { ui.busy = b; render(); };

  /* ---------- actions ---------- */
  async function check() {
    ui.err = ''; ui.payMsg = ''; busy(true);
    const r = await api(Object.assign({ op: 'status' }, who())); ui.busy = false;
    if (!r.ok) { ui.step = 'login'; ui.err = r.error; render(); return fv('xpId')?.focus(); }
    tab(MKEY, ui.old ? { id: ui.id, old: true, name: ui.name } : { id: ui.id, ph: ui.ph });
    ui.st = r; ui.step = 'status'; ui.cert = null; ui.agree = false; ui.hc = null; ui.hcNew = false; ui.hcMsg = ''; render(); toTop();
    if (r.status === 'passed') { if (r.old) { ui.cert = r.cert; render(); } else loadCert(); }
  }
  async function loadCert() {
    const c = await certLookup(ui.id, ui.ph);
    ui.cert = c && c.ok ? c : { ready: false, reason: 'Your certificate is being prepared. You can also get it on the certificate page.' };
    render();
  }
  function loadRzp() {
    return window.Razorpay ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  async function pay() {
    ui.payMsg = ''; busy(true);
    const [o] = await Promise.all([api(Object.assign({ op: 'pay' }, who())), loadRzp().catch(() => null)]);
    ui.busy = false;
    if (!o.ok) { ui.payMsg = o.error; return render(); }
    if (!window.Razorpay) { ui.payMsg = 'Could not open the payment window. Please check your connection and try again.'; return render(); }
    render();
    let confirming = false;
    const rz = new window.Razorpay({
      key: o.keyId, order_id: o.orderId, amount: o.paise, currency: 'INR', name: o.org, description: `Exam fee: ${o.course}`,
      prefill: { name: o.name, email: o.email, contact: o.phone }, notes: { enrollment_id: ui.id, purpose: 'Exam fee' }, theme: { color: '#2A6EB5' },
      modal: { ondismiss: () => { if (!confirming) { ui.payMsg = 'Payment not completed. The exam stays locked until the fee is paid.'; render(); } } },
      handler: async resp => {
        confirming = true; busy(true);
        const v = await api(Object.assign({ op: 'payVerify' }, who(), resp));
        ui.busy = false;
        if (!v.ok) { ui.payMsg = v.error; return render(); }
        await check(); ui.paidOk = true; render();
      }
    });
    rz.on('payment.failed', r => { ui.payMsg = (r.error && r.error.description ? r.error.description + ' ' : '') + 'Payment failed. The exam has not been opened. Please try again.'; render(); });
    rz.open();
  }
  async function hcOrder() {
    ui.hcMsg = ''; ui.hcBusy = true; busy(true);
    const [o] = await Promise.all([api(Object.assign({ op: 'hcPay' }, who())), loadRzp().catch(() => null)]);
    ui.busy = false; ui.hcBusy = false;
    if (!o.ok) { if (o.hc && o.hc.ordered) ui.hc = o.hc; else ui.hcMsg = o.error; return render(); }
    if (!window.Razorpay) { ui.hcMsg = 'Could not open the payment window. Please check your connection and try again.'; return render(); }
    render();
    let confirming = false;
    const rz = new window.Razorpay({
      key: o.keyId, order_id: o.orderId, amount: o.paise, currency: 'INR', name: o.org, description: `Hard copy of certificate ${o.certNo}`,
      prefill: { name: o.name, email: o.email, contact: o.phone }, notes: { enrollment_id: ui.id, purpose: 'Certificate hard copy' }, theme: { color: '#2A6EB5' },
      modal: { ondismiss: () => { if (!confirming) { ui.hcMsg = 'Payment not completed. Your hard copy has not been ordered.'; render(); } } },
      handler: async resp => {
        confirming = true; ui.hcBusy = true; busy(true);
        const v = await api(Object.assign({ op: 'hcVerify' }, who(), resp));
        ui.busy = false; ui.hcBusy = false;
        if (!v.ok) { ui.hcMsg = v.error; return render(); }
        ui.hc = v.hc; ui.hcNew = true; render();
      }
    });
    rz.on('payment.failed', r => { ui.hcMsg = (r.error && r.error.description ? r.error.description + ' ' : '') + 'Payment failed. Your hard copy has not been ordered. Please try again.'; render(); });
    rz.open();
  }
  async function smpLoad() {
    const [r, cat] = await Promise.all([api({ op: 'sampleList', preview: SMP_PV }),
      fetch('/api/catalog').then(x => x.ok ? x.json() : null).then(d => (d && Array.isArray(d.courses) ? d.courses : null)).catch(() => null)]);
    if (!r.ok || !r.samples || !r.samples.length) return;
    ui.smp = r.samples; if (!ui.smpC || !smpOf()) ui.smpC = r.samples[0].course;
    smpCats = smpGroup(cat);
    const f = fv('xpLogin'); if (!sess && ui.step === 'login' && f && !fv('xpSmp')) f.insertAdjacentHTML('afterend', smpCard());   // no re-render: keeps what is typed in the form
  }
  async function smpStart() {
    ui.err = ''; busy(true);
    const p = await api({ op: 'sampleStart', course: (smpOf() || {}).course || '', preview: SMP_PV }); ui.busy = false;
    if (!p.ok) { ui.err = p.error; return render(); }
    sess = { sample: true, attemptId: 'sample', token: p.token, endsAt: p.endsAt, offset: p.now - Date.now(), questions: p.questions, answers: {}, marks: {}, i: 0, kind: 'Sample', course: p.course };
    local(SKEY, sess); Object.assign(ui, { confirm: false, note: '' });
    render(); toTop();
  }
  async function begin() {
    const resume = ui.st && ui.st.status === 'resume';
    ui.err = ''; busy(true);
    const p = await api(Object.assign({ op: 'start' }, who())); ui.busy = false;
    if (!p.ok) { ui.err = p.error; if (p.needFee) return check(); return render(); }
    if (p.status === 'passed') return check();
    sess = { attemptId: p.attemptId, token: p.token, endsAt: p.endsAt, offset: p.now - Date.now(), questions: p.questions, answers: {}, marks: {}, i: 0, kind: p.kind, course: p.course, id: ui.id };
    Object.keys(p.answers || {}).forEach(k => { sess.answers[k] = Number(p.answers[k]); });
    local(SKEY, sess); Object.assign(ui, { confirm: false, paidOk: false, note: resume ? 'Your exam was already running, so it carries on where you left off. The timer did not stop.' : '' });
    render(); toTop();
  }
  let saveT = null, submitting = false, retryAt = 0;
  function saveSoon() {   // answers go to the server a moment after each change
    local(SKEY, sess); clearTimeout(saveT);
    if (sess.sample) return;   // a sample is marked only when submitted; nothing is saved on the server
    saveT = setTimeout(() => { if (sess) api({ op: 'save', attemptId: sess.attemptId, token: sess.token, answers: sess.answers }); }, 1200);
  }
  async function finish(auto) {
    if (!sess || submitting) return; submitting = true; clearTimeout(saveT);
    ui.busy = true; if (ui.confirm) render();
    const sample = !!sess.sample;
    const r = await api(sample ? { op: 'sampleSubmit', token: sess.token, answers: sess.answers, auto: !!auto } : { op: 'submit', attemptId: sess.attemptId, token: sess.token, answers: sess.answers, auto: !!auto });
    submitting = false; ui.busy = false;
    if (sample && r.expired) { sess = null; local(SKEY, null); Object.assign(ui, { step: 'sintro', confirm: false, err: r.error, note: '' }); render(); return toTop(); }
    if (sample && r.ok) { sess = null; local(SKEY, null); Object.assign(ui, { step: 'sdone', sdone: r, confirm: false, review: SMP_WHY && !!r.review, err: '', note: '' }); render(); return toTop(); }
    if (!r.ok) { ui.confirm = false; ui.err = r.error + ' Your answers are saved; please tap Submit exam again.'; if (auto) retryAt = Date.now() + 15000; return render(); }
    sess = null; local(SKEY, null);
    Object.assign(ui, { step: 'done', done: r, confirm: false, review: false, err: '', note: '', cert: null });
    if (r.id) ui.id = r.id;
    if (r.old) { ui.old = true; ui.oc = r.course; if (!ui.name) ui.name = r.name; ui.cert = r.cert || null; }
    render(); toTop();
    if (r.result.pass && !r.old) loadCert();
  }
  function tick() {
    if (!sess) return;
    const left = Math.round((sess.endsAt - now()) / 1000);
    if (left <= 0) { if (!retryAt || Date.now() > retryAt) finish(true); return; }
    const t = fv('xpTm'); if (t) { t.textContent = clock(left); t.classList.toggle('low', left < 60); }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-xp]'); if (!t) return;
    const a = t.dataset.a, s = sess;
    switch (t.dataset.xp) {
      case 'pay': return pay();
      case 'hc': return hcOrder();
      case 'begin': return begin();
      case 'smpcat': ui.smpCat = t.dataset.c; ui.smpQ = ''; smpRedraw(); return fv('xpSmp')?.querySelector('.xp-ctab[aria-selected=true]')?.focus();
      case 'smp': if (t.dataset.c) ui.smpC = t.dataset.c; Object.assign(ui, { step: 'sintro', err: '' }); render(); return toTop();
      case 'smpgo': return smpStart();
      case 'smpagain': Object.assign(ui, { step: 'sintro', sdone: null, err: '', review: false }); render(); return toTop();
      case 'out': Object.assign(ui, { oc: '', step: 'login', st: null, done: null, sdone: null, err: '', cert: null, hc: null, hcNew: false, hcMsg: '' }); render(); return fv('xpId')?.focus();
      case 'recheck': return check();
      case 'mode': { const i = fv('xpId'); if (i) ui.id = i.value.trim().toUpperCase(); Object.assign(ui, { old: t.dataset.c === 'old', err: '', oc: '' }); render(); return fv('xpId')?.focus(); }
      case 'pick': ui.oc = t.dataset.c; return check();
      case 'pickagain': ui.oc = ''; return check();
      case 'review': ui.review = !ui.review; return render();
      case 'opt': if (s) { const p = +a; if (s.answers[s.i] === p) delete s.answers[s.i]; else s.answers[s.i] = p; saveSoon(); render(); } return;
      case 'jump': if (s) { s.i = +a; local(SKEY, s); render(); } return;
      case 'prev': if (s) { s.i = Math.max(0, s.i - 1); local(SKEY, s); render(); toTop(); } return;
      case 'next': if (s) { if (s.i < s.questions.length - 1) { s.i++; local(SKEY, s); render(); toTop(); } else { ui.confirm = true; render(); } } return;
      case 'mark': if (s) { if (s.marks[s.i]) delete s.marks[s.i]; else s.marks[s.i] = 1; local(SKEY, s); render(); } return;
      case 'clear': if (s) { delete s.answers[s.i]; saveSoon(); render(); } return;
      case 'submit': ui.confirm = true; return render();
      case 'stay': ui.confirm = false; return render();
      case 'final': return finish(false);
    }
  });
  root.addEventListener('submit', e => {
    if (e.target.id !== 'xpLogin') return; e.preventDefault();
    ui.id = fv('xpId').value.trim().toUpperCase();
    if (ui.old) {
      ui.name = fv('xpNm').value.trim(); ui.oc = '';
      if (!ui.id) { ui.err = 'Please enter your Participant ID.'; render(); return fv('xpId').focus(); }
      if (!ui.name) { ui.err = 'Please enter your name.'; render(); return fv('xpNm').focus(); }
      return check();
    }
    ui.ph = fv('xpPh').value.replace(/\D/g, '').slice(-10);
    if (!ui.id) { ui.err = 'Please enter your Enrollment ID.'; render(); return fv('xpId').focus(); }
    if (ui.ph.length !== 10) { ui.err = 'Please enter the 10-digit mobile number you enrolled with.'; render(); return fv('xpPh').focus(); }
    check();
  });
  root.addEventListener('input', e => {   // course search in the sample card: redraws only the list, so typing is not interrupted
    if (e.target.id !== 'xpSmpQ' || !smpCats) return;
    ui.smpQ = e.target.value; const l = fv('xpSmpList'); if (l) l.innerHTML = smpList();
    const on = !ui.smpQ.trim();
    document.querySelectorAll('#xpSmp .xp-ctab').forEach((b, i) => { const sel = on && b.dataset.c === ui.smpCat; b.setAttribute('aria-selected', sel); b.tabIndex = sel || (!on && !i) ? 0 : -1; });
    if (l) { if (on) l.setAttribute('aria-labelledby', (document.querySelector('#xpSmp .xp-ctab[aria-selected=true]') || {}).id || ''); else l.removeAttribute('aria-labelledby'); }
  });
  root.addEventListener('keydown', e => {   // arrow keys move between the category tabs
    const t = e.target.closest && e.target.closest('.xp-ctab'); if (!t || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
    const tabs = [...document.querySelectorAll('#xpSmp .xp-ctab')], i = tabs.indexOf(t);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    e.preventDefault(); tabs[n].click();
  });
  root.addEventListener('change', e => { if (e.target.id === 'xpAgree') { ui.agree = e.target.checked; const b = fv('xpBegin'); if (b) b.disabled = !ui.agree; } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.confirm && !ui.busy) { ui.confirm = false; render(); } });
  window.addEventListener('beforeunload', e => { if (sess && !submitting) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- start ---------- */
  render();
  if (sess) { const left = Math.round((sess.endsAt - now()) / 1000); if (left <= 0) finish(true); else ui.note = 'Welcome back. Your exam carries on where you left off. The timer did not stop.'; render(); }
  else if (ui.old ? ui.id && ui.name : ui.id && ui.ph.length === 10) check();
  else if (ui.id) setTimeout(() => fv(ui.old ? 'xpNm' : 'xpPh')?.focus(), 50);
  if (SAMPLE_ON) smpLoad();
  setInterval(tick, 1000);
})();
