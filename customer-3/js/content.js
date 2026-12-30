/* Everything people read in the app. Posts, recipes and offers are samples for the bakery to check before anything goes live.
   WORDING is the bakery's approved allergen and flour text, word for word: do not edit it here. */
var WORDING = {
  mayContainWholeBakery: 'Everything is baked in one small bakery that handles gluten, milk, eggs, soya, sesame, tree nuts and peanuts, so any bake may contain traces of these.',
  noBakeContains: 'No bake contains celery, crustaceans, molluscs or lupin.',
  askUs: 'Allergies? Please ask us before you buy.',
  ifNotListed: 'If a bake says “Please ask us”, or you can’t see it here, ask the team before you buy.',
  veganButter: 'Our vegan butter may contain nuts.',
  recipesChange: 'Recipes can change, so please check with the team if in doubt.',
  seriousAllergy: 'If you have a serious allergy, please tell us in the note when you order, or ask in the shop before you buy, and we will tell you what is safest.',
  /* the shop's own allergen sign, 30 November 2026 */
  signUsed: 'These allergens are used in our kitchen every day:',
  signList: [['Cereals containing gluten', 'Wheat, rye, barley and oats'], ['Milk', 'Butter, cream, cheese'], ['Eggs', 'Doughs, glazes, custards'], ['Tree nuts', 'Almond, hazelnut, pecan, pistachio, walnut'], ['Peanuts', 'Some tarts and specials'], ['Soya', 'Chocolate and some fillings'], ['Sesame', 'Seeded breads and buns'], ['Sulphites', 'Dried fruit and some savoury fillings'], ['Mustard and fish', 'Savoury fillings, such as rarebit']],
  signTrace: 'Traces are possible in every product. We share one kitchen, so we can’t promise any bake is free from the allergens above, even when they aren’t in the recipe.',
  folicTitle: 'Folic acid in our flour',
  folicParagraphs: [
    'UK law requires millers to add folic acid to white and brown wheat flour. This applies even to organic flour, which is all we use, so it is in the flour we bake with. The amount is tiny: 250 micrograms per 100 g, which is 0.00025%. That is about 62.5 mg in a whole 25 kg sack of flour, less than a pinch of salt.',
    'This isn’t new for flour. Since the 1940s and 1950s, UK white and brown flour has had four nutrients added by law: calcium, iron, thiamin (vitamin B1) and niacin (vitamin B3). Folic acid is the fifth. The government expects it to prevent around 200 cases of spina bifida and other neural tube defects every year.',
    'Wholemeal flour and rye flour are not affected, and our stoneground white flour comes from a small mill, which the rules also leave unfortified. So three of our loaves are currently made without fortified flour: the Vollkornbrot (100% rye), the Brown Sourdough and the Walnut Sourdough.'
  ],
  folicLinks: [
    { label: 'gov.uk bread and flour rules', url: 'https://www.gov.uk/guidance/bread-and-flour-labelling-and-composition' },
    { label: 'gov.uk folic acid announcement', url: 'https://www.gov.uk/government/news/birth-defects-prevented-by-fortifying-flour-with-folic-acid' },
    { label: 'Food Standards Agency', url: 'https://www.gov.uk/government/publications/folic-acid' }
  ]
};
/* The approved line leaves out three allergens that the shop's own sign says are used in the kitchen every day, so they are named straight after it, with the sign's own first sentence. */
var TRACE = WORDING.mayContainWholeBakery + ' Mustard, fish and sulphites are used in our kitchen too. ' + WORDING.signTrace.split('. ')[0] + '.';
var TRACE_SHORT = WORDING.signTrace.split('. ')[0] + '.', TRACE_LONG = TRACE.slice(0, -TRACE_SHORT.length - 1); // the same words in two halves, for the line that opens
var LISTED = 'The bakes in this app and their allergens are listed under Allergens, at the top of every page. If you can’t see one, ask us.';

var KINDS = { behind: 'Behind the scenes', testing: 'What we’re testing', help: 'Baking help', news: 'News' };

