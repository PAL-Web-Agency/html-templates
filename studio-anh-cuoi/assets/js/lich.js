// Lịch: đổi ngày dương sang âm (múi giờ Việt Nam), tờ lịch bloc, mốc chuẩn bị cưới.
// Thuật toán âm lịch theo Hồ Ngọc Đức. Dùng chung cho index.html, vay-cuoi.html, dat-lich.html.
(function (root) {
  'use strict';
  var TZ = 7;
  var INT = Math.floor;
  var DR = Math.PI / 180;
  var WEEK = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

  function jdn(d, m, y) {
    var a = INT((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - INT(yy / 100) + INT(yy / 400) - 32045;
  }

  // Ngày (Julius) của kỳ trăng non thứ k
  function newMoon(k) {
    var T = k / 1236.85;
    var T2 = T * T;
    var T3 = T2 * T;
    var jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    jd += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * DR);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var c = (0.1734 - 0.000393 * T) * Math.sin(M * DR) + 0.0021 * Math.sin(2 * DR * M);
    c = c - 0.4068 * Math.sin(Mp * DR) + 0.0161 * Math.sin(DR * 2 * Mp);
    c = c - 0.0004 * Math.sin(DR * 3 * Mp);
    c = c + 0.0104 * Math.sin(DR * 2 * F) - 0.0051 * Math.sin(DR * (M + Mp));
    c = c - 0.0074 * Math.sin(DR * (M - Mp)) + 0.0004 * Math.sin(DR * (2 * F + M));
    c = c - 0.0004 * Math.sin(DR * (2 * F - M)) - 0.0006 * Math.sin(DR * (2 * F + Mp));
    c = c + 0.0010 * Math.sin(DR * (2 * F - Mp)) + 0.0005 * Math.sin(DR * (2 * Mp + M));
    var dt = -0.000278 + 0.000265 * T + 0.000262 * T2;
    return INT(jd + c - dt + 0.5 + TZ / 24);
  }

  // Cung hoàng đạo mặt trời (0-11) lúc 0 giờ
  function sunSector(day) {
    var T = (day - 2451545.5 - TZ / 24) / 36525;
    var T2 = T * T;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    L += (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(DR * M);
    L += (0.019993 - 0.000101 * T) * Math.sin(DR * 2 * M) + 0.000290 * Math.sin(DR * 3 * M);
    L = L * DR;
    L = L - Math.PI * 2 * INT(L / (Math.PI * 2));
    return INT(L / Math.PI * 6);
  }

  function month11(y) {
    var off = jdn(31, 12, y) - 2415021;
    var k = INT(off / 29.530588853);
    var nm = newMoon(k);
    return sunSector(nm) >= 9 ? newMoon(k - 1) : nm;
  }

  function leapOffset(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    var i = 1;
    var last;
    var arc = sunSector(newMoon(k + i));
    do { last = arc; i++; arc = sunSector(newMoon(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }

  function lunar(date) {
    var y = date.getFullYear();
    var day = jdn(date.getDate(), date.getMonth() + 1, y);
    var k = INT((day - 2415021.076998695) / 29.530588853);
    var start = newMoon(k + 1);
    if (start > day) start = newMoon(k);
    var a11 = month11(y);
    var b11 = a11;
    var ly;
    if (a11 >= start) { ly = y; a11 = month11(y - 1); } else { ly = y + 1; b11 = month11(y + 1); }
    var diff = INT((start - a11) / 29);
    var leap = false;
    var lm = diff + 11;
    if (b11 - a11 > 365) {
      var off = leapOffset(a11);
      if (diff >= off) { lm = diff + 10; leap = diff === off; }
    }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { d: day - start + 1, m: lm, y: ly, leap: leap, name: CAN[(ly + 6) % 10] + ' ' + CHI[(ly + 8) % 12] };
  }

  function add(date, days) { return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days); }
  function today() { return add(new Date(), 0); }
  function diffDays(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); }
  function iso(date) { return date.getFullYear() + '-' + ('0' + (date.getMonth() + 1)).slice(-2) + '-' + ('0' + date.getDate()).slice(-2); }
  function parse(text) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || '');
    if (!p) return null;
    var d = new Date(+p[1], p[2] - 1, +p[3]);
    return iso(d) === text ? d : null;
  }
  function text(date) { return WEEK[date.getDay()] + ', ' + date.getDate() + '/' + (date.getMonth() + 1) + '/' + date.getFullYear(); }

  // Tờ lịch bloc
  function bloc(date) {
    var l = lunar(date);
    return '<div class="bloc' + (date.getDay() === 0 ? ' bloc--sun' : '') + '">' +
      '<div class="bloc__top"><span>Tháng ' + (date.getMonth() + 1) + '</span><span>' + date.getFullYear() + '</span></div>' +
      '<div class="bloc__day">' + date.getDate() + '</div>' +
      '<div class="bloc__week">' + WEEK[date.getDay()] + '</div>' +
      '<div class="bloc__lunar">Âm lịch ' + l.d + ' tháng ' + l.m + (l.leap ? ' nhuận' : '') + '<br>năm ' + l.name + '</div></div>';
  }

  // Mốc chuẩn bị tính lùi từ ngày cưới. Dưới 22 ngày thì không kịp quy trình thường, trả về mốc rỗng.
  function plan(wedding, from) {
    var now = from || today();
    var left = diffDays(now, wedding);
    if (left < 22) return { left: left, tight: true, steps: [] };
    var shoot = add(wedding, -60);
    if (diffDays(now, shoot) < 8) shoot = add(now, 8);
    var album = add(shoot, 30);
    var latest = add(wedding, -7);
    var rush = album > latest;
    if (rush) album = latest;
    var pick = add(shoot, 7);
    if (pick >= album) pick = add(album, -1);
    return {
      left: left, tight: false, rush: rush, shoot: shoot,
      steps: [
        { date: add(shoot, -7), name: 'Thử váy', note: 'Chọn váy chụp hình và váy ngày cưới.' },
        { date: shoot, name: 'Chụp ảnh cưới', note: 'Trọn một ngày nếu đi ngoại cảnh.' },
        { date: pick, name: 'Chọn ảnh', note: 'Xem ảnh gốc, chọn tấm vào album.' },
        { date: album, name: 'Nhận album', note: 'Kèm ảnh cổng và ảnh để bàn.' },
        { date: add(wedding, -1), name: 'Lấy váy cưới', note: 'Ủi sẵn, thử lại lần cuối.' }
      ]
    };
  }

  // Ngày cưới và váy muốn thử, nhớ trên máy của khách
  var KEY = 'pal-anh-cuoi';
  function load() { try { return JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(patch) {
    var data = load();
    for (var k in patch) data[k] = patch[k];
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* trình duyệt chặn lưu */ }
  }
  function savedDate() {
    var d = parse(load().ngay);
    return d && d > today() ? d : null;
  }

  root.Lich = { lunar: lunar, add: add, today: today, iso: iso, parse: parse, text: text, bloc: bloc, plan: plan, load: load, save: save, savedDate: savedDate };
})(typeof window === 'undefined' ? globalThis : window);
