/* ===== base ===== */
var STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Gọi f(true/false) khi phần tử vào hoặc ra khỏi màn hình
function khiThay(el, f, o) { 'use strict'; new IntersectionObserver(function (e) { f(e[e.length - 1].isIntersecting); }, o || {}).observe(el); }
// Số tiền chạy tới giá trị mới
function chayTien(el, den) {
  'use strict';
  var tu = +el.getAttribute('data-so') || den, dau = performance.now();
  el.setAttribute('data-so', den);
  if (STILL || tu === den) { el.textContent = Xe.tien(den); return; }
  (function khung(t) {
    if (+el.getAttribute('data-so') !== den) return;
    var p = Math.min(1, Math.max(0, (t - dau) / 450));
    el.textContent = Xe.tien(tu + (den - tu) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) window.requestAnimationFrame(khung);
  })(dau);
}
(function ($) {
  'use strict';
  $(function () {
    $('.js-year').text(new Date().getFullYear());
    // AOS chạy sau cùng để tính cả phần HTML do JS dựng
    window.setTimeout(function () { if (window.AOS) AOS.init({ duration: 900, offset: 70, once: true }); }, 0);
  });
})(jQuery);

/* ===== base/motion ===== */
// data-drift: ảnh nền trôi chậm hơn khung khi cuộn
(function ($) {
  'use strict';
  $(function () {
    var ds = $('[data-drift]').get(), cho = false, $h = $('.s-header');
    function khung() {
      cho = false;
      $h.toggleClass('is-scrolled', window.pageYOffset > 10);
      if (STILL) return;
      ds.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) el.style.transform = 'translate3d(0,' + (r.top * -.07).toFixed(1) + 'px,0)';
      });
    }
    $(window).on('scroll resize', function () { if (!cho) { cho = true; window.requestAnimationFrame(khung); } });
    khung();
  });
})(jQuery);

/* ===== shared/card ===== */
var ICON = {
  cho: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 2.8-6.5 6.5-6.500s6.5 2.5 6.5 6.500M16 5a3.5 3.5 0 0 1 0 6.500M18.5 14.200c2 .9 3 3 3 5.8"/></svg>',
  vali: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V3h6v4M9.5 11v5M14.5 11v5"/></svg>',
  xang: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M7 8h4M14 12h2a2 2 0 0 1 2 2v2.500a1.5 1.5 0 0 0 3 0V9l-3-3"/></svg>'
};
function theXe(x) {
  'use strict';
  return '<article class="card-xe" data-xe="' + x.id + '" data-dai="' + x.dai + '%"><div class="card-xe__anh">' + Xe.hinh(x) + '</div><div class="card-xe__chu"><h3><a href="chi-tiet-xe.html?xe=' + x.id + '">' + x.ten + '</a></h3><p class="card-xe__hop">' + x.hop + '</p><ul class="thong-so"><li>' + ICON.cho + x.cho + ' chỗ</li><li>' + ICON.vali + x.vali + ' vali</li><li>' + ICON.xang + String(x.lit).replace('.', ',') + ' lít/100 km</li></ul><div class="card-xe__gia"><p><b class="num">' + Xe.tien(x.gia) + '</b><span>một ngày</span></p><a class="btn-main" href="dat-xe.html?xe=' + x.id + '" aria-label="Đặt ' + x.ten + '">Đặt xe</a></div></div></article>';
}
// Bề ngang ảnh theo cỡ xe thật, để xe nhỏ trông nhỏ hơn xe lớn
function gan($o) { 'use strict'; $o.find('[data-dai]').addBack('[data-dai]').each(function () { this.style.setProperty('--dai', this.getAttribute('data-dai')); }); }
(function ($) {
  'use strict';
  $(function () {
    var $c = $('.js-cards');
    if (!$c.length) return;
    var cho = '0', xep = 'mac-dinh';
    function ve(moi) {
      var ds = Xe.XE.filter(function (x) { return cho === '0' || String(x.cho) === cho; });
      if (xep !== 'mac-dinh') ds.sort(function (a, b) { return xep === 'tang' ? a.gia - b.gia : b.gia - a.gia; });
      $c.html(ds.map(theXe).join('')); gan($c);
      $c.children().each(function (i) { if (moi) { $(this).addClass('is-moi').css('animation-delay', i * 60 + 'ms'); } else $(this).attr({ 'data-aos': 'rise', 'data-aos-delay': i % 3 * 90 }); });
    }
    ve();
    $('.js-loc').on('click', 'button', function () { cho = String($(this).data('cho')); $(this).attr('aria-pressed', 'true').siblings().attr('aria-pressed', 'false'); ve(true); });
    $('.js-xep').on('change', function () { xep = this.value; ve(true); });
  });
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
      error = this.name === 'phone' ? 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.' : 'Bạn chưa điền: ' + $form.find('label[for="' + this.id + '"]').text().toLowerCase() + '.';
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
    var $root = $('html'), $btn = $('.s-header__toggle');
    function set(open) { $root.toggleClass('is-menu', open); $btn.attr({ 'aria-expanded': String(open), 'aria-label': open ? 'Đóng menu' : 'Mở menu' }); }
    $btn.on('click', function () { set(!$root.hasClass('is-menu')); });
    $(document).on('keydown', function (e) { if (e.key === 'Escape' && $root.hasClass('is-menu')) { set(false); $btn.trigger('focus'); } });
    $(window).on('pageshow', function () { set(false); });
  });
})(jQuery);

