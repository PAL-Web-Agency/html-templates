/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () {
    AOS.init({ duration: 900, easing: 'dl-ease', offset: 80, once: true });

    // Lead forms (no backend): validate required fields, show the success note.
    $('form.js-lead-form').on('submit', function (e) {
      e.preventDefault();
      var $form = $(this);
      var ok = true;
      $form.find('[required]').each(function () {
        var $f = $(this);
        var valid = $.trim($f.val()) !== '';
        if (valid && $f.attr('type') === 'tel') valid = /^[0-9 +.]{9,14}$/.test($f.val());
        $f.closest('.field').toggleClass('is-invalid', !valid);
        if (!valid) ok = false;
      });
      if (!ok) return;
      $form.find('.form-success').addClass('is-visible');
      this.reset();
    });

    $('form.js-lead-form').on('input change', '.is-invalid input, .is-invalid select', function () {
      $(this).closest('.field').removeClass('is-invalid');
    });
  });
})(jQuery);

/* ===== shared/float-contact ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-float-contact');
    if (!$root.length) return;
    var $top = $root.find('.fc-top');
    $(window).on('scroll.fc', function () {
      $top.toggleClass('is-visible', window.scrollY > 700);
    }).trigger('scroll.fc');
    $top.on('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
})(jQuery);

/* ===== shared/header ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-header');
    if (!$root.length) return;
    var $body = $('body');
    var $toggle = $root.find('.hd-toggle');
    var $panel = $root.find('.hd-panel');

    $(window).on('scroll.hd', function () {
      $root.toggleClass('is-scrolled', window.scrollY > 48);
    }).trigger('scroll.hd');

    function setMenu(open) {
      $body.toggleClass('is-menu-open', open);
      $toggle.attr('aria-expanded', open ? 'true' : 'false');
      $panel.attr('aria-hidden', open ? 'false' : 'true');
    }

    $toggle.on('click', function () { setMenu(true); });
    $root.find('.hd-close, .hd-backdrop').on('click', function () { setMenu(false); });
    $(document).on('keydown.hd', function (e) {
      if (e.key === 'Escape' && $body.hasClass('is-menu-open')) setMenu(false);
    });
    $(window).on('resize.hd', function () {
      if (window.innerWidth >= 1200 && $body.hasClass('is-menu-open')) setMenu(false);
    });
  });
})(jQuery);

/* ===== home/04-services ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-services');
    if (!$root.length) return;
    var $cursor = $root.find('.svc-cursor');
    var $img = $cursor.find('img');
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    $root.find('.svc-item a').on('mouseenter', function () {
      $img.attr('src', $(this).data('img'));
      $cursor.addClass('is-visible');
    }).on('mouseleave', function () {
      $cursor.removeClass('is-visible');
    });

    $root.on('mousemove', function (e) {
      var offset = $root.offset();
      $cursor.css({ left: e.pageX - offset.left + 170, top: e.pageY - offset.top });
    });
  });
})(jQuery);

/* ===== home/06-before-after ===== */
(function ($) {
  'use strict';
  $(function () {
    var $stages = $('.s-before-after .ba-stage');
    if (!$stages.length) return;

    $stages.each(function () {
      var stage = this;
      var $stage = $(stage);
      var dragging = false;

      function setPos(pct) {
        pct = Math.max(0, Math.min(100, pct));
        stage.style.setProperty('--pos', pct + '%');
        $stage.attr('aria-valuenow', Math.round(pct));
      }

      function fromEvent(e) {
        var rect = stage.getBoundingClientRect();
        setPos(((e.clientX - rect.left) / rect.width) * 100);
      }

      stage.addEventListener('pointerdown', function (e) {
        dragging = true;
        stage.setPointerCapture(e.pointerId);
        fromEvent(e);
      });
      stage.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
      stage.addEventListener('pointerup', function () { dragging = false; });
      stage.addEventListener('pointercancel', function () { dragging = false; });

      $stage.on('keydown', function (e) {
        var now = parseFloat($stage.attr('aria-valuenow')) || 50;
        if (e.key === 'ArrowLeft') { setPos(now - 5); e.preventDefault(); }
        if (e.key === 'ArrowRight') { setPos(now + 5); e.preventDefault(); }
      });
    });
  });
})(jQuery);

/* ===== home/08-testimonials ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-testimonials');
    if (!$root.length) return;
    var $current = $root.find('.ts-current');
    $root.find('#ts-carousel').on('slid.bs.carousel', function (e) {
      $current.text(('0' + (e.to + 1)).slice(-2));
    });
  });
})(jQuery);

/* ===== du-an/01-grid ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-du-an-grid');
    if (!$root.length) return;
    var $items = $root.find('.pg-item');
    var $chips = $root.find('.pg-chip');
    var $empty = $root.find('.pg-empty');

    $chips.on('click', function () {
      var filter = $(this).data('filter');
      $chips.removeClass('is-active').attr('aria-pressed', 'false');
      $(this).addClass('is-active').attr('aria-pressed', 'true');

      var shown = 0;
      $items.each(function () {
        var $it = $(this);
        var match = filter === 'all' || $it.data('cat') === filter;
        // Wide cards only stay wide in the unfiltered view.
        $it.toggleClass('is-wide', match && filter === 'all' && $it.is('[data-wide]'));
        if (match) {
          shown++;
          $it.removeClass('is-hidden').addClass('is-entering');
        } else {
          $it.addClass('is-hidden');
        }
      });
      $empty.toggleClass('is-visible', shown === 0);
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { $items.removeClass('is-entering'); });
      });
      if (window.AOS) AOS.refresh();
    });
  });
})(jQuery);

/* ===== chi-tiet-du-an/03-project-gallery ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-pj-gallery');
    if (!$root.length) return;
    var $modal = $root.find('#pgal-modal');
    var $carousel = $root.find('#pgal-carousel');

    // Move the modal to <body> so it sits above the sticky header.
    $modal.appendTo('body');

    $root.find('.pgal-item').on('click', function () {
      $carousel.carousel(parseInt($(this).data('index'), 10) || 0);
      $modal.modal('show');
    });

    $(document).on('keydown.pgal', function (e) {
      if (!$modal.hasClass('show')) return;
      if (e.key === 'ArrowLeft') $carousel.carousel('prev');
      if (e.key === 'ArrowRight') $carousel.carousel('next');
    });
  });
})(jQuery);

/* ===== chi-tiet-tin-tuc/01-article ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-article');
    if (!$root.length || !('IntersectionObserver' in window)) return;
    var $links = $root.find('.ar-toc ol a');

    // Table-of-contents highlight follows the heading currently in view.
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        $links.removeClass('is-active').filter('[href="#' + entry.target.id + '"]').addClass('is-active');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });

    $root.find('.ar-body h2[id]').each(function () { io.observe(this); });
  });
})(jQuery);
