/* "Step inside a MARS class": two real classroom reels, placed right after the company logos strip on the home page.
 * The reels play silently on their own when on screen; a tap opens them full size with sound.
 * Preview first: ?preview=class shows it; LIVE = true shows it to everyone. */
(function () {
  var LIVE = true;
  if (!LIVE && !/[?&]preview=class\b/.test(location.search)) return;
  var REELS = [
    { v: 'assets/reels/class-xl.mp4', p: 'assets/reels/class-xl.jpg', tag: 'Advanced Excel', sub: 'Classroom + live online', len: '0:31', course: 'Advanced Excel' },
    { v: 'assets/reels/class-pbi.mp4', p: 'assets/reels/class-pbi.jpg', tag: 'Power BI', sub: 'Hybrid class', len: '0:23', course: 'Power BI' }
  ];
  function build() {
    var after = document.querySelector('section.logos') || document.querySelector('section.hero');
    if (!after || document.getElementById('inclass')) return;
    var css = document.createElement('style');
    css.textContent =
      '#inclass{padding:88px 0;background:linear-gradient(180deg,#F4F8FE,#fff)}' +
      '#inclass .ic-grid{display:grid;grid-template-columns:1fr 1.15fr;gap:56px;align-items:center}' +
      '#inclass .ic-eye{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:99px;background:#FFE9EA;color:#D92D3A;font:800 .78rem/1 Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase}' +
      '#inclass .ic-eye i{width:8px;height:8px;border-radius:50%;background:#E5484D;box-shadow:0 0 0 0 rgba(229,72,77,.6);animation:icp 1.6s infinite}' +
      '@keyframes icp{70%{box-shadow:0 0 0 9px rgba(229,72,77,0)}100%{box-shadow:0 0 0 0 rgba(229,72,77,0)}}' +
      '#inclass h2{margin:16px 0 0;font:800 clamp(1.9rem,3.8vw,2.9rem)/1.1 "Plus Jakarta Sans",Inter,sans-serif;letter-spacing:-.02em;color:#0E1A2B}' +
      '#inclass h2 em{font-style:normal;background:linear-gradient(100deg,#2A6EB5,#7B61FF);-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '#inclass .ic-lead{margin:16px 0 0;font-size:1.05rem;line-height:1.7;color:#4A5B73;max-width:520px}' +
      '#inclass ul{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:10px}' +
      '#inclass li{display:flex;gap:10px;align-items:flex-start;font-weight:600;color:#0E1A2B}' +
      '#inclass li:before{content:"✓";flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#E6F6EC;color:#1A9A4B;font-size:.8rem;font-weight:900}' +
      '#inclass .ic-cta{display:flex;flex-wrap:wrap;gap:12px;margin:28px 0 0}' +
      '#inclass .ic-cta a{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border-radius:14px;font:700 .96rem/1 Inter,sans-serif;text-decoration:none}' +
      '#inclass .ic-cta .b1{background:linear-gradient(100deg,#2A6EB5,#7B61FF);color:#fff;box-shadow:0 14px 30px -14px rgba(123,97,255,.8)}' +
      '#inclass .ic-cta .b2{border:1px solid #CFDAE8;color:#0E1A2B;background:#fff}' +
      '#inclass .ic-reels{display:grid;grid-template-columns:1fr 1fr;gap:22px}' +
      '#inclass .ic-r{position:relative;display:block;width:100%;padding:0;border:0;border-radius:26px;overflow:hidden;background:#06122A;aspect-ratio:9/16;cursor:pointer;box-shadow:0 34px 60px -30px rgba(14,26,43,.55);transition:transform .3s}' +
      '#inclass .ic-reels{align-items:start}' +
      '#inclass .ic-r:hover{transform:translateY(-6px)}' +
      '#inclass .ic-r video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '#inclass .ic-r .lab{position:absolute;left:12px;right:12px;bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:16px;background:rgba(6,18,42,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;text-align:left}' +
      '#inclass .lab b{display:block;font:800 .95rem/1.2 "Plus Jakarta Sans",Inter,sans-serif}#inclass .lab small{display:block;margin-top:2px;font-size:.78rem;color:#C9D6EA}' +
      '#inclass .lab span.pl{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#FFC23C;color:#0B1630}' +
      '#inclass .ic-r .len{position:absolute;top:12px;right:12px;padding:5px 9px;border-radius:99px;background:rgba(6,18,42,.7);color:#fff;font:700 .72rem/1 Inter,sans-serif}' +
      '#inclass .ic-r .snd{position:absolute;top:12px;left:12px;padding:5px 9px;border-radius:99px;background:rgba(255,255,255,.9);color:#0E1A2B;font:700 .72rem/1 Inter,sans-serif}' +
      /* full-size player */
      '#icbox{position:fixed;inset:0;z-index:80;display:grid;place-items:center;background:rgba(3,8,20,.88);padding:16px}' +
      '#icbox video{max-height:88vh;max-width:min(92vw,520px);border-radius:18px;background:#000}' +
      '#icbox button{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#0E1A2B;font:700 1.4rem/1 Inter,sans-serif;cursor:pointer}' +
      '@media(max-width:980px){#inclass .ic-grid{grid-template-columns:1fr;gap:0}#inclass .ic-txt{display:contents}#inclass .ic-eye{justify-self:start}#inclass .ic-reels{order:4;max-width:620px;margin-top:26px}#inclass ul{order:5}#inclass .ic-cta{order:6}}' +
      '@media(max-width:620px){#inclass{padding:60px 0}#inclass .ic-reels{gap:12px}#inclass .ic-r{border-radius:20px}#inclass .lab{left:8px!important;right:8px!important;bottom:8px!important;padding:8px 9px!important}#inclass .lab b{font-size:.82rem}#inclass .lab small{display:none}#inclass .lab span.pl{width:32px;height:32px}#inclass .ic-r .len{display:none}#inclass .ic-r .snd{font-size:.66rem;padding:4px 7px}#inclass .ic-cta a{flex:1 1 100%;justify-content:center}}';
    document.head.appendChild(css);
    var PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l14 8-14 8z"/></svg>';
    var s = document.createElement('section');
    s.id = 'inclass';
    s.innerHTML = '<div class="wrap"><div class="ic-grid">' +
      '<div class="ic-txt">' +
        '<span class="ic-eye"><i></i>Real classes · Not stock footage</span>' +
        '<h2>Step inside a <em>MARS class.</em></h2>' +
        '<p class="ic-lead">See how we actually teach before you enroll: real trainers, real students and hands-on practice on every system, in our Kolkata classroom and live online at the same time.</p>' +
        '<ul><li>Every student works on a laptop, not just watching slides</li><li>Trainer guides each step, live doubt-solving in class</li><li>Join in the classroom or online, in the same batch</li></ul>' +
        '<div class="ic-cta"><a class="b1" href="courses.html">Explore courses →</a></div>' +
      '</div>' +
      '<div class="ic-reels">' + REELS.map(function (r, i) {
        return '<button type="button" class="ic-r" data-i="' + i + '" aria-label="Play ' + r.tag + ' class video with sound">' +
          '<video src="' + r.v + '" data-poster="' + r.p + '" muted loop playsinline preload="none"></video>' +
          '<span class="snd">🔇 Tap for sound</span><span class="len">' + r.len + '</span>' +
          '<span class="lab"><span><b>' + r.tag + '</b><small>' + r.sub + '</small></span><span class="pl">' + PLAY + '</span></span></button>';
      }).join('') + '</div>' +
    '</div></div>';
    after.after(s);

    // silent preview plays only while on screen
    var vids = s.querySelectorAll('.ic-r video');
    // the still picture loads when the section is about one screen away, not when the page opens
    var still = function (v) { if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); } };
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { still(e.target); near.unobserve(e.target); } }); }, { rootMargin: '900px 0px' });
      vids.forEach(function (v) { near.observe(v); });
    } else vids.forEach(still);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: .35 });
      vids.forEach(function (v) { io.observe(v); });
    }
    // tap: full size with sound
    s.addEventListener('click', function (e) {
      var b = e.target.closest('.ic-r'); if (!b) return;
      var r = REELS[+b.dataset.i];
      vids.forEach(function (v) { v.pause(); });
      var box = document.createElement('div'); box.id = 'icbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', r.tag + ' class video');
      box.innerHTML = '<video src="' + r.v + '" poster="' + r.p + '" controls autoplay playsinline></video><button type="button" aria-label="Close">×</button>';
      var close = function () { box.remove(); document.removeEventListener('keydown', esc); };
      var esc = function (k) { if (k.key === 'Escape') close(); };
      box.addEventListener('click', function (k) { if (k.target === box || k.target.tagName === 'BUTTON') close(); });
      document.addEventListener('keydown', esc);
      document.body.appendChild(box);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
