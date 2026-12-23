/* ===== base ===== */
(function ($) {
  'use strict';
  $(function () {
    $('.js-year').text(new Date().getFullYear());
  });
})(jQuery);

/* ===== shared/form ===== */
(function ($) {
  'use strict';
  $(function () {
    // Bản demo: chỉ kiểm tra và báo, chưa gửi đi đâu
    $('.js-form').on('submit', function (e) {
      e.preventDefault();
      var $form = $(this);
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
      $form.find('.f-msg').toggleClass('is-error', !!error).text(error || $form.data('ok'));
      if (!error) this.reset();
    });
  });
})(jQuery);

/* ===== home/02-quick ===== */
(function ($) {
  'use strict';
  $(function () {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    var today = d.toISOString().slice(0, 10);
    $('.s-quick [type="date"]').attr('min', today).val(today);
  });
})(jQuery);

/* ===== home/04-cine ===== */
(function ($) {
  'use strict';
  $(function () {
    $('.s-cine__switch').on('click', function () {
      var on = $(this).attr('aria-checked') !== 'true';
      $(this).attr('aria-checked', String(on)).find('span').text(on ? 'Đèn đang bật' : 'Đèn đang tắt');
      $('.s-cine').toggleClass('is-dark', !on);
    });
  });
})(jQuery);
