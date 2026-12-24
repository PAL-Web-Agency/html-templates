// Xếp lịch theo khoang. Lịch bận là SỐ LIỆU MẪU, sinh cố định theo ngày. Khi chạy thật, thay ban() bằng dữ liệu của gara.
var Lich = (function () {
  'use strict';
  var MO = 480, DONG = 1110; // 8:00 đến 18:30, tính bằng phút
  var KHOANG = [
    { ten: 'Khoang rửa 1', nhom: 'rua' },
    { ten: 'Khoang rửa 2', nhom: 'rua' },
    { ten: 'Cầu nâng', nhom: 'gara' },
    { ten: 'Phòng sơn', nhom: 'son' }
  ];
  var THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function ma(d) { return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()); }
  function doc(s) { var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return p ? new Date(+p[1], p[2] - 1, +p[3]) : null; }
  function cong(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function hienGio(p) { return Math.floor(p / 60) + ':' + hai(p % 60); }
  // Các quãng đã có xe của khoang k trong ngày
  function ban(ngay, k) {
    var s = (ngay.getFullYear() * 372 + ngay.getMonth() * 31 + ngay.getDate()) * 7 + k * 977;
    function ngau() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
    for (var j = 0; j < 4; j++) ngau();
    var ra = [], t = MO + 30 * Math.floor(ngau() * 4);
    var dai = KHOANG[k].nhom === 'son' ? [120, 240] : KHOANG[k].nhom === 'gara' ? [60, 90, 120] : [30, 60, 60, 90];
    while (t < DONG - 30) {
      var d = dai[Math.floor(ngau() * dai.length)];
      if (t + d <= DONG) ra.push([t, t + d]);
      t += d + 30 * (1 + Math.floor(ngau() * (KHOANG[k].nhom === 'son' ? 10 : 6)));
    }
    return ra;
  }
  function trong(ngay, k, a, b) { return b <= DONG && ban(ngay, k).every(function (q) { return b <= q[0] || a >= q[1]; }); }
  // Mốc sớm nhất còn nhận khách trong ngày
  function som(ngay) {
    var nay = new Date();
    if (ma(ngay) !== ma(nay)) return MO;
    return Math.max(MO, Math.ceil((nay.getHours() * 60 + nay.getMinutes() + 15) / 30) * 30);
  }
  // Làm sửa chữa trước, chăm sóc sơn, rồi rửa sau cùng. Trả về các chặng, hoặc null nếu không xếp được
  function xep(ngay, batDau, dv) {
    var t = batDau, chang = [], nhom = ['gara', 'son', 'rua'];
    var qua = dv.some(function (d) { return d.qua; });
    if (batDau < som(ngay)) return null;
    if (qua) return batDau <= 600 ? { qua: true, chang: [], xong: 1020 } : null;
    for (var i = 0; i < nhom.length; i++) {
      var lam = dv.filter(function (d) { return d.nhom === nhom[i]; });
      if (!lam.length) continue;
      var p = lam.reduce(function (s, d) { return s + d.phut; }, 0);
      var chon = -1;
      for (var k = 0; k < KHOANG.length && chon < 0; k++) if (KHOANG[k].nhom === nhom[i] && trong(ngay, k, t, t + p)) chon = k;
      if (chon < 0) return null;
      chang.push({ tu: t, den: t + p, khoang: KHOANG[chon].ten, viec: lam.map(function (d) { return d.ten; }) });
      t += p;
    }
    return { qua: false, chang: chang, xong: t };
  }
  return {
    MO: MO, DONG: DONG, KHOANG: KHOANG, THU: THU, ma: ma, doc: doc, cong: cong, gio: hienGio, ban: ban, som: som, xep: xep, trong: trong,
    ngan: function (d) { return d.getDate() + '/' + (d.getMonth() + 1); },
    ngay: function (d) { return THU[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1); }
  };
})();
