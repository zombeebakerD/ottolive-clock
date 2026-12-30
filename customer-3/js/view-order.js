/* Order ahead: days, menu, one bake up close, basket, and a practice checkout that charges nothing. */
var CATS = [['all', 'All'], ['pastries', 'Pastries'], ['buns', 'Buns'], ['bread', 'Bread'], ['savoury', 'Savoury'], ['sweet', 'Sweet'], ['vegan', 'Vegan']];
var AVOID = [['gluten', 'Gluten'], ['milk', 'Milk'], ['eggs', 'Eggs'], ['nuts', 'Tree nuts'], ['peanuts', 'Peanuts'], ['soya', 'Soya'], ['sesame', 'Sesame'], ['sulphites', 'Sulphites'], ['mustard', 'Mustard'], ['fish', 'Fish']];
var MOST = 12, menuCat = 'all'; // 12 of each at most, the same as the real order page. A few bakes have a lower limit for each day
function most(p) { return p.rule && p.rule.most || MOST; }
function avoidName(k) { return AVOID.filter(function (a) { return a[0] === k; })[0][1].toLowerCase(); }

/* ---------- what someone avoids: the same warning on the menu, the usual order, a bake, the basket and the offers ---------- */
function clash(p) { return state.avoid.filter(function (a) { return p.hide.indexOf(a) >= 0; }); }
function hidden(p) { return clash(p).length > 0; }
/* "Contains" is an ingredient, "some versions contain" is an ingredient in some of them, and "may contain" is the maker's own warning. They are never mixed up.
   Bakes with tree nuts are also kept from people who avoid peanuts. Nobody has said they have peanuts in, so that is not what it says. */
function clashLine(p, short) {
  var had = { y: [], s: [], m: [], '': [] }; clash(p).forEach(function (a) { had[mark(p, a)].push(avoidName(a)); });
  var said = [['y', 'contains '], ['s', 'some versions contain '], ['m', 'may contain ']].filter(function (x) { return had[x[0]].length; }).map(function (x) { return x[1] + list(had[x[0]]); });
  var t = said.length ? list(said) + (short ? '' : ', which you avoid') + '.' : '';
  if (had[''].length && state.avoid.indexOf('nuts') < 0) t += (t ? ' It also contains' : 'contains') + ' tree nuts' + (short ? '.' : ', so we flag it for peanuts too, to be careful.');
  return t && t.charAt(0).toUpperCase() + t.slice(1);
}
function clashNote(p, short) { var t = clashLine(p, short); return t ? '<p class="s13 semi bad">' + t + '</p>' : ''; }

/* the day they are collecting. If the one they were looking at has gone, remember that so it can be said out loud. */
function orderDays() { return SHOP.collectDays(8, clock()); } // eight days to pick from, like the real order page
function orderDay() {
  var d = orderDays(); if (!basketCount()) state.moved = '';
  if (d.indexOf(state.day) < 0) { if (state.day && basketCount()) state.moved = state.day; state.day = d[0]; }
  return state.day;
}
function movedLine() { return state.moved ? '<p class="s13 semi bad" role="status" id="movedline">It’s too late for ' + SHOP.long(state.moved) + ' now, so this is for ' + SHOP.long(state.day) + '.</p>' : ''; }
function sizeName(s) { return /^\d+ for/.test(s.label) ? 'Pack of ' + parseInt(s.label, 10) : s.label; }
function pval(p) { return p.sizes.length > 1 ? money(p.sizes[0].p) + ' each' : money(p.sizes[0].p); }
function are(name) { return /(rolls|buns)$/i.test(name) ? 'are' : 'is'; }

VIEWS.order = function () {
  return '<div class="page" style="padding-bottom:0"><div class="lead"><h1 tabindex="-1">Order ahead</h1><p>Order by 11:55pm the day before you collect.</p></div>' + part('myorder') + '<h2 class="vh">Collection day</h2>' + part('days') + part('usual') + '</div>' +
    '<div class="tools pad">' + part('cats') + '</div><div class="pad">' + part('menu') + '</div>' + part('bar');
};
PART.days = function (inBasket) {
  var now = orderDay();
  return '<div class="chips" role="radiogroup" aria-label="Collection day">' + orderDays().map(function (d) { return '<button type="button" class="chip two" data-act="day" data-id="' + d + '"' + radio(d === now) + '>' + SHOP.short(d) + '<small>' + SHOP.clock(SHOP.hours(d)[0]) + ' to ' + SHOP.clock(SHOP.hours(d)[1]) + '</small></button>'; }).join('') + '</div>' + movedLine() + (inBasket ? '<p class="s13 soft" style="margin-top:8px">Order by 11:55pm the day before. On Sundays the shop is open 9am to 1pm, no pre-orders.</p>' : '');
};
ACT.day = function (b) { state.day = b.dataset.id; state.moved = ''; saveState(); refresh('days', 'usual', 'menu', 'bar', 'basket', 'paybar'); };

