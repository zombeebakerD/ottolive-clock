/* Go for a walk, a run or a ride, and it's 5% off. Every fifth one is a pastry instead.
   Fourteen loops start at our door: press Start and walk.js follows you round. Ten of them, drawn on the map on 30 December 2026, are marked as not walked yet. For the rest, show us at the till. It's an idea for now: nothing is linked. */
function moveOf(id) { return MOVES.filter(function (m) { return m.id === id; })[0] || MOVES[0]; }
function usedMoves() { return state.moves.filter(function (x) { return x.used; }); }
/* the one waiting to be shown at the till. There is only ever one. */
function ticket() { var t = SHOP.now(clock()).iso, x = state.moves[state.moves.length - 1]; return x && !x.used && x.by >= t ? x : null; }
/* one more done. One a week counts, so in this test each one is a week after the last. how: 'app' when the app followed the walk, 'strava' when it came from Strava. */
function addMove(id, how) {
  var l = state.moves = usedMoves(), last = l[l.length - 1], d = SHOP.now(clock()).iso, by; if (last && last.by > d) d = last.by;
  by = SHOP.add(d, 7); while (!SHOP.hours(by)) by = SHOP.add(by, 1); // never the last day on a day we're shut
  l.push({ what: id, by: by, pastry: (l.length + 1) % 5 === 0, used: 0, how: how || '' }); saveState();
}
/* what to have ready at the till for it */
function showUs(x) { return x.how === 'app' ? 'The app followed you round, so there’s nothing to show us.' : x.how === 'strava' || x.strava ? 'It came from Strava, so there’s nothing to show us.' : 'Show us ' + lower(moveOf(x.what).show); }
function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

VIEWS.walks = function () {
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1">Go for a walk, get 5% off</h1><p>Or a run, or a ride. Fourteen of them start at our door: press Start, and the app follows you round and stops by itself when you’re back. For the rest, show us when you pay.</p><p style="margin-top:10px"><span class="tag idea">An idea for now</span></p></div>' + part('ticket') +
    '<h2 class="lead">Walks</h2>' + moveSet(false) + moreSet() + '<h2 class="lead">Runs and rides</h2>' + moveSet(true) +
    '<h2 class="lead">Do it with us</h2>' + part('meets') +
    '<h2 class="lead">Show us at the till</h2>' + showWays() + '<h2 class="lead">Do five</h2>' + part('five') +
    '<h2 class="lead">Questions people ask</h2><div class="rows">' + MOVE_FAQ.map(function (f) { return fold(f.q, '<p>' + f.a + '</p>'); }).join('') + '</div>' +
    '<p class="lead sample">An idea for now. The 5%, the free pastry, the rules and the dates are samples. The loops were measured on a map from our door, and someone from the bakery would walk each one first. On this link, Start walks the loop for you, speeded up. Map data © OpenStreetMap contributors.</p></div>';
};
/* one big picture, two small ones and a row, twice over */
function moveSet(run) {
  var l = MOVES.filter(function (m) { return !m.more && !!m.run === run; }), b = l[0], r = l[3];
  return '<button type="button" class="feature goes" data-act="move" data-id="' + b.id + '"><span class="pic"><img src="img/move/' + b.pic + '.webp" alt=""></span><span class="b"><b class="h2">' + b.name + '</b><span class="soft">' + b.line + '</span><span class="semi s13">' + b.mi + ' miles, about ' + b.time + ' on foot</span></span></button>' +
    '<div class="tiles" style="margin-top:13px">' + l.slice(1, 3).map(function (m) { return '<button type="button" class="tile under goes" data-act="move" data-id="' + m.id + '"><img src="img/move/' + m.pic + '.webp" alt=""><span class="h">' + m.name + '</span><span class="p">' + m.line + '</span></button>'; }).join('') + '</div>' +
    '<button type="button" class="mini goes" style="margin-top:13px" data-act="move" data-id="' + r.id + '">' + (r.pic ? '<img src="img/move/' + r.pic + '.webp" alt="">' : '<span class="nopic">' + watchArt('30', 'min') + '</span>') + '<span class="grow"><b class="h3" style="display:block">' + r.name + '</b><span class="s13 soft" style="display:block;margin-top:3px">' + r.line + '</span></span>' + ic('next', 'sm') + '</button>';
}

