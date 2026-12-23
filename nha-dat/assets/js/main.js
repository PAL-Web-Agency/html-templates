/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () { $('.js-year').text(new Date().getFullYear()); });
})(jQuery);

/* ===== shared/form ===== */
(function ($) {
  'use strict';
  $(function () {
    // Bản demo: chỉ kiểm tra và báo, chưa gửi đi đâu
    $('.js-form').on('submit', function (e) {
      e.preventDefault();
      var $form = $(this), error = '';
      $form.find('[required]').each(function () {
        var value = $.trim($(this).val());
        var bad = this.name === 'phone' ? !/^0\d{9}$/.test(value.replace(/[\s.]/g, '')) : !value;
        $(this).attr('aria-invalid', String(bad)).closest('.f-field').toggleClass('is-error', bad);
        if (bad && !error) {
          error = this.name === 'phone' ? 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.' : 'Bạn chưa điền: ' + $form.find('label[for="' + this.id + '"]').text().toLowerCase() + '.';
          $(this).trigger('focus');
        }
      });
      $form.find('.f-msg').toggleClass('is-error', !!error).text(error || $form.data('ok'));
      if (!error) this.reset();
    });
  });
})(jQuery);

/* ===== shared/save: tin đã lưu, nằm trên máy của khách ===== */
var Saved = (function ($) {
  'use strict';
  var KEY = 'nha-dat-da-luu';
  function get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function paint() {
    var ids = get();
    $('[data-save]').each(function () {
      var on = ids.indexOf($(this).data('save')) > -1;
      $(this).attr('aria-pressed', String(on));
      if ($(this).is('.btn-line')) $(this).toggleClass('is-saved', on).text(on ? 'Đã lưu' : 'Lưu tin');
    });
  }
  $(document).on('click', '[data-save]', function () {
    var id = $(this).data('save'), ids = get(), i = ids.indexOf(id);
    if (i > -1) ids.splice(i, 1); else ids.push(id);
    try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (e) { /* trình duyệt chặn lưu */ }
    paint();
    $(document).trigger('saved:change');
  });
  return { get: get, paint: paint };
})(jQuery);

/* ===== shared/filter ===== */
function findListings(q) {
  return LISTINGS.filter(function (l) {
    var s = areaOf(l), dt = (q.dientich || '').split('-');
    return (!q.loai || l.loai === q.loai) && (!q.khu || l.khu === q.khu) && (!q.gia || l.gia <= +q.gia) &&
      (!q.dientich || (s >= +dt[0] && (!dt[1] || s < +dt[1])));
  });
}
function formQuery($f) {
  var q = {};
  $.each($f.serializeArray(), function (i, f) { if (f.value) q[f.name] = f.value; });
  return q;
}

/* ===== home ===== */
(function ($) {
  'use strict';
  $(function () {
    var $f = $('.js-hero-search');
    if (!$f.length) return;
    $f.on('change', function () {
      var c = findListings(formQuery($f)).length;
      $f.find('button').text(c ? 'Xem ' + c + ' tin' : 'Chưa có tin phù hợp, xem trang tin');
    }).trigger('change');
    $('.js-new').html(LISTINGS.slice(0, 6).map(cardHTML).join(''));
    $('[data-count]').text(function () { var loai = $(this).data('count'); return findListings({ loai: loai }).length + ' tin'; });
    $('.js-compare').on('input', function () { $('.s-read__fig').css('--cut', this.value + '%'); });
    $('.js-lots-mini').html(LOTS.svg(false));
    Saved.paint();
  });
})(jQuery);

