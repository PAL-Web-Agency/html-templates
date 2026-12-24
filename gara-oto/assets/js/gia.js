// Bảng giá dùng chung cho cả web. Đổi giá, thêm dịch vụ chỉ sửa file này. Giá là SỐ LIỆU MẪU.
var Gia = (function () {
  'use strict';
  // dai: chiều dài thật (mét), để vẽ xe đúng tỉ lệ với nhau
  var XE = [
    { id: 'nho', ten: 'Xe nhỏ', vd: 'Morning, i10, Wigo', anh: 'xe-nho', w: 1000, h: 387, dai: 4.0 },
    { id: 'sedan', ten: 'Sedan', vd: 'Vios, Accent, Mazda3', anh: 'xe-sedan', w: 1000, h: 307, dai: 4.7 },
    { id: 'cuv', ten: 'Gầm cao 5 chỗ', vd: 'Kona, Creta, CX-5', anh: 'xe-cuv', w: 1000, h: 429, dai: 4.2 },
    { id: '7cho', ten: 'Xe 7 chỗ', vd: 'Fortuner, Pajero Sport, Innova', anh: 'xe-7cho', w: 1000, h: 431, dai: 4.7 },
    { id: 'bantai', ten: 'Bán tải', vd: 'Triton, Ranger, Hilux', anh: 'xe-bantai', w: 1000, h: 346, dai: 5.3 }
  ];
  // phut: thời gian làm. gia: theo đúng thứ tự XE ở trên. qua: 1 = giữ xe qua đêm
  var NHOM = [
    { id: 'rua', ten: 'Rửa và dọn xe', dv: [
      { id: 'rua-nhanh', ten: 'Rửa nhanh', mo: 'Xịt gầm, phủ bọt tuyết, rửa tay, lau khô.', phut: 30, gia: [80, 90, 100, 120, 130] },
      { id: 'rua-ky', ten: 'Rửa kỹ', mo: 'Rửa nhanh, thêm hút bụi, lau taplo, rửa mâm và dưỡng lốp.', phut: 60, gia: [150, 170, 190, 220, 240] },
      { id: 'khoang-may', ten: 'Vệ sinh khoang máy', mo: 'Che phần điện, làm sạch dầu bụi bằng hơi nước, dưỡng nhựa.', phut: 60, gia: [350, 350, 400, 450, 450] }
    ] },
    { id: 'son', ten: 'Chăm sóc sơn, nội thất', dv: [
      { id: 'o-kinh', ten: 'Tẩy ố kính', mo: 'Xóa vệt nước cứng bám trên kính lái và kính sườn.', phut: 60, gia: [300, 300, 350, 400, 400] },
      { id: 'noi-that', ten: 'Dọn nội thất', mo: 'Giặt ghế, trần, thảm. Làm sạch khe gió, khử mùi.', phut: 240, gia: [1200, 1400, 1600, 1900, 1800] },
      { id: 'danh-bong', ten: 'Đánh bóng sơn', mo: 'Tẩy bụi sắt, xóa xước xoáy, phủ một lớp wax.', phut: 300, gia: [1500, 1700, 1900, 2200, 2300] },
      { id: 'ceramic', ten: 'Phủ ceramic', mo: 'Đánh bóng rồi phủ ceramic hai lớp. Giữ xe lại một đêm cho lớp phủ khô.', phut: 600, qua: 1, gia: [4500, 5200, 5900, 6800, 7000] }
    ] },
    { id: 'gara', ten: 'Bảo dưỡng, sửa chữa', dv: [
      { id: 'kiem-tra', ten: 'Kiểm tra tổng quát', mo: 'Đọc lỗi, xem gầm, phanh, lốp, ắc quy và báo lại bằng ảnh.', phut: 45, gia: [150, 150, 150, 200, 200] },
      { id: 'thay-dau', ten: 'Thay dầu và lọc dầu', mo: 'Dầu tổng hợp, đã gồm lọc dầu và công thay.', phut: 45, gia: [550, 650, 750, 950, 1100] },
      { id: 'loc-gio', ten: 'Thay hai lọc gió', mo: 'Lọc gió động cơ và lọc gió điều hòa, đã gồm vật tư.', phut: 30, gia: [350, 400, 450, 550, 550] },
      { id: 'lop', ten: 'Đảo lốp, cân bằng động', mo: 'Đảo bốn bánh, cân lại, chỉnh áp suất.', phut: 45, gia: [200, 200, 250, 300, 300] },
      { id: 'phanh', ten: 'Vệ sinh phanh', mo: 'Tháo bốn bánh, làm sạch cùm phanh, đo độ dày má phanh.', phut: 60, gia: [300, 300, 350, 400, 400] },
      { id: 'dieu-hoa', ten: 'Bảo dưỡng điều hòa', mo: 'Vệ sinh dàn lạnh, kiểm tra rò rỉ, nạp lại ga.', phut: 90, gia: [600, 650, 700, 900, 850] }
    ] }
  ];
  var theoMa = {};
  NHOM.forEach(function (n) { n.dv.forEach(function (d) { d.nhom = n.id; theoMa[d.id] = d; }); });
  // Rửa kỹ đã gồm rửa nhanh, ceramic đã gồm đánh bóng: chọn cái này thì bỏ cái kia
  var TRUNG = [['rua-nhanh', 'rua-ky'], ['danh-bong', 'ceramic']];

  function tien(k) { return String(k * 1000).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ'; }
  function gio(p, qua) {
    if (qua) return 'Giữ xe 1 đêm';
    var h = Math.floor(p / 60), m = p % 60;
    return (h ? h + ' giờ' : '') + (h && m ? ' ' : '') + (m ? m + ' phút' : '');
  }
  // Giỏ dịch vụ, giữ khi chuyển trang
  var KHOA = 'pal-gara';
  var gio_ = { xe: 'cuv', dv: ['rua-ky'] };
  try {
    var cu = JSON.parse(localStorage.getItem(KHOA));
    if (cu && XE.some(function (x) { return x.id === cu.xe; }) && Array.isArray(cu.dv)) gio_ = { xe: cu.xe, dv: cu.dv.filter(function (d) { return theoMa[d]; }) };
  } catch (e) { /* trình duyệt chặn lưu trữ thì dùng mặc định */ }
  function luu() {
    try { localStorage.setItem(KHOA, JSON.stringify(gio_)); } catch (e) { /* bỏ qua */ }
    jQuery(document).trigger('gio:doi');
  }
  function viTri(id) { for (var i = 0; i < XE.length; i++) if (XE[i].id === id) return i; return 0; }
  return {
    XE: XE, NHOM: NHOM, dv: function (id) { return theoMa[id]; }, tien: tien, gio: gio,
    xe: function () { return XE[viTri(gio_.xe)]; },
    stt: function () { return viTri(gio_.xe); },
    chon: function () { return gio_.dv.map(function (d) { return theoMa[d]; }); },
    co: function (id) { return gio_.dv.indexOf(id) > -1; },
    doiXe: function (id) { gio_.xe = id; luu(); },
    bat: function (id, on) {
      var dv = gio_.dv.filter(function (d) { return d !== id; });
      if (on) {
        TRUNG.forEach(function (c) { if (c.indexOf(id) > -1) dv = dv.filter(function (d) { return c.indexOf(d) < 0; }); });
        dv.push(id);
      }
      gio_.dv = dv; luu();
    },
    gia: function (d) { return d.gia[viTri(gio_.xe)]; },
    tong: function () { var i = viTri(gio_.xe); return gio_.dv.reduce(function (t, d) { return t + theoMa[d].gia[i]; }, 0); },
    tongGio: function () { return gio(gio_.dv.reduce(function (t, d) { return t + theoMa[d].phut; }, 0), gio_.dv.some(function (d) { return theoMa[d].qua; })); }
  };
})();