/* the ten more loops from our door. Nobody has walked them yet, and the ones that cross a bridge we still need to check come last, under their own heading. */
function moreSet() {
  var l = MOVES.filter(function (m) { return m.more; }).sort(function (a, b) { return a.mi - b.mi; });
  return '<h2 class="lead">More loops from our door</h2><p class="lead soft">Ten more, all from our door and back. We drew them on the map, and nobody from the bakery has walked them yet.</p>' + l.filter(function (m) { return !m.warn; }).map(moreRow).join('') +
    '<h3 class="lead" style="margin-top:21px">These cross a bridge we still need to check</h3>' + l.filter(function (m) { return m.warn; }).map(moreRow).join('');
}
function moreRow(m) {
  return '<button type="button" class="mini goes" data-act="move" data-id="' + m.id + '"><img src="img/move/' + m.pic + '.webp" alt=""><span class="grow"><b class="h3" style="display:block">' + m.name + '</b><span class="s13 soft" style="display:block;margin-top:3px">' + m.mi + ' miles, about ' + m.time.replace(/^1 hr (\d+)$/, '1 hr $1 min') + (/^Has some steps/.test(m.ground) && !/steps/.test(m.line) ? ', with some steps' : '') + '</span><span class="s13 soft" style="display:block">' + m.line + '</span><span class="tag">Not walked yet</span></span>' + ic('next', 'sm') + '</button>';
}

