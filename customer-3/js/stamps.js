/* The shop's real stamp card, as rules only (no screen code here).
   15 circles in 3 rows of 5. Circles 5, 10 and 15 are free treats.
   - One stamp for a visit of £5 or more, one a day, given when you pay.
   - The free circle IS the 5th, 10th or 15th visit, so it needs its own £5+ spend.
   - Take the treat: the free circle is stamped. Save it: it stays blank and the next row is stamped.
   - One free item per visit, always. */
var STAMPS = (function () {
  var FREE = {
    5: { short: 'croissant or tote', a: 'a free croissant or tote bag', name: 'croissant or tote bag', photo: 'croissant', picks: ['croissant', 'tote bag'] },
    10: { short: 'loaf', a: 'a free loaf', name: 'loaf', photo: 'house' },
    15: { short: 'pastry', a: 'a free pastry', name: 'pastry', photo: 'painchoc' }
  };
  var MIN = 500; // pence

  function blank() { return { marks: {}, last: '', log: [], full: 0 }; }
  function isFree(n) { return n % 5 === 0; }
  function row(f) { return [f - 4, f - 3, f - 2, f - 1]; }
  function copy(c) { return JSON.parse(JSON.stringify(c)); }
  function count(c) { return Object.keys(c.marks).length; }

  /* free circles whose four stamps are in, but which have not been claimed yet */
  function ready(c) {
    return [5, 10, 15].filter(function (f) {
      return !c.marks[f] && row(f).every(function (n) { return c.marks[n]; });
    });
  }
  /* the next ordinary circle to stamp, or 0 when all twelve are done */
  function nextPlain(c) {
    for (var n = 1; n <= 15; n++) if (!isFree(n) && !c.marks[n]) return n;
    return 0;
  }
  /* a treat the customer chose to keep for later: it is ready, and stamps have already gone past it */
  function saved(c) {
    return ready(c).filter(function (f) {
      for (var n = f + 1; n <= 15; n++) if (c.marks[n]) return true;
      return false;
    });
  }
  /* the treat to aim for next, and how many £5+ visits it takes (the claiming visit counts) */
  function next(c) {
    var r = ready(c), s = saved(c), fresh = r.filter(function (f) { return s.indexOf(f) < 0; });
    if (fresh.length) return { n: fresh[0], visits: 1 };
    var p = nextPlain(c);
    if (!p) return r.length ? { n: r[0], visits: 1 } : null;
    var f = Math.ceil(p / 5) * 5, left = row(f).filter(function (n) { return !c.marks[n]; }).length;
    return { n: f, visits: left + 1 };
  }
  /* One visit to the till. claim = 5, 10 or 15 to take that treat today, or 0 to have an ordinary stamp. */
  function visit(card, pence, day, claim) {
    var c = copy(card), r = ready(c), n;
    if (!(pence >= MIN)) return { ok: false, why: 'under', card: c };
    if (c.last && day <= c.last) return { ok: false, why: 'today', card: c };
    if (claim) {
      if (r.indexOf(claim) < 0) return { ok: false, why: 'not-ready', card: c };
      n = claim;
    } else {
      n = nextPlain(c);
      if (!n) return { ok: false, why: 'claim-only', card: c };
    }
    c.marks[n] = day; c.last = day;
    c.log.unshift({ n: n, d: day, free: !!claim });
    var full = count(c) === 15;
    if (full) { c.marks = {}; c.full += 1; }
    return { ok: true, n: n, free: !!claim, full: full, card: c };
  }
  /* a paper card brought across: every circle up to the last stamp. blanks = free circles before it that are still
     empty on the paper card, so those treats are still there to claim. It counts as today's stamp. */
  function fromPaper(last, day, blanks) {
    var c = blank(), k = Math.max(0, Math.min(14, last | 0));
    for (var n = 1; n <= k; n++) if (!isFree(n) || (blanks || []).indexOf(n) < 0) c.marks[n] = day;
    if (k) { c.last = day; c.log.unshift({ n: count(c), d: day, paper: true }); }
    return c;
  }
  return { FREE: FREE, MIN: MIN, blank: blank, isFree: isFree, ready: ready, saved: saved, next: next, nextPlain: nextPlain, count: count, visit: visit, fromPaper: fromPaper };
})();
if (typeof module !== 'undefined') module.exports = STAMPS;
