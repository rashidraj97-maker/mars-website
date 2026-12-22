/* MARS app: Online Exam tab. Talks to the Apps Script API (action "exam"); every check, the payment confirmation,
 * the timer and the marking happen on the server, so nothing here can skip a rule.
 * Candidate: Participant ID (Enrollment ID) + registered mobile + course -> fee/course checks -> free attempt, or the exam fee
 * through Razorpay -> timed paper (answers saved as they go) -> result -> on a pass, the certificate.
 * Admin Panel (PIN): exam rules per course, question bank, candidates, results. */
(() => {
  const root = document.getElementById('examApp'); if (!root) return;
  const API = (window.APP_CONFIG || {}).API_URL || '';
  const $ = (s, r = document) => r.querySelector(s);
  const fv = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = ['A', 'B', 'C', 'D'], SKEY = 'mars_exam_sess', MKEY = 'mars_exam_me';
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = n => String(n).padStart(2, '0');
  const num = v => Math.round(v * 100) / 100;
  const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const fmtD = ts => { if (!ts) return '-'; const d = new Date(ts); return `${pad(d.getDate())}-${MON[d.getMonth()]}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtDay = s => { if (!s) return '-'; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return d ? `${pad(d)}-${MON[m - 1]}-${y}` : String(s); };
  const fmtDur = s => `${Math.floor(s / 60)}m ${pad(s % 60)}s`;
  const clock = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const dayDiff = (a, b) => { const t = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((t(b) - t(a)) / 864e5); };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const initials = n => String(n || '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || 'M';
  const api = b => !API ? Promise.resolve({ ok: false, error: 'The exam is not connected yet.' })
    : fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'exam' }, b)) }).then(r => r.json())
      .catch(() => ({ ok: false, error: 'Could not reach MARS. Please check your internet connection and try again.' }));
  const top = () => scrollTo({ top: 0, behavior: 'instant' });

  /* ---------- state ---------- */
  const me = store(MKEY) || {};
  const ui = { mode: 'S', busy: false, courses: null, st: { step: 'login', id: me.id || '', ph: me.ph || '', c: me.c || '', err: '' }, ad: { pin: '', data: null, at: 'set', sel: '', bc: '', bq: '', cq: '', cf: '', rc: '', rr: '', rq: '', err: '' } };
  let sess = store(SKEY);   // the running paper: { attemptId, token, endsAt, offset, questions, answers, marks, i, kind, course }
  const who = () => ({ id: ui.st.id, phone: ui.st.ph, course: ui.st.c });
  const now = () => Date.now() + ((sess && sess.offset) || 0);

  /* ---------- candidate screens ---------- */
  function vLogin() {
    const st = ui.st, list = ui.courses;
    const nk = v => String(v || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const opts = list ? list.map(c => `<option${nk(c) === nk(st.c) ? ' selected' : ''}>${esc(c)}</option>`).join('') : '';
    return `<h2 class="t">Online exam</h2><p class="sub">Sign in with your Participant ID (the Enrollment ID on your payment receipt), the mobile number you enrolled with, and your course.</p>
    <form class="card" id="exLf" novalidate>
      <label>Participant ID<input id="exPid" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="MARS-2611-0123" value="${esc(st.id)}"></label>
      <label>Registered mobile number<input id="exPh" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit mobile number" value="${esc(st.ph)}"></label>
      <label>Course<select id="exPc"><option value="">${list ? (list.length ? 'Choose your course' : 'No exams are open right now') : 'Loading courses…'}</option>${opts}</select></label>
      <p class="err" role="alert">${esc(st.err || '')}</p>
      <button class="btn pri block"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Checking…' : 'Continue'}</button>
    </form>
    <p class="hint">Your exam opens once your course fee is fully paid and your batch is marked completed. Your first attempts are free within the exam window; after that an exam fee applies.</p>
    <div class="x-adm-link"><button class="x-lnk" data-ex="admin">Admin Panel</button></div>`;
  }
  function vPassed() {
    const r = ui.st.passed || {};
    return `<h2 class="t">You have passed</h2>
    <div class="x-certc"><span class="x-badge">Course completion certificate</span><b>${esc(r.name)}</b><span>${esc(r.course)}</span>
      <dl>${[['Participant ID', r.id], ['Certificate ID', r.certNo || 'Being prepared'], ...(r.passedOn ? [['Passed on', r.passedOn]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
    ${r.certLink ? `<a class="btn pri block" href="${esc(r.certLink)}" target="_blank" rel="noopener">Download my certificate (PDF)</a>` : ''}
    <a class="btn block${r.certLink ? '' : ' pri'}" href="${esc(r.certUrl)}" target="_blank" rel="noopener" style="margin-top:10px">Open the certificate page</a>
    <p class="hint">Your certificate was also emailed to you. Anyone can verify it on the MARS certificate page.</p>
    <div class="x-adm-link"><button class="x-lnk" data-ex="out">Back</button></div>`;
  }
  function cand(i) { return `<div class="x-cand"><div class="x-av">${esc(initials(i.name))}</div><div><b>${esc(i.name)}</b><span>${esc(i.id)}</span><span>${esc(i.course)}</span></div></div>`; }
  function vPay() {
    const i = ui.st.info, st = ui.st;
    return `<h2 class="t">Exam fee</h2>${cand(i)}
    <div class="card x-pay"><p>${esc(i.why)} To take the exam again, please pay the exam fee.</p>
      <div class="x-amt"><span>Exam fee for one attempt</span><b>${inr(i.fee)}</b></div>
      ${st.payMsg ? `<p class="err" role="alert">${esc(st.payMsg)}</p>` : ''}
      <button class="btn pri block" data-ex="pay"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Please wait…' : `Pay ${inr(i.fee)}`}</button>
      <p class="hint">Pay securely with UPI, card or net banking (Razorpay). The exam opens only after the payment is confirmed. A failed or pending payment does not open the exam.</p></div>
    <div class="x-adm-link"><button class="x-lnk" data-ex="back">Back</button></div>`;
  }
  function vRules() {
    const i = ui.st.info, r = i.rules;
    const attempt = !i.needFee ? `Free attempt ${i.freeUsed + 1} of ${i.free}` : i.credit && i.credit.granted ? 'Extra attempt given by MARS' : `Paid attempt (${inr((i.credit && i.credit.amt) || i.fee)} received)`;
    const rows = [['Questions', `${r.cnt}, picked at random`], ['Time', `${r.dur} minutes`], ['Marks', `${r.mk} per correct answer, ${r.total} in total`], ['Wrong answer', r.neg ? `minus ${r.neg} mark${r.neg === 1 ? '' : 's'}` : 'No negative marking'],
      ['Pass mark', `${r.pass}% (${r.passMarks} marks)`], ['This attempt', attempt], ['Exam window', i.inWin ? `Until ${fmtDay(i.last)} (${i.daysLeft} day${i.daysLeft === 1 ? '' : 's'} left)` : `Ended ${fmtDay(i.last)}`]];
    return `<h2 class="t">Before you start</h2>
    ${ui.st.paidOk ? `<p class="x-okbox" role="status">Payment confirmed. Your exam is ready.</p>` : ''}
    ${cand(i)}
    <div class="x-checks"><span><i aria-hidden="true">✓</i>Course fee: Fully paid</span><span><i aria-hidden="true">✓</i>Course: Completed on ${esc(fmtDay(i.done))}</span></div>
    <dl class="x-rules">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <ul class="x-notes"><li>The timer starts when you tap Start exam and keeps running if you leave the app. Starting uses this attempt.</li><li>Your answers are saved as you go. You can move between questions and mark any for review.</li><li>The exam submits itself when the time runs out. Unanswered questions get zero.</li></ul>
    ${ui.st.err ? `<p class="err" role="alert">${esc(ui.st.err)}</p>` : ''}
    <label class="x-agree"><input type="checkbox" id="exAgree"${ui.st.ok ? ' checked' : ''}>I have read the instructions</label>
    <div class="x-row2"><button class="btn x-gh" data-ex="back">Back</button><button class="btn pri" data-ex="begin" id="exBegin"${ui.st.ok && !ui.busy ? '' : ' disabled'}>${ui.busy ? 'Starting…' : 'Start exam'}</button></div>`;
  }
  function vExam() {
    const s = sess, i = s.i, q = s.questions[i], n = s.questions.length, left = Math.max(0, Math.round((s.endsAt - now()) / 1000)), done = Object.keys(s.answers).length;
    return `<div class="x-bar"><div><b>${esc(s.course)}</b><span>${done} of ${n} answered</span></div><span id="exTm" class="x-tm${left < 60 ? ' low' : ''}" role="timer" aria-label="Time left">${clock(left)}</span></div>
    <div class="x-float" id="exFl" hidden aria-hidden="true"><span>Time left</span><b id="exTm2">${clock(left)}</b></div>
    <div class="x-prog"><i style="width:${done / n * 100}%"></i></div>
    ${ui.st.note ? `<p class="x-next">${esc(ui.st.note)}</p>` : ''}
    <p class="x-qn">Question ${i + 1} of ${n}${q.tp ? `<span class="x-pill mut">${esc(q.tp)}</span>` : ''}</p>
    <h3 class="x-qt">${esc(q.t)}</h3>
    <div class="x-opts" role="radiogroup" aria-label="Answer options">${q.o.map((o, p) => `<button type="button" class="x-opt" role="radio" aria-checked="${s.answers[i] === p}" data-ex="opt" data-a="${p}"><span class="x-ol">${L[p]}</span><span>${esc(o)}</span></button>`).join('')}</div>
    <div class="x-act"><button class="btn x-gh" data-ex="prev"${i ? '' : ' disabled'} aria-label="Previous question">Back</button><button class="btn x-gh${s.marks[i] ? ' x-on' : ''}" data-ex="mark" aria-pressed="${!!s.marks[i]}">${s.marks[i] ? 'Marked' : 'Mark for review'}</button><button class="btn pri" data-ex="next">${i < n - 1 ? 'Save & next' : 'Finish'}</button></div>
    ${s.answers[i] != null ? '<button class="x-lnk" data-ex="clear">Clear my answer</button>' : ''}
    <div class="x-pal-h"><b>All questions</b><span class="x-lg"><span><i class="x-d a"></i>Answered</span><span><i class="x-d m"></i>Marked</span><span><i class="x-d"></i>Open</span></span></div>
    <div class="x-pal">${s.questions.map((_, k) => `<button class="x-pq${s.answers[k] != null ? ' a' : ''}${s.marks[k] ? ' m' : ''}${k === i ? ' cur' : ''}" data-ex="jump" data-a="${k}" aria-label="Question ${k + 1}${s.answers[k] != null ? ', answered' : ''}${s.marks[k] ? ', marked' : ''}">${k + 1}</button>`).join('')}</div>
    ${ui.st.err ? `<p class="err" role="alert">${esc(ui.st.err)}</p>` : ''}
    <button class="btn pri block x-sub" data-ex="submit">Submit exam</button>`;
  }
  function vConfirm() {
    const n = sess.questions.length, a = Object.keys(sess.answers).length, m = Object.keys(sess.marks).length;
    return `<div class="x-ov exm" id="exOv"><div class="x-sheet" role="dialog" aria-modal="true" aria-labelledby="exCf"><h3 id="exCf">Submit your exam?</h3>
    <div class="x-brl"><span><b>${a}</b> answered</span><span><b>${n - a}</b> not answered</span><span><b>${m}</b> marked for review</span></div>
    <p class="hint" style="margin:0">You can't change your answers after submitting.</p>
    <div class="x-row2" style="margin:0"><button class="btn x-gh" data-ex="stay"${ui.busy ? ' disabled' : ''}>Back to exam</button><button class="btn pri" data-ex="final"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Submitting…' : 'Submit now'}</button></div></div></div>`;
  }
  const sheetHtml = list => (list || []).map((x, k) => `<article><h4>${k + 1}. ${esc(x.t)}</h4>
    <p>Your answer: <b>${x.pick == null ? 'Not answered' : esc((x.o || [])[x.pick] ?? '-')}</b></p>${x.r !== 'ok' && x.a >= 0 ? `<p>Correct answer: <b>${esc(x.o[x.a])}</b></p>` : ''}
    <span class="x-pill ${x.r === 'ok' ? 'ok' : x.r === 'bad' ? 'no' : 'mut'}">${x.r === 'ok' ? 'Correct' : x.r === 'bad' ? 'Wrong' : 'Not answered'}</span></article>`).join('');
  function vDone() {
    const d = ui.st.done, r = d.result, n = r.ok + r.bad + r.skip || 1, left = ui.st.redirAt ? Math.max(0, Math.ceil((ui.st.redirAt - Date.now()) / 1000)) : 0, nx = d.next;
    const next = r.pass ? `<div class="x-okbox" role="status"><b>Your certificate is being created.</b> Taking you to it in <span id="exRd">${left}</span> seconds.</div><button class="btn block" data-ex="tocert">Go to my certificate now</button>`
      : nx ? `<p class="x-next">${nx.needFee ? `${esc(nx.why)} Your next attempt needs the ${inr(nx.fee)} exam fee.` : `You have ${nx.freeLeft} free attempt${nx.freeLeft === 1 ? '' : 's'} left, until ${fmtDay(nx.last)}.`}</p>` : '';
    return `<div class="x-res ${r.pass ? 'ok' : 'no'}"><span class="x-badge">${r.pass ? 'Passed' : 'Not passed'}</span><div class="x-big">${r.score}<small> / ${r.total}</small></div><p>${r.pct}% scored, ${r.passPct}% needed to pass</p></div>
    ${r.auto ? '<p class="hint">Time ran out, so the exam was submitted automatically.</p>' : ''}
    ${next}
    <div class="x-brk" aria-hidden="true"><i class="g" style="width:${r.ok / n * 100}%"></i><i class="r" style="width:${r.bad / n * 100}%"></i></div>
    <div class="x-brl"><span><b>${r.ok}</b> correct</span><span><b>${r.bad}</b> wrong${r.neg && r.bad ? ` (minus ${num(r.bad * r.neg)})` : ''}</span><span><b>${r.skip}</b> not answered</span></div>
    <dl class="x-rules" style="margin-top:16px">${[['Name', d.name], ['Participant ID', d.id], ['Course', d.course], ['Attempt', r.kind === 'Free' ? 'Free' : r.kind === 'Paid' ? `Paid (${r.pid})` : r.kind], ['Submitted', fmtD(r.at)], ['Time taken', fmtDur(r.secs)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="x-row2">${d.review ? `<button class="btn x-gh" data-ex="review">${ui.st.review ? 'Hide answers' : 'See answers'}</button>` : '<span></span>'}<button class="btn pri" data-ex="out">${r.pass ? 'Close' : 'Finish'}</button></div>
    ${d.review && ui.st.review ? `<div class="x-rev">${sheetHtml(d.review)}</div>` : ''}`;
  }
  function vCert() {
    const d = ui.st.done;
    return `<h2 class="t">Your certificate is ready</h2>
    <div class="x-certc"><span class="x-badge">Course completion certificate</span><b>${esc(d.name)}</b><span>${esc(d.course)}</span>
      <dl>${[['Certificate ID', d.certNo || 'Being prepared'], ['Issued on', fmtD(d.result.at).slice(0, 11)], ['Exam score', `${d.result.pct}%`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
    ${d.certLink ? `<a class="btn pri block" href="${esc(d.certLink)}" target="_blank" rel="noopener">Download my certificate (PDF)</a>` : ''}
    <a class="btn block${d.certLink ? '' : ' pri'}" href="${esc(d.certUrl)}" target="_blank" rel="noopener" style="margin-top:10px">Open the certificate page</a>
    <p class="hint">Made from the details you enrolled with and emailed to you. Anyone can verify it on the MARS certificate page.</p>
    <div class="x-adm-link"><button class="x-lnk" data-ex="out">Back to the exam screen</button></div>`;
  }

  /* ---------- admin ---------- */
  function vPin() {
    return `<h2 class="t">Admin Panel</h2><p class="sub">Exam rules, question banks, candidates and results.</p>
    <form class="card" id="exPinF" novalidate>
      <label>Admin PIN<input id="exPin" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40"></label>
      <p class="err" role="alert">${esc(ui.ad.err || '')}</p>
      <button class="btn pri block"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Checking…' : 'Open Admin Panel'}</button>
    </form>
    <div class="x-adm-link"><button class="x-lnk" data-ex="student">Back to the exam</button></div>`;
  }
  const TABS = [['set', 'Exam settings'], ['bank', 'Question bank'], ['cand', 'Candidates'], ['res', 'Results']];
  function vAdmin() {
    const a = ui.ad;
    return `<div class="x-ah"><h2 class="t">Admin Panel</h2><span><button class="x-lnk" data-ex="reload">Refresh</button> <button class="x-lnk" data-ex="student">Exam screen</button> <button class="x-lnk" data-ex="lock">Lock</button></span></div>
    <div class="x-tabs" role="tablist" aria-label="Admin sections">${TABS.map(([k, t]) => `<button role="tab" data-ex="at" data-a="${k}" aria-selected="${a.at === k}">${t}</button>`).join('')}</div>
    <div id="exAd">${a.at === 'bank' ? vBank() : a.at === 'cand' ? vCand() : a.at === 'res' ? vRes() : vSet()}</div>`;
  }
  const C = () => ui.ad.data.courses;
  const courseSel = (id, cur, all) => `<select id="${id}" aria-label="Course">${all ? '<option value="">All courses</option>' : ''}${C().map(c => `<option value="${esc(c.course)}"${c.course === cur ? ' selected' : ''}>${esc(c.course)}${c.open ? ' (open)' : ''}${c.bank ? `, ${c.bank} questions` : ''}</option>`).join('')}</select>`;
  function vSet() {
    const a = ui.ad; if (!a.sel) a.sel = (C().find(c => c.open) || C().find(c => c.bank) || C()[0] || {}).course || '';
    const s = C().find(c => c.course === a.sel); if (!s) return '<p class="x-empty">No courses found.</p>';
    const tog = (id, on, t, h) => `<div class="x-rt"><div><b>${t}</b><span class="x-help">${h}</span></div><input type="checkbox" class="x-tg" id="${id}"${on ? ' checked' : ''} aria-label="${t}"></div>`;
    const inp = (id, t, v, at, h = '') => `<label>${t}<input id="${id}" ${at} value="${esc(v)}">${h ? `<span class="x-help">${h}</span>` : ''}</label>`;
    const openN = C().filter(c => c.open).length;
    return `<p class="x-lead">Pick a course, then set its exam rules. ${openN ? `${openN} exam${openN === 1 ? ' is' : 's are'} open now.` : 'No exam is open yet.'}</p>
    <div class="x-tools">${courseSel('exSc', a.sel)}</div>
    <form id="exSf" novalidate>
      ${tog('exS_on', s.open, `Exam open for ${esc(s.course)}`, `Candidates see it in their course list. Needs at least "Questions per exam" questions (the bank has ${s.bank}).`)}
      <h3 class="x-h3">Qualification, attempts and fee</h3>
      <div class="x-g2">
        ${inp('exS_pass', 'Passing percentage', s.pass, 'type="number" min="1" max="100" inputmode="numeric"', 'A pass creates the certificate automatically.')}
        ${inp('exS_free', 'Free attempts', s.free, 'type="number" min="0" max="10" inputmode="numeric"', 'After these, each attempt needs the exam fee.')}
        ${inp('exS_fee', 'Exam fee per paid attempt (₹)', s.fee, 'type="number" min="1" step="1" inputmode="numeric"')}
        ${inp('exS_days', 'Exam window (days after batch completion)', s.days, 'type="number" min="1" max="730" inputmode="numeric"', 'After the window, every attempt needs the exam fee.')}
      </div>
      <h3 class="x-h3">Exam paper</h3>
      <div class="x-g2">
        ${inp('exS_dur', 'Duration (minutes)', s.dur, 'type="number" min="1" max="300" inputmode="numeric"')}
        ${inp('exS_cnt', 'Questions per exam', s.cnt, 'type="number" min="1" inputmode="numeric"', `The bank has ${s.bank}. Each candidate gets a different random set.`)}
        ${inp('exS_mk', 'Marks per correct answer', s.mk, 'type="number" min="0.25" step="0.25" inputmode="decimal"')}
        ${inp('exS_neg', 'Marks taken off per wrong answer', s.neg, 'type="number" min="0" step="0.25" inputmode="decimal"', '0 means no negative marking. Unanswered questions never lose marks.')}
        ${inp('exS_from', 'Exam opens on (optional)', s.from, 'type="date"')}
        ${inp('exS_to', 'Exam closes on (optional)', s.to, 'type="date"')}
      </div>
      ${tog('exS_shuf', s.shuf, 'Shuffle answer options', 'A, B, C and D appear in a different order for each candidate.')}
      ${tog('exS_ans', s.ans, 'Show correct answers after submitting', 'Candidates can review each question once they finish.')}
      <p class="x-sum" id="exSsum" aria-live="polite"></p>
      <p class="err" id="exSerr" role="alert"></p>
      <button class="btn pri"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Saving…' : 'Save settings'}</button><span class="x-ok" id="exSok" role="status">${esc(a.ok || '')}</span>
    </form>`;
  }
  const readSet = () => ({ open: fv('exS_on').checked, pass: +fv('exS_pass').value, free: +fv('exS_free').value, fee: +fv('exS_fee').value, days: +fv('exS_days').value, dur: +fv('exS_dur').value, cnt: +fv('exS_cnt').value, mk: +fv('exS_mk').value, neg: +fv('exS_neg').value, shuf: fv('exS_shuf').checked, ans: fv('exS_ans').checked, from: fv('exS_from').value, to: fv('exS_to').value });
  function sumUpd() {
    const el = fv('exSsum'); if (!el) return; const s = readSet(), tot = num(s.cnt * s.mk);
    el.innerHTML = [['Pass mark', tot && s.pass ? `${num(tot * s.pass / 100)} of ${tot} (${s.pass}%)` : '-'], ['Free attempts', `${s.free} within ${s.days || '-'} days`], ['Then', `${inr(s.fee)} per attempt`], ['Wrong answer', s.neg ? `minus ${s.neg}` : 'no penalty'], ['Time', `${s.dur || '-'} min`]].map(([k, v]) => `<span>${k}: <b>${esc(v)}</b></span>`).join('');
  }
  function vBank() {
    const a = ui.ad; if (!a.bc) a.bc = a.sel || (C().find(c => c.bank) || C()[0] || {}).course || '';
    return `<p class="x-lead">Each course keeps its own questions. Add them one by one or paste many at once from Excel or Google Sheets. They are saved in the Question Bank tab of your sheet.</p>
    <div class="x-tools">${courseSel('exBc', a.bc)}<input id="exBq" type="search" placeholder="Search questions" aria-label="Search questions" value="${esc(a.bq)}"></div>
    <div class="x-tools"><button class="btn pri" data-ex="addq">Add question</button><button class="btn x-gh" data-ex="imp">Import</button><button class="btn x-gh" data-ex="copyq">Copy all</button></div>
    ${a.ok ? `<p class="x-okbox" role="status">${esc(a.ok)}</p>` : ''}<p class="hint" id="exBcount" role="status"></p><div id="exQl"></div>`;
  }
  const bankOf = c => ui.ad.data.questions.filter(q => q.course.toLowerCase().trim() === String(c).toLowerCase().trim());
  function qList() {
    const a = ui.ad, q = a.bq.trim().toLowerCase(), all = bankOf(a.bc), list = all.filter(x => !q || [x.t, x.tp, ...x.o].join(' ').toLowerCase().includes(q)), s = C().find(c => c.course === a.bc) || {};
    fv('exBcount').textContent = `${all.length} question${all.length === 1 ? '' : 's'} in ${a.bc}. ${s.open ? `Each exam uses ${s.cnt} of them at random.` : 'The exam for this course is off.'}${q ? ` Showing ${list.length} that match.` : ''}`;
    fv('exQl').innerHTML = list.length ? `<ol class="x-ql">${list.map(x => `<li><div class="x-qh"><p>${esc(x.t)}</p>${x.tp ? `<span class="x-pill mut">${esc(x.tp)}</span>` : ''}</div>
      <ul class="x-qo">${x.o.map((o, k) => `<li class="${k === x.a ? 'right' : ''}"><span class="x-ol">${L[k]}</span><span>${esc(o)}</span>${k === x.a ? '<em>Correct</em>' : ''}</li>`).join('')}</ul>
      <div><button class="x-lnk" data-ex="edit" data-a="${esc(x.id)}">Edit</button> <button class="x-lnk bad" data-ex="del" data-a="${esc(x.id)}">Delete</button></div></li>`).join('')}</ol>`
      : `<p class="x-empty">${q ? 'No questions match your search.' : 'No questions yet. Use Add question or Import to start this bank.'}</p>`;
  }
  function candStatus(c) {
    const passed = c.exam === 'Passed', due = c.balance > 0 || (c.fees && c.fees !== 'Paid'), done = c.status === 'Completed' && c.done;
    const inWin = done && c.last && today() <= c.last, needFee = !inWin || c.free >= c.freeAll;
    return passed ? ['ok', 'Passed'] : due ? ['no', 'Fee due'] : !done ? ['mut', 'Course running'] : !c.access ? ['warn', 'Not ticked yet'] : !c.examOpen ? ['mut', 'Exam not open'] : needFee && !c.credit ? ['warn', 'Needs exam fee'] : ['ok', 'Can take exam'];
  }
  function vCand() {
    const a = ui.ad;
    return `<p class="x-lead">Everyone in your Students &amp; Exams tab. Fee status, course status and the Exam Access tick come from there. "Not ticked yet" means fees are paid and the course is completed: tick Exam Access in the sheet to show that participant the exam link.</p>
    <div class="x-tools"><input id="exCq" type="search" placeholder="Search ID, name, phone or course" aria-label="Search candidates" value="${esc(a.cq)}">
      <select id="exCf" aria-label="Status"><option value="">Everyone</option>${['Can take exam', 'Not ticked yet', 'Needs exam fee', 'Passed', 'Fee due', 'Course running', 'Exam not open'].map(s => `<option${s === a.cf ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
    <p class="hint" id="exCcount" role="status"></p><div id="exCl"></div>`;
  }
  function cList() {
    const a = ui.ad, q = a.cq.trim().toLowerCase();
    const list = a.data.candidates.map(c => ({ c, s: candStatus(c) })).filter(({ c, s }) => (!a.cf || s[1] === a.cf) && (!q || [c.id, c.name, c.phone, c.course].join(' ').toLowerCase().includes(q)));
    fv('exCcount').textContent = `${list.length} of ${a.data.candidates.length} candidates${list.length > 100 ? ', showing the first 100. Use search to find someone.' : '.'}`;
    fv('exCl').innerHTML = list.length ? `<div class="x-list">${list.slice(0, 100).map(({ c, s: [k, t] }) => {
      const win = !c.done || !c.last ? '-' : today() <= c.last ? `Until ${fmtDay(c.last)} (${dayDiff(today(), c.last)} days left)` : `Ended ${fmtDay(c.last)}`;
      return `<div class="x-item"><div class="x-top"><b>${esc(c.name)}</b><span class="x-pill ${k}">${esc(t)}</span></div>
      <small>${esc(c.id)}, ${esc(c.course)}${c.phone ? `, mobile ${esc(c.phone)}` : ''}</small>
      <dl class="x-kv">${[['Course fee', c.balance > 0 ? `${inr(c.balance)} due` : c.fees || '-'], ['Course', c.done ? `${c.status} on ${fmtDay(c.done)}` : (c.status || '-')], ['Exam Access', c.access ? 'Ticked' : 'Not ticked'], ['Exam window', win], ['Attempts', `${c.free} of ${c.freeAll} free used${c.paid ? `, ${c.paid} paid or given` : ''}${c.credit ? `, ${c.credit} ready to use` : ''}`], ...(c.certNo ? [['Certificate', c.certNo]] : [])].map(([x, y]) => `<div><dt>${x}</dt><dd>${esc(y)}</dd></div>`).join('')}</dl>
      ${c.exam !== 'Passed' && c.examOpen && c.access ? `<div><button class="x-lnk" data-ex="extra" data-a="${esc(c.id)}">Give 1 extra attempt (no fee)</button></div>` : ''}</div>`; }).join('')}</div>` : '<p class="x-empty">No candidates match.</p>';
  }
  function vRes() {
    const a = ui.ad;
    return `<p class="x-lead">Every submitted exam, marked automatically. A pass writes Exam, Exam Date and Marks to Students &amp; Exams and creates the certificate. All attempts are in the Exam Attempts tab.</p>
    <div class="x-tools">${courseSel('exRc', a.rc, true)}<select id="exRr" aria-label="Result"><option value="">All results</option><option value="p"${a.rr === 'p' ? ' selected' : ''}>Passed</option><option value="f"${a.rr === 'f' ? ' selected' : ''}>Not passed</option></select></div>
    <div class="x-tools"><input id="exRq" type="search" placeholder="Search ID or name" aria-label="Search ID or name" value="${esc(a.rq)}"><button class="btn x-gh" data-ex="copyr">Copy as table</button></div>
    <div id="exRt"></div>`;
  }
  const resRows = () => { const a = ui.ad, q = a.rq.trim().toLowerCase(); return a.data.results.filter(r => (!a.rc || r.course === a.rc) && (!a.rr || (a.rr === 'p') === r.pass) && (!q || (r.id + ' ' + r.name).toLowerCase().includes(q))); };
  function rTable() {
    const list = resRows(), p = list.filter(r => r.pass).length, avg = list.length ? num(list.reduce((s, r) => s + r.pct, 0) / list.length) : 0;
    fv('exRt').innerHTML = `<div class="x-stats"><div><b>${list.length}</b><span>Exams taken</span></div><div><b>${p}</b><span>Passed${list.length ? ` (${Math.round(p / list.length * 100)}%)` : ''}</span></div><div><b>${list.length ? avg + '%' : '-'}</b><span>Average score</span></div></div>
    ${list.length ? `<div class="x-list">${list.slice(0, 200).map(r => `<div class="x-item"><div class="x-top"><b>${esc(r.name)}</b><span class="x-pill ${r.pass ? 'ok' : 'no'}">${r.pass ? 'Pass' : 'Fail'}</span></div>
      <small>${esc(r.id)}, ${esc(r.course)}</small><span><b>${r.score} / ${r.total}</b> marks, ${r.pct}% (pass mark ${r.passPct}%)</span><small>${fmtD(r.at)}, ${esc(r.time)}${r.auto ? ', time ran out' : ''}, ${r.kind === 'Free' ? 'free attempt' : r.kind === 'Paid' ? `paid attempt (${esc(r.pid)})` : esc(String(r.kind).toLowerCase())}${r.certNo ? `, certificate ${esc(r.certNo)}` : ''}</small>
      <div><button class="x-lnk" data-ex="view" data-a="${esc(r.aid)}">Answer sheet</button></div></div>`).join('')}</div>` : '<p class="x-empty">No results yet.</p>'}`;
  }

  /* ---------- dialogs ---------- */
  let back = null;
  function modal(html, onSubmit) {
    back = document.activeElement;
    const ov = document.createElement('div'); ov.className = 'x-ov exm x-mod'; ov.style.alignItems = 'center';
    ov.innerHTML = `<div class="x-dlg" role="dialog" aria-modal="true">${html}</div>`;
    document.body.append(ov);
    const f = ov.querySelector('form');
    if (f) f.addEventListener('submit', async e => { e.preventDefault(); const b = f.querySelector('button:not([type=button])'); if (b) b.disabled = true; try { if (await onSubmit(f)) shut(); } finally { if (b) b.disabled = false; } });
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-ex="x"]')) shut(); });
    (ov.querySelector('input:not([type=radio]),textarea,select,button') || ov).focus();
    return ov;
  }
  function shut() { document.querySelector('.x-mod')?.remove(); back?.focus?.(); }
  const adminSave = b => api(Object.assign({ op: 'adminSave', pin: ui.ad.pin }, b));
  function editQ(id) {
    const x = id ? ui.ad.data.questions.find(q => q.id === id) : { course: ui.ad.bc, t: '', o: ['', '', '', ''], a: 0, tp: '' }; if (!x) return;
    modal(`<h3>${id ? 'Edit question' : 'Add a question'}</h3><form novalidate>
      <label>Course<select id="exQc">${C().map(c => `<option value="${esc(c.course)}"${c.course === x.course ? ' selected' : ''}>${esc(c.course)}</option>`).join('')}</select></label>
      <label>Question<textarea id="exQt" rows="3">${esc(x.t)}</textarea></label>
      <fieldset class="x-qopts"><legend>Answer options (tick the correct one)</legend>
      ${x.o.map((o, k) => `<div class="x-qor"><input type="radio" name="exQa" id="exQa${k}" value="${k}"${k === x.a ? ' checked' : ''} aria-label="Option ${L[k]} is correct"><label class="x-ol" for="exQa${k}" style="margin:0">${L[k]}</label><input id="exQo${k}" value="${esc(o)}" placeholder="Option ${L[k]}" aria-label="Option ${L[k]}"></div>`).join('')}</fieldset>
      <label>Topic (optional)<input id="exQtp" value="${esc(x.tp)}" placeholder="For example Lookups"></label>
      <p class="err" id="exQerr" role="alert"></p>
      <div class="x-dla"><button type="button" class="btn x-gh" data-ex="x">Cancel</button><button class="btn pri">${id ? 'Save changes' : 'Add question'}</button></div></form>`, async f => {
      const q = { id: id || '', course: f.querySelector('#exQc').value, t: f.querySelector('#exQt').value.trim(), o: [0, 1, 2, 3].map(k => f.querySelector('#exQo' + k).value.trim()), a: +(f.querySelector('[name=exQa]:checked')?.value ?? -1), tp: f.querySelector('#exQtp').value.trim() };
      const r = await adminSave({ kind: 'question', q });
      if (!r.ok) { f.querySelector('#exQerr').textContent = r.error; return false; }
      ui.ad.bc = q.course; ui.ad.ok = id ? 'Question saved.' : 'Question added.'; await reloadAdmin(); return true;
    });
  }
  function delQ(id) {
    const x = ui.ad.data.questions.find(q => q.id === id); if (!x) return;
    modal(`<h3>Delete this question?</h3><p style="margin:0">${esc(x.t)}</p><p class="hint" style="margin:0">It is removed from the Question Bank tab. Answer sheets already given keep their copy.</p><p class="err" id="exDerr" role="alert"></p>
      <form><div class="x-dla"><button type="button" class="btn x-gh" data-ex="x">Keep it</button><button class="btn" style="background:var(--bad);color:#fff">Delete question</button></div></form>`, async () => {
      const r = await adminSave({ kind: 'delete', qid: id }); if (!r.ok) { $('#exDerr').textContent = r.error; return false; } ui.ad.ok = 'Question deleted.'; await reloadAdmin(); return true; });
  }
  function parseImp(text) {
    const ok = [], bad = [];
    text.split(/\r?\n/).forEach((ln, k) => {
      if (!ln.trim()) return;
      const p = (ln.includes('\t') ? ln.split('\t') : ln.split('|')).map(v => v.trim());
      if (k === 0 && /^question/i.test(p[0])) return;
      const m = String(p[5] || '').toUpperCase(), a = m.length === 1 && 'ABCD'.includes(m) ? 'ABCD'.indexOf(m) : ['1', '2', '3', '4'].indexOf(m);
      if (p.length < 6 || p.slice(0, 5).some(v => !v)) bad.push(`Line ${k + 1}: needs a question and four options.`);
      else if (a < 0) bad.push(`Line ${k + 1}: the correct answer must be A, B, C or D.`);
      else ok.push({ t: p[0], o: p.slice(1, 5), a, tp: p[6] || '' });
    });
    return { ok, bad };
  }
  function importQ() {
    const ov = modal(`<h3>Import questions into ${esc(ui.ad.bc)}</h3><form novalidate>
      <p class="hint" style="margin:0">One question per line. Separate the columns with | or paste rows straight from Excel or Google Sheets:<code>Question | Option A | Option B | Option C | Option D | Correct (A-D) | Topic</code></p>
      <label>Questions<textarea id="exImt" rows="7" placeholder="Which key saves a workbook? | Ctrl + S | Ctrl + P | Ctrl + O | Ctrl + N | A | Shortcuts"></textarea></label>
      <p class="hint" id="exIms" role="status" style="margin:0">Nothing pasted yet.</p>
      <div class="x-dla"><button type="button" class="btn x-gh" data-ex="x">Cancel</button><button class="btn pri" id="exImb" disabled>Import</button></div></form>`, async f => {
      const { ok } = parseImp(f.querySelector('#exImt').value); if (!ok.length) return false;
      const r = await adminSave({ kind: 'import', course: ui.ad.bc, rows: ok });
      if (!r.ok) { f.querySelector('#exIms').textContent = r.error; return false; }
      ui.ad.ok = `${r.added} question${r.added === 1 ? '' : 's'} imported.`; await reloadAdmin(); return true;
    });
    ov.querySelector('#exImt').addEventListener('input', e => { const { ok, bad } = parseImp(e.target.value);
      ov.querySelector('#exIms').innerHTML = `${ok.length} question${ok.length === 1 ? '' : 's'} ready to import.${bad.length ? `<br>${bad.slice(0, 4).map(esc).join('<br>')}${bad.length > 4 ? `<br>and ${bad.length - 4} more lines to fix.` : ''}` : ''}`;
      ov.querySelector('#exImb').disabled = !ok.length; });
  }
  async function viewR(aid) {
    const r = ui.ad.data.results.find(x => x.aid === aid); if (!r) return;
    const res = await adminSave({ kind: 'sheet', aid });
    modal(`<h3>Answer sheet</h3><p style="margin:0"><b>${esc(r.name)}</b> (${esc(r.id)}), ${esc(r.course)}<br>${r.score} / ${r.total} marks, ${r.pct}% <span class="x-pill ${r.pass ? 'ok' : 'no'}">${r.pass ? 'Pass' : 'Fail'}</span><br><span class="hint">${fmtD(r.at)}, ${esc(r.time)}${r.auto ? ', submitted when time ran out' : ''}</span></p>
      <div class="x-rev" style="margin:0">${res.ok ? sheetHtml(res.review) : `<p class="err">${esc(res.error)}</p>`}</div><form><div class="x-dla"><button class="btn pri">Close</button></div></form>`, () => true);
  }
  async function copy(text, btn) {
    const was = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch (e) { btn.textContent = 'Could not copy'; }
    setTimeout(() => { btn.textContent = was; }, 1800);
  }
  const tsv = rows => rows.map(r => r.map(v => String(v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n');

  /* ---------- render ---------- */
  function render() {
    const st = ui.st;
    if (ui.mode === 'A') root.innerHTML = ui.ad.data ? vAdmin() : vPin();
    else if (sess) root.innerHTML = vExam();
    else root.innerHTML = ({ passed: vPassed, pay: vPay, rules: vRules, done: vDone, cert: vCert }[st.step] || vLogin)();
    document.getElementById('exOv')?.remove();
    if (ui.mode === 'S' && sess && st.confirm) { document.body.insertAdjacentHTML('beforeend', vConfirm()); $('#exOv .btn')?.focus(); }
    floatTimer();
    if (ui.mode === 'A' && ui.ad.data) { const at = ui.ad.at; if (at === 'set') sumUpd(); if (at === 'bank') qList(); if (at === 'cand') cList(); if (at === 'res') rTable(); }
  }
  let io = null;
  function floatTimer() {   // floating timer while the exam's own timer bar is scrolled out of view
    io?.disconnect(); io = null;
    const bar = root.querySelector('.x-bar'), fl = fv('exFl'); if (!bar || !fl || !('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(([en]) => { fl.hidden = en.isIntersecting || document.getElementById('exam')?.hidden; });
    io.observe(bar);
  }
  const busy = b => { ui.busy = b; render(); };

  /* ---------- candidate actions ---------- */
  async function loadCourses() { const r = await api({ op: 'courses' }); ui.courses = r.ok ? r.courses : []; if (ui.mode === 'S' && !sess && ui.st.step === 'login') render(); }
  async function check() {
    const st = ui.st; st.err = '';
    busy(true); const r = await api(Object.assign({ op: 'check' }, who())); ui.busy = false;
    if (!r.ok) { st.err = r.error; st.step = 'login'; render(); return fv('exPid')?.focus(); }
    store(MKEY, { id: st.id, ph: st.ph, c: st.c });
    if (r.status === 'passed') { st.passed = r; st.step = 'passed'; }
    else if (r.status === 'resume') { st.info = r.info; return begin(true); }
    else { st.info = r.info; st.step = r.status === 'fee' ? 'pay' : 'rules'; st.ok = false; }
    render(); top();
  }
  async function pay() {
    const st = ui.st; st.payMsg = '';
    busy(true);
    const [o] = await Promise.all([api(Object.assign({ op: 'pay' }, who())), (window.loadRzp ? window.loadRzp() : Promise.resolve()).catch(() => null)]);
    ui.busy = false;
    if (!o.ok) { st.payMsg = o.error; return render(); }
    if (!window.Razorpay) { st.payMsg = 'Could not open the payment window. Please check your connection and try again.'; return render(); }
    render();
    const rz = new window.Razorpay({
      key: o.keyId, order_id: o.orderId, amount: o.paise, currency: 'INR', name: o.org, description: `Exam fee: ${o.course}`,
      prefill: { name: o.name, email: o.email, contact: o.phone }, notes: { enrollment_id: st.id, purpose: 'Exam fee' },
      theme: { color: getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#2A6EB5' },
      modal: { ondismiss: () => { if (!ui.paying) { st.payMsg = 'Payment not completed. The exam stays locked until the fee is paid.'; render(); } } },
      handler: async resp => {
        ui.paying = true; busy(true);
        const v = await api(Object.assign({ op: 'payVerify' }, who(), resp));
        ui.paying = false; ui.busy = false;
        if (!v.ok) { st.payMsg = v.error; return render(); }
        await check(); st.paidOk = true; render();
      }
    });
    rz.on('payment.failed', r => { st.payMsg = (r.error && r.error.description ? r.error.description + ' ' : '') + 'Payment failed. The exam has not been opened. Please try again.'; render(); });
    rz.open();
  }
  async function begin(resume) {
    const st = ui.st; st.err = '';
    busy(true); const p = await api(Object.assign({ op: 'start' }, who())); ui.busy = false;
    if (!p.ok) { if (p.needFee) st.step = 'pay'; else st.err = p.error; return render(); }
    if (p.status === 'passed') { st.passed = p; st.step = 'passed'; return render(); }
    sess = { attemptId: p.attemptId, token: p.token, endsAt: p.endsAt, offset: p.now - Date.now(), questions: p.questions, answers: {}, marks: {}, i: 0, kind: p.kind, course: p.course };
    Object.keys(p.answers || {}).forEach(k => { sess.answers[k] = Number(p.answers[k]); });
    store(SKEY, sess); Object.assign(st, { confirm: false, paidOk: false, note: resume ? 'Your exam was already running, so it carries on where you left off. The timer did not stop.' : '' });
    render(); top();
  }
  let saveT = null;
  function saveSoon() {   // answers go to the server a moment after each change
    store(SKEY, sess); clearTimeout(saveT);
    saveT = setTimeout(() => { if (sess) api({ op: 'save', attemptId: sess.attemptId, token: sess.token, answers: sess.answers }); }, 1200);
  }
  async function finish(auto) {
    if (!sess || ui.submitting) return; ui.submitting = true; clearTimeout(saveT);
    const st = ui.st; ui.busy = true; if (st.confirm) render();
    const r = await api({ op: 'submit', attemptId: sess.attemptId, token: sess.token, answers: sess.answers, auto: !!auto });
    ui.submitting = false; ui.busy = false;
    if (!r.ok) { st.confirm = false; st.err = r.error + ' Your answers are saved; please tap Submit exam again.'; if (auto) ui.retry = Date.now() + 15000; return render(); }
    sess = null; store(SKEY, null);
    Object.assign(st, { step: 'done', done: r, confirm: false, review: false, err: '', note: '', redirAt: r.result.pass ? Date.now() + 6000 : 0 });
    render(); top();
  }
  function tick() {
    const st = ui.st;
    if (!sess && st.step === 'done' && st.redirAt && ui.mode === 'S') {
      const left = Math.ceil((st.redirAt - Date.now()) / 1000);
      if (left <= 0) { st.redirAt = 0; st.step = 'cert'; render(); return top(); }
      const el = fv('exRd'); if (el) el.textContent = left; return;
    }
    if (!sess) return;
    const left = Math.round((sess.endsAt - now()) / 1000);
    if (left <= 0) { if (!ui.retry || Date.now() > ui.retry) finish(true); return; }
    const t = fv('exTm'); if (t) { t.textContent = clock(left); t.classList.toggle('low', left < 60); }
    const f2 = fv('exTm2'); if (f2) { f2.textContent = clock(left); fv('exFl').classList.toggle('low', left < 60); }
  }

  /* ---------- admin actions ---------- */
  async function reloadAdmin() {
    const r = await api({ op: 'admin', pin: ui.ad.pin });
    if (!r.ok) { ui.ad.data = null; ui.ad.err = r.error; ui.ad.pin = ''; } else ui.ad.data = r;
    render();
  }

  /* ---------- events (data-ex only, so the app's own data-go / data-tab buttons are untouched) ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ex]'); if (!t || !(root.contains(t) || t.closest('.exm'))) return;
    const a = t.dataset.a, st = ui.st, s = sess, ad = ui.ad;
    switch (t.dataset.ex) {
      case 'back': st.step = 'login'; st.payMsg = ''; st.err = ''; render(); return top();
      case 'pay': return pay();
      case 'begin': return begin();
      case 'review': st.review = !st.review; return render();
      case 'tocert': st.redirAt = 0; st.step = 'cert'; render(); return top();
      case 'out': Object.assign(st, { step: 'login', err: '', done: null, passed: null }); render(); return top();
      case 'opt': if (s) { const p = +a; if (s.answers[s.i] === p) delete s.answers[s.i]; else s.answers[s.i] = p; saveSoon(); render(); } return;
      case 'jump': if (s) { s.i = +a; store(SKEY, s); render(); top(); } return;
      case 'prev': if (s) { s.i = Math.max(0, s.i - 1); store(SKEY, s); render(); top(); } return;
      case 'next': if (s) { if (s.i < s.questions.length - 1) { s.i++; store(SKEY, s); render(); top(); } else { st.confirm = true; render(); } } return;
      case 'mark': if (s) { if (s.marks[s.i]) delete s.marks[s.i]; else s.marks[s.i] = 1; store(SKEY, s); render(); } return;
      case 'clear': if (s) { delete s.answers[s.i]; saveSoon(); render(); } return;
      case 'submit': st.confirm = true; return render();
      case 'stay': st.confirm = false; return render();
      case 'final': return finish(false);
      case 'admin': ui.mode = 'A'; ad.err = ''; render(); top(); return fv('exPin')?.focus();
      case 'student': ui.mode = 'S'; render(); return top();
      case 'lock': ad.pin = ''; ad.data = null; ui.mode = 'S'; render(); return top();
      case 'reload': ad.ok = ''; return reloadAdmin();
      case 'at': ad.at = a; ad.ok = ''; return render();
      case 'addq': return editQ(null);
      case 'imp': return importQ();
      case 'copyq': return copy(tsv([['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct', 'Topic'], ...bankOf(ad.bc).map(q => [q.t, ...q.o, L[q.a], q.tp])]), t);
      case 'copyr': return copy(tsv([['Submitted', 'Participant ID', 'Name', 'Course', 'Marks', 'Out of', 'Score %', 'Pass mark %', 'Result', 'Attempt', 'Payment ID', 'Certificate', 'Correct', 'Wrong', 'Not answered', 'Time taken'], ...resRows().map(r => [fmtD(r.at), r.id, r.name, r.course, r.score, r.total, r.pct, r.passPct, r.pass ? 'Pass' : 'Fail', r.kind, r.pid, r.certNo, r.ok, r.bad, r.skip, r.time])]), t);
      case 'edit': return editQ(a);
      case 'del': return delQ(a);
      case 'view': return viewR(a);
      case 'extra': return (async () => { t.disabled = true; const r = await adminSave({ kind: 'grant', id: a }); if (!r.ok) { t.disabled = false; t.textContent = r.error; return; } await reloadAdmin(); })();
    }
  });
  root.addEventListener('submit', async e => {
    e.preventDefault();
    const id = e.target.id, st = ui.st;
    if (id === 'exLf') { st.id = fv('exPid').value.trim().toUpperCase(); st.ph = fv('exPh').value.trim(); st.c = fv('exPc').value; return check(); }
    if (id === 'exPinF') { ui.ad.pin = fv('exPin').value.trim(); ui.ad.err = ''; busy(true); await reloadAdmin(); ui.busy = false; render(); return top(); }
    if (id === 'exSf') {
      const s = readSet(); busy(true);
      const r = await adminSave({ kind: 'settings', course: ui.ad.sel, s }); ui.busy = false;
      if (!r.ok) { render(); fv('exSerr').textContent = r.error; return; }
      ui.ad.ok = 'Saved'; await reloadAdmin(); setTimeout(() => { ui.ad.ok = ''; const el = fv('exSok'); if (el) el.textContent = ''; }, 2500);
    }
  });
  root.addEventListener('input', e => {
    const id = e.target.id, ad = ui.ad;
    if (id === 'exBq') { ad.bq = e.target.value; qList(); }
    else if (id === 'exRq') { ad.rq = e.target.value; rTable(); }
    else if (id === 'exCq') { ad.cq = e.target.value; cList(); }
    else if (id.startsWith('exS_')) { sumUpd(); const el = fv('exSok'); if (el) el.textContent = ''; }
  });
  root.addEventListener('change', e => {
    const id = e.target.id, ad = ui.ad;
    if (id === 'exAgree') { ui.st.ok = e.target.checked; fv('exBegin').disabled = !e.target.checked; }
    else if (id === 'exSc') { ad.sel = e.target.value; ad.ok = ''; render(); }
    else if (id === 'exBc') { ad.bc = e.target.value; ad.bq = ''; ad.ok = ''; render(); }
    else if (id === 'exCf') { ad.cf = e.target.value; cList(); }
    else if (id === 'exRc') { ad.rc = e.target.value; rTable(); }
    else if (id === 'exRr') { ad.rr = e.target.value; rTable(); }
    else if (id.startsWith('exS_')) sumUpd();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('.x-mod')) shut();
    else if (ui.st.confirm && !ui.busy) { ui.st.confirm = false; render(); }
  });

  /* ---------- opened from My courses (Take your exam): details filled in, checked at once ---------- */
  window.marsExam = {
    open({ id, phone, course }) {
      if (sess) return render();
      ui.mode = 'S'; Object.assign(ui.st, { step: 'login', err: '', id: String(id || '').toUpperCase(), ph: String(phone || ''), c: String(course || ''), passed: null, done: null });
      if (ui.st.id && ui.st.ph.length === 10 && ui.st.c) check(); else { render(); setTimeout(() => fv('exPh')?.focus(), 50); }
    }
  };

  /* ---------- start ---------- */
  if (sess && !(sess.attemptId && sess.token && Array.isArray(sess.questions) && sess.questions.length)) { sess = null; store(SKEY, null); }
  render(); loadCourses(); setInterval(tick, 1000);
})();