/* ---------- orders still to be collected: on Home, on this page and on your page, until the shop shuts that day ---------- */
function toCollect() {
  var t = SHOP.now(clock());
  return state.orders.filter(function (o) { var h = SHOP.hours(o.day); return o.day > t.iso || (o.day === t.iso && h && t.min < h[1]); }).sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; });
}
function orderItems(o) { return o.items.filter(function (x) { return BY[x.id]; }).map(function (x) { return x.q + '\u00a0×\u00a0' + esc(BY[x.id].name); }).concat(o.tote ? [o.tote + '\u00a0×\u00a0Tote\u00a0bag'] : []).join(', '); }
function orderPic(o) { return o.items.length && BY[o.items[0].id] ? pic(o.items[0].id) : pic('tote'); }
/* the short line on Home's photo */
function orderPill() {
  var o = toCollect()[0]; if (!o) return ''; var t = SHOP.now(clock()), h = SHOP.hours(o.day), w = SHOP.when(o.day, t.iso);
  return '<button type="button" class="pill mybag" data-act="myorder" data-id="' + o.no + '">' + ic('bag', 'sm') + '<span>Your order: ' + (w === 'today' && t.min >= h[0] ? 'today until ' + SHOP.clock(h[1]) : (w === 'today' || w === 'tomorrow' ? w : SHOP.short(o.day)) + ', from ' + SHOP.clock(h[0])) + '</span>' + ic('next', 'sm') + '</button>';
}
PART.myorder = function () {
  return toCollect().slice(0, 3).map(function (o) { return '<button type="button" class="mini mine" data-act="myorder" data-id="' + o.no + '">' + orderPic(o) + '<span class="grow"><span class="h3">Your order</span><span class="s13 semi">' + SHOP.long(o.day) + ', from ' + SHOP.clock(SHOP.hours(o.day)[0]) + '</span><span class="s13 soft">' + orderItems(o) + '</span></span>' + ic('next', 'sm') + '</button>'; }).join('');
};
ACT.myorder = function (b) {
  var o = state.orders.filter(function (x) { return x.no === b.dataset.id; })[0]; if (!o) return; var h = SHOP.hours(o.day), ahead = toCollect().indexOf(o) >= 0;
  sheet(ahead ? 'Your order' : 'A past order', '<div class="stack"><div><p class="semi">' + SHOP.long(o.day) + (h ? ', ' + SHOP.clock(h[0]) + ' to ' + SHOP.clock(h[1]) : '') + '</p><p>5 Bellstone, Shrewsbury SY1 1HU</p><p class="soft brk">Order ' + o.no + ', in the name of ' + esc(o.name) + '</p></div>' +
    '<ul class="sums">' + o.items.filter(function (x) { return BY[x.id]; }).map(function (x) { var l = lineOf(x); return '<li><span>' + x.q + ' × ' + esc(l.p.name) + (l.p.sizes.length > 1 ? ', ' + sizeName(l.s).toLowerCase() : '') + '</span><span>' + money(l.sum) + '</span></li>'; }).join('') + (o.tote ? '<li><span>' + o.tote + ' × Tote bag</span><span>' + money(o.tote * TOTE) + '</span></li>' : '') + (o.bag ? '<li><span>Carrier bag</span><span>' + money(BAG) + '</span></li>' : '') + '<li class="semi"><span>Total</span><span>' + money(o.sum) + '</span></li></ul>' +
    (o.note ? '<p class="brk"><b>Your note:</b> ' + esc(o.note) + '</p>' : '') + (o.items.length ? '<h3>Allergens in this order</h3>' + basketAllergens(o.items.filter(function (x) { return BY[x.id]; }), true) : '') +
    '<p class="s13 soft">' + (ahead ? 'Need a change? Email <a href="mailto:hello@ottolive.co.uk">hello@ottolive.co.uk</a> by 11:55pm the day before. ' : '') + 'A practice order. Nothing was charged and the shop hasn’t received it.</p></div>', '<button type="button" class="btn wide" data-act="shut">Done</button>');
};

