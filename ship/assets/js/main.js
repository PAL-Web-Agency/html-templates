(function ($) {
  'use strict';

  $(function () {
    /* ===== base ===== */
    if (window.AOS) {
      AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 60 });
    }
    $('.js-year').text(new Date().getFullYear());

    var fmtVnd = function (n) {
      return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
    };

    /* ===== shared/header ===== */
    (function () {
      var $header = $('.s-header');
      if (!$header.length) return;
      var $toggle = $header.find('.s-header__toggle');
      var $drawer = $header.find('.s-header__drawer');

      var onScroll = function () { $header.toggleClass('is-scrolled', window.scrollY > 10); };
      $(window).on('scroll', onScroll);
      onScroll();

      var setOpen = function (open) {
        $toggle.attr('aria-expanded', open ? 'true' : 'false').attr('aria-label', open ? 'Đóng menu' : 'Mở menu');
        $drawer.toggleClass('is-open', open);
        $('body').toggleClass('nav-open', open);
      };
      $toggle.on('click', function () { setOpen($toggle.attr('aria-expanded') !== 'true'); });
      $drawer.on('click', 'a', function () { setOpen(false); });
      $(document).on('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
      $(window).on('resize', function () { if (window.innerWidth >= 1200) setOpen(false); });
    })();

    /* ===== contact/02-form ===== */
    (function () {
      var $form = $('.js-contact-form');
      if (!$form.length) return;
      $form.on('submit', function (e) {
        e.preventDefault();
        var $note = $form.find('.form-note');
        var name = $.trim($form.find('[name="name"]').val());
        var phone = $.trim($form.find('[name="phone"]').val());
        if (!name || !/^0\d{9,10}$/.test(phone.replace(/\s/g, ''))) {
          $note.removeClass('is-ok').text('Vui lòng nhập họ tên và số điện thoại hợp lệ (10–11 số).');
          return;
        }
        $note.addClass('is-ok').text('Đã nhận yêu cầu của ' + name + '. Điều phối sẽ gọi lại trong 15 phút (giờ làm việc).');
        $form[0].reset();
      });
    })();

    /* ===== home/02-desk ===== */
    (function () {
      var $desk = $('.s-desk');
      if (!$desk.length) return;
      var $tabs = $desk.find('.s-desk__tab');

      var activate = function ($tab, focus) {
        $tabs.removeClass('is-active').attr({ 'aria-selected': 'false', tabindex: '-1' });
        $tab.addClass('is-active').attr({ 'aria-selected': 'true', tabindex: '0' });
        $desk.find('.s-desk__pane').removeClass('is-active');
        $('#' + $tab.attr('aria-controls')).addClass('is-active');
        if (focus) $tab.trigger('focus');
      };
      $tabs.on('click', function () { activate($(this)); });
      $tabs.on('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var i = $tabs.index(this) + (e.key === 'ArrowRight' ? 1 : -1);
        activate($tabs.eq((i + $tabs.length) % $tabs.length), true);
      });

      // Link #tra-cuu (header, footer) mở thẳng tab tra cứu
      var openTrackFromHash = function () {
        if (location.hash === '#tra-cuu') {
          activate($('#tab-track'));
          setTimeout(function () { $desk[0].scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
        }
      };
      $(window).on('hashchange', openTrackFromHash);
      openTrackFromHash();

      // Báo cước nhanh
      var $quote = $desk.find('.js-quote');
      var calc = function () {
        var $route = $quote.find('[name="route"] option:selected');
        var rate = Number($route.data('rate'));
        var min = Number($route.data('min'));
        var k = Number($quote.find('[name="kind"]').val());
        var kg = Math.max(0, Number($quote.find('[name="kg"]').val()) || 0);
        var $pickup = $quote.find('[name="pickup"]');
        var total = Math.max(min, kg * rate * k);
        if ($pickup.is(':checked')) total += Number($pickup.val());
        total = Math.ceil(total / 1000) * 1000;
        $quote.find('.js-quote-total').text(kg ? fmtVnd(total) : '—');
        $quote.find('.js-quote-eta').text('Giao dự kiến: ' + $route.data('eta'));
      };
      $quote.on('input change', calc).on('submit', function (e) { e.preventDefault(); });
      calc();

      // Tra cứu vận đơn (dữ liệu mẫu)
      var $track = $desk.find('.js-track');
      var $out = $desk.find('.js-track-out');
      var steps = [
        ['Đã nhận hàng tại kho Buôn Ma Thuột', '14:12 · 3 kiện, 46 kg'],
        ['Đã lên xe chuyến 19:00', '18:40 · xe 47C-218.xx'],
        ['Đang trên đường', 'Qua Đồng Xoài lúc 01:55'],
        ['Tới kho TP.HCM, chờ giao', 'Dự kiến 05:00'],
        ['Giao thành công', 'Ảnh ký nhận gửi qua Zalo']
      ];
      var render = function (code) {
        code = $.trim(code).toUpperCase();
        if (!/^KC\d{6,}$/.test(code)) {
          $out.html('<p class="s-desk__track-miss">Không tìm thấy mã <b></b>. Mã vận đơn bắt đầu bằng KC và có ít nhất 6 chữ số, ví dụ KC24120581.</p>');
          $out.find('b').text(code || '(trống)');
          return;
        }
        var now = 2;
        var $list = $('<ol class="s-desk__timeline"></ol>');
        $.each(steps, function (i, s) {
          $('<li></li>').addClass(i < now ? 'is-done' : i === now ? 'is-now' : '')
            .append($('<b></b>').text(s[0]), $('<small></small>').text(s[1]))
            .appendTo($list);
        });
        $out.empty().append(
          $('<div class="s-desk__track-head"></div>').append($('<b></b>').text(code + ' · BMT → TP.HCM'), $('<span></span>').text('Đang vận chuyển')),
          $list
        );
      };
      $track.on('submit', function (e) {
        e.preventDefault();
        render($track.find('[name="code"]').val());
      });
      $desk.find('.js-track-sample').on('click', function () {
        $track.find('[name="code"]').val('KC24120581');
        render('KC24120581');
      });
    })();

    /* ===== home/03-board ===== */
    (function () {
      var $clock = $('.s-board .js-clock');
      if (!$clock.length) return;
      var tick = function () {
        var d = new Date();
        $clock.text(('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2));
      };
      tick();
      setInterval(tick, 15000);
    })();

    /* ===== home/06-figures ===== */
    (function () {
      var $nums = $('.s-figures .js-count');
      if (!$nums.length || !('IntersectionObserver' in window)) return;
      var fmt = function (n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          var $n = $(en.target);
          var to = Number($n.data('to'));
          var start = null;
          var step = function (t) {
            if (!start) start = t;
            var p = Math.min(1, (t - start) / 1400);
            $n.text(fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      }, { threshold: .5 });
      $nums.each(function () { $(this).text('0'); io.observe(this); });
    })();

    /* ===== tin-tuc/01-posts ===== */
    (function () {
      var $posts = $('.s-posts');
      if (!$posts.length) return;
      $posts.find('.s-posts__filter button').on('click', function () {
        var f = $(this).data('filter');
        $(this).addClass('is-active').siblings().removeClass('is-active');
        $posts.find('.s-posts__card').each(function () {
          $(this).toggleClass('is-hidden', f !== 'all' && $(this).data('cat') !== f);
        });
      });
    })();

    /* ===== home/08-fleet ===== */
    (function () {
      var $fleet = $('.s-fleet');
      if (!$fleet.length) return;
      var $tabs = $fleet.find('.s-fleet__tab');
      $tabs.on('click', function () {
        var $t = $(this);
        $tabs.removeClass('is-active').attr('aria-selected', 'false');
        $t.addClass('is-active').attr('aria-selected', 'true');
        $fleet.find('.s-fleet__pane').removeClass('is-active');
        $('#' + $t.attr('aria-controls')).addClass('is-active');
      });
    })();
  });
})(jQuery);
