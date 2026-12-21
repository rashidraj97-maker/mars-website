# MARS Blog: how to write and publish the daily article

One new article is published every day at https://marstraining.in/blog, about a course MARS Training & Solution
currently offers. This file is the brief for whoever (or whatever) writes it. Follow it exactly.

## 1. Pick today's course and topic

1. Course list = the courses currently on the website:
   - `mars website/assets/site.js`, the `COURSES` array: `[category, title, description, level, duration]`.
   - If the Google Sheets connector is available, also read sheet `1EFV31-PdXo3buNVc8SXPXIiPh63RyoY5aTEVUN1wAZA`,
     tab `Courses` (columns: Show, Order, Title, Level, Duration, Fee, Individual Fee, Mode, Badge, Description,
     Highlights (separated by |), Category). Skip rows whose Show is `No`. Use Duration, Mode, Description and
     Highlights as the source for what the MARS course covers. Never publish the Fee columns.
2. Existing articles = `mars website/assets/blog-posts.js` (`window.MARS_POSTS`, newest first). Each has `cat` and `course`.
3. Choose the category with the fewest articles (ties: in this order: Data & Analytics, Office & Productivity,
   AI & Programming, Automation & Google, ERP & Accounting, Career Skills), but never the same category as
   yesterday's article if another category is possible.
4. In that category, choose the first course (in Courses page order) that has no article yet (`course` field).
   When every course in the category has one, write a new angle for the course with the fewest articles.
   Good angles: beginner's guide, "X vs Y" (e.g. Tally vs SAP Business One), career paths after the course,
   interview questions, practice projects, common mistakes, time-saving tips, "is it worth learning in 2027".
   Read the existing titles first: never repeat a title, a topic or the same main keyword.

## 2. Write the article

Audience: students, freshers, working professionals and companies in India (MARS is based in Kolkata and teaches
online across India). Tone: clear, friendly, practical, professional. British/Indian English spelling is fine;
keep it consistent within the article. Credit: the page shows "MARS Training Team" automatically.

Length and shape:
- 800 to 1,300 words. Short paragraphs (2 to 4 sentences).
- Open with the reader's problem in 2 or 3 sentences, then say what the article covers.
- 4 to 7 `<h2>` sections, `<h3>` for steps or sub-points. No `<h1>` (the page adds the title).
- At least one concrete, useful element: a worked example, a formula or code snippet in `<pre><code>`, a checklist,
  or a step-by-step list. The reader should learn something even if they never take the course.
- A short section that relates the topic to the MARS course: what the course covers (from its Description and
  Highlights), duration and mode (online or classroom in Kolkata). One section only, no hard sell.
- End with `<h2>Frequently asked questions</h2>` and 3 questions, each `<h3>` + `<p>`.
- Allowed tags: `p, h2, h3, ul, ol, li, b, i, pre, code, a`. Internal links only: other articles as
  `/blog/<slug>`, courses as `/course/<course-slug>`, or `/courses`. No external links, no images.

SEO:
- `title`: 45 to 65 characters, sentence case, contains the main keyword near the start (e.g. "Tally Prime",
  "SAP FICO", "Power BI"). Specific and honest, no clickbait, no ALL CAPS.
- `slug`: lowercase words joined by dashes, 3 to 7 words, contains the main keyword, unique.
- `excerpt`: 130 to 160 characters, includes the keyword, says what the reader gets (it is the Google snippet).
- Use the keyword naturally in the first paragraph and in one or two headings. Use related terms; never stuff keywords.
- Mention "Kolkata" at most once, naturally (e.g. "online or in the classroom in Kolkata").
- Link to 1 or 2 related existing articles where it genuinely helps.

Accuracy (most important):
- Only state facts you are sure are true and current: software features, menu names, shortcuts, formulas,
  versions, exam names. If unsure, leave it out or phrase it generally. Test formulas mentally on a small example.
- MARS facts only from the website data / sheet: course content, duration, mode. Never invent anything about MARS.
- Do NOT include: fees or prices, discounts, salary figures, job-guarantee or placement-guarantee claims,
  statistics or survey numbers, quotes or testimonials, names of real students or clients, comparisons that
  disparage other institutes, medical/legal/financial advice.

## 3. Add it to the site

1. Add one object at the TOP of `window.MARS_POSTS` in `mars website/assets/blog-posts.js`:
   ```js
   { slug: '...', title: '...', cat: '<exact category>', course: '<exact course title>',
     date: 'YYYY-MM-DD' /* today in India (Asia/Kolkata) */, read: <words/200, rounded>,
     excerpt: '...', body: `...` },
   ```
   `cat` must be one of: Office & Productivity, Data & Analytics, AI & Programming, Automation & Google,
   ERP & Accounting, Career Skills. `course` must match a title on the Courses page exactly.
   Inside the template literal, do not use a backtick or `${`.
2. Run `node tools/build-blog.js` from the repository root. It creates `mars website/blog/<slug>.html` and the article's
   cover picture `mars website/assets/blog-covers/<slug>.svg` (drawn by `tools/blog-covers.js`, chosen from the title,
   course and category: never add photos or outside images), updates the
   Blogs page, the RSS feed and `sitemap.xml`. It stops with an error if the category or slug is wrong: fix and re-run.
3. Check before publishing:
   - `node -e "require('fs'); global.window={}; eval(require('fs').readFileSync('mars website/assets/blog-posts.js','utf8')); console.log(window.MARS_POSTS.length)"` works.
   - The new page exists and contains the title; `sitemap.xml` contains the new URL.
   - Re-read the article once for facts, spelling and anything from the "Do NOT include" list.
4. Publish: commit only the blog files (`mars website/assets/blog-posts.js`, `mars website/blog/`,
   `mars website/assets/blog-covers/`, `mars website/blog.html`, `mars website/sitemap.xml`, `tools/sitemap-dates.json`) with a message like
   `Blog: <title>`, using `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`, then
   `git pull --rebase` and `git push` to `main`. Another session may also push to this repo, so always rebase first.
5. Wait until the deploy check `mars-website` for the new commit is `completed: success`
   (`gh api repos/rashidraj97-maker/mars-website/commits/<sha>/check-runs`).
6. Never change any other website file in the daily run. If something fails and cannot be fixed safely, do not push:
   report what went wrong instead.

## 4. Report

Finish with a short note: the article title, its link `https://marstraining.in/blog/<slug>`, the course and category.
