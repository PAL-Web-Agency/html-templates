/* Sơ đồ thửa đất vẽ từ số đo trong listings.js. Mặt đường luôn nằm bên trái,
   mũi tên Bắc tự xoay theo hướng mặt tiền. */
(function () {
  'use strict';
  var DIR = { 'Bắc': 0, 'Đông Bắc': 45, 'Đông': 90, 'Đông Nam': 135, 'Nam': 180, 'Tây Nam': 225, 'Tây': 270, 'Tây Bắc': 315 };
  function n(v) { return Number(v.toFixed(1)); }
  function pts(a) { return a.map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' '); }

  window.areaOf = function (l) { return Math.round((l.truoc + l.sau) / 2 * l.dai); };
  window.vn = function (v, d) { return v.toLocaleString('vi-VN', { maximumFractionDigits: d === undefined ? 2 : d }); };
  window.money = function (tr) { return tr >= 1000 ? vn(tr / 1000) + ' tỷ' : vn(tr, 1) + ' triệu'; };
  window.perM2 = function (l) {
    var v = l.gia / areaOf(l);
    return v >= 1 ? vn(v, 1) + ' triệu/m²' : vn(Math.round(v * 1000)) + ' nghìn/m²';
  };

  window.plotSVG = function (l) {
    var X = 58, CY = 122, s = Math.min(238 / l.dai, 118 / Math.max(l.truoc, l.sau));
    var f = l.truoc * s, b = l.sau * s, d = l.dai * s, R = X + d;
    var fill = l.loai === 'dat-vuon' ? 'vuon' : 'o', out = '', i, y, yb;
    // Thửa bên cạnh, xếp lên trên và xuống dưới theo đúng bề ngang
    for (i = 1; i < 9; i++) {
      y = CY - f / 2 - f * i; yb = CY - b / 2 - b * i;
      if (!l.goc && y + f > 0) out += '<polygon class="p-' + fill + '" points="' + pts([[X, y], [R, yb], [R, yb + b], [X, y + f]]) + '"/>';
      y = CY + f / 2 + f * (i - 1); yb = CY + b / 2 + b * (i - 1);
      if (y < 240) out += '<polygon class="p-' + fill + '" points="' + pts([[X, y], [R, yb], [R, yb + b], [X, y + f]]) + '"/>';
    }
    var top = l.goc ? CY - f / 2 : -10;
    if (l.suoi) {
      out += '<path class="p-cay" d="M' + n(R) + ' -5H365V245H' + n(R) + 'z"/><path class="p-nuoc" d="M' + n(R + 22) + ' -10C' + n(R + 4) + ' 60 ' + n(R + 44) + ' 120 ' + n(R + 20) + ' 180S' + n(R + 30) + ' 230 ' + n(R + 26) + ' 250"/>';
    } else {
      out += '<path class="p-' + (l.loai === 'nha' ? 'o' : 'vuon') + '" d="M' + n(R) + ' ' + n(top) + 'H365V245H' + n(R) + 'z"/>';
    }
    var quad = pts([[X, CY - f / 2], [R, CY - b / 2], [R, CY + b / 2], [X, CY + f / 2]]);
    var house = l.loai === 'nha' ? '<rect class="p-nha" x="' + n(X + d * .24) + '" y="' + n(CY - f / 2 + 5) + '" width="' + n(d * .5) + '" height="' + n(f - 10) + '"/>' : '';
    var side = l.goc ? '<text class="p-road" x="' + n(X + d / 2) + '" y="' + n((CY - f / 2) / 2 - 4) + '">Đường bên hông</text>' : '';
    var north = 270 - DIR[l.huong];
    var label = 'Sơ đồ thửa: mặt đường ' + vn(l.truoc) + ' m, sâu ' + vn(l.dai) + ' m, cạnh sau ' + vn(l.sau) + ' m, diện tích ' + vn(areaOf(l)) + ' m², hướng ' + l.huong;
    return '<svg class="plot" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + label + '">' +
      '<rect class="p-duong" width="360" height="240"/><path class="p-tim" d="M24 0V240"/>' + out +
      '<polygon class="p-ban" points="' + quad + '"/>' + house +
      '<text class="p-road" transform="translate(42 122) rotate(-90)">' + l.tenDuong + ' ' + vn(l.duong) + ' m</text>' + side +
      '<text class="p-dim" x="' + n(X + d / 2) + '" y="' + n(CY - (f + b) / 4 - 6) + '">' + vn(l.dai) + ' m</text>' +
      '<text class="p-dim p-dim--in" transform="translate(' + n(X + 15) + ' ' + CY + ') rotate(-90)">' + vn(l.truoc) + ' m</text>' +
      '<text class="p-dim p-dim--in" transform="translate(' + n(R - 7) + ' ' + CY + ') rotate(-90)">' + vn(l.sau) + ' m</text>' +
      '<text class="p-area" x="' + n(X + d / 2) + '" y="' + (CY + 8) + '">' + vn(areaOf(l)) + ' m²</text>' +
      '<g transform="translate(334 206)"><circle class="p-la" r="17"/><g transform="rotate(' + north + ')"><path class="p-kim" d="M0-13 5 5 0 2-5 5z"/></g></g>' +
      '</svg>';
  };

  // Khoanh thửa đất ngay trên ảnh flycam
  window.markSVG = function (l) {
    var v = l.ve, mid = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    var c = [(v[0][0] + v[1][0] + v[2][0] + v[3][0]) / 4, (v[0][1] + v[1][1] + v[2][1] + v[3][1]) / 4];
    function chip(p, t, big) {
      var w = t.length * (big ? 21 : 15) + 30, h = big ? 58 : 42;
      var x = Math.max(w / 2 + 8, Math.min(1192 - w / 2, p[0])), y = Math.max(h, Math.min(790 - h / 2, p[1]));
      return '<g class="k-chip' + (big ? ' k-chip--big' : '') + '" transform="translate(' + n(x) + ' ' + n(y) + ')"><rect x="' + -w / 2 + '" y="' + -h / 2 + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '"/><text y="' + (big ? 13 : 9) + '">' + t + '</text></g>';
    }
    return '<svg class="khoanh" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><polygon class="k-thua" pathLength="1" points="' + pts(v) + '"/>' +
      v.map(function (q) { return '<circle class="k-moc" cx="' + q[0] + '" cy="' + q[1] + '" r="9"/>'; }).join('') + chip(c, vn(areaOf(l)) + ' m²', true) +
      '<g class="k-do">' + chip(mid(v[0], v[1], .5), vn(l.truoc) + ' m') + chip(mid(v[1], v[2], .5), vn(l.dai) + ' m') + '</g></svg>';
  };

  window.cardHTML = function (l) {
    var fact = l.phong ? l.phong + ' phòng ngủ' : 'ngang ' + vn(l.truoc) + ' m';
    return '<li class="card-tin"><a href="chi-tiet.html?id=' + l.id + '"><span class="card-tin__media"><img src="assets/images/' + l.anh[0] + '.webp" alt="" width="1200" height="800" loading="lazy">' + (l.ve ? markSVG(l) : '') + '</span>' +
      '<span class="card-tin__body"><span class="card-tin__name">' + l.ten + '</span>' +
      '<span class="card-tin__facts">' + AREAS[l.khu] + ', ' + vn(areaOf(l)) + ' m², ' + fact + '</span>' +
      '<span class="card-tin__price">' + money(l.gia) + ' <small>' + perM2(l) + '</small></span></span></a>' +
      '<button class="btn-save" type="button" data-save="' + l.id + '" aria-label="Lưu tin ' + l.ten + '" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg></button></li>';
  };
})();
