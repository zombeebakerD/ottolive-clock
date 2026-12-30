/* What the app remembers on this phone. It stays here. The only things ever shared with your other devices are in live.js. */
var KEY = 'ottolive-club-1'; // where it is kept. The name is from the first version: a new one would empty people's cards
var state;

function blankState() {
  return { v: 1, seen: false, me: null, card: STAMPS.blank(), basket: [], day: '', tote: 0, bag: '', avoid: [], fav: [], keep: [], read: [], hold: {}, orders: [], poll: {}, asked: [], ticks: {}, serves: 6, timers: [],
    msg: { bread: false, bakes: false, order: false }, dev: '', gift: { amt: 2000, pic: 0, to: '', from: '', note: '', when: '' }, shelf: null, note: null, time: '', typed: {}, moved: '', cook: {}, due: 0, rung: { no: '', at: 0 }, moves: [], going: {}, strava: false, walk: null };
}

/* three walks and runs done and used, so two more show the free pastry. Only which one, the last day to use it, and whether it was used are kept: never the day it was done. */
function samMoves() { return [['park', -14], ['5k', -7], ['dog', 0]].map(function (x) { return { what: x[0], by: SHOP.add(SHOP.now().iso, x[1]), pastry: false, used: 1 }; }); }

/* Sam is a made-up customer so the app can be tried with a card that is already half full. */
function samState() {
  var s = blankState(), today = SHOP.now().iso, d = today, days = [];
  while (days.length < 8) { d = SHOP.add(d, days.length ? -5 : -3); while (!SHOP.hours(d)) d = SHOP.add(d, -1); days.unshift(d); }
  days.forEach(function (x, i) { s.card = STAMPS.visit(s.card, 650, x, i === 4 ? 5 : 0).card; if (i === 4) s.card.log[0].got = 'croissant'; });
  s.seen = true; s.me = { name: 'Sam', no: '4821 07', since: 'October 2026', sample: true };
  s.fav = ['house', 'croissant']; s.keep = ['croissant'];
  s.moves = samMoves();
  return s;
}

var canSave = true; // false when this browser won't keep anything, so the app can say so
var base = '', behind = false; // base: the phone's copy, as this tab last saw it. behind: this page still shows something older
/* The app can be open in two tabs at once. If the other one has saved since we last looked, only what changed here is written, so neither can wipe the other's card. */
function saveState() {
  try {
    var kept = localStorage.getItem(KEY);
    if (kept && base && kept !== base) { behind = true; var was = JSON.parse(base), theirs = JSON.parse(kept); Object.keys(state).forEach(function (k) { if (k in theirs && JSON.stringify(state[k]) === JSON.stringify(was[k])) state[k] = theirs[k]; }); }
    kept = JSON.stringify(state); localStorage.setItem(KEY, kept); base = kept; canSave = true;
  } catch (e) { canSave = false; }
}
function readState() {
  var s = null, kept = null;
  try { kept = localStorage.getItem(KEY); s = JSON.parse(kept); } catch (e) { /* nothing saved */ }
  if (!s || s.v !== 1) return null;
  base = kept; if (s.me && s.me.sample && !s.moves) s.moves = samMoves(); // a Sam from before there were walks
  return Object.assign(blankState(), s);
}
/* has the other tab saved something this one hasn't seen? Then take it. */
function catchUp() {
  var kept = null; try { kept = localStorage.getItem(KEY); } catch (e) { /* not allowed here */ }
  if (behind) { behind = false; return true; }
  if (!kept || !base || kept === base) return false;
  var s = readState(); if (!s) return false;
  state = s; return true;
}

/* The time the app goes by. The test page can pretend it is another part of the day. */
function clock() {
  if (!state || !state.time) return new Date();
  var iso = SHOP.now().iso, side = state.time === 'after' ? 1 : -1; // a day that has yesterday's bread, so there is something to see
  while (!SHOP.hours(iso) || !SHOP.hours(SHOP.add(iso, side))) iso = SHOP.add(iso, 1);
  var h = SHOP.hours(iso), target = { before: h[0] - 70, open: h[0] + 90, after: h[1] + 180 }[state.time], a = iso.split('-');
  var d = new Date(Date.UTC(+a[0], a[1] - 1, +a[2], 0, target));
  return new Date(d.getTime() - (SHOP.now(d).min - target) * 60000);
}

/* what the line under the header says while it is pretending */
function pretending() { var t = SHOP.now(clock()); return 'Test version. It’s pretending to be ' + SHOP.clock(t.min) + ' on ' + SHOP.long(t.iso) + '.'; }

var BY = {}; PRODUCTS.forEach(function (p) { BY[p.id] = p; });
function me() { return state.me; }

/* words typed into a box are kept until they are sent, so a redraw, a reload or a phone that drops the page never loses them */
document.addEventListener('input', function (e) { if (/^(askq|notetext|bag-name|bag-note|j-name)$/.test(e.target.id)) { state.typed[e.target.id] = e.target.value; saveState(); } });

/* basket sums, in pence */
function lineOf(x) { var p = BY[x.id], s = p.sizes[x.s] || p.sizes[0]; return { p: p, s: s, q: x.q, sum: s.p * x.q }; }
var TOTE = 250, TOTE_MAX = 3, BAG = 30; // the carrier bag: 30p, asked every time, the same as the real order page
function basketCount() { return state.basket.reduce(function (a, x) { return a + x.q; }, 0) + state.tote; }
function basketSum() { return state.basket.reduce(function (a, x) { return a + lineOf(x).sum; }, 0) + state.tote * TOTE + (state.bag === 'add' && basketCount() ? BAG : 0); }

/* yesterday's bread: which day it is on the shelf, and what is there. Held loaves go back at 12 noon. */
var NOON = 720;
function shelf() {
  var c = clock(), t = SHOP.now(c), when = SHOP.shelfDay(c), day = when.day, today = day === t.iso, late = today && t.min >= NOON, all = 0;
  var l = !day ? [] : (state.shelf || SHELF).map(function (x) {
    var held = !late && state.hold[x.id] === day, others = late ? 0 : LIVE.others.filter(function (o) { return o.day === day && o.items.indexOf(x.id) >= 0; }).length;
    return { id: x.id, bake: BY[x.bake], p: x.p, held: held, left: Math.max(0, x.left - (held ? 1 : 0) - others) };
  }).filter(function (x) { return x.bake; });
  l.forEach(function (x) { all += x.left; });
  return { day: day, next: when.next, list: l, total: all, mine: l.some(function (x) { return x.held; }), today: today, late: late, open: today && SHOP.status(c).open, when: day && SHOP.when(day, t.iso), baked: day && SHOP.add(day, -1), opens: day && SHOP.clock(SHOP.hours(day)[0]), low: Math.min.apply(null, l.filter(function (x) { return x.left; }).map(function (x) { return x.p; }).concat(9999)) };
}
/* the sentence that goes with it: only ever says "yesterday" on the day that is true */
function shelfLine(s) {
  if (s.today) return 'Baked yesterday. ' + (s.open ? 'In the shop now, until it’s gone.' : 'In the shop from ' + s.opens + '.');
  return 'Baked today. In the shop ' + s.when + ' from ' + s.opens + '.';
}
function shelfNone(s) {
  if (s.day) return (s.today ? 'None left for today' : 'None for ' + s.when) + '.';
  var t = SHOP.now(clock()).iso; return 'None right now. There may be some when we shut ' + SHOP.when(s.next, t) + ' at ' + SHOP.clock(SHOP.hours(s.next)[1]) + '.';
}
