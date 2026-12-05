/* MARS Blog articles. Newest first. To add an article, copy one block and change it.
   slug: short web name (letters, numbers, dashes) · cat: Excel | Power BI | Gen AI | Career · body: HTML */
window.MARS_POSTS = [
  {
    slug: 'xlookup-vs-vlookup',
    title: 'XLOOKUP vs VLOOKUP: which one should you use?',
    cat: 'Excel',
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
    cat: 'Excel',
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
    cat: 'Gen AI',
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