/* ===== shared/chuyen ===== */
// Ô chọn xe, ngày, kiểu thuê và tổng tiền: trang chủ, chi tiết xe, đặt xe dùng chung
(function ($) {
  'use strict';
  $(function () {
    $('.js-tai').html('<button type="button" data-tai="0">Tự lái</button><button type="button" data-tai="1">Có tài xế</button>')
      .on('click', 'button', function () { Xe.dat({ tai: String($(this).data('tai')) === '1' }); });
    $('.js-chon-xe').html(Xe.XE.map(function (x) { return '<option value="' + x.id + '">' + x.ten + '</option>'; }).join('')).on('change', function () { Xe.dat({ xe: this.value }); });
    $('.js-nhan').on('change', function () { var a = Xe.doc(this.value); if (a) Xe.dat({ nhan: this.value, tra: Xe.ma(Xe.cong(a, Xe.tinh().ngay)) }); else ve(); });
    $('.js-tra').on('change', function () { if (Xe.doc(this.value)) Xe.dat({ tra: this.value }); else ve(); });
    function ve() {
      var c = Xe.chon(), t = Xe.tinh();
      $('.js-tai button').each(function () { $(this).attr('aria-pressed', String((String($(this).data('tai')) === '1') === t.tai)); });
      $('.js-chon-xe').val(c.xe);
      $('.js-nhan').val(c.nhan).attr('min', Xe.ma(Xe.homNay())); $('.js-tra').val(c.tra).attr('min', Xe.ma(Xe.cong(t.nhan, 1)));
      $('.js-tong').each(function () { chayTien(this, t.tong); });
      $('.js-ngay').text(t.ngay + ' ngày' + (t.tai ? ', gồm tài xế' : ''));
      $('.js-dong').html(t.dong.map(function (d) { return '<li><span>' + d.ten + '</span><span class="num">' + (d.tien < 0 ? '−' : '') + Xe.tien(Math.abs(d.tien)) + '</span></li>'; }).join(''));
      $('.js-ban').prop('hidden', !t.ban).text(t.ban ? t.xe.ten + ' đã có người giữ ' + Xe.ngay(t.ban) + '. Trống lại từ ' + Xe.ngay(Xe.trongTu(t.xe.id, t.ban, t.ngay)) + ', hoặc chọn xe khác.' : '');
    }
    $(document).on('chuyen:doi', ve); ve();
  });
})(jQuery);

/* ===== home/01-hero ===== */
(function ($) {
  'use strict';
  $(function () {
    var $k = $('.s-hero__xe');
    if (!$k.length) return;
    var cu = '';
    $('.s-hero__ds').html(Xe.XE.map(function (x) { return '<button type="button" data-id="' + x.id + '" aria-label="' + x.ten + '"><img src="assets/images/' + x.anh + '.webp" width="' + x.w + '" height="' + x.h + '" alt=""></button>'; }).join(''))
      .on('click', 'button', function () { Xe.dat({ xe: $(this).data('id') }); });
    function ve() {
      var x = Xe.tinh().xe;
      if (x.id === cu) return;
      cu = x.id;
      $k.find('.is-ra').remove();
      if (STILL) $k.empty(); else $k.children().removeClass('is-vao').addClass('is-ra').attr('alt', '').on('animationend', function () { $(this).remove(); });
      var $m = $(Xe.hinh(x, 'is-vao')); $m[0].style.setProperty('--dai', x.dai + '%'); $k.append($m);
      $('.s-hero__ten h2').text(x.ten); $('.s-hero__ten p').text(Xe.tien(x.gia) + ' một ngày, ' + x.cho + ' chỗ');
      $('.s-hero__ds button').each(function () { $(this).attr('aria-pressed', String($(this).data('id') === x.id)); });
    }
    $(document).on('chuyen:doi', ve); ve();
  });
})(jQuery);

