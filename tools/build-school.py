"""Builds "mars website/computer-classes-for-school-students.html" the same way as build-sap.py. Run: python3 tools/build-school.py"""
import re, json, html, os
R = os.path.join(os.path.dirname(__file__), '..', 'mars website'); U = 'https://marstraining.in/computer-classes-for-school-students'
T = 'Computer Classes for CBSE & ICSE, Class 8–10 | MARS Kolkata'
D = 'Computer classes for CBSE and ICSE students of Class 8, 9 and 10: MS Office, IT 402 units and Java for Computer Applications. Live online or in Kolkata.'
e = html.escape
# slug, name, board, hours, school subject it helps with, what you learn
C = [
 ('ms-office-for-cbse-class-8','MS Office for CBSE Class 8','CBSE','1.5 months (15 hours)','School computer classes (books differ by school)','Files and online safety, Word, PowerPoint and a first Excel mark sheet'),
 ('ms-office-for-cbse-class-9','MS Office for CBSE Class 9','CBSE','2 months (24 hours)','Information Technology (402) and Computer Applications (165): Office units','Typing, Word with mail merge, Excel formulas and charts, PowerPoint, LibreOffice'),
 ('ms-office-for-cbse-class-10','MS Office for CBSE Class 10','CBSE','2.5 months (30 hours)','Information Technology (402): document, spreadsheet and database units','Styles, Goal Seek, macros, MS Access, LibreOffice and a mock practical'),
 ('ms-office-for-icse-class-8','MS Office for ICSE Class 8','ICSE','1.5 months (15 hours)','School computer classes (books differ by school)','Flowcharts, Word project report, PowerPoint, Excel functions and charts'),
 ('java-for-icse-class-9','Java for ICSE Class 9','ICSE','2 months (24 hours)','Computer Applications (86): all Class 9 theory units','Objects and classes, operators, Scanner, conditions, loops and patterns'),
 ('java-for-icse-class-10','Java for ICSE Class 10','ICSE','2.5 months (30 hours)','Computer Applications (86): all Class 10 theory units','Constructors, methods, library classes, arrays, strings and a practice paper'),
]
rows = ''.join(f'<tr><th scope="row"><a href="/course/{s}">{e(n)}</a></th><td data-l="Board">{b}</td><td data-l="Duration"><!--dur:{s}-->{e(h)}<!--/dur--></td><td data-l="Helps with">{e(w)}</td><td data-l="Students learn">{e(t)}</td></tr>' for s,n,b,h,w,t in C)
L = lambda s, n: f'<a href="/course/{s}">{n}</a>'
pick = [
 ('CBSE, code 402 (Information Technology)', L('ms-office-for-cbse-class-9','Class 9')+' or '+L('ms-office-for-cbse-class-10','Class 10')+' MS Office course', 'Employability Skills (Part A) and, in Class 10, the unit on a healthy, safe and secure working environment'),
 ('CBSE, code 165 (Computer Applications), Class 9', L('ms-office-for-cbse-class-9','MS Office for CBSE Class 9'), 'Theory units other than Office Tools'),
 ('CBSE, code 165, Class 10', 'Ask us before joining', 'Networking, HTML and cyber ethics: our Class 10 course does not prepare for this paper'),
 ('ICSE, code 86 (Computer Applications)', L('java-for-icse-class-9','Java for Class 9')+' or '+L('java-for-icse-class-10','Java for Class 10'), 'All theory units for exam year 2028 are covered. The school conducts the internal assessment'),
 ('Class 8, CBSE or ICSE', L('ms-office-for-cbse-class-8','CBSE Class 8')+' or '+L('ms-office-for-icse-class-8','ICSE Class 8')+' MS Office course', 'Coding, app development and networks'),
]
prow = ''.join(f'<tr><th scope="row">{a}</th><td data-l="Choose">{b}</td><td data-l="Not covered">{c}</td></tr>' for a,b,c in pick)
tr = [('1','345','5','5','34'),('2','34','4','9','3'),('3','3','3','12','0')]
trow = ''.join(f'<tr><th scope="row">{a}</th><td data-l="n at the start">{b}</td><td data-l="n % 10">{c}</td><td data-l="s becomes">{x}</td><td data-l="n becomes">{y}</td></tr>' for a,b,c,x,y in tr)
F = [
 ('Is the computer subject the same in CBSE and ICSE?','No. In CBSE Class 9 and 10, Information Technology (402) includes documents, spreadsheets and databases. In ICSE, Computer Applications (86) is Java programming. That is why our ICSE courses for Class 9 and 10 teach Java and our CBSE courses teach MS Office.'),
 ('How do I find my child\'s subject code?','Look at the school report card, the syllabus sheet or the exam timetable, or ask the class teacher. The code matters in CBSE, because 402 and 165 have different syllabuses.'),
 ('My child has never done programming. Can they join the Java course?','Yes, the ICSE Class 9 course starts with the first Java program. The Class 10 course expects Class 9 Java, which it revises first.'),
 ('My child\'s school uses LibreOffice. Will MS Office classes help?','Yes. The ideas are the same, and the Class 9 and 10 courses include practice in LibreOffice so that students know where each command is.'),
 ('Are the classes online or in the classroom?','Both. Students can join live online from anywhere in India, or attend at our centre on CIT Road, Kolkata.'),
 ('What is the fee?','Each course page shows the current fee and any offer. Our counsellors can also share the next batch and timings.'),
 ('What does a student need at home?','A laptop or PC. The MS Office courses need MS Office for home practice, and CBSE Class 10 also needs MS Access on a Windows computer. The Java courses use BlueJ and OpenJDK, which are free.'),
 ('Are these courses approved by CBSE or CISCE?','No. They are independent MARS courses. They support school study and do not replace it. Students receive a MARS course completion certificate after the completion exam.'),
]
faq = ''.join(f'<details{"" if i else " open"}><summary>{e(q)}</summary><p>{e(a)}</p></details>' for i,(q,a) in enumerate(F))
main = f'''<main>
  <section class="page-hero ct-hero"><div class="wrap">
    <div>
      <p class="ct-bc"><a href="/">Home</a> › <a href="/courses">Courses</a> › Classes for school students</p>
      <h1>Computer Classes for CBSE and ICSE Students</h1>
      <p>Six courses for Classes 8, 9 and 10: MS Office for CBSE and ICSE students, and Java for ICSE Computer Applications. Join live online from anywhere in India or at our Kolkata centre.</p>
      <div class="cta"><a class="btn acc" href="/computer-classes-for-school-students#courses">Compare the courses</a><a class="btn glass" data-wa href="/#contact" target="_blank" rel="noopener">WhatsApp us</a></div>
      <ul class="ct-facts"><li><b>Classes 8 to 10</b></li><li><b>CBSE and ICSE</b></li><li><b>Practice</b> in every class</li><li><b>ISO 9001:2015</b> certified</li></ul>
    </div>
    <figure><img src="assets/corporate/school-computer-classes.svg" width="1200" height="675" alt="CBSE and ICSE computer courses for Classes 8, 9 and 10" fetchpriority="high"></figure>
  </div></section>

  <section class="sec ct" id="courses"><div class="wrap">
    <div class="sh"><h2>Compare the six courses</h2><p>Open a course to see the full syllabus, outline PDF, current fee and next batch.</p></div>
    <div class="ct-tw"><table class="ct-t sap-t"><thead><tr><th scope="col">Course</th><th scope="col">Board</th><th scope="col">Duration</th><th scope="col">Helps with</th><th scope="col">Students learn</th></tr></thead><tbody>{rows}</tbody></table></div>
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sh"><h2>Choose by board and subject code</h2><p>The same subject name can mean a different paper. Check the code first, then choose the course.</p></div>
    <div class="ct-tw"><table class="ct-t"><thead><tr><th scope="col">Your child's subject</th><th scope="col">Choose</th><th scope="col">What the course does not cover</th></tr></thead><tbody>{prow}</tbody></table></div>
    <p class="ct-more ct-w">CBSE details are from the 2026–27 curriculum. ICSE details are from the syllabus for exam year 2028. For the ICSE 2027 exam, please tell us before joining, because that syllabus is slightly different.</p>
  </div></section>

  <section class="sec ct"><div class="wrap ct-two">
    <div><h2>CBSE: documents, spreadsheets and databases</h2><ul class="ct-ul"><li>School newsletter, mail merge letters and project report in Word</li><li>Mark sheets, charts, Goal Seek and macros in Excel</li><li>A school library database in MS Access</li><li>LibreOffice practice and a mock practical in Class 10</li></ul></div>
    <div><h2>ICSE: Java for Computer Applications</h2><ul class="ct-ul"><li>Programs written and run in BlueJ in every class</li><li>Conditions, loops, series and patterns in Class 9</li><li>Constructors, methods, arrays and strings in Class 10</li><li>15 practice programs, and a timed practice paper in Class 10</li></ul></div>
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sh"><h2>Try one: an ICSE Java output question</h2><p>What does this program print?</p></div>
    <p class="ct-w" style="margin:0 0 22px;line-height:1.7"><code>int n = 345, s = 0; while (n &gt; 0) {{ s += n % 10; n /= 10; }} System.out.print(s);</code></p>
    <div class="ct-tw"><table class="ct-t"><thead><tr><th scope="col">Round</th><th scope="col">n at the start</th><th scope="col">n % 10</th><th scope="col">s becomes</th><th scope="col">n becomes</th></tr></thead><tbody>{trow}</tbody></table></div>
    <p class="ct-more ct-w"><b>Answer: 12.</b> The program adds the digits of 345. Writing the values round by round, as in this table, is the habit we build in class for output questions.</p>
  </div></section>

  <section class="sec ct"><div class="wrap faqwrap">
    <div class="sh"><h2>Questions parents ask</h2></div>
    <div class="faq">{faq}</div>
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sap-end"><div><h2 class="ct-h">Not sure which course fits?</h2><p>Tell us the board, class and subject code. A counsellor will suggest a course and share the fee and next batch.</p></div><div class="sap-acts"><a class="btn prime" data-enquire href="/#contact">Free counselling</a><a class="btn line" href="tel:+919870259245">Call +91 98702 59245</a></div></div>
    <p class="small sap-tm">MARS Training &amp; Solution is an independent training institute. These courses are not run or approved by CBSE or CISCE. MS Office is a product of Microsoft, and Java is a trademark of Oracle.</p>
  </div></section>
</main>'''
g = {'@context':'https://schema.org','@graph':[
 {'@type':'CollectionPage','@id':U+'#page','url':U,'name':'Computer Classes for CBSE and ICSE Students','description':D,'isPartOf':{'@type':'WebSite','url':'https://marstraining.in/','name':'MARS Training & Solution'}},
 {'@type':'ItemList','name':'Computer courses for school students','numberOfItems':len(C),'itemListElement':[{'@type':'ListItem','position':i+1,'name':c[1],'url':'https://marstraining.in/course/'+c[0]} for i,c in enumerate(C)]},
 {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':u} for i,(n,u) in enumerate([('Home','https://marstraining.in/'),('Courses','https://marstraining.in/courses'),('Classes for school students',U)])]},
 {'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in F]}]}
s = open(R+'/corporate-training/advanced-excel.html', encoding='utf8').read()
sub = lambda p, r, s: (lambda m: m[0] if m[1] == 1 else (_ for _ in ()).throw(Exception(p)))(re.subn(p, lambda _: r, s, count=1, flags=re.S))
s = sub(r'<title>.*?</title>', f'<title>{e(T)}</title>', s)
for k, v in (('name="description"', D), ('property="og:title"', T), ('property="og:description"', D), ('property="og:url"', U), ('property="og:image"', 'https://marstraining.in/assets/corporate/school-computer-classes.png')):
  s = sub(r'<meta %s content="[^"]*">' % k, f'<meta {k} content="{e(v)}">', s)
s = sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{U}">', s)
s = sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">'+json.dumps(g, ensure_ascii=False)+'</script>', s)
s = sub(r'<body[^>]*>', '<body data-page="school">', s)
s = sub(r'<main>.*</main>', main, s)
s = re.sub(r'assets/corporate\.css\?v=\d+', 'assets/corporate.css?v=4', s)
open(R+'/computer-classes-for-school-students.html', 'w', encoding='utf8').write(s); print(len(T), len(D), len(re.sub('<[^>]+>', ' ', main).split()), 'words')
