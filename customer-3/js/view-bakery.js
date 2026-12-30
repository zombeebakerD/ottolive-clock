/* The Bakery page: clips, the recipe of the month, a vote, posts, and ask the baker. All of it is open to everyone. */
var postTab = 'all';
function post(id) { return POSTS.filter(function (p) { return p.id === id; })[0]; }
function unread() { return POSTS.filter(function (p) { return state.read.indexOf(p.id) < 0; }).length; }

function reel() { return '<div class="reel" role="group" aria-label="Clips from the bakery">' + STORIES.map(function (s, i) { return '<button type="button" data-act="story" data-id="' + i + '" aria-label="Play clip: ' + s.name + '"><img src="clips/' + s.clip + '.webp" alt="" loading="lazy"><span class="pl">' + ic('play', 'fill') + '</span><span class="nm">' + s.name + '</span></button>'; }).join('') + '</div>'; }
function metaOf(p) { return '<p class="meta"><span>' + dateLong(p.date) + '</span></p>'; }
function postCard(p) { return '<a class="feature" href="#post-' + p.id + '"><div class="pic">' + bigPic(p.photo) + '<span class="tag">' + KINDS[p.kind] + '</span></div><div class="b"><h3>' + esc(p.title) + '</h3><p>' + esc(p.teaser) + '</p>' + metaOf(p) + '</div></a>'; }
function postRow(p) { return '<a class="mini" href="#post-' + p.id + '">' + pic(p.photo) + '<div class="grow"><span class="s13 soft semi">' + KINDS[p.kind] + '</span><h3>' + esc(p.title) + '</h3>' + metaOf(p) + '</div></a>'; }
function recipeTime(r) { return r.time || r.prep + ' min to make, ' + r.soak + ' to soak, ' + r.cook + ' to bake'; }
function recipeCard(r) { return '<a class="feature" href="#recipe-' + r.id + '"><div class="pic">' + bigPic(r.photo) + '<span class="tag">' + esc(r.month) + '</span></div><div class="b"><h3>' + esc(r.title) + '</h3><p>' + esc(r.teaser) + '</p><p class="meta"><span>' + recipeTime(r) + '</span><span>' + r.level + '</span></p></div></a>'; }

