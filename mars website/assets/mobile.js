/* MARS website on phones and tablets
 * - phones (up to 760px): a bar at the bottom of the screen with WhatsApp, Get the App and Enroll Now, always in reach
 * - tablets (761 to 980px): Get the App and Enroll Now beside the menu button
 * - the menu (all sizes with the menu button) scrolls, with Enroll Now and Get the App at the top, so every option can be reached
 * Preview first: ?preview=mobile turns this on for the open tab (kept while moving between pages, ?preview=off turns it off);
 * LIVE = true turns it on for everyone. */
(function () {
  var LIVE = false;
  var H = document.documentElement, on = LIVE, q = location.search;
  try {
    if (/[?&]preview=mobile\b/.test(q)) sessionStorage.setItem('mars_pv_mobile', '1');
    if (/[?&]preview=off\b/.test(q)) sessionStorage.removeItem('mars_pv_mobile');
    if (sessionStorage.getItem('mars_pv_mobile') === '1') on = true;
  } catch (e) { if (/[?&]preview=mobile\b/.test(q)) on = true; }
  if (!on) return;
  H.classList.add('mb3');

  var WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.3-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3z"/></svg>';
  var DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';
  var PH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>';
  var APP = 'https://app.marstraining.in/?install=1#courses';

  // runs before site.js sets the links, so these buttons get the same WhatsApp, app and enroll links as the header ones
  document.addEventListener('DOMContentLoaded', function () {
    var head = document.querySelector('.head .wrap'), burger = document.getElementById('burger'), nav = document.getElementById('nav');

    var bar = document.createElement('nav');
    bar.className = 'mbar'; bar.setAttribute('aria-label', 'Quick actions');
    bar.innerHTML = '<a class="mb-wa" data-wa href="#contact" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + WA + '</a>' +
      '<a class="mb-app" data-getapp href="' + APP + '" target="_blank" rel="noopener">' + DL + '<span>Get the App</span></a>' +
      '<a class="mb-enr" data-enquire data-enroll href="#contact">' + PH + '<span>Enroll Now</span></a>';
    /* bottom bar not used: Enroll Now and Get the App are at the top of the menu */

    if (head && burger) {
      var hc = document.createElement('div');
      hc.className = 'hcta';
      hc.innerHTML = '<a class="btn getapp" data-getapp href="' + APP + '" target="_blank" rel="noopener">' + DL + 'Get the App</a>' +
        '<a class="btn pri app" data-enquire data-enroll href="#contact">' + PH + 'Enroll Now</a>';
      head.insertBefore(hc, burger);
    }

    if (nav) {
      // the menu never runs past the bottom of the screen: it scrolls inside instead
      var fit = function () { if (nav.classList.contains('open')) nav.style.maxHeight = Math.max(220, innerHeight - nav.getBoundingClientRect().top) + 'px'; };
      var sync = function () { var o = nav.classList.contains('open'); H.classList.toggle('nav-open', o); if (o) { nav.scrollTop = 0; fit(); requestAnimationFrame(fit); setTimeout(fit, 260); } };
      new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
      addEventListener('resize', fit); addEventListener('scroll', fit, { passive: true });
    }

    // typing in a form: the bar steps aside so it never covers the field or the keyboard
    var typing = function (el) { return el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=submit]):not([type=button]),textarea,select') && !el.closest('#mai'); };
    document.addEventListener('focusin', function (e) { if (typing(e.target)) H.classList.add('kbd'); });
    document.addEventListener('focusout', function () { setTimeout(function () { if (!typing(document.activeElement)) H.classList.remove('kbd'); }, 120); });
  });
})();
