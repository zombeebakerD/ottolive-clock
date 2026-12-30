'use strict';
/* Everything that opens over a tab. SHEET[name](arg) returns {t: title, body, foot, kind, cls}.
   kind: '' = glides up from the bottom, 'page' = full page with a back arrow, 'full' = covers everything. hero = starts with a photo. */
var SHEET = {}, MAIL = '<a href="mailto:hello@ottolive.co.uk">hello@ottolive.co.uk</a>';

function field(id, label, o) {
  o = o || {};
  var at = ' id="' + id + '" name="' + id + '" maxlength="' + (o.max || 80) + '" autocomplete="' + (o.auto || 'off') + '"' + (o.req ? ' aria-required="true"' : '') + ' aria-describedby="' + id + '-e"' + (o.ph ? ' placeholder="' + h(o.ph) + '"' : '');
  return '<div class="fld"><label for="' + id + '">' + label + (o.hint ? ' <small>' + o.hint + '</small>' : '') + '</label>' + (o.area ? '<textarea class="inp"' + at + '>' + h(o.v) + '</textarea>' : '<input class="inp" type="' + (o.type || 'text') + '" value="' + h(o.v) + '"' + (o.mode ? ' inputmode="' + o.mode + '"' : '') + at + '>') + '<span class="err" id="' + id + '-e" role="alert"></span></div>';
}
function mail(id, label, v, hint) { return field(id, label, { v: v, req: 1, type: 'email', mode: 'email', auto: 'email', max: 120, hint: hint }); }
function rowLink(a, t, more) { return '<li><button class="rw" data-a="' + a + '"' + (more || '') + '><span class="g">' + t + '</span>' + ic('right') + '</button></li>'; }
function algLine(b) { return '<p><b>Allergens:</b> ' + (b.alg ? h(b.alg) : 'please ask us.') + '</p>'; }
function warnBox(x) { return '<div class="warn">' + ic('warn') + '<div>' + x + '</div></div>'; }

/* ---------- one bake ---------- */
function ingredients(b) {
  return b.ing && b.ing.length ? b.ing.map(function (i) { return '<p>' + (i.t ? '<b>' + h(i.t) + ':</b> ' : '') + h(i.x) + '</p>'; }).join('') + '<p class="sm soft">Allergens are in capitals.</p>' : '<p>The full list is not in the app yet. Please ask us in the shop, or email ' + MAIL + '. Its allergens are above.</p>';
}
var FLOUR = { basque: 'This one is thickened with cornflour. The law on adding folic acid only covers wheat flour.', vollkorn: 'This loaf is 100% rye. The law on adding folic acid only covers wheat flour.', brown: 'Made without the flour that has folic acid added.', walnut: 'Made without the flour that has folic acid added.' };
function flourLine(b) { return b.flour ? h(cap(b.flour)) : FLOUR[b.k] || h(W.folic[2]); }
function bakeInfo(b) {
  var kk = T.keepFor[b.k], warm = !kk && T.warm.indexOf(b.c) >= 0;
  return acc('Ingredients', ingredients(b)) +
    acc('If you have a serious allergy', '<p>Please ask in the shop before you buy, or tell us in the note when you order and we will tell you what is safest.</p>') +
    acc('Flour and folic acid', '<p>' + flourLine(b) + '</p><button class="link" data-a="info" data-sec="flour">What the law adds to flour, and why</button>') +
    acc('Keep it fresh', '<p>' + h(T.keep[kk || b.c]) + '</p>' + (warm ? '<div>' + live('timer', 'warm', 'span') + '</div>' : '') + '<p class="sm soft">Draft wording, for the bakers to check.</p>');
}
var INSIDE = { rarebit: 'rarebit-inside', walnut: 'walnut-cut', baguette: 'baguette-cut' };
/* one line that says where it is today and when you can order it */
function statusLine(b) {
  var n = now(), s = C.status(b, n), d = theDay(), no = C.why(b, d), f = C.firstDay(b, n);
  var a = { ok: 'On the counter today. ', few: 'Last few on the counter today. ', gone: 'Sold out today. ', soon: 'On the counter from ' + (s.s === 'soon' ? opensAt(n.iso) : '') + '. ' }[s.s] || '';
  return a + (no ? (a && b.pre ? 'You can order it from ' + C.fmt(b.pre, 'long') + '.' : (/^Back/.test(no) ? 'Should be back ' + C.fmt(b.from, 'long') : cap(no)) + (b.c === 'vegan' && /^Back/.test(no) ? ', once our vegan butter arrives.' : '.')) : a ? '' : 'Order it for ' + C.fmt(d, 'long') + '.');
}
LIVE.foot = function (k) {
  var b = C.by[k], n = now(), d = theDay(), no = C.why(b, d), f = C.firstDay(b, n), busy = C.lines(S.bag).length || C.lines(S.bag, true).length, one = b.vars.length === 1;
  var rows = b.vars.map(function (v) { return '<div class="two"><p class="num">' + (one ? '<b class="ovo">' + C.gbp(v.p) + '</b>' : '<b class="ovo">' + C.gbp(v.p) + '</b> for ' + (v.l === 'Single' ? '1' : '4')) + '</p>' + (no ? '' : live('row', v.v, 'span')) + '</div>'; }).join('');
  if (!no) return rows + '<p class="sm soft">Collect ' + C.fmt(d, 'long') + ', from ' + opensAt(d) + ' <button class="link" data-a="pickday">Change day</button></p>';
  if (!busy) return rows + '<button class="btn" data-a="moveday" data-d="' + f + '" data-k="' + k + '" data-f="mv">Order for ' + C.fmt(f, 'long') + '</button>';
  var out = C.lines(S.bag).filter(function (l) { return C.why(l.b, f); });
  return rows + '<p class="sm">Your basket is for ' + C.fmt(d, 'long') + '.' + (out.length ? ' ' + h(C.list(out.map(function (l) { return l.b.n; }))) + (out.length > 1 ? ' are' : ' is') + ' not baked on ' + C.fmt(f, 'w') + ', so ' + (out.length > 1 ? 'they' : 'it') + ' would wait to one side.' : '') + '</p><button class="btn" data-a="moveday" data-d="' + f + '" data-k="' + k + '" data-f="mv">Move my basket to ' + C.fmt(f, 'long') + ' and add this</button>';
};
LIVE.stat = function (k) { return h(statusLine(C.by[k])); };
SHEET.item = function (k) {
  var b = C.by[k], c = S.avoid.length && hides(b) ? C.clash(b, S.avoid) : '';
  return { t: b.n, cls: 'it', hero: k, body: '<div class="hd first"><div><h2 tabindex="-1">' + h(b.n) + '</h2><p>' + h(b.d) + (T.say[k] ? ' ' + h(T.say[k]) : '') + '</p></div>' + live('bell', k, 'span') + '</div>' + (c ? warnBox('<p>You asked us to leave out ' + h(avoidWords()) + '. This one ' + h(c) + '.</p>') : '') + '<div class="box">' + algLine(b) + '<p class="sm soft">' + h(W.ask[1]) + '</p></div><p class="b">' + tag('Sample stock') + ' ' + live('stat', k, 'span') + '</p><div>' + bakeInfo(b) + '</div>' + (INSIDE[k] ? '<figure class="ins">' + pic(INSIDE[k], '(min-width:900px) 360px, 92vw', h(b.n) + ', cut open') + '</figure>' : ''), foot: '<div data-live="foot:' + k + '">' + LIVE.foot(k) + '</div>' };
};