/* A body is a list of [kind, words]: p a paragraph, h a heading, list a list, bakes a list with photos that open the bake, tip a boxed line, al the allergens box. {words}(page) makes a link. */
var POSTS = [
  { id: 'luna', kind: 'behind', date: '2026-12-29', photo: 'luna', bake: 'luna', title: 'Olive’s bun, named after a cat', teaser: 'Olive created it, by putting her three favourite bakes into one bun.', body: [
    ['p', 'Olive created the Luna Bun.'],
    ['p', 'Her three favourite things from the bakery are the Cinnamon Bun, the Chelsea Bun and the ButterCup. She combined all three, and that’s how the Luna Bun was born.'],
    ['h', 'Olive’s three favourites'],
    ['bakes', [['cinnamon', 'Laminated dough rolled with cinnamon and vanilla sugar.'], ['chelsea', 'Currants, lemon zest and mixed spice, glazed and sticky.'], ['buttercup', 'Laminated dough baked in a tin until caramelised.']]],
    ['h', 'And the cat'],
    ['p', 'The Luna Bun is named after Luna, our ragdoll cat. Her picture is at the bottom of this page.'],
    ['h', 'What’s in a Luna Bun'],
    ['p', 'It starts with brioche dough. The filling is butter, brown sugar, vanilla and cinnamon. It’s glazed, with pearl sugar on top.'],
    ['al', 'The Luna Bun contains wheat (gluten), milk and eggs.'],
    ['h', 'If you’d like to try one'],
    ['p', 'It’s on the counter with the other buns. You can {pre-order it}(order) too, for collection Tuesday to Saturday.'],
    ['h', 'And this is Luna']] },
  { id: 'january', kind: 'testing', date: '2026-12-22', photo: 'croissant', title: 'Two things we want to try in January', teaser: 'A slower croissant or a pudding made from yesterday’s pastries. You can pick which goes first.', poll: 'january', body: [
    ['p', 'We’ve got two ideas on the list for January. We’d like to do one at a time and do it properly, so you can pick which goes first.'],
    ['h', 'A slower croissant'],
    ['p', 'Our croissants already take three days. This one would have a longer, colder prove, with sourdough culture doing more of the work and less yeast.'],
    ['p', 'A long, cold prove builds flavour, so we think it’s worth a go. It’s only on paper so far and it may take a few tries.'],
    ['h', 'Pain au raisin bread and butter pudding'],
    ['p', 'Day-old pains aux raisins, soaked in custard and baked with demerara on top and an apricot glaze.'],
    ['p', 'The recipe is written for one test tray. We’ve worked out {a home version}(recipe-pudding) too, which still needs testing.'],
    ['p', 'Neither of them is for sale yet.'],
    ['p', 'Celebration cakes are a separate job. We’re planning to start taking orders for those in the new year. For cake enquiries, email hello@ottolive.co.uk.']] },
  { id: 'flour', kind: 'news', date: '2026-12-15', photo: 'countrywhite', title: 'Folic acid in our flour', teaser: 'UK law requires millers to add folic acid to white and brown wheat flour.', body: [
    ['p', WORDING.folicParagraphs[0]], ['p', WORDING.folicParagraphs[1]], ['p', WORDING.folicParagraphs[2]],
    ['p', LISTED]] },
  { id: 'week', kind: 'news', date: '2026-12-08', photo: 'custard', title: 'When to come for what', teaser: 'What the shop does on each day of the week, and how pre-orders work.', body: [
    ['p', 'This is how a normal week runs.'],
    ['list', ['Monday: the shop is closed. We’re in making dough for Tuesday.', 'Tuesday to Thursday: open 8am to 3pm, with the usual bread, buns and pastries.', 'Friday: open 8am to 3pm. Basque cheesecake is on the counter.', 'Saturday: open 8am to 3pm. Basque cheesecake again, and the only day for egg custard slice.', 'Sunday: open 9am to 1pm, for pastries and focaccia. No pre-orders on a Sunday.']],
    ['h', 'If you pre-order'],
    ['p', 'Order by 11:55pm and collect the next day, Tuesday to Saturday. It’ll be bagged and waiting for you.'],
    ['p', 'We check the stock when you pay. If something has run out we’ll tell you before you’re charged, or refund that item.'],
    ['p', 'Croissants can sell out, so {order ahead}(order) or come early.'],
    ['tip', 'We’re card and contactless only, which keeps the queue moving.']] },
  { id: 'loaves', kind: 'help', date: '2026-12-01', photo: 'seeded', clip: 'sourdough', title: 'Which loaf is which', teaser: 'The loaves on our counter, one plain line each, so you can choose before you get to the till.', body: [
    ['p', 'Here’s what makes each one different. Tap one for its price, ingredients and allergens.'],
    ['h', 'Sourdough'],
    ['p', 'These are raised with our own live cultures and get a long, cold prove.'],
    ['bakes', [['house', '500g. White, wholemeal and rye flour, with our wheat and rye cultures.'], ['brown', '500g. Wheat, wholemeal and rye.'], ['seeded', '500g. Lightly toasted sesame, linseed, pumpkin and sunflower seeds.'], ['multigrain', '500g. Malted wheat flakes and oats.'], ['walnut', '450g. Wheat, wholemeal and rye, with toasted walnuts.'], ['vollkorn', '700g. 100% rye, baked in a tin, with sunflower seeds. Dense and moist, with a deep flavour.']]],
    ['h', 'Made with yeast'],
    ['bakes', [['rustica', 'Wheat and rye.'], ['countrywhite', 'A soft buttermilk tin loaf, for sandwiches and toast. It comes in two sizes.', 'Country White'], ['baguette', 'Crisp crust, open crumb.'], ['focaccia', 'Olive oil, rosemary and sea salt.']]],
    ['p', 'House, Seeded and Multigrain also come ready sliced, in 400g packs.'],
    ['p', 'All of these contain gluten, and that includes the 100% rye. ' + LISTED],
    ['tip', 'If you have an allergy, please ask us before you buy.']] },
  { id: 'starter', kind: 'help', date: '2026-11-24', photo: 'house', title: 'What your sourdough starter is telling you', teaser: 'What the smells, the bubbles and the quiet days mean, and what to do about each one.', body: [
    ['p', 'A starter is just flour and water left somewhere warm until wild yeast and bacteria move in. It takes about a week. For some of that week it looks like nothing is going on.'],
    ['h', 'It’s just sitting there'],
    ['p', 'On days two and three that’s normal. Stir it once a day and wait.'],
    ['h', 'It’s slow to get going'],
    ['p', 'Check where you keep it. It wants to be warm, about 22 to 25°C. Wholemeal or rye flour also wakes up faster than white.'],
    ['h', 'It’s bubbling and smells sweet and yeasty'],
    ['p', 'That means it’s working. From day four, throw away half once a day, then add 50g flour and 50g water.'],
    ['h', 'It smells like nail varnish'],
    ['p', 'It’s hungry. Feed it a little more often and it settles down.'],
    ['h', 'It has mould, or pink or orange streaks'],
    ['p', 'Throw it away, wash the jar and start again.'],
    ['h', 'It doubles after a feed'],
    ['p', 'When it doubles within about 4 to 8 hours, it’s ready to bake with. That’s around day seven.'],
    ['h', 'You’re not baking this week'],
    ['p', 'Keep it in the fridge and feed it once a week. The night before you bake, take it out and feed it.'],
    ['tip', 'Here is {the day by day version}(recipe-sourdough-starter).']] },
  { id: 'yesterday', kind: 'behind', date: '2026-11-17', photo: 'almondcrois', title: 'Where yesterday’s bread goes', teaser: 'Why we sometimes have day-old bread, and where our almond croissants start.', body: [
    ['p', 'Our dough is made the day before it’s baked. So we have to decide today how much bread we’ll need tomorrow.'],
    ['p', 'Some days we get it right. Some days there are loaves left when we shut.'],
    ['h', 'The bread'],
    ['p', 'Loaves we have left can go on sale the next day as day-old bread. It’s £2.50, and a day-old baguette is £1.90.'],
    ['p', 'Some days there isn’t any. When there is, you’ll find it under {Offers}(offers).'],
    ['h', 'The croissants'],
    ['p', 'Our almond croissants are made from croissants we baked earlier in the week. They get vanilla syrup, almond cream and flaked almonds, then go back in the oven.'],
    ['p', 'So every almond croissant on our counter started out as a plain one.'],
    ['h', 'The pains aux raisins'],
    ['p', 'We’re working on a bread and butter pudding that uses day-old ones. It isn’t on the counter yet. We’ve written {a home version}(recipe-pudding) too.'],
    ['tip', 'You can’t buy day-old bread online. It’s only sold in the shop.']] },
  { id: 'croissant', kind: 'behind', date: '2026-11-10', photo: 'croissant', bake: 'croissant', clip: 'croissants', title: 'A croissant takes us three days', teaser: 'What happens to a croissant on Wednesday and Thursday before you eat it on Friday.', body: [
    ['p', 'If you buy a croissant from us on a Friday, we started it on the Wednesday.'],
    ['h', 'Day one: mix'],
    ['p', 'We mix the dough, then it goes in the cold and rests overnight.'],
    ['h', 'Day two: fold and shape'],
    ['p', 'The rest of the butter goes in as a flat sheet. We wrap the dough round it, roll it out and fold it up. Then we roll it and fold it again. Each fold makes more layers.'],
    ['p', 'After that we cut it and shape the croissants by hand.'],
    ['p', 'They go in the prover overnight. It starts cold and warms up slowly, because a long, cold prove builds flavour.'],
    ['h', 'Day three: bake'],
    ['p', 'They go in the oven early and onto the counter when the doors open.'],
    ['p', 'We bake them fresh every day we’re open. Some go on to become {almond croissants}(post-yesterday).'],
    ['al', 'The finished croissant contains wheat (gluten), milk and eggs.'],
    ['tip', 'Croissants can sell out. {Order by 11:55pm}(order) and we’ll keep yours back for the next day, Tuesday to Saturday.']] }
];

