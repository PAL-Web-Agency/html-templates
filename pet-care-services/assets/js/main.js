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

    // Không cho chọn ngày đã qua ở các ô ngày đặt lịch
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('input[type="date"]').attr('min', iso);

    // Form giữ chỗ / đặt lịch (bản demo: chỉ kiểm tra và báo đã nhận)
    $('.js-lead-form').on('submit', function (e) {
      e.preventDefault();
      var $form = $(this);
      var $note = $form.find('.js-form-note');
      var $name = $form.find('[name="name"]');
      var name = $.trim($name.val() || '');
      var phone = String($form.find('[name="phone"]').val() || '').replace(/[\s.-]/g, '');
      if ($name.length && !name) {
        $note.addClass('is-error').text('Bạn cho tiệm xin tên để tiện xưng hô nhé.');
        return;
      }
      if (!/^0\d{9}$/.test(phone)) {
        $note.addClass('is-error').text('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).');
        return;
      }
      $note.removeClass('is-error').text('Đã nhận! Lông Xù sẽ gọi lại' + (name ? ' cho ' + name : '') + ' trong 10 phút để xác nhận lịch.');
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

/* ===== home/03-pets ===== */
(function ($) {
  'use strict';
  $(function () {
    var $pets = $('.s-pets');
    if (!$pets.length) return;
    var $tabs = $pets.find('.s-pets__tab');
    $tabs.on('click', function () {
      $tabs.removeClass('is-active').attr('aria-selected', 'false');
      $(this).addClass('is-active').attr('aria-selected', 'true');
      $pets.find('.s-pets__panel').removeClass('is-active');
      $('#' + $(this).attr('aria-controls')).addClass('is-active');
    });
  });
})(jQuery);

/* ===== home/06-price ===== */
(function ($) {
  'use strict';
  $(function () {
    var $price = $('.s-price');
    if (!$price.length) return;
    var $btns = $price.find('.s-price__toggle button');
    $btns.on('click', function () {
      $btns.removeClass('is-active').attr('aria-selected', 'false');
      $(this).addClass('is-active').attr('aria-selected', 'true');
      $price.find('.s-price__panel').removeClass('is-active');
      $('#' + $(this).attr('aria-controls')).addClass('is-active');
    });
  });
})(jQuery);

/* ===== home/09-wall ===== */
(function ($) {
  'use strict';
  $(function () {
    if (!$('.s-wall').length || !$.fancybox) return;
    $('[data-fancybox="tiem"]').fancybox({ loop: true, buttons: ['zoom', 'close'] });
  });
})(jQuery);

/* ===== cua-hang/03-shop ===== */
(function ($) {
  'use strict';
  $(function () {
    var $shop = $('.s-shop');
    if (!$shop.length) return;
    var $buttons = $shop.find('.s-shop__filter button');
    $buttons.on('click', function () {
      var f = $(this).data('filter');
      $buttons.removeClass('is-active').attr('aria-pressed', 'false');
      $(this).addClass('is-active').attr('aria-pressed', 'true');
      $shop.find('.pcard').each(function () {
        $(this).toggleClass('is-hidden', f !== 'all' && $(this).data('cat') !== f);
      });
    });
  });
})(jQuery);
