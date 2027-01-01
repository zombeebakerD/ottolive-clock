/* Ottolive 3 offline helper. Only ever touches this folder and its own saved copies (names starting ottolive-t3-).
   Code comes fresh from the web when there's a signal (after 3 seconds it uses the copy on the phone),
   pictures come from the copy on the phone, clips always come from the web. */
var V = 'ottolive-t3-b38c612acd', CORE = ["./", "manifest.webmanifest", "icon-192.png", "css/app.css", "fonts/opensans.woff2", "fonts/ovo.woff2", "img/b/icon.png", "img/b/luna.png", "img/b/ring.webp", "img/b/wordmark-charcoal.webp", "img/b/wordmark-cream.webp", "js/app.js", "js/content.js", "js/live.js", "js/loops.js", "js/products.js", "js/qr.js", "js/shop.js", "js/stamps.js", "js/store.js", "js/ui.js", "js/view-bakery.js", "js/view-home.js", "js/view-more.js", "js/view-move.js", "js/view-offers.js", "js/view-order.js", "js/walk.js"], REST = ["clips/croissants.webp", "clips/folding.webp", "clips/glazing.webp", "clips/kouign.webp", "clips/now-baking.webp", "clips/now-open.webp", "clips/sourdough.webp", "clips/welcome.webp", "img/m/almond-tarts.webp", "img/m/cinnamon-swirls.webp", "img/m/croissant-plate.webp", "img/m/kouign-amann.webp", "img/move/5k-base.webp", "img/move/5k-map.webp", "img/move/abbey-column-base.webp", "img/move/abbey-column-map.webp", "img/move/abbey-column-thumb.webp", "img/move/avenue.webp", "img/move/canal-river-base.webp", "img/move/canal-river-map.webp", "img/move/canal-river-thumb.webp", "img/move/castle-walk-base.webp", "img/move/castle-walk-map.webp", "img/move/castle-walk-thumb.webp", "img/move/dog-base.webp", "img/move/dog-map.webp", "img/move/dog.webp", "img/move/five-base.webp", "img/move/five-map.webp", "img/move/frankwell-meander-base.webp", "img/move/frankwell-meander-map.webp", "img/move/frankwell-meander-thumb.webp", "img/move/hill.webp", "img/move/kingsland-commons-base.webp", "img/move/kingsland-commons-map.webp", "img/move/kingsland-commons-thumb.webp", "img/move/monkmoor-river-base.webp", "img/move/monkmoor-river-map.webp", "img/move/monkmoor-river-thumb.webp", "img/move/old-canal-base.webp", "img/move/old-canal-map.webp", "img/move/old-canal-thumb.webp", "img/move/park-base.webp", "img/move/park-map.webp", "img/move/park.webp", "img/move/rea-brook-base.webp", "img/move/rea-brook-map.webp", "img/move/rea-brook-thumb.webp", "img/move/ride-map.webp", "img/move/ride.webp", "img/move/severn-west-base.webp", "img/move/severn-west-map.webp", "img/move/severn-west-thumb.webp", "img/move/shuts-base.webp", "img/move/shuts-map.webp", "img/move/shuts-thumb.webp", "img/p/almondcrois.webp", "img/p/baguette.webp", "img/p/bakewell.webp", "img/p/basque.webp", "img/p/blondie.webp", "img/p/brioche.webp", "img/p/brown.webp", "img/p/brownie.webp", "img/p/buttercup.webp", "img/p/cardamom.webp", "img/p/chelsea.webp", "img/p/chocsuisse.webp", "img/p/ciabatta.webp", "img/p/cinnamon.webp", "img/p/claw.webp", "img/p/cookiechoc.webp", "img/p/countrywhite.webp", "img/p/croissant.webp", "img/p/crtart.webp", "img/p/custard.webp", "img/p/focaccia.webp", "img/p/goats.webp", "img/p/house.webp", "img/p/kouign.webp", "img/p/luna.webp", "img/p/multigrain.webp", "img/p/painchoc.webp", "img/p/painraisin.webp", "img/p/rarebit.webp", "img/p/rpwsuisse.webp", "img/p/rustica.webp", "img/p/seeded.webp", "img/p/slicedhouse.webp", "img/p/slicedmultigrain.webp", "img/p/slicedseeded.webp", "img/p/smwhite.webp", "img/p/twist.webp", "img/p/vanillabun.webp", "img/p/vegancinnamon.webp", "img/p/veganpecan.webp", "img/p/vollkorn.webp", "img/p/walnut.webp", "img/p/whiterolls.webp", "img/t/almondcrois.webp", "img/t/baguette.webp", "img/t/bakewell.webp", "img/t/basque.webp", "img/t/blondie.webp", "img/t/brioche.webp", "img/t/brown.webp", "img/t/brownie.webp", "img/t/buttercup.webp", "img/t/cardamom.webp", "img/t/chelsea.webp", "img/t/chocsuisse.webp", "img/t/ciabatta.webp", "img/t/cinnamon.webp", "img/t/claw.webp", "img/t/cookiechoc.webp", "img/t/countrywhite.webp", "img/t/croissant.webp", "img/t/crtart.webp", "img/t/custard.webp", "img/t/focaccia.webp", "img/t/goats.webp", "img/t/house.webp", "img/t/kouign.webp", "img/t/luna.webp", "img/t/multigrain.webp", "img/t/painchoc.webp", "img/t/painraisin.webp", "img/t/rarebit.webp", "img/t/rpwsuisse.webp", "img/t/rustica.webp", "img/t/seeded.webp", "img/t/slicedhouse.webp", "img/t/slicedmultigrain.webp", "img/t/slicedseeded.webp", "img/t/smwhite.webp", "img/t/twist.webp", "img/t/vanillabun.webp", "img/t/vegancinnamon.webp", "img/t/veganpecan.webp", "img/t/vollkorn.webp", "img/t/walnut.webp", "img/t/whiterolls.webp"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('ottolive-t3-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); })
    .then(function () { return caches.open(V); })
    .then(function (c) { return Promise.all(REST.map(function (u) { return c.match(u).then(function (m) { return m || c.add(u).catch(function () {}); }); })); }));
});
function fresh(r, c, alt) {
  return new Promise(function (done) {
    var over = false;
    function spare() { return c.match(r, { ignoreSearch: true }).then(function (m) { return m || (alt ? c.match(alt) : undefined); }); }
    var t = setTimeout(function () { spare().then(function (m) { if (m && !over) { over = true; done(m); } }); }, 3000);
    fetch(r).then(function (a) {
      if (a.ok && a.status === 200) c.put(alt || r, a.clone());
      if (!over) { over = true; clearTimeout(t); done(a); }
    }).catch(function () {
      spare().then(function (m) { if (!over) { over = true; clearTimeout(t); done(m || Response.error()); } });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.href.indexOf(self.registration.scope) !== 0 || /\.mp4$/.test(u.pathname) || r.headers.has('range')) return;
  var nav = r.mode === 'navigate';
  if (nav || /\.(html|js|css|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(function (c) { return fresh(r, c, nav ? './' : null); }));
    return;
  }
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (m) {
      return m || fetch(r).then(function (a) { if (a.ok && a.status === 200) c.put(r, a.clone()); return a; });
    });
  }));
});
