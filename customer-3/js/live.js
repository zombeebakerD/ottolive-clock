/* Links two devices. On claude.ai, what you do at the baker's desk on a laptop shows on the phone straight away,
   and a loaf held on the phone shows at the desk. Only these are shared: the shelf, the desk's note, a stamp for a card
   number, and which loaves a card number is holding. Never a name, an order, a message or an allergy.
   Without it, or with no signal, everything still works on the one device. */
var LIVE = { db: null, on: false, read: false, owed: false, others: [], busy: {}, wait: {}, no: '', stop: null };

function liveStart() {
  var c = window.claude; if (!c || !c.use) return;
  Promise.resolve().then(function () { return c.use('db'); }).then(function (db) {
    if (!db) return;
    LIVE.db = db; LIVE.on = true;
    db.doc('desk/today').onSnapshot(function (s) {
      var first = !LIVE.read; LIVE.read = true;
      if (s.exists) {
        var d = s.data() || {}; state.shelf = cleanShelf(d.shelf); state.note = cleanNote(d.note, state.note); saveState();
        refresh('shelf', 'shelfcard', 'note', 'held', 'deskshelf'); if (!document.activeElement || document.activeElement.id !== 'notetext') refresh('desknote');
      } else if (first && LIVE.owed) liveDesk(); // something was changed here before the first answer came, and there was nothing to replace
      LIVE.owed = false;
    }, liveOff);
    db.collection('holds').onSnapshot(function (s) {
      LIVE.others = s.docs.filter(function (x) { return x.id !== state.dev; }).map(function (x) { var d = x.data() || {}; return { no: String(d.no || '').replace(/[^\d ]/g, '').slice(0, 9), day: String(d.day || ''), items: Array.isArray(d.items) ? d.items.map(String).slice(0, 12) : [] }; });
      refresh('shelf', 'shelfcard', 'deskheld', 'deskshelf');
    }, liveOff);
    liveTill(); refresh('deskwho');
  }).catch(liveOff);
}
function liveOff() { LIVE.on = false; refresh('deskwho'); }

/* what comes back is only ever used after it has been checked */
function cleanShelf(l) {
  if (!Array.isArray(l)) return null;
  return l.filter(function (x) { return x && BY[x.bake] && BY[x.bake].cat === 'bread'; }).slice(0, 20).map(function (x) { return { id: String(x.id).slice(0, 40), bake: x.bake, p: oldPrice(x.bake), left: Math.max(0, Math.min(20, x.left | 0)) }; });
}
function oldPrice(id) { return id === 'baguette' ? 190 : 250; }
function cleanNote(n, mine) {
  if (!n || typeof n.text !== 'string' || !n.text.trim()) return null;
  if (mine && mine.text === n.text && /^data:image\//.test(mine.pic)) return mine; // keep my own photo on the phone that took it
  return { text: n.text.slice(0, 140), pic: NOTEPICS.indexOf(n.pic) >= 0 ? n.pic : '', at: +n.at || 0 };
}

/* one save at a time for each thing, always ending on the newest */
function liveSend(path, data) {
  if (!LIVE.db) return;
  if (LIVE.busy[path]) { LIVE.wait[path] = data; return; }
  LIVE.busy[path] = true;
  var done = function (ok) { LIVE.busy[path] = false; if (!ok) liveOff(); var n = LIVE.wait[path]; if (n) { delete LIVE.wait[path]; if (ok) liveSend(path, n); } };
  try { Promise.resolve(LIVE.db.doc(path).set(data)).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
}
/* the desk is saved whole, so never before we know what is already there */
function liveDesk() {
  if (!LIVE.read) { LIVE.owed = true; return; }
  var n = state.note; liveSend('desk/today', { shelf: state.shelf || SHELF, note: n ? { text: n.text, pic: /^data:/.test(n.pic) ? '' : n.pic || '', at: n.at || 0 } : null, at: Date.now() });
}
function liveHold() {
  if (!LIVE.db || !me()) return; if (!state.dev) { state.dev = 'p' + Math.random().toString(36).slice(2, 10); saveState(); }
  var s = shelf(); liveSend('holds/' + state.dev, { no: me().no, day: s.day, items: s.list.filter(function (x) { return x.held; }).map(function (x) { return x.id; }), at: Date.now() });
}

/* before this phone becomes somebody else: put back whatever it was holding, so the loaf isn't lost to the shelf */
function liveLetGo() { if (state.dev && Object.keys(state.hold).length) { state.hold = {}; liveHold(); } }

/* a stamp sent from the desk to this card. The phone remembers the last one it had, so one sent while the app was shut goes on when it opens, and never twice. */
function liveTill() {
  if (LIVE.stop) { LIVE.stop(); LIVE.stop = null; } LIVE.no = ''; if (!LIVE.db || !me()) return;
  var no = LIVE.no = me().no.replace(/\D/g, '');
  LIVE.stop = LIVE.db.doc('till/' + no).onSnapshot(function (s) {
    tick(); // the app's other tab may have had it already
    var d = s.exists ? s.data() || {} : {}, at = +d.at || 0, was = state.rung, known = was.no === no; if (LIVE.no !== no || (known && (!at || at === was.at))) return;
    state.rung = { no: no, at: at }; saveState(); if (known) arrive(d.pence >= STAMPS.MIN ? 650 : 295); // the first time this phone hears about a card, what it hears is old news
  }, liveOff);
}
