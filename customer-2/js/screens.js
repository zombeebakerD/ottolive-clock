'use strict';
/* The five tabs. Each returns its page as text. Parts that can change on a tap are marked data-live and redrawn on their own. */
var LIVE = {}, SCREEN = {};

function live(name, arg, tag, cls) { var t = tag || 'div', a = name + (arg !== undefined ? ':' + arg : ''); return '<' + t + (cls ? ' class="' + cls + '"' : '') + ' data-live="' + h(a) + '">' + LIVE[name](arg) + '</' + t + '>'; }
function tag(t, on) { return '<span class="tag' + (on ? ' on' : '') + '">' + t + '</span>'; }
function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
function short(s) { return C.fmt(s, 'w3') + ' ' + +s.slice(8); }
function shutsAt(s) { return C.clock(C.hours(s)[1] * 60); }
function opensAt(s) { return C.clock(C.hours(s)[0] * 60); }
/* "Ciabatta Rolls, 4 for £3.00": what a line is called when the bake comes in sizes */
function lineName(b, l) { return b.n + (l && l !== 'Single' ? ', ' + l : b.vars.length > 1 ? ', single' : ''); }

/* ---------- the button that puts a bake in the basket ----------
   how: 'home' = words, on the big cards. 'tile' = a plus, in lists. 'row' = words, on the bake's own page. */
function stepper(v) {
  var x = C.byV[v], q = S.bag.lines[v] || 0, n = h(lineName(x.b, x.v.l));
  return '<span class="step" role="group" aria-label="' + n + '"><button data-a="less" data-v="' + v + '" data-f="-' + v + '" aria-label="One less, ' + n + '">' + ic('minus', 's') + '</button><output class="num" aria-live="off">' + q + '</output><button' + (q >= C.MAX ? ' class="max"' : '') + ' data-a="more" data-v="' + v + '" data-f="+' + v + '" aria-label="One more, ' + n + '">' + ic('plus', 's') + '</button></span>';
}
function adder(v, how) {
  var x = C.byV[v], b = x.b, d = theDay(), n = h(b.n), far = C.gap(now().iso, d) > 6 ? short(d) : C.fmt(d, 'w3'), many = b.vars.length > 1 && how !== 'row', got = b.vars.reduce(function (s, y) { return s + (S.bag.lines[y.v] || 0); }, 0);
  if (!many && S.bag.lines[v]) return stepper(v);
  if (C.why(b, d)) { var f = C.firstDay(b, now()); return f ? '<button class="add o" data-a="other" data-k="' + b.k + '" data-v="' + v + '" data-f="+' + v + '" aria-label="' + (how === 'home' ? 'Order for ' : 'For ') + short(f) + ', ' + n + '">' + (how === 'home' ? 'Order for ' : 'For ') + short(f) + '</button>' : ''; }
  if (many) return '<button class="add' + (got ? '' : ' p') + '" data-a="item" data-k="' + b.k + '" data-f="+' + v + '" aria-label="' + n + ', ' + (got ? got + ' in your basket, change' : 'choose one or four') + '">' + (got ? got + ' added' : ic('plus', 's')) + '</button>';
  return '<button class="add' + (how === 'tile' ? ' p' : '') + '" data-a="more" data-v="' + v + '" data-f="+' + v + '" aria-label="' + (how === 'home' ? 'Order for ' + far + ', ' : 'Add ') + h(lineName(b, x.v.l)) + (how === 'home' ? '' : ' for ' + C.fmt(d, 'long')) + '">' + (how === 'tile' ? ic('plus', 's') : how === 'home' ? 'Order for ' + far : ic('plus', 's') + 'Add') + '</button>';
}
LIVE.add = function (v) { return adder(v, 'home'); };
LIVE.sm = function (v) { return adder(v, 'tile'); };
LIVE.row = function (v) { return adder(v, 'row'); };
LIVE.bell = function (k) {
  var on = S.follow.indexOf(k) >= 0, n = h(C.by[k].n);
  return '<button class="bell" data-a="follow" data-k="' + k + '" data-f="bell' + k + '" aria-pressed="' + on + '" aria-label="Tell me the morning it is baked: ' + n + '">' + ic('bell') + '</button>';
};
function contents(b) { var c = S.avoid.length && hides(b) ? C.clash(b, S.avoid) : ''; return c ? '<p class="al hit">' + ic('warn', 's') + '<span>You avoid this: it ' + h(c) + '</span></p>' : '<p class="al">' + h(contains(b)) + '</p>'; }

/* ---------- top of every tab ---------- */
function strip() {
  var n = now(), r = C.london(), shut = !n.live && !C.hours(r.iso) && C.usual(C.dow(r.iso));
  return '<button class="strip" data-a="try"><span>' + (shut ? 'We are closed today. ' : '') + 'Practice, ' + (n.live ? 'live, ' : '') + C.fmt(n.iso) + ', ' + C.clock(n.min) + '</span> <i>Change</i></button>';
}
function initial(s) { return h((Array.from(s)[0] || '').toUpperCase()); }
LIVE.me = function () {
  return S.me ? '<button class="me" data-a="account" aria-label="Hello, ' + h(S.me.name) + '. Your account"><span class="who">Hello, ' + h(S.me.name) + '</span><i aria-hidden="true" data-n="' + initial(S.me.name) + '"></i></button>'
    : '<span class="pair"><button class="link" data-a="signin">Sign in</button><button class="pill d" data-a="join">Set up</button></span>';
};
function logo() { return '<svg class="wm" viewBox="0 0 4932.52 821.22" role="img" aria-label="Ottolive"><use href="#wm"/></svg>'; }
function ttl(t, x, extra) { return '<div class="ttl"><div><h1 tabindex="-1">' + t + '</h1>' + (x ? '<p>' + x + '</p>' : '') + '</div>' + (extra || '') + '</div>'; }