/* ---------- the sheet for one of them ---------- */
ACT.move = function (b) {
  var m = moveOf(b.dataset.id), meet = MEETS.filter(function (x) { return x.id === m.id; })[0], pic = m.map || m.pic;
  sheet(m.name, (pic ? '<img class="mapbig" src="img/move/' + pic + '.webp" alt="' + (m.alt || '') + '">' : '<span class="art">' + watchArt('30', 'min') + '</span>') +
    (m.mi ? '<div class="facts wash" style="margin-top:13px"><div><b>' + m.mi + '</b><span>miles</span></div><div><b>' + m.km + '</b><span>km</span></div><div><b>' + m.time + '</b><span>' + (m.id === 'ride' ? 'riding' : m.id === 'parkrun' ? 'every week' : 'walking') + '</span></div></div>' : '') +
    (m.more ? '<div class="warnline" style="margin-top:13px">' + ic('info') + '<p class="grow"><b>Not walked yet.</b> We drew it on the map from our door, and nobody from the bakery has walked it yet.</p></div>' +
      (m.warn ? '<div class="warnline" style="margin-top:8px">' + ic('info') + '<p class="grow"><b>' + m.warn[0] + '.</b> ' + m.warn[1] + '</p></div>' : '') : '') +
    (m.text ? '<p style="margin-top:16px">' + m.text + '</p>' : '') +
    (m.id === 'out' ? '<div style="margin-top:8px">' + FURTHER.map(further).join('') + '</div>' : '') +
    (m.more ? '<p class="h3" style="margin-top:21px">On the way</p>' : '') + // these have no directions yet, only the places the walk map numbers
    (m.way ? '<ol class="steps" style="margin-top:' + (m.more ? 13 : 21) + 'px">' + m.way.map(function (x, i) { return '<li><span class="no">' + (i + 1) + '</span><span><b>' + x[0] + '</b>' + (m.more ? '' : '<span class="soft" style="display:block">' + x[1] + '</span>') + '</span></li>'; }).join('') + '</ol>' : '') +
    (m.ground ? '<p class="soft" style="margin-top:16px">' + m.ground + '</p>' : '') +
    (LOOPS[m.id] ? '<div class="wash" style="margin-top:16px"><p class="h3">Press Start at our door</p><p class="s13 soft" style="margin-top:3px">Keep the app open with the screen on, and it follows you round, ticking off each ' + (m.id === 'five' ? 'bridge' : 'number') + '. It stops by itself when you’re back, and the 5% goes on your card. If your phone nods off on the way, show us ' + lower(m.show).replace(/\.$/, '') + ' when you pay.</p></div>' :
    '<div class="wash" style="margin-top:16px"><p class="h3">Show us when you pay</p><p class="s13 soft" style="margin-top:3px">' + m.show + '</p></div>') + (meet ? '<div style="margin-top:8px">' + part('meet', m.id) + '</div>' : '') +
    (m.url ? '<a class="btn soft wide" style="margin-top:16px" href="' + m.url + '" target="_blank" rel="noopener">' + capital(m.by) + ic('out', 'sm') + '</a>' : '') +
    (m.pin ? '<a class="link mid" style="width:100%;justify-content:center" href="' + mapTo(m.pin) + '" target="_blank" rel="noopener">' + (LOOPS[m.id] ? 'Directions to our door' : 'Directions to the start') + '</a>' : ''), part('movebar', m.id)).querySelector('.bar').classList.toggle('try', !LOOPS[m.id] || !canSee());
};
function mapTo(p) { return 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(p); }
function further(r) {
  return fold(r.name + '<span class="s13 soft" style="display:block;font-weight:400">' + r.at + ', ' + r.mi + ' miles</span>', '<p>' + r.text + '</p><p class="soft">' + r.ground + '</p><p class="s13"><a class="link" href="' + r.url + '" target="_blank" rel="noopener">The route, from ' + r.by + '</a><br><a class="link" href="' + mapTo(r.pin) + '" target="_blank" rel="noopener">Directions to the start</a></p>');
}
PART.movebar = function (id) {
  var x = ticket(), w = state.walk;
  if (w && LOOPS[id]) return '<p class="s13"><b>' + walkLine() + '</b></p><button type="button" class="btn wide" data-act="walkmap">See the map</button>';
  if (LOOPS[id] && !x) return '<p class="s13">' + (canSee() ? '<b>From our door and back.</b> <span class="soft">Press Start, and the walk begins when you’re at our door. It stops by itself when you’re back.</span>' : '<b>Test version.</b> <span class="soft">This link can’t see where you are, so it walks the loop for you, speeded up.</span>') + '</p><button type="button" class="btn wide" data-act="walk" data-id="' + id + '">Start the walk</button>';
  return x ? '<p class="s13"><b>' + (x.pastry ? 'Your free pastry is ready.' : 'Your 5% off is ready.') + '</b> <span class="soft">It’s for ' + moveOf(x.what).did + '. Use that one first.</span></p><button type="button" class="btn wide" data-act="cardnow">Show my card</button>' :
    '<p class="s13"><b>Try it.</b> <span class="soft">Each tap here counts as a new week. In the shop, we’d check it at the till.</span></p><button type="button" class="btn wide" data-act="moved" data-id="' + id + '">I’ve done it</button>';
};
ACT.moved = function (b) {
  var id = b.dataset.id, d = topDialog(), x, h; $('#say').textContent = '';
  if (!me()) return shut(d, function () { askToSetUp(function () { addMove(id); }, '[data-part=ticket]', 'Your 5% off is on it.'); $('.setup form').insertAdjacentHTML('afterbegin', '<p class="lead semi">Your 5% off goes on your card, so let’s set one up.</p>'); });
  addMove(id, b.dataset.by); buzz(18); refresh('five', 'ticket', 'moveline'); x = ticket(); h = x.pastry ? 'That’s five' : 'That’s 5% off';
  $('.htop h2', d).textContent = h; d.setAttribute('aria-label', h);
  $('.body', d).innerHTML = '<div class="won5">' + (x.pastry ? '<img class="mapbig" src="img/p/painchoc.webp" alt="">' : '') + '<div class="row"><span class="bigtick">' + ic('check') + '</span><p class="grow"><b class="h3">' + (x.pastry ? 'Your free pastry is on your card.' : 'It’s on your card.') + '</b><span class="soft" style="display:block;margin-top:3px">' + 'Use it in the shop by ' + SHOP.long(x.by) + '. ' + (x.strava ? showUs(x) : showUs(x).replace(/^Show us/, 'When you pay, show us')) + '</span></p></div>' + part('five', 'won') + '</div>';
  $('.bar', d).innerHTML = '<div class="two"><button type="button" class="btn" data-act="cardnow">Show my card</button><button type="button" class="btn soft" data-act="shut">Done</button></div>';
  $('.body', d).scrollTop = 0; focusOn($('.htop h2', d));
};
ACT.cardnow = function () { var d = topDialog(); if (d) shut(d, function () { ACT.till(); }); else ACT.till(); };

