/* Adds a password-protected file to the Downloads page (https://marstraining.in/downloads).
 *
 * The website repository is public, so a file is never stored as it is: it is encrypted with AES-256-GCM using a key
 * made from the download password (PBKDF2-SHA256). Only someone who types the password on the Downloads page can open it.
 * NEVER commit the original file. The password is read from the DL_PASSWORD environment variable and is not saved.
 *
 *   DL_PASSWORD='...' node tools/add-download.js --file "/path/Notes.pdf" --title "Excel shortcuts" \
 *        --desc "One-page cheat sheet of the most useful shortcuts." --cat "Excel"
 *   Optional: --sub "Adv Excel & BI" puts the file in a sub-tab of its tab (e.g. Assignments > Adv Excel & BI);
 *             --pv shows the file only in preview (?preview=downloads) until the pv flag is removed.
 *   DL_PASSWORD='old' DL_NEW_PASSWORD='new' node tools/add-download.js --rekey      (change the password for every file)
 *   node tools/add-download.js --remove <id>                                          (take a file off the page)
 */
const fs = require('fs'), path = require('path'), crypto = globalThis.crypto;
const ROOT = path.join(__dirname, '..', 'mars website'), CAT = path.join(ROOT, 'assets', 'downloads.js'), DIR = path.join(ROOT, 'assets', 'dl');
const ITER = 310000, enc = new TextEncoder();
const b64 = u8 => Buffer.from(u8).toString('base64'), unb64 = s => new Uint8Array(Buffer.from(s, 'base64'));
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : undefined; };

async function keyFor(pw, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(pw, bytes) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(pw, salt), bytes));
  return { salt: b64(salt), iv: b64(iv), data };
}
async function open(pw, salt, iv, data) {
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await keyFor(pw, unb64(salt)), data));
}
function load() {
  if (!fs.existsSync(CAT)) return null;
  const window = {}; eval(fs.readFileSync(CAT, 'utf8')); return window.MARS_DOWNLOADS;
}
function save(cat) {
  fs.writeFileSync(CAT, `/* Downloads page catalogue, written by tools/add-download.js (do not edit the salt/iv/file values by hand).
   Files in assets/dl/ are encrypted; the page asks for the download password and decrypts them in the browser. */
window.MARS_DOWNLOADS = ${JSON.stringify(cat, null, 2)};
`);
}
const TYPES = { pdf: 'PDF', xlsx: 'Excel', xlsm: 'Excel', xls: 'Excel', csv: 'CSV', docx: 'Word', pptx: 'PowerPoint', zip: 'ZIP', pbix: 'Power BI', txt: 'Text' };
const sizeOf = n => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  let cat = load();
  if (process.argv.includes('--remove')) {
    const id = arg('remove'); const it = cat && cat.items.find(x => x.id === id); if (!it) throw new Error('No download with id ' + id);
    cat.items = cat.items.filter(x => x !== it); fs.rmSync(path.join(ROOT, it.file), { force: true }); save(cat);
    return console.log('Removed', it.title);
  }
  const pw = process.env.DL_PASSWORD; if (!pw || pw.length < 8) throw new Error('Set DL_PASSWORD (at least 8 characters).');
  if (cat) {   // the password must be the one already used for the page
    try { await open(pw, cat.check.salt, cat.check.iv, unb64(cat.check.data)); } catch (e) { throw new Error('DL_PASSWORD is not the current download password.'); }
  }
  if (process.argv.includes('--rekey')) {
    const np = process.env.DL_NEW_PASSWORD; if (!np || np.length < 8) throw new Error('Set DL_NEW_PASSWORD (at least 8 characters).');
    for (const it of cat.items) {
      const plain = await open(it.k || pw, it.salt, it.iv, fs.readFileSync(path.join(ROOT, it.file)));
      const s = await seal(np, plain); fs.writeFileSync(path.join(ROOT, it.file), s.data); it.salt = s.salt; it.iv = s.iv; delete it.k;   // files that had their own key are now locked with the password
    }
    const c = await seal(np, enc.encode('MARS-OK')); cat.check = { salt: c.salt, iv: c.iv, data: b64(c.data) }; save(cat);
    return console.log('Password changed for', cat.items.length, 'files.');
  }
  const file = arg('file'), title = arg('title'), desc = arg('desc') || '', category = arg('cat') || 'General', sub = arg('sub') || '', pv = process.argv.includes('--pv');
  if (!file || !title) throw new Error('Use --file and --title.');
  if (!cat) { const c = await seal(pw, enc.encode('MARS-OK')); cat = { iter: ITER, check: { salt: c.salt, iv: c.iv, data: b64(c.data) }, items: [] }; }
  const bytes = fs.readFileSync(file); if (bytes.length > 24 * 1048576) throw new Error('File is larger than 24 MB (website limit 25 MB per file).');
  const s = await seal(pw, bytes), id = crypto.randomUUID().replace(/-/g, '').slice(0, 16), rel = 'assets/dl/' + id + '.bin';
  fs.writeFileSync(path.join(ROOT, rel), s.data);
  const ext = path.extname(file).slice(1).toLowerCase();
  cat.items.unshift(Object.assign({ id, title, desc, cat: category }, sub ? { sub } : {}, { type: TYPES[ext] || ext.toUpperCase(), size: sizeOf(bytes.length), name: path.basename(file),
    file: rel, salt: s.salt, iv: s.iv, added: new Date().toISOString().slice(0, 10) }, pv ? { pv: true } : {}));
  save(cat);
  console.log('Added', title, '->', rel);
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
