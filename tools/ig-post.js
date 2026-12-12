/* Posts new MARS blog articles to Instagram (@marstrainingandsolution) with the official Instagram API.
 * Run by .github/workflows/instagram.yml after every push that adds a blog article, and once a day as a catch-up.
 *
 *   node tools/ig-post.js render <slug> [<slug>...]    make the 1080x1350 cards in tools/ig/out/ (no posting, no key needed)
 *   node tools/ig-post.js check                         check the Instagram key and show which account it posts to
 *   node tools/ig-post.js post [<slug>]                 post every new article (or just <slug>, for a test post)
 *   node tools/ig-post.js refresh                       renew the Instagram key for another 60 days
 *
 * Settings: tools/ig/config.json. Articles already posted are listed in tools/ig/posted.json.
 * Environment: IG_TOKEN (Instagram key, a GitHub secret), GH_SECRETS_PAT (lets the workflow save the renewed key),
 * CHROME_PATH (Chrome to render the cards), GITHUB_ACTIONS (commit/push the card images when set).
 * Instagram needs each image at a public address, so the card is committed to "mars website/assets/ig/<slug>.jpg",
 * deployed with the website, and then handed to Instagram.
 */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), SITE_DIR = path.join(ROOT, 'mars website'), IG_DIR = path.join(__dirname, 'ig');
const CONFIG = JSON.parse(fs.readFileSync(path.join(IG_DIR, 'config.json'), 'utf8'));
const POSTED_FILE = path.join(IG_DIR, 'posted.json');
const API = 'https://graph.instagram.com/' + (CONFIG.apiVersion || 'v26.0');
const SITE = 'https://marstraining.in';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('[instagram]', ...a);

function posts() { const window = {}; eval(fs.readFileSync(path.join(SITE_DIR, 'assets', 'blog-posts.js'), 'utf8')); return window.MARS_POSTS || []; }
function posted() { try { return JSON.parse(fs.readFileSync(POSTED_FILE, 'utf8')); } catch (e) { return {}; } }

/* ---------- caption ---------- */
const TAGS = [
  [/excel/i, ['#AdvancedExcel', '#ExcelTips']], [/power ?bi/i, ['#PowerBI', '#DataVisualization']], [/\bmis\b/i, ['#MISReporting', '#MISExecutive']],
  [/data analy/i, ['#DataAnalytics', '#DataAnalyst']], [/\bsap\b/i, ['#SAP', '#SAPTraining']], [/fico/i, ['#SAPFICO']], [/\bsap mm\b|\bmm\b/i, ['#SAPMM']],
  [/vba|macro/i, ['#ExcelVBA', '#Automation']], [/gen ?ai|chatgpt|copilot|gemini|\bai\b/i, ['#GenAI', '#AIatWork']], [/\bsql\b/i, ['#SQL']],
  [/python/i, ['#Python']], [/tableau/i, ['#Tableau']], [/dynamics|business central/i, ['#Dynamics365', '#BusinessCentral']],
  [/tally|gst|account/i, ['#Accounting']], [/google sheets|apps script/i, ['#GoogleSheets', '#AppsScript']],
  [/computer|basics/i, ['#ComputerBasics', '#DigitalSkills']], [/interview|communication|resume|career skills/i, ['#InterviewTips', '#CareerTips']],
];
const CAT_TAGS = { 'Data & Analytics': ['#DataAnalytics'], 'ERP & Accounting': ['#ERP'], 'AI & Programming': ['#GenAI'], 'Automation & Google': ['#Automation'], 'Office & Productivity': ['#MSOffice'], 'Career Skills': ['#CareerTips'] };
function caption(p) {
  const hay = [p.title, p.course, p.cat].join(' ');
  const tags = [...new Set(TAGS.filter(([re]) => re.test(hay)).flatMap(([, t]) => t).concat(CAT_TAGS[p.cat] || [], CONFIG.hashtags || []))].slice(0, 14);
  return [
    p.title, '', p.excerpt, '',
    '\u{1F4D6} Read the full article on our website:', `marstraining.in/blog/${p.slug}`,
    '\u{1F517} Tap the link in our bio → Latest blog', '',
    'MARS Training & Solution · We enhance professionals',
    'Classroom training in Kolkata + live online across India', '',
    tags.join(' '),
  ].join('\n');
}