VIEWS.bakery = function () {
  return '<div class="page"><div class="lead"><h1 tabindex="-1">At the bakery</h1><p>What we’re baking, testing and changing.</p></div></div>' +
    '<section class="sec" style="margin-top:21px"><h2 class="vh">Clips</h2>' + reel() + '</section>' +
    '<section class="sec" id="at-recipe"><div class="head"><h2>Recipe of the month</h2></div><div class="pad">' + recipeCard(RECIPES[0]) + recipeRow(RECIPES[1]) + '</div></section>' +
    '<section class="sec" id="at-vote"><div class="head"><h2>Have your say</h2></div><div class="pad"><section class="card">' + part('poll', 'january') + '</section></div></section>' +
    '<section class="sec" id="at-posts"><div class="head"><h2>Posts</h2></div><div class="pad">' + part('posts') + '</div></section>' +
    '<section class="sec" id="at-ask"><div class="head"><h2>Ask the baker</h2></div><div class="pad">' + part('ask') + '</div></section>';
};
function recipeRow(r) { return '<a class="mini" href="#recipe-' + r.id + '">' + pic(r.photo) + '<div class="grow"><span class="s13 soft semi">' + esc(r.month) + '</span><h3>' + esc(r.title) + '</h3><p class="meta"><span>' + recipeTime(r) + '</span></p></div></a>'; }
PART.posts = function () {
  var tabs = [['all', 'All']].concat(Object.keys(KINDS).map(function (k) { return [k, KINDS[k]]; })).concat([['keep', 'Saved']]);
  var l = POSTS.filter(function (p) { return postTab === 'all' || (postTab === 'keep' ? state.keep.indexOf(p.id) >= 0 : p.kind === postTab); });
  return '<div class="chips" style="margin-bottom:10px">' + tabs.map(function (t) { return '<button type="button" class="chip" data-act="tab" data-id="' + t[0] + '" aria-pressed="' + (postTab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    (l.length ? l.map(function (p, i) { return i ? postRow(p) : postCard(p); }).join('') : '<section class="card"><h3>Nothing saved yet</h3><p class="soft" style="margin-top:5px">Tap Save on a post and it’ll be here.</p></section>') + '<p class="s13 soft lead" style="margin-top:13px">Sample posts, for the bakery to check before any go live.</p>';
};
ACT.tab = function (b) { postTab = b.dataset.id; refresh('posts'); };

/* ---------- one post ---------- */
/* {the words}(recipe-pudding) in a post becomes a link to that page */
function linked(t) { return linkMail(esc(t)).replace(/\{([^}]+)\}\(([a-z-]+)\)/g, '<a href="#$2">$1</a>'); }
function prose(body, bake) { return body.map(function (b) { var t = b[1]; return b[0] === 'bakes' ? '<div class="guide">' + t.map(function (x) { return '<button type="button" data-act="bake" data-id="' + x[0] + '">' + pic(x[0]) + '<span class="grow"><b class="semi">' + esc(x[2] || BY[x[0]].name) + '</b><span class="s13 soft">' + esc(x[1]) + '</span></span>' + ic('next', 'sm') + '</button>'; }).join('') + '</div>' : b[0] === 'list' ? '<ul>' + t.map(function (x) { return '<li>' + linked(x) + '</li>'; }).join('') + '</ul>' : b[0] === 'h' ? '<h2>' + esc(t) + '</h2>' : b[0] === 'al' ? '<div class="wash"><p class="s13 semi soft">Allergens</p><p>' + esc(t) + '</p>' + (bake ? clashNote(BY[bake]) : '') + traceFold() + '</div>' : '<p' + (b[0] === 'tip' ? ' class="tip"' : '') + '>' + linked(t) + '</p>'; }).join(''); }
VIEWS.post = function (id) {
  var p = post(id); if (!p) return VIEWS.missing();
  var i = POSTS.indexOf(p), next = POSTS[(i + 1) % POSTS.length];
  if (state.read.indexOf(id) < 0) { state.read.push(id); saveState(); }
  return '<article class="page post"><div class="pic">' + backLink(1) + (p.clip ? clip(p.clip, p.title) + holdBtn() : pic(p.photo, true)) + '</div><div class="paper"><p class="meta" style="margin:0 0 8px"><span class="semi">' + KINDS[p.kind] + '</span><span>' + dateLong(p.date) + '</span><span class="tag">Sample post</span></p><h1 tabindex="-1">' + esc(p.title) + '</h1>' +
    '<div class="prose" style="margin-top:16px">' + prose(p.body, p.bake) + (p.id === 'luna' ? '<img src="img/b/luna.png" alt="Pencil drawing of Luna the cat" style="background:none;margin:21px auto 0;width:213px">' : '') + (p.id === 'flour' ? '<p>Where this comes from:</p>' + folicLinks() : '') + '</div>' + (p.poll ? '<div style="margin-top:26px">' + part('poll', p.poll) + '</div>' : '') + '<div style="margin-top:21px">' + part('postkeep', p.id) + '</div>' +
    '</div><h2 class="lead">Read next</h2><div style="margin-top:0">' + postRow(next) + '</div></article>';
};
function folicLinks() { return '<ul class="taplist">' + WORDING.folicLinks.map(function (l) { return '<li><a class="tapbig" href="' + l.url + '" target="_blank" rel="noopener">' + esc(l.label) + '</a></li>'; }).join('') + '</ul>'; }
PART.postkeep = function (id) { var on = state.keep.indexOf(id) >= 0; return '<button type="button" class="btn soft wide" data-act="keep" data-id="' + id + '" aria-pressed="' + on + '">' + ic('keep', on ? 'fill sm' : 'sm') + (on ? 'Saved' : 'Save this post') + '</button>'; };
ACT.keep = function (b) { var id = b.dataset.id, i = state.keep.indexOf(id); if (i < 0) state.keep.push(id); else state.keep.splice(i, 1); saveState(); refresh('postkeep', 'saved', 'posts'); };

PART.poll = function (id) {
  var P = POLLS[id], v = state.poll[id];
  return '<h3 id="poll-h">' + P.q + '</h3><div class="poll" role="radiogroup" aria-labelledby="poll-h" style="margin-top:13px">' + P.a.map(function (a, i) { return '<button type="button" data-act="vote" data-id="' + id + '" data-v="' + i + '"' + radio(v === i, v == null && !i) + '>' + pic(a.photo) + '<span>' + a.t + '</span><i class="ok">' + ic('check') + '</i></button>'; }).join('') + '</div><p class="s13 soft" role="status" style="margin-top:13px">' + (v != null ? P.after : 'Sample vote. Tap one, and you can change your mind.') + '</p>';
};
ACT.vote = function (b) {
  state.poll[b.dataset.id] = +b.dataset.v; saveState(); refresh('poll');
};

PART.ask = function () {
  return '<div class="rows">' + ASK.map(function (a) { return fold(a.q, '<p>' + linked(a.a) + '</p>'); }).join('') + '</div>' +
    '<section class="card stack" style="margin-top:10px"><h3>Ask your own</h3>' + (state.asked.length ? '<div class="wash"><p class="s13 semi soft">You asked</p>' + state.asked.map(function (q) { return '<p class="brk">' + esc(q) + '</p>'; }).join('') + '</div>' : '') +
    '<form data-form="ask" class="stack"><label class="field"><span>Your question</span><input id="askq" maxlength="160" autocomplete="off" enterkeyhint="send" value="' + esc(state.typed.askq || '') + '"><small class="err" role="alert"></small></label><button class="btn soft wide">Ask the bakery</button></form><p class="s13 soft">Sample only. In this test version your question stays on your phone and nobody is sent it.</p></section>';
};
function sendAsk() {
  var i = $('#askq'), q = i.value.trim(); if (!q) return wrong(i, 'Type your question first.');
  state.asked.unshift(q); state.asked = state.asked.slice(0, 10); delete state.typed.askq;
  saveState(); refresh('ask'); $('#askq').focus({ preventScroll: true }); say('Saved on your phone.');
}

/* ---------- recipes ---------- */
function rec(id) { return RECIPES.filter(function (r) { return r.id === id; })[0]; }
function bakeMins(r) { var s = r.steps.filter(function (x) { return x.by; })[0]; return s && r.sizes ? s.by[state.serves] : r.cook; }
function amount(i, n) {
  var a = i.by ? i.by[n] : i.amount, half = { 0.5: '½', 1.5: '1½', 2.5: '2½' }[a] || a; if (!a) return '';
  return half + (i.unit === 'g' || i.unit === 'ml' ? i.unit : i.unit ? ' ' + i.unit + (i.unit === 'pinch' && a > 1 ? 'es' : '') : '');
}
function itemName(i, n) { var a = i.by ? i.by[n] : i.amount; return i.one && a === 1 ? i.one : i.many && a > 1 ? i.many : i.item; }
function itemNote(i, n) { return i.notes ? i.notes[n] : i.note; }
VIEWS.recipe = function (id) {
  var r = rec(id); if (!r) return VIEWS.missing();
  return '<article class="page post"><div class="pic">' + backLink(1) + bigPic(r.photo) + '</div><div class="paper"><p class="meta" style="margin:0 0 8px"><span class="semi">' + (r.sizes ? 'Recipe of the month, ' + r.month : 'Recipe for any month') + '</span><span class="tag">Sample recipe</span></p><h1 tabindex="-1">' + esc(r.title) + '</h1><p style="margin-top:10px">' + esc(r.intro) + '</p>' +
    part('rfacts', id) + (r.time ? '' : '<div style="margin-top:13px">' + part('cookbtn', id) + '</div>') + '<p class="s13 soft" style="margin-top:10px">' + (r.sizes ? 'Nobody has baked this at home size yet, so the times are our best guess. We’d test it before it goes live.' : 'To be checked by the bakery before it goes live.') + '</p>' +
    '<div class="wash" style="margin-top:10px"><p class="s13 semi soft">Allergens</p><p class="semi">Contains ' + esc(list(r.allergens.map(function (a) { return a.charAt(0).toLowerCase() + a.slice(1); }))) + '.</p>' + (r.allergenNote ? '<p class="s13" style="margin-top:5px">' + esc(r.allergenNote) + '</p>' : '') + clashNote(r) + (r.sizes ? traceFold() : '') + '</div></div>' +
    '<section class="card">' + part('ingr', id) + '</section><section class="card"><h2>' + (r.time ? 'Day by day' : 'Method') + '</h2>' + part('steps', id) + '</section>' +
    '<section class="card"><h2>Good to know</h2><ul class="prose tight" style="margin-top:13px">' + r.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section></article>';
};
PART.rfacts = function (id) { var r = rec(id); return '<div class="facts wash" style="margin-top:16px">' + (r.time ? '<div><b>2 min</b><span>a day</span></div><div><b>5 to 7</b><span>days</span></div><div><b>1 jar</b><span>of starter</span></div>' : '<div><b>' + r.prep + ' min</b><span>to make</span></div><div><b>' + r.soak + ' min</b><span>to soak</span></div><div><b>' + bakeMins(r) + ' min</b><span>to bake</span></div>') + '</div>'; };
PART.cookbtn = function (id) { var at = state.cook[id]; return '<button type="button" class="btn wide" data-act="cook" data-id="' + id + '">' + (at ? 'Carry on cooking, step ' + (at + 1) : 'Cook along, one step at a time') + '</button>'; };
PART.ingr = function (id) {
  var r = rec(id), n = state.serves, t = state.ticks[id] || [];
  return '<h2>What you need</h2>' + (r.sizes ? '<div class="seg" role="radiogroup" aria-label="How many people" style="margin-top:13px">' + r.sizes.map(function (s) { return '<button type="button" data-act="serves" data-id="' + s + '"' + radio(s === n) + '>For ' + s + '</button>'; }).join('') + '</div><p class="s13 soft" style="margin-top:8px">Use ' + r.dish[n] + '.</p>' : '') +
    '<div style="margin-top:8px">' + r.ingredients.map(function (i, k) { var note = itemNote(i, n); return '<label class="tick"><input type="checkbox" data-tick="' + id + '" value="' + k + '"' + (t.indexOf(k) >= 0 ? ' checked' : '') + '><span><b class="semi">' + amount(i, n) + '</b> ' + esc(itemName(i, n)) + (note ? '<span class="s13 soft" style="display:block">' + esc(note) + '</span>' : '') + '</span></label>'; }).join('') + '</div>' + (t.length ? '<button type="button" class="link" data-act="untick" data-id="' + id + '">Clear the ticks</button>' : '');
};
ACT.serves = function (b) { state.serves = +b.dataset.id; saveState(); refresh('ingr', 'steps', 'rfacts'); };
ACT.untick = function (b) { delete state.ticks[b.dataset.id]; saveState(); refresh('ingr'); };
document.addEventListener('change', function (e) { var id = e.target.dataset && e.target.dataset.tick; if (!id) return; var t = state.ticks[id] || (state.ticks[id] = []), k = +e.target.value, i = t.indexOf(k), had = t.length > 0; if (e.target.checked && i < 0) t.push(k); else if (i >= 0) t.splice(i, 1); saveState(); if (had !== t.length > 0) { var el = e.target; refresh('ingr'); var again = $('[data-tick="' + id + '"][value="' + el.value + '"]'); if (again) again.focus({ preventScroll: true }); } });
function mins(s) { return s.by ? s.by[state.serves] : s.min; }
PART.steps = function (id) { return '<ol class="steps" style="margin-top:5px">' + rec(id).steps.map(function (s, i) { return '<li>' + (s.day ? '<span class="day">' + s.day + '</span>' : '<span class="no">' + (i + 1) + '</span>') + '<div class="grow"><p>' + esc(s.t) + '</p>' + (mins(s) ? timerBtn(id, i, mins(s)) : '') + '</div></li>'; }).join('') + '</ol>'; };

/* timers keep going if you look at another page */
function timerOf(k) { return state.timers.filter(function (t) { return t.k === k; })[0]; }
function left(t) { var s = Math.max(0, Math.ceil((t.end - Date.now()) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function timerBtn(id, i, m) { var k = id + '-' + i, t = timerOf(k); return '<button type="button" class="timer' + (t ? ' on' : '') + '" data-act="timer" data-id="' + k + '" data-v="' + m + '">' + ic(t ? 'x' : 'clock', 'sm') + (t ? '<span data-left="' + k + '">' + left(t) + '</span> <span class="vh">left, </span>Stop' : 'Start ' + m + ' min timer') + '</button>'; }
var bell;
ACT.timer = function (b) {
  var k = b.dataset.id, t = timerOf(k), step = rec(k.replace(/-\d+$/, '')).steps[+k.match(/\d+$/)[0]]; if (t) state.timers.splice(state.timers.indexOf(t), 1); else state.timers.push({ k: k, end: Date.now() + b.dataset.v * 60000, what: step.timer || 'The timer' });
  try { bell = bell || new (window.AudioContext || window.webkitAudioContext)(); bell.resume(); } catch (e) { /* no sound here */ }
  saveState(); refresh('steps', 'cook');
};
function ding() { try { [0, .35, .7].forEach(function (d) { var o = bell.createOscillator(), g = bell.createGain(), n = bell.currentTime + d; o.frequency.value = 660; g.gain.setValueAtTime(.18, n); g.gain.exponentialRampToValueAtTime(.001, n + .8); o.connect(g).connect(bell.destination); o.start(n); o.stop(n + .8); }); } catch (e) { /* silent phone */ } buzz([120, 80, 120]); }
setInterval(function () {
  if (!state || !state.timers.length) return; var done = state.timers.filter(function (t) { return t.end <= Date.now(); });
  $$('[data-left]').forEach(function (el) { var t = timerOf(el.dataset.left); if (t) el.textContent = left(t); });
  if (done.length) { state.timers = state.timers.filter(function (t) { return t.end > Date.now(); }); saveState(); refresh('steps', 'cook'); ding(); strip(list(done.map(function (t, i) { return i ? t.what.charAt(0).toLowerCase() + t.what.slice(1) : t.what; })) + (done.length > 1 ? ' are' : ' is') + ' up. Go and have a look.'); }
}, 500);

/* one step at a time, in big letters, for floury hands. It opens at the step you got to, and asks the phone to keep its screen on. */
var cookId, awake = null;
/* the screen stays on while you cook along, and while a walk is being followed */
var waking = 0;
function wantAwake() { return !!$('.cook') || !!(state && state.walk && !state.walk.done && (eye || frame)); }
function stayAwake() {
  try {
    var fp = document.featurePolicy; if (fp && fp.allowsFeature && !fp.allowsFeature('screen-wake-lock')) return; // a page inside another page may not be allowed to keep the screen on
    if (wantAwake() && !awake && !waking) { waking = 1; navigator.wakeLock.request('screen').then(function (l) { waking = 0; if (awake || !wantAwake()) return l.release(); awake = l; l.addEventListener('release', function () { if (awake === l) awake = null; }); }, function () { waking = 0; }); }
    else if (!wantAwake() && awake) { awake.release(); awake = null; }
  } catch (e) { waking = 0; /* not on this phone */ }
}
ACT.cook = function (b) {
  cookId = b.dataset.id;
  open('full cook', 'Cook along', '<div class="htop"><h2 style="font-size:21px">Cook along</h2>' + xbtn() + '</div>' + part('cook'), function () { stayAwake(); refresh('steps', 'cookbtn'); }); stayAwake();
};
document.addEventListener('visibilitychange', function () { if (!document.hidden) stayAwake(); });
PART.cook = function () {
  var r = rec(cookId), at = Math.min(state.cook[cookId] || 0, r.steps.length - 1), s = r.steps[at], last = at === r.steps.length - 1, n = state.serves;
  var need = (s.uses || []).map(function (k) { var i = r.ingredients[k]; return '<li><b class="semi">' + amount(i, n) + '</b> ' + esc(itemName(i, n)) + '</li>'; }).join('');
  return '<div class="body"><p class="s13 semi soft">Step ' + (at + 1) + ' of ' + r.steps.length + (r.sizes ? ', for ' + n : '') + '</p><div class="meter"><i style="width:' + (at + 1) / r.steps.length * 100 + '%"></i></div><p class="now' + (s.t.length > 110 ? ' long' : '') + '" aria-live="polite">' + esc(s.t) + '</p>' + (need ? '<ul class="need">' + need + '</ul>' : '') + (mins(s) ? '<div>' + timerBtn(cookId, at, mins(s)) + '</div>' : '') + '</div><div class="cookbar"><button type="button" class="btn white" data-act="cookgo" data-v="-1"' + (at ? '' : ' disabled') + '>Back</button>' + (last ? '<button type="button" class="btn" data-act="cookdone">Finish</button>' : '<button type="button" class="btn" data-act="cookgo" data-v="1">Next step</button>') + '</div>';
};
ACT.cookgo = function (b) { var n = rec(cookId).steps.length; state.cook[cookId] = Math.max(0, Math.min(n - 1, (state.cook[cookId] || 0) + +b.dataset.v)); saveState(); refresh('cook'); };
ACT.cookdone = function () { delete state.cook[cookId]; saveState(); shut(); };

/* ---------- clips, full screen ---------- */
var storyAt = 0, storyFrame, storyStuck;
ACT.story = function (b) {
  storyAt = +b.dataset.id;
  var d = open('story', 'Clips from the bakery', '<div class="bars" aria-hidden="true">' + STORIES.map(function () { return '<i><b></b></i>'; }).join('') + '</div><div class="ctl"><button type="button" class="x" data-act="storypause" aria-label="Pause"><i>' + ic('pause') + '</i></button>' + xbtn('Close clips') + '</div><button type="button" class="tap l" data-act="storygo" data-v="-1" aria-label="Previous clip"></button><button type="button" class="tap r" data-act="storygo" data-v="1" aria-label="Next clip"></button><video muted playsinline autoplay></video><div class="cap" aria-live="polite"></div>', function () { cancelAnimationFrame(storyFrame); clearTimeout(storyStuck); });
  /* swipe left and right to change the clip, down to close it. A swipe is not also a tap. */
  var x0, moved = false;
  d.addEventListener('pointerdown', function (e) { x0 = [e.clientX, e.clientY]; moved = false; });
  d.addEventListener('pointerup', function (e) {
    if (!x0) return; var dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null;
    if (dy > 80 && dy > Math.abs(dx)) { moved = true; shut(d); } else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { moved = true; storyGo(dx < 0 ? 1 : -1); }
  });
  d.addEventListener('pointercancel', function () { x0 = null; });
  d.addEventListener('click', function (e) { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') storyGo(1); if (e.key === 'ArrowLeft') storyGo(-1); });
  var v = $('video', d); v.addEventListener('ended', storyNext); v.addEventListener('playing', function () { clearTimeout(storyStuck); });
  storyShow();
};
function storyNext() { if (storyAt < STORIES.length - 1) storyGo(1); else pauseIcon(true); }
function storyShow() {
  var d = $('.story'), s = STORIES[storyAt], v = $('video', d), bars = $$('.bars b', d); if (!d) return;
  v.poster = 'clips/' + s.clip + '.webp'; v.src = 'clips/' + s.clip + '.mp4'; v.setAttribute('aria-label', s.text);
  $('.cap', d).innerHTML = '<h2>' + s.name + '</h2><p>' + s.text + '</p>' + '<button type="button" class="btn white wide" data-act="storypost" data-id="' + (s.post ? 'post-' + s.post : 'order') + '">' + (s.go || 'See the pastries') + '</button>';
  clearTimeout(storyStuck);
  if (calm()) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(function () {}); storyStuck = setTimeout(function () { if (v.readyState < 2 && !v.paused) storyNext(); }, 6000); } // no signal: the still picture shows, then it moves on
  pauseIcon(calm());
  cancelAnimationFrame(storyFrame); (function tick() { bars.forEach(function (b, i) { b.style.width = i < storyAt ? '100%' : i > storyAt ? 0 : (v.duration ? v.currentTime / v.duration * 100 : 0) + '%'; }); storyFrame = requestAnimationFrame(tick); })();
}
function pauseIcon(paused) { var b = $('[data-act=storypause]'); if (b) { b.setAttribute('aria-label', paused ? 'Play' : 'Pause'); b.innerHTML = '<i>' + ic(paused ? 'play' : 'pause') + '</i>'; } }
function storyGo(n) { var to = storyAt + n; if (to < 0) to = 0; if (to >= STORIES.length) return shut($('.story')); storyAt = to; storyShow(); }
ACT.storygo = function (b) { storyGo(+b.dataset.v); };
ACT.storypause = function () { var v = $('.story video'), p = v.paused; if (p) { var go = v.play(); if (go && go.catch) go.catch(function () {}); } else v.pause(); pauseIcon(!p); };
ACT.storypost = function (b) { var id = b.dataset.id; shut($('.story'), function () { go(id); }); };