/* ---------- all our bakes ---------- */
function askText() {
  var l = counterList().concat(BAKES.filter(function (b) { var s = C.status(b, now()).s; return !hides(b) && (s === 'ok' || s === 'few'); })), seen = {};
  return 'I am going to Ottolive. What would you like?\n\n' + l.filter(function (b) { return !seen[b.k] && (seen[b.k] = 1); }).slice(0, 14).map(function (b) { return b.n + ' ' + price(b); }).join('\n') + '\n\nAny allergies? Check ottolive.co.uk/allergens before you choose.';
}
function bakeRow(b) {
  var s = C.status(b, now()), got = s.s === 'ok' || s.s === 'few' || s.s === 'soon' || s.s === 'shut';
  return '<li class="bk"><button class="rw" data-a="item" data-k="' + b.k + '">' + pic(b.k) + '<span class="g"><b>' + h(b.n) + '</b><span class="sm soft">' + h(contains(b)) + '</span>' + (s.s === 'few' ? '<span class="sm b">Last few</span>' : s.s === 'off' ? '<span class="sm b">' + whenLine(b) + '</span>' : '') + '</span></button><div class="rt"><span class="num">' + price(b) + '</span>' + (got ? live('sm', b.vars[0].v, 'span') : live('bell', b.k, 'span')) + '</div></li>';
}
SHEET.counter = function () {
  var n = now(), p = C.phase(n), sale = p === 'open' || p === 'last', secs = [['Pastries and buns', ['pastry', 'buns', 'vegan']], ['Savoury', ['savoury']], ['Bread', ['bread']], ['Cakes and slices', ['sweet']]], none = true, jump = [];
  var body = secs.map(function (s) {
    var l = BAKES.filter(function (b) { return s[1].indexOf(b.c) >= 0 && !hides(b); }), gone = l.filter(function (b) { return C.status(b, n).s === 'gone'; }), rest = l.filter(function (b) { return gone.indexOf(b) < 0; }).sort(function (a, b) { return (C.status(a, n).s === 'off') - (C.status(b, n).s === 'off'); });
    if (!l.length) return ''; none = false;
    jump.push([s[1][0], s[0].replace(' and slices', '')]);
    return '<section class="gap" id="j-' + s[1][0] + '"><h2>' + s[0] + '</h2><ul>' + rest.map(bakeRow).join('') + '</ul>' + (gone.length ? acc('Sold out today: ' + h(C.list(gone.map(function (b) { return b.n; }))), '<ul>' + gone.map(bakeRow).join('') + '</ul>', 'quiet', 'gone-' + s[1][0]) : '') + '</section>';
  }).join('');
  return { t: 'All our bakes', kind: 'page', body: (sale ? '<p class="top13">' + tag('Sample stock') + ' ' + h(W.guess) + '</p>' + (none ? '' : '<p class="askw"><a class="add o" href="https://wa.me/?text=' + encodeURIComponent(askText()) + '" target="_blank" rel="noopener">Ask someone what they want</a> <span class="sm soft">Opens WhatsApp.</span></p>') : '<p class="top13">Tap the plus to order for ' + C.fmt(theDay(), 'long') + '.</p>') +
    (S.avoid.length ? '<p class="note sm">Bakes that list ' + h(avoidList()) + ', ' + orMay() + ', are left out. The rest can still contain traces. <button class="link" data-a="avoid">Change</button></p>' : '') + (none ? '<div class="empty"><h2>Nothing left to show</h2><p>Everything we bake lists something you avoid. Please ask us in the shop.</p></div>' : '<div class="row-x jump" role="group" aria-label="Jump to">' + jump.map(function (j, i) { return '<button class="chip" data-a="jump" data-j="' + j[0] + '"' + (i ? '' : ' aria-current="true"') + '>' + j[1] + '</button>'; }).join('') + '</div>' + body) };
};

/* ---------- pick a day ---------- */
function bigDays(none) {
  var n = now(), d = none ? '' : theDay();
  return '<div class="pick" role="radiogroup" aria-label="Collection day">' + C.orderDays(n).map(function (s, i) {
    var out = C.lines(S.bag).concat(C.lines(S.bag, true)).filter(function (l) { return C.why(l.b, s); });
    return '<button class="chip" type="button" role="radio" aria-checked="' + (s === d) + '" tabindex="' + (s === d || (none && !i) ? 0 : -1) + '" data-a="day" data-close="1" data-d="' + s + '" data-f="pick' + s + '"><span><b>' + C.fmt(s, 'long') + '</b>' + (out.length ? '<span class="sm">No ' + h(C.list(out.map(function (l) { return l.b.n; }), 'or')) + ' that day</span>' : '') + '</span><span class="sm">from ' + opensAt(s) + '</span></button>';
  }).join('') + '</div>';
}
SHEET.pickday = function () { return { t: 'Collection day', body: '<p>Tuesday to Saturday, from 5 Bellstone. Order by 11:55pm the day before.</p>' + bigDays() }; };

