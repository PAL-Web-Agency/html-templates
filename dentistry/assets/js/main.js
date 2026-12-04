/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () {
    AOS.init({ duration: 700, easing: 'ease-out-cubic', offset: 60, once: true });

    // Gallery lightbox: every <a data-fancybox="<group>"> opens in Fancybox 3 (auto-bound, no per-section init needed)
    if ($.fancybox) {
      $.extend(true, $.fancybox.defaults, {
        loop: true,
        buttons: ['zoom', 'slideShow', 'thumbs', 'close'],
        animationEffect: 'zoom-in-out',
        transitionEffect: 'slide'
      });
    }

    $('.js-year').text(new Date().getFullYear());

    // Count-up numbers (e.g. 24.500) when they enter the viewport
    var $counts = $('.js-count');
    if ($counts.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var to = parseInt(el.getAttribute('data-to'), 10) || 0;
          var start = null;
          var step = function (ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / 1600, 1);
            var val = Math.round(to * (1 - Math.pow(1 - p, 3)));
            el.textContent = val.toLocaleString('vi-VN');
            if (p < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
          io.unobserve(el);
        });
      }, { threshold: 0.6 });
      $counts.each(function () { io.observe(this); });
    }
  });
})(jQuery);

/* ===== shared/contact-form ===== */
(function ($) {
  'use strict';
  $(function () {
    $('.js-lead-form').on('submit', function (e) {
      e.preventDefault();
      var $form = $(this);
      var $msg = $form.find('.form-msg');
      var $name = $form.find('[name="name"]');
      var $phone = $form.find('[name="phone"]');
      var phoneOk = /^0\d{9}$/.test(String($phone.val()).replace(/[\s.]/g, ''));
      $name.closest('.field').toggleClass('is-error', !$.trim($name.val()));
      $phone.closest('.field').toggleClass('is-error', !phoneOk);
      if (!$.trim($name.val()) || !phoneOk) {
        $msg.addClass('is-error').text('Vui lòng nhập họ tên và số điện thoại 10 số.');
        return;
      }
      $msg.removeClass('is-error').text('Cảm ơn bạn! Lễ tân DL Dentistry sẽ gọi lại xác nhận lịch hẹn trong vòng một giờ làm việc.');
      this.reset();
      $form.find('.js-tooth-clear').trigger('click');
    });
  });
})(jQuery);

/* ===== shared/cta ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-cta');
    if (!$root.length) return;
    $root.on('click', '.slot', function () {
      var $slot = $(this);
      $slot.addClass('is-active').siblings('.slot').removeClass('is-active');
      $root.find('.js-slot-label').text($slot.data('slot'));
    });
  });
})(jQuery);

/* ===== shared/float ===== */
(function ($) {
  'use strict';
  $(function () {
    var $top = $('.s-float__top');
    if (!$top.length) return;
    var onScroll = function () { $top.toggleClass('is-visible', window.scrollY > 600); };
    $(window).on('scroll', onScroll);
    onScroll();
  });
})(jQuery);

/* ===== shared/header ===== */
(function ($) {
  'use strict';
  $(function () {
    var $header = $('.s-header');
    if (!$header.length) return;
    var onScroll = function () { $header.toggleClass('is-scrolled', window.scrollY > 30); };
    $(window).on('scroll', onScroll);
    onScroll();
    var $toggle = $header.find('.s-header__toggle');
    $('#header-mobile')
      .on('show.bs.collapse', function () { $toggle.addClass('is-open').attr('aria-expanded', 'true'); })
      .on('hide.bs.collapse', function () { $toggle.removeClass('is-open').attr('aria-expanded', 'false'); });
  });
})(jQuery);

/* ===== home/01-hero ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-hero');
    if (!$root.length) return;
    var $imgs = $root.find('.s-hero__slides img');
    var $bars = $root.find('.s-hero__bars span');
    var i = 0;
    if ($imgs.length < 2) return;
    window.setInterval(function () {
      i = (i + 1) % $imgs.length;
      $imgs.removeClass('is-active').eq(i).addClass('is-active');
      $bars.removeClass('is-active');
      // force reflow so the progress animation restarts
      void $bars.get(i).offsetWidth;
      $bars.eq(i).addClass('is-active');
    }, 5000);
  });
})(jQuery);

/* ===== home/04-services ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-services-acc');
    if (!$root.length) return;
    var $img = $root.find('.js-acc-img');
    var $cap = $root.find('.js-acc-cap');
    $root.find('.collapse').on('show.bs.collapse', function () {
      var $item = $(this).closest('.s-services-acc__item');
      $root.find('.s-services-acc__item').removeClass('is-open');
      $item.addClass('is-open');
      var src = $item.data('img');
      if ($img.attr('src') === src) return;
      $img.addClass('is-fading');
      window.setTimeout(function () {
        $img.attr('src', src);
        $cap.text($item.data('cap'));
        $img.removeClass('is-fading');
      }, 250);
    }).on('hide.bs.collapse', function () {
      $(this).closest('.s-services-acc__item').removeClass('is-open');
    });
  });
})(jQuery);

/* ===== home/05-shade ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-shade');
    if (!$root.length) return;
    var $tabs = $root.find('.s-shade__tabs button');
    var setShade = function ($el, $label, idx) {
      $el.attr('class', $el.attr('class').replace(/shade-\d+/, 'shade-' + (idx + 1)));
      $label.text($tabs.eq(idx).text());
    };
    $tabs.on('click', function () {
      var idx = parseInt($(this).data('i'), 10);
      $tabs.removeClass('is-active').attr('aria-checked', 'false');
      $(this).addClass('is-active').attr('aria-checked', 'true');
      setShade($root.find('.js-shade-now'), $root.find('.js-shade-now-label'), idx);
      setShade($root.find('.js-shade-goal'), $root.find('.js-shade-goal-label'), Math.max(0, idx - 6));
    });
  });
})(jQuery);

/* ===== home/06-compare ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-compare');
    if (!$root.length) return;
    $root.find('.s-compare__range').on('input change', function () {
      this.parentNode.style.setProperty('--pos', this.value + '%');
    });
  });
})(jQuery);

/* ===== home/08-stories ===== */
(function ($) {
  'use strict';
  $(function () {
    var $slider = $('.s-stories .js-stories');
    if (!$slider.length || !$.fn.slick) return;
    var $bar = $('.s-stories .js-stories-bar');
    $slider.on('init reInit afterChange', function (e, slick, current) {
      var cur = (current || 0) + slick.options.slidesToShow;
      var show = typeof slick.activeBreakpoint === 'number' ? slick.breakpointSettings[slick.activeBreakpoint].slidesToShow : slick.options.slidesToShow;
      cur = (current || 0) + show;
      $bar.css('width', Math.min(100, (cur / slick.slideCount) * 100) + '%');
    });
    $slider.slick({
      slidesToShow: 3,
      slidesToScroll: 1,
      infinite: false,
      arrows: true,
      prevArrow: $('.s-stories .js-stories-prev'),
      nextArrow: $('.s-stories .js-stories-next'),
      speed: 600,
      responsive: [
        { breakpoint: 992, settings: { slidesToShow: 2 } },
        { breakpoint: 640, settings: { slidesToShow: 1 } }
      ]
    });
  });
})(jQuery);