/* ---------- where you are up to ---------- */
PART.ticket = function () {
  var x = ticket(), l = state.moves[state.moves.length - 1], t = SHOP.now(clock()).iso;
  if (!x) return l && !l.used && l.by >= SHOP.add(t, -14) ? '<p class="lead soft">Your ' + (l.pastry ? 'free pastry' : '5% off') + ' ran out on ' + SHOP.long(l.by) + '. Do another one whenever you like.</p>' : '';
  return '<section class="card ticket"><div class="row"><span class="bigtick">' + ic('check') + '</span><div class="grow"><h2>' + (x.pastry ? 'Your free pastry is ready' : 'Your 5% off is ready') + '</h2><p class="s13 soft" style="margin-top:3px">For ' + moveOf(x.what).did + '. ' + (x.keep ? 'Saved until ' : 'Use it by ') + SHOP.long(x.by) + '. ' + showUs(x) + '</p></div></div><button type="button" class="btn wide" style="margin-top:13px" data-act="cardnow">Show my card</button></section>';
};
/* a row of five with ticks in it, so it doesn't look like the stamp card. The one that is waiting has a dashed edge until it has been shown at the till. */
PART.five = function (how) {
  var on = usedMoves().length % 5, x = ticket(), full = x && x.pastry, sum = on + (x ? 1 : 0), left = 5 - sum, h = '';
  for (var i = 1; i < 5; i++) h += '<li class="st' + (i <= on ? ' on' : x && i === on + 1 ? ' wait' + (how ? ' land' : '') : '') + '">' + (i <= on || x && i === on + 1 ? ic('check') : '<span aria-hidden="true">5%</span>') + '<span class="vh">Number ' + i + ': 5% off' + (i <= on ? ', done' : x && i === on + 1 ? ', ready to use' : '') + '</span></li>';
  h = '<ol class="stamps ticks" aria-label="' + sum + ' of 5 done">' + h + '<li class="st free' + (full ? ' ready' : '') + '"><img src="img/t/painchoc.webp" alt=""><span class="lab" aria-hidden="true">' + (full ? 'Ready' : 'Free') + '</span><span class="vh">Number 5: a free pastry' + (full ? ', ready' : '') + '</span></li></ol>';
  var t = full ? 'Your free pastry is ready' : on || x ? left + ' more to a free pastry' : 'The fifth one is a pastry';
  return how ? '<h3 style="margin-top:21px">' + t + '</h3>' + h : '<section class="card stampcard"><div class="row between"><h3>' + t + '</h3><span class="n">' + sum + ' of 5</span></div>' + h + '<p class="legend">Any walk, run or ride here counts, one a week.</p></section>';
};
/* the line on Home */
PART.moveline = function () {
  var x = ticket();
  return '<a class="mini" href="#walks"><img src="img/move/dog.webp" alt=""><span class="grow"><span class="h3" style="display:block">' + (x ? x.pastry ? 'Your free pastry is ready' : 'Your 5% off is ready' : 'Go for a walk, get 5% off') + '</span><span class="s13 soft" style="display:block;margin-top:3px">' + (x ? 'For ' + moveOf(x.what).did + '. Use it by ' + SHOP.short(x.by) + '.' : 'The five bridges, the bakery 5k, or round the Quarry with the dog.') + '</span>' + (x ? '' : '<span class="tag" style="margin-top:8px">An idea for now</span>') + '</span>' + ic('next', 'sm') + '</a>';
};