/* ---------- card image ---------- */
async function render(slugs, outDir) {
  let pw; try { pw = require('playwright-core'); } catch (e) { pw = require('playwright'); }
  const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(f => fs.existsSync(f));
  const browser = await pw.chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());   // the card uses local files only
  fs.mkdirSync(outDir, { recursive: true });
  const out = [];
  for (const slug of slugs) {
    await page.goto('file://' + path.join(IG_DIR, 'card.html') + '?slug=' + encodeURIComponent(slug));
    await page.waitForFunction(() => window.CARD_READY || window.CARD_ERROR, null, { timeout: 30000 });
    const err = await page.evaluate(() => window.CARD_ERROR); if (err) throw new Error(err);
    const file = path.join(outDir, slug + '.jpg');
    await page.screenshot({ path: file, type: 'jpeg', quality: 90 });
    out.push(file); log('card', path.relative(ROOT, file));
  }
  await browser.close();
  return out;
}

/* ---------- Instagram API ---------- */
async function ig(p, params = {}, method = 'GET') {
  const token = process.env.IG_TOKEN; if (!token) throw new Error('IG_TOKEN is not set');
  const u = new URL(p.startsWith('http') ? p : API + p);
  const body = new URLSearchParams({ ...params, access_token: token });
  const r = method === 'GET' ? await fetch(u + '?' + body) : await fetch(u, { method, body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Instagram API ${method} ${u.pathname}: ${(j.error && j.error.message) || r.status}`);
  return j;
}
async function account() {
  const me = await ig('/me', { fields: 'user_id,username' });
  if (String(me.username).toLowerCase() !== CONFIG.username) throw new Error(`The key belongs to @${me.username}, not @${CONFIG.username}. Nothing was posted.`);
  return me;
}
async function waitUrl(url, type, mins) {
  for (let i = 0; i < mins * 4; i++) {
    try { const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now(), { method: 'GET', redirect: 'manual' });
      if (r.status === 200 && (!type || (r.headers.get('content-type') || '').startsWith(type))) return true; } catch (e) {}
    await sleep(15000);
  }
  throw new Error('Not live after ' + mins + ' minutes: ' + url);
}
async function publish(me, p, imageUrl) {
  const c = await ig(`/${me.user_id}/media`, { image_url: imageUrl, caption: caption(p) }, 'POST');
  for (let i = 0; i < 40; i++) {
    const s = await ig(`/${c.id}`, { fields: 'status_code' });
    if (s.status_code === 'FINISHED') break;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error('Instagram could not process the image (' + s.status_code + ')');
    await sleep(5000);
  }
  const m = await ig(`/${me.user_id}/media_publish`, { creation_id: c.id }, 'POST');
  const info = await ig(`/${m.id}`, { fields: 'permalink,timestamp' }).catch(() => ({}));
  return { id: m.id, permalink: info.permalink || '', at: info.timestamp || new Date().toISOString() };
}

/* ---------- git (only inside GitHub Actions) ---------- */
function git(...a) { return execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] }).toString(); }
function commitPush(files, msg) {
  if (!process.env.GITHUB_ACTIONS) return log('(not in GitHub Actions: not committing)', files.join(', '));
  git('add', '--', ...files);
  if (!git('diff', '--cached', '--name-only').trim()) return;
  git('-c', 'user.name=MARS Instagram bot', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-q', '-m', msg);
  for (let i = 0; i < 4; i++) { try { git('pull', '-q', '--rebase'); git('push', '-q'); return; } catch (e) { execFileSync('sleep', ['5']); } }
  throw new Error('Could not push ' + files.join(', '));
}

/* ---------- commands ---------- */
async function cmdPost(only) {
  if (!process.env.IG_TOKEN) { log('The Instagram key (IG_TOKEN) has not been added yet, so nothing was posted.'); return; }
  const me = await account();
  const done = posted();
  const recent = await ig(`/${me.user_id}/media`, { fields: 'caption', limit: 50 }).then(j => j.data || []).catch(() => []);
  const onInsta = slug => recent.some(m => (m.caption || '').includes('marstraining.in/blog/' + slug));
  const all = posts();
  let todo = only ? all.filter(p => p.slug === only) : all.filter(p => p.date >= CONFIG.start && !done[p.slug] && !onInsta(p.slug));
  if (only && !todo.length) throw new Error('No blog article with slug ' + only);
  if (only && (done[only] || onInsta(only))) { log('Already on Instagram:', only); return; }
  todo = todo.sort((a, b) => a.date.localeCompare(b.date)).slice(-(CONFIG.maxPerRun || 2));   // newest few, oldest of them first
  if (!todo.length) { log('No new blog articles to post.'); return; }
  for (const p of todo) {
    log('Posting', p.slug);
    await waitUrl(`${SITE}/blog/${p.slug}`, 'text/html', 20);                       // the article itself is live
    const [file] = await render([p.slug], path.join(SITE_DIR, 'assets', 'ig'));
    commitPush([path.relative(ROOT, file)], `Instagram card: ${p.slug}`);
    const img = `${SITE}/assets/ig/${p.slug}.jpg`;
    await waitUrl(img, 'image/jpeg', 20);                                           // the card is deployed
    const res = await publish(me, p, img);
    const now = posted(); now[p.slug] = { ...res, title: p.title }; fs.writeFileSync(POSTED_FILE, JSON.stringify(now, null, 2) + '\n');
    commitPush([path.relative(ROOT, POSTED_FILE)], `Instagram: posted ${p.slug}`);
    log('Posted', p.slug, res.permalink);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- Posted **${p.title}** to Instagram: ${res.permalink}\n`);
  }
}
async function cmdRefresh() {
  if (!process.env.IG_TOKEN) return log('No Instagram key yet.');
  const j = await ig('https://graph.instagram.com/refresh_access_token', { grant_type: 'ig_refresh_token' }).catch(e => { log('Renewal skipped:', e.message); return null; });
  if (!j || !j.access_token) return;
  log('Key renewed; valid for', Math.round(j.expires_in / 86400), 'more days.');
  if (j.access_token === process.env.IG_TOKEN) return;
  if (process.env.GITHUB_ACTIONS) console.log('::add-mask::' + j.access_token);
  if (!process.env.GH_SECRETS_PAT) return log('WARNING: Instagram returned a new key but GH_SECRETS_PAT is not set, so it could not be saved. Add GH_SECRETS_PAT (see tools/ig/SETUP.md).');
  execFileSync('gh', ['secret', 'set', 'IG_TOKEN', '--repo', process.env.GITHUB_REPOSITORY], { input: j.access_token, env: { ...process.env, GH_TOKEN: process.env.GH_SECRETS_PAT }, stdio: ['pipe', 'ignore', 'inherit'] });
  log('New key saved to the IG_TOKEN secret.');
}

(async () => {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'render') { const all = posts(); await render(args.length ? args : all.slice(0, 3).map(p => p.slug), path.join(IG_DIR, 'out')); all.filter(p => !args.length || args.includes(p.slug)).slice(0, args.length || 3).forEach(p => console.log('\n--- caption: ' + p.slug + ' ---\n' + caption(p))); }
  else if (cmd === 'check') { const me = await account(); log(`The key works and posts to @${me.username} (id ${me.user_id}).`); }
  else if (cmd === 'post') await cmdPost(args[0]);
  else if (cmd === 'refresh') await cmdRefresh();
  else { console.log('Use: render | check | post [slug] | refresh'); process.exit(1); }
})().catch(e => { console.error('::error::' + e.message); process.exit(1); });
