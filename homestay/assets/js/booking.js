/* ===== booking/01-book ===== */
(function ($) {
  'use strict';

  // Giá (nghìn đồng) và số phòng. Đổi giá ở đây thì sửa cả index.html, phong.html, bang-gia.html
  var TYPES = {
    suoi: { ten: 'Nhà bên suối', anh: 'suoi-phong', phong: ['Suối 1', 'Suối 2', 'Suối 3', 'Suối 4'], gia: { 1: 79, 2: 158, 3: 198, combo: 228, dem: 270, ngay: 470 } },
    vip: { ten: 'Phòng VIP', anh: 'vip', phong: ['VIP 1', 'VIP 2'], gia: { 1: 89, 2: 178, 3: 223, combo: 253, dem: 300, ngay: 500 } },
    nho: { ten: 'Phòng nhỏ', anh: 'nho', phong: ['Nhỏ 1', 'Nhỏ 2'], gia: { 1: 59, 2: 118, 3: 148, combo: 178, dem: 200, ngay: 400 } }
  };
  var PHU_THU = 30; // mỗi giờ, cho mỗi khách từ người thứ 3
  var KEY = 'pal-homestay-dat-phong';
  var HOUR = 36e5;
  var DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var at = function (day, plus, hour) { var p = day.split('-'); return new Date(+p[0], p[1] - 1, +p[2] + plus, hour).getTime(); };
  var money = function (k) { return (k * 1000).toLocaleString('vi-VN') + 'đ'; };
  var dayText = function (ms) { var d = new Date(ms); return DOW[d.getDay()] + ' ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
  var clock = function (ms) { return pad(new Date(ms).getHours()) + ':00'; };

  var load = function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  var save = function (list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* trình duyệt chặn lưu thì bỏ qua */ } };

  var saved = load();

  // LỊCH MẪU cho bản demo: cố định theo phòng và ngày. Khi chạy thật, thay hàm này bằng dữ liệu từ máy chủ
  // Trả về các khoảng [giờ bắt đầu, giờ kết thúc] tính từ 0 giờ của ngày đó
  var SAMPLE = [[[9, 11], [14, 17]], [], [[22, 34]], [], [[13, 15]], [], [], [[14, 36]], [], [[19, 21]], [], [], []];
  var sample = function (unit, day) {
    var n = 7;
    (unit + day).split('').forEach(function (c) { n = (n * 131 + c.charCodeAt(0) * 17) % 99991; });
    return SAMPLE[n % SAMPLE.length];
  };
  var isFree = function (unit, from, to) {
    var d = new Date(from);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - 1);
    for (; d.getTime() < to; d.setDate(d.getDate() + 1)) {
      var day = iso(d);
      if (sample(unit, day).some(function (b) { return at(day, 0, b[0]) < to && at(day, 0, b[1]) > from; })) return false;
    }
    return !saved.some(function (b) { return b.phong === unit && b.tu < to && b.den > from; });
  };

  // Các phòng còn trống của một loại trong khoảng giờ
  var freeUnits = function (type, from, to) { return TYPES[type].phong.filter(function (u) { return isFree(u, from, to); }); };

  $(function () {
    var $root = $('.s-book');
    if (!$root.length) return;
    var today = iso(new Date());
    var limit = new Date();
    limit.setDate(limit.getDate() + 90);
    var lastDay = iso(limit);
    var query = new URLSearchParams(window.location.search);
    var st = { phong: 'suoi', kieu: 'gio', dai: '2', songay: 1, ngay: today, gio: null, khach: 2 };
    if (Object.prototype.hasOwnProperty.call(TYPES, query.get('phong') || '')) st.phong = query.get('phong');
    if (/^(gio|dem|ngay)$/.test(query.get('kieu'))) st.kieu = query.get('kieu');
    if (/^\d{4}-\d\d-\d\d$/.test(query.get('ngay')) && query.get('ngay') >= today && query.get('ngay') <= lastDay) st.ngay = query.get('ngay');

    var $form = $root.find('.js-book');
    var $days = $root.find('.bk-cal__days');
    var $times = $root.find('.bk-times');
    var alertText = '';
    var month; // ngày 1 của tháng đang xem

    var hours = function () { return st.dai === 'combo' ? 3 : +st.dai; };
    // Khoảng giờ ở: qua đêm 22h – 10h, ngày đêm 14h – 12h
    var span = function (day, hour) {
      if (st.kieu === 'dem') return [at(day, 0, 22), at(day, 1, 10)];
      if (st.kieu === 'ngay') return [at(day, 0, 14), at(day, st.songay, 12)];
      return [at(day, 0, hour), at(day, 0, hour + hours())];
    };
    var hourOk = function (day, h) { var s = span(day, h); return s[0] > Date.now() && freeUnits(st.phong, s[0], s[1]).length > 0; };
    var dayOk = function (day) {
      if (day < today || day > lastDay) return false;
      if (st.kieu !== 'gio') { var s = span(day); return freeUnits(st.phong, s[0], s[1]).length > 0; }
      for (var h = 0; h < 24; h++) if (hourOk(day, h)) return true;
      return false;
    };
    var ready = function () { return st.kieu === 'gio' ? st.gio !== null : dayOk(st.ngay); };
    var base = function (type) { var g = TYPES[type].gia; return st.kieu === 'gio' ? g[st.dai] : st.kieu === 'dem' ? g.dem : g.ngay * st.songay; };
    var extra = function () { return st.kieu === 'gio' ? Math.max(0, st.khach - 2) * PHU_THU * hours() : 0; };
    var later = function () { return st.kieu !== 'gio' && st.khach > 2; }; // phụ thu nhà báo sau
    var packText = function () {
      if (st.kieu === 'dem') return 'Một đêm';
      if (st.kieu === 'ngay') return st.songay + ' ngày đêm';
      return st.dai === 'combo' ? '3 giờ, kèm 2 mì ly, 2 nước' : st.dai + ' giờ';
    };

    var drawOptions = function () {
      $form.find('[name="phong"], [name="kieu"], [name="dai"]').each(function () { this.checked = this.value === st[this.name]; });
      $form.find('[data-price]').each(function () { $(this).text(money(base($(this).data('price')))); });
      $form.find('[data-pack]').each(function () { $(this).text(money(TYPES[st.phong].gia[$(this).data('pack')])); });
      $form.find('.js-packs').prop('hidden', st.kieu !== 'gio');
      $form.find('.js-dem-info').prop('hidden', st.kieu !== 'dem');
      $form.find('.js-ngay-info').prop('hidden', st.kieu !== 'ngay');
      $form.find('#bk-when').text(st.kieu === 'gio' ? 'Ngày và giờ đến' : 'Ngày đến');
      var step = function (cls, value, max, text) {
        var $s = $form.find(cls);
        $s.find('output').text(text);
        $s.find('[data-step="-1"]').prop('disabled', value <= 1);
        $s.find('[data-step="1"]').prop('disabled', value >= max);
      };
      step('.js-songay', st.songay, 7, st.songay + ' ngày');
      step('.js-khach', st.khach, 4, st.khach);
      $form.find('.js-guest-note').text(st.khach < 3 ? '' : st.kieu === 'gio' ? 'Từ người thứ 3 thêm ' + money(PHU_THU) + ' mỗi người, mỗi giờ.' : 'Từ người thứ 3 có phụ thu, nhà báo khi xác nhận.');
    };

    var drawDays = function () {
      var y = month.getFullYear();
      var m = month.getMonth();
      var focus = $days.find(document.activeElement).data('day');
      $form.find('.js-month').text('Tháng ' + (m + 1) + ', ' + y);
      $form.find('.js-prev').prop('disabled', iso(month) <= today);
      $form.find('.js-next').prop('disabled', iso(new Date(y, m + 1, 1)) > lastDay);
      $days.empty();
      var end = st.kieu === 'ngay' ? iso(new Date(at(st.ngay, st.songay, 0))) : st.kieu === 'dem' ? iso(new Date(at(st.ngay, 1, 0))) : st.ngay;
      for (var i = 1, count = new Date(y, m + 1, 0).getDate(); i <= count; i++) {
        var d = new Date(y, m, i);
        var v = iso(d);
        var ok = dayOk(v);
        var full = !ok && v >= today && v <= lastDay;
        var range = end !== st.ngay && v >= st.ngay && v <= end;
        var $d = $('<button type="button" class="bk-day">').append($('<span>').text(i)).data('day', v)
          .toggleClass('is-full', full).toggleClass('is-today', v === today).toggleClass('is-on', v === st.ngay)
          .toggleClass('is-in', range).toggleClass('is-first', range && v === st.ngay).toggleClass('is-last is-end', range && v === end)
          .attr({ 'aria-disabled': String(!ok), 'aria-pressed': String(v === st.ngay), tabindex: v === st.ngay ? '0' : '-1', 'aria-label': DOW[d.getDay()] + ' ngày ' + i + ' tháng ' + (m + 1) + (full ? ', hết phòng' : '') });
        if (i === 1) $d.css('grid-column-start', (d.getDay() + 6) % 7 + 1);
        $days.append($d);
      }
      if (!$days.find('[tabindex="0"]').length) ($days.find('[aria-disabled="false"]')[0] || $days.children()[0]).tabIndex = 0;
      if (focus) $days.children().filter(function () { return $(this).data('day') === focus; }).attr('tabindex', '0').trigger('focus');
    };

    var drawTimes = function () {
      var focus = $times.find(document.activeElement).data('hour');
      $times.empty();
      if (alertText) $times.append($('<p class="bk-alert" role="status">').text(alertText));
      if (st.kieu !== 'gio') {
        var s = span(st.ngay);
        var left = freeUnits(st.phong, s[0], s[1]).length;
        $times.append($('<dl class="bk-stay num">').append([['Nhận phòng từ', s[0]], ['Trả phòng trước', s[1]]].map(function (r) {
          return $('<div>').append($('<dt>').text(r[0]), $('<dd>').append($('<b>').text(clock(r[1])), document.createTextNode(dayText(r[1]))));
        })), $('<p class="bk-left">').text(left ? 'Còn ' + left + ' phòng trống' : ''));
        return;
      }
      $times.append($('<p class="bk-times__date">').text('Giờ đến, ' + dayText(at(st.ngay, 0, 0))));
      var any = false;
      [['Sáng', 6, 12], ['Chiều', 12, 18], ['Tối', 18, 24], ['Rạng sáng ' + dayText(at(st.ngay, 0, 0)), 0, 6]].forEach(function (g) {
        var $slots = $('<div class="bk-slots num">');
        for (var h = g[1]; h < g[2]; h++) {
          if (at(st.ngay, 0, h) <= Date.now()) continue; // giờ đã qua thì ẩn luôn
          var ok = hourOk(st.ngay, h);
          any = any || ok;
          $slots.append($('<button type="button" class="bk-slot">').text(pad(h) + ':00').data('hour', h).prop('disabled', !ok).attr({ 'aria-pressed': String(st.gio === h), 'aria-label': pad(h) + ':00' + (ok ? '' : ', hết phòng') }));
        }
        if ($slots.children().length) $times.append($('<h3>').text(g[0]), $slots);
      });
      if (!any) $times.append($('<p class="bk-left">').text('Ngày này đã kín. Bạn chọn ngày khác trên lịch.'));
      if (focus !== undefined) $times.find('.bk-slot').filter(function () { return $(this).data('hour') === focus; }).trigger('focus');
    };

    var drawSum = function () {
      var ok = ready();
      var s = ok ? span(st.ngay, st.gio) : null;
      var t = TYPES[st.phong];
      var total = money(base(st.phong) + extra());
      $form.find('.js-s-img').attr('src', 'assets/images/' + t.anh + '.webp');
      $form.find('.js-s-room').text(t.ten);
      $form.find('.js-s-in').text(ok ? clock(s[0]) + ', ' + dayText(s[0]) : 'Chưa chọn giờ');
      $form.find('.js-s-out').text(ok ? clock(s[1]) + ', ' + dayText(s[1]) : '–');
      $form.find('.js-s-pack').text(packText());
      $form.find('.js-s-base').text(money(base(st.phong)));
      $form.find('.js-s-extra-row').prop('hidden', !extra());
      $form.find('.js-s-extra-label').text('Thêm ' + (st.khach - 2) + ' người');
      $form.find('.js-s-extra').text(money(extra()));
      $form.find('.js-s-later').prop('hidden', !later());
      $form.find('.js-s-total').text(total);
      $form.find('.js-submit').text(ok ? 'Đặt phòng' : 'Chọn giờ đến');
      $('.js-bar-total').text(total);
      $('.js-bar-info').text(ok ? clock(s[0]) + ' ' + dayText(s[0]) + ', ' + t.ten.toLowerCase().replace('vip', 'VIP') : packText().split(',')[0] + ', ' + t.ten.toLowerCase().replace('vip', 'VIP'));
      $('.js-bar-go').text(ok ? 'Đặt phòng' : 'Chọn giờ');
    };

    var draw = function () { drawOptions(); drawDays(); drawTimes(); drawSum(); };

    // Sau mỗi thay đổi: ngày hết phòng thì nhảy tới ngày trống gần nhất, giờ không còn thì bỏ chọn và báo
    var change = function () {
      alertText = '';
      if (!dayOk(st.ngay)) {
        var d = new Date(at(st.ngay, 0, 0));
        var from = st.ngay;
        do { d.setDate(d.getDate() + 1); } while (iso(d) <= lastDay && !dayOk(iso(d)));
        if (iso(d) <= lastDay) {
          st.ngay = iso(d);
          st.gio = null;
          alertText = dayText(at(from, 0, 0)) + ' không còn chỗ, đã chuyển sang ' + dayText(d.getTime()) + '.';
        }
      }
      if (st.kieu !== 'gio') st.gio = null;
      else if (st.gio !== null && !hourOk(st.ngay, st.gio)) {
        alertText = pad(st.gio) + ':00 không còn trống cho lựa chọn này, bạn chọn giờ khác nhé.';
        st.gio = null;
      }
      month = new Date(+st.ngay.slice(0, 4), st.ngay.slice(5, 7) - 1, 1);
      draw();
    };

    $form.on('change', '[name="phong"], [name="kieu"], [name="dai"]', function () { st[this.name] = this.value; change(); });
    $form.on('click', '.bk-stepper button', function () {
      var key = $(this).parent().hasClass('js-khach') ? 'khach' : 'songay';
      st[key] += $(this).data('step');
      change();
    });
    $form.on('click', '.js-prev, .js-next', function () {
      month = new Date(month.getFullYear(), month.getMonth() + ($(this).hasClass('js-next') ? 1 : -1), 1);
      drawDays();
    });
    $form.on('click', '.bk-day', function () {
      if ($(this).attr('aria-disabled') === 'true') return;
      st.ngay = $(this).data('day');
      change();
    });
    $form.on('keydown', '.bk-day', function (e) {
      var move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!move) return;
      e.preventDefault();
      var to = iso(new Date(at($(this).data('day'), move, 0)));
      if (to < today || to > lastDay) return;
      if (to.slice(0, 7) !== iso(month).slice(0, 7)) { month = new Date(+to.slice(0, 4), to.slice(5, 7) - 1, 1); drawDays(); }
      $days.children().attr('tabindex', '-1').filter(function () { return $(this).data('day') === to; }).attr('tabindex', '0').trigger('focus');
    });
    $form.on('click', '.bk-slot', function () { st.gio = $(this).data('hour'); alertText = ''; drawTimes(); drawSum(); });

    var setError = function (name, text) {
      var $i = $form.find('[name="' + name + '"]');
      $i.attr('aria-invalid', String(!!text)).closest('.f-field').toggleClass('is-error', !!text);
      $('#' + $i.attr('id') + '-err').text(text);
    };
    var phoneOf = function () { return $form.find('[name="phone"]').val().replace(/[\s.]/g, ''); };
    $form.on('input', '[name="name"], [name="phone"]', function () { if ($(this).attr('aria-invalid') === 'true') setError(this.name, ''); });

    $form.on('submit', function (e) {
      e.preventDefault();
      saved = load(); // khách có thể vừa đặt ở tab khác
      if (st.kieu === 'gio' && st.gio !== null && !hourOk(st.ngay, st.gio)) change();
      if (!ready()) {
        if (!alertText) { alertText = 'Bạn chọn giờ đến trước nhé.'; drawTimes(); }
        $form.find('.js-when')[0].scrollIntoView();
        return;
      }
      var name = $.trim($form.find('[name="name"]').val());
      var phone = phoneOf();
      setError('name', name ? '' : 'Bạn chưa điền tên.');
      setError('phone', /^0\d{9}$/.test(phone) ? '' : 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
      var $bad = $form.find('[aria-invalid="true"]').first();
      if ($bad.length) {
        $form.find('.js-info')[0].scrollIntoView();
        $bad[0].focus({ preventScroll: true });
        return;
      }
      var s = span(st.ngay, st.gio);
      var b = { ma: 'PAL' + String(Date.now()).slice(-5), loai: st.phong, phong: freeUnits(st.phong, s[0], s[1])[0], tu: s[0], den: s[1], tong: base(st.phong) + extra() };
      saved = saved.concat(b);
      save(saved);
      var note = $.trim($form.find('[name="note"]').val());
      var put = function (key, text) { $root.find('.js-d-' + key).text(text); };
      put('ten', name);
      put('ma', b.ma);
      put('phong', TYPES[st.phong].ten + ' (' + b.phong + ')');
      put('in', clock(b.tu) + ', ' + dayText(b.tu));
      put('out', clock(b.den) + ', ' + dayText(b.den));
      put('goi', packText());
      put('khach', st.khach);
      put('sdt', phone);
      put('note', note);
      put('tong', money(b.tong));
      $root.find('.js-d-img').attr('src', 'assets/images/' + TYPES[st.phong].anh + '.webp');
      $root.find('.js-d-note-row').prop('hidden', !note);
      $root.find('.js-d-later').prop('hidden', !later());
      $root.find('.js-flow').prop('hidden', true);
      $root.find('.js-done').prop('hidden', false);
      $('.bk-bar').prop('hidden', true);
      window.scrollTo(0, 0);
      $root.find('.js-done h1')[0].focus({ preventScroll: true });
    });
    $('.js-bar-go').on('click', function () { $form.trigger('submit'); });

    $root.on('click', '.js-again', function () {
      $root.find('.js-flow').prop('hidden', false);
      $root.find('.js-done').prop('hidden', true);
      $('.bk-bar').prop('hidden', false);
      st.gio = null;
      drawMine();
      change();
      window.scrollTo(0, 0);
    });

    var drawMine = function () {
      var list = saved.filter(function (b) { return b.den > Date.now() && TYPES[b.loai]; });
      $root.find('.bk-mine').prop('hidden', !list.length).find('ul').empty().append(list.map(function (b) {
        return $('<li>').append($('<span>').append($('<b>').text(TYPES[b.loai].ten), document.createTextNode(', ' + clock(b.tu) + ' ' + dayText(b.tu)), '<br>', document.createTextNode('Mã ' + b.ma + ', ' + money(b.tong))),
          $('<button type="button">').text('Xoá').attr('aria-label', 'Xoá yêu cầu ' + b.ma).data('ma', b.ma));
      }));
    };
    $root.on('click', '.bk-mine button', function () {
      var ma = $(this).data('ma');
      saved = saved.filter(function (b) { return b.ma !== ma; });
      save(saved);
      drawMine();
      change();
    });

    drawMine();
    change();
  });
})(jQuery);