/* ---------- basket and practice checkout ---------- */
LIVE.lines = function () {
  return C.lines(S.bag).map(function (l) {
    return '<li class="ln">' + pic(l.b.k) + '<div><h2 class="h3">' + h(lineName(l.b, l.l)).replace('kornbrot', 'korn\u00adbrot') + '</h2>' + contents(l.b) + (T.say[l.b.k] ? '<p class="sm b">' + h(T.say[l.b.k]) + '</p>' : '') + '</div><div class="rt"><span class="num b">' + C.gbp(l.sum) + '</span>' + stepper(l.v) + '</div></li>';
  }).join('') + C.lines(S.bag, true).map(function (l) {
    return '<li class="ln side">' + pic(l.b.k) + '<div><h2 class="h3">' + l.q + '\u00a0×\u00a0' + h(lineName(l.b, l.l)) + '</h2><p class="al">Not baked on ' + C.fmt(theDay(), 'w') + ', so it waits to one side. ' + h(C.why(l.b, theDay())) + '.</p></div><div class="rt"><button class="add o" type="button" data-a="dropside" data-v="' + l.v + '" aria-label="Remove ' + h(l.b.n) + '">Remove</button></div></li>';
  }).join('');
};
LIVE.sum = function () {
  var g = S.bag, more = g.carrier === 'bag' || g.tote;
  return '<div class="sum num">' + (more ? '<div><span>' + plural(C.count(g), 'bake') + '</span><span>' + C.gbp(C.goods(g)) + '</span></div>' : '') + extras(g) + '<div class="tot"><span>Total</span><span>' + C.gbp(C.total(g)) + '</span></div></div>';
};
function extras(g) { return (g.carrier === 'bag' ? '<div><span>Carrier bag</span><span>' + C.gbp(C.BAG) + '</span></div>' : '') + (g.tote ? '<div><span>Tote bag' + (g.tote > 1 ? ' × ' + g.tote : '') + '</span><span>' + C.gbp(g.tote * C.TOTE) + '</span></div>' : ''); }
LIVE.bagpick = function () {
  var c = S.bag.carrier;
  return '<fieldset><legend class="lbl">Do you need a carrier bag? <small>30p</small></legend><div class="opt" role="radiogroup" aria-label="Carrier bag" aria-describedby="carrier-e"><button type="button" class="chip" role="radio" id="carrier" data-a="carrier" data-b="none" data-f="cn" tabindex="' + (c === 'bag' ? -1 : 0) + '" aria-checked="' + (c === 'none') + '">No, I have one</button><button type="button" class="chip" role="radio" data-a="carrier" data-b="bag" data-f="cb" tabindex="' + (c === 'bag' ? 0 : -1) + '" aria-checked="' + (c === 'bag') + '">Yes, 30p</button></div><span class="err" id="carrier-e" role="alert">' + (!c && carrierErr ? 'Please choose, so we pack it right' : '') + '</span></fieldset>';
};
var carrierErr = false;
LIVE.tote = function () {
  var q = S.bag.tote || 0;
  return '<div class="hd mid"><div><h2 class="h3">Ottolive tote bag</h2><p class="al">' + C.gbp(C.TOTE) + '</p></div>' + (q ? '<span class="step" role="group" aria-label="Tote bags"><button type="button" data-a="tote" data-d="-1" data-f="-tote" aria-label="One less tote bag">' + ic('minus', 's') + '</button><output class="num">' + q + '</output><button type="button"' + (q > 2 ? ' class="max"' : '') + ' data-a="tote" data-d="1" data-f="+tote" aria-label="One more tote bag">' + ic('plus', 's') + '</button></span>' : '<button type="button" class="add o" data-a="tote" data-d="1" data-f="+tote" aria-label="Add a tote bag">' + ic('plus', 's') + 'Add</button>') + '</div>';
};
SHEET.basket = function () {
  var n = now(), d = theDay(), q = C.count(S.bag), side = C.lines(S.bag, true), t = S.edit ? 'Changing order ' + S.edit : 'Your basket', gone = S.bag.shut, f = S.form;
  if (!q && !side.length) return S.edit ? { t: t, body: '<div class="empty"><h2>Nothing left in it</h2><p>Order ' + S.edit + ' has not changed yet.</p><button class="btn" data-a="leaveedit">Leave it as it was</button><button class="btn o" data-a="cancelask" data-no="' + S.edit + '">Cancel the order</button></div>' }
    : { t: t, body: '<div class="empty"><h2>Nothing in it yet</h2><p>Pick something for ' + C.fmt(d, 'long') + '.</p>' + (S.usual ? '<button class="btn" data-a="usual">Add my usual</button>' : '') + '<button class="btn o" data-a="tab" data-t="order">See the bakes</button></div>' };
  if (gone) return { t: t, kind: 'page', body: warnBox('<p><b>' + C.fmt(gone, 'long') + ' has closed for online orders.</b> Orders stop at 11:55pm the day before. Which day would you like instead?</p>') + bigDays(true) + '<section class="gap"><h2>In your basket</h2>' + live('lines', undefined, 'ul') + '</section>' };
  return { t: t, kind: 'page', body: (S.edit ? '<div class="note top13"><p>Order ' + S.edit + ' stays as it was until you save this.</p><button class="link" data-a="leaveedit">Leave it as it was</button></div>' : '') +
      '<div class="box top13"><div class="hd mid"><div><p class="b">Collect ' + C.fmt(d, 'long') + '</p><p class="sm soft">From ' + opensAt(d) + ', 5 Bellstone, Shrewsbury SY1 1HU</p></div><button class="link" data-a="pickday">Change</button></div></div>' + live('lines', undefined, 'ul') +
      '<button class="link" data-a="tab" data-t="order">' + ic('plus', 's') + 'Add more bakes</button><div class="box">' + live('tote') + '</div><form id="payform" novalidate class="gap">' + live('bagpick') +
      field('name', 'Name for the bag', { v: f.name || (S.me && S.me.name) || '', req: 1, auto: 'name', max: 60 }) + field('mob', 'Mobile', { v: f.mob, req: 1, type: 'tel', mode: 'tel', auto: 'tel', max: 20, hint: 'we only use it if something changes' }) + mail('email', 'Email for your receipt', f.email || (S.me && S.me.email) || '') +
      field('note', 'Anything we should know?', { v: S.bag.note, area: 1, hint: 'allergies, or how you like it', max: 200 }) + '</form>' + warnBox('<p><b>' + h(W.ask[0]) + '</b> ' + h(W.ask[1]) + '</p>') +
      '<p class="sm soft">Our bakes are made fresh for you, so the usual 14-day right to cancel does not apply to them. To change or cancel a real order, email ' + MAIL + ' by 11:55pm the day before and we will do our best. Doing it here in the app is a sample.</p><p class="sm soft">This is the practice version, so nothing is charged and nothing is sent. To order for real, <a href="https://ottolive.co.uk/order" target="_blank" rel="noopener">use our website</a>.</p>',
    foot: live('sum') + (q && side.length ? '<p class="sm">' + h(C.list(side.map(function (l) { return l.b.n; }))) + (side.length > 1 ? ' are' : ' is') + ' not in this order. We will leave ' + (side.length > 1 ? 'them' : 'it') + ' in your basket for another day.</p>' : '') + (q ? '<button class="btn" data-a="topay" data-f="topay">' + (S.edit ? 'Save the changes' : 'Place practice order') + '</button>' : '<p class="sm">Nothing in your basket is baked on ' + C.fmt(d, 'w') + '.</p><button class="btn" data-a="pickday">Choose another day</button>') };
};
function findOrder(no) { return S.orders.concat(S.past).filter(function (o) { return o.no === no; })[0]; }
function orderBox(o) {
  return '<div class="box"><ul>' + C.lines({ lines: o.lines }).map(function (l) { return '<li class="ln sml">' + pic(l.b.k) + '<div><h2 class="h3">' + l.q + '\u00a0×\u00a0' + h(lineName(l.b, l.l)) + '</h2>' + contents(l.b) + '</div><span class="num">' + C.gbp(l.sum) + '</span></li>'; }).join('') + '</ul><div class="sum num">' + extras(o) + '<div class="tot"><span>Total</span><span>' + C.gbp(o.total) + '</span></div></div>' + (o.note ? '<p><b>Your note:</b> ' + h(o.note) + '</p><p class="sm soft">A note does not make a bake safe. If you have an allergy, please speak to us before you eat it.</p>' : '') + '</div>';
}
/* a ready-filled Google Calendar page: opens only when tapped */
function calendar(o) {
  var d = o.d.replace(/-/g, ''), t = String(C.hours(o.d)[0]).padStart(2, '0'), e = encodeURIComponent;
  return '<a class="btn o" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=' + e('Collect from Ottolive') + '&amp;dates=' + d + 'T' + t + '0000/' + d + 'T' + t + '3000&amp;ctz=Europe%2FLondon&amp;location=' + e('Ottolive, 5 Bellstone, Shrewsbury SY1 1HU') + '&amp;details=' + e('Order ' + o.no + ' (practice)\n' + C.lines({ lines: o.lines }).map(function (l) { return l.q + ' x ' + lineName(l.b, l.l); }).join('\n')) + '">Put it in my Google Calendar</a>';
}
SHEET.done = function (no) {
  var o = findOrder(no), g = C.gap(now().iso, o.d), rest = C.lines(S.bag).concat(C.lines(S.bag, true));
  return { t: 'Order ' + no, kind: 'full', cls: 'ok', body: '<div class="band seeyou">' + tall('p-croissants', '50% 84%', true) + '<div class="lab"><h1 tabindex="-1">See you ' + (g === 1 ? 'tomorrow' : 'on ' + C.fmt(o.d, 'w')) + '</h1><p>Order ' + h(no) + (o.changed ? ' is changed, for ' : ' is in, for ') + h(o.name) + '. Collect on ' + C.fmt(o.d, 'long') + ' from ' + opensAt(o.d) + '.</p></div></div>' + (rest.length && !o.changed ? '<p class="note">Still in your basket, for ' + C.fmt(theDay(), 'long') + ': ' + h(C.list(rest.map(function (l) { return l.b.n; }))) + '. <button class="link" data-a="basket">View basket</button></p>' : '') + orderBox(o) + calendar(o) + '<p class="sm soft mid">This was a practice order. Nothing was charged and the bakery did not get it.</p>', foot: '<button class="btn" data-a="tab" data-t="today">Done</button>' };
};
SHEET.order = function (no) {
  var o = findOrder(no), n = now(), open_ = openOrders().indexOf(o) >= 0, can = open_ && C.inTime(n, o.d), warm = o.d === n.iso && C.lines({ lines: o.lines }).some(function (l) { return T.warm.indexOf(l.b.c) >= 0 && !T.keepFor[l.b.k]; });
  return { t: 'Order ' + no, body: '<p>' + (open_ ? 'Collect ' + (o.d === n.iso ? 'today, until ' + shutsAt(o.d) : C.fmt(o.d, 'long') + ', from ' + opensAt(o.d)) + '. ' + (member() ? 'Show your card at the till, or give the name ' + h(o.name) + '.' : 'Give the name ' + h(o.name) + ' at the till.') : 'For ' + C.fmt(o.d, 'long') + '.') + '</p>' + orderBox(o) +
    (warm ? '<div class="box"><h2 class="h3">Warm the pastries</h2><p class="sm soft">About 5 minutes at 160°C fan, when you get home.</p>' + live('timer', 'warm', 'span') + '</div>' : '') +
    (!open_ ? '<button class="btn" data-a="again" data-no="' + h(no) + '">Order this again</button>' : (o.d === n.iso ? '' : calendar(o)) + (can ? '<div class="opt"><button class="btn o" data-a="editorder" data-no="' + h(no) + '">' + (S.edit === no ? 'Carry on changing it' : 'Change it') + '</button><button class="btn o" data-a="cancelask" data-no="' + h(no) + '">Cancel it</button></div><p class="sm soft">Sample: change or cancel it here until ' + C.cutText(n, o.d) + '. For a real order, email ' + MAIL + ' by then and we will do our best.</p>' : '<p class="note sm">It is too late to change this one here. Email ' + MAIL + ' and we will do our best.</p>')) };
};
SHEET.cancelask = function (no) { return { t: 'Cancel order ' + no + '?', body: '<p>Practice: nothing was charged, so there is nothing to pay back.</p><button class="btn" data-a="cancelyes" data-no="' + h(no) + '">Yes, cancel it</button><button class="btn o" data-a="close">Keep my order</button>' }; };
/* before adding a usual or a past order that holds something they avoid */
SHEET.careful = function (a) {
  var l = C.lines({ lines: a.lines }), no = l.filter(function (x) { return hides(x.b); });
  return { t: 'This has something you avoid', body: '<ul>' + no.map(function (x) { return '<li class="ln sml">' + pic(x.b.k) + '<div><h2 class="h3">' + h(x.b.n) + '</h2>' + contents(x.b) + '</div></li>'; }).join('') + '</ul>' + (no.length < l.length ? '<button class="btn" data-a="addset" data-x="safe">Leave ' + (no.length > 1 ? 'those' : 'that') + ' out</button>' : '<button class="btn" data-a="close">Leave ' + (no.length > 1 ? 'them' : 'it') + ' out</button>') + '<button class="btn o" data-a="addset" data-x="all">Add ' + (no.length > 1 ? 'them' : 'it') + ' anyway</button><p class="sm soft">' + h(W.ask[1]) + '</p>' };
};

