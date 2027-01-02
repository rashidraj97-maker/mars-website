#!/usr/bin/env python3
"""Builds /corporate-training/<module>.html from tools/corporate-data.py and the shell of corporate-training.html.
Run after changing either file:  python3 tools/build-corporate.py   (then: node tools/build-blog.js, for the sitemap)"""
import re, json, html, os, subprocess, importlib.util
T=os.path.dirname(os.path.abspath(__file__));R=os.path.join(os.path.dirname(T),'mars website')
sp=importlib.util.spec_from_file_location('d',os.path.join(T,'corporate-data.py'));d=importlib.util.module_from_spec(sp);sp.loader.exec_module(d)
M=d.M;BY={m['slug']:m for m in M};SITE='https://marstraining.in';e=html.escape
hub=open(os.path.join(R,'corporate-training.html'),encoding='utf8').read()
out=os.path.join(R,'corporate-training');os.makedirs(out,exist_ok=True)
RES={'excel':[('Public sector bank','Advanced Excel and PowerPoint','22','4.7','22 of 22'),('Engineering company','Advanced Excel, 3 batches','55','4.5','52 of 55'),('Chemicals company','Advanced Excel','24','4.5','24 of 24')],
     'ppt':[('Public sector bank','Advanced Excel and PowerPoint','22','4.7','22 of 22'),('Textile machinery company','Advanced Excel and PowerPoint, 2 batches','47','4.3','39 of 47')]}
tab=lambda h,rows:'<div class="ct-tw"><table class="ct-t"><thead><tr>'+''.join(f'<th scope="col">{x}</th>' for x in h)+'</tr></thead><tbody>'+''.join('<tr>'+''.join((f'<th scope="row">{c}</th>' if i==0 else f'<td data-l="{h[i]}">{c}</td>') for i,c in enumerate(r))+'</tr>' for r in rows)+'</tbody></table></div>'
COMMON=[('Where can the training take place?','At your office in Kolkata, Mumbai or Pune, in other cities such as Delhi NCR, Bengaluru, Hyderabad and Chennai on request, or live online for teams anywhere in India.'),
        ('How do we ask for a proposal?','Use the form on this page. Tell us the topic, number of participants, city and preferred dates, and our corporate team will reply within one working day.')]