/* by: the amount for 3, 6 and 12 people. one and many: the word for one of them and for more. uses: which ingredients a step needs, for Cook along. */
var RECIPES = [
  { id: 'pudding', month: 'January', title: 'Pain au raisin bread and butter pudding', photo: 'painraisin', level: 'Easy', prep: 15, soak: 30, cook: '40 to 50', time: '',
    teaser: 'Yesterday’s pastries, soaked in custard and baked under a demerara crust.',
    intro: 'A pudding for yesterday’s pastries. The raisins and the custard are already in there, so there’s less for you to add. This is the home size of a tray recipe we’re trying out.',
    allergens: ['Wheat (gluten)', 'Milk', 'Eggs', 'Sulphites'], has: ['wheat', 'milk', 'eggs', 'sulphites'], hide: ['gluten', 'milk', 'eggs', 'sulphites'], allergenNote: 'Worked out from our own pain au raisin and the ingredients below. If you use other pastries, check their allergens, and check the label on your jam.',
    sizes: [3, 6, 12], dish: { 3: 'a 900g (2lb) loaf tin', 6: 'a 20cm square dish, about 5cm deep', 12: 'a 35 x 25cm roasting dish, about 5cm deep' },
    ingredients: [
      { item: 'day-old pains aux raisins', unit: 'g', by: { 3: 225, 6: 450, 12: 900 }, notes: { 3: 'about 2 or 3 pastries', 6: 'about 4 or 5 pastries', 12: 'about 8 to 10 pastries' } },
      { item: 'whole milk', unit: 'ml', by: { 3: 115, 6: 225, 12: 450 } },
      { item: 'double cream', unit: 'ml', by: { 3: 115, 6: 225, 12: 450 } },
      { item: 'eggs', one: 'egg', unit: '', note: 'large', by: { 3: 1, 6: 2, 12: 4 } },
      { item: 'egg yolk', many: 'egg yolks', unit: '', note: 'as well as the whole eggs', by: { 3: 1, 6: 1, 12: 2 } },
      { item: 'caster sugar', unit: 'g', by: { 3: 25, 6: 45, 12: 90 } },
      { item: 'vanilla extract', unit: 'tsp', by: { 3: 0.5, 6: 1, 12: 2 } },
      { item: 'of salt', unit: 'pinch', by: { 3: 1, 6: 1, 12: 2 } },
      { item: 'butter', unit: 'g', note: 'for the dish', by: { 3: 5, 6: 10, 12: 15 } },
      { item: 'demerara sugar', unit: 'tbsp', note: 'for the top', by: { 3: 0.5, 6: 1, 12: 2 } },
      { item: 'apricot jam', unit: 'g', by: { 3: 15, 6: 25, 12: 50 }, notes: { 3: 'to brush over at the end', 6: 'about 1 heaped tablespoon, to brush over at the end', 12: 'about 2 heaped tablespoons, to brush over at the end' } }],
    steps: [
      { t: 'Butter the dish. Slice each pastry in half across and lay the pieces in rows, swirl side up, slightly overlapping.', uses: [8, 0] },
      { t: 'Put all the egg and yolk in a big bowl with the caster sugar, vanilla and salt, and whisk.', uses: [3, 4, 5, 6, 7] },
      { t: 'Warm the milk and cream in a pan until hand hot, then whisk them into the egg.', uses: [1, 2] },
      { t: 'Pour the custard over evenly. Press the pastries down so they all get wet, then leave them to soak.', min: 30, timer: 'Your soaking time' },
      { t: 'While they soak, heat the oven to 150°C fan, 170°C without a fan, gas mark 3.' },
      { t: 'Sprinkle the demerara over the top. Stand the dish in a deep roasting tin and pour hot water into the tin, about halfway up the dish.', uses: [9] },
      { t: 'Bake it, and check when the timer goes. Then check every 5 minutes. It’s done when it only wobbles slightly in the middle. If you have a food probe, the middle should read 75°C or more.', by: { 3: 40, 6: 45, 12: 50 }, timer: 'Your baking time' },
      { t: 'Lift the dish out of the hot water. Warm the jam with a teaspoon of hot water and brush it over.', uses: [10] },
      { t: 'Serve it hot all the way through.' }],
    tips: ['Making it the day before? Once the custard is in, let it cool, cover it and get it in the fridge within 90 minutes. It can soak there overnight. It’ll go in the oven cold, so it may need a bit longer.', 'Wrap the pastries and keep them in the fridge until you use them, because they have custard in them.', 'The raisins in ours are soaked in rum, so there may be a little alcohol in this.', 'Cool any leftovers within 90 minutes and put them in the fridge. Eat them within 2 days. Reheat once only, until steaming hot all the way through.'] },
  { id: 'sourdough-starter', month: 'Any month', title: 'Start a sourdough starter in a week', photo: 'vollkorn', level: 'Easy', prep: 2, soak: 0, cook: 0, time: '2 minutes a day for 5 to 7 days',
    teaser: 'Flour, water, a jar and about two minutes a day.',
    intro: 'Flour, water, a jar and about two minutes a day. Most of it is waiting.',
    allergens: ['Wheat or rye (gluten), depending on your flour'], has: ['wheat', 'rye'], hide: ['gluten'], allergenNote: '',
    ingredients: [
      { item: 'wholemeal or rye flour', unit: 'g', amount: 250, note: '50g on day 1, then 50g a day from day 4 to day 7' },
      { item: 'tap water', unit: 'g', amount: 250, note: 'the same amount as the flour each time' },
      { item: 'clean jar', unit: '', amount: 1, note: 'about 500ml' }],
    steps: [
      { day: 'Day 1', t: 'Mix 50g flour with 50g water in the jar. Cover it loosely and leave it somewhere warm, about 22 to 25°C.' },
      { day: 'Day 2', t: 'Stir it once. Not much happens. That’s normal.' },
      { day: 'Day 3', t: 'Stir it again. It may still look like nothing is going on.' },
      { day: 'Day 4', t: 'Throw away half, then add 50g flour and 50g water and mix.' },
      { day: 'Days 5 and 6', t: 'Do the same as day 4, once a day. Bubbles and a sweet, yeasty smell mean it’s working.' },
      { day: 'Day 7 or so', t: 'Feed it again and watch it. When it doubles within about 4 to 8 hours of a feed, it’s ready to bake with.' }],
    tips: ['If you see mould, or pink or orange streaks, throw it away and start again.', 'Wholemeal and rye flour wake up faster than white.', 'If your tap water is heavily chlorinated, leave it out for an hour first.', 'If it smells like nail varnish it’s hungry. Feed it a little more often and it settles down.', 'Once it’s going, bake weekly and keep it in the fridge between bakes, fed once a week. The night before you bake, take it out and feed it.'] }
];

