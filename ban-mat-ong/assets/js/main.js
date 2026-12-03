/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () {
    if (window.AOS) {
      AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 60 });
    }
    $('.js-year').text(new Date().getFullYear());

    // Kiểm tra số điện thoại Việt Nam (10 số, bắt đầu bằng 0)
    window.ongRayPhoneOk = function (v) {
      return /^0\d{9}$/.test(String(v || '').replace(/[\s.-]/g, ''));
    };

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
  });
})(jQuery);

/* ===== shared/cart ===== */
(function ($) {
  'use strict';
  $(function () {
    var KEY = 'ongray-cart';
    var $count = $('.js-cart-count');
    var $toast = $('.js-toast');
    var timer;

    function read() { try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; } }
    function write(n) { try { localStorage.setItem(KEY, n); } catch (e) { /* bỏ qua */ } }
    function render() { var n = read(); $count.text(n > 0 ? n : ''); }

    render();

    $(document).on('click', '.js-add-cart', function () {
      var $btn = $(this);
      var qty = parseInt($btn.closest('.s-product__info').find('.js-qty input').val(), 10) || 1;
      write(read() + qty);
      render();
      $toast.find('.js-toast-text').text('Đã thêm ' + qty + ' × ' + ($btn.data('name') || 'sản phẩm') + ' vào giỏ');
      $toast.addClass('is-show');
      clearTimeout(timer);
      timer = setTimeout(function () { $toast.removeClass('is-show'); }, 3200);
    });
  });
})(jQuery);

/* ===== shared/footer ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.js-news-form');
    if (!$form.length) return;
    $form.on('submit', function (e) {
      e.preventDefault();
      var $input = $form.find('input[name="email"]');
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($input.val());
      $form.find('.js-form-note').text(ok ? 'Cảm ơn bạn! Chúng tôi sẽ báo khi có mật mới.' : 'Email chưa đúng, bạn kiểm tra lại giúp nhé.');
      if (ok) $input.val('');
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
    $header.find('.s-header__menu a').on('click', function () { setOpen(false); });
    $(document).on('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    $(window).on('resize', function () { if (window.innerWidth >= 1200) setOpen(false); });

    var onScroll = function () { $header.toggleClass('is-scrolled', window.scrollY > 10); };
    $(window).on('scroll', onScroll);
    onScroll();
  });
})(jQuery);

/* ===== shared/order-cta ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.js-lead-form');
    if (!$form.length) return;
    $form.on('submit', function (e) {
      e.preventDefault();
      var $phone = $form.find('input[name="phone"]');
      var $note = $form.find('.js-form-note');
      var ok = window.ongRayPhoneOk($phone.val());
      $phone.closest('.field').toggleClass('is-invalid', !ok);
      $note.toggleClass('is-ok', ok).toggleClass('is-error', !ok)
        .text(ok ? 'Đã nhận! Chúng tôi sẽ gọi lại cho bạn trong 15 phút.' : 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
      if (ok) $form[0].reset();
    });
  });
})(jQuery);

/* ===== gioi-thieu/05-gallery ===== */
(function () {
  'use strict';
  if (window.Fancybox && document.querySelector('[data-fancybox]')) {
    window.Fancybox.bind('[data-fancybox]', { Thumbs: false });
  }
})();

/* ===== san-pham/01-shop ===== */
(function ($) {
  'use strict';
  $(function () {
    var $filter = $('.js-filter');
    if (!$filter.length) return;
    var $cards = $('.js-filter-grid .p-card');

    $filter.on('click', 'button', function () {
      var cat = $(this).data('filter');
      $filter.find('button').removeClass('is-active');
      $(this).addClass('is-active');
      $cards.each(function () {
        $(this).toggleClass('is-hidden', cat !== 'all' && $(this).data('cat') !== cat);
      });
      $('.js-filter-count').text($cards.not('.is-hidden').length);
    });
  });
})(jQuery);

/* ===== chi-tiet-san-pham/01-product ===== */
(function ($) {
  'use strict';
  $(function () {
    var $main = $('.js-gallery-main');
    if (!$main.length) return;

    $('.s-product__thumbs').on('click', 'button', function () {
      var src = $(this).data('src');
      $(this).addClass('is-active').siblings().removeClass('is-active');
      $main.attr('href', src).find('img').attr('src', src);
    });

    $('.js-sizes').on('click', 'button', function () {
      var $b = $(this);
      $b.addClass('is-active').attr('aria-checked', 'true').siblings().removeClass('is-active').attr('aria-checked', 'false');
      $('.js-price').text($b.data('price'));
      $('.js-price-note').text($b.data('note'));
    });

    $('.js-qty').on('click', 'button', function () {
      var $input = $(this).siblings('input');
      var v = (parseInt($input.val(), 10) || 1) + parseInt($(this).data('step'), 10);
      $input.val(Math.min(50, Math.max(1, v)));
    });
  });
})(jQuery);

/* ===== chi-tiet-bai-viet/01-article ===== */
(function ($) {
  'use strict';
  $(function () {
    var $btn = $('.js-copy-link');
    if (!$btn.length) return;
    $btn.on('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
      $btn.find('i').attr('class', 'fa-solid fa-check');
      setTimeout(function () { $btn.find('i').attr('class', 'fa-solid fa-link'); }, 1800);
    });
  });
})(jQuery);

/* ===== lien-he/01-contact ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.js-order-form');
    if (!$form.length) return;
    $form.on('submit', function (e) {
      e.preventDefault();
      var $name = $form.find('[name="name"]');
      var $phone = $form.find('[name="phone"]');
      var nameOk = $.trim($name.val()).length > 1;
      var phoneOk = window.ongRayPhoneOk($phone.val());
      $name.closest('.field').toggleClass('is-invalid', !nameOk);
      $phone.closest('.field').toggleClass('is-invalid', !phoneOk);
      var ok = nameOk && phoneOk;
      $form.find('.js-form-note').toggleClass('is-ok', ok).toggleClass('is-error', !ok)
        .text(ok ? 'Đã nhận đơn! Chúng tôi sẽ gọi xác nhận trong 15 phút.' : 'Bạn điền giúp họ tên và số điện thoại 10 số nhé.');
      if (ok) {
        $form[0].reset();
        try { localStorage.removeItem('ongray-cart'); } catch (err) { /* bỏ qua */ }
        $('.js-cart-count').text('');
      }
    });
  });
})(jQuery);
