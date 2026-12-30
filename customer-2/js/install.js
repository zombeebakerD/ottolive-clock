/* Only in the copy that lives at its own web address: puts the app on the phone and keeps it working with no signal. */
(function () {
  'use strict';
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  var on = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, KEY_ = 'ottolive-t2-install', ask = null, bar;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function later() { try { return localStorage.getItem(KEY_) === 'no'; } catch (e) { return false; } }
  function away(keep) { if (bar) bar.remove(); bar = null; if (keep) try { localStorage.setItem(KEY_, 'no'); } catch (e) { } }
  function show(text, button) {
    if (on || bar || later()) return;
    bar = document.createElement('section'); bar.className = 'inst'; bar.setAttribute('aria-label', 'Install the app');
    bar.innerHTML = '<img src="icons/icon-96.png" alt="" width="44" height="44"><p><b>Put Ottolive on your phone</b><span></span></p><button class="btn go">Install</button><button class="x" aria-label="Not now"><svg class="i" aria-hidden="true"><use href="#i-x"/></svg></button>';
    bar.querySelector('span').textContent = text;
    var go = bar.querySelector('.go'); if (!button) go.remove();
    else go.addEventListener('click', function () { var e = ask; ask = null; if (!e) return; e.prompt(); e.userChoice.then(function () { away(false); }); });
    bar.querySelector('.x').addEventListener('click', function () { away(true); });
    var app = document.getElementById('app'); app.insertBefore(bar, document.getElementById('view'));
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; show('Opens like any other app.', true); });
  addEventListener('appinstalled', function () { away(false); });
  if (ios) setTimeout(function () { show('In Safari, tap Share, then Add to Home Screen.', false); }, 900);
})();
