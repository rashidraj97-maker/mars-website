/* Builds the search-engine-friendly blog from "mars website/assets/blog-posts.js":
 *   blog/<slug>.html   one real page per article (served at https://marstraining.in/blog/<slug>)
 *   blog.html          article cards written into the page (between the BLOG-LIST markers) + SEO tags
 *   blog/feed.xml      RSS feed
 *   sitemap.xml        all main pages + every article;  robots.txt points to it (and to /sitemap-courses.xml, made by worker.js)
 * Run after adding or editing an article:   node tools/build-blog.js
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const covers = require('./blog-covers.js');   // a drawn cover picture for every article (topic from its title, course or category)
const SITE = 'https://marstraining.in', ROOT = path.join(__dirname, '..', 'mars website');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), wr = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };

const window = {}; eval(rd('assets/blog-posts.js'));
const posts = window.MARS_POSTS.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = d => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const url = p => `${SITE}/blog/${p.slug}`;
const CATS = ['Office & Productivity', 'Data & Analytics', 'AI & Programming', 'Automation & Google', 'ERP & Accounting', 'Career Skills'];
const slugOf = t => String(t || '').replace(/\+\+/g, 'pp').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, '-');   // same as the website's /course/<slug> links
posts.forEach(p => { if (!/^[a-z0-9-]+$/.test(p.slug)) throw new Error('Bad slug: ' + p.slug); if (!CATS.includes(p.cat)) throw new Error('Unknown category "' + p.cat + '" in ' + p.slug + ' (use one of: ' + CATS.join(', ') + ')'); });
if (new Set(posts.map(p => p.slug)).size !== posts.length) throw new Error('Two articles have the same slug');
/* ---- cover pictures: assets/blog-covers/<slug>.svg (+ fallback.svg, shown if a picture cannot load) ---- */
const COVER_DIR = path.join(ROOT, 'assets', 'blog-covers'), coverV = {};
fs.mkdirSync(COVER_DIR, { recursive: true });
fs.readdirSync(COVER_DIR).filter(f => f.endsWith('.svg')).forEach(f => fs.unlinkSync(path.join(COVER_DIR, f)));
const putCover = (name, svgText) => { fs.writeFileSync(path.join(COVER_DIR, name + '.svg'), svgText); coverV[name] = crypto.createHash('md5').update(svgText).digest('hex').slice(0, 8); };
putCover('fallback', covers.svgFor('learn', ''));
posts.forEach(p => { p.coverKey = covers.topicOf(p); putCover(p.slug, covers.svgFor(p.coverKey, p.cat)); });
/* Share picture for WhatsApp, Facebook and LinkedIn link previews (they cannot show SVG): assets/blog-covers/share/<slug>-<v>.png, 1200x675.
 * Made with rsvg-convert, or with sharp if that is missing. If neither works, that article keeps the MARS logo as its share picture.
 * SHARE_IMG_LIVE = false: articles keep the logo; test pages /share-preview/<slug> show the new share picture (paste one into WhatsApp). */
const SHARE_IMG_LIVE = false, SHARE_TEST = ['xlookup-vs-vlookup', 'power-bi-for-beginners'];
const SHARE_DIR = path.join(COVER_DIR, 'share'), shareImg = {}, shareWant = new Set();
fs.mkdirSync(SHARE_DIR, { recursive: true });
const okPng = f => fs.existsSync(f) && fs.statSync(f).size > 5000;
const toPng = (svgFile, pngFile) => {
  try { execFileSync('rsvg-convert', ['-w', '1200', '-h', '675', svgFile, '-o', pngFile], { stdio: 'ignore' }); if (okPng(pngFile)) return true; } catch (e) {}
  try { execFileSync(process.execPath, ['-e', "require('sharp')(process.argv[1]).resize(1200, 675).png({ compressionLevel: 9 }).toFile(process.argv[2]).catch(() => process.exit(1))", svgFile, pngFile], { stdio: 'ignore' }); if (okPng(pngFile)) return true; } catch (e) {}
  try { fs.unlinkSync(pngFile); } catch (e) {}
  return false;
};
posts.forEach(p => { const f = `${p.slug}-${coverV[p.slug]}.png`, full = path.join(SHARE_DIR, f); shareWant.add(f);
  if (okPng(full) || toPng(path.join(COVER_DIR, p.slug + '.svg'), full)) shareImg[p.slug] = `${SITE}/assets/blog-covers/share/${f}`; });
