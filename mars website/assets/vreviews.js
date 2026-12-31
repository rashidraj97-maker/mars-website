/* Learner video reviews: a featured video with the learner's details, plus a row to switch between reviews when there are more.
 * Rendered into <div id="vrev"></div> (home page, before "What our clients say"; Reviews page, above the tabs).
 * To add a review: add one line to VREV (16:9 MP4 + poster JPG in assets/reviews/),
 * or for a video on the MARS YouTube channel: yt: '<video id>' and poster: 'https://i.ytimg.com/vi/<video id>/maxresdefault.jpg'.
 * ns: 1 = no star row (the learner gave a spoken review, not a star rating); course can be left out.
 * A line with pv: 'name' shows only with ?preview=name in the address, until it is approved. */
(function () {
  const PREVIEW = /[?&]preview=vreview\b/.test(location.search), LIVE = true;
  if (!LIVE && !PREVIEW) return;
  const host = document.getElementById('vrev'); if (!host) return;
  const pvOn = k => new RegExp('[?&]preview=' + k + '\\b').test(location.search);
  /* Horizontal slider of review cards (preview: ?preview=revslider, kept while browsing; ?preview=off turns it off). */
  const SLIDER_LIVE = true, SLIDER = SLIDER_LIVE || (() => { const q = location.search;
    try { if (/[?&]preview=revslider\b/.test(q)) sessionStorage.setItem('mars_pv_revslider', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_revslider'); return sessionStorage.getItem('mars_pv_revslider') === '1'; }
    catch (e) { return /[?&]preview=revslider\b/.test(q); } })();

  const VREV = [
    { name: 'Mrinmoy Bag', pv: 'mrinmoy', course: 'Advanced Excel', mode: 'MARS Learner', video: 'assets/reviews/mrinmoy-bag.mp4', poster: 'assets/reviews/mrinmoy-bag.jpg', len: '0:59', tall: 1, sl: 1, ns: 1,
      text: 'Mrinmoy, an MBA student, talks about his Advanced Excel course at MARS: practical, real-time problems instead of theory, and why he recommends it to friends and working professionals.' },
    { name: 'Shamsul Hossain', course: 'Advanced Excel', mode: 'MARS Learner', video: 'assets/reviews/shamsul-hossain.mp4', poster: 'assets/reviews/shamsul-hossain.jpg', len: '0:59', tall: 1, sl: 1, ns: 1,
      text: 'Shamsul talks about his Advanced Excel course at MARS: how it cleared his doubts and why he recommends it to students and working professionals.' },
    { name: 'Adnan Alam Khan', mode: 'MARS Learner', video: 'assets/reviews/adnan-alam-khan.mp4', poster: 'assets/reviews/adnan-alam-khan.jpg', len: '0:47', tall: 1, sl: 1, ns: 1,
      text: 'Adnan talks about learning Excel at MARS: how the teaching goes from the basics to advanced, with formulas and pivot tables.' },
    { name: 'Md Yusuf Alam', mode: 'MARS Learner', video: 'assets/reviews/md-yusuf-alam.mp4', poster: 'assets/reviews/md-yusuf-alam.jpg', len: '0:41', tall: 1, sl: 1, ns: 1,
      text: 'Yusuf joined after his friends suggested MARS. He talks about the clear explanations and the family-like support.' },
    { name: 'Adnai Ali', mode: 'MARS Learner', video: 'assets/reviews/adnai-ali.mp4', poster: 'assets/reviews/adnai-ali.jpg', len: '0:34', tall: 1, sl: 1, ns: 1,
      text: 'Adnai talks about the teaching style at MARS, the class recordings and the help he gets even after the training.' },
    { name: 'Sourav Jalan', course: 'Advanced Excel & PowerPoint', mode: 'MARS Learner', video: 'assets/reviews/sourav-jalan.mp4', poster: 'assets/reviews/sourav-jalan.jpg', len: '0:55', tall: 1, sl: 1,
      text: 'Sourav shares his experience of learning Advanced Excel & PowerPoint at MARS, in his own words.' },
    { name: 'Suman Hait', course: 'SAP MM', mode: 'MARS Learner', yt: 'NmAcYBlQ4J8', poster: 'https://i.ytimg.com/vi/NmAcYBlQ4J8/maxresdefault.jpg', len: '2:31',
      text: 'Suman talks about his SAP MM course at MARS: why he chose it, how the trainers and classes were, what he learned and whether he would recommend MARS.' },
    { name: 'Debjit Paul', course: 'Data Analytics Course', mode: 'Classroom · Kolkata', video: 'assets/reviews/debjit-paul-clean.mp4', poster: 'assets/reviews/debjit-paul-clean.jpg', len: '0:18',
      text: 'Debjit shares his experience of learning Data Analytics at MARS: the training, the trainers and the hands-on practice.' },
    { name: 'Prasenjit Sengupta', course: 'MIS', mode: 'MARS Learner', video: 'assets/reviews/prasenjit-sengupta.mp4', poster: 'assets/reviews/prasenjit-sengupta.jpg', len: '1:20',
      text: 'Prasenjit talks about his MIS training at MARS: what he learned, how the trainers taught and how it helps him at work.' },
  ].filter(r => (!r.pv || pvOn(r.pv)) && (!r.sl || SLIDER));   // sl: only in the slider (preview until it goes live)

  const css = `
.vr{position:relative;padding:96px 0;background:linear-gradient(180deg,#FFFFFF 0%,#F4F7FC 100%);overflow:hidden}
.vr:before{content:"";position:absolute;width:640px;height:640px;right:-220px;top:-260px;border-radius:50%;background:radial-gradient(circle,rgba(90,169,255,.16),transparent 65%);pointer-events:none}
.vr:after{content:"";position:absolute;width:520px;height:520px;left:-200px;bottom:-260px;border-radius:50%;background:radial-gradient(circle,rgba(255,194,60,.16),transparent 65%);pointer-events:none}
.vr .wrap{position:relative;z-index:1}
.vr-head{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;margin-bottom:36px}
.vr-head h2{font-size:clamp(2rem,4vw,2.9rem);margin:10px 0 10px}
.vr-head h2 em{font-style:normal;font-family:"DM Serif Display",Georgia,serif;font-weight:400;letter-spacing:-.01em;color:var(--brand)}
.vr-head p{margin:0;color:var(--muted);max-width:560px;font-size:1.05rem}
.vr-g{display:inline-flex;align-items:center;gap:10px;padding:10px 16px;border-radius:14px;background:#fff;border:1px solid var(--line);box-shadow:0 10px 26px -16px rgba(11,30,63,.35);text-decoration:none;color:var(--ink);font-weight:700;font-size:.92rem}
.vr-g b{font-size:1.15rem}.vr-g .st{color:#F5A623;letter-spacing:1px}.vr-g svg{width:22px;height:22px}
.vr-main{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:28px;align-items:center}
.vr-player{position:relative;width:100%;border-radius:26px;overflow:hidden;background:#0B1630;aspect-ratio:16/9;box-shadow:0 40px 80px -36px rgba(11,30,63,.55),0 0 0 1px rgba(11,30,63,.06)}
.vr-player video,.vr-player img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.vr-player video[hidden]{display:none}
.vr-player iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;z-index:2}
.vr-player.yt img,.vr-player.yt .vr-shade,.vr-player.yt .vr-cap,.vr-player.yt .vr-play{display:none}
.vr-player .vr-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,18,42,0) 45%,rgba(6,18,42,.78) 100%);transition:opacity .4s}
.vr-play{position:absolute;left:50%;top:50%;width:92px;height:92px;margin:-46px 0 0 -46px;border:0;border-radius:50%;cursor:pointer;display:grid;place-items:center;background:var(--gold);color:var(--ink);box-shadow:0 18px 40px -10px rgba(0,0,0,.5);transition:transform .25s}
.vr-play:before,.vr-play:after{content:"";position:absolute;inset:-12px;border-radius:50%;border:2px solid rgba(255,194,60,.7);animation:vr-ring 2.2s ease-out infinite}
.vr-play:after{animation-delay:1.1s}
.vr-play svg{width:34px;height:34px;margin-left:5px}
.vr-play:hover{transform:scale(1.07)}
@keyframes vr-ring{from{transform:scale(.85);opacity:1}to{transform:scale(1.45);opacity:0}}
.vr-cap{position:absolute;left:22px;right:22px;bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;color:#fff;transition:opacity .4s}
.vr-cap b{display:block;font:800 1.25rem "Plus Jakarta Sans",Inter,sans-serif}
.vr-cap span{font-size:.9rem;color:rgba(255,255,255,.82)}
.vr-len{flex:none;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;background:rgba(255,255,255,.16);backdrop-filter:blur(6px);font:700 .82rem Inter,sans-serif}
.vr-player.on .vr-shade,.vr-player.on .vr-cap,.vr-player.on .vr-play,.vr-player.on img{opacity:0;pointer-events:none}
.vr-card{position:relative;display:flex;flex-direction:column;border-radius:26px;padding:34px 32px 28px;background:linear-gradient(160deg,#0B1E3F 0%,#06122A 100%);color:#fff;overflow:hidden;box-shadow:0 40px 80px -40px rgba(11,30,63,.6)}
.vr-card:before{content:"\\201C";position:absolute;right:20px;top:-34px;font:400 11rem/1 "DM Serif Display",Georgia,serif;color:rgba(255,194,60,.16);pointer-events:none}
.vr-card:after{content:"";position:absolute;width:260px;height:260px;right:-90px;bottom:-110px;border-radius:50%;background:radial-gradient(circle,rgba(255,194,60,.22),transparent 65%)}
.vr-ver{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;background:rgba(34,197,94,.14);border:1px solid rgba(34,197,94,.4);color:#86EFAC;font:700 .76rem Inter,sans-serif;letter-spacing:.04em}
.vr-ver svg{width:14px;height:14px}
.vr-stars{margin:22px 0 10px;color:var(--gold);font-size:1.25rem;letter-spacing:3px}
.vr-txt{position:relative;z-index:1;margin:0 0 26px;font:400 1.35rem/1.45 "DM Serif Display",Georgia,serif;color:#fff}
.vr-who{position:relative;z-index:1;margin-top:auto;display:flex;align-items:center;gap:14px;padding-top:20px;border-top:1px solid rgba(255,255,255,.12)}
.vr-who .vr-av{width:52px;height:52px;flex:none;border-radius:50%;display:grid;place-items:center;font:800 1.05rem "Plus Jakarta Sans",Inter,sans-serif;color:#0B1630;background:linear-gradient(135deg,#FFE29A,#FFC23C);box-shadow:0 0 0 4px rgba(255,194,60,.18)}
.vr-who b{display:block;font:800 1.08rem "Plus Jakarta Sans",Inter,sans-serif}
.vr-who .vr-mode{font-size:.86rem;color:rgba(255,255,255,.7)}
.vr-who .vr-pill{display:inline-block;margin-top:4px;padding:3px 10px;border-radius:99px;background:var(--gold);color:var(--ink);font:800 .74rem Inter,sans-serif}
.vr-go{position:relative;z-index:1;margin-top:20px;display:flex;gap:10px;flex-wrap:wrap}
.vr-go a{flex:1;white-space:nowrap;display:inline-flex;justify-content:center;align-items:center;gap:6px;padding:12px 16px;border-radius:12px;font-weight:800;font-size:.92rem;text-decoration:none}
.vr-go .a1{background:var(--gold);color:var(--ink)}.vr-go .a2{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);color:#fff}
.vr-go a:hover{filter:brightness(1.06)}
.vr-row{display:flex;gap:16px;margin-top:22px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}
.vr-row button{flex:0 0 220px;scroll-snap-align:start;border:2px solid transparent;border-radius:16px;padding:0;overflow:hidden;cursor:pointer;background:#fff;text-align:left;box-shadow:0 12px 26px -18px rgba(11,30,63,.45)}
.vr-row button.on{border-color:var(--gold)}
.vr-row img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}
.vr-row span{display:block;padding:10px 12px;font:700 .85rem Inter,sans-serif;color:var(--ink)}
body[data-page=reviews] #vrev+section{padding-top:56px}
@media (max-width:900px){.vr{padding:68px 0}.vr-main{grid-template-columns:1fr}.vr-card{padding:28px 24px 24px}.vr-txt{font-size:1.2rem}.vr-play{width:74px;height:74px;margin:-37px 0 0 -37px}.vr-cap b{font-size:1.05rem}}
@media (prefers-reduced-motion:reduce){.vr-play:before,.vr-play:after{animation:none}}`;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ini = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  const WA = 'https://wa.me/919870259245?text=' + encodeURIComponent('Hi MARS, I watched a learner video review on your website. I would like to know more about your courses.');
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  if (SLIDER) {
    const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
    const ARW = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    const st2 = document.createElement('style'); st2.textContent = `
.vrs{position:relative}
.vrs-track{display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;padding:12px 22px 48px;margin:-12px -22px -22px;scroll-padding-inline:22px;outline:none}
.vrs-track::-webkit-scrollbar{display:none}
.vrs-track:focus-visible{box-shadow:0 0 0 2px var(--gold);border-radius:22px}
.vrs-c{flex:0 0 calc((100% - 48px)/2.45);scroll-snap-align:start;display:flex;flex-direction:column;border-radius:22px;background:#fff;border:1px solid var(--line);overflow:hidden;box-shadow:0 22px 44px -30px rgba(11,30,63,.45);transition:transform .25s,box-shadow .25s}
.vrs-c:hover{transform:translateY(-4px);box-shadow:0 30px 56px -30px rgba(11,30,63,.55)}
.vrs-m{position:relative;aspect-ratio:16/9;background:#0B1630;overflow:hidden;cursor:pointer}
.vrs-m img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}
.vrs-c:hover .vrs-m img{transform:scale(1.04)}
.vrs-m video,.vrs-m iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000;object-fit:contain;z-index:2}
.vrs-m .vrs-bg{position:absolute;inset:-20px;width:calc(100% + 40px);height:calc(100% + 40px);object-fit:cover;filter:blur(18px) brightness(.75);transform:none!important}
.vrs-m.tall img.vrs-fg{object-fit:contain}
.vrs-m .vr-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,18,42,0) 40%,rgba(6,18,42,.7) 100%)}
.vrs-play{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--gold);color:var(--ink);cursor:pointer;box-shadow:0 14px 30px -8px rgba(255,178,36,.65);transition:transform .2s}
.vrs-play svg{width:26px;height:26px;margin-left:4px}
.vrs-m:hover .vrs-play{transform:scale(1.08)}
.vrs-m .vr-len{position:absolute;right:12px;bottom:12px;color:#fff}
.vrs-yt{position:absolute;left:12px;bottom:12px;padding:5px 10px;border-radius:99px;background:rgba(255,0,0,.85);color:#fff;font:800 .7rem Inter,sans-serif;letter-spacing:.04em}
.vrs-b{display:flex;flex-direction:column;gap:12px;padding:20px 22px 22px;flex:1}
.vrs-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.vrs-top .st{color:#F5A623;letter-spacing:2px;font-size:1rem}
.vrs-top .vb{font:700 .82rem Inter,sans-serif;color:var(--brand)}
.vrs-top .ok{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:99px;background:rgba(34,197,94,.1);color:#15803D;font:700 .7rem Inter,sans-serif}
.vrs-top .ok svg{width:12px;height:12px}
.vrs-b p{margin:0;color:#334155;font-size:.95rem;line-height:1.55}
.vrs-who{margin-top:auto;display:flex;align-items:center;gap:12px;padding-top:14px;border-top:1px solid var(--line)}
.vrs-who .vr-av{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;font:800 .95rem "Plus Jakarta Sans",Inter,sans-serif;color:#0B1630;background:linear-gradient(135deg,#FFE29A,#FFC23C)}
.vrs-who b{display:block;font:800 1rem "Plus Jakarta Sans",Inter,sans-serif;color:var(--ink)}
.vrs-who span{display:block;font-size:.82rem;color:var(--muted)}
.vrs-arw{position:absolute;z-index:3;top:calc(50% - 60px);width:50px;height:50px;margin-top:-25px;border-radius:50%;border:1px solid var(--line);background:#fff;color:var(--ink);display:grid;place-items:center;cursor:pointer;box-shadow:0 14px 30px -14px rgba(11,30,63,.5);transition:background .2s,opacity .2s,transform .2s}
.vrs-arw svg{width:22px;height:22px}
.vrs-arw:hover{background:var(--gold);transform:scale(1.06)}
.vrs-arw.prev{left:-25px}.vrs-arw.next{right:-25px}
.vrs-arw[disabled]{opacity:0;pointer-events:none}
.vrs-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:4px}
.vrs-dots{display:flex;gap:8px}
.vrs-dots button{width:9px;height:9px;padding:0;border:0;border-radius:99px;background:#CBD5E1;cursor:pointer;transition:width .25s,background .25s}
.vrs-dots button.on{width:26px;background:var(--gold)}
.vrs-acts{display:flex;gap:10px;flex-wrap:wrap}
.vrs-acts a{display:inline-flex;align-items:center;gap:6px;padding:11px 18px;border-radius:12px;font-weight:800;font-size:.9rem;text-decoration:none}
.vrs-acts .a1{background:var(--gold);color:var(--ink)}.vrs-acts .a2{background:#fff;border:1px solid var(--line);color:var(--ink)}
@media (max-width:1024px){.vrs-c{flex-basis:calc((100% - 24px)/1.6)}}
@media (max-width:700px){.vrs-track{gap:16px}.vrs-c{flex-basis:84%}.vrs-arw{width:42px;height:42px;margin-top:-21px}.vrs-arw.prev{left:-8px}.vrs-arw.next{right:-8px}.vrs-foot{justify-content:center}.vrs-b{padding:18px}}`;
    document.head.appendChild(st2);
    host.innerHTML = `<section class="vr" id="video-reviews" aria-labelledby="vr-t"><div class="wrap">
    <div class="vr-head">
      <div><span class="eyebrow">Video reviews</span><h2 id="vr-t">Hear it from <em>our learners.</em></h2><p>Unscripted reviews from people who trained with MARS, in their own words.</p></div>
      <a class="vr-g" href="https://search.google.com/local/reviews?placeid=ChIJA2Tq7_ax5zsRdXed0byIdqg" target="_blank" rel="noopener">${G}<b>5.0</b><span class="st">★★★★★</span><span>1.1K+ Google reviews</span></a>
    </div>
    <div class="vrs">
      <button class="vrs-arw prev" type="button" aria-label="Previous video review">${ARW('M15 5l-7 7 7 7')}</button>
      <div class="vrs-track" tabindex="0" role="region" aria-label="Video reviews: swipe or use the arrows to see more">${VREV.map((r, i) => `<article class="vrs-c">
        <div class="vrs-m${r.tall ? ' tall' : ''}" data-i="${i}">${r.tall ? `<img class="vrs-bg" src="${esc(r.poster)}" alt="" aria-hidden="true">` : ''}<img class="vrs-fg" src="${esc(r.poster)}" alt="" loading="${i < 3 ? 'eager' : 'lazy'}"><span class="vr-shade"></span>
          <button class="vrs-play" type="button" aria-label="Play ${esc(r.name)}'s video review">${PLAY}</button>
          ${r.yt ? '<span class="vrs-yt">YouTube</span>' : ''}<span class="vr-len">▶ ${esc(r.len)}</span></div>
        <div class="vrs-b">
          <div class="vrs-top">${r.ns ? '<span class="vb">Video review</span>' : '<span class="st" aria-label="5 out of 5">★★★★★</span>'}<span class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Verified learner</span></div>
          <p>${esc(r.text)}</p>
          <div class="vrs-who"><span class="vr-av">${esc(ini(r.name))}</span><div><b>${esc(r.name)}</b><span>${[r.course, r.mode].filter(Boolean).map(esc).join(' · ')}</span></div></div>
        </div></article>`).join('')}</div>
      <button class="vrs-arw next" type="button" aria-label="Next video review">${ARW('M9 5l7 7-7 7')}</button>
    </div>
    <div class="vrs-foot"><div class="vrs-dots" role="group" aria-label="Choose a video review">${VREV.map((r, i) => `<button type="button" aria-label="${esc(r.name)}"${i ? '' : ' class="on"'}></button>`).join('')}</div>
      <div class="vrs-acts"><a class="a1" href="courses.html">Explore courses →</a><a class="a2" href="${WA}" target="_blank" rel="noopener">Talk to us</a></div></div>
  </div></section>`;
    const track = host.querySelector('.vrs-track'), cards = [...track.children], dots = [...host.querySelectorAll('.vrs-dots button')];
    const prev = host.querySelector('.vrs-arw.prev'), next = host.querySelector('.vrs-arw.next');
    const stopAll = keep => host.querySelectorAll('.vrs-m video').forEach(x => { if (x !== keep) x.pause(); });
    host.querySelectorAll('.vrs-m').forEach(m => m.addEventListener('click', () => {
      if (m.querySelector('video,iframe')) return;
      const r = VREV[+m.dataset.i];
      if (r.yt) {   // YouTube's own player, so each play counts as a YouTube view
        stopAll(); const f = document.createElement('iframe');
        f.src = `https://www.youtube.com/embed/${encodeURIComponent(r.yt)}?rel=0&playsinline=1&autoplay=1`;
        f.title = `${r.name}: video review`; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen; web-share'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
        m.appendChild(f);
      } else {
        const v = document.createElement('video'); v.src = r.video; v.poster = r.poster; v.controls = true; v.playsInline = true; v.setAttribute('controlslist', 'nodownload');
        v.setAttribute('aria-label', `${r.name}: video review`); v.addEventListener('play', () => stopAll(v));
        m.appendChild(v); v.play().catch(() => {});
      }
    }));
    const step = () => cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    const upd = () => {
      const l = track.scrollLeft, w = track.clientWidth;
      cards.forEach((c, k) => { const x = c.offsetLeft - cards[0].offsetLeft, seen = Math.min(x + c.offsetWidth, l + w) - Math.max(x, l); dots[k].classList.toggle('on', seen >= c.offsetWidth * .6); });
      prev.disabled = l <= 4; next.disabled = l >= track.scrollWidth - w - 4;
    };
    let raf = 0; track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; upd(); }); }, { passive: true });
    addEventListener('resize', upd);
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    dots.forEach((d, k) => d.addEventListener('click', () => track.scrollTo({ left: cards[k].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' })));
    upd();
    return;
  }

  host.innerHTML = `<section class="vr" aria-labelledby="vr-t"><div class="wrap">
    <div class="vr-head">
      <div><span class="eyebrow">Video reviews</span><h2 id="vr-t">Hear it from <em>our learners.</em></h2><p>Unscripted reviews from people who trained with MARS, in their own words.</p></div>
      <a class="vr-g" href="https://search.google.com/local/reviews?placeid=ChIJA2Tq7_ax5zsRdXed0byIdqg" target="_blank" rel="noopener">${G}<b>5.0</b><span class="st">★★★★★</span><span>1.1K+ Google reviews</span></a>
    </div>
    <div class="vr-main">
      <div class="vr-player"><img alt=""><video playsinline preload="none" controlslist="nodownload"></video><span class="vr-shade"></span>
        <button class="vr-play" type="button" aria-label="Play video review"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg></button>
        <div class="vr-cap"><div><b></b><span></span></div><span class="vr-len"></span></div>
      </div>
      <aside class="vr-card">
        <span class="vr-ver"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>VERIFIED MARS LEARNER</span>
        <div class="vr-stars" aria-label="5 out of 5">★★★★★</div>
        <p class="vr-txt"></p>
        <div class="vr-who"><span class="vr-av"></span><div><b></b><span class="vr-pill"></span><br><span class="vr-mode"></span></div></div>
        <div class="vr-go"><a class="a1" href="courses.html">Explore courses →</a><a class="a2" href="${WA}" target="_blank" rel="noopener">Talk to us</a></div>
      </aside>
    </div>
    ${VREV.length > 1 ? `<div class="vr-row" role="tablist">${VREV.map((r, i) => `<button type="button" role="tab" data-i="${i}"><img src="${esc(r.poster)}" alt="" loading="lazy"><span>${esc(r.name)} · ${esc(r.course)}</span></button>`).join('')}</div>` : ''}
  </div></section>`;

  const pl = host.querySelector('.vr-player'), v = pl.querySelector('video'), img = pl.querySelector('img');
  let cur = VREV[0];
  const show = i => {
    const r = cur = VREV[i]; v.pause(); v.controls = false; pl.classList.remove('on'); pl.classList.toggle('yt', !!r.yt);
    const fr = pl.querySelector('iframe'); if (fr) fr.remove();
    img.src = r.poster; v.setAttribute('aria-label', `${r.name}: video review`);
    if (r.yt) {
      v.hidden = true; v.removeAttribute('src'); v.removeAttribute('poster'); v.load();
      /* YouTube's own player, started by the visitor's own click on it, so each play counts as a YouTube view */
      const f = document.createElement('iframe');
      f.src = `https://www.youtube.com/embed/${encodeURIComponent(r.yt)}?rel=0&playsinline=1`;
      f.title = `${r.name}: video review`; f.loading = 'lazy'; f.allow = 'encrypted-media; picture-in-picture; fullscreen; web-share';
      f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
      pl.appendChild(f);
    }
    else { v.hidden = false; v.poster = r.poster; v.src = r.video; }
    pl.querySelector('.vr-cap b').textContent = r.name; pl.querySelector('.vr-cap div span').textContent = r.course; pl.querySelector('.vr-len').textContent = '▶ ' + r.len;
    host.querySelector('.vr-txt').textContent = r.text; host.querySelector('.vr-av').textContent = ini(r.name);
    host.querySelector('.vr-who b').textContent = r.name; host.querySelector('.vr-pill').textContent = r.course; host.querySelector('.vr-mode').textContent = r.mode || '';
    host.querySelectorAll('.vr-row button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  };
  show(0);
  pl.querySelector('.vr-play').addEventListener('click', () => { if (cur.yt) return; pl.classList.add('on'); v.controls = true; v.play().catch(() => {}); });
  v.addEventListener('play', () => pl.classList.add('on'));
  v.addEventListener('ended', () => { pl.classList.remove('on'); v.controls = false; v.currentTime = 0; });
  host.querySelectorAll('.vr-row button').forEach(b => b.addEventListener('click', () => show(+b.dataset.i)));
})();
