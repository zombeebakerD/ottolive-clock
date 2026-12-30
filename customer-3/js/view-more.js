/* Allergens, gift cards, what people want, your page, and setting up a card. */

/* ---------- allergens and ingredients: open to everyone, one tap from every page ---------- */
var findBake = '', chartOn = false, foundSays = '';
var FOURTEEN = ['Celery', 'Cereals containing gluten (wheat, rye, barley, oats)', 'Crustaceans', 'Eggs', 'Fish', 'Lupin', 'Milk', 'Molluscs', 'Mustard', 'Peanuts', 'Sesame', 'Soya', 'Sulphur dioxide and sulphites', 'Tree nuts'];
var ALLBAKES = PRODUCTS.concat(ALSO); // the menu, plus bakes only sold over the counter
VIEWS.allergens = function (id, at) {
  var plain = PRODUCTS.filter(function (p) { return p.cat === 'bread' && !p.fortified; }).map(function (p) { return p.name; });
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1">Allergens and ingredients</h1><p>' + WORDING.askUs + '</p></div>' +
    '<section class="trace"><p class="semi">' + TRACE + '</p><p class="s13">' + WORDING.recipesChange + '</p></section>' +
    '<section class="stack">' + part('avoidrow') + '<form data-form="find" role="search"><label class="field"><span class="vh">Find a bake or an allergen</span><input id="findbake" type="search" placeholder="Find a bake or an allergen" autocomplete="off" enterkeyhint="search" value="' + esc(findBake) + '"></label></form><p class="vh" role="status" id="found"></p></section>' +
    part('allergens') +
    /* "which is all we use" (organic flour) is left out until the bakery confirms it, because four bakes' own lists don't say organic */
    '<h2 class="lead" id="flourlaw">Our flour and our kitchen</h2><div class="rows">' +
      fold(WORDING.folicTitle, WORDING.folicParagraphs.map(function (p) { return '<p>' + esc(p.replace(', which is all we use', '')) + '</p>'; }).join('') + '<p class="s13 semi">Where this comes from</p>' + folicLinks(), { id: 'folic', open: at === 'flourlaw' }) +
      fold('Which bakes have it', '<p>Nearly everything we bake uses wheat flour with calcium, iron, niacin, thiamin and folic acid added by the miller, as UK law requires.</p><p>These loaves are currently made without fortified flour: ' + esc(list(plain)) + '. They still contain gluten.</p><p>Bakes made with that flour say so when you open them.</p>') +
      fold('What we use in our kitchen', '<p>' + WORDING.signUsed + '</p><ul class="prose tight" style="padding-left:21px;list-style:disc">' + WORDING.signList.map(function (x) { return '<li><b class="semi">' + x[0] + '.</b> ' + x[1] + '</li>'; }).join('') + '</ul><p>' + WORDING.signTrace + '</p><p>' + WORDING.noBakeContains + '</p>') +
      fold('The 14 allergens in UK law', '<p>These are the 14 a food business has to tell you about. Ask us about any of them.</p><ul class="two14">' + FOURTEEN.map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>') +
      fold('Vegan bakes', '<p>' + WORDING.veganButter + '</p><p>Vegan tells you what we put in. It isn’t a promise for an allergy. ' + TRACE + '</p>') +
      fold('If you have a serious allergy', '<p>' + WORDING.seriousAllergy + '</p><p>You can also email <a href="mailto:hello@ottolive.co.uk">hello@ottolive.co.uk</a> before you visit.</p>') +
      fold('Day-old bread', '<p>Ask us which loaf it is and what is in it before you buy.</p>') +
      fold('If something isn’t listed', '<p>' + WORDING.ifNotListed + '</p>') + '</div>' +
    '<p class="lead s13 soft">Taken from the shop’s own list on 30 December 2026. The live version is at <a class="tapbig" href="https://ottolive.co.uk/allergens" target="_blank" rel="noopener">ottolive.co.uk/allergens</a></p></div>';
};
PART.avoidrow = function () { return '<p class="s13 semi lead" id="av">Hide what I avoid</p><div class="chips wrap" role="group" aria-labelledby="av" style="margin-top:5px">' + AVOID.map(function (a) { return '<button type="button" class="chip" data-act="avoidhere" data-id="' + a[0] + '" aria-pressed="' + (state.avoid.indexOf(a[0]) >= 0) + '">' + a[1] + '</button>'; }).join('') + '</div>'; };
ACT.avoidhere = function (b) { ACT.avoidit(b); refresh('avoidrow'); };

function bakeRow(p) {
  var f = bakeFacts(p);
  return '<details class="fold bake"><summary>' + pic(p.photo === false ? '' : p.id) + '<span class="grow"><b>' + esc(p.name) + '</b><small>' + esc(p.short) + '</small></span>' + ic('down', 'sm') + '</summary><div class="in"><div><h4>Allergens</h4><p class="full-line">' + capital(p.line) + '</p>' + clashNote(p) + '</div><div class="tight"><h4>Ingredients</h4>' + f.ing + '</div><div class="tight"><h4>May contain</h4>' + (p.may ? '<p class="semi">' + esc(p.may) + '</p>' : '') + '<p>' + TRACE + '</p></div>' + (p.flour ? '<div><h4>Flour</h4><p>' + esc(p.flour) + '</p></div>' : '') + '</div></details>';
}
/* what people type for each allergen, and for each group of bakes */
var SAID = { gluten: 'cereal cereals flour', milk: 'dairy lactose cream butter cheese whey casein cow', nuts: 'nuts', peanuts: 'nuts groundnut groundnuts', soya: 'soybean soybeans', sesame: 'seeds tahini', sulphites: 'sulphur dioxide sulfur sulfites', fish: 'anchovy anchovies' };
var SORTS = { pastries: 'pastry', bread: 'loaf loaves', buns: 'bun', savoury: 'savory', sweet: 'cakes treats', vegan: '' };
/* a maker's "may contain nuts" doesn't say which, so those bakes come up for every kind of nut */
var EVERYNUT = 'almond hazelnut walnut pistachio pecan cashew brazil macadamia';
/* the same allergen under all its names, and the ones with a name of their own on the allergen line */
var CALLED = [['gluten', /^(glu(?!co)|wheat|rye|barley|oat|cereal|flour|spelt|semolina|couscous|durum|malt|coel|colia|celia|ceol)/], ['milk', /^(milk|buttermilk|dair|diary|lactos|cream|butter(?!cup|nut)|cheese|whey|casein|cow|ghee|yog|chedd|creme|custard|mascarpone|mozz|parmesan|feta$|ricotta|gruyere|brie$|leicester)/], ['eggs', /^(egg(?!plant)|yolk|albumen|meringue|mayo)/], ['nuts', /^(nut(?!meg)|almond|hazelnut|walnut|pistachio|pecan|cashew|brazil|macadamia|frangipane|marzipan|amaretto|praline|nougat)/], ['peanuts', /^(peanut|groundnut)/], ['soya', /^(soy|soja|tofu|miso|edamame|lecithin)/], ['sesame', /^(sesame|tahini|seed$)/], ['sulphites', /^sul(ph|f)/], ['mustard', /^mustard/], ['fish', /^(fish|anchov|seafood|worcester)/]];
var EXACT = /^(wheat|rye|barley|oat|almond|hazelnut|walnut|pistachio|pecan|cashew|brazil|macadamia|seed$)/, EXACTLY = { oat: 'oats', wheat: 'wheat', rye: 'rye', barley: 'barley', brazil: 'Brazil nuts', macadamia: 'macadamia nuts' };
/* foods someone may just fancy. If one is in a bake we show that bake, and say how many have the allergen in all. */
var FOODS = /^(chedd|creme|custard|mascarpone|mozz|parmesan|feta$|ricotta|gruyere|brie$|leicester|cheesecake|frangipane|marzipan|amaretto|praline|nougat|worcester)/;
function called(w) { return CALLED.filter(function (c) { return c[1].test(w); }).map(function (c) { return c[0]; })[0] || ''; }
function askName(w) { var e = EXACT.exec(w); return e ? EXACTLY[e[1]] || e[1] + 's' : avoidName(called(w)); }
function inText(p, w) { return findable(p).indexOf(' ' + w) >= 0; }
function known(w) { return ALLBAKES.some(function (p) { return inText(p, w); }); }
/* does this bake contain, or may it contain, the allergen this word stands for */
function lists(p, w) { var e = EXACT.exec(w); return e ? inText(p, e[1]) : !!mark(p, called(w)); }
/* words that only describe the allergen beside them, as in "egg white", "milk powder" or "tree nuts" */
var PLAIN = /^(white|wash|powder|powdered|solid|whole|skimmed|skim|semi|dried|fresh|raw|cooked|pasteurised|organic|protein|oil|starch|ground|flaked|chopped|cultured|salted|unsalted|double|single|clotted|whipped|plain|strong|tree|bean|dioxide|content|product)$/;
/* someone asking for bakes without something, or who can't have it. Where this misses one, the box above the list still says what the list is. */
var WITHOUT = /^(without|no|non|none|nothing|not|never|but|except|minus|zero|sans|skip|hide|remove|cant|cannot|dont|doesnt|isnt|arent|hasnt|havent|wont|shouldnt|safe|suitable|friendly)$|^(avoid|exclud|allerg(?!en)|intoleran|react|epipen|anaphyla|coel|colia|celia|ceol)|(free|less)$/;
var UNUSED = /^(celer|crustac|mollus|lupin|shellfish|seafood|prawn|shrimp|scampi|crab|lobster|langoustine|mussel|oyster|squid|scallop|clam)/;
function plainText(t) { return ' ' + t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
/* everything a search looks through: the name, the group, the allergen line, the written ingredients and the everyday words. A match starts at the start of a word, so "oat" doesn't find "goat". */
function findable(p) { return p.found || (p.found = plainText([p.name, p.cat, SORTS[p.cat], p.line, p.short].concat(p.hide.map(avoidName), p.hide.map(function (a) { return SAID[a] || ''; }), /nut/i.test(p.may) ? EVERYNUT : '', p.ingr.map(function (i) { return i.v + ' ' + i.t; })).join(' '))); }
/* is it about leaving something out? "Off" counts when an allergen is named, as in "hes off dairy", but not in "money off" or "10% off". */
function leaving(t) { return t.split(' ').some(function (w) { return WITHOUT.test(w); }) || / can (i|we|he|she|they|you|my|someone|people) /.test(t) || / off /.test(t.replace(/ (money|half|price|percent|\d+p?) off /g, ' ')) && searchWords(t).some(called); }
/* what someone typed, made plain: "g/f" and "gluten fre" are gluten free, "w/o" is without, "sea food" is one word, "peanut butter" is peanuts. "Free range eggs" is eggs, but "dairy free range" keeps its "free". "The cheese cake" is the cheesecake, but "no egg, cheese, cake" keeps its cheese. */
function tidy(q, plant) {
  return plainText(q.replace(/([\w’'-]*[ -])?\bfree[ -]?range(?=.*egg)/gi, function (m, w) { return called(plainText(w || '').trim()) && !/^cheesecake/i.test(w) ? m : w || ''; }).replace(/(^|\b(the|a|any|your|basque|free) )cheese[ -]cake/gi, '$1cheesecake').replace(/\bmonkey nut/gi, 'peanut').replace(/\b(hazel|wal|pea|ground)[ -]nut/gi, '$1nut').replace(/\b(sesame|mustard)[ -]seeds?\b/gi, '$1').replace(/\b(celery|lupin)[ -](salt|seeds?|powder|flour)\b/gi, '$1').replace(/\b(almond|cashew|brazil|macadamia|pecan|pistachio)[ -]nut(s?)\b/gi, '$1$2').replace(/\b((?!pe|ground)\w*nut|almond|cashew|oat|soya?|rice) (milk|cream)\b/gi, plant).replace(/\b(\w*nut|almond|cashew) butter\b/gi, '$1').replace(/\b(\w*nut|almond|oat|soya?|rice|rye|barley) flour\b/gi, '$1'))
    .replace(/ sea food /g, ' seafood ').replace(/ shell fish /g, ' shellfish ').replace(/ hazlenut/g, ' hazelnut').replace(/ wallnut/g, ' walnut').replace(/ pee?nut/g, ' peanut').replace(/ pistac+h?io/g, ' pistachio')
    .replace(/ g ?f /g, ' gluten free ').replace(/ d ?f /g, ' dairy free ').replace(/ w ?o /g, ' without ').replace(/ nondairy /g, ' non dairy ').replace(/ cmp[ai] /g, ' milk allergy ').replace(/(\w ?)fre* /g, '$1free ');
}
/* "Soya milk" is soya when that is all they ask about. Beside "free" or "allergy", another allergen, or a word no bake has, it may be a list with no commas, so then it is soya and milk. Peanut milk always is. */
function asked(q) {
  var t = tidy(q, '$&');
  return leaving(t) || searchWords(tidy(q, '')).some(function (w) { return called(w) || !known(w); }) ? t : tidy(q, '$1');
}
function searchWords(q) { return plainText(q).split(' ').filter(function (w) { return w && !/^(and|or|with|the|a|an|of|in|on|any|is|are|has|have|got|do|does|there|which|what|whats|my|for|me|i|can|cant|eat|to|it|its|you|your|bakes?|foods?|products?|things?|something|anything|allergens?|traces?|ingredients?|may|contain|contains|containing)$/.test(w); }).map(function (w) { return w.length > 3 ? w.replace(/([^s])s$/, '$1') : w; }); }
/* one button for everything named, so hiding the milk never forgets the soya. "Nuts" could be either kind, so it hides both. */
function hideChips(asks, words) {
  var both = words.some(function (w) { return /^nut/.test(w); }), l = AVOID.map(function (a) { return a[0]; }).filter(function (k) { return (asks.indexOf(k) >= 0 || both && k === 'peanuts') && state.avoid.indexOf(k) < 0; });
  return l.length ? '<button type="button" class="chip" style="margin-top:10px;white-space:normal;text-align:left" data-act="hideit" data-id="' + l.join(' ') + '">Hide bakes with ' + list(l.map(avoidName), true) + '</button>' : '';
}
function seedNote(words) { return words.indexOf('seed') < 0 ? '' : ' Of the seeds, that’s only sesame. For other seeds, please ask us.'; }
PART.allergens = function () {
  var q = findBake.trim(), t = asked(q), raw = t.trim().split(' '), words = searchWords(t).filter(function (w) { return called(w) || !UNUSED.test(w) && !WITHOUT.test(w); }), once = function (k, i, l) { return k && l.indexOf(k) === i; };
  var odd = raw.some(function (w) { return UNUSED.test(w); }), free = leaving(t);
  /* "is the cheesecake gluten free" only asks about the gluten. In "no cheesecake or nuts" and "cheesecake, nuts" it is what they can't have, so there it counts as milk. */
  if (free && !/ (no|not|to|off|without|or|and|n) cheesecake| cheesecakes? (or|and|n|allergy) /.test(t) && !/[,&+\/] *cheese.?cake|cheese.?cakes? *[,&+\/]/i.test(q) && words.some(function (w) { return w !== 'cheesecake' && called(w); })) words = words.filter(function (w) { return w !== 'cheesecake'; });
  var asks = words.map(called).filter(once); // the allergens named in the search
  if (asks.length) words = words.filter(function (w) { return called(w) || !PLAIN.test(w); });
  var rest = words.filter(function (w) { return !called(w) || FOODS.test(w); }), every = ALLBAKES.filter(function (p) { return words.every(function (w) { return inText(p, w); }); }), phrase = ' ' + words.join(' ');
  var named = every.some(function (p) { var n = plainText(p.name); return words.every(function (w) { return n.indexOf(' ' + w) >= 0; }); }), either = asks.length && rest.length && !named && words.every(function (w) { return called(w) || known(w); }) && /[,&+\/]|\b(or|and)\b/i.test(q); // "milk or raisins", not "milk and egg upset my son"
  /* "Almond croissant" is about a bake. "Milk", "milk or eggs" and "milk makes me ill" are about an allergen: every bake that contains it or may contain it, and a box that says so. */
  var about = asks.length && !free && !either && !(rest.length && every.length), all = every;
  if (free && (asks.length || !odd) || odd && !words.length) all = [];
  else if (about) all = ALLBAKES.filter(function (p) { return words.some(function (w) { return called(w) && lists(p, w); }); });
  else if (either) all = ALLBAKES.filter(function (p) { return words.some(function (w) { return called(w) ? lists(p, w) : inText(p, w); }); });
  else if (words.length > 1 && !asks.length && all.some(function (p) { return findable(p).indexOf(phrase) >= 0; })) all = all.filter(function (p) { return findable(p).indexOf(phrase) >= 0; }); // "white chocolate" as it stands, not "white flour" and "chocolate"
  var show = all.filter(function (p) { return !hidden(p); }), gone = all.filter(hidden), cut = ALLBAKES.filter(hidden).length, out = '';
  if (state.avoid.length) out += '<div class="warnline" style="margin-bottom:13px">' + ic('info') + '<div class="grow">' + hidingLine(cut, ALLBAKES.length - cut) + '</div></div>';
  var none = gone.length ? 'All hidden' : free && (asks.length || !odd) ? 'To leave something out' : odd ? 'None that we know of' : 'We don’t know that word';
  foundSays = show.length ? plural(show.length, 'bake') + (q ? ' for “' + q + '”' : '') : none;
  if (about) {
    foundSays = plural(all.length, 'bake') + ' here ' + (all.length === 1 ? 'contains' : 'contain') + ' or may contain ' + list(words.filter(called).map(askName).filter(once), true) + '.';
    out += '<div class="warnline" style="margin-bottom:13px">' + ic('info') + '<div class="grow"><p><b>' + esc(foundSays) + '</b> ' + (gone.length ? 'We’re hiding ' + (show.length ? gone.length : gone.length === 1 ? 'it' : 'all') + (show.length || gone.length > 1 ? ' of them' : '') + '.' : 'We can hide ' + (all.length === 1 ? 'it' : 'them') + ' for you.' + seedNote(words)) + (odd ? ' ' + WORDING.noBakeContains : '') + '</p>' + hideChips(asks, words) + '</div></div>';
  } else if (odd && show.length) out += '<p class="s13" style="padding:0 8px;margin-bottom:13px">' + WORDING.noBakeContains + '</p>';
  if (show.length) out += '<div class="row between" style="padding:0 8px;margin-bottom:5px"><h2 class="s13 soft semi plain">' + esc(about ? plural(show.length, 'bake') : foundSays) + '</h2><span class="row" style="flex:none">' + (chartOn ? '' : '<button type="button" class="link s13" data-act="openall">Open all</button>') + '<button type="button" class="link s13" data-act="chart">' + (chartOn ? 'See as a list' : 'See as a chart') + '</button></span></div>';
  /* "almond croissant" is about a bake. Say how many have almonds or other nuts in all, so nobody takes the rest to be free of them. */
  var more = asks.length && !about && show.length ? ALLBAKES.filter(function (p) { return asks.some(function (k) { return mark(p, k); }); }) : [];
  if (more.length) out += '<p class="s13" style="padding:0 8px;margin:5px 0 13px">' + plural(more.length, 'bake') + ' here contain' + (more.length === 1 ? 's' : '') + ' or may contain ' + list(asks.map(avoidName), true) + '.' + (more.some(function (p) { return all.indexOf(p) < 0; }) ? ' <button type="button" class="link inl" data-act="findit" data-id="' + asks.map(avoidName).join(' or ') + '">See them all</button>' : '') + '</p>';
  if (!show.length) out += about && gone.length ? '' : '<section class="card stack"><h2 class="h3">' + none + '</h2>' +
    (gone.length ? '<p>' + (q ? 'What you searched for contains or may contain something you avoid.' : 'Every bake contains or may contain something you avoid.') + '</p>' :
      free && (asks.length || !odd) ? (asks.length ? '<p>We can hide the bakes that contain ' + (asks.length > 1 ? 'them or may contain them' : 'it or may contain it') + '.' + seedNote(words) + '</p>' + hideChips(asks, words) : '<p>Tap it under <b class="semi">Hide what I avoid</b>, just above. We’ll hide the bakes that contain it or may contain it.</p>') + '<p>' + (odd ? WORDING.noBakeContains + ' ' : '') + WORDING.signTrace + '</p>' :
      odd ? '<p>' + WORDING.noBakeContains + '</p><p>' + WORDING.askUs + '</p>' :
      '<p>Try gluten, milk, eggs, tree nuts, peanuts, soya, sesame, sulphites, mustard or fish. You can also type the name of a bake.</p><p>' + WORDING.ifNotListed + '</p>') + '</section>';
  else if (chartOn) out += chart(show);
  else CATS.slice(1).forEach(function (c) { var l = show.filter(function (p) { return p.cat === c[0]; }); if (l.length) out += '<h3 class="lead" style="margin:21px 0 10px">' + c[1] + '</h3><div class="rows">' + l.map(bakeRow).join('') + '</div>'; });
  if (q && show.length) out += '<p class="s13 soft lead" style="margin-top:13px">This looks at names, allergens and our written ingredients. Some lists may not be complete, and traces are possible in every product, so please ask us as well.</p>';
  if (gone.length) out += '<h3 class="lead" style="margin:21px 0 10px">Hidden from the list</h3><div class="rows">' + fold(plural(gone.length, 'bake') + ' with something you avoid', '<ul class="tight">' + gone.map(function (p) { return '<li><b class="semi">' + esc(p.name) + '.</b> ' + clashLine(p) + '</li>'; }).join('') + '</ul>') + '</div>';
  return out;
};
/* one box of the chart: y contains, s some versions contain, m may contain, '' not in the recipe.
   "May contain nuts" on a label doesn't say which, so it counts for peanuts as well as tree nuts. */
function mark(p, k) {
  var words = { gluten: ['wheat', 'rye', 'barley', 'oats'], nuts: ['almonds', 'walnuts', 'pecans', 'pistachios', 'hazelnuts', 'tree nuts', 'nuts'], milk: ['milk'], eggs: ['eggs'], soya: ['soya'], sesame: ['sesame'], peanuts: ['peanuts'], sulphites: ['sulphites'], mustard: ['mustard'], fish: ['fish'] }[k];
  var hit = function (a) { return (a || []).some(function (x) { return words.indexOf(String(x).toLowerCase()) >= 0; }); };
  return hit(p.has) ? 'y' : hit(p.some) ? 's' : p.may && (k === 'nuts' || k === 'peanuts' ? /nut/i.test(p.may) : new RegExp(k, 'i').test(p.may)) ? 'm' : '';
}
function chart(l) {
  var says = { y: 'contains', s: 'some versions contain', m: 'may contain', '': '' };
  return '<p class="key" style="padding:0 8px;margin-bottom:10px"><span><i class="mk y"></i>Contains</span><span><i class="mk s"></i>Some versions contain</span><span><i class="mk m"></i>May contain</span></p><div class="chartwrap"><div class="chartbox" tabindex="0" role="region" aria-label="Allergen chart, slide sideways for more"><table class="chart"><thead><tr><th scope="col">Bake</th>' + AVOID.map(function (a) { return '<th scope="col">' + a[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + l.map(function (p) { return '<tr><th scope="row">' + esc(p.name) + '</th>' + AVOID.map(function (a) { var m = mark(p, a[0]); return '<td>' + (m ? '<i class="mk ' + m + '"></i><span class="vh">' + says[m] + '</span>' : '<span class="vh">not in the recipe</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div><p class="s13 soft lead" style="margin-top:8px">An empty box means it isn’t in the recipe. It doesn’t mean there are no traces.</p><p class="s13 soft lead" style="margin-top:5px">If you hide peanuts, we hide the bakes with tree nuts as well, to be careful.</p>';
}
ACT.findit = function (b) { findBake = b.dataset.id || ''; $('#findbake').value = findBake; refresh('avoidrow', 'allergens'); $('#found').textContent = foundSays; };
ACT.hideit = function (b) { b.dataset.id.split(' ').forEach(function (k) { if (state.avoid.indexOf(k) < 0) state.avoid.push(k); }); saveState(); ACT.findit({ dataset: {} }); };
ACT.openall = function (b) { var on = b.textContent === 'Open all'; $$('details.bake').forEach(function (d) { d.open = on; }); b.textContent = on ? 'Close all' : 'Open all'; };
ACT.chart = function () { chartOn = !chartOn; refresh('allergens'); };
document.addEventListener('input', function (e) { if (e.target.id === 'findbake') { findBake = e.target.value; refresh('allergens'); $('#found').textContent = foundSays; } });

/* ---------- gift cards ---------- */
VIEWS.gifts = function () {
  var g = state.gift; if (!g.from && me()) g.from = me().name;
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1">Gift cards</h1><p>We’re not selling these yet. Make one to see how it would look.</p></div>' + part('gcard') +
    '<form data-form="gift" class="card loose" novalidate><div><p class="s13 semi" id="g-amt" style="margin-bottom:8px">How much</p>' + part('gamt') + '</div><div><p class="s13 semi" id="g-pic" style="margin-bottom:8px">Photo</p>' + part('gpic') + '</div>' +
      gfield('to', 'Who is it for?', 40) + gfield('from', 'Who is it from?', 40) +
      '<label class="field"><span>Message</span><textarea id="g-note" data-g="note" maxlength="120" placeholder="Have a croissant on me.">' + esc(g.note) + '</textarea><small id="g-note-n">' + (120 - g.note.length) + ' letters left</small></label>' +
      '<label class="field"><span>When should it arrive?</span><input id="g-when" data-g="when" type="date" min="' + SHOP.now().iso + '" max="' + SHOP.add(SHOP.now().iso, 365) + '" value="' + esc(g.when || SHOP.now().iso) + '"><small id="g-when-n" role="status"></small></label>' +
      '<button class="btn wide">Check it over</button></form>' +
    '<section class="rows">' + fold('How it would work', '<p>They’d get the card by email on the day you pick, and spend it in the shop. Whatever’s left would stay on the card.</p><p>This is a test, so nothing is charged and nothing is sent.</p>') + '</section></div>';
};
function gfield(k, label, max) { return '<label class="field"><span>' + label + '</span><input id="g-' + k + '" data-g="' + k + '" maxlength="' + max + '" autocomplete="off" value="' + esc(state.gift[k]) + '"><small id="g-' + k + '-n" role="status"></small></label>'; }
PART.gcard = function () { var g = state.gift, c = GIFTS.cards[g.pic]; return '<div class="gcard"><img src="img/l/' + c.id + '.webp" alt="" style="object-position:' + c.pos + '"><div class="g"><div class="row"><img src="img/b/wordmark-cream.webp" alt="Ottolive"><span class="amt">' + pounds(g.amt) + '</span></div><p class="to' + (g.to.trim().length > 21 ? ' long' : '') + '">' + (g.to.trim() ? 'For ' + esc(g.to.trim()) : 'For someone you like') + '</p><p class="s13 semi brk" style="margin-top:3px">' + (g.from.trim() ? 'From ' + esc(g.from.trim()) : '') + '</p></div></div>'; };
PART.gamt = function () { return '<div class="seg" role="radiogroup" aria-labelledby="g-amt">' + GIFTS.amounts.map(function (a) { return '<button type="button" data-act="gamt" data-id="' + a + '"' + radio(a === state.gift.amt) + '>' + pounds(a) + '</button>'; }).join('') + '</div>'; };
PART.gpic = function () { return '<div class="pics" role="radiogroup" aria-labelledby="g-pic">' + GIFTS.cards.map(function (c, i) { return '<button type="button" data-act="gpic" data-id="' + i + '" aria-label="' + c.name + '"' + radio(i === state.gift.pic) + '><img src="img/m/' + c.id + '.webp" alt="" style="object-position:' + c.pos + '"></button>'; }).join('') + '</div>'; };
ACT.gamt = function (b) { state.gift.amt = +b.dataset.id; saveState(); refresh('gamt', 'gcard'); };
ACT.gpic = function (b) { state.gift.pic = +b.dataset.id; saveState(); refresh('gpic', 'gcard'); };
document.addEventListener('input', function (e) {
  var k = e.target.dataset && e.target.dataset.g; if (!k) return; state.gift[k] = e.target.value; saveState(); refresh('gcard');
  var n = $('#g-' + k + '-n'), max = e.target.maxLength; e.target.removeAttribute('aria-invalid');
  if (n) { n.className = ''; n.textContent = k === 'note' ? max - e.target.value.length + ' letters left' : max > 0 && e.target.value.length >= max ? 'That’s the most that fits, ' + max + ' letters.' : ''; }
});
function giftWrong(k, text) { var i = $('#g-' + k), n = $('#g-' + k + '-n'); i.setAttribute('aria-invalid', 'true'); n.className = 'err'; n.textContent = text; i.focus(); }
function giftDay(iso) { var t = SHOP.now().iso; return iso === t ? 'today' : SHOP.long(iso) + (iso.slice(0, 4) !== t.slice(0, 4) ? ' ' + iso.slice(0, 4) : ''); }
function giftReview() {
  var g = state.gift, today = SHOP.now().iso, w = $('#g-when').value;
  if (!g.to.trim()) return giftWrong('to', 'Tell us who it’s for.');
  if (!w) return giftWrong('when', 'Pick the day it should arrive.');
  if (w < today) return giftWrong('when', 'That day has gone. Pick today or later.');
  if (w > SHOP.add(today, 365)) return giftWrong('when', 'Pick a day in the next year.');
  g.when = w; saveState();
  sheet('Check it over', part('gcard') + '<div class="stack" style="margin-top:16px">' + (g.note.trim() ? '<p class="brk">“' + esc(g.note.trim()) + '”</p>' : '<p class="soft">No message.</p>') + '<p><b>Arrives:</b> ' + giftDay(w) + '</p><p><b>Amount:</b> ' + money(g.amt) + '</p><p class="s13 soft">We’re not selling these yet, so nothing is charged and nothing is sent.</p></div>', '<div class="row"><button type="button" class="btn soft" data-act="shut">Change it</button><button type="button" class="btn grow" data-act="giftdone">Make it</button></div>');
}
ACT.giftdone = function () {
  var g = state.gift, d = topDialog(), to = esc(g.to.trim()), day = giftDay(g.when);
  $('.htop h2', d).textContent = 'That’s ready'; $('.body', d).innerHTML = PART.gcard() + '<p style="margin-top:16px" class="brk" role="status">In the real app, <b>' + to + '</b> would get this ' + (day === 'today' ? day : 'on ' + day) + '. This was practice, so nothing has been sent.</p>'; $('.bar', d).innerHTML = '<button type="button" class="btn wide" data-act="shut">Done</button>';
  state.gift = blankState().gift; saveState(); $('.bar .btn', d).focus();
  d.done = function () { if (location.hash === '#gifts') redraw(); };
};

/* ---------- what people want from a bakery app ---------- */
VIEWS['what-people-want'] = function () {
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1">What people want from a bakery app</h1><p>We looked up what shoppers say in published surveys, then made the app around it.</p></div><div class="rows">' + WANTS.map(function (w) {
    var s = '<img src="' + w.photo + '" alt="" loading="lazy"><span class="grow"><span class="h3">' + w.want + '</span><span class="s13 soft">' + w.text + '</span><span class="s13 semi">' + w.does + '</span></span>' + ic('next', 'sm');
    return w.go === 'card' ? '<button type="button" class="r wantrow" data-act="till">' + s + '</button>' : '<a class="r wantrow" href="#' + w.go + '">' + s + '</a>'; }).join('') + '</div>' +
    '<div class="rows">' + link('ask', 'What would you add?', 'Tell the bakery, on the Bakery page') + fold('Where these numbers come from', '<ul class="taplist">' + Object.keys(SRC).map(function (k) { return '<li><a class="s13 tapbig" href="' + SRC[k].u + '" target="_blank" rel="noopener">' + SRC[k].t + '</a></li>'; }).join('') + '</ul>') + '</div></div>';
};

/* ---------- your page ---------- */
function forgets() { return canSave ? '' : '<section class="warnline">' + ic('info') + '<p><b>This browser won’t remember your card.</b> It’s a private window, or saving is switched off. Open the app in a normal window to keep your stamps.</p></section>'; }
/* the only thing that needs setting up is the card itself: stamps and a held loaf go under its number */
function setUpBox() { return '<section class="card"><h2 class="h3">Set up your card</h2><p class="soft" style="margin:5px 0 16px">It’s free. Your stamps go on it, and we can hold a day-old loaf for you under its number.</p><button type="button" class="btn wide" data-act="setup">Set up my card</button><button type="button" class="link mid" style="width:100%" data-act="signin">Open as Sam, a sample customer</button></section>'; }
VIEWS.you = function () {
  var m = me();
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1" class="brk">' + (m ? esc(m.name) : 'You') + '</h1><p>' + (m ? 'Card ' + m.no + ', since ' + m.since : 'You haven’t set up a stamp card yet.') + '</p></div>' + forgets() + (m ? '<div>' + part('mycard') + '</div>' + part('carry') : setUpBox()) + part('held') + part('orders') +
    '<h2 class="lead">Saved</h2>' + part('saved') + '<h2 class="lead">What I avoid</h2><section class="card">' + part('avoid') + '<p class="s13 soft" style="margin-top:13px">We hide these on the order and allergens pages, and warn you on Offers, in your basket and when you open a bake. ' + WORDING.askUs + '</p></section>' +
    '<h2 class="lead" id="at-msgs">Messages</h2>' + part('msgs') +
    '<div class="rows">' + link('gifts', 'Gift cards') + link('stamps', 'How stamps work') + fold('Lost your phone?', '<p>In the real app you’d sign in with your email on the new phone, and your card would be there with every stamp on it.</p>') + fold('Your details', '<p>In this test version your name, orders, stamps and walks stay on this phone. If you hold a loaf, your card number and the loaf show at the baker’s desk.</p><p>While a walk is on, the app looks at where your phone is to follow you round. It keeps how far round you are, never where you’ve been, and wipes even that when you finish or stop.</p><p>The real app would keep your first name, email and stamps, plus what you use it for: orders with your mobile number and note, votes, questions, loaves you hold, and which walks and runs have earned 5% off. What you avoid would stay on your phone.</p><p><a class="tapbig" href="https://ottolive.co.uk/info" target="_blank" rel="noopener">Privacy and terms on our website</a></p>') + link('about', 'About this test version', 'Sam, another time of day, and what’s real') + '</div></div>';
};
PART.mycard = function () { var c = state.card; return '<section class="card"><div class="row between"><h2 class="h3">' + cardTitle(c) + '</h2><span class="s13 soft semi">' + STAMPS.count(c) + ' of 15</span></div><div class="meter" style="margin:13px 0 16px"><i style="width:' + STAMPS.count(c) / 15 * 100 + '%"></i></div>' + savedLine(c) + '<button type="button" class="btn wide" data-act="till">Show my card at the till</button>' + (c.full ? '<p class="s13 soft" style="margin-top:10px;text-align:center">' + plural(c.full, 'full card') + ' so far</p>' : '') + '</section>'; };
PART.held = function () { var s = shelf(), h = s.list.filter(function (x) { return x.held; }); return h.length ? '<section class="card" style="margin-bottom:0"><h2 class="h3">Held for you</h2>' + h.map(function (x) { return '<div class="line">' + pic(x.bake.id) + '<div class="grow"><p class="semi">' + esc(x.bake.name) + '</p><p class="s13 soft">' + (s.today ? 'Today' : SHOP.day(s.day)) + ', until 12 noon, ' + money(x.p) + '</p></div><button type="button" class="btn small soft" data-act="hold1" data-id="' + x.id + '" aria-label="Let it go, ' + esc(x.bake.name) + '">Let it go</button></div>'; }).join('') + '</section>' : ''; };
PART.orders = function () { return state.orders.length ? '<section class="card"><h2 class="h3">Your orders</h2>' + state.orders.slice(0, 3).map(function (o) { return '<button type="button" class="line" data-act="myorder" data-id="' + o.no + '"><span class="grow"><span class="semi">' + SHOP.long(o.day) + '</span><span class="s13 soft">Order ' + o.no + ': ' + orderItems(o) + '</span></span><b>' + money(o.sum) + '</b>' + ic('next', 'sm') + '</button>'; }).join('') + '<p class="s13 soft">Practice orders. The shop hasn’t received them.</p></section>' : ''; };
PART.saved = function () {
  var f = state.fav.map(function (id) { return BY[id]; }).filter(Boolean), k = POSTS.filter(function (p) { return state.keep.indexOf(p.id) >= 0; });
  if (!f.length && !k.length) return '<section class="card"><p class="soft">Tap the heart on a bake, or Save on a post, and it’ll be here.</p></section>';
  return '<div class="rows">' + f.map(function (p) { return '<button type="button" class="r" style="padding-left:13px" data-act="bake" data-id="' + p.id + '"><span class="th">' + pic(p.id) + '</span><span class="grow"><b class="semi">' + esc(p.name) + '</b><span class="s13 soft" style="display:block">' + pval(p) + '</span></span>' + ic('next', 'sm') + '</button>'; }).join('') + k.map(function (p) { return '<a class="r" style="padding-left:13px" href="#post-' + p.id + '"><span class="th">' + pic(p.photo) + '</span><span class="grow"><b class="semi">' + esc(p.title) + '</b><span class="s13 soft" style="display:block">' + KINDS[p.kind] + '</span></span>' + ic('next', 'sm') + '</a>'; }).join('') + '</div>';
};
/* only in the test version */
VIEWS.about = function () {
  var step = function (l) { return '<ol class="steps">' + l.map(function (x, i) { return '<li><span class="no">' + (i + 1) + '</span><span><b>' + x[0] + '</b><span class="soft" style="display:block">' + x[1] + '</span></span></li>'; }).join('') + '</ol>'; };
  var dots = function (l) { return '<ul class="prose tight">' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
  return '<div class="page">' + backLink() + '<div class="lead"><h1 tabindex="-1">About this test version</h1><p>Tap anything. Nothing you do here reaches the shop, the till or the website, and nothing is charged. Customers wouldn’t see this page.</p></div>' + testBox() +
    '<h2 class="lead">What’s real and what isn’t</h2><section class="card stack"><h3>Copied from the shop</h3>' + dots(ABOUT.real) + '<h3 style="margin-top:21px">Made up for the test</h3>' + dots(ABOUT.sample) + '</section>' +
    '<h2 class="lead">How we’d make it real</h2><section class="card">' + step(ABOUT.steps) + '</section>' +
    '<h2 class="lead">To settle before it goes live</h2><section class="card">' + dots(ABOUT.settle) + '</section>' +
    '<h2 class="lead">Why it’s built this way</h2><div class="rows">' + link('what-people-want', 'What people want from a bakery app', 'What shoppers say in published surveys') + '</div></div>';
};
function testBox() { return '<section class="practice"><p class="semi">See the app at another time of day</p><div style="margin-top:10px">' + part('times') + '</div><p class="semi" style="margin-top:21px">See it as someone else</p><div class="two"><button type="button" class="btn small white" data-act="signin">Sam, with 8 stamps</button><button type="button" class="btn small white" data-act="restart">A new customer</button></div><a class="btn small soft wide" style="margin-top:8px;background:var(--white)" href="#bakers-desk">Open the baker’s desk</a></section>'; }
PART.times = function () { return '<div class="seg" role="radiogroup" aria-label="Time of day" style="background:var(--white)">' + [['', 'Now'], ['before', 'Early'], ['open', 'Open'], ['after', 'Closed']].map(function (t) { return '<button type="button" data-act="time" data-id="' + t[0] + '"' + radio(state.time === t[0]) + '>' + t[1] + '</button>'; }).join('') + '</div>'; };
ACT.time = function (b) { state.time = b.dataset.id; state.day = state.moved = ''; saveState(); redraw(); say(state.time ? pretending() : 'Back to the real time.'); };

/* changing who you are clears this phone's card, so ask first unless it is only Sam's */
function swapTo(who, label, go2) {
  var m = me(); if (!m || m.sample) return go2();
  sheet('Clear your card?', '<p>This takes <b class="brk">' + esc(m.name) + '</b>’s stamps, orders and saved bakes off this phone and opens the app as ' + who + '. You can’t get them back.</p>', '<div class="row"><button type="button" class="btn soft" data-act="shut">Keep my card</button><button type="button" class="btn grow" data-act="clearcard">' + label + '</button></div>');
  swapNow = go2;
}
var swapNow = null;
ACT.clearcard = function () { var f = swapNow; swapNow = null; shut(null, f); };
ACT.restart = function () { swapTo('a new customer', 'Clear it', function () { liveLetGo(); var t = state.time, sh = state.shelf, n = state.note; state = blankState(); state.time = t; state.shelf = sh; state.note = n; saveState(); liveTill(); if (where().v === 'home') { draw(); land(''); welcome(); } else location.hash = 'home'; /* route() shows the welcome */ }); };
ACT.signin = function () {
  swapTo('Sam, a sample customer', 'Open as Sam', function () {
    liveLetGo(); var t = state.time, sh = state.shelf, n = state.note, bag = state.basket, tote = state.tote; state = samState(); state.time = t; state.shelf = sh; state.note = n; state.basket = bag; state.tote = tote; saveState(); liveTill();
    shut(topDialog(), function () { redraw(); say('You’re in as Sam, a sample customer.'); });
  });
};

/* ---------- first look, and setting up a card ---------- */
function welcome() {
  open('welcome', 'Welcome to Ottolive', (calm() ? '<img src="clips/welcome.webp" alt="">' : clip('welcome', 'Pastries at the bakery')) + '<img class="wm" src="img/b/wordmark-cream.webp" alt="Ottolive"><div class="w"><h2>Your stamp card, and a look behind the scenes</h2><p>Stamps, offers, recipes and posts from the bakery. It’s free.</p><button type="button" class="btn white wide" data-act="setup">Set up my card</button><button type="button" class="btn line wide" data-act="signin">Open as Sam, a sample customer</button><button type="button" class="link mid" style="width:100%" data-act="look">Just looking</button></div>', function () { state.seen = true; saveState(); }, true);
}
ACT.look = function () { shut(); };
function dropWelcome() { var w = $('.welcome'); if (w) { w.then = null; w.from = ''; w.close(); } state.seen = true; saveState(); }

/* set up a card, and then carry on with whatever they were doing: the loaf is held, and the page stays where it was */
var setUpThen = null;
function askToSetUp(then, back, says) { setUpThen = { then: then, back: back, says: says }; setupBox(true); }
ACT.setup = function (b) { setUpThen = null; setupBox(false, !!(b && b.dataset && b.dataset.v === 'told')); };
/* A first set up is a short walkthrough: settings first, then how a stamp is earned, the scan at the till and the treats, then the new card.
   Someone halfway through holding a loaf or claiming a walk just gets the short form and carries on. So does someone who has just been through the steps. */
var TOURSET = ['settings', 'stamp', 'scan', 'treats', 'ready'], TOURSHOW = ['stamp', 'scan', 'treats'];
function setupBox(busy, told) {
  paperSays = ''; var walk = !busy && !told;
  var d = open('full setup' + (walk ? ' tour' : ''), 'Set up your card', '<div class="htop"><h2>' + (walk ? 'Your settings' : 'Set up your card') + '</h2>' + xbtn() + '</div><div class="body">' + (walk ? tourDots(0, TOURSET.length) : '') +
    '<form data-form="setup" id="setupf" class="loose" novalidate><section class="card stack"><label class="field"><span>Your first name</span><input id="j-name" maxlength="30" autocomplete="given-name" enterkeyhint="go" autofocus value="' + esc(state.typed['j-name'] || '') + '"><small class="err" id="j-err" role="alert"></small></label><p class="s13 soft">Got a paper card? You can bring the stamps over ' + (walk ? 'at the end' : 'in a moment') + '.</p></section>' +
    (walk ? '<h3 class="lead">Messages</h3>' + part('msgs') + '<h3 class="lead">Anything you avoid?</h3><section class="card">' + part('avoid') + '<p class="s13 soft" style="margin-top:13px">Optional. We hide these on the order and allergens pages, and warn you on Offers, in your basket and when you open a bake. It stays on this phone. ' + WORDING.askUs + '</p></section>'
      : '<section class="card" style="padding-block:8px"><label class="tick"><input type="checkbox" id="j-news"><span>Message me when there’s day-old bread. <span class="soft">You can leave this off. In this test no messages are sent.</span></span></label></section>') +
    (walk ? '' : '<button class="btn wide" data-act="start">Start my card</button>') + '<p class="lead s13 soft">The real app would ask for your email too, so your card is there if you change phone. In this test your name stays on this phone.</p></form></div>');
  d.tour = walk ? { list: TOURSET, at: 0 } : null;
  if (walk) setBar(d, '<button class="btn wide" form="setupf" data-act="start">Start my card</button>'); // the walkthrough keeps its main button where your thumb is. The name lets a quick second tap be ignored, as it would land on Next.
}
/* every phone gets its own number, so a stamp from the baker's desk only ever reaches one card */
function newNumber() { var n; do { n = String(100000 + Math.floor(Math.random() * 900000)); } while (n === '482107'); return n.slice(0, 4) + ' ' + n.slice(4); }
function setUpNow() {
  var i = $('#j-name'), n = i.value.trim(), d = topDialog(), j = setUpThen, news = $('#j-news'); if (!n) return wrong(i, 'We need a name to say hello.');
  var t = SHOP.now().iso; setUpThen = null;
  state.me = { name: n, no: newNumber(), since: SHOP.long(t).split(' ')[2] + ' ' + t.slice(0, 4) }; state.rung = { no: me().no.replace(/\D/g, ''), at: 0 }; state.card = STAMPS.blank(); if (news) state.msg.bread = news.checked; state.seen = true; delete state.typed['j-name']; if (j) j.then(); saveState(); liveTill();
  d.said = j && j.says; d.busy = !!j;
  d.done = function () {
    var fromWelcome = !!$('.welcome'); dropWelcome(); redraw(); refresh('holdbar');
    var to = j && j.back && $(j.back); if (to) to.scrollIntoView({ block: 'center' }); else if (fromWelcome || where().v === 'home') land('');
  };
  if (d.tour) return tourAt(d, 1); // the card is made, so closing from here on keeps it. The new card itself comes last.
  cardReady(d);
}
function cardReady(d) {
  var n = me().name;
  $('.htop h2', d).textContent = 'Your card is ready';
  $('.body', d).innerHTML = (d.tour ? tourDots(d.tour.list.length - 1, d.tour.list.length) : '') + '<div class="loose"><div class="hello"><img src="img/b/ring.webp" alt=""><h2 tabindex="-1" id="in" class="brk">Hello, ' + esc(n) + '</h2><p class="soft">' + (d.said ? esc(d.said) + ' ' : '') + 'Your card number is ' + me().no + '.</p></div>' + forgets() + (carrying() ? '<section class="card"><h3>Got a paper card?</h3>' + part('paper') + '</section>' : '') + '</div>'; // not after a practice visit at the till in the steps
  setBar(d, part('goon', d.busy ? 1 : ''));
  $('.body', d).scrollTop = 0; $('#in').focus({ preventScroll: true });
}
PART.goon = function (busy) { return '<button type="button" class="btn wide" data-act="shut">' + (busy ? 'Carry on' : STAMPS.count(state.card) ? 'That’s my card' : 'Start with an empty card') + '</button>'; };
function setBar(d, html) { var b = $('.paybar', d); if (!b) { d.insertAdjacentHTML('beforeend', '<div class="paybar"></div>'); b = $('.paybar', d); } b.innerHTML = html; }

/* ---------- the walkthrough: one idea a screen, dots for how far you are, and the main button where your thumb is ---------- */
ACT.tour = function () {
  var d = open('full tour', 'How it works', '<div class="htop"><h2>How it works</h2>' + xbtn() + '</div><div class="body"></div>');
  d.tour = { list: TOURSHOW, at: 0 }; tourAt(d, 0);
};
function tourDots(at, of) {
  var skip = of === TOURSET.length && at > 0 && at < of - 1;
  return '<div class="tdots"><p class="vh">Step ' + (at + 1) + ' of ' + of + '</p>' + Array.from({ length: of }, function (x, i) { return '<i aria-hidden="true"' + (i === at ? ' class="on"' : i < at ? ' class="done"' : '') + '></i>'; }).join('') +
    (skip ? '<button type="button" class="link" data-act="tourskip">Skip to my card</button>' : '') + '</div>';
}
var TSTEP = {
  stamp: ['Getting a stamp', function () {
    return '<img class="tpic" src="img/l/croissant-plate.webp" alt=""><p class="big" tabindex="-1">Spend £5, get a stamp</p>' + tourList([
      ['£5 or more in one go', 'Spread over as many things as you like.'],
      ['In the shop, or with an order', 'Ordered ahead? It counts when you collect an order of £5 or more.'],
      ['One stamp a day', 'However much you spend.']]);
  }],
  scan: ['At the till', function () {
    return '<p class="big" tabindex="-1">Show your card when you pay</p>' + part('tcode') + tourList([
      ['Tap Card', 'It’s the round button in the middle, at the bottom of every page.'],
      ['We scan the square code', 'If it won’t scan, we type in the number instead.'],
      ['Your stamp goes on', 'You’ll see it land on your card.']]) +
      '<p class="s13 soft lead">A photo of your code is no use to anyone else, because the last three figures keep changing. Your phone works them out by itself, so it needs no signal.</p>' +
      (me() ? '<button type="button" class="btn soft wide" data-act="till">Try it with my card</button>' : '');
  }],
  treats: ['Your free treats', function () {
    return '<p class="big" tabindex="-1">Every 5th visit, a treat on us</p><div class="tbig">' + [[5, 'A croissant or a tote bag'], [10, 'A loaf'], [15, 'A pastry']].map(function (x) {
      return '<div><span class="st free">' + spin(x[0]) + '</span><b>' + x[0] + 'th visit</b><span class="s13 soft">' + x[1] + '</span></div>'; }).join('') + '</div>' +
      (calm() ? '' : '<p class="s13 soft lead" style="text-align:center;margin-top:0">The pictures turn to show some of what you can pick.</p>') + tourList([
      ['Take it, or save it', 'Have it that day with your £5+ shop, or save it for later.'],
      ['One free item a visit', 'It doesn’t count towards the £5.']]);
  }]
};
function tourList(l) { return '<section class="card"><ol class="steps">' + l.map(function (x, i) { return '<li><span class="no">' + (i + 1) + '</span><span><b>' + x[0] + '</b><span class="soft" style="display:block">' + x[1] + '</span></span></li>'; }).join('') + '</ol></section>'; }
PART.tcode = function () {
  var no = me() ? me().no : '4821 07', at = Date.now(), end = tillEnd(no, at), left = HALF - at % HALF;
  return '<div class="tcode"><svg class="qr" viewBox="0 0 ' + QR.n + ' ' + QR.n + '" role="img" aria-label="' + (me() ? 'Your code for the till' : 'A sample code') + '"><path fill="#1d1f1a" d="' + QR.path(no + end) + '"/></svg><div><p class="num">' + no + ' <b>' + end + '</b></p><span class="drain" aria-hidden="true"><i style="--from:' + (left / HALF).toFixed(3) + ';animation-duration:' + left + 'ms"></i></span><p class="s13 soft">' + (me() ? 'Your code.' : 'A sample.') + ' The last three figures change every 30 seconds.</p></div></div>';
};
function tourAt(d, i) {
  var t = d.tour, k = t.list[i], last = i === t.list.length - 1, first = t.list === TOURSET ? 1 : 0; t.at = i;
  if (k === 'ready') return cardReady(d);
  $('.htop h2', d).textContent = TSTEP[k][0];
  $('.body', d).innerHTML = tourDots(i, t.list.length) + '<div class="tstep">' + TSTEP[k][1]() + '</div>';
  setBar(d, '<div class="row tbar">' + (i > first ? '<button type="button" class="btn soft" data-act="tourback">Back</button>' : '') +
    (last && !me() ? '<button type="button" class="btn grow" data-act="tourset">Set up my card</button>' : '<button type="button" class="btn grow" data-act="tournext">' + (last ? 'Done' : 'Next') + '</button>') + '</div>');
  $('.body', d).scrollTop = 0; focusOn($('.big', d));
  if (k === 'scan') freshCode();
}
function tourOf(b) { var d = b && b.closest && b.closest('dialog'); return d && d.tour ? d : null; }
ACT.tournext = function (b) { var d = tourOf(b); if (!d) return; if (d.tour.at >= d.tour.list.length - 1) return shut(d); tourAt(d, d.tour.at + 1); };
ACT.tourback = function (b) { var d = tourOf(b); if (d && d.tour.at > 0) tourAt(d, d.tour.at - 1); };
ACT.tourskip = function (b) { var d = tourOf(b); if (d) tourAt(d, d.tour.list.length - 1); };
ACT.tourset = function (b) { var d = tourOf(b); shut(d, function () { ACT.setup({ dataset: { v: 'told' } }); }); };
VIEWS.missing = function () { return '<div class="page">' + backLink() + '<section class="card"><h1 tabindex="-1" style="font-size:26px">We can’t find that page</h1><p class="soft" style="margin:8px 0 16px">It may have moved.</p><a class="btn wide" href="#home">Go to the start</a></section></div>'; };
