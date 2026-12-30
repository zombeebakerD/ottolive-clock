/* Starts the app: which page to show, the top and bottom bars, and one listener for every button. */
var ROUTES = { home: ['home'], order: ['order'], offers: ['offers'], bakery: ['bakery'], gifts: ['gifts'], allergens: ['allergens'], stamps: ['stamps'], you: ['you'], 'what-people-want': ['what-people-want'], 'bakers-desk': ['bakers-desk'], walks: ['walks'], about: ['about'],
  club: ['bakery'], '5k': ['walks'], // old addresses
  /* these open a page at one part of it */
  flour: ['allergens', 'flourlaw'], posts: ['bakery', 'at-posts'], ask: ['bakery', 'at-ask'], recipes: ['bakery', 'at-recipe'], vote: ['bakery', 'at-vote'], messages: ['you', 'at-msgs'] };
var PARENT = { post: 'bakery', recipe: 'bakery', 'bakers-desk': 'about', 'what-people-want': 'about', walks: 'offers' };
var now = '', depth = 0, places = {}, drawnAs = '';

function where() {
  var h = location.hash.slice(1) || 'home', m = h.match(/^(post|recipe)-(.+)$/), r = Object.prototype.hasOwnProperty.call(ROUTES, h) ? ROUTES[h] : null;
  return m ? { v: m[1], id: m[2], at: '' } : { v: r ? r[0] : 'missing', id: '', at: r && r[1] || '' };
}
function backLink(onPhoto) { return '<a class="back' + (onPhoto ? ' on' : '') + '" href="#' + (PARENT[where().v] || 'home') + '" data-act="back">' + ic('back') + 'Back</a>'; }
/* depth = how many pages of this app are behind this one. With none, Back goes to the page above instead of out of the app. */
ACT.back = function (b, e) { if (depth > 0) { e.preventDefault(); history.back(); } };
function go(h) { if (h === (location.hash.slice(1) || 'home')) land(where().at, true); else location.hash = h; }

/* on a computer, the photos beside the app go with the page. A third one shows on the widest screens. */
var BESIDE = { home: 'img/l/croissant-plate img/l/cinnamon-swirls img/l/almond-tarts', order: 'img/l/kouign-amann img/l/almond-tarts img/l/croissant-plate', offers: 'clips/sourdough img/l/croissant-plate img/l/kouign-amann', bakery: 'clips/folding clips/glazing clips/kouign', recipe: 'img/l/cinnamon-swirls img/l/kouign-amann clips/glazing', post: 'clips/glazing clips/folding clips/sourdough', gifts: 'img/l/almond-tarts img/l/croissant-plate img/l/cinnamon-swirls', stamps: 'clips/welcome clips/sourdough img/l/croissant-plate', allergens: 'clips/sourdough clips/folding clips/welcome', 'what-people-want': 'clips/kouign clips/welcome img/l/almond-tarts', 'bakers-desk': 'clips/folding clips/glazing clips/sourdough', walks: 'clips/sourdough img/l/croissant-plate img/l/cinnamon-swirls', about: 'clips/folding clips/sourdough clips/glazing' };
function beside(v) {
  var s = $('.side'), want = BESIDE[v] || BESIDE.home; if (!matchMedia('(min-width: 960px)').matches || (s.dataset.now || BESIDE.home) === want) return;
  s.dataset.now = want; var w = document.createElement('div'); w.className = 'wall';
  w.innerHTML = want.split(' ').slice(0, innerWidth >= 1500 ? 3 : 2).map(function (x) { return '<img src="' + x + '.webp" alt="">'; }).join('');
  Promise.all($$('img', w).map(function (i) { return i.decode().catch(function () { /* shown when it comes */ }); })).then(function () {
    if (s.dataset.now !== want) return; var old = $$('.wall', s); s.insertBefore(w, $('.t', s)); setTimeout(function () { old.forEach(function (x) { x.remove(); }); }, calm() ? 0 : 600);
  });
}
function draw(still) {
  var r = where(); beside(r.v);
  $('#main').innerHTML = '<div class="view' + (still ? ' still' : '') + '">' + VIEWS[r.v](r.id, r.at) + '</div>';
  drawnAs = dayKey(); bars(); strips(); watchClips();
}
/* the same page again, without losing your place on it */
function redraw() {
  var y = scrollY, key = focusKey(document.activeElement); draw(true); scrollTo(0, y);
  if (lost() && !topDialog()) focusOn((key && $(key)) || $('#main h1'));
}
function land(id, slow) {
  var el = id && $('#' + id), y = el ? el.getBoundingClientRect().top + scrollY - $('#top').offsetHeight - 13 : 0;
  scrollTo({ top: Math.max(0, y), behavior: slow && !calm() ? 'smooth' : 'auto' });
}
function route() {
  var key = location.hash || '#home', st = history.state, old = !!(st && st.d != null); if (now) places[now] = scrollY;
  depth = old ? st.d : depth + 1; now = key;
  if (!old) try { history.replaceState({ d: depth }, ''); } catch (e) { /* fine without */ }
  dropAll(); told = ''; draw();
  var spot = !old && where().at && $('#' + where().at);
  if (old) scrollTo(0, places[key] || 0); else land(where().at);
  focusOn((spot && $('h2,h3', spot)) || $('#main h1'));
  if (!state.seen) welcome();
}

