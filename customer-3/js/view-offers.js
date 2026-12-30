/* Offers, and the baker's desk where the shop would post them. */
VIEWS.offers = function () {
  return '<div class="page"><div class="lead"><h1 tabindex="-1">Offers</h1><p>Day-old bread, 5% off for a walk or a run, and what’s only here on some days.</p></div>' +
    part('shelf') +
    '<h2 class="lead">Go for a walk, get 5% off</h2>' + part('ticket') + '<a class="feature goes" href="#walks"><span class="pic"><img src="img/move/five-map.webp" alt=""></span><span class="b"><b class="h2">Walk the five bridges</b><span class="soft">Or go for the bakery 5k, do the parkrun, ride ten miles, or take the sausage dog round the Quarry.</span><span class="tag">An idea for now</span><span class="btn soft wide">Pick one</span></span></a>' +
    '<h2 class="lead">Tuesday to Saturday</h2><section class="mini"><img src="img/t/whiterolls.webp" alt=""><div class="grow"><h3>4 rolls for £3</h3><p class="s13 soft">They’re £1 each on their own. Ciabatta rolls, country white rolls or brioche burger buns.</p></div></section>' +
    '<h2 class="lead">Only on some days</h2><div class="tiles">' + dayTile('basque', 'Fridays and Saturdays') + dayTile('custard', 'Saturdays only') + '</div>' +
    '<h2 class="lead">With your stamp card</h2><section class="mini"><img src="img/t/house.webp" alt=""><div class="grow"><h3>Every 5th visit, a treat on us</h3><p class="s13 soft">Every £5+ spend earns a stamp. First a croissant or tote bag, then a loaf, then a pastry.</p><a class="link" href="#stamps">How stamps work</a></div></section>' +
    '<h2 class="lead">Hear about it first</h2>' + part('msgs') +
    '<p class="lead sample">The loaves and numbers here are samples, and so are holding one and the 5% off. The day-old prices, the rolls and the days are the shop’s real ones.</p></div>';
};
function dayTile(id, when) { var p = BY[id]; var t = clashLine(p, true); return '<button type="button" class="tile under" data-act="bake" data-id="' + id + '"><img src="img/p/' + id + '.webp" alt=""><span class="h">' + esc(p.name) + '</span><span class="p">' + when + ', ' + money(p.sizes[0].p) + '</span>' + (t ? '<span class="p bad">' + t + '</span>' : '') + '</button>'; }