/* ---------- together: the next dates. Always a Sunday, at least a week off. ---------- */
function meetDay(k) { var d = SHOP.add(SHOP.now(clock()).iso, 7); while (SHOP.wd(d) !== 0) d = SHOP.add(d, 1); return SHOP.add(d, 7 * (k - 1)); }
PART.meets = function () { return '<div class="rows">' + MEETS.map(function (m) { return '<div class="r">' + PART.meet(m.id, 1) + '</div>'; }).join('') + '</div><p class="s13 soft lead" style="margin-top:8px">Sample dates. We’d message you if it’s off for ice or a high river.</p>'; };
PART.meet = function (id, bare) {
  var m = MEETS.filter(function (x) { return x.id === id; })[0], d = meetDay(m.week), on = state.going[id] === d, p = SHOP.short(d).split(' ');
  return '<div class="row meet"><span class="miles"><b>' + p[1] + '</b>' + p[2] + '</span><span class="grow"><b class="semi" id="g-' + id + (bare ? '' : 's') + '">' + (bare ? m.name : 'Or do it with us') + '</b><span class="s13 soft" style="display:block">' + SHOP.long(d).split(' ')[0] + ', ' + m.at.charAt(0).toLowerCase() + m.at.slice(1) + '</span>' + (on ? '<span class="s13 semi" style="display:block">You’re in, for practice.' + (bare ? '' : ' It’s a sample date.') + '</span>' : '') + '</span><button type="button" class="btn small ' + (on ? '' : 'soft') + '" data-act="going" data-id="' + id + '" aria-pressed="' + on + '" aria-describedby="g-' + id + (bare ? '' : 's') + '">' + (on ? ic('check', 'sm') + 'Going' : 'I’m in') + '</button></div>';
};
ACT.going = function (b) {
  var id = b.dataset.id, d = meetDay(MEETS.filter(function (x) { return x.id === id; })[0].week), on = state.going[id] === d;
  if (on) delete state.going[id]; else state.going[id] = d; saveState(); refresh('meets', 'meet'); say(on ? 'No problem, you’re off the list.' : 'You’re in for ' + SHOP.long(d) + ', for practice. It’s a sample date.');
};

/* ---------- how to show us ---------- */
function watchArt(big, small) { return '<span class="watch" aria-hidden="true"><b>' + big + '</b><i>' + small + '</i></span>'; }
function phoneArt() { return '<span class="phone" aria-hidden="true"><b>5.3 km</b>' + ic('check') + '</span>'; }
function showWays() {
  return '<section class="card"><ul class="ways"><li><span class="art">' + watchArt('5.3', 'km') + '</span><b class="semi">Your watch</b></li><li><span class="art">' + phoneArt() + '</span><b class="semi">An app</b></li><li><span class="art snap"><img src="img/move/dog.webp" alt=""></span><b class="semi">A photo</b></li></ul><p style="margin-top:13px">For the ones without a Start button. Any of these will do, on any make. If we can see what you did and which day, that’s all we need.</p>' +
    part('stravaline') + '</section>';
}
PART.stravaline = function () { return '<button type="button" class="btn soft wide" style="margin-top:16px" data-act="strava0">' + (state.strava ? ic('check', 'sm') + 'Strava is linked' : 'Or link Strava') + '</button>'; };
function stravaName() { return state.strava ? 'Strava is linked' : 'Link Strava'; }
ACT.strava0 = function () { sheet(stravaName(), part('strava'), part('stravabar')).querySelector('.bar').classList.add('try'); };
PART.strava = function () {
  if (state.strava) return '<div class="look5"><span class="art">' + phoneArt() + '</span><p><b class="semi">You go for the bakery 5k.</b> Once it’s saved on Strava, your 5% off should be on your card.</p></div><p class="soft">Nobody at the bakery would see your Strava.</p>';
  return '<p class="soft">Strava is an app that records walks, runs and rides.</p><ol class="steps" style="margin-top:16px">' + [['Say yes once', 'Strava asks if this app can see your walks, runs and rides.'], ['Go for your walk', 'Record it on your phone or watch. Strava works with Apple Watch, Garmin and Samsung Health, among others.'], ['Your 5% off goes on your card', 'Once the walk is saved on Strava. If it isn’t there, or you’ve set it to Only You, show us your phone instead.']].map(function (x, i) { return '<li><span class="no">' + (i + 1) + '</span><span><b>' + x[0] + '</b><span class="soft" style="display:block">' + x[1] + '</span></span></li>'; }).join('') + '</ol><p class="s13 soft" style="margin-top:13px">The app would check that you’d done it, put 5% off on your card and keep nothing else. Nobody at the bakery would see your Strava, and you could unlink it whenever you like.</p>';
};
PART.stravabar = function () {
  return state.strava ? '<p class="s13"><b>Try it.</b> <span class="soft">Strava isn’t really linked.</span></p><div class="two"><button type="button" class="btn" data-act="' + (ticket() ? 'cardnow' : 'moved') + '" data-id="5k" data-by="strava">' + (ticket() ? 'Show my card' : 'See it arrive') + '</button><button type="button" class="btn soft" data-act="strava">Unlink</button></div>' :
    '<p class="s13"><b>Try it.</b> <span class="soft">Nothing is really linked, and we can’t see your Strava.</span></p><button type="button" class="btn wide" data-act="strava">Link it</button>';
};
ACT.strava = function () { var d = topDialog(); state.strava = !state.strava; saveState(); refresh('strava', 'stravabar', 'stravaline'); $('.htop h2', d).textContent = stravaName(); d.setAttribute('aria-label', stravaName()); $('.body', d).scrollTop = 0; say(state.strava ? 'Linked, for practice.' : 'Unlinked.', true); };

