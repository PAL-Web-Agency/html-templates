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

    // Số đếm tăng dần khi vào màn hình: <span class="js-count" data-to="12500">0</span>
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
            el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('vi-VN');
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

/* ===== shared/consult-modal ===== */
(function ($) {
  'use strict';
  $(function () {
    var $modal = $('#consult-modal');
    if (!$modal.length) return;
    // Nút mở form có thể gắn tên máy: data-product="iPhone 15 Pro Max 256GB"
    $modal.on('show.bs.modal', function (e) {
      var product = $(e.relatedTarget).data('product') || '';
      $modal.find('.s-consult__product').html(product ? '<i class="fa-solid fa-mobile-screen"></i><span></span>' : '');
      $modal.find('.s-consult__product span').text(product);
      $modal.find('[name="product"]').val(product);
      $modal.find('.form-msg').removeClass('is-error').text('');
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

/* ===== shared/lead-form ===== */
(function ($) {
  'use strict';
  $(function () {
    // Mọi form liên hệ / tư vấn: <form class="js-lead-form"> với name="name", name="phone"
    $(document).on('submit', '.js-lead-form', function (e) {
      e.preventDefault();
      var $form = $(this);
      var $msg = $form.find('.form-msg');
      var $name = $form.find('[name="name"]');
      var $phone = $form.find('[name="phone"]');
      var nameOk = !!$.trim($name.val());
      var phoneOk = /^0\d{9}$/.test(String($phone.val()).replace(/[\s.]/g, ''));
      $name.closest('.field').toggleClass('is-error', !nameOk);
      $phone.closest('.field').toggleClass('is-error', !phoneOk);
      if (!nameOk || !phoneOk) {
        $msg.addClass('is-error').text('Vui lòng nhập họ tên và số điện thoại 10 số.');
        return;
      }
      $msg.removeClass('is-error').text('Cảm ơn bạn! Nova Mobile sẽ gọi lại tư vấn trong vòng 15 phút (giờ làm việc).');
      var product = $form.find('[name="product"]').val();
      this.reset();
      $form.find('[name="product"]').val(product);
    });
  });
})(jQuery);

/* ===== home/04-products ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-home-products');
    if (!$root.length) return;
    var $grid = $root.find('.s-home-products__grid');
    var $items = $root.find('.s-home-products__item');
    var $chips = $root.find('.s-home-products__filters .chip');
    var timer = null;

    // Lọc thẻ theo data-tags ("new", "deal", "used") với hiệu ứng mờ dần
    $chips.on('click', function () {
      var $chip = $(this);
      if ($chip.hasClass('is-active')) return;
      var filter = $chip.data('filter');
      $chips.removeClass('is-active').attr('aria-pressed', 'false');
      $chip.addClass('is-active').attr('aria-pressed', 'true');

      window.clearTimeout(timer);
      $grid.addClass('is-fading');
      timer = window.setTimeout(function () {
        $items.each(function () {
          var tags = (' ' + ($(this).attr('data-tags') || '') + ' ');
          $(this).toggleClass('is-hidden', tags.indexOf(' ' + filter + ' ') === -1);
        });
        // Thẻ vừa hiện ra chưa được AOS kích hoạt: hiện ngay
        $items.not('.is-hidden').find('[data-aos]').addBack('[data-aos]').addClass('aos-animate');
        $grid.removeClass('is-fading');
        if (window.AOS) window.AOS.refresh();
      }, 250);
    });
  });
})(jQuery);

/* ===== home/08-reviews ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-home-reviews');
    if (!$root.length || !$.fn.slick) return;
    $root.find('.s-home-reviews__slider').slick({
      slidesToShow: 1,
      slidesToScroll: 1,
      mobileFirst: true,
      autoplay: true,
      autoplaySpeed: 5000,
      speed: 600,
      arrows: true,
      dots: false,
      infinite: true,
      cssEase: 'cubic-bezier(.2, .7, .2, 1)',
      prevArrow: $root.find('.s-home-reviews__prev'),
      nextArrow: $root.find('.s-home-reviews__next'),
      responsive: [
        { breakpoint: 767, settings: { slidesToShow: 2 } },
        { breakpoint: 1199, settings: { slidesToShow: 3 } }
      ]
    });
  });
})(jQuery);

/* ===== shop/02-shop-grid ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-shop-grid');
    if (!$root.length) return;

    var $bar = $('.s-shop-toolbar');
    var $row = $root.find('.s-shop-grid__row');
    var $cols = $row.children('.s-shop-grid__col');
    var $promo = $row.children('.s-shop-grid__promo-col');
    var $empty = $root.find('.s-shop-grid__empty');
    var $brands = $bar.find('[data-brand]');
    var $sort = $bar.find('.s-shop-toolbar__sort');
    var $count = $bar.find('.js-shop-count');
    var $badge = $bar.find('.js-shop-badge');

    var state = { brand: 'all', price: 'all', cond: 'all', needs: [] };

    function readPanel() {
      state.price = $bar.find('[name="shop-price"]:checked').val() || 'all';
      state.cond = $bar.find('[name="shop-cond"]:checked').val() || 'all';
      state.needs = $bar.find('[name="shop-need"]:checked').map(function () { return this.value; }).get();
    }

    function setBrand(brand) {
      state.brand = brand;
      $brands.each(function () {
        var on = $(this).attr('data-brand') === brand;
        $(this).toggleClass('is-active', on).attr('aria-pressed', on ? 'true' : 'false');
      });
    }

    function matchPrice(p) {
      if (state.price === 'lt10') return p < 10000000;
      if (state.price === '10-20') return p >= 10000000 && p <= 20000000;
      if (state.price === 'gt20') return p > 20000000;
      return true;
    }

    function matches($col) {
      if (state.brand !== 'all' && $col.attr('data-brand') !== state.brand) return false;
      if (state.cond !== 'all' && $col.attr('data-cond') !== state.cond) return false;
      if (!matchPrice(parseInt($col.attr('data-price'), 10))) return false;
      if (state.needs.length) {
        var needs = ($col.attr('data-need') || '').split(' ');
        var ok = state.needs.some(function (n) { return needs.indexOf(n) > -1; });
        if (!ok) return false;
      }
      return true;
    }

    function sortCols() {
      var mode = $sort.val();
      var list = $cols.get().sort(function (a, b) {
        var pa = parseInt(a.getAttribute('data-price'), 10);
        var pb = parseInt(b.getAttribute('data-price'), 10);
        var oa = parseInt(a.getAttribute('data-order'), 10);
        var ob = parseInt(b.getAttribute('data-order'), 10);
        if (mode === 'price-asc') return pa - pb || oa - ob;
        if (mode === 'price-desc') return pb - pa || oa - ob;
        if (mode === 'discount') {
          return parseInt(b.getAttribute('data-discount'), 10) - parseInt(a.getAttribute('data-discount'), 10) || oa - ob;
        }
        return oa - ob;
      });
      $row.append(list);
      // Ô quảng cáo luôn nằm sau máy thứ 4
      if (list.length > 3) $promo.insertAfter(list[3]);
    }

    function apply() {
      var visible = 0;
      $cols.each(function () {
        var $c = $(this);
        var show = matches($c);
        $c.prop('hidden', !show);
        if (show) visible += 1;
      });

      var filters = (state.brand !== 'all' ? 1 : 0) + (state.price !== 'all' ? 1 : 0) +
        (state.cond !== 'all' ? 1 : 0) + state.needs.length;
      var panelFilters = filters - (state.brand !== 'all' ? 1 : 0);

      $promo.prop('hidden', filters > 0);
      $empty.prop('hidden', visible > 0);
      $count.text(visible);
      $badge.text(panelFilters).prop('hidden', panelFilters === 0);

      if (window.AOS) window.AOS.refresh();
    }

    function reset() {
      $bar.find('[name="shop-price"][value="all"], [name="shop-cond"][value="all"]').prop('checked', true);
      $bar.find('[name="shop-need"]').prop('checked', false);
      setBrand('all');
      readPanel();
      apply();
    }

    $brands.on('click', function () {
      setBrand($(this).attr('data-brand'));
      apply();
    });

    $bar.on('change', 'input', function () {
      readPanel();
      apply();
    });

    $sort.on('change', function () {
      sortCols();
      if (window.AOS) window.AOS.refresh();
    });

    $('.js-shop-reset').on('click', reset);

    // Tham số URL: ?hang=apple|samsung|xiaomi|oppo|vivo|google|cu & ?nhucau=chup-anh|choi-game|pin-trau|gia-tot
    function param(name) {
      var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
      return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')).toLowerCase() : '';
    }
    var hang = param('hang');
    var nhucau = param('nhucau');
    var hasPanelParam = false;

    if (hang === 'cu') {
      $bar.find('[name="shop-cond"][value="cu"]').prop('checked', true);
      hasPanelParam = true;
    } else if (hang && $brands.filter('[data-brand="' + hang + '"]').length) {
      setBrand(hang);
    }
    if (nhucau === 'gia-tot') {
      $bar.find('[name="shop-price"][value="lt10"]').prop('checked', true);
      hasPanelParam = true;
    } else if (nhucau && $bar.find('[name="shop-need"][value="' + nhucau + '"]').length) {
      $bar.find('[name="shop-need"][value="' + nhucau + '"]').prop('checked', true);
      hasPanelParam = true;
    }
    if (hasPanelParam) $('#shop-toolbar-more').collapse('show');

    readPanel();
    apply();
  });
})(jQuery);

/* ===== product/01-pd-main ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-pd-main');
    if (!$root.length) return;

    var NAME = 'iPhone 15 Pro Max';
    var $stage = $root.find('.s-pd-main__stage');
    var $img = $stage.find('.s-pd-main__img');
    var $thumbs = $root.find('.s-pd-main__thumb');
    var $lightbox = $root.find('.s-pd-main__lightbox a');
    var $caps = $root.find('.s-pd-main__cap');
    var $swatches = $root.find('.s-pd-main__swatch');
    var swapTimer = null;

    function money(n) {
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '₫';
    }

    // ---- Gallery: thumb swaps the main image; hidden links keep all 5 photos in the Fancybox group
    $thumbs.on('click', function () {
      var $t = $(this);
      if ($t.hasClass('is-active')) return;
      var idx = String($t.attr('data-index'));
      var src = $t.attr('data-src');
      var $link = $lightbox.filter('[data-index="' + idx + '"]');
      var caption = $link.attr('data-caption') || NAME;

      $thumbs.removeClass('is-active').attr('aria-pressed', 'false');
      $t.addClass('is-active').attr('aria-pressed', 'true');

      $lightbox.each(function () {
        var $a = $(this);
        if ($a.attr('data-index') === idx) {
          $a.removeAttr('data-fancybox').attr('data-fancybox-off', 'pd-gallery');
        } else if ($a.attr('data-fancybox-off')) {
          $a.removeAttr('data-fancybox-off').attr('data-fancybox', 'pd-gallery');
        }
      });

      $stage.addClass('is-fading');
      window.clearTimeout(swapTimer);
      swapTimer = window.setTimeout(function () {
        $stage.attr('href', src).attr('data-caption', caption).data('caption', caption);
        $stage.toggleClass('is-contain', $t.attr('data-fit') === 'contain');
        $img.one('load error', function () { $stage.removeClass('is-fading'); });
        $img.attr({ src: src, alt: caption });
        if ($img[0].complete) $stage.removeClass('is-fading');
      }, 220);
    });

    // ---- Storage / color: update price, installment and the consult button's product name
    function update() {
      var $cap = $caps.filter('.is-active');
      var cap = $cap.attr('data-cap');
      var price = parseInt($cap.attr('data-price'), 10);
      var old = price + 5500000;
      var off = Math.round((old - price) / old * 100);
      var month = Math.floor(price / 12 / 1000) * 1000;
      var color = $swatches.filter('.is-active').attr('data-color');
      var product = NAME + ' ' + cap + ' – ' + color;

      $root.find('.js-pd-cap').text(cap);
      $root.find('.js-pd-price').text(money(price));
      $root.find('.js-pd-old').text(money(old));
      $root.find('.js-pd-off').text('-' + off + '%');
      $root.find('.js-pd-month').text(money(month));
      $root.find('.js-pd-color').text(color);
      $root.find('.js-pd-consult').attr('data-product', product).data('product', product);

      $(document).trigger('pd:change', [{ cap: cap, price: money(price), product: product }]);
    }

    function pick($items, $item) {
      $items.removeClass('is-active').attr('aria-checked', 'false');
      $item.addClass('is-active').attr('aria-checked', 'true');
      update();
    }

    $caps.on('click', function () { pick($caps, $(this)); });
    $swatches.on('click', function () { pick($swatches, $(this)); });

    // Arrow keys move inside each radio group
    $root.find('[role="radiogroup"]').on('keydown', '[role="radio"]', function (e) {
      var key = e.which;
      if (key !== 37 && key !== 39 && key !== 38 && key !== 40) return;
      e.preventDefault();
      var $items = $(e.delegateTarget).find('[role="radio"]');
      var i = $items.index(this) + (key === 37 || key === 38 ? -1 : 1);
      var $next = $items.eq((i + $items.length) % $items.length);
      $next.trigger('focus').trigger('click');
    });
  });
})(jQuery);

/* ===== product/02-pd-tabs ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-pd-tabs');
    if (!$root.length) return;

    // Refresh AOS when a tab with animated content becomes visible
    $root.find('[data-toggle="tab"]').on('shown.bs.tab', function () {
      if (window.AOS) window.AOS.refresh();
    });

    // "128 đánh giá" link in the product info opens the reviews tab
    $(document).on('click', '.js-pd-to-reviews', function (e) {
      e.preventDefault();
      $('#pd-tabs-reviews-tab').tab('show');
      window.scrollTo(0, Math.max(0, $root.offset().top - 90));
    });
  });
})(jQuery);

/* ===== product/04-pd-mobilebar ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-pd-mobilebar');
    if (!$root.length) return;

    $('body').addClass('has-pd-bar');

    $(document).on('pd:change', function (e, info) {
      if (!info) return;
      $root.find('.js-pd-bar-cap').text(info.cap);
      $root.find('.js-pd-bar-price').text(info.price);
      $root.find('.js-pd-consult').attr('data-product', info.product).data('product', info.product);
    });
  });
})(jQuery);

/* ===== blog/02-blog-list ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-blog-list');
    if (!$root.length) return;

    var $chips = $root.find('[data-filter]');
    var $items = $root.find('.s-blog-list__item');
    var $ask = $items.filter('.s-blog-list__item--ask');
    var $posts = $items.not($ask);
    var $empty = $root.find('.s-blog-list__empty');

    $chips.on('click', function () {
      var $chip = $(this);
      var filter = $chip.data('filter');
      if ($chip.hasClass('is-active')) return;

      $chips.removeClass('is-active').attr('aria-pressed', 'false');
      $chip.addClass('is-active').attr('aria-pressed', 'true');

      var shown = 0;
      $posts.each(function () {
        var match = filter === 'all' || $(this).data('cat') === filter;
        $(this).toggleClass('is-hidden', !match);
        if (match) shown++;
      });
      // Thẻ hỏi đáp chỉ lấp lưới khi xem tất cả
      $ask.toggleClass('is-hidden', filter !== 'all');
      $empty.text(shown ? '' : 'Chưa có bài viết trong chủ đề này.');

      if (window.AOS) AOS.refresh();
    });
  });
})(jQuery);

/* ===== blog-detail/01-post-head ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-post-head');
    if (!$root.length) return;

    var url = window.location.href;

    // Link chia sẻ Facebook theo URL hiện tại (cả ở đầu và cuối bài)
    $('.js-post-share-fb').attr('href', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url));

    function fallbackCopy(text) {
      var $tmp = $('<textarea readonly></textarea>').val(text).addClass('sr-only');
      $('body').append($tmp);
      $tmp[0].select();
      try { document.execCommand('copy'); } catch (e) { /* bỏ qua */ }
      $tmp.remove();
    }

    // Nút sao chép liên kết: hiện "Đã sao chép" 2 giây
    $(document).on('click', '.js-post-copy', function () {
      var $btn = $(this);
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).catch(function () { fallbackCopy(url); });
      } else {
        fallbackCopy(url);
      }
      $btn.addClass('is-copied').attr('aria-label', 'Đã sao chép liên kết');
      clearTimeout($btn.data('copyTimer'));
      $btn.data('copyTimer', setTimeout(function () {
        $btn.removeClass('is-copied').attr('aria-label', 'Sao chép liên kết bài viết');
      }, 2000));
    });
  });
})(jQuery);

