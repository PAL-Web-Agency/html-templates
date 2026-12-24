/* ===== base ===== */
var STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Bánh xe quay theo quãng đường đã đi (đơn vị của hình xe)
function quayBanh(khung, d) {
  'use strict';
  jQuery(khung).find('.banh').each(function () { this.setAttribute('transform', 'rotate(' + (d / this.getAttribute('data-r') * 57.3 % 360).toFixed(1) + ')'); });
}
// Gọi f(true/false) khi phần tử vào hoặc ra khỏi màn hình
function khiThay(el, f, o) { 'use strict'; new IntersectionObserver(function (e) { f(e[e.length - 1].isIntersecting); }, o || {}).observe(el); }
(function ($) {
  'use strict';
  $(function () {
    $('.js-year').text(new Date().getFullYear());
    $('[data-ve]').each(function () { $(this).prepend(Xe.ve($(this).data('ve'))); });
    // AOS chạy sau cùng để tính cả phần HTML do JS dựng
    window.setTimeout(function () {
      if (window.AOS) AOS.init({ duration: 900, offset: 60, once: true });
      var neo = /^#[\w-]+$/.test(location.hash) && $(location.hash)[0];
      if (neo) neo.scrollIntoView();
    }, 0);
  });
})(jQuery);

/* ===== shared/footer ===== */
(function ($) {
  'use strict';
  $(function () { var f = $('.s-footer')[0]; if (f) khiThay(f, function (co) { $(f).toggleClass('is-on', co); }, { threshold: .35 }); });
})(jQuery);

/* ===== shared/form ===== */
// Kiểm tra form, trả về true nếu hợp lệ
function checkForm($form) {
  'use strict';
  var error = '';
  $form.find('[required]').each(function () {
    var $el = jQuery(this), value = jQuery.trim($el.val());
    var bad = this.name === 'phone' ? !/^0\d{9}$/.test(value.replace(/[\s.]/g, '')) : !value;
    $el.attr('aria-invalid', String(bad)).closest('.f-field').toggleClass('is-error', bad);
    if (bad && !error) {
      error = this.name === 'phone' ? 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.' : 'Bạn chưa điền: ' + $form.find('label[for="' + this.id + '"]').text().toLowerCase().replace('?', '') + '.';
      $el.trigger('focus');
    }
  });
  $form.find('.f-msg').toggleClass('is-error', !!error).text(error);
  return !error;
}
(function ($) {
  'use strict';
  $(function () {
    // Bản demo: chỉ kiểm tra và báo, chưa gửi đi đâu
    $('.js-form').on('submit', function (e) {
      e.preventDefault();
      if (!checkForm($(this))) return;
      $(this).find('.f-msg').text($(this).data('ok'));
      this.reset();
    });
  });
})(jQuery);

