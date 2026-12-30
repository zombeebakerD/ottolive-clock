/* Small tools every page uses: icons, photos, pop-ups, messages, and redrawing one part of a page. */
var VIEWS = {}, PART = {}, ACT = {};
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function money(p) { return '£' + (p / 100).toFixed(2); }
function pounds(p) { return '£' + p / 100; }
function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }
function list(a, or) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (or ? ' or ' : ' and ') + a[a.length - 1]; }

var ICONS = {
  home: 'M4 11.2 12 4.6l8 6.6V19a1 1 0 0 1-1 1h-4.6v-5.6H9.6V20H5a1 1 0 0 1-1-1z', bag: 'M5.6 8.5h12.8l1.1 11.5h-15zM8.8 8.5V7.3a3.2 3.2 0 0 1 6.4 0v1.2',
  tag: 'M12.6 4.5h6.3a.6.6 0 0 1 .6.6v6.3a2 2 0 0 1-.6 1.4l-6.5 6.5a1.7 1.7 0 0 1-2.4 0L4.7 14a1.7 1.7 0 0 1 0-2.4l6.5-6.5a2 2 0 0 1 1.4-.6zM15.7 8.3h.01', book: 'M12 7c-1.8-1.4-4.3-2-8-2v13c3.7 0 6.2.6 8 2 1.8-1.4 4.3-2 8-2V5c-3.7 0-6.2.6-8 2zM12 7v13',
  back: 'M14.5 5.5 8 12l6.5 6.5', next: 'M9.5 5.5 16 12l-6.5 6.5', down: 'M5.5 9 12 15.5 18.5 9', x: 'M6 6l12 12M18 6 6 18', plus: 'M12 5.5v13M5.5 12h13', minus: 'M5.5 12h13', check: 'M5.5 12.5 10 17l8.5-9.5',
  heart: 'M12 19.5S4.5 15 4.5 9.6A4.1 4.1 0 0 1 12 7.3a4.1 4.1 0 0 1 7.5 2.3c0 5.4-7.5 9.9-7.5 9.9z', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 7.6V12l3 2', play: 'M8.5 5.5v13l10-6.5z', pause: 'M8.5 6v12M15.5 6v12',
  user: 'M12 5a3.4 3.4 0 1 0 0 6.8A3.4 3.4 0 0 0 12 5zM5.5 19.5c.6-3.6 3.2-5.3 6.5-5.3s5.9 1.7 6.5 5.3', keep: 'M7 4.5h10V20l-5-3.8L7 20z', filter: 'M4 8h9M18 8h2M4 16h2M11 16h9M15.5 5.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM8.5 13.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z',
  info: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 11v5M12 8h.01', out: 'M8 16 16.5 7.5M9.5 7.5h7v7', gift: 'M4.5 10h15v3.2h-15zM6 13.2V20h12v-6.8M12 10v10M12 10S7.5 10 7.5 7.3C7.5 4.8 11.3 5 12 10zM12 10s4.5 0 4.5-2.7C16.5 4.8 12.7 5 12 10z', pen: 'M5 19l.9-3.7L15.7 5.5l2.8 2.8L8.7 18.1z',
  pin: 'M12 20.5s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0c0 4.9 6.5 10.5 6.5 10.5zM12 7.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z', again: 'M5 11.5a7 7 0 0 1 12.3-4L19 9.3M19 5v4.3h-4.3M19 12.5a7 7 0 0 1-12.3 4L5 14.7M5 19v-4.3h4.3'
};
function ic(n, c) { return '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[n] + '"/></svg>'; }
function O(c) { return '<svg class="o ' + (c || '') + '" viewBox="1716.15 0 849.54 821.21" aria-hidden="true"><use href="#o"/></svg>'; }

/* photos: small ones for lists, bigger ones for the bake pages. alt is empty when the name is written beside it. No photo: the O mark (dark for the tote bag, until there is a real photo of it). */
function pic(id, big, alt) { if (!id || id === 'tote') return '<span class="nopic' + (id ? ' seal' : '') + '">' + O() + '</span>'; var n = big ? 640 : 360; return '<img src="img/' + (big ? 'p' : 't') + '/' + id + '.webp" width="' + n + '" height="' + n + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async">'; }
/* the sunlit photos for the biggest boxes, where the plain product photo of the same bake would look flat */
var BIG = { painraisin: ['img/l/cinnamon-swirls.webp', '50% 64%'], croissant: ['clips/now-open.webp', '50% 50%'], seeded: ['clips/now-baking.webp', '50% 50%'] };
function bigPic(id) { var b = BIG[id]; return b ? '<img src="' + b[0] + '" alt="" style="object-position:' + b[1] + '" loading="lazy" decoding="async">' : pic(id, true); }
/* a silent clip with its still picture. It only plays while it is on screen (see watchClips). */
function clip(id, alt, wait) { return '<video data-clip muted loop playsinline preload="' + (wait ? 'none' : 'auto') + '" poster="clips/' + id + '.webp" src="clips/' + id + '.mp4" aria-label="' + esc(alt) + '"></video>'; }
function buzz(ms) { var u = navigator.userActivation; try { if (!u || u.hasBeenActive) navigator.vibrate(ms); } catch (e) { /* no buzz on this phone */ } }
function calm() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !!(navigator.connection && navigator.connection.saveData); }

function part(name, arg) { return '<div data-part="' + name + '" data-arg="' + esc(arg == null ? '' : arg) + '">' + PART[name](arg == null ? '' : String(arg)) + '</div>'; }

/* remember which button had focus so redrawing never throws a keyboard or screen-reader user back to the top */
function focusKey(a) {
  if (!a || !a.dataset) return '';
  if (a.id) return '#' + CSS.escape(a.id);
  if (!a.dataset.act) return a.getAttribute('href') ? a.tagName + '[href="' + a.getAttribute('href') + '"]' : '';
  return ['act', 'id', 'v'].filter(function (k) { return a.dataset[k] != null; }).map(function (k) { return '[data-' + k + '="' + CSS.escape(a.dataset[k]) + '"]'; }).join('');
}
function topDialog() { var d = $$('dialog[open]:not(.bye)'); return d[d.length - 1] || null; }
function lost() { var a = document.activeElement; return !a || a === document.body || a === document.documentElement; }
function focusOn(el) { if (!el) return; if (!el.matches('button,a[href],input,select,textarea,summary')) el.tabIndex = -1; el.focus({ preventScroll: true }); }
function refresh() {
  var names = [].slice.call(arguments), key = focusKey(document.activeElement), home = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-part]');
  $$('[data-part]').forEach(function (el) {
    if (names.indexOf(el.dataset.part) < 0 || !document.contains(el)) return;
    var slid = $$('.chips,.reel', el).map(function (x) { return x.scrollLeft; });
    el.innerHTML = PART[el.dataset.part](el.dataset.arg);
    $$('.chips,.reel', el).forEach(function (x, i) { x.scrollLeft = slid[i] || 0; });
  });
  if (key && lost()) {
    var to = $(key, topDialog() || document);
    if (to && to.disabled) to = $('button:not([disabled])', to.parentNode); // a minus that has just reached its lowest: go to the plus beside it
    focusOn(to || (home && document.contains(home) ? home : null));
  }
  watchClips();
}

