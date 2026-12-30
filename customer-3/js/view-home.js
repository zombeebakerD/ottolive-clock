/* Home, the stamp card, the till code and the "how stamps work" page. */

function greet() { var h = SHOP.now(clock()).min / 60, g = h < 12 ? 'Good morning' : h < 17.5 ? 'Good afternoon' : 'Good evening'; return g + (me() ? ', ' + me().name : ''); }

VIEWS.home = function () {
  var s = SHOP.status(clock()), n = NOW[s.phase], first = SHOP.collectDays(1, clock())[0];
  return '<section class="hero' + (n.still ? ' still' : '') + '">' + (n.still ? '<img src="img/l/' + n.still + '.webp" alt="' + n.alt + '" style="object-position:' + n.pos + '">' : clip(n.clip, n.alt)) +
    '<div class="t"><h1 tabindex="-1" class="brk">' + esc(greet()) + '</h1><p><span class="lamp ' + (s.open ? 'on' : '') + '"></span>' + s.line + '</p>' + orderPill() + '</div>' + (n.still ? '' : holdBtn()) + '</section>' +
    '<div class="lift">' + part('card') + '</div>' +
    '<div class="pad" style="margin-top:13px">' + part('note') + '<div class="tiles low">' +
      '<a class="tile" href="#order"><img src="img/m/croissant-plate.webp" alt="" style="object-position:50% 48%"><span class="h">Order ahead</span><span class="p">Collect from ' + SHOP.short(first) + '</span></a>' +
      '<a class="tile" href="#gifts"><img src="img/m/almond-tarts.webp" alt="" style="object-position:50% 40%"><span class="h">Gift cards</span><span class="p">Not on sale yet</span></a></div>' +
    '</div>' +
    '<section class="sec"><div class="head"><h2>Your treats</h2><a href="#stamps">How stamps work</a></div><div class="pad">' + part('treats') + '</div></section>' +
    '<section class="sec"><div class="head"><h2>Offers</h2><a href="#offers">All offers</a></div><div class="pad">' + part('shelfcard') + part('moveline') + '</div></section>' +
    '<section class="sec"><div class="head"><h2>Behind the scenes</h2><a href="#bakery">See it all</a></div>' + reel() + '<div class="pad" style="margin-top:13px"><div class="tiles">' +
      '<a class="tile under wide" href="#recipe-' + RECIPES[0].id + '"><img src="img/m/cinnamon-swirls.webp" alt="" style="object-position:50% 72%" loading="lazy"><span class="p">Recipe of the month</span><span class="h">' + esc(RECIPES[0].title) + '</span></a>' +
      '<a class="tile under wide" href="#post-' + POSTS[0].id + '"><img src="img/p/' + POSTS[0].photo + '.webp" alt="" loading="lazy"><span class="p">Latest post</span><span class="h">' + esc(POSTS[0].title) + '</span></a></div></div></section>' +
    '<section class="sec"><div class="head"><h2>Good to know</h2></div><div class="pad"><div class="rows">' +
      link('allergens', 'Allergens and ingredients', 'Every bake in this app, with what it may contain') + link('flour', 'Folic acid and our flour', 'What the law says goes in') +
    '</div></div></section>' + foot();
};
/* the three treats as photos, and where this card has got to with each one */
var TREATS = [[5, 'clips/now-open.webp', 'Croissant or tote bag'], [10, 'clips/now-baking.webp', 'A loaf'], [15, 'img/m/kouign-amann.webp', 'A pastry']];
PART.treats = function () {
  var c = me() ? state.card : STAMPS.blank(), ready = STAMPS.ready(c), saved = STAMPS.saved(c);
  return '<a class="treats" href="#stamps">' + TREATS.map(function (t) {
    var at = c.marks[t[0]] ? 'Claimed' : saved.indexOf(t[0]) >= 0 ? 'Saved' : ready.indexOf(t[0]) >= 0 ? 'Ready' : '';
    return '<span' + (at === 'Claimed' ? ' class="had"' : '') + '><span class="pic"><img src="' + t[1] + '" alt="" loading="lazy">' + (at ? '<span class="tag">' + at + '</span>' : '') + '</span><b>' + t[2] + '</b><span class="s13 soft">' + t[0] + 'th stamp</span></span>'; }).join(' ') + '</a>';
};
function link(to, t, sub) { return '<a class="r" href="#' + to + '"><span class="grow"><b class="semi">' + t + '</b>' + (sub ? '<span class="s13 soft" style="display:block">' + sub + '</span>' : '') + '</span>' + ic('next', 'sm') + '</a>'; }
function foot() {
  return '<footer class="foot">' + O() + '<p>5 Bellstone, Shrewsbury SY1 1HU</p><p>Tuesday to Saturday 8am to 3pm<br>Sunday 9am to 1pm, Monday closed' + SHOP.shutSoon(clock()).map(function (x) { return '<br>Closed ' + x; }).join('') + '</p>' +
    '<p><a class="tapbig" href="https://www.google.com/maps/search/?api=1&amp;query=5+Bellstone+Shrewsbury+SY1+1HU" target="_blank" rel="noopener">Find us on the map</a><a class="tapbig" href="mailto:hello@ottolive.co.uk">hello@ottolive.co.uk</a></p>' +
    '<p class="sample">Test version. Sam, the offers, the recipe and the posts are samples. Nothing you do here reaches the shop.</p><p><a class="tapbig" href="#about">About this test version</a></p></footer>';
}

