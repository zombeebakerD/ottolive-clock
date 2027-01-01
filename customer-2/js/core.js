'use strict';
/* The rules, with no screen code in here, so they can be tested on their own.
   Hours, order days and allergens follow ottolive.co.uk. The stamp card follows the real shop card. */
(function (g) {
  var B = g.BAKES, by = {}, byV = {};
  B.forEach(function (b) { by[b.k] = b; b.vars.forEach(function (v) { byV[v.v] = { b: b, v: v }; }); });

  /* ---------- dates, always in Shrewsbury time ---------- */
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function pad(n) { return String(n).padStart(2, '0'); }
  function dt(s) { return new Date(s + 'T12:00:00Z'); }
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function plus(s, n) { var d = dt(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function dow(s) { return dt(s).getUTCDay(); }
  function gap(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }
  function fmt(s, k) {
    var d = dt(s), w = DAY[d.getUTCDay()], n = d.getUTCDate(), m = MON[d.getUTCMonth()];
    return k === 'w' ? w : k === 'w3' ? w.slice(0, 3) : k === 'long' ? w + ' ' + n + ' ' + m : k === 'dm' ? n + ' ' + m.slice(0, 3) : w.slice(0, 3) + ' ' + n + ' ' + m.slice(0, 3);
  }
  function clock(min) { var h = Math.floor(min / 60), m = min % 60; return (h % 12 || 12) + (m ? ':' + pad(m) : '') + (h < 12 ? 'am' : 'pm'); }
  function london(ms) {
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(ms === undefined ? new Date() : new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return { iso: p.year + '-' + p.month + '-' + p.day, min: +p.hour * 60 + +p.minute };
  }

  /* ---------- opening hours and order days ---------- */
  var HOURS = { 0: [9, 13], 2: [8, 15], 3: [8, 15], 4: [8, 15], 5: [8, 15], 6: [8, 15] };
  var CLOSED = ['2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2027-01-01'];
  var SPECIAL = { '2026-12-24': [9, 13] };
  var NOWEB = ['2026-12-29', '2026-12-30'];
  var CUT = 23 * 60 + 55;
  function hours(s) { return CLOSED.indexOf(s) >= 0 || /-12-2[56]$/.test(s) ? null : SPECIAL[s] || HOURS[dow(s)] || null; }
  function phase(n) {
    var h = hours(n.iso); if (!h) return 'shut';
    if (n.min < h[0] * 60) return 'early';
    if (n.min >= h[1] * 60) return 'after';
    return n.min >= h[1] * 60 - 60 ? 'last' : 'open';
  }
  function nextOpen(n) { var h = hours(n.iso), s = n.iso; if (h && n.min < h[0] * 60) return { iso: s, h: h }; do { s = plus(s, 1); h = hours(s); } while (!h); return { iso: s, h: h }; }
  function collects(s) { var w = dow(s); return w >= 2 && !!hours(s) && NOWEB.indexOf(s) < 0; }
  function inTime(n, s) { var d = gap(n.iso, s); return d > 1 || (d === 1 && n.min < CUT); }
  function orderDays(n, count) { var out = [], s = n.iso; while (out.length < (count || 7)) { s = plus(s, 1); if (collects(s) && inTime(n, s)) out.push(s); } return out; }
  function cutText(n, s) { var d = plus(s, -1); return '11:55pm ' + (d === n.iso ? 'tonight' : 'on ' + fmt(d, 'w')); }
  /* open, Tuesday to Saturday, but not taking online orders: worth saying, or people think the day is missing by mistake */
  function skipped(n) { var l = orderDays(n), out = [], s = plus(n.iso, 1); if (!inTime(n, s)) s = plus(s, 1); for (; s < l[l.length - 1]; s = plus(s, 1)) if (dow(s) >= 2 && hours(s) && l.indexOf(s) < 0) out.push(s); return out; }
  /* days in the next three weeks when our hours are not the usual ones */
  function specials(n) { var out = []; for (var i = 0, s = n.iso; i < 21; i++, s = plus(s, 1)) if (String(HOURS[dow(s)] || null) !== String(hours(s))) out.push(s); return out; }
  function dayName(n, s) { var d = gap(n.iso, s); return d === 0 ? 'today' : d === 1 ? 'tomorrow' : d < 7 ? fmt(s, 'w') : fmt(s); }

  /* the practice clock */
  function upcoming(real, w, test) { var s = real.iso; while (dow(s) !== w || (test && !test(s))) s = plus(s, 1); return s; }
  /* an ordinary day after an open day, so there is day-old bread to show */
  function normal(s) { return !!hours(s) && !SPECIAL[s] && !!hours(plus(s, -1)); }
  function clockFor(mode, real) {
    function at(s, m) { return { iso: s, min: m, live: false }; }
    var sat = upcoming(real, 6, normal);
    if (mode === 'early') return at(sat, 390);
    if (mode === 'morning') return at(sat, 570);
    if (mode === 'lunch') return at(sat, 735);
    if (mode === 'last') return at(sat, 860);
    if (mode === 'evening') return at(upcoming(real, 3, normal), 1080);
    if (mode === 'monday') return at(upcoming(real, 1), 600);
    var ph = phase(real);
    if (mode === 'now' || ph === 'open' || ph === 'last') return { iso: real.iso, min: real.min, live: true };
    return at(sat, 570);
  }

  /* ---------- what is on the counter (SAMPLE stock) ---------- */
  var PACE = { croissant: .97, painchoc: .9, almondcrois: .72, kouign: .42, painraisin: .8, rpwsuisse: .62, chocsuisse: .7, rarebit: .66, buttercup: .5, crtart: .75, cinnamon: .85, cardamom: .7, chelsea: .92, luna: 1.05, vanillabun: 1.1,
    bakewell: 1.2, basque: .58, 'toffee-cube': 1.15, brownie: 1.3, blondie: 1.2, custard: .4, twist: .95, claw: .68, goats: .98, cookiechoc: 1.3, focaccia: .18, baguette: .96, seeded: .99, walnut: 1.02, vollkorn: 1.4, multigrain: 1.2, house: 1.3, slicedhouse: 1, slicedseeded: 1, slicedmultigrain: 1.1, brown: 1.15, rustica: 1.1, countrywhite: .94, smwhite: 1.25, ciabatta: 1.06, whiterolls: 1.2, brioche: 1.3 };
  /* Sundays are "fresh pastries and focaccia only" (door sign and order system) */
  function baked(b, s) { return !!hours(s) && !(b.from && s < b.from) && !(b.days && b.days.indexOf(dow(s)) < 0) && !(dow(s) === 0 && b.c === 'bread' && b.k !== 'focaccia'); }
  function nextBaked(b, s) { for (var i = 0, d = plus(s, 1); i < 40; i++, d = plus(d, 1)) if (baked(b, d)) return d; return null; }
  function part(n) { var p = phase(n); return p === 'open' && n.min >= 660 ? 'lunch' : p; }
  function status(b, n) {
    var ph = phase(n);
    if (ph === 'shut') return { s: 'shut', t: 'Shop closed' };
    if (!baked(b, n.iso)) { var d = nextBaked(b, n.iso); return { s: 'off', t: b.from && n.iso < b.from ? 'Back ' + fmt(b.from) : dow(n.iso) === 0 && !b.days ? 'Back on ' + fmt(d, 'w') : 'Next baked ' + fmt(d), d: d }; }
    if (ph === 'early') return { s: 'soon', t: 'From ' + clock(hours(n.iso)[0] * 60) };
    if (ph === 'after') return { s: 'shut', t: 'Shop closed' };
    var h = hours(n.iso), f = (n.min - h[0] * 60) / ((h[1] - h[0]) * 60), p = PACE[b.k] || 1.2;
    if (f >= p) return { s: 'gone', t: 'Sold out today' };
    return p - f < .24 ? { s: 'few', t: 'Last few' } : { s: 'ok', t: 'On the counter' };
  }

  /* ---------- can this bake be ordered for that day? '' means yes ---------- */
  function days(b) { return b.days.map(function (d) { return DAY[d].slice(0, 3); }).join(' and ') + ' only'; }
  function daysLong(b) { return b.days.map(function (d) { return DAY[d] + 's'; }).join(' and '); }
  function why(b, s) {
    if (b.from && s < b.from) return 'Back ' + fmt(b.from);
    if (b.pre && s < b.pre) return 'From ' + fmt(b.pre);
    if (b.days && b.days.indexOf(dow(s)) < 0) return days(b);
    return '';
  }
  function firstDay(b, n) { var l = orderDays(n, 14); for (var i = 0; i < l.length; i++) if (!why(b, l[i])) return l[i]; return null; }

  /* ---------- allergen filter, the same matching as ottolive.co.uk/allergens ---------- */
  var NUT = /nut(?!meg)|almond|hazelnut|pecan|pistachio|walnut|cashew|brazil|macadamia/i;
  var ALG = [['gluten', 'Gluten', /gluten|wheat|rye|barley|oats|spelt/i], ['milk', 'Milk', /milk/i], ['eggs', 'Eggs', /egg/i], ['nuts', 'Tree nuts', NUT], ['peanuts', 'Peanuts', NUT],
    ['soya', 'Soya', /soy/i], ['sesame', 'Sesame', /sesame/i], ['sulphites', 'Sulphites', /sulphite|sulfite/i], ['mustard', 'Mustard', /mustard/i], ['fish', 'Fish', /fish|anchov/i]];
  function hidden(b, avoid) { if (!avoid || !avoid.length) return false; if (!b.alg) return true; return ALG.some(function (a) { return avoid.indexOf(a[0]) >= 0 && a[2].test(b.alg); }); }
  /* in plain words, what a bake has that somebody asked to avoid: "lists milk and may contain tree nuts" */
  function clash(b, avoid) {
    var i = b.alg.search(/May contain|Some flavours/), has = i < 0 ? b.alg : b.alg.slice(0, i), may = i < 0 ? '' : b.alg.slice(i), l = [], m = [];
    if (!b.alg) return 'has no allergen list yet';
    ALG.forEach(function (a) {
      if (avoid.indexOf(a[0]) < 0) return;
      var re = a[2], nm = a[1].toLowerCase();
      if (a[0] === 'peanuts' && !/peanut/i.test(b.alg)) { if (avoid.indexOf('nuts') >= 0) return; nm = 'other nuts'; } else if (a[0] === 'peanuts') re = /peanut/i;
      if (re.test(has)) l.push(nm); else if (re.test(may)) m.push(nm);
    });
    return (l.length ? 'lists ' + list(l) : '') + (l.length && m.length ? ' and ' : '') + (m.length ? (/^Some/.test(may) ? 'has versions that list ' : 'may contain ') + list(m) : '');
  }
  function algName(k) { for (var i = 0; i < ALG.length; i++) if (ALG[i][0] === k) return ALG[i][1].toLowerCase(); return k; }
  function list(a, w) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + (w || 'and') + ' ' + a[a.length - 1]; }

  /* ---------- basket ---------- */
  var BAG = 30, TOTE = 250, MAX = 12;
  /* off: bakes put to one side because they are not made on the chosen day. shut: the day this basket was for, once it is too late to order for it */
  function emptyBag() { return { day: null, shut: null, lines: {}, off: {}, carrier: null, tote: 0, note: '' }; }
  function setQty(bag, v, q) { q = Math.max(0, Math.min(MAX, q | 0)); if (q) bag.lines[v] = q; else delete bag.lines[v]; return bag; }
  function lines(bag, side) { var from = (side ? bag.off : bag.lines) || {}; return Object.keys(from).filter(function (v) { return byV[v]; }).map(function (v) { var x = byV[v], q = from[v]; return { v: v, b: x.b, l: x.v.l, p: x.v.p, q: q, sum: q * x.v.p }; }); }
  function count(bag) { return lines(bag).reduce(function (s, l) { return s + l.q; }, 0); }
  function goods(bag) { return lines(bag).reduce(function (s, l) { return s + l.sum; }, 0); }
  function total(bag) { return goods(bag) + (bag.carrier === 'bag' ? BAG : 0) + (bag.tote || 0) * TOTE; }
  /* change the day without losing anything: what is not made that day waits to one side, and comes back when the day suits */
  function setDay(bag, s) {
    var was = bag.off || {}, all = Object.assign({}, bag.lines, was), r = { out: [], back: [] };
    bag.day = s; bag.lines = {}; bag.off = {};
    Object.keys(all).forEach(function (v) { if (!byV[v]) return; var b = byV[v].b, no = why(b, s); (no ? bag.off : bag.lines)[v] = all[v]; if (no && !was[v]) r.out.push(b); if (!no && was[v]) r.back.push(b); });
    return r;
  }
  function gbp(p) { return p > 0 && p < 100 ? p + 'p' : '£' + (p / 100).toFixed(2); }
  function round(p) { return p % 100 ? gbp(p) : '£' + (p / 100).toLocaleString('en-GB'); }
  /* paste-proof: accepts "25", "£25", "25.5", "25.50" */
  function pence(s) { s = String(s).replace(/[£,\s]/g, ''); return /^\d{1,5}(\.\d{1,2})?$/.test(s) ? Math.round(parseFloat(s) * 100) : NaN; }

  /* ---------- the real stamp card ----------
     15 circles. Circles 5, 10 and 15 are the free ones. One stamp a visit, one a day, £5 or more spent.
     On a visit when the four before a free circle are stamped: take the treat (that circle is stamped)
     or save it (the circle stays blank and the next £5+ circle is stamped instead). */
  var FREE = [5, 10, 15];
  function blank() { return new Array(15).fill(0); }
  function newCard() { return { c: blank(), took: {}, last: null, log: [], done: 0 }; }
  function isFree(i) { return FREE.indexOf(i) >= 0; }
  function full(c) { return c.every(Boolean); }
  function ready(c) { return FREE.filter(function (f) { return !c[f - 1] && c[f - 5] && c[f - 4] && c[f - 3] && c[f - 2]; }); }
  function nextPaid(c) { for (var i = 1; i <= 15; i++) if (!isFree(i) && !c[i - 1]) return i; return 0; }
  function nextFree(c) { var r = ready(c); return FREE.filter(function (f) { return !c[f - 1] && r.indexOf(f) < 0; })[0] || 0; }
  function stamps(c) { return c.filter(Boolean).length; }
  /* a free circle left open on purpose: something after it is already stamped */
  function saved(c, f) { return !c[f - 1] && c.slice(f).some(Boolean); }
  /* how many £5+ visits from now, counting that visit itself, until free circle f can be claimed */
  function away(c, f) { if (c[f - 1]) return 0; var n = 1; for (var i = 1; i < f; i++) if (!c[i - 1] && !(isFree(i) && saved(c, i))) n++; return n; }
  function visit(card, o) {
    if (!(o.spend >= 500)) return { ok: false, why: 'under' };
    if (card.last === o.iso) return { ok: false, why: 'today' };
    if (full(card.c)) { card.c = blank(); card.took = {}; card.done = (card.done || 0) + 1; } /* a new card starts with its first real stamp, and the visits carry on */
    var r = ready(card.c), at;
    if (o.take) { if (r.indexOf(o.take) < 0) return { ok: false, why: 'notready' }; at = o.take; card.c[at - 1] = 2; card.took[at] = o.what || ''; }
    else { at = nextPaid(card.c); if (!at) return { ok: false, why: 'last' }; card.c[at - 1] = 1; }
    card.last = o.iso; card.log.unshift({ d: o.iso, p: o.spend, n: stamps(card.c), free: !!o.take, what: o.what || '' });
    return { ok: true, at: at, free: !!o.take, full: full(card.c) };
  }

  g.CORE = { by: by, byV: byV, DAY: DAY, MON: MON, plus: plus, dow: dow, gap: gap, fmt: fmt, clock: clock, london: london, hours: hours, phase: phase, nextOpen: nextOpen, collects: collects, inTime: inTime, orderDays: orderDays, cutText: cutText, skipped: skipped, specials: specials, usual: function (d) { return HOURS[d] || null; }, dayName: dayName, part: part, clockFor: clockFor,
    status: status, baked: baked, nextBaked: nextBaked, why: why, days: days, daysLong: daysLong, firstDay: firstDay, ALG: ALG, hidden: hidden, clash: clash, algName: algName, list: list, BAG: BAG, TOTE: TOTE, MAX: MAX, emptyBag: emptyBag, setQty: setQty, lines: lines, count: count, goods: goods, total: total, setDay: setDay, gbp: gbp, round: round, pence: pence,
    FREE: FREE, newCard: newCard, isFree: isFree, ready: ready, full: full, nextPaid: nextPaid, nextFree: nextFree, saved: saved, stamps: stamps, away: away, visit: visit };
})(typeof window === 'undefined' ? globalThis : window);