fs.readdirSync(SHARE_DIR).filter(f => !shareWant.has(f)).forEach(f => fs.unlinkSync(path.join(SHARE_DIR, f)));
const shareTags = (p, live) => live && shareImg[p.slug] ? `<meta property="og:image" content="${shareImg[p.slug]}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="675">
<meta property="og:image:alt" content="${esc(covers.altFor(p.coverKey))}">` : `<meta property="og:image" content="${SITE}/assets/logo.png">`;
const twCard = (p, live) => live && shareImg[p.slug] ? `<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${shareImg[p.slug]}">` : `<meta name="twitter:card" content="summary">`;
const coverImg = (p, eager) => `<img class="bl-img" src="/assets/blog-covers/${p.slug}.svg?v=${coverV[p.slug]}" alt="${esc(covers.altFor(p.coverKey))}" width="1200" height="675"` +
  (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ` decoding="async" onerror="this.onerror=null;this.src='/assets/blog-covers/fallback.svg?v=${coverV.fallback}'">`;
const meta = p => `<span class="bl-cat">${esc(p.cat)}</span>${p.updated ? `<time datetime="${p.updated}">Updated ${fmt(p.updated)}</time>` : `<time datetime="${p.date}">${fmt(p.date)}</time>`}<span>${p.read} min read</span>`;
const card = p => `<a class="bl-card" href="/blog/${p.slug}" data-cat="${esc(p.cat)}">` + coverImg(p) +
  `<span class="bl-meta">${meta(p)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><span class="bl-more">Read article →</span></a>`;
const ORG = { '@type': 'Organization', name: 'MARS Training & Solution', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/assets/logo.png' } };
const AUTHOR = { '@type': 'Organization', name: 'MARS Training Team', url: SITE + '/' };
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

/* ---- pieces taken from blog.html, so every article has the same header, menu and footer ---- */
let blog = rd('blog.html');
const headCommon = blog.slice(blog.indexOf('<link rel="icon"'), blog.indexOf('</head>')).replace(/\n?<!-- BLOG-SEO:START -->[\s\S]*?<!-- BLOG-SEO:END -->\n?/, '\n');
const header = blog.slice(blog.indexOf('<div class="strip">'), blog.indexOf('<main>'));
const footer = blog.slice(blog.indexOf('</main>') + 7).replace(/<script src="assets\/blog(-posts)?\.js[^"]*"><\/script>\n?/g, '');

/* ---- one page per article ---- */
const BLOG_DIR = path.join(ROOT, 'blog');
if (fs.existsSync(BLOG_DIR)) fs.readdirSync(BLOG_DIR).filter(f => f.endsWith('.html')).forEach(f => fs.unlinkSync(path.join(BLOG_DIR, f)));
posts.forEach((p, i) => {
  const others = posts.filter(x => x !== p).slice(0, 2);
  const share = encodeURIComponent(p.title + ' – ' + url(p));
  const graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BlogPosting', '@id': url(p) + '#article', headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.updated || p.date,
      author: AUTHOR, publisher: ORG, image: SHARE_IMG_LIVE && shareImg[p.slug] ? [shareImg[p.slug]] : SITE + '/assets/logo.png', mainEntityOfPage: url(p), url: url(p), articleSection: p.cat, inLanguage: 'en-IN',
      ...(p.course ? { about: { '@type': 'Course', name: p.course, url: SITE + '/course/' + slugOf(p.course), provider: ORG } } : {}),
      isPartOf: { '@type': 'Blog', '@id': SITE + '/blog#blog', name: 'MARS Blog' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Blogs', item: SITE + '/blog' },
      { '@type': 'ListItem', position: 3, name: p.title, item: url(p) }] }] };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="/">
<title>${esc(p.title.length <= 58 ? p.title + ' | MARS' : p.title)}</title>
<meta name="description" content="${esc(p.excerpt)}">
<meta name="author" content="MARS Training Team">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url(p)}">
<link rel="alternate" type="application/rss+xml" title="MARS Blog" href="${SITE}/blog/feed.xml">
<meta property="og:type" content="article">
<meta property="og:site_name" content="MARS Training &amp; Solution">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.excerpt)}">
<meta property="og:url" content="${url(p)}">
${shareTags(p, SHARE_IMG_LIVE)}
<meta property="article:published_time" content="${p.date}">
<meta property="article:section" content="${esc(p.cat)}">
${twCard(p, SHARE_IMG_LIVE)}
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.excerpt)}">
${headCommon.trim()}
${ld(graph)}
</head>
<body data-page="blog">
<script src="assets/intro.js?v=10" async></script>

