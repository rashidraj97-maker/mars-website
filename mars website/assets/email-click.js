/* Home page: a click on contactus@marstraining.in
 * 1. The normal mailto: link opens the visitor's own email app (To filled in, subject and message empty).
 * 2. A browser cannot tell a website whether an email app exists. So: if this window still has the focus 2.5 seconds after the click,
 *    nothing opened, and Gmail's compose page opens with the same address: in a new tab, or in this tab when the browser stops new tabs.
 *    Chrome on Windows can flash an empty tab for a moment when no app is set: being away for under 0.8 seconds does not count as an app.
 *    Half a second after the click a small box says the email is opening, with Gmail one click away, so a click never looks dead.
 * 3. If the visitor comes straight back (Windows only asked "choose an app"), a small box offers
 *    Gmail or "Copy address". Nobody is made to sign in or change a setting. Without this script the mailto: link still works. */
(function () {
  var TO = 'contactus@marstraining.in', WAIT = 2500, BACK = 15000, FLASH = 800;
  var GMAIL = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(TO);
  var timer = 0, note = 0, box = null, stop = null;

  function close() { if (box) { box.remove(); box = null; } }
  function offer(title) {
    close();
    if (!document.getElementById('emc-css')) {
      var st = document.createElement('style'); st.id = 'emc-css';
      st.textContent = '#emc{position:fixed;z-index:95;left:50%;bottom:24px;transform:translateX(-50%);box-sizing:border-box;width:min(420px,calc(100vw - 32px));padding:18px 20px;border-radius:16px;background:#fff;color:#0B1B33;border:1px solid #D5DEEC;box-shadow:0 18px 50px -12px rgba(7,20,46,.45);font:500 15px/1.5 Inter,system-ui,sans-serif}' +
        '#emc b{display:block;font-weight:700;font-size:16px;padding-right:36px}#emc p{margin:4px 0 14px;color:#44546B;overflow-wrap:anywhere}#emc .r{display:flex;flex-wrap:wrap;gap:10px}' +
        '#emc .r a,#emc .r button{flex:1 1 150px;min-height:44px;display:grid;place-items:center;border-radius:12px;font:700 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer;text-decoration:none;padding:0 14px}' +
        '#emc .r a{background:#1F5FBF;color:#fff;border:0}#emc .r button{background:#fff;color:#0B1B33;border:1px solid #B9C6DA}' +
        '#emc .x{position:absolute;top:6px;right:6px;width:44px;height:44px;border:0;background:none;color:#44546B;font-size:24px;line-height:1;cursor:pointer}' +
        '#emc a:focus-visible,#emc button:focus-visible{outline:3px solid #FFC23C;outline-offset:2px}';
      document.head.appendChild(st);
    }
    box = document.createElement('div'); box.id = 'emc'; box.setAttribute('role', 'status');
    box.innerHTML = '<b></b><p>Write to us at ' + TO + '</p><div class="r"><a target="_blank" rel="noopener">Open Gmail</a><button type="button" class="c">Copy address</button></div><button type="button" class="x" aria-label="Close">×</button>';
    box.querySelector('b').textContent = title;
    var a = box.querySelector('a'); a.href = GMAIL; a.addEventListener('click', function () { if (stop) stop(); setTimeout(close, 0); });
    box.querySelector('.x').addEventListener('click', function () { if (stop) stop(); close(); });
    box.querySelector('.c').addEventListener('click', function (e) {
      if (stop) stop(); var b = e.currentTarget, ok = function () { b.textContent = 'Address copied'; }, no = function () { b.textContent = 'Please copy it from above'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(TO).then(ok, no); else no();
    });
    document.body.appendChild(box);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="mailto:' + TO + '"]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (stop) stop(); close();
    var left = 0, start = Date.now();
    var away = function () { if (!left) left = Date.now(); clearTimeout(timer); clearTimeout(note); };          // another window came to the front
    var hid = function () { if (document.hidden) away(); else back(); };
    var back = function () {
      if (!left || document.hidden) return;
      var gone = Date.now() - left; left = 0;
      if (gone < FLASH) { wait(); return; }                    // only a flash: no email app, carry on to Gmail
      stop(); close(); if (gone < BACK) offer('Did your email app open?');
    };
    var gmail = function () {
      if (document.hidden || !document.hasFocus()) { away(); return; }
      stop();
      var w = null; try { w = window.open(GMAIL, '_blank'); } catch (err) { /* stopped by the browser */ }
      if (w) { try { w.opener = null; } catch (err) { /* fine */ } close(); }
      else { offer('Opening Gmail…'); location.assign(GMAIL); }          // Chrome lets a click open one thing only, and mailto: used it: same tab, Back returns here
    };
    var wait = function () {
      var t = Date.now() - start; clearTimeout(timer); clearTimeout(note);
      note = setTimeout(function () { if (!document.hidden && document.hasFocus()) offer('Opening your email…'); }, Math.max(100, 500 - t));
      timer = setTimeout(gmail, Math.max(300, WAIT - t));
    };
    stop = function () { removeEventListener('blur', away); removeEventListener('focus', back); document.removeEventListener('visibilitychange', hid); clearTimeout(timer); clearTimeout(note); stop = null; };
    addEventListener('blur', away); addEventListener('focus', back); document.addEventListener('visibilitychange', hid);
    wait();
  });
})();