/* ---------- the card ---------- */
/* The free circles turn between some of what each treat can be. Real photos only, so the tote bag, which has no photo yet, is a bag drawn on beige.
   Each circle starts on its first picture and they take turns, so only one turns at a time. With reduced motion or Data Saver it stays on the first picture. */
var SPIN = { 5: ['croissant', 'tote'], 10: ['house', 'rustica', 'baguette'], 15: ['painchoc', 'crtart'] }, TURN = 3.5;
function spin(n) {
  var l = calm() ? SPIN[n].slice(0, 1) : SPIN[n], N = l.length, k = n / 5 - 3; // 5th 2s ahead, 10th 1s, 15th on time: all start on their first picture and turn one after another
  return '<span class="spin n' + N + '" aria-hidden="true">' + l.map(function (id, i) {
    var d = (k - (i ? (N - i) * TURN : 0)).toFixed(2) + 's'; // never a wait before it starts, or a hidden picture would show
    return id === 'tote' ? '<span class="tote" style="animation-delay:' + d + '">' + ic('bag') + '</span>' : '<img src="img/t/' + id + '.webp" alt="" style="animation-delay:' + d + '">';
  }).join('') + '</span>';
}
function stampGrid(c, o) {
  o = o || {}; var rd = STAMPS.ready(c), sv = STAMPS.saved(c), np = STAMPS.nextPlain(c), h = '';
  for (var n = 1; n <= (o.upto || 15); n++) {
    var on = !!c.marks[n], f = STAMPS.isFree(n), land = (o.land === n ? ' land' : '') + (o.row && Math.ceil(n / 5) !== o.row ? ' away' : ''); // away: hidden on a short screen
    if (!f) h += '<li class="st' + (on ? ' on' : n === np && !o.plain ? ' next' : '') + land + '">' + (on ? O() + '<span class="vh">Stamp ' + n + ', stamped</span>' : '<span aria-hidden="true">' + n + '</span><span class="vh">Stamp ' + n + ', empty</span>') + '</li>';
    else {
      var F = STAMPS.FREE[n], r = rd.indexOf(n) >= 0, s = sv.indexOf(n) >= 0;
      h += '<li class="st free' + (on ? ' on' : r ? ' ready' : '') + land + '">' + (on || o.still ? '<img src="img/t/' + F.photo + '.webp" alt="">' : spin(n)) + (on ? O() : '<span class="lab" aria-hidden="true">' + (s ? 'Saved' : r ? 'Ready' : 'Free') + '</span>') + '<span class="vh">' + n + 'th: ' + F.a + (on ? ', claimed' : s ? ', saved for later' : r ? ', ready' : '') + '</span></li>';
    }
  }
  return '<ol class="stamps" aria-label="' + plural(STAMPS.count(c), 'stamp') + ' of 15">' + h + '</ol>';
}
function cardTitle(c) {
  var n = STAMPS.next(c); if (!n) return 'Your stamp card';
  var name = STAMPS.FREE[n.n].short;
  if (n.visits === 1) return 'Your free ' + (n.n === 5 ? 'treat' : name) + ' is ready';
  return plural(n.visits - 1, STAMPS.count(c) ? 'more stamp' : 'stamp') + ', then ' + (n.n === 5 ? 'a croissant' : 'a ' + name) + ' on us';
}
function savedLine(c) {
  var s = STAMPS.saved(c); if (!s.length) return '';
  return '<p class="legend"><b>Saved for later:</b> ' + list(s.map(function (n) { return STAMPS.FREE[n].name; })) + '</p>';
}
var LEGEND = '<p class="legend">Every £5+ spend earns a stamp, one a day.</p>';