/* ===== blog-detail/02-post-body ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-post-body');
    if (!$root.length) return;

    var $links = $root.find('.s-post-body__toc a');
    var $heads = $links.map(function () {
      return $($(this).attr('href'))[0];
    });
    if (!$heads.length) return;

    var ticking = false;

    // Đánh dấu mục đang đọc: tiêu đề cuối cùng đã vượt qua vạch ~40% chiều cao màn hình
    function update() {
      ticking = false;
      var line = $(window).scrollTop() + Math.min(window.innerHeight * 0.4, 320);
      var index = -1;
      $heads.each(function (i) {
        if ($(this).offset().top <= line) index = i;
      });
      $links.removeClass('is-active').removeAttr('aria-current');
      if (index > -1) $links.eq(index).addClass('is-active').attr('aria-current', 'location');
    }

    $(window).on('scroll resize', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    });
    update();
  });
})(jQuery);

/* ===== contact/01-contact-main ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-contact-main');
    if (!$root.length) return;

    var OPEN = 8 * 60;        // 8:00
    var CLOSE = 21 * 60 + 30; // 21:30
    var $status = $root.find('.s-contact-main__status');
    var $text = $root.find('.s-contact-main__status-text');
    var $fill = $root.find('.s-contact-main__bar-fill');

    function fmt(mins) {
      var h = Math.floor(mins / 60);
      var m = mins % 60;
      if (h && m) return h + ' giờ ' + m + ' phút';
      if (h) return h + ' giờ';
      return m + ' phút';
    }

    function update() {
      var now = new Date();
      var cur = now.getHours() * 60 + now.getMinutes();
      var isOpen = cur >= OPEN && cur < CLOSE;
      var progress = Math.min(Math.max((cur - OPEN) / (CLOSE - OPEN), 0), 1);

      $status.toggleClass('is-open', isOpen).toggleClass('is-closed', !isOpen);
      if (isOpen) {
        var left = CLOSE - cur;
        $text.text(left <= 60 ? 'Đang mở · đóng sau ' + fmt(left) : 'Đang mở cửa');
      } else {
        $text.text(cur < OPEN ? 'Đã đóng · mở lúc 8:00' : 'Đã đóng · mở lại 8:00 mai');
      }
      $fill.css('width', (isOpen ? progress * 100 : (cur >= CLOSE ? 100 : 0)) + '%');
      $status.attr('title', 'Giờ địa phương: ' + now.getHours() + ':' + ('0' + now.getMinutes()).slice(-2));
    }

    update();
    setInterval(update, 60000);
  });
})(jQuery);

/* ===== faq/02-faq-list ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-faq-list');
    if (!$root.length) return;

    // Đánh dấu câu hỏi đang mở (viền chanh + đổ bóng)
    $root.on('show.bs.collapse', '.collapse', function () {
      $(this).closest('.s-faq-list__item').addClass('is-open');
    });
    $root.on('hide.bs.collapse', '.collapse', function () {
      $(this).closest('.s-faq-list__item').removeClass('is-open');
    });

    // Danh mục: tô sáng nhóm đang xem theo vị trí cuộn
    var $links = $root.find('.s-faq-list__nav a');
    var $groups = $root.find('.s-faq-list__group');
    var $navList = $root.find('.s-faq-list__nav ul');
    var current = '';
    var ticking = false;

    function setActive(id) {
      if (id === current) return;
      current = id;
      $links.removeClass('is-active');
      var $link = $links.filter('[href="#' + id + '"]').addClass('is-active');
      // Thanh pill cuộn ngang trên mobile: đưa mục đang chọn vào tầm nhìn
      if ($link.length && $navList.css('overflow-x') === 'auto') {
        var list = $navList[0];
        var left = $link[0].offsetLeft - list.offsetLeft - 20;
        if (list.scrollTo) list.scrollTo({ left: left, behavior: 'smooth' });
        else list.scrollLeft = left;
      }
    }

    function update() {
      ticking = false;
      var line = window.innerHeight * 0.35;
      var id = $groups.first().attr('id');
      $groups.each(function () {
        if (this.getBoundingClientRect().top <= line) id = this.id;
      });
      // Nhóm cuối ngắn: khi phần cuối danh sách đã lên màn hình thì chọn nhóm cuối
      var last = $groups.last()[0];
      if (last && last.getBoundingClientRect().bottom <= window.innerHeight - 40) id = last.id;
      setActive(id);
    }

    $(window).on('scroll resize', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    });
    update();
  });
})(jQuery);

/* ===== privacy/01-policy-body ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-policy-body');
    if (!$root.length) return;

    var OFFSET = 160; // header sticky + khoảng thở
    var $win = $(window);
    var $groups = $root.find('.s-policy-body__toc-group');
    var $subLinks = $root.find('.s-policy-body__toc-sub a');
    var $fill = $root.find('.s-policy-body__progress-fill');
    var $docs = $root.find('.s-policy-body__doc');
    var $heads = $root.find('.s-policy-body__doc h3[id]');
    var ticking = false;

    function current($items) {
      var line = $win.scrollTop() + OFFSET;
      var $hit = null;
      $items.each(function () {
        if ($(this).offset().top <= line) $hit = $(this);
      });
      return $hit;
    }

    function update() {
      ticking = false;
      var $doc = current($docs) || $docs.first();
      var $head = current($heads);
      var docId = $doc.attr('id');

      $groups.each(function () {
        var $g = $(this);
        $g.toggleClass('is-active', $g.children('.s-policy-body__toc-main').attr('href') === '#' + docId);
      });

      $subLinks.removeClass('is-active');
      if ($head && $head.closest('.s-policy-body__doc').attr('id') === docId) {
        $subLinks.filter('[href="#' + $head.attr('id') + '"]').addClass('is-active');
      }

      var $docsWrap = $root.find('.s-policy-body__docs');
      var start = $docsWrap.offset().top - OFFSET;
      var end = start + $docsWrap.outerHeight() - $win.height() + OFFSET;
      var pct = end > start ? ($win.scrollTop() - start) / (end - start) : 1;
      $fill.css('width', Math.min(Math.max(pct, 0), 1) * 100 + '%');
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    $win.on('scroll resize', onScroll);
    update();
  });
})(jQuery);
