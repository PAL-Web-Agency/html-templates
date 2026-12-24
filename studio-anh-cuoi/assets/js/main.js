/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () {
    $('.js-year').text(new Date().getFullYear());
    if ($.fancybox) {
      $.extend(true, $.fancybox.defaults, {
        loop: true, buttons: ['close'], lang: 'vi',
        i18n: { vi: { CLOSE: 'Đóng', NEXT: 'Ảnh sau', PREV: 'Ảnh trước', ERROR: 'Không tải được ảnh. Bạn thử lại sau.' } }
      });
    }
  });
})(jQuery);

/* ===== base/motion ===== */
// AOS chạy sau cùng để tính cả phần HTML do JS dựng. Drift: ảnh trôi chậm hơn khung khi cuộn
(function ($) {
  'use strict';
  $(function () {
    window.setTimeout(function () {
      if (window.AOS) AOS.init({ duration: 1200, offset: 70, once: true });
    }, 0);
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $header = $('.s-header');
    var drift = $('[data-drift]').get();
    var invite = $('.s-invite')[0];
    var last = window.pageYOffset;
    var wait = false;
    function frame() {
      wait = false;
      var y = window.pageYOffset;
      var h = window.innerHeight;
      $header.toggleClass('is-scrolled', y > 20);
      if (Math.abs(y - last) > 6) { $header.toggleClass('is-away', y > last && y > 300); last = y; }
      if (still) return;
      drift.forEach(function (el) {
        var box = el.parentNode.getBoundingClientRect();
        if (box.bottom < 0 || box.top > h) return;
        var p = Math.min(1, Math.max(0, (h - box.top) / (h + box.height)));
        el.style.transform = 'translate3d(0,' + (-13.7 * p).toFixed(2) + '%,0)';
      });
      if (invite) {
        var top = invite.firstElementChild.getBoundingClientRect().top;
        invite.style.setProperty('--p', Math.min(1, Math.max(0, (h - top) / (h * .85))).toFixed(3));
      }
    }
    $(window).on('scroll resize', function () { if (!wait) { wait = true; window.requestAnimationFrame(frame); } });
    frame();
  });
})(jQuery);

/* ===== shared/header ===== */
(function ($) {
  'use strict';
  $(function () {
    var $root = $('html');
    var $btn = $('.s-header__toggle');
    function set(open) {
      $root.toggleClass('is-menu', open);
      $btn.attr({ 'aria-expanded': String(open), 'aria-label': open ? 'Đóng menu' : 'Mở menu' });
    }
    $btn.on('click', function () { set(!$root.hasClass('is-menu')); });
    $(document).on('keydown', function (e) { if (e.key === 'Escape' && $root.hasClass('is-menu')) { set(false); $btn.trigger('focus'); } });
    $(window).on('pageshow', function () { set(false); });
  });
})(jQuery);

/* ===== shared/dress ===== */
// Dựng thẻ váy; date có giá trị thì hiện còn trống hay đã kín
function dressCard(v, date, picked) {
  'use strict';
  var free = !date || Vay.conTrong(v, date);
  return '<article class="dress' + (free ? '' : ' is-busy') + '">' +
    '<a class="dress__pic frame" href="assets/images/' + v.anh + '.webp" data-fancybox="vay" data-caption="' + v.ma + ' · ' + v.ten + ' · ' + Vay.tien(v.gia) + '">' +
    '<img src="assets/images/' + v.anh + '.webp" alt="' + v.ten + '" loading="lazy">' +
    (date ? '<span class="dress__state">' + (free ? 'Còn trống' : 'Đã có người thuê') + '</span>' : '') + '</a>' +
    '<div class="dress__body"><h3>' + v.ten + '</h3>' +
    '<p class="dress__meta">' + v.ma + ', ' + Vay.DANG[v.dang].toLowerCase() + ', size ' + v.size + '</p>' +
    '<p class="dress__price num">' + Vay.tien(v.gia) + '</p>' +
    '<p class="dress__desc">' + v.mo + '</p>' +
    '<button class="dress__pick" type="button" data-ma="' + v.ma + '" aria-pressed="' + !!picked + '" aria-label="' + (picked ? 'Bỏ chọn ' : 'Chọn thử ') + v.ten + '">' + (picked ? 'Đã chọn thử' : 'Chọn thử') + '</button></div></article>';
}