/* ---------- at the till: it goes on this visit unless it is switched off ---------- */
function tillTicket() {
  var x = ticket(), what, r, p, wait, bold; if (!x) return '';
  what = x.pastry ? 'free pastry' : '5% off'; r = STAMPS.ready(state.card); p = r.length && x.pastry && !till.title ? tillPick() : { n: 0 }; wait = p && p.n; // one free item per visit, so the pastry waits for a treat off the stamp card
  bold = till.keep ? 'No ' + what + ' this visit' : (x.pastry ? 'A ' : '') + what + (till.title || wait ? ' next visit' : p ? ' this visit' : '');
  return '<div class="wash ticket row between"><div class="grow"><p class="semi" id="tk">' + bold + '</p><p class="s13 soft">' + (till.keep ? x.keep ? 'Saved for later. Switch it on to use it now. ' : 'Kept for another visit. ' : p && !wait ? 'For ' + moveOf(x.what).did + '. ' + showUs(x) + ' ' + (x.pastry ? 'It needs a £5+ spend. ' : '') : 'One free item per visit, so this waits if you take your ' + STAMPS.FREE[p ? p.n : r[r.length - 1]].short + '. ') + 'Use it by ' + SHOP.short(x.by) + '.</p></div><button type="button" class="sw" role="switch" data-act="useticket" aria-checked="' + !till.keep + '" aria-label="Use my ' + what + '" aria-describedby="tk"></button></div>';
}
ACT.useticket = function () { till.keep = !till.keep; refresh('till'); };
/* used when they pay. Gives back what to say first, what to say last, and whether a pastry went with it. A pastry follows the stamp card's rule: £5 or more, and one free item per visit. */
function useTicket(pence, day, treat) {
  var x = ticket(); if (!x) return { say: '', after: '' };
  if (till.keep || x.pastry && (treat || pence < STAMPS.MIN)) return { say: '', after: ' ' + (x.pastry ? 'The pastry for doing five' : 'Your 5% off') + ' is still there until ' + SHOP.short(x.by) + '.', two: x.pastry };
  x.used = 1; // used, but not which day
  return x.pastry ? { say: 'That’s for doing five. ', after: '', pastry: true, two: true } : { say: '5% off, so you paid ' + money(Math.round(pence * .95)) + ' instead of ' + money(pence) + '. ', after: '' };
}