PART.shelf = function () {
  var s = shelf(), some = s.total || s.mine;
  var top = '<section class="card shelfcard"><div class="pic"><img src="img/p/rustica.webp" alt=""><span class="tag">Day-old price</span></div><div class="b"><h2>Day-old bread</h2><p style="margin-top:5px">' + (some ? shelfLine(s) : shelfNone(s)) + '</p>';
  if (!some) return top + '<div class="wash" style="margin:16px 0 0"><p>A day-old loaf is £2.50 and a day-old baguette is £1.90. Some days there aren’t any.</p></div>' +
    (state.msg.bread ? '<p class="s13 soft" style="margin-top:13px">Your message for this is switched on.</p>' : '<button type="button" class="btn wide" style="margin-top:16px" data-act="msg" data-id="bread">Tell me when there’s some</button>') +
    (!s.day ? '<button type="button" class="link mid" style="width:100%;margin-bottom:-13px" data-act="breadday">Test version: see a day with bread</button>' : '') + '</div></section>';
  return top + '<ul style="margin-top:8px">' + s.list.map(function (x) {
    return '<li class="loaf"><button type="button" data-act="bake" data-id="' + x.bake.id + '" data-v="' + x.id + '" aria-label="' + esc(x.bake.name) + ', allergens and ingredients">' + pic(x.bake.id) + '</button><div><p class="semi" style="line-height:1.3">' + esc(x.bake.name) + '</p><p class="s13 soft">' + esc(x.bake.short) + '</p>' + clashNote(x.bake) + '</div>' +
      '<div class="row between act"><p class="s13"><b>' + money(x.p) + '</b> <span class="soft" style="white-space:nowrap">fresh is ' + money(x.bake.sizes[0].p) + '</span><span class="semi" style="display:block;color:' + (x.held ? 'var(--good)' : 'var(--ink)') + '">' + (x.held ? heldLine(s) : x.left ? x.left + ' left' : 'All gone') + '</span></p>' + (s.late ? '' : holdBtnFor(x)) + '</div></li>'; }).join('') + '</ul>' +
    '<p class="s13 soft" style="margin-top:8px">' + (s.late ? 'It’s gone 12 noon, so there’s no holding now. Come in and see what’s left.' : 'Pay in the shop as normal. If you can’t make it by 12 noon it goes back on the shelf.') + ' Ask us which loaf it is and what is in it before you buy.</p>' + traceFold() + '<a class="link" href="#post-yesterday">Read: where yesterday’s bread goes</a></div></section>';
};
function heldLine(s) { return 'Yours until 12 noon' + (s.today ? '' : ' ' + s.when); }
function holdBtnFor(x) { return '<button type="button" class="btn small ' + (x.held ? 'soft' : '') + '" data-act="hold1" data-id="' + x.id + '"' + (!x.held && !x.left ? ' disabled' : '') + ' aria-label="' + (x.held ? 'Let it go, ' : 'Hold one ') + esc(x.bake.name) + '">' + (x.held ? 'Let it go' : 'Hold one') + '</button>'; }
PART.holdbar = function (id) {
  var s = shelf(), x = s.list.filter(function (y) { return y.id === id; })[0];
  return !x || s.late ? '<p class="semi">' + (x ? 'No holding after 12 noon. Come in and see what’s left.' : 'This one has gone.') + '</p>' : '<div class="row between"><p class="semi">' + (x.held ? heldLine(s) : x.left ? x.left + ' left' : 'All gone') + '</p>' + holdBtnFor(x) + '</div>';
};
ACT.hold1 = function (b) {
  var id = b.dataset.id, s = shelf(), x = s.list.filter(function (y) { return y.id === id; })[0]; if (!x || s.late || (!x.held && !x.left)) return refresh('shelf', 'shelfcard', 'held', 'holdbar');
  if (!me()) return askToSetUp(function () { state.hold[id] = s.day; liveHold(); }, '[data-part=shelf]', x.bake.name + ' is held for you until 12 noon ' + (s.today ? 'today.' : s.when + '.')); // the bakery needs a card number to hold it under
  if (x.held) delete state.hold[id]; else state.hold[id] = s.day;
  saveState(); refresh('shelf', 'shelfcard', 'held', 'holdbar'); liveHold(); say(x.held ? 'Back on the shelf for someone else.' : x.bake.name + ' is held for you until 12 noon ' + (s.today ? 'today.' : s.when + '.'), true);
};
ACT.breadday = function () { state.time = 'open'; state.day = ''; saveState(); redraw(); say(pretending()); };

var MSGS = [['bread', 'Day-old bread', 'When there’s some left, the evening before', 'We’d message you when there’s bread left.'], ['bakes', 'New bakes', 'When something new goes on the counter', 'We’d message you when there’s something new.'], ['order', 'My order', 'When your bag is ready', 'We’d message you when your bag is ready.']];
PART.msgs = function () {
  return '<div class="rows">' + MSGS.map(function (m) { return '<div class="r"><span class="grow" id="m-' + m[0] + '"><b class="semi">' + m[1] + '</b><span class="s13 soft" style="display:block">' + m[2] + '</span></span><button type="button" class="sw" role="switch" data-act="msg" data-id="' + m[0] + '" aria-checked="' + !!state.msg[m[0]] + '" aria-labelledby="m-' + m[0] + '"></button></div>'; }).join('') + '</div><p class="s13 soft lead" style="margin-top:8px">All off until you switch them on. Sample only, no messages are sent in this test version.</p>';
};
ACT.msg = function (b) { var k = b.dataset.id, m = MSGS.filter(function (x) { return x[0] === k; })[0]; state.msg[k] = !state.msg[k]; saveState(); refresh('msgs', 'shelf'); say(state.msg[k] ? 'On. ' + m[3] : m[1] + ' is off.', true); };