/* ===== shared/form ===== */
// Kiểm tra form, trả về true nếu hợp lệ
function checkForm($form) {
  'use strict';
  var $ = jQuery;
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
  $form.find('.f-msg').toggleClass('is-error', !!error).text(error);
  return !error;
}
(function ($) {
  'use strict';
  $(function () {
    // Bản demo: chỉ kiểm tra và báo, chưa gửi đi đâu
    $('.js-form').on('submit', function (e) {
      e.preventDefault();
      if (!checkForm($(this))) return;
      $(this).find('.f-msg').text($(this).data('ok'));
      this.reset();
    });
  });
})(jQuery);

/* ===== home/01-hero ===== */
// Ảnh chạy trên một cung tròn lớn: tự trôi, kéo được, dừng khi rê chuột hoặc ra khỏi màn hình
(function ($) {
  'use strict';
  $(function () {
    var $arc = $('.s-hero__arc');
    if (!$arc.length) return;
    var arc = $arc[0];
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Nhân đôi để màn hình rộng vẫn kín ảnh
    $arc.append($arc.children().clone().attr('aria-hidden', 'true'));
    var cards = $arc.children().get();
    var width, step, total, radius;
    var pos = 0;
    var speed = 0;
    var hover = false;
    var seen = true;
    var drag = null;
    var before = 0;
    var running = false;

    function measure() {
      width = arc.clientWidth;
      var w = cards[0].offsetWidth;
      step = w + (width < 768 ? 14 : 26);
      total = step * cards.length;
      radius = Math.max(width * 1.35, 1100);
    }
    function place() {
      var w = cards[0].offsetWidth;
      cards.forEach(function (card, i) {
        var x = (((i * step + pos) % total) + total) % total;
        if (x > total / 2) x -= total;
        var a = x / radius;
        if (Math.abs(x) > width / 2 + w * 1.5) { card.style.visibility = 'hidden'; return; }
        card.style.visibility = '';
        card.style.transform = 'translate3d(' + (width / 2 - w / 2 + Math.sin(a) * radius).toFixed(1) + 'px,' + ((1 - Math.cos(a)) * radius).toFixed(1) + 'px,0) rotate(' + a.toFixed(4) + 'rad)';
      });
    }
    function tick(now) {
      if (!seen) { running = false; return; }
      var dt = Math.min(50, now - before);
      before = now;
      if (!drag) {
        var goal = hover ? 0 : -.036;
        speed += (goal - speed) * Math.min(1, dt / 420);
        pos += speed * dt;
      }
      place();
      window.requestAnimationFrame(tick);
    }
    function run() {
      if (running || still) return;
      running = true;
      before = window.performance.now();
      window.requestAnimationFrame(tick);
    }
    measure();
    place();
    $(window).on('resize', function () { measure(); place(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) run(); }).observe(arc);
    }
    run();
    arc.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    arc.addEventListener('pointerleave', function () { hover = false; });
    arc.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, t: e.timeStamp };
      speed = 0;
      arc.setPointerCapture(e.pointerId);
      $arc.addClass('is-drag');
    });
    arc.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      pos += dx;
      speed = Math.max(-2.5, Math.min(2.5, dx / Math.max(8, e.timeStamp - drag.t)));
      drag = { x: e.clientX, t: e.timeStamp };
      if (still) place();
    });
    $arc.on('pointerup pointercancel', function () { drag = null; $arc.removeClass('is-drag'); });
  });
})(jQuery);

