/* "Back to top" button, bottom-left, copied from futurense.com:
 * - appears (spins in from -65° and grows) once the page is scrolled half a screen down,
 * - spins out again when you scroll back near the top,
 * - on hover the dark border thickens and the arrow slides up and a new one rises in,
 * - click scrolls smoothly to the top. */
(function () {
  if (document.querySelector('.btt')) return;
  var EASE_IN = 'cubic-bezier(0.23, 1, 0.32, 1)';   // GSAP power4.out
  var css = document.createElement('style');
  css.textContent =
    '.btt{position:fixed;left:calc(2em + env(safe-area-inset-left,0px));bottom:calc(2em + env(safe-area-inset-bottom,0px));z-index:44;box-sizing:border-box;' +
      'font-size:16px;width:max(4vw,2.5rem);height:max(4vw,2.5rem);padding:.5em;margin:0;background:#9F76F9;color:#fff;' +
      'border:min(.5em,5px) solid #291D45;border-radius:1em;outline:none;cursor:pointer;-webkit-tap-highlight-color:transparent;' +
      'opacity:0;visibility:hidden;transform:rotate(-65deg) scale(.6);transition:border-width .5s cubic-bezier(.65,0,0,1)}' +
    '.btt-w{display:flex;flex-direction:column;justify-content:flex-start;align-items:center;width:100%;height:100%;position:relative;overflow:hidden}' +
    '.btt-r{flex:0 0 auto;display:flex;justify-content:center;align-items:center;width:100%;height:100%;transition:transform .5s cubic-bezier(.65,0,0,1)}' +
    '.btt svg{display:block;width:100%;height:100%}' +
    '.btt:focus-visible{border-width:.6em}.btt:focus-visible .btt-r{transform:translateY(-100%)}' +
    '@media (hover:hover){.btt:hover{border-width:.6em}.btt:hover .btt-r{transform:translateY(-100%)}}' +
    '@media screen and (max-width:991px){.btt{left:calc(1.25em + env(safe-area-inset-left,0px));bottom:calc(1.25em + env(safe-area-inset-bottom,0px));border-radius:.5em;padding:.4em}}' +
    '@media print{.btt{display:none}}';
  document.head.appendChild(css);

  var arrow = '<svg viewBox="0 0 60 60" fill="none" aria-hidden="true"><path d="M47.5 25L30 7.5L12.5 25" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M30 7.5L30 55" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>';
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'btt'; b.setAttribute('aria-label', 'Back to top'); b.title = 'Back to top';
  b.innerHTML = '<span class="btt-w"><span class="btt-r">' + arrow + '</span><span class="btt-r" aria-hidden="true">' + arrow + '</span></span>';
  document.body.appendChild(b);

  var shown = false, anim = null, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(from, to, ms, done) {
    if (anim) anim.cancel();
    if (!b.animate) { b.style.opacity = to.opacity; b.style.transform = to.transform; if (done) done(); return; }
    anim = b.animate([from, to], { duration: calm ? 1 : ms, easing: EASE_IN, fill: 'forwards' });
    anim.onfinish = function () { b.style.opacity = to.opacity; b.style.transform = to.transform; if (done) done(); };
  }
  function check() {
    var past = (window.scrollY || document.documentElement.scrollTop) > window.innerHeight * 0.5;   // half a screen down
    if (past === shown) return;
    shown = past;
    if (past) {
      b.style.visibility = 'visible';
      play({ opacity: 0, transform: 'rotate(-65deg) scale(.4)' }, { opacity: 1, transform: 'rotate(0deg) scale(1)' }, 450);
    } else {
      var cur = getComputedStyle(b);
      play({ opacity: cur.opacity, transform: cur.transform }, { opacity: 0, transform: 'rotate(-65deg) scale(.6)' }, 400, function () { if (!shown) b.style.visibility = 'hidden'; });
    }
  }
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  check();
})();
