/* Press Start, see yourself on the map, and it stops by itself when you're back at our door. Then use the 5% today or save it.
   The phone works it all out. While a walk is on it keeps how far round you are, which numbers you've passed and when you set off, so a reload doesn't lose it.
   Where you are is never kept: each new position takes the place of the last, and the rest is wiped when you finish or stop.
   On the test link the page isn't allowed to ask where the phone is, so there the test version walks the loop for you, speeded up. */
var DOOR = { lat: 52.707541, lon: -2.756763 }, PERLAT = 111194.93, PERLON = PERLAT * Math.cos(DOOR.lat * Math.PI / 180); // metres in one degree
var LINE = 45, SPOT = 60, HOME = 50, FAST = 7; // how far from the line, a number or our door still counts, in metres, and the fastest anyone runs, in metres a second
var SHAM = 24000; // how long the test version takes to walk a loop, in milliseconds
var here = null, eye = 0, beat = 0, frame = 0, look = '', closer = false, asking = false, drawn = '', barKey = '';

/* ---------- the loops ---------- */
function loopOf(id) {
  var L = LOOPS[id], p = L.pts, i; if (L.at) return L;
  for (L.at = [0], i = 1; i < p.length; i++) L.at.push(L.at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  L.len = L.at[i - 1]; return L;
}
/* the place so many metres along */
function placeAt(L, m) {
  var i = 1, k; while (i < L.at.length - 1 && L.at[i] < m) i++;
  k = Math.max(0, Math.min(1, (m - L.at[i - 1]) / (L.at[i] - L.at[i - 1] || 1))); return [0, 1].map(function (j) { return L.pts[i - 1][j] + (L.pts[i][j] - L.pts[i - 1][j]) * k; });
}
/* how far along you are, looking only between two distances. Where a loop passes the same place twice, the first one counts. */
function along(L, x, y, from, to) {
  var best = { off: 1e9, m: from }, i, a, b, dx, dy, len, k, m, off;
  for (i = 1; i < L.at.length && L.at[i - 1] <= to; i++) {
    if (L.at[i] < from) continue;
    a = L.pts[i - 1]; b = L.pts[i]; dx = b[0] - a[0]; dy = b[1] - a[1]; len = L.at[i] - L.at[i - 1] || 1;
    m = L.at[i - 1] + Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (len * len))) * len; m = Math.max(from, Math.min(to, m));
    k = (m - L.at[i - 1]) / len; off = Math.hypot(a[0] + dx * k - x, a[1] + dy * k - y);
    if (off < best.off - .5) { if (best.off < 25 && m - best.m > 120) break; best = { off: off, m: m }; }
  }
  return best;
}
function onMap(L, p) { return [546 + (p[0] - L.c[0]) * L.k, 437 - (p[1] - L.c[1]) * L.k]; }
function trace(L, a, b) {
  var l = [placeAt(L, a)]; L.pts.forEach(function (p, i) { if (L.at[i] > a && L.at[i] < b) l.push(p); }); l.push(placeAt(L, b));
  return 'M' + l.map(function (p) { return onMap(L, p).map(function (n) { return n.toFixed(1); }).join(' '); }).join('L');
}