/* Real clips from the bakery. They have no sound and show no faces. */
var STORIES = [
  { clip: 'croissants', name: 'Croissants', text: 'A tray of baked croissants. Look closely and you can see the layers.', post: 'croissant', go: 'Read: three days to make one' },
  { clip: 'folding', name: 'Folding', text: 'Folding raw pastry round its filling, by hand, one at a time.' },
  { clip: 'glazing', name: 'Glazing', text: 'Glaze going on with a brush, over a tray of baked, filled pastries.' },
  { clip: 'sourdough', name: 'Sourdough', text: 'Baked sourdough, with a blistered crust and a dark ridge along the top.', post: 'loaves', go: 'Read: which loaf is which' },
  { clip: 'kouign', name: 'Kouign-amann', text: 'Kouign-amann on a plate in the sun. Shiny on top, sugar round the edge.' }
];

/* What the picture at the top of the home page shows at each part of the day. */
var NOW = {
  before: { clip: 'now-baking', alt: 'Baked sourdough loaves on a wooden bench' },
  open: { clip: 'now-open', alt: 'A tray of golden croissants' },
  after: { still: 'kouign-amann', pos: '50% 60%', alt: 'A tray of glazed kouign-amann' },
  shut: { still: 'kouign-amann', pos: '50% 60%', alt: 'A tray of glazed kouign-amann' }
};

var POLLS = { january: { q: 'Which should we work on first?', a: [{ t: 'The slower croissant', photo: 'croissant' }, { t: 'The pain au raisin pudding', photo: 'painraisin' }], after: 'Thanks. It’s a sample vote, so it stays on your phone. You can change your mind.' } };

var ASK = [
  { q: 'Is all your bread sourdough?', a: 'No. The Rustica, baguette, country white, focaccia, ciabatta and brioche buns are made with yeast. House, Brown, Seeded, Multigrain, Walnut and the 100% rye are sourdough.' },
  { q: 'Do you put improvers in your bread?', a: 'No. It starts with flour, sea salt and water, and we give it time.' },
  { q: 'How do you make almond croissants?', a: 'From croissants we baked earlier in the week. They get vanilla syrup, almond cream and flaked almonds, then go back in the oven.' },
  { q: 'Which flour should I start a sourdough starter with?', a: 'Wholemeal or rye. They wake up faster than white. {The recipe}(recipe-sourdough-starter) takes about a week.' },
  { q: 'Why does my starter smell like nail varnish?', a: 'It’s hungry. Feed it a little more often and it settles down.' },
  { q: 'Do you make celebration cakes?', a: 'Not yet. We’re planning to start taking orders in the new year. For cake enquiries, email hello@ottolive.co.uk.' }
];

/* What people want from a bakery app. Every number is from a published survey, with its source. */
var SRC = {
  apadmi: { t: 'Apadmi loyalty report 2026, over 1,000 shoppers in the UK, Poland, Germany and the Netherlands', u: 'https://retailtimes.co.uk/points-pricing-and-personalisation-new-research-highlights-hits-and-misses-for-loyalty-apps/' },
  sumup: { t: 'SumUp survey of 2,000 UK adults, April 2026', u: 'https://www.sumup.com/en-gb/business-guide/loyalty-programme-survey/' },
  fsa: { t: 'Food Standards Agency and Ipsos, 767 adults with a food allergy or intolerance, published October 2025', u: 'https://science.food.gov.uk/article/142308-allergen-information-for-non-prepacked-foods-consumer-experiences-behaviours-and-attitudes' },
  marriages: { t: 'Marriage’s Millers, 1,006 UK artisan bakery shoppers, March 2026', u: 'https://www.bakeryandsnacks.com/Article/2026/12/03/uk-artisan-bakery-trends-why-brits-are-paying-more-for-bread/' },
  story: { t: 'Marriage’s Millers, survey of UK artisan bakery shoppers, 2026', u: 'https://retailtimes.co.uk/new-artisan-bakery-report-reveals-croissant-effect-and-sourdoughs-surge-in-popularity/' },
  amplitude: { t: 'Amplitude survey of 2,000 UK smartphone users, published May 2025', u: 'https://www.amplitude.com/blog/uk-tech-frustration-survey' }
};
var WANTS = [
  { id: 'soon', photo: 'img/t/croissant.webp', want: 'A small treat soon', text: 'Nearly six in ten people would rather have a small treat now than a big one later.', does: 'So the card always points at your next treat.', src: 'sumup', go: 'stamps' },
  { id: 'price', photo: 'img/t/rustica.webp', want: 'A better price', text: 'Exclusive prices are the top reason people give for downloading a shop’s app for the first time.', does: 'So day-old bread has its own spot under Offers, with its price.', src: 'apadmi', go: 'offers' },
  { id: 'before', photo: 'img/m/croissant-plate.webp', want: 'To check before setting out', text: 'Nearly half of shoppers open a loyalty app before they go shopping.', does: 'So today’s hours are at the top of the first page.', src: 'apadmi', go: 'home' },
  { id: 'story', photo: 'clips/folding.webp', want: 'The story behind the bread', text: 'Three in four artisan bakery shoppers say the story behind the bakery is important.', does: 'So the Bakery page has clips and posts.', src: 'story', go: 'bakery' },
  { id: 'new', photo: 'img/m/kouign-amann.webp', want: 'Something new to try', text: 'Seven in ten artisan bakery shoppers are interested in new, seasonal or limited bakes.', does: 'So you can vote on what we test next.', src: 'marriages', go: 'vote' },
  { id: 'allergy', photo: 'img/t/seeded.webp', want: 'Allergens in writing', text: 'More than a third of people with a food allergy or intolerance don’t like asking staff about it. A few more of them don’t mind.', does: 'So every bake in the app shows its allergens, and you don’t need a card to see them.', src: 'fsa', go: 'allergens' },
  { id: 'works', photo: 'img/t/painchoc.webp', want: 'An app that just works', text: 'Most people would take a plain app that works over a good-looking one that glitches.', does: 'So your card is one tap away on every page, and needs no signal once the app is open.', src: 'amplitude', go: 'card' },
  { id: 'peace', photo: 'img/t/luna.webp', want: 'Fewer messages', text: 'Too many messages is the top complaint about loyalty apps.', does: 'So every message is switched off until you switch it on.', src: 'apadmi', go: 'messages' }
];