/* ---------- the usual, or the last order again: bakes and tote bags ---------- */
var USUAL = { items: [{ id: 'house', s: 0, q: 1 }, { id: 'croissant', s: 0, q: 2 }], tote: 0 };
function usualOrder() { var o = state.orders[0]; return o ? { items: o.items.filter(function (x) { return BY[x.id]; }), tote: o.tote || 0, last: true } : me() && me().sample ? USUAL : null; }
PART.usual = function () {
  var u = usualOrder(); if (!u || basketCount() || !(u.items.length || u.tote)) return '';
  var sum = u.items.reduce(function (a, x) { return a + lineOf(x).sum; }, u.tote * TOTE), warn = '';
  u.items.forEach(function (x) { var t = clashLine(BY[x.id]) || SHOP.why(BY[x.id], orderDay()); if (t) warn += '<p class="s13 semi bad">' + esc(BY[x.id].name) + ': ' + t.charAt(0).toLowerCase() + t.slice(1) + '</p>'; });
  return '<section class="mini usual" style="margin:0">' + (u.items.length ? pic(u.items[0].id) : pic('tote')) + '<div class="grow"><h2 class="h3">' + (u.last ? 'Same as last time' : 'Your usual') + '</h2><p class="s13 soft">' + u.items.map(function (x) { return x.q + ' × ' + esc(BY[x.id].name); }).concat(u.tote ? [u.tote + ' × Tote bag'] : []).join('<br>') + '</p>' + warn + '</div><button type="button" class="btn small" data-act="usual" aria-label="Add ' + money(sum) + ', ' + (u.last ? 'the same again' : 'your usual') + '">Add ' + money(sum) + '</button></section>';
};
ACT.usual = function () {
  var u = usualOrder(); u.items.forEach(function (x) { put(x.id, x.s, x.q); }); state.tote = Math.min(TOTE_MAX, state.tote + u.tote);
  saveState(); refresh('usual', 'menu', 'bar', 'count'); say(u.last ? 'The same again is in the basket.' : 'Your usual is in the basket.');
};

