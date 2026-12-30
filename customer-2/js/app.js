'use strict';
/* Taps, tabs, sheets and redrawing. */
(function () {
  var app = document.getElementById('app'), view = document.getElementById('view'), tabs = document.getElementById('tabs'), sheets = document.getElementById('sheets'), bbar = document.getElementById('bbar'), toastEl = document.getElementById('toast'), tryEl = document.getElementById('try');
  var TABS = [['today', 'Today'], ['order', 'Order'], ['card', 'Card'], ['offers', 'Offers'], ['journal', 'Journal']];
  var tab = 'today', scrolls = {}, places = {}, stack = [], toastT, stale = false, pend = null, waitSet = null;
  var wide = window.matchMedia('(min-width:900px) and (min-height:560px)'), calm = window.matchMedia('(prefers-reduced-motion:reduce)');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function topSheet() { return stack[stack.length - 1]; }
  function busyBag() { return C.lines(S.bag).length + C.lines(S.bag, true).length > 0; }

  /* ---------- drawing ---------- */
  function drawTabs() {
    var n = S.me ? C.stamps(S.card.c) : 0, L = 2 * Math.PI * 25.5, html = TABS.map(function (t) {
      var on = t[0] === tab ? ' aria-current="page"' : '', dot = t[0] === 'journal' && tab !== 'journal' && anyNew();
      if (t[0] === 'card') return '<button data-a="tab" data-t="card"' + on + ' class="cardtab" aria-label="Card' + (S.me ? ', ' + n + ' of 15 stamps' : '') + '"><span class="o" aria-hidden="true"><svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="25.5" fill="#fff" stroke="#e2d8cb" stroke-width="3"/><circle cx="28" cy="28" r="25.5" fill="none" stroke="#383b33" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + n / 15 * L + ' ' + L + '" transform="rotate(-90 28 28)"' + (n ? '' : ' opacity="0"') + '/><circle cx="28" cy="28" r="20.5" fill="#383b33"/><svg x="16.5" y="16.5" width="23" height="23" viewBox="0 0 850 838" fill="#fff"><use href="#o"/></svg></svg></span><span>Card</span></button>';
      return '<button data-a="tab" data-t="' + t[0] + '"' + on + '><span class="icn">' + ic(t[0]) + (dot ? '<i class="nd"></i>' : '') + '</span><span>' + t[1] + (dot ? '<span class="vh">, something new</span>' : '') + '</span></button>';
    }).join('');
    if (tabs._h !== html) { var f = tabs.contains(document.activeElement) && document.activeElement.dataset.t; tabs.innerHTML = html; tabs._h = html; if (f) $('[data-t="' + f + '"]', tabs).focus({ preventScroll: true }); }
  }
  var lastCount = 0;
  function drawBar() {
    var n = C.count(S.bag), side = C.lines(S.bag, true).length, show = (n || side || S.edit) && tab !== 'card', d = theDay(), gone = S.bag.shut, a, b, c;
    view.classList.toggle('hasbar', !!show);
    if (!show) { bbar.innerHTML = ''; lastCount = n; return; }
    if (gone) { a = C.fmt(gone, 'w') + ' has closed'; b = 'Your basket needs a new day'; c = 'Choose a day'; }
    else if (S.edit) { a = 'Changing order ' + S.edit; b = C.gbp(C.goods(S.bag)) + ' for ' + C.fmt(d); c = 'Review it'; }
    else if (!n) { a = 'Nothing for ' + C.fmt(d, 'w'); b = plural(side, 'bake') + ' to one side'; c = 'View basket'; }
    else { a = C.gbp(C.goods(S.bag)); b = 'Collect ' + C.fmt(d); c = 'View basket'; }
    var html = '<button class="bb" data-a="basket" data-f="bar" aria-label="' + h(c + ', ' + plural(n, 'bake') + ', ' + a + ', ' + b) + '"><span class="c num">' + n + '</span><span class="g"><b class="num">' + h(a) + '</b><span class="sm">' + h(b) + '</span></span><span class="go">' + c + '</span></button>';
    if (bbar._h !== html || !bbar.firstChild) {
      if (bbar.firstChild) { var t = document.createElement('div'), el = bbar.firstChild; t.innerHTML = html; el.innerHTML = t.firstChild.innerHTML; el.setAttribute('aria-label', t.firstChild.getAttribute('aria-label')); if (n > lastCount) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); } }
      else bbar.innerHTML = html;
      bbar._h = html;
    }
    lastCount = n; bbar.parentNode.style.setProperty('--bb', bbar.offsetHeight + 13 + 'px');
  }
  /* redraw only the parts that can change; keep the keyboard, open rows and typing where they were */
  function paint() {
    $$('[data-live]').forEach(function (el) {
      if (!document.contains(el)) return;
      var a = el.getAttribute('data-live'), i = a.indexOf(':'), f = LIVE[i < 0 ? a : a.slice(0, i)], html = f(i < 0 ? undefined : a.slice(i + 1));
      if (el._h === html) return;
      var act = document.activeElement, inside = act && el.contains(act), key = inside && act.getAttribute('data-f'), was = {}, rows = $$('.row-x', el).map(function (r) { return r.scrollLeft; });
      $$('details[data-d]', el).forEach(function (d) { was[d.dataset.d] = d.open; });
      el.innerHTML = html; el._h = html;
      $$('details[data-d]', el).forEach(function (d) { if (d.dataset.d in was) d.open = was[d.dataset.d]; });
      $$('.row-x', el).forEach(function (r, j) { if (rows[j]) r.scrollLeft = rows[j]; });
      if (inside) { var t = key && ($('[data-f="' + key + '"]:not([disabled])', el) || $('[data-f="' + (key.charAt(0) === '-' ? '+' : '-') + key.slice(1) + '"]', el)) || $('button:not([disabled]),input,a', el); if (t) t.focus({ preventScroll: true }); }
    });
    drawBar(); drawTabs(); keepSafe();
  }
  var warned = false, hush = false;
  function keepSafe() { if (hush) return; S.gift = gift && gift.step < 3 ? gift : null; save(); if (noStore && !warned) { warned = true; setTimeout(function () { toast('This browser will not let the app save. What you do here is gone once you close it.', 6000); }, 600); } }
  function draw(focus) {
    late(checkDay());
    try { view.innerHTML = SCREEN[tab](); } catch (e) { return broken(e); }
    $$('[data-live]', view).forEach(function (el) { el._h = undefined; });
    after(); drawTabs(); drawBar(); keepSafe(); view.scrollTop = scrolls[tab] || 0; current();
    if (focus) { var f = $('h1', view); if (f) f.focus({ preventScroll: true }); }
  }
  function broken(e) {
    if (window.console) console.error(e);
    view.innerHTML = '<div class="empty oops"><h1 tabindex="-1">Something went wrong</h1><p>That is our fault, not yours. Try again, or start the practice app from the beginning.</p><button class="btn" data-a="reload">Try again</button><button class="btn o" data-a="reset">Start again</button></div>';
  }
  function redraw() { stale = false; scrolls[tab] = view.scrollTop; draw(); if (tryEl.offsetParent !== null) drawTry(); }
  function drawTry() { tryEl.innerHTML = '<h2>Practice app</h2><p>Built for a phone. Tap anything: nothing is charged, and nothing is sent.</p><div class="stk" data-live="try_">' + LIVE.try_() + '</div><div>' + tryText() + '</div>'; }

  function after() {
    var c = $('#counter'); if (c) { c.scrollLeft = places.counter || 0; c.addEventListener('scroll', function () { places.counter = c.scrollLeft; }, { passive: true }); }
    var cd = $('.dy[aria-checked=true]', view); if (cd) cd.parentNode.scrollLeft = Math.max(0, cd.offsetLeft - 100);
    $$('video', view).forEach(function (v) { if (calm.matches) v.remove(); else { v.muted = true; if (seen) seen.observe(v); } });
  }
  /* a clip only plays while it can be seen */
  var seen = 'IntersectionObserver' in window && new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting && (!stack.length || topSheet().contains(x.target))) x.target.play().catch(function () { }); else x.target.pause(); }); });
  function clips(on) { $$('video', view).forEach(function (v) { if (on) v.play().catch(function () { }); else v.pause(); }); }
  /* the category you are looking at goes dark */
  function current() {
    var s = $('#stick'); if (!s) return;
    var y = view.getBoundingClientRect().top, up = s.getBoundingClientRect().top <= y + 1, on = null; s.classList.toggle('up', up);
    var all = $$('.cat', view), end = up && view.scrollTop + view.clientHeight > view.scrollHeight - 13;
    all.forEach(function (x) { if (!on || end || x.getBoundingClientRect().top <= y + s.offsetHeight + 34) on = x; });
    $$('.cats [data-c]', view).forEach(function (b) { var me = on && 'cat-' + b.dataset.c === on.id; if (me && !b.hasAttribute('aria-current')) { b.setAttribute('aria-current', 'true'); var r = b.parentNode; if (up) r.scrollTo({ left: b.offsetLeft - 34, behavior: calm.matches ? 'auto' : 'smooth' }); } else if (!me) b.removeAttribute('aria-current'); });
  }
  var raf = 0; view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; current(); }); }, { passive: true });

  /* ---------- phone back button: one step of history for each sheet and tab ---------- */
  var busy = false, queue = [], noHist = false, timer;
  function hist(f) { if (noHist) return; if (busy) queue.push(f); else try { f(); } catch (e) { noHist = true; } }
  function settle() { clearTimeout(timer); busy = false; while (queue.length && !busy) hist(queue.shift()); }
  function pushH() { var s = { d: stack.length, t: tab }; hist(function () { history.pushState(s, ''); }); }
  function backH(n) { if (n) hist(function () { busy = true; timer = setTimeout(settle, 400); history.go(-n); }); }
  window.addEventListener('popstate', function (e) {
    if (busy) { settle(); return; }
    var st = e.state || {}, d = st.d || 0, el = topSheet();
    if (el && el._deep && d === stack.length) { el._deep = 0; if (gift && gift.step === 2) { gift.step = 1; refresh('gift'); } else { shut(true); backH(1); } return; }
    while (stack.length > d) shut(true);
    if (st.t && st.t !== tab && !stack.length) show(st.t);
  });

  /* ---------- sheets ---------- */
  function inner(d) {
    var page = d.kind === 'page', over = d.hero && !page, own = /<h1/.test(d.body), T_ = own ? 'b' : 'h1';
    var x = '<button class="round ' + (over || d.bare ? 'x' : page ? '' : 'cl') + '" data-a="close" data-f="x" aria-label="' + (page ? 'Back' : 'Close') + '">' + ic(page ? 'left' : 'x') + '</button>';
    return '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1" aria-label="' + h(d.t) + '">' + (over ? '<div class="hbar" aria-hidden="true">' + h(d.t) + '</div>' + x : d.bare ? x : '<div class="bar">' + (page ? x : '') + '<' + T_ + ' class="bt" tabindex="-1">' + h(d.t) + '</' + T_ + '>' + (page ? '' : x) + '</div>') + (d.kind ? '' : '<div class="pull" aria-hidden="true"></div>') +
      (d.bare ? d.body : '<div class="body">' + (d.hero ? '<div class="hero">' + at(pic(d.hero, '(min-width:900px) 400px, 100vw', '', true), d.at) + '</div>' : '') + d.body + '</div>') + (d.foot ? '<div class="foot">' + d.foot + '</div>' : '') + '</div>';
  }
  function under(on) { [view, tabs, bbar].forEach(function (e) { e.inert = on; }); stack.forEach(function (w, i) { w.inert = i < stack.length - 1; }); }
  function open(name, arg) {
    var d = SHEET[name](arg), el = document.createElement('div'), from = document.activeElement;
    el.className = 'wrap ' + (d.kind || 'low') + ' ' + (d.cls || ''); el.innerHTML = '<div class="shade" data-a="close"></div>' + inner(d);
    el._d = d; el._n = name; el._a = arg; el._from = from; el._key = from && from.dataset ? Object.assign({}, from.dataset) : {};
    toast('');
    if (!stack.length) { scrolls[tab] = view.scrollTop; clips(false); }
    sheets.appendChild(el); stack.push(el); under(true); pushH(); ready(el);
  }
  /* what scrolls: the middle part, or with very large text the whole sheet */
  function roll(el) { var b = $('.body', el); return b && getComputedStyle(b).overflowY !== 'visible' ? b : $('.sheet', el); }
  function ready(el, quiet) {
    var d = el._d, f = $('.sheet', el), b = $('.body', el), hero = $('.hero', el);
    $$('[data-live]', el).forEach(function (x) { x._h = undefined; });
    if (d.sec) { var t = $('#sec-' + d.sec, el); if (t) setTimeout(function () { var r = roll(el); r.scrollTop += t.getBoundingClientRect().top - r.getBoundingClientRect().top - (r === b ? 8 : $('.bar', el).offsetHeight + 8); }, 0); }
    if (hero && $('.hbar', el)) b.addEventListener('scroll', function () { f.classList.toggle('past', b.scrollTop > hero.offsetHeight - 55); }, { passive: true });
    if (!quiet) setTimeout(function () { if (document.contains(f)) ($('h1', f) || f).focus({ preventScroll: true }); }, 30);
    if (!d.kind) drag(el); if (el._n === 'clip') clip(el);
    /* clips inside a post play while you can see them */
    if (el._n === 'post') $$('video', el).forEach(function (v) { if (calm.matches) v.remove(); else { v.muted = true; if (seen) seen.observe(v); } });
    if (el._n === 'counter') roll(el).addEventListener('scroll', function () { jumped(el); }, { passive: true });
  }
  /* the part of All our bakes you are looking at goes dark */
  function lid(el) { var j = $('.jump', el); return (getComputedStyle(j).position === 'sticky' ? j : $('.bar', el)).offsetHeight - (j && getComputedStyle(j).position === 'sticky' ? 13 : 0); }
  function jumped(el) {
    var r = roll(el), row = $('.jump', el), on = null, s = $$('[id^="j-"]', el); if (!row) return;
    var end = r.scrollTop + r.clientHeight > r.scrollHeight - 13; s.forEach(function (x) { if (!on || end || x.getBoundingClientRect().top <= r.getBoundingClientRect().top + lid(el) + 47) on = x; });
    $$('.chip', row).forEach(function (c) { var me = on && 'j-' + c.dataset.j === on.id; if (me && !c.hasAttribute('aria-current')) { c.setAttribute('aria-current', 'true'); row.scrollTo({ left: c.offsetLeft - 34, behavior: calm.matches ? 'auto' : 'smooth' }); } else if (!me) c.removeAttribute('aria-current'); });
  }
  /* same sheet, new contents */
  function refresh(name, arg, keep) { var el = topSheet(); if (!el) return open(name, arg); renew(el, name, arg, keep); }
  function renew(el, name, arg, keep, quiet) {
    var y = keep ? roll(el).scrollTop : 0, d = SHEET[name](arg);
    el.className = 'wrap still ' + (d.kind || 'low') + ' ' + (d.cls || ''); el._d = d; el._n = name; el._a = arg; el._old = false;
    $('.sheet', el).outerHTML = inner(d); ready(el, quiet); roll(el).scrollTop = y;
  }
  function shut(fromBack) {
    var el = stack.pop(); if (!el) return; if (el._stop) el._stop();
    el.classList.add('bye'); el.inert = true; el.style.pointerEvents = 'none'; setTimeout(function () { el.remove(); }, calm.matches ? 0 : 200);
    if (el._n === 'till') { freshStamp = 0; till = {}; } if (el._n === 'gift' && gift && gift.step === 3) gift = null; if (el._n === 'basket') carrierErr = false; if (el._n === 'join' || el._n === 'signin') pend = null;
    if (!fromBack) backH(1 + (el._deep || 0));
    var top = topSheet(); if (top && top._old) renew(top, top._n, top._a, true, true);
    under(!!top); if (!top) { if (stale) redraw(); else clips(true); }
    paint(); if (el._nofocus) return;
    var t = el._from, k = el._key, room = top || app;
    if (!t || !document.contains(t) || t.offsetParent === null) t = (k.f && $('[data-f="' + k.f + '"]', room)) || (k.a && $$('[data-a="' + k.a + '"]', room).filter(function (b) { return b.tagName === 'BUTTON' && b.offsetParent !== null && ['k', 't', 'id', 'no', 'i'].every(function (x) { return (b.dataset[x] || '') === (k[x] || ''); }); })[0]) || $('h1', top || view);
    if (t && t !== document.body) t.focus({ preventScroll: true });
  }
  function shutAll() {
    var n = 0; if (!stack.length) return;
    while (stack.length) { var el = topSheet(); n += 1 + (el._deep || 0); el._nofocus = true; el._old = false; stack.forEach(function (x) { x._old = false; }); shut(true); }
    backH(n);
  }
  /* pull a sheet down to close it: from the handle, the title, or the photo */
  function drag(el) {
    var s = $('.sheet', el), b = $('.body', el), y0 = null, dy = 0, t0;
    function down(e) { if (e.target.closest('button,a') || (e.currentTarget.className === 'hero' && roll(el).scrollTop > 0) || (e.pointerType === 'mouse' && e.button)) return; y0 = e.clientY; t0 = Date.now(); s.style.animation = 'none'; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { } }
    function move(e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); s.style.transform = 'translateY(' + dy + 'px)'; }
    function up() {
      if (y0 === null) return; y0 = null; var go_ = dy > 110 || (dy > 34 && dy / (Date.now() - t0) > .5); dy = 0;
      s.style.transition = 'transform .2s'; if (go_) { s.style.transform = 'translateY(100%)'; A.close(); } else { s.style.transform = ''; setTimeout(function () { s.style.transition = ''; }, 220); }
    }
    $$('.pull,.bar,.hbar,.hero', s).forEach(function (g) { g.addEventListener('pointerdown', down); g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up); });
  }

  /* ---------- tabs ---------- */
  function show(t) { scrolls[tab] = view.scrollTop; tab = t; draw(true); }
  function go(t) {
    var same = t === tab; keepForm(); shutAll();
    if (same) { scrolls[t] = 0; if (stale || view.scrollTop < 5) { draw(true); view.scrollTop = 0; } else view.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); stale = false; return; }
    if (t !== 'order' && t !== 'today') scrolls[t] = 0; stale = false; show(t); pushH();
  }
  function toast(s, ms) { clearTimeout(toastT); toastEl.innerHTML = s ? '<div>' + h(s) + '</div>' : ''; if (s) toastT = setTimeout(function () { toastEl.innerHTML = ''; }, ms || 3600); }
  function say(s) { var e = $('#say'); e.textContent = ''; setTimeout(function () { e.textContent = s; }, 30); }
  /* told once when the day in the basket, or the order being changed, has closed */
  var told = '';
  function late(r) {
    if (r === 'edit') { toast('It is too late to change that order, so it stays as it was.', 6000); told = ''; }
    else if (r === 'shut' && told !== S.bag.shut) { told = S.bag.shut; toast(C.fmt(S.bag.shut, 'long') + ' has closed for online orders. Please choose a new day.', 6000); }
    else if (!r) told = '';
    return r;
  }
  /* before anything goes in the basket: is its day still open? */
  function dayOk() { var r = late(checkDay()); if (r === 'edit') { stale = true; paint(); } if (r !== 'shut') return true; var e = topSheet(); if (e && e._n === 'basket') refresh('basket'); else open('basket'); return false; }

  /* ---------- clips: short ones play twice, so there is time to read ---------- */
  function clip(el) {
    var v = $('#vid', el), i = +el._a, bar = $$('.bars b', el)[i], r, plays = 0, total = 1; if (!v) return;
    if (S.seen.indexOf(T.clips[i].k) < 0) { S.seen.push(T.clips[i].k); stale = true; save(); }
    function tick() { if (v.duration) { total = Math.max(1, Math.ceil(5 / v.duration)); bar.style.width = Math.min(100, (plays + v.currentTime / v.duration) / total * 100) + '%'; } r = requestAnimationFrame(tick); }
    el._stop = function () { cancelAnimationFrame(r); v.pause(); el._stop = null; };
    v.addEventListener('ended', function () { if (topSheet() !== el || el._a !== i && +el._a !== i) return; if (++plays < total) { v.currentTime = 0; v.play().catch(function () { }); } else if (!calm.matches) A.clipgo({ d: 1 }); });
    v.addEventListener('error', function () { v.remove(); });
    if (calm.matches) face(el, true); else v.play().catch(function () { face(el, true); });
    tick();
  }
  function face(el, paused) { var b = $('#cp', el); if (b) { b.innerHTML = ic(paused ? 'play' : 'stop'); b.setAttribute('aria-label', paused ? 'Play' : 'Pause'); } }

  /* ---------- a sample phone message ---------- */
  function push() {
    var n = now(), p = C.phase(n), l = (S.follow.length ? S.follow : ['kouign', 'house', 'basque']).filter(function (k) { return !hides(C.by[k]); }), b, t, x, m = document.createElement('button');
    if (!l.length) return toast('No message: everything you follow has something you avoid.', 5000);
    l = l.map(function (k) { return C.by[k]; }); b = l.filter(function (y) { var s = C.status(y, n).s; return s === 'ok' || s === 'few' || s === 'soon'; })[0];
    if (b) { t = b.n + (p === 'early' ? ' is baked this morning' : ' is on the counter'); x = p === 'early' ? 'Doors open at ' + opensAt(n.iso) + '.' : 'Open until ' + shutsAt(n.iso) + '.'; }
    else { b = l[0]; var d = C.firstDay(b, n); t = b.n + ' is baked on ' + C.fmt(d, 'w'); x = 'Order by ' + C.cutText(n, d) + ' to be sure of one.'; }
    $$('.push', app).forEach(function (y) { y.remove(); });
    m.className = 'push'; m.setAttribute('data-a', 'pushopen'); m.setAttribute('data-k', b.k);
    m.innerHTML = '<span class="ico"><svg viewBox="0 0 850 838" aria-hidden="true"><use href="#o"/></svg></span><b>' + h(t) + '</b><span class="sm">' + h(x) + ' <span class="soft">Sample message</span></span>';
    app.appendChild(m); setTimeout(function () { m.remove(); }, 6500);
  }

  /* ---------- timers: ring wherever you are in the app ---------- */
  var sound_ = null;
  function beep() {
    try { if (!sound_) return; sound_.resume(); [0, .35, .7].forEach(function (t) { var o = sound_.createOscillator(), g = sound_.createGain(), at = sound_.currentTime + t; o.frequency.value = 880; o.connect(g); g.connect(sound_.destination); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.25, at + .02); g.gain.linearRampToValueAtTime(0, at + .28); o.start(at); o.stop(at + .3); }); } catch (e) { }
  }
  function buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }
  function tick() {
    var cc = document.getElementById('cc'), box = $('[data-live=code]'), no = $('[data-live=code] .no'), tx;
    if (cc && no && S.me) { tx = codeText(); if (cc.textContent !== tx) cc.textContent = tx; if (no.textContent.replace(' ', '') !== codeNow()) box.innerHTML = LIVE.code(); }
    Object.keys(S.rec.tm).forEach(function (id) { if (TIM[id] && S.rec.tm[id] > 1 && !secs(id)) { S.rec.tm[id] = 1; save(); toast('Time is up. ' + TIM[id][2] + '.', 9000); beep(); buzz([200, 90, 200, 90, 200]); } });
    $$('[data-live^="timer"]').forEach(function (el) { var html = LIVE.timer(el.getAttribute('data-live').slice(6)); if (el._h === html) return; var a = el.firstElementChild, t = document.createElement('div'), b; t.innerHTML = html; b = t.firstChild; el._h = html;
      if (a && a.className === b.className) { a.innerHTML = b.innerHTML; a.setAttribute('aria-label', b.getAttribute('aria-label') || a.textContent); } else { var f = el.contains(document.activeElement); el.innerHTML = html; if (f) $('button', el).focus({ preventScroll: true }); } /* the button itself stays, so a tap is never lost as the seconds change */
    });
  }

  /* ---------- checks on typed answers ---------- */
  function okMail(s) { return /^[^\s@.]+(\.[^\s@.]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(s); }
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function bad(l) {
    Object.keys(l).forEach(function (id) { var e = document.getElementById(id), m = document.getElementById(id + '-e'); if (e) e.setAttribute('aria-invalid', 'true'); if (m) { m.className = 'err'; m.textContent = l[id]; } });
    var f = document.getElementById(Object.keys(l)[0]); if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); }
  }
  function clean(id) { var e = document.getElementById(id), m = document.getElementById(id + '-e'); if (e) e.removeAttribute('aria-invalid'); if (m) { m.textContent = ''; m.className = 'err'; } }
  /* run the checks: {id: [test, words]}; true if all is well */
  function sureOf(l) { var e = {}; Object.keys(l).forEach(function (id) { clean(id); if (!l[id][0]) e[id] = l[id][1]; }); if (Object.keys(e).length) { bad(e); return false; } return true; }
  function keepForm() { ['name', 'mob', 'email'].forEach(function (k) { if (document.getElementById(k)) S.form[k] = val(k); }); if (document.getElementById('note')) S.bag.note = val('note'); }
  function birthday(v) {
    var m = v.match(/^(\d{1,2})(?:st|nd|rd|th)?[\s\/.-]+(\d{1,2}|[a-z]{3,9})/i), mo = m && (isNaN(m[2]) ? C.MON.findIndex(function (x) { return x.slice(0, 3).toLowerCase() === m[2].slice(0, 3).toLowerCase(); }) + 1 : +m[2]), dd = m && +m[1];
    return mo >= 1 && mo <= 12 && dd >= 1 && dd <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1] ? dd + ' ' + C.MON[mo - 1] : '';
  }

  /* ---------- the basket ---------- */
  function put(set, words) {
    if (!busyBag()) S.bag.day = theDay(); var side = [], most = [];
    Object.keys(set).forEach(function (v) { var b = C.byV[v].b, q = set[v]; if (C.why(b, S.bag.day)) { S.bag.off[v] = Math.min(C.MAX, (S.bag.off[v] || 0) + q); side.push(b.n); } else { if ((S.bag.lines[v] || 0) + q > C.MAX) most.push(b.n); C.setQty(S.bag, v, (S.bag.lines[v] || 0) + q); } });
    if (most.length) words = C.MAX + ' of one bake is the most you can order here, so we could not add every ' + C.list(most) + '.';
    var e = topSheet(); if (e && (e._n === 'basket' || e._n === 'order')) { refresh('basket'); if (most.length) toast(words, 5000); } else toast(words + (side.length ? ' ' + C.list(side) + (side.length > 1 ? ' are' : ' is') + ' not baked on ' + C.fmt(S.bag.day, 'w') + ', so ' + (side.length > 1 ? 'they wait' : 'it waits') + ' to one side.' : ''));
    paint();
  }
  function gather(set, words) {
    if (!dayOk()) return;
    if (C.lines({ lines: set }).some(function (l) { return hides(l.b); })) { waitSet = { set: set, words: words }; open('careful', { lines: set }); } else put(set, words);
  }
  function toDay(s) {
    var r = C.setDay(S.bag, s), w = C.fmt(s, 'w'), t = ''; S.bag.shut = null; told = '';
    if (r.out.length) t = C.list(r.out.map(function (b) { return b.n; })) + (r.out.length > 1 ? ' are' : ' is') + ' not baked on ' + w + ', so ' + (r.out.length > 1 ? 'they wait' : 'it waits') + ' to one side. ';
    if (r.back.length) t += C.list(r.back.map(function (b) { return b.n; })) + (r.back.length > 1 ? ' are' : ' is') + ' back in your basket.';
    if (tab === 'today') stale = true; return t;
  }
  function changed(v) {
    var e = topSheet(), x = C.byV[v], q = S.bag.lines[v] || 0; if (e && e._n === 'basket' && !C.count(S.bag)) refresh('basket');
    paint(); say((q ? q + ' × ' : 'No ') + lineName(x.b, x.v.l) + ' in your basket');
    /* never leave the buttons you just used behind the basket bar */
    var b = !e && q && $('#view [data-f="+' + v + '"]'), bar = bbar.firstChild; if (b && bar) { var gap = b.getBoundingClientRect().bottom + 13 - bbar.getBoundingClientRect().top; if (gap > 0 && gap < 320) view.scrollBy({ top: gap, behavior: calm.matches ? 'auto' : 'smooth' }); }
  }
  /* bakes that were waiting to one side stay in the basket, for the next day they are baked */
  function leave(l) {
    if (!l.length) return; if (!busyBag()) S.bag.day = C.firstDay(l[0].b, now());
    l.forEach(function (x) { var to = C.why(x.b, theDay()) ? S.bag.off : S.bag.lines; to[x.v] = Math.min(C.MAX, (to[x.v] || 0) + x.q); });
  }
  function same(a, b) { var k = Object.keys(a || {}); return !!b && k.length === Object.keys(b).length && k.every(function (v) { return a[v] === b[v]; }); }
  function endEdit() { S.bag = S.stash || C.emptyBag(); S.stash = null; S.edit = ''; }

  /* ---------- stamps ---------- */
  function stamp(p, use) {
    var u = USE[use], r = C.visit(S.card, { spend: p, iso: tillDay(), take: u ? u[0] : 0, what: u ? u[1] : '' });
    if (!r.ok) { till = { msg: r.why === 'last' ? 'Only free circles are left on this card, so there is nothing to save it for. Take your free treat today, or on your next visit of £5 or more.' : 'No stamp this time.' }; }
    else { freshStamp = r.at; S.use = ''; till = { done: 1, what: u }; buzz(18); }
    stale = true; refresh('till'); paint(); var q = $('.say, .note.b', topSheet()); if (q) say(q.textContent + (r.ok ? '. ' + stampLine() : ''));
  }

  /* ---------- set up and account ---------- */
  var ACCT = ['me', 'card', 'orders', 'past', 'usual', 'hold', 'follow', 'tell', 'when', 'read', 'use', 'day2'];
  function guestFirst(a, d) { if (S.me) return false; open('join'); pend = { a: a, d: d }; return true; }
  function toggle(l, x) { var i = l.indexOf(x); if (i < 0) l.push(x); else l.splice(i, 1); return i < 0; }
  /* everyone who has signed out on this phone, so nobody's stamps are lost */
  function acct(m) { return S.accts.filter(function (x) { return x.me.email.toLowerCase() === m.toLowerCase(); })[0]; }
  /* after joining or signing in: finish what they were doing */
  function already(p) { var d = p.d, has = function (l, x) { return l.indexOf(x) >= 0; }; return p.a === 'follow' ? has(S.follow, d.k) : p.a === 'hold' ? has(kept(), d.k) : p.a === 'tell' ? has(S.tell, d.id) : p.a === 'followall' ? T.news.filter(function (x) { return x.id === d.id; })[0].ks.every(function (k) { return has(S.follow, k); }) : false; }
  function welcome(t) {
    var p = pend, did = null; pend = null;
    if (p) { if (!already(p)) A[p.a](p.d); toast(''); did = { t: p.a === 'hold' ? 'We are keeping you a ' + C.by[p.d.k].n + ' until ' + shutsAt(now().iso) + '.' : p.a === 'follow' ? 'We will tell you the morning ' + C.by[p.d.k].n + ' is baked.' : p.a === 'followall' ? 'We will tell you the morning they are back.' : 'We will tell you when there is news.' }; }
    stale = true; stack.forEach(function (e) { e._old = true; });
    if (t) { if (did) shut(); else shutAll(); if (!stack.length) redraw(); toast(t + (did && did.t ? '. ' + did.t : '')); } else refresh('welcome', did);
    paint();
  }

  /* ---------- what each tap does ---------- */
  var A = {
    tab: function (d) { go(d.t); },
    close: function () { var e = topSheet(); if (e && e._n === 'gift' && gift && gift.step === 2) return A.gback(); keepForm(); shut(); },
    skip: function () { $('button', tabs).focus(); }, reload: function () { try { location.reload(); } catch (e) { draw(true); } },
    try: function () { open('try_'); }, item: function (d) { open('item', d.k); }, counter: function () { open('counter'); }, basket: function () { late(checkDay()); open('basket'); }, pickday: function () { keepForm(); open('pickday'); },
    more: function (d) {
      if (!dayOk()) return; var q = S.bag.lines[d.v] || 0;
      if (q >= C.MAX) return toast(C.MAX + ' of one bake is the most you can order here. For more, email hello@ottolive.co.uk.', 5000);
      if (!busyBag()) S.bag.day = theDay(); C.setQty(S.bag, d.v, q + 1); changed(d.v);
    },
    less: function (d) { C.setQty(S.bag, d.v, (S.bag.lines[d.v] || 0) - 1); changed(d.v); },
    /* a bake not made on the day the basket is for */
    other: function (d) {
      if (!dayOk()) return; var b = C.by[d.k], was = theDay(), f = C.firstDay(b, now()); if (busyBag() || b.vars.length > 1) return open('item', d.k);
      toDay(f); C.setQty(S.bag, d.v, 1); changed(d.v); toast('Your basket is for ' + C.fmt(f, 'long') + ', because ' + b.n + ' is not baked on ' + C.fmt(was, 'w') + '.', 5000);
    },
    moveday: function (d) { if (!dayOk()) return; var b = C.by[d.k], t = toDay(d.d); if (b.vars.length === 1) C.setQty(S.bag, b.vars[0].v, (S.bag.lines[b.vars[0].v] || 0) + 1); refresh('item', d.k, true); paint(); toast(t || 'Your basket is for ' + C.fmt(d.d, 'long') + '.'); },
    day: function (d) {
      keepForm(); var t = toDay(d.d), e; if (d.close && topSheet() && topSheet()._n === 'pickday') shut();
      e = topSheet(); if (e && (e._n === 'basket' || e._n === 'item')) refresh(e._n, e._a, true); paint(); if (t) toast(t, 5000);
    },
    dropside: function (d) { delete S.bag.off[d.v]; if (!busyBag()) refresh('basket'); paint(); },
    cat: function (d) { var e = document.getElementById('cat-' + d.c), s = $('#stick'); if (e) view.scrollTo({ top: view.scrollTop + e.getBoundingClientRect().top - view.getBoundingClientRect().top - s.offsetHeight + 13, behavior: calm.matches ? 'auto' : 'smooth' }); else toast(find ? 'Nothing there matches your search' : 'Every one of those lists something you avoid'); },
    findbtn: function () { finding = !finding; if (!finding) find = ''; $('#srch').hidden = !finding; var b = $('#findbtn'), i = $('#find'); b.innerHTML = ic(finding ? 'x' : 'search'); b.setAttribute('aria-expanded', finding); b.setAttribute('aria-label', finding ? 'Close the search' : 'Find a bake'); i.value = find; paint(); current(); if (finding) i.focus(); },
    clearfind: function () { find = ''; var i = $('#find'); if (i) { i.value = ''; i.focus(); } paint(); current(); },
    avoid: function () { open('avoid'); },
    setavoid: function (d) {
      var rows = $$('details[data-d^="b-"][open]').map(function (x) { return x.dataset.d.slice(2); }); toggle(S.avoid, d.x); places.counter = 0; stale = true; paint();
      var gone = rows.map(function (k) { return C.by[k]; }).filter(hides); if (gone.length) toast(C.list(gone.map(function (b) { return b.n; })) + (gone.length > 1 ? ' are' : ' is') + ' hidden now. It ' + C.clash(gone[0], S.avoid) + '.', 5000);
      stack.slice(0, -1).forEach(function (e) { e._old = true; });
    },
    follow: function (d) { if (guestFirst('follow', d)) return; toast(toggle(S.follow, d.k) ? 'We will tell you the morning ' + C.by[d.k].n + ' is baked' : 'Bell off for ' + C.by[d.k].n); paint(); },
    followall: function (d) { if (!S.me) return guestFirst('followall', d); var ks = T.news.filter(function (x) { return x.id === d.id; })[0].ks, all = ks.every(function (k) { return S.follow.indexOf(k) >= 0; }); ks.forEach(function (k) { if (all || S.follow.indexOf(k) < 0) toggle(S.follow, k); }); toast(all ? 'Bell off' : 'We will tell you the morning they are back'); paint(); },
    tell: function (d) { if (guestFirst('tell', d)) return; var on = toggle(S.tell, d.id); if (d.id !== 'last') toast(on ? d.t || 'We will tell you when there is news' : 'Bell off'); paint(); },
    when: function (d) { S.when = d.w; paint(); }, push: push, pushopen: function (d) { $$('.push', app).forEach(function (x) { x.remove(); }); open('item', d.k); },
    usual: function () { gather(S.usual, 'Your usual is in your basket.'); }, again: function (d) { gather(findOrder(d.no).lines, 'It is in your basket.'); },
    addset: function (d) { var w = waitSet, set = {}; waitSet = null; if (!w) return shut(); Object.keys(w.set).forEach(function (v) { if (d.x === 'all' || !hides(C.byV[v].b)) set[v] = w.set[v]; }); shut(); put(set, d.x === 'all' ? w.words : 'Added. We left out what you avoid.'); },
    carrier: function (d) { S.bag.carrier = d.b; carrierErr = false; paint(); },
    tote: function (d) { var q = (S.bag.tote || 0) + +d.d; if (q > 3) return toast('3 tote bags is the most you can order here.'); S.bag.tote = Math.max(0, q); paint(); },
    topay: function () {
      keepForm(); if (!C.lines(S.bag).length) { refresh('basket'); return paint(); } if (late(checkDay())) { stale = true; refresh('basket'); return paint(); }
      var f = S.form, n = f.mob.replace(/\D/g, '').length; carrierErr = !S.bag.carrier; paint();
      if (!sureOf({ carrier: [S.bag.carrier, 'Please choose, so we pack it right'], name: [f.name, 'We need a name to put on the bag'], mob: [n >= 10 && n <= 15, 'Please type a phone number we can reach you on'], email: [okMail(f.email), 'Please check the email address'] })) return;
      var no = S.edit || String(S.no++), o = { no: no, d: theDay(), lines: Object.assign({}, S.bag.lines), carrier: S.bag.carrier, tote: S.bag.tote, note: S.bag.note, name: f.name, total: C.total(S.bag), changed: !!S.edit };
      S.orders = S.orders.filter(function (x) { return x.no !== no; }); S.orders.unshift(o); var rest = C.lines(S.bag, true); endEdit(); leave(rest); if (S.me && !S.usual) S.usual = Object.assign({}, o.lines);
      stale = true; refresh('done', no); topSheet()._t = Date.now(); paint();
    },
    leaveedit: function () { var n = S.edit; endEdit(); stale = true; shutAll(); redraw(); paint(); toast('Order ' + n + ' is as it was'); },
    order: function (d) { open('order', d.no); }, cancelask: function (d) { open('cancelask', d.no); },
    cancelyes: function (d) {
      var o = findOrder(d.no); if (!o || !C.inTime(now(), o.d)) { shutAll(); redraw(); return toast('It is too late to cancel that one here. Email hello@ottolive.co.uk and we will do our best.', 6000); }
      S.orders = S.orders.filter(function (x) { return x.no !== d.no; }); if (S.edit === d.no) endEdit();
      var left = S.orders.concat(S.past); if (S.usual && same(S.usual, o.lines) && !left.some(function (x) { return same(x.lines, S.usual); })) S.usual = left[0] ? Object.assign({}, left[0].lines) : null; /* a cancelled order is not their usual */ shutAll(); draw(true); paint(); toast('Order ' + d.no + ' is cancelled');
    },
    editorder: function (d) {
      var o = findOrder(d.no); if (!C.inTime(now(), o.d)) { refresh('order', d.no); return toast('It is too late to change that one here.', 5000); }
      if (S.edit !== d.no) { if (!S.edit) S.stash = busyBag() ? S.bag : null; S.edit = o.no; S.bag = Object.assign(C.emptyBag(), { day: o.d, lines: Object.assign({}, o.lines), carrier: o.carrier, tote: o.tote, note: o.note || '' }); S.form.name = o.name; }
      stale = true; refresh('basket'); paint();
    },
    till: function () { if (!S.me) return open('join'); till = {}; freshStamp = 0; open('till'); },
    unpick: function () { S.use = ''; stale = true; refresh('till'); paint(); },
    jump: function (d) { var e = topSheet(), r = roll(e), s = $('#j-' + d.j, e); r.scrollTo({ top: r.scrollTop + s.getBoundingClientRect().top - r.getBoundingClientRect().top - lid(e) - 13, behavior: calm.matches ? 'auto' : 'smooth' }); },
    use: function (d) { S.use = S.use === d.n ? '' : d.n; paint(); },
    ring: function (d) {
      var p = +d.p, r = C.full(S.card.c) ? [] : C.ready(S.card.c); freshStamp = 0;
      if (p < 500) till = { msg: C.gbp(p) + ' is under £5, so no stamp this time.' };
      else if (S.card.last === tillDay()) till = { msg: 'You have had today’s stamp. One a day.' };
      else if (r.length && !picked() && (S.use !== 'save' || !C.nextPaid(S.card.c))) till = { ask: p };
      else return stamp(p, picked());
      refresh('till'); if (till.msg) say(till.msg);
    },
    take: function (d) { stamp(till.ask || 680, d.n); },
    nextday: function () { var s = tillDay(); do s = C.plus(s, 1); while (!C.hours(s)); S.day2 = s; till = {}; freshStamp = 0; refresh('till'); paint(); },
    flip: function () { flipped = !flipped; var l = $('#lc'); l.classList.toggle('f', flipped); [['.back', flipped], ['.front', !flipped]].forEach(function (x) { if (x[1]) $(x[0], l).setAttribute('aria-hidden', 'true'); else $(x[0], l).removeAttribute('aria-hidden'); }); $('[data-a=flip]', view).setAttribute('aria-pressed', flipped); l.closest('[data-live]')._h = undefined; },
    how: function () { open('how'); },
    join: function () { var e = topSheet(); if (e && (e._n === 'how' || e._n === 'signin')) refresh('join'); else open('join'); },
    signin: function () { var e = topSheet(); if (e && e._n === 'join') refresh('signin'); else open('signin'); },
    usesam: function () { $('#se').value = 'sam@example.com'; clean('se'); },
    dojoin: function () {
      var n = val('jn'), m = val('je'); if (!sureOf({ jn: [n, 'What should we call you?'], je: [okMail(m), 'Please check the email address'] })) return;
      if (acct(m) || m.toLowerCase() === 'sam@example.com') { var keep = pend; refresh('signin', m); pend = keep; return toast('You already have a card with that email. Sign in to open it.', 5000); }
      S.me = { name: n, email: m, no: String(1000 + Math.floor(Math.random() * 8999)), bday: '' }; S.card = C.newCard(); S.use = ''; S.day2 = ''; S.usual = S.orders[0] ? Object.assign({}, S.orders[0].lines) : null; welcome();
    },
    dosignin: function () {
      var m = val('se').toLowerCase(), a = acct(m) || (m === 'sam@example.com' ? fresh() : null), mine = S.orders;
      if (!sureOf({ se: [okMail(m), 'Please check the email address'] })) return; if (!a) return bad({ se: 'We can’t find that email. Check it, or set up your app.' });
      ACCT.forEach(function (k) { S[k] = a[k]; }); S.accts = S.accts.filter(function (x) { return x !== a; }); mine.forEach(function (o) { if (!findOrder(o.no)) S.orders.unshift(o); }); welcome('Welcome back, ' + S.me.name);
    },
    account: function () { if (S.me) open('account'); else open('join'); }, signoutask: function () { open('signoutask'); },
    signout: function () { var a = {}, old = S; if (S.edit) endEdit(); ACCT.forEach(function (k) { a[k] = old[k]; }); S = fresh(true); ['mode', 'avoid', 'bag', 'no', 'seen', 'rec', 'accts'].forEach(function (k) { S[k] = old[k]; }); S.accts = S.accts.concat([a]); gift = null; flipped = false; shutAll(); draw(true); paint(); toast('Signed out. Your stamps are safe.'); },
    saveme: function () {
      var n = val('an'), m = val('am'), b = val('ab'), bd = birthday(b); if (!sureOf({ an: [n, 'What should we call you?'], am: [okMail(m), 'Please check the email address'], ab: [!b || bd, 'Type it like 14 March, or leave it empty'] })) return;
      S.me.name = n; S.me.email = m; S.me.bday = bd; S.form.name = n; S.form.email = m; stale = true; refresh('account', undefined, true); paint(); toast('Saved');
    },
    missed: function () { open('missed'); },
    sendmissed: function () { var p = C.pence(val('ma')); if (sureOf({ ma: [p >= 500, isNaN(p) ? 'Type an amount, like 6.80' : 'Stamps are for £5 or more, so this visit would not have had one'] })) refresh('missed', 'sent'); },
    hold: function (d) { if (guestFirst('hold', d)) return; var n = now().iso; if (!dayoldOn()) return; if (S.hold[d.k] === n) delete S.hold[d.k]; else S.hold[d.k] = n; if (tab === 'today') stale = true; paint(); },
    info: function (d) { open('info', d.sec); }, terms: function () { open('terms'); }, hours: function () { open('hours'); }, recipe: function () { open('recipe'); },
    post: function (d) { var p = T.posts.filter(function (x) { return x.id === d.id; })[0]; if (S.read.indexOf(p.id) < 0) { S.read.push(p.id); stale = true; } open('post', d.id); paint(); },
    serves: function (d) { S.rec.n = +d.n; paint(); },
    timer: function (d) { if (S.rec.tm[d.id]) delete S.rec.tm[d.id]; else { S.rec.tm[d.id] = Date.now() + TIM[d.id][0] * 6e4; try { var X = window.AudioContext || window.webkitAudioContext; if (X && !sound_) sound_ = new X(); } catch (e) { } } paint(); },
    clip: function (d) { open('clip', +d.i); },
    clipgo: function (d) { var e = topSheet(); if (!e || e._n !== 'clip') return; var i = Math.max(0, +e._a + +d.d); if (e._stop) e._stop(); if (i >= T.clips.length) return shut(); refresh('clip', i); },
    clippause: function () { var v = $('#vid'), e = topSheet(); if (!v) return; if (v.paused) { v.play().catch(function () { }); face(e, false); } else { v.pause(); face(e, true); } },
    gift: function () { if (gift && gift.step > 2) gift = null; if (gift) gift.step = 1; open('gift'); },
    gamt: function (d) { gift.p = +d.p; gift.own = ''; var g = document.getElementById('go'); if (g) g.value = ''; clean('go'); paint(); }, gpic: function (d) { gift.pic = +d.i; paint(); },
    gnext: function () {
      var g = gift, p; g.to = val('gt'); g.email = val('gm'); g.from = val('gf'); g.msg = val('gx'); g.own = val('go'); if (g.own) { p = C.pence(g.own); g.p = isNaN(p) ? 0 : p; }
      paint(); if (!sureOf({ go: [g.p >= T.gift.min && g.p <= T.gift.max, g.p ? 'Between £5 and £750, please' : 'Type an amount, like 25'], gt: [g.to, 'Please type their name'], gm: [okMail(g.email), 'Please check the email address'], gf: [g.from, 'Please type your name'] })) return;
      g.step = 2; refresh('gift'); topSheet()._deep = 1; pushH();
    },
    gback: function () { gift.step = 1; refresh('gift'); if (topSheet()._deep) { topSheet()._deep = 0; backH(1); } }, gpay: function () { gift.step = 3; refresh('gift'); }, gdone: function () { shut(); },
    mode: function (d) {
      S.mode = d.m; S.bag.shut = null; told = ''; var l = C.orderDays(now()), t = '';
      if (S.bag.day && l.indexOf(S.bag.day) < 0) { if (busyBag() && !S.edit) { C.setDay(S.bag, l[0]); t = 'Your basket is now for ' + C.fmt(l[0], 'long'); } else if (!S.edit) S.bag.day = null; }
      places.counter = 0; scrolls = {}; view.scrollTop = 0; draw(); stack.slice(0, -1).forEach(function (e) { e._old = true; }); if (tryEl.offsetParent !== null && stack.length) shutAll(); paint(); if (t) toast(t);
    },
    who: function (d) { var m = S.mode; S = fresh(d.w === 'new'); S.mode = m; restart(); if (d.w === 'new') open('join'); },
    reset: function () { S = fresh(); scrolls = {}; places = {}; restart(true); toast('Back to the start'); }
  };
  function restart(home) { gift = null; till = {}; pend = null; waitSet = null; find = ''; finding = false; flipped = false; freshStamp = 0; told = ''; stale = false; if (home || tryEl.offsetParent !== null) shutAll(); if (home) tab = 'today'; view.scrollTop = 0; scrolls = {}; draw(home); if (tryEl.offsetParent !== null) drawTry(); paint(); }

  /* ---------- listening ---------- */
  /* a shaky second tap in the same place, just after the screen changed, is ignored; steppers can be tapped as fast as you like */
  var hitAt = { t: 0, x: 0, y: 0, add: false }, FAST = { more: 1, less: 1, tote: 1, clipgo: 1 };
  function hit(e) {
    if (e.detail && topSheet() && topSheet()._n === 'done' && Date.now() - topSheet()._t < 900) { e.preventDefault(); return; } /* a slow second tap on Place order must not close the page unread, or open the calendar */
    var b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    var a = b.dataset.a, f = A[a], near = e.detail && e.timeStamp - hitAt.t < 400 && Math.abs(e.clientX - hitAt.x) < 34 && Math.abs(e.clientY - hitAt.y) < 34; if (!f) return;
    e.preventDefault(); if (near && (!FAST[a] || hitAt.add)) return;
    if (e.detail) hitAt = { t: e.timeStamp, x: e.clientX, y: e.clientY, add: b.classList.contains('add') };
    f(Object.assign({}, b.dataset));
    if (stale && !stack.length) redraw();
  }
  /* a row you open on a sheet comes fully into view */
  app.addEventListener('click', function (e) { var s = e.target.closest('summary'), el = topSheet(); if (!s || !el || !el.contains(s)) return; setTimeout(function () { var d = s.parentNode, r = roll(el); if (!d.open) return; var a = d.getBoundingClientRect(), v = r.getBoundingClientRect(), by = Math.min(a.bottom - v.bottom + 13, a.top - v.top - 68); if (by > 0) r.scrollBy({ top: by, behavior: calm.matches ? 'auto' : 'smooth' }); }, 30); });
  app.addEventListener('click', hit); tryEl.addEventListener('click', hit);
  var SEND = { payform: 'topay', joinform: 'dojoin', signform: 'dosignin', gform: 'gnext', msform: 'sendmissed', acform: 'saveme' };
  app.addEventListener('submit', function (e) { e.preventDefault(); });
  app.addEventListener('keydown', function (e) { var t = e.target; if (e.key === 'Enter' && !e.isComposing && t.tagName === 'INPUT' && t.type !== 'checkbox') { e.preventDefault(); if (t.form && SEND[t.form.id]) A[SEND[t.form.id]]({}); else t.blur(); } });
  app.addEventListener('input', function (e) {
    var t = e.target, id = t.id, m = document.getElementById(id + '-e'), g = { gt: 'to', gf: 'from', gx: 'msg', go: 'own' }[id]; if (t.getAttribute('aria-invalid')) clean(id);
    if (m && t.maxLength > 0 && id !== 'gx') { var full = t.value.length >= t.maxLength; m.className = full ? 'err fit' : 'err'; m.textContent = full ? 'That is all that fits' : ''; }
    if (id === 'find') { find = t.value; paint(); current(); clearTimeout(toastT); say($$('.tl', view).length ? plural($$('.tl', view).length, 'bake') + ' found' : 'Nothing found'); }
    if (gift && g) { gift[g] = t.value; if (id === 'go') { var p = C.pence(t.value); gift.p = t.value ? p || 0 : 2000; } paint(); }
    if (id === 'note') S.bag.note = t.value; if (id === 'name' || id === 'mob' || id === 'email') S.form[id] = t.value; if (id === 'note' || id in S.form) save();
  });
  /* writing a gift card: once the card has scrolled away, a small one stays in view above the box you are typing in */
  app.addEventListener('focusin', function (e) {
    var t = e.target, b = t.closest('.gift .body'); if (!b || !t.classList.contains('inp')) return;
    setTimeout(function () { var y = b.getBoundingClientRect().top, gone = b.clientHeight > 330 && $('.gcw', b).getBoundingClientRect().bottom < y + 55, r = t.getBoundingClientRect().top; b.classList.toggle('typing', gone); if (gone && r < y + 186) b.scrollBy({ top: r - y - 186 }); }, 60);
  });
  app.addEventListener('change', function (e) { var t = e.target, k = t.dataset.c; if (k) { var l = S.rec[k], i = +t.dataset.i; if ((l.indexOf(i) >= 0) !== t.checked) toggle(l, i); save(); } });
  document.addEventListener('keydown', function (e) {
    var el = topSheet(), r = e.target.closest && e.target.closest('[role=radiogroup]');
    if (e.key === 'Escape' && el) { e.preventDefault(); A.close(); return; }
    if (e.key === 'Tab' && el) {
      var l = $$('a[href],button:not([disabled]):not([tabindex="-1"]),input,select,textarea,summary', el).filter(function (x) { return x.offsetParent !== null; }), a = document.activeElement; if (!l.length) return;
      if (e.shiftKey && (a === l[0] || !el.contains(a) || a.tabIndex < 0)) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && (a === l[l.length - 1] || !el.contains(a))) { e.preventDefault(); l[0].focus(); }
    }
    if (r && /^Arrow/.test(e.key)) {
      var o = $$('[role=radio]', r), i = o.indexOf(e.target), n = o[(i + (/Right|Down/.test(e.key) ? 1 : -1) + o.length) % o.length];
      if (i >= 0 && n) { e.preventDefault(); var key = n.dataset.f; n.focus(); n.click(); setTimeout(function () { var w = key && $('[data-f="' + key + '"]'); if (w) w.focus(); }, 0); }
    }
    if (e.target.id === 'counter' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); var c = e.target, w = c.children[1] ? c.children[1].offsetLeft - c.children[0].offsetLeft : 200; c.scrollTo({ left: (Math.round(c.scrollLeft / w) + (e.key === 'ArrowRight' ? 1 : -1)) * w, behavior: calm.matches ? 'auto' : 'smooth' }); }
  });
  /* rows that slide sideways can be dragged with a mouse */
  var pull = null;
  app.addEventListener('pointerdown', function (e) { var r = e.pointerType === 'mouse' && !e.button && e.target.closest('.row-x'); pull = r && r.scrollWidth > r.clientWidth ? { r: r, x: e.clientX, s: r.scrollLeft, on: false } : null; });
  window.addEventListener('pointermove', function (e) { if (!pull) return; var d = e.clientX - pull.x; if (!pull.on && Math.abs(d) < 6) return; if (!pull.on) { pull.on = true; pull.r.classList.add('drag'); } pull.r.scrollLeft = pull.s - d; });
  window.addEventListener('pointerup', function () { if (pull && pull.on) { var r = pull.r; setTimeout(function () { r.classList.remove('drag'); }, 0); } pull = pull && pull.on ? { done: true } : null; });
  app.addEventListener('click', function (e) { if (pull && pull.done) { e.stopPropagation(); e.preventDefault(); } pull = null; }, true);
  app.addEventListener('dragstart', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });
  /* a picture or clip that will not load is hidden, never a broken mark */
  app.addEventListener('error', function (e) { var t = e.target; if (t.tagName === 'IMG') t.classList.add('gone'); if (t.tagName === 'VIDEO') t.remove(); }, true);

  /* ---------- time passing ---------- */
  var was = '';
  function minute() {
    var n = now(), k = n.iso + C.phase(n) + C.part(n), r = late(checkDay()), e = topSheet();
    if (r && e && e._n === 'basket') { keepForm(); refresh('basket'); } if (r) paint();
    if (was && was !== k) { if (stack.length) stale = true; else redraw(); } was = k;
  }
  function start(kept) {
    try { load(kept); gift = S.gift; if (gift) gift.step = 1; var t = location.hash.slice(1); if (SCREEN[t]) tab = t; draw(); if (wide.matches) drawTry(); } catch (e) { S = fresh(); draw(); }
    wide.addEventListener('change', function () { drawTry(); });
    try { history.replaceState({ d: 0, t: tab }, ''); } catch (e) { noHist = true; }
    window.addEventListener('hashchange', function () { var t = location.hash.slice(1); if (SCREEN[t] && t !== tab) { shutAll(); show(t); } });
    window.addEventListener('storage', function (e) { if (e.key !== KEY || !e.newValue) return; load(); hush = true; try { if (stack.length) { stale = true; paint(); } else redraw(); } finally { hush = false; } }); /* another window changed something: show it, and do not write back */
    document.addEventListener('visibilitychange', function () { if (!document.hidden) minute(); });
    window.addEventListener('pageshow', function () { minute(); });
    setInterval(tick, 500); setInterval(minute, 15000);
    if (window.claude && window.claude.hot && window.claude.hot.snapshot) try { window.claude.hot.snapshot(function () { return S; }); } catch (e) { }
    document.documentElement.classList.add('ready');
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
  window.APP = { state: function () { return S; }, go: go, open: open, act: A, minute: minute };
})();