/* ===== home/02-plan, home/05-season ===== */
(function ($) {
  'use strict';
  $(function () {
    var $input = $('#ngay-cuoi');
    if (!$input.length) return;
    var today = Lich.today();

    // Chưa có ngày thì lấy thứ Bảy đầu tiên sau 110 ngày làm ví dụ
    var start = Lich.savedDate();
    if (!start) {
      start = Lich.add(today, 110);
      start = Lich.add(start, 6 - start.getDay());
    }
    $input.attr('min', Lich.iso(Lich.add(today, 1))).val(Lich.iso(start));

    function draw(date, flip) {
      var plan = Lich.plan(date);
      var $sheet = $('.s-plan__sheet').removeClass('is-flip').html(Lich.bloc(date));
      if (flip) { void $sheet[0].offsetWidth; $sheet.addClass('is-flip'); }
      var msg;
      if (plan.tight) {
        msg = 'Chỉ còn ' + plan.left + ' ngày nên lịch thông thường không kịp. Gọi 0589 888 579 để xem ngày trống gần nhất, thuê váy thì vẫn được.';
      } else {
        msg = 'Còn ' + plan.left + ' ngày tới ngày cưới. ' + (plan.rush ? 'Lịch hơi sát, album sẽ được làm gấp để kịp trước cưới một tuần.' : 'Các mốc dưới đây đủ thong thả để chụp lại nếu trời mưa.');
      }
      $('.s-plan__msg').text(msg);
      $('.s-plan__list').prop('hidden', plan.tight).toggleClass('is-flip', flip).html(plan.steps.map(function (s) {
        return '<li>' + Lich.bloc(s.date) + '<div><h3>' + s.name + '</h3><p>' + s.note + '</p></div></li>';
      }).join(''));

      var month = (plan.shoot || today).getMonth() + 1;
      $('.s-season__months span').each(function (i) { $(this).toggleClass('is-now', i + 1 === month); });
      $('.s-season__chart li').each(function () {
        $(this).toggleClass('is-now', month >= +$(this).data('from') && month <= +$(this).data('to') && $(this).data('from') !== 1);
      });
      $('.s-season__msg').text(plan.tight ? 'Mỗi mùa có một kiểu cảnh. Studio thì tháng nào cũng chụp được.' : 'Theo lịch ở trên, hai bạn sẽ chụp vào tháng ' + month + '. Những cảnh đang vào mùa được tô đậm.');
    }

    draw(start, false);
    $input.on('change', function () {
      var date = Lich.parse(this.value);
      if (!date || date <= today) return;
      Lich.save({ ngay: this.value });
      draw(date, true);
    });
  });
})(jQuery);

/* ===== home/04-dresses ===== */
(function ($) {
  'use strict';
  $(function () {
    var $row = $('.s-dresses__row');
    if (!$row.length) return;
    $row.html(Vay.VAY.slice(0, 6).map(function (v) { return dressCard(v, null, false); }).join(''));
    var row = $row[0];
    var $btns = $('.s-dresses__nav button');
    function state() {
      $btns.filter('[data-go="-1"]').prop('disabled', row.scrollLeft < 5);
      $btns.filter('[data-go="1"]').prop('disabled', row.scrollLeft > row.scrollWidth - row.clientWidth - 5);
    }
    $btns.on('click', function () {
      row.scrollBy({ left: $(this).data('go') * ($row.children()[0].offsetWidth + 28), behavior: 'smooth' });
    });
    $row.on('scroll', state);
    $(window).on('resize', state);
    state();
  });
})(jQuery);