/* ===== shared/header ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('html'), $btn = $('.s-header__toggle'), $header = $('.s-header'), last = window.pageYOffset, wait = false;
    function set(open) {
      $root.toggleClass('is-menu', open);
      $btn.attr({ 'aria-expanded': String(open), 'aria-label': open ? 'Đóng menu' : 'Mở menu' });
    }
    $btn.on('click', function () { set(!$root.hasClass('is-menu')); });
    $(document).on('keydown', function (e) { if (e.key === 'Escape' && $root.hasClass('is-menu')) { set(false); $btn.trigger('focus'); } });
    $(window).on('pageshow', function () { set(false); });
    function frame() {
      wait = false;
      var y = window.pageYOffset;
      $header.toggleClass('is-scrolled', y > 20);
      if (Math.abs(y - last) > 6) { $header.toggleClass('is-away', y > last && y > 300); last = y; }
    }
    $(window).on('scroll', function () { if (!wait) { wait = true; window.requestAnimationFrame(frame); } });
    frame();
  });
})(jQuery);

/* ===== shared/pick ===== */
// Nút chọn xe, nơi đến, kiểu thuê và cột giá: dùng ở trang chủ và trang đặt xe
(function ($) {
  'use strict';
  $(function () {
    $('.js-xe').html(Xe.XE.map(function (x) { return '<button type="button" data-xe="' + x.id + '">' + Xe.ve(x.id) + x.ten + '<small>' + Xe.tien(x.gia) + '/ngày</small></button>'; }).join(''));
    $('.js-den').html(Xe.DEN.map(function (d) { return '<button type="button" data-den="' + d.id + '">' + d.ten + '<small>' + d.km + ' km</small></button>'; }).join(''));
    $('.js-tai').html('<button type="button" data-tai="0">Tự lái</button><button type="button" data-tai="1">Có tài xế<small>thêm ' + Xe.tien(Xe.PHI.taiXe) + '/ngày</small></button>');
    $(document).on('click', '[data-xe]', function () { Xe.dat({ xe: $(this).data('xe') }); })
      .on('click', '.js-den [data-den]', function () { Xe.dat({ den: $(this).data('den') }); })
      .on('click', '.js-tai [data-tai]', function () { Xe.dat({ tai: String($(this).data('tai')) === '1' }); });
    function ve() {
      var c = Xe.chon(), t = Xe.tinh();
      $('.js-xe button').each(function () { $(this).attr('aria-pressed', String($(this).data('xe') === c.xe)); });
      $('.js-den button').each(function () { $(this).attr('aria-pressed', String($(this).data('den') === c.den)); });
      $('.js-tai button').each(function () { var co = String($(this).data('tai')) === '1'; $(this).attr('aria-pressed', String(co === !!c.tai)).prop('disabled', !co && !!t.xe.taiXe); });
      $('.js-moc').html(Xe.mocGia()).removeClass('is-nay');
      window.requestAnimationFrame(function () { $('.js-moc').addClass('is-nay'); });
    }
    $(document).on('chuyen:doi', ve);
    ve();
  });
})(jQuery);

