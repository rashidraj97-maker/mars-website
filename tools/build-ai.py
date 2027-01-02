"""Builds "mars website/ai-courses-in-kolkata.html" the same way as build-sap.py. Run: python3 tools/build-ai.py"""
import re, json, html, os
R = os.path.join(os.path.dirname(__file__), '..', 'mars website'); U = 'https://marstraining.in/ai-courses-in-kolkata'
T = 'AI Courses in Kolkata: Compare 13 Courses | MARS Training'
D = 'Compare 13 AI courses in Kolkata and online: ChatGPT, Gemini, Copilot and Claude for office work, Excel with AI, MIS, data analytics, Python and ML.'
e = html.escape
# slug, name, hours, coding, best for, what the AI part covers
G = [
 ('AI tools for office work', 'Start here if you already use a computer at work and want AI to save time.', [
  ('claude-ai','Claude AI','6 days (6 hours)','No','Teams and professionals who work with long documents','Prompt writing, document analysis and safe use of AI'),
  ('gen-ai-chatgpt-gemini-copilot','Gen AI (ChatGPT, Gemini & Copilot)','1 month (10 hours)','No','Anyone who uses Excel, PowerPoint and Word','Formulas, reports, presentations and documents with AI'),
  ('ai-powered-office-data-skills','AI-Powered Office & Data Skills','2.5 months (24 hours)','No','Beginners who want AI, Excel and dashboards together','Clear prompts, emails and reports, then Forms, Sheets and Power Automate')]),
 ('Excel and MS Office with AI', 'Choose one of these if you need the Office skills as well.', [
  ('advanced-excel-with-ai','Advanced Excel with AI','4 months (38 hours)','No','Excel learners, from basics to MIS reports','AI inside Excel: formulas, analysis, charts and macros'),
  ('advanced-excel-gen-ai','Advanced Excel & Gen AI','4 months (40 hours)','No','Excel learners who also make presentations and documents','AI in Excel, PowerPoint and Word'),
  ('ms-office-with-gen-ai','MS Office with Gen AI','6 months (67.5 hours)','No','Office staff who need Excel, PowerPoint and Word','Five AI sessions after the Office sessions'),
  ('ms-office-mastery-with-gen-ai','MS Office Mastery with Gen AI','6.5–7 months (79 hours)','No','Learners who want the full Office suite with Outlook','Five AI sessions within the program')]),
 ('MIS, analytics and programming with AI', 'These are longer, career-focused courses. You learn VBA, SQL or Python on the way.', [
  ('mis-specialist-with-gen-ai','MIS Specialist with Gen AI','7 months (60–80 hours)','VBA','Learners who want MIS and reporting roles','AI for formulas, VBA code, Power BI and report summaries'),
  ('advanced-mis-specialist-with-gen-ai','Advanced MIS Specialist with Gen AI','8–9 months (106 hours)','VBA and SQL','MIS learners who also need databases','AI-assisted SQL, and AI in Excel, PowerPoint and Word'),
  ('data-analytics-with-ai','Data Analytics with AI','12 months (120 hours)','VBA, SQL and Python','Learners who want to become data analysts','AI for formulas, code, insights and reports'),
  ('business-analytics-with-gen-ai','Business Analytics with Gen AI','12 months (150–160 hours)','VBA, SQL and Python','Professionals and managers who work with business data','AI for analysis, code, reports and business problems'),
  ('python-with-ai','Python with AI','3 months (26 hours)','Python','Beginners in programming for data work','AI-assisted coding, checked line by line'),
  ('machine-learning-ml','Machine Learning (ML)','2.5 months (20 hours)','Python','Learners who know some Python and want to build models','Training and testing models that predict and classify')]),
]
C = [c for g in G for c in g[2]]; assert len(C) == 13
row = lambda c: f'<tr><th scope="row"><a href="/course/{c[0]}">{e(c[1])}</a></th><td data-l="Duration"><!--dur:{c[0]}-->{e(c[2])}<!--/dur--></td><td data-l="Coding">{e(c[3])}</td><td data-l="Best for">{e(c[4])}</td><td data-l="AI part">{e(c[5])}</td></tr>'
tabs = ''.join(f'<h3 class="ct-h" style="margin:{"0" if not i else "44px"} 0 6px;font-size:1.35rem">{e(t)}</h3><p class="ct-w" style="margin:0 0 16px">{e(p)}</p><div class="ct-tw"><table class="ct-t sap-t"><thead><tr><th scope="col">Course</th><th scope="col">Duration</th><th scope="col">Coding</th><th scope="col">Best for</th><th scope="col">What the AI part covers</th></tr></thead><tbody>{"".join(map(row, L))}</tbody></table></div>' for i,(t,p,L) in enumerate(G))
A = lambda s, n: f'<a href="/course/{s}">{n}</a>'
pick = [
 ('I have one week', A('claude-ai','Claude AI'), 'Six one-hour sessions, one a day'),
 ('I want to finish Excel, PowerPoint and Word tasks faster', A('gen-ai-chatgpt-gemini-copilot','Gen AI'), 'Ten hours, all on everyday office files'),
 ('My Excel is weak', A('advanced-excel-with-ai','Advanced Excel with AI'), 'You learn Excel first, so you can check what AI gives you'),
 ('I make daily or monthly reports', A('mis-specialist-with-gen-ai','MIS Specialist with Gen AI'), 'Excel, VBA and Power BI reports, with AI to speed up the work'),
 ('I want to become a data analyst', A('data-analytics-with-ai','Data Analytics with AI'), 'Excel, Power BI, SQL and Python, with AI tools'),
 ('I want to build AI models', A('python-with-ai','Python with AI')+', then '+A('machine-learning-ml','Machine Learning'), 'You need Python before machine learning'),
 ('I want to train my team', '<a href="/corporate-training/generative-ai">Generative AI corporate training</a>', 'At your office or live online, with your own AI policy in mind'),
]
prow = ''.join(f'<tr><th scope="row">{a}</th><td data-l="Start with">{b}</td><td data-l="Why">{c}</td></tr>' for a,b,c in pick)
chk = [('“February sales rose 25%.”','150 is 30 more than 120, and 30 ÷ 120 = 25%','Correct'),('“March fell 10%.”','135 is 15 less than 150, and 15 ÷ 150 = 10%','Correct'),('“The quarter total is ₹415 lakh.”','120 + 150 + 135 = 405','Wrong by ₹10 lakh')]
crow = ''.join(f'<tr><th scope="row">{a}</th><td data-l="Check">{b}</td><td data-l="Result"><b>{c}</b></td></tr>' for a,b,c in chk)
F = [
 ('Which AI course is best for beginners?','If you use a computer at work, start with Gen AI (10 hours) or Claude AI (6 hours). If you also want to learn Excel and dashboards, choose AI-Powered Office & Data Skills (24 hours). None of these needs coding.'),
 ('Do I need coding to learn AI?','Not for office work. You write requests in plain English. You need coding only if you want to work as a data analyst or build models, and those courses teach VBA, SQL or Python as part of the syllabus.'),
 ('What is the difference between Gen AI and machine learning?','Gen AI tools such as ChatGPT, Gemini, Copilot and Claude write text, formulas, code and images from your request. In machine learning, you train your own model on data to predict or classify something, using Python.'),
 ('Which AI tools do you teach?','It depends on the course. The tools include ChatGPT, Google Gemini, Microsoft Copilot and Claude, plus AI features inside Excel, PowerPoint, Word and Power BI.'),
 ('Can I join the AI courses online?','Yes. Classes run live online across India and in the classroom at our centre on CIT Road, Kolkata.'),
 ('What are the fees?','Each course page shows the current fee and any offer. Our counsellors can also share the next batch and timings.'),
 ('Will I get a certificate?','Yes. You receive a MARS course completion certificate after the completion exam. It is issued by MARS, not by the companies that make the AI tools.'),
 ('Is it safe to use AI with office data?','Only if you follow rules. We teach what never to upload, such as personal, confidential or unpublished information, and you practise on sample files.'),
]
faq = ''.join(f'<details{"" if i else " open"}><summary>{e(q)}</summary><p>{e(a)}</p></details>' for i,(q,a) in enumerate(F))
main = f"""<main>
  <section class="page-hero ct-hero"><div class="wrap">
    <div>
      <p class="ct-bc"><a href="/">Home</a> › <a href="/courses">Courses</a> › AI courses</p>
      <h1>AI Courses in Kolkata</h1>
      <p>Thirteen courses, from a 6-hour introduction to a 12-month analytics program. Learn to use AI for office work, Excel, MIS and data, at our Kolkata centre or live online from anywhere in India.</p>
      <div class="cta"><a class="btn acc" href="/ai-courses-in-kolkata#courses">Compare the courses</a><a class="btn glass" data-wa href="/#contact" target="_blank" rel="noopener">WhatsApp us</a></div>
      <ul class="ct-facts"><li><b>6 to 160 hours</b></li><li><b>7 courses</b> need no coding</li><li><b>Classroom</b> or live online</li><li><b>ISO 9001:2015</b> certified</li></ul>
    </div>
    <figure><img src="assets/corporate/ai-courses.svg" width="1200" height="675" alt="Three types of AI course: AI tools for office work, Excel and MS Office with AI, and MIS, analytics and Python with AI" fetchpriority="high"></figure>
  </div></section>

  <section class="sec ct"><div class="wrap">
    <div class="sh"><h2>Find your course in one minute</h2><p>Start from what you want to do, not from the name of an AI tool.</p></div>
    <div class="ct-tw"><table class="ct-t"><thead><tr><th scope="col">What you want</th><th scope="col">Start with</th><th scope="col">Why</th></tr></thead><tbody>{prow}</tbody></table></div>
  </div></section>

  <section class="sec alt ct" id="courses"><div class="wrap">
    <div class="sh"><h2>Compare all 13 AI courses</h2><p>Open a course for the full syllabus, outline PDF, current fee and next batch.</p></div>
    {tabs}
  </div></section>

  <section class="sec ct"><div class="wrap">
    <div class="sh"><h2>A skill we practise: checking the answer</h2><p>AI can write a confident sentence with a wrong number in it. Here is a practice example.</p></div>
    <p class="ct-w" style="margin:0 0 22px">Sales were ₹120 lakh in January, ₹150 lakh in February and ₹135 lakh in March. An AI tool was asked for a summary. Which line is wrong?</p>
    <div class="ct-tw"><table class="ct-t"><thead><tr><th scope="col">What the AI wrote</th><th scope="col">How you check it</th><th scope="col">Result</th></tr></thead><tbody>{crow}</tbody></table></div>
    <p class="ct-more ct-w">The first two lines are right, so the third looks right too. In class you learn to check totals, percentages and names before a report goes to your manager.</p>
  </div></section>

  <section class="sec alt ct"><div class="wrap ct-two">
    <div><h2>How the classes work</h2><ul class="ct-ul"><li>You work on your own computer in every class</li><li>Practice files from sales, accounts, HR and operations</li><li>Time for doubts, and help with your own office tasks</li><li>A completion exam, then your MARS certificate</li></ul></div>
    <div><h2>Before you join</h2><ul class="ct-ul"><li>A laptop or PC with a stable internet connection</li><li>MS Office for the Excel and Office courses</li><li>Free accounts for the AI tools, set up with the trainer’s help</li><li>Some Copilot features need a Microsoft 365 plan, and we tell you which ones</li></ul></div>
  </div></section>

  <section class="sec ct"><div class="wrap faqwrap">
    <div class="sh"><h2>Questions about our AI courses</h2></div>
    <div class="faq">{faq}</div>
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sap-end"><div><h2 class="ct-h">Not sure where to start?</h2><p>Tell us your work and how well you know Excel. A counsellor will suggest a course and share the fee and next batch.</p></div><div class="sap-acts"><a class="btn prime" data-enquire href="/#contact">Free counselling</a><a class="btn line" href="tel:+919870259245">Call +91 98702 59245</a></div></div>
    <p class="small sap-tm">Related reading: <a href="/blog/how-to-use-ai-for-daily-office-work">how to use AI for daily office work</a> and <a href="/blog/claude-ai-for-beginners-office-guide">Claude AI for beginners</a>. ChatGPT, Gemini, Copilot, Claude, Excel and Power BI are trademarks of their owners. MARS Training &amp; Solution is an independent training institute.</p>
  </div></section>
</main>"""
g = {'@context':'https://schema.org','@graph':[
 {'@type':'CollectionPage','@id':U+'#page','url':U,'name':'AI Courses in Kolkata','description':D,'isPartOf':{'@type':'WebSite','url':'https://marstraining.in/','name':'MARS Training & Solution'}},
 {'@type':'ItemList','name':'AI courses','numberOfItems':len(C),'itemListElement':[{'@type':'ListItem','position':i+1,'name':c[1],'url':'https://marstraining.in/course/'+c[0]} for i,c in enumerate(C)]},
 {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':u} for i,(n,u) in enumerate([('Home','https://marstraining.in/'),('Courses','https://marstraining.in/courses'),('AI courses',U)])]},
 {'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in F]}]}
s = open(R+'/corporate-training/advanced-excel.html', encoding='utf8').read()
sub = lambda p, r, s: (lambda m: m[0] if m[1] == 1 else (_ for _ in ()).throw(Exception(p)))(re.subn(p, lambda _: r, s, count=1, flags=re.S))
s = sub(r'<title>.*?</title>', f'<title>{e(T)}</title>', s)
for k, v in (('name="description"', D), ('property="og:title"', T), ('property="og:description"', D), ('property="og:url"', U), ('property="og:image"', 'https://marstraining.in/assets/corporate/ai-courses.png')):
  s = sub(r'<meta %s content="[^"]*">' % k, f'<meta {k} content="{e(v)}">', s)
s = sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{U}">', s)
s = sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">'+json.dumps(g, ensure_ascii=False)+'</script>', s)
s = sub(r'<body[^>]*>', '<body data-page="ai">', s)
s = sub(r'<main>.*</main>', main, s)
s = re.sub(r'assets/corporate\.css\?v=\d+', 'assets/corporate.css?v=4', s)
open(R+'/ai-courses-in-kolkata.html', 'w', encoding='utf8').write(s); print(len(T), len(D), len(re.sub('<[^>]+>', ' ', main).split()), 'words')