/* ===== list ===== */
(function ($) {
  'use strict';
  $(function () {
    var $f = $('.js-filter');
    if (!$f.length) return;
    new URLSearchParams(location.search).forEach(function (v, k) {
      var $i = $f.find('[name="' + k.replace(/\W/g, '') + '"]');
      if ($i.is(':checkbox')) $i.prop('checked', v === '1');
      else if ($i.find('option').filter(function () { return this.value === v; }).length) $i.val(v);
    });
    function render() {
      var q = formQuery($f), items = findListings(q);
      if (q.luu) items = items.filter(function (l) { return Saved.get().indexOf(l.id) > -1; });
      if (q.xep === 'gia-tang') items.sort(function (a, b) { return a.gia - b.gia; });
      if (q.xep === 'gia-giam') items.sort(function (a, b) { return b.gia - a.gia; });
      if (q.xep === 'rong') items.sort(function (a, b) { return areaOf(b) - areaOf(a); });
      $('.js-list').html(items.map(cardHTML).join(''));
      $('.s-list__count').text(items.length + ' tin');
      $('.s-list__empty').prop('hidden', items.length > 0).find('p').text(q.luu && !Saved.get().length ? 'Bấm dấu lưu ở góc mỗi tin để xem lại tại đây.' : 'Thử nới giá hoặc chọn khu vực khác, hoặc gọi để chúng tôi tìm giúp.');
      var s = $.param(q);
      try { history.replaceState(null, '', s ? '?' + s : location.pathname); } catch (e) { /* mở bằng file:// */ }
      Saved.paint();
    }
    $f.on('change', render).on('submit', function (e) { e.preventDefault(); });
    $('.js-clear').on('click', function () { $f[0].reset(); $f.find('select').val(''); $f.find(':checkbox').prop('checked', false); render(); });
    $(document).on('saved:change', function () { if ($f.find('[name="luu"]').prop('checked')) render(); });
    render();
  });
})(jQuery);

/* ===== detail ===== */
(function ($) {
  'use strict';
  $(function () {
    if (!$('.s-detail').length) return;
    var id = new URLSearchParams(location.search).get('id');
    var l = id ? LISTINGS.filter(function (x) { return x.id === id; })[0] : LISTINGS[0];
    if (!l) {
      $('.s-detail .wrap').html('<h1>Tin này không còn nữa</h1><p class="lead">Có thể nhà đất đã bán hoặc đường dẫn bị sai.</p><p class="mt-4"><a class="btn-rose" href="nha-dat.html">Xem tin đang bán</a></p>');
      $('.s-same').remove();
      return;
    }
    document.title = l.ten + ', ' + money(l.gia) + ' | PAL Nhà Đất';
    $('.js-crumb').text(l.ten);
    $('.js-ten').text(l.ten);
    $('.js-khu').text(AREAS[l.khu] + ', Đắk Lắk');
    $('.js-gia').html(money(l.gia) + '<small>' + perM2(l) + ', ' + vn(areaOf(l)) + ' m²</small>');
    $('.js-luu').attr('data-save', l.id);
    $('.js-mota').html(l.mota.map(function (p) { return '<p>' + p + '</p>'; }).join(''));

    var link = function (a, i, w) { return '<a class="' + w + '" href="assets/images/' + a + '.webp" data-fancybox="anh"><img src="assets/images/' + a + '.webp" width="1200" height="800" alt="' + l.ten + ', ảnh ' + (i + 1) + '">' + (i === 0 && l.ve ? markSVG(l) : '') + '</a>'; };
    $('.js-media').html('<div class="s-detail__fig">' + link(l.anh[0], 0, 'd-block h-100') + '</div><div class="s-detail__thumbs">' +
      l.anh.slice(1).map(function (a, i) { return link(a, i + 1, ''); }).join('') + '<a href="#so-do" aria-label="Xem sơ đồ thửa đất">' + plotSVG(l) + '</a></div>');
    $('.js-plot').html('<h2 id="so-do">Sơ đồ thửa đất</h2><div class="s-detail__fig">' + plotSVG(l) + '</div>');

    var rows = [['Diện tích', vn(areaOf(l)) + ' m²'], ['Ngang mặt đường', vn(l.truoc) + ' m'], ['Cạnh sau', vn(l.sau) + ' m'], ['Chiều sâu', vn(l.dai) + ' m'],
      ['Đường trước đất', l.tenDuong + ' ' + vn(l.duong) + ' m'], ['Hướng', l.huong], ['Loại đất', l.dat], ['Giấy tờ', l.so]];
    if (l.phong) rows.splice(1, 0, ['Diện tích sàn', vn(l.san) + ' m²'], ['Phòng ngủ', l.phong], ['Phòng tắm', l.tam]);
    $('.js-facts').html(rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join(''));

    $('.js-tax').html('<div><dt>Thuế thu nhập cá nhân 2% (thường bên bán trả)</dt><dd>' + money(l.gia * .02) + '</dd></div><div><dt>Lệ phí trước bạ 0,5% (thường bên mua trả)</dt><dd>' + money(l.gia * .005) + '</dd></div>');

    // Gốc trả đều, lãi tính trên dư nợ giảm dần
    var $c = $('.js-calc');
    function calc() {
      var vay = l.gia * $c.find('[name="tyle"]').val() / 100, m = $c.find('[name="nam"]').val() * 12;
      var r = Math.max(0, parseFloat(String($c.find('[name="lai"]').val()).replace(',', '.')) || 0) / 1200, g = vay / m;
      $('.js-calc-out').html('<div><dt>Tiền cần có sẵn</dt><dd>' + money(l.gia - vay) + '</dd></div><div><dt>Tiền vay</dt><dd>' + money(vay) + '</dd></div>' +
        '<div><dt>Tháng đầu trả</dt><dd>' + money(g + vay * r) + '</dd></div><div><dt>Tháng cuối trả</dt><dd>' + money(g + g * r) + '</dd></div>');
    }
    $c.on('input change', calc).on('submit', function (e) { e.preventDefault(); });
    calc();

    $('.js-map').attr('src', 'https://maps.google.com/maps?q=' + encodeURIComponent(AREAS[l.khu] + ', Đắk Lắk') + '&z=13&output=embed');
    var same = LISTINGS.filter(function (x) { return x !== l; }).sort(function (a, b) {
      function score(x) { return (x.loai === l.loai ? 0 : 2) + (x.khu === l.khu ? 0 : 1); }
      return score(a) - score(b);
    });
    $('.js-same').html(same.slice(0, 3).map(cardHTML).join(''));
    Saved.paint();
  });
})(jQuery);

