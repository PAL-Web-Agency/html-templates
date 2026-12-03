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

    // Không cho chọn ngày đã qua
    var now = new Date();
    var iso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('input[type="date"]').attr('min', iso);

    // Form giữ sân / liên hệ (bản demo: kiểm tra rồi báo đã nhận)
    $('.js-lead-form').on('submit', function (e) {
      e.preventDefault();
      var $note = $(this).find('.js-form-note');
      var name = $.trim($(this).find('[name="name"]').val() || '');
      var phone = String($(this).find('[name="phone"]').val() || '').replace(/[\s.-]/g, '');
      if (!name) {
        $note.addClass('is-error').text('Bạn cho sân xin tên để tiện xưng hô nhé.');
        return;
      }
      if (!/^0\d{9}$/.test(phone)) {
        $note.addClass('is-error').text('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).');
        return;
      }
      $note.removeClass('is-error').text('Đã nhận! Lễ tân Dink sẽ gọi lại cho ' + name + ' trong 10 phút để xác nhận.');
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

/* ===== home/02-slots ===== */
(function ($) {
  'use strict';
  $(function () {
    var $slots = $('.s-slots');
    if (!$slots.length) return;
    // Ghi ngày hôm nay vào tiêu đề bảng sân
    var d = new Date();
    var days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    $slots.find('.js-today').text(days[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1));
  });
})(jQuery);

/* ===== home/08-gallery ===== */
(function ($) {
  'use strict';
  $(function () {
    if (!$('.s-gallery').length || !$.fancybox) return;
    $('[data-fancybox="san"]').fancybox({ loop: true, buttons: ['zoom', 'close'] });
  });
})(jQuery);

/* ===== tin-tuc/02-posts ===== */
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
      $posts.find('.pcard').each(function () {
        $(this).toggleClass('is-hidden', f !== 'all' && $(this).data('cat') !== f);
      });
    });
  });
})(jQuery);