/* ---------- following you round ---------- */
/* Can this page ask the phone where it is? A page shown inside Claude can't, and that is where the test link opens. */
function canSee() { var p = document.featurePolicy; return !!navigator.geolocation && !window.claude && (!p || !p.allowsFeature || p.allowsFeature('geolocation')); }
function missed(w) { return w.got.filter(function (g) { return !g; }).length; }
/* One look at where you are: metres east and north of our door, give or take so many, at a time in milliseconds. */
function fix(x, y, give, t) {
  var w = state.walk, L, off, hit, news = '', now = Date.now(); if (!w || w.done) return letGo();
  L = loopOf(w.id); here = { x: x, y: y, give: give, t: t }; off = Math.hypot(x, y);
  if (give > 100) { look = 'rough'; return show(); }
  if (!w.at) { // it starts by itself at our door
    if (off > HOME + 30) { look = 'far'; return show(); }
    w.at = w.last = t; news = 'Your walk has started.';
  }
  hit = along(L, x, y, Math.max(0, w.m - 30), w.m + 60 + FAST * Math.max(0, t - w.last) / 1000); // the phone may have been asleep: you can be as far on as the time allows
  if (hit.off <= Math.max(LINE, give)) { w.m = Math.max(w.m, hit.m); w.last = t; }
  look = t - w.last > 20000 ? 'off' : '';
  L.spots.forEach(function (s, i) { if (!w.got[i] && Math.hypot(x - s[0], y - s[1]) <= SPOT) { w.got[i] = 1; news = moveOf(w.id).way[i][0] + ', done.'; } });
  if (off > 150) w.away = 1;
  if (w.away && off <= HOME) { if (missed(w) <= 1) return back(t); look = 'short'; } // one missed number is fine: phones nod off
  if (news || now - (w.kept || 0) > 5000) { w.kept = now; saveState(); }
  if (news) { say(news); buzz(18); }
  show();
}
/* back at our door with the numbers passed: it stops by itself, and the 5% is on the card before anything is tapped */
function back(t) {
  var w = state.walk; letGo(); w.mins = Math.max(1, Math.round((t - w.at) / 60000)); w.m = loopOf(w.id).len; w.done = 1; look = ''; asking = closer = false;
  earn(w); saveState(); buzz([20, 90, 20]); refresh('five', 'ticket', 'moveline', 'movebar');
  if ($('.walk')) fillWalk(); else if (!topDialog()) ACT.walkmap(); else strips();
  say('You’re back. ' + won(w));
}
function earn(w) { w.had = ticket() ? 1 : 0; if (me() && !w.had) addMove(w.id, 'app'); }
function endWalk() { letGo(); state.walk = here = null; look = drawn = barKey = ''; asking = closer = false; saveState(); strips(); }

