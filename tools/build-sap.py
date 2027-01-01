"""Builds "mars website/sap-training-in-kolkata.html" from the frame (head, menu, footer) of corporate-training/advanced-excel.html.
Hours between <!--dur:slug--> marks are refreshed from the live course list by worker.js (sapHub). Run: python3 tools/build-sap.py"""
import re, json, html, os
R = os.path.join(os.path.dirname(__file__), '..', 'mars website'); U = 'https://marstraining.in/sap-training-in-kolkata'
T = 'SAP Training in Kolkata: FICO, MM, SD, PP & B1 | MARS'
D = 'SAP training in Kolkata or live online: compare 9 courses in SAP FICO, MM, SD, PP and Business One by level, hours and job role, with hands-on practice.'
e = html.escape
# slug, name, level, hours, who it suits, what you learn
C = [
 ('sap-fico','SAP FICO','Beginner to intermediate','2 months (20-25 hours)','Accountants, B.Com, M.Com and MBA Finance students','General ledger, payables, receivables, assets, cost and profit centres'),
 ('sap-fico-with-mm-and-sd-integration','SAP FICO with MM and SD Integration','Intermediate, with configuration','4 months (60 hours)','Finance professionals and future FICO consultants','FI and CO setup, procure-to-pay, order-to-cash, GST and a capstone project'),
 ('sap-mm-user-level','SAP MM (User Level)','Beginner','2 months (30 hours)','Purchase, stores and inventory staff','Purchase orders, goods receipt, stock movements and invoice verification'),
 ('sap-mm-consultant-level','SAP MM (Consultant Level)','Intermediate to advanced','4 months (60 hours)','Supply-chain professionals moving to SAP consulting','Procure-to-pay configuration, release strategy, pricing and integration'),
 ('sap-sd-user-level','SAP SD (User Level)','Beginner','2 months (18–20 hours)','Sales, billing and customer-service staff','Quotations, sales orders, delivery, billing and returns'),
 ('sap-sd-consultant-level','SAP SD (Consultant Level)','Intermediate to advanced','3.5 months (30–35 hours)','SAP SD users and graduates aiming for consultant roles','Order-to-cash configuration, pricing procedures, credit management'),
 ('sap-pp-user-level','SAP PP (User Level)','Beginner','2 months (24 hours)','Production, planning and stores staff, freshers','BOMs, routings, MRP and production orders'),
 ('sap-pp-consultant-level','SAP PP (Consultant Level)','Intermediate to advanced','4 months (54 hours)','Experienced production and planning professionals','Planning strategies, MRP setup, capacity planning and integration'),
 ('sap-business-one','SAP Business One','Beginner to intermediate','2 months (20–22 hours)','Staff and owners of small and mid-size companies','Purchasing, sales, inventory, finance and production in one system'),
]
rows = ''.join(f'<tr><th scope="row"><a href="/course/{s}">{e(n)}</a></th><td data-l="Level">{e(l)}</td><td data-l="Duration"><!--dur:{s}-->{e(h)}<!--/dur--></td><td data-l="Best for">{e(w)}</td><td data-l="You learn">{e(t)}</td></tr>' for s,n,l,h,w,t in C)
L = lambda s, n: f'<a href="/course/{s}">{n}</a>'
pick = [
 ('You studied or work in accounts', L('sap-fico','SAP FICO'), 'Go on to '+L('sap-fico-with-mm-and-sd-integration','SAP FICO with MM and SD Integration')+' for configuration'),
 ('You work in purchase or stores', L('sap-mm-user-level','SAP MM (User Level)'), L('sap-mm-consultant-level','SAP MM (Consultant Level)')+' if you want consulting work'),
 ('You work in sales, billing or dispatch', L('sap-sd-user-level','SAP SD (User Level)'), L('sap-sd-consultant-level','SAP SD (Consultant Level)')+' for pricing and configuration'),
 ('You are an engineer, or work in a factory', L('sap-pp-user-level','SAP PP (User Level)'), L('sap-pp-consultant-level','SAP PP (Consultant Level)')+' after you know the production cycle'),
 ('Your company is small or mid-size', L('sap-business-one','SAP Business One'), 'Check which SAP product your company uses before you join'),
]
prow = ''.join(f'<tr><th scope="row">{a}</th><td data-l="Start with">{b}</td><td data-l="Next step">{c}</td></tr>' for a,b,c in pick)
flow = [
 ('A customer orders 100 chairs','SD','VA01','Sales order is saved; no accounting entry yet'),
 ('Planning finds that wood is short','PP','MD01N','Creates planned orders and a purchase requisition'),
 ('Wood is ordered from a supplier','MM','ME21N','Purchase order is saved; no accounting entry yet'),
 ('The wood arrives at the store','MM','MIGO','Debit raw material stock, credit GR/IR clearing'),
 ('The supplier sends the bill','MM','MIRO','Debit GR/IR clearing and input GST, credit supplier'),
 ('The factory makes the chairs','PP','CO01, CO11N','Raw material moves to the production order, then finished stock goes up'),
 ('The chairs are sent out','SD','VL01N','Debit cost of goods sold, credit finished stock'),
 ('The customer is billed','SD','VF01','Debit customer, credit sales and output GST'),
]
frow = ''.join(f'<tr><th scope="row">{a}</th><td data-l="Module">{m}</td><td data-l="Transaction">{t}</td><td data-l="In accounts (FI)">{x}</td></tr>' for a,m,t,x in flow)
F = [
 ('Which SAP module is best for beginners?','Choose the module closest to your background. SAP FICO suits commerce and accounts, SAP MM suits purchase and stores, SAP SD suits sales and billing, and SAP PP suits production and engineering. All four have a course that starts from the basics.'),
 ('What is the fee for SAP training in Kolkata?','The fee depends on the module and level. Each course page shows the current fee and any installment plan, so open the course you are interested in, or ask our counsellors to compare two courses for you.'),
 ('Do I need coding or an IT degree to learn SAP?','No. FICO, MM, SD, PP and SAP Business One are functional courses. You work with SAP screens, business documents and reports. ABAP, the SAP programming language, is a separate skill.'),
 ('How long does it take to learn SAP?','User Level courses and SAP FICO take about 2 months. Consultant-level courses take about 3.5 to 4 months. You will also need time to practise between classes.'),
 ('What is the difference between User Level and Consultant Level?','User Level teaches the transactions a department uses every day. Consultant Level adds configuration, integration with other modules, functional specifications and testing.'),
 ('Will I practise on a real SAP system?','Yes. Classes include hands-on practice in SAP. The type of practice access differs by course, so please confirm it with our counsellor before you enrol.'),
 ('Is this an official SAP certification?','No. You receive the MARS Training & Solution course completion certificate. SAP\'s own certification exams are separate and are booked with SAP.'),
 ('Can I join the SAP classes online?','Yes. Classes run at our Kolkata centre on CIT Road and live online, so you can join from anywhere in India.'),
 ('Does MARS help with placement after SAP training?','Yes. MARS offers placement assistance, including interview preparation. It is support for your job search and not a job guarantee.'),
]
faq = ''.join(f'<details{"" if i else " open"}><summary>{e(q)}</summary><p>{e(a)}</p></details>' for i,(q,a) in enumerate(F))
main = f'''<main>
  <section class="page-hero ct-hero"><div class="wrap">
    <div>
      <p class="ct-bc"><a href="/">Home</a> › <a href="/courses">Courses</a> › SAP Training</p>
      <h1>SAP Training in Kolkata</h1>
      <p>Learn SAP for finance, purchase, sales or production, from first steps to consultant level. Choose from nine courses, in our Kolkata classroom or live online across India.</p>
      <div class="cta"><a class="btn acc" href="/sap-training-in-kolkata#courses">Compare SAP courses</a><a class="btn glass" data-wa href="/#contact" target="_blank" rel="noopener">WhatsApp us</a></div>
      <ul class="ct-facts"><li><b>9</b> SAP courses</li><li><b>User and consultant</b> levels</li><li><b>Hands-on</b> SAP practice</li><li><b>ISO 9001:2015</b> certified</li></ul>
    </div>
    <figure><img src="assets/corporate/sap-training.svg" width="1200" height="675" alt="Diagram: a customer order moves through sales, production and purchase, and each step updates finance" fetchpriority="high"></figure>
  </div></section>

  <section class="sec ct" id="courses"><div class="wrap">
    <div class="sh"><h2>Compare our SAP courses</h2><p>Open a course to see its full syllabus, current fee and next batch.</p></div>
    <div class="ct-tw"><table class="ct-t sap-t"><thead><tr><th scope="col">Course</th><th scope="col">Level</th><th scope="col">Duration</th><th scope="col">Best for</th><th scope="col">You learn</th></tr></thead><tbody>{rows}</tbody></table></div>
    <p class="ct-more ct-w">SAP Business One is a separate product for smaller companies. The other courses are taught on SAP S/4HANA, used by larger companies.</p>
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sh"><h2>Which SAP course should you choose?</h2><p>Start from the work you know. SAP is easier to learn when the business process is already familiar.</p></div>
    <div class="ct-tw"><table class="ct-t"><thead><tr><th scope="col">Your background</th><th scope="col">Start with</th><th scope="col">Next step</th></tr></thead><tbody>{prow}</tbody></table></div>
  </div></section>

  <section class="sec ct"><div class="wrap ct-two">
    <div><h2>User Level: for daily SAP work</h2><ul class="ct-ul"><li>Enter and check the documents your department uses</li><li>Maintain master data such as materials, customers and suppliers</li><li>Run standard reports and trace a document to its source</li><li>No earlier SAP experience needed</li></ul></div>
    <div><h2>Consultant Level: for SAP projects</h2><ul class="ct-ul"><li>Configure the module for a company</li><li>Connect it with the other modules</li><li>Write functional specifications and test the setup</li><li>Finish with project-style practice and interview preparation</li></ul></div>
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sh"><h2>How SAP modules work together: one order, start to finish</h2><p>A furniture maker receives an order for 100 chairs. Follow the order across four modules and see what reaches the accounts.</p></div>
    <div class="ct-tw"><table class="ct-t"><thead><tr><th scope="col">What happens</th><th scope="col">Module</th><th scope="col">Transaction</th><th scope="col">In accounts (FI)</th></tr></thead><tbody>{frow}</tbody></table></div>
    <p class="ct-more ct-w">This is a simplified example. The exact entries depend on how each company has set up SAP. Read more: <a href="/blog/sap-fico-integration-mm-sd-postings">how SAP FICO connects with MM and SD</a>.</p>
  </div></section>

  <section class="sec ct"><div class="wrap ct-two">
    <div><h2>How the classes run</h2><ul class="ct-ul"><li><b>Classroom:</b> MARS Training centre, CIT Road, Kolkata</li><li><b>Live online:</b> join a live class from anywhere in India</li><li><b>Practice:</b> hands-on SAP work on business scenarios</li><li><b>Certificate:</b> MARS course completion certificate after the final assessment</li><li><b>Job support:</b> placement assistance and interview preparation</li></ul></div>
    <div><h2>Training a team on SAP?</h2><p>Tell us which modules your team uses and how many people will attend. We can plan SAP sessions around your working hours.</p><p class="ct-l"><a href="/corporate-training#enquiry">Ask for a corporate proposal</a></p></div>
  </div></section>

  <section class="sec alt ct"><div class="wrap faqwrap">
    <div class="sh"><h2>SAP training: common questions</h2></div>
    <div class="faq">{faq}</div>
  </div></section>

  <section class="sec ct"><div class="wrap"><h2 class="ct-h">Read before you decide</h2>
    <p class="ct-l"><a href="/blog/sap-fico-s4hana-changes-from-ecc">SAP FICO in S/4HANA: 7 changes from ECC</a><a href="/blog/sap-fico-integration-mm-sd-postings">SAP FICO integration with MM and SD</a><a href="/blog/sap-pp-for-beginners-plan-to-produce">SAP PP for beginners</a></p>
    <div class="sap-end"><div><h2 class="ct-h">Not sure which SAP course fits you?</h2><p>Tell us your education and current work. A counsellor will suggest a course and share the fee and next batch.</p></div><div class="sap-acts"><a class="btn prime" data-enquire href="/#contact">Free counselling</a><a class="btn line" href="tel:+919870259245">Call +91 98702 59245</a></div></div>
    <p class="small sap-tm">SAP, SAP S/4HANA and SAP Business One are trademarks of SAP SE. MARS Training &amp; Solution is an independent training institute and is not affiliated with SAP SE.</p>
  </div></section>
</main>'''
g = {'@context':'https://schema.org','@graph':[
 {'@type':'CollectionPage','@id':U+'#page','url':U,'name':'SAP Training in Kolkata','description':D,'isPartOf':{'@type':'WebSite','url':'https://marstraining.in/','name':'MARS Training & Solution'}},
 {'@type':'ItemList','name':'SAP courses at MARS Training & Solution','numberOfItems':len(C),'itemListElement':[{'@type':'ListItem','position':i+1,'name':c[1],'url':'https://marstraining.in/course/'+c[0]} for i,c in enumerate(C)]},
 {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':u} for i,(n,u) in enumerate([('Home','https://marstraining.in/'),('Courses','https://marstraining.in/courses'),('SAP Training',U)])]},
 {'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in F]}]}
s = open(R+'/corporate-training/advanced-excel.html', encoding='utf8').read()
sub = lambda p, r, s: (lambda m: m[0] if m[1] == 1 else (_ for _ in ()).throw(Exception(p)))(re.subn(p, lambda _: r, s, count=1, flags=re.S))
s = sub(r'<title>.*?</title>', f'<title>{e(T)}</title>', s)
for k, v in (('name="description"', D), ('property="og:title"', T), ('property="og:description"', D), ('property="og:url"', U), ('property="og:image"', 'https://marstraining.in/assets/corporate/sap-training.png')):
  s = sub(r'<meta %s content="[^"]*">' % k, f'<meta {k} content="{e(v)}">', s)
s = sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{U}">', s)
s = sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">'+json.dumps(g, ensure_ascii=False)+'</script>', s)
s = sub(r'<body[^>]*>', '<body data-page="sap">', s)
s = sub(r'<main>.*</main>', main, s)
s = re.sub(r'assets/corporate\.css\?v=\d+', 'assets/corporate.css?v=4', s)
open(R+'/sap-training-in-kolkata.html', 'w', encoding='utf8').write(s); print(len(T), len(D), len(re.sub('<[^>]+>', ' ', main).split()), 'words')
