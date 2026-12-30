'use strict';
/* Words that are ours to change: clips, recipe, journal, offers, gifts.
   Everything about allergens, flour, terms and privacy lives in wording.js, copied from ottolive.co.uk.
   Every offer here is a SAMPLE. The day-old prices are the real ones in Square. */
window.TEXT = {
  clips: [
    { k: 'laminating', t: 'Folded by hand', x: 'Croissant dough, filled and folded one at a time, then set down for the tray.' },
    { k: 'glazing', t: 'A brush of glaze', x: 'It goes on by hand. That is where the shine comes from.' },
    { k: 'croissants', t: 'Croissants', x: 'Made with The Estate cultured butter. Crisp outside, honeycomb inside.', b: 'croissant' },
    { k: 'kouign-amann-glaze', t: 'Kouign-Amann', x: 'Breton butter cake: caramelised, flaky and sticky at the edges.', b: 'kouign' },
    { k: 'sourdough', t: 'The dark edge', x: 'The cut on top lets a loaf open up in the oven. The edge that lifts and darkens is the best bit.', b: 'house' }
  ],
  recipe: {
    id: 'pudding', month: 'January', t: 'Pain au raisin bread and butter pudding',
    lead: 'Made with yesterday’s pastries, so nothing goes to waste.',
    pic: 'painraisin', serves: [6, 12, 24], base: 24, time: 'About 2 hours, mostly waiting',
    ing: [
      { n: 'day-old pains aux raisins', g: 1800, c: 18, w: 'pastry', ws: 'pastries' },
      { n: 'whole milk', g: 900 }, { n: 'double cream', g: 900 },
      { n: 'eggs', g: 450, c: 9, w: '', ws: '' },
      { n: 'egg yolks', g: 72, c: 4, w: '', ws: '' },
      { n: 'caster sugar', g: 180 }, { n: 'vanilla extract', g: 12, tsp: 5 }, { n: 'salt', g: 2 },
      { n: 'butter, for the dish', g: 30 }, { n: 'demerara sugar', g: 40 }, { n: 'apricot jam, warmed, to glaze', g: 100 }
    ],
    st: [
      { x: 'Keep the pastries in the fridge overnight, as they have custard in. Butter the dish. Cut the pastries in half across, and lay them in rows, swirl side up, overlapping.' },
      { x: 'Whisk the eggs, yolks, caster sugar, vanilla and salt. Warm the milk and cream until hand-hot, then whisk them in.' },
      { x: 'Pour it over the pastries and press them down. Leave to soak for 30 minutes, or overnight in the fridge.', m: 30, l: 'soaking' },
      { x: 'Scatter over the demerara. Stand the dish in a deeper tray of hot water and bake at 150°C fan. Our full tray takes 55 to 65 minutes. A smaller dish takes less, so look early.', m: 30, l: 'first look' },
      { x: 'It is done when it only wobbles slightly in the middle and a probe reads 75°C or more.' },
      { x: 'Brush with the warm apricot jam while it is hot.' }
    ],
    keep: 'Chill what is left within 90 minutes and eat it within 48 hours, or freeze it in portions for up to a month. Eat it cold, or reheat it once until it is 75°C all through.',
    alg: 'wheat (gluten), milk, eggs, sulphites (in the raisins)',
    note: 'Scaled down from our full tray. We will bake it at home size before this goes out for real.'
  },
  /* dates are samples, apart from 13 December, the day the flour law changed */
  posts: [
    { id: 'making', t: 'How the pastries are made', s: 'Folded by hand, baked before sunrise. Four short clips from the bakery.', pic: 'c-glazing', at: '50% 70%', d: '2026-12-29', min: 2, draft: 1 },
    { id: 'luna', t: 'How the Luna Bun was born', s: 'Olive, her three favourites and a cat.', pic: 'luna', d: '2026-12-30', min: 1, draft: 1 },
    { id: 'fresh', t: 'Keep your loaf fresh, and freeze it', s: 'Where to keep it, how to bring it back, and what to do on day three.', pic: 'walnut-cut', d: '2026-12-22', min: 2, draft: 1 },
    { id: 'starter', t: 'Grow a sourdough starter in a week', s: 'Flour, water and a jar. A few minutes a day.', pic: 'baguette-cut', d: '2026-12-15', min: 3, draft: 1 },
    { id: 'flour', t: 'What is in our flour, and why', s: 'Folic acid, and the four other things the law adds.', pic: 'brown', d: '2026-12-13', min: 1 },
    { id: 'before8', t: 'Before the doors open', s: 'The four stages every loaf goes through.', pic: 'c-sourdough', at: '30% 65%', d: '2026-12-08', min: 2 }
  ],
  luna: ['Olive created the Luna Bun. She has three favourites from the bakery: the Cinnamon Bun, the Chelsea Bun and the ButterCup.', 'She put all three together in one bun. That’s how the Luna Bun was born.', 'It is named after a cat.'],
  /* [clip, heading, words]: every line is already on the website or in the clips above */
  making: [
    ['laminating', 'Folded by hand', 'Croissant dough is folded with butter, layer on layer. Filled and folded one at a time, then set down for the tray.'],
    ['croissants', 'Baked before sunrise', 'Into the oven before sunrise, onto the counter when the doors open.'],
    ['glazing', 'A brush of glaze', 'It goes on by hand. That is where the shine comes from.'],
    ['kouign-amann-glaze', 'Sticky at the edges', 'The Kouign-Amann: caramelised, flaky and sticky at the edges.']
  ],
  fresh: [
    ['The first two days', 'Keep it at room temperature, cut side down on a board or in its paper bag. Not in the fridge: bread goes stale faster in there.'],
    ['To freeze it', 'Slice it first, on the day you buy it. Put it in a bag, push the air out and freeze it. Toast the slices straight from frozen. Best within three months.'],
    ['To bring a loaf back', 'Wet the crust with a little water and give it 8 to 10 minutes in a hot oven, about 200°C. Eat it that day. A baguette needs about 5 minutes.'],
    ['Croissants and pastries', 'About 5 minutes at 160°C fan. The microwave makes them soft. Anything with custard, cream or cheese goes in the fridge.'],
    ['Day three', 'Toast, croutons or breadcrumbs. Our labels say to finish an opened loaf within three days, so freeze what you will not get through.']
  ],
  starter: {
    need: ['A clean 500ml jar', 'Wholemeal or rye flour', 'Tap water'],
    days: [
      ['Day 1', 'Mix 50g flour with 50g water. Cover it loosely and leave it somewhere around 22 to 25°C.'],
      ['Days 2 and 3', 'Stir it once a day. That is all.'],
      ['From day 4', 'Throw away half, then add 50g flour and 50g water. Do this every day.'],
      ['Around day 7', 'It is ready when it doubles in size within 4 to 8 hours of being fed.']
    ],
    tips: ['Smells like nail varnish? It is hungry. Feed it.', 'Once it is lively, keep it in the fridge and feed it once a week.']
  },
  news: [
    { id: 'nyd', t: 'Closed on New Year’s Day', x: 'We are shut on Friday 1 January. Open again on Saturday 2 January, 8am to 3pm.', pic: 'p-croissants', until: '2027-01-01' },
    { id: 'vegan', t: 'Vegan buns should be back on Friday 8 January', x: 'We are waiting for our vegan butter. Tap the bell and we will tell you the morning they are back.', pic: 'vegancinnamon', ks: ['vegancinnamon', 'veganpecan'], until: '2027-01-07' },
    { id: 'cakes', t: 'Celebration cakes, to order', x: 'We are planning to start making them in the new year. Tap the bell and we will tell you when we start.', pic: 'p-almond-tarts', ask: 1, until: '2027-03-31' }
  ],
  next: 'Why a sourdough loaf turns out dense, and how to tell when dough is ready to bake.',
  /* SAMPLE offers */
  offers: { dayold: [{ k: 'seeded', p: 250, n: 3 }, { k: 'house', p: 250, n: 4 }, { k: 'baguette', p: 190, n: 2 }] },
  gift: { amounts: [1000, 2000, 3000, 5000], min: 500, max: 75000, letters: 70, pics: [['p-cinnamon-swirls', 'Buns'], ['p-croissants', 'Croissants'], ['p-almond-tarts', 'Bakewell tarts'], ['house', 'A loaf']] },
  /* something to know before you order one */
  say: { luna: 'Olive created it from her three favourites: the Cinnamon Bun, the Chelsea Bun and the ButterCup. That’s how the Luna Bun was born.', ciabatta: 'Plain, sesame or poppy seed. Tell us which in the note. If you leave it blank, they may have sesame on.' },
  /* how to keep each kind, shown on every bake. Draft, for the bakers to check. */
  keep: {
    bread: 'Room temperature, cut side down or in its paper bag, never in the fridge. Freeze it sliced on the day you buy it, and toast from frozen.',
    pastry: 'Best on the day. To bring one back, about 5 minutes at 160°C fan. The microwave makes them soft.',
    buns: 'Best on the day. Tomorrow, warm it for about 5 minutes at 160°C fan.',
    vegan: 'Best on the day. Tomorrow, warm it for about 5 minutes at 160°C fan.',
    savoury: 'Best on the day. If you are saving it for later, keep it in the fridge and heat it until it is hot all the way through.',
    filled: 'Best on the day. It has a custard filling, so keep it in the fridge if you are saving it for later.',
    tin: 'Keep it in a tin or a sealed box, out of the fridge.',
    cold: 'Keep it in the fridge until you eat it.'
  },
  keepFor: { painraisin: 'filled', rpwsuisse: 'filled', chocsuisse: 'filled', crtart: 'filled', bakewell: 'tin', brownie: 'tin', blondie: 'tin', cookiechoc: 'tin', basque: 'cold', custard: 'cold' },
  warm: ['pastry', 'buns', 'vegan']
};
