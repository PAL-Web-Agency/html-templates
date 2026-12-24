// Dữ liệu xe, điểm đến và cách tính tiền. GIÁ VÀ LỊCH BẬN LÀ SỐ LIỆU MẪU: sửa ngay trong file này khi chạy thật.
var Xe = (function () {
  'use strict';
  // gia: đồng/ngày thường. lit: lít xăng (dầu) mỗi 100 km. taiXe: true = chỉ cho thuê kèm tài xế
  var XE = [
    { id: 'nho', ten: 'Xe nhỏ 5 chỗ', vd: 'cỡ Kia Morning, Hyundai i10', gia: 550000, lit: 5.5, cho: 5, vali: 1, so: 'Số tự động', mau: '#f4c531', nen: '#1d5fa8', hop: 'Đi phố, đi hai người. Dễ đỗ, ít tốn xăng.' },
    { id: 'sedan', ten: 'Sedan 5 chỗ', vd: 'cỡ Toyota Vios, Honda City', gia: 750000, lit: 6.2, cho: 5, vali: 3, so: 'Số tự động', mau: '#f7f4ee', nen: '#d92b1c', hop: 'Đường quốc lộ êm, cốp kín để được vali cho bốn người.' },
    { id: 'mpv', ten: 'Gia đình 7 chỗ', vd: 'cỡ Mitsubishi Xpander, Toyota Veloz', gia: 900000, lit: 7, cho: 7, vali: 3, so: 'Số tự động', mau: '#19a08f', nen: '#ffc53d', hop: 'Nhà có trẻ nhỏ và ông bà. Gập hàng ba là có chỗ cho đồ cắm trại.' },
    { id: 'suv', ten: 'SUV 7 chỗ', vd: 'cỡ Toyota Fortuner, Hyundai Santa Fe', gia: 1300000, lit: 8.5, cho: 7, vali: 4, so: 'Số tự động', mau: '#2c3350', nen: '#ff8a4c', hop: 'Leo đèo khỏe, gầm cao, ngồi đủ bảy người vẫn thoải mái.' },
    { id: 'bantai', ten: 'Bán tải', vd: 'cỡ Ford Ranger, Mitsubishi Triton', gia: 1000000, lit: 8.5, cho: 5, vali: 6, so: 'Số tự động, hai cầu', mau: '#e4572e', nen: '#0b5d63', hop: 'Đường rẫy, đường đất, chở xe đạp hoặc lều trại sau thùng.' },
    { id: 'van', ten: 'Xe 16 chỗ', vd: 'cỡ Ford Transit, Hyundai Solati', gia: 1500000, lit: 10, cho: 16, vali: 10, so: 'Có tài xế lái', mau: '#ffffff', nen: '#7b2d4f', taiXe: true, hop: 'Đoàn công ty, họ hàng đi cưới, đi lễ. Luôn có tài xế đi cùng.' }
  ];
  // km: đường bộ một chiều từ Ea Drăng, làm tròn
  var DEN = [
    { id: 'ho-lak', ten: 'Hồ Lắk', km: 112, lai: '2 giờ 30', ngay: 2 },
    { id: 'nha-trang', ten: 'Nha Trang', km: 198, lai: '4 giờ 30', ngay: 3 },
    { id: 'mang-den', ten: 'Măng Đen', km: 205, lai: '4 giờ 30', ngay: 2 },
    { id: 'quy-nhon', ten: 'Quy Nhơn', km: 243, lai: '5 giờ', ngay: 3 },
    { id: 'da-lat', ten: 'Đà Lạt', km: 244, lai: '5 giờ 30', ngay: 3 }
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

  /* --- Chuyến đang chọn: dùng chung mọi trang, nhớ trong phiên --- */
  var KEY = 'pal-thue-xe', c = {};
  try { c = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { c = {}; }
  var q = new URLSearchParams(location.search);
  if (tim(XE, q.get('xe'))) c.xe = q.get('xe');
  if (tim(DEN, q.get('den'))) c.den = q.get('den');
  if (!tim(XE, c.xe)) c.xe = 'mpv';
  if (!tim(DEN, c.den)) c.den = 'ho-lak';
  // Mặc định: cuối tuần tới, nếu xe bận thì lùi tới quãng trống gần nhất
  function goiY() {
    var n = tim(DEN, c.den).ngay, d = cong(homNay(), 1);
    while (d.getDay() !== 6) d = cong(d, 1);
    for (var i = 0; i < 60 && banTrong(c.xe, d, cong(d, n)); i++) d = cong(d, i < 6 ? 7 : 1);
    c.nhan = ma(d); c.tra = ma(cong(d, n));
  }
  function chuan() {
    var a = doc(c.nhan), b = doc(c.tra);
    if (!a || !b || a < homNay() || b <= a) goiY();
    // Xe bắt buộc có tài xế thì tự bật; đổi sang xe khác thì trả về lựa chọn trước đó
    if (tim(XE, c.xe).taiXe) { if (!c.ep) { c.truoc = !!c.tai; c.ep = true; } c.tai = true; }
    else if (c.ep) { c.tai = c.truoc; c.ep = false; }
  }
  chuan();
  function dat(moi) {
    for (var k in moi) c[k] = moi[k];
    chuan();
    try { sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* trình duyệt chặn lưu trữ: bỏ qua */ }
    jQuery(document).trigger('chuyen:doi', [moi]);
  }
  function tinh() {
    var x = tim(XE, c.xe), den = tim(DEN, c.den), a = doc(c.nhan), b = doc(c.tra), n = 0, thue = 0, them = 0;
    for (var d = a; d < b; d = cong(d, 1)) { n++; thue += x.gia; if (d.getDay() === 0 || d.getDay() === 6) them += x.gia * PHI.cuoiTuan; }
    var giam = n >= 7 ? PHI.tu7 : n >= 3 ? PHI.tu3 : 0;
    var dong = [{ ten: 'Thuê xe ' + n + ' ngày', tien: thue }];
    if (them) dong.push({ ten: 'Thứ bảy, chủ nhật', tien: them });
    if (giam) dong.push({ ten: 'Đi từ ' + (n >= 7 ? 7 : 3) + ' ngày, bớt ' + giam * 100 + '%', tien: -(thue + them) * giam });
    if (c.tai) dong.push({ ten: 'Tài xế ' + n + ' ngày', tien: PHI.taiXe * n });
    if (c.giao) dong.push({ ten: 'Giao và nhận xe tận nhà', tien: PHI.giao });
    return { xe: x, den: den, nhan: a, tra: b, ngay: n, dong: dong, tong: dong.reduce(function (s, d) { return s + d.tien; }, 0), xang: den.km * 2 / 100 * x.lit * PHI.litXang, ban: banTrong(x.id, a, b) };
  }

  /* --- Hình xe vẽ nhìn ngang, đầu xe quay sang phải. viewBox 440 x 170, mặt đường ở y = 162 --- */
  var HINH = {
    nho: { r: 27, cy: 135, x: [104, 316], than: 'M40 130 37 98C38 78 56 46 86 42L188 38C222 38 252 60 276 84L342 95C366 100 377 112 377 128V138Q376 145 367 145H50Q41 145 40 130Z', kinh: ['M60 85C64 66 76 54 94 52L144 50V85Z', 'M153 50 190 49C214 50 236 66 253 85H153Z'], cua: [148, 262], den: [360, 106], duoi: [38, 98], guong: 246 },
    sedan: { r: 28, cy: 134, x: [98, 338], than: 'M14 128C11 110 16 97 30 93L92 86C122 60 144 46 182 44H232C266 44 290 64 316 86L386 97C410 102 422 112 423 128V138Q422 145 413 145H24Q15 145 14 128Z', kinh: ['M114 86C132 67 150 55 180 53H206V86Z', 'M215 53H232C258 54 276 69 295 86H215Z'], cua: [210, 304], den: [402, 108], duoi: [15, 104], guong: 286 },
    mpv: { r: 29, cy: 133, x: [94, 342], than: 'M18 130 16 92C18 64 34 40 62 36L226 32C264 32 294 56 320 82L390 94C414 98 425 110 425 126V137Q424 145 415 145H28Q18 145 18 130Z', kinh: ['M36 82C38 62 48 48 68 46L112 44V82Z', 'M121 44 198 42V82H121Z', 'M207 42 226 41C254 42 276 60 297 82H207Z'], cua: [116, 203, 304], den: [402, 104], duoi: [17, 84], guong: 290 },
    suv: { r: 33, cy: 129, x: [94, 338], than: 'M18 126V82C20 52 34 34 60 31L220 28C254 28 282 48 304 73L388 82C413 86 424 98 425 116V132Q424 141 414 141H28Q18 141 18 126Z', kinh: ['M34 74C36 54 46 42 66 40L108 39V74Z', 'M117 39 194 37V74H117Z', 'M203 37 220 36C246 37 266 54 284 74H203Z'], cua: [112, 198, 292], den: [402, 94], duoi: [18, 78], guong: 278, nhua: 1, gia: 1 },
    bantai: { r: 34, cy: 128, x: [84, 342], than: 'M10 126V82L150 79 159 42Q162 31 174 30L250 28C276 29 298 52 314 75L394 83C418 87 428 98 428 116V130Q427 139 416 139H22Q10 139 10 126Z', kinh: ['M167 74 173 45Q175 40 182 40L220 38V74Z', 'M229 38 250 37C268 39 282 56 294 74H229Z'], cua: [155, 224, 302], den: [406, 95], duoi: [10, 88], guong: 288, nhua: 1 },
    van: { r: 27, cy: 135, x: [90, 352], than: 'M10 130V30Q11 8 34 7L318 7C348 9 368 42 383 77L414 90C428 96 432 106 432 120V136Q431 145 421 145H22Q10 145 10 130Z', kinh: ['M24 72V32Q25 25 33 25H88V72Z', 'M97 25H164V72H97Z', 'M173 25H240V72H173Z', 'M249 25H270V72H249Z', 'M281 25H316C334 27 348 48 359 72H281Z'], cua: [168, 276, 366], den: [406, 100], duoi: [10, 90], guong: 356 }
  };
  var dem = 0;
  function ve(id, lop) {
    var x = tim(XE, id), h = HINH[id], u = 'x' + (++dem), s = '';
    s += '<svg class="xe ' + (lop || '') + '" viewBox="0 0 440 170" aria-hidden="true" focusable="false"><defs><clipPath id="' + u + '"><path d="' + h.than + '"/></clipPath><clipPath id="' + u + 'k"><path d="' + h.kinh.join('') + '"/></clipPath><linearGradient id="' + u + 'd"><stop offset="0" stop-color="#fff3b0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient></defs>';
    s += '<ellipse cx="220" cy="162" rx="210" ry="7" fill="#17131f" opacity=".35"/>';
    s += '<path class="xe__pha" d="M' + (h.den[0] + 8) + ' ' + h.den[1] + ' 860 60V190L' + (h.den[0] + 8) + ' ' + (h.den[1] + 12) + 'Z" fill="url(#' + u + 'd)"/>';
    s += '<g class="xe__than">';
    if (h.gia) s += '<path d="M66 30 76 21H206L218 28" fill="none" stroke="#17131f" stroke-width="5" stroke-linejoin="round"/>';
    s += '<path d="' + h.than + '" fill="' + x.mau + '"/><g clip-path="url(#' + u + ')">';
    // Mảng tối phía dưới, vệt sáng dọc hông xe
    s += '<path d="M0 116Q220 104 440 112V170H0Z" fill="#17131f" opacity=".17"/><path d="M0 97Q220 86 440 100V104Q220 91 0 102Z" fill="#fff" opacity=".5"/>';
    if (h.nhua) s += '<path d="M0 128H440V150H0Z" fill="#26222e"/>'; else s += '<path d="M0 138H440V150H0Z" fill="#26222e" opacity=".85"/>';
    h.x.forEach(function (w) { s += '<circle cx="' + w + '" cy="' + h.cy + '" r="' + (h.r + (h.nhua ? 11 : 6)) + '" fill="#17131f"/>'; });
    h.cua.forEach(function (w) { s += '<path d="M' + w + ' 76V134" stroke="#17131f" stroke-width="2" opacity=".4"/><path d="M' + (w - 26) + ' 97h15" stroke="#17131f" stroke-width="4" stroke-linecap="round" opacity=".5"/>'; });
    s += '<rect class="xe__den" x="' + (h.den[0] - 12) + '" y="' + h.den[1] + '" width="44" height="13" rx="6" fill="#fff6cf"/><rect x="' + (h.duoi[0] - 10) + '" y="' + h.duoi[1] + '" width="22" height="18" rx="5" fill="#c81e14"/>';
    s += '</g><path d="' + h.kinh.join('') + '" fill="#27405a"/><g clip-path="url(#' + u + 'k)"><path d="M130 0H168L110 110H72ZM262 0H280L222 110H204Z" fill="#fff" opacity=".22"/></g>';
    s += '<rect x="' + (h.guong - 6) + '" y="76" width="17" height="13" rx="5" fill="' + x.mau + '" stroke="#17131f" stroke-width="2"/></g>';
    h.x.forEach(function (w) {
      var r = h.r, nan = '';
      for (var i = 0; i < 5; i++) nan += '<path d="M-3.5 -5 -2.5 ' + (-r * .6) + 'H2.5L3.5 -5Z" transform="rotate(' + i * 72 + ')" fill="#dfe2e8"/>';
      s += '<g transform="translate(' + w + ' ' + h.cy + ')"><g class="banh" data-r="' + r + '"><circle r="' + r + '" fill="#1d1a24"/><circle r="' + r * .66 + '" fill="#6a6e7c"/><circle r="' + r * .66 + '" fill="none" stroke="#dfe2e8" stroke-width="3"/>' + nan + '<circle r="6" fill="#dfe2e8"/></g></g>';
    });
    return s + '</svg>';
  }

  // Cột cây số: đầu đỏ ghi nơi đến, thân trắng tùy nội dung
  function moc(ten, than, lop) { return '<div class="moc ' + (lop || '') + '"><p class="moc__dau">' + ten + '</p><div class="moc__than">' + than + '</div></div>'; }
  function mocGia() {
    var t = tinh();
    return moc(t.den.ten, '<p class="moc__km"><b>' + t.den.km + '</b> km</p><ul>' + t.dong.map(function (d) { return '<li><span>' + d.ten + '</span><span>' + (d.tien < 0 ? '−' + tien(-d.tien) : tien(d.tien)) + '</span></li>'; }).join('') + '</ul><p class="moc__tong"><span>Tổng</span> <b>' + tien(t.tong) + '</b></p><p class="moc__xang">' + 'Xăng dầu đi về khoảng ' + tien(t.xang) + ', bạn tự đổ' + '</p>', 'moc--gia');
  }
  return { XE: XE, DEN: DEN, PHI: PHI, xe: function (id) { return tim(XE, id); }, den: function (id) { return tim(DEN, id); }, chon: function () { return c; }, dat: dat, tinh: tinh, ban: ban, banTrong: banTrong, ve: ve, moc: moc, mocGia: mocGia, tien: tien, ngay: ngay, ma: ma, doc: doc, cong: cong, homNay: homNay };
})();
