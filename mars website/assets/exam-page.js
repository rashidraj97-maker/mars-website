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
  const waLink = (id, why) => `https://wa.me/${WA}?text=${encodeURIComponent(`Hi, about my online exam (${why}). Enrollment ID: ${id}`)}`;
  const api = b => !API ? Promise.resolve({ ok: false, error: 'The exam is not connected yet.' })
    : fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'exam' }, b)) }).then(r => r.json())
      .catch(() => ({ ok: false, error: 'Could not connect. Please check your internet and try again.' }));
  const certLookup = (id, phone) => fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'certLookup', id, phone, hardcopy: false }) })
    .then(r => r.json()).catch(() => ({ ok: false }));
  /* Printed certificate (Rs 100, collected from the office): preview with ?preview=hardcopy (kept while browsing; ?preview=off ends it). HC_LIVE = true shows it to everyone. */
  const HC_LIVE = false;
  const HC_ON = (() => { let on = HC_LIVE; const s = location.search;
    try { if (/[?&]preview=hardcopy\b/.test(s)) sessionStorage.setItem('mars_pv_hardcopy', '1'); if (/[?&]preview=off\b/.test(s)) sessionStorage.removeItem('mars_pv_hardcopy'); if (sessionStorage.getItem('mars_pv_hardcopy') === '1') on = true; }
    catch (e) { if (/[?&]preview=hardcopy\b/.test(s)) on = true; }
    return on; })();
  const toTop = () => { const hd = document.querySelector('.head'), y = root.getBoundingClientRect().top + scrollY - ((hd && hd.offsetHeight) || 0) - 12; scrollTo({ top: Math.max(0, y), behavior: 'instant' }); };

  /* ---------- state ---------- */
  const q = new URLSearchParams(location.search), me = tab(MKEY) || {};
  const ui = { step: 'login', id: String(q.get('id') || me.id || '').trim().toUpperCase(), ph: me.ph || '', err: '', busy: false, st: null, agree: false, payMsg: '', paidOk: false, done: null, cert: null, review: false, confirm: false, note: '' };
  let sess = local(SKEY);   // the running exam: { attemptId, token, endsAt, offset, questions, answers, marks, i, kind, course, id }
  if (sess && !(sess.attemptId && sess.token && Array.isArray(sess.questions) && sess.questions.length)) { sess = null; local(SKEY, null); }
  const who = () => ({ id: ui.id, phone: ui.ph });
  const now = () => Date.now() + ((sess && sess.offset) || 0);

  /* ---------- screens ---------- */
  function vLogin() {
    return `<form class="jform xp-form" id="xpLogin" novalidate>
      <h2>Check your exam</h2>
      <label>Enrollment ID *<input id="xpId" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. MARS-2611-0123" value="${esc(ui.id)}"></label>
      <label>Registered mobile number *<input id="xpPh" required type="tel" inputmode="numeric" autocomplete="tel" placeholder="The 10-digit number you enrolled with" value="${esc(ui.ph)}"></label>
      ${ui.err ? `<p class="err" role="alert">${esc(ui.err)}</p>` : ''}
      <button class="btn prime" type="submit"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Checking…' : 'Check my exam'}</button>
      <p class="small">We check your Enrollment ID and mobile number, then show whether your exam is open and what to do next.</p>
    </form>`;
  }
  const who3 = (name, id, course) => `<div class="xp-who"><span class="xp-av" aria-hidden="true">${esc(initials(name))}</span><div><b>${esc(name)}</b><span>${esc(id)} · ${esc(course)}</span></div></div>`;
  const ck = (ok, label, val, hint) => `<li class="xp-ck ${ok ? 'ok' : 'no'}"><span class="xp-ic" aria-hidden="true">${ok ? '✓' : '✕'}</span><div><b>${label}</b><span>${val}</span>${hint ? `<small>${hint}</small>` : ''}</div></li>`;
  function checksHtml(r) {
    const c = r.checks || {}, f = c.fees || {}, co = c.course || {}, i = r.info;
    const rows = [
      ck(f.ok, 'Course fee', f.ok ? 'Fully paid' : f.balance > 0 ? `${inr(f.balance)} due` : 'Not fully paid', f.ok ? '' : 'Pay the balance in the MARS app under My courses.'),
      ck(co.ok, 'Course', co.ok ? `Completed on ${fmtDay(co.done)}` : 'Not marked completed yet', co.ok ? '' : 'Your trainer marks it when your batch ends.'),
      ck(!!c.access, 'Exam opened for you', c.access ? 'Yes' : 'Not yet', c.access ? '' : 'MARS opens your exam once your batch is complete.')
    ];
    if (c.exam && c.access && f.ok && co.ok) rows.push(ck(c.exam.ok, `${esc(r.course)} exam`, c.exam.ok ? 'Open' : esc(c.exam.msg), ''));
    if (i && c.exam && c.exam.ok) rows.push(ck(!i.needFee || !!i.credit, 'Attempts', i.needFee ? (i.credit ? (i.credit.granted ? 'Extra attempt given by MARS' : `Exam fee paid (${inr(i.credit.amt)})`) : esc(i.why)) : `${i.freeUsed} of ${i.free} free attempts used`,
      i.inWin ? `Free attempts can be used until ${fmtDay(i.last)} (${i.daysLeft} day${i.daysLeft === 1 ? '' : 's'} left).` : `Your exam window ended on ${fmtDay(i.last)}.`));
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
      : `<p class="small">${esc(c.reason || 'Your certificate is being prepared. Please check again in a few minutes.')}</p><a class="btn line" href="certificate.html?id=${encodeURIComponent(ui.id)}">Open the certificate page</a>`;
    return `<div class="xp-cert"><span class="xp-tag">Course completion certificate</span><b>${esc(name)}</b><span>${esc(course)}</span>${certNo ? `<small>Certificate ID: ${esc(certNo)}</small>` : ''}${btns}</div>${hcHtml(hc)}`;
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
    if (r.status === 'passed') return `<div class="jform xp-card"><h2>You have passed</h2>${who3(r.name, r.id, r.course)}
      ${certHtml(r.name, r.course, r.certNo, r.hc)}${r.passedOn ? `<p class="small">Passed on ${esc(r.passedOn)}. Your certificate was also emailed to you.</p>` : ''}
      <button type="button" class="linkbtn" data-xp="out">Check another Enrollment ID</button></div>`;
    const h = { ready: 'You can take your exam', resume: 'Your exam is running', pay: 'Exam fee needed', fee_due: 'Course fee pending', not_completed: 'Course not completed yet', not_opened: 'Exam not opened yet', not_ready: 'Exam not open yet' }[r.status] || 'Your exam';
    return `<div class="jform xp-card"><h2>${h}</h2>${who3(r.name, r.id, r.course)}
      ${checksHtml(r)}${actionHtml(r)}
      <button type="button" class="linkbtn" data-xp="out">Check another Enrollment ID</button></div>`;
  }
  function vExam() {
    const s = sess, i = s.i, qn = s.questions[i], n = s.questions.length, left = Math.max(0, Math.round((s.endsAt - now()) / 1000)), done = Object.keys(s.answers).length;
    return `<div class="xp-exam">
    <div class="xp-bar"><div><b>${esc(s.course)}</b><span>${done} of ${n} answered</span></div><span id="xpTm" class="xp-tm${left < 60 ? ' low' : ''}" role="timer" aria-label="Time left">${clock(left)}</span></div>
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
  const sheetHtml = list => (list || []).map((x, k) => `<article><h4>${k + 1}. ${esc(x.t)}</h4>
    <p>Your answer: <b>${x.pick == null ? 'Not answered' : esc((x.o || [])[x.pick] ?? '-')}</b></p>${x.r !== 'ok' && x.a >= 0 ? `<p>Correct answer: <b>${esc(x.o[x.a])}</b></p>` : ''}
    <span class="xp-pill ${x.r === 'ok' ? 'ok' : x.r === 'bad' ? 'no' : ''}">${x.r === 'ok' ? 'Correct' : x.r === 'bad' ? 'Wrong' : 'Not answered'}</span></article>`).join('');
  function vDone() {
    const d = ui.done, r = d.result, n = r.ok + r.bad + r.skip || 1, nx = d.next;
    const next = r.pass ? certHtml(d.name, d.course, d.certNo, d.hc)
      : `<div class="xp-box info"><b>Not passed this time.</b><span>${nx ? (nx.needFee ? `${esc(nx.why)} Your next attempt needs the ${inr(nx.fee)} exam fee.` : `You have ${nx.freeLeft} free attempt${nx.freeLeft === 1 ? '' : 's'} left, until ${fmtDay(nx.last)}.`) : 'Check your exam again to see your next step.'}</span><button class="btn pri" data-xp="recheck">Take the exam again</button></div>`;
    return `<div class="jform xp-card xp-done">
      <div class="xp-res ${r.pass ? 'ok' : 'no'}"><span class="xp-tag">${r.pass ? 'Passed' : 'Not passed'}</span><div class="xp-big">${r.score}<small> / ${r.total}</small></div><p>${r.pct}% scored, ${r.passPct}% needed to pass</p></div>
      ${r.auto ? '<p class="small">Time ran out, so your exam was submitted automatically.</p>' : ''}
      ${next}
      <div class="xp-brk" aria-hidden="true"><i class="g" style="width:${r.ok / n * 100}%"></i><i class="r" style="width:${r.bad / n * 100}%"></i></div>
      <p class="xp-brl"><span><b>${r.ok}</b> correct</span><span><b>${r.bad}</b> wrong${r.neg && r.bad ? ` (minus ${num(r.bad * r.neg)})` : ''}</span><span><b>${r.skip}</b> not answered</span></p>
      <dl class="xp-rules">${[['Name', d.name], ['Enrollment ID', d.id], ['Course', d.course], ['Attempt', r.kind === 'Free' ? 'Free' : r.kind === 'Paid' ? `Paid (${r.pid})` : r.kind], ['Submitted', fmtD(r.at)], ['Time taken', fmtDur(r.secs)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${d.review ? `<button type="button" class="linkbtn" data-xp="review">${ui.review ? 'Hide the answers' : 'See the correct answers'}</button>` : ''}
      ${d.review && ui.review ? `<div class="xp-rev">${sheetHtml(d.review)}</div>` : ''}
    </div>`;
  }

  /* ---------- render ---------- */
  function render() {
    const examOn = !!sess, hd = document.querySelector('.head');
    if (hd) document.documentElement.style.setProperty('--xp-top', (hd.offsetHeight + 10) + 'px');   // the timer bar stays just below the sticky header
    document.body.classList.toggle('xp-on', examOn);
    document.body.classList.toggle('xp-focus', !examOn && ui.step === 'done');   // the result: just the result, no banner or side notes
    root.innerHTML = examOn ? vExam() : ui.step === 'done' ? vDone() : ui.step === 'status' && ui.st ? vStatus() : vLogin();
    document.getElementById('xpOv')?.remove();
    if (examOn && ui.confirm) { document.body.insertAdjacentHTML('beforeend', vConfirm()); document.querySelector('#xpOv .btn')?.focus(); }
  }
  const busy = b => { ui.busy = b; render(); };

  /* ---------- actions ---------- */
  async function check() {
    ui.err = ''; ui.payMsg = ''; busy(true);
    const r = await api(Object.assign({ op: 'status' }, who())); ui.busy = false;
    if (!r.ok) { ui.step = 'login'; ui.err = r.error; render(); return fv('xpId')?.focus(); }
    tab(MKEY, { id: ui.id, ph: ui.ph });
    ui.st = r; ui.step = 'status'; ui.cert = null; ui.agree = false; ui.hc = null; ui.hcNew = false; ui.hcMsg = ''; render(); toTop();
    if (r.status === 'passed') loadCert();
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
    saveT = setTimeout(() => { if (sess) api({ op: 'save', attemptId: sess.attemptId, token: sess.token, answers: sess.answers }); }, 1200);
  }
  async function finish(auto) {
    if (!sess || submitting) return; submitting = true; clearTimeout(saveT);
    ui.busy = true; if (ui.confirm) render();
    const r = await api({ op: 'submit', attemptId: sess.attemptId, token: sess.token, answers: sess.answers, auto: !!auto });
    submitting = false; ui.busy = false;
    if (!r.ok) { ui.confirm = false; ui.err = r.error + ' Your answers are saved; please tap Submit exam again.'; if (auto) retryAt = Date.now() + 15000; return render(); }
    sess = null; local(SKEY, null);
    Object.assign(ui, { step: 'done', done: r, confirm: false, review: false, err: '', note: '', cert: null });
    if (r.id) ui.id = r.id;
    render(); toTop();
    if (r.result.pass) loadCert();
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
      case 'out': Object.assign(ui, { step: 'login', st: null, done: null, err: '', cert: null, hc: null, hcNew: false, hcMsg: '' }); render(); return fv('xpId')?.focus();
      case 'recheck': return check();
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
    ui.id = fv('xpId').value.trim().toUpperCase(); ui.ph = fv('xpPh').value.replace(/\D/g, '').slice(-10);
    if (!ui.id) { ui.err = 'Please enter your Enrollment ID.'; render(); return fv('xpId').focus(); }
    if (ui.ph.length !== 10) { ui.err = 'Please enter the 10-digit mobile number you enrolled with.'; render(); return fv('xpPh').focus(); }
    check();
  });
  root.addEventListener('change', e => { if (e.target.id === 'xpAgree') { ui.agree = e.target.checked; const b = fv('xpBegin'); if (b) b.disabled = !ui.agree; } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.confirm && !ui.busy) { ui.confirm = false; render(); } });
  window.addEventListener('beforeunload', e => { if (sess && !submitting) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- start ---------- */
  render();
  if (sess) { const left = Math.round((sess.endsAt - now()) / 1000); if (left <= 0) finish(true); else ui.note = 'Welcome back. Your exam carries on where you left off. The timer did not stop.'; render(); }
  else if (ui.id && ui.ph.length === 10) check();
  else if (ui.id) setTimeout(() => fv('xpPh')?.focus(), 50);
  setInterval(tick, 1000);
})();