/* ===== home/04-buoc ===== */
(function ($) {
  'use strict';
  $(function () {
    var $li = $('.s-buoc li'), $a = $('.s-buoc__anh');
    if (!$li.length) return;
    $a.html($li.find('img').map(function () { return '<img src="' + this.getAttribute('src') + '" alt="">'; }).get().join(''));
    function nay(i) { $li.removeClass('is-nay').eq(i).addClass('is-nay'); $a.children().each(function (k) { $(this).toggleClass('is-qua', k <= i); }); }
    nay(0);
    $li.each(function (i) { khiThay(this, function (on) { if (on) nay(i); }, { rootMargin: '-48% 0px -48% 0px' }); });
  });
})(jQuery);

/* ===== home/05-tuyen ===== */
// Giá trọn gói có tài xế theo tuyến, đổi theo cỡ xe
(function ($) {
  'use strict';
  $(function () {
    var $t = $('.tuyen');
    if (!$t.length) return;
    $t.html(Xe.DEN.map(function (d) { return '<li data-id="' + d.id + '"><b>' + d.ten + '</b><span class="tuyen__gia num"></span><span>' + d.km + ' km, ' + d.lai + '</span><span>' + (d.ngay === 1 ? 'Đi về trong ngày' : '2 ngày 1 đêm') + '</span></li>'; }).join(''));
    // Trên màn rộng giá nằm cột cuối
    function ve(id) { $t.children().each(function (i) { chayTien($(this).find('.tuyen__gia')[0], Xe.tronGoi(Xe.xe(id), Xe.DEN[i])); }); }
    $('.js-tuyen-xe').on('click', 'button', function () { $(this).attr('aria-pressed', 'true').siblings().attr('aria-pressed', 'false'); ve($(this).data('id')); });
    ve($('.js-tuyen-xe [aria-pressed="true"]').data('id'));
  });
})(jQuery);

/* ===== chi-tiet-xe/01-xe ===== */
(function ($) {
  'use strict';
  $(function () {
    if (!$('.s-ct').length) return;
    var x = Xe.tinh().xe, som = Xe.trongTu(x.id, Xe.homNay(), 1);
    document.title = 'Thuê ' + x.ten + ' ở Đắk Lắk | PAL Car';
    $('.s-ct h1').text(x.ten); $('.s-ct__san p').text(x.hop);
    var $h = $(Xe.hinh(x)); $h[0].style.setProperty('--dai', x.dai + '%'); $('.s-ct__anh').html($h);
    $('.s-ct__mo').text(x.mo);
    $('.s-ct__gia').html(Xe.tien(x.gia) + ' <small>một ngày</small>');
    $('.s-ct__so').html([['Số chỗ', x.cho + ' chỗ'], ['Hành lý', x.vali + ' vali lớn'], ['Hộp số', x.so], ['Nhiên liệu', x.dau], ['Mức tiêu thụ', String(x.lit).replace('.', ',') + ' lít/100 km'], ['Trống sớm nhất', Xe.ma(som) === Xe.ma(Xe.homNay()) ? 'Hôm nay' : Xe.ngay(som)]].map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + d[1] + '</dd></div>'; }).join(''));
    $('.s-ct__co').html(x.co.map(function (c) { return '<li>' + c + '</li>'; }).join(''));
    // Ba xe gần giá nhất
    var ds = Xe.XE.filter(function (y) { return y.id !== x.id; }).sort(function (a, b) { return Math.abs(a.gia - x.gia) - Math.abs(b.gia - x.gia); }).slice(0, 3);
    gan($('.js-khac').html(ds.map(theXe).join('')));
  });
})(jQuery);

/* ===== bang-gia/01-gia ===== */
(function ($) {
  'use strict';
  $(function () {
    $('.js-bang').html(Xe.XE.map(function (x) {
      return '<tr><th scope="row"><a href="chi-tiet-xe.html?xe=' + x.id + '"><img src="assets/images/' + x.anh + '.webp" width="' + x.w + '" height="' + x.h + '" alt="">' + x.ten + '</a></th>' +
        [['Ngày thường', x.gia], ['Thứ bảy, chủ nhật', x.gia * (1 + Xe.PHI.cuoiTuan)], ['Từ 7 ngày, mỗi ngày', x.gia * (1 - Xe.PHI.tu7)], ['Có tài xế', x.gia + Xe.PHI.taiXe]].map(function (g) { return '<td class="num" data-ten="' + g[0] + '">' + Xe.tien(g[1]) + '</td>'; }).join('') + '</tr>';
    }).join(''));
  });
})(jQuery);

