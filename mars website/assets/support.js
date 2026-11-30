/* "The MARS Promise": post-training support section, placed right after Services on the home page.
 * Preview first: ?preview=support shows it; LIVE = true shows it to everyone. */
(function () {
  var LIVE = false;
  if (!LIVE && !/[?&]preview=support\b/.test(location.search)) return;
  function build() {
    var svc = document.getElementById('services');
    if (!svc || document.getElementById('promise')) return;
    var css = document.createElement('style');
    css.textContent =
      '#promise{position:relative;overflow:hidden;margin:44px 0 0;border-radius:32px;box-shadow:0 40px 80px -40px rgba(6,18,42,.55);background:radial-gradient(900px 420px at 85% -10%,rgba(123,97,255,.35),transparent 60%),radial-gradient(700px 380px at -5% 110%,rgba(90,169,255,.28),transparent 60%),#06122A;color:#fff;padding:64px 56px}' +
      '#promise .pr-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}' +
      '#promise .pr-eye{display:inline-flex;align-items:center;gap:10px;padding:9px 18px;border-radius:99px;background:rgba(255,194,60,.16);border:1px solid rgba(255,194,60,.45);color:#FFC23C;font:800 clamp(.95rem,1.5vw,1.1rem)/1 "Plus Jakarta Sans",Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 12px 30px -16px rgba(255,194,60,.7)}' +
      '#promise h2{color:#fff!important;margin:22px 0 0;font:800 clamp(2rem,4.2vw,3.2rem)/1.08 "Plus Jakarta Sans",Inter,sans-serif;letter-spacing:-.02em}' +
      '#promise h2 em{font-style:normal;background:linear-gradient(100deg,#5AA9FF,#7B61FF 55%,#FFC23C);-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '#promise .pr-lead{margin:18px 0 0;font-size:1.08rem;line-height:1.7;color:#C9D6EA;max-width:560px}' +
      '#promise .pr-quote{margin:26px 0 0;padding:16px 20px;border-left:4px solid #FFC23C;border-radius:0 14px 14px 0;background:rgba(255,255,255,.06);font:600 1.02rem/1.55 Inter,sans-serif;color:#fff}' +
      '#promise .pr-pills{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:28px 0 0}' +
      '#promise .pr-p{padding:18px 16px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}' +
      '#promise .pr-p b{color:#fff;display:block;font:800 1rem/1.3 "Plus Jakarta Sans",Inter,sans-serif}' +
      '#promise .pr-p span{display:block;margin-top:6px;font-size:.88rem;line-height:1.5;color:#AFC0DA}' +
      '#promise .pr-p i{display:grid;place-items:center;width:38px;height:38px;margin-bottom:12px;border-radius:12px;background:linear-gradient(135deg,#5AA9FF,#7B61FF);font-style:normal}' +
      '#promise .pr-p i svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
      '#promise .pr-help{display:flex;align-items:center;gap:12px;margin:26px 0 0;padding:14px 18px;border-radius:16px;background:rgba(37,211,102,.1);border:1px solid rgba(37,211,102,.35);font-size:.98rem;line-height:1.5;color:#E6EEF9}' +
      '#promise .pr-help svg{flex:none;width:26px;height:26px;fill:#25D366}' +
      '#promise .pr-help a{color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:3px}' +
      '#promise .pr-cta{display:flex;flex-wrap:wrap;gap:12px;margin:30px 0 0}' +
      '#promise .pr-cta a{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 22px;border-radius:14px;font:700 .98rem/1 Inter,sans-serif;text-decoration:none}' +
      '#promise .pr-cta .a1{background:#FFC23C;color:#0B1630;box-shadow:0 14px 30px -14px rgba(255,194,60,.8)}' +
      '#promise .pr-cta .a2{border:1px solid rgba(255,255,255,.3);color:#fff}' +
      /* journey card */
      '#promise .pr-card{position:relative;padding:30px;border-radius:26px;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);box-shadow:0 40px 80px -40px rgba(0,0,0,.6)}' +
      '#promise .pr-card h3{color:#fff!important;margin:0;font:800 1.1rem/1.3 "Plus Jakarta Sans",Inter,sans-serif}' +
      '#promise .pr-card .sub{margin:4px 0 22px;color:#AFC0DA;font-size:.9rem}' +
      '#promise .pr-step{position:relative;display:flex;gap:16px;padding:0 0 22px 0}' +
      '#promise .pr-step:before{content:"";position:absolute;left:19px;top:40px;bottom:0;width:2px;background:rgba(255,255,255,.18)}' +
      '#promise .pr-step:last-child{padding-bottom:0}#promise .pr-step:last-child:before{display:none}' +
      '#promise .pr-dot{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25);font:800 .9rem/1 Inter,sans-serif}' +
      '#promise .pr-step.done .pr-dot{background:#2A6EB5;border-color:#5AA9FF}' +
      '#promise .pr-step.go .pr-dot{background:#FFC23C;border-color:#FFC23C;color:#0B1630;box-shadow:0 0 0 6px rgba(255,194,60,.18)}' +
      '#promise .pr-step b{display:block;font-weight:800}#promise .pr-step small{display:block;margin-top:3px;color:#AFC0DA;font-size:.86rem;line-height:1.45}' +
      '#promise .pr-step.go{margin-top:4px;padding:14px;border-radius:16px;background:rgba(255,194,60,.1);border:1px dashed rgba(255,194,60,.55)}' +
      '#promise .pr-tag{display:inline-block;margin-top:8px;padding:5px 10px;border-radius:99px;background:#22C55E;color:#04210F;font:800 .72rem/1 Inter,sans-serif;letter-spacing:.06em}' +
      '#promise .pr-seal{position:absolute;right:-14px;top:-18px;display:grid;place-items:center;width:104px;height:104px;border-radius:50%;background:conic-gradient(#FFC23C,#FF9F1C,#FFC23C);color:#0B1630;text-align:center;font:900 .78rem/1.1 "Plus Jakarta Sans",Inter,sans-serif;box-shadow:0 18px 36px -14px rgba(255,159,28,.7);transform:rotate(10deg)}' +
      '#promise .pr-seal span{display:block;font-size:1.5rem}' +
      '@media(max-width:980px){#promise{padding:52px 32px}#promise .pr-grid{grid-template-columns:1fr;gap:40px}}' +
      '@media(max-width:620px){#promise{padding:40px 20px;border-radius:24px}#promise .pr-pills{grid-template-columns:1fr}#promise .pr-card{padding:22px}#promise .pr-seal{width:84px;height:84px;right:-6px;top:-22px;font-size:.66rem}#promise .pr-seal span{font-size:1.2rem}#promise .pr-cta a{flex:1 1 100%;justify-content:center}#promise .pr-card h3,#promise .pr-card .sub{padding-right:72px}}';
    document.head.appendChild(css);
    var ic = function (d) { return '<i><svg viewBox="0 0 24 24">' + d + '</svg></i>'; };
    var s = document.createElement('div');
    s.id = 'promise';
    s.innerHTML = '<div class="pr-grid">' +
      '<div>' +
        '<span class="pr-eye">★ The MARS Promise</span>' +
        '<h2>Your course ends.<br><em>Our support doesn’t.</em></h2>' +
        '<p class="pr-lead">At MARS, training doesn’t stop at the certificate. Once your course is complete, we stay with you, for as long as reasonably possible and <b style="color:#fff">at no extra charge</b>, helping you apply what you learned to your real work: your reports, your data, your projects.</p>' +
        '<p class="pr-quote">“Training is truly successful only when you can confidently use it at work, long after the last class.”</p>' +
        '<div class="pr-pills">' +
          '<div class="pr-p">' + ic('<path d="M4 19h16M6 15l4-4 3 3 5-6"/>') + '<b>Help on live assignments</b><span>Stuck on a real report, formula or dashboard at work? Bring it to us.</span></div>' +
          '<div class="pr-p">' + ic('<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 21 12z"/>') + '<b>Doubts cleared, anytime</b><span>Reach your trainers after the course by call, WhatsApp or a quick session.</span></div>' +
          '<div class="pr-p">' + ic('<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>') + '<b>₹0 additional charges</b><span>Included with every MARS course and corporate program.</span></div>' +
        '</div>' +
        '<p class="pr-help"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.3-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.6-.8-2.8-2-3.6-3.6-.1-.2 0-.4.1-.5l.7-.9v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.6.6-.9 1.4-.9 2.2.1 2.5 2.7 5.6 5.4 6.6 1.3.5 2.4.3 3.1-.3.3-.3.6-.7.6-1.1.1-.4 0-.7-.2-.8z"/></svg><span>For any post-training support, <a data-wa href="#contact" target="_blank" rel="noopener">WhatsApp us</a> or write to <a href="mailto:info@marstraining.in">info@marstraining.in</a>.</span></p>' +
        '<div class="pr-cta"><a class="a1" data-enquire href="#contact">Learn with lasting support →</a><a class="a2" data-wa href="#contact" target="_blank" rel="noopener">Ask us on WhatsApp</a></div>' +
      '</div>' +
      '<div class="pr-card"><div class="pr-seal"><div><span>∞</span>SUPPORT<br>AFTER<br>TRAINING</div></div>' +
        '<h3>Your learning journey with MARS</h3><p class="sub">Most institutes stop at step 3. We keep going.</p>' +
        '<div class="pr-step done"><span class="pr-dot">1</span><div><b>Enroll</b><small>Choose your course and batch, online or classroom.</small></div></div>' +
        '<div class="pr-step done"><span class="pr-dot">2</span><div><b>Learn hands-on</b><small>Practical sessions on real business data.</small></div></div>' +
        '<div class="pr-step done"><span class="pr-dot">3</span><div><b>Complete &amp; get certified</b><small>Exam and MARS certificate.</small></div></div>' +
        '<div class="pr-step go"><span class="pr-dot">4</span><div><b>Apply it at work, with MARS beside you</b><small>Guidance on your real assignments after the course, for as long as reasonably possible.</small><span class="pr-tag">NO EXTRA COST</span></div></div>' +
      '</div>' +
    '</div>';
    (svc.querySelector('.svc') || svc.querySelector('.wrap')).after(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
