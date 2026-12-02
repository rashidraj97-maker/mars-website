/* Jobs page: "Live job alerts", the latest openings from Adzuna, Jooble and Careerjet (through /api/jobs, refreshed every 6 hours).
 * Placed right after MARS's own openings. Preview first: ?preview=jobs shows it; LIVE = true shows it to everyone. */
(function () {
  var LIVE = true, PV = /[?&]preview=jobs\b/.test(location.search);
  if (!LIVE && !PV) return;
  var CATS = [
    ['mis', 'MIS Executive / Analyst', 'MIS Specialist'], ['data', 'Data Analytics', 'Data Analytics'], ['excel', 'Advanced Excel / Power BI', 'Power BI'],
    ['sql', 'SQL / Database', 'SQL'], ['sap', 'SAP (FICO, MM, SD)', 'SAP'], ['ai', 'AI / Generative AI', 'Gen AI'],
    ['gsheets', 'Google Sheets / Apps Script', 'Google Sheet'], ['it', 'IT & Data roles', 'Business Analytics']
  ];
  // ready-made searches on the big job sites, so a skill is never a dead end even when the feeds are quiet
  var FIND = { mis: 'MIS executive', data: 'data analyst', excel: 'power bi', sql: 'sql developer', sap: 'SAP', ai: 'generative ai', gsheets: 'google apps script', it: 'business analyst' };
  var portals = function (cat, loc) {
    var q = FIND[cat] || 'MIS', k = loc === 'kolkata', slug = q.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return [
      ['Naukri', 'https://www.naukri.com/' + slug + '-jobs' + (k ? '-in-kolkata' : '')],
      ['LinkedIn', 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent(q) + '&location=' + encodeURIComponent(k ? 'Kolkata, West Bengal, India' : 'India')],
      ['Indeed', 'https://in.indeed.com/jobs?q=' + encodeURIComponent(q) + '&l=' + encodeURIComponent(k ? 'Kolkata, West Bengal' : 'India')]
    ];
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ago = function (d) { if (!d) return ''; var n = Math.round((Date.now() - new Date(d + 'T12:00:00+05:30')) / 864e5); return n <= 0 ? 'Today' : n === 1 ? '1 day ago' : n < 30 ? n + ' days ago' : '30+ days ago'; };
  // shown only until the job-site keys are added, and clearly marked as samples
  var SAMPLE = {
    mis: [['MIS Executive', 'Kolkata', '1–3 yrs', 0], ['Senior MIS Analyst', 'Kolkata (Salt Lake)', '3–5 yrs', 1], ['MIS & Reporting Executive (Excel, VBA)', 'Kolkata', '2–4 yrs', 2], ['MIS Coordinator', 'Howrah', 'Fresher', 3]],
    data: [['Data Analyst', 'Kolkata', '1–3 yrs', 0], ['Junior Data Analyst (Excel, SQL)', 'Kolkata', 'Fresher', 1], ['Data Analyst – Power BI', 'Remote', '2–5 yrs', 4]],
    excel: [['Power BI Developer', 'Kolkata', '2–4 yrs', 1], ['Advanced Excel Executive', 'Kolkata', '0–2 yrs', 2], ['Reporting Analyst (Power BI)', 'Bengaluru', '3–6 yrs', 3]],
    sql: [['SQL Developer', 'Kolkata', '2–4 yrs', 0], ['Database Administrator (MS SQL)', 'Kolkata', '4–7 yrs', 5]],
    sap: [['SAP FICO Consultant', 'Kolkata', '3–6 yrs', 1], ['SAP MM End User', 'Kolkata', '1–3 yrs', 2], ['SAP SD Consultant', 'Pune', '4–8 yrs', 6]],
    ai: [['Generative AI Engineer', 'Remote', '2–5 yrs', 1], ['AI Prompt & Automation Specialist', 'Kolkata', '1–3 yrs', 3]],
    gsheets: [['Google Apps Script Developer', 'Remote', '1–3 yrs', 2], ['Google Sheets Automation Executive', 'Kolkata', 'Fresher', 4]],
    it: [['Business Analyst', 'Kolkata', '2–5 yrs', 0], ['Data Engineer', 'Kolkata', '3–6 yrs', 2]]
  };
  var sample = function (cat) { return (SAMPLE[cat] || []).map(function (r) { return { title: r[0], company: 'Sample Company', location: r[1], exp: r[2], posted: new Date(Date.now() - r[3] * 864e5).toISOString().slice(0, 10), link: '', src: 'Sample' }; }); };

  function build() {
    var host = document.getElementById('jobsAll'), sec = host && host.closest('section');
    if (!sec || document.getElementById('livejobs')) return;
    var css = document.createElement('style');
    css.textContent =
      '#livejobs{padding:72px 0;background:linear-gradient(180deg,#F4F8FE,#fff)}' +
      '#livejobs .lj-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px}' +
      '#livejobs .lj-eye{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:99px;background:#E6F6EC;color:#147A3C;font:800 .76rem/1 Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase}' +
      '#livejobs .lj-eye i{width:8px;height:8px;border-radius:50%;background:#22C55E;animation:ljp 1.6s infinite}@keyframes ljp{0%{box-shadow:0 0 0 0 rgba(34,197,94,.6)}70%{box-shadow:0 0 0 9px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}' +
      '#livejobs h2{margin:14px 0 0;font:800 clamp(1.8rem,3.4vw,2.6rem)/1.1 "Plus Jakarta Sans",Inter,sans-serif;color:#0E1A2B;letter-spacing:-.02em}' +
      '#livejobs .lj-lead{margin:10px 0 0;color:#4A5B73;max-width:640px;line-height:1.6}' +
      '#livejobs .lj-loc{display:inline-flex;padding:4px;border-radius:14px;background:#fff;border:1px solid #DCE5F1}' +
      '#livejobs .lj-loc button{border:0;background:none;padding:10px 16px;border-radius:10px;font:700 .9rem/1 Inter,sans-serif;color:#4A5B73;cursor:pointer}' +
      '#livejobs .lj-loc button[aria-pressed=true]{background:#0E1A2B;color:#fff}' +
      '#livejobs .lj-cats{display:flex;flex-wrap:wrap;gap:8px;margin:26px 0 0}#livejobs .lj-cats::-webkit-scrollbar{display:none}' +
      '#livejobs .lj-cats button{flex:none;border:1px solid #DCE5F1;background:#fff;padding:10px 16px;border-radius:99px;font:700 .88rem/1 Inter,sans-serif;color:#0E1A2B;cursor:pointer;white-space:nowrap}' +
      '#livejobs .lj-cats button[aria-pressed=true]{background:linear-gradient(100deg,#2A6EB5,#7B61FF);border-color:transparent;color:#fff}' +
      '#livejobs .lj-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:18px 0 0;color:#4A5B73;font-size:.9rem}' +
      '#livejobs .lj-bar input{flex:1 1 260px;max-width:380px;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #DCE5F1;font:500 .95rem Inter,sans-serif}' +
      '#livejobs .lj-note{margin:16px 0 0;padding:12px 16px;border-radius:12px;background:#FFF6DD;border:1px solid #F5D98A;color:#6B5200;font-size:.9rem}' +
      '#livejobs .lj-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;margin:18px 0 0}' +
      '#livejobs .lj-c{display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:18px;background:#fff;border:1px solid #E3EAF4;box-shadow:0 14px 30px -24px rgba(14,26,43,.45);transition:transform .2s,box-shadow .2s}' +
      '#livejobs .lj-c:hover{transform:translateY(-3px);box-shadow:0 22px 40px -26px rgba(14,26,43,.55)}' +
      '#livejobs .lj-t{font:800 1.02rem/1.3 "Plus Jakarta Sans",Inter,sans-serif;color:#0E1A2B}' +
      '#livejobs .lj-co{font-weight:600;color:#2A6EB5;font-size:.92rem}' +
      '#livejobs .lj-m{display:flex;flex-wrap:wrap;gap:6px}#livejobs .lj-m span{padding:5px 9px;border-radius:8px;background:#F1F5FB;color:#33445C;font-size:.8rem;font-weight:600}' +
      '#livejobs .lj-f{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:6px}' +
      '#livejobs .lj-f small{color:#7A889C;font-size:.78rem}' +
      '#livejobs .lj-f a,#livejobs .lj-f b{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:11px;background:#0E1A2B;color:#fff;font:700 .88rem/1 Inter,sans-serif;text-decoration:none}' +
      '#livejobs .lj-f b{background:#C9D3E0}' +
      '#livejobs .lj-up{margin:24px 0 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:18px 22px;border-radius:18px;background:#0E1A2B;color:#fff}' +
      '#livejobs .lj-up a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:12px;background:#FFC23C;color:#0B1630;font:800 .92rem/1 Inter,sans-serif;text-decoration:none}' +
      '#livejobs .lj-empty{padding:28px;text-align:center;color:#4A5B73}' +
      '#livejobs .lj-empty b{display:block;color:#0E1A2B;font:800 1.08rem/1.35 "Plus Jakarta Sans",Inter,sans-serif;margin-bottom:6px}' +
      '#livejobs .lj-pt{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:16px}' +
      '#livejobs .lj-pt a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:12px;background:#0E1A2B;color:#fff;font:700 .9rem/1 Inter,sans-serif;text-decoration:none}' +
      '#livejobs .lj-pt a:hover{background:#2A6EB5}' +
      '#livejobs .lj-more{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:16px 0 0;color:#4A5B73;font-size:.9rem}' +
      '#livejobs .lj-more a{color:#2A6EB5;font-weight:700;text-decoration:none}#livejobs .lj-more a:hover{text-decoration:underline}' +
      '@media(max-width:620px){#livejobs{padding:52px 0}#livejobs .lj-cats{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}#livejobs .lj-grid{grid-template-columns:1fr}#livejobs .lj-loc{width:100%}#livejobs .lj-loc button{flex:1}}';
    document.head.appendChild(css);
    var s = document.createElement('section');
    s.id = 'livejobs';
    s.innerHTML = '<div class="wrap">' +
      '<div class="lj-head"><div><span class="lj-eye"><i></i>Live job alerts</span><h2>Latest MIS, Data &amp; IT jobs</h2>' +
      '<p class="lj-lead">Fresh openings from leading job portals, gathered in one place and updated every few hours. Pick a skill, then apply directly on the employer\'s listing.</p></div>' +
      '<div class="lj-loc" role="group" aria-label="Location"><button type="button" data-loc="kolkata" aria-pressed="true">Kolkata</button><button type="button" data-loc="india" aria-pressed="false">All India</button></div></div>' +
      '<div class="lj-cats" role="group" aria-label="Job category">' + CATS.map(function (c, i) { return '<button type="button" data-cat="' + c[0] + '" aria-pressed="' + (i === 0) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="lj-bar"><input type="search" placeholder="Filter by title, company or place" aria-label="Filter jobs"><span class="lj-count"></span></div>' +
      '<div class="lj-msg"></div><div class="lj-grid" aria-live="polite"></div><div class="lj-more"></div>' +
      '<div class="lj-up"><span><b>Want to qualify for these roles?</b> Learn the exact skills employers ask for, with MARS.</span><a class="lj-course" href="courses.html">See MARS courses →</a></div>' +
      '</div>';
    sec.after(s);

    var cat = 'mis', loc = 'kolkata', all = [], grid = s.querySelector('.lj-grid'), msg = s.querySelector('.lj-msg'), cnt = s.querySelector('.lj-count'), q = s.querySelector('.lj-bar input'), more = s.querySelector('.lj-more'), memo = {};
    function draw() {
      var f = q.value.trim().toLowerCase(), where = loc === 'kolkata' ? 'Kolkata' : 'India', skill = CATS.filter(function (x) { return x[0] === cat; })[0][1];
      var list = all.filter(function (j) { return !f || (j.title + ' ' + j.company + ' ' + j.location).toLowerCase().indexOf(f) >= 0; });
      var pt = portals(cat, loc).map(function (p) { return '<a href="' + esc(p[1]) + '" target="_blank" rel="noopener nofollow">' + esc(p[0]) + ' →</a>'; }).join('');
      cnt.textContent = list.length ? list.length + ' opening' + (list.length > 1 ? 's' : '') : '';
      more.innerHTML = list.length ? '<span>More ' + esc(skill) + ' jobs in ' + where + ':</span>' + pt.replace(/ →/g, '') : '';
      if (!list.length) { grid.innerHTML = '<div class="lj-empty" style="grid-column:1/-1"><b>' + (f ? 'No openings match “' + esc(q.value.trim()) + '”.' : 'New ' + esc(skill) + ' openings are on their way.') + '</b>' +
        'See today\'s ' + esc(skill) + ' jobs in ' + where + ' on the leading job sites:<div class="lj-pt">' + pt + '</div></div>'; return; }
      grid.innerHTML = list.length ? list.map(function (j) {
        var m = [j.location && '📍 ' + esc(j.location), j.exp && '💼 ' + esc(j.exp), j.salary && '₹ ' + esc(String(j.salary).replace(/^₹\s*/, ''))].filter(Boolean).map(function (x) { return '<span>' + x + '</span>'; }).join('');
        return '<article class="lj-c"><div class="lj-t">' + esc(j.title) + '</div><div class="lj-co">' + esc(j.company || 'Company not disclosed') + '</div><div class="lj-m">' + m + '</div>' +
          '<div class="lj-f"><small>' + esc(ago(j.posted)) + (j.src ? ' · via ' + esc(j.src) : '') + '</small>' +
          (j.link ? '<a href="' + esc(j.link) + '" target="_blank" rel="noopener nofollow">Apply →</a>' : '<b>Apply</b>') + '</div></article>';
      }).join('') : '<div class="lj-empty">No openings in this category right now. Try All India or another skill.</div>';
    }
    function load() {
      var k = cat + '|' + loc, c = CATS.filter(function (x) { return x[0] === cat; })[0];
      s.querySelector('.lj-course').href = 'courses.html?q=' + encodeURIComponent(c[2]);
      s.querySelector('.lj-course').textContent = 'Learn ' + c[2] + ' at MARS →';
      grid.innerHTML = '<div class="lj-empty">Fetching the latest openings…</div>'; msg.innerHTML = ''; cnt.textContent = ''; more.innerHTML = '';
      var done = function (d) {
        memo[k] = d;
        if (d.sample && !PV) { s.hidden = true; return; }   // no job-site keys yet: visitors never see sample cards
        s.hidden = false;
        if (d.sample) { all = sample(cat).filter(function (j) { return loc === 'india' || /kolkata|howrah/i.test(j.location); }); if (!all.length) all = sample(cat);
          msg.innerHTML = '<p class="lj-note"><b>Preview with sample cards.</b> Real openings appear here automatically once the Adzuna, Jooble and Careerjet keys are added.</p>'; }
        else all = d.jobs || [];
        draw();
      };
      if (memo[k]) return done(memo[k]);
      fetch('/api/jobs?cat=' + cat + '&loc=' + loc).then(function (r) { return r.json(); }).then(done).catch(function () { done({ sample: true }); });
    }
    s.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-cat],button[data-loc]'); if (!b) return;
      var grp = b.parentNode.querySelectorAll('button'); grp.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      if (b.dataset.cat) cat = b.dataset.cat; else loc = b.dataset.loc;
      load();
    });
    q.addEventListener('input', draw);
    load();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
