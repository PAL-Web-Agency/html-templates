// Dữ liệu xe, chuyến đi và cách tính tiền. GIÁ VÀ LỊCH BẬN LÀ SỐ LIỆU MẪU: sửa ngay trong file này khi chạy thật.
var Xe = (function () {
  'use strict';
  // gia: đồng/ngày thường. lit: lít nhiên liệu mỗi 100 km. w, h: cỡ ảnh trong assets/images
  var XE = [
    { id: 'nho', ten: 'Hatchback 5 chỗ', gia: 550000, lit: 5.5, cho: 5, vali: 1, so: 'Số tự động', dau: 'Xăng', anh: 'xe-nho', w: 1000, h: 387, dai: 74, hop: 'Đi phố, đi hai người', mo: 'Gọn, dễ xoay trong ngõ và dễ tìm chỗ đỗ. Hợp với cặp đôi hoặc người đi công tác ngắn ngày.', co: ['Màn hình kết nối điện thoại', 'Camera lùi', 'Cảm biến lùi', 'Điều hòa'] },
    { id: 'sedan', ten: 'Sedan 5 chỗ', gia: 750000, lit: 6.2, cho: 5, vali: 3, so: 'Số tự động', dau: 'Xăng', anh: 'xe-sedan', w: 1000, h: 307, dai: 86, hop: 'Đi đường dài, đi công việc', mo: 'Êm trên quốc lộ, cốp kín để vừa vali của bốn người. Lịch sự khi đi gặp khách hoặc đi cưới.', co: ['Ga tự động', 'Camera lùi', 'Điều hòa hàng ghế sau', 'Cốp đóng kín'] },
    { id: 'cuv', ten: 'Gầm cao 5 chỗ', gia: 850000, lit: 6.8, cho: 5, vali: 2, so: 'Số tự động', dau: 'Xăng', anh: 'xe-cuv', w: 1000, h: 429, dai: 78, hop: 'Đi đèo, đường xấu vừa phải', mo: 'Ngồi cao, dễ quan sát. Đi đèo hoặc đường vào rẫy không lo chạm gầm như xe con.', co: ['Camera lùi', 'Cảnh báo điểm mù', 'Giá nóc', 'Hỗ trợ xuống dốc'] },
    { id: 'bay', ten: 'SUV 7 chỗ', gia: 1100000, lit: 8, cho: 7, vali: 4, so: 'Số tự động', dau: 'Dầu', anh: 'xe-7cho', w: 1000, h: 421, dai: 88, hop: 'Gia đình có ông bà, trẻ nhỏ', mo: 'Đủ chỗ cho cả nhà, gập hàng ghế ba là có thêm chỗ để đồ cắm trại hoặc xe đẩy em bé.', co: ['Ba hàng ghế', 'Điều hòa hai dàn', 'Giá nóc', 'Móc ghế trẻ em'] },
    { id: 'bantai', ten: 'Bán tải 5 chỗ', gia: 1000000, lit: 8.5, cho: 5, vali: 6, so: 'Số tự động, hai cầu', dau: 'Dầu', anh: 'xe-bantai', w: 1000, h: 346, dai: 96, hop: 'Đường đất, chở đồ cồng kềnh', mo: 'Thùng sau chở được xe đạp, lều trại hoặc nông cụ. Hai cầu để đi đường đất mùa mưa.', co: ['Hai cầu', 'Khóa vi sai', 'Bạt phủ thùng', 'Camera lùi'] },
    { id: 'sang', ten: 'SUV cao cấp 5 chỗ', gia: 2800000, lit: 9.5, cho: 5, vali: 4, so: 'Số tự động', dau: 'Xăng', anh: 'xe-sang', w: 1700, h: 640, dai: 90, hop: 'Đón khách, sự kiện, ngày cưới', mo: 'Dành cho dịp cần chỉn chu. Nên đặt trước ba ngày để chúng tôi chuẩn bị xe.', co: ['Ghế da chỉnh điện', 'Cửa sổ trời', 'Camera quanh xe', 'Cốp điện'] }
  ];
  // km: đường bộ một chiều từ Ea Drăng, làm tròn. ngay: số ngày của chuyến trọn gói có tài xế
  var DEN = [
    { id: 'buon-ma-thuot', ten: 'Buôn Ma Thuột', km: 76, lai: '1 giờ 45', ngay: 1 },
    { id: 'ho-lak', ten: 'Hồ Lắk', km: 112, lai: '2 giờ 30', ngay: 1 },
    { id: 'nha-trang', ten: 'Nha Trang', km: 198, lai: '4 giờ 30', ngay: 2 },
    { id: 'mang-den', ten: 'Măng Đen', km: 205, lai: '4 giờ 30', ngay: 2 },
    { id: 'quy-nhon', ten: 'Quy Nhơn', km: 243, lai: '5 giờ', ngay: 2 },
    { id: 'da-lat', ten: 'Đà Lạt', km: 244, lai: '5 giờ 30', ngay: 2 }
  ];
  var PHI = { taiXe: 500000, giao: 100000, cuoiTuan: .1, tu3: .05, tu7: .1, litXang: 20000 };
  var THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  function tim(ds, id) { for (var i = 0; i < ds.length; i++) if (ds[i].id === id) return ds[i]; return null; }
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function ma(d) { return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()); }
  function doc(s) { var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return p ? new Date(+p[1], p[2] - 1, +p[3]) : null; }
  function cong(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function homNay() { return cong(new Date(), 0); }
  function tien(n) { return String(Math.round(n / 1000) * 1000).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ'; }
  function ngay(d) { return THU[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }

  // Ngày xe đã có người giữ: số liệu mẫu, cố định theo từng xe
  function ban(id, d) {
    var so = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    var k = XE.indexOf(tim(XE, id)), tuan = Math.floor((so + k * 3) / 9), o = (so + k * 3) % 9;
    var dau = (tuan * 7 + k * 5) % 6, dai = 1 + (tuan * 5 + k) % 3;
    return o >= dau && o < dau + dai;
  }
  function banTrong(id, a, b) { for (var d = a; d < b; d = cong(d, 1)) if (ban(id, d)) return d; return null; }
  // Quãng n ngày trống đầu tiên của xe, tính từ ngày d
  function trongTu(id, d, n) { for (var i = 0; i < 120 && banTrong(id, d, cong(d, n)); i++) d = cong(d, 1); return d; }

  /* --- Chuyến đang chọn: dùng chung mọi trang, nhớ trong phiên --- */
  var KEY = 'pal-xe-du-lich', c = {};
  try { c = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { c = {}; }
  var q = new URLSearchParams(location.search);
  if (tim(XE, q.get('xe'))) c.xe = q.get('xe');
  if (/^[01]$/.test(q.get('tai') || '')) c.tai = q.get('tai') === '1';
  function chuan() {
    if (!tim(XE, c.xe)) c.xe = 'cuv';
    var a = doc(c.nhan), b = doc(c.tra);
    if (!a || !b || a < homNay() || b <= a) { a = trongTu(c.xe, cong(homNay(), 1), 2); c.nhan = ma(a); c.tra = ma(cong(a, 2)); }
  }
  chuan();
  function dat(moi) {
    for (var k in moi) c[k] = moi[k];
    chuan();
    try { sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* trình duyệt chặn lưu trữ: bỏ qua */ }
    jQuery(document).trigger('chuyen:doi', [moi]);
  }
  function tinh() {
    var x = tim(XE, c.xe), a = doc(c.nhan), b = doc(c.tra), n = 0, thue = 0, them = 0;
    for (var d = a; d < b; d = cong(d, 1)) { n++; thue += x.gia; if (d.getDay() === 0 || d.getDay() === 6) them += x.gia * PHI.cuoiTuan; }
    var giam = n >= 7 ? PHI.tu7 : n >= 3 ? PHI.tu3 : 0;
    var dong = [{ ten: 'Thuê xe ' + n + ' ngày', tien: thue }];
    if (them) dong.push({ ten: 'Thứ bảy, chủ nhật', tien: them });
    if (giam) dong.push({ ten: 'Giảm ' + giam * 100 + '% từ ' + (n >= 7 ? 7 : 3) + ' ngày', tien: -(thue + them) * giam });
    if (c.tai) dong.push({ ten: 'Tài xế ' + n + ' ngày', tien: PHI.taiXe * n });
    if (c.giao) dong.push({ ten: 'Giao và nhận xe tận nơi', tien: PHI.giao });
    return { xe: x, nhan: a, tra: b, ngay: n, tai: !!c.tai, dong: dong, tong: dong.reduce(function (s, d) { return s + d.tien; }, 0), ban: banTrong(x.id, a, b) };
  }
  // Giá trọn gói có tài xế: xe, tài xế, nhiên liệu đi về, làm tròn lên 50.000đ
  function tronGoi(x, d) { return Math.ceil((d.ngay * (x.gia + PHI.taiXe) + d.km * 2 / 100 * x.lit * PHI.litXang) / 50000) * 50000; }
  function hinh(x, lop) { return '<img class="' + (lop || '') + '" src="assets/images/' + x.anh + '.webp" width="' + x.w + '" height="' + x.h + '" alt="' + x.ten + ' nhìn từ bên hông">'; }
  return { XE: XE, DEN: DEN, PHI: PHI, xe: function (id) { return tim(XE, id); }, chon: function () { return c; }, dat: dat, tinh: tinh, tronGoi: tronGoi, hinh: hinh, ban: ban, banTrong: banTrong, trongTu: trongTu, tien: tien, ngay: ngay, ma: ma, doc: doc, cong: cong, homNay: homNay };
})();