PART.card = function () {
  if (!me()) return '<section class="card stampcard"><h2>Every 5th visit, a treat on us</h2><p class="soft" style="margin-top:5px">Every £5+ spend earns a stamp.</p>' + stampGrid(STAMPS.blank(), { plain: true }) +
    '<button type="button" class="btn wide" data-act="setup">Set up my card</button>' + TOURLINK + '</section>';
  var c = state.card, n = STAMPS.next(c);
  return '<section class="card stampcard"><div class="row between"><h2>' + cardTitle(c) + '</h2><span class="n">' + STAMPS.count(c) + ' of 15</span></div>' +
    (n && n.visits === 1 ? '<p class="soft" style="margin-top:5px">Take it on your next £5+ visit' + (STAMPS.nextPlain(c) ? ', or save it' : '') + '.</p>' : '') + stampGrid(c) + (savedLine(c) || (n && n.visits === 1 ? '' : LEGEND)) +
    '<button type="button" class="btn wide" data-act="till">Show my card at the till</button>' + TOURLINK + '</section>';
};
var TOURLINK = '<button type="button" class="link mid tourlink" data-act="tour">How it works, in 3 steps</button>';

/* ---------- bringing a paper card over: tap the last stamp, and any free circle that is still blank ---------- */
var paperSays = ''; // why a tap changed nothing
function carrying() { return me() && !me().sample && !state.card.full && state.card.log.every(function (x) { return x.paper; }); } // only until the first visit is stamped here
function paperNow() {
  var m = state.card.marks, p = { last: 0, gaps: [] }; for (var n = 1; n <= 15; n++) if (m[n]) p.last = n;
  p.gaps = [5, 10, 15].filter(function (f) { return f < p.last && !m[f]; }); return p;
}
PART.paper = function () {
  var c = state.card, p = paperNow(), h = '';
  for (var n = 1; n <= 15; n++) {
    var on = !!c.marks[n], f = STAMPS.isFree(n), blank = p.gaps.indexOf(n) >= 0;
    h += '<li><button type="button" class="st' + (f ? ' free' : '') + (on ? ' on' : blank ? ' ready' : '') + '" data-act="paper" data-id="' + n + '" aria-pressed="' + on + '" aria-label="Circle ' + n + (f ? ', free ' + STAMPS.FREE[n].name : '') + (blank ? ', still to claim' : '') + '">' + (f ? '<img src="img/t/' + STAMPS.FREE[n].photo + '.webp" alt="">' + (on ? O() : '<span class="lab" aria-hidden="true">' + (blank ? 'Saved' : 'Free') + '</span>') : on ? O() : '<span aria-hidden="true">' + n + '</span>') + '</button></li>';
  }
  var claim = p.gaps.map(function (g) { return STAMPS.FREE[g].name; }), used = [5, 10].filter(function (g) { return g < p.last && c.marks[g]; });
  return '<ol class="stamps tapcard" aria-label="Your paper card">' + h + '</ol><p class="s13" role="status">' + (paperSays ? '<b class="semi">' + paperSays + '</b> ' : '') + (!p.last ? '<b class="semi">Tap your last stamp</b> and we’ll fill in the ones before it.' :
    '<b class="semi">' + plural(STAMPS.count(c), 'stamp') + ' brought over.</b> ' + (claim.length ? 'Still yours to claim: ' + list(claim) + '. ' : '') + (used.length ? (used.length > 1 ? 'Are the free circles at ' + list(used) + ' still blank on your paper card? Tap them here to keep those treats.' : 'Is the free circle at ' + used[0] + ' still blank on your paper card? Tap it here to keep that treat.') + ' ' : '') + 'Your next stamp is on your next visit.') + '</p>';
};
ACT.paper = function (b) {
  var n = +b.dataset.id, p = paperNow(), g = p.gaps, i = g.indexOf(n);
  paperSays = n === 15 ? 'A card with all 15 stamped is finished, so your new one starts empty.' : ''; if (paperSays) return refresh('paper');
  if (STAMPS.isFree(n) && n < p.last) { if (i < 0) g.push(n); else g.splice(i, 1); }
  else if (n === p.last) { p.last = n - 1; while (g.indexOf(p.last) >= 0) p.last--; }
  else p.last = n;
  state.card = STAMPS.fromPaper(p.last, SHOP.now(clock()).iso, g.filter(function (x) { return x < p.last; })); saveState(); refresh('paper', 'goon', 'card', 'mycard', 'visits');
};
function carryFold() { return carrying() ? fold('Got a paper card? Bring the stamps over', part('paper')) : ''; }