/* ===== dat-xe/01-dat ===== */
(function ($) {
  'use strict';
  $(function () {
    var $f = $('.s-dat__form');
    if (!$f.length) return;
    var $lich = $('.lich__hai'), nay = Xe.homNay(), thang = null, dau = null, xeCu = '', ghi = '';
    $('.chon-xe').html(Xe.XE.map(function (x) { return '<button type="button" data-id="' + x.id + '"><img src="assets/images/' + x.anh + '.webp" width="' + x.w + '" height="' + x.h + '" alt=""><span>' + x.ten + '</span><small class="num">' + Xe.tien(x.gia) + '/ngày</small></button>'; }).join(''))
      .on('click', 'button', function () { Xe.dat({ xe: $(this).data('id') }); });
    function so(d) { return d.getFullYear() * 12 + d.getMonth(); }
    function bang(m) { // m = năm * 12 + tháng
      var d = new Date(Math.floor(m / 12), m % 12, 1), c = Xe.chon(), a = dau || Xe.doc(c.nhan), b = dau ? null : Xe.doc(c.tra), s = '<div><table><caption>Tháng ' + (m % 12 + 1) + '/' + Math.floor(m / 12) + '</caption><thead><tr>';
      ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function (t) { s += '<th scope="col">' + t + '</th>'; });
      s += '</tr></thead><tbody><tr>';
      var le = (d.getDay() + 6) % 7, i = le;
      if (le) s += '<td colspan="' + le + '"></td>';
      for (; d.getMonth() === m % 12; d = Xe.cong(d, 1), i++) {
        if (i && i % 7 === 0) s += '</tr><tr>';
        // Ngày trả được phép rơi vào ngày xe có khách mới nhận
        var ban = Xe.ban(c.xe, d), lop = [], tat = d < nay || (dau && d > dau ? !!Xe.banTrong(c.xe, dau, d) : ban), chon = false;
        if (+d === +a) { lop.push('is-dau'); chon = true; } if (b && +d === +b) { lop.push('is-cuoi'); chon = true; } if (b && d > a && d < b) lop.push('is-trong');
        s += '<td><button type="button" class="' + lop.join(' ') + '" data-ngay="' + Xe.ma(d) + '"' + (tat ? ' disabled' : '') + ' aria-pressed="' + chon + '" aria-label="' + Xe.ngay(d) + (ban ? ', đã có người giữ' : '') + '">' + d.getDate() + '</button></td>';
      }
      return s + '</tr></tbody></table></div>';
    }
    function ve() {
      var t = Xe.tinh();
      if (thang === null) thang = so(t.nhan);
      $lich.html(bang(thang) + bang(thang + 1));
      $('.lich__lui').prop('disabled', thang <= so(nay)); $('.lich__toi').prop('disabled', thang >= so(nay) + 5);
      $('.lich__ghi span').text(dau ? 'Nhận ' + Xe.ngay(dau) + '. Giờ chọn ngày trả.' : ghi || 'Nhận ' + Xe.ngay(t.nhan) + ', trả ' + Xe.ngay(t.tra) + '.');
      $('.s-dat__tom h2').text(t.xe.ten); $('.s-dat__ngay').text(Xe.ngay(t.nhan) + ' đến ' + Xe.ngay(t.tra) + (t.tai ? ', có tài xế' : ', tự lái'));
      $('#d-giao').prop('checked', !!Xe.chon().giao);
      $('.chon-xe button').each(function () { $(this).attr('aria-pressed', String($(this).data('id') === t.xe.id)); });
      if (t.xe.id !== xeCu) { xeCu = t.xe.id; var $h = $(Xe.hinh(t.xe)); $h[0].style.setProperty('--dai', t.xe.dai + '%'); $('.s-dat__xe').html($h); }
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
      if (moi && moi.xe) { dau = null; ghi = ''; }
      var t = Xe.tinh();
      if (t.ban) {
        var d = Xe.trongTu(t.xe.id, t.nhan, t.ngay), b = Xe.cong(d, t.ngay);
        if (!Xe.banTrong(t.xe.id, d, b)) {
          ghi = t.xe.ten + ' bận ' + Xe.ngay(t.ban) + ', đã dời sang ' + Xe.ngay(d) + ' đến ' + Xe.ngay(b) + '.';
          thang = so(d); Xe.dat({ nhan: Xe.ma(d), tra: Xe.ma(b) }); return;
        }
      }
      ve();
    }
    $(document).on('chuyen:doi', doi);
    // Bản demo: chỉ kiểm tra và báo, chưa gửi đi đâu
    $f.on('submit', function (e) {
      e.preventDefault();
      if (dau) { $f.find('.f-msg').addClass('is-error').text('Bạn chưa chọn ngày trả xe.'); return; }
      if (!checkForm($f)) return;
      var t = Xe.tinh();
      $f.find('.f-msg').text('Đã nhận yêu cầu thuê ' + t.xe.ten + ', ' + Xe.ngay(t.nhan) + ' đến ' + Xe.ngay(t.tra) + '. Chúng tôi sẽ gọi ' + $.trim($('#d-sdt').val()) + ' để xác nhận.');
    });
    doi();
  });
})(jQuery);