/* ---------- the baker's desk: what the shop would use to run this ---------- */
VIEWS['bakers-desk'] = function () {
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1">Baker’s desk</h1><p>How you’d run the app from your phone. Three things to try.</p></div>' +
    '<h2 class="lead go"><span class="no">1</span>Write a quick note</h2><section class="card">' + part('desknote') + '</section>' +
    '<h2 class="lead go"><span class="no">2</span>Put out day-old bread</h2><section class="card">' + part('deskshelf') + part('deskheld') + '<a class="link" href="#offers">See it on Offers</a></section>' +
    '<h2 class="lead go"><span class="no">3</span>Stamp a card</h2><section class="card"><form data-form="desk" class="stack"><label class="field"><span>Number on their card</span><input id="deskno" inputmode="numeric" autocomplete="off" enterkeyhint="done" maxlength="11" value="' + esc(me() ? me().no : '4821 07') + '"><small>The six figures, or all nine from their screen. In the shop you’d scan the code.</small><small class="err" role="alert"></small></label><div class="two2"><button type="button" class="btn" data-act="deskring" data-v="650">Paid £5 or more</button><button type="button" class="btn soft" data-act="deskring" data-v="295">Under £5</button></div><p class="semi" id="deskres" role="status"></p></form></section>' +
    part('deskwho') + '</div>';
};
function heldCount(id) { var s = shelf(); return s.day ? LIVE.others.filter(function (o) { return o.day === s.day && o.items.indexOf(id) >= 0; }).length + (s.list.some(function (x) { return x.id === id && x.held; }) ? 1 : 0) : 0; }
PART.deskshelf = function () {
  var l = state.shelf || SHELF, left = PRODUCTS.filter(function (p) { return p.cat === 'bread' && p.sizes.length === 1 && !l.some(function (x) { return x.bake === p.id; }); });
  return (l.length ? l.map(function (x) { var h = heldCount(x.id); return '<div class="line">' + pic(x.bake) + '<div class="grow"><p class="semi" style="line-height:1.3">' + esc(BY[x.bake].name) + '</p><p class="s13 soft">' + money(x.p) + (h ? ', ' + h + ' held so ' + (h > 1 ? 'they stay' : 'it stays') : '') + '</p></div>' + stepper('deskq', x.id, x.left, BY[x.bake].name, h, 20) + '</div>'; }).join('') : '<p class="soft">Nothing on the shelf, so the app says there’s none.</p>') +
    '<label class="field" style="margin-top:13px"><span>Add a loaf</span><select id="deskadd"><option value="">Choose…</option>' + left.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></label>';
};
function shelfCopy() { return JSON.parse(JSON.stringify(state.shelf || SHELF)); }
ACT.deskq = function (b) { var l = shelfCopy(), x = l.filter(function (y) { return y.id === b.dataset.id; })[0]; if (!x) return; x.left = Math.max(heldCount(x.id), Math.min(20, x.left + +b.dataset.v)); state.shelf = l.filter(function (y) { return y.left > 0; }); saveState(); refresh('deskshelf'); liveDesk(); };
document.addEventListener('change', function (e) {
  if (e.target.id !== 'deskadd' || !e.target.value) return;
  var l = shelfCopy(), id = e.target.value; l.push({ id: 'd-' + id, bake: id, p: oldPrice(id), left: 1 }); state.shelf = l; saveState(); refresh('deskshelf'); liveDesk(); var s = $('#deskadd'); if (s) s.focus(); say(BY[id].name + ' is on the shelf.');
});
var NOTEPICS = ['img/t/croissant.webp', 'img/t/cinnamon.webp', 'img/t/house.webp', 'img/t/basque.webp'], NOTENAMES = ['Croissant', 'Cinnamon bun', 'Loaf', 'Cheesecake'], notePic = '';
PART.desknote = function () {
  var own = notePic && NOTEPICS.indexOf(notePic) < 0, text = state.typed.notetext || '', all = [''].concat(own ? [notePic] : [], NOTEPICS).slice(0, 5);
  return '<label class="field"><span>What’s happening?</span><textarea id="notetext" maxlength="140" placeholder="Cinnamon buns are out of the oven.">' + esc(text) + '</textarea><small id="notecount">' + (140 - text.length) + ' letters left</small><small class="err" role="alert"></small></label>' +
    '<div class="pics five" role="radiogroup" aria-label="Photo">' + all.map(function (p, i) { var k = NOTEPICS.indexOf(p); return '<button type="button" data-act="notepic" data-id="' + i + '" data-src="' + esc(p) + '" aria-label="' + (p ? k < 0 ? 'Your photo' : NOTENAMES[k] : 'No photo') + '"' + radio(p === notePic) + '>' + (p ? '<img src="' + esc(p) + '" alt="">' : '<span class="nopic">' + O() + '</span>') + '</button>'; }).join('') + '</div>' +
    '<label class="btn soft wide filebtn">' + ic('plus', 'sm') + 'Use a photo from this phone<input type="file" id="notefile" accept="image/*" class="vh"></label><p class="err" id="file-err" role="alert"></p>' +
    '<button type="button" class="btn wide" data-act="postnote">Put it on Home</button>' + (state.note ? '<div class="wash"><p class="s13 semi soft">On Home now' + noteTime(state.note.at) + '</p><p class="brk">' + esc(state.note.text) + '</p><div class="row"><a class="link" href="#home">See it on Home</a><button type="button" class="link" data-act="unnote">Take it down</button></div></div>' : '');
};
ACT.notepic = function (b) { notePic = b.dataset.src; refresh('desknote'); };
document.addEventListener('input', function (e) { if (e.target.id === 'notetext') $('#notecount').textContent = 140 - e.target.value.length + ' letters left'; });
document.addEventListener('change', function (e) {
  var f = e.target.id === 'notefile' && e.target.files[0]; if (!f) return;
  var im = new Image(), u = URL.createObjectURL(f); $('#file-err').textContent = '';
  im.onload = function () { var k = 320 / Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 320; c.getContext('2d').drawImage(im, (320 - im.width * k) / 2, (320 - im.height * k) / 2, im.width * k, im.height * k); notePic = c.toDataURL('image/jpeg', .82); URL.revokeObjectURL(u); refresh('desknote'); say('Photo added.'); };
  im.onerror = function () { URL.revokeObjectURL(u); var m = $('#file-err'); if (m) m.textContent = 'That file isn’t a photo we can read. Try another.'; };
  im.src = u;
});
ACT.postnote = function () { var text = $('#notetext').value.trim(); if (!text) return wrong($('#notetext'), 'Write a few words first.'); state.note = { text: text, pic: notePic, at: Date.now() }; delete state.typed.notetext; saveState(); refresh('desknote'); liveDesk(); say('It’s on Home now.'); };
ACT.unnote = function () { state.note = null; saveState(); refresh('desknote'); liveDesk(); say('Taken down.'); };
PART.deskheld = function () {
  var s = shelf(), h = s.day ? LIVE.others.filter(function (o) { return o.day === s.day && o.items.length; }) : [], mine = s.list.filter(function (x) { return x.held; }), all = state.shelf || SHELF;
  if (mine.length && me()) h = [{ no: me().no, items: mine.map(function (x) { return x.id; }) }].concat(h); if (!h.length) return '';
  return '<div class="wash" style="margin-top:16px"><p class="s13 semi soft">Held for customers</p>' + h.map(function (o) { return '<p><b class="semi">Card ' + esc(o.no || 'not shown') + '</b>: ' + list(o.items.map(function (i) { var x = all.filter(function (y) { return y.id === i; })[0]; return x ? esc(BY[x.bake].name) : ''; }).filter(Boolean)) + '</p>'; }).join('') + '</div>';
};
PART.deskwho = function () { return '<p class="lead s13 soft">' + (LIVE.on ? 'Open the app on your phone as well. What you post or stamp here shows there straight away.' : 'Only changes the app on this device.') + ' In the real app this page would need a staff sign-in.</p>'; };
ACT.deskring = function (b) {
  var box = $('#deskno'), typed = box.value.replace(/\D/g, ''), no = typed.slice(0, 6), end = typed.slice(6), mine = me() && me().no.replace(/\D/g, '') === no, at = Date.now();
  $('#deskres').textContent = ''; wrong(box);
  if (typed.length !== 6 && typed.length !== 9) return wrong(box, typed ? 'Type the six figures, or all nine from their screen.' : 'Type the number on their card first.');
  if (end && end !== tillEnd(no, at) && end !== tillEnd(no, at - HALF)) return wrong(box, 'That code has run out. Ask them to show it again.'); // the one before still counts, in case it changed as they read it out
  if (LIVE.on) { if (mine) { state.rung = { no: no, at: at }; saveState(); } liveSend('till/' + no, { pence: +b.dataset.v, at: at }); } // the same card can be open on a phone too, so it goes there as well
  if (mine) return arrive(+b.dataset.v);
  $('#deskres').textContent = LIVE.on ? 'Sent to card ' + no.slice(0, 4) + ' ' + no.slice(4) + '. If that number is right, it goes on when their app is open.' : 'That card isn’t on this phone.' + (me() ? ' Yours is ' + me().no + '.' : '');
};
