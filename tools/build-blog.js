/* Builds the search-engine-friendly blog from "mars website/assets/blog-posts.js":
 *   blog/<slug>.html   one real page per article (served at https://marstraining.in/blog/<slug>)
 *   blog.html          article cards written into the page (between the BLOG-LIST markers) + SEO tags
 *   blog/feed.xml      RSS feed
 *   sitemap.xml        all main pages + every article;  robots.txt points to it (and to /sitemap-courses.xml, made by worker.js)
 * Run after adding or editing an article:   node tools/build-blog.js
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const covers = require('./blog-covers.js');   // a drawn cover picture for every article (topic from its title, course or category)
/* Cover pictures: BLOG_IMG_LIVE = false shows them only in the preview (?preview=blogimg, see site.js and blog.css). */
const BLOG_IMG_LIVE = false;
const SITE = 'https://marstraining.in', ROOT = path.join(__dirname, '..', 'mars website');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), wr = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };

const window = {}; eval(rd('assets/blog-posts.js'));
const posts = window.MARS_POSTS.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = d => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const url = p => `${SITE}/blog/${p.slug}`;
const ICO = {   // one picture per blog category (same categories as the Courses page)
  'Office & Productivity': 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
  'Data & Analytics': 'M5 20V12M10 20V8M15 20V4M20 20v-6',
  'AI & Programming': 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z',
  'Automation & Google': 'M13 2L4 14h7l-1 8 9-12h-7z',
  'ERP & Accounting': 'M4 4h16v16H4zM4 9h16M9 9v11M14 13h3M14 16h3',
  'Career Skills': 'M3 8h18v12H3zM8 8V5h8v3',
  'Excel': 'M4 4h16v16H4zM4 9h16M9 4v16', 'Power BI': 'M5 20V12M10 20V8M15 20V4M20 20v-6', 'Gen AI': 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z', 'Career': 'M3 8h18v12H3zM8 8V5h8v3' };
const CATS = ['Office & Productivity', 'Data & Analytics', 'AI & Programming', 'Automation & Google', 'ERP & Accounting', 'Career Skills'];
const slugOf = t => String(t || '').replace(/\+\+/g, 'pp').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, '-');   // same as the website's /course/<slug> links
posts.forEach(p => { if (!/^[a-z0-9-]+$/.test(p.slug)) throw new Error('Bad slug: ' + p.slug); if (!CATS.includes(p.cat)) throw new Error('Unknown category "' + p.cat + '" in ' + p.slug + ' (use one of: ' + CATS.join(', ') + ')'); });
if (new Set(posts.map(p => p.slug)).size !== posts.length) throw new Error('Two articles have the same slug');
const svg = c => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICO[c] || ICO.Excel}"/></svg>`;
const catCls = c => 'bl-' + c.toLowerCase().replace(/[^a-z]+/g, '');
/* ---- cover pictures: assets/blog-covers/<slug>.svg (+ fallback.svg, shown if a picture cannot load) ---- */
const COVER_DIR = path.join(ROOT, 'assets', 'blog-covers'), coverV = {};
fs.mkdirSync(COVER_DIR, { recursive: true });
fs.readdirSync(COVER_DIR).filter(f => f.endsWith('.svg')).forEach(f => fs.unlinkSync(path.join(COVER_DIR, f)));
const putCover = (name, svgText) => { fs.writeFileSync(path.join(COVER_DIR, name + '.svg'), svgText); coverV[name] = crypto.createHash('md5').update(svgText).digest('hex').slice(0, 8); };
putCover('fallback', covers.svgFor('learn', ''));
posts.forEach(p => { p.coverKey = covers.topicOf(p); putCover(p.slug, covers.svgFor(p.coverKey, p.cat)); });
const coverImg = (p, eager) => `<img class="bl-img" src="/assets/blog-covers/${p.slug}.svg?v=${coverV[p.slug]}" alt="${esc(covers.altFor(p.coverKey))}" width="1200" height="675"` +
  (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ` decoding="async" onerror="this.onerror=null;this.src='/assets/blog-covers/fallback.svg?v=${coverV.fallback}'">`;
const meta = p => `<span class="bl-cat">${esc(p.cat)}</span><time datetime="${p.date}">${fmt(p.date)}</time><span>${p.read} min read</span>`;
const card = (p, art) => `<a class="bl-card" href="/blog/${p.slug}" data-cat="${esc(p.cat)}">` +
  (art && !BLOG_IMG_LIVE ? `<span class="bl-art ${catCls(p.cat)}">${svg(p.cat)}</span>` : '') + coverImg(p) +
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
      author: AUTHOR, publisher: ORG, image: SITE + '/assets/logo.png', mainEntityOfPage: url(p), url: url(p), articleSection: p.cat, inLanguage: 'en-IN',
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
<title>${esc(p.title)} | MARS Training &amp; Solution</title>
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
<meta property="og:image" content="${SITE}/assets/logo.png">
<meta property="article:published_time" content="${p.date}">
<meta property="article:section" content="${esc(p.cat)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.excerpt)}">
${headCommon.trim()}
${ld(graph)}
</head>
<body data-page="blog">
<script src="assets/intro.js?v=8" async></script>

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
      ${p.course ? `<a class="btn acc" href="/course/${slugOf(p.course)}">View the course</a>` : '<a class="btn acc" href="courses.html">See courses</a>'}<a class="btn glass" data-enquire href="index.html#contact">Enquire now</a></div>
    ${others.length ? `<h2 class="bl-next-h">More articles</h2>\n    <div class="bl-grid">${others.map(o => card(o, false)).join('')}</div>` : ''}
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
const list = `<!-- BLOG-LIST:START -->${posts.map(p => card(p, true)).join('\n      ')}<!-- BLOG-LIST:END -->`;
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
const pages = [['/', '1.0'], ['/courses', '0.9'], ['/blog', '0.8'], ['/reviews', '0.6'], ['/gallery', '0.6'], ['/jobs', '0.6'], ['/corporate-enquiry', '0.6'], ['/downloads', '0.5'], ['/certificate', '0.5'], ['/join', '0.4'], ['/refund-policy', '0.3']];
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([u, pr]) => `<url><loc>${SITE}${u}</loc><lastmod>${u === '/blog' ? posts[0].date : today}</lastmod><priority>${pr}</priority></url>`).join('\n')}
${posts.map(p => `<url><loc>${url(p)}</loc><lastmod>${p.updated || p.date}</lastmod><priority>0.7</priority></url>`).join('\n')}
</urlset>
`);
wr('robots.txt', `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
Sitemap: ${SITE}/sitemap-courses.xml
`);   // course pages: made by worker.js from the live course list
console.log('Built', posts.length, 'articles:', posts.map(p => '/blog/' + p.slug).join(', '));