${header}<main>
  <section class="bl-read"><div class="wrap bl-wrap">
    <nav class="bl-crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="blog.html">Blogs</a><span>›</span><span aria-current="page">${esc(p.cat)}</span></nav>
    <div class="bl-meta">${meta(p)}</div>
    <h1>${esc(p.title)}</h1>
    <div class="bl-by"><span class="bl-av" aria-hidden="true">M</span><span><b>MARS Training Team</b>MARS Training &amp; Solution, Kolkata</span>
      <a class="bl-share" href="https://wa.me/?text=${share}" target="_blank" rel="noopener">Share on WhatsApp</a></div>
    <figure class="bl-hero">${coverImg(p, true)}</figure>
    <article class="bl-body">${p.body.trim()}</article>
    <div class="bl-cta"><div><b>${p.course ? 'Learn ' + esc(p.course) + ' with MARS' : 'Want to learn this hands-on?'}</b><span>Live classes online or in Kolkata, with practice files, a certificate and placement support.</span></div>
      ${p.course ? `<a class="btn acc" href="/course/${slugOf(p.course)}">View the ${esc(/\b(course|program|programme)$/i.test(p.course) ? p.course : p.course + ' course')}</a>` : '<a class="btn acc" href="courses.html">See courses</a>'}<a class="btn glass" data-enquire="${esc(p.course || '')}" href="index.html#contact">Enquire now</a></div>
    ${others.length ? `<h2 class="bl-next-h">More articles</h2>\n    <div class="bl-grid">${others.map(card).join('')}</div>` : ''}
    <a class="bl-back" href="blog.html">← All articles</a>
  </div></section>
</main>${footer}`;
  wr(`blog/${p.slug}.html`, html);
});

/* ---- the Blogs page: cards written into the HTML + SEO tags ---- */
const blogLd = { '@context': 'https://schema.org', '@type': 'Blog', '@id': SITE + '/blog#blog', name: 'MARS Blog', url: SITE + '/blog',
  description: 'Practical Excel, Power BI and Gen AI tips, how-to guides and career advice from the MARS training team.', publisher: ORG, inLanguage: 'en-IN',
  blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: url(p), datePublished: p.date, author: AUTHOR })) };
const seo = `<!-- BLOG-SEO:START -->
<link rel="canonical" href="${SITE}/blog">
<link rel="alternate" type="application/rss+xml" title="MARS Blog" href="${SITE}/blog/feed.xml">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/blog">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary">
${ld(blogLd)}
<!-- BLOG-SEO:END -->`;
if (/<!-- BLOG-SEO:START -->/.test(blog)) blog = blog.replace(/<!-- BLOG-SEO:START -->[\s\S]*?<!-- BLOG-SEO:END -->/, seo);
else blog = blog.replace('<link rel="icon"', seo + '\n<link rel="icon"');
blog = blog.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="MARS Blog: Excel, Power BI and Gen AI tips">')
  .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Practical tips, how-to guides and career advice from the MARS training team, written for working professionals.">')
  .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${SITE}/assets/logo.png">`);
const list = `<!-- BLOG-LIST:START -->${posts.map(card).join('\n      ')}<!-- BLOG-LIST:END -->`;
if (/<!-- BLOG-LIST:START -->/.test(blog)) blog = blog.replace(/<!-- BLOG-LIST:START -->[\s\S]*?<!-- BLOG-LIST:END -->/, list);
else blog = blog.replace('<div class="bl-grid" id="blogList"></div>', `<div class="bl-grid" id="blogList">\n      ${list}\n    </div>`);
blog = blog.replace(/\n\s*<section class="bl-read" id="blogPost" hidden><\/section>/, '').replace(/<script src="assets\/blog-posts\.js[^"]*"><\/script>\n?/, '');
wr('blog.html', blog);