/* ===== lots ===== */
(function ($) {
  'use strict';
  $(function () {
    if (!$('.s-lot').length) return;
    $('.js-lotmap').html(LOTS.svg(true));
    function pick(ma) {
      var l = LOTS.list.filter(function (x) { return x.ma === ma; })[0];
      $('.lot').removeClass('is-on').attr('aria-pressed', 'false');
      // Đưa lô đang chọn lên trên cùng để viền không bị lô bên cạnh che
      var $g = $('[data-lot="' + ma + '"]').addClass('is-on').attr('aria-pressed', 'true');
      if ($g[0].nextSibling) { var focus = document.activeElement === $g[0]; $g.parent().append($g); if (focus) $g[0].focus({ preventScroll: true }); }
      var rows = [['Tình trạng', LOTS.st[l.st]], ['Diện tích', vn(l.s) + ' m²'], ['Ngang', vn(l.w) + ' m' + (l.goc ? ', lô đầu dãy' : '')], ['Sâu trung bình', vn(l.sau, 1) + ' m'], ['Mặt tiền', l.duong]];
      if (l.st !== 'ban') rows.push(['Giá', money(l.gia)]);
      $('.js-lot-info').html('<h2>Lô ' + l.ma + '</h2><table class="t-facts"><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
        (l.st === 'con' ? '<a class="btn-rose" href="tel:0589888579">Gọi giữ lô ' + l.ma + '</a>' : '<a class="btn-line w-100" href="tel:0589888579">Hỏi lô tương tự</a>'));
    }
    $('.js-lotmap').on('click', '[data-lot]', function () { pick($(this).attr('data-lot')); })
      .on('keydown', '[data-lot]', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick($(this).attr('data-lot')); } });
    function table() {
      var only = $('.js-only').prop('checked');
      $('.js-lot-rows').html(LOTS.list.slice().sort(function (a, b) { return a.ma < b.ma ? -1 : 1; }).filter(function (l) { return !only || l.st === 'con'; }).map(function (l) {
        return '<tr class="' + (l.st === 'ban' ? 'is-off' : '') + '"><th scope="row"><button type="button" data-pick="' + l.ma + '">' + l.ma + '</button></th><td>' + vn(l.s) + ' m²</td><td class="hide-s">' + vn(l.w) + ' m</td><td>' + (l.st === 'ban' ? '' : money(l.gia)) + '</td><td>' + LOTS.st[l.st] + '</td></tr>';
      }).join(''));
    }
    $('.js-only').on('change', table);
    $(document).on('click', '[data-pick]', function () { pick($(this).attr('data-pick')); $('.s-lot__grid')[0].scrollIntoView(); });
    table();
    pick('C6');
  });
})(jQuery);