/* Sample shelf of day-old bread. The prices are the shop's real day-old prices. */
var SHELF = [
  { id: 'd1', bake: 'house', p: 250, left: 4 },
  { id: 'd2', bake: 'seeded', p: 250, left: 2 },
  { id: 'd3', bake: 'baguette', p: 190, left: 3 }
];

var GIFTS = { amounts: [1000, 2000, 3000, 5000], cards: [
  { id: 'croissant-plate', name: 'Pains au chocolat', pos: '50% 46%' }, { id: 'almond-tarts', name: 'Bakewell tarts', pos: '50% 50%' },
  { id: 'cinnamon-swirls', name: 'Pains aux raisins', pos: '50% 62%' }, { id: 'kouign-amann', name: 'Kouign-amann', pos: '50% 66%' }] };

var STAMP_FAQ = [
  { q: 'Does the free item count towards the £5?', a: 'No. You still need a £5 or more spend on top, so two croissants with one free isn’t enough.' },
  { q: 'Can I have more than one free item?', a: 'One free item per visit, always. Each one needs its own £5+ visit, so saved treats can’t be claimed all at once.' },
  { q: 'I’ve got four stamps in a row. Is that a free item?', a: 'Not on its own. The free circle is your 5th, 10th or 15th visit.' },
  { q: 'Do orders earn a stamp?', a: 'Yes. Show your card when you collect an order of £5 or more, and it counts as that day’s stamp.' },
  { q: 'Can I get a stamp later if I forget?', a: 'Stamps are given at the till, when you pay or collect an order, so have your card ready.' },
  { q: 'Why do the last three figures of my number change?', a: 'So a photo of your card is no use to anyone else. Your phone works them out by itself, so it needs no signal once the app is open.' },
  { q: 'Can the team at the counter change the rules?', a: 'No. The rules are the same for everyone. If you have a question after reading this, email hello@ottolive.co.uk.' }
];

/* The page about the test version. It is for the bakery, not for customers. */
var ABOUT = {
  real: ['The 15-stamp card and its rules', 'Every bake, its price, and the days Basque Cheesecake and Egg Custard Slice can be ordered', 'Allergens, ingredients, may contain and flour, word for word', 'Opening hours, collection days, the 11:55pm cut-off and the 30p carrier bag', 'Day-old prices and 4 rolls for £3', 'The photos and clips'],
  sample: ['Sam, and every card number', 'Which day-old loaves there are, how many, and holding one until noon', '5% off for a walk, a run or a ride, with its rules and dates', 'Pressing Start on a walk. This link can’t see where your phone is, so it walks the loop for you, speeded up.', 'The posts, the vote and the recipe, which nobody has baked at home size yet', 'Gift cards and messages'],
  steps: [['Put it on the web', 'On our own address, the same way as the website. People open a link and add it to their home screen, so there’s no app store to wait for.'], ['Sign in with an email', 'We send a link and they tap it. No password to forget.'], ['Scan the card in the shop', 'A stamp button and a scanner go in the shop’s own app. The code on the phone changes every 30 seconds, so a photo of it won’t work twice.'], ['Keep the order page we have', 'Order ahead uses the live order page and pays through Square, so stock and allergens stay in one place.'], ['Try it beside the paper card', 'A few regulars first. Paper cards carry on, and stamps can be brought over.'], ['Then gift cards, then the app stores', 'Gift cards start at the till only. The app stores come later, if people ask for them.']],
  settle: ['Does bringing a paper card over use up that day’s stamp?', 'Is holding a day-old loaf until noon all right with the shop?', 'Is 5% off for a walk worth it? If so, someone walks each loop first, parkrun has to agree to its name being used, and we check the insurance for going as a group.', 'A web app can only follow a walk while it’s open with the screen on. An app from the app store could follow it with the phone in a pocket. Is screen-on good enough to start with?', 'Rustica: light or dark rye, and 550g or 600g?', 'The sign in the shop lists mustard, fish and sulphites as traces. The list in Square doesn’t.', 'Day-old bread has no allergen line of its own in Square.', 'Advice on privacy before we keep what people avoid, or follow anyone’s walk.']
};

/* Walks, runs and rides worth 5% off. The loops in town are measured on OpenStreetMap. The ones further out, and the bike ride, go by the pages they link to.
   What is shown on the card and at the till: did ("For walking the five bridges") and show (what to have ready). */
