/* Speed: sheet data from the website's cached copy (/api/sheet) instead of waiting 2-3 s for the Apps Script, lighter background
   photos, shorter intro. Preview: ?preview=fast (kept while browsing, ?preview=off turns it off) or the page /fast-preview;
   FAST_LIVE = true turns it on for everyone. */
const FAST_LIVE = true;   /* live 14 Dec 2026 */
const FAST = (() => { let on = FAST_LIVE || 'fast' in document.body.dataset; const q = location.search;
  try { if (/[?&]preview=fast\b/.test(q)) sessionStorage.setItem('mars_pv_fast', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_fast'); if (sessionStorage.getItem('mars_pv_fast') === '1') on = true; }
  catch (e) { if (/[?&]preview=fast\b/.test(q)) on = true; }
  return on; })();
/* read-only sheet answers: the cached copy first (fast), the Apps Script itself if that fails */
const sheetGet = (action, opt) => FAST
  ? fetch('/api/sheet?action=' + action).then(r => r.ok ? r : Promise.reject(r.status)).catch(() => fetch(SITE.api + '?action=' + action, opt))
  : fetch(SITE.api + '?action=' + action, opt);
/* "Job-oriented, industry-aligned courses" message: homepage hero badge, trust banner (every page), Courses page header and
   every course window. Preview: ?preview=jobready (kept while browsing, ?preview=off turns it off); JOBREADY_LIVE = true shows it to everyone. */
const JOBREADY_LIVE = true;   /* live 14 Dec 2026 */
const JOBREADY = (() => { let on = JOBREADY_LIVE; const q = location.search;
  try { if (/[?&]preview=jobready\b/.test(q)) sessionStorage.setItem('mars_pv_jobready', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_jobready'); if (sessionStorage.getItem('mars_pv_jobready') === '1') on = true; }
  catch (e) { if (/[?&]preview=jobready\b/.test(q)) on = true; }
  return on; })();
const JR_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M8.5 13.5l2.3 2.3 4.7-4.8"/></svg>';
/* Search-friendly course pages, SEO plan phase 1 (worker.js builds /course/<name>): related-course links in the course window
   (live 15 Dec 2026; the four analytics courses' new descriptions are in the Courses sheet). Preview: ?preview=seo (a mars_pv_seo cookie keeps it while browsing, so course pages show it too;
   ?preview=off turns it off); SEO_LIVE = true shows it to everyone (worker.js has its own SEO_LIVE). */
const SEO_LIVE = true;   /* live 15 Dec 2026 */
const SEO = (() => { let on = SEO_LIVE; const q = location.search;
  try { if (/[?&]preview=seo\b/.test(q)) document.cookie = 'mars_pv_seo=1; path=/; SameSite=Lax'; if (/[?&]preview=off\b/.test(q)) document.cookie = 'mars_pv_seo=; path=/; max-age=0; SameSite=Lax';
    if (!/[?&]preview=off\b/.test(q) && /(?:^|;\s*)mars_pv_seo=1(?:;|$)/.test(document.cookie)) on = true; }
  catch (e) { if (/[?&]preview=seo\b/.test(q)) on = true; }
  return on; })();
/* the offer line on the Courses page is put in by worker.js: preview ?preview=obar, kept while browsing by a cookie (?preview=off ends it) */
try { if (/[?&]preview=page2\b/.test(location.search)) document.cookie = 'mars_pv_page2=1; path=/; SameSite=Lax'; if (/[?&]preview=off\b/.test(location.search)) document.cookie = 'mars_pv_page2=; path=/; max-age=0; SameSite=Lax'; } catch (e) {}   // full course pages (worker.js, phase 2)
try { if (/[?&]preview=obar\b/.test(location.search)) document.cookie = 'mars_pv_obar=1; path=/; SameSite=Lax'; if (/[?&]preview=off\b/.test(location.search)) document.cookie = 'mars_pv_obar=; path=/; max-age=0; SameSite=Lax'; } catch (e) {}
const SEO_RELATED = {   // same list as worker.js
  'data analytics': ['Business Analytics', 'Data Analytics with AI', 'Advanced Excel', 'SQL', 'Power BI', 'Python with AI'],
  'business analytics': ['Data Analytics', 'Business Analytics with Gen AI', 'Power BI', 'SQL', 'Machine Learning (ML)'],
  'data analytics with ai': ['Data Analytics', 'Business Analytics with Gen AI', 'Gen AI (ChatGPT, Gemini & Copilot)'],
  'business analytics with gen ai': ['Business Analytics', 'Data Analytics with AI', 'Machine Learning (ML)'],
  'advanced excel': ['Data Analytics', 'Business Analytics', 'Power BI', 'VBA/Macros'],
  'sql': ['Data Analytics', 'Business Analytics', 'Power BI'],
  'power bi': ['Data Analytics', 'Business Analytics', 'Advanced Excel', 'SQL'],
  'python with ai': ['Data Analytics', 'Business Analytics', 'Machine Learning (ML)'],
  'machine learning ml': ['Business Analytics', 'Python with AI'],
  'sap fico': ['SAP FICO with MM and SD Integration', 'SAP MM (User Level)', 'SAP SD (User Level)', 'SAP Business One'],
  'sap fico with mm and sd integration': ['SAP FICO', 'SAP MM (Consultant Level)', 'SAP SD (Consultant Level)'],
  'sap mm user level': ['SAP MM (Consultant Level)', 'SAP PP (User Level)', 'SAP SD (User Level)', 'SAP FICO'],
  'sap mm consultant level': ['SAP MM (User Level)', 'SAP PP (Consultant Level)', 'SAP FICO with MM and SD Integration', 'SAP SD (Consultant Level)'],
  'sap sd user level': ['SAP SD (Consultant Level)', 'SAP FICO', 'SAP MM (User Level)', 'SAP FICO with MM and SD Integration'],
  'sap sd consultant level': ['SAP SD (User Level)', 'SAP FICO with MM and SD Integration', 'SAP MM (Consultant Level)'],
  'sap pp user level': ['SAP PP (Consultant Level)', 'SAP MM (User Level)', 'SAP SD (User Level)', 'SAP FICO'],
  'sap pp consultant level': ['SAP PP (User Level)', 'SAP MM (Consultant Level)', 'SAP SD (Consultant Level)', 'SAP FICO with MM and SD Integration']
};
/* Fee Refund & Cancellation Policy (/refund-policy): link in every footer and in the course window. Preview: ?preview=refund */
const REFUND_LIVE = true;   /* live 13 Dec 2026 */
const REFUND_LINK = (() => { let on = REFUND_LIVE; const q = location.search;
  try { if (/[?&]preview=refund\b/.test(q)) sessionStorage.setItem('mars_pv_refund', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_refund'); if (sessionStorage.getItem('mars_pv_refund') === '1') on = true; }
  catch (e) { if (/[?&]preview=refund\b/.test(q)) on = true; }
  return on || document.body && document.body.dataset.page === 'refund'; })();
const PV_DEMOS = true; /* several demos per course + every demo on the home page (was preview-only: ?preview=demos) */
/* Microsoft Dynamics 365 Business Central: photo cover + "D365" tile. Preview: ?preview=d365 (kept while browsing, ?preview=off turns it off);
   D365_LIVE = true shows it to everyone. */
const D365_LIVE = true;
const D365 = (() => { let on = D365_LIVE; const q = location.search;
  try { if (/[?&]preview=d365\b/.test(q)) sessionStorage.setItem('mars_pv_d365', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_d365'); if (sessionStorage.getItem('mars_pv_d365') === '1') on = true; }
  catch (e) { if (/[?&]preview=d365\b/.test(q)) on = true; }
  return on; })();
/* Dynamics 365 Business Central: second line in the mouse-over panel, "Finance · Sales · Purchase · Inventory · GST".
   Preview: ?preview=d365hover (kept while browsing, ?preview=off turns it off); D365HV_LIVE = true shows it to everyone. */
const D365HV_LIVE = true;
const D365HV = (() => { let on = D365HV_LIVE; const q = location.search;
  try { if (/[?&]preview=d365hover\b/.test(q)) sessionStorage.setItem('mars_pv_d365hv', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_d365hv'); if (sessionStorage.getItem('mars_pv_d365hv') === '1') on = true; }
  catch (e) { if (/[?&]preview=d365hover\b/.test(q)) on = true; }
  return on; })();
/* Office courses with Outlook (Complete MS Office, MS Office Mastery with Gen AI): W·P·X·O tile; modules for MS Office Mastery with Gen AI;
   hover description for MS Office Mastery with Gen AI and SAP FICO with MM and SD Integration.
   Preview: ?preview=office4 (kept while browsing, ?preview=off turns it off); OFX_LIVE = true shows it to everyone. */
const OFX_LIVE = true;
const OFX = (() => { let on = OFX_LIVE; const q = location.search;
  try { if (/[?&]preview=office4\b/.test(q)) sessionStorage.setItem('mars_pv_office4', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_office4'); if (sessionStorage.getItem('mars_pv_office4') === '1') on = true; }
  catch (e) { if (/[?&]preview=office4\b/.test(q)) on = true; }
  return on; })();
const OFX_OUTLOOK = t => /complete ms office|ms office mastery/i.test(String(t || ''));   // these two Office courses include Outlook
const OFX_SUB = { 'ms office mastery with gen ai': 'Excel \u00B7 PowerPoint \u00B7 Word \u00B7 Outlook \u00B7 Gen AI',
  'sap fico with mm and sd integration': 'GL \u00B7 AP \u00B7 AR \u00B7 Assets \u00B7 Controlling \u00B7 MM & SD', 'sap fico with mm and sd integrartion': 'GL \u00B7 AP \u00B7 AR \u00B7 Assets \u00B7 Controlling \u00B7 MM & SD' };
const subFor = t => D365HV && /dynamics 365 business central/i.test(String(t || '')) ? 'Finance \u00B7 Sales \u00B7 Purchase \u00B7 Inventory \u00B7 GST'
  : OFX ? (OFX_SUB[String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()] || '') : '';
if (OFX) document.head.insertAdjacentHTML('beforeend', '<style>.cv .tile.ctile.xw{width:auto;min-width:52px;padding:0 10px;font-size:.78rem;letter-spacing:-.01em}</style>');
if (D365HV) document.head.insertAdjacentHTML('beforeend', '<style>.cc4 .hovmsg .hm-sub{font-size:.8rem;font-weight:700;line-height:1.35;letter-spacing:.01em;color:var(--gold);white-space:nowrap;max-width:none}@media (hover:none){.cc4 .hovmsg .hm-sub{display:none}}</style>');
/* MARS Training & Solution – website script */

/* Blogs page (blog.html) as the 3rd item under About ▾ (preview: ?preview=blogs, kept while browsing, ?preview=off turns it off;
   BLOGS_LIVE = true shows the menu link to everyone). Runs before the menu highlighting below. */
const BLOGS_LIVE = true;

/* Services ▾ (Services · Downloads). Preview: ?preview=downloads (kept while browsing, ?preview=off turns it off);
   DOWNLOADS_LIVE = true shows it to everyone. Pages that already have the drop-down are left as they are. */
const DOWNLOADS_LIVE = true;
(function servicesMenu() {
  let on = DOWNLOADS_LIVE; const q = location.search;
  try { if (/[?&]preview=downloads\b/.test(q)) sessionStorage.setItem('mars_pv_downloads', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_downloads'); if (sessionStorage.getItem('mars_pv_downloads') === '1') on = true; }
  catch (e) { if (/[?&]preview=downloads\b/.test(q)) on = true; }
  if (!on) return;
  const a = [...document.querySelectorAll('#nav > a')].find(x => /#services$/.test(x.getAttribute('href') || '') && x.textContent.trim() === 'Services');
  if (!a) return;
  const dd = document.createElement('div'); dd.className = 'dd';
  dd.innerHTML = '<button type="button" class="ddb" aria-expanded="false" aria-haspopup="true">Services<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>' +
    '<div class="ddm"><a href="' + a.getAttribute('href') + '"><span>Services<small>Automation, add-ins and migration</small></span></a><a href="downloads.html"><span>Downloads<small>Cheat sheets and practice files</small></span></a></div>';
  a.replaceWith(dd);
})();
(function blogsMenu() {
  let on = BLOGS_LIVE; const q = location.search;
  try { if (/[?&]preview=blogs\b/.test(q)) sessionStorage.setItem('mars_pv_blogs', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_blogs'); if (sessionStorage.getItem('mars_pv_blogs') === '1') on = true; }
  catch (e) { if (/[?&]preview=blogs\b/.test(q)) on = true; }
  if (!on) return;
  document.querySelectorAll('.dd .ddm').forEach(m => {
    if (m.querySelector('a[href$="blog.html"]') || m.querySelector('a[href$="downloads.html"]')) return;
    const a = document.createElement('a'); a.href = 'blog.html'; a.innerHTML = '<span>Blogs<small>Tips, guides and news</small></span>'; m.appendChild(a);
  });
})();

/* Online exam page (exam.html): "Exam" under Services ▾ (below Downloads), plus the footer Learn column and the home page
 * "Exam & certificate" step. EXAM_LIVE = true shows it to everyone (false: only with ?preview=exam). */
const EXAM_LIVE = true;
(function examLinks() {
  let on = EXAM_LIVE; const q = location.search;
  try { if (/[?&]preview=exam\b/.test(q)) sessionStorage.setItem('mars_pv_examlink', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_examlink'); if (sessionStorage.getItem('mars_pv_examlink') === '1') on = true; }
  catch (e) { if (/[?&]preview=exam\b/.test(q)) on = true; }
  if (!on) return;
  document.querySelectorAll('.dd .ddm a[href$="downloads.html"]').forEach(d => { if (!d.parentElement.querySelector('a[href$="exam.html"]')) d.insertAdjacentHTML('afterend', '<a href="exam.html"><span>Exam<small>Check eligibility, take the exam, get your certificate</small></span></a>'); });
  document.querySelectorAll('footer a[href="certificate.html"]').forEach(a => a.insertAdjacentHTML('beforebegin', '<a href="exam.html">Online exam</a>'));
  document.querySelectorAll('a.steplink[href="certificate.html"]').forEach(a => a.insertAdjacentHTML('beforebegin', '<a class="steplink" href="exam.html">Take your online exam →</a><br>'));
})();

/* ===== Settings you may change ===== */
const SITE = {
  // Link to your enquiry / enroll app (hosted on Cloudflare at app.marstraining.in).
  // Leave as it is and the Enquire buttons open WhatsApp instead.
  enquiryApp: 'https://app.marstraining.in',
  whatsapp: '919870259245',
  phone: '+91 98702 59245',
  email: 'contactus@marstraining.in',
  // Apps Script web app link (the same /exec link as in the enquiry app's config.js). Trainer applications are saved to the sheet through it.
  api: 'https://script.google.com/macros/s/AKfycbyXxbiBJtACn_OVfPzgAOb0vXe2xJJZUjW0ouAekolDCbmyvLh4OVPH4QVZKEcaXm72/exec',
  // Sent with every course shared through the Share button
  website: 'https://marstraining.in',
  address: 'Ground Floor, P-74 Nani Gopal Roy Chowdhury Avenue, CIT Road, Kolkata – 700014',
  hours: ['Mon to Thu: 10:30 AM – 7:30 PM', 'Friday: On call', 'Sat & Sun: 9:30 AM – 6:30 PM'],
  phones: ['+91 98702 59245', '+91 74396 02303', '+91 70444 70064']
};

/* ===== Course catalogue (shown on courses.html and the home page) ===== */
const COURSES = [
  ["Office & Productivity", "Basics of Computer", "Computer fundamentals for beginners: Windows, files and folders, internet and email, plus basic Word and Excel.", "", "2.5 months (24 hours)"],
  ["Office & Productivity", "Basic Computers for Homemakers", "A friendly, step-by-step course for housewives and homemakers with no computer knowledge: use a computer with confidence, manage household budgets in Excel, make cards and letters in Word, and use the internet, Gmail and online services safely.", "", "3 months (24 hours)"],
  ["Data & Analytics", "Basic Excel", "Build a strong Excel foundation: worksheets, cell references, everyday formulas, sorting, filtering and formatting.", "Popular", "1.5 months (12 hours)"],
  ["Data & Analytics", "Advanced Excel", "Master advanced Excel for analysis and MIS: complex formulas, lookups, dynamic arrays, data cleaning and professional reports and dashboards.", "Popular", "2.5 months (30 hours)"],
  ["Data & Analytics", "Advanced Excel with AI", "Excel from basics to professional MIS reporting, then AI inside Excel to write formulas, analyse data and build reports faster.", "New", "4 months (38 hours)"],
  ["Data & Analytics", "Advanced Excel & Gen Ai", "A 40-hour program: Excel from the first formula to professional MIS reports, then Gen AI to write formulas, analyse data, build presentations and create error-free documents faster in Excel, PowerPoint and Word.", "", "4 months (40 hours)"],
  ["Data & Analytics", "Advanced Excel for HR Professionals", "Excel built around HR work: employee master data, attendance and leave, payroll with PF, ESI and PT, recruitment and appraisal analysis, and interactive HR dashboards, all on real data for a 250-employee company. 16 sessions of 1.5 hours.", "", "3 months (24 hours)"],
  ["ERP & Accounting", "Tally", "Accounting and GST in TallyPrime: company setup, vouchers, inventory, GST returns and financial reports.", "", "2 months (20–24 hours)"],
  ["ERP & Accounting", "Advanced Excel with Tally Prime", "Keep accurate books in Tally Prime and turn them into MIS reports in Excel: a 50-hour, job-oriented program for accounts, finance and MIS roles. About 33 classes of 1.5 hours.", "New", "5 months (50 hours)"],
  ["AI & Programming", "Gen AI (ChatGPT, Gemini & Copilot)", "A 10-hour hands-on course in five 2-hour sessions: use ChatGPT, Gemini and Copilot with Excel, PowerPoint and Word to write formulas, analyse data, build presentations and create error-free documents. No coding needed.", "", "1 month (10 hours)"],
  ["AI & Programming", "Claude AI", "A 6-hour Generative AI program in six 1-hour sessions for non-technical teams: Claude compared with ChatGPT, Gemini and Grok, structured prompt design, document and data workflows, and responsible use at work.", "", "6 days (6 hours)"],
  ["Data & Analytics", "MIS Specialist", "A 6-month MIS program: Advanced Excel, VBA automation and Power BI to build automated MIS reports and dashboards.", "", "6 months (60–70 hours)"],
  ["Data & Analytics", "Advanced MIS Specialist", "A complete MIS career program in four modules: Advanced Excel, Power BI, Excel VBA and SQL. Build automated MIS reports and interactive dashboards, and pull data straight from databases.", "", "8 months (96 hours)"],
  ["Data & Analytics", "Advanced MIS Specialist with Gen AI", "A complete MIS career program in five parts: Advanced Excel, Power BI, Excel VBA, SQL with AI and Gen AI with MS Office. Build automated MIS reports and dashboards, pull data from databases, and use AI to work faster in Excel, PowerPoint and Word.", "New", "9 months (106 hours)"],
  ["Data & Analytics", "MIS Specialist with Gen AI", "The MIS Specialist program with Generative AI: Excel, VBA and Power BI reports built faster with AI tools (7 months).", "", "7 months (60–80 hours)"],
  ["Data & Analytics", "MIS Reporting & Dashboards", "Build professional MIS reports and interactive dashboards with Advanced Excel and Power BI, the two tools every MIS role uses.", "", "4.5 months (52 hours)"],
  ["Automation & Google", "VBA/Macros", "Automate Excel with VBA: macros, procedures, loops, user forms, ribbon tabs and your own add-ins.", "", "2.5 months (24 hours)"],
  ["Automation & Google", "Google Sheet", "Google Sheets from basics to advanced: formulas, lookups, QUERY, pivot tables, charts and collaboration.", "", "2.5 months (20–25 hours)"],
  ["Automation & Google", "Google sheet with Google Form", "Collect data with Google Forms and analyse it in Google Sheets with formulas, pivots and automated reports.", "", "3.5 months (32–36 hours)"],
  ["Automation & Google", "Google Sheets with App script (AUTOMATION)", "A job-oriented program on Google Sheets, Forms, Apps Script, web apps and Looker Studio, ending with an end-to-end business automation project.", "New", "4 months (45–50 hours)"],
  ["Automation & Google", "Google sheets With Looker Studio", "Google Sheets from basic to advanced, connected to Looker Studio for live, shareable dashboards.", "", "3.5 months (30–40 hours)"],
  ["Data & Analytics", "Power Query", "Import, clean, combine and automate data in Excel Power Query, the first half of the Power Query & Power Pivot course.", "", "1 month (10 hours)"],
  ["Data & Analytics", "Power Pivot", "Build data models, write DAX and create interactive dashboards with Excel Power Pivot, the second half of the Power Query & Power Pivot course.", "", "1 month (10 hours)"],
  ["Data & Analytics", "Power BI", "Turn raw data into interactive dashboards with Power BI Desktop and Service: Power Query, data modelling, DAX and sharing.", "", "2.5 months (22 hours)"],
  ["Data & Analytics", "Tableau", "Visual analytics in Tableau Desktop: connect data, build charts, maps and calculations, and design interactive dashboards.", "", "2.5 months (24 hours)"],
  ["Automation & Google", "MS Power Apps", "Build business apps on the Microsoft Power Platform with Power Apps, SharePoint, Dataverse and Power Automate.", "", "2 months (20–24 hours)"],
  ["Automation & Google", "MS PowerAutomate", "Automate everyday work across Microsoft 365 with Power Automate cloud flows, approvals and Excel/Outlook/Forms automation.", "", "2 months (20–24 hours)"],
  ["Office & Productivity", "MS Access", "Design and use Access databases: tables, relationships, queries, forms, reports and basic automation.", "", "2.5 months (22 hours)"],
  ["Data & Analytics", "SQL", "Microsoft SQL Server from basics to advanced analytics, with Python integration and AI-assisted query writing.", "", "2.5 months (20 hours)"],
  ["Office & Productivity", "MS Word", "Work with Microsoft Word professionally: advanced formatting, styles, tables, long documents, templates and mail merge.", "", "1.5 months (12 hours)"],
  ["Office & Productivity", "MS PowerPoint", "Create impactful, professional presentations with templates, SmartArt, charts, multimedia and animation.", "", "1.5 months (14 hours)"],
  ["Office & Productivity", "MS Outlook", "Manage email, calendar, contacts and tasks efficiently in Microsoft Outlook.", "", "1.5 months (12 hours)"],
  ["Office & Productivity", "MS Teams with Forms", "A practical 5-hour program in five 1-hour sessions: organise teamwork in Teams channels, chat and co-author files, run effective meetings, manage tasks with Planner and workflows, and create surveys, quizzes and polls with Microsoft Forms.", "", "2 weeks (5 hours)"],
  ["Office & Productivity", "MS Office", "A 57.5-hour MS Office program for professionals: Excel from basic to advanced, then PowerPoint and Word, taught in 1.5-hour sessions with a final 2-hour doubt-clearing session.", "", "5 months (57.5 hours)"],
  ["Office & Productivity", "Complete MS Office", "A 6-month program covering the complete Microsoft Office suite: Excel from basic to advanced, PowerPoint, Word and Outlook, in 46 practical sessions of 1.5 hours.", "New", "6 months (69 hours)"],
  ["Office & Productivity", "MS Office with Gen AI", "A 6-month program: Excel from basic to advanced, PowerPoint and Word, then Gen AI to write formulas, analyse data, build presentations and create error-free documents faster. 1.5-hour Office sessions and 2-hour Gen AI sessions.", "New", "6 months (67.5 hours)"],
  ["Office & Productivity", "MS Project (MSP)", "Plan, schedule, track and report projects in Microsoft Project, from first plan to progress reports.", "", "2 days (16 hours)"],
  ["Office & Productivity", "MS Visio", "Create professional diagrams in Microsoft Visio: flowcharts, swimlane SOPs, org charts built from Excel, network and floor plans, and process maps linked to live data.", "", "2 months (18 hours)"],
  ["Office & Productivity", "Libre Office (Calc-Excel)", "Advanced spreadsheets in LibreOffice Calc: formulas, lookups, data cleaning, pivot tables and professional reports.", "", "2.5 months (24 hours)"],
  ["Office & Productivity", "Libre Office (Writer-Word)", "Create professional documents in LibreOffice Writer: styles, tables, long documents, templates and mail merge.", "", "1.5 months (12 hours)"],
  ["Office & Productivity", "Libre Office (Presentation-PPT)", "Build professional presentations in LibreOffice Impress with masters, charts, multimedia and animations.", "", "1.5 months (14 hours)"],
  ["Office & Productivity", "Open Office (Calc-Excel)", "Advanced spreadsheets in OpenOffice Calc: formulas, lookups, data cleaning, pivot tables and professional reports.", "", "2.5 months (24 hours)"],
  ["Office & Productivity", "Open Office (Writer-Word)", "Create professional documents in OpenOffice Writer: styles, tables, long documents, templates and mail merge.", "", "1.5 months (12 hours)"],
  ["Office & Productivity", "Open Office (Presentation-PPT)", "Build professional presentations in OpenOffice Impress with masters, charts, multimedia and animations.", "", "1.5 months (14 hours)"],
  ["Data & Analytics", "Data Analytics", "A 10-month career program covering Advanced Excel, VBA, Power BI, SQL, statistics and Python for data analysis, with projects.", "", "10 months (112 hours)"],
  ["Data & Analytics", "Data Analytics with AI", "The Data Analytics career program with AI tools added: Excel, VBA, Power BI, SQL and Python, plus AI for faster analysis and reporting (12 months).", "", "12 months (120 hours)"],
  ["Data & Analytics", "Business Analytics", "A 12-month program: Excel, VBA, Power BI, SQL, Python, statistics and machine learning applied to business decisions.", "", "12 months (145–160 hours)"],
  ["Data & Analytics", "Business Analytics with Gen AI", "Business Analytics with Generative AI: Excel, Power BI, SQL, Python and machine learning, supported by AI tools for faster insight.", "", "12 months (150–160 hours)"],
  ["AI & Programming", "Machine Learning (ML)", "Machine learning with Python: the maths, key algorithms and the full lifecycle to train, evaluate and use models.", "", "2.5 months (20 hours)"],
  ["ERP & Accounting", "SAP FICO", "SAP Financial Accounting and Controlling in S/4HANA/ECC: configuration, transactions and management reporting.", "", "3 months (30 hours)"],
  ["ERP & Accounting", "SAP Business One", "SAP Business One ERP for small and mid-size companies: sales, purchasing, inventory, finance and production. Practice software provided.", "", "2 months (20–22 hours)"],
  ["ERP & Accounting", "SAP MM (User Level)", "SAP S/4HANA Materials Management for end users: master data, the full procurement cycle and inventory.", "", "2 months (30 hours)"],
  ["ERP & Accounting", "SAP MM (Consultant Level)", "SAP MM consultant training: configuration of enterprise structure, procure-to-pay, inventory, pricing and S/4HANA specifics.", "", "4 months (60 hours)"],
  ["ERP & Accounting", "SAP SD (User Level)", "SAP S/4HANA Sales & Distribution for end users: the complete order-to-cash process.", "", "2 months (18–20 hours)"],
  ["ERP & Accounting", "SAP SD (Consultant Level)", "SAP SD consultant training: O2C configuration, pricing, shipping, billing and integration with MM and FI.", "", "3.5 months"],
  ["ERP & Accounting", "SAP PP (User Level)", "SAP S/4HANA Production Planning for end users: BOMs, routings, MRP and production orders, from forecast to finished goods.", "New", "2 months (24 hours)"],
  ["ERP & Accounting", "SAP PP (Consultant Level)", "SAP PP consultant training: S/4HANA configuration, MRP, production orders, capacity planning and integration with MM, SD, QM and FI/CO.", "New", "4 months (54 hours)"],
  ["ERP & Accounting", "NetSuite", "Oracle NetSuite cloud ERP: accounting, order-to-cash, procure-to-pay, inventory, CRM, reporting and dashboards.", "", "3 months (50 hours)"],
  ["AI & Programming", "AI-Powered Office & Data Skills", "One practical course for everyone: use AI tools with clear prompts, build strong Excel skills and dashboards, and automate routine work with Google Forms, Sheets and Power Automate. No coding needed.", "New", "2.5 months (24 hours)"],
  ["AI & Programming", "Python with AI", "Python for data analytics: programming basics, NumPy, Pandas, visualisation and statistics, with AI tools to code faster.", "", "3 months (26 hours)"],
  ["AI & Programming", "Web App Development (Full Stack)", "Build and deploy web applications end to end: HTML, CSS and JavaScript front end, back end, database and hosting.", "", "2 months (20–24 hours)"],
  ["AI & Programming", "C Programming", "Learn C from your first program to pointers, dynamic memory, structures and files, with lab practice in every class and a capstone project. The foundation for C++, Java and placements.", "New", "2 months (35 hours)"],
  ["AI & Programming", "C++ Programming", "Object-oriented programming in C++ the way the industry uses it: classes, inheritance, polymorphism, templates, the STL and modern C++ (C++11 to C++20), ending with a complete OOP project.", "New", "2 months (35 hours)"],
  ["Career Skills", "Career Communication & Interview Skills Program", "A 4-month program to build spoken English, confidence and interview skills for the workplace.", "", "3 months (36–40 hours)"],
].map(([cat, title, desc, badge, dur]) => ({ cat, title, desc, badge, dur }));
// show the cards straight away in the order last read from the sheet (no jump when the sheet's order arrives)
try { const o = JSON.parse(localStorage.getItem('mars_order') || 'null'), k = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (o) COURSES.sort((x, y) => (o[k(x.title)] ?? 1e9) - (o[k(y.title)] ?? 1e9)); } catch (e) {}

/* Programs made of several modules: shown as chips on the course card and in a "Modules" window */
const MOD_INFO = {
  'Advanced Excel': ['XL', '#16A34A', 'Formulas, lookups, pivot tables, dashboards and MIS reports'],
  'Excel VBA': ['VBA', '#0F766E', 'Macros, loops, user forms and one-click report automation'],
  'Power BI': ['BI', '#CA8A04', 'Power Query, data modelling, DAX and interactive dashboards'],
  'SQL': ['SQL', '#2563EB', 'Queries, joins, aggregations and analysis in SQL Server'],
  'Python': ['PY', '#4F46E5', 'Python, NumPy, Pandas and data visualisation'],
  'Machine Learning': ['ML', '#9333EA', 'Statistics, key algorithms and building predictive models'],
  'Generative AI': ['AI', '#DB2777', 'ChatGPT, Claude and Copilot for analysis, reports and automation'],
  'MS Word': ['W', '#1D4ED8', 'Professional documents, styles, tables, templates and mail merge'],
  'MS PowerPoint': ['P', '#C2410C', 'Impactful presentations with SmartArt, charts and animation'],
  'MS Excel': ['X', '#15803D', 'Excel from basics to advanced: formulas, lookups and pivots'],
  'MS Outlook': ['O', '#0F6CBD', 'Email, calendar, contacts and tasks in Outlook'],
  'Tally Prime': ['T', '#0B7A75', 'Accounting, vouchers, inventory, GST, TDS, banking, payroll and reports']
};
const DA = ['Advanced Excel', 'Excel VBA', 'Power BI', 'SQL', 'Python'], MIS = ['Advanced Excel', 'Excel VBA', 'Power BI'];
const MODULES = {
  'data analytics': DA, 'data analytics with ai': DA.concat('Generative AI'),
  'business analytics': DA.concat('Machine Learning'), 'business analytics with gen ai': DA.concat('Machine Learning', 'Generative AI'),
  'mis specialist': MIS, 'mis specialist with gen ai': MIS.concat('Generative AI'), 'mis with gen ai': MIS.concat('Generative AI'),
  'ms office': ['MS Word', 'MS PowerPoint', 'MS Excel'],
  'ms office with gen ai': ['MS Excel', 'MS PowerPoint', 'MS Word', 'Generative AI'],
  'complete ms office': ['MS Excel', 'MS PowerPoint', 'MS Word', 'MS Outlook'],
  'advanced excel with ai': ['Advanced Excel', 'Generative AI'],
  'advanced mis specialist': ['Advanced Excel', 'Power BI', 'Excel VBA', 'SQL'], 'advanced mis specialist with gen ai': ['Advanced Excel', 'Power BI', 'Excel VBA', 'SQL', 'Generative AI'], 'mis reporting dashboards': ['Advanced Excel', 'Power BI'],
  'advanced excel gen ai': ['Advanced Excel', 'Generative AI'],
  'advanced excel with tally prime': ['Advanced Excel', 'Tally Prime']
};
if (OFX) MODULES['ms office mastery with gen ai'] = ['MS Excel', 'MS PowerPoint', 'MS Word', 'MS Outlook', 'Generative AI'];
const modulesFor = title => MODULES[normT(title)] || null;
const modChips = l => `<div class="mods">${l.map(m => { const i = MOD_INFO[m] || ['', '#334155']; return `<span style="--mc:${i[1]}">${esc(m)}</span>`; }).join('<i>+</i>')}</div>`;
function showModules(c) {
  const l = modulesFor(c.title); if (!l) return;
  let mw = $('#mw');
  if (!mw) {
    mw = document.createElement('div'); mw.className = 'mw'; mw.id = 'mw'; mw.hidden = true;
    mw.setAttribute('role', 'dialog'); mw.setAttribute('aria-modal', 'true');
    document.body.appendChild(mw);
    const close = () => { mw.hidden = true; document.body.style.overflow = ''; };
    mw.addEventListener('click', e => { if (e.target === mw || e.target.closest('.x')) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !mw.hidden) close(); });
  }
  const out = outlineFor(c.title);
  mw.setAttribute('aria-label', c.title + ' modules');
  mw.innerHTML = `<div class="card"><button type="button" class="x" aria-label="Close">×</button>
    <small>${esc(c.cat)}${c.dur ? ' · ' + esc(c.dur) : ''}</small><h3>${esc(c.title)}</h3>
    <p class="sub">${l.length} modules in one program, taught in this order</p>
    <ol>${l.map((m, k) => { const i = MOD_INFO[m] || ['•', '#334155', '']; return `<li style="--mc:${i[1]}"><b class="ic">${esc(i[0])}</b><div><span class="n">Module ${k + 1}</span><strong>${esc(m)}</strong>${i[2] ? `<em>${esc(i[2])}</em>` : ''}</div></li>`; }).join('')}</ol>
    <div class="act">${out ? `<a class="btn ghost" href="${esc(out)}" download rel="noopener">Download full outline</a>` : ''}<a class="btn" href="${esc(enquire(c.title))}" target="_blank" rel="noopener">Enquire about this program</a><a class="btn en" href="${esc(enroll(c.title))}" target="_blank" rel="noopener">Enroll now</a><a class="btn ghost" href="#" data-share="${esc(c.title)}">${SHARE_IC}Share course details</a></div></div>`;
  mw.hidden = false; document.body.style.overflow = 'hidden'; $('.x', mw).focus();
}

/* Scrolling offer line at the top of every page: running offers from the "Offers" tab (same as the app) */
function offerBar() {
  if (!/^https:\/\/script\.google\.com\//.test(SITE.api) || $('#obar')) return;
  const show = list => {
    const t = (list || []).map(o => String(o.text || '').trim()).filter(Boolean);
    if (!t.length || $('#obar')) return;
    const one = t.map(x => `<span>${esc(x)}</span>`).join('<i aria-hidden="true">✦</i>') + '<i aria-hidden="true">✦</i>';
    const bar = document.createElement('a');
    bar.className = 'obar'; bar.id = 'obar'; bar.target = '_blank'; bar.rel = 'noopener';
    bar.href = hasApp ? SITE.enquiryApp.replace(/\/?$/, '/') + '#courses' : wa('Hi MARS, I would like to know about your current offer.');
    bar.setAttribute('aria-label', 'Current offers: ' + t.join('. ') + '. Open the app to enroll.');
    bar.innerHTML = `<b class="ol">Offer</b><span class="ow"><span class="ot" style="--n:${t.join(' ').length}">${one}${one}</span></span><span class="oc">Enroll now →</span>`;
    document.body.insertBefore(bar, document.body.firstChild);
  };
  try { const c = JSON.parse(sessionStorage.getItem('mars_offers1') || 'null'); if (c && Date.now() - c.at < 10 * 60e3) return show(c.l); } catch (e) {}
  sheetGet('offers').then(r => r.json()).then(d => {
    const l = (d && d.ok && d.offers) || [];
    try { sessionStorage.setItem('mars_offers1', JSON.stringify({ at: Date.now(), l })); } catch (e) {}
    show(l);
  }).catch(() => {});
}

/* "Trusted by" strip on the home page: company names, replaced by their logo when one is in the Drive folder "MARS Client Logos" */
/* Futurense-style client showcase (preview: ?preview=showcase): dark stage, purple spotlight,
   two rows of logo tiles moving in opposite directions, big italic stats underneath */
/* Photo banner behind "What we do" (the corporate section), Futurense-style: full-width photo, dark fade from the left, white heading.
   Free photo from Unsplash (Unsplash License), loaded straight from Unsplash. Preview: ?preview=corpbg; CORP_BG_LIVE = true for everyone. */
const CORP_BG_LIVE = true, CORP_BG = 6;   // CORP_BG = which photo goes live (1-6)
const CORP_BGS = [   // free Unsplash photos: [id, short name, focus point]
  ['1542744173-8e7e53415bb0', 'Trainer & team', '60% 40%'],
  ['1522071820081-009f0129c71c', 'Hands on laptops', '50% 45%'],
  ['1758691736483-5f600b509962', 'Data presentation', '70% 40%'],
  ['1632835298280-ad3d64834ab8', 'Computer class', '60% 35%'],
  ['1758691736548-073bc97cdff4', 'Workshop', '65% 40%'],
  ['1504384308090-c894fdcc538d', 'Modern office', '50% 50%']];
document.addEventListener('DOMContentLoaded', () => {
  let on = CORP_BG_LIVE, n = CORP_BG, pv = false; const q = location.search, m = /[?&]preview=corpbg([1-6])?\b/.exec(q);
  try { if (m) sessionStorage.setItem('mars_pv_corpbg', m[1] || '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_corpbg');
    const v = +sessionStorage.getItem('mars_pv_corpbg'); if (v) { on = true; n = v; pv = true; } }
  catch (e) { if (m) { on = true; n = +(m[1] || 1); pv = true; } }
  const s = document.getElementById('corporate'); if (!on || !s) return;
  const B = CORP_BGS[(n - 1) % CORP_BGS.length], u = w => `url("https://images.unsplash.com/photo-${B[0]}?auto=format&fit=crop&w=${w}&q=70")`;
  s.classList.add('cp'); const bg = () => { s.style.setProperty('--cpimg', FAST ? u(1600).replace('q=70', 'q=60') : u(2000)); s.style.setProperty('--cpimg-s', FAST ? u(800).replace('q=70', 'q=60') : u(1000)); };
  // the background photo loads when the section is about one screen away, not when the page opens
  if (!pv && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); bg(); } }, { rootMargin: '1000px 0px' }); io.observe(s); } else bg();
  s.style.setProperty('--cppos', B[2]);
  const h = s.querySelector('.sh h2'); if (h && !h.querySelector('em')) h.innerHTML = h.innerHTML.replace('the systems around them.', '<em>the systems around them.</em>');
  if (pv) {   // preview only: a bar to switch between the photos
    const sw = document.createElement('div'); sw.className = 'cp-pvsw';
    sw.innerHTML = '<b>Background</b>' + CORP_BGS.map((b, i) => `<a href="?preview=corpbg${i + 1}#corporate"${i + 1 === n ? ' aria-current="true"' : ''}>${i + 1}<span>. ${b[1]}</span></a>`).join('');
    document.body.appendChild(sw);
  }
});
const SMOOTH_LIVE = true;    // lighter logo showcase for smoother scrolling (preview: ?preview=smooth)
const SHOWCASE = true;   // client showcase, review + demo sliders, founder spotlight and faculty deck (live)
/* Futurense-style horizontal slider: one row of cards, purple progress bar, ‹ › buttons (preview: ?preview=showcase) */
function hSlider(el) {
  if (!el || el.dataset.hs) return; el.dataset.hs = '1'; el.classList.add('hs');
  const bar = document.createElement('div'); bar.className = 'hs-ctl';
  bar.innerHTML = '<div class="hs-prog"><i></i></div><button type="button" class="hs-b" data-d="-1" aria-label="Previous"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="hs-b on" data-d="1" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>';
  el.after(bar);
  const fill = $('.hs-prog i', bar), [pv, nx] = $$('.hs-b', bar);
  const upd = () => { const max = el.scrollWidth - el.clientWidth, k = max > 0 ? el.scrollLeft / max : 1, w = Math.min(el.clientWidth / el.scrollWidth, 1);
    fill.style.width = (w * 100) + '%'; fill.style.left = (k * (1 - w) * 100) + '%';
    pv.classList.toggle('on', el.scrollLeft > 4); nx.classList.toggle('on', el.scrollLeft < max - 4); bar.hidden = max <= 4; };
  bar.addEventListener('click', e => { const b = e.target.closest('.hs-b'); if (!b) return; const c = el.firstElementChild, step = c ? c.getBoundingClientRect().width + 24 : el.clientWidth * .8;
    el.scrollBy({ left: Number(b.dataset.d) * step, behavior: 'smooth' }); });
  el.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); setTimeout(upd, 600);
}
/* The showcase light, painted to match the reference: a crisp-topped cone (#7454B7) that is brightest at the top edge,
   fades to black ~1.5 bar-half-widths below, and whose sides go from sharp at the top to soft further down. */
function paintLight(sec) {
  const cv = $('.sc-cv', sec), bar = $('.sc-light', sec); if (!cv || !bar || !cv.getContext) return;
  const Vt = [[0, 1], [.1, .93], [.43, .7], [.8, .54], [.94, .45], [1, .39], [1.16, .24], [1.23, .17], [1.31, .11], [1.38, .075], [1.46, .04], [1.62, 0]];
  const V = d => { for (let i = 1; i < Vt.length; i++) if (d <= Vt[i][0]) { const [a, va] = Vt[i - 1], [b, vb] = Vt[i]; return va + (vb - va) * (d - a) / (b - a); } return 0; };
  const draw = () => {
    const Wh = bar.getBoundingClientRect().width / 2; if (!Wh) return;
    const up = 24, w = Math.round(Wh * 3.8), h = Math.round(Wh * 1.62 + up);
    cv.width = w; cv.height = h; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.top = -up + 'px';
    const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h), D = img.data, cx = w / 2;
    for (let y = 0; y < h; y++) {
      const dp = y - up, d = dp / Wh; let vy, n, a;
      // sides: crisp only at the very top edge, then softening quickly into a diagonal glow (measured edge ramp ≈ 40px + 2 × depth)
      if (dp < 0) { vy = .1 * Math.exp(dp / 2.5); n = 60; a = .99; }
      else { vy = V(d); n = 3 + 57 / (1 + Math.pow(d / .02, 1.3)); a = .99 + .26 * Math.pow(Math.min(d / .85, 1), .6); }
      const k = Math.min(Math.max(d / .5, 0), 1), cg = 84 - 16 * k, cb = 183 + 35 * k;
      for (let x = 0; x < w; x++) {
        const I = vy * Math.exp(-Math.pow(Math.abs(x - cx) / Wh / a, n)), o = (y * w + x) * 4;
        D[o] = 116; D[o + 1] = cg; D[o + 2] = cb; D[o + 3] = Math.round(Math.min(I, 1) * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  };
  draw(); let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(draw, 150); });
}
function showcase(items, mark) {
  const sec = $('section.logos'); if (!sec) return;
  sec.classList.add('scase');
  const tile = x => x.id
    ? `<span class="st-t lgt" title="${esc(x.n)}"><img src="https://drive.google.com/thumbnail?id=${esc(x.id)}&sz=w400" alt="${esc(x.n)}" loading="lazy" referrerpolicy="no-referrer"></span>`
    : `<span class="st-t">${mark(x)}<i>${esc(x.n)}</i></span>`;
  const half = Math.ceil(items.length / 2), rows = [items.slice(0, half), items.slice(half)];
  const row = (l, rev) => { const one = l.map(tile).join(''); return `<div class="sc-row"><div class="sc-shift"><div class="sc-track${rev ? ' rev' : ''}" style="animation-duration:${Math.max(50, l.length * 3.4)}s">${one}${one.replace(/<span/g, '<span aria-hidden="true"')}</div></div></div>`; };
  sec.innerHTML = `<div class="sc-in">
    <h2 class="sc-h">Professionals From Top Companies Trained By <em>Us</em></h2>
    <div class="sc-stage"><canvas class="sc-cv" aria-hidden="true"></canvas><div class="sc-light" aria-hidden="true"></div>${row(rows[0])}${row(rows[1], true)}</div>
    <div class="sc-stats">
      <div><b>31<sup>+</sup></b><span>Years of Corporate Exposure</span></div>
      <div><b>500<sup>+</sup></b><span>Organisations Trained</span></div>
      <div><b>4 Lakh<sup>+</sup></b><span>Professionals Trained</span></div>
      <div><b>21,590</b><span>Batches Delivered</span></div>
    </div></div>`;
  paintLight(sec);
  // scroll aura: the rows glide apart as the section moves through the screen
  // Smoother version (preview: ?preview=smooth; SMOOTH_LIVE = true for everyone): no blur behind the moving tiles, and the two rows
  // are moved directly (only while the section is on screen) instead of re-styling all ~200 tiles on every scroll step
  let smooth = SMOOTH_LIVE; try { if (/[?&]preview=smooth\b/.test(location.search)) sessionStorage.setItem('mars_pv_smooth', '1'); if (/[?&]preview=off\b/.test(location.search)) sessionStorage.removeItem('mars_pv_smooth'); if (sessionStorage.getItem('mars_pv_smooth') === '1') smooth = true; } catch (e) {}
  if (smooth) {
    sec.classList.add('sc-fast');
    const sh = $$('.sc-shift', sec); let on = true, raf = 0;
    const move = () => { raf = 0; const r = sec.getBoundingClientRect(), vh = innerHeight, q = Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1), dx = (q - .5) * 260;
      if (sh[0]) sh[0].style.transform = `translate3d(${dx.toFixed(1)}px,0,0)`; if (sh[1]) sh[1].style.transform = `translate3d(${(-dx).toFixed(1)}px,0,0)`; };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) move(); }).observe(sec);
    addEventListener('scroll', () => { if (on && !raf) raf = requestAnimationFrame(move); }, { passive: true }); addEventListener('resize', move); move();
  } else {
  const upd = () => { const r = sec.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(Math.max((vh - r.top) / (vh * 0.9), 0), 1), q = Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1);
    sec.style.setProperty('--p', p.toFixed(3)); sec.style.setProperty('--q', q.toFixed(3)); };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }
  $$('.lgt img', sec).forEach(im => im.addEventListener('error', () => { im.parentNode.classList.remove('lgt'); im.parentNode.innerHTML = '<i>' + esc(im.alt) + '</i>'; }));
  $$('img.ic', sec).forEach(im => { const bad = () => { const b = document.createElement('b'); b.className = 'ini'; b.style.cssText = im.style.cssText; b.textContent = im.dataset.ini; im.replaceWith(b); };
    im.addEventListener('error', bad); im.addEventListener('load', () => { if (im.naturalWidth < 24) bad(); }); });
}
function clientStrip() {
  const tr = $('#track'); if (!tr) return;
  const base = $$('span', tr).map(s => s.textContent.trim()).filter(Boolean), doms = {};
  $$('span[data-d]', tr).forEach(s => { doms[s.textContent.trim()] = s.dataset.d; });
  const key = s => normT(s).replace(/\b(ltd|limited|pvt|private|india|group|corp|corporation|co|company|the)\b/g, '').replace(/\s+/g, ' ').trim();
  const alias = { 'iocl': 'indian oil iocl', 'nrl': 'numaligarh refinery', 'indian oil': 'indian oil iocl', 'sbi sg': 'sbi sg global securities' };
  const draw = logos => {
    const left = (logos || []).slice(), items = base.map(n => {
      const k = key(n), i = left.findIndex(l => { const m = key(alias[normT(l.name)] || l.name); return m && (m === k || k.indexOf(m + ' ') === 0 || m.indexOf(k + ' ') === 0 || (m.length > 3 && k.startsWith(m))); });
      return i >= 0 ? { n, id: left.splice(i, 1)[0].id } : { n, d: doms[n] };
    }).concat(left.map(l => ({ n: l.name, id: l.id })));
    if (!tr.dataset.order) items.sort((a, b) => (b.id ? 1 : 0) - (a.id ? 1 : 0));   // logos first, names after (unless the page fixes the order)
    const ini = n => n.replace(/\(.*?\)/g, '').split(/[\s&-]+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    const hue = n => [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
    const mark = x => x.d ? `<img class="ic" src="https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://${esc(x.d)}&size=128" alt="" loading="lazy" referrerpolicy="no-referrer" data-ini="${esc(ini(x.n))}" style="--h:${hue(x.n)}">` : `<b class="ini" style="--h:${hue(x.n)}">${esc(ini(x.n))}</b>`;
    const one = items.map(x => x.id ? `<span class="lg" title="${esc(x.n)}"><img src="https://drive.google.com/thumbnail?id=${esc(x.id)}&sz=w400" alt="${esc(x.n)}" loading="lazy" referrerpolicy="no-referrer"></span>` : `<span class="co">${mark(x)}${esc(x.n)}</span>`).join('');
    if (SHOWCASE) { showcase(items, mark); return; }
    tr.innerHTML = one + one.replace(/<span/g, '<span aria-hidden="true"');
    tr.style.animationDuration = Math.max(40, items.length * 3.2) + 's';
    const c = $('#ccount'); if (c) c.textContent = (items.length >= 10 ? Math.floor(items.length / 5) * 5 : items.length) + '+';
    $$('.lg img', tr).forEach(im => im.addEventListener('error', () => { im.parentNode.className = ''; im.parentNode.textContent = im.alt; }));
    $$('img.ic', tr).forEach(im => { const bad = () => { const b = document.createElement('b'); b.className = 'ini'; b.style.cssText = im.style.cssText; b.textContent = im.dataset.ini; im.replaceWith(b); };
      im.addEventListener('error', bad); im.addEventListener('load', () => { if (im.naturalWidth < 24) bad(); }); });
  };
  draw([]);
  if (!/^https:\/\/script\.google\.com\//.test(SITE.api)) return;
  try { const c = JSON.parse(sessionStorage.getItem('mars_logos1') || 'null'); if (c && Date.now() - c.at < 30 * 60e3) { if (c.l.length) draw(c.l); return; } } catch (e) {}
  sheetGet('clients').then(r => r.json()).then(d => {
    const l = ((d && d.ok && d.logos) || []).filter(x => x && /^[\w-]+$/.test(x.id));
    try { sessionStorage.setItem('mars_logos1', JSON.stringify({ at: Date.now(), l })); } catch (e) {}
    if (l.length) draw(l);
  }).catch(() => {});
}

/* ===== Shared behaviour ===== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hasApp = /^https:\/\//.test(SITE.enquiryApp);
const wa = msg => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg || 'Hi MARS, I would like to know more about your courses.')}`;
const appLink = (course, tab) => SITE.enquiryApp.replace(/\/?$/, '/') + (course && !/corporate/i.test(course) ? '?course=' + encodeURIComponent(course) : '') + '#' + tab;   // the app pre-selects ?course=
/* Which blog article brought an enquiry: the first article read in this visit is added to links to the enquiry app, which saves it in the
   UTM column of the Enquiries sheet (website/blog/<article>). Kept in this browser tab only; nothing personal is stored. */
(() => {
  const at = (location.pathname.match(/^\/blog\/([a-z0-9-]+)(?:\.html)?\/?$/) || [])[1];
  let slug = ''; try { slug = sessionStorage.getItem('mars_blog') || ''; if (!slug && at) { slug = at; sessionStorage.setItem('mars_blog', at); } } catch (e) { slug = at || ''; }
  if (!slug) return;
  const tag = e => {
    const a = e.target.closest && e.target.closest('a[href^="https://app.marstraining.in"]'); if (!a) return;
    const u = new URL(a.href); if (u.searchParams.get('utm_source')) return;
    u.searchParams.set('utm_source', 'website'); u.searchParams.set('utm_medium', 'blog'); u.searchParams.set('utm_campaign', slug); a.href = u.href;
  };
  ['click', 'auxclick', 'contextmenu'].forEach(n => document.addEventListener(n, tag, true));
})();
/* Where this visit started (Google search, a link, or direct) and its first page. Kept in this browser tab only, and added as one line
   to a corporate enquiry so MARS can count enquiries that came from Google. */
const VISIT = (() => {
  try {
    let v = sessionStorage.getItem('mars_src');
    if (!v) {
      const q = new URLSearchParams(location.search), h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';
      const src = q.get('utm_source') ? [q.get('utm_source'), q.get('utm_medium'), q.get('utm_campaign')].filter(Boolean).join(' / ').slice(0, 80)
        : /(^|\.)google\.[a-z.]+$/.test(h) ? 'Google search' : /(^|\.)(bing|yahoo|duckduckgo)\./.test(h) ? h + ' search' : h && h !== location.hostname ? h : 'Direct or unknown';
      v = src + ' | first page: ' + location.pathname; sessionStorage.setItem('mars_src', v);
    }
    return v;
  } catch (e) { return ''; }
})();
const enquire = course => hasApp ? appLink(course, 'enquire') : wa(course ? `Hi MARS, I would like to know more about ${course}.` : '');
const enroll = course => hasApp ? appLink(course, 'enroll') : wa(course ? `Hi MARS, I would like to enroll in ${course}.` : 'Hi MARS, I would like to enroll in a course.');

document.addEventListener('DOMContentLoaded', () => {
  offerBar();
  // menu on phones
  const nav = $('#nav'), burger = $('#burger');
  if (burger) burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); if (burger) burger.setAttribute('aria-expanded', 'false'); }));
  // About ▾ dropdown (About us · Reviews): click to open on phones and computers, hover also opens it on computers
  $$('.dd').forEach(d => { const b = $('.ddb', d); b.addEventListener('click', e => { e.stopPropagation(); const o = d.classList.toggle('open'); b.setAttribute('aria-expanded', o); }); });
  document.addEventListener('click', e => $$('.dd.open').forEach(d => { if (!d.contains(e.target)) { d.classList.remove('open'); $('.ddb', d).setAttribute('aria-expanded', 'false'); } }));
  addEventListener('keydown', e => { if (e.key === 'Escape') $$('.dd.open').forEach(d => { d.classList.remove('open'); $('.ddb', d).setAttribute('aria-expanded', 'false'); }); });
  // enquire buttons
  // Enquire and Enroll Now always open in a new browser tab, so the website stays open
  $$('[data-enquire]').forEach(a => { a.href = a.dataset.enroll !== undefined && !hasApp ? wa('Hi MARS, I would like to enroll in a course.') : enquire(a.dataset.enquire); if (hasApp && a.dataset.enroll !== undefined) a.href = SITE.enquiryApp.replace(/\/?$/, '/') + '#enroll'; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-wa]').forEach(a => { a.href = wa(); });
  if (hasApp) $$('[data-getapp]').forEach(a => { a.href = SITE.enquiryApp.replace(/\/?$/, '/') + '?install=1#courses'; });
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });
  // header shadow once the page scrolls
  const head = $('.head'), onScroll = () => head && head.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // reveal on scroll
  const rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    // what is on the screen when the page opens is shown at once, without the slide-up
    if (scrollY < 10) rv.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { el.style.transition = 'none'; el.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ''; })); } });
    rv.forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
  } else rv.forEach(el => el.classList.add('in'));
  // ISO certificate viewer
  const iso = $('#isoDlg');
  $$('[data-iso]').forEach(b => b.addEventListener('click', () => { if (iso && iso.showModal) iso.showModal(); else window.open('assets/iso-certificate.pdf', '_blank'); }));
  if (iso) { $$('[data-isoclose]', iso).forEach(b => b.onclick = () => iso.close()); iso.addEventListener('click', e => { if (e.target === iso) iso.close(); }); }
  if (document.body.dataset.page === 'home') { home(); demosHome(); }
  if (document.body.dataset.page === 'courses') coursesPage();
  if (document.body.dataset.page === 'gallery') galleryPage();
  if (document.body.dataset.page === 'join') joinPage();
  if (document.body.dataset.page === 'corporate') corporatePage();
  if (document.body.dataset.page === 'jobs') jobsPage('#jobsAll', 0);
  if (document.body.dataset.page === 'jobs') employerForm();
  if (document.body.dataset.page === 'home') jobsPage('#jobsHome', 3);
  if (document.body.dataset.page === 'home') trainersSection();
  // course count on every page that shows one (Courses page banner, homepage stat and button)
  $$('[data-courses]').forEach(e => { e.dataset.to = COURSES.length; e.textContent = COURSES.length; });
  $$('[data-courses-round]').forEach(e => { e.textContent = (e.dataset.label || '{n}').replace('{n}', Math.floor(COURSES.length / 10) * 10 + '+'); });
});

/* Home: the formula bar types the formula behind the selected cell */
function home() {
  const f = $('#fx'), text = '=SUMIFS(Sales[Amount],Sales[Region],"East")';
  if (document.querySelector('.dstack')) { /* the changing report card (hero-reports.js) types its own formulas */ }
  else if (f && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let i = 0; f.textContent = '';
    const t = setInterval(() => { f.textContent = text.slice(0, ++i); if (i >= text.length) { clearInterval(t); $$('.grid .later').forEach(c => c.classList.add('fill')); } }, 45);
  } else if (f) f.textContent = text;
  // client marquee: names from the page, real logos from the Drive folder "MARS Client Logos"
  clientStrip();
  if (SHOWCASE) hSlider($('.fbk-grid'));
  // total number of courses (homepage stat, Courses page banner): counted from the course list, so it updates when a course is added
  $$('[data-courses]').forEach(e => { e.dataset.to = COURSES.length; e.textContent = COURSES.length; });
  $$('[data-courses-round]').forEach(e => { e.textContent = (e.dataset.label || '{n}').replace('{n}', Math.floor(COURSES.length / 10) * 10 + '+'); });   // e.g. 51 courses -> "50+"
  // pages that show the course count also count courses added only in the sheet (loaded quietly after the page is ready)
  if ($('[data-courses], [data-courses-round]') && typeof loadCatalog === 'function') setTimeout(() => loadCatalog(), 1500);
  // count-up numbers
  const fmt = n => n.toLocaleString('en-IN');
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $$('[data-to]').forEach(e => cio.observe(e));
  // testimonial arrows
  const qs = $('#quotes');
  if (qs) {
    const by = d => { const c = qs.querySelector('.q'); qs.scrollBy({ left: d * (c.offsetWidth + 20), behavior: 'smooth' }); };
    $('#qprev').addEventListener('click', () => by(-1));
    $('#qnext').addEventListener('click', () => by(1));
  }
  // course counts on the category cards
  $$('[data-count]').forEach(e => { const n = COURSES.filter(c => c.cat === e.dataset.count).length; e.textContent = n + (n === 1 ? ' course' : ' courses'); });
  $$('[data-list]').forEach(e => { e.innerHTML = COURSES.filter(c => c.cat === e.dataset.list).slice(0, 6).map(c => `<span>${esc(c.title)}</span>`).join(''); });
}

/* Course outline PDFs come from the Courses tab (Outline PDF column) through the Apps Script API */
const OUTLINE_ALIAS = { 'mis specialist with gen ai': 'mis with gen ai', 'advanced excel for data analysis': 'advanced excel', 'sql for data analytics': 'sql', 'google sheets with automation': 'google sheets with app script automation',
  'mis excel dashboard': 'mis specialist', 'ms office 365': 'ms office', 'ms excel': 'advanced excel', 'mis': 'mis specialist',
  'google app script': 'google sheets with app script automation', 'sap sd sales and distribution': 'sap sd user level',
  'basic intermediate computer': 'basics of computer', 'libre office': 'libre office calc excel', 'open office': 'open office calc excel' };
const normT = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/* Renamed courses: old name -> new name. Old Share links (/course/<old-slug>) still open the course. */
const RENAMED = { 'mis with gen ai': 'MIS Specialist with Gen AI' };
const renameT = t => RENAMED[normT(t)] || t;
const SLUG_ALIAS = { 'mis-with-gen-ai': 'mis-specialist-with-gen-ai' };
/* Course duration as typed in the Courses sheet, tidied for display: "1 Month(10 hours)" -> "1 month (10 hours)", "18 -20" -> "18–20", "60hours" -> "60 hours" */
const tidyDur = s => String(s || '').trim().replace(/\bMonths?\b/g, m => m.toLowerCase()).replace(/(\d)\s*[-–]\s*(\d)/g, '$1–$2').replace(/(\d)\s*(?:hours?|hrs?)\b\.?/gi, (m, d) => d + ' hours').replace(/\s*\(\s*/g, ' (').replace(/\s*\)/g, ')').replace(/\s{2,}/g, ' ');
let OUTLINES = {};
function loadOutlines() {
  if (!/^https:\/\/script\.google\.com\//.test(SITE.api)) return Promise.resolve();
  try { const c = JSON.parse(sessionStorage.getItem('mars_outlines2') || 'null'); if (c && Date.now() - c.at < 30 * 60e3) { OUTLINES = c.o; return Promise.resolve(); } } catch (e) {}
  return sheetGet('outlines').then(r => r.json()).then(d => {
    OUTLINES = {}; Object.entries((d && d.outlines) || {}).forEach(([t, u]) => { if (/^https:\/\//.test(u)) OUTLINES[normT(t)] = u; });
    try { sessionStorage.setItem('mars_outlines2', JSON.stringify({ at: Date.now(), o: OUTLINES })); } catch (e) {}
  }).catch(() => {});
}
const outlineFor = title => { const n = normT(title); return OUTLINES[n] || OUTLINES[OUTLINE_ALIAS[n]] || ''; };

/* Courses page: search + category filter */
function coursesPage() {
  const cats = ['All', ...new Set(COURSES.map(c => c.cat))];
  const params = new URLSearchParams(location.search);
  let cat = cats.includes(params.get('cat')) ? params.get('cat') : 'All';
  const q = $('#q'), chips = $('#chips'), list = $('#list'), count = $('#count');
  chips.innerHTML = cats.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join('');
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; $$('button', chips).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  if (params.get('q')) q.value = params.get('q');
  q.addEventListener('input', draw);
  list.addEventListener('click', e => { const a = e.target.closest('[data-mods]'); if (!a) return; e.preventDefault(); showModules(COURSES.find(c => c.title === a.dataset.mods)); });
  function draw() {
    const s = q.value.trim().toLowerCase();
    const l = COURSES.filter(c => (cat === 'All' || c.cat === cat) && (!s || (c.title + ' ' + c.cat + ' ' + c.desc).toLowerCase().includes(s)));
    count.textContent = l.length + (l.length === 1 ? ' course' : ' courses');
    list.innerHTML = l.map(courseCard).join('')
      || `<div class="none">No course matches “${esc(q.value)}”. <a href="${esc(wa('Hi MARS, do you teach ' + q.value + '?'))}" target="_blank" rel="noopener">Ask us on WhatsApp</a>; we may still teach it.</div>`;
  }
  draw();
  const want = (location.pathname.match(/\/course\/([a-z0-9-]+)/i) || [])[1] || params.get('course');
  if (want && !document.documentElement.classList.contains('cpage')) { const w0 = String(want).toLowerCase(), w = SLUG_ALIAS[w0] || w0, c = COURSES.find(x => slugOf(x.title) === w) || COURSES.find(x => slugOf(x.title).startsWith(w + '-')); if (c) showCourse(c); }
  loadOutlines().then(draw);
  loadDemos().then(l => { if (l.length) draw(); });
  loadCatalog().then(ok => { if (ok) draw(); });
}

/* Course cards ("cover art" style): picture on top, rating, facts, one highlight line, price with offer, Enroll.
   Prices, offers, installment plans, badges and next batch dates come live from the Google Sheet (?action=data). */
let CAT = {};
const SHEET_ORDER = true;   // course cards follow the Order column of the Courses tab
function loadCatalog() {
  if (!/^https:\/\/script\.google\.com\//.test(SITE.api)) return Promise.resolve(false);
  const use = d => {
    (d.courses || []).forEach(c => { c.Title = renameT(c.Title); }); (d.batches || []).forEach(b => { b.course = renameT(b.course); });
    if (d.emi) d.emi = Object.fromEntries(Object.entries(d.emi).map(([k, v]) => [renameT(k), v]));
    CAT = {}; const inr = n => Number(n) || 0; let added = 0;
    (d.courses || []).forEach(c => {
      const t = String(c.Title || '').trim(); if (!t) return;
      // a course added only in the Google Sheet (Courses tab, Show = Yes) still gets its card on the website
      // the Courses tab is the source: duration and description edits in the sheet show on the website
      const ex = COURSES.find(x => normT(x.title) === normT(t)), sDur = tidyDur(c.Duration), sDesc = String(c.Description || '').trim();
      if (!ex) { COURSES.push({ cat: String(c.Category || 'Data & Analytics').trim(), title: t, desc: sDesc, badge: '', dur: sDur }); added++; }
      else { if (sDur) ex.dur = sDur; if (sDesc) ex.desc = sDesc; }
      const fee = inr(String(c.Fee).replace(/[^\d.]/g, '')), b = (d.batches || []).find(x => normT(x.course) === normT(t));
      CAT[normT(t)] = { fee, price: c.Price ? inr(c.Price) : fee, off: c.Offer ? (c.Offer.label || '') : '', badge: String(c.Badge || '').trim(),
        emi: ((d.emi || {})[t] || []).map(p => p.n), plans: ((d.emi || {})[t] || []).filter(p => p.n > 1 && p.total > 0 && Array.isArray(p.amounts) && p.amounts.length === p.n), batch: b ? { start: b.start, timing: b.timing, left: b.left, seats: b.seats } : null,
        hl: String(c.Highlights || '').split('|').map(x => x.trim()).filter(Boolean) };
    });
    // arrange the cards in the order of the sheet's Order column (Courses tab); courses not in the sheet go last
    if (SHEET_ORDER) { const ord = {}; (d.courses || []).forEach((c, i) => { const n = parseFloat(c.Order); ord[normT(String(c.Title || ''))] = isFinite(n) ? n : 1e6 + i; });
      COURSES.sort((x, y) => (ord[normT(x.title)] ?? 1e9) - (ord[normT(y.title)] ?? 1e9)); try { localStorage.setItem('mars_order', JSON.stringify(ord)); } catch (e) {} }
    $$('[data-courses]').forEach(e => { e.dataset.to = COURSES.length; e.textContent = COURSES.length; }), $$('[data-courses-round]').forEach(e => { e.textContent = (e.dataset.label || '{n}').replace('{n}', Math.floor(COURSES.length / 10) * 10 + '+'); });
    return true;
  };
  try { const c = JSON.parse(sessionStorage.getItem('mars_cat5') || 'null'); if (c && Date.now() - c.at < 10 * 60e3) return Promise.resolve(use(c.d)); } catch (e) {}
  return sheetGet('data').then(r => r.json()).then(d => {
    if (!d || !d.courses) return false;
    const slim = { courses: d.courses.map(c => ({ Title: c.Title, Fee: c.Fee, Price: c.Price, Offer: c.Offer ? { label: c.Offer.label } : null, Badge: c.Badge, Highlights: c['Highlights (separate with |)'] || '', Category: c.Category || '', Description: c.Description || '', Duration: c.Duration || '', Order: c.Order })),
      emi: Object.fromEntries(Object.entries(d.emi || {}).map(([k, v]) => [k, v.map(p => ({ n: p.n, total: p.total, extra: p.extra, amounts: p.amounts }))])), batches: (d.batches || []).map(b => ({ course: b.course, start: b.start, timing: b.timing, left: b.left, seats: b.seats })) };
    try { sessionStorage.setItem('mars_cat5', JSON.stringify({ at: Date.now(), d: slim })); } catch (e) {}
    return use(slim);
  }).catch(() => false);
}
const rupee = n => '₹' + Number(n).toLocaleString('en-IN');
const niceDate = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s || '')); if (!m) { const x = /^(\d{1,2})-([A-Za-z]{3})/.exec(String(s || '')); return x ? x[1].replace(/^0/, '') + ' ' + x[2] : ''; } return +m[3] + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m[2] - 1]; };
/* Cover art from the course name: [background, accent, kind, letters/label] */
function coverOf(title) {
  const t = title.toLowerCase(), has = (...w) => w.some(x => t.includes(x));
  const grid = (bg, ic, fx) => ({ bg, kind: 'grid', ic, fx });
  if (has('advanced mis specialist with gen ai')) return { bg: '#071A3D', kind: 'misai' };
  if (has('ms office')) return { bg: '#1E3A8A', kind: 'trio', l: [['W', '#2B579A'], ['P', '#C43E1C'], ['X', '#107C41']].concat(OFX && OFX_OUTLOOK(t) ? [['O', '#0F6CBD']] : []) };
  if (has('libre office', 'open office')) { const k = has('calc') ? grid('#1F7A4D', 'C', '=SUMIFS(…)') : has('writer') ? { bg: '#1E4E9A', kind: 'doc', ic: 'W' } : { bg: '#B4471F', kind: 'slide', ic: 'P' }; return k; }
  if (has('vba', 'macro')) return { bg: '#0F5132', kind: 'code', ic: 'VBA', code: ['Sub MonthlyReport()', '  For Each ws In Sheets', '    ws.Calculate', 'End Sub'] };
  if (has('power query')) return grid('#0E6B3A', 'PQ', 'Merge · Append');
  if (has('power pivot')) return grid('#0E6B3A', 'PP', 'CALCULATE(…)');
  if (has('hr professionals')) return grid('#6D28D9', 'HR', '=NETWORKDAYS(…)');
  if (has('advanced excel')) return grid('#107C41', 'X', '=XLOOKUP(…)');
  if (has('basic excel')) return grid('#169552', 'X', '=SUM(A1:A9)');
  if (has('google sheet', 'google form', 'app script')) return has('looker') ? { bg: '#174EA6', kind: 'bars', ic: 'LS' } : grid('#188038', 'G', has('script') ? 'onEdit(e)' : '=QUERY(…)');
  if (has('powerpoint')) return { bg: '#B7472A', kind: 'slide', ic: 'P' };
  if (has('ms word')) return { bg: '#2B579A', kind: 'doc', ic: 'W' };
  if (has('teams')) return { bg: '#5B5FC7', kind: 'mail', ic: 'T' };
  if (has('outlook')) return { bg: '#0F6CBD', kind: 'mail', ic: 'O' };
  if (has('access')) return { bg: '#A4373A', kind: 'db', ic: 'A' };
  if (has('visio')) return { bg: '#2E3F8F', kind: 'flow', ic: 'V' };
  if (has('project')) return { bg: '#31752F', kind: 'gantt', ic: 'P' };
  if (has('power bi')) return { bg: '#2B2B2B', kind: 'bars', ic: 'BI', pal: ['#F2C811', '#F2C811', '#E8A33D', '#F2C811', '#E8A33D', '#F2C811'] };
  if (has('tableau')) return { bg: '#1F3B57', kind: 'bars', ic: 'T', pal: ['#4E79A7', '#F28E2B', '#E15759', '#76B7B2', '#59A14F', '#EDC948'] };
  if (has('sql')) return { bg: '#0B3B60', kind: 'code', ic: 'SQL', code: ['SELECT region, SUM(sales)', 'FROM orders', 'GROUP BY region', 'ORDER BY 2 DESC;'] };
  if (/^c\+\+/.test(t)) return { bg: '#0A3A6B', kind: 'code', ic: 'C++', code: ['class Account {', '  double balance;', 'public:', '  void deposit(double amt);', '};'] };
  if (/^c programming/.test(t)) return { bg: '#26306E', kind: 'code', ic: 'C', code: ['#include <stdio.h>', 'int main(void) {', '  printf("Hello, MARS!");', '  return 0;', '}'] };
  if (/^java for/.test(t)) return { bg: '#7A2E12', kind: 'code', ic: 'Java', code: ['class Student {', '  public static void main(', '      String args[]) {', '    System.out.println("Hi");', '  } }'] };
  if (has('python', 'machine learning')) return { bg: '#1E2A44', kind: 'code', ic: 'Py', code: ['import pandas as pd', 'df = pd.read_csv("sales.csv")', 'df.groupby("month").sum()', 'model.fit(X, y)'] };
  if (has('web app')) return { bg: '#111827', kind: 'code', ic: '</>', code: ['<form id="enroll">', '  fetch("/api/save")', '  .then(r => r.json())', '</form>'] };
  if (/^gen ai/.test(t)) return { bg: '#061733', kind: 'photo', src: 'https://cdn.pixabay.com/photo/2024/02/09/15/22/ai-generated-8563259_1280.jpg', pos: '60% 35%' };   // Pixabay, free licence
  if (/^(gen ai|claude)/.test(t)) return { bg: '#1E1B4B', kind: 'ai', ic: 'AI' };
  if (has('analytics', 'mis')) return { bg: has('business') ? '#0B2E4F' : has('mis') ? '#14324F' : '#1B1340', kind: 'bars', ic: has('mis') ? 'MIS' : has('business') ? 'BA' : 'DA', ai: has(' ai') };
  if (D365 && has('dynamics')) return { bg: '#0B2A52', kind: 'ledger', ic: 'D365' };
  if (has('sap', 'netsuite', 'tally')) return { bg: has('tally') ? '#0B5C5C' : has('netsuite') ? '#1F3A5F' : '#0A3D6B', kind: 'ledger', ic: has('tally') ? 'T' : has('netsuite') ? 'NS' : 'SAP' };
  if (HOME_PREVIEW && has('homemaker')) return { bg: '#A23E6A', kind: 'pc', ic: 'PC' };
  if (has('computer')) return { bg: '#334155', kind: 'pc', ic: 'PC' };
  if (has('career', 'interview')) return { bg: '#7C2D12', kind: 'talk', ic: 'Hi' };
  return { bg: '#1B4F86', kind: 'bars', ic: title.slice(0, 2).toUpperCase() };
}
/* Photo covers: free photos from Unsplash (Unsplash License). First match wins; LibreOffice and OpenOffice share one photo per app.
   If a photo fails to load, the drawn cover underneath shows instead. */
const PHOTOS = [
  [['ai-powered office'], '1684369175833-4b445ad6bfb5'],   // white robot with a laptop (Unsplash)
  [['complete ms office'], '1713947503717-b5b1deec8a0d'], [['ms office with gen ai'], '1694903089438-bf28d4697d9a'], [['advanced excel with ai'], '1744640326166-433469d102f2'], [['advanced excel'], '1783115259399-3a5a3e0e4592'], [['basic excel'], '1542744173-05336fcc7ad4'],
  [['app script'], '1498050108023-c5249f4df085'], [['google form'], '1586282023639-dbd68e65a9fe'], [['looker'], '1560472354-b33ff0c44a43'], [['google sheet'], '1599658880436-c61792e70672'],
  [['sql'], '1580106815433-a5b1d1d53d85'], [['ms access'], '1544383835-bda2bc66a55d'], [['power bi'], '1551288049-bebda4e38f71'], [['tableau'], '1666875753105-c63a6f3bdc86'],
  [['data analytics with ai'], '1757466762489-52fea38071ad'], [['data analytics'], '1758873268745-dd2cf0d677b5'],
  [['business analytics with gen ai'], '1765816589173-d87bf0c38e71'], [['business analytics'], '1758873269181-270f5b7fc6aa'],
  [['mis specialist with gen ai', 'mis with gen ai'], '1770347658796-e871e53836d6'], [['mis specialist'], '1628348068343-c6a848d2b6dd'],
  [['power query'], '1526628953301-3e589a6a8b74'], [['power pivot'], '1669399213378-2853e748f217'], [['vba', 'macro'], '1605379399642-870262d3d051'],
  [['power apps'], '1551650975-87deedd944c3'], [['powerautomate', 'power automate'], '1646617747563-4f080bddf282'],
  [['python'], '1587620962725-abab7fe55159'], [['machine learning'], '1677442135703-1787eea5ce01'], [['web app'], '1547658719-da2b51169166'],
  [['tally'], '1626266061368-46a8f578ddd6'], [['sap fico'], '1762427354051-a9bdb181ae3b'], [['business one'], '1600880292203-757bb62b4baf'],
  [['sap mm (consultant'], '1553413077-190dd305871c'], [['sap mm'], '1782948603191-065fb15e2e8e'],
  [['sap sd (consultant'], '1494412519320-aa613dfb7738'], [['sap sd'], '1759272840538-ae4b07214c71'], [['sap pp (consultant'], '1647427060118-4911c9821b82'], [['sap pp'], '1717386255773-1e3037c81788'], [['netsuite'], '1667984390553-7f439e6ae401'],
  [['career', 'interview'], '1698047682091-782b1e5c6536'],
  [['powerpoint'], '1758691736483-5f600b509962'], [['ms word'], '1586943759341-be5595944989', 'center 22%'], [['outlook'], '1567473030492-533b30c5494c'],
  [['ms office'], '1535957998253-26ae1ef29506'], [['ms project'], '1649478680984-01586ce84ac0'], [['basics of computer'], '1778489769184-45868633c527'],
  [['calc'], '1783113938335-ba83ccde7f5f'], [['writer'], '1501504905252-473c47e087f8'], [['presentation'], '1542744173-8e7e53415bb0'],
  [['libre office', 'open office'], '1783113938335-ba83ccde7f5f'], [['excel'], '1542744173-05336fcc7ad4'], [['computer'], '1778489769184-45868633c527'], [['mis'], '1628348068343-c6a848d2b6dd']   // general names, in case a course is renamed
];
if (D365) PHOTOS.unshift([['dynamics'], '1460925895917-afdab827c52f']);   // laptop with a business dashboard (Unsplash)
const photoOf = title => { const t = String(title || '').toLowerCase(), p = PHOTOS.find(([w]) => w.some(x => t.includes(x))); return p ? { src: `https://images.unsplash.com/photo-${p[1]}?fm=jpg&q=70&w=900&auto=format&fit=crop`, pos: p[2] || 'center' } : null; };
const photoTile = (title, k) => { const t = title.toLowerCase(), h = (...w) => w.some(x => t.includes(x));
  return h('ms office') ? (OFX && OFX_OUTLOOK(t) ? 'W·P·X·O' : 'W·P·X') : h('machine learning') ? 'ML' : h('power apps', 'powerautomate', 'power automate') ? 'PA' : h('career', 'interview') ? 'CI' : k.ic || title.slice(0, 2).toUpperCase(); };
/* Original "AI head" artwork: glowing profile with a circuit brain and data lines (inline SVG, no image files) */
const AIHEAD = (cls = '') => {
  const lines = [[18, 'M0 18 H70 L88 36 H170'], [40, 'M0 40 H110 L124 54 H196'], [62, 'M0 62 H60 L78 80 H150 L160 70 H214'], [84, 'M0 84 H130 L146 100 H222'], [106, 'M0 106 H80 L96 122 H170 L182 110 H226'], [128, 'M0 128 H120 L136 144 H210'], [150, 'M0 150 H70 L86 136 H190']];
  const nodes = [[262, 52], [282, 40], [304, 44], [318, 58], [296, 62], [274, 70], [292, 80], [312, 76], [264, 88], [286, 98]];
  const links = [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [0, 5], [4, 6], [6, 7], [3, 7], [5, 8], [6, 9], [8, 9], [2, 4]];
  return `<svg class="aihead ${cls}" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="ahg" cx="72%" cy="45%" r="55%"><stop offset="0" stop-color="#1D6FD6" stop-opacity=".55"/><stop offset="1" stop-color="#061733" stop-opacity="0"/></radialGradient><linearGradient id="ahf" x1="0" x2="1"><stop offset="0" stop-color="#7CC4FF" stop-opacity=".10"/><stop offset="1" stop-color="#7CC4FF" stop-opacity=".32"/></linearGradient></defs>
  <rect width="400" height="170" fill="#061733"/><rect width="400" height="170" fill="url(#ahg)"/>
  ${lines.map(([y, d], k) => `<path d="${d}" fill="none" stroke="#3AA0FF" stroke-opacity="${.35 + (k % 3) * .2}" stroke-width="1.4"/><circle cx="${d.match(/H(\d+)$/)[1]}" cy="${(d.match(/(\d+) H\d+$/) || [0, y])[1]}" r="3" fill="#8FD3FF"/>`).join('')}
  <path d="M248 170 C246 150 236 130 236 105 C236 60 268 28 300 30 C330 32 346 52 344 70 C343 76 341 80 346 88 C350 94 346 96 341 97 C342 101 339 103 340 107 C341 112 337 114 333 115 C334 122 330 128 318 128 C308 128 302 132 300 146 L298 170 Z" fill="url(#ahf)" stroke="#9AD7FF" stroke-width="1.6" stroke-opacity=".9"/>
  ${links.map(([a, b]) => `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" stroke="#BDE6FF" stroke-width="1.1" stroke-opacity=".8"/>`).join('')}
  ${nodes.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k % 3 ? 2.6 : 3.6}" fill="${k % 4 ? '#E6F6FF' : '#FFC23C'}"/>`).join('')}
  <circle cx="290" cy="64" r="34" fill="#5AB8FF" fill-opacity=".14"/></svg>`;
};
const AIBADGE = () => `<span class="aibadge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V3z"/><path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V3z"/><path d="M10 8h-2M10 12H7M10 16H8M14 8h2M14 12h3M14 16h2"/></svg>AI</span>`;
/* Original "MS Visio" cover: swimlane process map with start, steps, a decision and an org-chart cluster (inline SVG, no image files) */
const VISIOART = () => `<svg viewBox="0 0 400 168" preserveAspectRatio="xMinYMid slice" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><defs><linearGradient id="vsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1E2A78"/><stop offset=".55" stop-color="#3148B8"/><stop offset="1" stop-color="#6A5CF5"/></linearGradient><pattern id="vsd" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#fff" fill-opacity=".10"/></pattern><marker id="vsa" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 8 4 0 8z" fill="#CFE0FF"/></marker></defs>
<rect width="400" height="168" fill="url(#vsg)"/><rect width="400" height="168" fill="url(#vsd)"/>
<g fill="#fff" fill-opacity=".07"><rect x="92" y="8" width="300" height="48" rx="7"/><rect x="92" y="60" width="300" height="46" rx="7"/><rect x="92" y="110" width="300" height="50" rx="7"/></g>
<g font-family="Inter,Arial,sans-serif" font-size="7" font-weight="700" fill="#BFD0FF" letter-spacing=".1em"><text x="99" y="19">SALES</text><text x="99" y="71">ACCOUNTS</text><text x="99" y="121">DISPATCH</text></g>
<g fill="none" stroke="#CFE0FF" stroke-width="1.6" marker-end="url(#vsa)"><path d="M140 36 H155"/><path d="M204 36 H220 V66"/><path d="M238 84 H273 V124"/><path d="M220 98 V138 H197"/></g>
<rect x="100" y="27" width="40" height="18" rx="9" fill="#FFC23C"/><text x="120" y="39" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8" font-weight="800" fill="#1E2A78">Start</text>
<rect x="158" y="24" width="46" height="24" rx="4" fill="#fff"/><g fill="#9DB4F5"><rect x="164" y="32" width="34" height="3" rx="1.5"/><rect x="164" y="38" width="22" height="3" rx="1.5"/></g>
<path d="M220 70 L238 84 L220 98 L202 84 Z" fill="#7CF0C5"/><text x="220" y="87" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.5" font-weight="800" fill="#0B3B2E">OK?</text>
<rect x="250" y="126" width="46" height="24" rx="4" fill="#fff"/><g fill="#9DB4F5"><rect x="256" y="134" width="34" height="3" rx="1.5"/><rect x="256" y="140" width="20" height="3" rx="1.5"/></g>
<rect x="149" y="126" width="46" height="24" rx="4" fill="#fff"/><g fill="#F7A8B8"><rect x="155" y="134" width="34" height="3" rx="1.5"/><rect x="155" y="140" width="18" height="3" rx="1.5"/></g>
<g font-family="Inter,Arial,sans-serif" font-size="7" font-weight="700" fill="#E6EEFF"><text x="246" y="80">Yes</text><text x="225" y="114">No</text></g>
<g transform="translate(256 16)"><g fill="none" stroke="#CFE0FF" stroke-width="1.2"><path d="M18 11 V18 M6 18 H30 M6 18 V24 M30 18 V24"/></g><rect x="9" y="0" width="18" height="11" rx="3" fill="#FFC23C"/><rect x="0" y="24" width="13" height="10" rx="2.5" fill="#fff"/><rect x="23" y="24" width="13" height="10" rx="2.5" fill="#fff"/></g>
<g transform="translate(318 66)" fill="none" stroke="#CFE0FF" stroke-width="1.2" stroke-opacity=".7"><rect x="0" y="0" width="56" height="30" rx="4"/><path d="M14 0 V30 M28 0 V30 M42 0 V30 M0 15 H56"/></g>
</svg>`;
/* Advanced MIS Specialist with Gen AI: its own cover. A five-step skill staircase (Excel → Power BI → VBA → SQL → Gen AI)
   climbing towards a live MIS dashboard with an AI spark. Drawn in HTML/CSS, no image files. */
const MISAIART = () => `<span class="mxa"><span class="mxa-glow"></span>
  <span class="mxa-steps">${[['Excel', 'x'], ['Power BI', 'p'], ['VBA', 'v'], ['SQL', 's'], ['Gen AI', 'a']].map(([t, c], i) => `<b class="mxa-${c}" style="--i:${i}">${i === 4 ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg>' : ''}${t}</b>`).join('')}</span>
  <span class="mxa-dash"><span class="mxa-top"><i></i><i></i><i></i></span>
    <span class="mxa-kpi"><small>MIS report</small><b>▲ 24%</b></span>
    <svg class="mxa-line" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mxag" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5EE3FF" stop-opacity=".45"/><stop offset="1" stop-color="#5EE3FF" stop-opacity="0"/></linearGradient></defs><path d="M0 34 C14 30 18 22 30 24 S48 30 58 20 S78 8 90 12 S108 6 120 2 V40 H0Z" fill="url(#mxag)"/><path d="M0 34 C14 30 18 22 30 24 S48 30 58 20 S78 8 90 12 S108 6 120 2" fill="none" stroke="#5EE3FF" stroke-width="2.2"/></svg>
    <span class="mxa-bars"><i style="height:45%"></i><i style="height:70%"></i><i style="height:55%"></i><i style="height:90%"></i><i style="height:75%"></i></span>
    <span class="mxa-spark">AI</span></span></span>`;
function coverHtml(c) {
  const k = coverOf(c.title), tile = (x, cls = '') => `<span class="tile ${cls}">${esc(x)}</span>`, withAi = k.kind !== 'ai' && k.kind !== 'photo' && k.kind !== 'misai' && /\b(ai|gen ai)\b/i.test(c.title) && !/^ai-powered/i.test(c.title);   // AI-Powered: its tile already says AI
  let art = '';
  if (k.kind === 'grid') art = `<span class="gridbg"></span>${tile(k.ic)}<code>${esc(k.fx)}</code>`;
  else if (k.kind === 'trio') art = `<span class="trio">${k.l.map(([x, col], i) => `<span style="background:${col}">${x}</span>`).join('')}</span>`;
  else if (k.kind === 'bars') { const pal = k.pal || ['#5AA9FF', '#7B61FF', '#5AA9FF', '#7B61FF', '#FFC23C', '#FFC23C']; art = `<span class="bars">${[30, 48, 40, 66, 82, 100].map((h, i) => `<i style="height:${h}%;background:${pal[i]}"></i>`).join('')}</span>`; }
  else if (k.kind === 'code') art = `${tile(k.ic, 'sm')}<span class="codeb">${k.code.map(x => `<span>${esc(x)}</span>`).join('')}</span>`;
  else if (k.kind === 'doc') art = `${tile(k.ic)}<span class="doc"><i></i><i></i><i class="s"></i><i></i><i class="s"></i></span>`;
  else if (k.kind === 'slide') art = `${tile(k.ic)}<span class="slide"><i></i><b></b></span>`;
  else if (k.kind === 'mail') art = `${tile(k.ic)}<span class="mail"><i></i><i></i><i></i></span>`;
  else if (k.kind === 'db') art = `${tile(k.ic)}<span class="dbt"><i></i><i></i><i></i><i></i></span>`;
  else if (k.kind === 'gantt') art = `${tile(k.ic)}<span class="gantt"><i style="width:40%;margin-left:0"></i><i style="width:35%;margin-left:25%"></i><i style="width:30%;margin-left:50%"></i><i style="width:25%;margin-left:70%"></i></span>`;
  else if (k.kind === 'ledger') art = `${tile(k.ic, 'sm')}<span class="ledger"><span><b>Dr</b><b>Cr</b></span><span><i></i><i></i></span><span><i></i><i></i></span><span><i></i><i></i></span></span>`;
  else if (k.kind === 'photo') art = `<img class="cphoto" src="${k.src}" alt="" loading="lazy" style="object-position:${k.pos || 'center'}" onerror="this.parentNode.insertAdjacentHTML('beforeend', AIHEAD()); this.remove()">`;
  else if (k.kind === 'ai') art = `<img class="aiphoto" src="https://images.unsplash.com/photo-1770233621425-5d9ee7a0a700?fm=jpg&q=70&w=800&auto=format&fit=crop" alt="" loading="lazy" onerror="this.parentNode.insertAdjacentHTML('beforeend', AIHEAD()); this.remove()"><span class="aitint"></span><span class="aishade"></span>`;   // photo: Zach M on Unsplash (Unsplash License)
  else if (k.kind === 'flow') art = VISIOART() + tile(k.ic);
  else if (k.kind === 'pc') art = `<span class="pc"><i></i></span>`;
  else if (k.kind === 'misai') art = MISAIART();
  else if (k.kind === 'talk') art = `<span class="talk">Tell me about yourself…</span><span class="talk r">I am a…</span>`;
  const ph = k.kind !== 'photo' && k.kind !== 'ai' && k.kind !== 'misai' ? photoOf(c.title) : null;
  if (ph) { const lab = photoTile(c.title, k); art += `<img class="cimg" src="${ph.src}" alt="" loading="lazy" style="object-position:${ph.pos}" onerror="this.parentNode.classList.remove('hasimg')"><span class="cshade"></span>${tile(lab, 'ctile' + (lab.length > 5 ? ' xs xw' : lab.length > 3 ? ' xs' : lab.length > 2 ? ' sm' : ''))}`; }
  return `<div class="cv${ph ? ' hasimg' : ''}" style="--cv:${k.bg}" aria-hidden="true">${art}${withAi ? AIBADGE() : ''}</div>`;
}
/* Advanced Excel: Basic Excel included free (shown on the card and in the course details) */
const hasFreeBasic = t => /^advanced excel$/i.test(String(t || '').trim());
const GIFT_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';
/* Mouse-over panel on the course card picture (always shown as a strip on phones):
   - Advanced Excel: "Your professional life is not complete without this"
   - every course with a figure below: about how many jobs are open in India for that skill (Indeed India, Nov 2026) */
const HOVER_PREVIEW = true;
const HOME_PREVIEW = true;   // Basic Computers for Homemakers: own cover colour and hover line
const LINES_PREVIEW = true;   // marketing line on every course card
const JOBS_PREVIEW = /[?&]preview=jobs\b/.test(location.search);
const LINES_LIST = [   // [course title, marketing line shown on mouse-over]
  ['MS Office for CBSE Class 8', 'Start Word, PowerPoint and Excel the right way'],
  ['MS Office for CBSE Class 9', 'Better school projects with Word, Excel and PowerPoint'],
  ['MS Office for CBSE Class 10', 'Get ready for the IT 402 practical'],
  ['MS Office for ICSE Class 8', 'Flowcharts, charts and class projects, step by step'],
  ['Java for ICSE Class 9', 'Write your first Java program, then keep building'],
  ['Java for ICSE Class 10', 'Practise Java the way the board paper asks'],
  ['Basics of Computer', 'Your first step into the digital world starts here'],
  ['Basic Computers for Homemakers', 'Manage your home, family and finances with confidence'],
  ['Basic Excel', 'Every office runs on Excel. Make it your strength'],
  ['Advanced Excel with AI', 'Excel skills + AI speed = the employee everyone wants'],
  ['Advanced Excel & Gen Ai', 'Work smarter, not longer: Excel powered by AI'],
  ['Advanced Excel for HR Professionals', 'Turn HR data into decisions, not headaches'],
  ['Gen AI (ChatGPT, Gemini & Copilot)', 'Let AI do the busy work. You take the credit'],
  ['Claude AI', 'Get a tireless AI assistant at your desk in just 6 hours'],
  ['MIS Specialist', 'Be the person every manager depends on for reports'],
  ['Advanced MIS Specialist', 'Reports, dashboards, automation: become indispensable'],
  ['Advanced MIS Specialist with Gen AI', 'The complete MIS toolkit, now with AI on your side'],
  ['MIS Specialist with Gen AI', 'MIS reports in minutes, not days, with AI'],
  ['MIS Reporting & Dashboards', 'Dashboards that get you noticed in every meeting'],
  ['VBA/Macros', 'Hours of Excel work, done with one click'],
  ['Google Sheet', 'Work together, anywhere, in real time'],
  ['Google sheet with Google Form', 'Collect data effortlessly. Analyse it instantly'],
  ['Google Sheets with App script (AUTOMATION)', 'Automate the boring stuff and save hours every week'],
  ['Google sheets With Looker Studio', 'Turn Google Sheets into live, beautiful dashboards'],
  ['Power Query', 'Clean messy data in seconds, every single time'],
  ['Power Pivot', 'Analyse millions of rows without breaking a sweat'],
  ['Power BI', 'Turn data into stories that bosses love'],
  ['Tableau', 'See your data. Tell its story. Get noticed'],
  ['MS Power Apps', 'Build business apps without being a coder'],
  ['MS PowerAutomate', 'Put your repetitive tasks on autopilot'],
  ['MS Access', 'Manage data like a pro, without the chaos'],
  ['SQL', 'Speak the language of data. Every company needs it'],
  ['MS Word', 'Documents that look professional, every time'],
  ['MS PowerPoint', 'Presentations that make people listen'],
  ['MS Outlook', 'Take control of your inbox and your day'],
  ['MS Teams with Forms', 'Meet, collaborate and collect feedback, all in one place'],
  ['MS Office', 'The complete office toolkit every employer expects'],
  ['MS Office with Gen AI', 'Master Office, then let AI do the heavy lifting'],
  ['Complete MS Office', 'Every Office tool you need, mastered in one course'],
  ['MS Project (MSP)', 'Deliver projects on time, every time'],
  ['MS Visio', 'Explain complex ideas in one clear diagram'],
  ['Libre Office (Calc-Excel)', 'Spreadsheet power with zero licence cost'],
  ['Libre Office (Writer-Word)', 'Professional documents with free software'],
  ['Libre Office (Presentation-PPT)', 'Impressive presentations with zero licence cost'],
  ['Open Office (Calc-Excel)', 'Free spreadsheet software, professional results'],
  ['Open Office (Writer-Word)', 'Polished documents without paying for software'],
  ['Open Office (Presentation-PPT)', 'Win your audience with free presentation software'],
  ['Data Analytics', "Become a Data Analyst, one of India's most hired roles"],
  ['Data Analytics with AI', 'Data skills + AI: the career of the decade'],
  ['Business Analytics', 'Be the one who turns numbers into business decisions'],
  ['Business Analytics with Gen AI', 'Analytics + AI: lead the future of business'],
  ['Machine Learning (ML)', 'Teach machines to think. Build the future'],
  ['Tally', 'Every business needs someone who knows Tally'],
  ['Advanced Excel with Tally Prime', 'Keep the books in Tally. Tell the story in Excel'],
  ['SAP FICO', 'Master the finance system top companies run on'],
  ['SAP Business One', 'Learn the ERP that growing businesses trust'],
  ['SAP MM (User Level)', 'Run purchasing and inventory like the big companies'],
  ['SAP MM (Consultant Level)', 'Become the SAP consultant companies look for'],
  ['SAP SD (User Level)', "Master sales in the world's leading ERP"],
  ['SAP SD (Consultant Level)', 'Step into a high-demand SAP consulting career'],
  ['SAP PP (User Level)', 'Plan production the way large factories do'],
  ['SAP PP (Consultant Level)', 'Set up SAP for the factory floor'],
  ['NetSuite', 'Learn the cloud ERP fast-growing companies love'],
  ['AI-Powered Office & Data Skills', 'AI, Excel, dashboards and automation in one course'],
  ['Python with AI', "The world's most wanted language, now with AI"],
  ['Web App Development (Full Stack)', 'Build real apps, from front end to back end'],
  ['C Programming', 'Every great programmer starts with C'],
  ['C++ Programming', 'The language behind games, browsers and banks'],
  ['Career Communication & Interview Skills Program', 'Speak with confidence. Crack your next interview'],
];
if (D365) LINES_LIST.push(['Microsoft Dynamics 365 Business Central', 'Run the whole business on Microsoft\u2019s own ERP']);
if (OFX) LINES_LIST.push(['MS Office Mastery with Gen AI', 'All of MS Office, basic to advanced, plus Gen AI'],
  ['SAP FICO with MM and SD Integration', 'SAP finance and controlling, linked to purchasing and sales'], ['SAP FICO with MM and SD Integrartion', 'SAP finance and controlling, linked to purchasing and sales']);
let LINES_MAP = null;
const lineFor = t => { if (hasFreeBasic(t)) return HOVER_PREVIEW ? 'Your professional life is not complete without this' : ''; if (!LINES_PREVIEW) return ''; if (!LINES_MAP) LINES_MAP = Object.fromEntries(LINES_LIST.map(([k, v]) => [normT(k), v])); return (!HOME_PREVIEW && /homemaker/i.test(t)) ? '' : (LINES_MAP[normT(t)] || ''); };
const JOBS_SRC = 'Source: Indeed India · Nov 2026';
const JOBS_LIST = [   // [course title, approx. open jobs, skill searched]
  ['Basics of Computer', '30,000+', 'computer'], ['Basic Excel', '28,000+', 'MS Excel'], ['Advanced Excel', '10,000+', 'Advanced Excel'],
  ['Advanced Excel with AI', '10,000+', 'Advanced Excel'], ['Advanced Excel & Gen Ai', '10,000+', 'Advanced Excel'], ['Advanced Excel for HR Professionals', '200+', 'HR MIS'],
  ['Gen AI (ChatGPT, Gemini & Copilot)', '2,000+', 'Gen AI'], ['Claude AI', '2,000+', 'Gen AI'],
  ['MIS Specialist', '6,000+', 'MIS'], ['Advanced MIS Specialist', '6,000+', 'MIS'], ['Advanced MIS Specialist with Gen AI', '6,000+', 'MIS'], ['MIS Specialist with Gen AI', '6,000+', 'MIS'], ['MIS Reporting & Dashboards', '6,000+', 'MIS'],
  ['VBA/Macros', '700+', 'Excel VBA'], ['Google Sheet', '4,000+', 'Google Sheets'], ['Google sheet with Google Form', '4,000+', 'Google Sheets'],
  ['Google Sheets with App script (AUTOMATION)', '4,000+', 'Google Sheets & Apps Script'], ['Google sheets With Looker Studio', '800+', 'Looker Studio'],
  ['Power Query', '1,000+', 'Power Query'], ['Power Pivot', '1,000+', 'Power Query & Power Pivot'], ['Power BI', '6,000+', 'Power BI'], ['Tableau', '3,000+', 'Tableau'],
  ['MS Power Apps', '2,000+', 'Power Apps'], ['MS PowerAutomate', '1,000+', 'Power Automate'], ['MS Access', '3,000+', 'MS Access'], ['SQL', '48,000+', 'SQL'],
  ['MS Word', '4,000+', 'MS Word'], ['MS PowerPoint', '4,000+', 'PowerPoint'], ['MS Outlook', '20,000+', 'MS Office'], ['MS Office', '20,000+', 'MS Office'], ['MS Office with Gen AI', '20,000+', 'MS Office'], ['Complete MS Office', '20,000+', 'MS Office'], ['MS Visio', '300+', 'Visio'],
  ['Data Analytics', '8,000+', 'Data Analyst'], ['Data Analytics with AI', '8,000+', 'Data Analyst'], ['Business Analytics', '4,000+', 'Business Analyst'], ['Business Analytics with Gen AI', '4,000+', 'Business Analyst'],
  ['Machine Learning (ML)', '16,000+', 'Machine Learning'], ['Tally', '6,000+', 'Tally'], ['SAP FICO', '600+', 'SAP FICO'], ['SAP Business One', '2,000+', 'SAP Business One'],
  ['SAP MM (User Level)', '1,000+', 'SAP MM'], ['SAP MM (Consultant Level)', '1,000+', 'SAP MM'], ['SAP SD (User Level)', '1,000+', 'SAP SD'], ['SAP SD (Consultant Level)', '1,000+', 'SAP SD'],
  ['NetSuite', '200+', 'NetSuite'], ['Python with AI', '20,000+', 'Python'], ['Web App Development (Full Stack)', '4,000+', 'Full Stack Developer'],
  ['C Programming', '3,000+', 'C programming'], ['C++ Programming', '9,000+', 'C++'],
];
let JOBS_MAP = null;
const jobsFor = t => { if (!JOBS_PREVIEW) return null; if (!JOBS_MAP) JOBS_MAP = Object.fromEntries(JOBS_LIST.map(([k, n, s]) => [normT(k), { n, s }])); return JOBS_MAP[normT(t)] || null; };
const TREND_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>';
const hoverMsg = t => {
  const m = lineFor(t), j = jobsFor(t);
  if (!m && !j) return '';
  const jobs = j ? `<div class="hm-j"><div class="hm-big">${TREND_IC}<b>${esc(j.n)}</b></div><div class="hm-lbl"><span class="hm-skill">${esc(j.s)} </span>jobs open in India</div><small class="hm-src">${JOBS_SRC}</small></div>` : '';
  return `<div class="hovmsg${m ? ' msg' : ''}${j ? ' jobs' : ''}" role="note">${m ? `<span class="hm-star" aria-hidden="true">★</span><b class="hm-msg">${esc(m)}</b>${subFor(t) ? `<span class="hm-sub">${esc(subFor(t))}</span>` : ''}` : ''}${jobs}</div>`;
};
/* Real scenario assignments & projects: strip on every course card, box in the course window, band on the Courses page */
const RSP_LIVE = true;   // live 29 Dec 2026, every course
const RSP_ON = RSP_LIVE || /[?&]preview=real\b/.test(location.search);
const RSP_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M8.5 13.5l2.4 2.4 4.6-4.8"/></svg>';
const realCard = () => RSP_ON ? `<div class="rsp">${RSP_IC}<span>Real scenario <b>assignments &amp; projects</b></span></div>` : '';
const realBox = () => RSP_ON ? `<div class="rspb"><div class="rsph">${RSP_IC}<b>Practise on real work, before the real job.</b></div><p>This course includes real scenario assignments and projects. You solve the kind of tasks people handle at work, with your trainer’s help.</p></div>` : '';
const perkCard = t => hasFreeBasic(t) ? `<div class="sapx perk">${GIFT_IC}<span><b>Basic Excel included</b> at no extra cost</span></div>` : '';
const perkBox = t => hasFreeBasic(t) ? `<div class="sapbox perk">${GIFT_IC}<div><b>Basic Excel course included, complimentary.</b><span>New to Excel? Start with our Basic Excel course at no extra cost, then move on to Advanced Excel.</span></div></div>` : '';
/* SAP courses: the fee includes unlimited SAP server access (shown on the card and in the course details) */
const isSap = t => /\bsap\b/i.test(String(t || ''));
const SAPX_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/></svg>';
const sapCard = t => isSap(t) ? `<div class="sapx">${SAPX_IC}<span><b>Course fee includes Unlimited SAP Server Access</b> at no additional cost</span></div>` : '';
const sapBox = t => isSap(t) ? `<div class="sapbox">${SAPX_IC}<div><b>Course Fee Includes Unlimited SAP Server Access at No Additional Cost.</b><span>Practise on a live SAP system as much as you need during the course. No separate server or licence charges.</span></div></div>` : '';
function courseCard(c) {
  const d = CAT[normT(c.title)] || CAT[OUTLINE_ALIAS[normT(c.title)]] || null, mods = modulesFor(c.title);
  const badge = (d && d.badge) || c.badge, off = d && d.fee && d.price < d.fee ? Math.round((1 - d.price / d.fee) * 100) : 0;
  const facts = [c.dur, mods ? mods.length + ' modules' : '', 'Certificate'].filter(Boolean);
  let hl = '';
  if (mods && mods.length > 2) hl = `<div class="hl v">${mods.map(m => esc((mods.length > 3 ? m.replace(/^MS /, '') : m).replace('Advanced ', 'Adv ').replace('Generative AI', 'AI').replace('Machine Learning', 'ML'))).join(' → ')}</div>`;
  else if (d && d.batch && d.batch.start) hl = `<div class="hl g"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>Next batch ${esc(niceDate(d.batch.start))}${d.batch.timing ? ' · ' + esc(d.batch.timing.split(/\s+\d/)[0]) : ''}${d.batch.seats && d.batch.left <= 5 ? ` · only ${d.batch.left} seats left` : ''}</div>`;
  else if (d && d.emi && d.emi.length) hl = `<div class="hl b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>Pay in ${d.emi.join(' or ')} easy parts</div>`;
  else hl = '';
  const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const loc = hl ? `<div class="loc">${PIN}<span>Live online · or classroom in Kolkata</span></div>` : `<div class="hl k">${PIN}<span><b>Live online</b> · or <b>classroom in Kolkata</b></span></div>`;
  const loaded = Object.keys(CAT).length > 0, buy = d ? d.fee > 0 : !loaded;
  const price = d && d.fee ? `<div class="pv"><b>${rupee(d.price)}</b>${off ? `<s>${rupee(d.fee)}</s>` : ''}</div>` : loaded ? `<div class="pv"><span class="ask">Fee on request</span></div>` : '<div class="pv"></div>';
  const links = [mods ? `<a href="#" data-mods="${esc(c.title)}">Modules</a>` : '', PV_DEMOS && demosFor(c.title).length > 1 ? `<a href="${esc(courseLink(c.title))}" data-course="${esc(c.title)}">▶ ${demosFor(c.title).length} Demos</a>` : demoFor(c.title) ? `<a href="#" data-play="${esc(DEMOS.indexOf(demoFor(c.title)))}">▶ Demo</a>` : '',
    outlineFor(c.title) ? `<a href="${esc(outlineFor(c.title))}" download rel="noopener">Outline</a>` : '', (buy ? '' : `<a href="${esc(enquire(c.title))}" target="_blank" rel="noopener">Enquire</a>`), `<a href="${esc(courseLink(c.title))}" data-course="${esc(c.title)}">Details</a>`, `<a href="#" class="shr" data-share="${esc(c.title)}">${SHARE_IC}Share</a>`].filter(Boolean).join('');
  return `<article class="cc4">${coverHtml(c)}${hoverMsg(c.title)}${badge ? `<span class="bdg">${esc(badge)}</span>` : ''}${off ? `<span class="offp">${off}% OFF</span>` : ''}
    <div class="bd">${c.cat ? `<span class="ccat">${esc(c.cat)}</span>` : ''}<h3><a href="${esc(courseLink(c.title))}" data-course="${esc(c.title)}">${esc(c.title)}</a></h3>
    <a class="rt" href="https://search.google.com/local/reviews?placeid=ChIJA2Tq7_ax5zsRdXed0byIdqg" target="_blank" rel="noopener"><b>5.0</b><span class="st" aria-hidden="true">★★★★★</span><span>Google rating</span></a>
    <div class="ft">${facts.map(x => `<span>${esc(x)}</span>`).join('')}</div>${hl ? loc + hl : loc}${realCard()}${sapCard(c.title)}${perkCard(c.title)}
    <div class="pr">${price}${buy ? `<span class="bts"><a class="eq" href="${esc(enquire(c.title))}" target="_blank" rel="noopener" style="--cv:${coverOf(c.title).bg}">Enquire</a>` : ''}<a class="eb" href="${esc(buy ? enroll(c.title) : enquire(c.title))}" target="_blank" rel="noopener" style="--cv:${coverOf(c.title).bg}">${buy ? 'Enroll' : 'Enquire'}</a>${buy ? '</span>' : ''}</div>
    <div class="lk">${links}</div></div></article>`;
}

/* Demo class videos: rows of the "Demo Videos" tab (YouTube or Google Drive links) */
let DEMOS = [];
function loadDemos() {
  if (!/^https:\/\/script\.google\.com\//.test(SITE.api)) return Promise.resolve(DEMOS);
  try { const c = JSON.parse(sessionStorage.getItem('mars_demos1') || 'null'); if (c && Date.now() - c.at < 10 * 60e3) { DEMOS = c.l; return Promise.resolve(DEMOS); } } catch (e) {}
  return sheetGet('demos').then(r => r.json()).then(d => {
    DEMOS = ((d && d.demos) || []).filter(v => v && /^[\w-]+$/.test(v.id) && (v.kind === 'yt' || v.kind === 'drive'));
    try { sessionStorage.setItem('mars_demos1', JSON.stringify({ at: Date.now(), l: DEMOS })); } catch (e) {}
    return DEMOS;
  }).catch(() => DEMOS);
}
const demosFor = title => { const n = normT(title), a = OUTLINE_ALIAS[n]; return DEMOS.filter(v => v.course && (normT(v.course) === n || normT(v.course) === a)); };
const demoFor = title => { const n = normT(title), a = OUTLINE_ALIAS[n]; return DEMOS.find(v => v.course && (normT(v.course) === n || normT(v.course) === a)) || null; };
const thumbOf = v => v.kind === 'yt' ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : `https://drive.google.com/thumbnail?id=${v.id}&sz=w640`;
const embedOf = v => v.kind === 'yt' ? `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1` : `https://drive.google.com/file/d/${v.id}/preview`;
const bookDemo = course => hasApp ? SITE.enquiryApp.replace(/\/?$/, '/') + '#enquire' : wa(`Hi MARS, I would like to book a free demo class${course ? ' for ' + course : ''}.`);
function playDemo(v) {
  let vp = $('#vp');
  if (!vp) {
    vp = document.createElement('div'); vp.className = 'vp'; vp.id = 'vp'; vp.hidden = true;
    vp.setAttribute('role', 'dialog'); vp.setAttribute('aria-modal', 'true'); vp.setAttribute('aria-label', 'Demo class video');
    vp.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><div class="box"><div class="fr"></div><div class="cap"></div></div>';
    document.body.appendChild(vp);
    const close = () => { vp.hidden = true; $('.fr', vp).innerHTML = ''; document.body.style.overflow = ''; };
    $('.x', vp).onclick = close; vp.addEventListener('click', e => { if (e.target === vp) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !vp.hidden) close(); });
  }
  $('.fr', vp).innerHTML = `<iframe src="${esc(embedOf(v))}" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  $('.cap', vp).innerHTML = `<span><b>${esc(v.title)}</b>${v.course ? ' · ' + esc(v.course) : ''}</span>`;
  vp.hidden = false; document.body.style.overflow = 'hidden';
}
document.addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (!b) return; e.preventDefault(); const v = DEMOS[+b.dataset.play]; if (!v) return; $$('.mw').forEach(m => { m.hidden = true; }); playDemo(v); });

/* ===== Share course details =====
   Every course card has a Share link. It opens a window with the full course details (outline, fee, duration,
   next batch, office address, office hours, phone numbers) ready to send on WhatsApp, by email, or both.
   Fee, offer, batch, outline and demo links come live from the Google Sheet; office details from SITE above. */
const SHARE_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
const demoUrl = v => v.kind === 'yt' ? 'https://youtu.be/' + v.id : 'https://drive.google.com/file/d/' + v.id + '/view';
const slugOf = t => normT(String(t || '').replace(/\+\+/g, 'pp')).replace(/ /g, '-');   // C++ -> cpp, so it doesn't share C's link
const courseLink = t => SITE.website + '/course/' + slugOf(t);
const catOf = t => CAT[normT(t)] || CAT[OUTLINE_ALIAS[normT(t)]] || null;
function feeLine(d) {
  if (!d || !d.fee) return '';
  return d.price < d.fee ? `${rupee(d.price)} (${d.off ? d.off + ', ' : 'offer, '}regular ${rupee(d.fee)})` : rupee(d.fee);
}
/* Installments in shared course details: amounts + EMI charge, offers never apply to them (live 19 Dec 2026) */
const SHARE_EMI = true;
/* Short message: the key facts, then the course link, which opens the full details on the website */
function shareText(c, bold) {
  const B = t => bold ? '*' + t + '*' : t, d = catOf(c.title), L = [];
  L.push(B(c.title) + ' – MARS Training & Solution');
  const f = feeLine(d);
  L.push([f ? 'Fee ' + f : 'Fee: please call us', c.dur].filter(Boolean).join(' · '));
  if (d && d.batch && d.batch.start) L.push('Next batch: ' + niceDate(d.batch.start) + (d.batch.timing ? ' · ' + d.batch.timing : ''));
  if (SHARE_EMI && d && d.plans && d.plans.length) {   // installments with their amounts and EMI charge; offers never apply to them
    L.push(B('Pay in installments (EMI):'));
    d.plans.forEach(p => L.push('• ' + p.n + ' installments: ' + p.amounts.map(rupee).join(' + ') + ' = ' + rupee(p.total) + (p.extra ? ' (includes ' + rupee(p.extra) + ' EMI charge)' : '')));
    L.push(d.price < d.fee ? 'The offer price is for full payment only. Installments are on the regular fee of ' + rupee(d.fee) + ' plus the EMI charge; no discount or offer applies to them.' : 'No discount or offer applies to installment payments.');
  }
  L.push('Live online or classroom in Kolkata · Certificate on completion');
  L.push('', B('Full details, course outline, demo class & enroll:'), courseLink(c.title), '');
  L.push('Visit us: CIT Road, Kolkata', '🕘 ' + SITE.hours.join(' | '));
  L.push('📞💬 Call / WhatsApp: ' + SITE.phones.join(' | '));
  return L.join('\n');
}
/* "How your batch runs" box in the course details window: 2 classes a week, 1.5 hours each */
const BATCHBOX_PREVIEW = true;   // shown on every course
const CAL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M8 14h2M14 14h2M8 17.5h2"/></svg>';
function batchBox(c, d) {
  if (!BATCHBOX_PREVIEW) return '';
  const hrs = parseFloat((String(c.dur || '').match(/(\d+(?:\.\d+)?)\s*(?:hours|hrs?)\b/i) || [])[1]);
  const plan = hrs >= 6 ? `<p class="bbp">That's about <b>${Math.round(hrs / 1.5)} live classes</b> in this course, ${hrs} hours in total, with plenty of hands-on practice.</p>` : '';
  return `<div class="bbox"><div class="bbh"><span class="bbi">${CAL_IC}</span><div><b>How your batch runs</b><small>Learn without disturbing your job or college</small></div></div>
    <div class="bbs"><div><b>2</b><span>classes a week</span></div><div><b>1.5 hrs</b><span>per class</span></div><div><b>3 hrs</b><span>live learning a week</span></div></div>
    ${plan}${PACE_NOTE}</div>`;
}
/* "Flexible Pacing – At No Extra Cost" note at the foot of the batch box, in every course window (live 19 Dec 2026) */
const PACE_NOTE = `<div class="bbf"><span class="bbfi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg></span>
  <div><b>Flexible Pacing – At No Extra Cost</b><p>Course duration, number of classes and total hours may vary between one-to-one and batch learning. One-to-one learners may complete the course sooner depending on their learning pace. Any additional classes required to complete a module are included in the course fee, at no extra cost. Most sessions are 1.5 hours, while selected intensive modules may run for 2 hours.</p></div></div>`;
/* Related courses in the course window (SEO plan): real links to each course's own page; a click opens it right here */
function relatedRow(title) {
  if (!SEO) return '';
  const l = (SEO_RELATED[normT(title)] || []).map(t => COURSES.find(x => normT(x.title) === normT(t))).filter(Boolean);
  return l.length ? `<h4>Related courses</h4><p class="cdrel">${l.map(x => `<a href="/course/${slugOf(x.title)}" data-course="${esc(x.title)}">${esc(x.title)}</a>`).join('')}</p>` : '';
}
/* Course details window: opened from a course card or a shared link */
function showCourse(c) {
  let cd = $('#cd');
  if (!cd) {
    cd = document.createElement('div'); cd.className = 'mw cdw'; cd.id = 'cd'; cd.hidden = true;
    cd.setAttribute('role', 'dialog'); cd.setAttribute('aria-modal', 'true');
    document.body.appendChild(cd);
    const close = () => { cd.hidden = true; document.body.style.overflow = ''; if (/\/course\/|[?&]course=/.test(location.href)) history.replaceState(null, '', 'courses.html');
      // a /course/<name> page shows that course's name as its heading (for Google); back to the normal Courses heading once the window closes
      const t = $('#hero-orig'), h = $('#course-h1'); if (t && h) { const p = $('#course-intro'); if (p) p.remove(); const rl = $('#course-rel'); if (rl) rl.remove(); h.replaceWith(t.content.cloneNode(true)); if (t.dataset.title) document.title = t.dataset.title; t.remove(); } };
    cd.addEventListener('click', e => { if (e.target === cd || e.target.closest('.x')) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !cd.hidden) close(); });
  }
  const draw = () => {
    const d = catOf(c.title), mods = modulesFor(c.title), out = outlineFor(c.title), demo = demoFor(c.title), loaded = Object.keys(CAT).length > 0;
    const off = d && d.fee && d.price < d.fee ? Math.round((1 - d.price / d.fee) * 100) : 0;
    const price = d && d.fee ? `<div class="cdp"><b>${rupee(d.price)}</b>${off ? `<s>${rupee(d.fee)}</s><span>${esc(d.off || off + '% off')}</span>` : ''}</div>${off ? '<p class="cdn">Offer price on full payment</p>' : ''}${d.emi && d.emi.length ? `<p class="cdn">Or pay in ${d.emi.join(' or ')} easy installments</p>` : ''}`
      : `<div class="cdp"><span class="ask">${loaded ? 'Fee on request' : 'Loading fee…'}</span></div>`;
    const facts = [['Duration', c.dur], ['Next batch', d && d.batch && d.batch.start ? niceDate(d.batch.start) + (d.batch.timing ? ' · ' + d.batch.timing : '') : ''], ['Mode', 'Live online or classroom in Kolkata'], ['Certificate', 'On completion · ISO 9001:2015 certified institute']].filter(x => x[1]);
    const hl = d && d.hl && d.hl.length ? d.hl : [];
    cd.setAttribute('aria-label', c.title);
    cd.innerHTML = `<div class="card"><button type="button" class="x" aria-label="Close">×</button>
      <small>${esc(c.cat)}</small><h3>${esc(c.title)}</h3><p class="sub">${esc(c.desc)}</p><p class="cdfull"><a href="/course/${slugOf(c.title)}">View full course page</a></p>${JOBREADY ? `<p class="cdj">${JR_ICON}<span><b>Job-oriented course</b> · aligned with current industry demand</span></p>` : ''}
      ${sapBox(c.title)}${perkBox(c.title)}${price}${REFUND_LINK && d && d.fee ? '<p class="cdn cdr"><a href="/refund-policy" target="_blank" rel="noopener">Fee refund &amp; cancellation policy</a></p>' : ''}
      <dl class="cdf">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${realBox()}
      ${batchBox(c, d)}
      ${mods ? `<h4>Modules</h4>${modChips(mods)}` : ''}
      ${hl.length ? `<h4>What you will learn</h4><ul class="cdl">${hl.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${relatedRow(c.title)}
      <div class="act"><a class="btn en" href="${esc(enroll(c.title))}" target="_blank" rel="noopener">Enroll now</a><a class="btn ghost" href="${esc(enquire(c.title))}" target="_blank" rel="noopener">Enquire / free counselling</a>
      ${out ? `<a class="btn ghost" href="${esc(out)}" target="_blank" rel="noopener">Course outline (PDF)</a>` : ''}${PV_DEMOS && demosFor(c.title).length > 1 ? demosFor(c.title).map((v, k) => `<a class="btn ghost dmb" href="#" data-play="${DEMOS.indexOf(v)}">▶ Demo class ${k + 1}${v.title ? ': ' + esc(v.title) : ''}</a>`).join('') : demo ? `<a class="btn ghost" href="#" data-play="${DEMOS.indexOf(demo)}">▶ Watch demo class</a>` : ''}
      <a class="btn ghost" href="#" data-share="${esc(c.title)}">${SHARE_IC}Share</a></div>
      <div class="cdo"><h4>Visit or call us</h4><p>${esc(SITE.address)}</p><p>${SITE.hours.map(esc).join('<br>')}</p>
      <p>${SITE.phones.map(n => `<a href="tel:${n.replace(/[^\d+]/g, '')}">${esc(n)}</a>`).join(' | ')} | <a href="${esc(wa('Hi MARS, I would like to know more about ' + c.title + '.'))}" target="_blank" rel="noopener">WhatsApp</a></p></div></div>`;
  };
  draw(); cd.hidden = false; document.body.style.overflow = 'hidden';
  Promise.all([loadCatalog(), loadOutlines(), loadDemos()]).then(() => { if (!cd.hidden) draw(); });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-course]'); if (!b || e.ctrlKey || e.metaKey) return; e.preventDefault(); const c = COURSES.find(x => x.title === b.dataset.course); if (!c) return; showCourse(c); history.replaceState(null, '', 'courses.html?course=' + slugOf(c.title)); });
async function showShare(c) {
  const cdw = $('#cd'); if (cdw) cdw.hidden = true;
  let sw = $('#sw');
  if (!sw) {
    sw = document.createElement('div'); sw.className = 'mw sw'; sw.id = 'sw'; sw.hidden = true;
    sw.setAttribute('role', 'dialog'); sw.setAttribute('aria-modal', 'true');
    document.body.appendChild(sw);
    const close = () => { sw.hidden = true; document.body.style.overflow = ''; };
    sw.addEventListener('click', e => { if (e.target === sw || e.target.closest('.x')) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !sw.hidden) close(); });
  }
  sw.setAttribute('aria-label', 'Share ' + c.title);
  sw.innerHTML = `<div class="card"><button type="button" class="x" aria-label="Close">×</button><small>Share course details</small><h3>${esc(c.title)}</h3><p class="sub">Getting the latest fee and batch…</p></div>`;
  sw.hidden = false; document.body.style.overflow = 'hidden';
  await Promise.all([loadCatalog(), loadOutlines(), loadDemos()]);
  const text = shareText(c, true), plain = shareText(c, false), subject = c.title + ' – course details | MARS Training & Solution';
  sw.innerHTML = `<div class="card"><button type="button" class="x" aria-label="Close">×</button>
    <small>Share course details</small><h3>${esc(c.title)}</h3>
    <p class="sub">Sends the fee, duration and next batch with a link that opens this course on our website: full outline, demo class, office address, timings and Enroll button. Add a number or email to send it straight to that person, or leave them empty to pick a contact.</p>
    <div class="sf"><label>WhatsApp number<input type="tel" id="swNo" inputmode="tel" placeholder="e.g. 98765 43210" autocomplete="tel"></label>
    <label>Email<input type="email" id="swMail" placeholder="name@example.com" autocomplete="email"></label></div>
    <div class="sb"><button type="button" class="btn sbw" data-s="wa">WhatsApp</button><button type="button" class="btn sbe" data-s="em">Email</button><button type="button" class="btn sbb" data-s="both">WhatsApp + Email</button></div>
    <div class="sb2"><button type="button" data-s="copy">Copy text</button>${navigator.share ? '<button type="button" data-s="more">More apps</button>' : ''}</div>
    <p class="msg" role="status"></p>
    <details><summary>See the message</summary><pre>${esc(plain)}</pre></details></div>`;
  const no = $('#swNo', sw), mail = $('#swMail', sw), msg = $('.msg', sw);
  const waLink = () => { let n = no.value.replace(/\D/g, ''); if (n.length === 10) n = '91' + n; else if (n.length === 11 && n[0] === '0') n = '91' + n.slice(1); return 'https://wa.me/' + (n.length >= 11 ? n : '') + '?text=' + encodeURIComponent(text); };
  const mailLink = () => 'mailto:' + encodeURIComponent(mail.value.trim()) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(plain);
  const bad = () => { const n = no.value.replace(/\D/g, ''); if (n && n.length < 10) { msg.textContent = 'Please check the WhatsApp number (10 digits).'; no.focus(); return true; }
    if (mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { msg.textContent = 'Please check the email address.'; mail.focus(); return true; } return false; };
  $$('[data-s]', sw).forEach(b => b.addEventListener('click', async () => {
    const k = b.dataset.s; msg.textContent = '';
    if ((k === 'wa' || k === 'em' || k === 'both') && bad()) return;
    if (k === 'wa') window.open(waLink(), '_blank', 'noopener');
    if (k === 'em') location.href = mailLink();
    if (k === 'both') { window.open(waLink(), '_blank', 'noopener'); setTimeout(() => { location.href = mailLink(); }, 400); msg.textContent = 'WhatsApp opened in a new tab and your email app is opening with the same details.'; }
    if (k === 'copy') { try { await navigator.clipboard.writeText(plain); msg.textContent = 'Copied. Paste it anywhere.'; } catch (e) { msg.textContent = 'Could not copy. Open "See the message" and copy it from there.'; } }
    if (k === 'more') { try { await navigator.share({ title: subject, text: plain }); } catch (e) {} }
  }));
  no.focus();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-share]'); if (!b) return; e.preventDefault(); const c = COURSES.find(x => x.title === b.dataset.share); if (c) showShare(c); });
function demosHome() {
  const sec = $('#demos'), grid = $('#demoGrid'); if (!sec || !grid) return;
  $$('[data-demo-book]').forEach(a => { a.href = bookDemo(''); });
  loadDemos().then(l => {
    if (!l.length) return;
    grid.innerHTML = (PV_DEMOS ? l : l.slice(0, 8)).map((v, i) => `<button type="button" class="demo" data-play="${i}"><span class="th" style="background-image:url('${esc(thumbOf(v))}')"><span class="pl"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></span>${v.dur ? `<span class="du">${esc(v.dur)}</span>` : ''}</span><span class="bd">${v.course ? `<small>${esc(v.course)}</small>` : ''}<b>${esc(v.title)}</b>${v.trainer ? `<span class="tr">Trainer: ${esc(v.trainer)}</span>` : ''}</span></button>`).join('');
    sec.hidden = false;
    if (SHOWCASE) hSlider(grid);
  });
}

/* Gallery: year filter, photo grid and full-screen viewer */
function galleryPage() {
  const G = (window.GALLERY || []).slice();
  const groups = [['All', () => true], ['2022 – 2026', e => e.y >= 2022], ['2019 – 2021', e => e.y >= 2019 && e.y <= 2021], ['2015 – 2018', e => e.y >= 2015 && e.y <= 2018], ['Before 2015', e => e.y < 2015]];
  let cur = 0, shown = [], idx = 0, sub = 'all', tab = /certif/i.test(location.hash) ? 'cert' : 'corp';
  const chips = $('#gchips'), gal = $('#gal'), count = $('#gcount'), lb = $('#lb'), img = $('#lbi'), cap = $('#lbc');
  // Albums whose Drive folder name has "Certif" in it (e.g. "Certified learners") go to the Certified learners tab
  const isCert = e => /certif/i.test(e.t), certi = $('#certi'), gtools = $('.gtools');
  const gtabs = $$('.gtabs [role=tab]');
  const cch = $('#cchips'); if (cch) cch.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sub = b.dataset.sub; draw(); });
  gtabs.forEach(t => t.addEventListener('click', () => { tab = t.dataset.tab; history.replaceState(null, '', tab === 'cert' ? '#certified' : location.pathname); draw(); }));
  chips.innerHTML = groups.map((g, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${g[0]}</button>`).join('');
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.i; $$('button', chips).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  const label = e => [e.s, e.d].filter(Boolean).join(' · ');
  function draw() {
    const corp = G.filter(e => !isCert(e)), certP = G.filter(isCert).reduce((l, e) => l.concat(e.p), []);
    gtabs.forEach(t => t.setAttribute('aria-selected', t.dataset.tab === tab));
    const c1 = $('#gtc1'), c2 = $('#gtc2'); if (c1) c1.textContent = corp.length; if (c2) c2.textContent = certP.length;
    const tabsWrap = $('.gtabs'); if (tabsWrap) { tabsWrap.hidden = !certP.length; tabsWrap.classList.remove('wait'); }
    if (!certP.length) tab = 'corp';
    if (certi) certi.hidden = tab !== 'cert'; if (gtools) gtools.hidden = tab === 'cert';
    const h1 = $('.page-hero h1'), hp = $('.page-hero p'); if (h1 && !h1.dataset.corp) { h1.dataset.corp = h1.innerHTML; hp.dataset.corp = hp.innerHTML; }
    if (h1) { h1.innerHTML = tab === 'cert' ? 'Our learners, <span class="grad">certified.</span>' : h1.dataset.corp; hp.innerHTML = tab === 'cert' ? 'Students who completed their course at MARS and proudly received their certificate.' : hp.dataset.corp; }
    if (tab === 'cert') {
      const albums = G.filter(isCert), kinds = [['all', 'All', albums], ['col', 'Collages', albums.filter(e => !/photo/i.test(e.t + ' ' + e.s))], ['pho', 'Photos', albums.filter(e => /photo/i.test(e.t + ' ' + e.s))]].filter(k => k[2].length);
      if (!kinds.some(k => k[0] === sub)) sub = 'all';
      const pick = (kinds.find(k => k[0] === sub) || kinds[0])[2], list = [];
      pick.forEach(e => e.p.forEach(s => list.push({ s, fx: /photo/i.test(e.t + ' ' + e.s) })));
      const cc = $('#cchips'); if (cc) cc.innerHTML = kinds.length > 2 ? kinds.map(k => `<button type="button" data-sub="${k[0]}" aria-pressed="${k[0] === sub}">${k[1]} <b>${k[2].reduce((n, e) => n + e.p.length, 0)}</b></button>`).join('') : '';
      shown = [];
      gal.innerHTML = `<div class="cgrid">${list.map(({ s: s0, fx }) => { const s = typeof s0 === 'string' ? { src: s0, full: s0 } : s0, i = shown.push({ src: s.full, t: 'Certified learner', l: 'MARS Training & Solution' }) - 1;
        return `<button type="button" class="ph${fx ? ' fx' : ''}" data-k="${i}"><img src="${esc(s.src)}" alt="MARS learner with course certificate" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.ph').remove()"></button>`; }).join('')}</div>`;
      const tot = $('#gtotal'); if (tot) tot.innerHTML = 'Certified by <b>MARS</b>';
      return;
    }
    const ev = corp.filter(groups[cur][1]); shown = [];
    gal.innerHTML = ev.map(e => {
      const items = e.p.map(src => { const s = typeof src === 'string' ? { src, full: src } : src, i = shown.push({ src: s.full, t: e.t, l: label(e) }) - 1;
        return `<button type="button" class="ph" data-k="${i}"><img src="${esc(s.src)}" alt="${esc(e.t)} Training" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.ph').remove()"></button>`; }).join('');
      return `<article class="ev"><header><h3>${esc(e.t)}</h3><span>${esc(label(e))}</span><em>${e.p.length} photo${e.p.length > 1 ? 's' : ''}</em></header><div class="phs n${Math.min(e.p.length, 4)}">${items}</div></article>`;
    }).join('');
    count.textContent = ev.length + (ev.length === 1 ? ' programme' : ' programmes');
    const tot = $('#gtotal'); if (tot) tot.innerHTML = `<b>${corp.length}</b> programmes · ${corp.reduce((n, e) => n + e.p.length, 0)} photos`;   // top badge: all albums, incl. Drive uploads
  }
  function open(k) { idx = (k + shown.length) % shown.length; const s = shown[idx]; img.src = s.src; img.alt = s.t; cap.innerHTML = `<b>${esc(s.t)}</b> ${esc(s.l)} <i>${idx + 1} / ${shown.length}</i>`; lb.hidden = false; document.body.style.overflow = 'hidden'; }
  function close() { lb.hidden = true; document.body.style.overflow = ''; }
  gal.addEventListener('click', e => { const b = e.target.closest('.ph'); if (b) open(+b.dataset.k); });
  $('#lbx').addEventListener('click', close);
  $('#lbp').addEventListener('click', () => open(idx - 1));
  $('#lbn').addEventListener('click', () => open(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') open(idx - 1); if (e.key === 'ArrowRight') open(idx + 1); });
  let x0 = null; lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) open(idx + (dx < 0 ? 1 : -1)); x0 = null; });
  // Photos added to the Google Drive folder "MARS Website Gallery" (one sub-folder per programme) show up here automatically.
  // The list comes from the website's saved copy (/api/gallery, instant); Apps Script directly only if that fails.
  // The first drawing waits for it (at most 0.9 s) so Drive albums appear together with the rest instead of popping in later.
  const pic = (id, w) => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w}`;
  const viaScript = () => /^https:\/\/script\.google\.com\//.test(SITE.api) ? fetch(SITE.api + '?action=gallery').then(r => r.json()) : null;
  const merge = d => {
    const add = ((d && d.events) || []).filter(e => e.ids && e.ids.length).map(e => ({ t: e.t, s: e.s, d: e.d, y: Number(e.y) || new Date().getFullYear(), drive: 1, p: e.ids.map(id => ({ src: pic(id, 800), full: pic(id, 1800) })) }));
    add.forEach(e => { const same = G.find(x => x.t.toLowerCase() === e.t.toLowerCase() && x.y === e.y); if (same) same.p = e.p.concat(same.p); else G.push(e); });
    G.sort((a, b) => b.y - a.y || (b.drive || 0) - (a.drive || 0));   // newest year first; within a year, Drive uploads first
    return add.length;
  };
  // seen earlier in this visit: drawn at once from the kept copy, so nothing moves
  const KEEP = 'mars_gal1';
  try { const k = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); if (k && Date.now() - k.at < 10 * 60e3) { merge(k.d); draw(); return; } } catch (e) {}
  const load = fetch('/api/gallery').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => { try { if (d && d.events && d.events.length) sessionStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), d })); } catch (e) {} return d; }).catch(viaScript).then(merge).catch(() => 0);
  let drawn = false;
  const first = setTimeout(() => { if (!drawn) { drawn = true; draw(); } }, 900);
  load.then(n => { clearTimeout(first); if (!drawn || n) { drawn = true; draw(); } });
}

/* Join as a Trainer: sends the form and resume to the Google Sheet through Apps Script */
function joinPage() {
  const form = $('#jform'), err = $('#jerr'), btn = $('#jbtn');
  const fail = m => { err.textContent = m; err.hidden = false; btn.disabled = false; btn.textContent = 'Send application'; };
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true;
    const d = Object.fromEntries(new FormData(form)); const file = form.resume.files[0];
    if (!String(d.name).trim()) return fail('Please enter your name.');
    if (!String(d.gender || '').trim()) return fail('Please select your sex.');
    if (String(d.phone).replace(/\D/g, '').slice(-10).length !== 10) return fail('Please enter a 10-digit mobile number.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.email).trim())) return fail('Please enter a valid email address.');
    if (!String(d.skills).trim()) return fail('Please tell us which courses you can teach.');
    if (!file) return fail('Please attach your resume.');
    if (!/\.(pdf|docx?)$/i.test(file.name)) return fail('Please attach your resume as a PDF or Word file.');
    if (file.size > 5 * 1024 * 1024) return fail('The resume is larger than 5 MB. Please attach a smaller file.');
    if (!/^https:\/\/script\.google\.com\//.test(SITE.api)) return fail('Online applications are not set up yet. Please email your resume to ' + SITE.email + '.');
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(file); });
      delete d.resume;
      const res = await fetch(SITE.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...d, action: 'submitTrainer', resume: { name: file.name, data } }) }).then(r => r.json());
      if (!res.ok) return fail(res.error || 'Something went wrong. Please try again.');
      form.hidden = true; $('#jdone').hidden = false; $('#jdone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (x) { fail('Could not send. Check your internet connection, or email your resume to ' + SITE.email + '.'); }
  });
}

/* "Are You Hiring?" employer job requirement form on the Jobs page (live 19 Dec 2026). Apps Script (action submitEmployer) saves it
   to the "Employer Requirements" tab first, keeps any JD file in Drive, then emails it to mars.admission@gmail.com with the file attached. */
function employerForm() {
  const form = $('#eform'); if (!form) return;
  const err = $('#eerr'), btn = $('#ebtn'), done = $('#edone'), MAIL = 'mars.admission@gmail.com';
  const newId = () => { try { return crypto.randomUUID(); } catch (e) { return Date.now().toString(36) + Math.random().toString(36).slice(2); } };
  let sid = newId(), started = Date.now(), busy = false;   // sid: the same id on a retry, so one requirement is never saved twice
  const mob = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); else if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; };
  const clear = lab => { lab.classList.remove('bad'); const m = lab.querySelector('.fe'); if (m) m.remove(); const el = lab.querySelector('input,select,textarea'); if (el) el.removeAttribute('aria-invalid'); };
  const mark = (name, msg) => { const el = form.elements[name], lab = el.closest('label'); lab.classList.add('bad'); el.setAttribute('aria-invalid', 'true');
    const m = document.createElement('span'); m.className = 'fe'; m.textContent = msg; lab.appendChild(m); };
  form.addEventListener('input', e => { const lab = e.target.closest('label'); if (lab && lab.classList.contains('bad')) clear(lab); });
  form.addEventListener('change', e => { const lab = e.target.closest('label'); if (lab && lab.classList.contains('bad')) clear(lab); });
  const reset = () => { busy = false; btn.disabled = false; btn.textContent = 'Submit requirement'; };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return;
    err.hidden = true; form.querySelectorAll('label.bad').forEach(clear);
    const v = n => String(form.elements[n].value || '').trim(), bad = [], add = (n, m) => { if (!bad.some(b => b[0] === n)) bad.push([n, m]); };
    if (!v('company')) add('company', 'Please enter the company or organisation name.');
    if (!v('person')) add('person', 'Please enter the contact person\u2019s name.');
    if (!v('email')) add('email', 'Please enter your official email address.');
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v('email'))) add('email', 'Please enter a valid email address, e.g. name@company.com.');
    if (!v('mobile')) add('mobile', 'Please enter a mobile number.');
    else if (!/^[6-9]\d{9}$/.test(mob(v('mobile')))) add('mobile', 'Please enter a valid 10-digit mobile number.');
    if (!v('title')) add('title', 'Please enter the job title or position.');
    if (!v('location')) add('location', 'Please enter the job location.');
    if (!/^\d{1,4}$/.test(v('vacancies')) || +v('vacancies') < 1) add('vacancies', 'Please enter the number of vacancies (1 or more).');
    if (!v('skills')) add('skills', 'Please list the skills required.');
    if (!v('description')) add('description', 'Please describe the job and its requirements.');
    else if (v('description').length < 20) add('description', 'Please add a few more details about the role.');
    const file = form.jd.files[0];
    if (file && !/\.(pdf|docx?)$/i.test(file.name)) add('jd', 'Please attach a PDF or Word file.');
    else if (file && file.size > 5 * 1024 * 1024) add('jd', 'This file is larger than 5 MB. Please attach a smaller file.');
    if (bad.length) { bad.forEach(b => mark(b[0], b[1])); form.elements[bad[0][0]].focus(); err.textContent = bad.length === 1 ? 'Please check the highlighted field.' : 'Please check the ' + bad.length + ' highlighted fields.'; err.hidden = false; return; }
    if (!/^https:\/\/script\.google\.com\//.test(SITE.api)) { err.textContent = 'Online submissions are not available right now. Please email your requirement to ' + MAIL + '.'; err.hidden = false; return; }
    busy = true; btn.disabled = true; btn.textContent = 'Submitting\u2026';
    try {
      const d = Object.fromEntries(new FormData(form)); delete d.jd; d.mobile = mob(d.mobile);
      const jd = file ? { name: file.name, data: await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(file); }) } : null;
      const res = await fetch(SITE.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...d, action: 'submitEmployer', jd, sid, t: Date.now() - started }) }).then(r => r.json());
      if (!res || !res.ok) { err.textContent = (res && res.error) || 'Something went wrong. Please try again.'; err.hidden = false; return reset(); }
      const ref = $('#eref'); ref.hidden = !res.ref; ref.textContent = res.ref ? 'Your reference number: ' + res.ref : '';
      form.hidden = true; done.hidden = false; done.scrollIntoView({ behavior: 'smooth', block: 'center' }); busy = false;
    } catch (x) { err.textContent = 'Could not submit. Please check your internet connection and try again, or email your requirement to ' + MAIL + '.'; err.hidden = false; reset(); }
  });
  $('#eagain').addEventListener('click', () => { form.reset(); sid = newId(); started = Date.now(); reset(); done.hidden = true; form.hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

/* Job openings: read from the "Job Openings" tab of the Google Sheet through Apps Script */
function jobsPage(sel, limit) {
  const box = $(sel); if (!box) return;
  const empty = '<div class="none">No openings right now. New jobs are added regularly, so check back soon or follow us on <a href="https://www.linkedin.com/company/mars-training-solution/" target="_blank" rel="noopener">LinkedIn</a>.</div>';
  if (!window.DEMO_JOBS && !/^https:\/\/script\.google\.com\//.test(SITE.api)) { if (!limit) box.innerHTML = empty; return; }
  const nice = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
  const waNo = n => { const d = String(n || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d || SITE.whatsapp; };
  (window.DEMO_JOBS ? Promise.resolve(window.DEMO_JOBS) : sheetGet('jobs', { cache: 'no-store' }).then(r => r.json())).then(d => {
    let list = (d && d.jobs) || [];
    if (limit) { if (!list.length) return; list = list.slice(0, limit); box.closest('section').hidden = false; }
    if (!list.length) { box.innerHTML = empty; return; }
    box.innerHTML = list.map((j, i) => {
      const msg = `Hi MARS, I want to apply for the ${j.title || 'job'}${j.company ? ' at ' + j.company : ''} position. I am sharing my CV.`;
      const row = (k, v) => v ? `<li><b>${k}</b><span>${esc(v)}</span></li>` : '';
      return `<article class="job">
        ${j.flyer ? `<button type="button" class="jf" data-i="${i}" aria-label="View flyer"><img src="${esc(j.flyer)}" alt="${esc(j.title)} job flyer" loading="lazy" onerror="this.closest('.jf').remove()"></button>` : ''}
        <div class="jb">
          ${j.posted ? `<small>Posted ${esc(nice(j.posted))}${j.last ? ' · Apply by ' + esc(nice(j.last)) : ''}</small>` : (j.last ? `<small>Apply by ${esc(nice(j.last))}</small>` : '')}
          ${j.title ? `<h3>${esc(j.title)}</h3>` : ''}${j.company ? `<p class="co">${esc(j.company)}${j.location ? ' · ' + esc(j.location) : ''}</p>` : ''}
          ${j.salary ? `<p class="sal">${esc(j.salary)}</p>` : ''}
          <ul>${row('Timing', j.timing)}${row('Eligibility', j.eligibility)}${row('Skills', j.skills)}${row('Work', j.details)}</ul>
          <div class="ja"><a class="btn wa-btn" href="https://wa.me/${waNo(j.apply)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Apply on WhatsApp</a>${j.flyer ? `<button type="button" class="btn line" data-i="${i}">View flyer</button>` : ''}</div>
        </div></article>`;
    }).join('');
    const lb = $('#lb');
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b) return; const j = list[+b.dataset.i];
      if (!lb) { window.open(j.flyerFull || j.flyer, '_blank', 'noopener'); return; }
      $('#lbi').src = j.flyer; $('#lbi').alt = j.title; $('#lbc').innerHTML = `<b>${esc(j.title)}</b> ${esc(j.company || '')}`;
      lb.hidden = false; document.body.style.overflow = 'hidden';
    });
    if (lb) { const close = () => { lb.hidden = true; document.body.style.overflow = ''; }; $('#lbx').onclick = close; lb.onclick = e => { if (e.target === lb) close(); }; addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); }); }
  }).catch(() => { if (!limit) box.innerHTML = '<div class="none">Could not load job openings right now. Please try again later, or <a href="' + esc(wa('Hi MARS, are there any job openings?')) + '" target="_blank" rel="noopener">ask us on WhatsApp</a>.</div>'; });
}

/* Corporate enquiry: the questions come from the "Corporate Form" tab of the Google Sheet */
const CORP_FALLBACK = [
  { q: 'Company / Organisation name', type: 'text', required: true }, { q: 'Contact person', type: 'text', required: true },
  { q: 'Designation', type: 'text', help: 'e.g. HR Manager, L&D Head' }, { q: 'Work email', type: 'email', required: true },
  { q: 'Mobile number', type: 'phone', required: true }, { q: 'City / Location', type: 'text', required: true },
  { q: 'Number of participants', type: 'number', required: true },
  { q: 'Training required', type: 'multi', required: true, options: COURSES.map(c => c.title).concat('Other'), help: 'Not in the list? Tick Other and type it' },
  { q: 'Training mode', type: 'radio', required: true, options: ['On-site at our office', 'Live online', 'At MARS training centre', 'Hybrid'] },
  { q: 'Preferred start date', type: 'date' }, { q: 'Requirements / message', type: 'textarea' }];
function corporatePage() {
  const form = $('#cform'), box = $('#cfields'), err = $('#cerr'), btn = $('#cbtn');
  let fields = []; const btnText = btn.textContent;
  const id = i => 'cf' + i, isOther = o => /^other\b/i.test(String(o).trim());
  const othBox = i => `<input class="othtxt" id="${id(i)}o" type="text" maxlength="300" placeholder="Please specify…" hidden>`;
  function draw(list) {
    fields = list;
    box.innerHTML = list.map((f, i) => {
      const req = f.required ? ' <em>*</em>' : '', help = f.help ? `<span class="help">${esc(f.help)}</span>` : '', nm = `name="${id(i)}"`;
      const opts = f.options || [], oth = opts.find(isOther), main = opts.filter(o => !isOther(o)), big = main.length > 8;
      if (f.type === 'multi') return `<fieldset class="wide" data-i="${i}"><legend>${esc(f.q)}${req} <span class="mcount" id="${id(i)}n"></span></legend>${help}
        ${big ? `<input class="mfind" type="search" placeholder="Search…" data-find="${i}">` : ''}
        <div class="${big ? 'mlist' : 'opts'}">${main.map(o => `<label class="${big ? '' : 'opt'}"><input type="checkbox" ${nm} value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div>
        ${oth ? `<div class="opts othrow"><label class="opt"><input type="checkbox" ${nm} value="${esc(oth)}"><span>${esc(oth)}</span></label></div>${othBox(i)}` : ''}</fieldset>`;
      if (f.type === 'radio') return `<fieldset class="wide" data-i="${i}"><legend>${esc(f.q)}${req}</legend>${help}<div class="opts">${opts.map(o => `<label class="opt"><input type="radio" ${nm} value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div>${oth ? othBox(i) : ''}</fieldset>`;
      if (f.type === 'textarea') return `<label class="wide"><span>${esc(f.q)}${req}</span><textarea ${nm} rows="4" placeholder="${esc(f.help || '')}"></textarea></label>`;
      if (f.type === 'select') return `<label><span>${esc(f.q)}${req}</span><select ${nm}><option value="">Select</option>${opts.map(o => `<option>${esc(o)}</option>`).join('')}</select>${help}${oth ? othBox(i) : ''}</label>`;
      const t = { email: 'email', phone: 'tel', number: 'number', date: 'date' }[f.type] || 'text';
      const extra = f.type === 'phone' ? ' inputmode="tel" autocomplete="tel"' : f.type === 'email' ? ' autocomplete="email"' : f.type === 'number' ? ' min="0" inputmode="numeric"' : '';
      return `<label><span>${esc(f.q)}${req}</span><input type="${t}" ${nm}${extra} placeholder="${f.type === 'date' ? '' : esc(f.help || '')}"></label>`;
    }).join('');
  }
  box.addEventListener('input', e => {
    const fi = e.target.dataset.find;
    if (fi !== undefined) { const q = e.target.value.toLowerCase(); $$('.mlist label', e.target.parentNode).forEach(l => { l.hidden = q && !l.textContent.toLowerCase().includes(q); }); }
  });
  const preselect = () => (document.body.dataset.want || '').split('|').filter(Boolean).forEach(w => {   // module pages tick their own programme
    const c = $$('input[type=checkbox]', box).find(x => x.value.trim().toLowerCase() === w.trim().toLowerCase());
    if (c) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); c.closest('.mlist') && (c.closest('.mlist').scrollTop = Math.max(0, c.closest('label').offsetTop - c.closest('.mlist').offsetTop - 20)); }
  });
  const picked = i => $$(`[name="${id(i)}"]`, form).some(x => (x.tagName === 'SELECT' || x.checked) && isOther(x.value));
  box.addEventListener('change', e => {
    const fs = e.target.closest('fieldset');
    if (fs && e.target.type === 'checkbox') { const n = $$('input:checked', fs).length; $('#' + id(fs.dataset.i) + 'n').textContent = n ? n + ' selected' : ''; }
    const m = /^cf(\d+)$/.exec(e.target.name || ''), t = m && $('#' + id(m[1]) + 'o');
    if (t) { const on = picked(+m[1]); t.hidden = !on; if (on && e.target.value && isOther(e.target.value)) t.focus(); }
  });
  const api = /^https:\/\/script\.google\.com\//.test(SITE.api);
  (api ? sheetGet('corpform').then(r => r.json()) : Promise.reject()).then(d => {
    if (!d || !d.ok || !d.fields || !d.fields.length) throw 0;
    if (d.title) $('#ctitle').textContent = d.title; if (d.intro) $('#cintro').textContent = d.intro; if (d.success) $('#cok').textContent = d.success;
    draw(d.fields); preselect();
  }).catch(() => { draw(CORP_FALLBACK); preselect(); });
  const fail = m => { err.textContent = m; err.hidden = false; btn.disabled = false; btn.textContent = btnText; err.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true;
    const answers = {};
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i], els = $$(`[name="${id(i)}"]`, form);
      let v = f.type === 'multi' ? els.filter(x => x.checked).map(x => x.value) : f.type === 'radio' ? (els.find(x => x.checked) || {}).value || '' : (els[0] ? els[0].value.trim() : '');
      const ot = $('#' + id(i) + 'o');
      if (ot && picked(i)) {
        const txt = ot.value.trim();
        if (!txt) { ot.hidden = false; ot.focus(); return fail('Please type what you need under "Other" for: ' + f.q); }
        v = Array.isArray(v) ? v.map(x => isOther(x) ? 'Other: ' + txt : x) : 'Other: ' + txt;
      }
      if (f.required && (Array.isArray(v) ? !v.length : !v)) return fail('Please fill in: ' + f.q);
      if (v && f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return fail('Please enter a valid email address.');
      if (v && f.type === 'phone' && v.replace(/\D/g, '').length < 10) return fail('Please enter a valid 10-digit mobile number.');
      answers[f.q] = v;
    }
    const mf = fields.find(f => f.type === 'textarea');
    if (mf && VISIT) answers[mf.q] = [answers[mf.q], '[Website: ' + VISIT + ' | enquiry page: ' + location.pathname + ']'].filter(Boolean).join('\n\n');
    if (!api) return fail('Online enquiries are not set up yet. Please email contactus@marstraining.in.');
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const res = await fetch(SITE.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'submitCorporate', answers, website: form.website.value }) }).then(r => r.json());
      if (!res.ok) return fail(res.error || 'Something went wrong. Please try again.');
      form.hidden = true; $('#cdone').hidden = false; $('#cdone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (x) { fail('Could not send. Check your internet connection, or email contactus@marstraining.in.'); }
  });
}


/* Trainers: filter buttons, and cards read from the "Trainers" tab of the Google Sheet through Apps Script.
   If the sheet can't be reached, the cards already written in index.html stay as they are. */
/* Trainers below the founder: the panel pins while the page scrolls down, and the cards slide sideways one by one
   (each card rests a moment before the next slides in). Phones get a simple vertical list. */
/* Faculty deck: the panel pins while the page scrolls; the front card flies off to the left and the next rises from the stack */
function deckScroll(pin) {
  if (!pin) return;
  const st = $('.dk-sticky', pin), deck = $('.dk-deck', pin), cur = $('.dk-cur', pin), tot = $('.dk-tot', pin), now = $('.dk-now', pin), line = $('.dk-line i', pin);
  const mq = matchMedia('(max-width: 900px)');
  let cards = [], per = 600, top = 90, last = -1;
  const ease = f => { if (f <= .2) return 0; if (f >= .8) return 1; const t = (f - .2) / .6; return t * t * (3 - 2 * t); };
  const paint = x => {
    cards.forEach((c, i) => {
      const d = i - x; let tf, op, z;
      if (d < 0) { const t = Math.min(-d, 1); tf = `translate3d(${-t * 38}%,${-t * 26}%,0) rotate(${-t * 14}deg) scale(${1 - t * .08})`; op = Math.max(0, 1 - t * 1.7); z = 200 + i; }
      else { const k = Math.min(d, 3.2); tf = `translate3d(${k * 34}px,${k * 14}px,0) scale(${1 - k * .055}) rotate(${k * 2.2}deg)`; op = d > 3 ? Math.max(0, 1 - (d - 3) * 2) : 1; z = 100 - i; }
      c.style.transform = tf; c.style.opacity = op.toFixed(3); c.style.zIndex = z; c.style.setProperty('--dim', Math.min(Math.max(d, 0), 3) * .16);
    });
    const a = Math.min(Math.round(x), cards.length - 1);
    if (a !== last && cards[a]) { last = a; cur.textContent = String(a + 1).padStart(2, '0'); $('b', now).textContent = cards[a].dataset.name; $('span', now).textContent = cards[a].dataset.role; cur.classList.remove('pop'); void cur.offsetWidth; cur.classList.add('pop'); }
    line.style.width = (cards.length > 1 ? x / (cards.length - 1) * 100 : 100) + '%';
  };
  const upd = () => { if (pin.classList.contains('dk-flat') || !cards.length) return;
    const sc = Math.min(Math.max(top - pin.getBoundingClientRect().top, 0), per * (cards.length - 1)), p = sc / per, i = Math.min(Math.floor(p), Math.max(cards.length - 2, 0));
    paint(cards.length > 1 ? i + ease(p - i) : 0); };
  const layout = () => {
    cards = $$('.dk-card', deck).filter(c => !c.hidden); tot.textContent = String(cards.length).padStart(2, '0'); last = -1;
    $$('.dk-no', deck).forEach(e => e.parentNode.parentNode.hidden || (e.textContent = String(cards.indexOf(e.closest('.dk-card')) + 1).padStart(2, '0')));
    const h = $('header.head'); top = h ? Math.round(h.getBoundingClientRect().height) : 80;
    if (mq.matches) { pin.classList.add('dk-flat'); pin.style.height = ''; $$('.dk-card', deck).forEach(c => { c.style.transform = c.style.opacity = c.style.zIndex = ''; }); if (!deck.dataset.hs) hSlider(deck); return; }
    pin.classList.remove('dk-flat'); st.style.top = top + 'px'; st.style.height = `calc(100vh - ${top}px)`;
    per = Math.max(460, Math.round(innerHeight * .75)); pin.style.height = `calc(100vh - ${top}px + ${per * Math.max(cards.length - 1, 0)}px)`;
    upd();
  };
  $$('.dk-nav button', pin).forEach(b => b.addEventListener('click', () => scrollBy({ top: Number(b.dataset.d) * per, behavior: 'smooth' })));
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', layout); pin.addEventListener('dk:refresh', layout);
  layout(); setTimeout(layout, 800);
}
function pinScroll(pin) {
  if (!pin) return;
  const st = $('.ts-sticky', pin), tr = $('.ts-track', pin), fill = $('.hs-prog i', pin), cnt = $('.ts-count', pin);
  const mq = matchMedia('(max-width: 900px)'), GAP = 24;
  let n = 0, per = 0, top = 90, step = 0;
  const ease = f => { if (f <= .18) return 0; if (f >= .82) return 1; const t = (f - .18) / .64; return t * t * t * (t * (t * 6 - 15) + 10); };
  const upd = () => {
    if (pin.classList.contains('ts-flat') || n < 2) return;
    const total = per * (n - 1), sc = Math.min(Math.max(top - pin.getBoundingClientRect().top, 0), total), p = sc / per;
    const i = Math.min(Math.floor(p), n - 2), x = i + ease(p - i);
    tr.style.transform = `translate3d(${(-x * step).toFixed(1)}px,0,0)`;
    fill.style.width = (100 / n) + '%'; fill.style.left = (x / (n - 1) * (100 - 100 / n)) + '%';
    cnt.textContent = `${Math.round(x) + 1} / ${n}`;
  };
  const layout = () => {
    const cards = $$('.ts-card', tr).filter(c => !c.hidden); n = cards.length;
    const h = $('header.head'); top = h ? Math.round(h.getBoundingClientRect().height) + 14 : 90;
    if (mq.matches || n < 2) { pin.classList.add('ts-flat'); pin.style.height = ''; tr.style.transform = ''; return; }
    pin.classList.remove('ts-flat');
    st.style.top = top + 'px'; st.style.height = `calc(100vh - ${top}px)`;
    per = Math.max(420, Math.round(innerHeight * .8)); step = cards[0].getBoundingClientRect().width + GAP;
    pin.style.height = `calc(100vh - ${top}px + ${per * (n - 1)}px)`;
    upd();
  };
  $$('.hs-b', pin).forEach(b => b.addEventListener('click', () => scrollBy({ top: Number(b.dataset.d) * per, behavior: 'smooth' })));
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', layout);
  layout(); setTimeout(layout, 800);
}
/* Faculty stack (Futurense-style): each trainer is a wide card that sticks near the top while the next card slides up over it;
   the covered card shrinks a little, darkens and peeks out above, like a stack of cards.
   Preview first: ?preview=stack turns it on for the open tab (kept while browsing, ?preview=off turns it off); STACK_LIVE = true shows it to everyone. */
const STACK_LIVE = true;
const stackOn = (() => { let on = STACK_LIVE; const q = location.search;
  try { if (/[?&]preview=stack\b/.test(q)) sessionStorage.setItem('mars_pv_stack', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_stack'); if (sessionStorage.getItem('mars_pv_stack') === '1') on = true; }
  catch (e) { if (/[?&]preview=stack\b/.test(q)) on = true; }
  return on; })();
function stackScroll(list) {
  if (!list) return;
  // as on futurense.com: while the next card slides up, the stuck card shrinks around its centre from 100% to 80% and ends up hidden behind it
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cards = [], tops = [], nat = [], H = [], raf = 0;
  const upd = () => { raf = 0; const y = scrollY;
    cards.forEach((c, i) => {
      let p = 0;
      if (!calm && i < cards.length - 1) { const v = nat[i + 1] - y, start = tops[i + 1] + H[i] * .82; p = Math.min(Math.max((start - v) / (H[i] * 1.03), 0), 1); }
      c.style.transform = `translate3d(0,0,0) scale(${(1 - p * .2).toFixed(4)})`;
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(upd); };
  const layout = () => {
    cards = $$('.sk-card', list).filter(c => !c.hidden);
    cards.forEach((c, i) => { const no = $('.sk-no', c); if (no) no.textContent = String(i + 1).padStart(2, '0'); });
    const h = $('header.head'), hh = h ? Math.round(h.getBoundingClientRect().height) : 70, phone = innerWidth <= 900;
    const base = hh + (phone ? 16 : 40);
    list.style.setProperty('--skh', phone ? 'auto' : Math.round(Math.min(580, Math.max(460, innerHeight - base - 30))) + 'px');
    cards.forEach(c => { c.style.transform = 'none'; });
    H = cards.map(c => c.offsetHeight || 1);
    tops = cards.map((c, i) => { const t = Math.round(Math.min(base, innerHeight - H[i] - 12)); c.style.top = t + 'px'; return t; });
    let y = list.getBoundingClientRect().top + scrollY;   // where each card sits before it sticks
    nat = cards.map((c, i) => { const at = y; y += H[i] + (parseFloat(getComputedStyle(c).marginBottom) || 0); return at; });
    upd();
  };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', layout); list.addEventListener('sk:refresh', layout);
  $$('img', list).forEach(im => im.complete || im.addEventListener('load', layout, { once: true }));
  layout(); setTimeout(layout, 800);
}
/* Founder card themes, so his card looks different from the other faculty and fits inside the window.
   0 = current look; 1 Ivory & Gold; 2 Black & Gold; 3 Editorial white & blue.
   Preview first: ?preview=founder1 / founder2 / founder3 (kept while browsing, ?preview=off turns it off); FOUNDER_THEME sets it for everyone. */
const FOUNDER_THEME = 2;
const FX_NAMES = ['', 'Ivory & Gold', 'Black & Gold', 'Editorial White & Blue'];
let founderPv = false;
const founderTheme = (() => { let n = FOUNDER_THEME; const q = location.search, m = /[?&]preview=founder([1-3])\b/.exec(q);
  try { if (m) sessionStorage.setItem('mars_pv_founder', m[1]); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_founder'); const s = +sessionStorage.getItem('mars_pv_founder'); if (s) { n = s; founderPv = true; } }
  catch (e) { if (m) { n = +m[1]; founderPv = true; } }
  return n; })();
function fitFounder(card) {
  if (!card) return;
  // shorten only if needed: first the extra highlights, then the client list, so the whole card is on screen at once
  const fit = () => { card.classList.remove('fx-tight', 'fx-tight2'); if (card.hidden) return;
    const h = $('header.head'), avail = innerHeight - (h ? h.getBoundingClientRect().height : 70) - 28;
    if (card.offsetHeight > avail) card.classList.add('fx-tight');
    if (card.offsetHeight > avail) card.classList.add('fx-tight2'); };
  fit(); addEventListener('resize', fit); setTimeout(fit, 800); if (document.fonts) document.fonts.ready.then(fit);
  if (founderPv) {
    const sw = document.createElement('div'); sw.className = 'fx-pvsw';
    sw.innerHTML = '<b>Founder theme</b>' + [1, 2, 3].map(n => `<a href="?preview=founder${n}#trainers"${n === founderTheme ? ' aria-current="true"' : ''}>${n}. <span class="fl">${FX_NAMES[n]}</span><span class="fs">${['', 'Ivory', 'Black', 'White'][n]}</span></a>`).join('');
    document.body.appendChild(sw);
  }
}
/* Smooth "glide" scrolling with the mouse wheel, like futurense.com (it uses the Lenis library; this is the same idea in a few lines).
   Desktop mouse and trackpad only: phones keep their own touch scrolling. Boxes that scroll on their own (chat, menus) still scroll normally. */
(function smoothWheel() {
  if (!stackOn || matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const D = document.documentElement;
  let target = 0, cur = 0, last = null, raf = 0;
  const own = (el, dy) => { for (; el && el !== document.body && el !== D; el = el.parentElement) { const o = getComputedStyle(el).overflowY;
    if (/(auto|scroll|overlay)/.test(o) && el.scrollHeight > el.clientHeight + 1 && (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)) return true; } return false; };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; last = null; };
  const step = () => {
    if (last !== null && Math.abs(scrollY - last) > 3) return stop();   // the page was moved some other way (keys, scrollbar, a link)
    cur += (target - cur) * .1; if (Math.abs(target - cur) < .5) cur = target;
    scrollTo({ top: cur, behavior: 'instant' }); last = scrollY;
    raf = cur === target ? (last = null, 0) : requestAnimationFrame(step);
  };
  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || own(e.target, e.deltaY)) return;
    if (getComputedStyle(document.body).overflow === 'hidden' || getComputedStyle(D).overflow === 'hidden') return;
    e.preventDefault();
    if (!raf) target = cur = scrollY;
    target = Math.max(0, Math.min(D.scrollHeight - innerHeight, target + e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1)));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: false });
  addEventListener('resize', stop);
})();
function trainersSection() {
  const list = $('#trlist'), bar = $('.tr-filters'); if (!list) return;
  const applyFilter = f => { $$('.tr-lead,.trc', list).forEach(e => { e.hidden = !(f === 'all' || (e.dataset.cat || '').split(' ').includes(f)); });
    const g = $('.tr-grid.hs', list); if (g) { g.scrollLeft = 0; g.dispatchEvent(new Event('scroll')); }
    if ($('.ts-pin', list)) dispatchEvent(new Event('resize'));
    const dp = $('.dk-pin', list); if (dp) dp.dispatchEvent(new Event('dk:refresh'));
    const sl = $('.sk-list', list); if (sl) sl.dispatchEvent(new Event('sk:refresh')); };
  if (bar) bar.addEventListener('click', e => {
    const b = e.target.closest('button[data-f]'); if (!b) return;
    $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === b)); applyFilter(b.dataset.f);
  });
  if (!/^https:\/\/script\.google\.com\//.test(SITE.api)) return;
  const photo = u => {
    u = String(u || '').trim(); if (!u) return '';
    const m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/.exec(u) || /[?&]id=([\w-]+)/.exec(/drive\.google\.com/.test(u) ? u : '');
    return m ? `https://lh3.googleusercontent.com/d/${encodeURIComponent(m[1])}=w600` : u;
  };
  /* Md Zeeshan: no photo, "MD" in the round picture. Preview: ?preview=md (kept while browsing, ?preview=off turns it off); MDZ_LIVE = true for everyone. */
  const MDZ_LIVE = true;
  const MDZ = (() => { let on = MDZ_LIVE; const q = location.search;
    try { if (/[?&]preview=md\b/.test(q)) sessionStorage.setItem('mars_pv_md', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_md'); if (sessionStorage.getItem('mars_pv_md') === '1') on = true; }
    catch (e) { if (/[?&]preview=md\b/.test(q)) on = true; }
    return on; })();
  const isMdz = n => /^md\.?\s+zeeshan$/i.test(String(n || '').trim());
  const initials = n => MDZ && isMdz(n) ? 'MD' : String(n || '').replace(/^(prof|dr|mr|mrs|ms)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const cats = f => String(f || '').toLowerCase().split(/[,;]/).map(x => x.trim()).filter(Boolean).map(x => x.startsWith('ex') ? 'excel' : x.startsWith('da') || x.includes('power bi') ? 'data' : x.startsWith('ai') || x.includes('autom') ? 'ai' : x.startsWith('erp') || x.includes('soft') || x.includes('proj') ? 'erp' : x).join(' ');
  const chips = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
  const lines = s => String(s || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  const labelled = s => { const i = String(s || '').indexOf(':'); return i > 0 ? `${esc(s.slice(0, i))} <strong>${esc(s.slice(i + 1).trim())}</strong>` : esc(s); };
  const av = (t, cls, w, h) => { const src = photo(t.photo); const ini = `<span class="${cls === 'tr-ph' ? 'tr-ph trc-ini' : 'trc-av trc-ini'}" role="img" aria-label="${esc(t.name)}">${esc(initials(t.name))}</span>`;
    return src ? `<img class="${cls}" src="${esc(src)}" alt="${esc(t.name)}" width="${w}" height="${h}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=this.dataset.f" data-f="${esc(ini)}">` : ini; };
  fetch(SITE.api + '?action=trainers', { cache: 'no-store' }).then(r => r.json()).then(d => {
    const rows = ((d && d.trainers) || []).filter(t => t && t.name);
    if (MDZ) rows.forEach(t => { if (isMdz(t.name)) t.photo = ''; });
    if (!rows.length) return;
    const feat = rows.filter(t => /^feat/i.test(t.type)), full = rows.filter(t => !/^(feat|name)/i.test(t.type)), names = rows.filter(t => /^name/i.test(t.type));
    const lead = t => {
      const stats = lines(t.stats).map(l => { const [v, ...r] = l.split('|'); return `<div><b>${esc(v.trim())}</b><span>${esc(r.join('|').trim())}</span></div>`; }).join('');
      const tr = String(t.trusted || ''), i = tr.indexOf(':');
      return `<article class="tr-lead" data-cat="${esc(cats(t.filters))}">${av(t, 'tr-ph', 350, 450)}
        <div class="tr-col">${t.exp ? `<span class="tr-tag">${esc(t.exp)}</span>` : ''}<h4>${esc(t.name)}</h4>${t.role ? `<p class="trc-role">${esc(t.role)}</p>` : ''}
          ${t.skills ? `<div class="trc-chips">${chips(t.skills)}</div>` : ''}${stats ? `<div class="tr-stats">${stats}</div>` : ''}</div>
        <div class="tr-col">${t.highlights ? `<h5>From the field</h5><ul>${lines(t.highlights).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : (t.field ? `<h5>From the field</h5><p>${esc(t.field)}</p>` : '')}</div>
        ${tr ? `<div class="tr-trusted">${i > 0 ? `<h5>${esc(tr.slice(0, i))}</h5><p>${esc(tr.slice(i + 1).trim())}</p>` : `<p>${esc(tr)}</p>`}</div>` : ''}</article>`;
    };
    const IC = ['<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>', '<path d="M4 7h16M4 12h10M4 17h7"/>', '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>', '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M7 10.5V15c0 1.4 2.2 3 5 3s5-1.6 5-3v-4.5"/>', '<path d="M4 19V5a2 2 0 012-2h12v16H6a2 2 0 00-2 2z"/><path d="M8 7h6"/>'];
    const hero = t => {
      const stats = lines(t.stats).map(l => { const [v, ...r] = l.split('|'); return `<div><b>${esc(v.trim())}</b><span>${esc(r.join('|').trim())}</span></div>`; }).join('');
      const tr = String(t.trusted || ''), i = tr.indexOf(':'), src = photo(t.photo);
      const yrs = (lines(t.stats)[0] || '').split('|')[0].trim() || '31+';
      return `<article class="tr-lead tr-hero" data-cat="${esc(cats(t.filters))}">
        <div class="th-txt">${t.exp ? `<span class="th-tag">${esc(t.exp)}</span>` : ''}<h4>${esc(t.name)}</h4>${t.role ? `<p class="th-it">${esc(t.role)}</p>` : ''}
          ${stats ? `<div class="th-stats">${stats}</div>` : ''}
          ${t.highlights ? `<ul class="th-hl">${lines(t.highlights).map((l, k) => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k % IC.length]}</svg><span>${esc(l)}</span></li>`).join('')}</ul>` : ''}
          ${tr ? `<p class="th-tr">${i > 0 ? `<b>${esc(tr.slice(0, i))}:</b> ${esc(tr.slice(i + 1).trim())}` : esc(tr)}</p>` : ''}</div>
        <div class="th-art" aria-hidden="true"><span class="th-w th-l">MOS</span><span class="th-w th-r">${esc(yrs)}</span>
          <div class="th-ring">${src ? `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="th-ini">${esc(initials(t.name))}</span>`}</div>
          <img class="th-logo" src="assets/logo.png" alt=""></div></article>`;
    };
    const slide = (t, isFeat) => {
      const src = photo(t.photo), sk = String(t.skills || '').split(',').map(x => x.trim()).filter(Boolean);
      const li = (k, txt) => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k % IC.length]}</svg><span>${txt}</span></li>`;
      let pts = [];
      if (isFeat) pts = lines(t.highlights).slice(0, 3).map((l, k) => li(k, esc(l)));
      else {
        if (sk.length) pts.push(li(0, 'Expert in ' + esc(sk.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' & $1'))));
        if (t.footer) pts.push(li(3, labelled(t.footer)));
        pts.push(li(2, 'Live online, or in our Kolkata classroom'));
      }
      const stats = isFeat ? lines(t.stats).map(l => { const [v, ...r] = l.split('|'); return `<div><b>${esc(v.trim())}</b><span>${esc(r.join('|').trim())}</span></div>`; }).join('') : '';
      const chipsAt = sk.slice(isFeat ? 0 : 3, (isFeat ? 0 : 3) + 3).length >= 2 ? sk.slice(isFeat ? 0 : 3, (isFeat ? 0 : 3) + 3) : sk.slice(0, 3);
      return `<article class="trc ts-card${isFeat ? ' ts-feat' : ''}" data-cat="${esc(cats(t.filters))}">
        <div class="ts-txt">${t.exp ? `<span class="ts-tag">${esc(t.exp)}</span>` : ''}<h4>${esc(t.name)}</h4>
          ${t.role ? `<p class="ts-it">${esc(t.role)}</p>` : ''}${!isFeat && t.field ? `<p class="ts-d">${esc(t.field)}</p>` : ''}
          ${stats ? `<div class="ts-stats">${stats}</div>` : ''}<ul class="ts-hl">${pts.join('')}</ul>
          <a class="ts-btn" href="courses.html">Explore courses <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a></div>
        <div class="ts-art" aria-hidden="true"><img class="ts-logo" src="assets/logo.png" alt="">
          <div class="ts-ring">${src ? `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=&quot;ts-ini&quot;>${esc(initials(t.name))}</span>'">` : `<span class="ts-ini">${esc(initials(t.name))}</span>`}</div>
          ${chipsAt.map((c, k) => `<span class="ts-chip ts-c${k}">${esc(c)}</span>`).join('')}</div></article>`;
    };
    const card = t => `<article class="trc" data-cat="${esc(cats(t.filters))}">
        <div class="trc-top">${av(t, 'trc-av', 72, 72)}<div><h4>${esc(t.name)}</h4>${t.role ? `<p class="trc-role">${esc(t.role)}</p>` : ''}${t.exp ? `<span class="trc-exp">${esc(t.exp)}</span>` : ''}</div></div>
        ${t.field ? `<div class="trc-proof"><b>From the field</b>${esc(t.field)}</div>` : ''}
        ${t.skills ? `<div class="trc-chips">${chips(t.skills)}</div>` : ''}
        ${t.footer ? `<p class="trc-cl">${labelled(t.footer)}</p>` : ''}</article>`;
    const more = names.length ? `Including ${names.map(t => esc(t.name)).join(', ').replace(/, ([^,]*)$/, ' and $1')}, with experienced trainers across Excel, data, SAP, programming and more` : 'Experienced trainers across Excel, data, SAP, programming and more';
    if (SHOWCASE) {   // MARS "Faculty Deck": founder spotlight, then a pinned stack of trainer cards
      const wrap = list.closest('.wrap'); if (wrap) wrap.classList.add('trw-fx');
      const n2 = k => String(k + 1).padStart(2, '0');
      const fx = t => {
        const src = photo(t.photo), stats = lines(t.stats).map(l => { const [v, ...r] = l.split('|'); return `<div><b>${esc(v.trim())}</b><span>${esc(r.join('|').trim())}</span></div>`; }).join('');
        const tr = String(t.trusted || ''), ti = tr.indexOf(':');
        const FT = founderTheme, yrs = (lines(t.stats)[0] || '').split('|')[0].trim();
        return `<article class="fx-card${FT ? ` fx-th fx-t${FT}` : ''}" data-cat="${esc(cats(t.filters))}"${FT ? ` data-yrs="${esc(yrs)}"` : ''}>
          <div class="fx-pic">${FT ? '<i class="fx-orb" aria-hidden="true"></i>' : ''}<div class="fx-arch">${src ? `<img src="${esc(src)}" alt="${esc(t.name)}" loading="lazy" referrerpolicy="no-referrer">` : `<span>${esc(initials(t.name))}</span>`}</div>${t.exp ? `<span class="fx-badge">${esc(t.exp)}</span>` : ''}</div>
          <div class="fx-body"><span class="fx-k">Meet the founder</span><h4>${FT ? esc(t.name).replace(/(\S+)$/, '<em>$1</em>') : esc(t.name)}</h4>${t.role ? `<p class="fx-role">${esc(t.role)}</p>` : ''}
            ${stats ? `<div class="fx-stats">${stats}</div>` : ''}
            ${t.highlights ? `<ul class="fx-hl">${lines(t.highlights).slice(0, 4).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
            ${tr ? `<p class="fx-tr"><b>${esc(ti > 0 ? tr.slice(0, ti) : 'Trusted by')}</b>${esc(ti > 0 ? tr.slice(ti + 1).trim() : tr)}</p>` : ''}</div></article>`;
      };
      const dk = (t, k) => {
        const src = photo(t.photo), sk = String(t.skills || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 5);
        return `<article class="trc dk-card" data-cat="${esc(cats(t.filters))}" data-name="${esc(t.name)}" data-role="${esc(t.role || '')}">
          <div class="dk-band"><span class="dk-no">${n2(k)}</span>${t.exp ? `<span class="dk-exp">${esc(t.exp)}</span>` : ''}</div>
          <div class="dk-av">${src ? `<img src="${esc(src)}" alt="${esc(t.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<span>${esc(initials(t.name))}</span>'">` : `<span>${esc(initials(t.name))}</span>`}</div>
          <h4>${esc(t.name)}</h4>${t.role ? `<p class="dk-role">${esc(t.role)}</p>` : ''}
          ${t.field ? `<blockquote class="dk-q">${esc(t.field)}</blockquote>` : ''}
          ${sk.length ? `<div class="dk-chips">${sk.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
          ${t.footer ? `<p class="dk-ft">${labelled(t.footer)}</p>` : ''}</article>`;
      };
      if (stackOn) {   // Futurense-style stacking cards for the faculty below the founder
        const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
        const sc = (t, k) => {
          const src = photo(t.photo), skl = String(t.skills || '').split(',').map(x => x.trim()).filter(Boolean);
          const li = (ic, txt) => `<li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[ic]}</svg></i><span>${txt}</span></li>`;
          const pts = [];
          if (skl.length) pts.push(li(0, 'Expert in ' + esc(skl.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' & $1'))));
          if (t.footer) pts.push(li(3, labelled(t.footer)));
          pts.push(li(2, 'Live online, or in our Kolkata classroom'));
          const fl = skl.slice(3, 6).length >= 2 ? skl.slice(3, 6) : skl.slice(0, 3);
          return `<article class="trc sk-card" data-cat="${esc(cats(t.filters))}" data-name="${esc(t.name)}">
            <div class="sk-txt"><div class="sk-meta"><span class="sk-no">${n2(k)}</span>${t.exp ? `<span class="sk-exp">${esc(t.exp)}</span>` : ''}</div>
              <h4>${esc(t.name)}</h4>${t.role ? `<p class="sk-role">${esc(t.role)}</p>` : ''}${t.field ? `<p class="sk-d">${esc(t.field)}</p>` : ''}
              <ul class="sk-hl">${pts.join('')}</ul>
              <a class="sk-btn" href="courses.html">Explore courses ${ARROW}</a></div>
            <div class="sk-art" aria-hidden="true"><span class="sk-badge"><img src="assets/logo.png" alt=""></span>
              <div class="sk-ring">${src ? `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<span>${esc(initials(t.name))}</span>'">` : `<span>${esc(initials(t.name))}</span>`}</div>
              ${fl.map((c, i) => `<span class="sk-chip sk-c${i}">${esc(c)}</span>`).join('')}</div></article>`;
        };
        list.innerHTML = feat.map(fx).join('') + (full.length ? `<div class="sk-head"><span class="dk-eb">The MARS faculty</span><h4>Learn from people who <em>do the work</em></h4><p>Keep scrolling to meet the team</p></div>
          <div class="sk-list">${full.map(sc).join('')}</div>` : '');
        stackScroll($('.sk-list', list));
      } else
      list.innerHTML = feat.map(fx).join('') + (full.length ? `<div class="dk-pin"><div class="dk-sticky">
          <div class="dk-side"><span class="dk-eb">The MARS faculty</span><h4>Learn from people who <em>do the work</em></h4>
            <div class="dk-ctr"><b class="dk-cur">01</b><span>/ <i class="dk-tot">${String(full.length).padStart(2, '0')}</i></span></div>
            <p class="dk-now"><b></b><span></span></p>
            <div class="dk-line"><i></i></div>
            <div class="dk-nav"><button type="button" data-d="-1" aria-label="Previous trainer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" data-d="1" aria-label="Next trainer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button><small>Scroll to meet the team</small></div></div>
          <div class="dk-deck">${full.map(dk).join('')}</div></div></div>` : '');
      deckScroll($('.dk-pin', list));
      fitFounder($('.fx-card.fx-th', list));
    } else list.innerHTML = feat.map(lead).join('') + (full.length ? `<div class="tr-grid">${full.map(card).join('')}</div>` : '');
    const mp = $('.faculty .fm.more p'); if (mp) mp.innerHTML = more;
    const on = bar && $('button[aria-pressed="true"]', bar); applyFilter(on ? on.dataset.f : 'all');
  }).catch(() => {});
}

/* Highlight the menu item for the page (or home-page section) the visitor is on */
(function navActive() {
  const links = [...document.querySelectorAll('#nav > a:not(.btn), #nav .ddm a')];
  if (!links.length) return;
  const norm = f => { f = String(f || '').toLowerCase().replace(/\.html?$/, ''); return f === '' || f === 'index' ? 'index' : f; };
  const page = document.body.dataset.page === 'blog' ? 'blog' : /^\/corporate-training\//.test(location.pathname) ? 'corporate-training' : /^\/(course\/|sap-training)/.test(location.pathname) ? 'courses' : norm(location.pathname.replace(/\/+$/, '').split('/').pop());   // article pages (/blog/...) highlight About ▾ like the Blogs page
  const mark = a => (a && a.closest('.dd')) ? a.closest('.dd').querySelector('.ddb') : a;   // a dropdown item highlights "About ▾" and itself inside the list
  const set = a => { const t = mark(a); links.concat(links.map(mark)).forEach(x => { if (x && (x === t || x === a)) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); }); };
  const fileOf = a => { const h = a.getAttribute('href') || ''; return h.startsWith('#') ? 'index' : norm(h.split('#')[0].split('/').pop()); };
  const hashOf = a => (a.getAttribute('href') || '').split('#')[1] || '';
  if (page !== 'index') { set(links.find(a => fileOf(a) === page && !hashOf(a)) || null); return; }
  // home page: follow the section on screen
  const secs = links.map(a => [a, hashOf(a)]).filter(([a, h]) => fileOf(a) === 'index' && h && h !== 'top').map(([a, h]) => [a, document.getElementById(h)]).filter(([, el]) => el);
  const home = links.find(a => fileOf(a) === 'index' && (!hashOf(a) || hashOf(a) === 'top'));
  const spy = () => {
    const y = scrollY + innerHeight * 0.35; let cur = home;
    secs.forEach(([a, el]) => { if (el.getBoundingClientRect().top + scrollY <= y) cur = a; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { const last = secs.find(([a]) => hashOf(a) === 'contact'); if (last) cur = last[0]; }
    set(cur);
  };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; spy(); }); }, { passive: true });
  spy();
})();

/* Placement stories on the home page: students placed by MARS after their course */
(function () {
  const PLACED_LIVE = true;
  const sec = document.getElementById('placed'); if (!sec) return;
  if (!PLACED_LIVE && !/[?&]preview=placed\b/.test(location.search)) return;
  sec.hidden = false;
  const box = sec.querySelector('.pl-phone'), v = sec.querySelector('video'), b = sec.querySelector('.pl-play');
  if (!v || !b) return;
  b.addEventListener('click', () => { v.play(); });
  v.addEventListener('play', () => box.classList.add('on'));
  v.addEventListener('pause', () => { if (v.currentTime < 0.2) box.classList.remove('on'); });
})();

/* Rotating announcement bar at the very top of every page: slides between short trust messages every 4 seconds,
   pauses on hover, and can be closed (stays closed for that visit).
   Preview: ?preview=topbar (kept while browsing, ?preview=off turns it off); TOPBAR_LIVE = true shows it to everyone. */
(function () {
  const TOPBAR_LIVE = false;
  const q = location.search; let on = TOPBAR_LIVE;
  try {
    if (/[?&]preview=topbar\b/.test(q)) sessionStorage.setItem('mars_pv_topbar', '1');
    if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_topbar');
    if (sessionStorage.getItem('mars_pv_topbar') === '1') on = true;
    if (/[?&]preview=trust\b/.test(q) || sessionStorage.getItem('mars_pv_trust') === '1') on = false;   // the scrolling trust banner replaces it
    if (on && sessionStorage.getItem('mars_topbar_closed') === '1') on = false;
  } catch (e) {}
  if (!on || !document.body) return;
  const REV = 'https://search.google.com/local/reviews?placeid=ChIJA2Tq7_ax5zsRdXed0byIdqg';
  const IC = {
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    org: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V5l8-3v19M12 9h8v12M8 9h.01M8 13h.01M8 17h.01M16 13h.01M16 17h.01M2 21h20"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  };
  const home = document.body.dataset.page === 'home' ? '' : 'index.html';
  const MSGS = [
    { ic: IC.star, b: 'Rated 5.0\u2605 on Google by 1.1K+ learners', d: 'Trusted by professionals across India', m: 'across India', href: REV, cta: 'See reviews', ext: true },
    { ic: IC.shield, b: 'ISO 9001:2015 certified', d: '31+ years of corporate & IT training across India', m: '31+ years of training', href: home + '#about', cta: 'About MARS' },
    { ic: IC.org, b: 'Trusted by 500+ organisations', d: '4 Lakh+ professionals trained', m: '4 Lakh+ trained', href: 'corporate-enquiry.html', cta: 'Train your team' },
    { ic: IC.cal, b: 'Live online classes, anywhere in India', d: 'New batches starting soon', m: 'New batches soon', href: 'courses.html', cta: 'Explore courses' },
  ];
  document.head.insertAdjacentHTML('beforeend', `<style>
.abar{position:relative;z-index:31;background:linear-gradient(90deg,#FFC23C,#FFD36B 50%,#FFC23C);color:#0B1630;font:500 .86rem/1.3 Inter,system-ui,sans-serif;overflow:hidden}
.abar .ab-in{position:relative;height:38px;max-width:1240px;margin:0 auto;padding:0 44px}
.abar .ab-s{position:absolute;inset:0 44px;display:flex;align-items:center;justify-content:center;gap:9px;text-align:center;color:inherit;text-decoration:none;opacity:0;transform:translateY(100%);transition:opacity .45s ease,transform .45s ease;pointer-events:none}
.abar .ab-s.on{opacity:1;transform:none;pointer-events:auto}
.abar .ab-s.out{opacity:0;transform:translateY(-100%)}
.abar svg{flex:none;width:17px;height:17px}
.abar b{font-weight:800}
.abar .ab-m{display:none}
.abar .ab-c{flex:none;font-weight:800;border-bottom:1.5px solid rgba(11,22,48,.45);white-space:nowrap}
.abar .ab-s:hover .ab-c{border-bottom-color:#0B1630}
.abar .ab-x{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:26px;height:26px;border:0;border-radius:50%;background:rgba(11,22,48,.1);color:#0B1630;font-size:1rem;line-height:1;cursor:pointer}
.abar .ab-x:hover{background:rgba(11,22,48,.18)}
@media(max-width:760px){.abar{font-size:.78rem}.abar .ab-in{height:44px;padding:0 40px 0 12px}.abar .ab-s{inset:0 40px 0 12px;justify-content:flex-start;text-align:left;gap:8px}.abar .ab-t{flex:1;min-width:0}.abar .ab-d{display:none}.abar .ab-m{display:inline}.abar .ab-c{border:0;font-size:1.15rem;line-height:1}.abar .ab-cw{display:none}.abar svg{width:16px;height:16px}}
@media (prefers-reduced-motion:reduce){.abar .ab-s{transition:opacity .2s}}
</style>`);
  const bar = document.createElement('div');
  bar.className = 'abar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Announcements');
  const slide = (x, i) => `<a class="ab-s${i ? '' : ' on'}" href="${x.href}"${x.ext ? ' target="_blank" rel="noopener"' : ''} aria-hidden="${i ? 'true' : 'false'}"${i ? ' tabindex="-1"' : ''}>${x.ic}<span class="ab-t"><b>${x.b}</b><span class="ab-d"> \u00B7 ${x.d}</span><span class="ab-m"> \u00B7 ${x.m}</span></span><span class="ab-c"><span class="ab-cw">${x.cta} </span>\u2192</span></a>`;
  bar.innerHTML = `<div class="ab-in">${MSGS.map(slide).join('')}<button type="button" class="ab-x" aria-label="Close announcements">\u00D7</button></div>`;
  document.body.insertBefore(bar, document.body.firstChild);
  const slides = [...bar.querySelectorAll('.ab-s')]; let cur = 0, paused = false;
  const go = () => {
    if (document.getElementById('obar')) { clearInterval(t); bar.remove(); return; }   // a running offer (Offers tab) takes the top slot
    if (paused) return;
    const a = slides[cur], n = (cur + 1) % slides.length, b = slides[n];
    a.classList.remove('on'); a.classList.add('out'); a.setAttribute('aria-hidden', 'true'); a.setAttribute('tabindex', '-1');
    b.classList.remove('out'); b.classList.add('on'); b.setAttribute('aria-hidden', 'false'); b.removeAttribute('tabindex');
    setTimeout(() => a.classList.remove('out'), 500); cur = n;
  };
  const t = setInterval(go, 4000);
  bar.addEventListener('mouseenter', () => { paused = true; }); bar.addEventListener('mouseleave', () => { paused = false; });
  bar.querySelector('.ab-x').addEventListener('click', () => { clearInterval(t); bar.remove(); try { sessionStorage.setItem('mars_topbar_closed', '1'); } catch (e) {} });
})();

/* Premium scrolling trust banner just under the logo/menu bar, on the Home page and the Courses / course pages (TRUST_ALL_LIVE: every page).
   Navy band, gold accents, trust points scrolling across the full width.
   Preview: ?preview=trust (kept while browsing, ?preview=off turns it off); TRUST_LIVE = true shows it to everyone. */
(function () {
  const TRUST_LIVE = true;        // Home + Courses / course pages
  const TRUST_ALL_LIVE = true;    // every page (preview: ?preview=trustall)
  const q = location.search; let on = TRUST_LIVE, all = TRUST_ALL_LIVE;
  try {
    if (/[?&]preview=trust\b/.test(q)) sessionStorage.setItem('mars_pv_trust', '1');
    if (/[?&]preview=trustall\b/.test(q)) sessionStorage.setItem('mars_pv_trustall', '1');
    if (/[?&]preview=off\b/.test(q)) { sessionStorage.removeItem('mars_pv_trust'); sessionStorage.removeItem('mars_pv_trustall'); }
    if (sessionStorage.getItem('mars_pv_trust') === '1') on = true;
    if (sessionStorage.getItem('mars_pv_trustall') === '1') all = true;
  } catch (e) { if (/[?&]preview=trust\b/.test(q)) on = true; if (/[?&]preview=trustall\b/.test(q)) all = true; }
  const pg = document.body && document.body.dataset.page;
  const head = document.querySelector('header.head');
  if (!head || document.querySelector('.mtb')) return;
  if (!all && !(on && /^(home|courses)$/.test(pg || ''))) return;
  const REV = 'https://search.google.com/local/reviews?placeid=ChIJA2Tq7_ax5zsRdXed0byIdqg';
  const sv = (d, f) => `<svg viewBox="0 0 24 24" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${d}</svg>`;
  const STAR = '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>';
  const I = {
    stars: `<span class="mtb-stars">${sv(STAR, 1).repeat(5)}</span>`,
    trophy: sv('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a3 3 0 0 0 3 4.2M17 6h2.5a3 3 0 0 1-3 4.2"/>'),
    cap: sv('<path d="M22 9L12 4 2 9l10 5z"/><path d="M6 11.2V16c3.3 2.6 8.7 2.6 12 0v-4.8M22 9v5.5"/>'),
    org: sv('<path d="M4 21V5l8-3v19M12 9h8v12M8 9h.01M8 13h.01M8 17h.01M16 13h.01M16 17h.01M2 21h20"/>'),
    medal: sv('<circle cx="12" cy="9" r="6"/><path d="M8.6 13.9L7 22l5-2.8 5 2.8-1.6-8.1"/><path d="M12 6.5l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="currentColor" stroke="none"/>'),
  };
  const ITEMS = [
    `<a class="mtb-i" href="${REV}" target="_blank" rel="noopener" title="Read our Google reviews">${I.stars}<span><b>1,000+</b> Google Reviews</span></a>`,
    `<span class="mtb-i">${I.trophy}<span><b>ISO 9001:2015</b> Certified</span></span>`,
    `<span class="mtb-i">${I.cap}<span><b>4 Lakh+</b> Participants Trained</span></span>`,
    `<span class="mtb-i">${I.org}<span>Trusted by <b>500+</b> Corporate Clients</span></span>`,
    `<span class="mtb-i">${I.medal}<span><b>31 Years</b> of Corporate Training Excellence</span></span>`,
  ];
  if (JOBREADY) ITEMS.splice(1, 0, `<a class="mtb-i" href="courses.html" title="Browse our job-oriented courses">${JR_ICON}<span><b>Job-Oriented</b> Courses, Aligned with Industry Demand</span></a>`);
  const group = hide => `<div class="mtb-g"${hide ? ' aria-hidden="true"' : ''}>${ITEMS.map(x => (hide ? x.replace('<a ', '<a tabindex="-1" ') : x) + '<i class="mtb-d" aria-hidden="true"></i>').join('')}</div>`;
  document.head.insertAdjacentHTML('beforeend', `<style>
.mtb{position:relative;z-index:2;background:linear-gradient(90deg,#0B1E3F 0%,#06122A 60%,#0B1E3F 100%);color:#D6E0F0;font:500 15px/1.3 Inter,system-ui,sans-serif;border-top:1px solid rgba(255,194,60,.45);border-bottom:1px solid rgba(255,194,60,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.mtb .mtb-in{display:flex;align-items:center;min-height:40px}
.mtb-w{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 40px,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(90deg,transparent,#000 40px,#000 calc(100% - 40px),transparent)}
.mtb-t{display:flex;width:max-content;animation:mtbm 38s linear infinite}
.mtb:hover .mtb-t,.mtb:focus-within .mtb-t{animation-play-state:paused}
.mtb-g{display:flex;align-items:center;flex:none}
.mtb-i{display:inline-flex;align-items:center;gap:9px;white-space:nowrap;color:inherit;text-decoration:none;padding:0 4px}
a.mtb-i:hover span{color:#fff;text-decoration:underline;text-decoration-color:rgba(255,194,60,.6);text-underline-offset:3px}
.mtb-i b{color:#fff;font-weight:800}
.mtb-i svg{flex:none;width:18px;height:18px;color:var(--gold,#FFC23C)}
.mtb-stars{display:inline-flex;gap:1px}.mtb-stars svg{width:14px;height:14px}
.mtb-d{flex:none;width:6px;height:6px;margin:0 26px;background:var(--gold,#FFC23C);transform:rotate(45deg);opacity:.7}
@keyframes mtbm{to{transform:translateX(-50%)}}
@media(max-width:900px){.mtb{font-size:13.5px}.mtb .mtb-in{min-height:38px;padding-left:0;padding-right:0}.mtb-w{-webkit-mask-image:linear-gradient(90deg,transparent,#000 18px,#000 calc(100% - 18px),transparent);mask-image:linear-gradient(90deg,transparent,#000 18px,#000 calc(100% - 18px),transparent)}.mtb-i svg{width:17px;height:17px}.mtb-stars svg{width:12px;height:12px}.mtb-d{width:5px;height:5px;margin:0 18px}.mtb-t{animation-duration:34s}}
@media (prefers-reduced-motion:reduce){.mtb-t{animation:none}.mtb-w{overflow-x:auto;-webkit-mask-image:none;mask-image:none}.mtb-g[aria-hidden]{display:none}}
</style>`);
  const mtb = document.createElement('section');
  mtb.className = 'mtb'; mtb.setAttribute('aria-label', 'Why learners and companies trust MARS');
  mtb.innerHTML = `<div class="wrap mtb-in"><div class="mtb-w"><div class="mtb-t">${group(false)}${group(true)}</div></div></div>`;
  head.insertAdjacentElement('afterend', mtb);
})();
(function refundFooter() {   // "Refund & Cancellation Policy" next to the copyright line in every footer
  if (!REFUND_LINK) return;
  document.head.insertAdjacentHTML('beforeend', '<style>.foot .bottom .flegal{display:inline;padding:0;color:#C9D5E8;text-decoration:underline;text-underline-offset:3px}.foot .bottom .flegal:hover{color:#fff}.foot .bottom .fsep{margin:0 8px;opacity:.5}#cd .cdr a{color:#2A6EB5;font-weight:600;text-decoration:underline;text-underline-offset:3px}</style>');
  document.querySelectorAll('.foot .bottom > span:first-child').forEach(sp => {
    if (sp.querySelector('.flegal')) return;
    sp.insertAdjacentHTML('beforeend', '<span class="fsep">·</span><a class="flegal" href="/refund-policy">Refund &amp; Cancellation Policy</a>');
  });
})();
(function jobReady() {   // hero badge (home) and highlighted line (Courses page); the course window and banner parts are above
  if (!JOBREADY) return;
  document.head.insertAdjacentHTML('beforeend', `<style>
.isob.jrb{text-decoration:none}.isob.jrb svg{color:#4ADE80}
.page-hero .pill+.jrl{margin-left:10px}
.jrl{display:inline-flex;align-items:center;gap:9px;margin:0 0 22px;padding:6px 16px 6px 10px;min-height:41px;border-radius:999px;background:rgba(255,194,60,.08);border:1px solid rgba(255,194,60,.45);color:#E6EEFA;font-size:.9rem;line-height:1.35;vertical-align:top}
.jrl svg{width:20px;height:20px;color:#FFC23C;flex:none}.jrl b{color:#fff;font-weight:700}
@media(max-width:760px){.page-hero .pill+.jrl{margin-left:0;display:flex;border-radius:16px;padding:9px 14px 9px 10px}}
#cd .cdj{display:inline-flex;align-items:center;gap:8px;margin:12px 0 2px;padding:7px 14px 7px 10px;border-radius:999px;background:#EEF4FC;border:1px solid #CFE0F5;color:#1B4F86;font-size:.86rem;line-height:1.35}
#cd .cdj svg{width:17px;height:17px;flex:none;color:#2A6EB5}#cd .cdj b{color:#123B66}
.mtb .mtb-i svg{flex:none}
</style>`);
  const badges = document.querySelector('.hero .badges');
  if (badges && !badges.querySelector('.jrb'))
    badges.insertAdjacentHTML('beforeend', `<a class="isob jrb" href="courses.html" aria-label="All MARS courses are job-oriented and industry-aligned. Browse courses">${JR_ICON}<span><b style="white-space:nowrap">Job-oriented</b> courses · <span style="white-space:nowrap">Industry-aligned</span></span></a>`);
  if (document.body.dataset.page === 'courses') {
    const pill = document.querySelector('.page-hero .wrap > .pill');   // right after "N courses · online and classroom", same row
    if (pill && !document.querySelector('.jrl')) pill.insertAdjacentHTML('afterend', `<span class="jrl">${JR_ICON}<span>Every MARS course is <b>job-oriented</b> and built around <b>current industry demand and market requirements</b>.</span></span>`);
  }
})();
/* Courses page: "Practise on real work" band under the category buttons */
if (RSP_ON && $('#list') && $('#q')) {
  const tb = $('#chips');
  if (tb) tb.insertAdjacentHTML('afterend', `<div class="rspw"><div class="rspt"><h2>Practise on real work, before the real job.</h2><p>Every MARS course comes with <b>real scenario assignments and projects</b>.</p></div>
    <ol><li><b>Learn it</b><span>live, with a trainer</span></li><li><b>Practise it</b><span>on real scenario assignments</span></li><li><b>Build it</b><span>as a complete project</span></li></ol></div>`);
}
/* Quicker page changes: (1) links use the short address (/jobs, not jobs.html), which saves one round trip to the server;
   (2) Chrome, Edge and Android fetch a page quietly when the visitor points at its link, so it opens almost at once. */
(function quickLinks() {
  const fix = e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return;
    let u; try { u = new URL(a.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/\.html$/.test(u.pathname) || (a.getAttribute('href') || '')[0] === '#') return;
    a.href = u.pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '') + u.search + u.hash;
  };
  ['pointerover', 'touchstart', 'focusin', 'click'].forEach(t => document.addEventListener(t, fix, { capture: true, passive: true }));
  // the clicked menu tab takes the active colour at once, before the next page arrives
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('#nav a[href]:not(.btn)');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank' || a.origin !== location.origin) return;
    const top = a.closest('.dd') ? a.closest('.dd').querySelector('.ddb') : a;
    document.querySelectorAll('#nav [aria-current]').forEach(x => x.removeAttribute('aria-current'));
    a.setAttribute('aria-current', 'page'); top.setAttribute('aria-current', 'page');
  });
  const net = navigator.connection || {};
  if (net.saveData) return;
  // fetch a page before it is clicked: the browser keeps it for 2 minutes (_headers, worker.js), so the click opens it without waiting.
  // Done here as well because many browsers have Chrome's own page preloading switched off.
  const PAGES = /^\/($|(courses|corporate-training|downloads|exam|gallery|jobs|reviews|blog|sap-training-in-kolkata|computer-classes-for-school-students|ai-courses-in-kolkata)$|(blog|course)\/[a-z0-9-]+$)/, at = {};
  const warm = a => {
    if (!a || a.origin !== location.origin || a.search || a.target === '_blank') return;
    const p = a.pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    if (!PAGES.test(p) || p === location.pathname || Date.now() - (at[p] || 0) < 110000) return;
    at[p] = Date.now();
    return fetch(p, { headers: { Accept: 'text/html' } }).then(r => r.text()).catch(() => { at[p] = 0; });
  };
  const near = e => warm(e.target.closest && e.target.closest('a[href]'));
  ['pointerover', 'touchstart', 'focusin'].forEach(t => document.addEventListener(t, near, { passive: true }));
  if (!/2g|3g/.test(net.effectiveType || '')) addEventListener('load', () => setTimeout(async () => {
    for (const a of document.querySelectorAll('#nav a[href]:not(.btn)')) { if (document.hidden) return; await warm(a); }
  }, 1200));
  if (!(HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'))) return;
  const s = document.createElement('script'); s.type = 'speculationrules';
  s.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: ['/api/*', '/assets/*', '/cdn-cgi/*', '/*.html*'] } }, { not: { selector_matches: '[download],[target=_blank]' } }] }, eagerness: 'moderate' }] });
  document.head.appendChild(s);
})();
