/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () {
    $('.js-year').text(new Date().getFullYear());

    // Tab dùng chung: [role=tablist] > [role=tab][aria-controls]. Phím mũi tên trái/phải để chuyển
    $('[role="tablist"]').each(function () {
      var $tabs = $(this).find('[role="tab"]');
      var select = function ($tab, focus) {
        $tabs.each(function () {
          var on = this === $tab[0];
          $(this).attr({ 'aria-selected': String(on), tabindex: on ? null : '-1' });
          $('#' + $(this).attr('aria-controls')).prop('hidden', !on);
        });
        if (focus) $tab.trigger('focus');
      };
      $tabs.on('click', function () { select($(this)); });
      $tabs.on('keydown', function (e) {
        var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        select($tabs.eq(($tabs.index(this) + step + $tabs.length) % $tabs.length), true);
      });
    });
  });
})(jQuery);

/* ===== shared/form ===== */
(function ($) {
  'use strict';
  $(function () {
    // Bản demo: chỉ kiểm tra và báo đã nhận, chưa gửi đi đâu
    $('.js-form').on('submit', function (e) {
      e.preventDefault();
      var $form = $(this);
      var $msg = $form.find('.f-msg');
      var error = '';
      $form.find('[required]').each(function () {
        var value = $.trim($(this).val());
        var bad = this.name === 'phone' ? !/^0\d{9}$/.test(value.replace(/[\s.]/g, '')) : !value;
        $(this).attr('aria-invalid', String(bad)).closest('.f-field').toggleClass('is-error', bad);
        if (bad && !error) {
          error = this.name === 'phone' ? 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.' : 'Bạn chưa điền: ' + $form.find('label[for="' + this.id + '"]').text().toLowerCase() + '.';
          $(this).trigger('focus');
        }
      });
      $msg.toggleClass('is-error', !!error).text(error || $form.data('ok'));
      if (!error) this.reset();
    });
  });
})(jQuery);

/* ===== home/01-banner ===== */
(function ($) {
  'use strict';
  $(function () {
    var $slides = $('.s-banner__slides');
    if (!$slides.length || !$.fn.slick) return;
    var arrow = function (name, label, d) {
      return '<button type="button" class="s-banner__arrow s-banner__arrow--' + name + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    };
    $slides.slick({
      autoplay: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      autoplaySpeed: 5500,
      speed: 650,
      cssEase: 'cubic-bezier(.65, 0, .2, 1)',
      dots: true,
      prevArrow: arrow('prev', 'Banner trước', 'M15 5l-7 7 7 7'),
      nextArrow: arrow('next', 'Banner sau', 'M9 5l7 7-7 7')
    });
  });
})(jQuery);

/* ===== shop/01-list ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-list');
    if (!$root.length) return;
    var $types = $root.find('.s-list__types button');
    var $grid = $root.find('.p-grid');
    var $items = $grid.children();
    var params = new URLSearchParams(window.location.search);
    var type = params.get('loai') || '';

    var apply = function () {
      var state = $root.find('.js-tt').val();
      var sort = $root.find('.js-sort').val();
      var list = $items.get();
      if (sort) list.sort(function (a, b) { return (a.dataset.gia - b.dataset.gia) * (sort === 'asc' ? 1 : -1); });
      $grid.append(list);
      var count = 0;
      $items.each(function () {
        var show = (!type || this.dataset.loai === type) && (!state || this.dataset.tt === state);
        this.hidden = !show;
        if (show) count += 1;
      });
      $types.each(function () { $(this).attr('aria-pressed', String(this.dataset.loai === type)); });
      $root.find('.s-list__count span').text(count);
      $grid.prop('hidden', !count);
      $root.find('.s-list__empty').prop('hidden', !!count);
    };
    if (!$types.filter(function () { return this.dataset.loai === type; }).length) type = '';
    if (/^(moi|luot)$/.test(params.get('tt'))) $root.find('.js-tt').val(params.get('tt'));
    $types.on('click', function () { type = this.dataset.loai; apply(); });
    $root.find('select').on('change', apply);
    apply();
  });
})(jQuery);

/* ===== product/01-detail ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-detail');
    if (!$root.length) return;
    var dir = 'assets/images/products/';
    var names = { iphone: 'iPhone', android: 'Android', ipad: 'iPad', laptop: 'Laptop' };
    var slug = new URLSearchParams(window.location.search).get('may');
    var all = window.PRODUCTS || {};
    if (!Object.prototype.hasOwnProperty.call(all, slug)) slug = 'iphone-17-pro-max';
    var p = all[slug];
    var $main = $root.find('.s-detail__main');
    var $thumbs = $root.find('.s-detail__thumbs');

    // Đổ dữ liệu máy được chọn (?may=...) vào trang
    document.title = p.ten + ' | PAL';
    $root.find('.js-name').text(p.ten);
    $root.find('.js-state').text(p.tt);
    $root.find('.js-short').text(p.tomtat);
    $root.find('.js-price').text(p.gia);
    $root.find('.js-type').text(names[p.loai]).attr('href', 'san-pham.html?loai=' + p.loai);
    $root.find('.js-spec').empty().append(p.ts.map(function (row) {
      return $('<tr>').append($('<th scope="row">').text(row[0]), $('<td>').text(row[1]));
    }));
    $thumbs.empty().append(p.anh.map(function (name, i) {
      return $('<li>').append($('<a data-fancybox="may">').attr('href', dir + name + '.webp').append($('<img>').attr({ src: dir + name + '.webp', alt: p.ten + ', ảnh ' + (i + 1) })));
    })).prop('hidden', p.anh.length < 2);

    // Bấm ảnh nhỏ để đổi ảnh lớn, bấm ảnh lớn để phóng to
    var current = 0;
    var show = function (i) {
      current = i;
      $main.attr('href', dir + p.anh[i] + '.webp').toggleClass('is-photo', i > 0);
      $main.find('img').attr({ src: dir + p.anh[i] + '.webp', alt: p.ten });
      $thumbs.find('a').removeClass('is-active').eq(i).addClass('is-active');
    };
    $thumbs.on('click', 'a', function (e) {
      e.preventDefault();
      e.stopPropagation();
      show($(this).parent().index());
    });
    $main.on('click', function (e) {
      e.preventDefault();
      $.fancybox.open(p.anh.map(function (name) { return { src: dir + name + '.webp', type: 'image' }; }), { loop: true, buttons: ['zoom', 'close'] }, current);
    });
    show(0);

    // Máy khác: ưu tiên cùng loại, tối đa 4
    var $others = $('.s-same .p-item');
    $others.prop('hidden', true);
    var other = $others.filter(function () { return $(this).find('a').attr('href').split('may=')[1] !== slug; });
    other.filter('[data-loai="' + p.loai + '"]').add(other).sort(function (a, b) {
      return (b.dataset.loai === p.loai) - (a.dataset.loai === p.loai);
    }).slice(0, 4).prop('hidden', false).appendTo('.s-same .p-grid');
  });
})(jQuery);
