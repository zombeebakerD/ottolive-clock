/* Opening hours and collection days, worked out in Shrewsbury time whatever the phone is set to. */
var SHOP = (function () {
  var WEEK = [[540, 780], null, [480, 900], [480, 900], [480, 900], [480, 900], [480, 900]]; // Sunday first, minutes after midnight
  var SPECIAL = { '2026-12-24': [540, 780], '2026-12-25': null, '2026-12-26': null, '2026-12-27': null, '2026-12-28': null, '2027-01-01': null };
  var NAMED = { '2027-01-01': 'New Year’s Day' }; // shut all day, and worth saying so the day before
  var NO_WEB = ['2026-12-29', '2026-12-30', '2027-01-01']; // days with no pre-orders
  var CUTOFF = 23 * 60 + 55; // order by five to midnight the day before
  var D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function now(d) { // {iso, wd, min} in Europe/London
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(d || new Date()).forEach(function (x) { p[x.type] = x.value; });
    var iso = p.year + '-' + p.month + '-' + p.day;
    return { iso: iso, wd: wd(iso), min: +p.hour * 60 + +p.minute };
  }
  function utc(iso) { var a = iso.split('-'); return new Date(Date.UTC(+a[0], a[1] - 1, +a[2])); }
  function wd(iso) { return utc(iso).getUTCDay(); }
  function add(iso, n) { var d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function hours(iso) { return iso in SPECIAL ? SPECIAL[iso] : WEEK[wd(iso)]; }
  function clock(m) { var h = Math.floor(m / 60), q = m % 60; return (h % 12 || 12) + (q ? ':' + String(q).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm'); }
  function day(iso) { return D[wd(iso)]; }
  function short(iso) { return D[wd(iso)].slice(0, 3) + ' ' + utc(iso).getUTCDate() + ' ' + M[utc(iso).getUTCMonth()].slice(0, 3); }
  function long(iso) { return D[wd(iso)] + ' ' + utc(iso).getUTCDate() + ' ' + M[utc(iso).getUTCMonth()]; }
  function nextOpen(iso) { for (var i = 1; i < 12; i++) { var d = add(iso, i); if (hours(d)) return d; } return add(iso, 1); }
  /* "today", "tomorrow" or the day's name */
  function when(iso, from) { return iso === from ? 'today' : iso === add(from, 1) ? 'tomorrow' : 'on ' + day(iso); }

  function status(d) {
    var t = now(d), h = hours(t.iso), n, off = NAMED[add(t.iso, 1)], soon = off ? ' Closed tomorrow for ' + off + '.' : '';
    if (h && t.min < h[0]) return { phase: 'before', open: false, line: 'Opens today at ' + clock(h[0]) + '.' + soon, now: t };
    if (h && t.min < h[1]) return { phase: 'open', open: true, line: 'Open now until ' + clock(h[1]) + '.' + soon, now: t };
    n = nextOpen(t.iso);
    return { phase: h ? 'after' : 'shut', open: false, line: (off ? 'Closed now, and tomorrow for ' + off + '. Open ' : h ? 'Closed now, open ' : NAMED[t.iso] ? 'Closed for ' + NAMED[t.iso] + ', open ' : 'Closed today, open ') + when(n, t.iso) + ' at ' + clock(hours(n)[0]) + '.', now: t, next: n };
  }
  /* the days listed at the top when we're shut, from today to a week today: "Friday 1 January, New Year’s Day" */
  function shutSoon(d) { var t = now(d).iso, out = [], i, x; for (i = 0; i < 8; i++) { x = add(t, i); if (SPECIAL[x] === null) out.push(long(x) + (NAMED[x] ? ', ' + NAMED[x] : '')); } return out; }
  /* the next few days you can collect a pre-order: Tuesday to Saturday, ordered the day before */
  function collectDays(k, d) {
    var t = now(d), out = [], i = 1;
    if (t.min >= CUTOFF) i = 2;
    for (; out.length < k && i < 40; i++) {
      var iso = add(t.iso, i), w = wd(iso);
      if (w >= 2 && hours(iso) && NO_WEB.indexOf(iso) < 0) out.push(iso);
    }
    return out;
  }
  /* can this bake be ordered ahead for that day? returns '' for yes, or the reason why not */
  function why(product, iso) {
    var r = product.rule;
    if (!r) return '';
    if (r.days && r.days.indexOf(wd(iso)) < 0) return r.days.map(function (n) { return D[n] + 's'; }).join(' and ') + ' only.';
    if (r.from && iso < r.from) return (product.vegan ? 'Back from ' : 'Back on pre-order from ') + short(r.from) + '.';
    return '';
  }
  /* yesterday's bread. While we're open it is from the day before. Once we shut, today's loaves can go up for tomorrow.
     day = the day it is in the shop ('' when there is none), next = the next time we shut with another open day after it. */
  function shelfDay(d) {
    var s = status(d), t = s.now.iso, day = '', i, n;
    if (hours(t) && s.phase !== 'after') { if (hours(add(t, -1))) day = t; }
    else if (s.phase === 'after' && hours(add(t, 1))) day = add(t, 1);
    for (i = hours(t) && s.phase !== 'after' ? 0 : 1; i < 20; i++) { n = add(t, i); if (hours(n) && hours(add(n, 1))) break; }
    return { day: day, next: n };
  }

  return { now: now, wd: wd, add: add, hours: hours, clock: clock, day: day, short: short, long: long, status: status, shutSoon: shutSoon, when: when, nextOpen: nextOpen, collectDays: collectDays, why: why, shelfDay: shelfDay, WEEK: WEEK };
})();
if (typeof module !== 'undefined') module.exports = SHOP;
