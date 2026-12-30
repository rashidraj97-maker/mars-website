/* Placement Gallery: students MARS trained and placed, with their own video.
 * Shown on the Jobs page (and a short strip on the home page) inside <div id="placed"></div>.
 * To add a student: add one line to PLACED below (video 9:16 MP4 + poster JPG in assets/placements/). */
(function () {
  const PREVIEW = /[?&]preview=placed\b/.test(location.search), LIVE = true;
  const DUO_LIVE = true, DUO = DUO_LIVE || /[?&]preview=placed2\b/.test(location.search);   // two students side by side (preview: ?preview=placed2)
  if (!LIVE && !PREVIEW) return;
  const host = document.getElementById('placed'); if (!host) return;
  /* Horizontal slider of all job reviews (preview: ?preview=revslider, kept while browsing; ?preview=off turns it off). */
  const SLIDER_LIVE = true, SLIDER = SLIDER_LIVE || (() => { const q = location.search;
    try { if (/[?&]preview=revslider\b/.test(q)) sessionStorage.setItem('mars_pv_revslider', '1'); if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_revslider'); return sessionStorage.getItem('mars_pv_revslider') === '1'; }
    catch (e) { return /[?&]preview=revslider\b/.test(q); } })();
  if (host.dataset.pv && !SLIDER) return;               // e.g. the Reviews page shows job reviews only with the slider

  const PLACED = [
    { name: 'Rakesh Mondal', course: 'MIS', role: 'MIS Executive · IDFC FIRST Bank', video: 'assets/placements/rakesh-mondal.mp4', poster: 'assets/placements/rakesh-mondal.jpg', pv: 1,
      note: 'Placed by MARS as an MIS Executive at IDFC FIRST Bank after completing the MIS training.' },
    { name: 'Sayens Mallick', course: 'MIS – Advanced Excel', video: 'assets/placements/sayens-mallick-s.mp4', poster: 'assets/placements/sayens-mallick.jpg',
      note: 'Placed by MARS after completing the Advanced Excel – MIS training.' },
    { name: 'Tuhin Bhattacharyya', course: 'MIS – Advanced Excel', video: 'assets/placements/tuhin-bhattacharyya-s.mp4', poster: 'assets/placements/tuhin-bhattacharyya.jpg',
      note: 'Placed by MARS after completing the Advanced Excel – MIS training.' },
  ].filter(x => !x.pv || SLIDER);
  const SHOW = SLIDER ? PLACED : DUO ? PLACED.slice(0, 2) : PLACED.slice(0, 1);

  const css = `
.plc{position:relative;overflow:hidden;color:#fff;padding:88px 0 96px;background:#050E22;isolation:isolate}
.plc .wrap{position:relative;z-index:2}
.plc-sky{position:absolute;inset:0;z-index:0;pointer-events:none;background:
  radial-gradient(60% 55% at 78% 30%,rgba(255,194,60,.22),transparent 60%),
  radial-gradient(50% 60% at 15% 80%,rgba(59,91,255,.30),transparent 60%),
  radial-gradient(40% 40% at 50% 0%,rgba(123,97,255,.25),transparent 70%),
  linear-gradient(180deg,#050E22 0%,#0A1B44 55%,#071431 100%)}
.plc-sky i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.55;animation:plc-drift 18s ease-in-out infinite alternate}
.plc-sky i:nth-child(1){width:420px;height:420px;left:-120px;top:10%;background:#2C5BFF}
.plc-sky i:nth-child(2){width:360px;height:360px;right:-80px;top:-60px;background:#FFB224;animation-duration:22s;opacity:.35}
.plc-sky i:nth-child(3){width:300px;height:300px;left:45%;bottom:-140px;background:#8B5CF6;animation-duration:26s;opacity:.4}
.plc-dust{position:absolute;inset:0;z-index:1;pointer-events:none;background-image:radial-gradient(rgba(255,255,255,.55) 1px,transparent 1.4px),radial-gradient(rgba(255,214,120,.5) 1px,transparent 1.4px);background-size:120px 120px,190px 190px;background-position:0 0,60px 90px;opacity:.35;animation:plc-tw 6s ease-in-out infinite alternate}
@keyframes plc-drift{to{transform:translate(60px,40px) scale(1.15)}}
@keyframes plc-tw{to{opacity:.12}}
.plc-grid{display:grid;grid-template-columns:1.05fr .95fr;grid-template-areas:'top stage' 'bot stage';column-gap:56px;align-items:center}.plc-top{grid-area:top;align-self:end}.plc-bot{grid-area:bot;align-self:start}.plc-stage{grid-area:stage}
.plc-k{display:inline-flex;align-items:center;gap:8px;padding:7px 14px 7px 8px;border-radius:99px;background:rgba(255,194,60,.12);border:1px solid rgba(255,194,60,.45);font:800 .74rem/1 "Plus Jakarta Sans",Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#FFC23C}
.plc-k b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#FFC23C;color:#0B1630;font-size:.8rem;letter-spacing:0}
.plc h2{font:800 clamp(2.1rem,4.6vw,3.6rem)/1.05 "Plus Jakarta Sans",Inter,sans-serif;letter-spacing:-.03em;margin:20px 0 18px;color:#fff}
.plc h2 em{font-style:normal;background:linear-gradient(90deg,#FFE29A,#FFC23C 45%,#FF9F1C);-webkit-background-clip:text;background-clip:text;color:transparent}
.plc-lead{font-size:1.08rem;line-height:1.6;color:rgba(255,255,255,.78);max-width:520px;margin:0 0 28px}
.plc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:540px;margin-bottom:30px}
.plc-stats div{padding:16px 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(6px)}
.plc-stats b{display:block;font:800 1.55rem/1 "Plus Jakarta Sans",Inter,sans-serif;color:#FFC23C}
.plc-stats span{display:block;margin-top:6px;font-size:.8rem;color:rgba(255,255,255,.7);line-height:1.3}
.plc-acts{display:flex;flex-wrap:wrap;gap:12px}
.plc-acts a{display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:14px;font-weight:800;text-decoration:none}
.plc-acts .go{background:linear-gradient(135deg,#FFD66B,#FFB224);color:#0B1630;box-shadow:0 14px 30px -10px rgba(255,178,36,.6)}
.plc-acts .go:hover{filter:brightness(1.05);transform:translateY(-1px)}
.plc-acts .wa2{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);color:#fff}
.plc-acts .wa2:hover{background:rgba(255,255,255,.14)}
/* the featured phone */
.plc-stage{position:relative;display:grid;place-items:center;min-height:620px}
.plc-halo{position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,194,60,.35),rgba(255,194,60,0) 62%);filter:blur(10px);animation:plc-pulse 4.5s ease-in-out infinite}
.plc-ring{position:absolute;width:470px;height:470px;border-radius:50%;border:1px dashed rgba(255,214,120,.35);animation:plc-spin 40s linear infinite}
.plc-ring.r2{width:560px;height:560px;border-style:solid;border-color:rgba(255,255,255,.07);animation-direction:reverse;animation-duration:60s}
@keyframes plc-pulse{50%{transform:scale(1.08);opacity:.8}}
@keyframes plc-spin{to{transform:rotate(360deg)}}
.plc-phone{position:relative;width:300px;aspect-ratio:9/16;border-radius:34px;padding:3px;background:conic-gradient(from var(--a,0deg),#FFC23C,#FFF1C7,#7B61FF,#2C5BFF,#FFC23C);animation:plc-rot 6s linear infinite;box-shadow:0 40px 80px -20px rgba(0,0,0,.7),0 0 60px -10px rgba(255,194,60,.55);transition:transform .5s cubic-bezier(.2,1,.3,1)}
.plc-phone:hover{transform:scale(1.02)}
@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes plc-rot{to{--a:360deg}}
.plc-scr{position:relative;width:100%;height:100%;border-radius:31px;overflow:hidden;background:#000}
.plc-scr video,.plc-scr img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.plc-scr:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,transparent 22%,transparent 60%,rgba(0,0,0,.55) 100%);pointer-events:none}
.plc-snd{position:absolute;z-index:3;left:50%;bottom:10px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:99px;border:0;cursor:pointer;background:rgba(255,255,255,.92);color:#0B1630;font:800 .78rem Inter,sans-serif;box-shadow:0 10px 24px rgba(0,0,0,.35);white-space:nowrap}
.plc-snd svg{width:18px;height:18px}
.plc-snd.on{background:rgba(11,22,48,.75);color:#fff}
.plc-live{position:absolute;z-index:3;left:14px;top:14px;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:rgba(0,0,0,.45);font:700 .7rem Inter,sans-serif;letter-spacing:.06em;color:#fff}
.plc-live i{width:7px;height:7px;border-radius:50%;background:#22C55E;box-shadow:0 0 0 0 rgba(34,197,94,.7);animation:plc-dot 1.6s infinite}
@keyframes plc-dot{70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
.plc-stamp{position:absolute;z-index:4;right:-34px;top:54px;width:112px;height:112px;border-radius:50%;display:grid;place-items:center;text-align:center;background:radial-gradient(circle at 35% 30%,#FFE9A8,#FFC23C 55%,#E39A00);color:#0B1630;box-shadow:0 16px 30px -8px rgba(0,0,0,.55),inset 0 0 0 4px rgba(255,255,255,.55),inset 0 0 0 7px rgba(11,22,48,.18);transform:rotate(12deg) scale(0);animation:plc-stamp .7s 1s cubic-bezier(.2,1.6,.4,1) forwards}
.plc-stamp b{display:block;font:900 1.25rem/1 "Plus Jakarta Sans",Inter,sans-serif;letter-spacing:.06em}
.plc-stamp small{display:block;font:800 .58rem/1.25 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-top:4px}
.plc-stamp svg{width:22px;height:22px;margin:0 auto 4px;display:block}
@keyframes plc-stamp{to{transform:rotate(12deg) scale(1)}}
.plc-chip{position:absolute;z-index:4;display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(10px);font:700 .86rem Inter,sans-serif;color:#fff;box-shadow:0 14px 30px -12px rgba(0,0,0,.5);animation:plc-float 5s ease-in-out infinite}
.plc-chip i{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;font-style:normal;font-weight:900;font-size:.8rem}
.plc-chip.c1{left:-6px;top:120px}.plc-chip.c1 i{background:#107C41}
.plc-chip.c2{right:-18px;bottom:330px;animation-delay:-2s}.plc-chip.c2 i{background:#22C55E;color:#06210F}
.plc-chip.c3{left:-14px;bottom:250px;animation-delay:-3.5s}.plc-chip.c3 i{background:#FFC23C;color:#0B1630}
@keyframes plc-float{50%{transform:translateY(-12px)}}
.plc-who{position:absolute;z-index:4;left:50%;bottom:-6px;transform:translate(-50%,0);width:max-content;max-width:92%;text-align:center}
.plc-who b{display:block;font:800 1.3rem "Plus Jakarta Sans",Inter,sans-serif}
.plc-who span{display:inline-block;margin-top:6px;padding:6px 14px;border-radius:99px;background:#FFC23C;color:#0B1630;font:800 .82rem Inter,sans-serif}
/* ticker */
.plc-tick{position:relative;z-index:2;margin-top:70px;border-top:1px solid rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);overflow:hidden;white-space:nowrap;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.plc-tick div{display:inline-flex;gap:46px;padding:16px 0;animation:plc-mq 32s linear infinite}
.plc-tick span{font:700 .95rem Inter,sans-serif;color:rgba(255,255,255,.8)}
.plc-tick span b{color:#FFC23C}
@keyframes plc-mq{to{transform:translateX(-50%)}}
.plc-fx{position:absolute;inset:0;z-index:5;pointer-events:none}
@media (max-width:900px){
  .plc{padding:64px 0 70px}.plc-grid{grid-template-columns:1fr;grid-template-areas:'top' 'stage' 'bot';row-gap:18px}
  .plc-top,.plc-bot{text-align:center}.plc-lead,.plc-stats{margin-left:auto;margin-right:auto}.plc-acts{justify-content:center}
  .plc-stage{min-height:540px}.plc-phone{width:260px}
  .plc-halo{width:400px;height:400px}.plc-ring{width:360px;height:360px}.plc-ring.r2{width:430px;height:430px}
  .plc-stamp{right:-18px;width:92px;height:92px}.plc-stamp b{font-size:1.05rem}
  .plc-chip{font-size:.76rem;padding:8px 10px}.plc-chip.c1{left:calc(50% - 190px)}.plc-chip.c2{right:calc(50% - 196px);bottom:300px}.plc-chip.c3{left:calc(50% - 196px);bottom:220px}
}
@media (max-width:420px){.plc-stats b{font-size:1.25rem}.plc-chip.c1,.plc-chip.c3{left:4px}.plc-chip.c2{right:2px}}
@media (prefers-reduced-motion:reduce){.plc *{animation:none!important}.plc-stamp{transform:rotate(12deg)}}
/* two students side by side */
.plc-stage.duo{min-height:660px}
.plc-duo{position:relative;z-index:3;display:flex;gap:28px;align-items:stretch;justify-content:center}
.plc-card{margin:0;display:flex;flex-direction:column;align-items:center;gap:14px}
.plc-card{flex:1 1 0;min-width:0}
.duo .plc-phone{width:236px;border-radius:30px}.duo .plc-scr{border-radius:27px}
.duo .plc-live{left:10px;top:10px;font-size:.6rem;padding:4px 8px}
.duo .plc-snd{font-size:.7rem;padding:7px 11px;gap:6px}.duo .plc-snd svg{width:15px;height:15px}
.plc-name{text-align:center;width:100%}
.plc-name b{display:block;font:800 1.08rem/1.2 "Plus Jakarta Sans",Inter,sans-serif;color:#fff;white-space:nowrap}
.plc-name span{display:inline-block;margin-top:7px;padding:5px 12px;border-radius:99px;background:#FFC23C;color:#0B1630;font:800 .74rem/1.2 Inter,sans-serif}
.duo .plc-stamp{right:auto;left:50%;margin-left:-50px;top:-84px;width:100px;height:100px}
.duo .plc-chip{display:none}
@media (max-width:900px){
  .plc-stage.duo{min-height:0;padding:76px 0 10px}
  .plc-duo{gap:14px}.duo .plc-phone{width:min(41vw,210px);border-radius:24px}.duo .plc-scr{border-radius:21px}
  
  .plc-name b{font-size:clamp(.78rem,3.6vw,.92rem)}.plc-name span{font-size:.66rem;padding:4px 9px}
  .duo .plc-snd{font-size:.6rem;padding:6px 8px;bottom:8px}.duo .plc-snd svg{width:13px;height:13px}
  .duo .plc-stamp{right:auto;left:50%;margin-left:-39px;top:-66px;width:78px;height:78px}.duo .plc-stamp b{font-size:.9rem}.duo .plc-stamp small{font-size:.5rem}.duo .plc-stamp svg{width:16px;height:16px}
  .duo .plc-chip{display:none}
  .duo .plc-halo{width:340px;height:340px}.duo .plc-ring{width:330px;height:330px}.duo .plc-ring.r2{width:400px;height:400px}
}
/* horizontal slider of all job reviews */
.plc-stage.sl{min-height:0;padding:104px 0 0;display:block;place-items:normal;min-width:0}.plc-sl{width:100%;min-width:0}
.plc-stage.sl .plc-halo,.plc-stage.sl .plc-ring{left:50%;top:52%;transform:translate(-50%,-50%)}
.plc-stage.sl .plc-halo{animation:none}
.plc-sl{position:relative;z-index:3}
.plc-track{display:flex;gap:22px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;padding:26px 28px 46px;margin:-26px -28px -38px;scroll-padding-inline:28px;outline:none}
.plc-track::-webkit-scrollbar{display:none}
.plc-track:focus-visible{box-shadow:0 0 0 2px #FFC23C;border-radius:18px}
.sl .plc-card{flex:0 0 calc((100% - 22px)/2);scroll-snap-align:start}
.sl .plc-phone{width:min(236px,100%);border-radius:30px;box-shadow:0 22px 38px -18px rgba(0,0,0,.7),0 0 24px -6px rgba(255,194,60,.45)}.sl .plc-scr{border-radius:27px}
.sl .plc-live{left:10px;top:10px;font-size:.6rem;padding:4px 8px}
.sl .plc-snd{font-size:.7rem;padding:7px 11px;gap:6px}.sl .plc-snd svg{width:15px;height:15px}
.plc-name small{display:block;margin-top:6px;font:600 .78rem/1.3 Inter,sans-serif;color:rgba(255,255,255,.72)}
.sl .plc-stamp{right:auto;left:50%;margin-left:-50px;top:-96px;width:100px;height:100px}
.plc-arw{position:absolute;z-index:5;top:calc(50% - 46px);width:48px;height:48px;margin-top:-24px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(11,22,48,.72);color:#fff;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 12px 26px -10px rgba(0,0,0,.6);transition:background .2s,opacity .2s,transform .2s}
.plc-arw svg{width:22px;height:22px}
.plc-arw:hover{background:#FFC23C;color:#0B1630;transform:scale(1.06)}
.plc-arw.prev{left:-24px}.plc-arw.next{right:-24px}
.plc-arw[disabled]{opacity:0;pointer-events:none}
.plc-dots{display:flex;justify-content:center;gap:8px;margin-top:18px}
.plc-dots button{width:9px;height:9px;padding:0;border:0;border-radius:99px;background:rgba(255,255,255,.3);cursor:pointer;transition:width .25s,background .25s}
.plc-dots button.on{width:26px;background:#FFC23C}
.plc-hint{margin:10px 0 0;text-align:center;font:600 .82rem Inter,sans-serif;color:rgba(255,255,255,.6)}
@media (max-width:900px){
  .plc-stage.sl{padding-top:86px}
  .sl .plc-card{flex:0 0 66%}
  .sl .plc-phone{width:min(240px,100%);border-radius:26px}.sl .plc-scr{border-radius:23px}
  .sl .plc-stamp{margin-left:-39px;top:-80px;width:78px;height:78px}.sl .plc-stamp b{font-size:.9rem}.sl .plc-stamp small{font-size:.5rem}.sl .plc-stamp svg{width:16px;height:16px}
  .plc-arw{width:40px;height:40px;margin-top:-20px}.plc-arw.prev{left:-6px}.plc-arw.next{right:-6px}
  .sl .plc-halo{width:340px;height:340px}.sl .plc-ring{width:330px;height:330px}.sl .plc-ring.r2{width:400px;height:400px}
}
/* closing line: the reviews above are only a few examples */
.plc-more{position:relative;z-index:2;margin-top:44px;text-align:center}
.plc-mf{display:flex;justify-content:center;align-items:center}
.plc-mf img,.plc-mf i{width:54px;height:54px;border-radius:50%;box-sizing:border-box;border:3px solid #0A1B44;box-shadow:0 0 0 2px #FFC23C}
.plc-mf img{object-fit:cover;object-position:50% 38%;background:#14264F}
.plc-mf>*+*{margin-left:-12px}
.plc-mf i{display:grid;place-items:center;background:linear-gradient(135deg,#FFE29A,#FFB224);color:#0B1630}
.plc-mf i svg{width:23px;height:23px}
.plc .plc-more h3{margin:14px 0 0;padding-bottom:.12em;font:800 clamp(1.75rem,3.4vw,2.6rem)/1.1 "Plus Jakarta Sans",Inter,sans-serif;letter-spacing:-.03em;background:linear-gradient(90deg,#FFE29A,#FFC23C 45%,#FF9F1C);-webkit-background-clip:text;background-clip:text;color:transparent}
.plc-more p{margin:8px auto 0;max-width:680px;font-size:1rem;line-height:1.6;color:rgba(255,255,255,.84);text-wrap:balance}
.plc-more+.plc-tick{margin-top:40px}
@media (max-width:900px){.plc-more{margin-top:38px}.plc-mf img,.plc-mf i{width:48px;height:48px}.plc-more p{font-size:.95rem}.plc-more+.plc-tick{margin-top:34px}}`;

  const p = PLACED[0];
  const WA = 'https://wa.me/919870259245?text=' + encodeURIComponent('Hi MARS, I saw your placement gallery. I want to get job-ready too. Which course should I take?');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ticker = [...SHOW.map(x => `<span>✦ <b>${esc(x.name)}</b> · placed after ${esc(x.course)}</span>`), '<span>✦ Trained at MARS, <b>hired by industry</b></span>', '<span>✦ Your name could be <b>next</b></span>', '<span>✦ Placement assistance with every career course</span>'];
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  host.innerHTML = `<section class="plc" aria-labelledby="plc-t"><div class="plc-sky"><i></i><i></i><i></i></div><div class="plc-dust"></div><canvas class="plc-fx"></canvas>
  <div class="wrap"><div class="plc-grid">
    <div class="plc-top">
      <span class="plc-k"><b>✓</b>Placement Gallery</span>
      <h2 id="plc-t">Trained at MARS.<br><em>Hired by industry.</em></h2>
      <p class="plc-lead">Real students. Real jobs. Every face on this wall learned with MARS and stepped into a new role. Hear it from them.</p>
    </div>
    <div class="plc-bot">
      <div class="plc-stats"><div><b>31+</b><span>Years of corporate exposure</span></div><div><b>500+</b><span>Organisations trained</span></div><div><b>1.1K+</b><span>Google reviews</span></div></div>
      <div class="plc-acts"><a class="go" href="courses.html">Start your journey →</a><a class="wa2" href="${WA}" target="_blank" rel="noopener">Talk to a counsellor</a></div>
    </div>
    ${SLIDER ? `<div class="plc-stage sl" id="job-reviews">
      <span class="plc-halo"></span><span class="plc-ring"></span><span class="plc-ring r2"></span>
      <div class="plc-sl">
        <div class="plc-stamp" aria-hidden="true"><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b>PLACED</b><small>by MARS</small></div></div>
        <button class="plc-arw prev" type="button" aria-label="Previous job review"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
        <div class="plc-track" tabindex="0" role="region" aria-label="Job reviews: swipe or use the arrows to see more">${SHOW.map((q, i) => `<figure class="plc-card k${i}">
          <div class="plc-phone"><div class="plc-scr">
            <img src="${esc(q.poster)}" alt="" loading="${i < 2 ? 'eager' : 'lazy'}">
            <video src="${esc(q.video)}" poster="${esc(q.poster)}" muted loop playsinline preload="none" aria-label="${esc(q.name)}: job review"></video>
            <span class="plc-live"><i></i>PLACED</span>
            <button class="plc-snd" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg><span>Hear his story</span></button>
          </div></div>
          <figcaption class="plc-name"><b>${esc(q.name)}</b><span>${esc(q.course)}</span>${q.role ? `<small>${esc(q.role)}</small>` : ''}</figcaption></figure>`).join('')}</div>
        <button class="plc-arw next" type="button" aria-label="Next job review"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <div class="plc-dots" role="group" aria-label="Choose a job review">${SHOW.map((q, i) => `<button type="button" aria-label="${esc(q.name)}"${i ? '' : ' class="on"'}></button>`).join('')}</div>
      <p class="plc-hint">${SHOW.length} job reviews · swipe or use the arrows</p>
    </div>` : DUO ? `<div class="plc-stage duo">
      <span class="plc-halo"></span><span class="plc-ring"></span><span class="plc-ring r2"></span>
      <div class="plc-duo">${SHOW.map((q, i) => `<figure class="plc-card k${i}">
        <div class="plc-phone"><div class="plc-scr">
          <img src="${esc(q.poster)}" alt="">
          <video src="${esc(q.video)}" poster="${esc(q.poster)}" muted loop playsinline preload="metadata" aria-label="${esc(q.name)}: placement story"></video>
          <span class="plc-live"><i></i>PLACED</span>
          <button class="plc-snd" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg><span>Hear his story</span></button>
        </div></div>
        <figcaption class="plc-name"><b>${esc(q.name)}</b><span>${esc(q.course)}</span></figcaption></figure>`).join('')}
        <div class="plc-stamp" aria-hidden="true"><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b>PLACED</b><small>by MARS</small></div></div>
      </div>
      <span class="plc-chip c1"><i>X</i>Advanced Excel</span>
      <span class="plc-chip c2"><i>✓</i>Job offers in hand</span>
      <span class="plc-chip c3"><i>▲</i>MIS reporting</span>
    </div>` : `    <div class="plc-stage">
      <span class="plc-halo"></span><span class="plc-ring"></span><span class="plc-ring r2"></span>
      <div class="plc-phone"><div class="plc-scr">
        <img src="${esc(p.poster)}" alt="">
        <video src="${esc(p.video)}" poster="${esc(p.poster)}" muted loop playsinline preload="metadata" aria-label="${esc(p.name)}: placement story"></video>
        <span class="plc-live"><i></i>PLACED STUDENT</span>
        <button class="plc-snd" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg><span>Tap to hear his story</span></button>
      </div>
        <div class="plc-stamp" aria-hidden="true"><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b>PLACED</b><small>by MARS</small></div></div>
      </div>
      <span class="plc-chip c1"><i>X</i>Advanced Excel</span>
      <span class="plc-chip c2"><i>✓</i>Job offer in hand</span>
      <span class="plc-chip c3"><i>▲</i>MIS reporting</span>
    </div>`}
  </div></div>
  <div class="wrap plc-more"><div class="plc-mf" aria-hidden="true">${SHOW.map(q => `<img src="${esc(q.poster)}" alt="" loading="lazy">`).join('')}<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></div>
    <h3>And Many More...</h3>
    <p>The people you see here are only a few examples. Many more <span style="white-space:nowrap">MARS-trained</span> professionals have secured jobs across various organisations.</p></div>
  <div class="plc-tick" aria-hidden="true"><div>${ticker.join('')}${ticker.join('')}</div></div>
</section>`;

  // videos: play silently when on screen; tap for sound (only one plays with sound at a time)
  const players = [...host.querySelectorAll('.plc-scr')].map(scr => ({ v: scr.querySelector('video'), snd: scr.querySelector('.plc-snd'), img: scr.querySelector('img') }));
  const idle = DUO || SLIDER ? 'Hear his story' : 'Tap to hear his story', quiet = P => { P.v.muted = true; P.v.loop = true; P.snd.classList.remove('on'); P.snd.querySelector('span').textContent = idle; };
  const track = SLIDER && host.querySelector('.plc-track');
  let io;
  if (track) {   // slider: a video plays (muted) only while its card is in the slider window and the slider is on screen
    let secOn = false; const inView = new Set();
    // the page comes first: silent videos start only after everything else has loaded, and not on a very slow or data-saving connection (a tap still plays them)
    const net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || '') || net.downlink < 1; let ready = false;
    const go = () => setTimeout(() => { ready = !slow; sync(); }, 1500);
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
    const sync = () => players.forEach(P => { if (secOn && inView.has(P.v)) { if (!ready && P.v.muted) return; if (P.v.paused) P.v.play().catch(() => {}); } else if (!P.v.paused) { if (!P.v.muted) quiet(P); P.v.pause(); } });
    io = { observe: v => cardIO.observe(v) };
    const cardIO = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)); sync(); }, { root: track, threshold: .6 });
    new IntersectionObserver(es => { secOn = es[es.length - 1].isIntersecting; sync(); }, { threshold: .25 }).observe(track);
    const cards = [...track.children], dots = [...host.querySelectorAll('.plc-dots button')], prev = host.querySelector('.plc-arw.prev'), next = host.querySelector('.plc-arw.next');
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
  } else io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else if (e.target.muted) e.target.pause(); }), { threshold: .35 });
  players.forEach(P => {
    P.v.addEventListener('playing', () => { P.img.style.opacity = 0; });
    io.observe(P.v);
    P.snd.addEventListener('click', () => {
      if (P.v.muted) { players.forEach(o => { if (o !== P && !o.v.muted) quiet(o); });
        P.v.muted = false; P.v.loop = false; P.v.currentTime = 0; P.v.play().catch(() => {}); P.snd.classList.add('on'); P.snd.querySelector('span').textContent = DUO || SLIDER ? 'Tap to mute' : 'Playing with sound · tap to mute'; }
      else quiet(P);
    });
    P.v.addEventListener('ended', () => { quiet(P); P.v.play().catch(() => {}); });
  });

  // gold confetti burst the first time the gallery comes into view
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cv = host.querySelector('.plc-fx'), cx = cv.getContext('2d'); let parts = [], done = false;
    const fire = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * dpr; cv.height = r.height * dpr; cx.scale(dpr, dpr);
      const st = host.querySelector('.plc-stage').getBoundingClientRect(), ox = st.left - r.left + st.width / 2, oy = st.top - r.top + st.height * .35;
      const cols = ['#FFC23C', '#FFE29A', '#FFFFFF', '#7B61FF', '#5AA9FF'];
      parts = Array.from({ length: 140 }, () => { const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 7; return { x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, r: 2 + Math.random() * 4, c: cols[Math.random() * cols.length | 0], rot: Math.random() * 6, life: 1 }; });
      const tick = () => {
        cx.clearRect(0, 0, r.width, r.height); let alive = 0;
        for (const q of parts) { if (q.life <= 0) continue; alive++; q.vy += .16; q.vx *= .985; q.x += q.vx; q.y += q.vy; q.rot += .2; q.life -= .009;
          cx.save(); cx.globalAlpha = Math.max(q.life, 0); cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillStyle = q.c; cx.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); cx.restore(); }
        if (alive) requestAnimationFrame(tick); else cx.clearRect(0, 0, r.width, r.height);
      };
      requestAnimationFrame(tick);
    };
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting && !done) { done = true; setTimeout(fire, 900); o.disconnect(); } }), { threshold: .4 }).observe(host.querySelector('.plc-stage'));
  }
})();