/* ===== home/11-booking ===== */
(function ($) {
  'use strict';
  $(function () {
    var day = String(new Date().getDay());
    $('.s-booking__hours li').each(function () {
      $(this).toggleClass('is-today', String($(this).data('days')).split(',').indexOf(day) > -1);
    });
    var $chart = $('.s-booking .js-tooth-chart');
    if (!$chart.length) return;
    var $form = $chart.closest('form');
    var $label = $form.find('.js-tooth-label');
    var $input = $form.find('[name="tooth"]');
    var W = 300, H = 280, cx = W / 2, rx = 118, ry = 118;
    // FDI numbering: quadrant 1 (upper right) .. 4 (lower right), tooth 1 (central) .. 8 (wisdom)
    var quads = [
      { q: 1, upper: true, side: -1 },
      { q: 2, upper: true, side: 1 },
      { q: 3, upper: false, side: 1 },
      { q: 4, upper: false, side: -1 }
    ];
    quads.forEach(function (Q) {
      for (var t = 1; t <= 8; t++) {
        var a = (t - 0.5) / 8 * (Math.PI / 2) * 0.98;
        var x = cx + Q.side * Math.sin(a) * rx;
        var yOff = Math.cos(a) * ry * 0.92;
        var y = Q.upper ? (H / 2 - 14) - yOff + 10 : (H / 2 + 14) + yOff - 10;
        var num = '' + Q.q + t;
        $('<button type="button" class="s-booking__tooth' + (t === 8 ? ' is-wisdom' : '') + '"></button>')
          .text(num)
          .attr({ 'data-tooth': num, 'aria-label': 'Răng số ' + num })
          .css({ left: x + 'px', top: y + 'px' })
          .appendTo($chart);
      }
    });
    $chart.on('click', '.s-booking__tooth', function () {
      var $t = $(this);
      var on = !$t.hasClass('is-active');
      $chart.find('.s-booking__tooth').removeClass('is-active');
      $t.toggleClass('is-active', on);
      var n = on ? $t.data('tooth') : '';
      $label.text(on ? 'Răng số ' + n : 'Chưa chọn');
      $input.val(n);
    });
    $form.find('.js-tooth-clear').on('click', function () {
      $chart.find('.s-booking__tooth').removeClass('is-active');
      $label.text('Chưa chọn');
      $input.val('');
    });
  });
})(jQuery);

/* ===== about/01-about-hero ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.s-about-hero .js-sub-form');
    if (!$form.length) return;
    $form.on('submit', function (e) {
      e.preventDefault();
      var $msg = $form.find('.form-msg');
      var email = $.trim($form.find('[name="email"]').val());
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        $msg.addClass('is-error').text('Vui lòng nhập email hợp lệ.');
        return;
      }
      $msg.removeClass('is-error').text('Đã đăng ký! Chúng tôi sẽ nhắc bạn khi đến hạn khám răng.');
      this.reset();
    });
  });
})(jQuery);

/* ===== blog/02-blog-list ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-blog-list');
    if (!$root.length) return;
    var $posts = $root.find('.js-post');
    $root.find('.s-blog-list__filter button').on('click', function () {
      var f = $(this).data('filter');
      $(this).addClass('is-active').siblings().removeClass('is-active');
      $posts.each(function () {
        $(this).toggleClass('is-hidden', f !== 'all' && $(this).data('cat') !== f);
      });
      $root.find('.s-blog-list__empty').toggleClass('is-visible', !$posts.not('.is-hidden').length);
      if (window.AOS) AOS.refresh();
    });
  });
})(jQuery);

/* ===== blog-detail/02-post-body ===== */
(function ($) {
  'use strict';
  $(function () {
    var $fb = $('.s-post-body__share a[href*="facebook.com/sharer"]');
    if (!$fb.length || !/^https?:/.test(window.location.protocol)) return;
    $fb.attr('href', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(window.location.href));
  });
})(jQuery);