for m in M:
    url=f"{SITE}/corporate-training/{m['slug']}";S=hub
    assert len(m['title'])<=66 and 130<=len(m['desc'])<=160,(m['slug'],len(m['title']),len(m['desc']))
    faq=m['faq']+COMMON
    S=re.sub(r'<title>.*?</title>',lambda _:'<title>'+e(m['title'])+'</title>',S)
    S=re.sub(r'<meta name="description" content="[^"]*">',lambda _:f'<meta name="description" content="{e(m["desc"])}">',S)
    S=re.sub(r'<meta property="og:title" content="[^"]*">',lambda _:f'<meta property="og:title" content="{e(m["title"])}">',S)
    S=re.sub(r'<meta property="og:description" content="[^"]*">',lambda _:f'<meta property="og:description" content="{e(m["desc"])}">',S)
    S=re.sub(r'<meta property="og:image" content="[^"]*">',f'<meta property="og:image" content="{SITE}/assets/corporate/{m["slug"]}.png">',S)
    S=S.replace('<link rel="canonical" href="%s/corporate-training">'%SITE,'<link rel="canonical" href="%s">'%url).replace('<meta property="og:url" content="%s/corporate-training">'%SITE,'<meta property="og:url" content="%s">'%url)
    S=S.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="/">',1)
    ld={"@context":"https://schema.org","@graph":[{"@type":"Service","@id":url+"#service","name":m['h1'],"serviceType":m['name']+" corporate training","url":url,"description":m['desc'],"image":f"{SITE}/assets/corporate/{m['slug']}.png","provider":{"@type":"EducationalOrganization","@id":SITE+"/#org","name":"MARS Training & Solution","url":SITE+"/"},"areaServed":{"@type":"Country","name":"India"},"audience":{"@type":"BusinessAudience","name":"Companies and corporate teams"},"isRelatedTo":{"@id":SITE+"/corporate-training#service"}},
      {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":"Corporate Training","item":SITE+"/corporate-training"},{"@type":"ListItem","position":3,"name":m['name'],"item":url}]},
      {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]}]}
    S=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda _:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False).replace('</','<\\/')+'</script>',S,flags=re.S)
    S=S.replace('<body data-page="corporate">','<body data-page="corporate" data-want="%s">'%e('|'.join(m['want'])))
    here=f"/corporate-training/{m['slug']}"
    main=f'''<main>
  <section class="page-hero ct-hero"><div class="wrap">
    <div>
      <p class="ct-bc"><a href="/">Home</a> › <a href="/corporate-training">Corporate Training</a> › {m['name']}</p>
      <h1>{m['h1']}</h1>
      <p>{m['lead']}</p>
      <div class="cta"><a class="btn acc" href="{here}#enquiry">Request a corporate proposal</a><a class="btn glass" data-wa href="{here}#enquiry" target="_blank" rel="noopener">WhatsApp us</a></div>
      <ul class="ct-facts"><li><b>31+ years</b> of training</li><li><b>500+</b> corporate clients</li><li><b>4 lakh+</b> participants</li><li><b>ISO 9001:2015</b> certified</li></ul>
    </div>
    <figure><img src="assets/corporate/{m['slug']}.svg" width="1200" height="675" alt="Illustration: {m['alt']}" fetchpriority="high"></figure>
  </div></section>

  <section class="sec ct"><div class="wrap ct-two">
    <div><h2>What your team will be able to do</h2><ul class="ct-ul">{''.join(f'<li>{x}</li>' for x in m['out'])}</ul></div>
    <div><h2>Who should attend</h2><p>{m['who']}</p><p>Sessions are hands-on. Experienced MARS trainers teach live and help participants as they work on their own laptops.</p></div>
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sh"><h2>Sample {m['name']} training plan</h2><p>Use this as a starting point. We adjust topics, order and hours after we understand your team's work.</p></div>
    {tab(['When','Topics','Practice'],m['plan'])}
  </div></section>

  <section class="sec ct"><div class="wrap ct-read">
    <h2>{m['exh']}</h2>
    {m['ex']}
  </div></section>

  <section class="sec alt ct"><div class="wrap">
    <div class="sh"><h2>Choose a format that fits your team</h2><p>Available for one team, several departments or a company-wide rollout in batches.</p></div>
    {tab(['Format','Best for'],m['fmt'])}
    <p class="ct-more ct-w"><b>On-site:</b> Kolkata, Mumbai and Pune, with other cities such as Delhi NCR, Bengaluru, Hyderabad and Chennai on request. <b>Live online:</b> anywhere in India and overseas.</p>
  </div></section>
'''
    if m['res']: main+=f'''
  <section class="sec ct"><div class="wrap">
    <div class="sh"><h2>Results from past programmes</h2><p>Scores come from forms filled in by participants in 2022. Company names are not shown.</p></div>
    {tab(['Client','Programme','Participants','Score out of 5','Would recommend it'],RES[m['res']])}
  </div></section>
'''
    main+=f'''
  <section class="sec {'alt ' if m['res'] else ''}ct"><div class="wrap faqwrap">
    <div class="sh"><h2>Questions from HR and L&amp;D teams</h2></div>
    <div class="faq">{''.join(f'<details{" open" if i==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i,(q,a) in enumerate(faq))}</div>
  </div></section>

  <section class="sec ct"><div class="wrap"><h2 class="ct-h">Related training</h2>
    <p class="ct-l">{''.join(f'<a href="/corporate-training/{r}">{BY[r]["name"]} for teams</a>' for r in m['rel'])}<a href="/corporate-training">All corporate programmes</a></p>
    <p>Learning on your own? See the <a href="/course/{m['course'][0]}">{m['course'][1]}</a>{m.get('course2','')}. You may also like: <a href="/blog/{m['blog'][0]}">{m['blog'][1]}</a>.</p>
  </div></section>

'''
    k=S.index('  <section class="sec alt ct" id="enquiry">');i=S.index('<main>')
    S=S[:i]+main+S[k:]
    open(os.path.join(out,m['slug']+'.html'),'w',encoding='utf8').write(S)
print('Built',len(M),'corporate module pages')
