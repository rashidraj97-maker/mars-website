/* MARS Blog articles (newest first). After adding or changing one, run:  node tools/build-blog.js
   slug: short web name (lowercase letters, numbers, dashes)
   cat: one of the Courses page categories: Office & Productivity | Data & Analytics | AI & Programming |
        Automation & Google | ERP & Accounting | Career Skills
   course: the MARS course the article is about (exact title from the Courses page; used for the "View the course" link)
   body: HTML. How to write one: tools/BLOG_GUIDE.md */
window.MARS_POSTS = [
  {
    slug: 'basic-computer-skills-for-beginners',
    title: 'Basic computer skills for beginners: where to start and why',
    cat: 'Office & Productivity',
    course: 'Basics of Computer',
    date: '2026-12-06',
    read: 6,
    excerpt: 'Learning basic computer skills from scratch? A beginner guide to Windows, files, email, Word, Excel and shortcuts, with a simple 4-week practice plan.',
    body: `
<p>Almost every job form, college admission, bank service and government scheme now expects you to use a computer. If you have never been taught properly, that can feel stressful: you know the computer can do a lot, but you are not sure where to click, where your files went, or how to send a document by email without help.</p>
<p>The good news is that <b>basic computer skills</b> are learnable by anyone, at any age, in a few weeks of regular practice. This guide explains which skills matter most, in what order to learn them, the shortcuts worth memorising on day one, and a simple practice plan you can follow at home.</p>

<h2>Why basic computer skills matter today</h2>
<p>Computer skills are no longer only for office jobs. Students submit assignments online, shop owners keep records in spreadsheets, and families pay bills, book tickets and download documents through websites and email.</p>
<p>Being comfortable with a computer also makes you more independent. You stop waiting for someone else to fill in a form, print a file or find an email. And once the basics are strong, learning bigger tools such as Advanced Excel, Tally or Power BI becomes much easier, because you are no longer fighting the computer itself.</p>

<h2>The core skills to learn, in the right order</h2>
<p>Beginners often jump straight into Excel or Word and get lost. It works better to build up in layers, where each skill supports the next one.</p>

<h3>1. Using Windows with confidence</h3>
<p>Start with the desktop, the Start menu and the taskbar. Learn to open, minimise, maximise and close windows, and to switch between open programs. Practise using the mouse properly: single click to select, double click to open, right click for more options, and click-and-drag to move things.</p>

<h3>2. Files, folders and File Explorer</h3>
<p>This is the skill that saves the most frustration. Learn how to create a folder, rename it, and save a file into it on purpose, rather than letting it land wherever the computer chooses. Understand that a deleted file usually goes to the <b>Recycle Bin</b> first, so it can be restored if you made a mistake.</p>
<p>A simple habit helps: make one main folder (for example "My Documents 2027") with sub-folders such as Bills, Certificates, Work and Photos. When everything has a home, you will always find it again.</p>

<h3>3. Internet, search and email</h3>
<p>Learn to open a browser, type a website address, use a search engine and judge which results are reliable. Then set up an email account and practise the full cycle: write an email, attach a file, send it, reply, forward, and download an attachment you received.</p>

<h3>4. Basic Word: everyday documents</h3>
<p>In Microsoft Word, focus on what you will actually use: typing and correcting text, bold and italics, font size, alignment, bullet points, inserting a picture, and printing or saving as PDF. With just these, you can make a job application, a notice or a neat letter.</p>

<h3>5. Basic Excel: simple calculations</h3>
<p>Excel looks frightening at first, but the basics are simple. Learn what a cell, row and column are, how to type data, and how to add up numbers with a formula. Sorting and filtering a small list comes next.</p>

<h2>A worked example: your first Excel formula</h2>
<p>Suppose you want to total a week of household expenses. Type the items in column A and the amounts in column B:</p>
<pre><code>     A            B
1    Item         Amount
2    Milk         420
3    Vegetables   650
4    Electricity  1200
5    Mobile       299
6    Total        =SUM(B2:B5)</code></pre>
<p>Click cell B6, type <code>=SUM(B2:B5)</code> and press Enter. Excel shows 2569, the total of the four amounts. Change any amount and the total updates automatically. That one idea, that a formula recalculates when the data changes, is the foundation of everything people do in Excel.</p>

<h2>Keyboard shortcuts every beginner should know</h2>
<p>Shortcuts make you faster and more confident. These work in Windows and in most programs:</p>
<ul>
<li><b>Ctrl + C</b>: copy the selected text or file</li>
<li><b>Ctrl + X</b>: cut</li>
<li><b>Ctrl + V</b>: paste</li>
<li><b>Ctrl + Z</b>: undo the last action (your best friend as a beginner)</li>
<li><b>Ctrl + S</b>: save the file you are working on</li>
<li><b>Ctrl + P</b>: print</li>
<li><b>Alt + Tab</b>: switch between open windows</li>
<li><b>Windows key + E</b>: open File Explorer</li>
<li><b>Windows key + D</b>: show the desktop</li>
<li><b>F2</b>: rename the selected file or folder</li>
</ul>
<p>Once these feel natural, you can pick up more. If you later move into reporting work, our list of <a href="/blog/excel-shortcuts-for-mis">Excel shortcuts every MIS professional should know</a> is a good next step.</p>

<h2>Common beginner mistakes (and how to avoid them)</h2>
<ul>
<li><b>Not saving work.</b> Press Ctrl + S every few minutes, especially before closing a program.</li>
<li><b>Saving files with names like "New Document (3)".</b> Use clear names such as "Rent receipt March".</li>
<li><b>Keeping everything on the desktop.</b> Use folders instead, so the desktop stays clean and files are easy to find.</li>
<li><b>Clicking every link in an email.</b> Be careful with messages asking for passwords, OTPs or urgent payments. Banks and genuine services do not ask for your OTP or password by email.</li>
<li><b>Practising only in class.</b> Skills stick when you use them at home, even for 20 minutes a day.</li>
</ul>

<h2>A simple 4-week practice plan</h2>
<ol>
<li><b>Week 1:</b> Mouse and keyboard practice, the Start menu, opening and closing programs, and creating your folder structure.</li>
<li><b>Week 2:</b> Browsing, searching and email. Send yourself an email with an attachment and download it again.</li>
<li><b>Week 3:</b> Word. Type a one-page letter, format it, add a picture and save it as PDF.</li>
<li><b>Week 4:</b> Excel. Make a monthly expense list, total it with SUM, then sort it from highest to lowest amount.</li>
</ol>
<p>At the end of the month, you will have done every core task at least once on your own, which is the real test of basic computer skills.</p>

<h2>Learning with the MARS Basics of Computer course</h2>
<p>If you prefer guided, step-by-step learning, the <a href="/course/basics-of-computer">Basics of Computer</a> course at MARS Training &amp; Solution covers exactly these foundations: the Windows desktop, taskbar, keyboard and mouse; files, folders, File Explorer and the Recycle Bin; internet browsing, search engines and email; basic Word for formatting, bullets, pictures and printing; basic Excel for formulas, formatting, sorting and filtering; and useful keyboard shortcuts.</p>
<p>The course runs for about 2.5 months (24 hours) and you can join online or in the classroom in Kolkata. You can see the full list on our <a href="/courses">Courses</a> page.</p>

<h2>Frequently asked questions</h2>
<h3>Can I learn basic computer skills if I have never used a computer?</h3>
<p>Yes. A beginner course starts from switching on the computer and using the mouse. What matters most is regular practice, not previous experience.</p>
<h3>Do I need my own computer or laptop?</h3>
<p>It helps a lot, because daily practice between classes is what makes the skills stick. Even a shared family computer is fine if you can use it regularly.</p>
<h3>What should I learn after basic computer skills?</h3>
<p>That depends on your goal. For office work, MS Office or Advanced Excel is a natural next step. For accounting, Tally is popular, and for reporting roles, Excel followed by Power BI is a common path.</p>
`
  },
  {
    slug: 'power-bi-for-beginners',
    title: 'Power BI for beginners: what you learn in a Power BI course',
    cat: 'Data & Analytics',
    course: 'Power BI',
    date: '2026-12-05',
    read: 7,
    excerpt: 'New to Power BI? What a beginner-friendly Power BI course covers, from Power Query and data modelling to DAX and sharing dashboards, and who it suits.',
    body: `
<p>If you build reports in Excel today, you already know the routine: copy data from three systems, clean it, paste it into a template, fix the formulas that broke, and send it out. Next month you do it all again. <b>Power BI</b>, Microsoft's business intelligence tool, is built to end that routine. You set the report up once, and after that a refresh brings in the new data and every chart updates.</p>
<p>This guide explains what Power BI is, what you learn in a beginner Power BI course, step by step, and who benefits most from learning it.</p>

<h2>What is Power BI?</h2>
<p>Power BI is a set of Microsoft tools for turning raw data into interactive reports and dashboards. The two parts you will use most are:</p>
<ul>
<li><b>Power BI Desktop</b>: a free Windows application where you connect to data, clean it, build the data model and design the report.</li>
<li><b>Power BI Service</b>: the online platform where reports are published, shared with colleagues and refreshed automatically.</li>
</ul>
<p>Viewers do not need Power BI Desktop. They open the report in a browser or on the Power BI mobile app, click on a chart and the whole page filters to what they clicked.</p>

<h2>What you learn in a Power BI course, step by step</h2>

<h3>1. Connecting to your data</h3>
<p>You start by pulling data in from where it already lives: Excel workbooks, CSV exports from your accounting or ERP software, and databases such as SQL Server. One report can combine several sources, for example sales from one file and targets from another.</p>

<h3>2. Cleaning and shaping data with Power Query</h3>
<p>Real-world data is messy: extra header rows, merged cells, dates stored as text, one column per month. <b>Power Query</b> fixes this with clicks rather than formulas. You learn to remove and split columns, change data types, merge tables (similar to a VLOOKUP, but for whole tables), append monthly files, and pivot or <b>unpivot</b> data into a proper list. Every step is recorded, so next month the same clean-up runs again automatically.</p>

<h3>3. Building the data model</h3>
<p>This is the step that separates Power BI from a pile of spreadsheets. Instead of one huge flat table, you keep separate tables, for example Sales, Products, Customers and Dates, and connect them with <b>relationships</b>. You learn the <b>star schema</b>, where a central fact table (the transactions) is surrounded by dimension tables (who, what, when, where). A good model keeps reports fast and formulas simple.</p>

<h3>4. Calculations with DAX</h3>
<p><b>DAX</b> (Data Analysis Expressions) is Power BI's formula language. If you know Excel formulas, the first steps feel familiar:</p>
<pre><code>Total Sales = SUM(Sales[Amount])
Sales YTD = TOTALYTD([Total Sales], 'Date'[Date])
North Sales = CALCULATE([Total Sales], Customers[Region] = "North")</code></pre>
<p>You learn to write <b>measures</b> such as these, use <b>CALCULATE</b> and <b>FILTER</b> to change what a number is counting, add time intelligence such as year-to-date and month-to-date (this needs a proper date table), and rank products or salespeople with <b>RANKX</b>.</p>

<h3>5. Designing interactive reports</h3>
<p>Next comes the part everyone sees: cards for key numbers, bar and line charts, matrices, maps and slicers. A good course also teaches the features that make reports feel like an app: <b>drill-down</b> from year to month to day, <b>drill-through</b> pages that show the detail behind one number, <b>bookmarks</b> to switch views, and custom <b>tooltips</b>.</p>

<h3>6. Publishing, sharing and security</h3>
<p>Finally, you publish the report to the Power BI Service, set up scheduled refresh and share it. You also learn <b>row-level security (RLS)</b>, so each manager sees only their own region or branch from the same report. Note that sharing reports with colleagues in the Service usually needs a paid licence such as Power BI Pro; your company's IT team will know which licences you have.</p>

<h2>Power BI or Excel: do you still need Excel?</h2>
<p>Yes. The two work together rather than compete:</p>
<ul>
<li><b>Excel</b> is best for quick calculations, one-off analysis, templates and data entry.</li>
<li><b>Power BI</b> is best for recurring reports, large data, combining several sources and dashboards that many people view.</li>
</ul>
<p>Most companies use both, and Power Query and DAX-style thinking now also appear inside Excel itself. Being comfortable with Excel basics (sorting, filtering, pivot tables) makes learning Power BI much faster.</p>

<h2>Who should learn Power BI?</h2>
<ul>
<li><b>MIS executives and report makers</b> who spend hours every week rebuilding the same reports.</li>
<li><b>Accounts, finance, HR and sales teams</b> who want to track their own numbers without waiting for IT.</li>
<li><b>Aspiring data analysts</b>, for whom Power BI is one of the most commonly listed skills in job descriptions, along with Excel and SQL.</li>
<li><b>Students and freshers</b> who want a practical, job-ready skill to show in interviews, ideally with a dashboard project in their portfolio.</li>
</ul>
<p>If you later want an official credential, Microsoft offers the Power BI Data Analyst certification (exam PL-300). A hands-on course is a good foundation for it.</p>

<h2>How long does it take to learn Power BI?</h2>
<p>With regular practice, most learners can build and publish useful dashboards within a few weeks. The MARS <b>Power BI</b> course runs for about 2.5 months (20 to 24 hours of live training), online or in the classroom in Kolkata, and covers every step above using practice files and real business examples.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need coding knowledge to learn Power BI?</h3>
<p>No. Most of the work in Power Query and report design is point-and-click. DAX formulas are the closest thing to coding, and they will feel familiar if you use Excel formulas.</p>
<h3>Is Power BI Desktop free?</h3>
<p>Yes. Power BI Desktop is a free download for Windows. Sharing reports with colleagues through the Power BI Service usually needs a paid licence.</p>
<h3>Can I use Power BI on a Mac?</h3>
<p>Power BI Desktop runs only on Windows. Mac users can view and lightly edit reports in a web browser through the Power BI Service, or run Windows on their Mac to use Desktop.</p>
`
  },
  {
    slug: 'xlookup-vs-vlookup',
    title: 'XLOOKUP vs VLOOKUP: which one should you use?',
    cat: 'Data & Analytics',
    course: 'Advanced Excel',
    date: '2026-12-05',
    read: 5,
    excerpt: 'VLOOKUP has been the go-to lookup for decades, but XLOOKUP fixes most of its weak spots. Here is how the two compare, with examples you can copy.',
    body: `
<p>If you work with reports, you look things up all day: a price for a product code, a manager for an employee ID, a region for a customer. For years, <b>VLOOKUP</b> was the answer. Newer versions of Excel give you <b>XLOOKUP</b>, which is simpler and safer. Here is what changes.</p>

<h2>The syntax side by side</h2>
<pre><code>=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])
=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])</code></pre>
<p>Example: find the price of the product code in A2.</p>
<pre><code>=VLOOKUP(A2, Products!A:D, 4, FALSE)
=XLOOKUP(A2, Products!A:A, Products!D:D, "Not found")</code></pre>

<h2>5 reasons XLOOKUP is better</h2>
<ol>
<li><b>Exact match by default.</b> VLOOKUP does an approximate match unless you type FALSE (or 0) at the end, a classic source of wrong numbers. XLOOKUP looks for an exact match unless you ask otherwise.</li>
<li><b>It can look left.</b> VLOOKUP only returns values to the right of the lookup column. XLOOKUP takes separate lookup and return ranges, so the result can be on either side.</li>
<li><b>Inserting columns does not break it.</b> VLOOKUP uses a column number (4 in the example). Insert a column in the table and the formula quietly returns the wrong field. XLOOKUP points at the actual return column.</li>
<li><b>Built-in "not found" message.</b> The fourth argument replaces the #N/A error, so you no longer need to wrap the formula in IFERROR.</li>
<li><b>Search from the bottom.</b> Set search_mode to -1 to find the <i>last</i> match, for example the latest transaction for a customer.</li>
</ol>

<h2>When VLOOKUP still makes sense</h2>
<p>XLOOKUP is available in Excel for Microsoft 365, Excel 2021 and later, and Excel for the web. Google Sheets has it too. If your file will be opened in Excel 2019 or older, XLOOKUP shows a #NAME? error there, so stay with VLOOKUP, or use the classic <b>INDEX + MATCH</b> pair, which also looks left:</p>
<pre><code>=INDEX(Products!D:D, MATCH(A2, Products!A:A, 0))</code></pre>

<h2>Quick tip</h2>
<p>Turn your data into a table first (<b>Ctrl + T</b>). Then your formula can use names instead of ranges, such as <code>=XLOOKUP(A2, Products[Code], Products[Price], "Not found")</code>, and it grows automatically when new rows are added.</p>
`
  },
  {
    slug: 'excel-shortcuts-for-mis',
    title: '12 Excel shortcuts every MIS professional should know',
    cat: 'Data & Analytics',
    course: 'MIS Specialist',
    date: '2026-12-03',
    read: 4,
    excerpt: 'Stop reaching for the mouse. These twelve keyboard shortcuts cover the moves you make hundreds of times a day while building and checking reports.',
    body: `
<p>Most report work is the same few moves repeated: jump to the end of the data, select a block, filter, total, fill a formula down. Doing them from the keyboard saves real time every day. These shortcuts are for Excel on Windows.</p>

<h2>Move and select</h2>
<ul>
<li><b>Ctrl + Arrow key</b>: jump to the last filled cell in that direction.</li>
<li><b>Ctrl + Shift + Arrow key</b>: select from the current cell to the end of the data.</li>
<li><b>Ctrl + Space / Shift + Space</b>: select the whole column / the whole row.</li>
<li><b>Ctrl + Page Up / Page Down</b>: move to the previous / next worksheet.</li>
</ul>

<h2>Build and clean data</h2>
<ul>
<li><b>Ctrl + T</b>: turn a range into a table, with filters and banded rows.</li>
<li><b>Ctrl + Shift + L</b>: switch filters on or off.</li>
<li><b>Ctrl + E</b>: Flash Fill. Type one example (say, first names from full names) and Excel fills the rest.</li>
<li><b>Alt + Enter</b>: start a new line inside the same cell.</li>
</ul>

<h2>Formulas and totals</h2>
<ul>
<li><b>Alt + =</b>: AutoSum the numbers above or to the left.</li>
<li><b>F4</b> while editing a formula: cycle a reference between A1, $A$1, A$1 and $A1.</li>
<li><b>Ctrl + D / Ctrl + R</b>: copy the cell above down / the cell on the left to the right, into the selected cells.</li>
<li><b>Ctrl + ;</b>: type today's date (<b>Ctrl + Shift + ;</b> types the current time).</li>
</ul>

<h2>How to make them stick</h2>
<p>Do not try to learn all twelve at once. Pick three you would use today, write them on a sticky note next to your screen, and force yourself to use them for a week. Then add three more.</p>
`
  },
  {
    slug: 'gen-ai-at-work-safely',
    title: '5 practical ways to use Gen AI at work (and stay safe)',
    cat: 'AI & Programming',
    course: 'Gen AI (ChatGPT, Gemini & Copilot)',
    date: '2026-12-01',
    read: 5,
    excerpt: 'ChatGPT, Gemini and Copilot can save office professionals hours every week. Five everyday uses, plus the rules that keep your company data safe.',
    body: `
<p>Gen AI tools such as ChatGPT, Google Gemini and Microsoft Copilot are now part of everyday office work. Used well, they take the slow first draft off your plate. Used carelessly, they can leak data or slip a wrong number into a report. Here are five uses that work, and the rules to follow.</p>

<h2>1. Write formulas, and have them explained</h2>
<p>Describe what you need in plain words: <i>"Column B has dates and column C has sales. Give me an Excel formula for total sales in March 2026."</i> Ask the tool to explain each part of the formula too, then test it on a few rows where you already know the answer.</p>

<h2>2. Draft emails and replies</h2>
<p>Give the key points and the tone you want (<i>"polite reminder, payment due 10 days ago, keep it short"</i>). Edit the draft so it sounds like you before sending.</p>

<h2>3. Summarise long documents</h2>
<p>Paste a long policy, a meeting transcript or a report (only if it is not confidential, see the rules below) and ask for the five main points and the action items.</p>

<h2>4. Plan reports and presentations</h2>
<p>Ask for an outline: <i>"Suggest a 6-slide structure for a monthly sales review for senior management."</i> You get a starting structure in seconds and spend your time on the numbers and the story.</p>

<h2>5. Clean up text data</h2>
<p>Messy names, mixed date formats, addresses in one cell: ask the tool for the steps or the formula to split and standardise them, then apply it in Excel or Google Sheets.</p>

<h2>The rules that keep you safe</h2>
<ul>
<li><b>Never paste confidential data</b> (customer details, salaries, passwords, unpublished financials) into a public AI tool. Follow your company's AI policy and use the tools it approves.</li>
<li><b>Check every number and fact.</b> AI tools can sound confident and still be wrong.</li>
<li><b>Test formulas on sample data</b> before using them in a real report.</li>
<li><b>You are responsible for the final output</b>, not the tool. Read it before you send it.</li>
</ul>
`
  }
];