/* where the positions come from: the phone, or the test version walking the loop */
function keepUp() {
  var w = state.walk; letGo(); if (!w || w.done) return; if (w.sham) { pretendWalk(); return stayAwake(); }
  look = here ? look : w.at ? 'find' : 'ask';
  eye = navigator.geolocation.watchPosition(function (p) { var c = p.coords; fix((c.longitude - DOOR.lon) * PERLON, (c.latitude - DOOR.lat) * PERLAT, c.accuracy, Date.now()); },
    function (e) { if (e.code === 1) { letGo(); look = 'no'; } else if (!here) look = 'find'; show(); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
  beat = setInterval(function () { var v = state.walk; if (v && v.at && here && Date.now() - here.t > 45000) look = 'quiet'; show(); }, 5000); // the minutes tick over even when you stand still
  stayAwake();
}
function letGo() { if (eye) navigator.geolocation.clearWatch(eye); if (frame) cancelAnimationFrame(frame); clearInterval(beat); eye = frame = beat = 0; stayAwake(); }
function pretendWalk() {
  var w = state.walk, L = loopOf(w.id), t0 = w.t, m = w.m, was = 0, rest = 900, n = missed(w);
  frame = requestAnimationFrame(function step(ts) {
    var gap, p; if (!state.walk || state.walk.t !== t0 || state.walk.done) { frame = 0; return; }
    frame = requestAnimationFrame(step); gap = was ? Math.min(80, ts - was) : 0; was = ts; if (asking) return;
    if (rest > 0) { rest -= gap; if (here) return; } else m = Math.min(L.len, m + L.len * gap / SHAM);
    p = placeAt(L, m); fix(p[0], p[1], 5, 1 + m / 1.18 * 1000); // four and a quarter kilometres an hour
    if (state.walk && n !== missed(state.walk)) { n = missed(state.walk); rest = 500; } // a moment at each number
  });
}
/* a walk that was on when the app was closed or reloaded carries on, unless that was half a day ago. The test version's walk waits for the map. */
function walkAgain() { var w = state.walk; if (!w) return; if (Date.now() - w.t > 432e5) return endWalk(); if (!w.sham) keepUp(); }
document.addEventListener('visibilitychange', function () { if (document.hidden || !state) return; if (eye) keepUp(); else stayAwake(); }); // some phones stop watching while the app is away

/* ---------- what it says ---------- */
function milesOf(id) { return parseFloat(moveOf(id).mi); } // a number, for working out. Pages show moveOf(id).mi, so 1.0 stays 1.0
function milesDone(w) { return (w.m / loopOf(w.id).len * milesOf(w.id)).toFixed(1); }
function minsDone(w) { return w.done ? w.mins : !w.at ? 0 : Math.max(0, Math.floor(((w.sham ? here ? here.t : w.last : Date.now()) - w.at) / 60000)); }
function takes(n) { return n < 90 ? plural(n, 'minute') : Math.floor(n / 60) + ' hr ' + n % 60 + ' min'; }
function seenAs(w) { return w.id === 'five' ? 'bridges' : 'places'; }
/* the next number to head for. One you've already gone past without it noticing is left behind, unless too many are missing. */
function nextOne(w) { var i = w.got.lastIndexOf(1) + 1; while (i < w.got.length && w.got[i]) i++; return i < w.got.length || missed(w) <= 1 ? i : w.got.indexOf(0); }
function walkLine() { var w = state.walk; return w.done ? me() ? 'You’re back from your walk.' : 'You’re back. Set up your card to keep your 5% off.' : 'Your walk is on. ' + milesDone(w) + ' of ' + moveOf(w.id).mi + ' miles.'; }
function won(w) { var x = ticket(); return w.had ? 'Your ' + (x && x.pastry ? 'free pastry' : '5% off') + ' is still on your card.' : x && x.pastry ? 'That’s five, so there’s a free pastry on your card.' : 'That’s 5% off.'; }

function mapArt(w) {
  var L = loopOf(w.id), at = function (p) { return 'transform="translate(' + onMap(L, p).map(function (n) { return n.toFixed(1); }).join(' ') + ')"'; };
  return '<div class="pan"><img src="img/move/' + w.id + '-base.webp" alt=""><svg viewBox="0 0 1092 874" preserveAspectRatio="none" role="img" aria-label="' + moveOf(w.id).alt + '"><path class="bed" d="' + trace(L, 0, L.len) + '"/><path class="todo" d="' + trace(L, w.m, L.len) + '"/><path class="gone" d="' + trace(L, 0, w.m) + '"/>' +
    L.spots.map(function (s, i) { return '<g ' + at(s) + '><g class="n' + (w.got[i] ? ' got' : '') + '"><circle r="37"/><text y="17">' + (i + 1) + '</text><path d="M-16 1-5 12 16-11"/></g></g>'; }).join('') +
    '<g ' + at([0, 0]) + '><g class="door"><circle r="42"/><svg x="-20" y="-19.4" width="40" height="38.8" viewBox="1716.15 0 849.54 821.21"><use href="#o"/></svg></g></g>' +
    '<g class="you" style="display:none"><circle class="halo" r="48"/><g><circle class="dot" r="24"/></g></g></svg></div>';
}
PART.walkfacts = function () {
  var w = state.walk, n; if (!w) return ''; n = w.got.length;
  return '<div class="facts card"><div><b>' + milesDone(w) + '</b><span>of ' + moveOf(w.id).mi + ' miles</span></div><div><b>' + minsDone(w) + '</b><span>minutes</span></div><div><b>' + (n - missed(w)) + '</b><span>of ' + n + ' ' + seenAs(w) + '</span></div></div>';
};
PART.walknext = function () {
  var w = state.walk, i, m, l, far; if (!w || w.done) return ''; m = moveOf(w.id); i = nextOne(w); l = w.got.length;
  var box = function (h, t, more) { return '<section class="card next"><h3>' + h + '</h3><p class="soft" style="margin-top:5px">' + t + '</p>' + (more || '') + '</section>'; };
  var sham = '<button type="button" class="btn soft wide" style="margin-top:13px" data-act="walk" data-id="' + w.id + '" data-v="sham">Test version: walk it for me</button>';
  if (look === 'ask') return box('Say yes when your phone asks', 'It lets this page see where you are while you walk, and at no other time.');
  if (look === 'find') return box('Finding you', 'This is quicker outside, away from tall buildings.');
  if (look === 'rough') return box('Your phone is only giving a rough position', 'Check that precise location is switched on for your browser, and that you’re outside.');
  if (look === 'far') { far = Math.hypot(here.x, here.y); return box('You’re ' + (far < 800 ? Math.round(far / 50) * 50 + ' metres' : (far / 1609.344).toFixed(1) + ' miles') + ' from our door', 'We’re at 5 Bellstone. Keep this open and the walk starts by itself when you get here.', '<a class="link" href="' + mapTo(m.pin) + '" target="_blank" rel="noopener">Directions to our door</a>' + sham); }
  if (look === 'no') return box('Your phone won’t say where you are', 'You can allow it for this page in your phone’s settings. Or do the walk anyway, take a photo on the way, and show us when you pay.', sham);
  if (look === 'quiet') return box('Lost you for a moment', 'Carry on walking. It catches up by itself.');
  if (look === 'off') return box('You’re off the loop', 'The dotted line on the map takes you back to it.');
  if (look === 'short') return box('You’re back, with ' + plural(missed(w), seenAs(w) === 'bridges' ? 'bridge' : 'place') + ' to go', 'Your phone saw you at ' + (l - missed(w)) + ' of the ' + l + '. If it nodded off on the way, show us a photo or your watch when you pay, and we’ll sort it out.');
  return '<section class="card next"><div class="row"><span class="no">' + (i < l ? i + 1 : O()) + '</span><div class="grow"><p class="s13 semi soft">' + (w.at ? 'Next' : 'First') + '</p><h3>' + m.way[i][0] + '</h3></div></div><p class="soft">' + m.way[i][1] + '</p></section>';
};
PART.walkbar = function () {
  var w = state.walk; if (!w || w.done) return '';
  if (asking) return '<p class="semi">Stop here? You’ve done ' + milesDone(w) + ' of ' + moveOf(w.id).mi + ' miles, so there’s no 5% this time.</p><div class="two2" style="margin-top:8px"><button type="button" class="btn" data-act="walkon">Carry on</button><button type="button" class="btn soft" data-act="walkoff">Stop</button></div>';
  return '<button type="button" class="btn soft wide" data-act="walkstop">' + (w.at || w.sham ? 'Stop' : 'Not now') + '</button><p class="s13 soft" style="margin-top:8px">' + (w.sham ? '<b>Test version.</b> This link can’t see where you are, so it’s walking the loop for you, speeded up.' : 'Keep this open with the screen on. If your phone nods off, open it again at the next number.') + '</p>';
};

/* ---------- the map, full screen ---------- */
function walkBody(w) {
  var x = ticket(); if (!w.done) return '<div class="walkmap">' + mapArt(w) + '<button type="button" class="x zoom" data-act="walkzoom" aria-label="Closer"><i>' + ic('plus') + '</i></button></div>' + part('walkfacts') + part('walknext');
  return '<div class="walkmap">' + mapArt(w) + '</div><section class="card won5"><div class="row"><span class="bigtick">' + ic('check') + '</span><p class="grow"><b class="h3">' + won(w) + '</b><span class="soft" style="display:block;margin-top:3px">' + moveOf(w.id).mi + ' miles in ' + takes(w.mins) + '. ' +
    (w.had ? 'It’s for ' + moveOf(x.what).did + ', and you have until ' + SHOP.long(x.by) + '. One walk a week counts.' : x ? 'Use it now, or keep it on your card until ' + SHOP.long(x.by) + '.' : 'It goes on your card, so let’s set one up.') + '</span></p></div>' + (x ? part('five', 'won') : '') + '</section><p class="lead s13 soft">Where you walked has been wiped. We only keep which one you did, and the last day to use it.</p>';
}
function walkBar(w) {
  if (!w.done) return part('walkbar');
  if (!ticket()) return '<button type="button" class="btn wide" data-act="walkcard">Set up my card</button>';
  return w.had ? '<div class="two2"><button type="button" class="btn" data-act="walkuse">Show my card</button><button type="button" class="btn soft" data-act="shut">Done</button></div>' : '<div class="two2"><button type="button" class="btn" data-act="walkuse">Use it today</button><button type="button" class="btn soft" data-act="walksave">Save it for later</button></div>';
}
function walkTitle(w) { return w.done ? 'You’re back' : moveOf(w.id).name; }
ACT.walkmap = function (b) {
  var w = state.walk, d = b && b.closest && b.closest('dialog'); if (!w) return;
  if (d && !d.classList.contains('walk')) return shut(d, function () { ACT.walkmap(); }); // from a walk's own page: that closes first
  if (w.done && me() && !w.had && !ticket()) earn(w); drawn = barKey = '';
  open('full walk', walkTitle(w), '<div class="htop"><h2>' + walkTitle(w) + '</h2>' + xbtn(w.done ? 'Close' : 'Close the map. The walk carries on') + '</div><div class="body">' + walkBody(w) + '</div><div class="bar">' + walkBar(w) + '</div>', walkShut);
  if (!w.done && !eye && !frame) keepUp(); show();
};
function fillWalk() {
  var w = state.walk, d = $('.walk'); $('.htop h2', d).textContent = walkTitle(w); d.setAttribute('aria-label', walkTitle(w)); $('.htop .x', d).setAttribute('aria-label', 'Close');
  $('.body', d).innerHTML = walkBody(w); $('.bar', d).innerHTML = walkBar(w); $('.body', d).scrollTop = 0; focusOn($('.htop h2', d));
}
/* closed: a walk that has started carries on, and a line under the header says so. One that is over is on the card already. */
function walkShut() { var w = state.walk; asking = closer = false; if (w && (w.done ? me() : !w.at && !w.sham)) endWalk(); else strips(); refresh('five', 'ticket', 'moveline', 'movebar'); }
function show() {
  var w = state.walk, d = $('.walk'), L, q, z, k, to; if (!w) return;
  if (d && !w.done) {
    L = loopOf(w.id); $('.gone', d).setAttribute('d', trace(L, 0, w.m)); $('.todo', d).setAttribute('d', trace(L, w.m, L.len));
    $$('.n', d).forEach(function (g, i) { g.classList.toggle('got', !!w.got[i]); });
    q = here && onMap(L, [here.x, here.y]); if (q && (q[0] < 0 || q[0] > 1092 || q[1] < 0 || q[1] > 874)) q = null;
    $('.you', d).style.display = q ? '' : 'none'; if (q) { $('.you', d).setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ')'); $('.halo', d).setAttribute('r', Math.max(48, Math.min(200, here.give * L.k)).toFixed()); }
    z = closer && q ? 2.4 : 1; to = function (v) { return (Math.min(0, Math.max(1 - z, .5 - v * z)) * 100).toFixed(2) + '%'; }; // closer: you in the middle, without going past the edge of the map
    $('.walkmap', d).classList.toggle('near', z > 1); $('.pan', d).style.transform = z > 1 ? 'translate(' + to(q[0] / 1092) + ',' + to(q[1] / 874) + ') scale(' + z + ')' : '';
  }
  k = [w.got.join(''), milesDone(w), minsDone(w), look, w.at ? 1 : 0, look === 'far' ? Math.round(Math.hypot(here.x, here.y) / 50) : ''].join();
  if (k !== drawn) { drawn = k; if (d) refresh('walkfacts', 'walknext'); else { to = $('.strip.on p'); if (to) to.textContent = walkLine(); else strips(); } }
  k = [asking, w.at ? 1 : 0, w.done, w.sham].join(); if (d && k !== barKey) { barKey = k; refresh('walkbar'); }
}

/* ---------- buttons ---------- */
ACT.walk = function (b) {
  var id = b.dataset.id, d = topDialog(), sham = b.dataset.v === 'sham' || !canSee(); letGo();
  state.walk = { id: id, t: Date.now(), m: 0, got: LOOPS[id].spots.map(function () { return 0; }), at: 0, last: 0, away: 0, sham: sham ? 1 : 0, done: 0 };
  here = null; look = drawn = barKey = ''; asking = closer = false; saveState(); if (!sham) keepUp(); // asked straight away, while the tap still counts
  if (d) { if (d.classList.contains('walk')) d.done = null; shut(d, function () { ACT.walkmap(); }); } else ACT.walkmap();
};
ACT.walkzoom = function (b) { closer = !closer; b.setAttribute('aria-label', closer ? 'The whole loop' : 'Closer'); b.innerHTML = '<i>' + ic(closer ? 'minus' : 'plus') + '</i>'; show(); };
ACT.walkstop = function () { var w = state.walk; if (!w.at) { endWalk(); return shut(); } asking = true; show(); focusOn($('.walk [data-act=walkon]')); };
ACT.walkon = function () { asking = false; show(); focusOn($('.walk [data-act=walkstop]')); };
ACT.walkoff = function () { endWalk(); shut(); say('Stopped, and wiped.'); };
ACT.walkuse = function () { var d = topDialog(); endWalk(); shut(d, function () { ACT.till(); }); };
/* saved: it waits on the card, and stays switched off at the till until they switch it on */
ACT.walksave = function () {
  var x = ticket(), d = topDialog(); x.keep = 1; endWalk();
  shut(d, function () { var t = $('#main [data-part=ticket] > *') || $('#main [data-part=moveline] > *'); if (t) t.scrollIntoView({ block: 'center' }); say('Saved on your card until ' + SHOP.long(x.by) + '.'); });
};
ACT.walkcard = function () { var d = topDialog(); shut(d, function () { askToSetUp(function () { earn(state.walk); endWalk(); }, '[data-part=ticket]', 'Your 5% off is on it.'); $('.setup form').insertAdjacentHTML('afterbegin', '<p class="lead semi">Your 5% off goes on your card, so let’s set one up.</p>'); }); };