/* ===== home/01-hero ===== */
(function ($) {
  'use strict';
  $(function () {
    var el = $('.s-hero .canh')[0];
    if (!el) return;
    var $xe = $('.s-hero__xe'), $ga = $('.s-hero__ga'), c = Xe.chon(), canh = Canh.tao(el, c.den);
    var v = STILL ? 0 : 150, dap = false, thay = true, chay = false, truoc = 0, cuon = window.pageYOffset, dem = false, xeCu = '';
    $('.s-hero__moc').html(Xe.DEN.map(function (d) { return '<button type="button" data-moc="' + d.id + '">' + Xe.moc(d.ten, d.km + ' km') + '</button>'; }).join(''));

    function chu() { $('html').toggleClass('is-light', dem || Xe.chon().den === 'quy-nhon').toggleClass('is-night', dem || Xe.chon().den === 'quy-nhon'); }
    function capNhat() {
      c = Xe.chon();
      if (c.xe !== xeCu) { xeCu = c.xe; $xe.html(Xe.ve(c.xe)); }
      $('.s-hero__moc button').each(function () { $(this).attr('aria-pressed', String($(this).data('moc') === c.den)); });
      var $d = $('.s-hero__den'), ten = Xe.den(c.den).ten;
      if ($d.text() !== ten) { $d.removeClass('is-doi').html('<b>' + ten + '</b>'); void $d[0].offsetWidth; $d.addClass('is-doi'); }
      canh.doi(c.den, STILL); chu();
      $('.s-hero').css('background-color', Canh.mau(Canh.NOI[c.den].bui, dem ? 1 : 0));
      if (STILL) canh.ve();
    }
    $('.s-hero__moc').on('click', 'button', function () { v = Math.max(v, STILL ? 0 : 900); Xe.dat({ den: $(this).data('moc') }); });
    $(document).on('chuyen:doi', capNhat);

    // Đạp ga: giữ chuột, giữ tay hoặc giữ phím cách
    function ga(on) { dap = on; $ga.toggleClass('is-dap', on); if (!on) $ga.text('Giữ để đạp ga'); }
    $ga.on('pointerdown', function (e) { if (this.setPointerCapture) this.setPointerCapture(e.originalEvent.pointerId); ga(true); })
      .on('pointerup pointercancel lostpointercapture blur', function () { ga(false); })
      .on('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ga(true); } })
      .on('keyup', function () { ga(false); }).on('contextmenu', function (e) { e.preventDefault(); });
    if (STILL) $ga.prop('hidden', true);
    $('.s-hero__den-pha').on('click', function () {
      dem = !dem; canh.demDich = dem ? 1 : 0; chu(); $('.s-hero').css('background-color', Canh.mau(Canh.NOI[c.den].bui, canh.demDich));
      $(this).attr('aria-pressed', String(dem)).text(dem ? 'Tắt đèn' : 'Bật đèn');
      if (STILL) { canh.dem = canh.demDich; canh.ve(); }
    });

    var quang = 0, nay = 0;
    function khung(t) {
      if (!thay || document.hidden) { chay = false; return; }
      var dt = Math.min(.05, (t - truoc) / 1000); truoc = t;
      var y = window.pageYOffset, dy = Math.abs(y - cuon); cuon = y;
      var dich = dap ? 1500 : 150 + Math.min(900, dy * 22);
      v += (dich - v) * Math.min(1, dt * (dich > v ? 1.6 : 1.1));
      canh.buoc(dt, v); canh.ve();
      quang += v * dt * 1.25; quayBanh($xe, quang);
      // Xe nhún nhẹ, tăng tốc thì nhích lên phía trước
      nay = Math.sin(t / 90) * Math.min(1.6, v / 500);
      $xe.css('transform', 'translate(calc(-50% + ' + ((v - 150) * .11 * Math.min(1, el.clientWidth / 1100)).toFixed(1) + 'px),' + nay.toFixed(1) + 'px)');
      $xe.find('.xe__than').attr('transform', 'rotate(' + (-Math.max(-1, Math.min(1.4, (dich - v) / 700))).toFixed(2) + ' 220 140)');
      if (dap) $ga.text(Math.round(20 + v / 1500 * 60) + ' km/h');
      window.requestAnimationFrame(khung);
    }
    function batDau() { if (chay || STILL || !thay || document.hidden) return; chay = true; truoc = performance.now(); window.requestAnimationFrame(khung); }
    function co() { canh.co(); $('.s-hero')[0].style.setProperty('--s', canh.s.toFixed(3)); canh.ve(); }
    $(window).on('resize', co); $(document).on('visibilitychange', batDau);
    khiThay(el, function (on) { thay = on; batDau(); });
    canh.x = 60; capNhat(); co(); batDau();
  });
})(jQuery);

/* ===== home/02-trip ===== */
(function ($) {
  'use strict';
  $(function () {
    var $a = $('#t-nhan'), $b = $('#t-tra');
    if (!$a.length) return;
    function ve() {
      var c = Xe.chon(), t = Xe.tinh();
      $a.val(c.nhan).attr('min', Xe.ma(Xe.homNay())); $b.val(c.tra).attr('min', Xe.ma(Xe.cong(t.nhan, 1)));
      $('.s-trip__ban').prop('hidden', !t.ban).text(t.ban ? t.xe.ten + ' đã có người giữ ' + Xe.ngay(t.ban) + '. Đổi ngày hoặc chọn xe khác.' : '');
    }
    $a.on('change', function () {
      var a = Xe.doc(this.value); if (!a) return ve();
      Xe.dat({ nhan: this.value, tra: Xe.ma(Xe.cong(a, Xe.tinh().ngay)) });
    });
    $b.on('change', function () { if (Xe.doc(this.value)) Xe.dat({ tra: this.value }); else ve(); });
    $(document).on('chuyen:doi', ve); ve();
  });
})(jQuery);

/* ===== home/03-bay ===== */
(function ($) {
  'use strict';
  $(function () {
    var $l = $('.s-bay__list');
    if (!$l.length) return;
    $l.html(Xe.XE.map(function (x) {
      return '<a class="bay" href="xe.html#' + x.id + '"><div class="bay__ten"><h3>' + x.ten + '</h3><span>' + Xe.tien(x.gia) + '/ngày</span></div><div class="bay__cua" data-nen="' + x.nen + '">' + Xe.ve(x.id) + '<div class="bay__cuon"></div></div><p class="bay__san">Xem xe</p></a>';
    }).join(''));
    $l.find('.bay__cua').each(function () { this.style.setProperty('--nen', $(this).data('nen')); });
    $l.find('.bay').each(function (i) {
      var b = this;
      khiThay(b, function (on) { if (on) window.setTimeout(function () { $(b).addClass('is-mo'); }, 150 + i % 3 * 180); }, { threshold: .35 });
    });
  });
})(jQuery);

/* ===== home/04-wheel ===== */
(function ($) {
  'use strict';
  $(function () {
    var $s = $('.s-wheel');
    if (!$s.length) return;
    var $lai = $('.s-wheel__lai'), $svg = $lai.find('g').first(), NGHI = 50, goc = 0, dich = -NGHI, keo = false, cu = 0, chay = false, ben = '';
    // Âm = xoay trái (tự lái, nền vàng lan ra), dương = xoay phải (có tài xế)
    function ve() {
      $svg.attr('transform', 'rotate(' + goc.toFixed(1) + ' 150 150)');
      $s[0].style.setProperty('--chia', (50 - goc / NGHI * ($s[0].clientWidth < 992 ? 62 : 15)).toFixed(1) + '%');
      var b = goc < 0 ? 'trai' : 'phai';
      if (b !== ben) { ben = b; $s.attr('data-ben', b); $('.s-wheel__nut button').each(function () { $(this).attr('aria-pressed', String($(this).data('ben') === b)); }); }
    }
    function khung() {
      if (!keo) goc += (dich - goc) * .11;
      ve();
      if (keo || Math.abs(dich - goc) > .2) window.requestAnimationFrame(khung); else { goc = dich; ve(); chay = false; }
    }
    function chayDi() { if (STILL) { goc = dich; ve(); return; } if (!chay) { chay = true; window.requestAnimationFrame(khung); } }
    function gocTay(e) { var r = $lai[0].getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958; }
    $lai.on('pointerdown', function (e) { keo = true; cu = gocTay(e.originalEvent); this.setPointerCapture(e.originalEvent.pointerId); chayDi(); })
      .on('pointermove', function (e) {
        if (!keo) return;
        var g = gocTay(e.originalEvent), d = g - cu; cu = g;
        if (d > 180) d -= 360; if (d < -180) d += 360;
        goc = Math.max(-100, Math.min(100, goc + d)); if (STILL) ve();
      })
      .on('pointerup pointercancel', function () { if (!keo) return; keo = false; dich = goc < 0 ? -NGHI : NGHI; chayDi(); });
    $('.s-wheel__nut').on('click', 'button', function () { dich = $(this).data('ben') === 'trai' ? -NGHI : NGHI; chayDi(); });
    $('.s-wheel [data-kieu]').on('click', function () { Xe.dat({ tai: String($(this).data('kieu')) === '1' }); });
    // Lần đầu nhìn thấy: vô lăng tự lắc sang phải rồi về trái
    goc = STILL ? -NGHI : NGHI; ve();
    khiThay($s[0], function (on) { if (on) chayDi(); }, { threshold: .4 });
  });
})(jQuery);

/* ===== home/05-way ===== */
(function ($) {
  'use strict';
  $(function () {
    var s = $('.s-way')[0];
    if (!s) return;
    var $car = $('.s-way__car'), duong = $('.s-way__map path').get(), qua = $('.s-way__map .qua')[0], dai = 0, H = 0, cho = false;
    function dung() {
      var W = s.clientWidth, rong = W >= 992, tren = s.getBoundingClientRect().top; H = s.clientHeight;
      var y = $('.s-way__list li').map(function () { var r = this.getBoundingClientRect(); return r.top - tren + r.height / 2; }).get();
      var diem = [[rong ? W * .8 : 46, -80]];
      y.forEach(function (yy, i) { diem.push([rong ? W * (i % 2 ? .7 : .3) : 46 + (i % 2 ? 9 : -7), yy]); });
      diem.push([rong ? W * .5 : 46, H + 90]);
      var d = 'M' + diem[0].join(' ');
      for (var i = 1; i < diem.length; i++) { var a = diem[i - 1], b = diem[i], m = (a[1] + b[1]) / 2; d += 'C' + a[0] + ' ' + m + ' ' + b[0] + ' ' + m + ' ' + b.join(' '); }
      duong.forEach(function (p) { p.setAttribute('d', d); });
      $('.s-way__map .duong').attr('stroke-width', rong ? 120 : 66); $('.s-way__map .le').attr('stroke-width', rong ? 156 : 84);
      dai = qua.getTotalLength(); qua.style.strokeDasharray = dai; ve();
    }
    function ve() {
      cho = false;
      var r = s.getBoundingClientRect(), cao = window.innerHeight;
      if (r.bottom < -100 || r.top > cao + 100) return;
      // Tìm điểm trên đường có y khớp với vị trí 55% màn hình
      var y = Math.max(-60, Math.min(H + 60, cao * .55 - r.top)), a = 0, b = dai;
      for (var i = 0; i < 18; i++) { var m = (a + b) / 2; if (qua.getPointAtLength(m).y < y) a = m; else b = m; }
      var p = qua.getPointAtLength(a), n = qua.getPointAtLength(Math.min(dai, a + 6));
      $car.css('transform', 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + (Math.atan2(n.y - p.y, n.x - p.x) * 57.2958 + 90).toFixed(1) + 'deg)');
      qua.style.strokeDashoffset = dai - a;
    }
    $(window).on('scroll', function () { if (!cho) { cho = true; window.requestAnimationFrame(ve); } }).on('resize load', dung);
    if (window.ResizeObserver) new ResizeObserver(dung).observe(s);
    dung();
  });
})(jQuery);

/* ===== xe/02-doi ===== */
(function ($) {
  'use strict';
  $(function () {
    var $l = $('.s-doi');
    if (!$l.length) return;
    var VALI = '<svg viewBox="0 0 24 36" aria-hidden="true"><path d="M8 9V2h8v7" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="2" y="8" width="20" height="24" rx="3" fill="currentColor"/><path d="M6 34h3M15 34h3" stroke="currentColor" stroke-width="4"/></svg>';
    var TOI = ['nho', 'sedan', 'bantai', 'van'];
    function trong(id) { var d = Xe.homNay(); for (var i = 0; i < 60 && Xe.ban(id, d); i++) d = Xe.cong(d, 1); return d; }
    $l.html(Xe.XE.map(function (x) {
      var d = trong(x.id), nay = Xe.ma(d) === Xe.ma(Xe.homNay()), v = '';
      for (var i = 0; i < x.vali; i++) v += VALI;
      return '<article class="lan" id="' + x.id + '" data-cho="' + x.cho + '" data-nen="' + x.nen + '" data-chu="' + (TOI.indexOf(x.id) >= 0 ? '#fff' : '#1b1524') + '"><div class="lan__duong"></div><div class="wrap lan__in"><div class="lan__chu"><h2>' + x.ten + '</h2><p class="lan__vd">' + x.vd + '</p><p class="lan__hop">' + x.hop + '</p><p class="lan__gia">' + Xe.tien(x.gia) + ' <small>một ngày' + (x.taiXe ? ', chưa gồm tài xế ' + Xe.tien(Xe.PHI.taiXe) : '') + '</small></p><p class="lan__so"><span>' + x.so + '</span><span>' + x.lit.toString().replace('.', ',') + ' lít/100 km</span><span>' + (nay ? 'Hôm nay còn xe' : 'Trống từ ' + Xe.ngay(d)) + '</span></p><p class="lan__vali">' + v + '<span>' + x.vali + ' vali cỡ lớn</span></p><p class="acts"><a class="btn-line" href="dat-xe.html?xe=' + x.id + '">Chọn ngày thuê</a></p></div><div class="lan__xe"><div data-aos="lai">' + Xe.ve(x.id) + '</div></div></div></article>';
    }).join(''));
    $l.find('.lan').each(function () { this.style.setProperty('--nen', $(this).data('nen')); this.style.setProperty('--chu', $(this).data('chu')); });
    $('.s-loc').on('click', 'button', function () {
      var c = String($(this).data('loc'));
      $(this).attr('aria-pressed', 'true').siblings().attr('aria-pressed', 'false');
      $l.find('.lan').each(function () { this.hidden = c !== '0' && String($(this).data('cho')) !== c; });
      if (window.AOS) AOS.refresh();
    });
  });
})(jQuery);

/* ===== hanh-trinh/01-noi ===== */
// Năm phong cảnh: cuộn trang thì cảnh trôi và bánh xe quay, chỉ vẽ cảnh đang nhìn thấy
(function ($) {
  'use strict';
  $(function () {
    var ds = [];
    $('.s-noi').each(function () {
      var el = $(this).find('.canh')[0], o = { el: el, nut: this, $xe: $(this).find('.s-noi__xe'), canh: null, thay: false, d: 0 }, id = this.id, dau = this;
      ds.push(o);
      khiThay(el, function (on) {
        o.thay = on;
        if (on && !o.canh) { o.canh = Canh.tao(el, id); dau.style.setProperty('--s', o.canh.s.toFixed(3)); }
        batDau();
      }, { rootMargin: '150px' });
    });
    if (!ds.length) return;
    var chay = false, cuon = window.pageYOffset, v = 70, truoc = 0;
    function khung(t) {
      var hien = ds.filter(function (o) { return o.thay; });
      if (!hien.length || document.hidden) { chay = false; return; }
      var dt = Math.min(.05, (t - truoc) / 1000), y = window.pageYOffset; truoc = t;
      v += (70 + Math.min(1300, Math.abs(y - cuon) * 30) - v) * Math.min(1, dt * 3); cuon = y;
      hien.forEach(function (o) { o.canh.buoc(dt, v); o.canh.ve(); o.d += v * dt * 1.25; quayBanh(o.$xe, o.d); });
      window.requestAnimationFrame(khung);
    }
    function batDau() { if (chay || STILL) return; chay = true; truoc = performance.now(); window.requestAnimationFrame(khung); }
    $(document).on('visibilitychange', batDau);
    $(window).on('resize', function () { ds.forEach(function (o) { if (o.canh) { o.canh.co(); o.nut.style.setProperty('--s', o.canh.s.toFixed(3)); o.canh.ve(); } }); });
  });
})(jQuery);

/* ===== thu-tuc/01-top ===== */
(function ($) {
  'use strict';
  $(function () {
    var $s = $('.s-den');
    if (!$s.length) return;
    function ve() {
      var n = $s.find('input').length, co = $s.find('input:checked').length;
      $s.attr('data-den', !co ? 'do' : co < n ? 'vang' : 'xanh');
      $s.find('.s-den__noi').html(!co ? 'Tích vào thứ bạn đã có' : co < n ? 'Còn thiếu ' + (n - co) + ' thứ' : 'Đủ rồi. <a href="dat-xe.html">Chọn ngày đi thôi</a>');
    }
    $s.on('change', 'input', ve); ve();
  });
})(jQuery);

/* ===== dat-xe/01-dat ===== */
(function ($) {
  'use strict';
  $(function () {
    var $f = $('.s-dat__form');
    if (!$f.length) return;
    var $lich = $('.lich__hai'), nay = Xe.homNay(), thang = null, dau = null, $moc = $('.s-dat__moc'), xeCu = '', ghi = '';
    function so(d) { return d.getFullYear() * 12 + d.getMonth(); }
    function bang(m) { // m = năm * 12 + tháng
      var d = new Date(Math.floor(m / 12), m % 12, 1), c = Xe.chon(), a = dau || Xe.doc(c.nhan), b = dau ? null : Xe.doc(c.tra), s = '<div><table><caption>Tháng ' + (m % 12 + 1) + '/' + Math.floor(m / 12) + '</caption><thead><tr>';
      ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function (t) { s += '<th scope="col">' + t + '</th>'; });
      s += '</tr></thead><tbody><tr>';
      var le = (d.getDay() + 6) % 7, i = le;
      if (le) s += '<td colspan="' + le + '"></td>';
      for (; d.getMonth() === m % 12; d = Xe.cong(d, 1), i++) {
        if (i && i % 7 === 0) s += '</tr><tr>';
        var ban = Xe.ban(c.xe, d), qua = d < nay, lop = [];
        // Ngày trả xe được phép rơi vào ngày xe có khách mới nhận
        var tat = qua || (dau ? (d > dau ? !!Xe.banTrong(c.xe, dau, d) : ban) : ban);
        if (ban && !qua) lop.push('is-ban');
        if (+d === +a) lop.push('is-dau'); if (b && +d === +b) lop.push('is-cuoi'); if (b && d > a && d < b) lop.push('is-trong');
        s += '<td><button type="button" class="' + lop.join(' ') + '" data-ngay="' + Xe.ma(d) + '"' + (tat ? ' disabled' : '') + ' aria-label="' + Xe.ngay(d) + (ban ? ', đã có người giữ' : '') + '"' + (lop.indexOf('is-dau') >= 0 || lop.indexOf('is-cuoi') >= 0 ? ' aria-pressed="true"' : '') + '>' + d.getDate() + '</button></td>';
      }
      return s + '</tr></tbody></table></div>';
    }
    function ve() {
      var t = Xe.tinh();
      if (thang === null) thang = so(t.nhan);
      $lich.html(bang(thang) + bang(thang + 1));
      $('.lich__lui').prop('disabled', thang <= so(nay)); $('.lich__toi').prop('disabled', thang >= so(nay) + 5);
      $('.lich__ghi span').text(dau ? 'Nhận ' + Xe.ngay(dau) + '. Giờ chọn ngày trả.' : ghi || 'Nhận ' + Xe.ngay(t.nhan) + ', trả ' + Xe.ngay(t.tra) + '.');
      $('.s-dat__ngay').text(Xe.ngay(t.nhan) + ' đến ' + Xe.ngay(t.tra));
      $('#d-giao').prop('checked', !!Xe.chon().giao);
      if (t.xe.id !== xeCu) { xeCu = t.xe.id; $('.s-dat__xe').html(Xe.ve(xeCu)); }
    }
    $lich.on('click', 'button', function () {
      var ma = $(this).data('ngay'), d = Xe.doc(ma);
      ghi = '';
      if (!dau || d <= dau) { dau = d; ve(); } else { var a = dau; dau = null; Xe.dat({ nhan: Xe.ma(a), tra: ma }); }
      $lich.find('[data-ngay="' + ma + '"]').trigger('focus');
    });
    $('.lich__lui').on('click', function () { thang--; ve(); });
    $('.lich__toi').on('click', function () { thang++; ve(); });
    $('#d-giao').on('change', function () { Xe.dat({ giao: this.checked }); });
    // Đổi xe mà trùng ngày bận: dời sang quãng trống gần nhất và báo cho khách
    function doi(e, moi) {
      $moc.removeClass('is-di');
      if (moi && moi.xe) dau = null;
      var t = Xe.tinh();
      if (t.ban) {
        var d = t.nhan; for (var i = 0; i < 90 && Xe.banTrong(t.xe.id, d, Xe.cong(d, t.ngay)); i++) d = Xe.cong(d, 1);
        if (!Xe.banTrong(t.xe.id, d, Xe.cong(d, t.ngay))) {
          ghi = t.xe.ten + ' bận ' + Xe.ngay(t.ban) + ', đã dời sang ' + Xe.ngay(d) + ' đến ' + Xe.ngay(Xe.cong(d, t.ngay)) + '.';
          thang = so(d); Xe.dat({ nhan: Xe.ma(d), tra: Xe.ma(Xe.cong(d, t.ngay)) }); return;
        }
      } else if (moi && moi.xe) ghi = '';
      ve();
    }
    $(document).on('chuyen:doi', doi);
    // Bản demo: chỉ kiểm tra và báo, chưa gửi đi đâu
    $f.on('submit', function (e) {
      e.preventDefault();
      if (dau) { $f.find('.f-msg').addClass('is-error').text('Bạn chưa chọn ngày trả xe.'); return; }
      if (!checkForm($f)) return;
      var t = Xe.tinh();
      $moc.addClass('is-di');
      $f.find('.f-msg').text('Đã nhận yêu cầu thuê ' + t.xe.ten.toLowerCase() + ', ' + Xe.ngay(t.nhan) + ' đến ' + Xe.ngay(t.tra) + '. Chúng tôi sẽ gọi ' + $.trim($('#d-sdt').val()) + ' để chốt xe.');
    });
    doi();
  });
})(jQuery);
