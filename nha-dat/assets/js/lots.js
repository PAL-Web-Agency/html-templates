/* Khu phân lô mẫu. Mỗi lô: mã, ngang mặt đường (m), trạng thái (con / giu / ban).
   Tọa độ tính theo mét rồi nhân tỉ lệ K. Dãy C phía sau lượn theo suối nên chiều sâu mỗi lô khác nhau. */
(function () {
  'use strict';
  var K = 9, X0 = 10, D = 18;
  var ROWS = [
    { ma: 'C', y: 20, price: 7.5, duong: 'Đường nội khu 8 m', w: [8, 6, 6, 6, 7, 7, 6, 6, 8], st: 'con ban con giu ban con con ban con' },
    { ma: 'B', y: 46, price: 6.8, duong: 'Đường nội khu 8 m', w: [8, 6, 6, 6, 7, 7, 6, 6, 8], st: 'ban con con ban giu con ban con con' },
    { ma: 'A', y: 64, price: 9.2, duong: 'Đường Trần Quốc Toản 12 m', w: [8, 6, 6, 6, 7, 7, 6, 6, 8], st: 'giu ban ban con con ban con giu ban' }
  ];
  var ST = { con: 'Còn', giu: 'Đang giữ chỗ', ban: 'Đã bán' };
  function back(x) { return 5 + 2.6 * Math.sin((x - 6) / 11); } // mép suối của dãy C
  var lots = [];
  ROWS.forEach(function (r) {
    var x = X0, st = r.st.split(' ');
    r.w.forEach(function (w, i) {
      var t1 = r.ma === 'C' ? back(x) : r.y, t2 = r.ma === 'C' ? back(x + w) : r.y;
      var bot = r.ma === 'C' ? 38 : r.y + D, corner = i === 0 || i === r.w.length - 1;
      var s = Math.round(w * (bot - (t1 + t2) / 2));
      var dg = r.price * (corner ? 1.08 : 1);
      lots.push({ ma: r.ma + (i + 1), w: w, sau: (bot - t1 + bot - t2) / 2, s: s, gia: Math.round(s * dg / 10) * 10, st: st[i], goc: corner, duong: r.duong,
        p: [[x, t1], [x + w, t2], [x + w, bot], [x, bot]] });
      x += w;
    });
  });
  function px(a) { return a.map(function (q) { return (q[0] * K).toFixed(1) + ',' + (q[1] * K).toFixed(1); }).join(' '); }

  function mapSVG(live) {
    var suoi = 'M-20 ' + (back(-2) - 6) * K, x;
    for (x = 0; x <= 104; x += 4) suoi += 'L' + x * K + ' ' + ((back(x) - 3.6) * K).toFixed(1);
    var bo = 'M0 0H936V' + (38 * K) + 'H' + 78 * K + 'V' + (back(78) * K).toFixed(1);
    for (x = 76; x >= 0; x -= 4) bo += 'L' + x * K + ' ' + (back(x) * K).toFixed(1);
    var out = '<path d="' + bo + 'z" fill="#c2ddb4"/><path d="' + suoi + '" fill="none" stroke="#acd6ea" stroke-width="30"/>' +
      '<path d="M' + 78 * K + ' ' + 46 * K + 'H936V' + 82 * K + 'H' + 78 * K + 'z" fill="#c2ddb4"/>' +
      '<path d="M0 ' + 88 * K + 'H936" stroke="#aab6ab" stroke-width="2" stroke-dasharray="16 12"/>' +
      '<text class="l-ten" x="360" y="' + 42.6 * K + '">Đường nội khu 8 m</text><text class="l-ten" x="360" y="' + 86.6 * K + '">Đường Trần Quốc Toản 12 m</text>' +
      '<text class="l-ten" transform="translate(' + 5.6 * K + ' ' + 50 * K + ') rotate(-90)">Đường bên hông 8 m</text>' +
      '<text x="' + 91 * K + '" y="' + 64 * K + '">Công viên</text><text x="' + 91 * K + '" y="' + 24 * K + '">Cây xanh ven suối</text>';
    lots.forEach(function (l) {
      var cx = (l.p[0][0] + l.w / 2) * K, cy = (l.p[2][1] - 9) * K;
      out += '<g class="lot is-' + l.st + '"' + (live ? ' data-lot="' + l.ma + '" role="button" tabindex="0" aria-label="Lô ' + l.ma + ', ' + vn(l.s) + ' m², ' + ST[l.st] + '"' : '') + '><polygon points="' + px(l.p) + '"/>' +
        '<text x="' + cx + '" y="' + cy.toFixed(1) + '">' + l.ma + '</text>' + (live ? '<text style="font-size:12px;font-weight:500" x="' + cx + '" y="' + (cy + 17).toFixed(1) + '">' + vn(l.s) + ' m²</text>' : '') + '</g>';
    });
    return '<svg class="lotmap" viewBox="0 0 936 828" ' + (live ? 'role="group"' : 'role="img"') + ' aria-label="Sơ đồ phân lô">' + out + '</svg>';
  }
  window.LOTS = { list: lots, svg: mapSVG, st: ST };
})();