/* ---------- at the till ---------- */
/* The code is the card number, then three figures that change every 30 seconds, so a photo of it soon stops working. The phone and the till both work the three out from the time,
   which is why it needs no signal. Here it is a simple sum. The real app would mix in a secret that only the phone and the shop know. */
var HALF = 30000, codeTimer;
function tillEnd(no, at) {
  var h = 2166136261; (String(no).replace(/\D/g, '') + ':' + Math.floor(at / HALF)).split('').forEach(function (c) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); });
  h = Math.imul(h ^ h >>> 15, 2246822507); h = (h ^ h >>> 13) >>> 0; return String(h % 1000).padStart(3, '0');
}
PART.code = function () {
  var at = Date.now(), end = tillEnd(me().no, at), left = HALF - at % HALF;
  return '<section class="card code"><svg class="qr" viewBox="0 0 ' + QR.n + ' ' + QR.n + '" role="img" aria-label="Your code for the till"><path fill="#1d1f1a" d="' + QR.path(me().no + end) + '"/></svg><div><p class="num">' + me().no + ' <b>' + end + '</b></p><span class="drain" aria-hidden="true"><i style="--from:' + (left / HALF).toFixed(3) + ';animation-duration:' + left + 'ms"></i></span><p class="s13 soft">Show this when you pay. The last three figures change every 30 seconds.</p></div></section>';
};
function freshCode() { clearTimeout(codeTimer); if (!$('.till, .tour')) return; refresh('code', 'tcode'); codeTimer = setTimeout(freshCode, HALF - Date.now() % HALF + 20); }
var till = tillFresh();
function tillFresh() { return { pick: '', due: 0, land: 0, row: 0, title: '', msg: '', got: '', shown: null, keep: keptBack() }; }
/* a 5% off saved for later starts switched off at the till. Any other one is on. */
function keptBack() { var x = state && window.ticket ? ticket() : null; return !!(x && x.keep); }
function tillChoices() {
  var c = state.card, r = STAMPS.ready(c), out = [];
  r.forEach(function (n) { var F = STAMPS.FREE[n]; (F.picks || [F.name]).forEach(function (w) { out.push({ v: n + '-' + w.replace(' ', ''), n: n, got: w, t: 'Take my free ' + w }); }); });
  if (r.length && STAMPS.nextPlain(c)) out.push({ v: 'save', n: 0, t: r.length > 1 ? 'Save them for later' : 'Save it for later' });
  return out;
}
/* what happens to a treat on this visit: whatever was tapped, or "save" when every treat was saved before.
   Null means a treat has just come up and nobody has said yet, so nothing is used until they do. */
