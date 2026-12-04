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

    // Filter bars (gallery, projects, shop): <div class="js-filter" data-target=".grid" data-key="cat">
    // Several bars may point at the same grid; an item shows when it matches every bar.
    $('.js-filter').on('click', 'button', function () {
      var $btn = $(this);
      var $bar = $btn.closest('.js-filter');
      var target = $bar.data('target');
      $btn.addClass('is-active').siblings().removeClass('is-active');

      var rules = $('.js-filter').filter(function () { return $(this).data('target') === target; }).map(function () {
        return { key: $(this).data('key') || 'cat', value: String($(this).find('.is-active').data('filter')) };
      }).get();

      var shown = 0;
      $(target).children().each(function () {
        var $item = $(this);
        var ok = rules.every(function (r) { return r.value === '*' || String($item.data(r.key)) === r.value; });
        $item.toggleClass('is-hidden', !ok);
        if (ok) { shown += 1; }
      });
      $bar.closest('section').find('.s-shop__empty').toggleClass('is-shown', shown === 0);
      if (window.AOS) { AOS.refresh(); }
    });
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
      $msg.removeClass('is-error').text('Cảm ơn bạn! DL Painting sẽ gọi lại trong ít phút.');
      this.reset();
    });
  });
})(jQuery);

/* ===== shared/faq ===== */
(function ($) {
  'use strict';
  $(function () {
    var $faq = $('.faq');
    if (!$faq.length) { return; }
    $faq.on('show.bs.collapse', '.collapse', function () { $(this).closest('.faq__item').addClass('is-open'); });
    $faq.on('hide.bs.collapse', '.collapse', function () { $(this).closest('.faq__item').removeClass('is-open'); });
  });
})(jQuery);

/* ===== shared/header ===== */
(function ($) {
  'use strict';
  $(function () {
    var $header = $('.s-header');
    if (!$header.length) { return; }
    var $toggle = $header.find('.s-header__toggle');
    $toggle.on('click', function () {
      var open = !$header.hasClass('is-open');
      $header.toggleClass('is-open', open);
      $toggle.attr({ 'aria-expanded': open, 'aria-label': open ? 'Đóng menu' : 'Mở menu' });
    });
    $header.find('.s-header__drawer a').on('click', function () {
      $header.removeClass('is-open');
      $toggle.attr('aria-expanded', false);
    });
    var onScroll = function () { $header.toggleClass('is-scrolled', $(window).scrollTop() > 10); };
    $(window).on('scroll', onScroll);
    onScroll();
  });
})(jQuery);

/* ===== home/07-try ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-home-try');
    if (!$root.length) { return; }
    $root.on('click', '.s-home-try__chips button', function () {
      var $b = $(this);
      $b.addClass('is-active').siblings().removeClass('is-active');
      $root.find('.js-try-wall').attr('fill', $b.data('hex'));
      $root.find('.js-try-name').text($b.data('name'));
      $root.find('.js-try-code').text($b.data('code'));
    });
  });
})(jQuery);

/* ===== home/09-stats ===== */
(function ($) {
  'use strict';
  $(function () {
    var $nums = $('.s-home-stats .js-count');
    if (!$nums.length || !('IntersectionObserver' in window)) { return; }
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        io.unobserve(entry.target);
        var $el = $(entry.target);
        var to = Number($el.data('to'));
        var suffix = $el.data('suffix') || '';
        $({ v: 0 }).animate({ v: to }, {
          duration: 1400,
          easing: 'swing',
          step: function (v) { $el.text(fmt(Math.round(v)) + suffix); },
          complete: function () { $el.text(fmt(to) + suffix); }
        });
      });
    }, { threshold: .6 });
    $nums.each(function () { io.observe(this); });
  });
})(jQuery);

/* ===== home/10-reviews ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-home-reviews');
    if (!$root.length) { return; }
    var $cards = $root.find('.review');
    var $items = $root.find('.carousel-item');
    // Thẻ ở cả 2 lượt trượt cao bằng thẻ dài nhất để khối không co giãn khi chuyển lượt.
    function equalize() {
      $cards.css('min-height', '');
      $items.addClass('is-measuring');
      var max = 0;
      $cards.each(function () { max = Math.max(max, this.offsetHeight); });
      $items.removeClass('is-measuring');
      $cards.css('min-height', max + 'px');
    }
    var timer;
    $(window).on('resize', function () { clearTimeout(timer); timer = setTimeout(equalize, 150); });
    $(window).on('load', equalize);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(equalize); }
    equalize();
  });
})(jQuery);

/* ===== project-detail/02-compare ===== */
(function ($) {
  'use strict';
  $(function () {
    $('.s-proj-compare .js-compare').each(function () {
      var box = this;
      $(box).find('.compare__range').on('input change', function () {
        box.style.setProperty('--pos', this.value + '%');
      });
    });
  });
})(jQuery);

