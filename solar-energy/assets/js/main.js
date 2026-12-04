/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () {
    if (window.AOS) {
      AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 60 });
    }
    $('.js-year').text(new Date().getFullYear());

    // Đếm số khi cuộn tới
    var $counts = $('.js-count');
    if ($counts.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          var $el = $(entry.target);
          var to = parseInt($el.data('to'), 10) || 0;
          $({ n: 0 }).animate({ n: to }, {
            duration: 1400,
            step: function (now) { $el.text(Math.round(now).toLocaleString('vi-VN')); },
            complete: function () { $el.text(to.toLocaleString('vi-VN')); }
          });
        });
      }, { threshold: .6 });
      $counts.each(function () { io.observe(this); });
    }

    // Form đăng ký khảo sát / liên hệ (bản demo: chỉ kiểm tra và báo đã nhận)
    $('.js-lead-form').on('submit', function (e) {
      e.preventDefault();
      var $form = $(this);
      var $note = $form.find('.js-form-note');
      var name = $.trim($form.find('[name="name"]').val());
      var phone = String($form.find('[name="phone"]').val() || '').replace(/[\s.-]/g, '');
      if (!name) {
        $note.addClass('is-error').text('Bạn vui lòng cho biết tên để kỹ sư tiện xưng hô.');
        return;
      }
      if (!/^0\d{9}$/.test(phone)) {
        $note.addClass('is-error').text('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).');
        return;
      }
      $note.removeClass('is-error').text('Đã nhận! Kỹ sư của chúng tôi sẽ gọi lại cho ' + name + ' trong giờ làm việc.');
      this.reset();
    });
  });
})(jQuery);

/* ===== shared/header ===== */
(function ($) {
  'use strict';
  $(function () {
    var $header = $('.s-header');
    if (!$header.length) return;
    var $toggle = $header.find('.s-header__toggle');

    function setOpen(open) {
      $header.toggleClass('is-open', open);
      $('body').toggleClass('nav-open', open);
      $toggle.attr({ 'aria-expanded': open, 'aria-label': open ? 'Đóng menu' : 'Mở menu' });
      $toggle.find('i').toggleClass('fa-bars', !open).toggleClass('fa-xmark', open);
    }

    $toggle.on('click', function () { setOpen(!$header.hasClass('is-open')); });
    $header.find('.s-header__drawer a').on('click', function () { setOpen(false); });
    $(document).on('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    $(window).on('resize', function () { if (window.innerWidth >= 1200) setOpen(false); });

    var onScroll = function () { $header.toggleClass('is-scrolled', window.scrollY > 10); };
    $(window).on('scroll', onScroll);
    onScroll();
  });
})(jQuery);

/* ===== home/03-calc ===== */
(function ($) {
  'use strict';
  $(function () {
    var $calc = $('.s-calc');
    if (!$calc.length) return;

    // Số liệu ước tính: giá điện bình quân, tỉ lệ dùng điện ban ngày, suất đầu tư mỗi kWp
    var TYPES = {
      home: { price: 2900, day: 0.5, cost: 11000000 },
      shop: { price: 3100, day: 0.7, cost: 9500000 },
      factory: { price: 2000, day: 0.8, cost: 8000000 }
    };
    var YIELD = 130; // kWh / kWp / tháng tại Tây Nguyên
    var PANEL = 580; // Wp mỗi tấm

    var $range = $calc.find('.js-calc-bill');
    var fmt = function (n) { return Math.round(n).toLocaleString('vi-VN'); };
    var money = function (n) { return n >= 1e6 ? (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu' : fmt(n) + 'đ'; };

    function update() {
      var bill = Number($range.val());
      var t = TYPES[$calc.find('input[name="calc-type"]:checked').val()] || TYPES.home;
      var kwh = bill / t.price;
      var kwp = Math.max(3, Math.round((kwh * t.day / YIELD) * 2) / 2);
      var save = Math.min(kwp * YIELD * t.price, bill * 0.95);
      var cost = kwp * t.cost;
      $calc.find('.js-calc-bill-out').text(money(bill));
      $calc.find('.js-calc-kwp').text(kwp.toLocaleString('vi-VN'));
      $calc.find('.js-calc-panels').text(fmt(Math.ceil(kwp * 1000 / PANEL)));
      $calc.find('.js-calc-area').text(fmt(kwp * 5));
      $calc.find('.js-calc-save').text(money(save));
      $calc.find('.js-calc-cost').text(money(cost));
      $calc.find('.js-calc-payback').text((cost / (save * 12)).toLocaleString('vi-VN', { maximumFractionDigits: 1 }));
    }

    $range.on('input change', update);
    $calc.find('input[name="calc-type"]').on('change', update);
    update();
  });
})(jQuery);

/* ===== home/04-solutions ===== */
(function ($) {
  'use strict';
  $(function () {
    var $sol = $('.s-sol');
    if (!$sol.length) return;
    var $tabs = $sol.find('.s-sol__tab');
    $tabs.on('click', function () {
      var id = $(this).attr('aria-controls');
      $tabs.removeClass('is-active').attr('aria-selected', 'false');
      $(this).addClass('is-active').attr('aria-selected', 'true');
      $sol.find('.s-sol__panel').removeClass('is-active');
      $('#' + id).addClass('is-active');
    });
  });
})(jQuery);

/* ===== cong-trinh/02-grid ===== */
(function ($) {
  'use strict';
  $(function () {
    var $works = $('.s-works');
    if (!$works.length) return;
    var $buttons = $works.find('.s-works__filter button');
    $buttons.on('click', function () {
      var f = $(this).data('filter');
      $buttons.removeClass('is-active').attr('aria-pressed', 'false');
      $(this).addClass('is-active').attr('aria-pressed', 'true');
      $works.find('.s-works__grid > *').each(function () {
        $(this).toggleClass('is-hidden', f !== 'all' && $(this).data('cat') !== f);
      });
    });
  });
})(jQuery);

/* ===== chi-tiet-cong-trinh/03-body ===== */
(function ($) {
  'use strict';
  $(function () {
    if (!$('.s-case-body').length || !$.fancybox) return;
    $('[data-fancybox="cong-trinh"]').fancybox({ loop: true, buttons: ['zoom', 'close'] });
  });
})(jQuery);
