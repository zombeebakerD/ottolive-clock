'use strict';
/* A small QR maker: version 2, level M, up to 26 characters. Nothing is fetched, so the card opens with no signal. */
(function (g) {
  var N = 25, DATA = 28, EC = 16;
  var EXP = [], LOG = [], x = 1, i;
  for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
  for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function ecc(data) {
    var gen = [1], i, j;
    for (i = 0; i < EC; i++) { var n = gen.concat(0); for (j = 0; j < gen.length; j++) n[j + 1] ^= mul(gen[j], EXP[i]); gen = n; }
    var r = data.concat(new Array(EC).fill(0));
    for (i = 0; i < data.length; i++) { var c = r[i]; if (c) for (j = 0; j < gen.length; j++) r[i + j] ^= mul(gen[j], c); }
    return r.slice(data.length);
  }
  function bits(text) {
    var b = '0100' + text.length.toString(2).padStart(8, '0');
    for (var i = 0; i < text.length; i++) b += (text.charCodeAt(i) & 255).toString(2).padStart(8, '0');
    b += '0000'.slice(0, Math.max(0, Math.min(4, DATA * 8 - b.length)));
    while (b.length % 8) b += '0';
    var d = b.match(/.{8}/g).map(function (s) { return parseInt(s, 2); }), p = [236, 17], k = 0;
    while (d.length < DATA) d.push(p[k++ % 2]);
    return d.concat(ecc(d)).map(function (v) { return v.toString(2).padStart(8, '0'); }).join('') + '0000000';
  }
  function grid(text) {
    if (text.length > 26) throw new Error('QR text too long');
    var m = [], f = [], r, c;
    for (r = 0; r < N; r++) { m.push(new Array(N).fill(0)); f.push(new Array(N).fill(0)); }
    function set(r, c, v) { if (r >= 0 && c >= 0 && r < N && c < N) { m[r][c] = v ? 1 : 0; f[r][c] = 1; } }
    function finder(R, C) { for (var a = -1; a < 8; a++) for (var b = -1; b < 8; b++) { var e = Math.max(Math.abs(a - 3), Math.abs(b - 3)); set(R + a, C + b, e !== 2 && e !== 4); } }
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (r = -2; r < 3; r++) for (c = -2; c < 3; c++) set(18 + r, 18 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    for (i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (i = 0; i < 9; i++) { if (!f[8][i]) set(8, i, 0); if (!f[i][8]) set(i, 8, 0); }
    for (i = 0; i < 8; i++) { set(8, N - 1 - i, 0); set(N - 1 - i, 8, 0); }
    set(N - 8, 8, 1);
    var s = bits(text), k = 0, up = true;
    for (c = N - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (var t = 0; t < N; t++) { r = up ? N - 1 - t : t; for (var w = 0; w < 2; w++) if (!f[r][c - w]) m[r][c - w] = +s[k++] || 0; }
      up = !up;
    }
    var M = [function (r, c) { return (r + c) % 2 === 0; }, function (r) { return r % 2 === 0; }, function (r, c) { return c % 3 === 0; }, function (r, c) { return (r + c) % 3 === 0; },
      function (r, c) { return ((r >> 1) + Math.floor(c / 3)) % 2 === 0; }, function (r, c) { return r * c % 2 + r * c % 3 === 0; }, function (r, c) { return (r * c % 2 + r * c % 3) % 2 === 0; }, function (r, c) { return ((r + c) % 2 + r * c % 3) % 2 === 0; }];
    function build(z) {
      var o = m.map(function (row, r) { return row.map(function (v, c) { return f[r][c] ? v : v ^ (M[z](r, c) ? 1 : 0); }); });
      var d = 0 << 3 | z, v = d << 10; /* level M = 00 */
      for (var i = 14; i >= 10; i--) if (v >> i & 1) v ^= 1335 << (i - 10);
      v = (d << 10 | v) ^ 21522;
      for (i = 0; i < 15; i++) {
        var b = v >> i & 1;
        if (i < 6) o[i][8] = b; else if (i < 8) o[i + 1][8] = b; else o[N - 15 + i][8] = b;
        if (i < 8) o[8][N - 1 - i] = b; else if (i < 9) o[8][15 - i] = b; else o[8][14 - i] = b;
      }
      o[N - 8][8] = 1; return o;
    }
    function score(o) {
      var p = 0, dark = 0, r, c;
      [o, o[0].map(function (_, c) { return o.map(function (row) { return row[c]; }); })].forEach(function (a) {
        a.forEach(function (row) { var run = 1; for (var i = 1; i <= N; i++) { if (row[i] === row[i - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } } var s = row.join(''); ['10111010000', '00001011101'].forEach(function (q) { for (var j = s.indexOf(q); j >= 0; j = s.indexOf(q, j + 1)) p += 40; }); });
      });
      for (r = 0; r < N; r++) for (c = 0; c < N; c++) { dark += o[r][c]; if (r && c && o[r][c] === o[r - 1][c] && o[r][c] === o[r][c - 1] && o[r][c] === o[r - 1][c - 1]) p += 3; }
      return p + Math.floor(Math.abs(dark * 20 / (N * N) - 10)) * 10;
    }
    var best = null, bs = 1e9;
    for (var z = 0; z < 8; z++) { var o = build(z), sc = score(o); if (sc < bs) { bs = sc; best = o; } }
    return best;
  }
  function svg(text, label) {
    var d = '';
    grid(text).forEach(function (row, r) { row.forEach(function (v, c) { if (v) d += 'M' + (c + 2) + ' ' + (r + 2) + 'h1v1h-1z'; }); });
    return '<svg class="qr" viewBox="0 0 29 29" role="img" aria-label="' + label + '" shape-rendering="crispEdges"><path d="' + d + '"/></svg>';
  }
  g.QR = { grid: grid, svg: svg };
})(typeof window === 'undefined' ? globalThis : window);
