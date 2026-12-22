/* MARS app: Online Exam tab (preview with sample data, saved only on this device).
 * Workflow: sign in with Participant ID (= Enrollment ID) + registered mobile + course; checks that the course fee is fully paid and the
 * course is marked completed; 2 free attempts within 60 days of batch completion, after that every attempt needs the Rs 500 exam fee
 * (simulated payment here, Razorpay in the real app); pass mark 45%; a pass sends the candidate to their certificate.
 * Admin Panel (PIN): settings per course (pass %, fee, free attempts, exam window, timer, marks...), question bank, candidates, results.
 * Loaded only when the preview is on (?preview=exam). In the real app every check, the payment and the marking run on the server. */
(() => {
  const root = document.getElementById('examApp'); if (!root) return;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'mars_exam_pv_v2', L = ['A', 'B', 'C', 'D'], PIN = '1234';
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = n => String(n).padStart(2, '0');
  const num = v => Math.round(v * 100) / 100;
  const inr = n => '₹' + Number(n).toLocaleString('en-IN');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const agoDay = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const dayDiff = (a, b) => { const t = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((t(b) - t(a)) / 864e5); };
  const fmtD = ts => { const d = new Date(ts); return `${pad(d.getDate())}-${MON[d.getMonth()]}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtDay = s => { if (!s) return '-'; const [y, m, d] = s.split('-').map(Number); return `${pad(d)}-${MON[m - 1]}-${y}`; };
  const fmtDur = s => `${Math.floor(s / 60)}m ${pad(s % 60)}s`;
  const clock = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  const digits = v => String(v || '').replace(/\D/g, '').slice(-10);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rid = p => p + Math.random().toString(36).slice(2, 10).toUpperCase();

  /* sample question banks: [course, question, [A, B, C, D], correct (0-3), topic] */
  const RAW = [
    ['Advanced Excel', 'Which function can look up a value to the left of the lookup column on its own?', ['VLOOKUP', 'XLOOKUP', 'HLOOKUP', 'CHOOSE'], 1, 'Lookups'],
    ['Advanced Excel', 'Which shortcut turns a data range into an Excel Table?', ['Ctrl + K', 'Ctrl + Shift + L', 'Ctrl + T', 'Alt + ='], 2, 'Shortcuts'],
    ['Advanced Excel', 'What does =SUMIFS(C2:C10, A2:A10, "East", B2:B10, ">100") add up?', ['All values in C2:C10', 'Values in C where A is "East" or B is over 100', 'Values in C where A is "East" and B is over 100', 'Values in B where A is "East"'], 2, 'Functions'],
    ['Advanced Excel', 'Which feature summarises large data by dragging fields into Rows, Columns and Values?', ['Goal Seek', 'PivotTable', 'Flash Fill', 'Data Validation'], 1, 'PivotTables'],
    ['Advanced Excel', 'What does $A$1 mean in a formula?', ['Only the column stays fixed when copied', 'Only the row stays fixed when copied', 'Both the column and row stay fixed when copied', 'The cell holds a currency value'], 2, 'Basics'],
    ['Advanced Excel', 'Which function joins text from a range with a separator and can skip empty cells?', ['CONCAT', 'TEXTJOIN', 'TEXT', 'MID'], 1, 'Functions'],
    ['Advanced Excel', 'Where is the Remove Duplicates command?', ['Home tab', 'Insert tab', 'Data tab', 'View tab'], 2, 'Data tools'],
    ['Advanced Excel', 'What does =IFERROR(VLOOKUP(...), "Not found") do?', ['Shows "Not found" when the lookup returns an error', 'Always shows "Not found"', 'Hides the formula', 'Finds the nearest match'], 0, 'Functions'],
    ['Advanced Excel', 'Which chart suits a monthly sales trend best?', ['Pie chart', 'Line chart', 'Doughnut chart', 'Radar chart'], 1, 'Charts'],
    ['Advanced Excel', 'Which function counts cells that meet one condition?', ['COUNTA', 'COUNT', 'COUNTIF', 'SUMIF'], 2, 'Functions'],
    ['Advanced Excel', 'What is Data Validation used for?', ['Checking formulas for errors', 'Limiting what can be entered in a cell, such as a drop-down list', 'Protecting a workbook with a password', 'Removing blank rows'], 1, 'Data tools'],
    ['Advanced Excel', 'Which function returns the position of a value in a range?', ['INDEX', 'MATCH', 'FIND', 'ROWS'], 1, 'Lookups'],
    ['Advanced Excel', 'What does Conditional Formatting do?', ['Formats cells automatically based on their values', 'Converts text to numbers', 'Sorts data by colour only', 'Locks cells from editing'], 0, 'Formatting'],
    ['Advanced Excel', 'Which shortcut jumps to the last filled cell going down a column?', ['Ctrl + Down Arrow', 'Shift + Down Arrow', 'Alt + Down Arrow', 'Page Down'], 0, 'Shortcuts'],
    ['Power BI', 'Which language is used to write measures in Power BI?', ['SQL', 'DAX', 'Python', 'VBA'], 1, 'DAX'],
    ['Power BI', 'Where do you clean and shape data before loading it?', ['Report view', 'Power Query Editor', 'Model view', 'Performance Analyzer'], 1, 'Power Query'],
    ['Power BI', 'Which model design is recommended for Power BI reports?', ['One flat table', 'Star schema', 'Many-to-many everywhere', 'One table per visual'], 1, 'Modelling'],
    ['Power BI', 'Which DAX function evaluates an expression with changed filters?', ['SUMX', 'CALCULATE', 'RELATED', 'VALUES'], 1, 'DAX'],
    ['Power BI', 'How is a measure different from a calculated column?', ['A measure is worked out at report time from the current filters', 'A measure is stored row by row in the table', 'A measure can only be used in tables', 'There is no difference'], 0, 'DAX'],
    ['Power BI', 'Which visual lets report users filter other visuals by picking values?', ['Card', 'Slicer', 'Gauge', 'KPI'], 1, 'Visuals'],
    ['Power BI', 'Where do you publish reports to share them online?', ['Power BI Service', 'Power Query', 'Excel Online', 'Power Automate'], 0, 'Sharing'],
    ['Power BI', 'What is the usual relationship between a dimension table and a fact table?', ['One-to-one', 'One-to-many', 'Many-to-many', 'No relationship'], 1, 'Modelling'],
    ['Power BI', 'Which language does Power Query use behind the scenes?', ['M', 'DAX', 'R', 'JSON'], 0, 'Power Query'],
    ['Power BI', 'What does a proper Date table make possible?', ['Time intelligence such as TOTALYTD', 'Custom themes', 'Row-level security', 'Faster publishing'], 0, 'Modelling'],
    ['SAP FICO', 'The smallest unit for which a complete set of accounts can be drawn up for external reporting is the:', ['Client', 'Company code', 'Business area', 'Plant'], 1, 'Organisation'],
    ['SAP FICO', 'In S/4HANA, which table is the Universal Journal?', ['BSEG', 'BKPF', 'ACDOCA', 'MSEG'], 2, 'S/4HANA'],
    ['SAP FICO', 'Which transaction posts a vendor invoice in classic FI-AP?', ['FB60', 'FB70', 'F-28', 'FB50'], 0, 'Accounts payable'],
    ['SAP FICO', 'Which transaction posts a G/L account document (Enjoy screen)?', ['FB50', 'FB60', 'FS00', 'F-02'], 0, 'General ledger'],
    ['SAP FICO', 'What does a fiscal year variant define?', ['Tax rates', 'Posting periods and special periods in a fiscal year', 'Document number ranges', 'Currency types'], 1, 'Configuration'],
    ['SAP FICO', 'Cost centres are managed in which component?', ['Financial Accounting (FI)', 'Controlling (CO)', 'Materials Management (MM)', 'Sales and Distribution (SD)'], 1, 'Controlling'],
    ['SAP FICO', 'In S/4HANA, customers and vendors are kept as:', ['Business Partners', 'Cost objects', 'Profit centres', 'Plants'], 0, 'S/4HANA'],
    ['SAP FICO', 'What does a posting period variant control?', ['Which posting periods are open for posting', 'Which users can post', 'Which accounts are blocked', 'Which currency is used'], 0, 'Configuration'],
    ['Tally Prime', 'Which voucher records a payment made in cash or by bank?', ['Receipt', 'Payment', 'Contra', 'Journal'], 1, 'Vouchers'],
    ['Tally Prime', 'Which key opens a Sales voucher?', ['F6', 'F7', 'F8', 'F9'], 2, 'Vouchers'],
    ['Tally Prime', 'Which key opens a Receipt voucher?', ['F4', 'F5', 'F6', 'F7'], 2, 'Vouchers'],
    ['Tally Prime', 'A Contra voucher is used for:', ['Transfers between cash and bank accounts', 'Credit sales', 'Salary payments', 'Stock transfers'], 0, 'Vouchers'],
    ['Tally Prime', 'Under which group is a customer ledger created?', ['Sundry Creditors', 'Sundry Debtors', 'Sales Accounts', 'Current Liabilities'], 1, 'Ledgers'],
    ['Tally Prime', 'Under which group is a supplier ledger created?', ['Sundry Creditors', 'Sundry Debtors', 'Purchase Accounts', 'Loans (Liability)'], 0, 'Ledgers'],
    ['Tally Prime', 'GST collected on sales is recorded under:', ['Indirect Expenses', 'Duties & Taxes', 'Sales Accounts', 'Capital Account'], 1, 'GST'],
    ['Tally Prime', 'Which report shows the profit or loss for a period?', ['Balance Sheet', 'Trial Balance', 'Profit & Loss A/c', 'Day Book'], 2, 'Reports']
  ];

  /* marking: +marks for a correct answer, minus the negative marks for a wrong one, 0 for unanswered; total never below 0 */
  function grade(d, cd, s, items, start, end, kind, pid) {
    let ok = 0, bad = 0, skip = 0;
    const sheet = items.map(it => {
      const q = d.qs.find(x => x.id === it.id), r = it.pick == null ? 'skip' : q && it.pick === q.a ? 'ok' : 'bad';
      if (r === 'ok') ok++; else if (r === 'bad') bad++; else skip++;
      return { t: q ? q.t : 'Question removed', o: q ? q.o.slice() : [], a: q ? q.a : -1, pick: it.pick, r };
    });
    const total = num(items.length * s.mk), score = Math.max(0, num(ok * s.mk - bad * s.neg)), pct = total ? num(score / total * 100) : 0, pass = pct >= s.pass;
    const r = { rid: 'r' + ++d.nr, id: cd.id, name: cd.name, c: cd.c, at: end, secs: Math.max(1, Math.round((end - start) / 1000)), ok, bad, skip, score, total, pct, pass, pm: s.pass, mk: s.mk, neg: s.neg, show: s.ans, kind, pid: pid || '', sheet };
    if (pass) { r.cert = `MARS-${new Date(end).getFullYear()}-CL-${1600 + d.nr}`; cd.cert = r.cert; }
    return r;
  }
  function seed() {
    let n = 0;
    const qs = RAW.map(([c, t, o, a, tp]) => ({ id: 'q' + ++n, c, t, o, a, tp }));
    const S = (on, dur, cnt, mk, neg, ans) => ({ on, dur, cnt, mk, neg, pass: 45, free: 2, fee: 500, days: 60, shuf: true, ans, from: '', to: '' });
    const set = { 'Advanced Excel': S(true, 15, 10, 1, 0.25, true), 'Power BI': S(true, 15, 8, 1, 0, true), 'SAP FICO': S(true, 10, 6, 2, 0.5, false), 'Tally Prime': S(true, 10, 6, 1, 0, true), 'Basic Excel': S(false, 10, 5, 1, 0, true) };
    // [Participant ID, name, mobile, course, balance due, completed days ago (null = course still running)]
    const cand = [['MARS-2612-0101', 'Aarav Sen', '9000000101', 'Advanced Excel', 0, 10], ['MARS-2612-0102', 'Priya Das', '9000000102', 'Power BI', 0, 20],
      ['MARS-2612-0103', 'Rahul Gupta', '9000000103', 'SAP FICO', 8100, 12], ['MARS-2612-0104', 'Sneha Roy', '9000000104', 'Tally Prime', 0, null],
      ['MARS-2612-0105', 'Imran Ali', '9000000105', 'Advanced Excel', 0, 30], ['MARS-2612-0106', 'Neha Paul', '9000000106', 'Power BI', 0, 75]]
      .map(([id, name, ph, c, bal, ago]) => ({ id, name, ph, c, bal, done: ago == null ? '' : agoDay(ago), extra: 0, pays: [] }));
    const d = { v: 2, nid: n, nr: 0, set, qs, cand, res: [] }, now = Date.now(), day = 864e5;
    // sample attempts: [id, correct, wrong, days ago, seconds]
    [['MARS-2612-0102', 3, 3, 15, 610], ['MARS-2612-0102', 2, 4, 8, 540], ['MARS-2612-0105', 9, 1, 25, 723]].forEach(([id, ok, bad, ago, secs]) => {
      const cd = cand.find(x => x.id === id), s = set[cd.c], bank = qs.filter(q => q.c === cd.c).slice(0, s.cnt);
      const items = bank.map((q, i) => ({ id: q.id, pick: i < ok ? q.a : i < ok + bad ? (q.a + 1) % 4 : null }));
      d.res.unshift(grade(d, cd, s, items, now - ago * day - secs * 1000, now - ago * day, 'free'));
    });
    return d;
  }

  let db, ui;
  const UI0 = () => ({ mode: 'S', open: false, at: 'set', sel: 'Advanced Excel', bc: 'Advanced Excel', bq: '', rc: '', rr: '', rq: '', st: { step: 'login', id: '', ph: '', c: '' } });
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  const persistUI = () => { try { localStorage.setItem(KEY + '_ui', JSON.stringify(ui)); } catch (e) {} };
  const courses = () => Object.keys(db.set);
  const bankOf = c => db.qs.filter(q => q.c === c);
  const used = cd => db.res.filter(r => r.id === cd.id && r.c === cd.c);
  const candOf = () => db.cand.find(x => x.id === ui.st.id && x.c === ui.st.c);
  const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const PV = '<p class="x-pv">Preview with sample candidates and questions, saved only on this device. Payments here are simulated: no money is charged.</p>';

  /* everything the checks need for one candidate */
  function info(cd) {
    const s = db.set[cd.c], rs = used(cd), freeUsed = rs.filter(r => r.kind === 'free').length, freeAll = s.free + (cd.extra || 0);
    const freeLeft = Math.max(0, freeAll - freeUsed), last = cd.done ? addDays(cd.done, s.days) : '', inWin = !!cd.done && today() <= last;
    const credit = (cd.pays || []).find(p => p.st === 'ok' && !p.used), passed = rs.find(r => r.pass);
    const why = !inWin ? `Your ${s.days}-day exam window ended on ${fmtDay(last)}.` : `You have used your ${freeAll} free attempt${freeAll === 1 ? '' : 's'}.`;
    return { s, rs, freeUsed, freeAll, freeLeft, last, inWin, credit, passed, needFee: !inWin || freeLeft <= 0, why, paidUsed: rs.filter(r => r.kind === 'paid').length };
  }
  /* the server-side checks, in order; returns an error message, or '' when the candidate may go on */
  function check(id, ph, c) {
    const cd = db.cand.find(x => x.id === id), mine = db.cand.find(x => x.id === id && x.c === c), s = db.set[c];
    if (!id) return 'Please enter your Participant ID.';
    if (digits(ph).length !== 10) return 'Please enter the 10-digit mobile number you enrolled with.';
    if (!c) return 'Please choose your course.';
    if (!cd) return 'We could not find this Participant ID. It is the Enrollment ID on your payment receipt, for example MARS-2612-0101.';
    if (digits(cd.ph) !== digits(ph)) return 'This mobile number does not match our records for this Participant ID. Please use the number you enrolled with.';
    if (!mine) return `This Participant ID is not enrolled in ${c}. Please choose the course you enrolled in.`;
    if (!s || !s.on) return 'This exam is not open yet.';
    if (mine.bal > 0) return `Your course fee is not fully paid yet (${inr(mine.bal)} due). Please clear the balance to take the exam.`;
    if (!mine.done) return 'Your course is not marked as completed yet. The exam opens once your batch is marked completed.';
    if (s.from && today() < s.from) return `This exam opens on ${fmtDay(s.from)}.`;
    if (s.to && today() > s.to) return `This exam closed on ${fmtDay(s.to)}.`;
    if (bankOf(c).length < s.cnt) return 'This exam is not ready yet. Please contact MARS.';
    return '';
  }

  /* ---------- student ---------- */
  function vLogin() {
    const st = ui.st, open = courses().filter(c => db.set[c].on);
    return `${PV}<h2 class="t">Online exam</h2><p class="sub">Sign in with your Participant ID (the Enrollment ID on your payment receipt), the mobile number you enrolled with, and your course.</p>
    <form class="card" id="exLf" novalidate>
      <label>Participant ID<input id="exPid" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="MARS-2612-0101" value="${esc(st.id)}"></label>
      <label>Registered mobile number<input id="exPh" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit mobile number" value="${esc(st.ph)}"></label>
      <label>Course<select id="exPc"><option value="">Choose your course</option>${open.map(c => `<option${c === st.c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <p class="err" role="alert">${esc(st.err || '')}</p>
      ${st.certBtn ? `<button type="button" class="btn block" data-ex="tocert" style="margin-bottom:10px">See my certificate</button>` : ''}
      <button class="btn pri block">Continue</button>
    </form>
    <div class="x-try"><b>Sample candidates to try</b><ul>${db.cand.map(cd => `<li><button type="button" class="x-lnk" data-ex="try" data-a="${esc(cd.id)}">${esc(cd.id)}</button><span>${esc(tryNote(cd))}</span></li>`).join('')}</ul></div>
    <div class="x-adm-link"><button class="x-lnk" data-ex="admin">Admin Panel</button></div>`;
  }
  function tryNote(cd) {
    const f = info(cd);
    return `${cd.c}: ${cd.bal > 0 ? 'fee not cleared' : !cd.done ? 'course not completed' : f.passed ? 'already passed' : !f.inWin ? 'window over, needs fee' : f.freeLeft <= 0 ? 'free attempts used' : 'ready'}`;
  }
  function vPay() {
    const cd = candOf(), f = info(cd), st = ui.st;
    return `${PV}<h2 class="t">Exam fee</h2>
    <div class="x-cand"><div class="x-av">${esc(initials(cd.name))}</div><div><b>${esc(cd.name)}</b><span>${esc(cd.id)}</span><span>${esc(cd.c)}</span></div></div>
    <div class="card x-pay"><p>${esc(f.why)} To take the exam again, please pay the exam fee.</p>
      <div class="x-amt"><span>Exam fee for one attempt</span><b>${inr(f.s.fee)}</b></div>
      ${st.payMsg ? `<p class="err" role="alert">${esc(st.payMsg)}</p>` : ''}
      <button class="btn pri block" data-ex="pay">Pay ${inr(f.s.fee)}</button>
      <p class="hint">The exam opens only after the payment is confirmed. A failed or pending payment does not open the exam.</p></div>
    <div class="x-adm-link"><button class="x-lnk" data-ex="back">Back</button></div>`;
  }
  function vGateway() {
    const cd = candOf(), f = info(cd);
    return `<div class="x-ov exm" id="exGw"><div class="x-sheet" role="dialog" aria-modal="true" aria-labelledby="exGwh"><h3 id="exGwh">Payment gateway (simulated)</h3>
      <p class="hint" style="margin:0">In the real app this is Razorpay, the same checkout as course enrollment. Pick an outcome to see what the candidate gets.</p>
      <div class="x-amt"><span>MARS exam fee, ${esc(cd.c)}</span><b>${inr(f.s.fee)}</b></div>
      <button class="btn pri block" data-ex="gw" data-a="ok">Payment succeeds</button>
      <div class="x-row2" style="margin:0"><button class="btn x-gh" data-ex="gw" data-a="fail">Payment fails</button><button class="btn x-gh" data-ex="gw" data-a="pend">Payment pending</button></div>
      <button class="x-lnk" data-ex="gw" data-a="close">Close without paying</button></div></div>`;
  }
  function vRules() {
    const cd = candOf(), f = info(cd), s = f.s, tot = num(s.cnt * s.mk), kind = f.needFee ? 'paid' : 'free';
    const rows = [['Questions', `${s.cnt}, picked at random`], ['Time', `${s.dur} minutes`], ['Marks', `${s.mk} per correct answer, ${tot} in total`], ['Wrong answer', s.neg ? `minus ${s.neg} mark${s.neg === 1 ? '' : 's'}` : 'No negative marking'], ['Pass mark', `${s.pass}% (${num(tot * s.pass / 100)} marks)`],
      ['This attempt', kind === 'free' ? `Free attempt ${f.freeUsed + 1} of ${f.freeAll}` : `Paid attempt (${inr(f.credit?.amt || s.fee)} received)`], ['Exam window', f.inWin ? `Until ${fmtDay(f.last)} (${dayDiff(today(), f.last)} days left)` : `Ended ${fmtDay(f.last)}`]];
    return `${PV}<h2 class="t">Before you start</h2>
    ${ui.st.paidOk ? `<p class="x-okbox" role="status">Payment confirmed (${esc(ui.st.paidOk)}). Your exam is ready.</p>` : ''}
    <div class="x-cand"><div class="x-av">${esc(initials(cd.name))}</div><div><b>${esc(cd.name)}</b><span>${esc(cd.id)}</span><span>${esc(cd.c)}</span></div></div>
    <div class="x-checks">${[['Course fee', 'Fully paid'], ['Course', `Completed on ${fmtDay(cd.done)}`]].map(([k, v]) => `<span><i aria-hidden="true">✓</i>${k}: ${esc(v)}</span>`).join('')}</div>
    <dl class="x-rules">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <ul class="x-notes"><li>The timer starts when you tap Start exam and keeps running if you leave the app. Starting uses this attempt.</li><li>You can move between questions and mark any for review.</li><li>The exam submits itself when the time runs out. Unanswered questions get zero.</li></ul>
    <label class="x-agree"><input type="checkbox" id="exAgree"${ui.st.ok ? ' checked' : ''}>I have read the instructions</label>
    <div class="x-row2"><button class="btn x-gh" data-ex="back">Back</button><button class="btn pri" data-ex="begin" id="exBegin"${ui.st.ok ? '' : ' disabled'}>Start exam</button></div>`;
  }
  function vExam() {
    const se = ui.st.sess, cd = candOf(), i = se.i, it = se.qs[i], n = se.qs.length;
    const q = db.qs.find(x => x.id === it.id) || { t: 'This question was removed by the admin. Move on to the next one.', o: ['-', '-', '-', '-'], tp: '' };
    const left = Math.max(0, Math.round((se.end - Date.now()) / 1000)), done = Object.keys(se.ans).length;
    return `<div class="x-bar"><div><b>${esc(cd.c)}</b><span>${done} of ${n} answered</span></div><span id="exTm" class="x-tm${left < 60 ? ' low' : ''}" role="timer" aria-label="Time left">${clock(left)}</span></div>
    <div class="x-float" id="exFl" hidden aria-hidden="true"><span>Time left</span><b id="exTm2">${clock(left)}</b></div>
    <div class="x-prog"><i style="width:${done / n * 100}%"></i></div>
    <p class="x-qn">Question ${i + 1} of ${n}${q.tp ? `<span class="x-pill mut">${esc(q.tp)}</span>` : ''}</p>
    <h3 class="x-qt">${esc(q.t)}</h3>
    <div class="x-opts" role="radiogroup" aria-label="Answer options">${it.o.map((oi, p) => `<button type="button" class="x-opt" role="radio" aria-checked="${se.ans[i] === p}" data-ex="opt" data-a="${p}"><span class="x-ol">${L[p]}</span><span>${esc(q.o[oi])}</span></button>`).join('')}</div>
    <div class="x-act"><button class="btn x-gh" data-ex="prev"${i ? '' : ' disabled'} aria-label="Previous question">Back</button><button class="btn x-gh${se.mark[i] ? ' x-on' : ''}" data-ex="mark" aria-pressed="${!!se.mark[i]}">${se.mark[i] ? 'Marked' : 'Mark for review'}</button><button class="btn pri" data-ex="next">${i < n - 1 ? 'Save & next' : 'Finish'}</button></div>
    ${se.ans[i] != null ? '<button class="x-lnk" data-ex="clear">Clear my answer</button>' : ''}
    <div class="x-pal-h"><b>All questions</b><span class="x-lg"><span><i class="x-d a"></i>Answered</span><span><i class="x-d m"></i>Marked</span><span><i class="x-d"></i>Open</span></span></div>
    <div class="x-pal">${se.qs.map((_, k) => `<button class="x-pq${se.ans[k] != null ? ' a' : ''}${se.mark[k] ? ' m' : ''}${k === i ? ' cur' : ''}" data-ex="jump" data-a="${k}" aria-label="Question ${k + 1}${se.ans[k] != null ? ', answered' : ''}${se.mark[k] ? ', marked' : ''}">${k + 1}</button>`).join('')}</div>
    <button class="btn pri block x-sub" data-ex="submit">Submit exam</button>`;
  }
  function vConfirm() {
    const se = ui.st.sess, n = se.qs.length, a = Object.keys(se.ans).length, m = Object.keys(se.mark).length;
    return `<div class="x-ov exm" id="exOv"><div class="x-sheet" role="dialog" aria-modal="true" aria-labelledby="exCf"><h3 id="exCf">Submit your exam?</h3>
    <div class="x-brl"><span><b>${a}</b> answered</span><span><b>${n - a}</b> not answered</span><span><b>${m}</b> marked for review</span></div>
    <p class="hint" style="margin:0">You can't change your answers after submitting.</p>
    <div class="x-row2" style="margin:0"><button class="btn x-gh" data-ex="stay">Back to exam</button><button class="btn pri" data-ex="final">Submit now</button></div></div></div>`;
  }
  const sheetHtml = r => r.sheet.map((x, k) => `<article><h4>${k + 1}. ${esc(x.t)}</h4>
    <p>Your answer: <b>${x.pick == null ? 'Not answered' : esc(x.o[x.pick] ?? '-')}</b></p>${x.r !== 'ok' && x.a >= 0 ? `<p>Correct answer: <b>${esc(x.o[x.a])}</b></p>` : ''}
    <span class="x-pill ${x.r === 'ok' ? 'ok' : x.r === 'bad' ? 'no' : 'mut'}">${x.r === 'ok' ? 'Correct' : x.r === 'bad' ? 'Wrong' : 'Not answered'}</span></article>`).join('');
  function vDone() {
    const r = db.res.find(x => x.rid === ui.st.rid), cd = candOf();
    if (!r || !cd) { ui.st = { step: 'login', id: '', ph: '', c: '' }; return vLogin(); }
    const n = r.ok + r.bad + r.skip, f = info(cd), left = ui.st.redirAt ? Math.max(0, Math.ceil((ui.st.redirAt - Date.now()) / 1000)) : 0;
    const next = r.pass ? `<div class="x-okbox" role="status"><b>Your certificate is being created.</b> Taking you to it in <span id="exRd">${left}</span> seconds.</div><button class="btn block" data-ex="tocert">Go to my certificate now</button>`
      : `<p class="x-next">${f.needFee ? `${esc(f.why)} Your next attempt needs the ${inr(f.s.fee)} exam fee.` : `You have ${f.freeLeft} free attempt${f.freeLeft === 1 ? '' : 's'} left, until ${fmtDay(f.last)}.`}</p>`;
    return `${PV}<div class="x-res ${r.pass ? 'ok' : 'no'}"><span class="x-badge">${r.pass ? 'Passed' : 'Not passed'}</span><div class="x-big">${r.score}<small> / ${r.total}</small></div><p>${r.pct}% scored, ${r.pm}% needed to pass</p></div>
    ${r.auto ? '<p class="hint">Time ran out, so the exam was submitted automatically.</p>' : ''}
    ${next}
    <div class="x-brk" aria-hidden="true"><i class="g" style="width:${r.ok / n * 100}%"></i><i class="r" style="width:${r.bad / n * 100}%"></i></div>
    <div class="x-brl"><span><b>${r.ok}</b> correct</span><span><b>${r.bad}</b> wrong${r.neg && r.bad ? ` (minus ${num(r.bad * r.neg)})` : ''}</span><span><b>${r.skip}</b> not answered</span></div>
    <dl class="x-rules" style="margin-top:16px">${[['Name', r.name], ['Participant ID', r.id], ['Course', r.c], ['Attempt', r.kind === 'paid' ? `Paid (${r.pid})` : 'Free'], ['Submitted', fmtD(r.at)], ['Time taken', fmtDur(r.secs)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="x-row2">${r.show ? `<button class="btn x-gh" data-ex="review">${ui.st.review ? 'Hide answers' : 'See answers'}</button>` : '<span></span>'}<button class="btn pri" data-ex="out">${r.pass ? 'Close' : 'Finish'}</button></div>
    ${r.show && ui.st.review ? `<div class="x-rev">${sheetHtml(r)}</div>` : ''}`;
  }
  function vCert() {
    const cd = candOf(), r = cd && used(cd).find(x => x.pass);
    if (!cd || !r) { ui.st = { step: 'login', id: '', ph: '', c: '' }; return vLogin(); }
    const url = `https://marstraining.in/certificate.html?id=${encodeURIComponent(cd.id)}`;
    return `${PV}<h2 class="t">Your certificate is ready</h2>
    <div class="x-certc"><span class="x-badge">Course completion certificate</span><b>${esc(cd.name)}</b><span>${esc(cd.c)}</span>
      <dl>${[['Certificate ID', r.cert], ['Issued on', fmtD(r.at).slice(0, 11)], ['Exam score', `${r.pct}%`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
    <p class="hint">Created from the details you enrolled with. In the live app this step opens your certificate page with your Enrollment ID filled in, where the PDF is ready to download and anyone can verify it.</p>
    <a class="btn pri block" href="${url}" target="_blank" rel="noopener">Open the certificate page</a>
    <div class="x-adm-link"><button class="x-lnk" data-ex="out">Back to the exam screen</button></div>`;
  }

  /* ---------- admin ---------- */
  function vPin() {
    return `${PV}<h2 class="t">Admin Panel</h2><p class="sub">Exam rules, question banks, candidates and results.</p>
    <form class="card" id="exPinF" novalidate>
      <label>Admin PIN<input id="exPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></label>
      <p class="err" role="alert">${esc(ui.pinErr || '')}</p>
      <button class="btn pri block">Open Admin Panel</button>
      <p class="hint">Preview PIN: 1234. In the real app the PIN is checked by the server.</p>
    </form>
    <div class="x-adm-link"><button class="x-lnk" data-ex="student">Back to the exam</button></div>`;
  }
  const TABS = [['set', 'Exam settings'], ['bank', 'Question bank'], ['cand', 'Candidates'], ['res', 'Results']];
  function vAdmin() {
    return `${PV}<div class="x-ah"><h2 class="t">Admin Panel</h2><span><button class="x-lnk" data-ex="student">Exam screen</button> <button class="x-lnk" data-ex="lock">Lock</button></span></div>
    <div class="x-tabs" role="tablist" aria-label="Admin sections">${TABS.map(([k, t]) => `<button role="tab" data-ex="at" data-a="${k}" aria-selected="${ui.at === k}">${t}</button>`).join('')}</div>
    <div id="exAd">${ui.at === 'bank' ? vBank() : ui.at === 'cand' ? vCand() : ui.at === 'res' ? vRes() : vSet()}</div>`;
  }
  function vSet() {
    const c = ui.sel, s = db.set[c], b = bankOf(c).length;
    const tog = (id, on, t, h) => `<div class="x-rt"><div><b>${t}</b><span class="x-help">${h}</span></div><input type="checkbox" class="x-tg" id="${id}"${on ? ' checked' : ''} aria-label="${t}"></div>`;
    const inp = (id, t, v, a, h = '') => `<label>${t}<input id="${id}" ${a} value="${esc(v)}">${h ? `<span class="x-help">${h}</span>` : ''}</label>`;
    return `<p class="x-lead">Pick a course, then set its exam rules.</p>
    <div class="x-cl" role="list">${courses().map(k => `<button role="listitem" data-ex="sel" data-a="${esc(k)}" aria-current="${k === c}"><b>${esc(k)}</b><span>${bankOf(k).length} questions, ${db.set[k].on ? 'open' : 'off'}</span></button>`).join('')}</div>
    <form id="exSf" novalidate>
      ${tog('exS_on', s.on, `Exam open for ${esc(c)}`, 'When off, this course is not in the student\'s course list.')}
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
        ${inp('exS_cnt', 'Questions per exam', s.cnt, 'type="number" min="1" inputmode="numeric"', `The bank has ${b}. Each candidate gets a different random set.`)}
        ${inp('exS_mk', 'Marks per correct answer', s.mk, 'type="number" min="0.25" step="0.25" inputmode="decimal"')}
        ${inp('exS_neg', 'Marks taken off per wrong answer', s.neg, 'type="number" min="0" step="0.25" inputmode="decimal"', '0 means no negative marking. Unanswered questions never lose marks.')}
        ${inp('exS_from', 'Exam opens on (optional)', s.from, 'type="date"')}
        ${inp('exS_to', 'Exam closes on (optional)', s.to, 'type="date"')}
      </div>
      ${tog('exS_shuf', s.shuf, 'Shuffle answer options', 'A, B, C and D appear in a different order for each candidate.')}
      ${tog('exS_ans', s.ans, 'Show correct answers after submitting', 'Candidates can review each question once they finish.')}
      <p class="x-sum" id="exSsum" aria-live="polite"></p>
      <p class="err" id="exSerr" role="alert"></p>
      <button class="btn pri">Save settings</button><span class="x-ok" id="exSok" role="status"></span>
    </form>`;
  }
  const fv = id => document.getElementById(id);
  const readSet = () => ({ on: fv('exS_on').checked, pass: +fv('exS_pass').value, free: +fv('exS_free').value, fee: +fv('exS_fee').value, days: +fv('exS_days').value, dur: +fv('exS_dur').value, cnt: +fv('exS_cnt').value, mk: +fv('exS_mk').value, neg: +fv('exS_neg').value, shuf: fv('exS_shuf').checked, ans: fv('exS_ans').checked, from: fv('exS_from').value, to: fv('exS_to').value });
  function sumUpd() {
    const el = fv('exSsum'); if (!el) return; const s = readSet(), tot = num(s.cnt * s.mk);
    el.innerHTML = [['Pass mark', tot && s.pass ? `${num(tot * s.pass / 100)} of ${tot} (${s.pass}%)` : '-'], ['Free attempts', `${s.free} within ${s.days || '-'} days`], ['Then', `${inr(s.fee || 0)} per attempt`], ['Wrong answer', s.neg ? `minus ${s.neg}` : 'no penalty'], ['Time', `${s.dur || '-'} min`]].map(([k, v]) => `<span>${k}: <b>${esc(v)}</b></span>`).join('');
  }
  function saveSet() {
    const c = ui.sel, s = readSet(), b = bankOf(c).length, whole = v => v >= 0 && v % 1 === 0; let e = '';
    if (!(s.pass >= 1 && s.pass <= 100)) e = 'Passing percentage must be between 1 and 100.';
    else if (!whole(s.free) || s.free > 10) e = 'Free attempts must be a whole number from 0 to 10.';
    else if (!(s.fee >= 1) || !whole(s.fee)) e = 'The exam fee must be a whole number of rupees, at least ₹1.';
    else if (!(s.days >= 1) || !whole(s.days)) e = 'The exam window must be a whole number of days, at least 1.';
    else if (!(s.dur >= 1)) e = 'Duration must be at least 1 minute.';
    else if (!(s.cnt >= 1) || !whole(s.cnt)) e = 'Questions per exam must be a whole number of at least 1.';
    else if (s.on && s.cnt > b) e = `The question bank has only ${b} question${b === 1 ? '' : 's'}. Add more questions or lower "Questions per exam" to ${b}.`;
    else if (!(s.mk > 0)) e = 'Marks per correct answer must be more than 0.';
    else if (!(s.neg >= 0)) e = 'Negative marks cannot be below 0.';
    else if (s.from && s.to && s.from > s.to) e = 'The closing date is before the opening date.';
    fv('exSerr').textContent = e; fv('exSok').textContent = '';
    if (e) return;
    db.set[c] = s; persist(); render(); fv('exSok').textContent = 'Saved';
  }
  function vBank() {
    return `<p class="x-lead">Each course keeps its own questions. Add them one by one or paste many at once from Excel or Google Sheets.</p>
    <div class="x-tools"><select id="exBc" aria-label="Course">${courses().map(k => `<option${k === ui.bc ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>
      <input id="exBq" type="search" placeholder="Search questions" aria-label="Search questions" value="${esc(ui.bq)}"></div>
    <div class="x-tools"><button class="btn pri" data-ex="addq">Add question</button><button class="btn x-gh" data-ex="imp">Import</button><button class="btn x-gh" data-ex="copyq">Copy all</button></div>
    <p class="hint" id="exBcount" role="status"></p><div id="exQl"></div>`;
  }
  function qList() {
    const c = ui.bc, q = ui.bq.trim().toLowerCase(), all = bankOf(c), list = all.filter(x => !q || [x.t, x.tp, ...x.o].join(' ').toLowerCase().includes(q)), s = db.set[c];
    fv('exBcount').textContent = `${all.length} question${all.length === 1 ? '' : 's'} in ${c}. ${s.on ? `Each exam uses ${s.cnt} of them at random.` : 'The exam for this course is off.'}${q ? ` Showing ${list.length} that match.` : ''}`;
    fv('exQl').innerHTML = list.length ? `<ol class="x-ql">${list.map(x => `<li><div class="x-qh"><p>${esc(x.t)}</p>${x.tp ? `<span class="x-pill mut">${esc(x.tp)}</span>` : ''}</div>
      <ul class="x-qo">${x.o.map((o, k) => `<li class="${k === x.a ? 'right' : ''}"><span class="x-ol">${L[k]}</span><span>${esc(o)}</span>${k === x.a ? '<em>Correct</em>' : ''}</li>`).join('')}</ul>
      <div><button class="x-lnk" data-ex="edit" data-a="${x.id}">Edit</button> <button class="x-lnk bad" data-ex="del" data-a="${x.id}">Delete</button></div></li>`).join('')}</ol>`
      : `<p class="x-empty">${q ? 'No questions match your search.' : 'No questions yet. Use Add question or Import to start this bank.'}</p>`;
  }
  function candStatus(cd, f) {
    return f.passed ? ['ok', 'Passed'] : cd.bal > 0 ? ['no', 'Fee due'] : !cd.done ? ['mut', 'Course running'] : f.needFee && !f.credit ? ['warn', `Needs ${inr(f.s.fee)} fee`] : ['ok', 'Can take exam'];
  }
  function vCand() {
    return `<p class="x-lead">Candidates, fee status, course status and completion date come from your Students &amp; Exams tab. The checks below run automatically when a candidate signs in.</p>
    <div class="x-list">${db.cand.map(cd => { const f = info(cd), [k, t] = candStatus(cd, f);
      const pays = (cd.pays || []).map(p => `${inr(p.amt)} ${p.st === 'ok' ? 'paid' : p.st === 'fail' ? 'failed' : 'pending'} (${p.pid}), ${fmtD(p.at)}${p.used ? ', used' : p.st === 'ok' ? ', not used yet' : ''}`);
      return `<div class="x-item"><div class="x-top"><b>${esc(cd.name)}</b><span class="x-pill ${k}">${esc(t)}</span></div>
      <small>${esc(cd.id)}, ${esc(cd.c)}, mobile ${esc(cd.ph)}</small>
      <dl class="x-kv">${[['Course fee', cd.bal > 0 ? `${inr(cd.bal)} due` : 'Fully paid'], ['Course', cd.done ? `Completed ${fmtDay(cd.done)}` : 'Not completed yet'], ['Exam window', !cd.done ? '-' : f.inWin ? `Until ${fmtDay(f.last)} (${dayDiff(today(), f.last)} days left)` : `Ended ${fmtDay(f.last)}`], ['Attempts', `${f.freeUsed} of ${f.freeAll} free used${f.paidUsed ? `, ${f.paidUsed} paid` : ''}`], ...(pays.length ? [['Exam fee', pays.join('; ')]] : []), ...(cd.cert ? [['Certificate', cd.cert]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      ${!f.passed ? `<div><button class="x-lnk" data-ex="extra" data-a="${esc(cd.id)}">Give 1 more free attempt</button></div>` : ''}</div>`; }).join('')}</div>`;
  }
  function vRes() {
    return `<p class="x-lead">Every submitted exam, marked automatically. A pass writes Exam, Exam Date and Marks to Students &amp; Exams and creates the certificate.</p>
    <div class="x-tools"><select id="exRc" aria-label="Course"><option value="">All courses</option>${courses().map(k => `<option${k === ui.rc ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>
      <select id="exRr" aria-label="Result"><option value="">All results</option><option value="p"${ui.rr === 'p' ? ' selected' : ''}>Passed</option><option value="f"${ui.rr === 'f' ? ' selected' : ''}>Not passed</option></select></div>
    <div class="x-tools"><input id="exRq" type="search" placeholder="Search ID or name" aria-label="Search ID or name" value="${esc(ui.rq)}"><button class="btn x-gh" data-ex="copyr">Copy as table</button></div>
    <div id="exRt"></div>`;
  }
  const resRows = () => { const q = ui.rq.trim().toLowerCase(); return db.res.filter(r => (!ui.rc || r.c === ui.rc) && (!ui.rr || (ui.rr === 'p') === r.pass) && (!q || (r.id + ' ' + r.name).toLowerCase().includes(q))); };
  function rTable() {
    const list = resRows(), p = list.filter(r => r.pass).length, avg = list.length ? num(list.reduce((a, r) => a + r.pct, 0) / list.length) : 0;
    fv('exRt').innerHTML = `<div class="x-stats"><div><b>${list.length}</b><span>Exams taken</span></div><div><b>${p}</b><span>Passed${list.length ? ` (${Math.round(p / list.length * 100)}%)` : ''}</span></div><div><b>${list.length ? avg + '%' : '-'}</b><span>Average score</span></div></div>
    ${list.length ? `<div class="x-list">${list.map(r => `<div class="x-item"><div class="x-top"><b>${esc(r.name)}</b><span class="x-pill ${r.pass ? 'ok' : 'no'}">${r.pass ? 'Pass' : 'Fail'}</span></div>
      <small>${esc(r.id)}, ${esc(r.c)}</small><span><b>${r.score} / ${r.total}</b> marks, ${r.pct}% (pass mark ${r.pm}%)</span><small>${fmtD(r.at)}, ${fmtDur(r.secs)}${r.auto ? ', time ran out' : ''}, ${r.kind === 'paid' ? `paid attempt (${esc(r.pid)})` : 'free attempt'}${r.cert ? `, certificate ${esc(r.cert)}` : ''}</small>
      <div><button class="x-lnk" data-ex="view" data-a="${r.rid}">Answer sheet</button></div></div>`).join('')}</div>` : '<p class="x-empty">No results match.</p>'}`;
  }

  /* ---------- dialogs ---------- */
  let back = null;
  function modal(html, onSubmit) {
    back = document.activeElement;
    const ov = document.createElement('div'); ov.className = 'x-ov exm x-mod'; ov.style.alignItems = 'center';
    ov.innerHTML = `<div class="x-dlg" role="dialog" aria-modal="true">${html}</div>`;
    document.body.append(ov);
    const f = ov.querySelector('form');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); if (onSubmit(f)) shut(); });
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-ex="x"]')) shut(); });
    (ov.querySelector('input:not([type=radio]),textarea,select,button') || ov).focus();
    return ov;
  }
  function shut() { document.querySelector('.x-mod')?.remove(); back?.focus?.(); }
  function editQ(id) {
    const x = id ? db.qs.find(q => q.id === id) : { c: ui.bc, t: '', o: ['', '', '', ''], a: 0, tp: '' };
    modal(`<h3>${id ? 'Edit question' : 'Add a question'}</h3><form novalidate>
      <label>Course<select id="exQc">${courses().map(k => `<option${k === x.c ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
      <label>Question<textarea id="exQt" rows="3">${esc(x.t)}</textarea></label>
      <fieldset class="x-qopts"><legend>Answer options (tick the correct one)</legend>
      ${x.o.map((o, k) => `<div class="x-qor"><input type="radio" name="exQa" id="exQa${k}" value="${k}"${k === x.a ? ' checked' : ''} aria-label="Option ${L[k]} is correct"><label class="x-ol" for="exQa${k}" style="margin:0">${L[k]}</label><input id="exQo${k}" value="${esc(o)}" placeholder="Option ${L[k]}" aria-label="Option ${L[k]}"></div>`).join('')}</fieldset>
      <label>Topic (optional)<input id="exQtp" value="${esc(x.tp)}" placeholder="For example Lookups"></label>
      <p class="err" id="exQerr" role="alert"></p>
      <div class="x-dla"><button type="button" class="btn x-gh" data-ex="x">Cancel</button><button class="btn pri">${id ? 'Save changes' : 'Add question'}</button></div></form>`, f => {
      const t = f.querySelector('#exQt').value.trim(), o = [0, 1, 2, 3].map(k => f.querySelector('#exQo' + k).value.trim()), a = +(f.querySelector('[name=exQa]:checked')?.value ?? -1);
      const e = !t ? 'Please write the question.' : o.some(v => !v) ? 'Please fill in all four options.' : new Set(o.map(v => v.toLowerCase())).size < 4 ? 'Two options are the same. Each option must be different.' : a < 0 ? 'Please tick the correct option.' : '';
      f.querySelector('#exQerr').textContent = e; if (e) return false;
      const v = { c: f.querySelector('#exQc').value, t, o, a, tp: f.querySelector('#exQtp').value.trim() };
      if (id) Object.assign(x, v); else db.qs.push({ id: 'q' + ++db.nid, ...v });
      ui.bc = v.c; persist(); render(); return true;
    });
  }
  function delQ(id) {
    const x = db.qs.find(q => q.id === id); if (!x) return;
    modal(`<h3>Delete this question?</h3><p style="margin:0">${esc(x.t)}</p><p class="hint" style="margin:0">Results already given keep their answer sheets.</p>
      <form><div class="x-dla"><button type="button" class="btn x-gh" data-ex="x">Keep it</button><button class="btn" style="background:var(--bad);color:#fff">Delete question</button></div></form>`, () => { db.qs = db.qs.filter(q => q.id !== id); persist(); render(); return true; });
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
    const ov = modal(`<h3>Import questions into ${esc(ui.bc)}</h3><form novalidate>
      <p class="hint" style="margin:0">One question per line. Separate the columns with | or paste rows straight from Excel or Google Sheets:<code>Question | Option A | Option B | Option C | Option D | Correct (A-D) | Topic</code></p>
      <label>Questions<textarea id="exImt" rows="7" placeholder="Which key saves a workbook? | Ctrl + S | Ctrl + P | Ctrl + O | Ctrl + N | A | Shortcuts"></textarea></label>
      <p class="hint" id="exIms" role="status" style="margin:0">Nothing pasted yet.</p>
      <div class="x-dla"><button type="button" class="btn x-gh" data-ex="x">Cancel</button><button class="btn pri" id="exImb" disabled>Import</button></div></form>`, f => {
      const { ok } = parseImp(f.querySelector('#exImt').value); if (!ok.length) return false;
      ok.forEach(v => db.qs.push({ id: 'q' + ++db.nid, c: ui.bc, ...v })); persist(); render(); return true;
    });
    ov.querySelector('#exImt').addEventListener('input', e => { const { ok, bad } = parseImp(e.target.value);
      ov.querySelector('#exIms').innerHTML = `${ok.length} question${ok.length === 1 ? '' : 's'} ready to import.${bad.length ? `<br>${bad.slice(0, 4).map(esc).join('<br>')}${bad.length > 4 ? `<br>and ${bad.length - 4} more lines to fix.` : ''}` : ''}`;
      ov.querySelector('#exImb').disabled = !ok.length; });
  }
  function viewR(id) {
    const r = db.res.find(x => x.rid === id); if (!r) return;
    modal(`<h3>Answer sheet</h3><p style="margin:0"><b>${esc(r.name)}</b> (${esc(r.id)}), ${esc(r.c)}<br>${r.score} / ${r.total} marks, ${r.pct}% <span class="x-pill ${r.pass ? 'ok' : 'no'}">${r.pass ? 'Pass' : 'Fail'}</span><br><span class="hint">${fmtD(r.at)}, ${fmtDur(r.secs)}${r.auto ? ', submitted when time ran out' : ''}</span></p>
      <div class="x-rev" style="margin:0">${sheetHtml(r)}</div><form><div class="x-dla"><button class="btn pri">Close</button></div></form>`, () => true);
  }
  async function copy(text, btn) {
    const was = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch (e) { btn.textContent = 'Could not copy'; }
    setTimeout(() => { btn.textContent = was; }, 1800);
  }
  const tsv = rows => rows.map(r => r.map(v => String(v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n');

  /* ---------- render + student actions ---------- */
  const STEPS = { login: () => vLogin(), pay: () => vPay(), rules: () => vRules(), exam: () => vExam(), done: () => vDone(), cert: () => vCert() };
  function render() {
    const st = ui.st;
    if (['pay', 'rules', 'exam', 'done', 'cert'].includes(st.step) && !candOf()) st.step = 'login';
    if (st.step === 'exam' && !st.sess) st.step = 'login';
    root.innerHTML = ui.mode === 'A' ? (ui.open ? vAdmin() : vPin()) : (STEPS[st.step] || STEPS.login)();
    document.getElementById('exOv')?.remove(); document.getElementById('exGw')?.remove();
    if (ui.mode === 'S' && st.step === 'exam' && st.confirm) { document.body.insertAdjacentHTML('beforeend', vConfirm()); $('#exOv .btn')?.focus(); }
    if (ui.mode === 'S' && st.step === 'pay' && st.gw) { document.body.insertAdjacentHTML('beforeend', vGateway()); $('#exGw .btn')?.focus(); }
    floatTimer();
    if (ui.mode === 'A' && ui.open) { if (ui.at === 'set') sumUpd(); if (ui.at === 'bank') qList(); if (ui.at === 'res') rTable(); }
    persistUI();
  }
  const top = () => scrollTo({ top: 0, behavior: 'instant' });
  let io = null;
  function floatTimer() {   // floating timer while the exam's own timer bar is scrolled out of view
    io?.disconnect(); io = null;
    const bar = root.querySelector('.x-bar'), fl = fv('exFl'); if (!bar || !fl || !('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(([en]) => { fl.hidden = en.isIntersecting || document.getElementById('exam')?.hidden; });
    io.observe(bar);
  }
  function login(id, ph, c) {
    const st = ui.st; id = id.trim().toUpperCase(); Object.assign(st, { id, ph: ph.trim(), c, err: '', certBtn: false, payMsg: '', paidOk: '' });
    st.err = check(id, ph, c);
    const cd = candOf();
    if (!st.err && cd) {
      const f = info(cd);
      if (f.passed) { st.err = `You have already passed this exam (on ${fmtD(f.passed.at).slice(0, 11)}). Your certificate is ready.`; st.certBtn = true; }
      else if (f.needFee && !f.credit) { st.step = 'pay'; top(); }
      else { st.step = 'rules'; st.ok = false; if (f.credit) st.paidOk = f.credit.pid; top(); }
    }
    render(); if (st.err && !st.certBtn) fv('exPid')?.focus();
  }
  function payResult(kind) {
    const st = ui.st, cd = candOf(), f = info(cd);
    if (kind === 'close') { st.gw = false; st.payMsg = 'No payment was made. The exam stays locked until the fee is paid.'; return render(); }
    const p = { pid: rid('pay_PV'), amt: f.s.fee, at: Date.now(), st: kind, used: false };
    (cd.pays = cd.pays || []).push(p); st.gw = false; persist();
    if (kind === 'ok') { st.step = 'rules'; st.ok = false; st.paidOk = p.pid; st.payMsg = ''; top(); }
    else st.payMsg = kind === 'fail' ? 'Payment failed. The exam has not been opened and nothing was charged. Please try again.' : 'Your payment is still pending. The exam opens only once the payment is confirmed. Please check again in a few minutes.';
    render();
  }
  function begin() {
    const cd = candOf(); if (!cd) return; const f = info(cd), s = f.s;
    if (check(cd.id, cd.ph, cd.c) || f.passed) { ui.st.step = 'login'; return render(); }   // checked again at the start: nothing can be skipped
    let kind = 'free', pid = '';
    if (f.needFee) { if (!f.credit) { ui.st.step = 'pay'; return render(); } kind = 'paid'; pid = f.credit.pid; f.credit.used = true; persist(); }
    const now = Date.now(), qs = shuffle(bankOf(cd.c)).slice(0, s.cnt).map(q => ({ id: q.id, o: s.shuf ? shuffle([0, 1, 2, 3]) : [0, 1, 2, 3] }));
    ui.st.sess = { qs, ans: {}, mark: {}, i: 0, start: now, end: now + s.dur * 60000, kind, pid };
    Object.assign(ui.st, { step: 'exam', confirm: false, paidOk: '' }); render(); top();
  }
  function finish(auto) {
    const st = ui.st, se = st.sess, cd = candOf(); if (!se || !cd) return;
    const items = se.qs.map((it, k) => ({ id: it.id, pick: se.ans[k] != null ? it.o[se.ans[k]] : null }));
    const r = grade(db, cd, db.set[cd.c], items, se.start, Math.min(Date.now(), se.end), se.kind, se.pid); r.auto = !!auto;
    db.res.unshift(r); delete st.sess; Object.assign(st, { step: 'done', rid: r.rid, confirm: false, review: false, redirAt: r.pass ? Date.now() + 6000 : 0 });
    persist(); render(); top();
  }
  function tick() {
    const st = ui.st; if (!st) return;
    if (st.step === 'done' && st.redirAt && ui.mode === 'S') {
      const left = Math.ceil((st.redirAt - Date.now()) / 1000);
      if (left <= 0) { st.redirAt = 0; st.step = 'cert'; render(); return top(); }
      const el = fv('exRd'); if (el) el.textContent = left; return;
    }
    if (st.step !== 'exam' || !st.sess) return;
    const left = Math.round((st.sess.end - Date.now()) / 1000);
    if (left <= 0) return finish(true);
    const t = fv('exTm'); if (t) { t.textContent = clock(left); t.classList.toggle('low', left < 60); }
    const f2 = fv('exTm2'); if (f2) { f2.textContent = clock(left); fv('exFl').classList.toggle('low', left < 60); }
  }

  /* ---------- events (data-ex only, so the app's own data-go / data-tab buttons are untouched) ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ex]'); if (!t || !(root.contains(t) || t.closest('.exm'))) return;
    const a = t.dataset.a, st = ui.st, se = st.sess;
    switch (t.dataset.ex) {
      case 'try': { const cd = db.cand.find(x => x.id === a); if (cd) Object.assign(st, { id: cd.id, ph: cd.ph, c: cd.c, err: '', certBtn: false }); return render(); }
      case 'back': st.step = 'login'; st.payMsg = ''; render(); return top();
      case 'pay': st.gw = true; st.payMsg = ''; return render();
      case 'gw': return payResult(a);
      case 'begin': return begin();
      case 'review': st.review = !st.review; return render();
      case 'tocert': st.redirAt = 0; st.step = 'cert'; st.err = ''; render(); return top();
      case 'out': ui.st = { step: 'login', id: '', ph: '', c: '' }; render(); return top();
      case 'opt': if (se) { const p = +a; if (se.ans[se.i] === p) delete se.ans[se.i]; else se.ans[se.i] = p; render(); } return;
      case 'jump': if (se) { se.i = +a; render(); top(); } return;
      case 'prev': if (se) { se.i = Math.max(0, se.i - 1); render(); top(); } return;
      case 'next': if (se) { if (se.i < se.qs.length - 1) { se.i++; render(); top(); } else { st.confirm = true; render(); } } return;
      case 'mark': if (se) { if (se.mark[se.i]) delete se.mark[se.i]; else se.mark[se.i] = 1; render(); } return;
      case 'clear': if (se) { delete se.ans[se.i]; render(); } return;
      case 'submit': st.confirm = true; return render();
      case 'stay': st.confirm = false; return render();
      case 'final': return finish(false);
      case 'admin': ui.mode = 'A'; ui.pinErr = ''; render(); top(); return fv('exPin')?.focus();
      case 'student': ui.mode = 'S'; render(); return top();
      case 'lock': ui.open = false; ui.mode = 'S'; render(); return top();
      case 'at': ui.at = a; return render();
      case 'sel': ui.sel = a; return render();
      case 'addq': return editQ(null);
      case 'imp': return importQ();
      case 'copyq': return copy(tsv([['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct', 'Topic'], ...bankOf(ui.bc).map(q => [q.t, ...q.o, L[q.a], q.tp])]), t);
      case 'copyr': return copy(tsv([['Submitted', 'Participant ID', 'Name', 'Course', 'Marks', 'Out of', 'Score %', 'Pass mark %', 'Result', 'Attempt', 'Payment ID', 'Certificate', 'Correct', 'Wrong', 'Not answered', 'Time taken'], ...resRows().map(r => [fmtD(r.at), r.id, r.name, r.c, r.score, r.total, r.pct, r.pm, r.pass ? 'Pass' : 'Fail', r.kind === 'paid' ? 'Paid' : 'Free', r.pid, r.cert || '', r.ok, r.bad, r.skip, fmtDur(r.secs)])]), t);
      case 'edit': return editQ(a);
      case 'del': return delQ(a);
      case 'view': return viewR(a);
      case 'extra': { const cd = db.cand.find(x => x.id === a); if (cd) { cd.extra = (cd.extra || 0) + 1; persist(); render(); } return; }
    }
  });
  root.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'exLf') login(fv('exPid').value, fv('exPh').value, fv('exPc').value);
    else if (e.target.id === 'exPinF') { if (fv('exPin').value === PIN) { ui.open = true; ui.pinErr = ''; render(); top(); } else { ui.pinErr = 'That PIN is not right. Please try again.'; render(); fv('exPin').focus(); } }
    else if (e.target.id === 'exSf') saveSet();
  });
  root.addEventListener('input', e => {
    const id = e.target.id;
    if (id === 'exBq') { ui.bq = e.target.value; qList(); persistUI(); }
    else if (id === 'exRq') { ui.rq = e.target.value; rTable(); persistUI(); }
    else if (id.startsWith('exS_')) { sumUpd(); fv('exSok').textContent = ''; }
  });
  root.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'exAgree') { ui.st.ok = e.target.checked; fv('exBegin').disabled = !e.target.checked; persistUI(); }
    else if (id === 'exBc') { ui.bc = e.target.value; ui.bq = ''; render(); }
    else if (id === 'exRc') { ui.rc = e.target.value; rTable(); persistUI(); }
    else if (id === 'exRr') { ui.rr = e.target.value; rTable(); persistUI(); }
    else if (id.startsWith('exS_')) sumUpd();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('.x-mod')) shut();
    else if (ui.st.confirm) { ui.st.confirm = false; render(); }
    else if (ui.st.gw) payResult('close');
  });

  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!db || db.v !== 2 || !db.set || !db.qs) { db = seed(); persist(); }
  try { ui = JSON.parse(localStorage.getItem(KEY + '_ui')); } catch (e) {}
  if (!ui || !ui.st) ui = UI0();
  ui.open = false; if (ui.mode === 'A') ui.mode = 'S'; ui.st.gw = false;   // the Admin Panel always asks for the PIN again after a reload
  render(); setInterval(tick, 1000);
})();
