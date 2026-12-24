// Danh sách váy cho thuê. Thêm 1 object là váy tự hiện ở trang chủ (6 mẫu đầu), trang váy và bộ lọc.
// dang: xoe | chu-a | duoi-ca | suong | ao-dai. gia: giá thuê ngày cưới (đồng). SỐ LIỆU MẪU.
(function (root) {
  'use strict';
  var DANG = { 'xoe': 'Dáng xòe', 'chu-a': 'Dáng chữ A', 'duoi-ca': 'Đuôi cá', 'suong': 'Dáng suông', 'ao-dai': 'Áo dài' };
  var VAY = [
    { ma: 'V01', ten: 'Satin xòe cúp ngực', dang: 'xoe', gia: 3500000, size: 'S, M', anh: 'studio-xam', mo: 'Satin dày, đứng phom, xếp nếp lớn ở tà. Không ren, không đính đá.' },
    { ma: 'V02', ten: 'Hoa nổi tay bồng', dang: 'chu-a', gia: 4200000, size: 'S, M, L', anh: 'vay-hoa-noi', mo: 'Hoa vải đính tay ở ngực, tay voan rời, tháo ra được khi đi bàn.' },
    { ma: 'V03', ten: 'Đuôi cá ren lưng trần', dang: 'duoi-ca', gia: 3900000, size: 'S, M', anh: 'vay-duoi-ca-ren', mo: 'Ren phủ toàn thân, khoét lưng sâu, đuôi dài vừa phải.' },
    { ma: 'V04', ten: 'Công chúa voan nhiều lớp', dang: 'xoe', gia: 4500000, size: 'M, L', anh: 'vay-cong-chua', mo: 'Tùng rất rộng, hợp sân khấu lớn. Có nơ to phía sau.' },
    { ma: 'V05', ten: 'Satin trễ vai', dang: 'chu-a', gia: 2800000, size: 'S, M, L', anh: 'vay-satin-tre-vai', mo: 'Trơn hoàn toàn, nhẹ, dễ đi lại. Hợp tiệc nhỏ và chụp ngoại cảnh.' },
    { ma: 'V06', ten: 'Áo dài đỏ trơn', dang: 'ao-dai', gia: 900000, size: 'S, M, L, XL', anh: 'ao-dai-do', mo: 'Lụa đỏ, cổ thêu hoa nhỏ, kèm mấn cùng màu.' },
    { ma: 'V07', ten: 'Đuôi cá trơn lưng ren', dang: 'duoi-ca', gia: 3600000, size: 'S, M', anh: 'doi-thong', mo: 'Thân trơn ôm dáng, lưng ren mỏng, đuôi xòe tròn khi trải ra.' },
    { ma: 'V08', ten: 'Ren tay bồng', dang: 'suong', gia: 3200000, size: 'S, M', anh: 'vay-ren-tay-bong', mo: 'Ren lá thêu trên voan trong, tay phồng bo cổ tay.' },
    { ma: 'V09', ten: 'Đuôi dài màu kem', dang: 'xoe', gia: 5200000, size: 'M', anh: 'vay-duoi-dai', mo: 'Lót màu kem hồng, ren viền chân váy, đuôi dài khoảng hai mét.' },
    { ma: 'V10', ten: 'Áo dài trắng cưới', dang: 'ao-dai', gia: 1100000, size: 'S, M, L', anh: 'ao-dai-trang', mo: 'Áo dài trắng cổ đứng, mặc lễ gia tiên hoặc đón khách.' },
    { ma: 'V11', ten: 'Ren hai dây', dang: 'suong', gia: 2600000, size: 'S, M', anh: 'vay-ren-hai-day', mo: 'Dây mảnh, ren đắp ở ngực, chân váy voan mềm.' },
    { ma: 'V12', ten: 'Áo dài gấm đỏ', dang: 'ao-dai', gia: 1200000, size: 'S, M, L', anh: 'ao-dai-gam', mo: 'Gấm đỏ dệt hoa chìm, tay lỡ, quần đen.' }
  ];

  function tien(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ'; }
  function tim(ma) { return VAY.filter(function (v) { return v.ma === ma; })[0]; }

  // LỊCH MẪU: khoảng 1/3 số váy kín trong mỗi tuần. Chạy thật thì thay bằng lịch thuê từ máy chủ.
  function conTrong(vay, date) {
    var week = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5 + 3) / 7);
    return (week * 5 + parseInt(vay.ma.slice(1), 10) * 7) % 10 > 2;
  }

  root.Vay = { DANG: DANG, VAY: VAY, tien: tien, tim: tim, conTrong: conTrong };
})(window);