/* ---- pop-ups. They are real <dialog>s, so focus stays inside and Esc closes them.
   Each one also adds a step to the phone's Back history, so Back closes the pop-up and nothing else. ---- */
var steps = [], waiting = null;
function addStep(d) {
  if (waiting) { waiting.push(function () { if (!d.gone) addStep(d); }); return; }
  try { history.pushState({ d: depth, pop: steps.length + 1 }, ''); steps.push(d); d.step = steps.length; } catch (e) { /* not allowed here: the X and Esc still close it */ }
}
/* take our own steps off again, and only then carry on */
function stepBack(n, then) {
  if (waiting) { waiting.push(function () { stepBack(n, then); }); return; }
  var mine = waiting = [then];
  setTimeout(function () { if (waiting === mine) stepped(); }, 500);
  try { history.go(-n); } catch (e) { stepped(); }
}
function stepped() { var l = waiting || []; waiting = null; l.forEach(function (f) { if (f) f(); }); }
addEventListener('popstate', function () {
  if (waiting) return stepped();
  var over = ((history.state && history.state.pop) || 0) - steps.length; if (over > 0) return stepBack(over); // Forward, into a pop-up that has gone: step off it again
  steps.splice((history.state && history.state.pop) || 0).reverse().forEach(function (d) { d.step = 0; shut(d); });
});