function tillPick() {
  var ch = tillChoices(); if (!ch.length) return { n: 0 };
  var hit = ch.filter(function (x) { return x.v === till.pick; })[0], last = ch[ch.length - 1];
  return hit || (STAMPS.saved(state.card).length === STAMPS.ready(state.card).length && !last.n ? last : null);
}
/* the question over the treat buttons. With all twelve ordinary circles stamped there is nothing left to save into, so it doesn't offer to. */
function tillAsk(r, canSave) {
  var many = r.length > 1;
  if (till.due) return 'You’ve paid. ' + (canSave ? 'Take ' + (many ? 'one' : 'it') + ' today, or save ' + (many ? 'them' : 'it') + '?' : many ? 'Which one would you like today?' : 'It’s yours today.');
  return canSave ? 'Take ' + (many ? 'one' : 'it') + ' on this visit, or save ' + (many ? 'them' : 'it') + '?' : many ? 'Pick one for this visit.' : 'It’s yours on this visit.';
}
PART.till = function () {
  var c = state.card, ch = tillChoices(), p = tillPick(), r = STAMPS.ready(c), asks = ch.length && !till.msg, can = ch.some(function (x) { return !x.n; });
  var row = till.row || Math.ceil((p && p.n || (ch.length && !p ? r[r.length - 1] : STAMPS.nextPlain(c) || r[0])) / 5), kept = p && !p.n && r.length;
  var photo = till.got && { croissant: 'croissant', loaf: 'house', pastry: 'painchoc' }[till.got]; // there is no real photo of the tote bag, so that one is words only
  return tillTicket() + '<section class="card tillcard' + (photo ? ' won' : '') + '">' + (photo ? '<div class="treat"><img src="img/p/' + photo + '.webp" alt=""><span class="seal">' + O() + '</span></div>' : '') +
    '<div class="row between"><h3 tabindex="-1">' + (till.title || (kept ? plural(r.length, 'treat') + ' saved' : ch.length ? 'Your free ' + STAMPS.FREE[r[r.length - 1]].short + ' is ready' : 'This visit is stamp ' + STAMPS.nextPlain(c))) + '</h3><span class="s13 soft semi">' + (till.shown ? 15 : STAMPS.count(c)) + ' of 15</span></div>' +
    stampGrid(till.shown || c, { row: row, land: till.land, still: true }) +
    '<p class="res" role="status">' + (till.msg || (asks ? tillAsk(r, can) : 'Spend £5 or more and we’ll stamp it when you pay.')) + '</p>' +
    (asks ? '<div ' + (till.due ? 'role="group"' : 'role="radiogroup"') + ' aria-label="What to do with your treat" class="picks">' + ch.map(function (x) {
      return '<button type="button" class="chip" data-act="tillpick" data-v="' + x.v + '"' + (till.due ? '' : radio(p && x.v === p.v, !p && x === ch[0])) + '>' + x.t + '</button>'; }).join('') + '</div><p class="s13 soft" style="margin-top:10px">' + (can ? 'Save it and you still get today’s stamp. ' : '') + (till.due ? '' : 'It needs a £5+ spend, and the free item doesn’t count towards it. ') + 'One free item per visit.</p>' : '') + '</section>';
};
ACT.till = function () {
  if (!me()) return ACT.setup();
  till = tillFresh();
  open('full till', 'Your card, for the till', '<div class="htop"><h2 style="font-size:21px">' + esc(me().name) + '’s card</h2>' + xbtn() + '</div><div class="body">' +
    part('code') + part('till') +
    '</div><div class="bar try"><p class="s13"><b>Try the till.</b> <span class="soft">Test version only. Each tap is a new day.</span></p><div class="two"><button type="button" class="btn" data-act="ring" data-v="650">Pay £6.50</button><button type="button" class="btn soft" data-act="ring" data-v="295">Pay £2.95</button></div></div>',
    function () { freshCode(); settle(); till = tillFresh(); refresh('card', 'treats', 'mycard', 'visits', 'carry', 'five', 'ticket', 'moveline'); });
  freshCode();
};
ACT.tillpick = function (b) {
  var due = till.due; till.pick = b.dataset.v; till.due = 0; till.msg = till.title = till.got = ''; till.land = till.row = 0; till.shown = null;
  if (due) ringUp(due); else refresh('till');
};
ACT.ring = function (b) { settle(true); ringUp(+b.dataset.v); };
/* a visit that has been paid for always counts, and so does a 5% off that came off it. If the question about the treat is closed or lost without an answer, the stamp goes on and the treat is saved. */
function settle(quiet) { /* quiet: another payment is about to be rung up, and the card shows that one */
  var pence = state.due, tell = quiet ? say : strip; if (!pence) return;
  state.due = till.due = 0;
  if (!STAMPS.nextPlain(state.card)) { saveState(); tell('Your treat is still on your card. Take it on your next £5+ visit.'); return; }
  till.pick = 'save'; var off = ringUp(pence); tell(off.say + 'Stamped, and your treat is saved for later.' + off.after);
}
/* a payment rung up at the baker's desk: onto the card, or the card opens and asks if there is a treat to choose */
function arrive(pence) {
  settle(true); var up = !!$('.till'), desk = $('#deskres'); if (!up) till = tillFresh();
  if (pence >= STAMPS.MIN && !tillPick()) { if (!up) ACT.till(); ringUp(pence); return; }
  ringUp(pence); if (!up) { if (desk) desk.textContent = till.msg; else strip(till.msg); till = tillFresh(); }
}
/* puts one payment on the card. Gives back the words for any 5% off, so that whoever rang it up can say them too. */
function ringUp(pence) {
  var c = state.card, today = SHOP.now(clock()).iso, day = c.last && c.last >= today ? SHOP.add(c.last, 1) : today, p = tillPick(), name, keep = till.keep, off;
  till = tillFresh(); till.keep = keep; state.due = 0;
  if (pence >= STAMPS.MIN && !p) { till.due = state.due = pence; saveState(); refresh('till'); var q = $('.till .picks'); if (q) { q.scrollIntoView({ block: 'nearest' }); $('button', q).focus({ preventScroll: true }); } return { say: '', after: '' }; }
  while (!SHOP.hours(day)) day = SHOP.add(day, 1);
  off = useTicket(pence, day, p && p.n); till.keep = tillFresh().keep; // switched off for one visit only, unless it was saved for later
  var r = STAMPS.visit(c, pence, day, p ? p.n : 0), before = STAMPS.saved(c).length;
  if (!r.ok) { till.title = 'No stamp this time'; till.msg = off.say + 'A stamp needs a £5 or more spend.' + off.after; saveState(); refresh('till', 'five', 'ticket', 'moveline'); inView(); return off; }
  name = p.got; if (name) r.card.log[0].got = name;
  state.card = r.card; saveState();
  till.land = r.n; till.row = Math.ceil(r.n / 5); till.got = name || ''; till.title = name ? 'Enjoy your free ' + name : r.full ? 'A full card' : 'Your card now';
  var x = STAMPS.next(r.card), more = x && x.visits === 1 ? 'Your free ' + STAMPS.FREE[x.n].short + ' is ready for your next £5+ visit.' : x ? plural(x.visits - 1, 'more stamp') + (off.two ? ' to the next treat on your stamp card.' : ', then a ' + STAMPS.FREE[x.n].name + ' on us.') : '';
  if (r.full) { till.shown = { marks: {}, last: '', log: [] }; for (var n = 1; n <= 15; n++) till.shown.marks[n] = 1; till.msg = 'That’s all 15. Your next visit is stamp 1 on a new card.'; }
  else if (r.free) till.msg = 'It’s stamped on your card. ' + more;
  else till.msg = STAMPS.saved(r.card).length > before ? 'Stamped, and your treat is saved.' : 'Stamped. ' + more;
  if (off.pastry) { till.got = 'pastry'; till.title = 'Enjoy your free pastry'; }
  till.msg = off.say + till.msg + off.after; buzz(18);
  refresh('till', 'card', 'treats', 'mycard', 'visits', 'carry', 'five', 'ticket', 'moveline');
  var won = $('.till .won'), box = $('.till .body'); if (won) box.scrollTo({ top: won.offsetTop - box.offsetTop - 8, behavior: calm() ? 'auto' : 'smooth' }); else inView(); // bring the photo of the treat into view
  return off;
}
function inView() { var m = $('.till .res'); if (m) m.scrollIntoView({ block: 'nearest' }); } // what just happened, in full

