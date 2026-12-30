/* Draws the till code for a six-figure card number, so every phone has its own and nothing is fetched.
   The smallest QR size (21 x 21), numbers only, medium error correction. Checked against another QR maker in tests/qr.test.js. */
var QR = (function () {
  var N = 21, EXP = [], LOG = [], x = 1, i;
  for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
  function mul(a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; }

  /* the number as 16 bytes, plus 10 check bytes */
  function bytes(num) {
    var bits = '0001' + num.length.toString(2).padStart(10, '0'), k, out = [], gen = [1], rem, f;
    for (k = 0; k < num.length; k += 3) { var part = num.substr(k, 3); bits += (+part).toString(2).padStart([0, 4, 7, 10][part.length], '0'); }
    bits += '0000'; while (bits.length % 8) bits += '0';
    for (k = 0; k < bits.length; k += 8) out.push(parseInt(bits.substr(k, 8), 2));
    for (k = 0; out.length < 16; k++) out.push(k % 2 ? 17 : 236);
    for (k = 0; k < 10; k++) { gen = gen.concat(0).map(function (g, j) { return g ^ (j ? mul(gen[j - 1], EXP[k]) : 0); }); }
    rem = out.concat([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    for (k = 0; k < 16; k++) { f = rem[k]; gen.forEach(function (g, j) { rem[k + j] ^= mul(g, f); }); }
    return out.concat(rem.slice(16));
  }
  var RULE = [function (r, c) { return (r + c) % 2 === 0; }, function (r) { return r % 2 === 0; }, function (r, c) { return c % 3 === 0; }, function (r, c) { return (r + c) % 3 === 0; },
    function (r, c) { return ((r >> 1) + (c / 3 | 0)) % 2 === 0; }, function (r, c) { return r * c % 2 + r * c % 3 === 0; }, function (r, c) { return (r * c % 2 + r * c % 3) % 2 === 0; }, function (r, c) { return ((r + c) % 2 + r * c % 3) % 2 === 0; }];

  function grid(data, mask) {
    var m = [], r, c, k = 0, up = true, bits = data.map(function (b) { return b.toString(2).padStart(8, '0'); }).join('');
    for (r = 0; r < N; r++) m.push(new Array(N).fill(null));
    [[0, 0], [0, 14], [14, 0]].forEach(function (p) { for (var a = -1; a < 8; a++) for (var b = -1; b < 8; b++) { var y = p[0] + a, z = p[1] + b; if (y < 0 || z < 0 || y >= N || z >= N) continue; m[y][z] = a >= 0 && a < 7 && b >= 0 && b < 7 && (a % 6 === 0 || b % 6 === 0 || a > 1 && a < 5 && b > 1 && b < 5) ? 1 : 0; } });
    for (k = 8; k < 13; k++) m[6][k] = m[k][6] = k % 2 ? 0 : 1;
    /* which mask is used, written twice round the corners */
    var f = mask, d = f << 10; for (k = 4; k >= 0; k--) if (d >> (k + 10) & 1) d ^= 1335 << k;
    f = (mask << 10 | d) ^ 21522;
    for (k = 0; k < 15; k++) {
      var bit = f >> k & 1;
      if (k < 6) m[k][8] = bit; else if (k < 8) m[k + 1][8] = bit; else m[N - 15 + k][8] = bit;
      if (k < 8) m[8][N - 1 - k] = bit; else if (k < 9) m[8][7] = bit; else m[8][14 - k] = bit;
    }
    m[N - 8][8] = 1; k = 0;
    for (c = N - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (var s = 0; s < N; s++) { r = up ? N - 1 - s : s; for (var q = 0; q < 2; q++) if (m[r][c - q] === null) { m[r][c - q] = (bits[k++] === '1') !== RULE[mask](r, c - q) ? 1 : 0; } }
      up = !up;
    }
    return m;
  }
  /* how hard a pattern would be to read: lower is better */
  function score(m) {
    var s = 0, dark = 0, r, c, lines = [];
    for (r = 0; r < N; r++) { lines.push(m[r].join('')); lines.push(m.map(function (x) { return x[r]; }).join('')); }
    lines.forEach(function (l) { (l.match(/0{5,}|1{5,}/g) || []).forEach(function (x) { s += x.length - 2; }); for (var k = 0; k < N - 10; k++) { var t = l.substr(k, 11); if (t === '10111010000' || t === '00001011101') s += 40; } });
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) { dark += m[r][c]; if (r && c) { var v = m[r][c] + m[r - 1][c] + m[r][c - 1] + m[r - 1][c - 1]; if (v === 0 || v === 4) s += 3; } }
    return s + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
  }
  function make(no, mask) {
    var data = bytes(String(no).replace(/\D/g, '')), best = null, low = 1e9;
    if (mask != null) return grid(data, mask);
    for (var k = 0; k < 8; k++) { var g = grid(data, k), p = score(g); if (p < low) { low = p; best = g; } }
    return best;
  }
  /* one drawing instruction for the whole code */
  function path(no) { var d = ''; make(no).forEach(function (row, r) { for (var c = 0; c < N; c++) if (row[c]) { var w = 1; while (row[c + w]) w++; d += 'M' + c + ' ' + r + 'h' + w + 'v1h-' + w + 'z'; c += w; } }); return d; }
  return { n: N, make: make, path: path };
})();
if (typeof module !== 'undefined') module.exports = QR;