/* ---------- at the till: one code for stamps, offers and orders ---------- */
var till = {};
/* the code changes every 30 seconds, so a photo of somebody's card is no use to anyone else (sample sums, the real ones would be done by us) */
function codeNow() { var x = Math.floor(Date.now() / 3e4) * 7919 + +S.me.no * 104729, i; for (i = 0; i < 3; i++) x = (x * 48271 + 11) % 2147483647; return String(x % 1000000).padStart(6, '0'); }
function codeText() { var s = 30 - Math.floor(Date.now() / 1000) % 30; return 'Card ' + S.me.no + '. You can read the number out. New one in ' + plural(s, 'second') + '.'; }
LIVE.code = function () { if (!S.me) return ''; var c = codeNow(); return QR.svg('OTTOLIVE TEST ' + S.me.no + ' ' + c, 'Your card code. The number is ' + c.split('').join(' ')) + '<p class="ovo num no">' + c.slice(0, 3) + ' ' + c.slice(3) + '</p>'; };
function tillDay() { return S.day2 > now().iso ? S.day2 : now().iso; }
function tillWait() {
  var l = [], u = picked();
  if (u) l.push(['gift', cap(USE[u][2]), 'Free with your next £5 or more', '<button class="link" data-a="unpick">Not today</button>']);
  waiting().forEach(function (w) { l.push([w.i, w.t, w.x + (w.smp ? '. Sample' : '')]); });
  if (threeOn()) l.push(['offers', 'Three pastries for £9', 'On now. Sample offer']);
  return l.length ? '<ul class="waitl">' + l.map(function (x) { return '<li>' + ic(x[0]) + '<span class="g"><b>' + h(x[1]) + '</b><span class="sm">' + h(x[2]) + '</span></span>' + (x[3] || '') + '</li>'; }).join('') + '</ul>' : '';
}
function practiceTill(after) {
  var had = S.card.last === tillDay();
  return '<div class="prac"><p class="b">Practice till</p><p class="sm soft">' + (after ? 'In the shop, that is it until your next visit.' : 'In the shop, the team scans the code. Here you can be the till.') + (S.day2 > now().iso ? ' Pretending it is ' + C.fmt(S.day2, 'long') + '.' : '') + (after ? '' : ' This is a sample code, so the real till can’t read it yet.') + '</p>' + (after ? '' : '<div class="opt"><button class="chip" data-a="ring" data-p="420" data-f="r4">Spend £4.20</button><button class="chip" data-a="ring" data-p="680" data-f="r6">Spend £6.80</button></div>') + (had ? '<button class="link" data-a="nextday" data-f="nd">Pretend it is another day</button>' : '') + '</div>';
}
SHEET.till = function () {
  var c = S.card.c, r = C.ready(c), card = '<div class="face back solo">' + cardBack() + '</div>';
  if (till.done) return { t: 'Your card', kind: 'full', cls: 'till', body: card + '<h2 tabindex="-1" class="say">' + (C.full(c) ? 'A full card, thank you' : till.what ? 'Enjoy your ' + till.what[1].toLowerCase() : 'Stamped, thank you') + '</h2><p>' + (C.full(c) ? 'Your next one starts on your next visit of £5 or more.' : C.stamps(c) + ' of 15. ' + stampLine() + '.') + '</p><button class="btn" data-a="close">Done</button>' + practiceTill(true) };
  if (till.ask) return { t: 'Your card', kind: 'full', cls: 'till', body: card + '<h2 tabindex="-1" class="say">' + cap(C.list(r.map(function (f) { return TREAT[f][0]; }))) + (r.length > 1 ? ' are waiting' : ' is ready') + '</h2><p>' + (r.length > 1 ? 'Which one today? The other stays on your card.' : 'Free today, or save it for a later visit?') + '</p><div class="chips two2">' + useChips(r, 'take').map(function (x) { return '<button class="chip" data-a="take" data-n="' + x[0] + '" data-f="take' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' };
  return { t: 'Show this at the till', kind: 'full', cls: 'till', body: '<p>Before you pay, please. One code covers your stamp, offers and order.</p>' + live('code', undefined, 'div', 'code') + '<p class="sm soft" id="cc">' + codeText() + '</p>' + (till.msg ? '<p class="note b" role="status">' + h(till.msg) + '</p>' : '') + tillWait() + practiceTill() };
};

/* ---------- set up, sign in, account ---------- */
SHEET.join = function () {
  return { t: 'Set up your app', body: '<div class="shot">' + pic('p-kouign-amann', '(min-width:900px) 400px, 100vw', '', true) + '</div><p>Do this once and everything is yours:</p><ul class="ticks"><li>' + ic('check') + 'The 15-stamp card, on your phone</li><li>' + ic('check') + 'Every offer, like yesterday’s bread (samples for now)</li><li>' + ic('check') + 'A message when your favourite is baked</li></ul><form id="joinform" novalidate>' + field('jn', 'First name', { req: 1, auto: 'given-name', max: 30 }) + mail('je', 'Email', '', 'so your stamps are safe if you change phone') +
    '<label class="tick"><input type="checkbox" id="jc" name="jc"><span>Email me a recipe and the news once a month. You can stop it any time. <span class="sm soft">Sample</span></span></label></form><p class="sm soft">No password. We never sell your details. <button class="link" data-a="terms">How we look after them</button></p>', foot: '<button class="btn" data-a="dojoin">Start</button><div class="pair two_"><button class="link" data-a="close">Look around first</button><button class="link" data-a="signin">Changed phone? Sign in</button></div>' };
};
SHEET.signin = function (em) {
  return { t: 'Sign in', body: '<p>Type the email you set the app up with. For real, we would send you a link to tap. In this practice app, it opens straight away.</p><form id="signform" novalidate>' + mail('se', 'Email', em || '') + '</form><p class="sm soft">To see Sam, the sample customer, use <button class="link" data-a="usesam">sam@example.com</button></p>', foot: '<button class="btn" data-a="dosignin">Sign in</button><p class="sm soft mid">New here? <button class="link" data-a="join">Set up your app</button></p>' };
};
SHEET.welcome = function (did) {
  var carry = did ? '<button class="btn" data-a="close">Done</button>' : '<button class="btn" data-a="tab" data-t="card">See my card</button>';
  return { t: 'Hello, ' + S.me.name, body: '<p>Your card is ready, number <b class="num">' + S.me.no + '</b>. Show it before you pay.</p>' + (did && did.t ? '<p class="note b">' + ic('check', 's') + ' ' + h(did.t) + '</p>' : '') + '<h2 class="h3">Is there anything you avoid?</h2><p class="sm soft">' + AVOID + '</p>' + live('avoidset') + '<p class="sm soft">' + h(W.ask[1]) + '</p>', foot: carry + '<p class="sm soft mid">Practice only: your details stay on this phone.</p>' };
};
var AVOID = 'We hide bakes that list these, or may contain them. The rest can still contain traces.';
LIVE.avoidset = function () { return '<div class="chips" role="group" aria-label="What I avoid">' + C.ALG.map(function (a) { return '<button type="button" class="chip" data-a="setavoid" data-x="' + a[0] + '" data-f="av' + a[0] + '" aria-pressed="' + (S.avoid.indexOf(a[0]) >= 0) + '">' + a[1] + '</button>'; }).join('') + '</div>'; };
LIVE.avoidn = function () { var l = BAKES.filter(function (b) { return !hides(b); }).length; return S.avoid.length ? (l ? 'Show ' + plural(l, 'bake') : 'Nothing left to show') : 'Done'; };
SHEET.avoid = function () { return { t: 'What I avoid', body: '<p>' + AVOID + '</p>' + live('avoidset') + warnBox('<p><b>' + h(W.ask[0]) + '</b> ' + h(W.ask[1]) + '</p>'), foot: '<button class="btn" data-a="close" data-live="avoidn">' + LIVE.avoidn() + '</button>' }; };
SHEET.account = function () {
  var o = openOrders(), all = S.orders.concat(S.past).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
  return { t: 'Your account', kind: 'page', body: '<div class="who2"><h1 tabindex="-1">' + h(S.me.name) + '</h1><p class="soft">Card number ' + S.me.no + (S.me.sample ? '. Sam is a sample customer.' : '') + '</p></div><section class="gap"><h2>Orders</h2>' + (all.length ? '<ul class="rows in">' + all.map(function (x) { return '<li><button class="rw" data-a="order" data-no="' + h(x.no) + '"><span class="g"><b>' + C.fmt(x.d) + (o.indexOf(x) >= 0 ? ', to collect' : '') + '</b><span class="sm soft">' + h(names(C.lines({ lines: x.lines }))) + '</span></span>' + ic('right') + '</button></li>'; }).join('') + '</ul>' : '<p class="soft">No orders yet.</p>') + '</section>' +
    '<section class="gap"><h2>What I avoid</h2><p class="sm soft">' + AVOID + '</p>' + live('avoidset') + '</section><section class="gap"><h2>Tell me when it is baked</h2><p class="sm soft">Only bakes you follow, one message a day at most. Sample.</p>' + live('follows') + '</section>' +
    '<section class="gap"><h2>My details</h2><form id="acform" novalidate class="box">' + field('an', 'First name', { v: S.me.name, req: 1, auto: 'given-name', max: 30 }) + mail('am', 'Email', S.me.email) + field('ab', 'Birthday', { v: S.me.bday, hint: 'if you like, for the birthday croissant (a sample offer)', ph: 'like 14 March', max: 20 }) + '<button class="btn o" type="button" data-a="saveme">Save my details</button></form></section>' +
    '<section class="gap"><h2>More</h2><ul class="rows in">' + rowLink('gift', 'Give a gift card') + rowLink('info', 'Allergens and ingredients') + rowLink('terms', 'Terms and privacy') + '<li><button class="rw" data-a="signoutask"><span class="g">Sign out</span></button></li></ul></section>' };
};
LIVE.follows = function () {
  return (S.follow.length ? '<ul>' + S.follow.map(function (k) { return '<li class="ln bl">' + pic(k) + '<div><h3>' + h(C.by[k].n) + '</h3>' + (hides(C.by[k]) ? contents(C.by[k]) + '<p class="al">So we will not message you about it.</p>' : '') + '</div>' + LIVE.bell(k) + '</li>'; }).join('') + '</ul>' : '<p>You are not following any bakes. Tap a bell to start.</p>') +
    '<p class="lbl">What time?</p><div class="chips" role="radiogroup" aria-label="What time to tell me">' + [['7', '7am'], ['8', '8am'], ['10', '10am']].map(function (x) { return '<button class="chip" role="radio" data-a="when" data-w="' + x[0] + '" data-f="when' + x[0] + '" tabindex="' + (S.when === x[0] ? 0 : -1) + '" aria-checked="' + (S.when === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><button class="link" data-a="push">See what a message looks like</button>';
};
SHEET.signoutask = function () { return { t: 'Sign out?', body: '<p>Your stamps and orders stay on your account. Sign in with ' + h(S.me.email) + ' to get them back.</p><button class="btn" data-a="signout">Sign out</button><button class="btn o" data-a="close">Stay signed in</button>' }; };

/* ---------- missing stamp ---------- */
SHEET.missed = function (sent) {
  if (sent) return { t: 'Thank you', body: '<p>This form is a sample, so nothing was sent. If a real stamp is missing, email ' + MAIL + ' and we will look into it.</p><button class="btn" data-a="close">Done</button>' };
  var l = [], s = now().iso; while (l.length < 6) { if (C.hours(s)) l.push(s); s = C.plus(s, -1); }
  return { t: 'A missing stamp', body: '<p>For when you showed your card and no stamp came through.</p><form id="msform" novalidate><div class="fld"><label for="md">Which day?</label><select id="md" name="md">' + l.map(function (x) { return '<option value="' + x + '">' + C.fmt(x, 'long') + '</option>'; }).join('') + '</select></div>' + field('ma', 'About how much did you spend?', { req: 1, mode: 'decimal', ph: '£', max: 8, hint: '£5 or more' }) + '</form>', foot: '<button class="btn" data-a="sendmissed">Send</button>' };
};

/* ---------- gift card ---------- */
var gift = null;
function newGift() { gift = { p: 2000, own: '', pic: 0, to: '', from: S.me ? S.me.name : '', email: '', msg: '', step: 1 }; }
LIVE.giftcard = function () {
  var g = gift, f = T.gift.pics[g.pic], who = g.to && g.from ? 'For ' + g.to + ', from ' + g.from : g.to ? 'For ' + g.to : 'Gift card';
  return '<div class="gc">' + pic(f[0], '200px', f[1], true) + '<div class="tx">' + logo() + '<p class="amt num">' + (g.p ? C.round(g.p) : '£') + '</p><p class="nm">' + h(who) + '</p>' + (g.msg ? '<p class="ms">' + h(g.msg) + '</p>' : '') + '</div></div>';
};
LIVE.giftamt = function () { return '<div class="chips" role="radiogroup" aria-label="Amount">' + T.gift.amounts.map(function (a, i) { var on = gift.p === a && !gift.own; return '<button type="button" class="chip num" role="radio" data-a="gamt" data-p="' + a + '" data-f="ga' + a + '" tabindex="' + (on || (gift.own && !i) ? 0 : -1) + '" aria-checked="' + on + '">' + C.round(a) + '</button>'; }).join('') + '</div>'; };
LIVE.giftpic = function () { return '<div class="pics" role="radiogroup" aria-label="Picture">' + T.gift.pics.map(function (p, i) { return '<button type="button" role="radio" data-a="gpic" data-i="' + i + '" data-f="gp' + i + '" tabindex="' + (gift.pic === i ? 0 : -1) + '" aria-checked="' + (gift.pic === i) + '" aria-label="' + p[1] + '">' + pic(p[0]) + '</button>'; }).join('') + '</div>'; };
LIVE.giftn = function () { return gift.msg.length + ' of ' + T.gift.letters + ' letters'; };
SHEET.gift = function () {
  if (!gift) newGift(); var g = gift, smp = '<p class="top13">' + tag('Sample') + ' Gift cards are not on sale yet.</p>';
  if (g.step === 3) return { t: 'Gift card ready', kind: 'page', body: '<div class="top13">' + LIVE.giftcard() + '</div><h1 tabindex="-1">Ready for ' + h(g.to) + '</h1><p>They would get an email with a code to show at the till. This is a practice, so nothing was charged and nothing was sent.</p>', foot: '<button class="btn" data-a="gdone">Done</button>' };
  if (g.step === 2) return { t: 'The finished card', kind: 'page', body: '<div class="top13">' + LIVE.giftcard() + '</div><dl class="kv box"><div><dt>Amount</dt><dd class="num">' + C.gbp(g.p) + '</dd></div><div><dt>Goes to</dt><dd>' + h(g.to) + '<br>' + h(g.email) + '</dd></div><div><dt>From</dt><dd>' + h(g.from) + '</dd></div>' + (g.msg ? '<div><dt>Message</dt><dd>' + h(g.msg) + '</dd></div>' : '') + '</dl>' + smp, foot: '<button class="btn" data-a="gpay">Practice: buy for ' + C.gbp(g.p) + '</button><button class="btn o" data-a="gback">Change something</button>' };
  return { t: 'Give a gift card', kind: 'page', cls: 'gift', body: '<div class="mini" aria-hidden="true">' + live('giftcard') + '</div>' + smp + live('giftcard', undefined, 'div', 'gcw') + '<form id="gform" novalidate><div><p class="lbl">How much?</p>' + live('giftamt') + '</div>' + field('go', 'Or your own amount', { v: g.own, mode: 'decimal', ph: '£', max: 8, hint: '£5 to £750' }) + '<div><p class="lbl">Picture</p>' + live('giftpic') + '</div>' + field('gt', 'Who is it for?', { v: g.to, req: 1, max: 24 }) + mail('gm', 'Their email', g.email) + field('gf', 'From', { v: g.from, req: 1, max: 24 }) + field('gx', 'Message', { v: g.msg, area: 1, max: T.gift.letters, hint: 'if you like' }) + '<p class="sm soft cnt" data-live="giftn">' + LIVE.giftn() + '</p></form>', foot: '<button class="btn" data-a="gnext">See the finished card</button>' };
};

/* ---------- allergens, ingredients, flour ---------- */
function flourBody(open_) {
  return '<p>' + h(W.folicLead) + '</p><ul class="nut5" aria-label="What the law adds">' + [['Ca', 'Calcium'], ['Fe', 'Iron'], ['B1', 'Thiamin'], ['B3', 'Niacin'], ['B9', 'Folic acid']].map(function (x, i) { return '<li' + (i === 4 ? ' class="n"' : '') + '><b>' + x[0] + '</b>' + x[1] + '</li>'; }).join('') + '</ul>' + (open_ ? flourMore() : acc('Read more', flourMore(), '', 'flourmore'));
}
function flourMore() { return W.folic.map(function (p) { return '<p>' + h(p) + '</p>'; }).join('') + '<p class="sm soft">From ' + C.list(W.folicSrc.map(function (s) { return '<a href="' + h(s[1]) + '" target="_blank" rel="noopener">' + h(s[0]) + '</a>'; })) + '.</p>'; }
LIVE.infolist = function () {
  var n = BAKES.filter(hides).length;
  return (n ? '<p class="sm soft">' + plural(n, 'bake') + ' left out. “Doesn’t list it” is not the same as free from it: everything can contain traces.</p>' : '') + CATS.map(function (c) {
    var l = BAKES.filter(function (b) { return b.c === c[0] && !hides(b); });
    return l.length ? '<details class="ac lv1" data-d="c-' + c[0] + '"' + (S.avoid.length ? ' open' : '') + '><summary><span>' + c[1] + ' <span class="c">' + l.length + '</span></span></summary><div>' + l.map(function (b) { return '<details class="ac" data-d="b-' + b.k + '"><summary>' + pic(b.k) + '<span class="n">' + h(b.n) + '<small>' + h(contains(b)) + '</small></span></summary><div>' + algLine(b) + ingredients(b) + '<p><b>Flour:</b> ' + flourLine(b) + '</p></div></details>'; }).join('') + '</div></details>' : '';
  }).join('');
};
SHEET.info = function (sec) {
  return { t: 'Allergens and ingredients', kind: 'page', sec: sec, body: warnBox('<p><b>' + h(W.ask[0]) + '</b> ' + h(W.ask[1]) + '</p>') + '<section class="gap"><h2>What I avoid</h2><p class="sm soft">' + AVOID + '</p>' + live('avoidset') + '</section><section class="gap"><h2>Every bake</h2>' + live('infolist') + '<p class="sm">' + h(W.foot) + '</p><p class="sm">Sandwiches are not in this list. Please ask us in the shop what is in them.</p></section>' +
    '<section class="gap" id="sec-flour"><h2>What is in our flour</h2>' + flourBody() + '</section><section class="gap"><h2>How we work with allergens</h2><p>' + h(W.info[0]) + '</p><p>' + h(W.info[1].replace(W.ask[1], '').trim()) + '</p><p>' + h(W.info[3]) + '</p></section><p class="sm soft gap">Based on <a href="https://ottolive.co.uk/allergens" target="_blank" rel="noopener">ottolive.co.uk/allergens</a> and ottolive.co.uk/info, our bakery labels and our till, on 29 December 2026.</p>' };
};
SHEET.terms = function () {
  return { t: 'Terms and privacy', kind: 'page', body: '<div class="top13">' + acc('Ordering, collecting and cancelling', W.terms.map(function (t) { return '<p><b>' + h(t[0]) + '</b> ' + h(t[1]) + '</p>'; }).join('')) + acc('How we look after your details', W.privacy.map(function (s) { return '<p><b>' + h(s[0]) + '.</b> ' + s[1].map(h).join(' ') + '</p>'; }).join('')) +
    acc('In this app', '<p>Once you set it up, the app would keep your name, email, stamps, visits and orders. Only if you add them, it would also keep your birthday and the bakes you follow. For a gift card, it would keep the name and email of the person it is for.</p><p>What you avoid stays on your phone. So do your basket and what you type when you order: your name, mobile, email and note.</p><p class="sm soft">Draft wording. In this practice version, nothing leaves your phone.</p>') + acc('Who we are', W.who.map(function (p) { return '<p>' + h(p) + '</p>'; }).join('')) + '</div><p class="sm soft gap">Based on <a href="https://ottolive.co.uk/info" target="_blank" rel="noopener">ottolive.co.uk/info</a> on 29 December 2026, apart from “In this app”.</p>' };
};
var FEST = { '2026-12-24': 'Christmas Eve', '2026-12-25': 'Christmas Day', '2026-12-26': 'Boxing Day', '2027-01-01': 'New Year’s Day' };
SHEET.hours = function () {
  var n = now(), t = C.dow(n.iso), span = function (x) { return x ? C.clock(x[0] * 60) + ' to ' + C.clock(x[1] * 60) : 'Closed'; };
  var sp = C.specials(n).filter(function (s) { return s !== n.iso; });
  return { t: 'Hours and where we are', body: '<p>5 Bellstone, Shrewsbury SY1 1HU</p><a class="btn o" href="https://www.google.com/maps/search/?api=1&amp;query=Ottolive%2C%205%20Bellstone%2C%20Shrewsbury%20SY1%201HU" target="_blank" rel="noopener">' + ic('pin') + 'Open in maps</a><dl class="box num hrs">' + [2, 3, 4, 5, 6, 0, 1].map(function (d) { var now_ = d === t, on = C.plus(n.iso, (d - t + 7) % 7), odd = String(C.hours(on)) !== String(C.usual(d)); return '<div class="hd' + (now_ ? ' b' : '') + '"><dt>' + C.DAY[d] + (now_ ? ', today' : odd ? ' ' + C.fmt(on, 'long').replace(/^\S+ /, '') : '') + '</dt><dd>' + span(C.hours(on)) + '</dd></div>'; }).join('') + '</dl>' +
    (sp.length ? '<p class="note">' + sp.map(function (s) { return (FEST[s] ? FEST[s] + ', ' : '') + C.fmt(s, 'long') + ': ' + low(span(C.hours(s))); }).join('<br>') + '</p>' : '') + '<p>Sundays: fresh pastries and focaccia only. On other days, sandwiches are made fresh in the shop from 10am. Card and contactless only.</p><p>Email ' + MAIL + ', or find us on Instagram at <a href="https://www.instagram.com/ottolive.bakery" target="_blank" rel="noopener">@ottolive.bakery</a>.</p>' };
};
SHEET.how = function () { return { t: 'How stamps work', cls: 'how', body: rules('h2') + '<div>' + ruleRows() + '</div>', foot: member() ? '' : '<button class="btn" data-a="join">Set up my card</button>' }; };

/* ---------- reading ---------- */
/* timers ring anywhere in the app, and carry on after a reload */
var TIM = { s2: [30, 'soaking', 'The pudding has soaked'], s3: [30, 'first look', 'Time to look at the pudding'], warm: [5, 'warming', 'The pastries are warm'] };
function secs(id) { var e = S.rec.tm[id]; return e ? Math.max(0, Math.round((e - Date.now()) / 1000)) : 0; }
function mmss(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
LIVE.timer = function (id) {
  var t = TIM[id], run = S.rec.tm[id], s = secs(id), at = ' type="button" data-a="timer" data-id="' + id + '" data-f="tm' + id + '"';
  return !run ? '<button class="add o"' + at + '>' + ic('clock', 's') + 'Start ' + t[0] + ' minutes</button>' : s ? '<button class="add num"' + at + ' aria-label="Stop the timer, ' + Math.ceil(s / 60) + ' minutes left">' + ic('x', 's') + mmss(s) + ' left</button>' : '<button class="add"' + at + '>' + ic('check', 's') + 'Time is up</button>';
};
function amount(i, n) {
  var g = i.g * n / T.recipe.base, a = g < 5 ? Math.round(g * 2) / 2 : g < 50 ? Math.round(g) : Math.round(g / 5) * 5;
  if (i.n === 'salt') return 'a pinch';
  return a >= 1000 ? (a / 1000).toFixed(a % 100 ? 2 : 1) + 'kg' : a + 'g';
}
function about(i, n) {
  if (i.c) { var m = Math.max(1, Math.round(i.c * n / T.recipe.base)); return 'about ' + (i.w ? plural(m, i.w, i.ws) : m); }
  if (!i.tsp) return ''; var t = Math.max(1, Math.round(i.g * n / T.recipe.base / i.tsp * 2)) / 2;
  return 'about ' + (t < 1 ? '' : Math.floor(t)) + (t % 1 ? '½' : '') + (t > 1 ? ' teaspoons' : ' teaspoon');
}
LIVE.serves = function () { return '<div class="opt" role="radiogroup" aria-label="How many people">' + T.recipe.serves.map(function (n) { return '<button class="chip" role="radio" data-a="serves" data-n="' + n + '" data-f="sv' + n + '" tabindex="' + (S.rec.n === n ? 0 : -1) + '" aria-checked="' + (S.rec.n === n) + '">For ' + n + '</button>'; }).join('') + '</div>'; };
LIVE.ingr = function () { return T.recipe.ing.map(function (i, x) { var a = about(i, S.rec.n); return '<li><label><input type="checkbox" data-c="ing" data-i="' + x + '"' + (S.rec.ing.indexOf(x) >= 0 ? ' checked' : '') + '><span>' + cap(h(i.n)) + (a ? ' <span class="sm soft">' + a + '</span>' : '') + '</span><b class="num">' + amount(i, S.rec.n) + '</b></label></li>'; }).join(''); };
SHEET.recipe = function () {
  var r = T.recipe, bad = S.avoid.length && hides(C.by.painraisin);
  return { t: 'Recipe for ' + r.month, kind: 'page', hero: r.pic, body: '<div class="read"><h1 tabindex="-1">' + h(r.t) + '</h1><p>' + h(r.lead) + ' ' + r.time + '.</p></div>' + warnBox('<p><b>Contains</b> ' + h(r.alg) + '. It may also contain traces of anything else handled in our bakery.' + (bad ? ' <b>You avoid something in this.</b>' : '') + '</p>') + '<section class="gap"><h2>You need</h2>' + live('serves') + live('ingr', undefined, 'ul', 'ingr') + '</section>' +
    '<section class="gap"><h2>Method</h2><p class="sm soft">Tick each step as you go. The app remembers where you got to.</p><ol class="meth">' + r.st.map(function (s, i) { return '<li><label><input type="checkbox" data-c="st" data-i="' + i + '" aria-label="Step ' + (i + 1) + ' done"' + (S.rec.st.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + h(s.x) + '</span></label>' + (s.m ? '<div>' + live('timer', 's' + i, 'span') + '</div>' : '') + '</li>'; }).join('') + '</ol></section><section class="box"><p>' + h(r.keep) + '</p><p class="sm soft">Practice note: ' + h(low(r.note)) + '</p></section><button class="btn o" data-a="item" data-k="painraisin">See Pain au Raisin</button>' };
};
SHEET.post = function (id) {
  var p = T.posts.filter(function (x) { return x.id === id; })[0], b, sec = function (s) { return '<h2>' + h(s[0]) + '</h2><p>' + h(s[1]) + '</p>'; }, clip = function (k, alt) { return '<img class="wide" src="clip/' + k + '.webp" alt="' + alt + '" loading="lazy">'; };
  if (id === 'making') b = T.making.map(function (x) { return '<figure class="mk"><img src="clip/' + x[0] + '.webp" alt=""><video src="clip/' + x[0] + '.mp4" muted loop playsinline preload="metadata" aria-label="' + h(x[1]) + '"></video></figure>' + sec([x[1], x[2]]); });
  if (id === 'luna') b = ['<p>' + T.luna[0] + '</p><ul class="three trio">' + ['cinnamon', 'chelsea', 'buttercup'].map(function (k) { return '<li><button data-a="item" data-k="' + k + '">' + pic(k) + '<b>' + h(C.by[k].n) + '</b></button></li>'; }).join('') + '</ul><p>' + T.luna[1] + '</p><p>' + T.luna[2] + '</p><button class="btn" data-a="item" data-k="luna">See the Luna Bun</button>'];
  if (id === 'fresh') b = T.fresh.map(sec);
  if (id === 'starter') { var s = T.starter; b = ['<h2>You need</h2><p>' + h(C.list(s.need.map(function (x, i) { return i ? low(x) : x; }))) + '.</p>'].concat(s.days.map(sec), ['<h2>Two things to know</h2>' + s.tips.map(function (t) { return '<p>' + h(t) + '</p>'; }).join('')]); }
  if (id === 'flour') b = [flourBody(true)];
  if (id === 'before8') b = ['<p>' + h(W.bakeIntro) + '</p>'].concat(W.bake.map(function (x, i) { return (i === 2 ? clip('laminating', 'Croissant dough being folded by hand') : '') + sec([x[0].replace('&', 'and'), x[1]]); }));
  return { t: 'Journal', kind: 'page', hero: id === 'making' ? '' : p.pic, at: p.at, body: '<article class="read"><h1 tabindex="-1">' + h(p.t) + '</h1><p class="soft">' + postMeta(p) + '</p><p>' + h(p.s) + '</p>' + b.join('') + '</article>' + (p.draft ? '<p class="sm soft gap">Draft wording for this practice app, for the bakers to check. The date is a sample.</p>' : '') };
};

/* ---------- clips ---------- */
SHEET.clip = function (i) {
  i = +i; var c = T.clips[i], b = c.b && C.by[c.b];
  return { t: c.t, kind: 'full', cls: 'story', bare: true, body: '<div class="vd"><img src="clip/' + c.k + '.webp" alt=""><video src="clip/' + c.k + '.mp4" muted playsinline preload="auto" id="vid" aria-label="' + h(c.t) + '"></video></div><div class="bars" aria-hidden="true">' + T.clips.map(function (_, j) { return '<i><b' + (j < i ? ' style="width:100%"' : '') + '></b></i>'; }).join('') + '</div><button class="zone l" data-a="clipgo" data-d="-1" tabindex="-1" aria-hidden="true"></button><button class="zone r" data-a="clipgo" data-d="1" tabindex="-1" aria-hidden="true"></button><div class="cap"><h2 tabindex="-1">' + h(c.t) + '</h2><p>' + h(c.x) + '</p><div class="nav"><button class="round" data-a="clipgo" data-d="-1" aria-label="Previous clip"' + (i ? '' : ' disabled') + '>' + ic('left') + '</button><button class="round" data-a="clippause" id="cp" aria-label="Pause">' + ic('stop') + '</button><button class="round" data-a="clipgo" data-d="1" aria-label="' + (i + 1 < T.clips.length ? 'Next clip' : 'Finish') + '">' + ic('right') + '</button>' + (b ? '<button class="add w" data-a="item" data-k="' + b.k + '">See the ' + h(b.k === 'house' ? 'loaf' : b.n) + '</button>' : '<button class="add w" data-a="tab" data-t="order">See our pastries</button>') + '</div></div>' };
};

/* ---------- about this practice app ---------- */
var MODES = [['auto', 'Best view', 'live when we are open, otherwise a Saturday morning'], ['early', 'Before we open', 'Saturday, 6:30am'], ['morning', 'Morning', 'Saturday, 9:30am'], ['lunch', 'Lunchtime', 'Saturday, 12:15pm'], ['last', 'Last hour', 'Saturday, 2:20pm'], ['evening', 'After we close', 'Wednesday, 6pm'], ['monday', 'Closed day', 'Monday'], ['now', 'Right now', 'the real time']];
LIVE.try_ = function () {
  return '<div><h2 class="h3">What time is it?</h2><p class="sm soft">The Today page follows the bakery’s day.</p><div class="chips" role="radiogroup" aria-label="Time to show">' + MODES.map(function (m) { return '<button class="chip" role="radio" data-a="mode" data-m="' + m[0] + '" data-f="mode' + m[0] + '" tabindex="' + (S.mode === m[0] ? 0 : -1) + '" aria-checked="' + (S.mode === m[0]) + '" title="' + m[2] + '">' + m[1] + '</button>'; }).join('') + '</div></div>' +
    '<div><h2 class="h3">Who are you?</h2><div class="opt" role="radiogroup" aria-label="Who to be">' + [['sam', 'Sam, all set up', !!(S.me && S.me.sample)], ['new', 'Someone new', !S.me]].map(function (w, i) { return '<button class="chip" role="radio" data-a="who" data-w="' + w[0] + '" data-f="w' + w[0] + '" tabindex="' + (w[2] || (S.me && !S.me.sample && !i) ? 0 : -1) + '" aria-checked="' + w[2] + '">' + w[1] + '</button>'; }).join('') + '</div></div><div class="opt"><button class="btn o" data-a="push">Send a sample message</button><button class="btn o" data-a="reset">Start again</button></div>';
};
function tryText() {
  return acc('What is real here', '<p>The bakes, prices, allergens, ingredients, flour wording, opening hours, order days, photos, clips and the 15-stamp rules. The two prices for yesterday’s bread are the ones on our till.</p>') +
    acc('What is a sample', '<p>Sam, the stock levels, the counts left, every offer, the till code, keeping bread to one side, the messages, orders and gift cards. Posts marked as drafts, and the dates on them.</p><p>Nothing is charged, sent or saved outside this phone. The website, the till and the staff apps are not touched.</p>') +
    acc('How the Today page would work for real', '<p>The website already works out what is on the counter from the bake plan and the till. The app could read the same list, so nobody in the shop has to count.</p>');
}
SHEET.try_ = function () { return { t: 'Practice app', body: '<p>Tap anything. Nothing is charged, and nothing is sent.</p>' + live('try_', undefined, 'div', 'stk') + '<div>' + tryText() + '</div>' }; };