function open(cls, label, html, onclose, first) {
  var d = document.createElement('dialog'), from = focusKey(document.activeElement);
  d.className = cls; d.setAttribute('aria-label', label); d.innerHTML = html; d.from = from; d.done = onclose;
  document.body.appendChild(d);
  d.addEventListener('cancel', function (e) { e.preventDefault(); shut(d); });
  d.addEventListener('close', function () { finish(d); });
  d.addEventListener('mousedown', function (e) { d.outside = e.target === d && !inside(d, e); });
  d.addEventListener('click', function (e) { if (d.outside && e.target === d) shut(d); d.outside = false; });
  d.showModal();
  focusOn($('[autofocus]', d) || $('h2', d));
  d.addEventListener('keydown', function (e) { if (e.key === 'Tab') goRound(d, e); });
  if (!first) addStep(d);
  grab(d); watchClips();
  return d;
}
/* Tab goes round and round inside a pop-up. Left alone, the browser steps out after the last button before it comes back to the first. */
function goRound(d, e) {
  var l = $$('button,a[href],input,select,textarea,summary,[tabindex="0"]', d).filter(function (x) { return !x.disabled && x.tabIndex >= 0 && (x.checkVisibility ? x.checkVisibility({ visibilityProperty: true }) : x.getClientRects().length); });
  var a = document.activeElement, first = l[0], last = l[l.length - 1], next; if (!l.length) return e.preventDefault();
  if (l.indexOf(a) < 0) { // on the title, or on nothing: forward is the next thing after it, back is the last
    next = a && a !== d && d.contains(a) ? l.filter(function (x) { return a.compareDocumentPosition(x) & 4; })[0] : first;
    e.preventDefault(); (e.shiftKey ? last : next || first).focus();
  } else if (a === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
}
function inside(d, e) { var r = d.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }
function shut(d, then) {
  d = d || topDialog(); if (!d || d.classList.contains('bye')) { if (then) then(); return; }
  d.then = then; d.classList.add('bye');
  setTimeout(function () { if (d.open) d.close(); }, calm() ? 0 : 170);
}
function finish(d) {
  if (d.gone) return; d.gone = true; var had = $('.strip', d); if (had) told = ''; d.remove();
  var then = d.then, i = steps.indexOf(d), own = i >= 0 && history.state && history.state.pop === d.step;
  if (i >= 0) steps.splice(i, 1);
  if (d.done) d.done();
  if (had) strips();
  var after = function () {
    if (then) then();
    if (lost()) { var host = topDialog(); focusOn((d.from && $(d.from, host || document)) || $('h1,h2', host || $('#main'))); }
    tick();
  };
  if (own) stepBack(1, after); else after();
}
/* close every pop-up at once. Returns how many steps they had added. */
function dropAll() {
  var n = steps.length; steps.forEach(function (d) { d.step = 0; }); steps = [];
  $$('dialog[open]').reverse().forEach(function (d) { d.then = null; d.from = ''; d.close(); });
  return n;
}
function leave(then) { var n = dropAll(); if (n) stepBack(n, then); else then(); }
function sheet(title, html, bar, cls) {
  return open('sheet ' + (cls || ''), title, '<div class="grab"></div><div class="htop"><h2>' + esc(title) + '</h2>' + xbtn() + '</div><div class="body">' + html + '</div>' + (bar ? '<div class="bar">' + bar + '</div>' : ''));
}
function xbtn(label) { return '<button type="button" class="x" data-act="shut" aria-label="' + (label || 'Close') + '"><i>' + ic('x') + '</i></button>'; }
ACT.shut = function () { shut(); };
/* pull a sheet down by its handle to close it */
function grab(d) {
  var g = $('.grab', d), y0; if (!g) return;
  g.onpointerdown = function (e) { y0 = e.clientY; g.setPointerCapture(e.pointerId); };
  g.onpointermove = function (e) { if (y0 != null) d.style.transform = 'translateY(' + Math.max(0, e.clientY - y0) + 'px)'; };
  g.onpointerup = g.onpointercancel = function (e) { var dy = e.clientY - y0; y0 = null; d.style.transform = ''; if (dy > 80) shut(d); };
}

/* What just happened, for screen readers only. The page itself always shows it as well, right where you tapped, so nothing ever floats over a button. */
var sayTimer;
function say(text) {
  var el = $('#say'), host = topDialog() || document.body;
  if (el.parentNode !== host) host.appendChild(el);
  el.innerHTML = '<p>' + esc(text) + '</p>';
  clearTimeout(sayTimer); sayTimer = setTimeout(function () { el.innerHTML = ''; }, 4200);
}
document.addEventListener('close', function (e) { if (e.target.contains && e.target.contains($('#say'))) document.body.appendChild($('#say')); }, true);

/* A line to see wherever you are: a kitchen timer going off, or a stamp that went on after the card was closed. It has a place of its own under the
   header, or under a pop-up's title, and moves everything below it down, so it never covers anything either. It stays until you close it or change page.
   While a walk is on and its map is shut, the same place says how far round you are. While the test version is pretending it is another time of day, it says that. */
var told = '';
function strip(text) { told = text || ''; strips(); if (told) say(told); }
function strips() {
  var d = topDialog(), under = told && d && $('.htop', d), top = $('#top'), el = $('.strip'), tall = 0, root = document.documentElement, w = state && state.walk && !$('.walk');
  root.style.overflowAnchor = 'none'; requestAnimationFrame(function () { requestAnimationFrame(function () { root.style.overflowAnchor = ''; }); }); // let the page move down, instead of the browser holding it still under the line
  if (el) el.parentNode.removeChild(el);
  if (told || w || state && state.time) {
    el = document.createElement('div'); el.className = 'strip' + (told ? '' : w ? ' on' : ' time');
    el.innerHTML = told ? '<p>' + esc(told) + '</p><button type="button" class="x" data-act="unstrip" aria-label="Close this message"><i>' + ic('x') + '</i></button>' :
      w ? '<p>' + walkLine() + '</p><button type="button" class="link" data-act="walkmap">See the map</button>' :
      '<p>' + pretending() + '</p><button type="button" class="link" data-act="time" data-id="">Back to now</button>';
    if (under) under.parentNode.insertBefore(el, under.nextSibling); else { top.appendChild(el); tall = el.offsetHeight; }
  }
  root.style.setProperty('--strip', tall + 'px'); // what sticks under the header has to know
  over();
}
/* a mistake is shown under the box it is about. No words: it has been put right. */
function wrong(i, text) {
  var m = $('.err', i.closest('.field')); m.textContent = text || '';
  if (text) { i.setAttribute('aria-invalid', 'true'); i.focus(); } else i.removeAttribute('aria-invalid');
}
document.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') && e.target.closest('.field') && $('.err', e.target.closest('.field'))) wrong(e.target); });
ACT.unstrip = function () { var d = topDialog(); strip(''); if (lost()) focusOn($('h1,h2', d || $('#main'))); };

/* clips play only while they can be seen, and never for people who asked their phone for less motion */
var clipEye = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting && !v.dataset.held && !calm()) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!e.isIntersecting || !v.dataset.asked) v.pause(); }); }, { threshold: .25 }) : null;
function watchClips() { if (clipEye) $$('video[data-clip]').forEach(function (v) { if (!v.seen) { v.seen = true; clipEye.observe(v); } }); }
function holdBtn() { return '<button type="button" class="stop" data-act="hold" aria-label="' + (calm() ? 'Play' : 'Pause') + ' the clip"><i>' + ic(calm() ? 'play' : 'pause') + '</i></button>'; }
ACT.hold = function (b) {
  var v = $('video', b.parentNode); if (!v.paused) { v.dataset.held = 1; delete v.dataset.asked; v.pause(); } else { delete v.dataset.held; v.dataset.asked = 1; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
};
/* the button always says what the clip is really doing */
['play', 'pause'].forEach(function (n) { document.addEventListener(n, function (e) { var b = e.target.parentNode && $('[data-act=hold]', e.target.parentNode); if (b) { b.setAttribute('aria-label', (n === 'play' ? 'Pause' : 'Play') + ' the clip'); b.innerHTML = '<i>' + ic(n === 'play' ? 'pause' : 'play') + '</i>'; } }, true); });
/* a photo that can't load (no signal) becomes a plain soft square, never a broken picture sign */
document.addEventListener('error', function (e) { var i = e.target; if (i.tagName !== 'IMG' || i.dataset.gone) return; i.dataset.gone = 1; i.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; }, true);

/* moving a choice with the arrow keys, for every group of "pick one" buttons */
document.addEventListener('keydown', function (e) {
  var g = e.target.closest && e.target.closest('[role=radiogroup]'), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!g || !step || e.target.getAttribute('role') !== 'radio') return;
  var all = $$('[role=radio]', g), i = (all.indexOf(e.target) + step + all.length) % all.length;
  e.preventDefault(); all[i].focus(); all[i].click();
});
function radio(on, first) { return ' role="radio" aria-checked="' + !!on + '" tabindex="' + (on || first ? 0 : -1) + '"'; } // first: nothing is chosen yet, so Tab still finds the group
function dateLong(iso) { return SHOP.long(iso).replace(/^\w+ /, ''); }
/* allergens are in capitals inside the ingredient lists: make them bold as well */
function ingredients(t) { return esc(t).replace(/\b[A-Z]{3,}(?:[ -][A-Z]{3,})*\b/g, '<b>$&</b>'); }