/* ---- RSS feed ---- */
const rfc = d => new Date(d + 'T09:00:00+05:30').toUTCString();
wr('blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>MARS Blog</title>
<link>${SITE}/blog</link>
<atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
<description>Practical Excel, Power BI and Gen AI tips, how-to guides and career advice from MARS Training &amp; Solution.</description>
<language>en-in</language>
<lastBuildDate>${rfc(posts[0].date)}</lastBuildDate>
${posts.map(p => `<item><title>${esc(p.title)}</title><link>${url(p)}</link><guid isPermaLink="true">${url(p)}</guid><pubDate>${rfc(p.date)}</pubDate><category>${esc(p.cat)}</category><description>${esc(p.excerpt)}</description></item>`).join('\n')}
</channel>
</rss>
`);

/* ---- sitemap + robots ---- */
const today = new Date().toISOString().slice(0, 10);
/* lastmod of the main pages: the day the page file last changed, not the build day (a date that changes every day teaches Google to
   ignore it). tools/sitemap-dates.json keeps each page's fingerprint and date; commit it together with sitemap.xml. */
const DATES_FILE = path.join(__dirname, 'sitemap-dates.json');
let pageDates = {}; try { pageDates = JSON.parse(fs.readFileSync(DATES_FILE, 'utf8')); } catch (e) { pageDates = {}; }
const lastmod = u => {
  if (u === '/blog') return posts[0].date;
  let h; try { h = crypto.createHash('sha1').update(rd(u === '/' ? 'index.html' : u.slice(1) + '.html')).digest('hex'); } catch (e) { return today; }
  if (!pageDates[u] || pageDates[u].hash !== h) pageDates[u] = { hash: h, date: today };
  return pageDates[u].date;
};
const pages = [['/', '1.0'], ['/courses', '0.9'], ['/blog', '0.8'], ['/reviews', '0.6'], ['/gallery', '0.6'], ['/jobs', '0.6'], ['/sap-training-in-kolkata', '0.9'], ['/corporate-training', '0.9'], ['/corporate-training/advanced-excel', '0.8'], ['/corporate-training/generative-ai', '0.8'], ['/corporate-training/power-bi', '0.8'], ['/corporate-training/google-sheets-apps-script', '0.8'], ['/corporate-training/advanced-powerpoint', '0.8'], ['/corporate-training/ms-office', '0.8'], ['/corporate-training/data-analytics', '0.8'], ['/corporate-training/excel-vba-automation', '0.8'], ['/corporate-enquiry', '0.6'], ['/downloads', '0.5'], ['/certificate', '0.5'], ['/join', '0.4'], ['/refund-policy', '0.3']];
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([u, pr]) => `<url><loc>${SITE}${u}</loc><lastmod>${lastmod(u)}</lastmod><priority>${pr}</priority></url>`).join('\n')}
${posts.map(p => `<url><loc>${url(p)}</loc><lastmod>${p.updated || p.date}</lastmod><priority>0.7</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(DATES_FILE, JSON.stringify(pageDates, null, 1) + '\n');
wr('robots.txt', `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
Sitemap: ${SITE}/sitemap-courses.xml
`);   // course pages: made by worker.js from the live course list
/* ---- share-picture test pages (preview only): /share-preview/<slug> has the new share picture and sends visitors on to the article ---- */
const TEST_DIR = path.join(ROOT, 'share-preview');
fs.rmSync(TEST_DIR, { recursive: true, force: true });
if (!SHARE_IMG_LIVE) posts.filter(p => SHARE_TEST.includes(p.slug) && shareImg[p.slug]).forEach(p => wr(`share-preview/${p.slug}.html`, `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} | MARS Blog</title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${esc(p.excerpt)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="MARS Training &amp; Solution">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.excerpt)}">
<meta property="og:url" content="${SITE}/share-preview/${p.slug}">
${shareTags(p, true)}
${twCard(p, true)}
<script>location.replace('/blog/${p.slug}')</script>
</head>
<body><p>Opening <a href="/blog/${p.slug}">${esc(p.title)}</a>...</p></body>
</html>
`));
console.log('Built', posts.length, 'articles:', posts.map(p => '/blog/' + p.slug).join(', '));