/* ===== product/01-product ===== */
(function ($) {
  'use strict';
  // Mã màu → thông tin hiển thị khi mở san-pham-chi-tiet.html?mau=DL-xxxx
  var PRODUCTS = {
    'DL-2555': {
      name: 'Kiwi Non',
      hex: '#c4cf7a',
      tone: 'Tông vừa',
      series: 'Lụa Nội Thất',
      line: 'noi',
      img: 'room-1.jpg',
      cls: 'paint-dl2555'
    },
    'DL-0050': {
      name: 'Xanh Biển Sâu',
      hex: '#2f5f7a',
      tone: 'Tông đậm',
      series: 'Bền Màu Ngoại Thất',
      line: 'ngoai',
      img: 'room-7.webp',
      cls: 'paint-dl0050'
    },
    'DL-0515': {
      name: 'Xanh Vườn',
      hex: '#8aa37b',
      tone: 'Tông vừa',
      series: 'Lụa Nội Thất',
      line: 'noi',
      img: 'room-3.jpg',
      cls: 'paint-dl0515'
    },
    'DL-2570': {
      name: 'Vàng Chanh Mây',
      hex: '#f2d572',
      tone: 'Tông sáng',
      series: 'Mịn Kháng Khuẩn',
      line: 'noi',
      img: 'why-1.webp',
      cls: 'paint-dl2570'
    },
    'DL-0040': {
      name: 'Xanh Dương Jazz',
      hex: '#3a5a9b',
      tone: 'Tông đậm',
      series: 'Lụa Nội Thất',
      line: 'noi',
      img: 'room-5.webp',
      cls: 'paint-dl0040'
    },
    'DL-0560': {
      name: 'Cam Đất Nung',
      hex: '#c8693f',
      tone: 'Tông vừa',
      series: 'Bền Màu Ngoại Thất',
      line: 'ngoai',
      img: 'room-4.webp',
      cls: 'paint-dl0560'
    },
    'DL-1000': {
      name: 'Xanh Rừng Đêm',
      hex: '#1f3d33',
      tone: 'Tông đậm',
      series: 'Mịn Kháng Khuẩn',
      line: 'noi',
      img: 'room-2.jpg',
      cls: 'paint-dl1000'
    },
    'DL-0095': {
      name: 'Tím Khói',
      hex: '#b7b0bd',
      tone: 'Tông sáng',
      series: 'Lụa Nội Thất',
      line: 'noi',
      img: 'room-8.jpg',
      cls: 'paint-dl0095'
    },
    'DL-0110': {
      name: 'Trắng Sữa',
      hex: '#f3efe6',
      tone: 'Tông sáng',
      series: 'Bền Màu Ngoại Thất',
      line: 'ngoai',
      img: 'service-residential.webp',
      cls: 'paint-dl0110'
    },
    'DL-0310': {
      name: 'Hồng Phấn',
      hex: '#efc4bb',
      tone: 'Tông sáng',
      series: 'Mịn Kháng Khuẩn',
      line: 'noi',
      img: 'project-1.jpg',
      cls: 'paint-dl0310'
    },
    'DL-0330': {
      name: 'Đỏ Gạch',
      hex: '#a7412f',
      tone: 'Tông đậm',
      series: 'Bền Màu Ngoại Thất',
      line: 'ngoai',
      img: 'about-1.webp',
      cls: 'paint-dl0330'
    },
    'DL-0710': {
      name: 'Xanh Ngọc',
      hex: '#4c9a92',
      tone: 'Tông vừa',
      series: 'Lụa Nội Thất',
      line: 'noi',
      img: 'room-6.webp',
      cls: 'paint-dl0710'
    }
  };
  $(function () {
    var $root = $('.s-product.js-product');
    if (!$root.length) { return; }

    $root.on('click', '.s-product__opts li', function () {
      $(this).addClass('is-active').siblings().removeClass('is-active');
    });

    var code = (new URLSearchParams(window.location.search).get('mau') || '').toUpperCase();
    var p = PRODUCTS[code];
    if (!p) { return; }
    $root.removeClass(function (i, cls) { return (cls.match(/paint-\S+/g) || []).join(' '); }).addClass(p.cls);
    $root.find('.js-p-name').text(p.name);
    $root.find('.js-p-code').text(code);
    $root.find('.js-p-hex').text(p.hex.toUpperCase());
    $root.find('.js-p-tone').text(p.tone);
    $root.find('.s-product__series').contents().last()[0].nodeValue = ' · Dòng ' + p.series;
    $root.find('.js-p-try').attr('href', 'son-thu.html?mau=' + code);
    var TONE_TEXT = {
      'Tông sáng': 'giúp căn phòng rộng và sáng hơn, dễ phối với nội thất gỗ, vải lanh và các gam trung tính.',
      'Tông vừa': 'đủ đậm để tạo cá tính nhưng vẫn dịu mắt, hợp làm tường chính hoặc một mảng nhấn sau sofa, đầu giường.',
      'Tông đậm': 'sâu và sang, hợp làm mảng tường nhấn, phòng đọc sách hoặc mặt tiền phong cách hiện đại.'
    };
    $root.find('.s-product__desc').text(p.name + ' là màu ' + p.tone.toLowerCase() + ', ' + TONE_TEXT[p.tone] + ' ' +
      (p.line === 'noi' ? 'Dòng sơn nội thất gốc nước, màng sơn mịn, ít mùi và lau chùi dễ dàng.' : 'Dòng sơn ngoại thất chống tia UV, chống thấm và chống bám bụi, giữ màu bền dưới nắng mưa.'));
    $root.find('.s-product__thumbs a').first().attr('href', 'assets/images/' + p.img).find('img').attr('src', 'assets/images/' + p.img);
    document.title = p.name + ' ' + code + ' – Sơn ' + (p.line === 'noi' ? 'nội thất' : 'ngoại thất') + ' DL Painting';
  });
})(jQuery);