/* ===== album/02-gallery ===== */
(function ($) {
  'use strict';
  $(function () {
    var $gallery = $('.s-gallery');
    if (!$gallery.length) return;
    var $links = $gallery.find('.s-gallery__grid a');
    var $grid = $gallery.find('.s-gallery__grid');
    function show(key) {
      var $btn = $gallery.find('.chips [data-loc="' + key + '"]');
      if (!$btn.length) { key = 'all'; $btn = $gallery.find('.chips [data-loc="all"]'); }
      $gallery.find('.chips button').attr('aria-pressed', 'false');
      $btn.attr('aria-pressed', 'true');
      $gallery.find('.s-gallery__note').text($btn.data('note'));
      // Ảnh đang ẩn thì bỏ khỏi nhóm phóng to
      $links.each(function () {
        var on = key === 'all' || $(this).data('bo') === key;
        $(this).prop('hidden', !on);
        if (on) $(this).attr('data-fancybox', 'album'); else $(this).removeAttr('data-fancybox');
      });
    }
    $gallery.on('click', '.chips button', function () {
      var key = $(this).data('loc');
      $grid.removeClass('is-swap');
      show(key);
      void $grid[0].offsetWidth;
      $grid.addClass('is-swap');
      if (window.history.replaceState) window.history.replaceState(null, '', key === 'all' ? 'album.html' : '#' + key);
    });
    $(window).on('hashchange', function () { show(window.location.hash.slice(1)); });
    show(window.location.hash.slice(1) || 'all');
  });
})(jQuery);

/* ===== vay-cuoi/02-list ===== */
(function ($) {
  'use strict';
  $(function () {
    var $list = $('.s-list');
    if (!$list.length) return;
    var MAX = 5;
    var dang = 'all';
    var picked = (Lich.load().vay || []).filter(Vay.tim);
    var date = Lich.savedDate();
    var $date = $('#ngay-thue').attr('min', Lich.iso(Lich.add(Lich.today(), 1))).val(date ? Lich.iso(date) : '');

    function tray(note) {
      $list.find('.s-list__tray').prop('hidden', !picked.length);
      $list.find('.s-list__picked').text(note || 'Đã chọn ' + picked.length + ' trong tối đa ' + MAX + ' váy để thử.');
    }
    function draw() {
      var rows = Vay.VAY.filter(function (v) { return dang === 'all' || v.dang === dang; });
      var free = date ? rows.filter(function (v) { return Vay.conTrong(v, date); }) : rows;
      var busy = date ? rows.filter(function (v) { return !Vay.conTrong(v, date); }) : [];
      $list.find('.s-list__count').text(date
        ? free.length + ' trong ' + rows.length + ' mẫu còn trống cho ' + Lich.text(date) + '.'
        : rows.length + ' mẫu. Chọn ngày cưới để xem mẫu nào còn trống.');
      $list.find('.s-list__grid').html(free.concat(busy).map(function (v) { return dressCard(v, date, picked.indexOf(v.ma) > -1); }).join(''));
      tray();
    }
    $list.on('click', '.chips button', function () {
      dang = $(this).data('dang');
      $list.find('.s-list__grid').addClass('is-swap');
      $list.find('.chips button').attr('aria-pressed', 'false');
      $(this).attr('aria-pressed', 'true');
      draw();
    });
    $date.on('change', function () {
      var d = Lich.parse(this.value);
      if (this.value && (!d || d <= Lich.today())) return;
      date = d;
      Lich.save({ ngay: this.value });
      draw();
    });
    $list.on('click', '.dress__pick', function () {
      var ma = $(this).data('ma');
      var at = picked.indexOf(ma);
      if (at < 0 && picked.length >= MAX) { tray('Mỗi buổi thử tối đa ' + MAX + ' váy. Bỏ bớt một mẫu để chọn mẫu này.'); return; }
      if (at < 0) picked.push(ma); else picked.splice(at, 1);
      Lich.save({ vay: picked });
      $(this).attr({ 'aria-pressed': String(at < 0), 'aria-label': (at < 0 ? 'Bỏ chọn ' : 'Chọn thử ') + Vay.tim(ma).ten }).text(at < 0 ? 'Đã chọn thử' : 'Chọn thử');
      tray();
    });
    draw();
  });
})(jQuery);

