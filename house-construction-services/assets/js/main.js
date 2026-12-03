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
            easing: 'swing',
            step: function (now) { $el.text(Math.round(now)); },
            complete: function () { $el.text(to); }
          });
        });
      }, { threshold: .6 });
      $counts.each(function () { io.observe(this); });
    }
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

/* ===== index/04-estimator ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.js-estimator');
    if (!$form.length) return;

    var fmt = function (n) { return n.toLocaleString('vi-VN'); };

    function calc() {
      var area = Math.max(0, parseFloat($form.find('[name="area"]').val()) || 0);
      var floors = parseInt($form.find('[name="floors"]').val(), 10) || 1;
      var price = parseInt($form.find('[name="pkg"]:checked').val(), 10) || 0;
      var total = area * floors;
      if ($form.find('[name="roof"]').is(':checked')) total += area * 0.5;
      if ($form.find('[name="found"]').is(':checked')) total += area * 0.4;
      var cost = total * price;
      var months = Math.max(3, Math.round(2.5 + floors * 1.2 + (price > 6000000 ? 1 : 0)));

      $('.js-est-total').text(cost >= 1e9
        ? (cost / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ'
        : Math.round(cost / 1e6).toLocaleString('vi-VN') + ' triệu');
      $('.js-est-area').text(fmt(Math.round(total)) + ' m²');
      $('.js-est-price').text(fmt(price) + 'đ/m²');
      $('.js-est-time').text('khoảng ' + months + ' tháng');
    }

    $form.on('input change', calc);
    $form.on('submit', function (e) { e.preventDefault(); });
    calc();
  });
})(jQuery);

/* ===== du-an/01-list ===== */
(function ($) {
  'use strict';
  $(function () {
    var $filter = $('.js-filter');
    if (!$filter.length) return;
    var $items = $('.js-filter-grid').children();

    $filter.on('click', 'button', function () {
      var cat = $(this).data('filter');
      $(this).addClass('is-active').siblings().removeClass('is-active');
      $items.each(function () {
        $(this).toggleClass('is-hidden', cat !== '*' && $(this).data('cat') !== cat);
      });
      if (window.AOS) AOS.refresh();
    });
  });
})(jQuery);

/* ===== chi-tiet-du-an/03-gallery ===== */
(function ($) {
  'use strict';
  $(function () {
    var $links = $('.js-gallery a');
    var $box = $('.lightbox');
    if (!$links.length || !$box.length) return;
    var $img = $box.find('.lightbox__img');
    var index = 0;

    function show(i) {
      index = (i + $links.length) % $links.length;
      var $a = $links.eq(index);
      $img.attr({ src: $a.attr('href'), alt: $a.find('img').attr('alt') });
    }
    function open(i) {
      show(i);
      $box.addClass('is-open').attr('aria-hidden', 'false');
      $('body').addClass('nav-open');
    }
    function close() {
      $box.removeClass('is-open').attr('aria-hidden', 'true');
      $('body').removeClass('nav-open');
    }

    $links.on('click', function (e) { e.preventDefault(); open($links.index(this)); });
    $box.find('.lightbox__close').on('click', close);
    $box.find('.lightbox__nav--prev').on('click', function () { show(index - 1); });
    $box.find('.lightbox__nav--next').on('click', function () { show(index + 1); });
    $box.on('click', function (e) { if (e.target === this) close(); });
    $(document).on('keydown', function (e) {
      if (!$box.hasClass('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  });
})(jQuery);

/* ===== lien-he/01-contact ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.js-contact-form');
    if (!$form.length) return;

    $form.on('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $form.find('[required]').each(function () {
        var valid = $.trim($(this).val()) !== '';
        if ($(this).attr('type') === 'tel') valid = /^[0-9 +.]{9,15}$/.test($.trim($(this).val()));
        $(this).closest('.field').toggleClass('is-error', !valid);
        if (!valid && ok) { $(this).trigger('focus'); ok = false; }
      });
      if (!ok) return;
      $form.find('.s-contact__ok').prop('hidden', false);
      this.reset();
    });
  });
})(jQuery);