/* ---------- the menu ---------- */
PART.cats = function () {
  var n = state.avoid.length;
  return '<div class="chips"><button type="button" class="chip" data-act="avoid" aria-label="' + (n ? 'Avoiding ' + n + ', change what to hide' : 'Allergens to avoid') + '">' + ic('filter', 'sm') + (n ? 'Avoiding ' + n : 'Avoid') + '</button>' + CATS.map(function (c) { return '<button type="button" class="chip" data-act="cat" data-id="' + c[0] + '" aria-pressed="' + (menuCat === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>';
};
ACT.cat = function (b) { menuCat = b.dataset.id; refresh('cats', 'menu'); var top = $('[data-part=menu]').getBoundingClientRect().top + scrollY - $('#top').offsetHeight - $('.tools').offsetHeight; if (scrollY > top) scrollTo(0, top); };

function tile(p) {
  var why = SHOP.why(p, orderDay()), n = state.basket.filter(function (x) { return x.id === p.id; }).reduce(function (a, x) { return a + x.q; }, 0), full = p.sizes.length < 2 && n >= most(p);
  return '<li class="item' + (why ? ' off' : '') + '"><button type="button" class="open" data-act="bake" data-id="' + p.id + '">' + pic(p.id) + '<span class="b" style="display:block"><span class="h3">' + esc(p.name) + '</span><span class="al">' + esc(p.short) + '</span></span></button>' +
    (p.tag && !why ? '<span class="tag">' + p.tag + '</span>' : '') +
    (why ? '<p class="why">' + pval(p) + '<br><span class="soft" style="font-weight:400">' + why + '</span></p>' : '<div class="f"><b>' + pval(p) + (full ? '<small>That’s the most you can order</small>' : '') + '</b><button type="button" class="add" data-act="add" data-id="' + p.id + '"' + (full ? ' disabled' : '') + ' aria-label="Add ' + esc(p.name) + (n ? ', ' + n + ' in the basket' : '') + '"><i>' + (n || ic('plus', 'sm')) + '</i></button></div>') + '</li>';
}
/* the shop's own short line about traces, with the full wording one tap inside it. Used where the full wording has a page of its own. */
function traceFold() { return '<details class="more"><summary><span>' + TRACE_SHORT + '</span>' + ic('down', 'sm') + '</summary><p>' + TRACE_LONG + '</p></details>'; }
/* "12 bakes here don't list milk. We're hiding 28 that contain it or may contain it." and what that does not promise */
function hidingLine(gone, left, change) {
  var a = list(state.avoid.map(avoidName), true), one = left === 1, also = state.avoid.indexOf('peanuts') >= 0 && state.avoid.indexOf('nuts') < 0 ? ', and bakes with tree nuts to be careful' : '';
  return '<p>' + (!left ? '<b>Every bake here is hidden.</b> ' + (gone === 1 ? 'It contains' : 'They contain') + ' or may contain ' + a + also + '.' :
    '<b>' + plural(left, 'bake') + ' here ' + (one ? 'doesn’t' : 'don’t') + ' list ' + a + '.</b> ' + (gone ? 'We’re hiding ' + gone + ' that contain' + (gone === 1 ? 's' : '') + ' or may contain ' + (state.avoid.length > 1 ? 'them' : 'it') + also + '. ' : '') + 'That doesn’t make ' + (gone ? 'the rest' : one ? 'it' : 'them') + ' safe for you.') + (change || '') + '</p>' + traceFold();
}
PART.menu = function () {
  var all = PRODUCTS.filter(function (p) { return !(p.rule && p.rule.hide); }), show = all.filter(function (p) { return !hidden(p); }), out = '', any = false;
  if (state.avoid.length) out += '<div class="warnline" style="margin-top:8px">' + ic('info') + '<div class="grow">' + hidingLine(all.length - show.length, show.length, ' <button type="button" class="link inl" data-act="avoid">Change</button>') + '</div></div>';
  CATS.slice(1).forEach(function (c) {
    if (menuCat !== 'all' && menuCat !== c[0]) return;
    var l = show.filter(function (p) { return p.cat === c[0]; }); if (!l.length) return; any = true;
    out += '<h2 class="cat">' + c[1] + '</h2><ul class="grid">' + l.map(tile).join('') + '</ul>';
  });
  if (!any) out += '<section class="card" style="margin-top:21px"><h2 class="h3">Nothing left to show here</h2><p class="soft" style="margin-top:5px">Every bake in this group contains or may contain something you avoid. ' + WORDING.askUs + '</p><button type="button" class="btn soft wide" style="margin-top:16px" data-act="avoid">Change what I avoid</button></section>';
  return out;
};
PART.bar = function () { var n = basketCount(); return n ? '<div class="basketbar"><button type="button" class="btn" data-act="basket"><span>' + plural(n, 'item') + '</span><span>View basket</span><span>' + money(basketSum()) + '</span></button></div>' : ''; };

function put(id, s, q) { var x = state.basket.filter(function (y) { return y.id === id && y.s === s; })[0]; if (x) x.q = Math.min(most(BY[id]), x.q + q); else if (q > 0) state.basket.push({ id: id, s: s, q: Math.min(most(BY[id]), q) }); state.basket = state.basket.filter(function (y) { return y.q > 0; }); }
ACT.add = function (b) {
  var p = BY[b.dataset.id], x = state.basket.filter(function (y) { return y.id === p.id; })[0]; if (p.sizes.length > 1) return ACT.bake(b);
  if (x && x.q >= most(p)) return;
  put(p.id, 0, 1); saveState(); refresh('usual', 'menu', 'bar', 'count'); var a = $('[data-act=add][data-id="' + p.id + '"]'); if (a) a.classList.add('pop');
};

/* ---------- choosing what to avoid ---------- */
ACT.avoid = function () {
  sheet('What do you avoid?', '<p class="soft">We’ll hide bakes that contain it, or may contain it.</p><div style="margin:16px 0">' + part('avoid') + '</div><div class="warnline">' + ic('info') + '<div class="grow"><p>Hiding a bake doesn’t make the rest safe for you. ' + WORDING.seriousAllergy + '</p>' + traceFold() + '</div></div>', '<button type="button" class="btn wide" data-act="shut">Done</button>');
};
PART.avoid = function () { return '<div class="chips wrap" role="group" aria-label="What I avoid">' + AVOID.map(function (a) { return '<button type="button" class="chip" data-act="avoidit" data-id="' + a[0] + '" aria-pressed="' + (state.avoid.indexOf(a[0]) >= 0) + '">' + a[1] + '</button>'; }).join('') + '</div>'; };
ACT.avoidit = function (b) { var i = state.avoid.indexOf(b.dataset.id); if (i < 0) state.avoid.push(b.dataset.id); else state.avoid.splice(i, 1); saveState(); refresh('avoid', 'cats', 'menu', 'usual', 'allergens'); };

/* ---------- one bake, with everything the law and people with allergies need ---------- */
function capital(t) { return esc(t.charAt(0).toUpperCase() + t.slice(1)); }
function bakeFacts(p) {
  var ing = p.ingr.length ? p.ingr.map(function (i) { return (i.v ? '<h4>' + esc(i.v) + '</h4>' : '') + '<p>' + ingredients(i.t) + '</p>'; }).join('') : '<p>We don’t have a written ingredients list for this one yet. ' + WORDING.askUs + '</p>';
  if (p.extra && p.extra.length) ing = '<p class="semi">Also contains ' + esc(list(p.extra)) + '.' + (p.extraSome ? ' Some flavours contain ' + esc(p.extraSome) + '.' : '') + '</p>' + ing;
  if (p.gap) ing += '<p class="s13">' + p.gap + '</p>';
  return { ing: ing + '<p class="s13 soft">' + WORDING.recipesChange + '</p>', may: '<p>' + (p.may ? '<b>' + esc(p.may) + '</b> ' : '') + TRACE + '</p><p>' + WORDING.seriousAllergy + '</p>', flour: p.flour ? '<p>' + esc(p.flour) + '</p><a class="link" href="#flour">Folic acid and the law</a>' : '' };
}
var pickS, pickQ, pickP;
/* old: this is one of yesterday's loaves on the offers page, so show its own price and hold it instead of adding it to an order */
ACT.bake = function (b) {
  var p = BY[b.dataset.id], old = b.dataset.v ? shelf().list.filter(function (x) { return x.id === b.dataset.v; })[0] : null, f = bakeFacts(p);
  pickS = 0; pickQ = 1; pickP = p;
  var price = old ? money(old.p) + ' <span class="soft" style="font-weight:400">day-old, fresh is ' + money(p.sizes[0].p) + '</span>' : p.sizes.length > 1 ? money(p.sizes[0].p) + ' each, or ' + p.sizes[1].label : money(p.sizes[0].p);
  open('sheet', p.name, '<div class="body" style="padding-top:0"><div class="shot">' + pic(p.id, true, p.name) + '<div class="xx">' + xbtn() + '</div></div><div class="row between" style="align-items:flex-start"><h2>' + (old ? 'Day-old ' : '') + esc(p.name) + '</h2>' + heart(p.id) + '</div>' +
    '<p class="semi" style="margin-top:3px">' + price + '</p><p style="margin-top:10px">' + esc(p.blurb) + '</p>' +
    '<div class="wash" style="margin:16px 0"><p class="s13 semi soft">Allergens</p><p class="semi">' + capital(p.line) + '</p>' + clashNote(p) + '<p class="s13" style="margin-top:5px">' + (old ? 'Ask us which loaf it is and what is in it before you buy.' : WORDING.askUs) + '</p></div>' +
    (p.pick && !old ? '<p class="s13" style="margin-bottom:16px">' + p.pick + '</p>' : '') +
    (p.sizes.length > 1 && !old ? '<div style="margin-bottom:16px">' + part('size') + '</div>' : '') +
    fold('Ingredients', f.ing) + fold('May contain and traces', f.may) + (f.flour ? fold('The flour we use', f.flour) : '') +
    (p.rule && !old ? fold('When you can get it', '<p>' + (p.rule.days ? SHOP.why(p, '2001-01-01') + ' There are ' + p.rule.most + ' to order ahead for each day, and we keep a few back for the shop.' : SHOP.why(p, '2000-01-01')) + '</p>') : '') + '</div><div class="bar">' +
    (old ? part('holdbar', old.id) : part('addbar')) + '</div>', function () { refresh('saved'); });
};
function heart(id) { var on = state.fav.indexOf(id) >= 0; return '<button type="button" class="x" data-act="fav" data-id="' + id + '" aria-pressed="' + on + '" aria-label="Save ' + esc(BY[id].name) + '"><i>' + ic('heart', on ? 'fill' : '') + '</i></button>'; }
ACT.fav = function (b) { var id = b.dataset.id, i = state.fav.indexOf(id); if (i < 0) state.fav.push(id); else state.fav.splice(i, 1); saveState(); b.outerHTML = heart(id); var n = $('[data-act=fav][data-id="' + id + '"]', topDialog() || document); if (n) n.focus({ preventScroll: true }); say(i < 0 ? 'Saved to your page.' : 'Taken off your page.'); };
PART.size = function () { return '<div class="chips wrap" role="radiogroup" aria-label="How many">' + pickP.sizes.map(function (s, i) { return '<button type="button" class="chip" data-act="size" data-id="' + i + '"' + radio(i === pickS) + '>' + sizeName(s) + ', ' + money(s.p) + '</button>'; }).join('') + '</div>'; };
ACT.size = function (b) { pickS = +b.dataset.id; refresh('size', 'addbar'); };
function stepper(act, id, q, name, min, max) { return '<span class="step"><button type="button" data-act="' + act + '" data-id="' + id + '" data-v="-1" aria-label="One less ' + esc(name) + '"' + (q <= min ? ' disabled' : '') + '>' + ic('minus', 'sm') + '</button><output aria-live="polite">' + q + '</output><button type="button" data-act="' + act + '" data-id="' + id + '" data-v="1" aria-label="One more ' + esc(name) + '"' + (q >= max ? ' disabled' : '') + '>' + ic('plus', 'sm') + '</button></span>'; }
function inBasket(p, s) { var x = state.basket.filter(function (y) { return y.id === p.id && y.s === s; })[0]; return x ? x.q : 0; }
PART.addbar = function () {
  var p = pickP, day = orderDay(), why = SHOP.why(p, day), room = most(p) - inBasket(p, pickS), to;
  if (why) { // not on the day they've picked: offer the first day it is
    to = orderDays().filter(function (d) { return !SHOP.why(p, d); })[0];
    return '<p class="semi">' + why + '</p>' + (to ? '<button type="button" class="btn wide" style="margin-top:10px" data-act="orderfor" data-id="' + to + '">Order it for ' + SHOP.short(to) + '</button>' + (basketCount() ? '<p class="s13 soft" style="margin-top:8px">That moves your whole order to ' + SHOP.long(to) + '.</p>' : '') : '');
  }
  if (room < 1) return '<p class="semi">You have ' + most(p) + ' in your basket. That’s the most you can order' + (p.rule && p.rule.most ? ' for one day' : ' here') + '.</p>';
  pickQ = Math.min(pickQ, room);
  return '<div class="row">' + stepper('pickq', 'n', pickQ, p.name, 1, room) + '<button type="button" class="btn grow" data-act="addpick">Add ' + money(p.sizes[pickS].p * pickQ) + '</button></div>' + (p.rule && (p.rule.days || p.rule.most) ? '<p class="s13 soft" style="margin-top:8px">' + (p.rule.days ? 'For ' + SHOP.long(day) + '. ' : '') + (p.rule.most ? p.rule.most + ' at most for one day.' : '') + '</p>' : '');
};
ACT.pickq = function (b) { pickQ = Math.max(1, Math.min(most(pickP) - inBasket(pickP, pickS), pickQ + +b.dataset.v)); refresh('addbar'); };
ACT.orderfor = function (b) { state.day = b.dataset.id; state.moved = ''; saveState(); refresh('addbar', 'days', 'usual', 'menu', 'bar'); focusOn($('[data-act=addpick]')); say('Collecting on ' + SHOP.long(state.day) + '.'); };
ACT.addpick = function () {
  var n = pickP.name, warn = clashLine(pickP);
  put(pickP.id, pickS, pickQ); saveState();
  shut(null, function () { refresh('usual', 'menu', 'bar', 'count'); say(n + ' ' + are(n) + ' in your basket.' + (warn ? ' ' + warn : '')); });
};

/* ---------- basket and practice checkout ---------- */
var shownDay = ''; // the collection day printed in the open basket
ACT.basket = function () { open('full', 'Your basket', '<div class="htop"><h2>Your basket</h2>' + xbtn() + '</div><div class="body">' + part('basket') + '</div>' + part('paybar'), function () { refresh('myorder', 'usual', 'days', 'menu', 'bar', 'count'); }); };
PART.basket = function () {
  var day = shownDay = orderDay(), T = state.typed; if (!basketCount()) return '<section class="card"><h3>It’s empty</h3><p class="soft" style="margin-top:5px">Add something from the menu and it’ll show up here.</p><button type="button" class="btn soft wide" style="margin-top:16px" data-act="shut">Back to the menu</button></section>';
  var h = SHOP.hours(day);
  return '<div class="loose"><section class="card" style="padding-block:8px">' + state.basket.map(function (x) {
    var l = lineOf(x), w = SHOP.why(l.p, day);
    return '<div class="line">' + pic(x.id) + '<div class="grow"><p class="semi" style="line-height:1.3">' + esc(l.p.name) + '</p><p class="s13 soft">' + (l.p.sizes.length > 1 ? sizeName(l.s) + ', ' : '') + money(l.sum) + '</p>' + (w ? '<p class="s13 semi bad">' + w + '</p>' : '') + clashNote(l.p) + '</div>' + stepper('qty', x.id + ':' + x.s, x.q, l.p.name, 0, most(l.p)) + '</div>'; }).join('') +
    '<div class="line">' + pic('tote') + '<div class="grow"><p class="semi" style="line-height:1.3">Tote bag</p><p class="s13 soft">' + money(TOTE) + ' each, 3 at most</p></div>' + stepper('tote', 't', state.tote, 'tote bag', 0, TOTE_MAX) + '</div></section>' +
    (state.basket.length ? '<section class="card stack"><h3>What’s in it</h3>' + basketAllergens(state.basket) + '</section>' : '') +
    '<section class="card stack"><h3>Collect on ' + SHOP.long(day) + '</h3>' + part('days', 'in') + '<p class="s13 soft">From 5 Bellstone, between ' + SHOP.clock(h[0]) + ' and ' + SHOP.clock(h[1]) + '.</p>' +
      '<form data-form="bag" class="stack"><label class="field"><span>Name for the bag</span><input id="bag-name" maxlength="40" autocomplete="off" enterkeyhint="next" value="' + esc(T['bag-name'] != null ? T['bag-name'] : me() ? me().name : '') + '"><small class="err" id="bag-err" role="alert"></small></label>' +
      '<label class="field"><span>Note for the bakery</span><textarea id="bag-note" maxlength="200" placeholder="Allergy? Tell us in the note.">' + esc(T['bag-note'] || '') + '</textarea></label></form>' + state.basket.map(function (x) { return BY[x.id].pick ? '<p class="s13">' + BY[x.id].pick + '</p>' : ''; }).join('') + part('bagask') + '<p class="s13 soft">The real page also asks for your mobile and email.</p></section>' +
    '<p class="s13 soft lead">Stock for this day is checked when you pay. If anything has run out we will tell you before you are charged, or refund that item.</p></div>';
};
/* the same question as the real order page. Nothing is picked for them. */
PART.bagask = function () {
  return '<p class="s13 semi" id="bagq" style="margin-bottom:8px">Would you like a carrier bag?</p><div class="chips wrap" role="radiogroup" aria-labelledby="bagq">' + [['add', 'Add a bag, ' + BAG + 'p'], ['no', 'No bag needed']].map(function (x, i) {
    return '<button type="button" class="chip" data-act="bagask" data-id="' + x[0] + '"' + radio(state.bag === x[0], !state.bag && !i) + '>' + x[1] + '</button>'; }).join('') + '</div><small class="err" id="bagq-err" role="alert"></small>';
};
ACT.bagask = function (b) { state.bag = b.dataset.id; saveState(); refresh('bagask', 'paybar'); };
PART.paybar = function () {
  if (!basketCount()) return ''; var day = orderDay(), bad = state.basket.filter(function (x) { return SHOP.why(BY[x.id], day); });
  return '<div class="paybar"><button type="button" class="btn wide" data-act="place"' + (bad.length ? ' disabled' : '') + '><span>Place practice order</span><span>' + money(basketSum()) + '</span></button><p class="s13 ' + (bad.length ? 'semi bad' : 'soft') + '">' +
    (bad.length ? list(bad.map(function (x) { return esc(BY[x.id].name); })) + ' can’t be collected that day. Pick another day, or take ' + (bad.length > 1 ? 'them' : 'it') + ' out.' : 'Nothing is charged and nothing is sent.') + '</p></div>';
};
ACT.qty = function (b) { var a = b.dataset.id.split(':'); put(a[0], +a[1], +b.dataset.v); saveState(); refresh('basket', 'paybar'); };
ACT.tote = function (b) { state.tote = Math.max(0, Math.min(TOTE_MAX, state.tote + +b.dataset.v)); saveState(); refresh('basket', 'paybar'); };
function basketAllergens(items, after) {
  var seen = {};
  return '<ul class="tight">' + items.filter(function (x) { return seen[x.id] ? false : (seen[x.id] = true); }).map(function (x) { var p = BY[x.id]; return '<li><b class="semi">' + esc(p.name) + '</b><span class="s13" style="display:block">' + capital(p.line) + '</span>' + clashNote(p) + '</li>'; }).join('') + '</ul><div class="folds">' + traceFold() + flourFold(items) + '</div><p class="s13 semi">' + (after ? WORDING.recipesChange : WORDING.askUs) + '</p>';
}
/* the law's line about flour, and which of these bakes it is in when it isn't all of them */
function flourFold(items) {
  var ids = items.map(function (x) { return x.id; }).filter(function (id, i, l) { return l.indexOf(id) === i; }), f = ids.filter(function (id) { return BY[id].flour; }); if (!f.length) return '';
  return '<details class="more"><summary><span>' + WORDING.folicTitle + '</span>' + ic('down', 'sm') + '</summary><p>' + esc(BY[f[0]].flour) + (f.length < ids.length ? ' That’s in the ' + esc(list(f.map(function (id) { return BY[id].name; }))) + '.' : '') + '</p></details>';
}
ACT.place = function () {
  var was = shownDay;
  if (orderDay() !== was) { refresh('basket', 'paybar'); var m = $('#movedline', topDialog()); if (m) { m.scrollIntoView({ block: 'center' }); focusOn(m); } return say('It’s too late for ' + SHOP.day(was) + ' now. Check the new day, then place it.'); }
  var i = $('#bag-name'), name = i.value.trim();
  if (!name) return wrong(i, 'We need a name to write on the bag.');
  if (!state.bag) { $('#bagq-err').textContent = 'Tell us if you’d like a carrier bag.'; var ask = $('[data-part=bagask]'); ask.scrollIntoView({ block: 'center' }); $('button', ask).focus({ preventScroll: true }); return; }
  var o = { no: 'T' + (101 + state.orders.length), day: was, items: state.basket.slice(), tote: state.tote, bag: state.bag === 'add', sum: basketSum(), name: name, note: $('#bag-note').value.trim() }, d = topDialog();
  state.orders.unshift(o); state.basket = []; state.tote = 0; state.bag = ''; state.moved = ''; delete state.typed['bag-name']; delete state.typed['bag-note']; saveState();
  var legal = (o.items.length ? 'Freshly baked for you, so the 14-day cancellation right does not apply' + (o.tote ? ' to the bakes. It does apply to the tote bag.' : '.') : 'You have the usual 14 days to change your mind about a tote bag.');
  $('.body', d).innerHTML = '<div class="loose"><section class="card stack" style="text-align:center">' + (o.items.length ? '<div class="bagged">' + o.items.slice(0, 3).map(function (x) { return '<span>' + pic(x.id, true) + '</span>'; }).join('') + '</div>' : '<div class="okring">' + ic('check') + '</div>') + '<h2 tabindex="-1" id="placed">Practice order placed</h2><p class="brk">In the real app, a bag for <b>' + esc(o.name) + '</b> would be ready on ' + SHOP.long(o.day) + ', from ' + SHOP.clock(SHOP.hours(o.day)[0]) + '.</p><p class="s13 soft">Order ' + o.no + ', ' + money(o.sum) + '. Nothing was charged and the shop hasn’t received it.</p><p class="semi">You’ll find it at the top of Home and Order.</p></section>' +
    '<section class="card stack"><h3>What you ordered</h3><ul class="tight">' + o.items.map(function (x) { var l = lineOf(x); return '<li>' + x.q + ' × ' + esc(l.p.name) + (l.p.sizes.length > 1 ? ', ' + sizeName(l.s).toLowerCase() : '') + '</li>'; }).join('') + (o.tote ? '<li>' + o.tote + ' × Tote bag</li>' : '') + (o.bag ? '<li>A carrier bag</li>' : '') + '</ul>' + (o.note ? '<p class="brk"><b>Your note:</b> ' + esc(o.note) + '</p>' : '') + '</section>' +
    (o.items.length ? '<section class="card stack"><h3>Allergens in this order</h3>' + basketAllergens(o.items, true) + '</section>' : '') +
    '<section class="card stack"><p>' + legal + ' Need a change? Email <a href="mailto:hello@ottolive.co.uk">hello@ottolive.co.uk</a> by 11:55pm the day before.</p><a class="btn soft wide" href="https://ottolive.co.uk/order" target="_blank" rel="noopener">Order for real on ottolive.co.uk ' + ic('out', 'sm') + '</a></section></div>';
  $('.paybar', d).innerHTML = '<button type="button" class="btn wide" data-act="shut">Done</button>'; $('.body', d).scrollTop = 0; $('.htop h2', d).textContent = 'Thank you'; $('#placed').focus({ preventScroll: true }); refresh('orders');
};
