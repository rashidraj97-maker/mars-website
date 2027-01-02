# Content of the corporate training module pages. No fees, client names or trainer names here.
M = [
dict(slug='advanced-excel', alt='a spreadsheet with a SUMIFS formula and a column chart', name='Advanced Excel', want=['Advanced Excel'],
 title='Advanced Excel Corporate Training in India & Kolkata | MARS',
 desc='Advanced Excel corporate training for teams: clean data, lookups, Pivot Tables and dashboards. On-site or live online across India, with a sample 2-day plan.',
 h1='Advanced Excel Corporate Training',
 lead='Help your team clean data, trust its numbers and finish regular reports faster. We train at your office or live online, with exercises based on the files your people use.',
 out=['Clean exported data: extra spaces, numbers stored as text and mixed dates','Match two lists with XLOOKUP, or INDEX-MATCH in older versions','Summarise thousands of rows with Pivot Tables and slicers','Total by region, month or product with SUMIFS and COUNTIFS','Build a one-page report that updates when the data changes'],
 who='Accounts, sales, HR, operations, stores and MIS teams that work in Excel every week.',
 plan=[('Day 1, morning','Clean and structure data: Tables, text and date fixes, removing duplicates, data validation','Repair an export that will not add up'),('Day 1, afternoon','Lookups and conditional totals: XLOOKUP, INDEX-MATCH, SUMIFS, IF with AND and OR','Match a sales file with a product list'),('Day 2, morning','Pivot Tables, slicers, grouping by month and calculated fields','Summarise sales by region and salesperson'),('Day 2, afternoon','Charts, conditional formatting, sheet protection and a one-page dashboard','Build and present a monthly report')],
 exh='A task we practise: a sales file that will not add up',
 ex='''<p>Exports often look right but total wrongly. Here, the region names do not match and two amounts are stored as text.</p>
<div class="ct-tw"><table class="ct-t ct-sm"><thead><tr><th scope="col">A: Region</th><th scope="col">B: Amount</th><th scope="col">C: Clean region</th><th scope="col">D: Clean amount</th></tr></thead><tbody><tr><td>"east "</td><td>"12,500"</td><td>East</td><td>12500</td></tr><tr><td>"EAST"</td><td>"8,000"</td><td>East</td><td>8000</td></tr><tr><td>"West"</td><td>9500</td><td>West</td><td>9500</td></tr></tbody></table></div>
<pre><code>C2: =PROPER(TRIM(A2))
D2: =VALUE(SUBSTITUTE(B2,",",""))
East total: =SUMIFS(D2:D4,C2:C4,"East")</code></pre>
<p>The East total is <b>20500</b>. Participants fix a longer file like this, then turn it into a Pivot Table.</p>''',
 fmt=[('1 day','A team that knows the basics and needs lookups and Pivot Tables'),('2 days','Most teams: from messy data to a finished report'),('Short weekly sessions','Teams that cannot leave their work for a full day')],
 faq=[('Can you train beginners and advanced users separately?','Yes, and we recommend it. Beginners can start with formulas, sorting and formatting, while regular users move to lookups, Pivot Tables and dashboards.'),('Which Excel version do we need?','Excel 2016 or later covers most topics. XLOOKUP and FILTER need Excel 2021, Excel 2024 or Microsoft 365. For older versions, we teach INDEX-MATCH and other alternatives.'),('Can you use our own reports in the training?','Yes. Share a sample with names, amounts and other confidential details changed or removed, and we can plan exercises around it.')],
 rel=['excel-vba-automation','power-bi','data-analytics'], course=('advanced-excel','Advanced Excel course for individuals'), blog=('xlookup-vs-vlookup','XLOOKUP vs VLOOKUP, explained with examples'), res='excel'),

dict(slug='generative-ai', alt='an AI assistant summarising a sales report', name='Generative AI', want=['Gen AI (ChatGPT, Gemini & Copilot)'],
 title='Generative AI Corporate Training for Teams in India | MARS',
 desc='Gen AI corporate training for non-technical teams: ChatGPT, Gemini and Copilot for emails, reports and Excel, with data safety. On-site or live online in India.',
 h1='Generative AI Corporate Training',
 lead='Teach your team to use ChatGPT, Gemini and Copilot for everyday work, and to check the result before it is used. No coding is needed.',
 out=['Write clear prompts with the reader, facts, goal and format','Draft emails, notices, minutes and reports faster','Get Excel formulas explained and tested on sample rows','Turn notes into a presentation outline','Know what must never be pasted into a public AI tool'],
 who='HR, administration, sales, marketing, finance and managers. Participants only need to be comfortable with a browser and MS Office.',
 plan=[('Session 1','What AI tools can and cannot do, and how to write a clear prompt','Improve three weak prompts from daily work'),('Session 2','Emails, minutes, notices and document drafts in Word','Turn rough notes into minutes with owners and dates'),('Session 3','Formulas, data clean-up and summaries in Excel','Ask for a formula, then test it on known data'),('Session 4','Presentation outlines, checking facts and data safety rules','Agree a one-page list of dos and don\'ts for the team')],
 exh='A task we practise: from a weak prompt to a useful one',
 ex='''<p>Most poor answers start with a thin request. Participants rewrite prompts like the first one and compare the results.</p>
<pre><code>Weak: Write a mail about the meeting.

Better:
Write an email to all branch managers.
Facts: review meeting on Friday, 11 am, online. Sales
figures are due by Thursday, 4 pm.
Goal: get every branch to send its figures on time.
Tone: polite and clear. Length: under 90 words.
Do not add any date or name that I have not given.</code></pre>
<p>They then check every name, date and promise in the answer against the facts before sending it.</p>''',
 fmt=[('Half day','Managers who want an overview, examples and safe-use rules'),('1 day','Office teams that want hands-on practice'),('Two or more sessions','Teams that also want role-based practice for HR, sales or finance')],
 faq=[('Do participants need paid AI accounts?','Not for the basics. Free versions are enough for most prompt practice. Copilot inside Word, Excel and PowerPoint needs a suitable Microsoft plan, so tell us which tools your company has approved.'),('How do you handle confidential data?','We practise with made-up data. The training also covers what not to share, such as customer details, salaries, passwords and unpublished accounts, and your own AI policy comes first.'),('Is this training technical?','No. It is for people who write, report, plan and present. For Python or machine learning, ask us about a separate programme.')],
 rel=['advanced-powerpoint','ms-office','advanced-excel'], course=('gen-ai-chatgpt-gemini-copilot','Gen AI course for individuals'), course2=' or the <a href="/course/claude-ai">Claude AI course</a>', blog=('how-to-use-ai-for-daily-office-work','AI for daily office work: prompts and safety rules'), res=None),

dict(slug='power-bi', alt='a business dashboard with sales figures and charts', name='Power BI', want=['Power BI'],
 title='Power BI Corporate Training in India & Kolkata | MARS',
 desc='Power BI corporate training for teams: Power Query, data modelling, DAX and dashboards your managers can use. On-site or live online, with a sample 3-day plan.',
 h1='Power BI Corporate Training',
 lead='Move your team from copying numbers into slides to dashboards that refresh. Participants build one complete report, from raw files to a shared dashboard.',
 out=['Combine files from several branches with Power Query','Connect tables in a clean data model','Write DAX measures for totals, growth and share','Design a report page that answers a manager\'s question','Publish, refresh and limit what each user can see'],
 who='MIS, finance, sales operations and analyst teams that already use Excel, and managers who read their reports.',
 plan=[('Day 1','Connect to Excel, CSV and folders, clean data in Power Query, and build relationships','Combine monthly branch files into one table'),('Day 2','Measures with SUM, CALCULATE and DIVIDE, a date table and time comparisons','Compare this month with last month and last year'),('Day 3','Report design, drill-through, publishing, refresh and row-level security','Present a dashboard and explain what it shows')],
 exh='A task we practise: this month against last month',
 ex='''<p>Managers ask this every month. Participants write the measures once, and the numbers then follow whichever month or region is selected. The model needs a date table marked as such.</p>
<pre><code>Total Sales = SUM(Sales[Amount])

Last Month = CALCULATE([Total Sales],
    DATEADD('Date'[Date], -1, MONTH))

Growth % = DIVIDE([Total Sales] - [Last Month], [Last Month])</code></pre>
<p>If May sales are 92000 and April sales are 80000, choosing May shows growth of <b>15%</b>. DIVIDE leaves the result blank when there is no earlier month, instead of showing an error.</p>''',
 fmt=[('2 days','Teams with strong Excel skills and a ready data source'),('3 days','Most teams: cleaning, modelling, DAX and publishing'),('Short weekly sessions','Teams that want to apply each step to their own report')],
 faq=[('Do participants need to know Excel first?','They should be comfortable with tables, formulas and Pivot Tables. If not, we can add a short Excel session before the Power BI programme.'),('What software is needed?','Power BI Desktop is free and runs on Windows. Sharing reports through the Power BI Service usually needs a paid licence, so tell us what your company already has.'),('Can you help us build our own dashboard?','Participants can practise on a sample of your data once confidential details are removed. If you want us to build a finished dashboard for you, ask for that separately in your enquiry.')],
 rel=['advanced-excel','data-analytics','excel-vba-automation'], course=('power-bi','Power BI course for individuals'), blog=('power-bi-for-beginners','Power BI for beginners: build your first report'), res=None),

dict(slug='google-sheets-apps-script', alt='a script editor beside a shared sheet', name='Google Sheets and Apps Script', want=['Google Sheets with App script (AUTOMATION)'],
 title='Google Sheets & Apps Script Corporate Training India | MARS',
 desc='Google Sheets and Apps Script corporate training: shared trackers, QUERY reports, Forms and automatic emails for your team. Live online or on-site across India.',
 h1='Google Sheets and Apps Script Corporate Training',
 lead='For teams that run their work in shared sheets. Learn to build trackers people can rely on, then automate the reminders and reports around them.',
 out=['Build shared trackers with drop-downs and protected ranges','Pull live reports from a sheet with QUERY, FILTER and Pivot Tables','Bring data from other files with IMPORTRANGE','Collect requests with Google Forms','Send emails and update records automatically with Apps Script'],
 who='Operations, HR, sales and administration teams, start-ups and distributed teams that share files online. Apps Script sessions suit people who are ready to try simple code.',
 plan=[('Day 1, morning','Shared trackers: validation, protected ranges, conditional formatting and version history','Build a task tracker with clear owners'),('Day 1, afternoon','QUERY, FILTER, IMPORTRANGE and Pivot Tables','Create a report that updates as the tracker changes'),('Day 2, morning','Google Forms linked to Sheets, and the first Apps Script functions','Give each new request its own number'),('Day 2, afternoon','Automatic emails, custom menus and time-based triggers','Send a daily list of overdue tasks')],
 exh='A task we practise: reminders for overdue work',
 ex='''<p>The Tasks sheet has five columns: Task, Owner, Email, Due date and Status. This script emails the owner of every task that is late and not done.</p>
<pre><code>function remindOverdue() {
  const rows = SpreadsheetApp.getActive()
    .getSheetByName('Tasks').getDataRange()
    .getValues().slice(1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  rows.forEach(([task, owner, email, due, status]) =&gt; {
    if (due instanceof Date &amp;&amp; due &lt; today &amp;&amp; status !== 'Done') {
      MailApp.sendEmail(email, 'Overdue: ' + task,
        'Hi ' + owner + ', please update the tracker.');
    }
  });
}</code></pre>
<p>Participants test it with their own email address first, then add a daily trigger. They also learn about Google\'s daily email limits.</p>''',
 fmt=[('1 day','Google Sheets only: trackers, formulas and reports'),('2 days','Google Sheets with an introduction to automation'),('Several short sessions','Teams that want to build and test a complete workflow')],
 faq=[('Do we need Google Workspace?','A Google account is enough to practise. If your company uses Workspace, your administrator may need to allow scripts and external sharing before the training.'),('Is coding experience required?','Not for the Google Sheets part. For Apps Script, comfort with formulas helps. We begin with short functions and explain each line.'),('Can you automate one of our processes?','We can use a simple version of your process as the practice project. A complete business system is separate work, so mention it in your enquiry.')],
 rel=['excel-vba-automation','advanced-excel','data-analytics'], course=('google-sheets-with-app-script-automation','Google Sheets with Apps Script course for individuals'), blog=('google-apps-script-for-beginners','Google Apps Script for beginners'), res=None),

dict(slug='advanced-powerpoint', alt='a slide with a clear headline and one highlighted column', name='Advanced PowerPoint', want=['MS PowerPoint'],
 title='Advanced PowerPoint Corporate Training in India | MARS',
 desc='Advanced PowerPoint corporate training: clear headlines, better charts, Slide Master and templates your whole team can use. On-site or live online across India.',
 h1='Advanced PowerPoint Corporate Training',
 lead='Help your team make presentations that lead to a decision. The training covers the message, the chart and the design, and then the tools that make slides quicker to build.',
 out=['Plan a presentation around one decision or message','Write headlines that state the point, not just the topic','Choose the right chart and remove what does not help','Set up a company template with Slide Master and theme colours','Link charts to Excel, and use animation only where it explains something'],
 who='Managers, sales, marketing, finance and project teams that present to clients or senior management.',
 plan=[('Session 1','Audience, message and story: one idea per slide','Turn a long report into a 6-slide outline'),('Session 2','Slide Master, layouts, theme fonts and colours','Build a template that keeps every slide consistent'),('Session 3','Charts, tables, SmartArt and links to Excel','Rebuild a crowded slide so the point is clear'),('Session 4','Animation, Presenter View, rehearsal and delivery','Present two slides and receive feedback')],
 exh='A task we practise: make the headline do the work',
 ex='''<p>A topic tells people what the slide is about. A headline tells them what to notice.</p>
<div class="ct-tw"><table class="ct-t ct-sm"><thead><tr><th scope="col">Topic headline</th><th scope="col">Clear headline</th><th scope="col">Best visual</th></tr></thead><tbody><tr><td>Regional sales</td><td>South missed its target by 12%, mostly in May</td><td>Column chart, South highlighted</td></tr><tr><td>Project status</td><td>Testing is two weeks late and needs one more person</td><td>Timeline with the delay marked</td></tr><tr><td>Customer complaints</td><td>Late delivery causes half of all complaints</td><td>Sorted bar chart</td></tr></tbody></table></div>
<p>Participants bring two slides of their own, with confidential details removed, and improve them during the session. The figures above are made-up examples.</p>''',
 fmt=[('1 day','Teams that already use PowerPoint and want clearer slides'),('2 days','Adds template building, Excel-linked charts and presentation practice'),('With Excel','Teams that analyse data and then present it')],
 faq=[('Can you work with our company template?','Yes. Share the template before the session, and participants will practise in it. If you do not have one, building a simple master can be part of the training.'),('Do you also cover speaking skills?','We cover rehearsal, Presenter View and delivering a clear message. For wider communication training, ask us to combine this with our communication skills programme.'),('Can PowerPoint be combined with Excel training?','Yes. This is a practical combination, because teams learn to analyse data in Excel and present the result in PowerPoint.')],
 rel=['generative-ai','ms-office','advanced-excel'], course=('ms-powerpoint','MS PowerPoint course for individuals'), blog=('ms-office-workflow-monthly-report','One monthly report, from Excel to PowerPoint'), res='ppt'),

dict(slug='ms-office', alt='documents, spreadsheets and slides beside a skills checklist', name='MS Office', want=['Complete MS Office'],
 title='MS Office Corporate Training for Employees in India | MARS',
 desc='Complete MS Office corporate training for employees: Excel, Word, PowerPoint and Outlook, taught through real office tasks. On-site or live online across India.',
 h1='Complete MS Office Corporate Training',
 lead='One programme for the tools your staff use all day. Teams learn Excel, Word, PowerPoint and Outlook through the documents, reports and messages that move between them.',
 out=['Keep lists, totals and simple reports in Excel','Format long Word documents with styles and an automatic contents page','Create letters for many people with mail merge','Prepare consistent slides from a template','Organise email, meetings and tasks in Outlook'],
 who='New joiners, front office, administration, HR, accounts and branch staff who need a common standard of computer skills.',
 plan=[('Module 1: Excel','Formulas, sorting, filtering, lookups and Pivot Tables','Prepare a monthly summary from a raw list'),('Module 2: Word','Styles, tables, headers, contents page and mail merge','Create a formatted report and personalised letters'),('Module 3: PowerPoint','Slide Master, charts and clear layouts','Present the monthly summary in five slides'),('Module 4: Outlook','Folders, rules, calendar, tasks and professional email','Share the report and schedule the review meeting')],
 exh='A task we practise: one report through four programs',
 ex='''<p>Participants use the same small set of figures all the way through, so they see how the programs work together.</p>
<ol class="ct-ol"><li><b>Excel:</b> summarise sales by region in a Pivot Table and make one chart.</li><li><b>Word:</b> paste the chart as a linked object into a two-page report that uses heading styles.</li><li><b>PowerPoint:</b> make three slides, each with one message.</li><li><b>Outlook:</b> send the report with a clear subject line and invite the team to a review.</li></ol>
<p>When a figure changes in Excel, they update the linked chart instead of rebuilding the report.</p>''',
 fmt=[('2 to 3 days','A shared foundation for staff in one location'),('One module at a time','Teams that need only Excel and Word, for example'),('Several weeks, short sessions','New joiners and branches that train around working hours')],
 faq=[('Can we choose only some of the programs?','Yes. Many teams combine two, such as Excel with PowerPoint or Word with Outlook. The outline and hours are planned around what you select.'),('Can you check each person\'s level before the training?','Yes, we can plan a short skill check so that participants join a suitable batch. Tell us in your enquiry if you would like this.'),('Do participants receive a certificate?','MARS can provide certificates for the programme. Tell us what your company needs, such as attendance or an assessment, when you ask for a proposal.')],
 rel=['advanced-excel','advanced-powerpoint','generative-ai'], course=('complete-ms-office','Complete MS Office course for individuals'), blog=('ms-office-skills-checklist-for-jobs','MS Office skills checklist and self-test'), res='ppt'),

dict(slug='data-analytics', alt='a bar chart under a magnifying glass with analysis steps', name='Data Analytics and Business Analytics', want=['Data Analytics','Business Analytics'],
 title='Data & Business Analytics Corporate Training India | MARS',
 desc='Data analytics and business analytics corporate training in Excel, SQL, Power BI and Python, planned around your work. On-site or live online in India.',
 h1='Data Analytics and Business Analytics Corporate Training',
 lead='Give your team a shared way to go from a business question to a reliable answer. Choose the tools you need, from Excel and SQL to Power BI and Python.',
 out=['Turn a vague request into a question that data can answer','Check data for gaps, duplicates and odd values','Query and join tables with SQL','Show results in a clear chart or Power BI dashboard','Explain what the data shows, and what it does not'],
 who='Business, finance, sales, operations and IT teams. Beginners can start with Excel and Power BI, while technical teams can add SQL and Python.',
 plan=[('Stage 1: Question and data','Defining measures, checking data quality and summarising in Excel','Write the question and test whether the data can answer it'),('Stage 2: SQL','SELECT, filters, GROUP BY and joins','Find which region or product changed most'),('Stage 3: Power BI','Model, measures and a dashboard page','Build a page a manager can filter'),('Stage 4: Python or forecasting (optional)','Larger files with pandas, simple trends and forecasts','Automate a repeated analysis')],
 exh='A task we practise: which region changed?',
 ex='''<p>Total sales are flat, but a manager feels something is wrong. One query shows what the total hides.</p>
<pre><code>SELECT region,
       SUM(CASE WHEN month = 'May' THEN amount ELSE 0 END) AS may_sales,
       SUM(CASE WHEN month = 'Jun' THEN amount ELSE 0 END) AS jun_sales
FROM sales
GROUP BY region
ORDER BY region;</code></pre>
<div class="ct-tw"><table class="ct-t ct-sm"><thead><tr><th scope="col">region</th><th scope="col">may_sales</th><th scope="col">jun_sales</th></tr></thead><tbody><tr><td>East</td><td>40000</td><td>52000</td></tr><tr><td>South</td><td>45000</td><td>33000</td></tr></tbody></table></div>
<p>Both months total 85000, yet South fell by 12000 while East rose by the same amount. Participants then ask the next question: which product or customer caused it?</p>''',
 fmt=[('2 to 3 days','Excel and Power BI for business users'),('4 to 5 days','Adds SQL and a complete team project'),('Several weeks','A full analytics programme with Python, taught in short sessions')],
 faq=[('What is the difference between data analytics and business analytics training?','Data analytics focuses on preparing, querying and presenting data. Business analytics puts more weight on measures, forecasting and decisions. For a company team, we usually combine the parts you need.'),('Does everyone need to learn Python?','No. Many business teams work well with Excel, SQL and Power BI. Python helps when files are large or the same analysis is repeated often.'),('Can the project use our business problem?','Yes, if you can share a safe sample with confidential details removed. If not, we use practice data from a similar kind of business.')],
 rel=['power-bi','advanced-excel','google-sheets-apps-script'], course=('data-analytics','Data Analytics course for individuals'), blog=('data-analytics-vs-data-analysis','Data analytics vs data analysis'), res=None),

dict(slug='excel-vba-automation', alt='a VBA macro beside a report', name='Excel VBA and Automation', want=['VBA/Macros'],
 title='Excel VBA & Automation Corporate Training India | MARS',
 desc='Excel VBA corporate training for teams: record, write and debug macros that combine files and build reports. On-site or live online, with a sample 3-day plan.',
 h1='Excel VBA and Automation Corporate Training',
 lead='For teams that repeat the same Excel steps every day or month. Learn to record, write and maintain macros that others can also understand and use safely.',
 out=['Record a macro, then edit it so it works on any file size','Use variables, conditions and loops with confidence','Combine sheets and files into one master table','Build a simple form for clean data entry','Handle errors, and document macros for the next person'],
 who='MIS, accounts, operations and reporting staff with good Excel skills. No earlier programming experience is needed.',
 plan=[('Day 1','Recorder, VBA editor, ranges, variables and IF conditions','Turn a recorded macro into one that adjusts to the data'),('Day 2','Loops, worksheets, workbooks and combining data','Bring all branch sheets into one master sheet'),('Day 3','UserForms, error handling, buttons and safe sharing','Finish one automation from the team\'s own work')],
 exh='A task we practise: combine every branch sheet',
 ex='''<p>Each branch has its own sheet with the same four columns. This macro copies them all into a sheet named Master, which already has the headings in row 1.</p>
<pre><code>Sub CombineBranches()
    Dim ws As Worksheet, m As Worksheet
    Dim r As Long, n As Long
    Set m = ThisWorkbook.Worksheets("Master")
    m.Range("A2:D" &amp; m.Rows.Count).ClearContents
    r = 2
    For Each ws In ThisWorkbook.Worksheets
        If ws.Name &lt;&gt; m.Name Then
            n = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row
            If n &gt; 1 Then
                m.Cells(r, 1).Resize(n - 1, 4).Value = _
                    ws.Range("A2:D" &amp; n).Value
                r = r + n - 1
            End If
        End If
    Next ws
End Sub</code></pre>
<p>The macro clears the Master sheet first and cannot be undone, so participants also learn to keep a backup and test on a copy.</p>''',
 fmt=[('2 days','Users who already record macros and want to write their own'),('3 days','Most teams: from the recorder to a finished automation'),('Short weekly sessions','Teams that want to build one automation step by step')],
 faq=[('Do participants need programming experience?','No. They should be confident with Excel formulas and Tables. We start with the recorder and explain the code line by line.'),('Will macros work on our company laptops?','VBA works in desktop Excel, not in Excel for the web. Some companies block macros, so please check your IT policy before the training.'),('Should we learn VBA or Power Automate?','VBA suits work inside Excel files. Power Automate suits steps that move between apps, such as email, forms and approvals. We can cover either, or advise after hearing about your process.')],
 rel=['advanced-excel','google-sheets-apps-script','power-bi'], course=('vba-macros','VBA and Macros course for individuals'), blog=('vba-loops-explained-with-examples','VBA loops explained with examples'), res='excel'),
]
