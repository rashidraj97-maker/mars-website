/* MARS Blog articles (newest first). After adding or changing one, run:  node tools/build-blog.js
   slug: short web name (lowercase letters, numbers, dashes)
   cat: one of the Courses page categories: Office & Productivity | Data & Analytics | AI & Programming |
        Automation & Google | ERP & Accounting | Career Skills
   course: the MARS course the article is about (exact title from the Courses page; used for the "View the course" link)
   body: HTML. How to write one: tools/BLOG_GUIDE.md */
window.MARS_POSTS = [
  {
    slug: 'combine-multiple-excel-files-python',
    title: 'Combine multiple Excel files into one with Python Pandas',
    cat: 'AI & Programming',
    course: 'Python with AI',
    date: '2027-01-01',
    read: 6,
    excerpt: 'Combine multiple Excel files into one with Python Pandas: a tested script for a whole folder, all sheets, mismatched headers and the source of each row.',
    body: `
<p>Every month the branches send their sales sheets, or every week each team sends its own tracker, and someone has to copy and paste them into one master file. With ten files it takes an hour. With fifty it takes a day, and one missed file or pasted-twice block can spoil the whole report.</p>
<p>The short answer: put all the files in one folder, read each one with <code>pd.read_excel()</code>, and join them with <code>pd.concat()</code>. This guide gives a tested script that does exactly that, then shows how to add a column saying which file each row came from, read every sheet inside each file, fix headers that do not match, and check the result before you send it.</p>

<h2>What you need before you start</h2>
<p>You need Python with two packages: Pandas, and openpyxl, which Pandas uses to read and write .xlsx files. Install them once from the command prompt:</p>
<pre><code>pip install pandas openpyxl</code></pre>
<p>If you have never used Pandas before, our <a href="/blog/python-pandas-for-beginners-clean-analyse">Python Pandas guide for beginners</a> explains DataFrames, cleaning and totals on a small sales file. Everything below builds on those basics.</p>
<p>Then arrange the files:</p>
<ul>
<li>Make a folder, for example <code>branch_sales</code>, and copy in only the files you want to combine.</li>
<li>Close the files in Excel. An open workbook creates a hidden lock file whose name starts with <code>~$</code>, and the script must skip it.</li>
<li>Save your script (for example <code>combine.py</code>) in the folder that contains <code>branch_sales</code>, not inside it.</li>
</ul>

<h2>The basic script: combine every file in a folder</h2>
<p>In our test, the folder held three branch files: kolkata.xlsx with 3 rows, delhi.xlsx with 2 rows and mumbai.xlsx with 1 row on its first sheet. The Delhi file had its columns in a different order and a stray space after the header "Amount", as real files often do.</p>
<pre><code>from pathlib import Path
import pandas as pd

folder = Path("branch_sales")
frames = []

for file in sorted(folder.glob("*.xlsx")):
    if file.name.startswith("~$"):        # skip Excel's temporary lock files
        continue
    df = pd.read_excel(file)              # reads the first sheet
    df.columns = df.columns.str.strip()   # "Amount " becomes "Amount"
    df["Source file"] = file.name         # remember where each row came from
    frames.append(df)
    print(file.name, len(df), "rows")

combined = pd.concat(frames, ignore_index=True)
print("Total rows:", len(combined))
combined.to_excel("combined_sales.xlsx", index=False)</code></pre>
<p>Running it printed:</p>
<pre><code>delhi.xlsx 2 rows
kolkata.xlsx 3 rows
mumbai.xlsx 1 rows
Total rows: 6</code></pre>
<p>The new file <code>combined_sales.xlsx</code> had all six rows in one sheet, with a Source file column at the end.</p>

<h3>What each part does</h3>
<ul>
<li><b>folder.glob("*.xlsx")</b> finds every .xlsx file in the folder. <code>sorted()</code> makes the order predictable.</li>
<li><b>pd.read_excel(file)</b> reads the first sheet of each file into a DataFrame.</li>
<li><b>pd.concat(frames, ignore_index=True)</b> stacks the tables one below another and numbers the rows afresh.</li>
<li><b>index=False</b> stops Pandas writing that row number as an extra column in Excel.</li>
</ul>
<p>Pandas matches columns by their names, not their position. That is why the Delhi file, with its columns in a different order, still lined up correctly. The combined file took its column order from the first file read (delhi.xlsx, because of sorting). To fix the order, choose the columns at the end:</p>
<pre><code>combined = combined[["Date", "Branch", "Product", "Amount", "Source file"]]</code></pre>

<h2>Why the header clean-up line matters</h2>
<p>Because columns are matched by name, "Amount" and "Amount " (with a space) are two different columns to Pandas. When we removed the <code>str.strip()</code> line in our test, the result had both an Amount and an "Amount " column, each half empty. Totals on either column would have been wrong without any error message.</p>
<p>Spaces are easy to fix. Different words, such as "Item" in one file and "Product" in the others, need a check. Run this before combining; it lists every file whose headers differ from the ones you expect:</p>
<pre><code>expected = ["Date", "Branch", "Product", "Amount"]

for file in sorted(Path("branch_sales").glob("*.xlsx")):
    if file.name.startswith("~$"):
        continue
    cols = pd.read_excel(file, nrows=0).columns.str.strip().tolist()
    missing = set(expected) - set(cols)
    extra = set(cols) - set(expected)
    if missing or extra:
        print(file.name, "missing:", missing, "extra:", extra)</code></pre>
<p>When we added a test file that used "Item", it printed <code>pune.xlsx missing: {'Product'} extra: {'Item'}</code>. <code>nrows=0</code> reads only the header row, so the check is quick even on large files. Fix the header in the file, or rename it in the script before appending:</p>
<pre><code>df = df.rename(columns={"Item": "Product"})</code></pre>

<h2>Combine every sheet, not just the first</h2>
<p>Some files keep each week or each month on its own sheet. <code>sheet_name=None</code> reads all of them at once and returns a dictionary of sheet name and table:</p>
<pre><code>for file in sorted(folder.glob("*.xlsx")):
    if file.name.startswith("~$"):
        continue
    sheets = pd.read_excel(file, sheet_name=None)   # every sheet in the file
    for sheet_name, df in sheets.items():
        df.columns = df.columns.str.strip()
        df["Source file"] = file.name
        df["Sheet"] = sheet_name
        frames.append(df)</code></pre>
<p>In our test, mumbai.xlsx had two sheets, "Week 1" and "Week 2", so the total rose from 6 to 7 rows, and the Sheet column showed where each row came from. Make sure every sheet has the same layout. A summary or notes sheet inside a file will be combined too, so remove it first or skip it by name with <code>if sheet_name == "Summary": continue</code>.</p>

<h2>Common problems and fixes</h2>
<ul>
<li><b>The report has a title above the headers.</b> Exports from accounting or banking software often put a report name on the first rows. If the real headers are on row 3, use <code>pd.read_excel(file, header=2)</code>; the count starts at 0.</li>
<li><b>Dates come out wrong.</b> After combining, convert them once with <code>pd.to_datetime(combined["Date"], dayfirst=True)</code>, because dates in India are usually written day first. Check a few dates where the day is 12 or less.</li>
<li><b>Old .xls files.</b> <code>glob("*.xlsx")</code> will not find them, and Pandas needs the extra xlrd package to read .xls. The simplest fix is to save them as .xlsx first.</li>
<li><b>CSV files.</b> Use <code>glob("*.csv")</code> and <code>pd.read_csv(file)</code> instead; the rest of the script stays the same.</li>
<li><b>"No objects to concatenate".</b> The script found no files. Check the folder name and where the script was run from.</li>
</ul>

<h2>Check the result before you share it</h2>
<ol>
<li>Compare the printed row counts with each file. The total must equal their sum.</li>
<li>Look at <code>combined.columns</code> for unexpected extra columns; they usually mean a header mismatch.</li>
<li>Check totals by source, for example <code>combined.groupby("Source file")["Amount"].sum()</code>, against the branch totals you already know.</li>
<li>Keep the original files untouched and save the result under a new name.</li>
</ol>
<p>Next month, replace the files in the folder and run the same script again. If you would rather not write code, Excel's Power Query can also combine files from a folder; Python becomes the better choice when the combining is one step in a longer process of cleaning, checking and reporting.</p>

<h2>Learn this in the MARS Python with AI course</h2>
<p>The MARS <a href="/course/python-with-ai">Python with AI</a> course teaches Python for data analytics: programming basics, NumPy, Pandas, visualisation and statistics, with AI tools to help you write code faster. It runs for 3 months (26 hours), live online or in the classroom in Kolkata. If you are planning a longer path into analysis, our <a href="/blog/data-analytics-for-beginners-roadmap">data analytics roadmap</a> shows where Python fits.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need Excel installed to combine files with Python?</h3>
<p>No. Pandas and openpyxl read and write .xlsx files directly, so the script works on a computer without Excel. You only need Excel, or another spreadsheet program, to open the result.</p>
<h3>Will formulas and formatting be kept?</h3>
<p>No. <code>read_excel</code> reads the values, not formulas, colours or column widths, and the combined file is written as plain data. Keep formatting in a report template and paste or link the combined data into it.</p>
<h3>Can I combine files that have different columns?</h3>
<p>Yes. <code>pd.concat</code> keeps every column it finds and leaves blanks where a file did not have that column. That is useful on purpose, but usually it signals a header mismatch, so run the header check first and fix names before combining.</p>
`
  },
  {
    slug: 'row-number-rank-dense-rank-sql',
    title: 'ROW_NUMBER vs RANK vs DENSE_RANK in SQL, with worked examples',
    cat: 'Data & Analytics',
    course: 'SQL',
    date: '2026-12-30',
    read: 6,
    excerpt: 'ROW_NUMBER, RANK and DENSE_RANK in SQL explained on one sample table: how ties are numbered, the second-highest salary query, top N per group and duplicates.',
    body: `
<p>"What is the difference between ROW_NUMBER, RANK and DENSE_RANK?" is one of the most common SQL interview questions for data analyst and MIS roles. It is often followed by "now find the second-highest salary". Many candidates know the definitions but pick the wrong function when the data has ties.</p>
<p>The short answer: all three number the rows in an order you choose. <b>ROW_NUMBER</b> gives every row a different number, even when values tie. <b>RANK</b> gives tied rows the same number and then skips numbers (1, 1, 3). <b>DENSE_RANK</b> gives tied rows the same number and does not skip (1, 1, 2). This article shows the difference on one small table, then solves three real tasks with it. The queries are written for Microsoft SQL Server, and the results shown are the actual output of each query on the sample data.</p>

<h2>The sample table</h2>
<p>Run this script in a new query window. It creates a small Employees table with two deliberate ties, because ties are where the three functions behave differently.</p>
<pre><code>CREATE TABLE Employees (
  EmpID      INT PRIMARY KEY,
  EmpName    VARCHAR(30),
  Department VARCHAR(20),
  Salary     INT
);

INSERT INTO Employees VALUES
(1, 'Anil',   'Sales',    52000),
(2, 'Bina',   'Sales',    61000),
(3, 'Chetan', 'Sales',    61000),
(4, 'Deepa',  'Sales',    45000),
(5, 'Esha',   'Accounts', 58000),
(6, 'Farhan', 'Accounts', 49000),
(7, 'Gita',   'Accounts', 49000),
(8, 'Hari',   'Accounts', 40000),
(9, 'Ishaan', 'HR',       47000);</code></pre>
<p>Bina and Chetan share the top salary, and Farhan and Gita share another. The values are sample data only.</p>

<h2>ROW_NUMBER, RANK and DENSE_RANK side by side</h2>
<p>All three are window functions. They need an <code>OVER</code> clause, and inside it an <code>ORDER BY</code> that decides the numbering.</p>
<pre><code>SELECT EmpName, Salary,
  ROW_NUMBER() OVER (ORDER BY Salary DESC, EmpID) AS RowNum,
  RANK()       OVER (ORDER BY Salary DESC)        AS Rnk,
  DENSE_RANK() OVER (ORDER BY Salary DESC)        AS DenseRnk
FROM Employees
ORDER BY Salary DESC, EmpID;</code></pre>
<p>Result:</p>
<pre><code>EmpName  Salary  RowNum  Rnk  DenseRnk
Bina     61000   1       1    1
Chetan   61000   2       1    1
Esha     58000   3       3    2
Anil     52000   4       4    3
Farhan   49000   5       5    4
Gita     49000   6       5    4
Ishaan   47000   7       7    5
Deepa    45000   8       8    6
Hari     40000   9       9    7</code></pre>
<p>Read the Esha row carefully. ROW_NUMBER says 3 because she is the third row. RANK says 3 because two people are ahead of her. DENSE_RANK says 2 because hers is the second-highest <i>salary value</i>. That one row is the whole interview answer.</p>
<p>Notice <code>EmpID</code> in the ROW_NUMBER order. Without a tie-breaker, SQL Server may number Bina and Chetan either way round, and the result can change between runs. Always add a unique column after the main sort when you use ROW_NUMBER.</p>

<h2>Task 1: find the second-highest salary</h2>
<p>You cannot use a window function directly in <code>WHERE</code>, because WHERE is processed before the SELECT list. Put the ranking in a common table expression (CTE) and filter outside it.</p>
<pre><code>WITH Ranked AS (
  SELECT Salary,
    DENSE_RANK() OVER (ORDER BY Salary DESC) AS DenseRnk
  FROM Employees
)
SELECT DISTINCT Salary
FROM Ranked
WHERE DenseRnk = 2;</code></pre>
<p>Result: <b>58000</b>. Now see what happens with the other two functions on the same data:</p>
<ul>
<li><b>RANK = 2</b> returns no rows at all, because the ranks jump from 1 to 3.</li>
<li><b>ROW_NUMBER = 2</b> returns Chetan with 61000, which is the highest salary again, not the second-highest.</li>
</ul>
<p>So DENSE_RANK is the correct choice whenever the question is about distinct values. Change <code>2</code> to any N to get the Nth-highest salary. The older answer without window functions also works for N = 2:</p>
<pre><code>SELECT MAX(Salary) AS SecondHighest
FROM Employees
WHERE Salary &lt; (SELECT MAX(Salary) FROM Employees);</code></pre>
<p>It returns 58000 too, but it becomes clumsy for the third or fifth highest. In an interview, give the DENSE_RANK version and mention this one as an alternative.</p>

<h2>Task 2: top 2 salaries in each department</h2>
<p><code>PARTITION BY</code> restarts the numbering for each group, so you can rank within every department in one query.</p>
<pre><code>WITH Ranked AS (
  SELECT Department, EmpName, Salary,
    DENSE_RANK() OVER (PARTITION BY Department
                       ORDER BY Salary DESC) AS DeptRank
  FROM Employees
)
SELECT Department, EmpName, Salary, DeptRank
FROM Ranked
WHERE DeptRank &lt;= 2
ORDER BY Department, DeptRank, EmpName;</code></pre>
<p>Result:</p>
<pre><code>Department  EmpName  Salary  DeptRank
Accounts    Esha     58000   1
Accounts    Farhan   49000   2
Accounts    Gita     49000   2
HR          Ishaan   47000   1
Sales       Bina     61000   1
Sales       Chetan   61000   1
Sales       Anil     52000   2</code></pre>
<p>Ties are kept, so Accounts shows three people. If the report must show exactly one person per department (for example, one name per branch on an MIS sheet), switch to ROW_NUMBER with a tie-breaker and filter on <code>= 1</code>:</p>
<pre><code>ROW_NUMBER() OVER (PARTITION BY Department
                   ORDER BY Salary DESC, EmpID) AS RowNum</code></pre>
<p>With <code>WHERE RowNum = 1</code> this returns Esha, Ishaan and Bina: one row per department. Deciding whether ties should be kept is a business question, so confirm it with whoever asked for the report.</p>

<h2>Task 3: remove duplicate records</h2>
<p>ROW_NUMBER is the standard tool for duplicates. Suppose a CustomerImport table has the same mobile number loaded more than once, and you want to keep only the latest record for each number.</p>
<pre><code>WITH Numbered AS (
  SELECT ImportID, Mobile, CustomerName, ImportedOn,
    ROW_NUMBER() OVER (PARTITION BY Mobile
                       ORDER BY ImportedOn DESC, ImportID DESC) AS RowNum
  FROM CustomerImport
)
SELECT * FROM Numbered
WHERE RowNum &gt; 1;</code></pre>
<p>Every row with RowNum greater than 1 is an older copy. Check the list first. When you are sure, SQL Server lets you delete through the CTE by replacing the final SELECT with <code>DELETE FROM Numbered WHERE RowNum &gt; 1;</code>. Take a backup or test on a copy of the table before deleting anything on live data.</p>

<h2>Which one should you use?</h2>
<ul>
<li><b>ROW_NUMBER</b>: exactly one row per position, removing duplicates, picking one record per group, paging through results.</li>
<li><b>RANK</b>: sports-style or competition ranks, where two people tied for first means the next person is third.</li>
<li><b>DENSE_RANK</b>: Nth-highest value, top N distinct values, salary bands or grade positions with no gaps.</li>
</ul>
<p>If you are new to SQL, start with <a href="/blog/sql-for-beginners-select-join-group-by">SELECT, JOIN and GROUP BY</a> first. Window functions make much more sense once grouping is comfortable.</p>

<h2>Practise window functions in the MARS SQL course</h2>
<p>The MARS <a href="/course/sql">SQL course</a> teaches Microsoft SQL Server from the basics to advanced analytics in 2.5 months (20 hours), online or in the classroom in Kolkata. Subqueries, CTEs and window functions are part of the syllabus, along with joins and GROUP BY, views and stored procedures, indexing and query tuning, and SQL for MIS, sales and inventory analysis.</p>

<h2>Frequently asked questions</h2>
<h3>Do these functions work in MySQL and PostgreSQL?</h3>
<p>Yes. ROW_NUMBER, RANK and DENSE_RANK work with the same OVER syntax in PostgreSQL and in MySQL 8.0 and later. Older MySQL versions do not support window functions.</p>
<h3>Can I use PARTITION BY without ORDER BY?</h3>
<p>For these three functions, SQL Server requires an ORDER BY inside OVER. PARTITION BY is optional; without it the whole result is treated as one group.</p>
<h3>Why does my ROW_NUMBER result change every time I run it?</h3>
<p>Because the ORDER BY inside OVER has ties and no tie-breaker. Add a unique column, such as an ID, after the main sort column so the order is fixed.</p>
`
  },
  {
    slug: 'gst-in-tally-prime-setup-sales-entry',
    title: 'GST in Tally Prime: set-up, tax ledgers and sales entry',
    cat: 'ERP & Accounting',
    course: 'Tally',
    date: '2026-12-29',
    read: 5,
    excerpt: 'GST in Tally Prime step by step: enable GST, create CGST, SGST and IGST ledgers, record sales and purchases, and check GSTR-1 with a worked example.',
    body: `<p>You can record a simple sale in Tally, but the first GST invoice is where many beginners get stuck. Which ledgers do you need? Where does the 18% go? And why does the tax sometimes stay blank?</p>
<p>This guide to <b>GST in Tally Prime</b> takes you through it in order: switching on GST, creating the tax ledgers, setting the rate on an item, and recording purchase and sales entries. It ends with a worked example whose figures you can check on your own screen. If you have not created a company or ledgers before, start with <a href="/blog/tallyprime-for-beginners-company-ledgers-vouchers">TallyPrime for beginners</a>.</p>

<h2>CGST, SGST and IGST: which one applies?</h2>
<p>The answer depends on the seller's location and the place of supply. For ordinary goods that usually means where they are delivered.</p>
<ul>
<li><b>Same state</b> (a Kolkata shop sells to a buyer in Howrah): the tax is split equally into <b>CGST</b> and <b>SGST</b>. An 18% rate becomes 9% + 9%.</li>
<li><b>Different states</b> (a Kolkata shop sells to a buyer in Bhubaneswar): the full 18% is charged as <b>IGST</b>.</li>
</ul>
<p>The total tax is the same either way. Only the ledgers change, so the State entered in your company and party details matters a great deal.</p>

<h2>Step 1: Switch on GST for the company</h2>
<ol>
<li>Open the company and press <b>F11</b> (Company Features).</li>
<li>Set <b>Enable Goods and Services Tax (GST)</b> to <b>Yes</b>.</li>
<li>Check the <b>State</b>, then enter the <b>Registration Type</b> (Regular for most businesses) and the 15-digit <b>GSTIN/UIN</b>.</li>
<li>Choose the <b>Periodicity of GSTR-1</b>, monthly or quarterly, and save with <b>Ctrl+A</b>.</li>
</ol>
<p>Field names can differ slightly between TallyPrime releases, but the order stays the same.</p>

<h2>Step 2: Create the GST tax ledgers</h2>
<p>You need three ledgers, all under the group <b>Duties &amp; Taxes</b>. Go to <b>Gateway of Tally &gt; Create &gt; Ledger</b> and fill them in like this:</p>
<pre><code>Ledger   Under            Type of Duty/Tax   Tax Type
CGST     Duties &amp; Taxes   GST                Central Tax
SGST     Duties &amp; Taxes   GST                State Tax
IGST     Duties &amp; Taxes   GST                Integrated Tax</code></pre>
<p>Choosing the wrong Tax Type is an easy slip. If the CGST ledger is marked as Integrated Tax, the amount will not calculate properly in a local sale.</p>

<h2>Step 3: Set the GST rate on the stock item</h2>
<p>In the stock item, set <b>GST applicability</b> to <b>Applicable</b>. Under both the HSN/SAC and the GST rate details, choose <b>Specify Details Here</b>. Enter the HSN code, set the <b>Taxability Type</b> to <b>Taxable</b> and type the GST rate.</p>
<p>Always confirm the current rate and HSN code for the actual product before you use them in real books. Rates change, and TallyPrime will use whatever you enter. The sales and purchase ledgers should also be marked as GST applicable.</p>

<h2>Step 4: Record a sale with GST</h2>
<ol>
<li>Open <b>Vouchers</b> and press <b>F8</b> for Sales. Use <b>Ctrl+H</b> to choose <b>Item Invoice</b>.</li>
<li>Select the customer and check the state and GSTIN in <b>Party Details</b>.</li>
<li>Select the sales ledger, then the item, quantity and rate.</li>
<li>Below the item, select <b>CGST</b> and <b>SGST</b> for a local sale, or only <b>IGST</b> for an interstate sale. TallyPrime works out the amounts.</li>
<li>Press <b>Ctrl+O</b> and select <b>GST – Tax Analysis</b> to check the tax, then save with <b>Ctrl+A</b>.</li>
</ol>
<p>A purchase works the same way with <b>F9</b>. The tax you pay on it is your input tax credit, provided the purchase qualifies for credit.</p>

<h2>A worked example you can practise</h2>
<p>Take a practice trading company in West Bengal and one stock item with a GST rate of 18%. Enter these three transactions:</p>
<ol>
<li>Buy goods worth ₹3,000 from a supplier in Kolkata.</li>
<li>Sell goods worth ₹5,000 to a customer in Howrah.</li>
<li>Sell goods worth ₹2,000 to a customer in Odisha.</li>
</ol>
<pre><code>Entry            Value   CGST   SGST   IGST   Invoice total
Purchase (F9)    3,000    270    270      -           3,540
Local sale       5,000    450    450      -           5,900
Interstate sale  2,000      -      -    360           2,360</code></pre>
<p>The local sale is posted like this:</p>
<pre><code>Customer A/c   Dr   5,900
   To Sales               5,000
   To CGST                  450
   To SGST                  450</code></pre>
<p>Now compare tax collected with tax paid. CGST is 450 less 270, so ₹180 remains. SGST is also ₹180. IGST is ₹360, as there was no interstate purchase to set against it. The total for this small example is ₹720. If your ledgers show these balances, your set-up is correct.</p>

<h2>Check GSTR-1 before you file</h2>
<p>Press <b>Alt+G</b> (Go To), type <b>GSTR-1</b> and open the report. Look first at <b>Uncertain Transactions (Corrections needed)</b>. Vouchers land there when something is missing or does not match, such as a party's GSTIN or an HSN code. Drill down, correct them, and they move to <b>Included in Return</b>.</p>

<h2>Common GST mistakes in Tally</h2>
<ul>
<li><b>Tax stays blank</b>: the item has no GST rate, or a tax ledger has the wrong Tax Type.</li>
<li><b>IGST used for a local sale</b>: check the State in the party ledger.</li>
<li><b>Rate set in two places</b>: keep it in the stock item or in the ledger, so you always know which one is used.</li>
<li><b>Tax amounts typed by hand</b>: fix the set-up instead, or the return will not match your books.</li>
</ul>

<h2>Learn GST in Tally Prime with MARS</h2>
<p>The <a href="/course/tally">Tally Prime course with GST at MARS Training &amp; Solution</a> covers accounting basics, ledgers, vouchers, inventory, GST and TDS, bank reconciliation, payroll and final reports. You finish by preparing one month of accounts for a trading company. It runs for 2 months (20–24 hours), online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>What is the journal entry for GST on sales?</h3>
<p>Debit the customer with the full invoice value. Credit Sales with the taxable value, and credit CGST and SGST (or IGST) with the tax. In TallyPrime, the sales voucher posts this for you.</p>
<h3>Why is GST not calculated automatically in Tally Prime?</h3>
<p>Usually the GST rate is missing in the stock item, or the tax ledger does not have GST as its Type of Duty/Tax with the right Tax Type. Press Ctrl+O in the voucher and select GST – Tax Analysis to check how the tax was worked out.</p>
<h3>Can I practise GST in Tally without a real GSTIN?</h3>
<p>Keep practice work in a separate practice company, never in your business books. A trainer can guide you on sample registration details, so you can learn the full flow before touching live data.</p>`
  },
  { slug: 'excel-file-running-slow-how-to-fix', title: 'Excel file running slow? How to fix it step by step', cat: 'Data & Analytics', course: 'Advanced Excel',
    date: '2026-12-29', read: 5,
    excerpt: 'Excel file running slow? Find the cause and fix it: unused cells, volatile formulas, conditional formatting, large pictures, add-ins and calculation settings.',
    body: `
<p>You change one cell and the word "Calculating" sits at the bottom of the screen. Scrolling jumps, saving takes a minute, and sometimes the title bar says Not Responding. A <b>slow Excel file</b> is rarely caused by one thing, but the usual causes are easy to check.</p>
<p>This guide shows how to speed up a slow workbook, starting with the quickest checks. Save a copy of the file before you begin, so you can always go back.</p>

<h2>First, find out what kind of slow it is</h2>
<ul>
<li><b>Slow after every entry:</b> the formulas are heavy. Start with the section on formulas.</li>
<li><b>Slow to open or save:</b> the file is too large. Look at unused cells, pictures and file format.</li>
<li><b>Slow while scrolling:</b> usually formatting, conditional formatting or many shapes.</li>
<li><b>Every file is slow:</b> the problem is probably Excel or the computer, not the workbook. Check add-ins.</li>
</ul>

<h2>Step 1: Remove the empty area Excel still remembers</h2>
<p>Press <b>Ctrl + End</b> on each sheet. Excel jumps to what it thinks is the last used cell. If your data ends at row 2,000 but the cursor lands on row 90,000, the sheet is carrying thousands of formatted but empty rows.</p>
<ol>
<li>Select the first empty row below your data.</li>
<li>Press <b>Ctrl + Shift + Down Arrow</b> to select everything below it.</li>
<li>Right-click the row numbers and choose <b>Delete</b>. Do not just press the Delete key, because that clears the contents and leaves the formatting.</li>
<li>Do the same for empty columns on the right, then save the file.</li>
</ol>
<p>Press Ctrl + End again to check. The size of the file often drops as well.</p>

<h2>Step 2: Fix the formulas that make Excel recalculate</h2>
<h3>Reduce volatile functions</h3>
<p>Most formulas recalculate only when a cell they depend on changes. Volatile functions recalculate every time Excel calculates. The common ones are <code>TODAY</code>, <code>NOW</code>, <code>RAND</code>, <code>RANDBETWEEN</code>, <code>OFFSET</code> and <code>INDIRECT</code>.</p>
<p>If 5,000 rows each contain <code>TODAY()</code>, put it once in a cell such as <code>H1</code> and refer to that cell:</p>
<pre><code>Slow:    =TODAY()-A2      (repeated in 5,000 rows)
Better:  =$H$1-A2         (with =TODAY() only in H1)</code></pre>
<h3>Do not calculate the same thing twice</h3>
<p>A lookup inside an IF often runs twice for each row:</p>
<pre><code>Slow:    =IF(ISNA(VLOOKUP(A2,Data!A:D,4,FALSE)),"",VLOOKUP(A2,Data!A:D,4,FALSE))
Better:  =IFNA(VLOOKUP(A2,Data!A:D,4,FALSE),"")</code></pre>
<p>If you need several columns for the same record, find the row once with <code>MATCH</code> in a helper column, then use <code>INDEX</code> for each column. Our comparison of <a href="/blog/xlookup-vs-vlookup">XLOOKUP and VLOOKUP</a> explains when each lookup suits you.</p>
<h3>Avoid full columns in array formulas</h3>
<p><code>SUMPRODUCT</code> on whole columns such as <code>A:A</code> makes Excel work through more than a million rows. Use the real range or an Excel Table, or switch to <code>SUMIFS</code>, which handles this kind of total much more efficiently.</p>
<h3>Turn finished formulas into values</h3>
<p>Last year's figures will not change. Copy those cells and use <b>Paste Special &gt; Values</b>, keeping one row of live formulas or a backup copy for reference.</p>

<h2>Step 3: Clean up conditional formatting</h2>
<p>Copying and pasting rows can create hundreds of duplicate rules. Go to <b>Home &gt; Conditional Formatting &gt; Manage Rules</b> and choose <b>This Worksheet</b> in the list at the top. Delete repeated rules, and make one rule cover the whole range instead of many small pieces.</p>

<h2>Step 4: Make the file smaller</h2>
<ul>
<li><b>Compress pictures:</b> select a picture, then <b>Picture Format &gt; Compress Pictures</b>.</li>
<li><b>Look for hidden objects:</b> press <b>Alt + F10</b> to see every shape and picture on the sheet. Data copied from websites often brings invisible ones.</li>
<li><b>Try the binary format:</b> <b>File &gt; Save As &gt; Excel Binary Workbook (*.xlsb)</b> usually opens and saves large files faster. Some other programs cannot read it, so keep an .xlsx copy if you share the file.</li>
<li><b>Break old links:</b> check the links option on the <b>Data</b> tab for connections to files that no longer exist. Breaking a link turns its formulas into values, so do this on a copy.</li>
</ul>

<h2>Step 5: Use manual calculation while you work</h2>
<p>For a heavy file, go to <b>Formulas &gt; Calculation Options &gt; Manual</b>. Excel then waits until you press <b>F9</b>. This is a temporary help, not a fix. Results on the screen can be out of date until you press F9, so switch back to <b>Automatic</b> before you share or print the report.</p>

<h2>Step 6: Check add-ins if every file is slow</h2>
<p>Close Excel, press <b>Windows + R</b>, type <code>excel /safe</code> and press Enter. This opens Excel without add-ins. If it is fast now, go to <b>File &gt; Options &gt; Add-ins</b>, choose <b>COM Add-ins</b> beside Manage, click <b>Go</b>, and switch them off one at a time to find the cause.</p>

<h2>When the data has outgrown formulas</h2>
<p>If you paste new data every month and fill formulas down thousands of rows, a better design will help more than any setting. Import and clean the data with <b>Power Query</b>, then summarise it with a <b>Pivot Table</b>. The report refreshes in a few clicks and holds far fewer formulas.</p>
<p>These skills are part of the MARS <a href="/course/advanced-excel">Advanced Excel course</a>, along with lookups, SUMIFS, dynamic arrays, data cleaning and dashboards. It runs for 2.5 months (30 hours), live online from anywhere in India or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Why is my Excel file so large when it has little data?</h3>
<p>The usual reasons are formatted empty rows and columns, large pictures, hidden objects and Pivot Tables that store a copy of their source data. Press Ctrl + End on each sheet first to look for unused cells.</p>
<h3>Does saving as .xlsb remove my formulas or macros?</h3>
<p>No. The Excel Binary Workbook format keeps formulas, formatting and macros. Keep an .xlsx or .xlsm copy as well if other people or other software need the file.</p>
<h3>Will more RAM make Excel faster?</h3>
<p>It helps with very large files, especially with 64-bit Excel. For most slow workbooks, fixing the formulas and removing unused cells makes a bigger difference.</p>
` },
  {
    slug: 'sap-pp-for-beginners-plan-to-produce',
    title: 'SAP PP for beginners: the plan-to-produce cycle with T-codes',
    cat: 'ERP & Accounting',
    course: 'SAP PP (User Level)',
    date: '2026-12-28',
    read: 7,
    excerpt: 'Learn SAP PP step by step: what production planning does, the plan-to-produce cycle, the main T-codes and a worked MRP example with real numbers.',
    body: `
<p>A furniture factory has an order for 100 chairs. How many should it make, how much wood should it buy, and on which day must cutting start? One wrong answer means a late delivery or a store full of unused material. SAP PP is the part of SAP that answers these questions.</p>
<p>This guide explains SAP PP for beginners in plain language: what the module does, the plan-to-produce cycle, the transaction codes used at each step, and a worked MRP example that you can check with a pencil.</p>

<h2>What is SAP PP?</h2>
<p>SAP PP stands for <b>Production Planning</b>. It is the SAP module that manufacturing companies use to plan what to make, how much and when, and then to record what was actually made. It works closely with the other modules: SAP MM supplies the materials, SAP SD brings in the customer orders, SAP QM checks quality, and SAP FICO records the cost.</p>
<p>Planners, production supervisors, stores teams and production MIS staff all use it. In a factory that runs SAP, almost every job on the shop floor starts with a document created in PP.</p>

<h2>The four master data records you need first</h2>
<p>Planning is only as good as the data behind it. Four records must be correct before anything else works.</p>
<ul>
<li><b>Material master (MM01):</b> the details of each item. The MRP views tell SAP how to plan it, for example whether it is made in-house or bought.</li>
<li><b>Bill of material, or BOM (CS01):</b> the list of components and quantities needed to make one product.</li>
<li><b>Work centre (CR01):</b> the machine, line or team where the work is done, with its capacity.</li>
<li><b>Routing (CA01):</b> the operations in order, with the time each one needs.</li>
</ul>
<p>In SAP S/4HANA you also need a <b>production version</b> (C223). It joins one BOM and one routing, and planning uses it to find both.</p>

<h2>The plan-to-produce cycle, step by step</h2>
<ol>
<li><b>Enter the demand.</b> A forecast goes in as planned independent requirements (MD61). Customer orders arrive from SAP SD.</li>
<li><b>Run MRP.</b> MRP Live (MD01N) compares demand with stock and expected receipts, then proposes what to make and what to buy.</li>
<li><b>Check the result.</b> The stock/requirements list (MD04) shows every demand and receipt for a material in date order.</li>
<li><b>Create the production order.</b> A planned order is converted (CO40 or CO41), or an order is created directly (CO01).</li>
<li><b>Release the order.</b> Until it is released, nobody can issue material or confirm work on it.</li>
<li><b>Issue the components.</b> Stores posts a goods issue to the order (MIGO, movement type 261).</li>
<li><b>Confirm the work.</b> The operator records good pieces, scrap and time (CO11N for an operation, CO15 for the whole order).</li>
<li><b>Receive the finished goods.</b> A goods receipt (MIGO, movement type 101) puts the product into stock.</li>
<li><b>Close the order.</b> Once nothing more is expected, the order is technically completed, and its cost is settled in SAP CO at month end.</li>
</ol>

<h2>A worked MRP example: 100 chairs</h2>
<p>The factory needs 100 chairs and already has 20 in stock. Each chair needs 1 seat, 4 legs and 8 screws. The legs are cut in the factory, and one plank of wood gives 2 legs. Seats, screws and planks are bought. To keep it simple, there is no safety stock or scrap, and SAP orders exactly the shortage.</p>
<table>
<thead><tr><th>Item</th><th>Needed</th><th>In stock</th><th>Shortage</th><th>What MRP proposes</th></tr></thead>
<tbody>
<tr><td>Chair</td><td>100</td><td>20</td><td>80</td><td>Planned order for 80</td></tr>
<tr><td>Seat (1 per chair)</td><td>80</td><td>0</td><td>80</td><td>Purchase requisition for 80</td></tr>
<tr><td>Leg (4 per chair)</td><td>320</td><td>100</td><td>220</td><td>Planned order for 220</td></tr>
<tr><td>Screw (8 per chair)</td><td>640</td><td>1,000</td><td>0</td><td>Nothing</td></tr>
<tr><td>Plank (1 per 2 legs)</td><td>110</td><td>50</td><td>60</td><td>Purchase requisition for 60</td></tr>
</tbody>
</table>
<p>Look at the legs. A beginner often calculates 100 chairs × 4 = 400 legs. MRP is smarter: 20 chairs are already finished, so only 80 are needed, which is 320 legs. It then subtracts the 100 legs in stock and plans 220. The planks are worked out from those 220 legs, not from the 100 chairs.</p>
<p>This top-down calculation is called <b>BOM explosion</b>. If you understand this one table, you understand the heart of SAP PP.</p>

<h2>SAP PP T-codes every beginner should know</h2>
<table>
<thead><tr><th>Task</th><th>T-code</th></tr></thead>
<tbody>
<tr><td>Create, change or display a BOM</td><td>CS01, CS02, CS03</td></tr>
<tr><td>See where a component is used</td><td>CS15</td></tr>
<tr><td>Create a routing</td><td>CA01</td></tr>
<tr><td>Enter a forecast</td><td>MD61</td></tr>
<tr><td>Run MRP Live</td><td>MD01N</td></tr>
<tr><td>Check stock and requirements</td><td>MD04</td></tr>
<tr><td>Create, change or display a production order</td><td>CO01, CO02, CO03</td></tr>
<tr><td>Confirm an operation or cancel a confirmation</td><td>CO11N, CO13</td></tr>
<tr><td>Fix failed goods movements</td><td>COGI</td></tr>
<tr><td>Report on production orders</td><td>COOIS</td></tr>
</tbody>
</table>
<p>Do not try to memorise codes on their own. Learn them in the order of the cycle above, and each one will have a reason. Many companies also use SAP Fiori apps for the same tasks.</p>

<h2>Common beginner mistakes</h2>
<ul>
<li><b>MRP creates no proposal.</b> Check the MRP type and the procurement type in the material master, and check that the demand is active.</li>
<li><b>The planned order has no components.</b> In S/4HANA, look for a missing or expired production version.</li>
<li><b>Work is confirmed, but the finished stock does not rise.</b> The goods receipt has probably not been posted.</li>
<li><b>A changed BOM does not show in an old order.</b> The order copied the BOM when it was created.</li>
<li><b>Entries pile up in COGI.</b> An automatic goods issue failed, often because the stock was not there. Correct the stock, then post the entry again.</li>
</ul>

<h2>SAP PP or SAP MM: which should you learn first?</h2>
<p>Choose <b>SAP PP</b> if you work in production, planning or engineering, or want to. Choose <b>SAP MM</b> if purchasing, stores or suppliers interest you more. The two meet every day, because MRP in PP creates the purchase requisitions that MM turns into orders. Learners who like the money side can read how <a href="/blog/sap-fico-integration-mm-sd-postings">SAP FICO postings flow from MM and SD</a>.</p>

<h2>Learning SAP PP at MARS</h2>
<p>MARS Training & Solution teaches SAP PP on S/4HANA at two levels. <a href="/course/sap-pp-user-level">SAP PP (User Level)</a> is a 24-hour course over 2 months for students, freshers and working professionals. It covers the full cycle in this article with hands-on practice. <a href="/course/sap-pp-consultant-level">SAP PP (Consultant Level)</a> is a 54-hour course over 4 months. It adds configuration, integration with MM, SD, QM and FI/CO, testing and a capstone project. Both run live online and in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Can a fresher learn SAP PP?</h3>
<p>Yes. A fresher can start with the user side: master data, MRP and production orders. Knowing how a factory works helps, but it can be learnt along the way.</p>
<h3>Does SAP PP need coding?</h3>
<p>No. PP users and functional consultants work with screens and settings. ABAP programming is a separate role.</p>
<h3>What is the difference between a planned order and a production order?</h3>
<p>A planned order is a proposal from MRP and can still change. A production order is the firm instruction to the shop floor, with goods issues, confirmations and costs posted to it.</p>
` },
  { slug: 'datedif-in-excel-difference-between-two-dates', title: 'DATEDIF in Excel: find the difference between two dates', cat: 'Data & Analytics', course: 'Advanced Excel',
    date: '2026-12-28', read: 4,
    excerpt: 'DATEDIF in Excel explained with examples: calculate age, months, days and length of service between two dates, and fix #NUM! and #VALUE! errors.',
    body: `
<p>How old is this employee today? How many months has this customer been with us? How many days is this invoice overdue? Excel can answer all of these from two dates, but a simple subtraction only gives you days.</p>
<p>The <b>DATEDIF function in Excel</b> gives the difference between two dates in complete years, months or days. This guide covers the formula, every unit it accepts, worked examples for age and length of service, and what to do when it shows an error.</p>

<h2>The DATEDIF formula</h2>
<pre><code>=DATEDIF(start_date, end_date, unit)</code></pre>
<ul>
<li><b>start_date:</b> the earlier date.</li>
<li><b>end_date:</b> the later date. It must be the same as or after the start date.</li>
<li><b>unit:</b> a short code in double quotes that says what to count.</li>
</ul>
<p>DATEDIF is an old function kept for compatibility, so Excel does not list it when you start typing <code>=DATE</code>. Type the full name yourself and it works.</p>

<h2>The six DATEDIF units with results</h2>
<p>Put <b>15-Jan-2019</b> in A2 and <b>10-Mar-2026</b> in B2. Each unit then gives:</p>
<ul>
<li><code>=DATEDIF(A2, B2, "Y")</code> returns <b>7</b>: complete years.</li>
<li><code>=DATEDIF(A2, B2, "M")</code> returns <b>85</b>: complete months.</li>
<li><code>=DATEDIF(A2, B2, "D")</code> returns <b>2611</b>: days.</li>
<li><code>=DATEDIF(A2, B2, "YM")</code> returns <b>1</b>: months left after the complete years.</li>
<li><code>=DATEDIF(A2, B2, "MD")</code> returns <b>23</b>: days left after the complete months.</li>
<li><code>=DATEDIF(A2, B2, "YD")</code> returns <b>54</b>: days left after the complete years.</li>
</ul>
<p>DATEDIF counts only completed units. If someone joined on 15 January, a new month is counted on the 15th, not on the 1st.</p>
<p>Use <b>"MD"</b> with care. Microsoft warns that it can give a wrong result, such as zero or a negative number, for some dates near the end of a month. A safer way to get the leftover days is:</p>
<pre><code>=B2 - EDATE(A2, DATEDIF(A2, B2, "M"))</code></pre>
<p>It moves the start date forward by the completed months, then counts the days that remain. For the example above it also gives 23. Format the cell as General or Number if it shows a date.</p>

<h2>Practical examples you can copy</h2>
<h3>Calculate age from date of birth</h3>
<p>With the date of birth in A2:</p>
<pre><code>=DATEDIF(A2, TODAY(), "Y")</code></pre>
<p><code>TODAY()</code> always returns the current date, so the age updates by itself.</p>
<h3>Show length of service in years and months</h3>
<p>With the joining date in A2:</p>
<pre><code>=DATEDIF(A2, TODAY(), "Y") &amp; " years, " &amp; DATEDIF(A2, TODAY(), "YM") &amp; " months"</code></pre>
<p>For the dates in our example, using B2 in place of <code>TODAY()</code>, the result is <b>7 years, 1 months</b>. This is useful in employee records, and it fits well beside the tracker in our guide to <a href="/blog/excel-for-hr-attendance-leave-tracker">Excel for HR</a>.</p>
<h3>Count overdue days without negative numbers</h3>
<p>DATEDIF shows an error when the due date is still in the future. For overdue invoices, this is simpler, with the due date in A2:</p>
<pre><code>=MAX(0, TODAY() - A2)</code></pre>
<p>It returns 0 until the due date passes, then counts the days.</p>

<h2>Why DATEDIF shows an error, and how to fix it</h2>
<ul>
<li><b>#NUM!</b> The start date is later than the end date, or the unit is not one of the six codes. Swap the dates or check the unit.</li>
<li><b>#VALUE!</b> One of the dates is text, not a real date. Check with <code>=ISNUMBER(A2)</code>. If it returns FALSE, select the column, go to <b>Data &gt; Text to Columns</b>, click Next twice, choose <b>Date: DMY</b> and click Finish.</li>
<li><b>#NAME?</b> The unit is missing its double quotes, or the function name is misspelt.</li>
<li><b>A date appears instead of a number.</b> Change the cell format to General.</li>
</ul>
<p>Text dates are common in files exported from other software, especially when day and month are in a different order. Fix them first and the formula usually works.</p>

<h2>When another function is a better choice</h2>
<ul>
<li><b>Only days:</b> <code>=B2-A2</code> or <code>=DAYS(B2, A2)</code>.</li>
<li><b>Working days:</b> <code>=NETWORKDAYS(A2, B2)</code> leaves out Saturdays and Sundays and counts both the first and the last day. Add a list of holidays as the third part if you need to.</li>
<li><b>A different weekly off:</b> <code>=NETWORKDAYS.INTL(A2, B2, 11)</code> treats only Sunday as the weekly off.</li>
<li><b>Years as a decimal:</b> <code>=YEARFRAC(A2, B2, 1)</code>.</li>
</ul>

<h2>Learn date functions properly with MARS</h2>
<p>Dates cause trouble in almost every report, which is why they have their own place in the MARS <a href="/course/advanced-excel">Advanced Excel course</a>. It covers logical, date and text functions, lookups, dynamic arrays, data cleaning, Pivot Tables and dashboards. The course runs for 2.5 months (30 hours), live online from anywhere in India or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Why is DATEDIF not in the Excel function list?</h3>
<p>Excel keeps DATEDIF for compatibility with older spreadsheets, so it does not suggest it as you type. The function still works in current versions when you type its name and all three parts.</p>
<h3>How do I find the number of months between two dates in Excel?</h3>
<p>Use =DATEDIF(A2, B2, "M"), with the earlier date in A2 and the later date in B2. It returns complete months only.</p>
<h3>Does DATEDIF count the last day?</h3>
<p>No. From 1 March to 2 March it returns 1 day. If you need to count both the first and the last day, add 1 to the result.</p>
` },
  { slug: 'vba-loops-explained-with-examples', title: 'VBA loops explained with examples: For, For Each and Do While', cat: 'Automation & Google', course: 'VBA/Macros',
    date: '2026-12-27', read: 6,
    excerpt: 'VBA loops explained with simple Excel examples: For Next, For Each, Do While and Do Until, which one to use, and how to fix loops that skip rows or never stop.',
    body: `
<p>You have a list of 500 marks and need "Pass" or "Fail" beside each one. Or a workbook with 12 monthly sheets that all need the same heading format. Doing it row by row or sheet by sheet is slow, and it is easy to miss one.</p>
<p><b>VBA loops</b> solve this. A loop repeats the same instructions for every row, cell or sheet, so a few lines of code can handle the whole list. This guide explains the main Excel VBA loops with short examples you can paste and run, how to choose between them, and the mistakes that make a loop skip rows or never stop.</p>

<h2>What is a loop in VBA?</h2>
<p>A loop is a block of code that runs again and again until a count is finished or a condition is met. These are the four you will use most:</p>
<ul>
<li><b>For...Next:</b> repeats a known number of times, such as row 2 to the last row.</li>
<li><b>For Each...Next:</b> goes through every item in a group, such as every sheet or every cell.</li>
<li><b>Do While...Loop:</b> repeats as long as a condition is true.</li>
<li><b>Do Until...Loop:</b> repeats until a condition becomes true.</li>
</ul>
<p>To try the examples, press <b>Alt + F11</b>, choose <b>Insert &gt; Module</b> and paste the code. Work on a copy of your file, because changes made by a macro usually cannot be undone with Ctrl + Z. If you have never run a macro before, start with our guide to <a href="/blog/excel-vba-macros-for-beginners">recording and writing your first macro</a>.</p>

<h2>For...Next: when you know the first and last row</h2>
<p>Suppose names are in column A and marks in column B, starting in row 2. You want the result in column C, with 40 as the pass mark:</p>
<pre><code>Sub MarkResults()
    Dim lastRow As Long, r As Long
    lastRow = Cells(Rows.Count, "A").End(xlUp).Row

    For r = 2 To lastRow
        If Cells(r, "B").Value &gt;= 40 Then
            Cells(r, "C").Value = "Pass"
        Else
            Cells(r, "C").Value = "Fail"
        End If
    Next r
End Sub</code></pre>
<p>The variable <code>r</code> starts at 2. Each time the code reaches <code>Next r</code>, it goes up by 1, and the loop ends after the last filled row. With marks of 72, 35 and 40 in rows 2 to 4, column C shows Pass, Fail and Pass. A blank mark counts as 0, so it shows Fail.</p>
<h3>Going backwards with Step -1</h3>
<p>Add <code>Step</code> to change how the counter moves. Counting backwards is essential when you delete rows:</p>
<pre><code>Sub DeleteBlankRows()
    Dim lastRow As Long, r As Long
    lastRow = Cells(Rows.Count, "A").End(xlUp).Row

    For r = lastRow To 2 Step -1
        If Cells(r, "A").Value = "" Then Rows(r).Delete
    Next r
End Sub</code></pre>
<p>Why backwards? If you delete row 5 while counting up, the old row 6 becomes row 5, but the loop moves on to 6 and never checks it. Starting from the bottom avoids that. This macro deletes every row where column A is empty, so make sure column A is one that should always be filled.</p>

<h2>For Each...Next: every sheet or every cell</h2>
<p>When you want to visit every item and do not care about its number, <code>For Each</code> is easier to read. This macro makes the first row bold and fits the column widths on every worksheet in the file:</p>
<pre><code>Sub FormatAllSheets()
    Dim ws As Worksheet

    For Each ws In ThisWorkbook.Worksheets
        ws.Rows(1).Font.Bold = True
        ws.Columns.AutoFit
    Next ws
End Sub</code></pre>
<p>Notice the <code>ws.</code> before <code>Rows</code> and <code>Columns</code>. Without it, the code would format the active sheet again and again and leave the others untouched.</p>
<p>The same loop works on cells. For example, <code>For Each cell In Range("B2:B20")</code> visits each cell in that range, one after another.</p>

<h2>Do While and Do Until: when you do not know how many</h2>
<p>Sometimes the number of repeats depends on the data. This macro adds the amounts in column B until it meets the first empty cell:</p>
<pre><code>Sub AddUntilBlank()
    Dim r As Long, total As Double
    r = 2

    Do While Cells(r, "B").Value &lt;&gt; ""
        total = total + Cells(r, "B").Value
        r = r + 1
    Loop

    MsgBox "Total: " &amp; total
End Sub</code></pre>
<p>If column B holds 100, 250 and 50 and then a blank cell, the message shows 400. You could write the same condition the other way round as <code>Do Until Cells(r, "B").Value = ""</code>. Both give the same answer, so pick the one that reads more naturally to you.</p>
<p>The line <code>r = r + 1</code> matters. Unlike <code>For...Next</code>, a Do loop does not move the counter for you. Forget that line and the macro checks the same row forever.</p>

<h2>Leaving a loop early with Exit For</h2>
<p>If you only need the first match, there is no reason to check the remaining rows. <code>Exit For</code> stops the loop at once:</p>
<pre><code>Sub FindFirstPending()
    Dim lastRow As Long, r As Long
    lastRow = Cells(Rows.Count, "A").End(xlUp).Row

    For r = 2 To lastRow
        If Cells(r, "C").Value = "Pending" Then
            MsgBox "First pending item is in row " &amp; r
            Exit For
        End If
    Next r
End Sub</code></pre>
<p>For Do loops, the matching command is <code>Exit Do</code>.</p>

<h2>Which VBA loop should you use?</h2>
<ul>
<li>Rows from a start to an end: <b>For...Next</b></li>
<li>Deleting rows: <b>For...Next with Step -1</b></li>
<li>Every sheet, workbook or cell in a group: <b>For Each...Next</b></li>
<li>Repeating until something happens: <b>Do While</b> or <b>Do Until</b></li>
</ul>
<h3>Common mistakes to check first</h3>
<ul>
<li><b>The loop never stops:</b> the condition never changes. Press <b>Esc</b> or <b>Ctrl + Break</b> to interrupt it, then check your counter line. Save your work before testing a new Do loop.</li>
<li><b>Type mismatch error:</b> a cell holds text where the code expects a number. Test it with <code>IsNumeric</code> before doing the maths.</li>
<li><b>Rows are skipped:</b> you are deleting while counting upwards. Use <code>Step -1</code>.</li>
<li><b>The macro is slow:</b> put <code>Application.ScreenUpdating = False</code> before the loop and set it back to <code>True</code> after it, so Excel does not redraw the screen at every step.</li>
</ul>
<p>To see what a loop is doing, click inside the macro and press <b>F8</b> to run it one line at a time. Hold the mouse over <code>r</code> to see its current value.</p>

<h2>Practise loops in the MARS VBA course</h2>
<p>Loops become useful when you combine them with conditions, ranges and your own reports. The MARS <a href="/course/vba-macros">Excel VBA and Macros course</a> covers the VBA editor, variables, IF and Select Case, loops, workbook and range objects, user forms, add-ins, error handling and report automation. It runs for 2.5 months (24 hours), online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>What is the difference between For Next and For Each in VBA?</h3>
<p>For...Next uses a counter, so you control the start, the end and the step. For Each goes through every item in a group without a counter, which suits sheets, workbooks and cells.</p>
<h3>How do I stop an endless loop in Excel VBA?</h3>
<p>Press Esc or Ctrl + Break. When Excel shows the message that code execution has been interrupted, choose End or Debug. If Excel does not respond, you may have to close it, so save your file before you test a new loop.</p>
<h3>Can I use one loop inside another?</h3>
<p>Yes, this is called a nested loop. A common use is an outer loop for rows and an inner loop for columns. Use a different variable for each, such as r and c, and keep the inner loop short, because it runs in full for every step of the outer one.</p>
` },
  { slug: 'ms-office-workflow-monthly-report', title: 'MS Office workflow: one monthly report from Excel to Outlook', cat: 'Office & Productivity', course: 'Complete MS Office',
    date: '2026-12-27', read: 6,
    excerpt: 'A practical MS Office workflow: build one monthly report in Excel, present it in PowerPoint, write it up in Word and send it from Outlook, step by step.',
    body: `
<p>Most people learn the MS Office apps, Excel, Word, PowerPoint and Outlook, as four separate subjects, with no workflow joining them. Then the first monthly report arrives, and they copy numbers by hand, rebuild the same chart in slides and send twenty emails one at a time. One wrong figure means doing half of it again.</p>
<p>This article shows a simple MS Office workflow that connects the four apps around one task: a monthly sales report. You will build the data in Excel, show it in PowerPoint, write the summary and personal letters in Word, and send and follow up in Outlook. The menu names are from the Microsoft 365 desktop apps on Windows; older versions are very similar.</p>

<h2>The idea: one source of truth</h2>
<p>The biggest time-saver in any Office workflow is simple: keep the numbers in one place. Excel holds the data and the calculations. Every other app shows or sends what Excel has already worked out, rather than holding its own copy of the figures.</p>
<p>When a number changes, you fix it once in Excel and the rest follows, so a slide never says one total while the document says another.</p>
<p>Here is the plan for our example report:</p>
<ol>
<li><b>Excel:</b> clean the month's sales data, summarise it with a PivotTable and make a chart.</li>
<li><b>PowerPoint:</b> paste the chart as a linked chart for the review meeting.</li>
<li><b>Word:</b> write a short report with styles and an automatic table of contents, and create personal letters with mail merge.</li>
<li><b>Outlook:</b> send the report, schedule the meeting and set up rules for the replies.</li>
</ol>

<h2>Step 1: Build the data in Excel</h2>
<h3>Turn the data into a table</h3>
<p>Start with one row per sale and clear headings: Date, Region, Salesperson, Product and Amount. Click any cell in the data and press <b>Ctrl+T</b> to format it as an Excel table. A table grows when you add next month's rows, so formulas and PivotTables pick up the new data without changing ranges.</p>
<h3>Summarise with a formula and a PivotTable</h3>
<p>For a quick total per region, a SUMIFS formula works well. If your table is named <i>Sales</i>:</p>
<pre><code>=SUMIFS(Sales[Amount], Sales[Region], "East")</code></pre>
<p>This adds every Amount where Region is East. For a full summary, use <b>Insert &gt; PivotTable</b>, put Region in Rows and Amount in Values. After new data arrives, <b>Data &gt; Refresh All</b> updates the PivotTable.</p>
<h3>Make one clear chart</h3>
<p>Select the PivotTable and choose a clustered column chart. Give it a title that states the message, for example "East leads sales this month", rather than a label such as "Chart 1". If you want a refresher on lookups for joining data from other sheets, see our guide to <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a>.</p>

<h2>Step 2: Present it in PowerPoint with a linked chart</h2>
<p>Copy the chart in Excel and go to your slide. On the <b>Home</b> tab, click the arrow under <b>Paste</b> and choose <b>Use Destination Theme &amp; Link Data</b>. The chart now takes the colours and fonts of your presentation, but its numbers still come from the Excel file.</p>
<p>Next month, update the workbook, open the presentation, select the chart and click <b>Chart Design &gt; Refresh Data</b>. Keep the Excel file and the presentation in the same folder, and do not rename them, so the link keeps working.</p>
<p>Set your logo, fonts and colours once in <b>View &gt; Slide Master</b> instead of on every slide, and keep one message per slide.</p>

<h2>Step 3: Write the report and letters in Word</h2>
<h3>Styles and a table of contents</h3>
<p>Write the report with the built-in <b>Heading 1</b> and <b>Heading 2</b> styles from the Home tab rather than making text bold and larger by hand. Then go to <b>References &gt; Table of Contents</b> and pick an automatic style. When you add or move sections, right-click the table of contents and choose <b>Update Field</b>.</p>
<h3>Mail merge for personal letters</h3>
<p>Suppose each regional manager should get a short letter with their own region's total. Instead of writing ten letters, use mail merge:</p>
<ol>
<li>Prepare an Excel sheet with one row per manager: Name, Email, Region and Total.</li>
<li>In Word, go to <b>Mailings &gt; Start Mail Merge &gt; Letters</b>.</li>
<li>Click <b>Select Recipients &gt; Use an Existing List</b> and choose the Excel sheet.</li>
<li>Write the letter and add fields with <b>Insert Merge Field</b>, for example "Dear «Name», your region's total for the month is «Total»."</li>
<li>Click <b>Preview Results</b> and check a few records.</li>
<li>Click <b>Finish &amp; Merge</b> to create the letters or print them.</li>
</ol>
<p>A common problem: numbers can appear in the merge without the formatting you see in Excel, for example with extra decimal places. The simplest fix is to add a helper column in Excel with the <code>TEXT</code> function, such as <code>=TEXT(D2,"#,##0")</code>, and merge that column instead.</p>

<h2>Step 4: Send and follow up in Outlook</h2>
<p>Word's <b>Finish &amp; Merge &gt; Send Email Messages</b> can send each manager their own message, using the Email column as the address. This works through the classic Outlook desktop app set up as your email program, so check that first and send one test to yourself.</p>
<p>Outlook then helps you manage what comes back:</p>
<ul>
<li><b>Schedule the review meeting</b> from the Calendar as a recurring monthly meeting, with the presentation attached or linked.</li>
<li><b>Create a rule</b> (<b>Home &gt; Rules</b>) that moves replies with "Monthly report" in the subject into a folder of their own, so they do not get lost in your inbox.</li>
</ul>

<h2>A monthly checklist you can reuse</h2>
<p>Once the files are set up, the next month's report is mostly refreshing. Save this checklist with your files:</p>
<ul>
<li>Paste the new month's rows at the bottom of the Excel table.</li>
<li>Click Data &gt; Refresh All and check the totals against the source system.</li>
<li>Open the presentation and refresh each linked chart.</li>
<li>Update the Word report text and the table of contents.</li>
<li>Run the mail merge, preview a few records and send a test to yourself.</li>
<li>Send, then let your Outlook rules sort the replies.</li>
</ul>
<p>The first month takes longer because you are building the system; after that, your time goes on reading the numbers and writing the comments. For a wider list of skills employers look for, read our <a href="/blog/ms-office-skills-checklist-for-jobs">MS Office skills checklist for office jobs</a>.</p>

<h2>Learn the full workflow with MARS</h2>
<p>The <a href="/course/complete-ms-office">Complete MS Office</a> course at MARS Training &amp; Solution covers all four apps used in this article. It runs for 6 months (69 hours) in 46 practical sessions of 1.5 hours. You learn Excel from basics to advanced, including formulas, lookups, data validation, Pivot Tables, slicers, charts and professional MIS reports. PowerPoint covers slide masters, SmartArt, animations and confident delivery; Word covers styles, tables, long documents, templates and mail merge; and Outlook covers email tools, rules, folders, automatic replies, calendar, meetings, contacts and tasks. The course ends with a doubt-clearing session and is available online or in the classroom in Kolkata. See all options on the <a href="/courses">Courses page</a>.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need Microsoft 365, or will an older Office version work?</h3>
<p>The steps work in Microsoft 365 and recent desktop versions such as Office 2019 and 2021, though a few menu names can differ slightly. Linked charts, styles, mail merge and Outlook rules have been part of Office for many years.</p>
<h3>Why does my linked chart in PowerPoint not update?</h3>
<p>The most common reasons are that the Excel file was moved or renamed, or that the chart was pasted as a picture rather than with a link. Paste it again with the Link Data option, keep both files in the same place, and use Refresh Data after changing the workbook.</p>
<h3>Should I learn the apps separately or together?</h3>
<p>Separately is fine for the basics, but the real time savings come from how they connect: Excel feeding PowerPoint and Word, and Word sending through Outlook.</p>
`
  },
  { slug: 'how-to-use-ai-for-daily-office-work', title: 'How to use AI for daily office work: prompts and safety rules', cat: 'AI & Programming', course: 'AI-Powered Office & Data Skills',
    date: '2026-12-26', updated: '2026-12-27', read: 7,
    excerpt: 'How to use AI for daily office work: ready prompts for emails, notes, reports, formulas and slides, plus safety rules and simple checks before you send.',
    body: `
<p>You open an AI tool, type a question, get a long and rather general answer, and go back to doing the work by hand. This is where many people stop. The tool is rarely the problem. What is missing is a routine: knowing which tasks to hand over, what to type, and what to check.</p>
<p><b>Short answer:</b> use AI for first drafts, formulas, summaries and outlines. Give it clear facts, keep confidential data out, and check every name, number and promise before you use the result.</p>
<p>This guide shows how to use AI for daily office work across one normal day, from the morning inbox to the evening report. The prompts work in ChatGPT, Gemini, Copilot or Claude, and you can copy them and change the details.</p>

<h2>First, sort your tasks into three groups</h2>
<p>Write down what you did yesterday and put each task in one of these groups. It takes five minutes and saves you from using AI in the wrong places.</p>
<ul>
<li><b>Let AI draft it:</b> routine emails, notices, meeting summaries, slide outlines and formula suggestions. You can check these quickly.</li>
<li><b>Do it together:</b> monthly reports, replies to unhappy customers and comparisons of options. AI helps with the structure and wording; the facts and the judgement are yours.</li>
<li><b>Keep it yourself:</b> approvals, decisions about people, final figures, and anything confidential that your company has not cleared for AI use.</li>
</ul>
<p>Start with the first group only. When checking a draft takes longer than writing it yourself, that task does not belong there.</p>

<h2>Morning: clear the inbox</h2>
<p>AI writes a better email when you give it the facts instead of the topic. Compare "write a payment reminder" with this:</p>
<pre><code>Write a payment reminder email.
Reader: accounts manager at a regular customer
Facts: invoice 118, due on 10 December, no reply to our first email
Goal: get a payment date this week
Tone: polite and firm
Length: under 90 words</code></pre>
<p>The five labels (reader, facts, goal, tone and length) work for almost any email. Save them in a note and fill them in each time. Before you send, check the names, the dates and any promise the draft makes on your behalf. AI may add a line such as "we will be happy to extend the date" that nobody has approved.</p>

<h2>Midday: turn meeting notes into actions</h2>
<p>Rough notes are useful only when somebody acts on them. Remove confidential names or details, paste the notes and ask for a fixed layout:</p>
<pre><code>Turn these notes into a table with four columns:
Task, Owner, Due date, Open question.
Use only what is in the notes.
If an owner or date is missing, write "Not decided".</code></pre>
<p>The last line matters most. Without it, the tool may fill a gap with a sensible guess, and a guess in the minutes soon becomes a "decision". The "Not decided" rows also tell you exactly what to ask before people leave the room.</p>

<h2>Afternoon: build the report in Excel, explain it with AI</h2>
<p>Use Excel for the calculation and AI for the wording. Suppose your summary looks like this:</p>
<pre><code>Region   Last month   This month   Change
North      4,00,000     4,20,000     +5%
South      3,50,000     3,15,000    -10%
East       2,50,000     2,65,000     +6%
Total     10,00,000    10,00,000      0%</code></pre>
<p>The Change column is one Excel formula. With last month in B2 and this month in C2, enter this, format it as a percentage and copy it down:</p>
<pre><code>=IF(B2=0,"",C2/B2-1)</code></pre>
<p>Now give AI the finished table, not the raw data, and ask:</p>
<pre><code>Write three sentences for a busy manager.
Use only the figures in this table.
Say what changed and what needs attention.
Do not suggest reasons, because the table does not show them.</code></pre>
<p>A good answer says that total sales did not move, that South fell by 10%, and that North and East made up the difference. A poor answer says that South fell "because of weak demand". The table does not tell you that, so take it out, or find out the real reason and add it yourself.</p>

<h2>Any time: get formulas, clean data and plan slides</h2>
<h3>Ask for a formula and an explanation</h3>
<pre><code>In Excel, column B has dates and column C has sales.
Give me a formula for total sales in March 2026.
Explain each part, and tell me how to test it.</code></pre>
<p>A correct answer looks like this:</p>
<pre><code>=SUMIFS(C:C,B:B,">="&amp;DATE(2026,3,1),B:B,"&lt;"&amp;DATE(2026,4,1))</code></pre>
<p>Test it on four rows: one sale in February, two in March (including 31 March) and one on 1 April. Only the two March sales should be added.</p>
<h3>Clean up messy names</h3>
<p>If a list has entries such as "&nbsp; rahul &nbsp; GUPTA", do not paste the real list. Give the tool one made-up example and ask for a formula. For extra spaces and mixed capitals, it should suggest:</p>
<pre><code>=PROPER(TRIM(A2))</code></pre>
<p>The result is Rahul Gupta. Check unusual names afterwards, because PROPER also changes "McDonald" to "Mcdonald".</p>
<h3>Plan a presentation</h3>
<pre><code>Suggest a 6-slide structure for a monthly sales review.
Audience: senior managers with 10 minutes.
For each slide, give a headline and the one chart or table it needs.</code></pre>
<p>Use the structure as a start, and remove any slide that does not help the decision.</p>

<h2>Evening: hand over repeated steps</h2>
<p>Some work does not need a prompt at all. If you copy the same details or send the same alert every day, it is better to automate it. Look for tasks with three signs:</p>
<ol>
<li>It starts the same way each time, such as a form being submitted.</li>
<li>The steps do not change.</li>
<li>No judgement is needed in the middle.</li>
</ol>
<p>An enquiry form that fills a sheet and emails the right person is a good first project. Our guide to <a href="/blog/power-automate-for-beginners-first-flow">building your first Power Automate flow</a> shows a similar one step by step, without code.</p>

<h2>Safety rules for using AI at work</h2>
<ul>
<li><b>Follow your company's AI policy</b> and use only the tools it has approved.</li>
<li><b>Never paste confidential data into a public tool.</b> This includes customer details, salaries, passwords and unpublished accounts. Use made-up sample rows instead.</li>
<li><b>Test formulas on a few rows</b> where you already know the answer.</li>
<li><b>You are responsible for the final work</b>, not the tool. Read it fully before you share it.</li>
</ul>

<h2>The two-minute check before you send</h2>
<ul>
<li><b>Facts:</b> does every name, date and number match your source?</li>
<li><b>Promises:</b> does the text agree to anything you have not approved?</li>
<li><b>Gaps:</b> did AI add a reason, a source or a detail that you never gave it?</li>
<li><b>Voice:</b> would a colleague believe that you wrote it?</li>
</ul>
<p>For spreadsheets and documents, use the longer method in <a href="/blog/ms-office-gen-ai-check-ai-output">how to check AI output before you use it</a>.</p>

<h2>Learn AI for office work with MARS</h2>
<p>The MARS <a href="/course/ai-powered-office-data-skills">AI-Powered Office &amp; Data Skills course</a> covers this whole routine in 2.5 months (24 hours), online or in the classroom in Kolkata. You learn clear prompting and data privacy, emails, reports and presentations with AI, Excel formulas and Power Query, dashboards with an introduction to Power BI, and simple automation with Google Forms, Sheets and Power Automate. You finish with a project from your own field. For a shorter start, the 10-hour <a href="/course/gen-ai-chatgpt-gemini-copilot">Gen AI course</a> covers ChatGPT, Gemini and Copilot with Excel, PowerPoint and Word.</p>

<h2>Frequently asked questions</h2>
<h3>Which AI tool is best for office work?</h3>
<p>Start with the one your company approves. If your files are in Word, Excel and Outlook, Copilot can be convenient because it works inside those apps, depending on your Microsoft plan. Gemini plays a similar part for people who use Google Docs and Sheets. A clear prompt matters more than the brand.</p>
<h3>Can I use AI at work without knowing Excel?</h3>
<p>You can use it for emails, notes and drafts. For reports, basic Excel is still important, because you need to know whether a formula or total is right before you share it.</p>
<h3>Is it safe to paste office data into an AI tool?</h3>
<p>Not by default. Follow your company's policy, use approved tools, and keep customer details, salaries and passwords out of public ones. When you need help with a layout or a formula, use a few rows of made-up data instead.</p>
` },
  { slug: 'strengths-and-weaknesses-interview-answer', title: 'Strengths and weaknesses: how to answer this interview question', cat: 'Career Skills', course: 'Career Communication & Interview Skills Program',
    date: '2026-12-26', read: 6,
    excerpt: 'How to answer "What are your strengths and weaknesses?" in an interview: a simple method, sample answers for freshers and professionals, and mistakes to avoid.',
    body: `
<p>"What are your strengths and weaknesses?" is one of the most common questions in job interviews, and one of the most uncomfortable. Talk about strengths and you worry about sounding boastful. Talk about weaknesses and you worry about losing the job on the spot. Many candidates end up giving vague answers like "I am hardworking" or the famous "I am a perfectionist".</p>
<p>This guide explains what the interviewer is really checking, gives you a simple method to prepare both halves of the answer, shows sample answers for freshers and experienced professionals, and lists the mistakes to avoid. You can prepare your own strengths and weaknesses answer in under an hour.</p>

<h2>Why interviewers ask about strengths and weaknesses</h2>
<p>The question is not a trap. The interviewer wants to see how well you know yourself and whether you can talk about yourself honestly and clearly. A good answer shows three things.</p>
<ul>
<li><b>Self-awareness:</b> you understand what you do well and where you still need to improve.</li>
<li><b>Fit for the role:</b> your strengths match what the job actually needs.</li>
<li><b>A growth mindset:</b> when you find a gap in your skills, you do something about it.</li>
</ul>
<p>The question may come as one ("strengths and weaknesses") or as two separate questions, sometimes in other words: "What would your manager say you are good at?" or "What is one area you are working on?" The same preparation works for all of them.</p>

<h2>How to talk about your strengths</h2>
<p>A strength only convinces the interviewer when it is relevant and backed by proof. Use this three-step method.</p>
<h3>1. Read the job description first</h3>
<p>List the skills the role asks for: for example accuracy with numbers, Excel reporting, customer handling, teamwork or meeting deadlines. Your strengths should come from this list, not from a general list of nice words.</p>
<h3>2. Pick two or three strengths you can prove</h3>
<p>Choose strengths you have actually shown at college, in an internship, in a job or even in a family business. Prefer specific strengths ("I am careful with data and I check my work") over generic ones ("I am hardworking").</p>
<h3>3. Back each strength with a short example</h3>
<p>One or two sentences of evidence are enough: what the situation was, what you did and what happened. An example turns a claim into something the interviewer can believe and remember.</p>

<h2>How to talk about your weaknesses</h2>
<p>This is the half people fear, but it follows a simple pattern: name a real weakness, show that you understand it, and explain what you are doing to improve it.</p>
<h3>Choose the right kind of weakness</h3>
<ul>
<li>It should be <b>real</b>. Interviewers have heard "I work too hard" many times and it sounds rehearsed.</li>
<li>It should <b>not be a core requirement</b> of the job. A candidate for an accounts role should not say "I get confused with numbers".</li>
<li>It should be <b>improvable</b>: a skill or habit, not a personality flaw you cannot change.</li>
</ul>
<p>Good examples include public speaking, hesitation to ask questions, saying yes to too many tasks, limited experience with a particular tool, or spending too long on small details.</p>
<h3>Show the action you are taking</h3>
<p>Spend most of the answer on improvement. Say what you noticed, what you have started doing about it and what has changed so far. This turns a weakness into evidence that you can learn.</p>

<h2>Sample answers you can adapt</h2>
<p>Use these for the structure only. Rewrite them with your own true examples, because an answer you have memorised word for word is easy to spot.</p>
<h3>Fresher applying for an office or data role</h3>
<pre><code>Strength:
"One of my strengths is attention to detail. In my final-year
project I collected survey data from classmates in Excel, and
before the analysis I checked every row for duplicates and
missing entries. My guide said it was one of the cleanest
datasets in the batch.

Weakness:
"I used to be nervous speaking in front of a group. In class
presentations I would rush through my slides. Over the last
few months I have volunteered to present more often and I
practise out loud beforehand. I am more comfortable now,
though I am still working on it."</code></pre>
<h3>Experienced professional</h3>
<pre><code>Strength:
"I am good at turning messy data into clear reports. In my
current role I took over a weekly sales report that was built
by hand, set it up so it updated from one data sheet, and it
now takes a fraction of the time it used to.

Weakness:
"I tend to take on too much myself instead of delegating.
It once caused a delay on a month-end task. Since then I
plan my week in a simple task list, flag early when my
workload is too high, and share tasks with colleagues."</code></pre>
<p>Notice that each answer is short, honest and specific, and that each weakness ends with what the person is doing about it. If you are also preparing your opening answer, our guide on <a href="/blog/tell-me-about-yourself-interview-answer">how to answer "Tell me about yourself"</a> uses the same idea of short, evidence-based stories.</p>

<h2>Common mistakes to avoid</h2>
<ol>
<li><b>The disguised strength.</b> "I am a perfectionist" or "I work too hard" sounds like you are avoiding the question.</li>
<li><b>Saying you have no weaknesses.</b> Everyone has some. This answer suggests low self-awareness.</li>
<li><b>Choosing a weakness that disqualifies you.</b> Always check your weakness against the job description.</li>
<li><b>Listing strengths without proof.</b> Five adjectives in a row are less convincing than one strength with an example.</li>
<li><b>Over-explaining the weakness.</b> Keep the problem short and spend more time on the improvement.</li>
<li><b>Sounding unsure.</b> Your delivery matters as much as your words. Keep eye contact and a calm pace; our <a href="/blog/body-language-tips-for-job-interviews">body language guide for interviews</a> covers this in detail.</li>
</ol>

<h2>A quick preparation checklist</h2>
<ul>
<li>Underline the key skills in the job description.</li>
<li>Write down two or three strengths that match them, each with one true example.</li>
<li>Choose one real, improvable weakness that is not central to the role.</li>
<li>Write two or three sentences on what you are doing to improve it.</li>
<li>Say both answers out loud and keep each one under about a minute.</li>
<li>Practise with a friend or record yourself, then cut anything that sounds memorised.</li>
</ul>

<h2>Practise with the MARS Career Communication program</h2>
<p>Knowing the method is one thing; saying it confidently in English under interview pressure is another. The <a href="/course/career-communication-interview-skills-program">Career Communication &amp; Interview Skills Program</a> at MARS is a 3-month program (36 to 40 hours) that builds spoken English, confidence and interview skills for the workplace. It covers grammar, vocabulary and fluency, pronunciation and listening, self-introduction and personal branding, interview questions and mock interviews, group discussions and presentations, and body language, grooming and etiquette. You can join online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>How many strengths and weaknesses should I mention?</h3>
<p>Usually two or three strengths and one weakness is enough. If the interviewer asks for more, have a second weakness ready, prepared in the same way.</p>
<h3>Can a fresher use examples from college?</h3>
<p>Yes. Projects, internships, college events, part-time work and volunteering are all valid evidence. What matters is that the example is true and connects to the job.</p>
<h3>Is it okay to mention a technical skill as a weakness?</h3>
<p>Yes, if the skill is not central to the role and you are actively learning it. For example, "I am still building my Power BI skills, so I am practising with small dashboards" can work well for a role where Power BI is a bonus, not a requirement.</p>
` },
  {
    slug: 'sap-fico-integration-mm-sd-postings',
    title: 'SAP FICO integration with MM and SD: how postings flow',
    cat: 'ERP & Accounting',
    course: 'SAP FICO with MM and SD Integration',
    date: '2026-12-25',
    read: 6,
    excerpt: 'See how SAP FICO integration with MM and SD works: which transactions post to FI, the journal entries they create and where G/L accounts are set.',
    body: `
<p>You post a goods receipt in SAP and, without touching a single journal entry, the inventory and GR/IR accounts change in the general ledger. A sales invoice is created and the customer balance and revenue move at the same moment. For many finance learners this feels like magic, and when a posting goes to the wrong account it is hard to know where to look.</p>
<p>This article explains SAP FICO integration with MM and SD in plain language. You will see which logistics transactions create accounting entries, what those entries look like, and where the G/L accounts are decided in configuration. A worked example follows one material from purchase to sale.</p>

<h2>Why integration matters in SAP FICO</h2>
<p>In SAP, Finance does not wait for someone to send a voucher. Materials Management (MM) and Sales and Distribution (SD) post to Financial Accounting automatically whenever a business event has a value impact. A goods receipt, an invoice from a vendor, a goods issue to a customer and a billing document all create accounting documents in real time.</p>
<p>This is why FICO consultants and finance users are expected to understand logistics. If the stock account is wrong, the cause is usually in MM account determination, not in FI. If revenue lands in the wrong G/L account, you check SD revenue account determination. Knowing the flow saves hours of guesswork during month-end closing.</p>

<h2>Procure-to-pay: how MM posts to FI</h2>
<p>The procure-to-pay cycle starts in MM and ends in FI. Not every step posts to the ledger, so it helps to know which ones do.</p>
<ol>
<li><b>Purchase requisition and purchase order (ME51N, ME21N):</b> no accounting entry. These are commitments, not financial events.</li>
<li><b>Goods receipt against the PO (MIGO, movement type 101):</b> for a stock material, inventory is debited and the GR/IR clearing account is credited.</li>
<li><b>Invoice verification (MIRO):</b> the GR/IR clearing account is debited and the vendor account is credited. If the invoice price differs from the PO price, the difference is handled according to the material's price control.</li>
<li><b>Outgoing payment (F-53 or the automatic payment program F110):</b> the vendor is debited and the bank account is credited.</li>
</ol>
<p>The GR/IR (goods receipt / invoice receipt) account is a clearing account. It holds the value of goods received but not yet invoiced, or invoiced but not yet received. A balance that never clears is a signal to investigate open purchase orders.</p>

<h2>Order-to-cash: how SD posts to FI</h2>
<p>The order-to-cash cycle mirrors procure-to-pay on the sales side.</p>
<ol>
<li><b>Sales order (VA01):</b> no accounting entry, although a credit check can run against the customer's credit limit.</li>
<li><b>Outbound delivery and post goods issue (VL01N / VL02N, movement type 601):</b> cost of goods sold is debited and inventory is credited, at the material's cost.</li>
<li><b>Billing (VF01):</b> the customer account is debited, and revenue and output tax are credited. In India the output tax is GST, set up with the India localisation.</li>
<li><b>Incoming payment (F-28):</b> the bank is debited and the customer account is credited.</li>
</ol>
<p>Notice that goods issue and billing are separate postings. Goods issue records the cost side; billing records the revenue side. Together they give you the gross margin of the sale.</p>

<h2>A worked example: one material from purchase to sale</h2>
<p>Suppose a trading company buys 10 units of a stock material at 500 per unit and later sells 4 units at 800 per unit. The material uses moving average price, and tax is left out to keep the numbers simple.</p>
<pre><code>1. Goods receipt (MIGO, 101)      Dr Inventory          5,000
                                  Cr GR/IR clearing     5,000

2. Vendor invoice (MIRO)          Dr GR/IR clearing     5,000
                                  Cr Vendor             5,000

3. Payment (F-53)                 Dr Vendor             5,000
                                  Cr Bank               5,000

4. Goods issue (VL02N, 601)       Dr Cost of goods sold 2,000
                                  Cr Inventory          2,000

5. Billing (VF01)                 Dr Customer           3,200
                                  Cr Sales revenue      3,200

6. Receipt (F-28)                 Dr Bank               3,200
                                  Cr Customer           3,200</code></pre>
<p>Check the result. Inventory holds 5,000 minus 2,000, which is 3,000 for the 6 units still in stock. GR/IR and the vendor and customer accounts are all cleared to zero. Revenue of 3,200 less cost of 2,000 gives a gross margin of 1,200. Only steps 3 and 6 were entered by finance; the other four came from MM and SD.</p>

<h2>Where the G/L accounts are decided</h2>
<h3>MM account determination (OBYC)</h3>
<p>For inventory postings, SAP finds the G/L account from a combination of the chart of accounts, the valuation grouping code, the transaction key, the account modifier and the valuation class of the material. The valuation class, set in the material master's accounting view, is what lets raw materials and trading goods post to different stock accounts.</p>
<p>The transaction keys you will meet most often are:</p>
<ul>
<li><b>BSX</b> – inventory posting (the stock account).</li>
<li><b>WRX</b> – GR/IR clearing.</li>
<li><b>GBB</b> – offsetting entry for inventory posting, used for example for cost of goods sold on goods issue, with an account modifier that identifies the type of movement.</li>
<li><b>PRD</b> – price differences.</li>
</ul>
<h3>SD revenue account determination (VKOA)</h3>
<p>For billing, SAP uses condition technique. The account key on each pricing condition (for example ERL for revenue) is combined with values such as the chart of accounts, sales organisation, customer account assignment group and material account assignment group to find the G/L account. This is how domestic and export sales, or products and services, can post to separate revenue accounts.</p>
<p>In S/4HANA, all of these postings land in the Universal Journal, which brings FI and CO line items together. Our article on <a href="/blog/sap-fico-s4hana-changes-from-ecc">SAP FICO changes in S/4HANA</a> explains this in more detail. If your company also manufactures, see how <a href="/blog/sap-pp-for-beginners-plan-to-produce">SAP PP plans production</a> before those goods movements happen.</p>

<h2>Common integration mistakes and how to check them</h2>
<ul>
<li><b>Missing valuation class on the material:</b> the goods receipt fails or the wrong stock account is used. Check the accounting view of the material master.</li>
<li><b>Account determination error on billing:</b> the billing document is saved but not released to accounting. Check VKOA entries and the account assignment groups on the customer and material.</li>
<li><b>GR/IR balances that never clear:</b> often a goods receipt without an invoice, or the reverse. Review open items before closing the period.</li>
<li><b>Posting period closed:</b> MM and FI periods are controlled separately. Make sure both are open for the date you are posting.</li>
<li><b>Not reading the document flow:</b> from a billing document or a material document, open the accounting document to see exactly which accounts were hit.</li>
</ul>

<h2>Learning SAP FICO with MM and SD integration at MARS</h2>
<p>The MARS course <b>SAP FICO with MM and SD Integration</b> covers Financial Accounting and Controlling in S/4HANA/ECC: configuration, transactions and management reporting, integrated with MM and SD. Topics include enterprise structure (company code, chart of accounts, fiscal year), general ledger postings and financial statements, accounts payable and the automatic payment program, accounts receivable and dunning, asset accounting, controlling with cost centres, profit centres and internal orders, and integration with SD, MM and PP.</p>
<p>The course runs for 4 months (60 hours) and is available online or in the classroom in Kolkata. If you only need finance without logistics, the separate <a href="/course/sap-fico">SAP FICO course</a> is also on the <a href="/courses">Courses page</a>.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to know MM and SD to work in SAP FICO?</h3>
<p>You do not need to configure them, but you should understand the procure-to-pay and order-to-cash flows and the accounting entries they create. Most month-end questions in a FICO role involve postings that started in logistics.</p>
<h3>Which transaction shows MM account determination?</h3>
<p>Transaction OBYC is commonly used to maintain the automatic postings for MM, organised by transaction keys such as BSX, WRX, GBB and PRD.</p>
<h3>Does a sales order or purchase order create an accounting entry?</h3>
<p>No. Sales orders and purchase orders are not financial events. Accounting entries are created at goods receipt, invoice verification, goods issue, billing and payment.</p>
` },
  {
    slug: 'sql-for-beginners-select-join-group-by',
    title: 'SQL for beginners: SELECT, JOIN and GROUP BY with examples',
    cat: 'Data & Analytics',
    course: 'SQL',
    date: '2026-12-24',
    read: 6,
    excerpt: 'Learn SQL step by step with SQL Server examples: SELECT, WHERE, ORDER BY, joins, GROUP BY and HAVING, using two small practice tables you build yourself.',
    body: `
<p>Your manager asks for "total sales by region for last month, only for active customers". The data sits in a database, not a spreadsheet, and someone has to write the query. If that someone is you, SQL is the skill you need.</p>
<p>In this beginner's guide you will build two small practice tables and learn the six parts of SQL you will use every day: SELECT, WHERE, ORDER BY, JOIN, GROUP BY and HAVING. The examples use Microsoft SQL Server, but most of the syntax works the same way in other databases.</p>

<h2>What SQL is and where it is used</h2>
<p>SQL (Structured Query Language) is the standard language for asking questions of relational databases. A relational database stores data in tables made of rows and columns, and the tables are linked to each other through keys. Accounting systems, ERPs, CRMs, online stores and many company reporting systems keep their data this way.</p>
<p>For an MIS executive or data analyst, SQL means you can pull exactly the rows you need instead of waiting for someone to send an export, and you can repeat the same report every month by running the same query. Power BI, Tableau and Excel's Power Query can all connect to a SQL database, so the skill carries across tools.</p>

<h2>Set up two practice tables</h2>
<p>Install SQL Server (the Express or Developer edition is enough for practice) and SQL Server Management Studio (SSMS). Open a new query window and run this script. It creates a Customers table and an Orders table linked by CustomerID.</p>
<pre><code>CREATE TABLE Customers (
  CustomerID   INT PRIMARY KEY,
  CustomerName VARCHAR(50),
  Region       VARCHAR(20),
  IsActive     BIT
);

CREATE TABLE Orders (
  OrderID    INT PRIMARY KEY,
  CustomerID INT REFERENCES Customers(CustomerID),
  OrderDate  DATE,
  Amount     DECIMAL(10,2)
);

INSERT INTO Customers VALUES
(1, 'Asha Traders',  'East',  1),
(2, 'Bharat Stores', 'North', 1),
(3, 'City Mart',     'East',  0),
(4, 'Delta Retail',  'West',  1),
(5, 'Eastern Foods', 'East',  1);

INSERT INTO Orders VALUES
(101, 1, '2026-11-03', 12000),
(102, 2, '2026-11-05',  8500),
(103, 1, '2026-11-18',  4300),
(104, 3, '2026-11-20',  6100),
(105, 4, '2026-12-02',  9900);</code></pre>
<p>CustomerID is the <b>primary key</b> of Customers: every customer has a unique ID. In Orders, CustomerID is a <b>foreign key</b>: it must match a customer that already exists. This link is what makes joins possible. Notice that Eastern Foods has no orders yet; that will matter in a moment.</p>

<h2>SELECT, WHERE and ORDER BY: read the rows you need</h2>
<p>Every query starts with SELECT (which columns) and FROM (which table). WHERE filters the rows and ORDER BY sorts the result.</p>
<pre><code>SELECT OrderID, CustomerID, Amount
FROM Orders
WHERE OrderDate &gt;= '2026-11-01' AND OrderDate &lt; '2026-12-01'
ORDER BY Amount DESC;</code></pre>
<p>This returns the four November orders, largest first. The date filter reads "on or after 1 November and before 1 December". Writing ranges this way is safer than BETWEEN when a column also stores times.</p>
<p>A few more filters you will use often:</p>
<ul>
<li><code>SELECT TOP 3 ... ORDER BY Amount DESC</code> returns the three largest rows. SQL Server uses TOP; MySQL and PostgreSQL put LIMIT at the end of the query instead.</li>
<li><code>WHERE Region IN ('East', 'West')</code> matches any value in a list.</li>
<li><code>WHERE CustomerName LIKE 'B%'</code> finds names that start with B.</li>
<li><code>WHERE IsActive = 1</code> keeps active customers only.</li>
</ul>

<h2>JOIN: combine customers and orders</h2>
<p>The Orders table only stores a CustomerID. To show each customer's name and region next to their orders, join the two tables on the column they share.</p>
<pre><code>SELECT o.OrderID, c.CustomerName, c.Region, o.Amount
FROM Orders AS o
INNER JOIN Customers AS c
  ON o.CustomerID = c.CustomerID;</code></pre>
<p>The short names o and c are <b>aliases</b>; they keep longer queries readable. The two joins you will use most are:</p>
<ul>
<li><b>INNER JOIN</b> returns only rows that match in both tables. Here that is all five orders, each with its customer's name.</li>
<li><b>LEFT JOIN</b> returns every row from the left table, with NULL where there is no match. Write <code>FROM Customers AS c LEFT JOIN Orders AS o ON o.CustomerID = c.CustomerID</code> and Eastern Foods appears with empty order columns, because it has not ordered yet. This is how you find customers with no orders.</li>
</ul>
<p>A common beginner mistake is joining on the wrong column, which repeats rows and inflates totals. If a total suddenly looks too large after adding a join, check the ON condition first.</p>

<h2>GROUP BY and HAVING: build summary reports</h2>
<p>GROUP BY turns detail rows into totals, much like a pivot table in Excel. Use it with aggregate functions such as SUM, COUNT, AVG, MIN and MAX. This query answers the manager's question from the start of the article:</p>
<pre><code>SELECT c.Region,
       COUNT(o.OrderID) AS Orders,
       SUM(o.Amount)    AS TotalSales
FROM Orders AS o
INNER JOIN Customers AS c ON o.CustomerID = c.CustomerID
WHERE c.IsActive = 1
  AND o.OrderDate &gt;= '2026-11-01' AND o.OrderDate &lt; '2026-12-01'
GROUP BY c.Region
ORDER BY TotalSales DESC;</code></pre>
<p>The result has two rows: East with 2 orders worth 16,300 and North with 1 order worth 8,500. City Mart's order is left out because that customer is inactive, and Delta Retail's order falls in December.</p>
<p>To filter groups after they are totalled, use <b>HAVING</b>. WHERE cannot do this, because it runs before the grouping.</p>
<pre><code>SELECT CustomerID, SUM(Amount) AS TotalSales
FROM Orders
GROUP BY CustomerID
HAVING SUM(Amount) &gt; 10000;</code></pre>
<p>Only customer 1 is returned, the one customer whose orders add up to more than 10,000. One rule prevents a very common error: every column in SELECT must either appear in GROUP BY or sit inside an aggregate function.</p>
<h3>The order in which SQL runs your query</h3>
<p>You write SELECT first, but the database processes the clauses in this logical order:</p>
<ol>
<li>FROM and JOIN: choose and combine the tables</li>
<li>WHERE: filter rows</li>
<li>GROUP BY: form groups</li>
<li>HAVING: filter groups</li>
<li>SELECT: pick and calculate columns</li>
<li>ORDER BY: sort the result</li>
</ol>
<p>This explains a puzzle that confuses many beginners: you cannot use a column alias from SELECT inside WHERE, but you can use it in ORDER BY.</p>

<h2>Learn SQL step by step with MARS</h2>
<p>Once these basics feel natural, the next steps are subqueries, common table expressions (CTEs) and <a href="/blog/row-number-rank-dense-rank-sql">window functions such as ROW_NUMBER, RANK and DENSE_RANK</a> for rankings and running totals. If you are planning a wider analytics path, our <a href="/blog/data-analytics-for-beginners-roadmap">data analytics roadmap</a> shows where SQL fits alongside Excel and Power BI.</p>
<p>The MARS <a href="/course/sql">SQL course</a> teaches Microsoft SQL Server from the basics to advanced analytics in 2.5 months (20 hours), online or in the classroom in Kolkata. It covers database design with tables, keys, relationships and constraints; SELECT, WHERE, joins, GROUP BY and HAVING; subqueries, CTEs and window functions; views, stored procedures, functions and triggers; indexing, execution plans and query tuning; SQL for MIS, sales and inventory analysis; and Python integration with AI-assisted query writing.</p>

<h2>Frequently asked questions</h2>
<h3>Is SQL hard to learn if I am not a programmer?</h3>
<p>No. Basic SQL reads almost like English: select these columns, from this table, where this condition is true. Most learners can write useful queries after a few weeks of regular practice, especially if they already work with data in Excel.</p>
<h3>Should I learn SQL Server, MySQL or PostgreSQL?</h3>
<p>The core of SQL (SELECT, JOIN, GROUP BY) is nearly the same in all of them. The differences are in details such as TOP versus LIMIT and date functions. Learn one well and switching later is easy; SQL Server is a natural choice in companies that already use Microsoft tools.</p>
<h3>Do I still need SQL if I know Excel well?</h3>
<p>They do different jobs. Excel is ideal for data that fits on a sheet and for quick analysis. SQL works directly on large databases and makes reports repeatable. Many analysts pull data with SQL and then present it in Excel or Power BI.</p>
`
  },
  {
    slug: 'tableau-for-beginners-first-dashboard',
    title: 'Tableau for beginners: build your first interactive dashboard',
    cat: 'Data & Analytics',
    course: 'Tableau',
    date: '2026-12-24',
    read: 6,
    excerpt: 'A step-by-step Tableau guide for beginners: connect data, understand dimensions and measures, build three charts, add a calculated field and a dashboard.',
    body: `
<p>You have sales data in Excel and a review meeting on Monday. A static chart answers one question, but the first follow-up ("what about only the East region?") sends you back to your desk. An interactive dashboard lets people find those answers themselves, during the meeting.</p>
<p>Tableau is built for exactly this. In this beginner's guide you will connect a data file, learn the few ideas that make Tableau click, build three charts and combine them into a dashboard with filters. The steps use the Sample - Superstore data that comes with Tableau Desktop, but any clean sales sheet works.</p>

<h2>What Tableau is and who uses it</h2>
<p>Tableau is a visual analytics tool. You drag fields onto a canvas and Tableau draws the chart, so you spend your time on questions rather than formatting. Analysts, MIS teams, sales managers and consultants use it to explore data and share dashboards with decision-makers.</p>
<p>You will hear about a few products. <b>Tableau Desktop</b> is where you build workbooks. <b>Tableau Public</b> is a free version that saves your work to a public online profile, which makes it popular for practice and portfolios. <b>Tableau Server</b> and <b>Tableau Cloud</b> are where companies publish dashboards for their teams.</p>

<h2>Connect your data</h2>
<ol>
<li>Open Tableau and, under Connect, choose your file type, for example Microsoft Excel, or Text file for a CSV.</li>
<li>On the Data Source page, drag the sheet you need onto the canvas. If you need a second sheet, drag it next to the first and Tableau will suggest a relationship on a common field such as Order ID.</li>
<li>Check the preview grid. Each column shows a data type icon: Abc for text, # for numbers and a calendar for dates. If a type is wrong, click the icon and change it.</li>
<li>Choose <b>Live</b> or <b>Extract</b> at the top right. A live connection reads the source every time; an extract is a snapshot that Tableau stores for speed.</li>
<li>Click the Sheet 1 tab at the bottom to start building.</li>
</ol>

<h2>Dimensions, measures and the colour code</h2>
<p>Tableau sorts your fields into two groups in the Data pane:</p>
<ul>
<li><b>Dimensions</b> are what you group or slice by: Region, Category, Customer Name, Order Date.</li>
<li><b>Measures</b> are numbers you add up or average: Sales, Profit, Quantity.</li>
</ul>
<p>Fields are also coloured. <b>Blue</b> means discrete: separate values that create headers, such as a list of regions. <b>Green</b> means continuous: a range of values that creates an axis, such as sales from zero upwards. When you drag Sales into the view, Tableau aggregates it automatically, usually as SUM(Sales). Understanding blue versus green explains most "why does my chart look like this?" moments.</p>

<h2>Build three charts and a calculated field</h2>
<h3>1. Sales by category (bar chart)</h3>
<p>Drag Category to Rows and Sales to Columns. Tableau draws a horizontal bar chart. Use the sort descending button on the toolbar to order the bars from highest to lowest, then drag Profit to Color so lower-margin categories stand out. Double-click the sheet tab and rename it "Sales by category".</p>
<h3>2. Monthly sales trend (line chart)</h3>
<p>Drag Order Date to Columns. Tableau shows YEAR(Order Date) by default. Right-click the pill and choose the Month option in the lower group of the menu, the one that shows month and year together. This gives a single continuous timeline with one point per month. Drag Sales to Rows and rename the sheet "Monthly trend".</p>
<h3>3. Sales by state (map)</h3>
<p>Double-click the State field (in recent versions of Superstore it is called State/Province). Tableau recognises it as a geographic field and draws a map. Drag Sales to Color to shade each state by sales, and rename the sheet "Sales by state". Your own data works the same way, as long as state names are spelt consistently.</p>

<h3>Add a calculated field: profit ratio</h3>
<p>Raw totals rarely tell the full story. Profit ratio shows how much of each unit of sales is profit. Choose Analysis &gt; Create Calculated Field, name it Profit Ratio and enter:</p>
<pre><code>SUM([Profit]) / SUM([Sales])</code></pre>
<p>Click OK, then right-click the new field, choose Default Properties &gt; Number Format and pick Percentage. Drag it to Tooltip or Color on any chart.</p>
<p>Notice the SUM inside the formula. Writing <code>[Profit] / [Sales]</code> calculates a ratio for every row, and Tableau then adds those ratios together, which gives a meaningless number. Totalling first and dividing second gives the true ratio at whatever level the chart shows.</p>

<h2>Combine the charts into a dashboard</h2>
<ol>
<li>Click the New Dashboard icon at the bottom, next to the sheet tabs.</li>
<li>Under Size on the left, choose Automatic or a fixed size that matches the screen your audience uses.</li>
<li>Drag your three sheets from the Sheets list onto the canvas, for example the map and the trend at the top and the bar chart below.</li>
<li>Select the map, and in its small toolbar click the funnel icon, <b>Use as Filter</b>. Clicking a state now filters the other two charts.</li>
<li>For a drop-down filter, go back to one sheet, drag Region to the Filters shelf, right-click it and choose Show Filter. In the filter card's menu, choose Apply to Worksheets &gt; All Using This Data Source so it controls every chart.</li>
<li>Give the dashboard a title that says what it answers, such as "Sales and profit by state and month".</li>
</ol>
<p>For more interactivity, Dashboard &gt; Actions lets you add highlight actions, links and navigation between sheets. To share your work, publish it to Tableau Public, Tableau Server or Tableau Cloud, or for people without access, export an image with Dashboard &gt; Export Image or a PDF with File &gt; Print to PDF.</p>

<h2>Learn Tableau with MARS</h2>
<p>The MARS <a href="/course/tableau">Tableau course</a> covers visual analytics in Tableau Desktop over 2.5 months (24 hours), online or in the classroom in Kolkata. You learn to connect, join and blend data sources with live and extract connections; build bar, line, scatter, heat map and histogram charts; create geographic and filled maps; work with groups, hierarchies, sets and date functions; write calculated fields and parameters; and design interactive dashboards with actions, then share your workbooks.</p>

<h2>Frequently asked questions</h2>
<h3>Is Tableau or Power BI better for beginners?</h3>
<p>Both are good first tools. Power BI fits closely with Excel and Microsoft 365, while Tableau is known for flexible, visual exploration. The core skills, such as clean data, dimensions and measures, and choosing the right chart, carry over from one to the other. Our <a href="/blog/power-bi-for-beginners">Power BI for beginners guide</a> covers the Microsoft side.</p>
<h3>Do I need coding skills to use Tableau?</h3>
<p>No. Most work is drag and drop. Calculated fields use a formula language that feels familiar if you know Excel functions such as IF, SUM and DATEDIFF.</p>
<h3>Can I practise Tableau without company data?</h3>
<p>Yes. Use the Superstore sample or a dummy dataset you create yourself. If you use Tableau Public, remember that workbooks saved there are visible to anyone, so never publish real company or customer data.</p>
`
  },
  {
    slug: 'power-automate-for-beginners-first-flow',
    title: 'Power Automate for beginners: build your first cloud flow',
    cat: 'Automation & Google',
    course: 'MS PowerAutomate',
    date: '2026-12-24',
    read: 6,
    excerpt: 'Learn Microsoft Power Automate step by step: flow types, triggers and actions, and a Forms to Excel to email flow you can build in your first session.',
    body: `
<p>Every morning someone copies new form responses into an Excel sheet, then emails the team that a request has arrived. It takes ten minutes, it is easy to forget, and it is exactly the kind of work a computer should be doing.</p>
<p>Microsoft Power Automate lets you build that kind of automation without writing code. In this beginner's guide you will learn how flows work, which type to choose, and how to build a complete flow that saves Microsoft Forms responses to Excel and sends an email.</p>

<h2>What Power Automate is</h2>
<p>Power Automate is Microsoft's workflow automation service and part of the Power Platform, alongside Power BI and Power Apps. You build <b>flows</b>: a chain of steps that runs on its own when something happens. Flows talk to other services through <b>connectors</b>, including Outlook, Excel, SharePoint, Teams, OneDrive and Microsoft Forms.</p>
<p>If your organisation uses Microsoft 365, you can usually sign in at make.powerautomate.com with your work account. What you can use depends on your organisation's licences and IT policies, so check with your IT team if a connector is not available to you.</p>

<h2>Triggers, actions and the three cloud flow types</h2>
<p>Every flow has one <b>trigger</b>, the event that starts it, followed by one or more <b>actions</b>, the steps it performs. Information from earlier steps, such as a sender's email address or a form answer, is available in later steps as <b>dynamic content</b>.</p>
<ul>
<li><b>Automated cloud flow</b>: starts when an event happens, such as a new email, a new form response or a new file in a folder.</li>
<li><b>Instant cloud flow</b>: starts when someone presses a button, for example in the Power Automate mobile app or on a selected item in SharePoint.</li>
<li><b>Scheduled cloud flow</b>: runs at set times, such as every weekday at 9 am.</li>
</ul>
<p>There are also <b>desktop flows</b>, built in Power Automate for desktop, which automate clicks and typing in Windows applications. Beginners usually start with cloud flows.</p>

<h2>Build your first flow: Forms to Excel to email</h2>
<p>The example: staff raise IT requests through a Microsoft Form. You want every response saved to an Excel log and an email sent to the IT inbox.</p>
<h3>Step 1: prepare the Excel file</h3>
<p>Create a workbook in OneDrive for Business or SharePoint with columns such as Submitted On, Name, Department and Issue. Select the headings and press Ctrl+T to format the range as a <b>table</b>. Power Automate's Excel actions work with tables, not plain ranges, so do not skip this step.</p>
<h3>Step 2: create the flow and choose the trigger</h3>
<p>In Power Automate, choose Create &gt; Automated cloud flow, give the flow a clear name, and pick the Microsoft Forms trigger <b>When a new response is submitted</b>. Then select your form.</p>
<h3>Step 3: get the response details</h3>
<p>The trigger only tells the flow that a response has arrived. Add the Microsoft Forms action <b>Get response details</b>, select the same form, and for Response Id choose the matching dynamic content from the trigger.</p>
<h3>Step 4: add a row to Excel</h3>
<p>Add the Excel Online (Business) action <b>Add a row into a table</b>. Choose the location, document library, file and table. Power Automate shows one box per column; fill each with dynamic content from Get response details, such as Submission time, and the Name and Issue answers.</p>
<h3>Step 5: send the email</h3>
<p>Add the Office 365 Outlook action <b>Send an email (V2)</b>. Enter the IT inbox address, a subject such as "New IT request from" followed by the Name answer, and include the issue details in the body.</p>
<h3>Step 6: save and test</h3>
<p>Save the flow, choose Test, and submit a test response to the form. Check that the row appears in Excel and the email arrives. The flow's run history lists every run, with a green tick or a red mark on each step, so you can see exactly what happened.</p>

<h2>Approval flows: a common next step</h2>
<p>Many office processes need a yes or no from a manager: leave requests, purchase requests and expense claims. The Approvals connector handles this. A typical design looks like this:</p>
<ol>
<li>Trigger: a new form response or a new item in a SharePoint list.</li>
<li>Action: <b>Start and wait for an approval</b>, assigned to the manager. The manager can approve or reject from email, Microsoft Teams or the Power Automate app.</li>
<li>Condition: if the outcome is Approve, update the record and email the requester; otherwise send a rejection email that includes the manager's comments.</li>
</ol>
<p>This replaces long email chains with a clear, recorded decision for every request.</p>

<h2>Tips and common mistakes</h2>
<ul>
<li><b>Name your steps.</b> Rename actions such as "Send an email (V2)" to "Email IT team" so long flows stay easy to read.</li>
<li><b>Data not in a table.</b> If an Excel action cannot see your columns, the data is probably not formatted as a table.</li>
<li><b>Moved files and personal accounts.</b> Flows use the connections and file paths you chose. If a file is renamed or moved, or the flow owner leaves the company, the flow can fail. Keep business files in shared team locations.</li>
<li><b>Test unusual cases.</b> Try blank answers, very long text and unusual dates before you rely on a flow.</li>
<li><b>Read the run history.</b> When a run fails, open it and look at the failed step; the error message usually tells you what is wrong.</li>
</ul>

<h2>Learn Power Automate with MARS</h2>
<p>The MARS <a href="/course/ms-powerautomate">MS Power Automate course</a> runs for 2 months (20 to 24 hours), online or in the classroom in Kolkata. It covers automated, scheduled and instant (button) flows; templates and building flows from scratch; reading and writing Excel data; Outlook email triggers and notifications; Microsoft Forms to Excel with PDF and email; approval workflows; and running, troubleshooting and managing flows.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to know coding to use Power Automate?</h3>
<p>No. Flows are built by choosing triggers and actions and filling in boxes. Simple expressions, such as formatDateTime for formatting a date, help later on, but you can build useful flows without them.</p>
<h3>Should I use Power Automate or Excel VBA macros?</h3>
<p>If the task lives entirely inside one Excel file on your computer, a macro may be simpler; our <a href="/blog/excel-vba-macros-for-beginners">Excel VBA macros guide</a> shows how to start. Power Automate suits work that moves between apps, people and the cloud, such as forms, emails, approvals and shared files.</p>
<h3>Is Power Automate only for IT teams?</h3>
<p>No. It is designed for business users. People in HR, accounts, admin, sales support and operations use it to automate routine tasks in the Microsoft 365 apps they already use every day.</p>
`
  },
  {
    slug: 'excel-for-hr-attendance-leave-tracker',
    title: 'Excel for HR: build an attendance and leave tracker step by step',
    cat: 'Data & Analytics',
    course: 'Advanced Excel for HR Professionals',
    date: '2026-12-24',
    read: 5,
    excerpt: 'Build an Excel attendance and leave tracker for HR: monthly grid, drop-down codes, COUNTIF totals, NETWORKDAYS.INTL working days and leave balances.',
    body: `
<p>At month end, many HR teams juggle separate attendance sheets for each department, count absences by hand and maintain leave balances that nobody fully trusts. Payroll waits for HR, and every mistake becomes a salary query.</p>
<p>A well-built Excel tracker fixes most of this. In this guide you will build a monthly attendance grid with drop-down codes, count present days and leave automatically, calculate working days correctly and keep a running leave balance. Everything here works in Excel 2010 or later.</p>

<h2>Plan the layout before you type</h2>
<p>Good HR workbooks keep data and calculations separate. Start with three sheets:</p>
<ul>
<li><b>Employees</b>: one row per employee with Employee ID, Name, Department, Date of Joining and Opening Leave Balance.</li>
<li><b>Attendance</b>: one row per employee and one column for each day of the month.</li>
<li><b>Holidays</b>: a simple list of the company's holiday dates for the year, starting in A2.</li>
</ul>
<p>Always identify people by Employee ID, not by name. Two employees can share a name, and names get spelt in different ways; IDs do not change. To bring the name and department into other sheets by ID, use a lookup; our article on <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a> explains both functions.</p>

<h2>Build the monthly attendance grid</h2>
<h3>Date headers that update themselves</h3>
<p>On the Attendance sheet, type Employee ID in A2 and Name in B2. In C2, enter the first date of the month, for example 1-Jan-2027. In D2 enter this formula and copy it across to AG2:</p>
<pre><code>=IF(C2="","",IF(MONTH(C2+1)=MONTH($C$2),C2+1,""))</code></pre>
<p>The dates stop automatically at the end of the month, so the same sheet works for months with 28, 30 or 31 days. Give row 2 the custom number format <code>dd</code>, and show the weekday above each date in row 1 with <code>=IF(C2="","",TEXT(C2,"ddd"))</code>, copied across.</p>
<h3>Drop-down attendance codes</h3>
<p>Agree on a short list of codes, for example P (present), A (absent), L (leave), H (holiday), WO (weekly off) and HD (half day). Employee data starts in row 3, so for a team of 250 select C3:AG252, go to Data &gt; Data Validation, choose List and type <code>P,A,L,H,WO,HD</code> in the Source box. Now nobody can type "Present" or "AB" by mistake, and every formula below can rely on clean codes.</p>
<h3>Highlight absences</h3>
<p>With the grid selected, choose Home &gt; Conditional Formatting &gt; Highlight Cells Rules &gt; Equal To, type A and pick a red fill. Add a second rule for L with a different colour. Patterns such as repeated Monday absences become visible at a glance.</p>

<h2>Count attendance with COUNTIF</h2>
<p>Add summary columns to the right of the grid, starting in AH. For the employee in row 3:</p>
<pre><code>AH  Present days:   =COUNTIF(C3:AG3,"P")+0.5*COUNTIF(C3:AG3,"HD")
AI  Absent days:    =COUNTIF(C3:AG3,"A")
AJ  Leave taken:    =COUNTIF(C3:AG3,"L")
AK  Holidays/offs:  =COUNTIF(C3:AG3,"H")+COUNTIF(C3:AG3,"WO")
AL  Paid days:      =AH3+AJ3+AK3
AM  Check:          =IF(COUNTA(C3:AG3)=COUNT($C$2:$AG$2),"OK","Incomplete")</code></pre>
<p>Copy the row down for every employee. These formulas treat a half day as half present and approved leave as paid. If your policy is different, for example if you track leave without pay, give it its own code such as LWP and leave it out of paid days.</p>
<p>The Check column is a simple safety net. It compares the number of filled cells with the number of days in the month and shows "Incomplete" if any day has been left blank, before the sheet goes to payroll.</p>

<h2>Working days with NETWORKDAYS.INTL</h2>
<p>Many payroll and leave rules depend on working days, not calendar days. NETWORKDAYS.INTL counts working days between two dates, skipping weekends and a list of holidays:</p>
<pre><code>=NETWORKDAYS.INTL(C2, EOMONTH(C2,0), 11, Holidays!A2:A30)</code></pre>
<p>Here C2 is the first day of the month and EOMONTH(C2,0) is the last. The third argument sets the weekend: 1 means Saturday and Sunday, and 11 means Sunday only, which suits a six-day working week. If your office closes on some Saturdays only, such as the second and fourth, keep code 11 and add those Saturdays to the holiday list. Giving the holiday range a name with Formulas &gt; Define Name makes the formula easier to read.</p>

<h2>Keep a running leave balance</h2>
<p>Create a Leave sheet with one row per employee and these columns:</p>
<ul>
<li><b>A</b>: Employee ID</li>
<li><b>B</b>: Opening balance, brought from the Employees sheet with a lookup</li>
<li><b>C</b>: Leave credited so far this year, as per your leave policy</li>
<li><b>D</b>: Leave taken this year</li>
<li><b>E</b>: Balance, with the formula <code>=B2+C2-D2</code></li>
</ul>
<p>If you keep one attendance sheet per month, named Jan, Feb and so on, column D can add up the Leave taken column from each month by Employee ID:</p>
<pre><code>=SUMIF(Jan!$A:$A,A2,Jan!$AJ:$AJ)+SUMIF(Feb!$A:$A,A2,Feb!$AJ:$AJ)</code></pre>
<p>Extend it as each new month is added. SUMIF returns 0 when an employee has no row in a month, for example a new joiner, so the formula does not break. Finally, add a conditional formatting rule that turns the Balance cell red when it is less than 0, so negative balances are caught before leave is approved.</p>
<h3>Protect your formulas</h3>
<p>Select the cells people should fill in, open Format Cells &gt; Protection and untick Locked. Then use Review &gt; Protect Sheet. Users can still mark attendance, but they cannot overwrite the formulas by accident.</p>

<h2>Learn Excel for HR with MARS</h2>
<p>The MARS <a href="/course/advanced-excel-for-hr-professionals">Advanced Excel for HR Professionals course</a> is built around this kind of work. Over 16 sessions of 1.5 hours (24 hours across 3 months), online or in the classroom in Kolkata, you work on data for a 250-employee company: an employee master database with validation and protection; text, date, logical and lookup formulas; dynamic arrays for HR reports; attendance and leave trackers; payroll support covering salary structure, PF, ESI, PT, payslips and final settlement; recruitment, appraisal, headcount and attrition analysis; interactive HR dashboards; and automating monthly HR work with Power Query and macros.</p>

<h2>Frequently asked questions</h2>
<h3>Do HR teams still need Excel if the company has HR software?</h3>
<p>Yes. HR software handles day-to-day records, but HR teams still use Excel to check exports, reconcile attendance with payroll, build custom reports and analyse trends that the software does not show. Smaller organisations often run attendance and leave entirely in Excel.</p>
<h3>Which Excel functions should an HR professional learn first?</h3>
<p>Start with COUNTIF, COUNTIFS and SUMIFS for counting and totals; IF for rules; XLOOKUP or VLOOKUP to bring data together; and date functions such as EOMONTH, NETWORKDAYS.INTL and DATEDIF, which calculates completed years of service with <code>=DATEDIF(D2,TODAY(),"Y")</code>. Pivot tables come next, for headcount and attrition summaries.</p>
<h3>How can I keep employee data safe in Excel?</h3>
<p>Encrypt the workbook with File &gt; Info &gt; Protect Workbook &gt; Encrypt with Password, share it only with the people who need it, and avoid emailing the full employee master. Keep sensitive details, such as bank information, in a separate, restricted file.</p>
`
  },
  {
    slug: 'looker-studio-google-sheets-dashboard',
    title: 'Looker Studio with Google Sheets: build a live sales dashboard',
    cat: 'Automation & Google',
    course: 'Google sheets With Looker Studio',
    date: '2026-12-24',
    read: 5,
    excerpt: 'Build a live Looker Studio dashboard from Google Sheets step by step: prepare the data, connect it, add scorecards, charts and filters, then share it safely.',
    body: `
<p>Your sales data lives in Google Sheets and changes every day, but the weekly report is still a screenshot pasted into an email. By the time people read it, it is already out of date.</p>
<p>Looker Studio, Google's dashboard tool, solves this by connecting directly to your sheet. In this guide you will prepare your data, connect it, build a one-page dashboard with scorecards, a trend chart, a table and filters, and share it so everyone sees the latest numbers.</p>

<h2>Prepare your Google Sheet first</h2>
<p>Most dashboard problems start in the sheet. Before you connect anything, check that your data follows these rules:</p>
<ul>
<li>One header row in row 1, with short, unique column names such as Date, Region, Product, Units and Sales.</li>
<li>One row per record, for example one row per order, with no blank rows, subtotal rows or merged cells.</li>
<li>Each column holds one type of value: real dates in the Date column and plain numbers in Sales, with no text such as "NA" mixed in.</li>
<li>Raw data stays on its own tab. If you need cleaned or summarised data, build it on another tab with formulas and connect that tab instead.</li>
</ul>
<p>Our <a href="/blog/google-sheets-query-function-guide">Google Sheets QUERY function guide</a> shows how to build a clean summary tab like this with a single formula.</p>

<h2>Connect the sheet to Looker Studio</h2>
<ol>
<li>Go to lookerstudio.google.com and sign in with a Google account that can open the sheet.</li>
<li>Click Create &gt; Report. Looker Studio asks you to add data.</li>
<li>Choose the <b>Google Sheets</b> connector, then pick your spreadsheet and the worksheet tab. Keep "Use first row as headers" ticked.</li>
<li>Click Add, and confirm Add to report if asked. The data source is now attached to the report.</li>
</ol>
<p>Open Resource &gt; Manage added data sources and click Edit to check each field. Looker Studio shows <b>dimensions</b>, the things you group by such as Region, in green, and <b>metrics</b>, the numbers you total such as Sales, in blue. Make sure Date has a date type and Sales has a number or currency type with Sum as its aggregation.</p>

<h2>Build the dashboard step by step</h2>
<h3>Scorecards for headline numbers</h3>
<p>Choose Add a chart &gt; Scorecard and set its metric to Sales. Add two more scorecards, for Units and for Record Count (a ready-made metric that counts rows). Place them across the top of the page so the headline numbers are seen first.</p>
<h3>A trend over time</h3>
<p>Add a Time series chart with Date as the dimension and Sales as the metric. In the chart's setup panel, change the Date dimension's granularity to Year Month, so you see one point per month rather than a jagged daily line.</p>
<h3>A breakdown and a detail table</h3>
<p>Add a Bar chart with Region as the dimension and Sales as the metric, sorted by Sales in descending order. Below it, add a Table with Product as the dimension and Units and Sales as metrics. In the table's Style tab, you can show a metric column as bars or as a heatmap to make it easier to scan.</p>
<h3>Add a calculated field</h3>
<p>For the average selling price per unit, click Add a field in the data source and enter:</p>
<pre><code>SUM(Sales) / SUM(Units)</code></pre>
<p>Set its type to Currency or Number and use it in a scorecard or the table. Like any ratio, total first and divide second, so the result stays correct at every level of the report.</p>

<h2>Add filters and controls</h2>
<ul>
<li><b>Date range control</b>: Add a control &gt; Date range control. Viewers can choose a preset such as last 30 days or any custom period, and the charts update.</li>
<li><b>Drop-down list</b>: Add a control &gt; Drop-down list, with Region as the control field. Viewers can pick one or more regions.</li>
<li><b>Cross-filtering</b>: in a chart's setup panel, turn on cross-filtering under chart interactions. Clicking a bar, such as one region, then filters the other charts on the page.</li>
</ul>
<p>A control filters every chart on the page that uses the same data source. To limit a control to some charts only, select the control and those charts together and group them with Arrange &gt; Group.</p>

<h2>Share it and keep it up to date</h2>
<p>Click Share to invite people as viewers or editors, or to create a link, in the same way as a Google Doc. By default, a report built on Google Sheets shows data using the owner's credentials, so viewers can see the dashboard without having access to the sheet itself. Check this before sharing sensitive data; the data source's credentials setting lets you switch to viewer's credentials, so each person needs their own access to the sheet.</p>
<p>To send the report automatically, open the arrow next to Share and choose Schedule delivery, for example every Monday morning, to a list of recipients.</p>
<p>New rows added to the sheet flow into the dashboard by themselves. Looker Studio keeps a short-lived copy of the data so that reports load quickly, so very recent changes can take a few minutes to appear. In view mode, the Refresh data option in the More options menu fetches the latest data straight away.</p>

<h2>Learn Google Sheets and Looker Studio with MARS</h2>
<p>The MARS <a href="/course/google-sheets-with-looker-studio">Google Sheets with Looker Studio course</a> takes you from Google Sheets basics to live, shareable dashboards in 3.5 months (30 to 40 hours), online or in the classroom in Kolkata. It covers advanced functions such as QUERY, FILTER and XLOOKUP; pivot tables, charts and KPI reports; data cleaning and validation; connecting Sheets to Looker Studio; interactive dashboards with filters and controls; and sharing and scheduling dashboard reports.</p>

<h2>Frequently asked questions</h2>
<h3>Is Looker Studio the same as Google Data Studio?</h3>
<p>Yes. Google renamed Data Studio to Looker Studio in 2022. Reports made in Data Studio carried over, and the way you build reports is the same.</p>
<h3>Should I use Looker Studio or Power BI?</h3>
<p>Looker Studio is a natural fit when your data lives in Google Sheets and other Google services, and it runs entirely in the browser. Power BI suits organisations built around Microsoft 365 and offers deeper data modelling. Our <a href="/blog/power-bi-for-beginners">Power BI for beginners guide</a> explains that side.</p>
<h3>Can viewers change my data or my report?</h3>
<p>No. Viewers can use the filters and controls you add, but they cannot edit the report or the underlying sheet unless you give them edit access.</p>
`
  },
  {
    slug: 'python-pandas-for-beginners-clean-analyse',
    title: 'Python Pandas for beginners: clean and analyse a sales file',
    cat: 'AI & Programming',
    course: 'Python with AI',
    date: '2026-12-24',
    read: 6,
    excerpt: 'Learn Python Pandas step by step: load a CSV, clean text and numbers, remove duplicates, build totals and pivot tables, and export results to Excel.',
    body: `
<p>You have a sales export with a few thousand rows, extra spaces in the region names, amounts stored as text and the same order entered twice. Fixing it by hand in a spreadsheet takes an afternoon, and next month you have to do it all again.</p>
<p>Python Pandas solves exactly this problem. In this beginner's guide you will learn what Pandas is, how to set it up, and how to load, clean, analyse and export a small sales dataset step by step. Every snippet is short enough to type yourself, and the worked example shows what each step actually changes.</p>

<h2>What Python Pandas is and why analysts use it</h2>
<p>Pandas is a free, open-source Python library for working with tables of data. Its main object is the <b>DataFrame</b>: rows and named columns, much like a worksheet. A single column is called a <b>Series</b>.</p>
<p>Excel users usually find the ideas familiar. Filtering, sorting, removing duplicates, SUMIFS-style totals and pivot tables all have a Pandas equivalent. The difference is that every step is written as code, so you can re-run the whole process on next month's file in seconds and see exactly what was done to the data.</p>
<p>Pandas is also the starting point for most data work in Python. Charting libraries such as Matplotlib and Seaborn, and machine learning libraries such as Scikit-learn, all accept DataFrames. If you are curious where that leads, read our <a href="/blog/machine-learning-for-beginners-guide">machine learning guide for beginners</a>.</p>

<h2>Setting up Pandas</h2>
<p>You need Python and two packages: Pandas itself, and openpyxl, which Pandas uses to write Excel files. On your own computer, install them from the command prompt:</p>
<pre><code>pip install pandas openpyxl</code></pre>
<p>Beginners often work in a Jupyter notebook, where you run code one cell at a time and see the result straight away. Google Colab, a free browser-based notebook, already has Pandas installed, so you can start there without installing anything.</p>
<p>Every script then begins with the same line. The short name <i>pd</i> is a convention you will see everywhere:</p>
<pre><code>import pandas as pd</code></pre>

<h2>A worked example: cleaning a small sales file</h2>
<p>Imagine a file called <i>sales.csv</i> with five rows. It is tiny on purpose, so you can follow every change:</p>
<pre><code>Date,Region,Product,Amount
01/12/2026,East,Pen,1200
01/12/2026, east ,Pen,1200
02/12/2026,West,Notebook,800
03/12/2026,North,Pen,abc
03/12/2026,West,Pen,500</code></pre>
<p>Row 2 is really a duplicate of row 1, but the extra spaces and lower-case letters hide it. Row 4 has text where a number should be. Real files have the same problems, only thousands of times over.</p>

<h3>Step 1: Load and inspect the data</h3>
<pre><code>df = pd.read_csv("sales.csv")
print(df.shape)        # (rows, columns)
print(df.head())       # first five rows
df.info()              # column names, data types, non-empty counts</code></pre>
<p>Always look before you change anything. Here <i>info()</i> shows that Amount is stored as text (shown as <i>object</i> or <i>str</i>, depending on your Pandas version), not as numbers, because of the "abc" value. That single clue explains why a total would fail.</p>

<h3>Step 2: Clean the text and the numbers</h3>
<pre><code>df["Region"] = df["Region"].str.strip().str.title()
df["Amount"] = pd.to_numeric(df["Amount"], errors="coerce")
df["Date"] = pd.to_datetime(df["Date"], dayfirst=True)
print(df.isna().sum())  # count of missing values per column</code></pre>
<p><i>str.strip()</i> removes the spaces around " east " and <i>str.title()</i> turns it into "East". <i>to_numeric</i> with <i>errors="coerce"</i> converts valid amounts to numbers and turns "abc" into a missing value (NaN) instead of stopping with an error. <i>dayfirst=True</i> tells Pandas the dates are written day first, as they usually are in India, so 02/12/2026 means 2 December.</p>

<h3>Step 3: Remove bad rows and duplicates</h3>
<pre><code>df = df.dropna(subset=["Amount"])
df = df.drop_duplicates()
print(df)</code></pre>
<p>The row with the missing amount is dropped, and now that both East rows match exactly, the duplicate goes too. Three clean rows remain: East 1200, West 800 and West 500.</p>
<p>Notice the order. If you ran <i>drop_duplicates()</i> before cleaning the Region text, the two East rows would still look different and both would stay.</p>

<h2>Analysing the data</h2>
<h3>Totals by group</h3>
<pre><code>region_total = df.groupby("Region")["Amount"].sum().sort_values(ascending=False)
print(region_total)</code></pre>
<p>This is the Pandas version of a SUMIFS for every region at once. On our example it returns West 1300 and East 1200, highest first.</p>

<h3>Filtering rows</h3>
<pre><code>pen_sales = df[df["Product"] == "Pen"]
big_orders = df[df["Amount"] &gt;= 1000]</code></pre>
<p>The condition inside the square brackets works like an AutoFilter: only rows where it is true are kept.</p>

<h3>Monthly totals and pivot tables</h3>
<pre><code>df["Month"] = df["Date"].dt.to_period("M")
monthly = df.groupby("Month")["Amount"].sum()

pivot = df.pivot_table(index="Region", columns="Product",
                       values="Amount", aggfunc="sum", fill_value=0)</code></pre>
<p><i>pivot_table</i> builds the same layout as an Excel pivot table, with regions as rows and products as columns. <i>fill_value=0</i> shows 0 instead of a blank where a region sold none of a product.</p>

<h2>Exporting the results</h2>
<pre><code>with pd.ExcelWriter("sales_summary.xlsx") as writer:
    df.to_excel(writer, sheet_name="Clean data", index=False)
    region_total.to_excel(writer, sheet_name="By region")
    pivot.to_excel(writer, sheet_name="Pivot")</code></pre>
<p>This writes one Excel file with three sheets, ready to share with colleagues who do not use Python. Next month, change the file name in <i>read_csv</i> and run the same script again. If the data arrives as many separate files, our guide on how to <a href="/blog/combine-multiple-excel-files-python">combine multiple Excel files into one</a> shows how to join them first.</p>

<h2>Common beginner mistakes to avoid</h2>
<ul>
<li><b>Forgetting to assign the result.</b> Most Pandas methods return a new DataFrame. <i>df.drop_duplicates()</i> on its own changes nothing; write <i>df = df.drop_duplicates()</i>.</li>
<li><b>Skipping the inspection step.</b> Run <i>info()</i> and <i>isna().sum()</i> before calculating, or text values and blanks will surprise you later.</li>
<li><b>Misreading dates.</b> Check a few converted dates by eye, especially when the day is 12 or less and could be read as a month.</li>
<li><b>Cleaning in the wrong order.</b> Standardise text before removing duplicates or grouping.</li>
<li><b>Editing the original file.</b> Keep the raw export untouched and save cleaned results under a new name.</li>
</ul>

<h2>Writing Pandas code faster with AI</h2>
<p>AI assistants such as ChatGPT, Gemini and Claude are good at suggesting Pandas code from a plain-English request, for example "group this DataFrame by region and month and sum Amount". They save time, especially when you cannot remember a method name.</p>
<p>They can also be wrong in quiet ways: a column name that does not exist in your file, or a step that drops more rows than you expected. Run AI-written code on a small sample first, compare row counts before and after each step, and make sure you can explain every line. Our article on <a href="/blog/how-to-use-ai-for-daily-office-work">using AI for daily office work</a> covers the same habits for other tasks.</p>

<h2>Learning Python with AI at MARS</h2>
<p>The MARS <a href="/course/python-with-ai">Python with AI</a> course takes you from programming basics to data analysis. It covers statistics and probability for analytics; Python variables, loops and functions; lists, tuples, dictionaries and sets; files, dates and error handling; NumPy and Pandas for data cleaning and analysis; Matplotlib and Seaborn visualisation; and AI-assisted coding and automation.</p>
<p>The course runs for 3 months (26 hours) and is available online or in the classroom in Kolkata. You can compare it with our other programs on the <a href="/courses">courses page</a>.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to know programming before learning Pandas?</h3>
<p>You need basic Python first: variables, lists, functions and how to run a script or notebook cell. Many learners pick up these basics and Pandas together, starting with simple tasks like loading and filtering a file.</p>
<h3>Is Pandas better than Excel?</h3>
<p>They suit different jobs. Excel is quick for small, one-off work and for sharing with colleagues. Pandas is stronger for large files, repeated monthly cleaning and steps you want to automate. Many analysts use both, cleaning in Pandas and sharing results in Excel.</p>
<h3>What should I learn after Pandas?</h3>
<p>A natural next step is visualisation with Matplotlib or Seaborn, so you can chart what you have analysed. After that, statistics and machine learning with Scikit-learn build directly on the DataFrame skills you have practised here.</p>
` },
  {
    slug: 'ms-office-gen-ai-check-ai-output',
    title: 'MS Office with Gen AI: how to check AI output before you use it',
    cat: 'Office & Productivity',
    course: 'MS Office with Gen AI',
    date: '2026-12-23',
    read: 6,
    excerpt: 'Using MS Office with Gen AI? Learn a simple routine to check AI formulas in Excel, drafts in Word and slides in PowerPoint, with a worked example.',
    body: `
<p>Gen AI tools can now write an Excel formula, draft a Word report or outline a PowerPoint deck in seconds. The problem is that they can be confidently wrong: a formula that works in the first row and breaks in the tenth, a report with a figure nobody supplied, a slide that says something your data does not.</p>
<p>Using MS Office with Gen AI well is less about clever prompts and more about knowing how to check what comes back. This guide gives you a simple checking routine for Excel, Word and PowerPoint, a worked example of a formula that looks right but is not, and a short checklist you can keep next to your desk.</p>

<h2>Why AI output needs checking</h2>
<p>Gen AI tools such as ChatGPT, Gemini and Copilot predict a likely answer from your prompt. They do not see your whole workbook the way you do, they do not know your company's rules, and they may fill gaps with something that merely sounds plausible.</p>
<p>So the person using them stays responsible for the result. Treat every AI answer like work from a fast, keen new colleague: you would read it before sending it to your manager.</p>
<p>This is why Office skills still matter: without them, you cannot tell whether the AI got it right.</p>

<h2>Checking AI formulas in Excel</h2>
<p>Excel is where AI mistakes are easiest to miss, because a wrong number looks exactly like a right one. Run through these steps first.</p>
<h3>Step 1: Ask for an explanation, not just the formula</h3>
<p>Ask the AI to explain what each part of the formula does. If the explanation does not match what you wanted, the formula probably does not either.</p>
<h3>Step 2: Test on a small sample you can work out by hand</h3>
<p>Pick three to five rows and calculate the answer yourself, or select the cells and read the Sum shown in Excel's status bar. If the formula and your own answer disagree, stop and find out why.</p>
<h3>Step 3: Check the ranges and references</h3>
<p>Click into the formula and look at the coloured range borders Excel draws on the sheet. Make sure the ranges cover all your data and not the header row or a blank total row.</p>
<h3>Step 4: Check that the function exists in your version</h3>
<p>AI tools often suggest newer functions such as XLOOKUP or FILTER. These work in Microsoft 365 and Excel 2021, but not in Excel 2016 or 2019. If colleagues use older versions, ask for an alternative. Our guide to <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a> explains the difference.</p>

<h2>A worked example: the formula that breaks when copied</h2>
<p>Say you have sales by region in cells B2:C6 and you want each region's share of the total in column D.</p>
<pre><code>     B        C       D
1  Region   Amount   Share
2  East     1200
3  West      800
4  North     900
5  South     500
6  Central   300</code></pre>
<p>You ask an AI tool for a share formula and it gives you:</p>
<pre><code>=C2/SUM(C2:C6)</code></pre>
<p>In D2 this is correct: 1200 divided by 3700. But when you copy it down to D3, Excel adjusts both references and you get <code>=C3/SUM(C3:C7)</code>. The total now leaves out East and includes an empty cell, so every share below the first row is too high.</p>
<p>The fix is to lock the total range with absolute references:</p>
<pre><code>=C2/SUM($C$2:$C$6)</code></pre>
<p>The quick check that catches this: add up column D. Shares must total 100 percent. With the first formula they add up to far more; with the corrected one, exactly 100 percent.</p>

<h2>Checking AI drafts in Word</h2>
<p>For documents, the risk is not usually spelling. It is content that is invented, out of date or wrong for your situation.</p>
<ul>
<li><b>Check every fact, name, date and number</b> against your own source. If you did not give the AI a figure, it should not appear in the draft.</li>
<li><b>Check the context.</b> AI may assume another country's rules, currency or date format. In India, make sure dates, amounts and terms match how your organisation writes them.</li>
<li><b>Read it aloud once.</b> Cut wordy, repetitive phrases and make sure the tone suits the reader.</li>
<li><b>Apply your own formatting.</b> Paste as plain text, then use your Word styles for headings and body text so the document stays consistent and the navigation pane works.</li>
<li><b>Run the Word checks</b> under the Review tab, including spelling and grammar (F7), before you send anything.</li>
</ul>
<p>The same applies to resumes written with AI help: every skill and achievement listed must be true, and you must be able to talk about it in an interview.</p>

<h2>Checking AI content in PowerPoint</h2>
<p>AI can draft a slide outline or speaker notes quickly. Before you present, check three things.</p>
<ol>
<li><b>Numbers match the source.</b> Every figure on a slide should match the Excel file or report it came from. Charts should be built from your real data, not from numbers the AI suggested.</li>
<li><b>The story is yours.</b> Make sure the main message of each slide is a conclusion you agree with and can defend when someone asks a question.</li>
<li><b>The design is consistent.</b> Move AI-generated text into your slide master layouts, keep fonts and colours consistent, and keep each slide to one clear idea.</li>
</ol>

<h2>Data safety: what not to paste into an AI tool</h2>
<p>Checking the output is only half the job. Be careful about what you put in. Do not paste customer details, employee data, passwords, unreleased financial results or anything confidential into a public AI tool unless your company has approved that tool for that data. When in doubt, use sample values or describe the structure of your data instead. Our article on <a href="/blog/how-to-use-ai-for-daily-office-work">using AI for daily office work</a> covers this in more detail.</p>

<h2>A one-minute checklist for AI output</h2>
<ul>
<li>Do I understand what this formula, paragraph or slide is saying?</li>
<li>Have I tested the formula on rows I can check by hand?</li>
<li>Are all ranges, references and functions right for my file and version?</li>
<li>Does every fact and number come from a source I trust?</li>
<li>Does the formatting follow my styles, templates and slide masters?</li>
<li>Did I keep confidential data out of the prompt?</li>
</ul>

<h2>Learning MS Office with Gen AI at MARS</h2>
<p>The <a href="/course/ms-office-with-gen-ai">MS Office with Gen AI</a> course at MARS Training &amp; Solution is a 6-month program (67.5 hours) that builds the Office skills first and then adds AI on top. It covers Excel from basic to advanced, including formulas, lookups, Pivot Tables and MIS reports; PowerPoint with slide masters, SmartArt, charts and animations; and Word with styles, tables, long documents and mail merge.</p>
<p>The Gen AI part then shows how to write Excel formulas in plain English, use AI for analysis and VBA macros, create presentations, images and voice-overs, and produce error-free documents and professional resumes in Word. Office sessions are 1.5 hours and Gen AI sessions are 2 hours, with a final 2-hour doubt-clearing session. You can join online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to learn Excel if AI can write formulas for me?</h3>
<p>Yes. AI can save you typing, but you still need to know whether a formula is right, how references behave when copied and which functions your version supports. Without that knowledge you cannot check the result.</p>
<h3>Which AI tool should I use with MS Office?</h3>
<p>Use the tool your organisation has approved. ChatGPT, Gemini and Copilot can all help with formulas, drafts and outlines. The checking routine in this article works the same way whichever tool you use.</p>
<h3>How do I know if an AI formula is wrong?</h3>
<p>Test it on a few rows you can calculate by hand, check that the ranges cover the right cells, and look for a simple sanity check, such as percentages adding up to 100 or a total matching the status bar Sum.</p>
`,
  },
  {
    slug: 'body-language-tips-for-job-interviews',
    title: 'Body language in job interviews: a practical guide for freshers',
    cat: 'Career Skills',
    course: 'Career Communication & Interview Skills Program',
    date: '2026-12-22',
    read: 6,
    excerpt: 'Body language tips for job interviews: posture, eye contact, handshake, hands and video calls, plus a simple practice plan to look calm and confident.',
    body: `
<p>You have prepared your answers, checked the company website and ironed your shirt. Then you walk into the interview room, and your hands start fidgeting, your eyes drop to the table and your voice speeds up. The interviewer hears your words, but they also notice everything else.</p>
<p>Body language will not get you a job on its own, but poor body language can hide good answers. This guide covers what interviewers notice, how to handle each stage of an interview, what changes in a video interview, the habits to avoid, and a simple plan to practise at home.</p>

<h2>Why body language matters in an interview</h2>
<p>An interview is a short meeting with a stranger who has to decide whether they can trust you with work. Within that time, the interviewer is judging not only what you know but how you are likely to behave with colleagues, managers and customers.</p>
<p>Your posture, face and gestures send signals about confidence, interest and honesty. When those signals match your words, your answers sound more believable. When they do not match, for example saying "I am very excited about this role" while slumping in the chair, the interviewer tends to believe the body rather than the words.</p>

<h2>Before the interview starts</h2>
<p>The interview begins the moment you arrive, not when the first question is asked. Receptionists, security staff and people in the lift may all be part of the impression you leave.</p>
<ul>
<li><b>Arrive a little early</b> so you are not rushing or out of breath when you are called in.</li>
<li><b>Sit upright in the waiting area</b> and keep your phone away. Scrolling with your head down is the posture you want to avoid later.</li>
<li><b>Greet everyone politely</b>, including the person at the front desk.</li>
<li><b>Keep your hands free.</b> Hold your file or folder in your left hand so your right hand is ready for a handshake or a namaste.</li>
</ul>

<h2>During the interview: posture, eyes, face and hands</h2>
<h3>1. Entering and greeting</h3>
<p>Knock or wait to be invited in, walk in at a normal pace and greet the panel with a smile. If the interviewer offers a hand, give a firm (not crushing) handshake for a second or two. If they greet you with a namaste or a nod instead, simply return the same greeting. Wait until you are asked to sit, or until the interviewer sits, and say "thank you".</p>
<h3>2. Sitting posture</h3>
<p>Sit with your back against or close to the back of the chair, shoulders relaxed and both feet on the floor. Lean forward very slightly when the interviewer is speaking; it shows interest. Avoid sitting on the edge of the chair, which looks nervous, or leaning far back, which looks too casual.</p>
<h3>3. Eye contact</h3>
<p>Look at the interviewer while they talk and for most of the time while you answer. You do not need to stare. It is normal to glance away briefly while you think, then return. With a panel, look mainly at the person who asked the question, but turn to include the others as you finish your answer.</p>
<h3>4. Facial expression</h3>
<p>A relaxed face with an occasional natural smile works better than a fixed grin. Interview body language is a skill, not a personality trait, and even a naturally quiet person can learn it. Nod gently to show you are following a question. When a question is difficult, take a breath and pause for a moment rather than frowning or looking up at the ceiling for a long time.</p>
<h3>5. Hands and gestures</h3>
<p>Rest your hands loosely on your lap or on the table. Open, calm gestures while you explain something are fine and make you look engaged. Keep them at chest level and below, and avoid pointing at the interviewer.</p>
<h3>6. Voice</h3>
<p>Your voice is part of your body language. Speak a little slower than you do with friends, finish your sentences clearly instead of letting them fade, and pause briefly between points. A steady pace sounds more confident than a fast one.</p>

<h2>Video interviews: what changes</h2>
<p>Many first-round interviews now happen on Google Meet, Microsoft Teams or Zoom. The same principles apply, but the camera changes a few details.</p>
<ul>
<li><b>Camera at eye level.</b> Place your laptop on a few books so the camera is level with your eyes, not looking up at your chin.</li>
<li><b>Look at the camera when you speak.</b> Looking at the interviewer's face on screen feels natural, but to them it looks as if you are looking down. Look at the camera for key points, such as your introduction and closing.</li>
<li><b>Frame yourself from mid-chest up</b>, so your hands are visible when you gesture.</li>
<li><b>Light in front of you</b>, not behind you. A window behind you turns your face into a shadow.</li>
<li><b>Plain, tidy background</b> and notifications switched off, so you are not glancing at pop-ups.</li>
<li><b>Nod a little more</b> than you would in person. Small reactions are harder to see on video, and silent nodding shows you are listening without interrupting.</li>
</ul>
<p>Do a test call with a friend the day before. Ask them honestly where your eyes seem to be looking and whether your voice is clear.</p>

<h2>Common body language mistakes to avoid</h2>
<ul>
<li>Crossing your arms tightly for long periods, which can look defensive.</li>
<li>Shaking your leg, tapping or clicking a pen, or playing with a ring or hair.</li>
<li>Touching your face, nose or neck repeatedly while answering.</li>
<li>Looking only at the most senior person on a panel and ignoring the others.</li>
<li>Copying "power poses" you have seen online so obviously that you look stiff and unnatural.</li>
</ul>

<h2>A simple practice plan</h2>
<p>You can improve noticeably with a few short practice sessions in the week before your interview.</p>
<ol>
<li><b>Record yourself.</b> Use your phone to video yourself answering three common questions, such as the ones in our guide to <a href="/blog/tell-me-about-yourself-interview-answer">answering "Tell me about yourself"</a>.</li>
<li><b>Watch it once with the sound off.</b> This shows your posture, eyes and hands without the distraction of your words. Note one thing to improve.</li>
<li><b>Watch it once with the sound on.</b> Check your pace, filler words like "basically" and "actually", and whether you finish sentences clearly.</li>
<li><b>Repeat with one change.</b> Record again, focusing only on that one change.</li>
<li><b>Do a mock interview with a person.</b> A friend, family member or trainer can ask unexpected questions, which is closer to the real thing.</li>
</ol>
<p>The same skills help in group rounds too; see our <a href="/blog/group-discussion-tips-gd-round">group discussion tips</a> for how to stay composed while others are talking.</p>

<h2>Learn it with guided practice at MARS</h2>
<p>The <a href="/course/career-communication-interview-skills-program">Career Communication &amp; Interview Skills Program</a> at MARS Training &amp; Solution is a 3-month programme (36 to 40 hours) that builds spoken English, confidence and interview skills for the workplace. It covers grammar, vocabulary and fluency, pronunciation and listening, self-introduction and personal branding, interview questions with mock interviews, group discussions and presentations, and body language, grooming and etiquette. You can join online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Can good body language make up for weak answers?</h3>
<p>No. Interviewers still need to hear relevant skills and clear examples. Good body language helps your answers come across well; it does not replace preparation.</p>
<h3>What should I do if I get very nervous?</h3>
<p>Some nervousness is normal and interviewers expect it. Breathe slowly before you go in, sit in a stable posture and keep your hands resting. If you lose your thought, it is fine to say "Let me think for a moment" and pause.</p>
<h3>Is a handshake still expected in Indian interviews?</h3>
<p>It depends on the company and the interviewer. Let the interviewer lead: if they offer a hand, shake it; if they greet you with a namaste or a nod, respond the same way. Being polite and attentive matters more than the exact greeting.</p>
`
  },
  {
    slug: 'dynamics-365-business-central-beginners-guide',
    title: 'Dynamics 365 Business Central for beginners: a practical guide',
    cat: 'ERP & Accounting',
    course: 'Microsoft Dynamics 365 Business Central',
    date: '2026-12-21',
    read: 6,
    excerpt: 'Dynamics 365 Business Central for beginners: Role Centers, posting groups, sales and purchase flows, a worked example and common mistakes.',
    body: `<p>Many growing companies reach a point where spreadsheets and a basic accounting package are no longer enough. Sales, purchase, stock and accounts sit in different places, month-end takes days, and nobody is sure which numbers are final. That is usually when the word "ERP" comes up, and for many small and mid-size businesses the shortlist includes Microsoft Dynamics 365 Business Central.</p>
<p>This beginner's guide explains what Dynamics 365 Business Central is, the core ideas you need before you open it, how a sale actually turns into accounting entries, and the mistakes new users make most often.</p>

<h2>What is Dynamics 365 Business Central?</h2>
<p>Business Central is Microsoft's ERP (enterprise resource planning) application for small and mid-size companies. It grew out of Microsoft Dynamics NAV, which many people still know by its older name, Navision. Today it is mainly used as a cloud service, and it can also be installed on a company's own servers.</p>
<p>One system covers the main areas of a business:</p>
<ul>
<li><b>Finance:</b> chart of accounts, journals, receivables, payables, bank reconciliation and financial reports</li>
<li><b>Sales:</b> quotes, orders, shipments, invoices, returns and credit memos</li>
<li><b>Purchase:</b> quotes, orders, receipts, vendor invoices and returns</li>
<li><b>Inventory:</b> items, locations, transfers and costing</li>
</ul>
<p>Because every department works in the same database, a sales invoice posted by the sales team immediately updates the customer balance, the stock and the general ledger. There is no separate "export to accounts" step.</p>

<h2>Five ideas to understand before you start</h2>
<h3>1. Role Centers</h3>
<p>When you sign in, Business Central opens a Role Center: a home page designed for your job, such as an accountant, a sales order processor or a business manager. It shows the lists, tiles and actions that role uses most.</p>
<h3>2. The "Tell Me" search</h3>
<p>You do not need to memorise menus. The search icon (Tell Me, also opened with <b>Alt+Q</b>) finds pages, reports and actions by name. Type "chart of accounts" or "sales orders" and open it directly.</p>
<h3>3. Cards, lists and documents</h3>
<p>Master data such as a customer, vendor or item is stored on a <i>card</i>. Many cards together appear as a <i>list</i>. Transactions such as a sales order or purchase invoice are <i>documents</i>, with a header (who, when) and lines (what, how many, at what price).</p>
<h3>4. Posting</h3>
<p>Nothing affects the books until you <b>post</b>. Posting turns a document or journal into permanent ledger entries: G/L entries, customer or vendor ledger entries and item ledger entries. Posted entries cannot simply be edited or deleted; mistakes are corrected with a credit memo, a reversal or a correcting entry.</p>
<h3>5. Dimensions</h3>
<p>Dimensions are tags such as Department, Branch or Project that you attach to transactions. Instead of creating separate G/L accounts for every department, you keep one "Travel expenses" account and analyse it by the Department dimension. Two of them can be set as global dimensions, which makes them available for filtering on ledger entries throughout the system.</p>

<h2>Posting groups: how a sale finds the right accounts</h2>
<p>Posting groups confuse beginners more than anything else. Users never type G/L account numbers on a sales invoice. Instead, the customer card and the item card each carry posting groups, and setup tables translate those groups into accounts.</p>
<p>A simplified example. A company sells 10 units of an item to a domestic customer at 500 each. Each unit cost 300.</p>
<ul>
<li>The <b>customer card</b> has Gen. Bus. Posting Group = DOMESTIC and Customer Posting Group = DOMESTIC.</li>
<li>The <b>item card</b> has Gen. Prod. Posting Group = RETAIL and Inventory Posting Group = RESALE.</li>
</ul>
<p>When the invoice is posted, Business Central looks up:</p>
<ol>
<li><b>General Posting Setup</b> for the pair DOMESTIC + RETAIL, which gives the Sales Account and the COGS Account.</li>
<li><b>Customer Posting Groups</b> for DOMESTIC, which gives the Receivables Account.</li>
<li><b>Inventory Posting Setup</b> for RESALE at that location, which gives the Inventory Account.</li>
</ol>
<p>Ignoring tax for the moment, the result looks like this:</p>
<pre><code>Account               Debit    Credit
Receivables           5,000
Sales                          5,000
Cost of goods sold    3,000
Inventory                      3,000</code></pre>
<p>The cost lines reach the general ledger straight away if Automatic Cost Posting is switched on in Inventory Setup; otherwise they are posted later with the Post Inventory Cost to G/L batch job. In an Indian company, GST would add tax lines, which the India localisation calculates from the GST setup on the customer, item and company.</p>

<h2>The everyday document flows</h2>
<h3>Quote-to-cash (sales)</h3>
<ol>
<li>Create a <b>Sales Quote</b> and send it to the customer.</li>
<li>Convert it into a <b>Sales Order</b> when the customer confirms.</li>
<li>Post the order as <b>Ship</b>, <b>Invoice</b>, or <b>Ship and Invoice</b>. This creates a posted shipment and a posted sales invoice.</li>
<li>Record the payment in the <b>Cash Receipt Journal</b> and apply it to the open invoice.</li>
</ol>
<h3>Purchase-to-pay</h3>
<ol>
<li>Create a <b>Purchase Order</b> for the vendor.</li>
<li>Post it as <b>Receive</b> when goods arrive and <b>Invoice</b> when the vendor bill comes in (or both together).</li>
<li>Pay through the <b>Payment Journal</b>, applying the payment to the vendor's open entries.</li>
</ol>
<p>Returns follow the same pattern with Sales Return Orders and Purchase Return Orders, which end in credit memos. If you have worked in other accounting software, compare this with how <a href="/blog/tallyprime-for-beginners-company-ledgers-vouchers">vouchers work in TallyPrime</a>: Tally records the voucher directly, while an ERP like Business Central moves through linked documents before the accounting entry is made.</p>

<h2>Common beginner mistakes (and a quick checklist)</h2>
<ul>
<li><b>Missing posting group combinations.</b> A new item group without a matching line in General Posting Setup stops posting with an error. Add the combination; do not change the item to a "wrong but working" group.</li>
<li><b>Editing instead of correcting.</b> Posted entries are final. Learn credit memos, reversals and the Correct or Cancel actions on posted invoices.</li>
<li><b>Ignoring dimensions at the start.</b> Adding dimensions after a year of transactions leaves old data without them. Decide on them during setup.</li>
<li><b>Choosing the costing method casually.</b> FIFO, Average, Standard and the other methods give different stock values. Changing an item's costing method after it has transactions is restricted, so decide it on the item card before the first one.</li>
<li><b>Not applying payments.</b> A receipt posted without applying it to an invoice leaves both "open", and the ageing report looks wrong.</li>
</ul>
<p>Before posting any document, ask: Is the customer or vendor right? Are the dates and posting date right? Are the dimensions filled in? Does the preview of the posting (Preview Posting) show the accounts you expect?</p>

<h2>Learning Business Central with MARS</h2>
<p>MARS Training &amp; Solution offers a <a href="/course/microsoft-dynamics-365-business-central">Microsoft Dynamics 365 Business Central</a> course at beginner to intermediate level. It runs for about 3 months (36 hours) as live online classes, in 24 sessions of 1.5 hours, with practice on a demo company.</p>
<p>It covers company setup, posting groups and dimensions, journals and bank reconciliation, GST, TDS and TCS with the India localisation, quote-to-cash and purchase-to-pay, inventory and costing, reporting with Excel, Power BI and Copilot, and year-end closing, ending with a complete business-cycle project. If you are comparing ERP options, our article on <a href="/blog/sap-fico-s4hana-changes-from-ecc">SAP FICO in S/4HANA</a> shows how a larger ERP approaches finance.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need an accounting background to learn Business Central?</h3>
<p>It helps but is not essential. If you understand debit and credit, receivables, payables and stock, you can follow the posting logic; otherwise, learn basic accounting alongside the software.</p>
<h3>Is Business Central the same as Dynamics NAV?</h3>
<p>Business Central is the successor to Dynamics NAV and keeps many of its ideas, such as posting groups, journals and ledger entries. The interface, the cloud delivery and many features are newer, so NAV experience transfers well but is not identical.</p>
<h3>Who uses Business Central skills at work?</h3>
<p>Accountants and finance executives, sales and purchase coordinators, inventory staff, MIS and reporting roles, and ERP functional consultants who implement and support the system for client companies.</p>`
  },
  {
    slug: 'google-apps-script-for-beginners',
    title: 'Google Apps Script for beginners: automate your Google Sheets',
    cat: 'Automation & Google',
    course: 'Google Sheets with App script (AUTOMATION)',
    date: '2026-12-20',
    read: 7,
    excerpt: 'Learn Google Apps Script from scratch: open the editor, add an automatic timestamp, send a daily email summary from Google Sheets and avoid beginner mistakes.',
    body: `<p>Many teams run their daily work on Google Sheets: leads, orders, attendance, follow-ups. But someone still has to type the date when a status changes, copy pending rows into an email every morning and remind people when a task is overdue. These small manual jobs take time and are easy to forget.</p>
<p>Google Apps Script lets you hand those jobs to the sheet itself. In this beginner's guide you will learn what Apps Script is, how to open the editor, and how to build two practical automations step by step: an automatic timestamp and a daily email summary. We finish with the mistakes beginners make most often.</p>

<h2>What is Google Apps Script?</h2>
<p>Google Apps Script is Google's built-in scripting platform for Google Workspace. It uses JavaScript, runs on Google's servers (not on your computer) and can work with Sheets, Docs, Gmail, Drive, Calendar and Forms. You only need a Google account to start; there is nothing to install.</p>
<p>Typical things people automate with Apps Script in Google Sheets:</p>
<ul>
<li>Adding a timestamp or an ID number when a row is filled in</li>
<li>Sending an email alert when a value changes, or a daily summary report</li>
<li>Adding a custom menu with buttons for repeated tasks</li>
<li>Moving or copying rows between sheets based on a status</li>
<li>Creating custom functions you can use in a cell, like any built-in formula</li>
</ul>
<p>If you have used Excel macros, the idea is similar. Our guide to <a href="/blog/excel-vba-macros-for-beginners">Excel VBA macros for beginners</a> covers the Microsoft side; Apps Script is the equivalent for Google Sheets.</p>

<h2>Open the Apps Script editor and run your first script</h2>
<p>A script that belongs to one spreadsheet is called a bound script. This is the easiest place to begin.</p>
<ol>
<li>Open your Google Sheet and click <b>Extensions</b> &gt; <b>Apps Script</b>. The editor opens in a new tab with a file called <code>Code.gs</code>.</li>
<li>Delete the sample code and paste a small function (see below).</li>
<li>Click the <b>Save</b> icon, choose the function name in the toolbar and click <b>Run</b>.</li>
<li>The first time, Google asks you to review and allow the permissions the script needs. Read them, then allow access with your own account.</li>
<li>Go back to the sheet to see the result. You can see messages from <code>Logger.log</code> in the execution log at the bottom of the editor.</li>
</ol>
<pre><code>function helloSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.getRange('A1').setValue('Hello from Apps Script');
  Logger.log('Done');
}</code></pre>
<p>Three objects appear in almost every Sheets script: the spreadsheet (<code>SpreadsheetApp.getActiveSpreadsheet()</code>), a sheet inside it (<code>getSheetByName('Leads')</code>) and a range of cells (<code>getRange('A1')</code>). Once you understand these three, most scripts become easy to read.</p>

<h2>Example 1: add a timestamp automatically when a status changes</h2>
<p>Imagine a sheet named <b>Leads</b> with these columns: A = ID, B = Name, C = Phone, D = Status, E = Last updated. You want column E to show the date and time whenever someone changes the status in column D.</p>
<p>Apps Script has a special function name, <code>onEdit</code>, that runs automatically every time a user edits the spreadsheet. It receives an event object (<code>e</code>) that tells you which cell was edited.</p>
<pre><code>function onEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== 'Leads') return;        // only this sheet
  if (e.range.getColumn() !== 4) return;           // only column D (Status)
  if (e.range.getRow() === 1) return;              // skip the header row
  sheet.getRange(e.range.getRow(), 5).setValue(new Date());   // column E
}</code></pre>
<h3>How it works</h3>
<ul>
<li>The three <code>if</code> lines stop the script early unless the edit is in the Status column of the Leads sheet, below the header.</li>
<li><code>e.range.getRow()</code> gives the edited row, so the timestamp goes into column E of that same row.</li>
<li><code>new Date()</code> is the current date and time. Format column E as date-time in Sheets to display it the way you like.</li>
</ul>
<p>Save the script, then change a status in the sheet. You do not need to click Run: a simple trigger like <code>onEdit</code> fires on its own. Note that it reacts to edits made by people, not to changes made by other scripts or formulas.</p>

<h2>Example 2: send a daily email of pending leads</h2>
<p>Now a manager wants an email every morning listing the leads that are still <i>Pending</i>. This needs two parts: a function that builds and sends the email, and a time-driven trigger that runs it daily.</p>
<pre><code>function sendPendingSummary() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Leads');
  const rows = sheet.getDataRange().getValues();   // all data as a 2D array
  const pending = [];
  for (let i = 1; i &lt; rows.length; i++) {         // i = 1 skips the header
    if (rows[i][3] === 'Pending') {                 // index 3 = column D
      pending.push(rows[i][0] + ' - ' + rows[i][1]);
    }
  }
  if (pending.length === 0) return;                 // nothing to send
  MailApp.sendEmail('manager@yourcompany.com',
    'Pending leads today: ' + pending.length,
    pending.join('\\n'));
}</code></pre>
<p>Note that <code>getValues()</code> returns rows and columns counted from 0, so column A is index 0 and column D is index 3. Reading the whole range once and looping through it in the script is much faster than reading cells one by one.</p>
<h3>Set the daily trigger</h3>
<ol>
<li>In the editor, click the <b>Triggers</b> icon (the clock) on the left.</li>
<li>Click <b>Add Trigger</b> and choose the function <code>sendPendingSummary</code>.</li>
<li>Select <b>Time-driven</b> as the event source, then <b>Day timer</b> and a time window, such as 9 am to 10 am.</li>
<li>Save and allow the permissions. The email now goes out every day in that window.</li>
</ol>
<p>Why not use <code>onEdit</code> for emails too? Simple triggers cannot use services that need your permission, such as sending mail. For that you use an installable trigger, created from the Triggers page as shown above.</p>

<h2>Bonus: add your own menu to the sheet</h2>
<p>A custom menu lets anyone in the team run a script with one click, without opening the editor. The special function <code>onOpen</code> runs when the spreadsheet is opened:</p>
<pre><code>function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('My Tools')
    .addItem('Send pending summary now', 'sendPendingSummary')
    .addToUi();
}</code></pre>
<p>Reload the sheet and a <b>My Tools</b> menu appears next to Help.</p>

<h2>Common mistakes beginners make</h2>
<ul>
<li><b>Wrong sheet name.</b> <code>getSheetByName('leads')</code> will not find a sheet called <i>Leads</i>. Names must match exactly.</li>
<li><b>Mixing up row numbers and array indexes.</b> <code>getRange</code> counts from 1; arrays from <code>getValues()</code> count from 0.</li>
<li><b>Clicking Run on <code>onEdit</code>.</b> Running it from the editor fails because there is no edit event. Test it by editing the sheet.</li>
<li><b>Reading or writing one cell at a time in a loop.</b> Use <code>getValues()</code> and <code>setValues()</code> on whole ranges instead.</li>
<li><b>Ignoring limits.</b> Google sets daily quotas, for example on emails sent and script run time. Keep automations focused and check the execution log when something stops.</li>
<li><b>Hard-coding everything.</b> Keep email addresses or sheet names in a Settings sheet so non-technical colleagues can change them safely.</li>
</ul>
<p>Apps Script works best on clean, well-structured data. If your sheet also needs reporting, the <a href="/blog/google-sheets-query-function-guide">Google Sheets QUERY function guide</a> pairs well with what you learned here.</p>

<h2>Learn Google Sheets automation with MARS</h2>
<p>The MARS <a href="/course/google-sheets-with-app-script-automation">Google Sheets with App Script (Automation)</a> course is a job-oriented program that takes you from Google Sheets basics to complete business automation. It covers advanced Sheets (QUERY, FILTER, XLOOKUP, IMPORTRANGE), Google Forms with validation and auto-saved responses, Apps Script automation such as auto IDs, email alerts and status tracking, a simple web app built with Apps Script, interactive dashboards in Looker Studio and AI-assisted SOPs and documentation. It ends with a final project: a complete business automation system.</p>
<p>The course runs for 4 months (45 to 50 hours) and is available online or in the classroom in Kolkata. You can see all options on the <a href="/courses">Courses page</a>.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to know JavaScript before learning Google Apps Script?</h3>
<p>No. Apps Script uses JavaScript, but you can start with a few basics: variables, if conditions and loops. Most beginners learn these alongside their first automations, because each script solves a real problem they can see in the sheet.</p>
<h3>Is Google Apps Script free to use?</h3>
<p>Yes, Apps Script is included with a Google account and with Google Workspace. Google applies daily usage quotas, which are higher for Workspace accounts, but small office automations usually stay well within them.</p>
<h3>What is the difference between Apps Script and Excel VBA?</h3>
<p>VBA runs inside desktop Microsoft Excel and other Office apps, while Apps Script runs in the cloud and works with Google Sheets, Gmail, Drive and other Google Workspace apps. The concepts (objects, ranges, loops, triggers) are similar, so learning one makes the other easier.</p>`
  },
  {
    slug: 'machine-learning-for-beginners-guide',
    title: 'Machine learning for beginners: how a model learns, step by step',
    cat: 'AI & Programming',
    course: 'Machine Learning (ML)',
    date: '2026-12-19',
    read: 6,
    excerpt: 'New to machine learning? Learn how a model learns from data, the main types of ML, a first Python example with scikit-learn and the mistakes beginners make.',
    body: `<p>Machine learning is everywhere in the news, but most explanations either stay vague ("computers that learn") or jump straight into heavy maths. If you are a student, a fresher or an analyst who works with Excel and wants to move further, it is hard to know what machine learning actually involves day to day.</p>
<p>This beginner's guide explains machine learning in plain language: what a model is, how it learns from data, the main types of problems it solves, and the step-by-step workflow used in real projects. You will also see a short Python example and the common mistakes that trip up beginners.</p>

<h2>What is machine learning, in simple terms?</h2>
<p>In normal programming, you write the rules. For example: "if the invoice is more than 30 days old, mark it overdue". In machine learning, you give the computer many past examples together with the right answers, and it works out the rules (the patterns) by itself.</p>
<p>The result of this learning is called a <b>model</b>. A model is simply a function that takes inputs, such as the area and age of a flat, and produces an output, such as an estimated price. Once trained, it can make predictions for new cases it has never seen.</p>
<p>A few terms you will meet on day one:</p>
<ul>
<li><b>Features</b>: the input columns used to make a prediction (area, number of bedrooms, age).</li>
<li><b>Target</b> or <b>label</b>: the value you want to predict (price).</li>
<li><b>Training</b>: the process of fitting the model to past data.</li>
<li><b>Prediction</b>: the model's answer for a new row of data.</li>
</ul>

<h2>The main types of machine learning</h2>
<h3>Supervised learning</h3>
<p>The data includes the correct answer for each example. The model learns the link between features and target. Supervised learning has two common forms:</p>
<ul>
<li><b>Regression</b> predicts a number: next month's sales, delivery time, the price of a used car.</li>
<li><b>Classification</b> predicts a category: will a customer leave or stay, is an email spam or not, is a loan application high or low risk.</li>
</ul>
<h3>Unsupervised learning</h3>
<p>There is no target column. The model looks for structure on its own. The best-known example is <b>clustering</b>, such as grouping customers by buying behaviour so that marketing can treat each group differently. Techniques like <b>PCA</b> (principal component analysis) reduce many columns to a few, which helps with visualising and simplifying data.</p>
<h3>Where deep learning fits</h3>
<p>Deep learning uses neural networks with many layers. It powers image recognition, speech-to-text and modern language tools. It builds on the same ideas, so it makes sense to learn classic machine learning first.</p>

<h2>The machine learning workflow, step by step</h2>
<p>Real projects follow a fairly standard sequence. Knowing it helps you see where each skill fits.</p>
<ol>
<li><b>Define the problem.</b> What exactly are you predicting, and how will the answer be used? "Predict which customers may not renew next month" is far better than "use AI on customer data".</li>
<li><b>Collect and understand the data.</b> This is exploratory data analysis (EDA): check column types, ranges, missing values and outliers, and draw a few charts.</li>
<li><b>Clean and prepare.</b> Fill or remove missing values, fix wrong entries, convert text categories into numbers, and create useful new columns. This is called feature engineering.</li>
<li><b>Split the data.</b> Keep part of the data aside as a <b>test set</b> that the model never sees during training.</li>
<li><b>Train a model.</b> Start with a simple algorithm, such as linear regression or logistic regression, as a baseline.</li>
<li><b>Evaluate.</b> Measure performance on the test set with a suitable metric.</li>
<li><b>Improve and tune.</b> Try better features, other algorithms (decision trees, random forests) and different settings, always checking against the test results.</li>
<li><b>Use the model.</b> Make predictions on new data and explain the results to the people who will act on them.</li>
</ol>
<p>Notice that only one step is "train a model". Most of the time goes into understanding and preparing data, which is why strong Excel, SQL and Pandas skills matter so much. Our <a href="/blog/data-analytics-for-beginners-roadmap">data analytics learning roadmap</a> covers those foundations.</p>

<h2>A first model in Python with scikit-learn</h2>
<p>Here is a small but complete regression example. Imagine a CSV file of flat sales with area, bedrooms, age and price. The code trains a linear regression model and measures how far its predictions are from the real prices.</p>
<pre><code>import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

df = pd.read_csv("flat_prices.csv")

X = df[["area_sqft", "bedrooms", "age_years"]]   # features
y = df["price"]                                  # target

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)

model = LinearRegression()
model.fit(X_train, y_train)

predictions = model.predict(X_test)
print("Average error:", mean_absolute_error(y_test, predictions))</code></pre>
<p>What each part does:</p>
<ul>
<li><code>train_test_split</code> keeps 20% of the rows aside for testing. <code>random_state=42</code> makes the split repeatable, so you get the same result each time you run it.</li>
<li><code>model.fit</code> is the learning step: the model finds the weights for area, bedrooms and age that best match the training prices.</li>
<li><code>model.predict</code> estimates prices for the test rows, which the model has not seen.</li>
<li><code>mean_absolute_error</code> gives the average size of the error, in the same unit as the price. Lower is better.</li>
</ul>
<p>For a classification problem, the pattern is almost identical: swap in a model such as <code>LogisticRegression</code> and a metric such as accuracy, precision or recall.</p>

<h2>Common mistakes beginners make</h2>
<ul>
<li><b>Testing on the training data.</b> A model can memorise the rows it trained on. Always judge it on data it has not seen.</li>
<li><b>Overfitting.</b> A very complex model may score brilliantly on training data and poorly on new data. If training and test scores are far apart, simplify the model or get more data.</li>
<li><b>Data leakage.</b> Including a column that would not be known at prediction time (for example, "cancellation date" when predicting cancellations) gives unrealistically good results.</li>
<li><b>Trusting accuracy alone.</b> If only 5 out of 100 customers leave, a model that always says "stays" is 95% accurate and completely useless. Look at precision and recall too.</li>
<li><b>Skipping the basics.</b> Jumping to deep learning before understanding statistics, cleaning and evaluation usually leads to confusion.</li>
</ul>

<h2>Learning machine learning at MARS</h2>
<p>The MARS <a href="/course/machine-learning-ml">Machine Learning (ML)</a> course teaches machine learning with Python, from the maths behind it to training, evaluating and using models. It covers statistics, probability and linear algebra for ML; EDA, feature engineering and handling missing values; NumPy, Pandas, Scikit-learn and Seaborn; supervised learning (regression and classification); unsupervised learning (clustering and PCA); model evaluation and tuning; and an introduction to deep learning, NLP and computer vision.</p>
<p>The course runs for 2.5 months (20 hours) and is available online or in the classroom in Kolkata. If you are new to Python, the <a href="/course/python-with-ai">Python with AI</a> course is a good place to start first.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to be good at maths to learn machine learning?</h3>
<p>You need comfort with basic statistics, probability and a little linear algebra, but you do not need to be a mathematician. Libraries such as scikit-learn handle the calculations; your job is to understand what the results mean and when a method is suitable.</p>
<h3>Should I learn Python before machine learning?</h3>
<p>Yes. You should be able to write simple Python, work with lists and dictionaries, and load and clean data with Pandas. With those basics in place, machine learning concepts are much easier to follow.</p>
<h3>Is machine learning the same as AI?</h3>
<p>Not exactly. Artificial intelligence is the broad field of making computers perform tasks that need human-like intelligence. Machine learning is one major approach within AI, and deep learning is a part of machine learning. Most of today's AI tools are built on machine learning.</p>`
  },
  {
    slug: 'ms-office-skills-checklist-for-jobs',
    title: 'MS Office skills for office jobs: checklist and self-test',
    cat: 'Office & Productivity',
    course: 'MS Office',
    date: '2026-12-18', updated: '2026-12-27',
    read: 7,
    excerpt: 'MS Office skills for office jobs: a checklist for Excel, Word and PowerPoint, skills by job type and a 30-minute self-test with Excel answers.',
    body: `
<p>Many office job adverts ask for "good knowledge of MS Office", but few say what that means. Is typing a letter enough? Do you need Pivot Tables? If you are a student, a fresher or returning to work, that vague line can be worrying.</p>
<p><b>Short answer:</b> for most office jobs, you should be able to total and look up data in Excel, format a report with styles in Word, and make clear, consistent slides in PowerPoint. This guide gives you a checklist for each one and a <b>30-minute self-test with answers</b>, so you can see what to practise first.</p>

<h2>Which MS Office skills does each job use?</h2>
<table><thead><tr><th>Type of work</th><th>Focus on first</th></tr></thead><tbody><tr><td>Office assistant, front office</td><td>Word letters, simple Excel lists, printing, email</td></tr><tr><td>Data entry, back office</td><td>Fast and accurate typing, sorting, filtering, data validation</td></tr><tr><td>Accounts</td><td>SUMIFS, lookups, Pivot Tables, checking totals</td></tr><tr><td>MIS and reporting</td><td>Lookups, Pivot Tables, charts, dashboards</td></tr><tr><td>HR and administration</td><td>Mail merge, Word tables, Excel trackers</td></tr><tr><td>Sales and marketing</td><td>PowerPoint, charts, Excel summaries</td></tr></tbody></table>
<p>These are common patterns, not fixed rules. The task list in the job advert is always the better guide.</p>

<h2>What "MS Office skills" means in a real office</h2>
<p>In most offices, Microsoft Office is used for three kinds of work: handling numbers and lists (Excel), writing documents and letters (Word), and presenting information to others (PowerPoint). Interviewers rarely ask you to recite features. Instead, they give you a small task, such as "total these sales by region" or "format this report", and watch how you do it.</p>
<p>So the goal is not to know every button. It is to finish common tasks correctly, quickly and neatly, without breaking the file for the next person who opens it.</p>

<h2>Excel skills checklist</h2>
<p>Excel is usually the skill that separates candidates, because so much office data lives in spreadsheets. Here is a sensible order to learn it in.</p>
<h3>Foundation</h3>
<ul>
<li>Move around quickly: <b>Ctrl + Arrow keys</b> to jump to the edge of data, <b>Ctrl + Home</b> to return to cell A1.</li>
<li>Understand relative and absolute references, and press <b>F4</b> while editing a formula to add the $ signs.</li>
<li>Use SUM, AVERAGE, MIN, MAX, COUNT and IF confidently.</li>
<li>Sort and filter a list, freeze the header row (View &gt; Freeze Panes) and set up a page to print properly.</li>
</ul>
<h3>Everyday analysis</h3>
<ul>
<li>Conditional totals with SUMIFS and COUNTIFS.</li>
<li>Lookups with VLOOKUP or INDEX-MATCH (and XLOOKUP if your version has it). Our article on <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a> explains when to use which.</li>
<li>Data validation drop-down lists (Data &gt; Data Validation) so others enter clean data.</li>
<li>Conditional formatting to highlight overdue dates, low stock or targets missed.</li>
<li>Pivot tables (Insert &gt; PivotTable) with slicers to summarise thousands of rows in seconds.</li>
</ul>
<h2>Word skills checklist</h2>
<p>Many people think they know Word because they can type in it. Professional Word use is really about structure, so that long documents stay consistent and easy to update.</p>
<ul>
<li><b>Styles:</b> apply Heading 1, Heading 2 and Normal from Home &gt; Styles instead of manually changing fonts. Change a style once and every heading updates.</li>
<li><b>Automatic table of contents:</b> once headings use styles, insert one from References &gt; Table of Contents and update it with a click.</li>
<li><b>Page breaks and sections:</b> press <b>Ctrl + Enter</b> for a new page instead of pressing Enter many times. Use section breaks when one part needs landscape pages or different headers.</li>
<li><b>Tables:</b> insert, merge cells, repeat the header row across pages, and keep tables aligned.</li>
<li><b>Templates:</b> save a letterhead or report format as a template so every document starts the same way.</li>
<li><b>Mail merge:</b> create personalised letters, certificates or labels from an Excel list using the Mailings tab. </li>
</ul>

<h2>PowerPoint skills checklist</h2>
<p>PowerPoint is less about decoration and more about making a message clear to a busy audience.</p>
<ul>
<li><b>Slide Master:</b> set fonts, colours and the company logo once in View &gt; Slide Master, so every slide matches.</li>
<li><b>Layouts and placeholders:</b> use the built-in layouts rather than random text boxes, so content lines up.</li>
<li><b>SmartArt:</b> turn a bullet list into a process or hierarchy diagram in a few clicks.</li>
<li><b>Charts:</b> insert charts linked to data, and keep one clear point per chart.</li>
<li><b>Animation and transitions:</b> use them sparingly to reveal points in order, not for effect.</li>
<li><b>Presenting:</b> <b>F5</b> starts the slide show from the beginning and <b>Shift + F5</b> from the current slide; use Presenter View to see your notes.</li>
</ul>
<p>A good rule for office presentations: one idea per slide, a headline that states the conclusion, and no more text than you would comfortably read aloud.</p>

<h2>Test yourself in 30 minutes</h2>
<h3>Excel: 15 minutes</h3>
<p>Type this table in cells A1 to D7. Then answer the five questions with formulas, not by counting.</p>
<table><thead><tr><th>Invoice</th><th>Region</th><th>Amount</th><th>Status</th></tr></thead><tbody><tr><td>101</td><td>East</td><td>500</td><td>Paid</td></tr><tr><td>102</td><td>West</td><td>300</td><td>Unpaid</td></tr><tr><td>103</td><td>East</td><td>200</td><td>Unpaid</td></tr><tr><td>104</td><td>East</td><td>100</td><td>Paid</td></tr><tr><td>105</td><td>West</td><td>400</td><td>Paid</td></tr><tr><td>106</td><td>North</td><td>700</td><td>Unpaid</td></tr></tbody></table>
<ol>
<li>What is the total amount?</li>
<li>How many invoices are unpaid?</li>
<li>What is the total of paid invoices in the East region?</li>
<li>What is the amount of invoice 105?</li>
<li>In column E, show "Follow up" for unpaid invoices of 300 or more.</li>
</ol>
<p>Try them before you read the answers:</p>
<pre><code>1. =SUM(C2:C7)                                    2200
2. =COUNTIF(D2:D7,"Unpaid")                       3
3. =SUMIFS(C2:C7,B2:B7,"East",D2:D7,"Paid")       600
4. =VLOOKUP(105,A2:D7,3,FALSE)                    400
5. =IF(AND(D2="Unpaid",C2>=300),"Follow up","")   invoices 102 and 106</code></pre>
<h3>Word: 10 minutes</h3>
<p>Paste any three pages of text. Add three headings with Heading 1, insert an automatic table of contents, add page numbers and start the last section on a new page with Ctrl + Enter.</p>
<h3>PowerPoint: 5 minutes</h3>
<p>Make two slides. Set the font once in the Slide Master, then use one slide for a chart and write its main point as the headline.</p>
<h3>What your result means</h3>
<ul>
<li><b>You finished everything without searching:</b> you are ready for most basic office tests. Practise Pivot Tables next.</li>
<li><b>You needed help with one or two tasks:</b> repeat those until they feel easy.</li>
<li><b>You were stuck early:</b> start with cell references, simple formulas and Word styles. If using the computer itself is new, begin with our <a href="/blog/basic-computer-skills-for-beginners">basic computer skills guide</a>.</li>
</ul>

<h2>Common mistakes that make Office work look unprofessional</h2>
<ol>
<li><b>Typing numbers as text in Excel</b>, so totals silently ignore them. Check that numbers align to the right by default.</li>
<li><b>Hard-coding values in formulas</b>, such as =C2*18%, instead of referring to a cell that holds the rate.</li>
<li><b>Merging cells in data tables</b>, which breaks sorting, filtering and pivot tables.</li>
<li><b>Formatting Word documents by hand</b> with spaces and repeated Enter keys instead of styles and page breaks.</li>
</ol>
<p>To see how the three programs work together on one job, follow our <a href="/blog/ms-office-workflow-monthly-report">monthly report workflow</a>.</p>

<h2>Learning these skills with MARS</h2>
<p>The <a href="/course/ms-office">MS Office course</a> at MARS Training &amp; Solution follows the same path as this checklist. It is a 57.5-hour program for professionals, run over 5 months in 1.5-hour sessions. You start with basic Excel (interface, cell references, formulas, sorting and filtering), move to advanced Excel with logical, date, text and lookup functions including VLOOKUP and INDEX-MATCH, data validation, conditional formatting, protection and auditing, and then pivot tables, slicers, charts and MIS reports. The course then covers PowerPoint (slide masters, SmartArt, charts, multimedia and animations) and Word (styles, tables, long documents, templates and mail merge), and ends with a 2-hour doubt-clearing session. You can join online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Which MS Office application should I learn first?</h3>
<p>For most office roles, start with Excel, because it is used daily for reports and data and is often tested in interviews. Word and PowerPoint are usually quicker to learn once you are comfortable with the Office ribbon and file handling.</p>
<h3>How do I show MS Office skills on my resume?</h3>
<p>Be specific rather than writing "MS Office". List what you can do, for example "Excel: SUMIFS, VLOOKUP, pivot tables, conditional formatting; Word: styles, mail merge; PowerPoint: slide masters, charts", and be ready to demonstrate any of them in a practical test.</p>
<h3>Are these skills the same in older versions of Office?</h3>
<p>Most of the checklist works in any recent version of Microsoft Office, because styles, pivot tables, SUMIFS, mail merge and the Slide Master have been around for many years. Newer functions such as XLOOKUP and dynamic array formulas need Microsoft 365 or a recent version of Excel.</p>
`
  },
  {
    slug: 'group-discussion-tips-gd-round',
    title: 'Group discussion tips: how to stand out in a GD round',
    cat: 'Career Skills',
    course: 'Career Communication & Interview Skills Program',
    date: '2026-12-17',
    read: 6,
    excerpt: 'Group discussion tips for placements and job interviews: what evaluators look for, how to enter and steer a GD, summarise well and avoid common mistakes.',
    body: `
<p>Many campus placements, management traineeships and entry-level corporate jobs include a group discussion round. You sit with a group of other candidates, someone announces a topic, and within a minute everyone is talking at once. Good candidates often get filtered out here, not because they lack ideas, but because they speak too late, too loudly or without structure.</p>
<p>This article explains what evaluators look for in a group discussion, how to use the first minute of preparation, practical phrases for entering and steering the conversation, and the mistakes that cost candidates the most. It ends with a simple practice plan you can start this week.</p>

<h2>What a group discussion round actually tests</h2>
<p>A group discussion (GD) is not a debate competition, and there is usually no winner on the topic itself. The panel is watching how you think and behave in a team, because that is close to how you will act in meetings once you are hired.</p>
<ul>
<li><b>Content:</b> do you add relevant points, examples and fresh angles, or repeat what others said?</li>
<li><b>Communication:</b> are you clear, audible and easy to follow in English?</li>
<li><b>Listening:</b> do you respond to what others actually say, or wait for your turn and deliver a prepared speech?</li>
<li><b>Leadership:</b> do you help the group move forward, for example by bringing it back to the topic or summarising?</li>
<li><b>Composure:</b> do you stay calm and polite when someone interrupts or disagrees with you?</li>
</ul>
<p>The format varies by employer. Many GDs run for around 10 to 20 minutes, and some panels ask one candidate to summarise at the end. Topics can be current affairs, business or abstract (for example, a single word such as "Red" or "Bridges").</p>

<h2>Use the first minute well</h2>
<p>Most GDs give you a minute or two to think after the topic is announced. Do not spend it worrying about who will speak first. Use it to jot down a quick structure on paper.</p>
<h3>A simple note-taking frame</h3>
<pre><code>Topic: "Work from home is here to stay"

Define:   What does "work from home" mean here? Full-time? Hybrid?
For:      Saves travel time | wider talent pool | lower office costs
Against:  Weaker team bonding | not possible for every role
          | home distractions and internet issues
Angles:   Employee view | company view | city/traffic view
Example:  A role that suits remote work vs one that cannot
Close:    Likely a hybrid future, depending on the job</code></pre>
<p>This frame gives you three or four points to contribute across the discussion, not just one opening line.</p>

<h2>Starting, entering and steering the discussion</h2>
<h3>Should you start the GD?</h3>
<p>Opening the discussion can earn you attention, but only if you start well. A good opening defines the topic, sets a direction or raises a fair question. If you have nothing clear to say yet, it is better to make a strong second or third contribution than a weak first one.</p>
<p>Example opening: "Before we take sides, it may help to agree on what we mean by work from home. Are we talking about full-time remote work or a hybrid model? The answer may be different for each."</p>
<h3>Phrases for entering politely</h3>
<p>Entering is the hardest part when several people are talking. Wait for a small pause, make brief eye contact with the group, and use a bridge that connects to the last speaker.</p>
<ul>
<li>"Building on what you just said…"</li>
<li>"I'd like to add a different angle to this…"</li>
<li>"I partly agree, but I think we're missing one point…"</li>
<li>"Can I give a practical example here?"</li>
</ul>
<h3>Disagreeing without arguing</h3>
<p>Disagree with the idea, never the person. Phrases such as "I see it a little differently" or "That's true for large companies, but small businesses may face a different situation" keep the tone professional while still making your point.</p>
<h3>Bringing the group back</h3>
<p>When the discussion drifts or turns into a shouting match, a calm intervention shows leadership: "We've covered the employee side well. Shall we look at what this means for the company?" You do not need to speak the most to be noticed. One well-timed redirect can count for more than five rushed points.</p>

<h2>How to summarise if you are asked</h2>
<p>If the panel asks for a summary, keep it neutral and short, around 30 to 60 seconds. A summary is not the place to add new arguments or to repeat only your own points.</p>
<ol>
<li>Restate the topic in one line.</li>
<li>Mention the main points made in favour.</li>
<li>Mention the main points made against.</li>
<li>Give the overall direction the group reached, or say that opinions were divided.</li>
</ol>
<p>Example: "We discussed whether work from home is here to stay. The group felt it saves travel time and widens the talent pool, but raised concerns about team bonding and roles that need physical presence. Overall, most of us saw a hybrid model as the likely future."</p>

<h2>Common mistakes that cost candidates</h2>
<ol>
<li><b>Staying silent.</b> If you do not speak, the panel cannot assess you. Aim to contribute several times, briefly.</li>
<li><b>Dominating.</b> Speaking constantly or cutting people off shows poor teamwork, not confidence.</li>
<li><b>Shouting to be heard.</b> Raise your clarity, not your volume. A firm, steady voice works better.</li>
<li><b>Inventing facts.</b> Quoting a figure you are unsure of is risky. A general point with a clear example is safer and still persuasive.</li>
<li><b>Ignoring quieter members.</b> Inviting someone in ("We haven't heard your view yet") is a simple, positive leadership signal.</li>
<li><b>Poor body language.</b> Avoid pointing fingers, crossing arms or looking only at the panel. Speak to the group.</li>
</ol>

<h2>A one-week practice plan</h2>
<p>Group discussion skill improves quickly with deliberate practice. If you have an interview or placement drive coming up, try this.</p>
<ul>
<li><b>Days 1 and 2:</b> Read the news for 15 minutes a day and note two topics. For each, write the note-taking frame above.</li>
<li><b>Day 3:</b> Record yourself speaking for one minute on a topic. Listen for filler words and unclear sentences.</li>
<li><b>Day 4:</b> Practise five bridging phrases aloud until they feel natural.</li>
<li><b>Days 5 and 6:</b> Hold a mock GD with three or four friends, online or in person, and take turns as the observer.</li>
<li><b>Day 7:</b> Practise a 45-second summary of one of your mock discussions.</li>
</ul>
<p>Group discussions often sit alongside a personal interview, so prepare both together. Our guide on <a href="/blog/tell-me-about-yourself-interview-answer">how to answer "Tell me about yourself"</a> covers the question that usually opens the interview round.</p>

<h2>Practise group discussions with MARS</h2>
<p>Reading tips helps, but confidence comes from speaking in front of others and getting honest feedback. The MARS <a href="/course/career-communication-interview-skills-program">Career Communication &amp; Interview Skills Program</a> includes group discussions and presentations alongside spoken English (grammar, vocabulary and fluency), pronunciation and listening skills, self-introduction and personal branding, interview questions with mock interviews, and body language, grooming and etiquette.</p>
<p>The program runs for 3 months (36 to 40 hours), and you can join online or in the classroom in Kolkata. You can also browse all our <a href="/courses">courses</a> to pair it with a technical skill.</p>

<h2>Frequently asked questions</h2>
<h3>How many times should I speak in a group discussion?</h3>
<p>There is no fixed number. It is better to make a few clear, relevant contributions spread across the discussion than to speak constantly. Quality, timing and how you respond to others matter more than the count.</p>
<h3>What if I don't know much about the GD topic?</h3>
<p>Listen carefully for the first minute, then add value by asking a useful question, giving a simple everyday example or summarising the points made so far. Never invent facts to sound informed.</p>
<h3>Is it a good idea to always start the group discussion?</h3>
<p>Only when you have a clear opening, such as defining the topic or setting a direction. A confused start can hurt you, while a strong later entry is noticed just as much.</p>
`,
  },
  {
    slug: 'tallyprime-for-beginners-company-ledgers-vouchers',
    title: 'TallyPrime for beginners: company, ledgers and first vouchers',
    cat: 'ERP & Accounting',
    course: 'Tally',
    date: '2026-12-16',
    read: 6,
    excerpt: 'TallyPrime for beginners: create a company, set up ledgers in the right groups and record your first vouchers, with a worked example to practise.',
    body: `<p>You have joined a small business as an accounts assistant, or you want to keep the books for your family shop, and everyone tells you to "learn Tally". You open the software and see a list of menus, groups and voucher types, and it is not obvious where to begin.</p>
<p>This <b>TallyPrime for beginners</b> guide walks you through the first steps in the right order: creating a company, setting up ledgers, recording your first vouchers and checking the reports. It ends with a small worked example you can practise on your own.</p>

<h2>What TallyPrime does (and why the order matters)</h2>
<p>TallyPrime is accounting and business management software from Tally Solutions, and the successor to Tally.ERP 9. It records every transaction as a voucher, posts it to ledgers, and builds reports such as the Day Book, Trial Balance, Profit &amp; Loss A/c and Balance Sheet automatically.</p>
<p>Because reports are built from ledgers, and ledgers belong to groups, the setup order matters. A ledger placed in the wrong group shows up in the wrong place in the Balance Sheet. Getting the basics right at the start saves hours of correction later.</p>

<h2>Step 1: Create the company</h2>
<p>Everything in TallyPrime lives inside a company. Use <b>Alt+K</b> (Company) and choose <b>Create</b>, then fill in:</p>
<ul>
<li><b>Name and mailing name</b>: the legal name of the business.</li>
<li><b>Address, state and country</b>: the state matters later for GST.</li>
<li><b>Financial year beginning from</b>: in India this is usually 1 April.</li>
<li><b>Books beginning from</b>: the date you start entering transactions.</li>
</ul>
<p>Save with <b>Ctrl+A</b>. If the business is registered under GST, press <b>F11</b> (Company Features) and enable GST, then enter the GSTIN and registration details. For your first practice company, you can leave GST off and add it once you are comfortable. When you are ready, follow our guide to <a href="/blog/gst-in-tally-prime-setup-sales-entry">GST in Tally Prime</a>.</p>

<h2>Step 2: Understand groups and create ledgers</h2>
<p>A <b>ledger</b> is an account: a customer, a supplier, a bank account, an expense. Every ledger must sit under a <b>group</b>, and TallyPrime comes with ready-made groups. Two ledgers, Cash and Profit &amp; Loss A/c, are created for you.</p>
<p>Create new ledgers from <b>Gateway of Tally &gt; Create &gt; Ledger</b>, or press <b>Alt+G</b> (Go To) and type "Create Ledger". The list below shows where common ledgers belong:</p>
<ul>
<li><b>Owner's capital</b> → Capital Account</li>
<li><b>Bank account</b> → Bank Accounts</li>
<li><b>Customers</b> → Sundry Debtors</li>
<li><b>Suppliers</b> → Sundry Creditors</li>
<li><b>Purchase of goods</b> → Purchase Accounts</li>
<li><b>Sale of goods</b> → Sales Accounts</li>
<li><b>Rent, electricity, office expenses</b> → Indirect Expenses</li>
<li><b>GST ledgers (CGST, SGST, IGST)</b> → Duties &amp; Taxes</li>
</ul>
<p>The most common beginner mistake is putting a customer under Sundry Creditors or an expense under Direct Expenses when it belongs under Indirect Expenses. Ask yourself one question: "Is this something we own, owe, earn or spend?"</p>

<h2>Step 3: Record your first vouchers</h2>
<p>Open <b>Gateway of Tally &gt; Vouchers</b>. Each voucher type has a function key, which makes data entry fast once you know them:</p>
<ul>
<li><b>F4 Contra</b>: cash to bank, bank to cash, or between bank accounts.</li>
<li><b>F5 Payment</b>: money going out (rent, salary, paying a supplier).</li>
<li><b>F6 Receipt</b>: money coming in (capital, payment from a customer).</li>
<li><b>F7 Journal</b>: adjustments with no cash or bank movement.</li>
<li><b>F8 Sales</b> and <b>F9 Purchase</b>: buying and selling goods or services.</li>
</ul>
<p>If you need a ledger that does not exist yet while entering a voucher, press <b>Alt+C</b> to create it without leaving the screen. Save each voucher with <b>Ctrl+A</b>.</p>

<h2>A worked example you can practise</h2>
<p>Create a practice company called "Practice Stationers" and enter these six transactions. GST is left out to keep the logic clear.</p>
<ol>
<li>The owner brings ₹50,000 cash into the business. <b>Receipt (F6)</b>: Cash Dr, Capital Cr.</li>
<li>₹40,000 of that cash is deposited in the bank. <b>Contra (F4)</b>: Bank Dr, Cash Cr.</li>
<li>Goods worth ₹20,000 are bought on credit from XYZ Suppliers. <b>Purchase (F9)</b>: Purchase Dr, XYZ Suppliers Cr.</li>
<li>Goods worth ₹15,000 are sold on credit to ABC Retail. <b>Sales (F8)</b>: ABC Retail Dr, Sales Cr.</li>
<li>Rent of ₹5,000 is paid from the bank. <b>Payment (F5)</b>: Rent Dr, Bank Cr.</li>
<li>ABC Retail pays ₹10,000 into the bank. <b>Receipt (F6)</b>: Bank Dr, ABC Retail Cr.</li>
</ol>
<p>Now open the <b>Trial Balance</b>. If every entry is correct, you should see:</p>
<pre><code>Ledger              Debit (₹)   Credit (₹)
Cash                  10,000
Bank                  45,000
Capital                            50,000
Purchase              20,000
XYZ Suppliers                      20,000
Sales                              15,000
ABC Retail             5,000
Rent                   5,000
Total                 85,000       85,000</code></pre>
<p>Both totals match, so the books balance. If they do not, open the <b>Day Book</b>, find the entry with the wrong amount or ledger, and correct it. Finally, look at the Profit &amp; Loss A/c and Balance Sheet to see how the same entries appear there.</p>

<h2>Common mistakes to avoid</h2>
<ul>
<li><b>Wrong voucher type</b>: using Payment for a cash deposit into the bank instead of Contra.</li>
<li><b>Wrong group</b>: a ledger in the wrong group gives a wrong Balance Sheet even when the Trial Balance matches.</li>
<li><b>Wrong dates</b>: entering vouchers before the "books beginning from" date, or in the wrong financial year.</li>
<li><b>Duplicate ledgers</b>: "ABC Retail" and "ABC Retails" become two separate customers. Search before you create.</li>
<li><b>No backups</b>: take regular backups of your company data, especially before year-end work.</li>
</ul>

<h2>Learning TallyPrime with MARS</h2>
<p>The <a href="/course/tally">Tally course at MARS Training &amp; Solution</a> covers accounting and GST in TallyPrime step by step: company creation, ledgers and groups, accounting vouchers for sales, purchase, payment and receipt, inventory with stock items, godowns and units, GST setup, invoices and GST reports, bank reconciliation, payroll basics, and financial reports such as the Balance Sheet, P&amp;L and MIS reports. It runs for 2 months (20–24 hours), online or in the classroom in Kolkata.</p>
<p>If you later want to work with larger ERP systems, our article on <a href="/blog/sap-fico-s4hana-changes-from-ecc">SAP FICO in S/4HANA</a> gives a feel for how finance works in SAP.</p>

<h2>Frequently asked questions</h2>
<h3>Is TallyPrime the same as Tally.ERP 9?</h3>
<p>TallyPrime is the newer product from Tally Solutions that replaced Tally.ERP 9. The accounting concepts, groups and voucher types are familiar, but the interface and navigation are different, with features such as Go To (Alt+G) for quick access.</p>
<h3>Do I need to know accounting before learning Tally?</h3>
<p>It helps to understand debit and credit, but you do not need a commerce degree. A good course teaches the accounting logic behind each voucher alongside the software, as in the worked example above.</p>
<h3>Can TallyPrime help with GST returns?</h3>
<p>Yes. Once GST is enabled and your ledgers and invoices are set up correctly, TallyPrime generates GST reports such as GSTR-1 and GSTR-3B from your vouchers, which makes return preparation much easier.</p>`
  },
  {
    slug: 'google-sheets-query-function-guide',
    title: 'Google Sheets QUERY function: a practical guide with examples',
    cat: 'Automation & Google',
    course: 'Google Sheet',
    date: '2026-12-15',
    read: 6,
    excerpt: 'Learn the Google Sheets QUERY function step by step: select, where, group by, order by and label, with ready-to-use formulas for everyday reports.',
    body: `<p>Your sales sheet has hundreds of rows, and every week someone asks for the same thing: totals by region, only last month's orders, the top five products. Filtering, copying and pasting into a new tab takes time, and the copy is out of date the moment new data arrives.</p>
<p>The <b>Google Sheets QUERY function</b> solves this with one formula. It lets you pick columns, filter rows, group, sort and total your data, and the result updates on its own. This guide explains how QUERY works, walks through the clauses you will use most, and gives you ready-to-use formulas for everyday reports.</p>

<h2>What the QUERY function does</h2>
<p>QUERY reads a range of data and returns a new table based on an instruction you write in a simple, SQL-like language. If you have ever written a SQL statement, it will feel familiar. If you have not, do not worry: the language is short and readable.</p>
<p>The syntax has three parts:</p>
<pre><code>=QUERY(data, query, [headers])</code></pre>
<ul>
<li><b>data</b>: the range to read, for example <code>A1:E200</code> or a whole sheet range such as <code>Sales!A:E</code>.</li>
<li><b>query</b>: the instruction, written inside double quotes, for example <code>"select C, E where B = 'East'"</code>.</li>
<li><b>headers</b> (optional): how many header rows the data has. Usually <code>1</code>. If you leave it out, Sheets tries to guess.</li>
</ul>
<p>Inside the query, you refer to columns by their letters (A, B, C), written in capitals. Text values go in single quotes, because the whole query is already inside double quotes.</p>

<h2>A sample dataset to practise on</h2>
<p>To follow along, create a sheet with these headers in row 1 and add 20 or 30 rows of made-up data below them:</p>
<ul>
<li><b>A</b>: Date</li>
<li><b>B</b>: Region (East, West, North, South)</li>
<li><b>C</b>: Salesperson</li>
<li><b>D</b>: Product</li>
<li><b>E</b>: Amount</li>
</ul>
<p>Put your QUERY formulas in an empty area or on a separate tab, so the result has room to spill into the cells below and to the right.</p>

<h2>The five clauses you will use most</h2>
<p>A query is built from clauses. They must appear in a fixed order: <b>select, where, group by, pivot, order by, limit, label</b>. You do not need all of them, but the ones you use must follow this order.</p>

<h3>1. SELECT: choose the columns</h3>
<pre><code>=QUERY(A1:E200, "select A, C, E", 1)</code></pre>
<p>This returns only the Date, Salesperson and Amount columns. Use <code>select *</code> to return every column.</p>

<h3>2. WHERE: filter the rows</h3>
<pre><code>=QUERY(A1:E200, "select * where B = 'East' and E &gt; 5000", 1)</code></pre>
<p>This keeps only East region rows with an amount above 5,000. You can combine conditions with <code>and</code> and <code>or</code>, and use operators such as <code>=</code>, <code>!=</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>contains</code> and <code>starts with</code>. To skip blank rows, add <code>where A is not null</code>.</p>

<h3>3. GROUP BY: summarise</h3>
<pre><code>=QUERY(A1:E200, "select B, sum(E) where A is not null group by B", 1)</code></pre>
<p>This gives one row per region with its total amount, much like a small pivot table. Other aggregate functions are <code>count</code>, <code>avg</code>, <code>max</code> and <code>min</code>. Every column in the select list that is not inside an aggregate function must also appear in the group by clause.</p>

<h3>4. ORDER BY and LIMIT: sort and keep the top rows</h3>
<pre><code>=QUERY(A1:E200, "select D, sum(E) where A is not null group by D order by sum(E) desc limit 5", 1)</code></pre>
<p>This is a "top five products by sales" report in a single formula. Use <code>asc</code> for smallest first.</p>

<h3>5. LABEL: rename the result headers</h3>
<p>By default, a total column gets a header such as "sum Amount". The label clause gives it a cleaner name:</p>
<pre><code>=QUERY(A1:E200, "select B, sum(E) where A is not null group by B label sum(E) 'Total sales'", 1)</code></pre>

<h2>Making QUERY dynamic with cell references</h2>
<p>A report becomes much more useful when the user can change the filter without touching the formula. Suppose cell H1 holds a region name chosen from a drop-down list. You can join it into the query text with the <code>&amp;</code> operator:</p>
<pre><code>=QUERY(A1:E200, "select A, C, D, E where B = '"&amp;H1&amp;"'", 1)</code></pre>
<p>Look carefully at the quotes: a single quote opens the text value, a double quote closes the query text, <code>&amp;H1&amp;</code> inserts the cell, then a double quote reopens the query text and a single quote closes the value. For a number in H2, no single quotes are needed:</p>
<pre><code>=QUERY(A1:E200, "select * where E &gt;= "&amp;H2, 1)</code></pre>
<p>Dates need the <code>date</code> keyword and the format yyyy-mm-dd, for example <code>where A &gt;= date '2026-04-01'</code>. To use a date from a cell, wrap the cell in <code>TEXT(H3, "yyyy-mm-dd")</code> when joining it in.</p>

<h2>Common QUERY mistakes and how to fix them</h2>
<ul>
<li><b>Clauses in the wrong order.</b> Writing <code>order by</code> before <code>group by</code> gives a parse error. Follow the order listed above.</li>
<li><b>Text without single quotes.</b> <code>where B = East</code> fails; it must be <code>where B = 'East'</code>.</li>
<li><b>Mixed data in one column.</b> QUERY treats each column as one data type, decided by the majority of its values. If a column is mostly numbers, text entries in it can come back blank. Keep each column clean and consistent.</li>
<li><b>Case-sensitive matching.</b> Text comparisons and <code>contains</code> are case-sensitive, so 'east' does not match 'East'. To ignore case, use <code>where lower(B) = 'east'</code>.</li>
<li><b>No room for the result.</b> If cells below or to the right of the formula are not empty, you get a #REF! error. Clear the area or move the formula.</li>
<li><b>Using letters with array data.</b> When the data argument is a joined array in curly braces or comes from IMPORTRANGE, refer to columns as <code>Col1</code>, <code>Col2</code> and so on instead of A, B.</li>
</ul>

<h2>When to use QUERY instead of other formulas</h2>
<p>QUERY is not a replacement for everything. For fetching a single value, such as one product's price, a lookup function is simpler; our article on <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a> explains those, and both functions work in Google Sheets too. FILTER and SORT are also good for straightforward filtering.</p>
<p>QUERY shines when you need several steps at once: filter, group, total, sort and rename in one formula. That makes it ideal for weekly summaries, dashboard source tables and MIS reports that must refresh automatically as new rows arrive, for example from a Google Form.</p>

<h2>Learn Google Sheets properly with MARS</h2>
<p>The MARS <a href="/course/google-sheet">Google Sheet course</a> takes you from the basics to advanced reporting in 2.5 months (20 to 25 hours), online or in the classroom in Kolkata. It covers formatting, data validation and conditional formatting; IF, SUMIFS, COUNTIFS and IFERROR; VLOOKUP, XLOOKUP and INDEX-MATCH; FILTER, SORT, UNIQUE and QUERY; IMPORTRANGE and array formulas; pivot tables, charts and MIS reports; and sharing, permissions and version history. You practise each topic on real-style business data.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to know SQL to use the QUERY function?</h3>
<p>No. QUERY uses a small set of SQL-like words such as select, where and group by, and you can learn the useful ones in an afternoon of practice. Knowing SQL helps, but it is not required.</p>
<h3>Does the QUERY result update automatically?</h3>
<p>Yes. QUERY is a normal formula, so when the source data changes or new rows are added within the range, the result recalculates. Using an open-ended range such as <code>A:E</code> with <code>where A is not null</code> picks up new rows as they arrive.</p>
<h3>Is there a QUERY function in Excel?</h3>
<p>Excel does not have a QUERY worksheet function like Google Sheets. In Excel, similar results come from functions such as FILTER, SORT and UNIQUE, from pivot tables, or from Power Query, which is a separate data tool rather than a formula.</p>`
  },
  {
    slug: 'claude-ai-for-beginners-office-guide',
    title: 'Claude AI for beginners: a practical guide for office work',
    cat: 'AI & Programming',
    course: 'Claude AI',
    date: '2026-12-14',
    read: 6,
    excerpt: 'New to Claude AI? Learn what it does, which office tasks it handles well, how to write prompts that work and how to use it safely at work.',
    body: `
<p>Your manager forwards a 40-page policy document and asks for the key points by lunch. A client email needs a polite but firm reply. A spreadsheet of monthly figures needs a short written summary. Many office professionals now try an AI assistant for jobs like these, open it once, type a one-line question, get a vague answer and give up.</p>
<p>This guide is a practical introduction to <b>Claude AI</b> for office work. You will learn what Claude is, which everyday tasks it handles well, how to write a prompt that gets a useful answer the first time, and the simple rules that keep you safe when using AI at work. You do not need any technical or coding background.</p>

<h2>What is Claude AI?</h2>
<p>Claude is an AI assistant made by Anthropic, a company that builds AI systems. Like ChatGPT, Gemini and Grok, it is a large language model: you write a request in plain language and it replies in plain language. You can use it in a web browser at claude.ai, and there are also desktop and mobile apps.</p>
<p>Besides typing a question, you can attach files such as PDFs, Word documents and spreadsheets, and ask Claude to read, summarise or analyse them. Two features are especially useful for office work:</p>
<ul>
<li><b>Projects</b> let you keep related chats together with shared files and standing instructions, so you do not have to explain the same background every time.</li>
<li><b>Artifacts</b> show longer outputs, such as a document, a table or a piece of code, in a separate panel next to the chat, where you can review and copy them easily.</li>
</ul>
<p>Features and plans change often, so check the current options on the Claude website before you decide how your team will use it.</p>

<h2>Everyday office tasks where Claude helps</h2>
<p>Claude is most useful for work that involves reading, writing and organising information. Good starting points:</p>
<ul>
<li><b>Summarising long documents:</b> policies, reports, meeting transcripts or contracts, turned into key points or an action list.</li>
<li><b>Drafting and rewriting:</b> emails, circulars, proposals and job descriptions, or making an existing draft shorter, clearer or more formal.</li>
<li><b>Working with data:</b> explaining what a table of figures shows, suggesting an Excel formula, or turning numbers into a short written commentary.</li>
<li><b>Planning and structuring:</b> an outline for a presentation, a checklist for a process or the agenda for a meeting.</li>
<li><b>Learning:</b> asking Claude to explain a concept, such as a finance term or an Excel feature, step by step and in simple language.</li>
</ul>
<p>Every department can find a use: HR for policies and job descriptions, sales for proposals, accounts for explaining variances, operations for SOPs. If you already use AI with Excel, PowerPoint and Word, our article on <a href="/blog/how-to-use-ai-for-daily-office-work">practical ways to use Gen AI at work</a> covers more ideas.</p>

<h2>How to write a prompt that works</h2>
<p>The single biggest difference between a weak answer and a strong one is the prompt. A one-line request forces the AI to guess. A structured prompt gives it what a new colleague would need. A simple structure to remember:</p>
<ol>
<li><b>Role:</b> who should Claude act as? For example, "an experienced HR executive".</li>
<li><b>Context:</b> the background: the company, the audience, the situation.</li>
<li><b>Task:</b> exactly what you want done, in one clear sentence.</li>
<li><b>Constraints:</b> length, tone, language, what to avoid.</li>
<li><b>Output format:</b> bullet points, a table, an email with a subject line, and so on.</li>
<li><b>Example:</b> if you have a sample of the style you want, share it.</li>
</ol>

<h3>A worked example</h3>
<p>Here is a weak prompt:</p>
<pre><code>Write an email about the new leave policy.</code></pre>
<p>And a structured version of the same request:</p>
<pre><code>You are an HR executive at a mid-size manufacturing company.
Context: From 1 January, employees must apply for planned
leave at least 7 days in advance through the HR portal.
Emergency leave rules are unchanged.
Task: Write an email to all employees announcing this change.
Constraints: Under 150 words, friendly but clear, simple
English, no jargon.
Format: Subject line, then the email, then a 3-point summary
of what employees need to do.</code></pre>
<p>The second prompt takes one extra minute to write but usually gives a draft you can send after a quick check, instead of three rounds of corrections.</p>

<h3>Refine instead of starting again</h3>
<p>Treat the first answer as a draft. Follow up in the same chat: "Make it shorter", "Use a more formal tone", "Add a line about who to contact for questions". Claude keeps the earlier conversation in mind, so small follow-up instructions work well. When a prompt gives you a great result, save it in a document as a template. Over time you build your own prompt library for repeated tasks.</p>

<h2>Common mistakes beginners make</h2>
<ul>
<li><b>Trusting every answer.</b> AI assistants can state wrong facts or figures confidently. Always check numbers, dates, names and anything legal or financial against the original source.</li>
<li><b>Giving no context.</b> "Summarise this" is weaker than "Summarise this for our sales head, who needs the three decisions and their deadlines".</li>
<li><b>Asking for everything at once.</b> Break a big job into steps: first the outline, then each section, then a final polish.</li>
<li><b>Not stating the format.</b> If you need a table you can paste into Excel, say so.</li>
<li><b>Copying the output without reading it.</b> The final document goes out in your name, so read it as carefully as if you wrote it yourself.</li>
</ul>

<h2>Using Claude responsibly at work</h2>
<p>Before you use any AI tool with company information, run through this quick checklist:</p>
<ol>
<li>Does your organisation have an AI policy? Follow it, and ask which tools are approved.</li>
<li>Remove or mask confidential details, such as customer names, personal data, salaries or passwords, unless your company has approved the tool for that data.</li>
<li>Verify facts and calculations before sharing anything.</li>
<li>Be open with your team about where AI helped with a draft.</li>
<li>Keep the final judgement with a person, especially for decisions about people, money or legal matters.</li>
</ol>

<h2>Learn Claude AI with MARS</h2>
<p>The <a href="/course/claude-ai">Claude AI course</a> at MARS Training &amp; Solution is a short, beginner-level Generative AI program for non-technical teams, taught in six one-hour sessions over about a month. It covers the AI landscape (Claude compared with ChatGPT, Gemini and Grok), what makes Claude distinct, including Projects and Artifacts, how AI helps different business departments, structured prompt design with the R-C-T-C-O-E framework, and live demos of document analysis and prompt refinement. You build your own tested prompt library and finish with responsible AI use and a 90-day adoption roadmap. You can join online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need coding knowledge to use Claude AI?</h3>
<p>No. You use Claude by typing requests in plain English and attaching files. Coding is optional and only matters if you want Claude to help you write programs or scripts.</p>
<h3>Is Claude better than ChatGPT or Gemini?</h3>
<p>Each assistant has strengths, and the best choice depends on the task and on what your company has approved. Many professionals try the same prompt in more than one tool and compare. The prompt-writing skills in this guide work with all of them.</p>
<h3>Can Claude read my Excel or PDF files?</h3>
<p>Yes, you can attach files such as PDFs, Word documents and spreadsheets and ask Claude to summarise or analyse them. Check the results against the original file, and do not upload confidential data unless your organisation allows it.</p>
`
  },
  {
    slug: 'household-budget-in-excel-for-homemakers',
    title: 'Household budget in Excel: a simple guide for homemakers',
    cat: 'Office & Productivity',
    course: 'Basic Computers for Homemakers',
    date: '2026-12-13',
    read: 6,
    excerpt: 'Build a household budget in Excel step by step: list expenses, total them by category with SUMIF, see what is left and make a chart. No experience needed.',
    body: `
<p>Groceries, milk, the electricity bill, school fees, a mobile recharge, a doctor's visit: a household spends money in many small pieces, and by the end of the month it is hard to remember where it all went. A notebook helps, but adding everything up by hand takes time and small mistakes creep in.</p>
<p>A <b>household budget in Excel</b> does the adding for you. In this guide you will build a simple monthly budget from scratch: a sheet to note every expense, totals for each category, the amount left from your monthly budget and a chart that shows the picture at a glance. You do not need any earlier Excel experience, only a computer with Microsoft Excel.</p>

<h2>Why keep your household budget in Excel?</h2>
<ul>
<li><b>Automatic totals.</b> Type an amount once and every total updates by itself. No calculator, no re-adding.</li>
<li><b>Clear categories.</b> You can see exactly how much went on groceries, bills or travel, not just one big number.</li>
<li><b>Easy to compare months.</b> Copy last month's sheet, clear the amounts and start again. Over time you see which expenses are growing.</li>
<li><b>Charts in a few clicks.</b> A pie chart makes it easy to explain the month's spending to the rest of the family.</li>
</ul>

<h2>Step 1: Set up your expense list</h2>
<p>Open a new blank workbook. On the first sheet, type these headings in row 1: <b>Date</b> in A1, <b>Item</b> in B1, <b>Category</b> in C1 and <b>Amount</b> in D1. Make the headings bold so they stand out.</p>
<p>Now enter your expenses, one per row. Here is a sample for the first half of a month:</p>
<pre><code>Date     Item               Category    Amount
01-Dec   Monthly groceries  Groceries     4500
03-Dec   Milk (week 1)      Milk           420
05-Dec   Electricity bill   Bills         1850
08-Dec   Vegetables         Groceries      650
10-Dec   Auto fare          Transport      300
10-Dec   Milk (week 2)      Milk           420
15-Dec   Mobile recharge    Bills          299</code></pre>
<h3>Three small habits that save trouble later</h3>
<ul>
<li>Type only the number in the Amount column (4500, not "Rs 4500"), otherwise Excel cannot add it.</li>
<li>Spell each category the same way every time. "Grocery" and "Groceries" will be counted as two different categories.</li>
<li>Press <b>Ctrl + ;</b> (Ctrl and semicolon) in a cell to enter today's date quickly.</li>
</ul>

<h2>Step 2: Add a drop-down list for categories</h2>
<p>A drop-down list stops spelling mistakes in the Category column. First, decide your categories, for example Groceries, Milk, Bills, Transport, Education, Health and Others.</p>
<ol>
<li>Select the Category cells, for example C2 to C100.</li>
<li>Go to the <b>Data</b> tab and click <b>Data Validation</b>.</li>
<li>Under <b>Allow</b>, choose <b>List</b>.</li>
<li>In <b>Source</b>, type your categories separated by commas: Groceries,Milk,Bills,Transport,Education,Health,Others</li>
<li>Click <b>OK</b>. Each cell now shows a small arrow with your list.</li>
</ol>

<h2>Step 3: Total each category with SUMIF</h2>
<p>This is where Excel starts working for you. To the right of your list, make a small summary. Type <b>Category</b> in F1 and <b>Total</b> in G1, then type the category names below them: Groceries in F2, Milk in F3, Bills in F4 and Transport in F5.</p>
<p>In G2, type this formula and press Enter:</p>
<pre><code>=SUMIF($C$2:$C$100,F2,$D$2:$D$100)</code></pre>
<p>In plain words: "look down the Category column, and wherever it matches the name in F2, add the amount next to it." The dollar signs lock the ranges, so you can copy the formula down to G3, G4 and G5 by dragging the small square at the bottom-right corner of G2.</p>
<p>With the sample data above, the summary shows:</p>
<pre><code>Groceries   5150   (4500 + 650)
Milk         840   (420 + 420)
Bills       2149   (1850 + 299)
Transport    300</code></pre>
<p>For the grand total of all expenses, type in G7:</p>
<pre><code>=SUM(D2:D100)</code></pre>
<p>With the sample data this gives 8439, which matches the four category totals added together. That is a quick check that no expense has been missed or put in a misspelt category.</p>

<h2>Step 4: See how much is left</h2>
<p>Now compare your spending with the amount you planned for the month. Type <b>Monthly budget</b> in F9 and your planned amount in G9, say 15000. In F10 type <b>Remaining</b>, and in G10:</p>
<pre><code>=G9-G7</code></pre>
<p>With the sample data, 15000 minus 8439 leaves 6561 for the rest of the month. Every time you add a new expense in column D, the remaining amount goes down on its own.</p>
<h3>Make a warning appear automatically</h3>
<p>Select G10, go to <b>Home</b>, then <b>Conditional Formatting</b>, <b>Highlight Cells Rules</b>, <b>Less Than</b>. Type 2000 and choose a red fill. When the remaining amount drops below 2000, the cell turns red, a clear signal to slow down spending.</p>

<h2>Step 5: Turn the totals into a chart</h2>
<p>Select the category names and their totals (F1 to G5). Go to the <b>Insert</b> tab and choose a <b>Pie</b> chart. Excel draws a chart that shows what share of the month's spending went to each category. Click the chart title to change it to something like "December expenses".</p>
<p>A pie chart works well for a few categories. If you have many categories, a bar chart is usually easier to read.</p>

<h2>Common mistakes to avoid</h2>
<ul>
<li><b>Typing text in the Amount column.</b> If a total looks too small, check for amounts entered with "Rs" or a space.</li>
<li><b>Adding rows below the formula range.</b> The formulas above cover rows 2 to 100. If you have more expenses, extend the range, for example to row 300.</li>
<li><b>Forgetting to save.</b> Save the file with a clear name such as "Home budget 2026" and press <b>Ctrl + S</b> often.</li>
<li><b>Mixing months in one list.</b> Keep one sheet per month (right-click the sheet tab and choose <b>Move or Copy</b>, tick <b>Create a copy</b>) so each month's totals stay separate.</li>
</ul>

<h2>Learn it step by step with MARS</h2>
<p>If you are new to computers, the <a href="/course/basic-computers-for-homemakers">Basic Computers for Homemakers</a> course at MARS Training &amp; Solution is designed for you. It is a friendly, step-by-step course for housewives and homemakers with no computer knowledge. You start with the mouse, keyboard and typing (including Hindi and Bengali), files, folders and pen drives, then move on to Excel for grocery lists, household budgets and expense charts, Word for letters, applications and invitation cards, and a PowerPoint family photo album.</p>
<p>The course also covers the internet, YouTube, Gmail, Google Drive and online bill payments, along with online safety: how to spot fake calls, messages and payment fraud. It runs for about 3 months (24 hours), online or in the classroom in Kolkata. If you are completely new, our guide to <a href="/blog/basic-computer-skills-for-beginners">basic computer skills for beginners</a> is a good place to start.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to know maths to make a budget in Excel?</h3>
<p>No. You only type the amounts. Formulas such as SUM and SUMIF do all the adding, and once they are set up you never need to touch them again.</p>
<h3>Can I make the same budget on my phone?</h3>
<p>Yes. The same layout and formulas also work in the Excel mobile app and in Google Sheets, though entering many rows is easier on a computer with a full keyboard.</p>
<h3>How often should I update my household budget?</h3>
<p>Entering expenses every day or every two days works best, because small amounts are easy to forget. A quick look at the Remaining cell once a week helps you adjust before the month ends.</p>
`
  },
  {
    slug: 'mis-course-skills-tools-careers',
    title: 'MIS course in Kolkata: skills, tools and careers explained',
    cat: 'Data & Analytics',
    course: 'MIS Specialist',
    date: '2026-12-12',
    read: 6,
    excerpt: 'What MIS is, the skills companies expect, the tools to learn (Advanced Excel, Power Query, Power BI, AI) and the career paths an MIS course opens up.',
    body: `
<p>Every company runs on reports. Sales wants yesterday's numbers by 10 am, finance needs the month-end summary, and management wants one dashboard that shows where the business stands. The people who build these reports work in MIS, and good MIS professionals are needed in almost every industry.</p>
<p>If you are a fresher deciding what to learn, or a working professional who spends hours on Excel reports, this guide explains what MIS is, the skills an <b>MIS course</b> should teach, the tools involved, a real reporting task step by step, and the career paths that MIS training can open up.</p>

<h2>What is MIS (Management Information Systems)?</h2>
<p>MIS stands for Management Information Systems: the systems and routines that collect data from across a business and turn it into information that managers can act on. In everyday office language, "MIS" usually means the reports themselves (daily sales MIS, stock MIS, collection MIS, attendance MIS) and the team that prepares them.</p>
<p>An MIS executive typically pulls data from billing or ERP software such as Tally or SAP, cleans and checks it, builds reports on a fixed schedule, and explains what the numbers show. The job sits between the raw data and the people who make decisions.</p>

<h2>Why MIS training matters for career growth</h2>
<ul>
<li><b>Every department needs reports.</b> Sales, finance, HR, operations and supply chain all depend on MIS, so the skill moves easily between roles and industries.</li>
<li><b>Visibility to management.</b> The person who can answer "what happened and why" quickly, with numbers that add up, is noticed.</li>
<li><b>A step up from routine work.</b> Many people move from data entry, accounts or admin roles into reporting and analyst roles by adding MIS skills.</li>
<li><b>Time saved every week.</b> A report that is built once and refreshed in a click frees hours that would otherwise go into copying and pasting.</li>
<li><b>A base for data analytics.</b> MIS skills lead naturally into Power BI, SQL and analytics if you want to grow further.</li>
</ul>

<h2>Essential MIS skills and tools in today's corporate environment</h2>
<p>Good <b>MIS training</b> should cover both tools and working habits. Companies look for people who can:</p>
<ul>
<li>Work confidently with formulas, lookups and pivot tables.</li>
<li>Clean and combine data from different files and systems without manual retyping.</li>
<li>Design clear reports and dashboards that answer a specific business question.</li>
<li>Reconcile totals with the source system before a report goes out.</li>
<li>Automate repetitive reports so they refresh with minimal effort.</li>
<li>Meet fixed deadlines (daily, weekly, monthly) and keep data confidential.</li>
<li>Explain the numbers in plain language to managers.</li>
</ul>
<p>These are the tools that turn those skills into finished reports.</p>
<h3>Advanced Excel for MIS</h3>
<p>Excel is still the backbone of MIS work. The functions you will use every day include SUMIFS and COUNTIFS for conditional totals, XLOOKUP or INDEX-MATCH to bring data together (see our <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a> guide), pivot tables with slicers, data validation and conditional formatting to highlight exceptions.</p>
<h3>Power Query</h3>
<p>Power Query, built into Excel and Power BI, cleans and combines data with recorded steps: remove blank rows, fix data types, split columns, merge two tables or combine every file in a folder. Next time you only press Refresh and the same steps run again.</p>
<h3>MIS with Power BI</h3>
<p>When reports need to be interactive or shared with many people, <a href="/course/power-bi">Power BI</a> takes over: a data model with relationships, DAX measures such as month-to-date sales, and dashboards that managers can filter themselves on the web or on their phone.</p>
<h3>Google Sheets</h3>
<p>Many teams track work in shared Google Sheets. Functions such as QUERY, FILTER and IMPORTRANGE, plus Looker Studio for dashboards and Apps Script for automation, are useful additions for MIS roles in companies that use Google Workspace.</p>
<h3>AI in MIS reporting</h3>
<p>AI assistants such as Copilot in Excel, ChatGPT, Gemini and Claude can suggest formulas from a plain-English description, explain an unfamiliar formula, draft VBA code or summarise a report. They speed up the work, but an MIS professional still has to check every result against the data before it reaches management.</p>

<h2>A real MIS task, step by step: the daily sales report</h2>
<p>Here is how a typical <b>MIS reporting</b> task is built so that it takes minutes, not hours, every morning.</p>
<ol>
<li>Export yesterday's sales register from the billing software as an Excel or CSV file into a fixed folder.</li>
<li>In Excel, use <i>Data &gt; Get Data &gt; From File</i> to load it into Power Query. Remove blank rows, set the date and amount columns to the right data types and merge in the product master for categories.</li>
<li>Load the result as an Excel table named Sales.</li>
<li>Build the summary with SUMIFS (below) and a pivot table by region and product category.</li>
<li>Add conditional formatting to highlight regions below 90% of target.</li>
<li>Tomorrow, replace the file in the folder and click <i>Data &gt; Refresh All</i>. Everything updates.</li>
</ol>
<pre><code>Actual sales for the region in A2:
=SUMIFS(Sales[Amount], Sales[Region], A2)

Achievement % against the target in B2:
=IFERROR(SUMIFS(Sales[Amount], Sales[Region], A2) / B2, 0)

Month-to-date sales (from the 1st of this month to today):
=SUMIFS(Sales[Amount], Sales[Date], "&gt;="&amp;EOMONTH(TODAY(),-1)+1, Sales[Date], "&lt;="&amp;TODAY())</code></pre>
<p>Before sending the report, check it the way experienced MIS teams do:</p>
<ul>
<li>Totals match the source system for the same date range.</li>
<li>Headings, units and the report date are clearly shown.</li>
<li>Exceptions (low achievement, missing data) are highlighted, not hidden.</li>
<li>The file refreshes without manual edits.</li>
</ul>

<h2>Career opportunities after an MIS course</h2>
<p>An <b>MIS executive course</b> prepares you for reporting roles such as MIS Executive, MIS Analyst, Reporting Analyst, Sales or Operations Analyst, HR MIS Executive and Finance MIS roles. These roles exist in manufacturing, banking and financial services, retail, logistics, healthcare, export houses and BPO or KPO companies.</p>
<p>Employers usually judge MIS candidates by what they can show. Build a small portfolio of three or four reports (a sales dashboard, a stock report, an attendance tracker) using sample data. Many MIS professionals later move into data analytics; our <a href="/blog/data-analytics-for-beginners-roadmap">data analytics roadmap</a> shows the next steps.</p>

<h2>Learn MIS with MARS Training &amp; Solution</h2>
<p>MARS Training &amp; Solution brings 31+ years of corporate training experience to its MIS programs, with a practical, project-based approach built around the reports companies actually use. The <a href="/course/mis-specialist">MIS Specialist</a> program (6 months, 60 to 70 hours) covers Advanced Excel formulas, lookups and pivot tables, professional MIS report and dashboard design, Excel VBA for automating repetitive reports, and Power BI data modelling and interactive reports, with real business MIS projects.</p>
<p>If you want a shorter <b>MIS reporting course</b>, <a href="/course/mis-reporting-dashboards">MIS Reporting &amp; Dashboards</a> (4.5 months, 52 hours) focuses on Advanced Excel, Power Query and Power BI. For a broader path, <a href="/course/advanced-mis-specialist">Advanced MIS Specialist</a> adds SQL, and the Gen AI versions add AI tools for formulas, code and summaries. Classes run live online or in our classroom in Kolkata. Explore the programs on our <a href="/courses">courses page</a> and use the Enquire button to ask about the next batch and enrolment.</p>

<h2>Frequently asked questions</h2>
<h3>What is the difference between an MIS course and an Advanced Excel course?</h3>
<p>An Advanced Excel course teaches the tool. An MIS course uses Excel alongside Power Query, Power BI and automation to build complete, refreshable business reports and dashboards, and teaches how reports are checked and delivered in a company.</p>
<h3>Do I need a commerce or IT background to learn MIS?</h3>
<p>No. You need to be comfortable with a computer and basic Excel. Freshers from any stream and working professionals from accounts, sales, HR or operations can learn MIS step by step.</p>
<h3>Should I learn Excel or Power BI first for MIS?</h3>
<p>Start with Advanced Excel and Power Query, because most MIS data passes through Excel. Power BI is easier to learn once you are comfortable with tables, lookups and pivot tables.</p>
`,
  },
  {
    slug: 'tell-me-about-yourself-interview-answer',
    title: 'Tell me about yourself: how to answer it in a job interview',
    cat: 'Career Skills',
    course: 'Career Communication & Interview Skills Program',
    date: '2026-12-12', updated: '2026-12-27',
    read: 8,
    excerpt: 'Tell me about yourself: 5 sample interview answers for freshers, accounts, MIS and career changers, a template to fill in, and the mistakes to avoid.',
    body: `
<p>Almost every job interview starts the same way: "So, tell me about yourself." It sounds like the easiest question in the room, yet many candidates either freeze or talk for five minutes about their school, their hobbies and their family. Because it comes first, your answer sets the tone for everything that follows.</p>
<p><b>Short answer:</b> speak for 60 to 90 seconds in three parts. Say what you do now, give one or two experiences that suit the job, and finish with why you want this role.</p>
<p>This guide explains what the interviewer wants to hear and gives sample <b>"Tell me about yourself" interview answers</b> for a data or MIS fresher, an accounts fresher, an MIS executive, a job changer and a career changer. You will also find a template and the common mistakes to avoid.</p>

<h2>What the interviewer is really asking</h2>
<p>"Tell me about yourself" is not a request for your life story. The interviewer wants a short, clear summary of who you are professionally and why you fit this role. At the same time, they are quietly checking a few other things.</p>
<ul>
<li><b>Communication:</b> can you organise your thoughts and speak clearly in English (or the language of the interview)?</li>
<li><b>Confidence:</b> do you sound calm and sure of yourself, without sounding arrogant?</li>
<li><b>Relevance:</b> do you know what the job needs, and can you connect your experience to it?</li>
<li><b>Preparation:</b> have you thought about this interview, or are you making it up on the spot?</li>
</ul>
<p>Your answer also gives the interviewer their next questions. Whatever you mention, they may ask about, so only include things you are happy to discuss in detail.</p>

<h2>A simple structure: present, past, future</h2>
<p>The easiest way to build a strong answer is to tell it in three short parts. Aim for 60 to 90 seconds in total, which is usually around 150 to 220 words when spoken at a comfortable pace.</p>
<h3>1. Present: who you are today</h3>
<p>Start with your current role or situation in one or two sentences. For a fresher, this is your degree and what you are focusing on. For an experienced candidate, it is your current job title, the kind of work you do and the main tools or skills you use.</p>
<h3>2. Past: how you got here</h3>
<p>Pick one or two experiences that support the job you are applying for: a project, an internship, a responsibility you took on, or a problem you solved. Mention a specific result where you honestly can, such as a report you automated or a process you made faster. Leave out anything that does not help your case.</p>
<h3>3. Future: why this role</h3>
<p>Finish by linking your story to this job. Say what you want to do next and why this company or role is a good next step. This turns your answer from a summary into a reason to hire you, and it hands the conversation back to the interviewer neatly.</p>

<h2>A template you can fill in</h2>
<pre><code>"I am a [your role or qualification], and I work with / have
learned [two skills this job needs].

Recently I [one project, task or result that suits this job].

I applied for this role because [what attracts you to the work],
and I would like to [what you want to do or learn next]."</code></pre>

<h2>Sample answers you can adapt</h2>
<p>Read these for the shape, not to memorise word for word. An answer that sounds recited is easy to spot, so always rewrite it in your own words.</p>
<h3>Fresher applying for an MIS or data role</h3>
<pre><code>"I recently completed my B.Com, and over the last year I have
focused on building practical data skills, especially Excel
and reporting.

During my final year, I helped the college office track
admission enquiries in Excel. I built a sheet with lookups and
a pivot table so the staff could see the number of enquiries
by course each week, instead of counting them by hand.

That work made me realise I enjoy turning raw data into clear
reports, which is why I applied for this MIS Executive role.
I would like to start my career in a team where I can learn
from experienced analysts and keep growing my reporting skills."</code></pre>
<p>If you are aiming for a role like this, it also helps to show you know the everyday tools. Our article on <a href="/blog/excel-shortcuts-for-mis">Excel shortcuts every MIS professional should know</a> is a good place to start.</p>
<h3>Fresher applying for an accounts role</h3>
<pre><code>"I have completed my B.Com and I have learned to work in
TallyPrime and Excel.

For practice, I set up a sample trading company in Tally. I
created the ledgers, entered purchase, sales and payment
vouchers, and checked the trial balance. I also prepared a
simple bank reconciliation in Excel.

I enjoy work where every figure has to match, so an accounts
assistant role suits me. I would like to learn how a real
accounts team handles month-end."</code></pre>
<h3>MIS executive with some experience</h3>
<pre><code>"I am an MIS executive with two years of experience in a
distribution company. I prepare the daily sales report and the
monthly review, mainly in Excel and Power BI.

One task I am proud of is the branch report. Five branches sent
separate files, so I combined them with Power Query. Now the
report refreshes from one folder and we spend that time checking
the numbers.

I would like to work with larger data and more automation, and
that is what your job description mentions."</code></pre>
<h3>Career change from another field</h3>
<pre><code>"I have worked in customer support for four years. Part of my job
was tracking complaints, and I started keeping that data in
Excel to see which problems came up most often.

I realised I liked that part best, so I took a course in Excel
and SQL and built two small practice projects.

I am now looking for a junior data role. I bring four years of
dealing with customers, along with the reporting skills I have
been building."</code></pre>
<h3>Experienced professional changing jobs</h3>
<pre><code>"I am an accounts executive with about four years of experience
in a trading company, where I handle vendor payments, bank
reconciliation and GST working.

Over the last year I took on the monthly MIS for our finance
head. I reorganised the reports so they came from one data
sheet, which cut down repeated manual work and reduced errors.

I am now looking for a role where reporting and analysis are a
bigger part of the job, and this position combines my
accounting background with exactly that kind of work."</code></pre>
<p>Use only facts that are true for you, because the interviewer may ask about any of them. Notice what these answers leave out: date of birth, family details, a list of every subject studied, and hobbies that have nothing to do with the job. Notice also that each one ends by pointing at the role.</p>

<h2>Common mistakes to avoid</h2>
<ol>
<li><b>Repeating your resume line by line.</b> The interviewer already has it. Pick the highlights and explain why they matter.</li>
<li><b>Starting from childhood.</b> "I was born in…" and "I completed my schooling from…" waste your best minute. Start with the present.</li>
<li><b>Talking for too long.</b> Beyond about two minutes, attention drops. If they want more, they will ask.</li>
<li><b>Being too vague.</b> "I am hard-working and a team player" means little without an example. Show one instead.</li>
<li><b>Using the same answer for every job.</b> Change the "past" and "future" parts for each role so they match the job description.</li>
<li><b>Speaking negatively about a past employer.</b> If you are leaving a job, focus on what you are moving towards, not what you are running from.</li>
<li><b>Memorising a script.</b> Learn the three points, not the exact sentences, so you sound natural even if you are nervous.</li>
</ol>

<h2>How to practise your answer</h2>
<p>A good answer on paper is only half the job. Delivery, meaning your pace, eye contact and body language, matters just as much. Use this short checklist before your interview.</p>
<ul>
<li>Write your answer in three short paragraphs: present, past, future.</li>
<li>Underline the three key points and practise speaking from those alone.</li>
<li>Record yourself on your phone and time it. Cut anything that pushes you past 90 seconds.</li>
<li>Listen for filler words such as "basically", "actually" and "like", and reduce them.</li>
<li>Practise once in front of a friend or family member and ask them what they remember. That is what the interviewer will remember too.</li>
<li>For video interviews, check your camera angle and lighting, and look at the camera, not the screen, while you speak.</li>
</ul>

<p>The next question is often about your strengths and weaknesses, so prepare that too with our <a href="/blog/strengths-and-weaknesses-interview-answer">strengths and weaknesses guide</a>.</p>

<h2>Build interview confidence with MARS</h2>
<p>If speaking confidently in English or handling interviews is what holds you back, structured practice makes a real difference. The MARS <a href="/course/career-communication-interview-skills-program">Career Communication &amp; Interview Skills Program</a> is built for exactly this. It covers spoken English (grammar, vocabulary and fluency), pronunciation and listening skills, self-introduction and personal branding, common interview questions with mock interviews, group discussions and presentations, and body language, grooming and etiquette.</p>
<p>The program runs for 3 months (36 to 40 hours) and you can join online or in the classroom in Kolkata. You can also browse all our <a href="/courses">courses</a> if you want to pair it with a technical skill.</p>

<h2>Frequently asked questions</h2>
<h3>How long should my answer to "Tell me about yourself" be?</h3>
<p>Aim for 60 to 90 seconds. That is long enough to cover your present role, one or two relevant experiences and why you want the job, and short enough to keep the interviewer's attention.</p>
<h3>Should I mention my hobbies or family background?</h3>
<p>Usually not. Mention a hobby only if it clearly supports the role, for example a coding side project for a developer job. Personal and family details are not needed and take time away from what matters.</p>
<h3>What if I am a fresher with no work experience?</h3>
<p>Use your education, projects, internships, college responsibilities or courses you have completed. The structure stays the same: what you are doing now, what you have done that is relevant, and why this role is the right next step.</p>
`
},
  {
    slug: 'sap-fico-s4hana-changes-from-ecc',
    title: 'SAP FICO in S/4HANA: 7 key changes from ECC you should know',
    cat: 'ERP & Accounting',
    course: 'SAP FICO',
    date: '2026-12-09',
    read: 6,
    excerpt: 'SAP FICO in S/4HANA explained: the Universal Journal, Business Partner, new Asset Accounting and other key changes from ECC, and what to learn before 2027.',
    body: `
<p>If you work in SAP finance, or plan to, you have probably heard that companies are moving from SAP ECC to SAP S/4HANA. For accountants and FICO users the real question is practical: what actually changes in day-to-day work, and what should you learn first?</p>
<p>This guide explains the seven changes in <b>SAP FICO in S/4HANA</b> that matter most, gives you a short hands-on exercise, and answers the questions interviewers often ask about the move from ECC.</p>

<h2>Why S/4HANA skills matter now</h2>
<p>SAP has announced that mainstream maintenance for SAP ERP 6.0 on enhancement packages 6, 7 and 8, the system most people call ECC, ends on 31 December 2027. Optional extended maintenance is available until the end of 2030 at an additional cost. Because of this, many companies are planning or running their move to S/4HANA, and they need finance users and consultants who understand the new design.</p>
<p>The good news is that the core of FICO has not changed. Company codes, the chart of accounts, posting keys, the automatic payment program, dunning, cost centres and profit centres all carry over. What has changed is how the data is stored, a few master data steps and some configuration. Once you understand these, your ECC knowledge transfers well.</p>

<h2>The 7 key changes in SAP FICO in S/4HANA</h2>

<h3>1. The Universal Journal (table ACDOCA)</h3>
<p>In ECC, one posting could update several separate tables: FI line items, CO line items, new general ledger totals and separate tables for assets and the Material Ledger. In S/4HANA these line items come together in one table, <b>ACDOCA</b>, known as the Universal Journal.</p>
<p>Because financial accounting and controlling share the same line item, FI and CO reconcile by design. There is no separate reconciliation ledger to run at month end, and reports from both sides start from the same data.</p>

<h3>2. Cost elements are now G/L accounts</h3>
<p>ECC kept cost elements as separate master data, created with KA01 (primary) and KA06 (secondary). In S/4HANA, cost elements are G/L accounts. You create them in FS00, set the G/L account type to <i>Primary Costs or Revenue</i> or <i>Secondary Costs</i>, and then choose the cost element category. One master record, maintained in one place.</p>

<h3>3. Business Partner replaces separate customer and vendor masters</h3>
<p>Transactions such as XD01 and XK01 give way to a single transaction, <b>BP</b>. One business partner can carry several roles, for example FI customer, sales customer, FI supplier and purchasing supplier. A company that both buys from you and sells to you therefore needs only one record. Behind the scenes, Customer/Vendor Integration (CVI) keeps the classic customer and vendor data in sync.</p>

<h3>4. New Asset Accounting is standard</h3>
<p>S/4HANA uses the new Asset Accounting design. Parallel valuation, for example local accounting rules alongside IFRS, is handled through ledgers or accounts, and asset postings flow straight into the Universal Journal. Daily work such as asset acquisition, the depreciation run (AFAB) and retirement will feel familiar, but the configuration and some posting steps differ from classic ECC.</p>

<h3>5. The Material Ledger is always active</h3>
<p>In S/4HANA the Material Ledger is active for inventory valuation, so stock can be valued in more than one currency or valuation view. Actual costing remains optional. For FICO users this matters most at month end in manufacturing and trading companies, where inventory, production variances and finance meet.</p>

<h3>6. Margin Analysis for profitability reporting</h3>
<p>Account-based Profitability Analysis, now called <b>Margin Analysis</b>, is SAP's recommended approach in S/4HANA. Because it is built on the Universal Journal, revenue and cost of sales in profitability reports match the financial accounts. Costing-based CO-PA is still available in on-premise S/4HANA, so you may meet both on projects.</p>

<h3>7. SAP Fiori apps alongside SAP GUI</h3>
<p>S/4HANA adds <b>SAP Fiori</b>, a browser-based interface with role-based apps such as <i>Post General Journal Entries</i>, <i>Manage Journal Entries</i> and <i>Trial Balance</i>. Familiar SAP GUI transactions like FB50, FB60, FB70 and F110 still work in on-premise systems, so you do not have to unlearn them, but you should be comfortable in both. SAP is also adding AI features, including its assistant Joule, mainly through the Fiori experience.</p>

<h2>Quick reference: ECC vs S/4HANA in FICO</h2>
<pre><code>Area                ECC                          S/4HANA
Line items          Separate FI, CO, GL tables   ACDOCA (Universal Journal)
Cost elements       KA01 / KA06                  FS00 (G/L account type)
Customer / vendor   XD01 / XK01                  BP (Business Partner)
Asset Accounting    Classic or new               New Asset Accounting
Material Ledger     Optional                     Always active
Profitability       Costing-based CO-PA          Margin Analysis (recommended)
Interface           SAP GUI                      SAP Fiori and SAP GUI</code></pre>

<h2>Try it yourself: see FI and CO in one line item</h2>
<p>If you have access to an S/4HANA practice system, this short exercise shows the Universal Journal in action.</p>
<ol>
<li>Post a journal entry with FB50 (or the <i>Post General Journal Entries</i> app): debit a primary cost G/L account such as office expenses with a cost centre on that line, and credit a bank or clearing account.</li>
<li>Note the document number, company code and fiscal year.</li>
<li>Open the <i>Display Line Items in General Ledger</i> app, or SE16N with table ACDOCA, and filter by company code, fiscal year and document number.</li>
<li>Look at the expense line: the G/L account, amount, cost centre and, where it is derived, the profit centre sit in one record. In ECC you would have checked the FI and CO documents separately.</li>
<li>Run the cost centre report S_ALR_87013611 (Cost Centres: Actual/Plan/Variance) for the same period. The same amount appears, with no reconciliation step in between.</li>
</ol>

<h2>Who should learn SAP FICO in S/4HANA?</h2>
<ul>
<li><b>Accountants and finance executives</b> whose company is moving to SAP from ECC, Tally or another system.</li>
<li><b>Commerce graduates and finance students</b> (B.Com, M.Com, MBA Finance, CA, CMA) who want an ERP skill that finance teams recognise.</li>
<li><b>SAP ECC FICO users and consultants</b> who need to update their skills before the 2027 deadline.</li>
<li><b>MIS and reporting staff</b> who pull finance data from SAP into Excel or Power BI. If reporting is your area, our <a href="/blog/power-bi-for-beginners">Power BI for beginners</a> guide shows the next step.</li>
</ul>

<h2>Learn SAP FICO with MARS</h2>
<p>The MARS <a href="/course/sap-fico">SAP FICO</a> course covers Financial Accounting and Controlling in S/4HANA and ECC: enterprise structure (company code, chart of accounts, fiscal year), general ledger postings and financial statements, accounts payable with the automatic payment program, accounts receivable and dunning, asset accounting from acquisition to depreciation and retirement, and controlling with cost centres, profit centres and internal orders.</p>
<p>The course runs for 2 months (20 to 25 hours), live online or in the classroom in Kolkata. If you also want to learn how finance links with purchasing and sales, choose the <a href="/course/sap-fico-with-mm-and-sd-integration">SAP FICO with MM and SD Integration</a> course, which runs for 4 months (60 hours). If you work on the supply chain side, the <a href="/course/sap-mm-user-level">SAP MM</a> and <a href="/course/sap-sd-user-level">SAP SD</a> courses cover the purchasing and sales processes that feed finance.</p>

<h2>Frequently asked questions</h2>
<h3>Is SAP FICO still worth learning?</h3>
<p>Finance sits at the core of every SAP ERP system, and companies moving to S/4HANA need people who understand both accounting and the system. Learning FICO with S/4HANA concepts, not ECC alone, keeps your skills current.</p>
<h3>Do I need to know ECC before learning S/4HANA FICO?</h3>
<p>No. Beginners can start directly with S/4HANA. Knowing the main ECC differences still helps in interviews and on projects where companies are in the middle of migrating, which is why a good course covers both.</p>
<h3>What is ACDOCA in SAP S/4HANA?</h3>
<p>ACDOCA is the Universal Journal table. It stores the line items of financial accounting, controlling, asset accounting and the Material Ledger in one place, so FI and CO reports work from the same data.</p>
`,
  },
  {
    slug: 'excel-vba-macros-for-beginners',
    title: 'Excel VBA macros for beginners: record and write your first macro',
    cat: 'Automation & Google',
    course: 'VBA/Macros',
    date: '2026-12-07',
    read: 6,
    excerpt: 'A beginner guide to Excel VBA macros: record your first macro, read the code it creates, write a simple loop and avoid the mistakes most beginners make.',
    body: `
<p>Do you spend the first hour of every Monday doing the same things in Excel? Deleting blank rows, bolding headers, adjusting column widths, highlighting the numbers your manager wants to see. None of it is difficult, but it is slow, and doing it by hand every week invites small mistakes.</p>
<p><b>Excel VBA macros</b> exist for exactly this kind of work. In this guide you will learn what a macro is, how to record your first one, how to read and edit the VBA code behind it, and how to write a short macro with a loop. We finish with the common mistakes beginners make and how to avoid them.</p>

<h2>What is a macro, and what is VBA?</h2>
<p>A <b>macro</b> is a saved set of instructions that Excel can run on demand. Instead of clicking through ten steps, you press one shortcut or one button and Excel does all ten for you, the same way every time.</p>
<p><b>VBA</b> (Visual Basic for Applications) is the programming language those instructions are written in. It is built into desktop Microsoft Office, so you do not need to install anything extra. When you record a macro, Excel writes VBA code for you in the background. When you want more control, you write or edit that code yourself.</p>
<p>Good first candidates for a macro are tasks that are:</p>
<ul>
<li><b>Repetitive:</b> done daily, weekly or for every new file.</li>
<li><b>Rule-based:</b> the steps are the same each time, with no judgement involved.</li>
<li><b>Error-prone by hand:</b> copying, formatting or checking many rows.</li>
</ul>

<h2>Step 1: Show the Developer tab</h2>
<p>The macro tools live on the <b>Developer</b> tab, which Excel hides by default. To show it:</p>
<ol>
<li>Go to <b>File &gt; Options &gt; Customize Ribbon</b>.</li>
<li>In the list on the right, tick <b>Developer</b>.</li>
<li>Click <b>OK</b>.</li>
</ol>
<p>You now have buttons for Record Macro, Macros, Visual Basic and Macro Security. You only need to do this once.</p>

<h2>Step 2: Record your first macro</h2>
<p>Recording is the easiest way to start, because Excel turns your clicks into code. Try this with any small table that has headings in row 1:</p>
<ol>
<li>Click any cell in the table.</li>
<li>On the Developer tab, click <b>Record Macro</b>.</li>
<li>Give it a name without spaces, such as <code>FormatReport</code>, and optionally a shortcut key.</li>
<li>Make the heading row bold, give it a fill colour, then select the columns and AutoFit their widths.</li>
<li>Click <b>Stop Recording</b>.</li>
</ol>
<p>Now open a fresh copy of the report, press <b>Alt + F8</b>, choose <code>FormatReport</code> and click <b>Run</b>. The formatting appears in a moment.</p>
<h3>Save the file the right way</h3>
<p>A normal <b>.xlsx</b> workbook cannot store macros. Use <b>File &gt; Save As</b> and choose <b>Excel Macro-Enabled Workbook (*.xlsm)</b>, or your macro will be lost when you close the file.</p>
<h3>Absolute or relative references</h3>
<p>By default the recorder remembers exact cell addresses. If you want the macro to work from whichever cell is selected, turn on <b>Use Relative References</b> on the Developer tab before you record.</p>

<h2>Step 3: Read and tidy the code</h2>
<p>Press <b>Alt + F11</b> to open the Visual Basic Editor. Your macro is in a module under the workbook's name in the Project window. Recorded code works, but it is usually long, because it records every selection and scroll. A cleaned-up version of the formatting macro might look like this:</p>
<pre><code>Sub FormatReport()
    With ActiveSheet.Range("A1").CurrentRegion
        .Rows(1).Font.Bold = True
        .Rows(1).Interior.Color = RGB(221, 235, 247)
        .Columns.AutoFit
    End With
End Sub</code></pre>
<p>Here is what each part does:</p>
<ul>
<li><code>Sub FormatReport()</code> and <code>End Sub</code> mark the start and end of the macro.</li>
<li><code>Range("A1").CurrentRegion</code> means the whole block of data around cell A1, however many rows it has today.</li>
<li><code>With ... End With</code> lets you apply several settings to the same range without repeating its name.</li>
<li><code>RGB(221, 235, 247)</code> is a light blue fill, written as red, green and blue values.</li>
</ul>
<p>Because it uses <code>CurrentRegion</code> instead of fixed addresses, this version keeps working when next week's report has more rows. That is the first habit worth learning: make your macro adapt to the data, not to one particular file.</p>

<h2>Step 4: Write a macro with a loop</h2>
<p>The recorder cannot make decisions, so this is where writing your own VBA starts to pay off. Suppose column A has product names and column C has units sold, starting in row 2. You want every product that sold fewer than 100 units highlighted in yellow:</p>
<pre><code>Sub HighlightLowSales()
    Dim lastRow As Long, r As Long
    lastRow = Cells(Rows.Count, "A").End(xlUp).Row

    For r = 2 To lastRow
        If Not IsEmpty(Cells(r, "C").Value) Then
            If Cells(r, "C").Value &lt; 100 Then
                Cells(r, "C").Interior.Color = vbYellow
            End If
        End If
    Next r
End Sub</code></pre>
<p>Walk through it once with a small example. If the data runs from row 2 to row 6, <code>lastRow</code> becomes 6, because <code>End(xlUp)</code> jumps from the bottom of the sheet up to the last filled cell in column A. The loop then checks rows 2, 3, 4, 5 and 6 in turn. A row with 80 units is highlighted, a row with 150 is left alone, and a blank cell is skipped instead of being treated as zero.</p>
<p>The same pattern of finding the last row, looping and checking a condition sits behind a large share of everyday Excel automation: flagging overdue invoices, marking absentees, or copying matching rows to another sheet. For more loop types, see <a href="/blog/vba-loops-explained-with-examples">VBA loops explained with examples</a>.</p>

<h2>Common beginner mistakes to avoid</h2>
<ul>
<li><b>No backup:</b> actions done by a macro usually cannot be reversed with Ctrl + Z. Test on a copy of your file first.</li>
<li><b>Hard-coded ranges:</b> code like <code>Range("A2:C50")</code> breaks when the data grows. Find the last row instead, as in the loop above.</li>
<li><b>Too much Select and Activate:</b> recorded code selects cells before changing them. Working on ranges directly is shorter, faster and less fragile.</li>
<li><b>Saving as .xlsx:</b> the macros are removed. Always use .xlsm for macro workbooks.</li>
<li><b>Ignoring security:</b> only enable macros in files you trust. Excel's security settings, under <b>Developer &gt; Macro Security</b>, exist because macros can also be misused.</li>
<li><b>Skipping variable declarations:</b> add <code>Option Explicit</code> at the top of each module so that a misspelt variable name raises an error instead of quietly creating a new one.</li>
</ul>
<p>If you are still building your Excel speed, our list of <a href="/blog/excel-shortcuts-for-mis">Excel shortcuts every MIS professional should know</a> is a good companion to this guide.</p>

<h2>Learning VBA properly with MARS</h2>
<p>Recording macros gets you started, but real automation needs a working knowledge of the language. The MARS <a href="/course/vba-macros">VBA/Macros</a> course covers the VBA editor, modules, objects, properties and methods; variables, data types and user-defined functions; IF, Select Case and loops; workbook, worksheet, range and chart objects; user forms for data entry; custom ribbon tabs and Excel add-ins; and error handling and report automation.</p>
<p>The course runs for 2.5 months (24 hours) and is available online or in the classroom in Kolkata. If you also want VBA as part of a wider reporting role, it is one of the modules in our MIS programs, which you can compare on the <a href="/courses">Courses</a> page.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need programming experience to learn Excel VBA?</h3>
<p>No. A good working knowledge of Excel is enough. Most beginners start by recording macros and reading the code, then move on to writing loops and conditions once the basic structure makes sense.</p>
<h3>Do macros work in Excel on the web or Google Sheets?</h3>
<p>VBA macros run in desktop Excel. Excel for the web does not run them, and Google Sheets uses a different language, Google Apps Script, for automation.</p>
<h3>What is the difference between recording a macro and writing VBA?</h3>
<p>Recording copies your exact clicks into code, which suits simple, fixed tasks. Writing VBA lets you add decisions, loops, user input and error handling, so the macro can deal with data that changes from week to week.</p>
`
  },
  {
    slug: 'data-analytics-for-beginners-roadmap',
    title: 'Data analytics for beginners: a step-by-step learning roadmap',
    cat: 'Data & Analytics',
    course: 'Data Analytics',
    date: '2026-12-06',
    read: 6,
    excerpt: 'New to data analytics? A beginner roadmap: the six-step analytics process, which tools to learn in what order, a worked example and mistakes to avoid.',
    body: `
<p>Every business collects data now: sales bills, attendance sheets, website visits, stock registers. Yet most of it sits unused in spreadsheets, because nobody has the time or the skills to turn it into answers. That gap is why so many students and working professionals want to learn <b>data analytics</b>, and why so many of them get stuck on the first question: where do I start?</p>
<p>This guide gives you a clear starting point. It explains what data analytics involves in practice, the six steps every analysis follows, which tools to learn and in what order, one business question solved in four different tools, and the mistakes that slow beginners down.</p>

<h2>What data analytics means in practice</h2>
<p>Data analytics is the work of collecting, cleaning and studying data to answer business questions, and then presenting the answer so that people can act on it. It is not only about software. The real skill is turning a vague question such as "why are sales down?" into numbers you can check.</p>
<p>Analysts usually describe four levels of analytics:</p>
<ul>
<li><b>Descriptive:</b> what happened? (Sales were lower in March than in February.)</li>
<li><b>Diagnostic:</b> why did it happen? (Two large customers in the East region ordered less.)</li>
<li><b>Predictive:</b> what is likely to happen next? (If the trend continues, April may also be lower.)</li>
<li><b>Prescriptive:</b> what should we do about it? (Follow up with those two customers this week.)</li>
</ul>
<p>Most entry-level analyst work is descriptive and diagnostic. That is good news for beginners, because those two levels depend far more on solid Excel, SQL and reporting skills than on advanced mathematics.</p>

<h2>The data analytics process in six steps</h2>
<p>Whatever tool you use, a good analysis follows the same path.</p>
<h3>1. Ask the right question</h3>
<p>Agree on exactly what you need to find out, and for whom. "Which region's sales fell most in March compared with February?" is far more useful than "analyse the sales data".</p>
<h3>2. Collect the data</h3>
<p>Find where the data lives: an export from billing software, a database table, or a Google Sheet filled in through a form. Note the period it covers and who owns it.</p>
<h3>3. Clean the data</h3>
<p>Remove duplicates, fix inconsistent spellings ("Laptop", "laptop " and "Lap top" should be one product), convert text that looks like numbers into real numbers, and decide what to do with blanks. This step often takes the most time, and it decides whether your answer can be trusted.</p>
<h3>4. Analyse</h3>
<p>Summarise, compare, group and filter: totals by month, averages by product, growth compared with last year, the top ten customers. This is where formulas, pivot tables and queries come in.</p>
<h3>5. Visualise</h3>
<p>Turn the result into a chart or dashboard that answers the question at a glance. A simple bar chart that everyone understands beats a complicated one that nobody reads.</p>
<h3>6. Share and act</h3>
<p>Explain what the numbers mean, what you recommend and where the data has limits. An analysis only creates value when someone acts on it.</p>

<h2>Your learning roadmap: which tools, in which order</h2>
<p>Beginners often start with Python because it sounds the most impressive, then give up when the basics feel hard. A more reliable order builds each skill on the one before it.</p>
<ol>
<li><b>Excel first.</b> Formulas such as SUMIFS, COUNTIFS and XLOOKUP, data cleaning and pivot tables teach you how to think about data, and most companies still run many of their reports in Excel. If you are starting here, our guide to <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a> is a good first read.</li>
<li><b>SQL next.</b> Business data usually lives in databases. SQL lets you pull exactly the rows you need and summarise very large tables quickly.</li>
<li><b>Power BI for dashboards.</b> Once you can prepare data, a BI tool turns it into interactive reports that refresh automatically. Our article <a href="/blog/power-bi-for-beginners">Power BI for beginners</a> explains what that involves.</li>
<li><b>Statistics.</b> Averages, spread, distributions and probability help you judge whether a change is real or just normal ups and downs.</li>
<li><b>Python.</b> With pandas and charting libraries you can automate repetitive analysis, handle very large files and explore data in ways spreadsheets find difficult.</li>
</ol>
<p>You do not have to master one tool before touching the next, but this order keeps every step useful at work while you are still learning.</p>

<h2>A worked example: one question, four tools</h2>
<p>Suppose you have a sales table with the columns Region, Month and Amount, and your manager asks: <b>which region had the highest sales in March?</b> Here is the same answer in each tool.</p>
<h3>Excel</h3>
<p>For one region, with Region in column A, Month in column B and Amount in column C (rows 2 to 500):</p>
<pre><code>=SUMIFS(C2:C500, A2:A500, "East", B2:B500, "Mar")</code></pre>
<p>For all regions at once, a pivot table with Region in Rows, Month in Filters (set to Mar) and Sum of Amount in Values gives the full answer in seconds.</p>
<h3>SQL</h3>
<pre><code>SELECT region, SUM(amount) AS total_sales
FROM sales
WHERE month = 'Mar'
GROUP BY region
ORDER BY total_sales DESC;</code></pre>
<h3>Power BI</h3>
<p>Load the table, add a bar chart with Region on the axis and Amount as the value, then add a slicer for Month. Selecting Mar in the slicer ranks the regions instantly, and the chart updates every time the data refreshes.</p>
<h3>Python (pandas)</h3>
<pre><code>import pandas as pd

df = pd.read_excel("sales.xlsx")
march = df[df["Month"] == "Mar"]
print(march.groupby("Region")["Amount"].sum().sort_values(ascending=False))</code></pre>
<p>All four give the same answer. What changes is scale and automation: Excel is quickest for a one-off check, SQL handles big databases, Power BI suits reports that people open every week, and Python suits repeatable analysis on large or messy files.</p>

<h2>Skills that matter as much as the tools</h2>
<ul>
<li><b>Business sense:</b> know what the numbers mean for the business, such as margin, stock, attendance or collections.</li>
<li><b>Checking your work:</b> cross-check totals against the source before you share any report.</li>
<li><b>Clear communication:</b> lead with the answer, then show the evidence, in plain language.</li>
<li><b>Curiosity:</b> when a number looks odd, find out why before moving on.</li>
<li><b>Data hygiene:</b> one header row, consistent formats and no merged cells in raw data.</li>
</ul>

<h2>Common beginner mistakes to avoid</h2>
<ul>
<li>Skipping data cleaning and trusting the first total you get.</li>
<li>Learning tools without practising on real business questions.</li>
<li>Building charts that look impressive but answer nothing.</li>
<li>Jumping to Python before Excel and SQL feel comfortable.</li>
<li>Presenting numbers without saying what action they suggest.</li>
</ul>

<h2>Learning data analytics with MARS</h2>
<p>The MARS <a href="/course/data-analytics">Data Analytics course</a> follows this roadmap over 10 months (112 hours): Advanced Excel with pivot tables and dashboards, Excel VBA and macro automation, Power BI data modelling, DAX and interactive reports, SQL queries, joins, views and transactions, statistics and probability for analytics, and Python with Pandas, NumPy, Matplotlib and Seaborn. It ends with an exploratory data analysis project. Classes run live online or in the classroom in Kolkata. If you also want AI tools for formulas, code and reports, the <a href="/course/data-analytics-with-ai">Data Analytics with AI</a> program adds them.</p>

<h2>Frequently asked questions</h2>
<h3>Do I need to know coding to start learning data analytics?</h3>
<p>No. Most people start with Excel, which needs no coding at all. SQL and Python come later, and both can be learnt from the basics with regular practice.</p>
<h3>Is Excel enough to work in data analytics?</h3>
<p>Excel covers a lot of day-to-day reporting, and many analyst roles use it heavily. Adding SQL and a BI tool such as <a href="/course/power-bi">Power BI</a> widens the work you can take on, especially with larger data.</p>
<h3>Can I learn data analytics online?</h3>
<p>Yes. Live online classes suit analytics well, because you practise on your own computer with the same kind of files and tools you will use at work.</p>
`
  },
  {
    slug: 'data-analytics-vs-data-analysis',
    title: 'Data analytics vs data analysis: what is the difference?',
    cat: 'Data & Analytics',
    course: 'Data Analytics with AI',
    date: '2026-12-06', updated: '2026-12-27',
    read: 6,
    excerpt: 'Data analytics vs data analysis: a short answer, a comparison table, one worked example, how the data analyst role fits in and which skills to learn first.',
    body: `
<p><b>Short answer:</b> data analysis means examining data to answer a question. Data analytics is the wider process around it, from collecting and cleaning data to dashboards and forecasts. A data analyst is the person who does this work.</p>
<table><thead><tr><th>Point</th><th>Data analysis</th><th>Data analytics</th></tr></thead><tbody><tr><td>What it is</td><td>One activity</td><td>The complete process</td></tr><tr><td>Main question</td><td>What happened, and why?</td><td>What happened, why, and what next?</td></tr><tr><td>How often</td><td>Often a one-time answer</td><td>Repeated, with reports that refresh</td></tr><tr><td>Common tools</td><td>Excel</td><td>Excel, SQL, Power BI, Python</td></tr><tr><td>Result</td><td>A finding</td><td>Findings, dashboards and forecasts</td></tr><tr><td>Example</td><td>Why did sales fall in May?</td><td>A sales dashboard updated every week</td></tr></tbody></table>
<p>Open a few job posts and you will see "data analysis" in one and "data analytics" in the next, often describing almost the same work. Students often ask which one they should learn, and working professionals wonder whether the Excel reports they already make count as either. The confusion is understandable, because the two terms overlap a lot.</p>
<p>This article explains <b>data analytics vs data analysis</b> in plain words: what each term means, where they differ, one example seen both ways, the roles that use them, and which skills to learn first.</p>

<h2>What is data analysis?</h2>
<p>Data analysis is the act of examining a set of data to answer a specific question. You take the data you have, organise it, summarise it and look for patterns, differences or problems.</p>
<p>Typical data analysis tasks include:</p>
<ul>
<li>Calculating totals, averages and growth for a period.</li>
<li>Comparing branches, products, months or teams.</li>
<li>Finding outliers, such as an invoice ten times larger than usual.</li>
<li>Spotting a pattern, such as attendance dropping every Monday.</li>
</ul>
<p>The result is usually an answer to a question, for example: "sales in the East fell because two large customers ordered less".</p>

<h2>What is data analytics?</h2>
<p>Data analytics is the wider discipline that data analysis sits inside. It covers the whole cycle: deciding which questions matter, collecting and cleaning data from different sources, analysing it, automating reports, presenting results in dashboards and, at more advanced levels, estimating what is likely to happen next.</p>
<p>Put simply, data analysis is one activity, while data analytics is the complete process, together with the tools and methods around it. Every data analytics project includes data analysis, but a one-off analysis in a spreadsheet is not a full analytics process.</p>

<h2>Data analyst vs data analytics: are they the same?</h2>
<p>No. <b>Data analytics</b> is the field of work, and a <b>data analyst</b> is a job title in that field. It is similar to accounting and accountant. A data analyst may do a one-time analysis in the morning and build an automatic dashboard in the afternoon, so the same person often does both.</p>

<h2>Four questions that show the difference</h2>
<p>Analytics work is often described by the question it answers. Take a coaching centre that tracks its admissions:</p>
<ol>
<li><b>Descriptive:</b> how many students joined each month?</li>
<li><b>Diagnostic:</b> why did fewer students join in June?</li>
<li><b>Predictive:</b> how many are likely to join next month?</li>
<li><b>Prescriptive:</b> which batch timings should we add to fill more seats?</li>
</ol>
<p>Data analysis usually covers the first two. Data analytics covers all four, although many teams spend most of their time on the first two as well.</p>

<h2>One example, seen both ways</h2>
<p>A distributor notices that customers paid more slowly last quarter.</p>
<h3>As data analysis</h3>
<p>You export the invoices to Excel and work out how many days each invoice took to be paid. With the invoice date in B2 and the payment date in C2, the formula is:</p>
<pre><code>=C2-B2</code></pre>
<p>Format the result as a number, copy it down, then use a pivot table to average the days by customer. You find that five customers account for most of the delay, and you share that finding with the accounts team.</p>
<h3>As data analytics</h3>
<p>You set up a process instead. Every week, invoice and payment data is pulled from the database with SQL, cleaned automatically and loaded into a Power BI dashboard showing average days to pay by customer and month. Managers spot slow payers early, and you use past payment patterns to flag customers who are likely to pay late next month.</p>
<p>The first approach answers this quarter's question. The second keeps answering it every week, without starting from zero.</p>

<h2>Where the roles fit</h2>
<ul>
<li><b>Data analyst:</b> cleans and analyses data and builds reports and dashboards, usually in Excel, SQL and a BI tool, sometimes with Python.</li>
<li><b>MIS executive or MIS analyst:</b> owns regular business reports, often in Excel and Power BI, with a strong focus on accuracy and automation.</li>
<li><b>Business analyst:</b> connects business needs with data and systems, using analysis to define problems and requirements.</li>
<li><b>Data scientist:</b> goes deeper into statistics, machine learning and programming to build predictive models.</li>
</ul>
<p>Job titles vary a lot between companies, so read the list of tasks in a job post rather than relying on the title alone.</p>

<h2>Which skills should you learn first?</h2>
<p>Because data analysis is the core of data analytics, start with the skills that make you good at analysis, then add the tools that make it repeatable:</p>
<ol>
<li><b>Excel:</b> formulas, lookups, data cleaning and pivot tables.</li>
<li><b>SQL:</b> pulling and summarising data from databases.</li>
<li><b><a href="/course/power-bi">Power BI</a>:</b> dashboards that refresh automatically.</li>
<li><b>Statistics:</b> knowing when a difference is meaningful and when it is noise.</li>
<li><b>Python:</b> automating and scaling your analysis.</li>
</ol>
<p>For a fuller step-by-step plan with a worked example, read our <a href="/blog/data-analytics-for-beginners-roadmap">data analytics roadmap for beginners</a>.</p>

<h2>How MARS teaches the full cycle</h2>
<p>The MARS <a href="/course/data-analytics-with-ai">Data Analytics with AI</a> program covers both sides over 12 months (120 hours): Advanced Excel, VBA automation and dashboards, Power BI and SQL for analytics, Python for data analysis and visualisation, statistics and exploratory data analysis, and AI tools such as ChatGPT and Claude for formulas, code, insights and reports. It ends with a capstone project with AI-assisted reporting. The 10-month <a href="/course/data-analytics">Data Analytics course</a> covers the same core tools without the AI module. Both run live online or in our Kolkata classroom.</p>

<h2>Frequently asked questions</h2>
<h3>Is data analysis the same as data analytics?</h3>
<p>Not exactly. Data analysis is examining data to answer a question. Data analytics is the wider process around it, including collecting, cleaning, automating, presenting and sometimes predicting. In everyday job posts the two terms are often used interchangeably.</p>
<h3>Which should a beginner learn first?</h3>
<p>Start with data analysis skills in Excel, because every analytics task depends on them. Then add SQL and Power BI to make your work repeatable, and Python when you need more scale.</p>
<h3>Can I move into data analytics from a non-technical background?</h3>
<p>Yes. Many people move into analytics from commerce, accounts, sales or operations. The business knowledge from those roles is valuable, and the technical tools can be learnt step by step.</p>
`
  },
  {
    slug: 'basic-computer-skills-for-beginners',
    title: 'Basic computer skills for beginners: checklist and 4-week plan',
    cat: 'Office & Productivity',
    course: 'Basics of Computer',
    date: '2026-12-06', updated: '2026-12-27',
    read: 7,
    excerpt: 'Basic computer skills for beginners: a checklist to test yourself, simple steps for files, email and PDFs, key shortcuts and a 4-week practice plan.',
    body: `
<p>Job forms, college admissions, bank services and school work often need a computer now. If nobody taught you properly, that can feel stressful. You may not know where a file went, or how to send a document without help.</p>
<p><b>Short answer:</b> the basic computer skills to learn first are using the mouse, keyboard and Windows, saving and finding files, using the internet and email safely, typing a simple document in Word and adding numbers in Excel. Learn them in that order. This guide gives you a checklist, exact steps for the tasks people find hardest, and a 4-week practice plan.</p>

<h2>Basic computer skills checklist</h2>
<p>Try each task without help. Start your learning at the first one you cannot do.</p>
<table><thead><tr><th>Skill</th><th>You know it when you can</th></tr></thead><tbody><tr><td>Mouse, keyboard and Windows</td><td>Open two programs and switch between them</td></tr><tr><td>Files and folders</td><td>Save a file in a folder you chose, close it and find it again</td></tr><tr><td>Internet</td><td>Open a website by typing its address and download a file</td></tr><tr><td>Email</td><td>Send a message with an attachment</td></tr><tr><td>Online safety</td><td>Recognise a message that wants your OTP or password</td></tr><tr><td>Word</td><td>Type a one-page letter and save it as a PDF</td></tr><tr><td>Excel</td><td>Add a list of numbers with a formula</td></tr></tbody></table>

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

<h2>Three tasks people find hardest, step by step</h2>
<h3>Find a file you have lost</h3>
<ol>
<li>Press <b>Windows key + E</b> to open File Explorer.</li>
<li>Open the <b>Downloads</b> folder first, because files from the internet and email usually go there.</li>
<li>If it is not there, click the search box and type part of the file name.</li>
<li>Still missing? Look in the <b>Recycle Bin</b>. Right-click the file and choose Restore.</li>
</ol>
<h3>Send a document by email</h3>
<ol>
<li>Open your email and start a new message.</li>
<li>Type the email address, a clear subject and a short message.</li>
<li>Click the paperclip, choose the file and wait until it finishes uploading.</li>
<li>Read the address once more, then send. Check the Sent folder to confirm it has gone.</li>
</ol>
<h3>Save a Word letter as a PDF</h3>
<ol>
<li>Press <b>F12</b> to open Save As. On some laptops, press Fn + F12.</li>
<li>Choose the folder and type a clear name, such as "Job application Asha Sen".</li>
<li>In <b>Save as type</b>, choose PDF and select Save.</li>
</ol>
<p>A PDF keeps its layout on other computers and phones, so it is a good choice for applications.</p>

<h2>A worked example: your first Excel formula</h2>
<p>Suppose you want to total a week of household expenses. Type the items in column A and the amounts in column B:</p>
<pre><code>     A            B
1    Item         Amount
2    Milk         420
3    Vegetables   650
4    Electricity  1200
5    Mobile       299
6    Total        =SUM(B2:B5)</code></pre>
<p>Click cell B6, type <code>=SUM(B2:B5)</code> and press Enter. Excel shows 2569, the total of the four amounts. Change any amount and the total updates automatically. That one idea, that a formula recalculates when the data changes, is the foundation of everything people do in Excel. When you are ready for more, try our <a href="/blog/household-budget-in-excel-for-homemakers">household budget in Excel</a>.</p>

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
<p>That depends on your goal. For office work, see our <a href="/blog/ms-office-skills-checklist-for-jobs">MS Office skills checklist</a>, then choose MS Office or Advanced Excel. For accounting, a <a href="/course/tally">Tally Prime course</a> is a popular choice, and for reporting roles, Excel followed by Power BI is a common path.</p>
`
  },
  {
    slug: 'power-bi-for-beginners',
    title: 'Power BI for beginners: build your first report step by step',
    cat: 'Data & Analytics',
    course: 'Power BI',
    date: '2026-12-05', updated: '2026-12-27',
    read: 5,
    excerpt: 'Power BI for beginners: build your first report with a small sales table and three simple measures, avoid a common filter mistake and see what to learn next.',
    body: `
<p>If you build reports in Excel today, you know the routine: copy data from three systems, clean it, paste it into a template, fix the formulas that broke and send it out. Next month you do it all again. <b>Power BI</b> is built to end that routine. You set the report up once, and a refresh brings in the new data.</p>
<p><b>Short answer:</b> to start with Power BI, install the free Power BI Desktop on a Windows computer, load one clean Excel table, write two or three measures and add a few charts. This guide takes you through that first report, shows a filter mistake that catches many beginners, and explains what to learn next.</p>

<h2>What is Power BI?</h2>
<p>Power BI is a set of Microsoft tools for turning raw data into interactive reports. You will mostly use two parts:</p>
<ul>
<li><b>Power BI Desktop:</b> a free Windows application where you connect to data, clean it, build the model and design the report.</li>
<li><b>Power BI Service:</b> the online platform where reports are published, shared and refreshed.</li>
</ul>

<h2>Build your first Power BI report</h2>
<p>Type this small table in Excel, select it, press <b>Ctrl + T</b>, name the table <b>Sales</b> on the Table Design tab and save the file.</p>
<table><thead><tr><th>Date</th><th>Region</th><th>Product</th><th>Amount</th></tr></thead><tbody><tr><td>12-Apr-2026</td><td>North</td><td>Keyboard</td><td>12000</td></tr><tr><td>18-Apr-2026</td><td>North</td><td>Monitor</td><td>38000</td></tr><tr><td>07-May-2026</td><td>South</td><td>Keyboard</td><td>9000</td></tr><tr><td>21-May-2026</td><td>East</td><td>Monitor</td><td>27000</td></tr><tr><td>03-Jun-2026</td><td>North</td><td>Keyboard</td><td>14000</td></tr></tbody></table>
<h3>Step 1: Load the data</h3>
<p>In Power BI Desktop, choose <b>Home</b>, then <b>Excel workbook</b>, and pick your file. Tick the Sales table and select <b>Transform Data</b>. In Power Query, check that Date is a date and Amount is a number. Then select <b>Close &amp; Apply</b>.</p>
<h3>Step 2: Write three measures</h3>
<p>Right-click the Sales table, choose <b>New measure</b> and enter these one at a time:</p>
<pre><code>Total Sales = SUM(Sales[Amount])

North Sales = CALCULATE([Total Sales], Sales[Region] = "North")

Region Share = DIVIDE([Total Sales],
    CALCULATE([Total Sales], ALL(Sales[Region])))</code></pre>
<p>Format Region Share as a percentage.</p>
<h3>Step 3: Add the visuals</h3>
<ol>
<li>Add a <b>card</b> with Total Sales. It should show 1,00,000, although Power BI may shorten it to 100K.</li>
<li>Add a <b>table</b> with Region, Total Sales and Region Share.</li>
<li>Add a <b>bar chart</b> with Product and Total Sales.</li>
<li>Add a <b>slicer</b> with Region.</li>
</ol>
<p>Check your table against these figures before you go further:</p>
<table><thead><tr><th>Region</th><th>Total Sales</th><th>Region Share</th></tr></thead><tbody><tr><td>East</td><td>27000</td><td>27%</td></tr><tr><td>North</td><td>64000</td><td>64%</td></tr><tr><td>South</td><td>9000</td><td>9%</td></tr><tr><td>Total</td><td>100000</td><td>100%</td></tr></tbody></table>

<h2>The filter mistake that surprises beginners</h2>
<p>Now add a card with North Sales and choose <b>South</b> in the slicer. Total Sales changes to 9000, but North Sales still shows 64000. Nothing is broken. When you write a condition on a column inside <b>CALCULATE</b>, it replaces the filter that the slicer placed on that column.</p>
<p>If you want the measure to respect the slicer as well, write it like this:</p>
<pre><code>North Sales = CALCULATE([Total Sales],
    KEEPFILTERS(Sales[Region] = "North"))</code></pre>
<p>Now choosing South shows a blank, because no sale is both South and North. Understanding this one example makes the rest of DAX much easier.</p>

<h2>What to learn next</h2>
<table><thead><tr><th>Skill</th><th>What it lets you do</th></tr></thead><tbody><tr><td>Power Query</td><td>Clean files, combine monthly sheets, and repeat the same steps on refresh</td></tr><tr><td>Data model</td><td>Connect Sales, Products, Customers and Dates in a star schema</td></tr><tr><td>DAX</td><td>Calculate year-to-date, growth, rankings and shares</td></tr><tr><td>Report design</td><td>Use drill-down, drill-through, bookmarks and tooltips</td></tr><tr><td>Sharing and security</td><td>Publish, schedule refresh, and use row-level security so each manager sees only their own data</td></tr></tbody></table>
<p>Learn them in this order. A report built on messy data or a poor model gives trouble later, however good the charts look.</p>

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
<h2>How long does it take to learn Power BI?</h2>
<p>You can finish the small report above in one sitting. Being able to clean, model and present real business data takes regular practice over a few weeks or months. The MARS <a href="/course/power-bi">Power BI course in Kolkata</a> runs for about 2.5 months (22 hours of live training), online or in the classroom in Kolkata, and covers all these skills using practice files and real business examples. If you come from Excel reporting, our <a href="/blog/mis-course-skills-tools-careers">guide to MIS skills and tools</a> shows where Power BI fits.</p>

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
    date: '2026-12-05', updated: '2026-12-27',
    read: 4,
    excerpt: 'XLOOKUP vs VLOOKUP explained with examples: a comparison table, left lookups, two conditions, slabs, common errors and which one to use in your Excel version.',
    body: `
<p>If you work with reports, you look things up all day: a price for a product code, a manager for an employee ID, a region for a customer. For years <b>VLOOKUP</b> was the answer. Newer versions of Excel give you <b>XLOOKUP</b>, which is simpler and safer.</p>
<p><b>Short answer:</b> use XLOOKUP if everyone who opens the file has Excel 2021, Excel 2024, Microsoft 365 or Excel for the web. Use VLOOKUP or INDEX-MATCH if the file must work in Excel 2019 or older.</p>

<h2>XLOOKUP vs VLOOKUP at a glance</h2>
<table><thead><tr><th>Point</th><th>VLOOKUP</th><th>XLOOKUP</th></tr></thead><tbody><tr><td>Default match</td><td>Approximate, unless you type FALSE</td><td>Exact</td></tr><tr><td>Look to the left</td><td>No</td><td>Yes</td></tr><tr><td>After inserting a column</td><td>Can return the wrong field</td><td>Still correct</td></tr><tr><td>If nothing is found</td><td>#N/A, needs IFERROR or IFNA</td><td>Your own message, built in</td></tr><tr><td>Find the last match</td><td>No</td><td>Yes</td></tr><tr><td>Return several columns</td><td>One formula for each</td><td>One formula</td></tr><tr><td>Works in Excel 2019 and older</td><td>Yes</td><td>No</td></tr></tbody></table>

<h2>The same lookup, both ways</h2>
<p>Suppose this product list is on a sheet called Products, in columns A to D, with headings in row 1:</p>
<table><thead><tr><th>Code</th><th>Product</th><th>Category</th><th>Price</th></tr></thead><tbody><tr><td>P101</td><td>Keyboard</td><td>Accessories</td><td>850</td></tr><tr><td>P102</td><td>Mouse</td><td>Accessories</td><td>450</td></tr><tr><td>P103</td><td>Monitor</td><td>Display</td><td>9500</td></tr><tr><td>P104</td><td>Webcam</td><td>Accessories</td><td>1900</td></tr></tbody></table>
<p>On your report sheet, cell A2 contains P103. Both formulas return <b>9500</b>:</p>
<pre><code>=VLOOKUP(A2, Products!A2:D5, 4, FALSE)
=XLOOKUP(A2, Products!A2:A5, Products!D2:D5, "Not found")</code></pre>
<p>VLOOKUP counts to the 4th column. XLOOKUP points straight at the code column and the price column. That is why adding a column in the middle breaks the first formula and not the second. When you copy either formula down, add dollar signs to the ranges, such as <code>Products!$A$2:$A$5</code>.</p>

<h2>Five things XLOOKUP does better</h2>
<h3>1. Look to the left</h3>
<p>You know the product name and need its code, which is in the column before it:</p>
<pre><code>=XLOOKUP("Webcam", Products!B2:B5, Products!A2:A5)</code></pre>
<p>The result is <b>P104</b>. VLOOKUP cannot do this without rearranging the data.</p>
<h3>2. Return the whole record</h3>
<pre><code>=XLOOKUP("P103", Products!A2:A5, Products!B2:D5)</code></pre>
<p>One formula fills three cells: Monitor, Display and 9500. Keep the cells to the right empty, or Excel shows a #SPILL! error.</p>
<h3>3. Match on two conditions</h3>
<p>With region in column A, month in column B and sales in column C:</p>
<pre><code>=XLOOKUP(1, (A2:A5="East")*(B2:B5="May"), C2:C5)</code></pre>
<p>Each test gives TRUE or FALSE, and multiplying them gives 1 only where both are true. XLOOKUP then finds that 1.</p>
<h3>4. Find the right slab</h3>
<p>If F2:F4 holds 0, 50000 and 100000, and G2:G4 holds 0%, 2% and 5%, this finds the rate for sales of 72000:</p>
<pre><code>=XLOOKUP(72000, F2:F4, G2:G4, , -1)</code></pre>
<p>The -1 means "exact match, or the next smaller value", so the result is <b>2%</b>.</p>
<h3>5. Find the latest entry</h3>
<p>If a customer appears many times and the newest entry is at the bottom, search from the end:</p>
<pre><code>=XLOOKUP(A2, Orders!A:A, Orders!C:C, "No orders", 0, -1)</code></pre>

<h2>When VLOOKUP still makes sense</h2>
<p>If your file will be opened in Excel 2019 or older, XLOOKUP shows a #NAME? error when it recalculates. Stay with VLOOKUP, or use <b>INDEX-MATCH</b>, which works in every version and can also look left:</p>
<pre><code>=INDEX(Products!D2:D5, MATCH(A2, Products!A2:A5, 0))</code></pre>
<p>You should also know VLOOKUP because many existing office files use it, and interviewers still ask about it.</p>

<h2>Common lookup errors and how to fix them</h2>
<ul>
<li><b>#N/A when the value is clearly there:</b> one side is a number and the other is text, or there is a stray space. Test with <code>=A2=Products!A2</code>, and clean text with <code>TRIM</code>.</li>
<li><b>#VALUE! in XLOOKUP:</b> the lookup range and the return range are different sizes, such as A2:A5 and D2:D6.</li>
<li><b>Wrong answer in VLOOKUP:</b> the last part is missing, so Excel uses an approximate match. Add FALSE.</li>
<li><b>Only the first match appears:</b> the code is repeated. Both functions return one match, so use <code>FILTER</code> to list them all, or <code>SUMIFS</code> to add them.</li>
</ul>
<p>Lookups on thousands of rows can also make a workbook slow. Turning the source data into a Table with <b>Ctrl + T</b> keeps the ranges exact, and it is one of the habits in our <a href="/blog/excel-shortcuts-for-mis">Excel shortcuts for MIS</a> guide.</p>

<h2>Practise lookups on real reports</h2>
<p>The MARS <a href="/course/advanced-excel">Advanced Excel course</a> covers VLOOKUP, HLOOKUP, INDEX-MATCH and XLOOKUP, along with SUMIFS, dynamic arrays, data cleaning, Pivot Tables and dashboards. It runs for 2.5 months (30 hours), live online from anywhere in India or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Is XLOOKUP available in Excel 2019?</h3>
<p>No. XLOOKUP is available in Excel 2021, Excel 2024, Microsoft 365 and Excel for the web. In Excel 2019 and older, use VLOOKUP or INDEX-MATCH.</p>
<h3>Does Google Sheets have XLOOKUP?</h3>
<p>Yes. Google Sheets supports XLOOKUP as well as VLOOKUP, with the same basic order: what to find, where to look and what to return.</p>
<h3>Should I still learn VLOOKUP?</h3>
<p>Yes. Many office files are built with it, so you need to read and fix it. Learn VLOOKUP first to understand lookups, then use XLOOKUP for new work where your version allows it.</p>
`
  },
  {
    slug: 'excel-shortcuts-for-mis',
    title: '12 Excel shortcuts every MIS professional should know',
    cat: 'Data & Analytics',
    course: 'MIS Specialist',
    date: '2026-12-03', updated: '2026-12-27',
    read: 4,
    excerpt: 'Excel shortcuts for MIS work: 12 keyboard shortcuts in one table, with a short report exercise, tips for F4 and Flash Fill, and answers to common questions.',
    body: `
<p>Most report work is the same few moves repeated: jump to the end of the data, select a block, filter, total and fill a formula down. Doing them from the keyboard saves time every day and keeps your eyes on the numbers.</p>
<p>These are the 12 <b>Excel shortcuts for MIS work</b> to learn first. They are for Excel on Windows. After the list, you will find a short report exercise that uses most of them.</p>

<h2>The 12 shortcuts at a glance</h2>
<table><thead><tr><th>Shortcut</th><th>What it does</th></tr></thead><tbody><tr><td>Ctrl + Arrow key</td><td>Jump to the edge of the data</td></tr><tr><td>Ctrl + Shift + Arrow key</td><td>Select to the edge of the data</td></tr><tr><td>Ctrl + Space, Shift + Space</td><td>Select the whole column, the whole row</td></tr><tr><td>Ctrl + Page Up, Page Down</td><td>Previous sheet, next sheet</td></tr><tr><td>Ctrl + T</td><td>Turn a range into a Table</td></tr><tr><td>Ctrl + Shift + L</td><td>Switch filters on or off</td></tr><tr><td>Ctrl + E</td><td>Flash Fill</td></tr><tr><td>Alt + Enter</td><td>New line inside a cell</td></tr><tr><td>Alt + =</td><td>AutoSum</td></tr><tr><td>F4 while editing a formula</td><td>Change A1 to $A$1, A$1 or $A1</td></tr><tr><td>Ctrl + D, Ctrl + R</td><td>Fill down, fill right</td></tr><tr><td>Ctrl + ;</td><td>Enter today's date</td></tr></tbody></table>

<h2>Move and select</h2>
<p><b>Ctrl + Arrow key</b> stops at the last filled cell before a blank. That makes it a quick check as well: if you press Ctrl + Down Arrow in a full column and stop at row 340 instead of row 2,000, there is a gap in the data.</p>
<p>Add <b>Shift</b> to select while you move. To select a whole block from its first cell, press Ctrl + Shift + Right Arrow, then Ctrl + Shift + Down Arrow.</p>

<h2>Build and clean data</h2>
<p><b>Ctrl + T</b> turns a range into a Table. Formulas, charts and Pivot Tables based on it can then pick up new rows. <b>Ctrl + Shift + L</b> adds or removes filter buttons on an ordinary range.</p>
<p><b>Ctrl + E</b> is useful for splitting or joining text. If column A has full names, type the first name for the first row in column B, move to the next cell and press Ctrl + E. Check the results, because Flash Fill guesses the pattern and does not update when the source changes.</p>

<h2>Formulas and totals</h2>
<p><b>F4</b> prevents one of the most common report errors. Suppose C2 has a sales figure and the total is in C20. To show each row as a share of the total, type:</p>
<pre><code>=C2/$C$20</code></pre>
<p>Click on C20 inside the formula and press F4 once to add both dollar signs. Without them, the next row divides by C21, which is blank, and shows #DIV/0!. On some laptops you need to press <b>Fn + F4</b>.</p>
<p>To fill the formula down, select the cell with the formula and the empty cells below it, then press <b>Ctrl + D</b>.</p>

<h2>Practise them on one small report</h2>
<p>Open any sales list with a heading row and try this without the mouse:</p>
<ol>
<li>Press <b>Ctrl + Home</b> to go to the top, then <b>Ctrl + Down Arrow</b> to see how many rows you have.</li>
<li>Press Ctrl + Home again, then <b>Ctrl + T</b> and Enter to make a Table.</li>
<li>Go to the first empty cell below the sales column and press <b>Alt + =</b>, then Enter.</li>
<li>Add a new column for each row's share of the total, using <b>F4</b> to lock the total.</li>
<li>In an empty cell, type "Report date" and press Tab. Then press <b>Ctrl + ;</b> and Enter.</li>
</ol>
<p>Repeat it until you no longer need to look at the list. For more on working with that data, see <a href="/blog/xlookup-vs-vlookup">XLOOKUP vs VLOOKUP</a>.</p>

<h2>How to make them stick</h2>
<p>Do not try to learn all twelve at once. Pick three you would use today, write them on a note beside your screen and use them for a week. Then add three more. If you repeat a longer set of steps every day, the next stage is to record them as a <a href="/blog/excel-vba-macros-for-beginners">macro</a>.</p>

<h2>Use them in real MIS work</h2>
<p>Speed matters most when the report is also right. The MARS <a href="/course/mis-specialist">MIS Specialist course</a> teaches the full reporting process, from Excel formulas and Pivot Tables to automation and dashboards. If you want Excel alone, start with <a href="/course/advanced-excel">Advanced Excel</a>. Both are available live online or in the classroom in Kolkata.</p>

<h2>Frequently asked questions</h2>
<h3>Which Excel shortcuts should I learn first?</h3>
<p>Start with Ctrl + Arrow key, Ctrl + Shift + Arrow key and F4. You will use them in almost every report.</p>
<h3>Why is F4 not working in Excel?</h3>
<p>F4 changes a cell reference only while you are editing a formula and the cursor is on that reference. Many laptops also need Fn + F4, because the key controls something else, such as sound or brightness.</p>
<h3>Do these shortcuts work in Google Sheets?</h3>
<p>Some do, such as Ctrl + Arrow key, Ctrl + D and F4. Others are different, so check Help and then Keyboard shortcuts in Google Sheets.</p>
`
  },
];