/* the page was left open and the day or the opening hours have moved on: draw it again */
function dayKey() { var c = clock(), t = SHOP.now(c); return [t.iso, SHOP.status(c).phase, t.min >= NOON, t.min >= 1050, SHOP.collectDays(1, c)[0]].join(); }
function tick() {
  if (!state) return; if (catchUp()) return caughtUp(); if (dayKey() === drawnAs) return;
  var a = document.activeElement; if (topDialog() || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return; // not in the middle of something
  redraw();
}
/* something changed in the app's other tab: show it here as well */
function caughtUp() {
  if (till.due && !state.due) till = tillFresh(); // the question was answered over there
  if (state.seen && $('.welcome')) dropWelcome();
  if (me() && $('.setup #j-name')) shut($('.setup')); // the card was set up over there, while this one still asks for a name
  if ((me() ? me().no.replace(/\D/g, '') : '') !== LIVE.no) liveTill();
  bars(); if (!topDialog()) return redraw();
  var names = {}; $$('[data-part]').forEach(function (el) { if (!el.contains(document.activeElement) || !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) names[el.dataset.part] = 1; }); refresh.apply(null, Object.keys(names));
}
addEventListener('storage', function (e) { if (state && (!e.key || e.key === KEY)) tick(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) { tick(); freshCode(); } });
addEventListener('pageshow', function () { tick(); }); addEventListener('focus', function () { tick(); });

/* ---------- bars ---------- */
var TABS = [['home', 'Home', 'home'], ['order', 'Order', 'bag'], ['', 'Card', ''], ['offers', 'Offers', 'tag'], ['bakery', 'Bakery', 'book']];
function bars() {
  var v = where().v, on = { post: 'bakery', recipe: 'bakery', walks: 'offers', gifts: '', stamps: '', allergens: '', you: '' }[v]; if (on == null) on = v;
  $('#nav').innerHTML = TABS.map(function (t) {
    return t[0] ? '<a href="#' + t[0] + '"' + (on === t[0] ? ' aria-current="page"' : '') + '>' + ic(t[2]) + (t[0] === 'bakery' && unread() ? '<i class="dot"></i>' : '') + (t[0] === 'order' ? '<i data-part="count" data-arg="">' + PART.count() + '</i>' : '') + '<span>' + t[1] + '</span></a>' : '<button type="button" class="big" data-act="till"><span class="disc">' + O() + '</span><span>' + t[1] + '</span></button>'; }).join('');
  $('#me').innerHTML = me() ? esc(Array.from(me().name)[0].toUpperCase()) : ic('user'); $('#me').setAttribute('aria-label', me() ? 'Your page, ' + me().name : 'Your page');
  over();
}
PART.count = function () { var n = state.basket.length || state.tote ? basketCount() : 0; return n ? '<b class="num" aria-hidden="true">' + n + '</b><span class="vh">' + plural(n, 'item') + ' in your basket, </span>' : ''; };
function over() { var home = where().v === 'home', t = $('#top'); t.classList.toggle('over', home && scrollY < 190 && !$('.strip', t)); t.classList.toggle('stuck', scrollY > 8); }
addEventListener('scroll', over, { passive: true });

/* ---------- one listener for every button, link and form ---------- */
/* a second quick tap on the same spot is a slip, not a choice. Pluses, minuses and "next" are meant to be tapped quickly.
   So is Start my card: after "We need a name", Enter or a tap must send it again at once. A quick tap on Next just after it is still a slip. */
var REPEAT = { add: 1, qty: 1, pickq: 1, tote: 1, deskq: 1, cookgo: 1, storygo: 1, start: 1 }, tap = { at: -1e4 };
function slip(b, e) {
  var act = b.dataset.act || '', key = (act || b.getAttribute('href')) + '|' + (b.dataset.id || '') + '|' + (b.dataset.v || ''), t = performance.now();
  var near = e.detail > 0 && Math.abs(e.clientX - tap.x) < 34 && Math.abs(e.clientY - tap.y) < 34;
  if (t - tap.at < 450 && (key === tap.key || near) && !(REPEAT[act] && REPEAT[tap.act])) return true;
  tap = { at: t, key: key, act: act, x: e.clientX, y: e.clientY }; return false;
}
document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target : null, b = t && t.closest('[data-act]'), a = t && t.closest('a[href^="#"]');
  if (!b && !a) return;
  if (b && b.disabled) return;
  if (slip(b || a, e)) { e.preventDefault(); return; }
  if (b && ACT[b.dataset.act]) { ACT[b.dataset.act](b, e); if (e.defaultPrevented) return; }
  if (!a) return;
  var h = a.getAttribute('href').slice(1);
  if (a.classList.contains('skip')) { e.preventDefault(); var top = $('#main h1'); focusOn(top || $('#main')); if (top) top.scrollIntoView({ block: 'center' }); }
  else if (a.closest('dialog')) { e.preventDefault(); leave(function () { go(h); }); }
  else if (h === (location.hash.slice(1) || 'home')) { e.preventDefault(); land(where().at, true); }
});
var FORMS = { ask: function () { sendAsk(); }, gift: function () { giftReview(); }, setup: function () { setUpNow(); }, desk: function () { $('[data-act=deskring]').focus(); }, bag: function () { $('#bag-note').focus(); }, find: function () { document.activeElement.blur(); } };
document.addEventListener('submit', function (e) { e.preventDefault(); var f = FORMS[e.target.dataset.form]; if (f) f(); });
addEventListener('hashchange', route);

function start(kept) {
  state = readState() || (kept && kept.v === 1 ? Object.assign(blankState(), kept) : blankState());
  if (!base) base = JSON.stringify(state);
  try { history.scrollRestoration = 'manual'; } catch (e) { /* fine */ }
  var st = history.state; depth = (st && st.d) || 0; now = location.hash || '#home';
  try { if (st && st.pop) history.go(-st.pop); else history.replaceState({ d: depth }, ''); } catch (e) { /* fine */ } // a pop-up was open when the page was reloaded
  /* the very first time, the welcome photo is asked for before anything on Home, so on a slow signal it is the first thing to arrive */
  var first = function () { if (!drawnAs) { draw(); land(where().at); } };
  if (state.seen) first(); else { welcome(); var photo = new Image(); photo.onload = photo.onerror = first; photo.src = 'clips/welcome.webp'; setTimeout(first, 4000); }
  if (state.due && me()) settle(); // they had paid when the page was closed or reloaded
  liveStart(); walkAgain();
  setInterval(tick, 20000);
}
(function () { /* keep your place if a new version of the page arrives while it is open */
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) try { hot.snapshot(function () { return state; }); } catch (e) { /* not available */ }
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