/* ---------- Today: the headline and the big pictures follow the bakery's day ---------- */
function headline() {
  var n = now(), p = C.part(n), d = C.orderDays(n)[0], nx = C.nextOpen(n), left = BAKES.filter(function (x) { return !hides(x); }).length, t, a, b = '', on = false;
  if (p === 'early') { t = 'Baking now'; a = 'Doors open at ' + opensAt(n.iso); }
  else if (p === 'open' || p === 'lunch') { t = p === 'open' ? 'In the bakery now' : 'Time for lunch'; a = 'Open until ' + shutsAt(n.iso); on = true; }
  else if (p === 'last') { t = 'Last hour today'; a = 'We close at ' + shutsAt(n.iso); on = true; }
  else { t = 'Fresh for ' + C.fmt(d, 'w') + (C.gap(n.iso, d) > 6 ? ' ' + +d.slice(8) : ''); a = (p === 'after' ? 'Closed for today' : 'Closed today') + (nx.iso === d ? '' : ', open ' + C.dayName(n, nx.iso)); b = 'Order by ' + C.cutText(n, d); }
  return '<div class="hello"><h1 tabindex="-1">' + t + '</h1><div class="state"><p><i class="dot' + (on ? '' : ' no') + '" aria-hidden="true"></i><span>' + a + (b ? '<span class="sm soft">' + b + '</span>' : '') + '</span></p>' + (left ? '<button class="link" data-a="counter">See ' + (left === 1 ? 'the 1 bake' : 'all ' + left + ' bakes') + '</button>' : '<button class="link" data-a="avoid">What I avoid</button>') + '</div></div>';
}
var DAYPART = {
  early: ['kouign', 'croissant', 'cinnamon', 'house', 'almondcrois', 'rarebit', 'painraisin', 'bakewell', 'cardamom', 'custard', 'basque', 'walnut'],
  open: ['croissant', 'almondcrois', 'kouign', 'house', 'cinnamon', 'custard', 'basque', 'rarebit', 'painraisin', 'bakewell', 'cardamom', 'walnut', 'chelsea'],
  lunch: ['rarebit', 'claw', 'bakewell', 'focaccia', 'twist', 'cinnamon', 'brownie', 'custard', 'basque', 'house', 'chelsea', 'baguette'],
  last: ['bakewell', 'chelsea', 'twist', 'brownie', 'croissant', 'cinnamon', 'baguette', 'multigrain', 'vollkorn', 'house'],
  after: ['house', 'almondcrois', 'cinnamon', 'kouign', 'rarebit', 'croissant', 'walnut', 'basque', 'custard', 'painraisin', 'bakewell', 'cardamom'],
  shut: ['kouign', 'house', 'croissant', 'almondcrois', 'cinnamon', 'rarebit', 'bakewell', 'walnut', 'basque', 'custard', 'painraisin', 'cardamom']
};
/* the first card gets its own picture: moving where we have a clip of that bake */
var LEAD = { early: { k: 'kouign', p: 'p-kouign-amann', at: '50% 78%' }, open: { k: 'croissant', c: 'croissants' }, after: { k: 'house', c: 'sourdough' }, shut: { k: 'kouign', c: 'kouign-amann-glaze' } };
var TALL = { croissant: 'p-croissants', baguette: 'baguette-cut-t', bakewell: 'p-almond-tarts' };
function counterList() {
  var n = now(), p = C.part(n), d = C.orderDays(n)[0];
  return DAYPART[p].map(function (k) { return C.by[k]; }).filter(function (b) {
    if (hides(b)) return false;
    if (p === 'after' || p === 'shut') return !C.why(b, d);
    var s = C.status(b, n).s; return s !== 'gone' && s !== 'off';
  }).slice(0, 8);
}
function tall(name, at, eager) { return '<img src="img/' + name + '.webp" alt=""' + (at ? ' style="object-position:' + at + '"' : '') + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">'; }
function motion(c) { return '<img src="clip/' + c + '.webp" alt="" fetchpriority="high" decoding="async"><video src="clip/' + c + '.mp4" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video>'; }
function bigCard(b, i) {
  var n = now(), l = i === 0 && LEAD[C.part(n)], own = l && l.k === b.k, few = C.status(b, n).s === 'few', t = few ? 'Last few' : b.fav ? 'Customer favourite' : '';
  return '<li class="ct"><button class="ph" data-a="item" data-k="' + b.k + '" data-f="see' + b.k + '" aria-label="See ' + h(b.n) + (few ? ', last few' : b.fav ? ', customer favourite' : '') + '">' + (own && l.c ? motion(l.c) : own ? tall(l.p, l.at, true) : tall(TALL[b.k] || b.k + '-t', '', i < 2)) + (t ? tag(t, 1) : '') + '</button><div class="lab" data-a="item" data-k="' + b.k + '"><h2>' + h(b.n) + '</h2><p class="al">' + h(contains(b)) + '</p><div class="act"><span class="pr num">' + price(b) + '</span>' + live('add', b.vars[0].v, 'span') + '</div></div></li>';
}
/* the last hour opens on the offer that is running */
function threeOn() { return C.phase(now()) === 'last' && !hides(C.by.croissant); }
function threeCard() {
  return '<li class="ct"><button class="ph" data-a="tab" data-t="offers" aria-label="Sample offer, see all offers">' + tall('p-spiral-rolls', '50% 45%', true) + tag('Sample offer', 1) + '</button><div class="lab" data-a="tab" data-t="offers"><h2>Three pastries for £9</h2><p class="al">Until we close at ' + shutsAt(now().iso) + '</p><div class="act"><span></span><button class="add" data-a="' + (member() ? 'till' : 'join') + '">' + (member() ? 'Show my card' : 'Set up my card') + '</button></div></div></li>';
}
function counter() {
  var l = counterList(), three = threeOn();
  if (!l.length && !three) return '<div class="pad gap"><p class="note">Everything in our main picks lists ' + h(avoidList()) + ', ' + orMay() + '. <button class="link" data-a="counter">See all our bakes</button></p></div>';
  return '<ul class="row-x counter" id="counter" tabindex="0" aria-label="' + ({ after: 'Bakes to order', shut: 'Bakes to order', early: 'Baking this morning' }[C.part(now())] || 'On the counter now') + ', swipe sideways">' + (three ? threeCard() : '') + l.map(function (b, i) { return bigCard(b, three ? i + 1 : i); }).join('') + '</ul>' +
    (S.avoid.length ? '<p class="pad sm soft hint">Bakes that list ' + h(avoidList()) + ', ' + orMay() + ', are left out. The rest can still contain traces.</p>' : '');
}

/* ---------- stamps ---------- */
var TREAT = { 5: ['a croissant or a tote bag', 'croissant', 'treat'], 10: ['a loaf', 'house', 'loaf'], 15: ['a pastry', 'kouign', 'pastry'] };
var USE = { '5c': [5, 'Croissant', 'a croissant'], '5t': [5, 'Tote bag', 'a tote bag'], '10': [10, 'Loaf', 'a loaf'], '15': [15, 'Pastry', 'a pastry'] };
/* which free thing they have picked for the next visit, if it is still ready */
function picked() { var u = USE[S.use]; return u && C.ready(S.card.c).indexOf(u[0]) >= 0 ? S.use : ''; }
function useChips(r, act) { var o = []; r.forEach(function (f) { (f === 5 ? ['5c', '5t'] : [String(f)]).forEach(function (u) { o.push([u, (act === 'take' ? 'Free ' + USE[u][1].toLowerCase() : 'Take ' + (u === '5c' || u === '5t' ? 'a ' : 'the ') + USE[u][1].toLowerCase())]); }); }); o.push(['save', 'Save it']); return o; }
function stampLine() {
  var c = S.card.c, r = C.ready(c), f = C.nextFree(c), u = picked();
  if (C.full(c)) return 'A full card, thank you';
  if (u) return 'Free ' + USE[u][1].toLowerCase() + ' with your next £5';
  if (r.length) return r.length > 1 ? r.length + ' free treats are waiting' : S.use === 'save' || C.saved(c, r[0]) ? cap(TREAT[r[0]][2] === 'treat' ? 'a free treat' : TREAT[r[0]][0]) + ' is saved for you' : 'Free ' + TREAT[r[0]][2] + ' with your next £5';
  return plural(C.away(c, f), 'visit') + ' to a free ' + TREAT[f][2];
}
var TILT = [-8, 5, -13, 9, -4, 11, -9, 3, -12, 7, -6, 12, -3, 8, -10];
function nth(i) { return i + (i === 1 ? 'st' : i === 2 ? 'nd' : i === 3 ? 'rd' : 'th'); }
/* one circle: small = the row on the home page, otherwise the printed card */
function circle(i, small, fresh_) {
  var c = S.card.c, v = c[i - 1], free = C.isFree(i), rd = free && C.ready(c).indexOf(i) >= 0, st = v === 2 ? 'claimed' : v ? 'stamped' : rd ? 'ready to use' : 'empty';
  var name = { 5: 'tote bag or croissant', 10: 'loaf', 15: 'pastry' }[i], face = v ? '<svg viewBox="0 0 850 838"><use href="#o"/></svg>' : free ? pic(TREAT[i][1]) + (small ? '' : '<b>' + { 5: 'Treat', 10: 'Loaf', 15: 'Pastry' }[i] + '</b>') : small ? i : '£5+<small>' + nth(i) + '</small>';
  var cls = 'sp' + (free ? ' free' : '') + (v ? ' done' : '') + (rd ? ' rdy' : '') + (fresh_ === i ? ' new' : ''), sty = v ? ' style="--tilt:' + TILT[i - 1] + 'deg"' : '';
  return small ? '<span aria-hidden="true" class="' + cls + '"' + sty + (v || free ? '>' + face : ' data-n="' + face + '">') + '</span>' : '<li class="' + cls + '"' + sty + '><span class="vh">Visit ' + i + ', ' + (free ? name + ' free' : '£5 or more') + ': ' + st + '</span><span aria-hidden="true">' + face + '</span></li>';
}
function rowNow(c) { for (var r = 0; r < 3; r++) for (var i = 1; i <= 5; i++) if (!c[r * 5 + i - 1]) return r; return 2; }
LIVE.strip = function () {
  if (!member()) return '<div class="card guest"><h2>Every 5th visit, a treat on us</h2><p>Spend £5 or more, get a stamp.</p><ul class="three">' + [['croissant', '5th', 'a croissant or a tote bag'], ['house', '10th', 'any loaf'], ['kouign', '15th', 'any pastry']].map(function (x) { return '<li>' + pic(x[0]) + '<b>' + x[1] + '</b><span>' + x[2] + '</span></li>'; }).join('') + '</ul><button class="btn" data-a="join">Set up my card</button><button class="link mid" data-a="how">How stamps work</button></div>';
  var r = rowNow(S.card.c), o = ''; for (var i = 1; i <= 5; i++) o += circle(r * 5 + i, true);
  return '<div class="card slim"><div class="r"><h2>' + stampLine() + '</h2><button class="link" data-a="till">Show my card</button></div><button class="five" data-a="tab" data-t="card" aria-label="' + C.stamps(S.card.c) + ' of 15 stamps, open my card">' + o + '</button></div>';
};

/* ---------- waiting for you: orders and kept bread ---------- */
function openOrders() { var n = now(); return S.orders.filter(function (o) { var g = C.gap(n.iso, o.d); return g > 0 || (g === 0 && C.phase(n) !== 'after'); }); }
function kept() { var n = now(); return dayoldOn() ? Object.keys(S.hold).filter(function (k) { return S.hold[k] === n.iso; }) : []; }
function waiting() {
  var n = now(), out = openOrders().map(function (o) { return { a: 'order', no: o.no, i: 'order', t: 'Order ' + o.no + ', ' + plural(C.count({ lines: o.lines }), 'bake'), x: o.d === n.iso ? 'Collect today, ' + (C.phase(n) === 'early' ? 'from ' + opensAt(o.d) : 'until ' + shutsAt(o.d)) : 'Collect ' + C.fmt(o.d, 'long') + ', from ' + opensAt(o.d) }; });
  var k = kept(); if (k.length) out.push({ a: 'tab', tab: 'offers', i: 'offers', t: 'We are keeping you bread', x: C.list(k.map(function (x) { return C.by[x].n; })) + ', until ' + shutsAt(n.iso), smp: 1 });
  return out;
}
LIVE.wait = function () {
  var l = waiting(), e = S.edit ? '<li><button class="rw" data-a="basket">' + ic('order') + '<span class="g"><b>You are changing order ' + h(S.edit) + '</b><span class="sm soft">It stays as it was until you save</span></span>' + ic('right') + '</button></li>' : '';
  return l.length || e ? '<ul class="rows wh">' + e + l.map(function (w) { return '<li><button class="rw" data-a="' + w.a + '"' + (w.tab ? ' data-t="' + w.tab + '"' : ' data-no="' + h(w.no) + '"') + '>' + ic(w.i) + '<span class="g"><b>' + h(w.t) + '</b><span class="sm soft">' + h(w.x) + (w.smp ? '. Sample' : '') + '</span></span>' + ic('right') + '</button></li>'; }).join('') + '</ul>' : '';
};

/* ---------- yesterday's bread (sample offer, real day-old prices) ---------- */
function dayoldOn() { var n = now(); return !!C.hours(n.iso) && !!C.hours(C.plus(n.iso, -1)) && C.phase(n) !== 'after'; }
function dayoldNext() { var d = now().iso; do d = C.plus(d, 1); while (!(C.hours(d) && C.hours(C.plus(d, -1)))); return d; }
function dayoldItems() { return T.offers.dayold.filter(function (i) { return !hides(C.by[i.k]); }).map(function (i) { return { k: i.k, p: i.p, left: i.n - (kept().indexOf(i.k) >= 0 ? 1 : 0) }; }); }
LIVE.band = function () {
  var it = dayoldItems(); if (!it.length) return '';
  var on = dayoldOn(), left = it.reduce(function (s, i) { return s + i.left; }, 0), low_ = C.gbp(Math.min.apply(0, it.map(function (i) { return i.p; })));
  return '<section class="band" aria-label="Offer">' + tall('house-b', '50% 100%') + tag('Sample offer', 1) + '<div class="lab"><h2>Yesterday’s bread</h2><p class="al">' + (on ? plural(left, 'loaf', 'loaves') + ' left from ' + C.fmt(C.plus(now().iso, -1), 'w') + ', from ' + low_ : 'From ' + low_ + ' a loaf. Next on ' + C.fmt(dayoldNext(), 'w')) + '</p><button class="add o" data-a="tab" data-t="offers">' + (on ? 'Choose one' : 'See offers') + '</button></div></section>';
};

/* ---------- your usual ---------- */
function names(l) { return C.list(l.map(function (x) { return (x.q > 1 ? x.q + '\u00a0×\u00a0' : '') + lineName(x.b, x.l); })); }
/* a nudge the evening before the day they usually come */
function usualDay() { var o = S.orders.concat(S.past)[0]; return o ? o.d : now().iso; }
LIVE.usual = function () {
  if (!S.usual) return '';
  var l = C.lines({ lines: S.usual }), t = l.reduce(function (s, x) { return s + x.sum; }, 0), had = l.length && l.every(function (x) { return (S.bag.lines[x.v] || 0) >= x.q; }), no = l.filter(function (x) { return hides(x.b); });
  var on = S.tell.indexOf('usual') >= 0, d = usualDay(), eve = C.fmt(C.plus(d, -1), 'w');
  return '<section class="card usual"><span class="stack" aria-hidden="true">' + l.slice(0, 2).map(function (x) { return pic(x.b.k); }).join('') + '</span><div><h2>Your usual</h2><p class="sm soft">' + h(names(l)) + ', ' + C.gbp(t) + '</p></div>' + (no.length ? '<p class="al hit wide">' + ic('warn', 's') + '<span>' + h(C.list(no.map(function (x) { return x.b.n + ' ' + C.clash(x.b, S.avoid); }))) + '</span></p>' : '') + '<div class="do">' + (had ? '<button class="btn o" data-a="basket" data-f="usual">' + ic('check', 's') + 'In your basket</button>' : '<button class="btn o" data-a="usual" data-f="usual">Add for ' + C.fmt(theDay()) + '</button>') +
    '<button class="bell" data-a="tell" data-id="usual" data-f="tellusual" aria-pressed="' + on + '" data-t="On ' + eve + 's we will ask if you want your usual for ' + C.fmt(d, 'w') + '" aria-label="Remind me on ' + eve + 's to order my usual">' + ic('bell') + '</button></div></section>';
};

/* ---------- not baked every day ---------- */
function whenLine(b) {
  var n = now(), s = C.status(b, n), t = C.baked(b, n.iso) && C.phase(n) !== 'after';
  if (b.from && n.iso < b.from) return 'Should be back ' + C.fmt(b.from, 'long');
  if (!b.days) return s.s === 'gone' ? 'Sold out today' : t ? 'Baked today' : 'Next baked ' + C.fmt(C.nextBaked(b, n.iso), 'long');
  return (s.s === 'gone' ? 'Sold out today. ' : t ? 'Baked today. ' : 'Next on ' + C.fmt(C.nextBaked(b, n.iso)) + '. ') + C.days(b) + '.';
}
function week() {
  var l = ['custard', 'basque', 'vegancinnamon', 'veganpecan'].map(function (k) { return C.by[k]; }).filter(function (b) { return !hides(b); });
  return l.length ? '<section class="sec"><h2 class="pad">Not baked every day</h2><p class="pad sm soft under">Tap the bell and we will tell you the morning it is baked.</p><ul class="rows">' + l.map(function (b) { return '<li class="rw"><button class="rw g" data-a="item" data-k="' + b.k + '">' + pic(b.k) + '<span class="g"><b>' + h(b.n) + '</b><span class="sm soft">' + whenLine(b) + '</span></span></button>' + live('bell', b.k, 'span') + '</li>'; }).join('') + '</ul></section>' : '';
}

/* ---------- pieces shared by Today and Journal ---------- */
function clipRow() {
  return '<ul class="row-x clips" tabindex="0" aria-label="Short clips from the bakery, swipe sideways">' + T.clips.map(function (c, i) {
    return '<li><button class="clip' + (S.seen.indexOf(c.k) >= 0 ? ' seen' : '') + '" data-a="clip" data-i="' + i + '" aria-label="Play: ' + h(c.t) + '"><img src="clip/' + c.k + '.webp" alt="" loading="lazy" decoding="async">' + ic('play') + '<span>' + h(c.t) + '</span></button></li>';
  }).join('') + '</ul>';
}
function at(html, pos) { return pos ? html.replace('<img', '<img style="object-position:' + pos + '"') : html; }
function bigLink(a, id, p, t, x, label, pos) { return '<button class="big" data-a="' + a + '"' + (id ? ' data-id="' + id + '"' : '') + '><span class="ph">' + at(pic(p, '(min-width:900px) 360px, 92vw'), pos) + (label || '') + '</span><span class="tx"><b class="ovo">' + h(t) + '</b><span class="sm soft">' + h(x) + '</span></span></button>'; }
function recipeCard() { var r = T.recipe; return bigLink('recipe', '', r.pic, r.t, r.lead, tag('Recipe for ' + r.month, 1)); }
function giftLink() {
  return '<button class="card giftl" data-a="gift"><span class="gm" aria-hidden="true">' + pic('p-cinnamon-swirls') + '<span>' + logo() + '<b class="num">£20</b></span></span><span class="g"><b class="ovo">Give a gift card</b><span class="sm soft">Sample. Not on sale yet.</span></span></button>';
}
function linkRows(l) { return '<ul class="rows wh sec">' + l.map(function (x) { return '<li><button class="rw" data-a="' + x[0] + '">' + ic(x[1]) + '<span class="g"><b>' + x[2] + '</b></span>' + ic('right') + '</button></li>'; }).join('') + '</ul>'; }
function shopLinks() { return linkRows([['info', 'wheat', 'Allergens and ingredients'], ['hours', 'clock', 'Hours and where we are'], ['terms', 'info', 'Terms and privacy']]); }
function askNote(x) { return '<p class="pad ask"><b>' + h(W.ask[0]) + '</b> ' + h(W.ask[1]) + (x || '') + '</p>'; }

SCREEN.today = function () {
  return '<div class="top">' + logo() + live('me') + '</div>' + strip() + headline() + live('wait', undefined, 'div', 'waits') + counter() + live('strip', undefined, 'section', 'stamps') + live('usual') + live('band') + giftLink() + week() +
    '<section class="sec pad"><div class="hd"><h2>From the journal</h2><button class="link" data-a="tab" data-t="journal">See all</button></div>' + recipeCard() + '</section>' + shopLinks() + askNote();
};

/* ---------- Order ---------- */
var CATS = [['pastry', 'Pastries'], ['buns', 'Buns'], ['bread', 'Bread'], ['savoury', 'Savoury'], ['sweet', 'Cakes and slices'], ['vegan', 'Vegan']], find = '', finding = false;
function dayChips(none) {
  var d = none ? '' : theDay();
  return '<div class="row-x days" role="radiogroup" aria-label="Collection day">' + C.orderDays(now()).map(function (s, i) {
    return '<button class="dy" type="button" role="radio" aria-checked="' + (s === d) + '" tabindex="' + (s === d || (none && !i) ? 0 : -1) + '" data-a="day" data-d="' + s + '" data-f="day' + s + '" aria-label="' + C.fmt(s, 'long') + '">' + C.fmt(s, 'w3') + '<b class="num">' + (+s.slice(8)) + '</b>' + C.MON[+s.slice(5, 7) - 1].slice(0, 3) + '</button>';
  }).join('') + '</div>';
}
LIVE.days = function () {
  var n = now(), d = theDay(), sk = C.skipped(n), side = C.lines(S.bag, true);
  return dayChips() + '<p class="pad sm soft under">Collect from ' + opensAt(d) + '. You can order until ' + C.cutText(n, d) + '.' + (sk.length ? ' No online orders for ' + C.list(sk.map(function (s) { return C.fmt(s); }), 'or') + '.' : '') + '</p>' + (side.length ? '<p class="pad sm under">' + sideLine(side) + '</p>' : '');
};
/* bakes kept to one side because they are not made on the chosen day */
function sideLine(l) { return h(C.list(l.map(function (x) { return x.b.n; }))) + (l.length > 1 ? ' are' : ' is') + ' not baked on ' + C.fmt(theDay(), 'w') + ', so ' + (l.length > 1 ? 'they wait' : 'it waits') + ' to one side.'; }
LIVE.avoidbtn = function () { return '<button class="chip" data-a="avoid" data-f="avoid" aria-pressed="' + !!S.avoid.length + '">' + ic('filter', 's') + (S.avoid.length ? 'Avoiding ' + S.avoid.length : 'Allergens') + '</button>'; };
function tile(b, wide) {
  var no = C.why(b, theDay());
  return '<li class="tl' + (wide ? ' wide' : '') + '"><button class="ph" data-a="item" data-k="' + b.k + '" data-f="see' + b.k + '" aria-label="See ' + h(b.n) + (no ? ', ' + h(no) : b.fav ? ', customer favourite' : '') + '">' + pic(b.k, wide ? '(min-width:900px) 360px, 92vw' : '(min-width:900px) 170px, 45vw') + (no ? tag(h(no), 1) : b.fav ? tag('Customer favourite', 1) : '') + '</button><h3>' + h(b.n) + '</h3><p class="al">' + h(contains(b)) + '</p><div class="act"><span class="pr num">' + price(b) + '</span>' + live('sm', b.vars[0].v, 'span') + '</div></li>';
}
/* forgiving search: accents, hyphens, apostrophes and spaces do not matter */
function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function matches(b, cat, q) { var t = plain(b.n + ' ' + b.d + ' ' + cat), j = t.replace(/ /g, ''), w = plain(q); return w.split(' ').every(function (x) { return t.indexOf(x.length > 3 ? x.replace(/e?s$/, '') : x) >= 0; }) || (w.length > 3 && j.indexOf(w.replace(/ /g, '')) >= 0); }
LIVE.grid = function () {
  var q = plain(find), out = '', hid = 0, shown = 0;
  CATS.forEach(function (c) {
    var l = BAKES.filter(function (b) { if (b.c !== c[0] || (q && !matches(b, c[1], q))) return false; if (hides(b)) { hid++; return false; } return true; });
    if (!l.length) return; shown += l.length;
    out += '<section class="cat" id="cat-' + c[0] + '"><h2 class="pad">' + c[1] + '</h2><ul class="grid">' + l.map(function (b, i) { return tile(b, i === 0 && l.length % 2); }).join('') + '</ul></section>';
  });
  var gone = hid ? plural(hid, 'bake') + (hid === 1 ? ' is' : ' are') + ' left out because ' + (hid === 1 ? 'it lists ' : 'they list ') + h(avoidList()) + ', ' + orMay() + '.' : '';
  if (!shown) return '<div class="empty"><h2>' + (q ? 'Nothing here matches “' + h(find.trim()) + '”' : 'Nothing left to show') + '</h2>' + (gone ? '<p>' + gone + '</p>' : '') + (q ? '<button class="btn o auto" data-a="clearfind">Show every bake</button>' : '') + (hid ? '<button class="btn o auto" data-a="avoid">Change what I avoid</button>' : '') + '</div>';
  return (gone ? '<p class="pad sm soft under">' + gone + ' The rest can still contain traces, so please ask us if you have an allergy.</p>' : '') + out;
};
SCREEN.order = function () {
  return ttl('Order ahead', '', '<button class="round w" id="findbtn" data-a="findbtn" aria-expanded="' + finding + '" aria-label="Find a bake">' + ic(finding ? 'x' : 'search') + '</button>') + '<div class="srch" id="srch"' + (finding ? '' : ' hidden') + '>' + ic('search') + '<input type="search" id="find" placeholder="Find a bake" aria-label="Find a bake" value="' + h(find) + '" autocomplete="off" enterkeyhint="search"></div>' + live('days') +
    '<div class="stick" id="stick"><div class="row-x cats" role="group" aria-label="Filter and jump to">' + live('avoidbtn', undefined, 'span') + CATS.map(function (c, i) { return '<button class="chip" data-a="cat" data-c="' + c[0] + '"' + (i ? '' : ' aria-current="true"') + '>' + c[1] + '</button>'; }).join('') + '</div></div>' + live('grid') + askNote('<span class="sm soft">Sandwiches are made fresh in the shop from 10am, so they are not in this list.</span>');
};

/* ---------- Card: the back of the real shop card, stamped ---------- */
var flipped = false, freshStamp = 0;
function cardBack() { var o = '<p class="t1"><b>5th</b>, <b>10th</b> and <b>15th</b>: something on the house</p>'; for (var i = 1; i <= 15; i++) o += (i % 5 === 1 ? '<ol class="r">' : '') + circle(i, false, freshStamp) + (i % 5 === 0 ? '</ol>' : ''); return o; }
function cardFace() {
  return '<div class="lc' + (flipped ? ' f' : '') + '" id="lc"><div class="turn"><div class="face back"' + (flipped ? ' aria-hidden="true"' : '') + '>' + cardBack() + '</div><div class="face front"' + (flipped ? '' : ' aria-hidden="true"') + '>' +
    '<svg class="rb" viewBox="0 0 340 214" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="1.100" opacity=".9"><path d="M-10 66C60 20 120 86 200 40S330-6 352 18"/><path d="M-10 74C64 26 124 96 204 48S332 4 352 27"/><path d="M-10 82C68 32 128 106 208 56S334 14 352 36"/><path d="M-10 196C70 150 118 214 196 176S316 122 352 150"/><path d="M-10 204C74 156 122 224 200 184S318 132 352 159"/></g></svg>' +
    '<div class="mid_"><svg class="wm" viewBox="0 0 4932.52 821.22" aria-hidden="true"><use href="#wm"/></svg><p class="art">ARTISAN BAKERY</p><p class="sm">SHREWSBURY est.2016</p><img class="ink1" src="img/ink-tagline.webp" alt="A Decade of Baking in the Heart of Shropshire"></div><p class="no num">' + (S.me ? 'No. ' + S.me.no : '') + '</p><img class="ink2" src="img/ink-loyalty.webp" alt="Loyalty Card"></div></div></div>';
}
function readyBox() {
  var r = C.ready(S.card.c); if (!r.length) return '';
  var what = r.length > 1 ? { 2: 'Two', 3: 'Three' }[r.length] + ' free treats are waiting' : TREAT[r[0]][0] + ' is ready', u = picked(), on = u || (S.use === 'save' ? 'save' : '');
  return '<div class="ready"><p class="b">' + cap(what) + '</p><p class="sm" id="useq">' + (r.length > 1 ? 'You can have one per visit, each with a £5 spend. Which one next time?' : 'For your next visit of £5 or more. You can change your mind at the till.') + '</p><div class="opt" role="radiogroup" aria-labelledby="useq">' + useChips(r, 'pick').map(function (x, i) { return '<button class="chip" role="radio" data-a="use" data-n="' + x[0] + '" data-f="use' + x[0] + '" tabindex="' + (on === x[0] || (!on && !i) ? 0 : -1) + '" aria-checked="' + (on === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
}
LIVE.card = function () {
  var c = S.card.c;
  return cardFace() + '<div class="in"><div class="hd"><div><p class="b">' + (!member() ? 'The same card we use in the shop' : C.full(c) ? 'All 15, thank you' : stampLine()) + '</p>' + (member() && !C.full(c) ? '<p class="sm soft">' + C.stamps(c) + ' of 15 stamps</p>' : '') + '</div><button class="link" data-a="flip" data-f="flip" aria-pressed="' + flipped + '">' + ic('flip', 's') + 'Turn over</button></div>' +
    (member() ? (C.full(c) ? '<p class="sm soft">Your next card starts on your next visit of £5 or more.</p>' : readyBox()) + '<button class="btn" data-a="till">Show my card at the till</button>' : '<button class="btn" data-a="join">Set up my card</button>') + '</div>';
};
LIVE.treats = function () {
  var c = S.card.c, r = C.ready(c);
  return '<ul class="treats">' + C.FREE.map(function (f) {
    var got = c[f - 1], n = C.away(c, f), x = !member() ? 'Free' : got ? 'Claimed' + (S.card.took[f] ? ': ' + S.card.took[f].toLowerCase() : '') : r.indexOf(f) >= 0 ? 'Ready' : plural(n, 'visit') + ' away';
    return '<li>' + pic(TREAT[f][1]) + '<div><p class="b">' + { 5: 'A croissant or a tote bag', 10: 'Any loaf', 15: 'Any pastry' }[f] + '</p><p class="sm soft">' + f + 'th visit</p></div><p class="sm' + (got ? ' soft' : ' b') + '">' + x + '</p></li>';
  }).join('') + '</ul>';
};
function rules(t) {
  var a = t ? '<h2 class="h3">' : '<h3>', z = t ? '</h2>' : '</h3>';
  return '<ol class="steps"><li>' + a + 'Spend £5 or more, get a stamp' + z + '<p>One stamp per visit, given when you pay.</p></li><li>' + a + 'Visits 5, 10 and 15 come with something free' + z + '</li><li>' + a + 'Not in the mood today? Save it' + z + '<p>We leave the circle open. Use it on a later visit of £5 or more.</p></li></ol><p>Saved more than one? Use one on each £5 visit.</p>';
}
function acc(t, body, cls, key) { return '<details class="ac' + (cls ? ' ' + cls : '') + '"' + (key ? ' data-d="' + key + '"' : '') + '><summary>' + t + '</summary><div>' + body + '</div></details>'; }
function ruleRows() {
  return acc('What counts towards the £5?', '<p>One sale of £5 or more at the till. The free item does not count, so two croissants with one of them free is not enough: visits 5, 10 and 15 still need a £5 spend on top.</p>') +
    acc('When do I get the free one?', '<p>On the 5th, 10th or 15th visit itself. Four stamps in a row means the next visit is the free one. Once a free circle is stamped, that treat has been claimed.</p>') +
    acc('Do pre-orders count?', '<p>Stamps are for spends of £5 or more at the till. We have not decided yet if pre-orders earn one.</p>') +
    acc('Got a paper card?', '<p>Keep using it if you like it. If you would rather have it here, show it at the till with this app and we copy your stamps across.</p><p class="sm soft">Sample: how we do this is not agreed yet.</p>') +
    acc('Paid, but no stamp showing?', '<p>Stamps are given when you pay, so show your card before you pay. If one is missing, tell us and we will look into it.</p><button class="btn o" data-a="missed">Tell us about a missing stamp</button>') +
    acc('The small print', '<p>One stamp per transaction of £5 or more, limited to one per day. The stamp can only be given at the time of purchase. Free item on every 5th, 10th and 15th spend of £5 or more. One free item per visit.</p><p>These are our loyalty card rules, and our team at the counter can’t change them. Any questions? Please email <a href="mailto:hello@ottolive.co.uk">hello@ottolive.co.uk</a></p>');
}
LIVE.log = function () {
  if (!member() || !S.card.log.length) return '';
  return acc('My visits', '<ul class="kv">' + S.card.log.map(function (l) { return '<li class="hd"><span>' + C.fmt(l.d) + '<span class="sm soft">' + (l.free ? 'Free ' + h((l.what || 'treat').toLowerCase()) : nth(l.n) + ' stamp') + '</span></span><span class="num">' + C.gbp(l.p) + '</span></li>'; }).join('') + '</ul>', '', 'log');
};
SCREEN.card = function () {
  return ttl(member() ? 'Your card' : 'The stamp card', member() ? '' : 'Spend £5 or more, get a stamp. Every 5th visit, a treat on us.') + '<section class="card loyal" data-live="card">' + LIVE.card() + '</section><section class="sec pad"><h2>What you get</h2>' + live('treats') + '</section><section class="sec pad how"><h2>How stamps work</h2>' + rules() + '</section><section class="sec pad">' + ruleRows() + live('log') + '</section>';
};

/* ---------- Offers (every one is a sample) ---------- */
LIVE.hold = function (k) {
  if (!dayoldOn()) return '';
  var on = kept().indexOf(k) >= 0, n = h(C.by[k].n);
  return '<button class="add' + (on ? '' : ' o') + '" data-a="hold" data-k="' + k + '" data-f="hold' + k + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Kept until ' + shutsAt(now().iso) + ', ' + n + '. Tap to let it go' : 'Keep me one, ' + n) + '">' + (on ? ic('check', 's') + 'Kept until ' + shutsAt(now().iso) : 'Keep me one') + '</button>';
};
LIVE.tell = function (id) { var on = S.tell.indexOf(id) >= 0; return '<button class="add' + (on ? '' : ' o') + '" data-a="tell" data-id="' + id + '" data-f="tell' + id + '" aria-pressed="' + on + '">' + ic(on ? 'check' : 'bell', 's') + (on ? 'We will tell you' : id === 'last' ? 'Tell me when it starts' : 'Tell me') + '</button>'; };
function dayoldCard() {
  var on = dayoldOn(), n = now(), it = dayoldItems(), shutY = !!C.hours(n.iso) && C.phase(n) !== 'after' && !on;
  return '<section class="card old"><div class="band">' + tall('house-b', '50% 70%', true) + '<div class="lab"><h2>Yesterday’s bread</h2><p>' + (on ? 'Baked on ' + C.fmt(C.plus(n.iso, -1), 'w') + '. Best toasted.' : 'Loaves from the day before. Best toasted.') + '</p></div></div>' +
    (it.length ? '<ul>' + it.map(function (i) { var b = C.by[i.k]; return '<li><button class="pc" data-a="item" data-k="' + i.k + '" aria-label="See ' + h(b.n) + '">' + pic(i.k) + '</button><div><h3>' + h(b.n) + '</h3><p class="al">' + h(contains(b)) + '</p></div><p class="pr num"><b>' + C.gbp(i.p) + '</b><span>fresh ' + C.gbp(b.vars[0].p) + '</span></p><div class="ft"><span class="sm b">' + (on ? i.left + ' left' : '') + '</span>' + (on ? live('hold', i.k, 'span') : '') + '</div></li>'; }).join('') + '</ul>' : '<p class="none">Each of these loaves lists ' + h(avoidList()) + ', so there is nothing here for you today.</p>') +
    '<p class="sm soft end">' + (on && !it.length ? 'Bread changes every day, so do look again.' : on ? 'We keep it until we close at ' + shutsAt(n.iso) + '. Pay at the till and show your card.' : (shutY ? 'None today, because we were closed yesterday. ' : '') + 'Next on ' + C.fmt(dayoldNext(), 'long') + '.') + '</p></section>';
}
function offer(p, t, x, btn, at) { return '<section class="off"><div class="ph">' + pic(p, '(min-width:900px) 160px, 40vw').replace('<img', '<img' + (at ? ' style="object-position:' + at + '"' : '')) + '</div><div class="tx"><h2>' + t + '</h2><p>' + x + '</p>' + (btn || '') + '</div></section>'; }
function joinBtn() { return '<button class="add o" data-a="join">Set up my card</button>'; }
LIVE.offers = function () {
  var n = now(), on = C.phase(n) === 'last', past = S.avoid.length ? BAKES.filter(function (b) { return b.c === 'pastry' && !hides(b); }).length : 9, three = '', cs = C.firstDay(C.by.custard, n), bd = S.me && S.me.bday, gone = [];
  if (past) three = offer('p-spiral-rolls', 'Three pastries for £9', (on ? 'On now, until we close at ' + shutsAt(n.iso) + '. ' : 'In the last hour before we close. ') + 'Any three from the pastry shelf. If yours come to less, you pay less.', !member() ? joinBtn() : on ? '<button class="add" data-a="till">Show my card</button>' : live('tell', 'last', 'span'), '50% 45%'); else gone.push('Three pastries for £9');
  var custard = hides(C.by.custard) ? (gone.push('First pick of the Egg Custard Slice'), '') : offer('custard', 'First pick of the Egg Custard Slice', 'Baked on Saturdays only. The idea: order it here before it goes on the website.', member() ? '<button class="add o" data-a="item" data-k="custard">Order for ' + short(cs) + '</button>' : joinBtn());
  var birth = hides(C.by.croissant) ? (gone.push('A croissant on your birthday'), '') : offer('p-croissants', 'A croissant on your birthday', bd ? 'Yours in the week of ' + h(bd) + '. It will be waiting on your card.' : 'Free, any day of your birthday week.', !member() ? joinBtn() : bd ? '' : '<button class="add o" data-a="account">Add my birthday</button>');
  return (on ? three : '') + dayoldCard() + (on ? '' : three) + custard + birth + (gone.length ? '<p class="pad sm soft top13">' + h(cap(C.list(gone.map(low)))) + (gone.length > 1 ? ' are' : ' is') + ' left out, because you avoid ' + h(avoidWords()) + '.</p>' : '');
};
SCREEN.offers = function () {
  return ttl('Offers', (member() ? 'Show your card at the till to use them.' : 'Set up your card, then show it at the till to use them.') + ' All samples for now.') + live('offers') +
    '<section class="sec pad">' + acc('How offers work', '<p>Show your card at the till before you pay. The offer comes off by itself.</p><p>Offers can’t be used on the free item from your stamp card.</p><p>Every offer in this practice app is a sample. Nothing here has been agreed yet. The prices for yesterday’s bread are the real ones on our till.</p>') + acc('Is yesterday’s bread all right to eat?', '<p>Yes. It is the same loaf, a day older, so the crust is softer and it toasts well. The allergens are the same as the fresh loaf. Freeze it sliced if you will not finish it.</p>') + '</section>';
};

/* ---------- Journal ---------- */
function isNew(p) { var g = C.gap(p.d, now().iso); return S.read.indexOf(p.id) < 0 && g < 11; }
function anyNew() { return T.posts.some(isNew); }
LIVE.ask = function (id) { var on = S.tell.indexOf(id) >= 0; return '<button class="bell" data-a="tell" data-id="' + id + '" data-f="tell' + id + '" aria-pressed="' + on + '" aria-label="Tell me when there is news">' + ic('bell') + '</button>'; };
LIVE.both = function (id) { var x = T.news.filter(function (y) { return y.id === id; })[0], on = x.ks.every(function (k) { return S.follow.indexOf(k) >= 0; }); return '<button class="bell" data-a="followall" data-id="' + id + '" data-f="both' + id + '" aria-pressed="' + on + '" aria-label="Tell me the morning they are back">' + ic('bell') + '</button>'; };
function postMeta(p) { return C.fmt(p.d, 'dm').replace(/(\d+) (\w+)/, function (_, a, b) { return a + ' ' + C.MON.filter(function (m) { return m.indexOf(b) === 0; })[0]; }) + ', ' + p.min + ' minute read'; }
SCREEN.journal = function () {
  var n = now(), news = T.news.filter(function (x) { return !x.until || n.iso < x.until || (n.iso === x.until && C.phase(n) !== 'after'); }), lead = T.posts[0], rest = T.posts.slice(1);
  return ttl('Journal', 'What we are making, and how to make it at home.') + clipRow() + '<section class="sec pad">' + bigLink('post', lead.id, lead.pic, lead.t, lead.s, isNew(lead) ? tag('New', 1) : '', lead.at) + '</section><section class="sec pad">' + recipeCard() + '</section>' +
    (news.length ? '<section class="sec"><h2 class="pad">News</h2><ul class="rows top13">' + news.map(function (x) {
      var no = x.ks && x.ks.some(function (k) { return hides(C.by[k]); });
      return '<li class="rw">' + pic(x.pic) + '<div class="g"><h3>' + h(x.t) + '</h3><p class="sm soft">' + h(x.x) + (no ? ' They have something you avoid.' : '') + '</p></div>' + (x.ks ? live('both', x.id, 'span') : x.ask ? live('ask', x.id, 'span') : '') + '</li>';
    }).join('') + '</ul></section>' : '') +
    '<section class="sec"><h2 class="pad">Posts</h2><ul class="rows posts">' + rest.map(function (p) {
      return '<li><button class="rw" data-a="post" data-id="' + p.id + '">' + at(pic(p.pic), p.at) + '<span class="g"><b>' + h(p.t) + '</b><span class="sm soft">' + (isNew(p) ? '<i class="tag">New</i> ' : '') + postMeta(p) + '</span></span>' + ic('right') + '</button></li>';
    }).join('') + '</ul></section><section class="sec"><h2 class="pad">Coming next</h2><ul class="rows top13"><li class="rw"><p class="g">' + h(T.next) + '</p>' + live('ask', 'next', 'span') + '</li></ul></section>';
};
