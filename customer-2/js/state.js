'use strict';
/* What the app remembers, and small helpers for drawing. Nothing leaves the phone. */
var C = window.CORE, T = window.TEXT, W = window.WORDS, BAKES = window.BAKES;

function h(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ic(n, c) { return '<svg class="i' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
function pic(n, sizes, alt, eager) {
  if (n.indexOf('c-') === 0) return '<img src="clip/' + n.slice(2) + '.webp" alt="' + h(alt || '') + '"' + (eager ? '' : ' loading="lazy"') + ' decoding="async">'; /* a still from a clip */
  var p = n.indexOf('p-') === 0, s = 'img/' + n + '-s.webp', l = p ? 'img/' + n + '.webp' : 'img/' + n + '-l.webp';
  return '<img src="' + (sizes ? l : s) + '"' + (sizes ? ' srcset="' + s + ' 420w, ' + l + ' ' + (p ? 900 : 960) + 'w" sizes="' + sizes + '"' : '') + ' alt="' + h(alt || '') + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
}
function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function v0(k) { return C.by[k].vars[0].v; }

var KEY = 'ottolive-t2-7', S = null, noStore = false;
function samUsual() { var l = {}; l[v0('seeded')] = 1; l[v0('croissant')] = 2; return l; }
function samPast() {
  var a = {}; a[v0('house')] = 1; a[v0('cardamom')] = 2;
  return [['1017', '2026-12-18', samUsual()], ['0988', '2026-12-11', a]].map(function (x) { return { no: x[0], d: x[1], lines: x[2], carrier: 'none', tote: 0, note: '', name: 'Sam', total: C.goods({ lines: x[2] }) }; });
}
function samCard() {
  var c = C.newCard(); c.c = [1, 1, 1, 1, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0]; c.took = { 5: 'Croissant' }; c.last = '2026-12-23';
  c.log = [['2026-12-23', 890, 8], ['2026-12-19', 815, 7], ['2026-12-12', 640, 6], ['2026-12-09', 745, 5, 'Croissant'], ['2026-12-05', 1335, 4], ['2026-11-28', 620, 3], ['2026-11-21', 1025, 2], ['2026-11-14', 580, 1]]
    .map(function (x) { return { d: x[0], p: x[1], n: x[2], free: !!x[3], what: x[3] || '' }; });
  return c;
}
function fresh(guest) {
  return { v: 7, mode: 'auto', me: guest ? null : { name: 'Sam', email: 'sam@example.com', no: '0427', bday: '', sample: true }, card: guest ? C.newCard() : samCard(),
    bag: C.emptyBag(), orders: [], past: guest ? [] : samPast(), usual: guest ? null : samUsual(), hold: {}, follow: guest ? [] : ['kouign'], tell: [], when: '7', avoid: [], seen: [],
    read: guest ? [] : ['starter', 'flour', 'before8'], rec: { n: 6, ing: [], st: [], tm: {} }, use: '', day2: '', no: 1042, edit: '', stash: null, form: { name: '', mob: '', email: '' }, accts: [], gift: null };
}
/* only trust what was saved if it has the right shape; otherwise start again rather than break */
function sound(s) {
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function bag(b) { return obj(b) && obj(b.lines) && obj(b.off) && (b.day === null || day(b.day)) && [b.lines, b.off].every(function (l) { return Object.keys(l).every(function (v) { return l[v] > 0 && l[v] <= C.MAX; }); }); }
  function day(d) { return /^\d{4}-\d\d-\d\d$/.test(d); }
  function card(c) { return obj(c) && Array.isArray(c.c) && c.c.length === 15 && c.c.every(function (x) { return x === 0 || x === 1 || x === 2; }) && Array.isArray(c.log) && obj(c.took); }
  function orders(l) { return Array.isArray(l) && l.every(function (o) { return obj(o) && obj(o.lines) && day(o.d) && typeof o.no === 'string'; }); }
  try {
    var f = fresh(!s.me), none = { me: 1, usual: 1, stash: 1, gift: 1 };
    return s.v === 7 && Object.keys(f).every(function (k) { return none[k] ? s[k] === null || obj(s[k]) : s[k] !== null && typeof s[k] === typeof f[k] && Array.isArray(s[k]) === Array.isArray(f[k]); }) &&
      card(s.card) && bag(s.bag) && (!s.stash || bag(s.stash)) && orders(s.orders) && orders(s.past) && (!s.me || typeof s.me.name === 'string' && s.me.name && typeof s.me.no === 'string') && [s.rec.ing, s.rec.st].every(Array.isArray) && obj(s.rec.tm) && s.accts.every(function (a) { return obj(a) && obj(a.me) && typeof a.me.email === 'string'; }) && (!s.gift || !!T.gift.pics[s.gift.pic] && ['own', 'to', 'from', 'email', 'msg'].every(function (k) { return typeof s.gift[k] === 'string'; }));
  } catch (e) { return false; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); noStore = false; } catch (e) { noStore = true; } }
function load(kept) {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (!sound(s)) s = sound(kept) ? kept : fresh();
  S = s; [S.bag.lines, S.bag.off].forEach(function (l) { Object.keys(l).forEach(function (v) { if (!C.byV[v]) delete l[v]; }); });
  S.follow = S.follow.filter(function (k) { return C.by[k]; }); Object.keys(S.hold).forEach(function (k) { if (!C.by[k]) delete S.hold[k]; }); /* a bake that has left the list */
}

function now() { return C.clockFor(S.mode, C.london()); }
/* the day the basket is for: the one chosen, or the next one we can do */
function theDay() { var l = C.orderDays(now()); return l.indexOf(S.bag.day) >= 0 ? S.bag.day : l[0]; }
/* Has the day this basket was for closed? Then say so and make them choose, never move it quietly.
   '' = fine, 'shut' = pick another day, 'edit' = the order being changed can no longer be changed */
function checkDay() {
  var n = now(), g = S.bag, o = S.edit && S.orders.filter(function (x) { return x.no === S.edit; })[0];
  if (S.edit && (!o || !C.inTime(n, o.d))) { S.bag = S.stash || C.emptyBag(); S.stash = null; S.edit = ''; return 'edit'; }
  var l = C.orderDays(n);
  if (g.day && l.indexOf(g.day) < 0) {
    if (!C.lines(g).length && !C.lines(g, true).length) g.day = null;
    else { g.shut = g.shut || g.day; g.lines = Object.assign({}, g.lines, g.off); g.off = {}; g.day = null; } /* everything stays together until a new day is chosen */
  }
  return g.shut ? 'shut' : '';
}
function member() { return !!S.me; }
function hides(b) { return C.hidden(b, S.avoid); }
function avoidWords(w) { return C.list(S.avoid.map(C.algName), w); }
/* "list peanuts" is not true of a bake with almonds, and we hide both */
function avoidList() { return C.list(S.avoid.map(function (k) { return k === 'peanuts' && S.avoid.indexOf('nuts') < 0 ? 'peanuts or other nuts' : C.algName(k); }), 'or').replace(/ or (?=.* or )/g, ', '); }
/* "or may contain it", said right for one thing, several, or a word like eggs */
function orMay() { return 'or may contain ' + (S.avoid.length > 1 ? 'one of them' : /^(eggs|nuts|peanuts|sulphites)$/.test(S.avoid[0]) ? 'them' : 'it'); }
function contains(b) { return b.alg ? 'Contains ' + b.sh.charAt(0).toLowerCase() + b.sh.slice(1) + (b.ex ? '. ' + b.ex : '') : 'Please ask us about allergens'; }
function price(b) { return (b.vars.length > 1 ? 'from ' : '') + C.gbp(b.vars[0].p); }