/* ===== try/02-visualizer ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-viz.js-viz');
    if (!$root.length) { return; }

    var NAMES = {};
    $root.find('.viz__swatches button').each(function () {
      NAMES[String($(this).data('hex')).toLowerCase()] = { name: $(this).data('name'), code: $(this).data('code'), product: !!$(this).data('product') };
    });
    var SURFACES = ['main', 'accent', 'trim'];
    var state = {};
    var scene = 'phong-khach';
    var surface = 'main';
    var current = null;

    var $scene = function () { return $root.find('.viz__scene[data-scene="' + scene + '"]'); };
    var label = function (hex) { var c = NAMES[hex]; return c ? c.name + ' · ' + c.code : hex.toUpperCase(); };

    function initScene(key) {
      var $svg = $root.find('.viz__scene[data-scene="' + key + '"]');
      state[key] = {};
      SURFACES.forEach(function (s) { state[key][s] = String($svg.data(s)).toLowerCase(); });
    }
    $root.find('.viz__scene').each(function () { initScene($(this).data('scene')); });

    function paint(key) {
      var $svg = $root.find('.viz__scene[data-scene="' + key + '"]');
      SURFACES.forEach(function (s) { $svg.find('.viz-surface[data-surface="' + s + '"]').attr('fill', state[key][s]); });
    }

    function render() {
      var $svg = $scene();
      var st = state[scene];
      $root.find('.viz__surfaces button').each(function () {
        var s = $(this).data('surface');
        $(this).toggleClass('is-active', s === surface).attr('aria-checked', s === surface);
        $(this).find('.js-surface-label').text($svg.data('label-' + s));
        $(this).find('.js-surface-color').text(label(st[s]));
        $(this).find('.viz__dot')[0].style.background = st[s];
      });
      var $list = $root.find('.js-summary').empty();
      SURFACES.forEach(function (s) {
        var $li = $('<li>');
        $('<span>').css('background', st[s]).appendTo($li);
        $('<b>').text($svg.data('label-' + s)).appendTo($li);
        $('<em>').text(label(st[s])).appendTo($li);
        $list.append($li);
      });
      var text = 'Chào DL Painting, tôi muốn tư vấn phối màu (' + $root.find('.viz__scenes .is-active').text().trim() + '): ' +
        SURFACES.map(function (s) { return $svg.data('label-' + s) + ' ' + label(st[s]); }).join('; ');
      $root.data('summary', text);
    }

    function setCurrent($btn) {
      current = $btn;
      $root.find('.viz__swatches button').removeClass('is-active');
      $btn.addClass('is-active');
      $root.find('.js-cur-swatch')[0].style.background = $btn.data('hex');
      $root.find('.js-cur-name').text($btn.data('name'));
      $root.find('.js-cur-code').text($btn.data('code'));
      $root.find('.js-cur-tone').text('· ' + $btn.data('tone'));
      var code = $btn.data('code');
      $root.find('.js-viz-product').attr('href', $btn.data('product') ? 'san-pham-chi-tiet.html?mau=' + code : 'cua-hang.html');
    }

    function flash(s) {
      var $els = $scene().find('.viz-surface[data-surface="' + s + '"]');
      $els.removeClass('is-flash');
      void $els[0].getBoundingClientRect();
      $els.addClass('is-flash');
    }

    function selectScene(key) {
      if (!state[key]) { return; }
      scene = key;
      $root.find('.viz__scenes button').each(function () {
        var on = $(this).data('scene') === key;
        $(this).toggleClass('is-active', on).attr('aria-selected', on);
      });
      $root.find('.viz__scene').removeClass('is-active');
      $scene().addClass('is-active');
      render();
    }

    $root.on('click', '.viz__scenes button', function () { selectScene($(this).data('scene')); });

    $root.on('click', '.viz__surfaces button', function () {
      surface = $(this).data('surface');
      render();
      flash(surface);
    });

    $root.on('click', '.viz-surface', function () {
      surface = $(this).data('surface');
      if (current) {
        state[scene][surface] = String(current.data('hex')).toLowerCase();
        paint(scene);
      }
      render();
      flash(surface);
    });

    $root.on('click', '.viz__swatches button', function () {
      setCurrent($(this));
      state[scene][surface] = String($(this).data('hex')).toLowerCase();
      paint(scene);
      render();
    });

    $root.on('click', '.viz__families button', function () {
      var fam = String($(this).data('family'));
      $(this).addClass('is-active').siblings().removeClass('is-active');
      $root.find('.viz__swatches li').each(function () {
        $(this).toggleClass('is-hidden', fam !== '*' && $(this).data('family') !== fam);
      });
    });

    var toast = function (msg) {
      var $t = $root.find('.js-viz-toast').text(msg);
      clearTimeout($t.data('timer'));
      $t.data('timer', setTimeout(function () { $t.text(''); }, 3000));
    };

    $root.on('click', '.js-viz-reset', function () {
      initScene(scene);
      paint(scene);
      render();
      toast('Đã đưa không gian về màu gốc.');
    });

    $root.on('click', '.js-viz-copy', function () {
      var text = $root.data('summary');
      var done = function () { toast('Đã sao chép — dán vào Zalo để gửi cho DL nhé!'); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { window.prompt('Sao chép nội dung:', text); });
      } else {
        window.prompt('Sao chép nội dung:', text);
      }
    });

    $root.on('click', '.js-viz-zalo', function () {
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText($root.data('summary')); }
      toast('Đã sao chép phối màu, dán vào khung chat Zalo.');
    });

    $root.on('click', '.js-viz-save', function () {
      var svg = $scene()[0];
      var clone = svg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', 1200);
      clone.setAttribute('height', 750);
      var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 750;
        canvas.getContext('2d').drawImage(img, 0, 0);
        var a = document.createElement('a');
        a.download = 'dl-painting-' + scene + '.png';
        a.href = canvas.toDataURL('image/png');
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast('Đã lưu ảnh phối màu.');
      };
      img.src = url;
    });

    // Deep links: son-thu.html?mau=DL-2555&canh=nha-pho
    var params = new URLSearchParams(window.location.search);
    $root.find('.viz__scene').each(function () { paint($(this).data('scene')); });
    selectScene(params.get('canh') || 'phong-khach');
    var code = (params.get('mau') || '').toUpperCase();
    var $pre = $root.find('.viz__swatches button[data-code="' + code + '"]');
    if ($pre.length) {
      $pre.trigger('click');
      toast('Đã sơn màu ' + $pre.data('name') + ' lên tường chính.');
    }
  });
})(jQuery);
