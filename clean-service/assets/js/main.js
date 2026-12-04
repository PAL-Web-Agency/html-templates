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
    } else {
      $counts.each(function () { $(this).text((parseInt($(this).data('to'), 10) || 0).toLocaleString('vi-VN')); });
    }

    // Không cho chọn ngày đã qua
    var now = new Date();
    var iso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('input[type="date"]').attr('min', iso);

    // Form gọi lại / liên hệ (bản demo: kiểm tra rồi báo đã nhận)
    $('.js-lead-form').on('submit', function (e) {
      e.preventDefault();
      var $note = $(this).find('.js-form-note');
      var name = $.trim($(this).find('[name="name"]').val() || '');
      var phone = String($(this).find('[name="phone"]').val() || '').replace(/[\s.-]/g, '');
      if (!name) {
        $note.addClass('is-error').text('Cho chúng tôi xin tên để tiện xưng hô nhé.');
        return;
      }
      if (!/^0\d{9}$/.test(phone)) {
        $note.addClass('is-error').text('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).');
        return;
      }
      $note.removeClass('is-error').text('Đã nhận! Điều phối viên sẽ gọi lại cho ' + name + ' trong 15 phút.');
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

/* ===== home/04-estimate ===== */
(function ($) {
  'use strict';
  $(function () {
    var $est = $('.s-est');
    if (!$est.length) return;
    var $form = $est.find('.s-est__card');

    function money(n) { return n.toLocaleString('vi-VN') + 'đ'; }
    function round10k(n) { return Math.round(n / 10000) * 10000; }

    function update() {
      var $kind = $form.find('[name="kind"]:checked');
      var rate = parseInt($kind.val(), 10);
      var min = parseInt($kind.data('min'), 10);
      var speed = parseInt($kind.data('speed'), 10); // m² mỗi người mỗi giờ
      var area = parseInt($form.find('[name="area"]').val(), 10);
      var extra = 0;
      $form.find('[name="add"]:checked').each(function () { extra += parseInt(this.value, 10); });

      var low = round10k(Math.max(rate * area, min) + extra);
      var high = round10k(low * 1.15);
      var crew = area <= 60 ? 2 : area <= 150 ? 3 : 4;
      if (speed < 20) crew += 1;
      var hours = Math.max(1, Math.ceil((area / speed / crew) * 2) / 2);

      $form.find('.js-est-area').text(area + ' m²');
      $form.find('.js-est-price').text(money(low) + ' – ' + money(high));
      $form.find('.js-est-crew').text(crew + ' nhân viên · khoảng ' + hours.toLocaleString('vi-VN') + ' giờ');
    }

    $form.on('input change', 'input', update);
    $form.on('submit', function (e) { e.preventDefault(); });
    update();
  });
})(jQuery);

/* ===== cam-nang/02-posts ===== */
(function ($) {
  'use strict';
  $(function () {
    var $posts = $('.s-posts');
    if (!$posts.length) return;
    var $buttons = $posts.find('.s-posts__filter button');
    $buttons.on('click', function () {
      var f = $(this).data('filter');
      $buttons.removeClass('is-active').attr('aria-pressed', 'false');
      $(this).addClass('is-active').attr('aria-pressed', 'true');
      $posts.find('.s-posts__card').each(function () {
        $(this).toggleClass('is-hidden', f !== 'all' && $(this).data('cat') !== f);
      });
    });
  });
})(jQuery);