/* ===== dat-lich/02-book ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.js-book');
    if (!$form.length) return;
    var today = Lich.today();
    var tomorrow = Lich.iso(Lich.add(today, 1));
    var $wed = $('#b-cuoi').attr('min', tomorrow);
    var $meet = $('#b-hen').attr('min', tomorrow);
    var picked = (Lich.load().vay || []).filter(Vay.tim);
    var saved = Lich.savedDate();
    if (saved) $wed.val(Lich.iso(saved));

    var goi = (/[?&]goi=([a-z-]+)/.exec(window.location.search) || [])[1];
    $form.find('[name="goi"]').filter(function () { return this.value === goi; }).prop('checked', true);

    function wedding() { var d = Lich.parse($wed.val()); return d && d > today ? d : null; }
    function drawDate(flip) {
      var date = wedding();
      $('.s-book__empty').prop('hidden', !!date);
      $('.s-book__sheet').prop('hidden', !date);
      $('.s-book__steps').empty();
      $('.s-book__tight').prop('hidden', true);
      if (!date) return;
      var $sheet = $('.s-book__sheet').removeClass('is-flip').html(Lich.bloc(date));
      if (flip) { void $sheet[0].offsetWidth; $sheet.addClass('is-flip'); }
      var plan = Lich.plan(date);
      $('.s-book__tight').prop('hidden', !plan.tight);
      $('.s-book__steps').html(plan.steps.map(function (s) {
        return '<li><span>' + s.name + '</span><b class="num">' + s.date.getDate() + '/' + (s.date.getMonth() + 1) + '/' + s.date.getFullYear() + '</b></li>';
      }).join(''));
    }
    function drawDresses() {
      $('.s-book__dresses').html(picked.map(function (ma) {
        var v = Vay.tim(ma);
        return '<div><img src="assets/images/' + v.anh + '.webp" alt="' + v.ten + '"><button type="button" data-ma="' + ma + '" aria-label="Bỏ ' + v.ten + '">Bỏ mẫu ' + ma + '</button></div>';
      }).join(''));
      $('.s-book__nodress').prop('hidden', !!picked.length);
    }
    drawDate(false);
    drawDresses();

    $wed.on('change', function () {
      if (wedding()) Lich.save({ ngay: this.value });
      drawDate(true);
    });
    $form.on('click', '.s-book__dresses button', function () {
      picked.splice(picked.indexOf($(this).data('ma')), 1);
      Lich.save({ vay: picked });
      drawDresses();
    });

    // Bản demo: chưa có máy chủ. Khi chạy thật, gửi `rows` lên máy chủ ở đây rồi mới hiện màn hoàn tất.
    $form.on('submit', function (e) {
      e.preventDefault();
      if (!checkForm($form)) return;
      var meet = Lich.parse($meet.val());
      var bad = !wedding() ? $wed : (!meet || meet <= today ? $meet : null);
      if (bad) {
        bad.trigger('focus').closest('.f-field').addClass('is-error');
        $form.find('.f-msg').addClass('is-error').text('Ngày cần từ ngày mai trở đi.');
        return;
      }
      var rows = [
        ['Dịch vụ', $form.find('[name="goi"]:checked').data('ten')],
        ['Hẹn tại studio', $('#b-gio').val() + ', ' + Lich.text(meet)],
        ['Váy muốn thử', picked.length ? picked.map(function (ma) { return ma + ' ' + Vay.tim(ma).ten; }).join(', ') : 'Chọn khi đến studio'],
        ['Tên', $('#b-ten').val()],
        ['Điện thoại', $('#b-sdt').val()]
      ];
      if ($.trim($('#b-ghi').val())) rows.push(['Ghi chú', $('#b-ghi').val()]);
      // Dùng .text() vì có nội dung khách tự gõ
      var $dl = $('.s-done dl').empty();
      rows.forEach(function (r) { $('<div>').append($('<dt>').text(r[0]), $('<dd>').text(r[1])).appendTo($dl); });
      $('.s-done__sheet').html(Lich.bloc(meet));
      $('.s-book, .s-top').prop('hidden', true);
      $('.s-done').prop('hidden', false);
      window.scrollTo({ top: 0, behavior: 'instant' });
      $('.s-done h1')[0].focus({ preventScroll: true });
    });
  });
})(jQuery);