/* ---------- how stamps work ---------- */
VIEWS.stamps = function () {
  var T = [[5, 'croissant', 'A croissant or a tote bag', 'Your 5th visit'], [10, 'house', 'A loaf', 'Your 10th visit'], [15, 'painchoc', 'A pastry', 'Your 15th visit']];
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1">How stamps work</h1><p>Every £5+ spend earns a stamp. Every 5th visit, a treat on us.</p><button type="button" class="btn soft wide" style="margin-top:13px" data-act="tour">Show me in 3 steps</button></div>' +
    '<section class="card"><ol class="steps">' + [['Spend £5 or more', 'In one go, in the shop or when you collect an order.'], ['Show your card when you pay', 'We stamp it there and then. One stamp a visit, one a day.'], ['Every 5th visit is a treat', 'Take it that day with your £5+ shop, or save it for later.']].map(function (x, i) {
      return '<li><span class="no">' + (i + 1) + '</span><span><b>' + x[0] + '</b><span class="soft" style="display:block">' + x[1] + '</span></span></li>'; }).join('') + '</ol></section>' +
    '<h2 class="lead">What you get</h2><div class="stack">' + T.map(function (t) { return '<div class="mini"><img src="img/t/' + t[1] + '.webp" alt=""><div class="grow"><span class="s13 soft semi">' + t[3] + '</span><h3>' + t[2] + '</h3></div></div>'; }).join('') + '</div>' +
    '<h2 class="lead">Your card</h2><div>' + part('card') + '</div>' + part('carry') +
    '<h2 class="lead">Saving a treat</h2><section class="card stack"><p>Not in the mood today? Save it. We leave the free circle blank and you claim it on a later £5+ visit.</p>' + stampGrid(savedExample(), { upto: 10, still: true }) + '<p class="s13 soft"><b>An example.</b> Here the 5th was saved, so it says Saved and the stamps carry on in the next row. Once a free circle is stamped, that treat has been claimed.</p></section>' +
    '<h2 class="lead">Questions people ask</h2><div class="rows">' + STAMP_FAQ.map(function (f) { return fold(f.q, '<p>' + linkMail(f.a) + '</p>'); }).join('') + '</div>' +
    (me() ? '<h2 class="lead">Your visits</h2>' + part('visits') : '') +
    '<p class="lead s13 soft">These are our loyalty card rules, and they’re the same as the paper card in the shop.</p></div>';
};
PART.carry = function () { var f = carryFold(); return f ? '<div class="rows">' + f + '</div>' : ''; };
function savedExample() { var c = STAMPS.blank(); [1, 2, 3, 4, 6, 7].forEach(function (n) { c.marks[n] = 1; }); return c; }
function linkMail(t) { return t.replace(/hello@ottolive\.co\.uk/g, '<a href="mailto:hello@ottolive.co.uk">$&</a>'); }
function fold(t, html, o) { o = o || {}; return '<details class="fold ' + (o.cls || '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.open ? ' open' : '') + '><summary>' + (o.lead || '') + '<span class="grow">' + t + '</span>' + ic('down', 'sm') + '</summary><div class="in">' + html + '</div></details>'; }
PART.visits = function () {
  var l = state.card.log.slice(0, 6);
  return '<div class="rows">' + (l.length ? l.map(function (x) { return '<div class="r"><span class="grow">' + SHOP.long(x.d) + '</span><span class="soft s13 semi">' + (x.paper ? plural(x.n, 'stamp') + ' from your paper card' : x.free ? 'Free ' + (x.got || STAMPS.FREE[x.n].short) : 'Stamp ' + x.n) + '</span></div>'; }).join('') : '<div class="r"><span class="soft">No visits yet. Your first £5+ shop starts the card.</span></div>') + '</div>';
};

/* a note from the baker's desk, with the time it went up */
function noteTime(at) { if (!at) return ''; var n = SHOP.now(new Date(at)), t = SHOP.now().iso, day = n.iso === t ? 'today' : n.iso === SHOP.add(t, -1) ? 'yesterday' : SHOP.short(n.iso); return ', ' + day + ' at ' + SHOP.clock(n.min); }
PART.note = function () { var n = state.note; return n ? '<div class="noteup">' + (n.pic ? '<img src="' + esc(n.pic) + '" alt="">' : '<span class="nopic">' + O() + '</span>') + '<div class="grow"><span class="s13 soft semi">From the bakery' + noteTime(n.at) + '</span><p class="brk">' + esc(n.text) + '</p></div></div>' : ''; };
/* the line on Home. The loaves themselves, with their allergens, are one tap away on Offers. */
PART.shelfcard = function () {
  var s = shelf(), some = s.total || s.mine, n = s.list.filter(function (x) { return x.held; }).length;
  return '<a class="mini" href="#offers"><img src="img/t/rustica.webp" alt=""><span class="grow"><span class="h3" style="display:block">Day-old bread</span><span class="s13 soft" style="display:block;margin-top:3px">' + (some ? shelfLine(s) : shelfNone(s)) + '</span><b class="s13 semi" style="display:block;margin-top:3px">' +
    (n ? 'We’re holding ' + (n > 1 ? n : 'one') + ' for you' : some ? 'From ' + money(s.low) : 'A loaf is £2.50 and a baguette is £1.90') + '</b></span>' + ic('next', 'sm') + '</a>';
};
