// Vẽ phong cảnh chạy dọc đường bằng canvas: năm nơi đến, ngày và đêm, xe chạy càng nhanh cảnh trôi càng nhanh.
// Khung cảnh cao 600 đơn vị, mặt đường ở y 470 đến 548, mỗi lớp lặp lại sau 2000 đơn vị.
var Canh = (function () {
  'use strict';
  var T = 2000, TAU = Math.PI * 2;
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  // Sườn đồi: tổng các sóng có chu kỳ chia hết T để nối liền mép
  function suon(y, song) { return function (x) { return song.reduce(function (a, s) { var g = Math.sin(x / T * TAU * s[1] + s[2]); return a - s[0] * (s[3] ? 1 - Math.abs(g) * 2 : g); }, y); }; }
  function dat(f, lech, day) { var p = new Path2D(); p.moveTo(-2, 620); for (var x = 0; x <= T; x += 10) p.lineTo(x, f(x) + (lech || 0)); p.lineTo(T + 2, day || 620); p.lineTo(T + 2, 620); p.closePath(); return p; }
  function da(p, d) { p.moveTo(d[0], d[1]); for (var i = 2; i < d.length; i += 2) p.lineTo(d[i], d[i + 1]); p.closePath(); }
  // Cây thông: a = nửa sáng, b = nửa tối
  function thong(a, b, x, y, h) {
    b.rect(x - h * .025, y - h * .16, h * .05, h * .18);
    for (var i = 0; i < 4; i++) {
      var t = y - h + h * .19 * i, d = t + h * .32, w = h * (.1 + .055 * i);
      da(a, [x, t, x + w, d, x, d - h * .03]); da(b, [x, t, x - w, d, x, d - h * .03]);
    }
  }
  function tron(p, x, y, r) { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); }
  function dua(than, la, x, y, h, n) {
    var tx = x + n * h * .28, ty = y - h;
    than.moveTo(x - h * .035, y); than.quadraticCurveTo(x + n * h * .02, y - h * .6, tx - 2, ty); than.lineTo(tx + 3, ty); than.quadraticCurveTo(x + n * h * .1, y - h * .55, x + h * .035, y); than.closePath();
    [-2.9, -2.35, -1.7, -1.1, -.45, .05, 3.3].forEach(function (g, i) {
      var l = h * (.42 + (i % 3) * .04), ex = tx + Math.cos(g) * l, ey = ty + Math.sin(g) * l * .7 + h * .15, mx = tx + Math.cos(g) * l * .55, my = ty + Math.sin(g) * l * .75;
      la.moveTo(tx, ty); la.quadraticCurveTo(mx, my - h * .07, ex, ey); la.quadraticCurveTo(mx, my + h * .05, tx, ty + 3); la.closePath();
    });
  }
  function nhaDai(o, x, y, s) { // nhà dài Ê Đê trên cột gỗ
    for (var i = 0; i < 8; i++) o.cot.rect(x + (12 + i * 27) * s, y - 32 * s, 5 * s, 34 * s);
    da(o.tuong, [x + 6 * s, y - 62 * s, x + 214 * s, y - 62 * s, x + 208 * s, y - 28 * s, x + 12 * s, y - 28 * s]);
    da(o.mai, [x - 16 * s, y - 100 * s, x + 236 * s, y - 100 * s, x + 220 * s, y - 56 * s, x, y - 56 * s]);
    da(o.maiToi, [x + 2 * s, y - 62 * s, x + 218 * s, y - 62 * s, x + 220 * s, y - 56 * s, x, y - 56 * s]);
    for (i = 0; i < 4; i++) o.den.rect(x + (34 + i * 44) * s, y - 52 * s, 15 * s, 15 * s);
  }
  function bietThu(o, x, y, s) { // nhà mái dốc Đà Lạt
    o.tuong.rect(x, y - 52 * s, 86 * s, 54 * s);
    da(o.mai, [x - 8 * s, y - 50 * s, x + 26 * s, y - 100 * s, x + 60 * s, y - 50 * s]); da(o.maiToi, [x + 26 * s, y - 100 * s, x + 78 * s, y - 100 * s, x + 96 * s, y - 50 * s, x + 60 * s, y - 50 * s]);
    o.maiToi.rect(x + 62 * s, y - 116 * s, 10 * s, 24 * s);
    [[18, 40], [18, 74], [52, 38], [68, 38]].forEach(function (c) { o.den.rect(x + c[0] * s, y - c[1] * s, 10 * s, 15 * s); });
  }
  function thapCham(o, x, y, s) {
    [[64, 84], [50, 34], [36, 28], [20, 24]].reduce(function (yy, t) { var w = t[0] * s, h = t[1] * s; o.sang.rect(x - w / 2, yy - h, w, h); o.toi.rect(x - w / 2, yy - h, w * .32, h); o.toi.rect(x - w / 2 - 4 * s, yy - h, w + 8 * s, 5 * s); return yy - h; }, y);
    da(o.sang, [x - 7 * s, y - 168 * s, x + 7 * s, y - 168 * s, x, y - 192 * s]);
    o.cua.rect(x - 8 * s, y - 40 * s, 16 * s, 42 * s);
  }
  function thuyen(than, x, y, s) { than.moveTo(x, y); than.quadraticCurveTo(x + 40 * s, y + 20 * s, x + 80 * s, y - 2 * s); than.lineTo(x + 70 * s, y + 13 * s); than.quadraticCurveTo(x + 40 * s, y + 18 * s, x + 12 * s, y + 13 * s); than.closePath(); }
  function song(ks, y1, y2, n, r) { var p = new Path2D(); for (var i = 0; i < n; i++) { var t = r(), y = y1 + (y2 - y1) * t, w = 30 + 110 * t; p.rect(r() * (T - 160), y, w, 1.5 + 2.5 * t); } return [ks, p]; }
  function P() { return new Path2D(); }
  function hang(n, r, f) { for (var i = 0; i < n; i++) f((i + .15 + r() * .7) * T / n, i); }

  /* --- Từng nơi đến --- */
  var NOI = {
    'ho-lak': { troi: ['#e8452c', '#ff8a3c', '#ffd98a'], tron: [.68, 285, 88, '#fff0b5'], may: '#ffb067', bui: '#5c1f3c', co: '#7d2c45', dung: function () {
      var r = rnd(11), nui = suon(300, [[52, 2, .5, 1], [16, 5, 1], [7, 11, 2]]), doi = suon(352, [[22, 3, 2], [10, 7, .4]]), bo = suon(440, [[8, 3, 1], [4, 8, 2]]);
      var o = { cot: P(), tuong: P(), mai: P(), maiToi: P(), den: P() }, cayA = P(), cayB = P(), ghe = P(), nguoi = P();
      [120, 760, 1180, 1640].forEach(function (x, i) { nhaDai(o, x, 446, [1.05, .78, .95, .7][i]); });
      hang(11, r, function (x) { var R = 16 + r() * 18, y = bo(x); cayB.rect(x - 3, y - R * 1.8, 6, R * 2); tron(cayA, x, y - R * 2, R); tron(cayA, x + R * .8, y - R * 1.6, R * .75); tron(cayB, x - R * .75, y - R * 1.5, R * .7); });
      [300, 980, 1500].forEach(function (x, i) { var y = 398 + i * 7; thuyen(ghe, x, y, 1.1); nguoi.rect(x + 50, y - 22, 7, 24); tron(nguoi, x + 53, y - 28, 6); da(nguoi, [x + 42, y - 30, x + 53, y - 39, x + 64, y - 30]); });
      return [
        { v: .05, p: [['#c43a45', dat(nui)], ['#a92f48', dat(nui, 34)]] },
        { v: .1, p: [['#8b2850', dat(doi)]] },
        { v: .2, p: [['#f98c4b', (function () { var p = P(); p.rect(-1, 374, T + 2, 120); return p; })()], song('#ffd08a', 378, 436, 60, r), song('#d9593f', 382, 440, 40, r), ['#4a1734', ghe], ['#4a1734', nguoi]] },
        { v: .45, p: [['#5c1f3c', cayB], ['#7a2a47', cayA], ['#3a1228', o.cot], ['#8e3b35', o.tuong], ['#ffcf6b', o.den, 1], ['#e2a052', o.mai], ['#8b4a34', o.maiToi], ['#7d2c45', dat(bo)]] }
      ];
    } },
    'nha-trang': { troi: ['#2aa9d6', '#8fdcec', '#e8f8ee'], tron: [.78, 120, 50, '#fffbe0'], may: '#ffffff', bui: '#d9a552', co: '#f0c878', dung: function () {
      var r = rnd(23), dao = suon(372, [[62, 2, 2.2, 1], [18, 5, 1]]), cat = suon(446, [[6, 2, 1], [3, 7, 2]]);
      var than = P(), la = P(), o = { sang: P(), toi: P(), cua: P() }, buom = P(), ghe = P(), du = P(), duT = P(), nhaS = P(), nhaT = P(), cs = P();
      [180, 640, 900, 1420, 1760].forEach(function (x, i) { thuyen(ghe, x, 384 + i * 7, .7 + i * .08); if (i % 2) da(buom, [x + 28, 382 + i * 7, x + 28, 318 + i * 7, x + 68, 378 + i * 7]); });
      hang(12, r, function (x, i) { dua(than, la, x, cat(x) + 4, 120 + r() * 75, i % 2 ? 1 : -1); });
      [330, 700, 1310, 1690].forEach(function (x) { var y = cat(x); du.moveTo(x - 38, y - 42); du.quadraticCurveTo(x, y - 86, x + 38, y - 42); du.closePath(); duT.rect(x - 2, y - 46, 4, 50); });
      thapCham(o, 1060, 454, .95); thapCham(o, 1136, 454, .66);
      for (var i = 0; i < 9; i++) { var x = 60 + i * 58, h = 40 + r() * 90; nhaS.rect(x, 372 - h, 40, h + 6); nhaT.rect(x, 372 - h, 13, h + 6); for (var k = 0; k < h / 16 - 1; k++) cs.rect(x + 18, 380 - h + k * 16, 16, 6); }
      return [
        { v: .05, p: [['#5bbccb', dat(dao)], ['#3fa3b8', dat(dao, 30)]] },
        { v: .1, p: [['#f7fbf4', nhaS], ['#bfe0e2', nhaT], ['#6fb9c9', cs, 1]] },
        { v: .2, p: [['#0f93b5', (function () { var p = P(); p.rect(-1, 372, T + 2, 120); return p; })()], ['#31b5c4', (function () { var p = P(); p.rect(-1, 412, T + 2, 60); return p; })()], song('#c9f3ee', 380, 440, 70, r), ['#ffffff', buom], ['#d92b1c', ghe]] },
        { v: .45, p: [['#c96b43', o.sang], ['#93432f', o.toi], ['#5b2620', o.cua], ['#8a5a3a', than], ['#157a5c', la], ['#fff', duT], ['#ef4a35', du], ['#f6d892', dat(cat)]] }
      ];
    } },
    'mang-den': { troi: ['#4d9c86', '#a9d6a9', '#f3f3c6'], tron: [.3, 190, 56, '#fffde0'], may: '#e3f1d3', bui: '#143f33', co: '#1f5a41', dung: function () {
      var r = rnd(37), nui = suon(262, [[58, 2, 1, 1], [20, 5, 2]]), doi = suon(330, [[34, 3, .6], [12, 7, 2]]), bo = suon(436, [[14, 2, .4], [6, 7, 1]]);
      var a = P(), b = P(), c = P(), d = P(), thac = P(), vach = P(), bot = P(), suong = P(), nha = { tuong: P(), mai: P(), maiToi: P(), den: P() };
      hang(46, r, function (x) { thong(a, b, x, doi(x) + 14, 50 + r() * 44); });
      hang(17, r, function (x) { if (x > 850 && x < 1180) return; thong(c, d, x, bo(x) + 5, 105 + r() * 90); });
      da(vach, [860, 460, 888, 268, 960, 246, 1072, 250, 1140, 284, 1172, 460]); // thác Pa Sỹ
      da(thac, [968, 247, 1048, 249, 1062, 440, 950, 440]);
      [[952, 436, 24], [986, 442, 30], [1030, 440, 32], [1068, 438, 20]].forEach(function (q) { tron(bot, q[0], q[1], q[2]); });
      bietThu(nha, 420, 440, .95); bietThu(nha, 1500, 446, .8);
      for (var i = 0; i < 9; i++) { var x = r() * 1600, w = 200 + r() * 240, y = 300 + r() * 80; suong.roundRect(x, y, w, 13, 7); suong.roundRect(x + 40, y + 17, w * .6, 9, 5); }
      return [
        { v: .05, p: [['#6fb394', dat(nui)], ['#5aa287', dat(nui, 40)]] },
        { v: .14, p: [['#3f8d72', a], ['#2c7560', b], ['#2c7560', dat(doi)]] },
        { v: .2, p: [['#d5ebcb', suong]] },
        { v: .45, p: [['#33594a', vach], ['#dff5ee', thac], ['#fff', bot], ['#f1e3c0', nha.tuong], ['#ffcf6b', nha.den, 1], ['#c8452f', nha.mai], ['#8d2c25', nha.maiToi], ['#25705a', c], ['#175040', d], ['#1f5a41', dat(bo)]] }
      ];
    } },
    'quy-nhon': { troi: ['#1f2a6b', '#8a4a93', '#ff9a83'], tron: [.62, 170, 40, '#fff2dc'], may: '#a65b97', bui: '#1a1b45', co: '#272a5e', sao: 1, dung: function () {
      var r = rnd(41), xa = suon(356, [[40, 2, .4, 1], [12, 5, 1]]), gio = suon(436, [[20, 2, 1.4], [7, 5, 1]]), o = { sang: P(), toi: P(), cua: P() }, tru = P(), da1 = P(), da2 = P(), co = P();
      var qu = [];
      [150, 520, 860, 1500, 1830].forEach(function (x, i) { var h = 150 + (i % 3) * 30, y = gio(x) + 6; da(tru, [x - 5, y, x - 2, y - h, x + 2, y - h, x + 5, y]); qu.push([x, y - h, 62 + (i % 2) * 12]); });
      thapCham(o, 1150, gio(1150) + 14, 1.05); thapCham(o, 1250, gio(1250) + 14, .92);
      hang(9, r, function (x) { var h = 30 + r() * 46, w = 70 + r() * 70, y = 432; da(da1, [x - w, y, x - w * .5, y - h, x + w * .1, y - h * 1.15, x + w * .7, y - h * .4, x + w, y]); da(da2, [x + w * .1, y - h * 1.15, x + w * .7, y - h * .4, x + w, y, x + w * .2, y]); });
      hang(70, r, function (x) { var y = gio(x) + 4; da(co, [x - 5, y, x + 5, y - 17, x + 4, y]); });
      return [
        { v: .05, p: [['#6b3f8c', dat(xa)], ['#54357e', dat(xa, 24)]] },
        { v: .18, p: [['#3c4a9c', (function () { var p = P(); p.rect(-1, 368, T + 2, 120); return p; })()], song('#ff9a83', 372, 430, 60, r), song('#7a6cc0', 376, 440, 50, r), ['#3a2c68', da1], ['#2c2358', da2]] },
        { v: .45, p: [['#e8e4f2', tru], ['#d8674f', o.sang], ['#8a3550', o.toi], ['#ffcf6b', o.cua, 1], ['#272a5e', co], ['#272a5e', dat(gio)]], quay: qu }
      ];
    } },
    'da-lat': { troi: ['#f2798f', '#ffb7a8', '#fff0cf'], tron: [.72, 230, 64, '#fffbe8'], may: '#ffd9cd', bui: '#0d4148', co: '#165a5c', dung: function () {
      var r = rnd(53), nui = suon(290, [[34, 2, .9], [22, 3, 2], [8, 7, 1]]), doi = suon(350, [[30, 2, 2.4], [14, 5, .6]]), bo = suon(438, [[12, 3, .2], [5, 8, 1]]);
      var a = P(), b = P(), c = P(), d = P(), suong = P(), hoa = P(), o = { tuong: P(), mai: P(), maiToi: P(), den: P() }, x;
      hang(34, r, function (x) { thong(a, b, x, doi(x) + 12, 46 + r() * 40); });
      hang(13, r, function (x) { thong(c, d, x, bo(x) + 5, 110 + r() * 100); });
      [260, 560, 1240, 1370, 1730].forEach(function (x, i) { bietThu(o, x, bo(x) + 6, [1.1, .9, 1.2, .85, 1][i]); });
      for (x = 0; x < 10; x++) suong.roundRect(r() * 1600, 316 + r() * 70, 180 + r() * 260, 14, 7);
      hang(150, r, function (x) { tron(hoa, x, bo(x) + 6 + r() * 22, 3 + r() * 3); });
      return [
        { v: .05, p: [['#f08f93', dat(nui)], ['#de7489', dat(nui, 30)]] },
        { v: .14, p: [['#4d8f8f', a], ['#357a80', b], ['#357a80', dat(doi)]] },
        { v: .2, p: [['#ffe3d3', suong]] },
        { v: .45, p: [['#1f777a', c], ['#0f555c', d], ['#fff3dc', o.tuong], ['#ffc95c', o.den, 1], ['#d92b1c', o.mai], ['#93233a', o.maiToi], ['#165a5c', dat(bo)], ['#ff8fae', hoa]] }
      ];
    } }
  };

  function so(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  var kho = {};
  function mau(h, dem) { // pha về xanh đêm
    if (dem < .01) return h;
    var k = h + dem.toFixed(2);
    if (!kho[k]) { var a = so(h), b = [18, 20, 58]; kho[k] = 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * dem * .72); }) + ')'; }
    return kho[k];
  }
  function noi(id) { var n = NOI[id]; if (!n.lop) n.lop = n.dung(); return n; }

  // el: khung .canh có sẵn <canvas>. Trả về đối tượng điều khiển
  function Canhve(el, id) {
    var cv = el.querySelector('canvas'), g = cv.getContext('2d'), W, H, s, k, me = this, sao = rnd(7), ds = [];
    for (var i = 0; i < 90; i++) ds.push([sao(), sao() * 300, .8 + sao() * 1.7]);
    me.x = 0; me.id = id; me.cu = null; me.p = 1; me.dem = 0; me.demDich = 0; me.t = 0;
    me.doi = function (moi, ngay) { if (moi === me.id) return; me.cu = ngay ? null : me.id; me.id = moi; me.p = ngay ? 1 : 0; };
    me.co = function () {
      var r = el.getBoundingClientRect(); W = r.width; H = r.height; if (!W) return;
      k = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.5); s = Math.max(H / 600, W / 2600);
      cv.width = Math.round(W * k); cv.height = Math.round(H * k); me.s = s; me.W = W;
    };
    function troi(n) {
      var gr = g.createLinearGradient(0, H - 600 * s, 0, H - 200 * s);
      n.troi.forEach(function (c, i) { gr.addColorStop(i / 2, mau(c, me.dem * (1.25 - i * .15))); });
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    function lap(v, f) { var o = (me.x * v) % T; g.save(); g.translate(0, H - 600 * s); g.scale(s, s); g.translate(-o, 0); for (var x = 0; x - o < W / s; x += T) { f(o - x, x); g.translate(T, 0); } g.restore(); }
    function ve(n, sau, a) { // sau: 0 = đúng chỗ, 1 = chìm hẳn xuống dưới đường
      var vw = W / s;
      if (n.sao || me.dem > .05) { g.fillStyle = '#fff'; g.globalAlpha = a * Math.max(n.sao ? .75 : 0, me.dem); ds.forEach(function (d) { g.beginPath(); g.arc(d[0] * W, d[1] * s, d[2], 0, TAU); g.fill(); }); g.globalAlpha = 1; }
      g.save(); g.translate(0, H - 600 * s); g.scale(s, s);
      // Mặt trời; đêm xuống thì nhạt và nhỏ thành trăng
      var t = n.tron, R = t[2] * (1 - me.dem * .35), yy = t[1] + sau * 330 - me.dem * 60;
      g.fillStyle = t[3]; g.globalAlpha = .22 * a; g.beginPath(); g.arc(vw * t[0], yy, R * 1.45, 0, TAU); g.fill();
      g.globalAlpha = a; g.beginPath(); g.arc(vw * t[0], yy, R, 0, TAU); g.fill();
      g.fillStyle = mau(n.may, me.dem);
      for (var i = 0; i < 6; i++) { var mx = ((i * 431 - me.x * .025 - me.t * 5) % 2400 + 2400) % 2400 - 300, my = 70 + (i * 73) % 170; g.beginPath(); g.roundRect(mx, my, 190 + i * 14, 20, 10); g.roundRect(mx + 46, my - 17, 92, 24, 12); g.roundRect(mx - 40, my + 15, 130, 13, 7); g.fill(); }
      g.restore(); g.globalAlpha = 1;
      n.lop.forEach(function (l, i) {
        var d = Math.min(1, Math.max(0, sau * 1.5 - (n.lop.length - 1 - i) * .12)) * 420;
        if (d >= 418) return;
        g.save(); g.translate(0, d * s);
        lap(l.v, function () {
          l.p.forEach(function (q) { g.fillStyle = q[2] && me.dem > .3 ? '#ffd257' : mau(q[0], me.dem); g.fill(q[1]); });
          (l.quay || []).forEach(function (q, j) { g.save(); g.translate(q[0], q[1]); g.rotate(me.t * (.7 + j * .12) + j); g.fillStyle = mau('#ffffff', me.dem * .5); for (var c = 0; c < 3; c++) { g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-7, -q[2] * .3, 0, -q[2]); g.quadraticCurveTo(4, -q[2] * .3, 3, 0); g.fill(); g.rotate(TAU / 3); } g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.restore(); });
        });
        g.restore();
      });
    }
    me.ve = function () {
      if (!W) return;
      g.setTransform(k, 0, 0, k, 0, 0);
      var n = noi(me.id), c = me.cu && noi(me.cu), p = me.p, e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      if (c && p < 1) {
        troi(c); g.globalAlpha = e; troi(n); g.globalAlpha = 1;
        if (p < .5) ve(c, p * 2, 1 - p * 2); else ve(n, 2 - p * 2, p * 2 - 1);
      } else { troi(n); ve(n, 0, 1); }
      var m = c && p < .5 ? c : n;
      // Đường nhựa, vạch sơn, lề cỏ
      g.fillStyle = mau(m.co, me.dem); g.fillRect(0, H - 134 * s, W, 134 * s);
      g.fillStyle = mau('#3a3642', me.dem); g.fillRect(0, H - 124 * s, W, 78 * s);
      g.fillStyle = mau('#f7f4ee', me.dem * .5); g.fillRect(0, H - 119 * s, W, 2.5 * s); g.fillRect(0, H - 54 * s, W, 3 * s);
      var o = me.x % 160; for (var x = -o; x < W / s; x += 160) g.fillRect(x * s, H - 90 * s, 84 * s, 5 * s);
      // Cọc tiêu và bụi cỏ bên đường
      lap(1, function () { for (var i = 0; i < 8; i++) { g.fillStyle = mau('#f7f4ee', me.dem * .6); g.fillRect(i * 250 + 40, 442, 9, 36); g.fillStyle = mau('#d92b1c', me.dem * .5); g.fillRect(i * 250 + 40, 442, 9, 10); } });
      g.fillStyle = mau(m.bui, me.dem); g.fillRect(0, H - 34 * s, W, 35 * s);
      lap(1.35, function () { g.beginPath(); for (var i = 0; i < 50; i++) { var x = i * 40, h = 9 + (i * 37 % 17); g.moveTo(x - 13, 570); g.quadraticCurveTo(x - 5, 566 - h, x + 9, 562 - h); g.quadraticCurveTo(x + 4, 566, x + 13, 570); } g.fill(); });
    };
    // Mỗi khung hình: dt giây, v đơn vị/giây
    me.buoc = function (dt, v) { me.t += dt; me.x += v * dt; if (me.p < 1) me.p = Math.min(1, me.p + dt / 1.5); me.dem += (me.demDich - me.dem) * Math.min(1, dt * 4); };
    me.co(); me.ve();
  }
  return { tao: function (el, id) { return new Canhve(el, id); }, NOI: NOI, mau: mau };
})();