var MOVES = [
  { id: 'five', name: 'Walk the five bridges', did: 'walking the five bridges', pic: 'five-map', alt: 'Map of the loop from our door. 1 Welsh Bridge, 2 Porthill Bridge, 3 Kingsland Bridge, 4 Greyfriars Bridge, 5 English Bridge.', mi: '2.6', km: '4.2', time: '1 hour', line: 'Cross every one of them, then back through town.', show: 'A photo from each bridge, or the walk on your watch or phone.',
    way: [['Welsh Bridge', 'From our door, go along Barker Street and Bridge Street to the river, and walk over the bridge.'], ['Porthill Bridge', 'Go left along Frankwell, then left down Water Lane, with the river on your left. At the end go left along New Street to Porthill Road, then left over the footbridge into the Quarry.'], ['Kingsland Bridge', 'Go up to the gates by St Chad’s and turn right. The bridge is on your right, a few minutes along. Walkers are asked for 1p.'], ['Greyfriars Bridge', 'Over the bridge, follow the road to the end. Go left along Kingsland Road, then left onto Longden Coleham. The footbridge is on your left.'], ['English Bridge', 'Over the footbridge, go right along St Julian’s Crescent. It takes you up to English Bridge. Walk over and back.'], ['Back to our door', 'Up Wyle Cop and along High Street, and keep straight on until you can turn right into Bellstone. We’re at number 5.']],
    ground: 'Pavements and riverside paths, with no steps that we found on the map. If Greyfriars Bridge is shut for repairs, stay on Longden Coleham and you come out at English Bridge. It still counts.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'park', name: 'Walk round the park and river paths', did: 'a walk round the park and river paths', pic: 'park', map: 'park-map', alt: 'Map of the loop from our door. 1 Porthill Bridge, 2 Kingsland Bridge, 3 Greyfriars Bridge, 4 the town walls.', mi: '1.8', km: '2.8', time: '40 min', line: 'The Quarry, the Severn and the old town walls.', show: 'The walk on your watch or phone, or a photo by the river.',
    way: [['Porthill Bridge', 'From our door, go along Claremont Hill to the Quarry gates by St Chad’s, and follow the path down to the river.'], ['Kingsland Bridge', 'Turn left and keep the river on your right.'], ['Greyfriars Bridge', 'Carry on along the river path.'], ['The town walls', 'Go up St Julian’s Friars, left along Beeches Lane, and follow Town Walls round.'], ['Back to our door', 'At the end of Town Walls, carry straight on along Murivance, then turn right along St John’s Hill. At the end of that, turn left into Bellstone. We’re at number 5.']],
    ground: 'Paved all the way, with no steps that we found on the map.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'dog', name: 'Take the sausage dog round the Quarry', did: 'taking the dog round the Quarry', pic: 'dog', map: 'dog-map', alt: 'Map of the loop from our door. 1 the gates by St Chad’s, 2 Porthill Bridge, 3 where the paths meet.', mi: '0.9', km: '1.5', time: '20 min', line: 'Any other shape of dog counts too.', show: 'A photo of the dog in the Quarry.',
    way: [['The gates by St Chad’s', 'From our door, go along Claremont Hill to the Quarry gates.'], ['Porthill Bridge', 'Follow the path down to the river.'], ['Where the paths meet', 'Turn left, with the river on your right. Go past two paths on your left, to where several paths meet.'], ['Back to our door', 'Take the path that goes straight up the hill to the gates, then back along Claremont Hill.']],
    ground: 'Downhill to the river and uphill back. Use a lead near the road and the water, and bring bags. Go round the Quarry twice if the legs are long enough.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'out', name: 'Try a walk further out', did: 'a walk further out', pic: 'hill', line: 'Six round Shropshire, from Haughmond Hill to the Long Mynd.', show: 'A photo from the walk, or the route on your watch or phone.' },
  { id: '5k', run: 1, name: 'Go for the bakery 5k', did: 'the bakery 5k', pic: '5k-map', alt: 'Map of the loop from our door. 1 Porthill Bridge, 2 Greyfriars Bridge, 3 English Bridge, 4 Castle Walk footbridge, 5 Welsh Bridge.', mi: '3.3', km: '5.3', time: '1 hr 10', line: 'From our door, round the river and back. Run it or walk it.', show: 'The run or walk on your watch or phone.',
    way: [['Porthill Bridge', 'From our door, go along St John’s Hill, into the Quarry and down to the river.'], ['Greyfriars Bridge', 'Turn left and keep the river on your right, past Kingsland Bridge.'], ['English Bridge', 'Carry on along the river.'], ['Castle Walk footbridge', 'Go under the railway and on to the footbridge. Don’t cross it.'], ['Welsh Bridge', 'Go back about 150 metres and take the path on your right up to Victoria Street. Go left along it, right on The Dana, then straight on down Howard Street. Go left on Castle Foregate, then right along Chester Street to Smithfield Road.'], ['Back to our door', 'Go past Welsh Bridge, along Priory Road, through the Quarry and along Claremont Hill to our door.']],
    ground: 'Paths and pavements, with no steps that we found on the map. It takes about an hour and ten minutes to walk. Twice round is a 10k. There’s work on the railway bridge at Castle Foregate into January, so you may have to cross to the other pavement.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'parkrun', run: 1, name: 'Do the parkrun on Saturday', did: 'parkrun', pic: 'avenue', mi: '3.1', km: '5', time: 'Sat 9am', line: 'In the Quarry at 9am. It’s free.', show: 'Your result, or the run on your watch or phone.',
    text: 'A free 5k in the Quarry, every Saturday at 9am. Run it, jog it or walk it. There’s another at Haughmond Hill at the same time.', ground: 'It’s put on by parkrun’s own volunteers, not by us. Register on their website before your first one and bring your barcode, or you won’t get a time. Check it’s on before you set off.', by: 'parkrun’s page for Shrewsbury', url: 'https://www.parkrun.org.uk/shrewsbury/', pin: 'The Quarry, Shrewsbury' },
  { id: 'ride', run: 1, name: 'Ride ten miles', did: 'a ten mile ride', pic: 'ride', map: 'ride-map', alt: 'Map of the ride from Mardol Quay, round the river and along the old canal path to Uffington.', mi: '10', km: '16', time: 'Easy', line: 'Along the river and the old canal to Uffington and back.', show: 'The ride on your watch or phone.',
    way: [['Round the river', 'From Mardol Quay, ride into the Quarry and keep the river on your right. Go under English Bridge and the railway, and past the weir.'], ['Sydney Avenue', 'There’s traffic on this bit. Carry on along New Park Road, go right on Darville and right again on Millers Green. A path between two houses at the end takes you to the cycle track.'], ['The old canal', 'Bear left and go slowly through the underpass, as the bends are sharp. Go left up the short hill, then right onto the canal path. Follow the signs for Route 81 to Uffington.'], ['And back', 'The same way home.']],
    ground: 'Tarmac and gravel. Slow down for people walking. Shropshire Council lists it as ten miles there and back. Our map makes it nearer nine and a half, and that counts. So does ten miles anywhere else.', by: 'Shropshire’s Great Outdoors', url: 'https://www.shropshiresgreatoutdoors.co.uk/route/family-friendly-rides-traffic-free-adventures-shrewsbury-to-uffington/', pin: 'Mardol Quay, Shrewsbury' },
  { id: 'own', run: 1, name: 'Do something else', did: 'something active', pic: '', line: 'A swim, a class or a game of football. Half an hour or more.', show: 'Your watch, an app or a photo.',
    text: 'Half an hour or more of anything that gets you moving. A swim, a dance class, a game of football, a long push of the pram or an afternoon digging the garden.', ground: 'If you’re not sure it counts, it probably does. Ask us at the till.' },
  { id: 'castle-walk', more: 1, name: 'Castle Walk and the Abbey', did: 'walking Castle Walk and the Abbey', pic: 'castle-walk-thumb', map: 'castle-walk-map', alt: 'Map of the loop from our door. 1 Castle Walk footbridge, 2 the Abbey, 3 English Bridge.', mi: '2.0', km: '3.2', time: '40 min', line: 'Riverside · footbridge · abbey', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Up past the castle, down to the river and over the Castle Walk footbridge. Back along Abbey Foregate and over the English Bridge.', way: [['Castle Walk footbridge', 'Follow the line on the map.'], ['The Abbey', 'Follow the line on the map.'], ['English Bridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps.', warn: ['Check the footbridge first', 'We haven’t checked yet that the Castle Walk footbridge is open, so look before you set off.'], pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'frankwell-meander', more: 1, name: 'The Frankwell river bend', did: 'walking the Frankwell river bend', pic: 'frankwell-meander-thumb', map: 'frankwell-meander-map', alt: 'Map of the loop from our door. 1 Welsh Bridge, 2 the top of the river bend, 3 Frankwell footbridge.', mi: '1.5', km: '2.4', time: '30 min', line: 'Riverside · two bridges', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Over the Welsh Bridge and round the big bend of the Severn on the riverside path, then back over the Frankwell footbridge.', way: [['Welsh Bridge', 'Follow the line on the map.'], ['The top of the river bend', 'Follow the line on the map.'], ['Frankwell footbridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'severn-west', more: 1, name: 'Doctor’s Field and the Severn', did: 'walking Doctor’s Field and the Severn', pic: 'severn-west-thumb', map: 'severn-west-map', alt: 'Map of the loop from our door. 1 Welsh Bridge, 2 Doctor’s Field, 3 Frankwell footbridge.', mi: '2.4', km: '3.9', time: '50 min', line: 'Riverside · fields · two bridges', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Out through Frankwell to Doctor’s Field, then all the way back along the river and round the bend to the Frankwell footbridge.', way: [['Welsh Bridge', 'Follow the line on the map.'], ['Doctor’s Field', 'Follow the line on the map.'], ['Frankwell footbridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'kingsland-commons', more: 1, name: 'Kingsland and Coleham', did: 'walking Kingsland and Coleham', pic: 'kingsland-commons-thumb', map: 'kingsland-commons-map', alt: 'Map of the loop from our door. 1 Kingsland Bridge, 2 Kingsland, 3 Greyfriars Bridge.', mi: '2.4', km: '3.9', time: '50 min', line: 'Two bridges · quiet streets', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Over the Kingsland Bridge, up through leafy Kingsland, down through Coleham and home over the Greyfriars footbridge.', way: [['Kingsland Bridge', 'Follow the line on the map.'], ['Kingsland', 'Follow the line on the map.'], ['Greyfriars Bridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps. Walkers are asked for 1p at Kingsland Bridge.', warn: ['Check Greyfriars Bridge first', 'It may be shut for repairs. If it is, this loop can’t be done as drawn.'], pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'monkmoor-river', more: 1, name: 'Monkmoor riverside', did: 'walking the Monkmoor riverside', pic: 'monkmoor-river-thumb', map: 'monkmoor-river-map', alt: 'Map of the loop from our door. 1 Sydney Avenue, 2 Telford Way bridge, 3 the Abbey, 4 English Bridge.', mi: '3.6', km: '5.8', time: '1 hr 10', line: 'Riverside path · quiet roads', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Along the Severn on the town-side riverside path to the Telford Way bridge, over it, then back through Monkmoor to the Abbey.', way: [['Sydney Avenue', 'Follow the line on the map.'], ['Telford Way bridge', 'Follow the line on the map.'], ['The Abbey', 'Follow the line on the map.'], ['English Bridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps.', warn: ['Check the Telford Way bridge first', 'We haven’t checked yet that there’s a path all the way over it, so look before you set off.'], pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'canal-river', more: 1, name: 'The canal path and the river', did: 'walking the canal path and the river', pic: 'canal-river-thumb', map: 'canal-river-map', alt: 'Map of the loop from our door. 1 the old canal path, 2 where you leave the canal path, 3 Sydney Avenue.', mi: '3.5', km: '5.7', time: '1 hr 10', line: 'Old canal · riverside path', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'North on the old Shrewsbury canal path, then back into town on the riverside path along the Severn.', way: [['The old canal path', 'Follow the line on the map.'], ['Where you leave the canal path', 'Follow the line on the map.'], ['Sydney Avenue', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'No steps that we found on the map.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'old-canal', more: 1, name: 'Canal path and Monkmoor', did: 'walking the canal path and Monkmoor', pic: 'old-canal-thumb', map: 'old-canal-map', alt: 'Map of the loop from our door. 1 the old canal path, 2 Telford Way bridge, 3 the Abbey, 4 English Bridge.', mi: '3.8', km: '6.1', time: '1 hr 15', line: 'Old canal · bridge · abbey', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Out on the old canal path, over the Telford Way bridge, then back through Monkmoor to the Abbey and the English Bridge.', way: [['The old canal path', 'Follow the line on the map.'], ['Telford Way bridge', 'Follow the line on the map.'], ['The Abbey', 'Follow the line on the map.'], ['English Bridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps.', warn: ['Check the Telford Way bridge first', 'We haven’t checked yet that there’s a path all the way over it, so look before you set off.'], pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'rea-brook', more: 1, name: 'Rea Brook valley', did: 'walking the Rea Brook valley', pic: 'rea-brook-thumb', map: 'rea-brook-map', alt: 'Map of the loop from our door. 1 English Bridge, 2 the Rea Brook path, 3 the nature reserve, 4 Greyfriars Bridge.', mi: '3.5', km: '5.7', time: '1 hr 10', line: 'Brook path · nature reserve', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Over the English Bridge and out along the Rea Brook path into the nature reserve. Back through Belle Vue and over Greyfriars.', way: [['English Bridge', 'Follow the line on the map.'], ['The Rea Brook path', 'Follow the line on the map.'], ['The nature reserve', 'Follow the line on the map.'], ['Greyfriars Bridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps.', warn: ['Check Greyfriars Bridge first', 'It may be shut for repairs. If it is, this loop can’t be done as drawn.'], pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'shuts', more: 1, name: 'Shuts and passages', did: 'walking the shuts and passages', pic: 'shuts-thumb', map: 'shuts-map', alt: 'Map of the loop from our door. 1 Coffee House Passage, 2 Barracks Passage, 3 Bear Steps.', mi: '1.0', km: '1.6', time: '20 min', line: 'Old town · has steps', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'A short weave through the medieval shuts: Gullet Passage, Coffee House Passage, Barracks Passage, Bear Steps and Grope Lane.', way: [['Coffee House Passage', 'Follow the line on the map.'], ['Barracks Passage', 'Follow the line on the map.'], ['Bear Steps', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'Has some steps.', pin: '5 Bellstone, Shrewsbury SY1 1HU' },
  { id: 'abbey-column', more: 1, name: 'The Abbey and Lord Hill’s Column', did: 'walking to the Abbey and Lord Hill’s Column', pic: 'abbey-column-thumb', map: 'abbey-column-map', alt: 'Map of the loop from our door. 1 English Bridge, 2 the Abbey, 3 Lord Hill’s Column, 4 Greyfriars Bridge.', mi: '2.6', km: '4.2', time: '55 min', line: 'Landmarks · brook path · footbridge', show: 'The walk on your watch or phone, or a photo on the way.',
    text: 'Over the English Bridge, past the Abbey to Lord Hill’s Column, then back on paths by the brook and over Greyfriars.', way: [['English Bridge', 'Follow the line on the map.'], ['The Abbey', 'Follow the line on the map.'], ['Lord Hill’s Column', 'Follow the line on the map.'], ['Greyfriars Bridge', 'Follow the line on the map.'], ['Back to our door', 'Follow the line on the map back to 5 Bellstone.']],
    ground: 'No steps that we found on the map.', warn: ['Check Greyfriars Bridge first', 'It may be shut for repairs. If it is, this loop can’t be done as drawn.'], pin: '5 Bellstone, Shrewsbury SY1 1HU' }
];
var FURTHER = [
  { name: 'Corbet easy access trail', at: 'Haughmond Hill', mi: 0.75, km: 1.2, text: 'A surfaced trail through the woods with plenty of benches. Follow the yellow markers.', ground: 'Suitable for wheelchairs, mobility scooters and buggies, but one or two short bits are steep. The council says it’s hard going in a wheelchair without help. You pay to park.', pin: 'Haughmond Hill, Newport Road, Shrewsbury SY4 4PW', by: 'Forestry England', url: 'https://www.forestryengland.uk/haughmond-hill/corbet-easy-access-trail-haughmond-hill' },
  { name: 'Wilfred’s walk', at: 'Haughmond Hill', mi: 2.1, km: 3.4, text: 'The longest trail on the hill, named after the war poet Wilfred Owen, with views over Shrewsbury. Follow the teal markers.', ground: 'Roots, rocks and some mud, so it isn’t for pushchairs or wheelchairs. You pay to park.', pin: 'Haughmond Hill, Newport Road, Shrewsbury SY4 4PW', by: 'Forestry England', url: 'https://www.forestryengland.uk/haughmond-hill/wilfreds-walk-haughmond-hill' },
  { name: 'Ropey Old Lyth Hill', at: 'Lyth Hill Country Park', mi: 2, km: 3.2, text: 'Views of the Wrekin, Wenlock Edge, Caer Caradoc and the Long Mynd.', ground: 'About an hour. Fairly flat to start, then hillier, with some mud. Most of it suits a pushchair, but not the way out of the wood.', pin: 'Lyth Hill Country Park car park, Shrewsbury', by: 'Shropshire’s Great Outdoors', url: 'https://www.shropshiresgreatoutdoors.co.uk/route/discover-shropshire-family-friendly-ropey-old-lyth-hill/' },
  { name: 'Robbers, ramparts and roundheads', at: 'Nesscliffe', mi: 2, km: 3.2, text: 'Up to an Iron Age hillfort and Kynaston’s Cave, where the highwayman Humphrey Kynaston is said to have hidden.', ground: 'Hilly and muddy in places, with steps cut into the rock and a path above a cliff. Not for pushchairs. Allow two hours.', pin: 'Nesscliffe Hill Country Park', by: 'Shropshire’s Great Outdoors', url: 'https://www.shropshiresgreatoutdoors.co.uk/route/discover-shropshire-family-friendly-nesscliffe-nonsense-robbers-ramparts-roundheads/' },
  { name: 'Long Repton Run', at: 'Attingham Park', mi: 2.8, km: 4.5, text: 'A running route round the deer park, through woodland and by the river. Walk it if you’d rather.', ground: 'Fairly flat, on grass and gravel, uneven and muddy in places. Dogs on leads. You pay to get in unless you’re with the National Trust.', pin: 'Attingham Park, Shrewsbury SY4 4TP', by: 'the National Trust', url: 'https://www.nationaltrust.org.uk/visit/shropshire-staffordshire/attingham-park/long-repton-run' },
  { name: 'The Burway Loop', at: 'The Long Mynd', mi: 5, km: 8, text: 'Up to Pole Bank, the top of the Long Mynd at 517 metres, and back down past an old reservoir.', ground: 'Two and a half hours. A steep climb, then narrow paths with steep drops on one side. Not for wheelchairs or pushchairs. You pay to park unless you’re with the National Trust.', pin: 'Carding Mill Valley, Church Stretton SY6 6JG', by: 'the National Trust', url: 'https://www.nationaltrust.org.uk/visit/shropshire-staffordshire/carding-mill-valley-on-the-long-mynd/the-burway-loop-a-walk-to-the-top-of-the-long-mynd' }
];
/* the next times we go together: a Sunday, so many weeks on. The times are samples. */
var MEETS = [{ id: '5k', week: 1, name: 'The bakery 5k', at: 'Outside the shop, 10am. Run it or walk it.' }, { id: 'dog', week: 2, name: 'Sausage dogs round the Quarry', at: 'The gates by St Chad’s, 10am. Other dogs welcome.' }];
var MOVE_FAQ = [
  { q: 'I can’t manage 5k. Can I still do this?', a: 'Yes. Everything on this page gets the same 5% off, and once round the Quarry is two thirds of a mile. Walk it, wheel it or push a pram.' },
  { q: 'Do I need a fitness watch?', a: 'No. Fourteen of them start at our door, where you press Start and the app follows you round. For the rest, a photo will do, or any walking or running app on your phone.' },
  { q: 'Does it work with my phone in my pocket?', a: 'Not yet. A web app can only follow you while it’s open with the screen on, so keep it in your hand, or open it again at each number on the map. An app from the app store could follow you with the phone locked. If your phone nods off on the way, show us a photo or your watch when you pay.' },
  { q: 'Does it have to be a Saturday?', a: 'Only for parkrun, because that’s the day it’s on. Do the others on any day, on your own or with company.' },
  { q: 'How often can I do it?', a: 'One a week counts, and you have a week to use it. It’s for the shop rather than orders. You still get your stamp, and that goes by the price before the 5% comes off.' },
  { q: 'What do I get for five?', a: 'A pastry in place of the 5%. It needs a £5+ spend, and it’s one free item per visit, the same as the stamp card.' },
  { q: 'What would you keep?', a: 'Which one you did, and the last day to use it. When the app follows you round, where you are stays on your phone. It keeps how far round you are and when you set off, and wipes even that when you finish or stop. Nothing about your walk comes to the bakery. For the others we’d look at your photo or your watch at the till and keep nothing from it.' },
  { q: 'Before you set off', a: 'Check the weather and the river. When the Severn is high the council <a href="https://next.shropshire.gov.uk/drainage-and-flooding/shrewsbury-flood-barriers-towpath-closures/" target="_blank" rel="noopener">shuts the riverside path</a> from the Quarry to the weir. That’s part of the park walk, the 5k and the ride. Go at your own pace. Speak to your GP first if you haven’t exercised for some time, or if you have a medical condition or any concerns.' }
];
