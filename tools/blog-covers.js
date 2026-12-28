/* Cover pictures for the MARS blog (used by tools/build-blog.js).
 * Every picture is drawn here (no photos, no outside images, no product logos), so it is free to use, and every article
 * gets one automatically: the topic is picked from the article's title and address, then its course, then its category.
 * All covers are 1200 x 675 (16:9). Output: "mars website/assets/blog-covers/<slug>.svg" + fallback.svg. */
const W = 1200, H = 675;
const INK = '#0B1630', MUTED = '#5E6E86', LINE = '#D5DEEA';
const SANS = "'Segoe UI', Inter, Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = "Consolas, 'DejaVu Sans Mono', Menlo, monospace";
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* category colours: background tint + accent (same families as the Blogs page) */
const CAT = {
  'Office & Productivity': ['#E9F0FC', '#1E5BB8'], 'Data & Analytics': ['#E5F3EB', '#1D6F42'],
  'AI & Programming': ['#EEEAFD', '#5B3FD6'], 'Automation & Google': ['#FCEFE3', '#C2410C'],
  'ERP & Accounting': ['#E1F3F0', '#0F766E'], 'Career Skills': ['#E6ECF6', '#1E3A6E'], _: ['#E8EEF8', '#2A6EB5']
};

/* ---------- drawing helpers ---------- */
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${o.mono ? MONO : SANS}" font-size="${o.size || 18}" font-weight="${o.weight || 500}" fill="${o.fill || INK}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
const R = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const topRound = (x, y, w, h, r) => `M${x} ${y + h}V${y + r}a${r} ${r} 0 0 1 ${r}-${r}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h}z`;
function frame(x, y, w, h, title, acc, dark) {
  return `<g filter="url(#sh)">${R(x, y, w, h, 22, dark ? '#0F1B33' : '#fff')}</g>` +
    `<path d="${topRound(x, y, w, 54, 22)}" fill="${dark ? '#17264A' : '#F2F6FB'}"/>` +
    `<line x1="${x}" y1="${y + 54}" x2="${x + w}" y2="${y + 54}" stroke="${dark ? '#24365E' : LINE}"/>` +
    R(x + 22, y + 17, 20, 20, 5, acc) + T(x + 54, y + 34, title, { size: 18, weight: 600, fill: dark ? '#C9D6EA' : '#33415C' });
}
const card = (x, y, w, h) => `<g filter="url(#sh)">${R(x, y, w, h, 20, '#fff')}</g>`;
function sheet(x, y, cols, rows, o = {}) {   // cols: widths; rows[0] = header
  const rh = o.rh || 46; let out = '';
  rows.forEach((r, i) => {
    let cx = x; const yy = y + i * rh, hi = i === o.hi, head = i === 0;
    if (head) out += R(x, yy, cols.reduce((a, b) => a + b, 0), rh, 0, '#EEF3FA');
    if (hi) out += R(x, yy, cols.reduce((a, b) => a + b, 0), rh, 0, o.acc, 'fill-opacity=".12"');
    r.forEach((c, j) => {
      const right = o.num && o.num.includes(j) && !head;
      out += T(right ? cx + cols[j] - 16 : cx + 16, yy + rh / 2 + 6, c, { size: o.size || 18, weight: head ? 700 : (hi ? 700 : 500), fill: head ? '#33415C' : (hi && o.hiCol === j ? o.acc : INK), anchor: right ? 'end' : '' });
      cx += cols[j];
    });
    out += `<line x1="${x}" y1="${yy + rh}" x2="${x + cols.reduce((a, b) => a + b, 0)}" y2="${yy + rh}" stroke="${LINE}"/>`;
  });
  let cx = x; cols.slice(0, -1).forEach(c => { cx += c; out += `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y + rows.length * rh}" stroke="${LINE}"/>`; });
  return out;
}
function fbar(x, y, w, f, acc) {   // formula bar
  return R(x, y, w, 44, 10, '#F7F9FC', `stroke="${LINE}"`) + T(x + 16, y + 29, 'fx', { size: 18, weight: 700, fill: acc, italic: true }) +
    `<line x1="${x + 46}" y1="${y + 10}" x2="${x + 46}" y2="${y + 34}" stroke="${LINE}"/>` + T(x + 60, y + 29, f, { size: 18, mono: true, fill: INK });
}
const KW = /\b(Sub|End|Dim|As|function|const|let|if|return|import|from|as|def|for|in|SELECT|FROM|WHERE|GROUP|BY|ORDER|SUM|int|void|include)\b/;
function code(x, y, lines, size = 19, lh = 34) {
  return lines.map((l, i) => {
    const parts = String(l).split(/("[^"]*"|'[^']*'|\/\/.*$|\b(?:Sub|End|Dim|As|function|const|let|if|return|import|from|as|def|for|in|SELECT|FROM|WHERE|GROUP|BY|ORDER|SUM|int|void|include)\b)/);
    const sp = parts.filter(p => p !== '').map(p => {
      const c = /^["']/.test(p) ? '#FFC979' : /^\/\//.test(p) ? '#6B7A99' : KW.test(p) && p.match(KW)[0] === p ? '#7CC4FF' : '#E6EDF7';
      return `<tspan fill="${c}">${esc(p)}</tspan>`;
    }).join('');
    return `<text x="${x}" y="${y + i * lh}" font-family="${MONO}" font-size="${size}" xml:space="preserve">${sp}</text>`;
  }).join('');
}
function bars(x, y, w, h, vals, acc, o = {}) {
  const n = vals.length, gap = w / n, bw = gap * 0.58, mx = Math.max(...vals); let out = '';
  vals.forEach((v, i) => { const bh = h * v / mx; out += R(x + i * gap + (gap - bw) / 2, y + h - bh, bw, bh, 6, i === o.hi ? acc : acc, i === o.hi ? '' : 'fill-opacity=".38"'); });
  return out + `<line x1="${x}" y1="${y + h}" x2="${x + w}" y2="${y + h}" stroke="${LINE}" stroke-width="2"/>`;
}
function donut(cx, cy, r, parts, cols, sw = 26) {
  const C = 2 * Math.PI * r, tot = parts.reduce((a, b) => a + b, 0); let off = 0, out = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EEF3FA" stroke-width="${sw}"/>`;
  parts.forEach((p, i) => { const len = C * p / tot; out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${cols[i % cols.length]}" stroke-width="${sw}" stroke-dasharray="${(len - 3).toFixed(1)} ${(C - len + 3).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`; off += len; });
  return out;
}
const avatar = (cx, cy, s, col) => `<circle cx="${cx}" cy="${cy - s * 0.32}" r="${s * 0.26}" fill="${col}"/><path d="M${cx - s * 0.46} ${cy + s * 0.48}a${s * 0.46} ${s * 0.44} 0 0 1 ${s * 0.92} 0z" fill="${col}"/>`;
const lines = (x, y, ws, col = '#E3EAF4', h = 14, gap = 26) => ws.map((w, i) => R(x, y + i * gap, w, h, 7, col)).join('');
const check = (x, y, s, col) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${col}"/><path d="M${x - s * 0.45} ${y}l${s * 0.3} ${s * 0.32} ${s * 0.6}-${s * 0.62}" fill="none" stroke="#fff" stroke-width="${s * 0.26}" stroke-linecap="round" stroke-linejoin="round"/>`;
const arrow = (x1, y1, x2, y2, col) => `<line x1="${x1}" y1="${y1}" x2="${x2 - 10}" y2="${y2}" stroke="${col}" stroke-width="3" stroke-linecap="round"/><path d="M${x2 - 14} ${y2 - 8}L${x2} ${y2}l-14 8z" fill="${col}"/>`;
const pill = (x, y, s, bg, fg, size = 18) => { const w = Math.round(s.length * size * 0.56 + 30); return R(x, y, w, size * 2, size, bg) + T(x + w / 2, y + size * 1.36, s, { size, weight: 700, fill: fg, anchor: 'middle' }); };
const keycap = (x, y, w, s) => `<g filter="url(#sh)">${R(x, y, w, 92, 18, '#fff')}</g>` + R(x + 6, y + 6, w - 12, 72, 14, '#F7F9FC', `stroke="${LINE}"`) + T(x + w / 2, y + 52, s, { size: 30, weight: 700, anchor: 'middle' });

/* ---------- one drawing per topic: [label on the picture, alt text, draw(acc)] ---------- */
const MF = 380, MY = 108, MW = 740, MH = 470;   // main window
const TOPICS = {
  lookup: ['Excel lookups', 'Spreadsheet using an XLOOKUP formula to find an employee department', a =>
    frame(MF, MY, MW, MH, 'Employees.xlsx', a) + fbar(MF + 24, MY + 74, MW - 48, '=XLOOKUP(F2, A2:A6, C2:C6)', a) +
    sheet(MF + 24, MY + 138, [150, 250, 292], [['Emp ID', 'Name', 'Department'], ['E101', 'Asha Sen', 'Finance'], ['E102', 'Rahul Gupta', 'Sales'], ['E103', 'Meera Das', 'HR'], ['E104', 'Imran Ali', 'IT'], ['E105', 'Priya Roy', 'Operations']], { hi: 3, hiCol: 2, acc: a, rh: 52 }) +
    card(80, 360, 330, 200) + T(108, 408, 'Old way vs new way', { size: 20, weight: 700, fill: MUTED }) + pill(108, 432, 'VLOOKUP', '#EEF3FA', MUTED, 20) + arrow(262, 452, 296, 452, a) + pill(108, 492, 'XLOOKUP', a, '#fff', 20)],
  shortcuts: ['Excel shortcuts', 'Keyboard keys Ctrl, Shift and Down arrow selecting a column in a spreadsheet', a =>
    frame(470, MY, 650, MH, 'Monthly report.xlsx', a) +
    sheet(494, MY + 78, [80, 180, 180, 162], [['', 'A', 'B', 'C'], ['1', 'Region', 'Target', 'Actual'], ['2', 'East', '1,200', '1,265'], ['3', 'West', '1,050', '980'], ['4', 'North', '1,400', '1,432'], ['5', 'South', '1,150', '1,190'], ['6', 'Total', '4,800', '4,867']], { num: [2, 3], rh: 50 }) +
    R(754, MY + 128, 180, 300, 0, a, 'fill-opacity=".14"') + R(754, MY + 128, 180, 300, 0, 'none', `stroke="${a}" stroke-width="3"`) +
    keycap(50, 440, 130, 'Ctrl') + T(197, 498, '+', { size: 34, weight: 700, fill: MUTED, anchor: 'middle' }) + keycap(214, 440, 140, 'Shift') + T(371, 498, '+', { size: 34, weight: 700, fill: MUTED, anchor: 'middle' }) + keycap(388, 440, 92, '↓')],
  budget: ['Excel at home', 'Household budget spreadsheet with a pie chart of monthly spending', a =>
    frame(MF, MY, MW, MH, 'Home budget.xlsx', a) +
    sheet(MF + 24, MY + 78, [260, 216, 216], [['Item', 'Planned (₹)', 'Spent (₹)'], ['Rent', '12,000', '12,000'], ['Groceries', '6,000', '5,450'], ['Electricity', '1,800', '1,620'], ['School', '4,500', '4,500'], ['Travel', '2,500', '2,180'], ['Savings', '5,000', '5,000']], { num: [1, 2], rh: 52, hi: 6, hiCol: 2, acc: a }) +
    card(70, 330, 300, 250) + donut(220, 455, 72, [12000, 5450, 1620, 4500, 2180, 5000], [a, '#2FA36B', '#F2B33D', '#2A6EB5', '#E25D4F', '#7B61FF'], 30)],
  powerbi: ['Power BI', 'Business dashboard with sales figures, a bar chart and a donut chart', a =>
    frame(MF, MY, MW, MH, 'Sales dashboard', a) +
    [['Revenue', '₹48.6 L'], ['Orders', '1,284'], ['Margin', '22.4%']].map(([k, v], i) => R(MF + 24 + i * 236, MY + 78, 220, 96, 14, '#F7F9FC', `stroke="${LINE}"`) + T(MF + 44 + i * 236, MY + 112, k, { size: 17, weight: 600, fill: MUTED }) + T(MF + 44 + i * 236, MY + 152, v, { size: 30, weight: 800 })).join('') +
    bars(MF + 40, MY + 210, 400, 220, [52, 68, 61, 80, 74, 96], a, { hi: 5 }) + donut(MF + 590, MY + 320, 90, [46, 30, 24], [a, '#2A6EB5', '#F2B33D'], 34) +
    card(70, 380, 300, 190) + T(96, 420, 'Monthly trend', { size: 19, weight: 700, fill: MUTED }) +
    `<polyline points="100,530 145,505 190,515 235,478 280,488 330,450" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + `<circle cx="330" cy="450" r="8" fill="${a}"/>`],
  roadmap: ['Learning roadmap', 'Roadmap with five steps: Excel, SQL, Power BI, Python and projects', a => {
    const pts = [[170, 470], [370, 330], [590, 420], [810, 270], [1030, 350]], names = ['Excel', 'SQL', 'Power BI', 'Python', 'Projects'];
    return `<path d="M120 540C220 470 260 340 370 330S500 440 590 420 700 250 810 270 960 380 1080 300" fill="none" stroke="${a}" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 22" opacity=".55"/>` +
      pts.map(([x, y], i) => `<g filter="url(#sh)"><circle cx="${x}" cy="${y}" r="44" fill="#fff"/></g><circle cx="${x}" cy="${y}" r="30" fill="${i === 4 ? a : '#fff'}" stroke="${a}" stroke-width="5"/>` +
        T(x, y + 9, String(i + 1), { size: 26, weight: 800, fill: i === 4 ? '#fff' : a, anchor: 'middle' }) + pill(x - (names[i].length * 11.2 + 30) / 2, y + 60, names[i], '#fff', INK, 20)).join('') +
      `<path d="M1030 220v-90" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M1032 132h70l-18 24 18 24h-70z" fill="${a}"/>`; }],
  analytics: ['Data analytics', 'Bar chart being examined with a magnifying glass, beside the steps collect, clean, analyse and share', a =>
    frame(MF, MY, MW, MH, 'Quarterly sales.xlsx', a) + bars(MF + 60, MY + 110, 620, 300, [40, 58, 47, 72, 64, 88, 79], a, { hi: 5 }) +
    `<circle cx="${MF + 560}" cy="${MY + 190}" r="70" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="12"/><path d="M${MF + 610} ${MY + 240}l70 70" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>` +
    card(60, 380, 420, 190) + T(88, 422, 'From data to decisions', { size: 19, weight: 700, fill: MUTED }) +
    ['Collect', 'Clean', 'Analyse', 'Share'].map((s, i) => `<circle cx="${110 + i * 106}" cy="${485}" r="24" fill="${i === 2 ? a : '#EEF3FA'}"/>` + T(110 + i * 106, 493, String(i + 1), { size: 20, weight: 800, fill: i === 2 ? '#fff' : a, anchor: 'middle' }) + T(110 + i * 106, 540, s, { size: 17, weight: 600, anchor: 'middle' }) + (i < 3 ? arrow(138 + i * 106, 485, 186 + i * 106, 485, '#9AA9BC') : '')).join('')],
  mis: ['MIS reporting', 'Monthly MIS report with key figures and a status table', a =>
    frame(MF, MY, MW, MH, 'Monthly MIS report', a) +
    [['Sales', '₹1.24 Cr', '#2FA36B'], ['Collections', '92%', '#2A6EB5'], ['Overdue', '₹6.8 L', '#E25D4F']].map(([k, v, c], i) => R(MF + 24 + i * 236, MY + 78, 220, 96, 14, '#F7F9FC', `stroke="${LINE}"`) + R(MF + 24 + i * 236, MY + 78, 6, 96, 3, c) + T(MF + 46 + i * 236, MY + 112, k, { size: 17, weight: 600, fill: MUTED }) + T(MF + 46 + i * 236, MY + 152, v, { size: 28, weight: 800 })).join('') +
    sheet(MF + 24, MY + 200, [230, 160, 160, 142], [['Branch', 'Target', 'Actual', 'Status'], ['Kolkata', '40.0', '42.6', ''], ['Delhi', '35.0', '31.8', ''], ['Mumbai', '38.0', '38.9', ''], ['Pune', '22.0', '19.4', '']], { num: [1, 2], rh: 50 }) +
    ['#2FA36B', '#F2B33D', '#2FA36B', '#E25D4F'].map((c, i) => `<circle cx="${MF + 24 + 550 + 71}" cy="${MY + 200 + 50 * (i + 1) + 25}" r="10" fill="${c}"/>`).join('') +
    card(70, 400, 280, 170) + bars(98, 440, 224, 100, [62, 48, 70, 40], a, { hi: 2 })],
  vba: ['Excel VBA', 'Code window with a VBA macro that formats a report, and a run button', a =>
    frame(MF, MY, MW, MH, 'Module1 (Code)', a, true) +
    code(MF + 36, MY + 110, ['Sub FormatReport()', '    Range("A1:F1").Font.Bold = True', '    Columns("A:F").AutoFit', '    Range("F2:F50").NumberFormat = "#,##0"', '    MsgBox "Report ready"', 'End Sub'], 21, 50) +
    card(80, 400, 300, 160) + `<circle cx="150" cy="480" r="40" fill="${a}"/><path d="M138 458l36 22-36 22z" fill="#fff"/>` + T(210, 472, 'Run macro', { size: 22, weight: 700 }) + T(210, 502, 'One click', { size: 18, weight: 500, fill: MUTED })],
  appsscript: ['Apps Script', 'Script editor with an onEdit function that adds a timestamp to a sheet', a =>
    frame(MF, MY, MW, MH, 'Code.gs', a, true) +
    code(MF + 36, MY + 110, ['function onEdit(e) {', '  const sheet = e.range.getSheet();', "  if (sheet.getName() !== 'Orders') return;", '  // stamp the time next to the edit', '  e.range.offset(0, 1).setValue(new Date());', '}'], 20, 50) +
    card(60, 390, 340, 180) + sheet(84, 414, [130, 162], [['Order', 'Updated'], ['#1042', '20 Dec, 10:14'], ['#1043', '20 Dec, 10:31']], { rh: 40, size: 16 }) +
    `<circle cx="384" cy="398" r="34" fill="${a}"/><path d="M388 376l-16 26h12l-4 20 16-26h-12z" fill="#fff"/>`],
  query: ['Google Sheets', 'Spreadsheet using the QUERY function to total sales by region', a =>
    frame(MF, MY, MW, MH, 'Sales tracker', a) + fbar(MF + 24, MY + 74, MW - 48, '=QUERY(A1:D, "select B, sum(D) group by B")', a) +
    sheet(MF + 24, MY + 138, [346, 346], [['Region', 'Total sales (₹)'], ['East', '1,24,500'], ['North', '98,200'], ['South', '1,40,300'], ['West', '87,650']], { num: [1], rh: 56, hi: 3, hiCol: 1, acc: a }) +
    card(70, 380, 300, 190) + T(96, 420, 'Result, by region', { size: 19, weight: 700, fill: MUTED }) + bars(100, 440, 240, 100, [124, 98, 140, 88], a, { hi: 2 })],
  aichat: ['Gen AI at work', 'AI assistant chat summarising a sales report into bullet points', a =>
    frame(MF, MY, MW, MH, 'AI assistant', a) +
    R(MF + 300, MY + 86, 410, 70, 18, a) + T(MF + 324, MY + 128, 'Summarise this report in 5 points', { size: 19, weight: 600, fill: '#fff' }) +
    `<circle cx="${MF + 54}" cy="${MY + 210}" r="24" fill="${a}"/><path d="M${MF + 54} ${MY + 194}l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#fff"/>` +
    R(MF + 92, MY + 184, 560, 250, 18, '#F3F0FE') + [0, 1, 2, 3, 4].map(i => `<circle cx="${MF + 124}" cy="${MY + 226 + i * 44}" r="6" fill="${a}"/>` + R(MF + 142, MY + 219 + i * 44, [420, 360, 440, 300, 380][i], 14, 7, '#D9D2FB')).join('') +
    card(70, 400, 300, 160) + `<path d="M104 432h56l20 20v70h-76z" fill="#EEF3FA" stroke="${LINE}" stroke-width="2"/>` + T(200, 470, 'Q3 sales.xlsx', { size: 20, weight: 700 }) + T(200, 500, 'Attached', { size: 17, fill: MUTED })],
  aisafe: ['Safe AI at work', 'AI chat where private customer details are hidden, with a shield showing data is protected', a =>
    frame(MF, MY, MW, MH, 'AI assistant', a) +
    R(MF + 230, MY + 86, 480, 110, 18, a) + T(MF + 256, MY + 128, 'Draft a polite reply to this complaint', { size: 19, weight: 600, fill: '#fff' }) +
    T(MF + 256, MY + 166, 'Customer:', { size: 18, weight: 600, fill: '#fff', op: '.85' }) + R(MF + 352, MY + 150, 150, 22, 6, '#fff', 'fill-opacity=".55"') + R(MF + 512, MY + 150, 120, 22, 6, '#fff', 'fill-opacity=".55"') +
    R(MF + 40, MY + 230, 600, 200, 18, '#F3F0FE') + lines(MF + 72, MY + 270, [470, 520, 400, 500, 300], '#D9D2FB', 14, 32) +
    card(70, 370, 300, 200) + `<path d="M220 398l58 22v44c0 38-26 64-58 76-32-12-58-38-58-76v-44z" fill="${a}"/>` + `<path d="M196 466l16 16 30-32" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`],
  ml: ['Machine learning', 'Scatter plot with two groups separated by a learned line, and a small neural network', a => {
    const pts = [[90, 120], [130, 160], [170, 110], [120, 210], [200, 180], [160, 250], [230, 140], [80, 260]].map(([x, y]) => `<circle cx="${MF + 60 + x}" cy="${MY + 60 + y}" r="11" fill="${a}"/>`).join('') +
      [[420, 260], [470, 320], [520, 280], [560, 360], [450, 380], [600, 300], [500, 400], [620, 400]].map(([x, y]) => `<circle cx="${MF + 60 + x}" cy="${MY + 60 + y}" r="11" fill="#F2B33D"/>`).join('');
    const L = [[3, 100], [4, 175], [2, 250]], nodes = L.map(([n, x]) => Array.from({ length: n }, (_, i) => [x, 420 + (i - (n - 1) / 2) * 40]));
    let net = ''; nodes.slice(0, -1).forEach((col, k) => col.forEach(p => nodes[k + 1].forEach(q => { net += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${a}" stroke-opacity=".35" stroke-width="2"/>`; })));
    return frame(MF, MY, MW, MH, 'Model training', a) + `<path d="M${MF + 60} ${MY + 420}L${MF + 690} ${MY + 90}" stroke="${INK}" stroke-width="4" stroke-dasharray="14 10"/>` + pts +
      card(60, 320, 270, 220) + net + nodes.flat().map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${a}" stroke-width="5"/>`).join(''); }],
  python: ['Python', 'Python code using pandas to total sales by region, with a bar chart of the result', a =>
    frame(MF, MY, MW, MH, 'analysis.py', a, true) +
    code(MF + 36, MY + 110, ['import pandas as pd', '', 'df = pd.read_csv("sales.csv")', 'by_region = df.groupby("region")["amount"].sum()', 'by_region.plot(kind="bar")'], 20, 52) +
    card(70, 380, 300, 190) + T(96, 420, 'Output', { size: 19, weight: 700, fill: MUTED }) + bars(100, 440, 240, 100, [70, 52, 88, 61], a, { hi: 2 })],
  sql: ['SQL', 'SQL query totalling sales by region, next to a database', a =>
    frame(MF, MY, MW, MH, 'query.sql', a, true) +
    code(MF + 36, MY + 110, ['SELECT region, SUM(amount) AS total', 'FROM sales', "WHERE order_date >= '2026-04-01'", 'GROUP BY region', 'ORDER BY total DESC;'], 21, 52) +
    card(90, 370, 260, 200) + [0, 1, 2].map(i => `<ellipse cx="220" cy="${416 + i * 46}" rx="80" ry="22" fill="${i === 0 ? a : '#fff'}" stroke="${a}" stroke-width="5"/>`).join('') +
    `<path d="M140 416v92c0 12 36 22 80 22s80-10 80-22v-92" fill="none" stroke="${a}" stroke-width="5"/>`],
  sap4: ['SAP S/4HANA', 'Separate finance tables in SAP ECC merging into one Universal Journal in S/4HANA', a =>
    card(70, 150, 360, 400) + T(100, 200, 'SAP ECC', { size: 24, weight: 800 }) + T(100, 230, 'separate tables', { size: 18, fill: MUTED }) +
    ['BKPF', 'BSEG', 'GLT0', 'COEP', 'ANEP'].map((s, i) => R(100, 256 + i * 54, 300, 42, 10, '#F2F6FB', `stroke="${LINE}"`) + T(120, 284 + i * 54, s, { size: 19, weight: 700, mono: true, fill: '#33415C' })).join('') +
    arrow(450, 350, 560, 350, a) + arrow(450, 300, 560, 330, a) + arrow(450, 400, 560, 370, a) +
    `<g filter="url(#sh)">${R(580, 170, 540, 360, 22, '#fff')}</g>` + `<path d="${topRound(580, 170, 540, 70, 22)}" fill="${a}"/>` + T(612, 214, 'SAP S/4HANA', { size: 24, weight: 800, fill: '#fff' }) +
    T(612, 300, 'Universal Journal', { size: 30, weight: 800 }) + T(612, 336, 'ACDOCA: one line item table', { size: 19, weight: 600, fill: MUTED, mono: false }) +
    ['FI', 'CO', 'Assets', 'Material ledger'].map((s, i) => pill(612 + [0, 70, 140, 260][i], 380, s, '#EEF3FA', a, 18)).join('') + lines(612, 450, [460, 380], '#E3EAF4', 14, 30)],
  erp: ['ERP', 'Procure-to-pay process: purchase order, goods receipt, invoice and payment', a =>
    frame(MF, MY, MW, MH, 'Procure to pay', a) +
    ['Purchase order', 'Goods receipt', 'Invoice', 'Payment'].map((s, i) => { const x = MF + 40 + i * 172; return R(x, MY + 200, 150, 120, 16, i === 3 ? a : '#F2F6FB', `stroke="${i === 3 ? a : LINE}"`) + T(x + 75, MY + 256, s.split(' ')[0], { size: 19, weight: 700, fill: i === 3 ? '#fff' : INK, anchor: 'middle' }) + T(x + 75, MY + 282, s.split(' ')[1] || '', { size: 19, weight: 700, fill: i === 3 ? '#fff' : INK, anchor: 'middle' }) + (i < 3 ? arrow(x + 152, MY + 260, x + 170, MY + 260, a) : ''); }).join('') +
    lines(MF + 40, MY + 370, [520, 420, 600], '#E3EAF4', 14, 30) +
    card(70, 400, 280, 160) + check(130, 480, 30, a) + T(176, 472, 'Posted', { size: 22, weight: 700 }) + T(176, 502, 'to the ledger', { size: 18, fill: MUTED })],
  prod: ['SAP PP', 'Plan-to-produce process: forecast, MRP run, production order and finished goods', a =>
    frame(MF, MY, MW, MH, 'Plan to produce', a) +
    ['Sales forecast', 'MRP run', 'Production order', 'Finished goods'].map((s, i) => { const x = MF + 40 + i * 172; return R(x, MY + 200, 150, 120, 16, i === 3 ? a : '#F2F6FB', `stroke="${i === 3 ? a : LINE}"`) + T(x + 75, MY + 256, s.split(' ')[0], { size: 19, weight: 700, fill: i === 3 ? '#fff' : INK, anchor: 'middle' }) + T(x + 75, MY + 282, s.split(' ')[1] || '', { size: 19, weight: 700, fill: i === 3 ? '#fff' : INK, anchor: 'middle' }) + (i < 3 ? arrow(x + 152, MY + 260, x + 170, MY + 260, a) : ''); }).join('') +
    lines(MF + 40, MY + 370, [520, 420, 600], '#E3EAF4', 14, 30) +
    card(70, 400, 280, 160) + check(130, 480, 30, a) + T(176, 472, 'Produced', { size: 22, weight: 700 }) + T(176, 502, 'and in stock', { size: 18, fill: MUTED })],
  tally: ['TallyPrime', 'Sales voucher with debit and credit entries including CGST and SGST, beside an accounts ledger', a =>
    frame(MF, MY, MW, MH, 'Sales voucher', a) +
    sheet(MF + 24, MY + 78, [330, 180, 182], [['Particulars', 'Debit (₹)', 'Credit (₹)'], ['Customer A/c', '11,800', ''], ['   Sales A/c', '', '10,000'], ['   CGST @ 9%', '', '900'], ['   SGST @ 9%', '', '900'], ['Total', '11,800', '11,800']], { num: [1, 2], rh: 54, hi: 5, hiCol: -1, acc: a }) +
    card(60, 370, 320, 200) + `<path d="M92 404h52c10 0 18 8 18 18v124H92z" fill="${a}"/>` + T(184, 430, 'Ledgers', { size: 21, weight: 800 }) +
    ['Sundry Debtors', 'Sales Accounts', 'Duties & Taxes'].map((s, i) => T(184, 468 + i * 30, s, { size: 17, weight: 500, fill: MUTED })).join('')],
  computer: ['Computer basics', 'Computer monitor showing a desktop with folders and an open window, with a mouse', a =>
    `<g filter="url(#sh)">${R(420, 100, 660, 400, 26, INK)}</g>` + R(440, 120, 620, 360, 12, '#EAF2FF') + R(440, 444, 620, 36, 0, '#fff', 'fill-opacity=".85"') +
    [0, 1, 2].map(i => `<path d="M${470} ${150 + i * 80}h26l8 8h30v42h-64z" fill="#F2B33D"/>` + R(468, 196 + i * 80, 70, 10, 5, '#9AA9BC')).join('') +
    `<g filter="url(#sh)">${R(620, 170, 380, 240, 14, '#fff')}</g>` + `<path d="${topRound(620, 170, 380, 40, 14)}" fill="${a}"/>` + lines(648, 240, [300, 250, 320, 200, 280], '#E3EAF4', 14, 30) +
    R(700, 500, 220, 26, 6, '#2B3A57') + R(640, 526, 340, 22, 11, '#2B3A57') + R(460, 452, 28, 20, 4, a) +
    card(100, 400, 230, 170) + `<rect x="185" y="430" width="60" height="100" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/><line x1="215" y1="436" x2="215" y2="466" stroke="${INK}" stroke-width="5"/>`],
  office: ['MS Office', 'Checklist of office skills for jobs with documents, spreadsheets and slides', a =>
    `<g filter="url(#sh)">${R(470, 90, 520, 510, 24, '#fff')}</g>` + R(650, 70, 160, 50, 14, INK) +
    ['Documents and mail merge', 'Formulas and pivot tables', 'Clear, simple slides', 'Email rules and calendar', 'Shortcuts that save time'].map((s, i) => check(530, 186 + i * 78, 20, i < 4 ? a : '#C9D6EA') + T(570, 194 + i * 78, s, { size: 23, weight: 600, fill: i < 4 ? INK : MUTED })).join('') +
    [['#1E5BB8', 0], ['#1D6F42', 1], ['#C2410C', 2]].map(([c, i]) => `<g filter="url(#sh)">${R(80 + i * 110, 300 + i * 40, 150, 190, 16, '#fff')}</g>` + R(80 + i * 110, 300 + i * 40, 150, 40, 0, c) + R(80 + i * 110, 300 + i * 40, 150, 16, 8, c) + lines(100 + i * 110, 362 + i * 40, [110, 90, 110, 70], '#E3EAF4', 12, 24)).join('')],
  interview: ['Interviews', 'Job interview: the interviewer asks tell me about yourself, and the candidate answers', a =>
    `<g filter="url(#sh)">${R(120, 130, 560, 120, 24, '#fff')}</g>` + `<path d="M180 248l-10 44 52-44z" fill="#fff"/>` + avatar(110, 330, 110, '#9AA9BC') +
    T(152, 202, '“So, tell me about yourself.”', { size: 30, weight: 700 }) +
    `<g filter="url(#sh)">${R(470, 310, 560, 200, 24, a)}</g>` + `<path d="M960 508l40 44-4-44z" fill="${a}"/>` + avatar(1080, 560, 110, INK) +
    ['Present', 'Past', 'Future'].map((s, i) => pill(504 + i * 150, 342, s, '#fff', a, 18)).join('') + lines(504, 410, [460, 400, 300], '#fff', 14, 30).replace(/fill="#fff"/g, 'fill="#fff" fill-opacity=".55"')],
  gd: ['Group discussion', 'Group discussion around a table with one participant speaking', a => {
    const seats = [[600, 175], [820, 250], [820, 450], [600, 525], [380, 450], [380, 250]];
    return `<ellipse cx="600" cy="350" rx="190" ry="120" fill="#fff" stroke="${LINE}" stroke-width="3"/>` + `<ellipse cx="600" cy="350" rx="150" ry="86" fill="${a}" fill-opacity=".08"/>` +
      seats.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="44" fill="${i === 1 ? a : '#fff'}" stroke="${i === 1 ? a : '#C9D6EA'}" stroke-width="5"/>` + avatar(x, y + 10, 52, i === 1 ? '#fff' : '#9AA9BC')).join('') +
      `<g filter="url(#sh)">${R(880, 110, 260, 110, 22, '#fff')}</g><path d="M900 218l-18 34 50-34z" fill="#fff"/>` + lines(910, 140, [200, 160, 190], '#E3EAF4', 12, 24) +
      card(60, 140, 250, 150) + T(88, 186, 'Topic', { size: 18, weight: 700, fill: MUTED }) + T(88, 222, 'Work from home', { size: 22, weight: 800 }) + T(88, 252, 'or office?', { size: 22, weight: 800 }); }],
  code: ['Programming', 'Code editor with a short C program and its output', a =>
    frame(MF, MY, MW, MH, 'main.c', a, true) +
    code(MF + 36, MY + 110, ['#include <stdio.h>', '', 'int main(void) {', '    printf("Hello, MARS!\\n");', '    return 0;', '}'], 21, 50) +
    card(70, 390, 320, 170) + R(70, 390, 320, 44, 0, INK) + R(70, 390, 320, 20, 20, INK) + T(96, 418, 'Output', { size: 17, weight: 700, fill: '#C9D6EA' }) + T(96, 492, '> Hello, MARS!', { size: 22, mono: true, weight: 700, fill: a })],
  excel: ['Excel', 'Spreadsheet with a SUMIFS formula and a column chart', a =>
    frame(MF, MY, MW, MH, 'Sales.xlsx', a) + fbar(MF + 24, MY + 74, MW - 48, '=SUMIFS(D2:D9, B2:B9, "East")', a) +
    sheet(MF + 24, MY + 138, [120, 200, 200, 172], [['Month', 'Region', 'Rep', 'Sales'], ['Apr', 'East', 'Asha', '42,000'], ['Apr', 'West', 'Rahul', '38,500'], ['May', 'East', 'Meera', '45,800'], ['May', 'North', 'Imran', '40,200'], ['Total', 'East', '', '87,800']], { num: [3], rh: 52, hi: 5, hiCol: 3, acc: a }) +
    card(70, 390, 290, 180) + bars(96, 420, 236, 110, [42, 38, 46, 40], a, { hi: 2 })],
  learn: ['Tips and guides', 'Open laptop with a lesson on screen and a light bulb idea', a =>
    `<g filter="url(#sh)">${R(400, 120, 600, 360, 24, INK)}</g>` + R(422, 142, 556, 316, 12, '#fff') + `<path d="M330 480h740l-40 50H370z" fill="#2B3A57"/>` +
    R(452, 176, 240, 26, 13, a) + lines(452, 230, [480, 420, 460, 380, 300], '#E3EAF4', 14, 34) +
    card(110, 200, 220, 240) + `<circle cx="220" cy="292" r="56" fill="#F2B33D"/>` + R(196, 346, 48, 40, 8, '#9AA9BC') + `<path d="M210 276v30M230 276v30" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` + `<path d="M220 214v-22M164 236l-15-15M276 236l15-15M146 292h-22M294 292h22" stroke="#F2B33D" stroke-width="7" stroke-linecap="round"/>`]
};

/* which picture fits an article: first by its title and address, then its course, then its category */
const RULES = [
  ['prod', /\bsap pp\b|production planning/], ['sap4', /s\s?\/?\s?4\s?hana|\becc\b/], ['tally', /tally|voucher|\bledger|\bgst\b/], ['erp', /\bsap\b|netsuite|business central|dynamics 365|\berp\b/],
  ['lookup', /xlookup|vlookup|index.?match|lookup/], ['shortcuts', /shortcut|keyboard/], ['budget', /budget|household|homemaker|expense/],
  ['vba', /\bvba\b|macro/], ['query', /query function|\bquery\b(?!.*power)/], ['appsscript', /apps? ?script|automat/],
  ['powerbi', /power ?bi|\bdax\b|dashboard|power query|power pivot|tableau|looker/], ['roadmap', /roadmap|learning path|career path|how to become/],
  ['mis', /\bmis\b|reporting/], ['ml', /machine learning|\bml\b|deep learning|neural/], ['python', /python|pandas/], ['sql', /\bsql\b|database/],
  ['analytics', /data analy|analytics|statistic/],
  ['aisafe', /(safe|privacy|secure|risk|responsibl)[\s\S]*(\bai\b|chatgpt|claude|copilot|gemini)|(\bai\b|chatgpt|claude|copilot|gemini)[\s\S]*(safe|privacy|secure|risk|responsibl)/],
  ['aichat', /claude|chatgpt|gemini|copilot|gen ?ai|\bai\b|prompt/], ['interview', /interview|tell me about yourself|resume|\bcv\b/],
  ['gd', /group discussion|\bgd\b|communication|spoken english/], ['computer', /basic computer|computer skills|computer basics|windows|typing/],
  ['office', /ms office|microsoft office|\bword\b|powerpoint|outlook|office skills/], ['code', /programming|c\+\+|javascript|\bhtml\b|web app|coding/],
  ['excel', /excel|spreadsheet|pivot|formula|google sheets?/]
];
const BY_CAT = { 'Office & Productivity': 'office', 'Data & Analytics': 'analytics', 'AI & Programming': 'aichat', 'Automation & Google': 'appsscript', 'ERP & Accounting': 'erp', 'Career Skills': 'interview' };
const match = s => { s = String(s || '').toLowerCase().replace(/-/g, ' '); const r = RULES.find(([, re]) => re.test(s)); return r ? r[0] : null; };
const topicOf = p => match(p.title + ' ' + p.slug) || match(p.course) || BY_CAT[p.cat] || 'learn';

function svgFor(key, cat) {
  const [tint, acc] = CAT[cat] || CAT._, [label, alt, draw] = TOPICS[key] || TOPICS.learn;
  const tagW = Math.round(label.length * 13.4 + 62);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt)}">
<title>${esc(alt)}</title>
<defs><pattern id="g" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="${acc}" stroke-opacity=".09"/></pattern>
<filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="16"/><feOffset dy="14"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect width="${W}" height="${H}" fill="${tint}"/><rect width="${W}" height="${H}" fill="url(#g)"/>
<circle cx="1110" cy="40" r="230" fill="${acc}" fill-opacity=".08"/>
${draw(acc)}
${R(56, 44, tagW, 50, 25, '#fff', `stroke="${LINE}"`)}<circle cx="84" cy="69" r="8" fill="${acc}"/>${T(102, 77, label, { size: 22, weight: 700 })}
${T(60, 636, 'MARS Blog', { size: 20, weight: 800, fill: INK, op: '.45' })}
</svg>
`;
}

module.exports = { topicOf, svgFor, altFor: key => (TOPICS[key] || TOPICS.learn)[1], TOPICS: Object.keys(TOPICS) };
