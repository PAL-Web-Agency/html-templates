/* ===== base ===== */
var STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
(function ($) {
  'use strict';
  $(function () {
    $('.js-year').text(new Date().getFullYear());
    // AOS chạy sau cùng để tính cả phần HTML do JS dựng
    window.setTimeout(function () {
      if (window.AOS) AOS.init({ duration: 1000, offset: 80, once: true });
      // Trang mở kèm #neo: phần HTML do JS dựng làm trang dài ra, nên cuộn lại cho đúng chỗ
      var neo = /^#[\w-]+$/.test(location.hash) && $(location.hash)[0];
      if (neo) neo.scrollIntoView();
    }, 0);
  });
})(jQuery);

/* ===== base/motion ===== */
// Header ẩn hiện theo chiều cuộn; data-drift: ảnh trôi chậm hơn khung
(function ($) {
  'use strict';
  $(function () {
    var $header = $('.s-header');
    var drift = $('[data-drift]').get();
    var last = window.pageYOffset, wait = false;
    function frame() {
      wait = false;
      var y = window.pageYOffset, h = window.innerHeight;
      $header.toggleClass('is-scrolled', y > 20);
      if (Math.abs(y - last) > 6) { $header.toggleClass('is-away', y > last && y > 300); last = y; }
      if (STILL) return;
      drift.forEach(function (el) {
        var box = el.parentNode.getBoundingClientRect();
        if (box.bottom < 0 || box.top > h) return;
        var p = Math.min(1, Math.max(0, (h - box.top) / (h + box.height)));
        el.style.transform = 'translate3d(0,' + (-13.7 * p).toFixed(2) + '%,0)';
      });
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

/* ===== shared/sizes, shared/chips ===== */
// Nút chọn cỡ xe và dịch vụ, dùng ở trang chủ, bảng giá, đặt lịch
(function ($) {
  'use strict';
  $(function () {
    $('.js-sizes').html(Gia.XE.map(function (x) {
      return '<button type="button" class="size" data-xe="' + x.id + '"><img src="assets/images/' + x.anh + '.webp" width="' + x.w + '" height="' + x.h + '" alt="">' + x.ten + '</button>';
    }).join('')).on('click', '.size', function () { Gia.doiXe($(this).data('xe')); });
    $('.js-chips').html(Gia.NHOM.map(function (n) {
      return '<div><h3>' + n.ten + '</h3><ul>' + n.dv.map(function (d) { return '<li>' + chipHtml(d, d.ten) + '</li>'; }).join('') + '</ul></div>';
    }).join(''));
    $(document).on('click', '.chip[data-dv]', function () { var id = $(this).data('dv'); Gia.bat(id, !Gia.co(id)); });
    function ve() {
      $('.size').each(function () { $(this).attr('aria-pressed', String($(this).data('xe') === Gia.xe().id)); });
      $('.chip[data-dv]').each(function () {
        var d = Gia.dv($(this).data('dv')), on = Gia.co(d.id);
        $(this).attr('aria-pressed', String(on)).find('small').text(Gia.tien(Gia.gia(d)));
        if ($(this).is('.chip--add')) $(this).find('span').text(on ? 'Đã thêm' : 'Thêm vào lịch');
      });
    }
    $(document).on('gio:doi', ve);
    window.setTimeout(ve, 0);
  });
})(jQuery);
function chipHtml(d, chu) { 'use strict'; return '<button type="button" class="chip" data-dv="' + d.id + '" aria-pressed="false">' + chu + ' <small class="num"></small></button>'; }

/* ===== shared/form ===== */
// Kiểm tra form, trả về true nếu hợp lệ
function checkForm($form) {
  'use strict';
  var error = '';
  $form.find('[required]').each(function () {
    var $el = jQuery(this), value = jQuery.trim($el.val());
    var bad = this.name === 'phone' ? !/^0\d{9}$/.test(value.replace(/[\s.]/g, '')) : !value;
    $el.attr('aria-invalid', String(bad)).closest('.f-field').toggleClass('is-error', bad);
    if (bad && !error) {
      error = this.name === 'phone' ? 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.' : 'Bạn chưa điền: ' + $form.find('label[for="' + this.id + '"]').text().toLowerCase().replace('?', '') + '.';
      $el.trigger('focus');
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
// Rê tay lên xe: xóa lớp bụi (xe-bui.webp) và phun bọt. Tự rửa thử một nửa khi mở trang
(function ($) {
  'use strict';
  $(function () {
    var car = $('.s-hero__car')[0];
    if (!car) return;
    var $car = $(car), $msg = $('.s-hero__msg');
    var canvas = $('.s-hero__canvas')[0], ctx = canvas.getContext('2d');
    var img = $('.s-hero__dirt')[0];
    var dirt = document.createElement('canvas'), dctx = dirt.getContext('2d');
    // Lề canvas so với xe, khớp .s-hero__canvas trong style.css
    var LE = { x: .12, y: .3 };
    // Vùng có thân xe trên lưới 34 x 13, để tính phần trăm đã sạch
    var LUOI = '0000001111111111100000000000000000/0001111111111111111100000000000000/0011111111111111111111000000000000/0111111111111111111111100000000000/0111111111111111111111111111000000/0111111111111111111111111111111100/0111111111111111111111111111111111/1111111111111111111111111111111111/1111111111111111111111111111111111/1111111111111111111111111111111111/0000111111111111111111111111111110/0000011110000000000000000011111100/0000001100000000000000000001110000'.split('/');
    var W, H, k, o, tong, sach, bot = [], cu = null, chay = false, xong = false, mo = 0, truoc = 0, auto = 0, seen = true;

    // Vẽ sẵn hai kiểu bong bóng để chạy nhẹ
    var mau = ['255,255,255', '150,222,255'].map(function (c) {
      var s = document.createElement('canvas'); s.width = s.height = 64;
      var g = s.getContext('2d'), r = g.createRadialGradient(25, 22, 3, 32, 32, 31);
      r.addColorStop(0, '#fff'); r.addColorStop(.55, 'rgba(' + c + ',.96)'); r.addColorStop(.9, 'rgba(' + c + ',.85)'); r.addColorStop(1, 'rgba(' + c + ',0)');
      g.fillStyle = r; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill();
      return s;
    });

    function doLon() {
      k = Math.min(window.devicePixelRatio || 1, 1.5);
      W = car.clientWidth; H = car.clientHeight;
      canvas.width = Math.round(W * (1 + LE.x * 2) * k); canvas.height = Math.round(H * (1 + LE.y * 2) * k);
    }
    function lamBan() {
      dirt.width = Math.min(1700, Math.round(W * k)); dirt.height = Math.round(dirt.width * H / W);
      dctx.globalCompositeOperation = 'source-over';
      dctx.drawImage(img, 0, 0, dirt.width, dirt.height);
      o = {}; sach = 0; tong = LUOI.join('').replace(/[^1]/g, '').length;
      xong = false; mo = 1; bot = [];
      $car.removeClass('is-clean');
    }
    function bongBong(x, y, r) {
      if (bot.length > 520) bot.shift();
      bot.push({ x: x, y: y, r: r, t: 0, song: .8 + Math.random() * .9, vx: (Math.random() - .5) * 26, m: Math.random() < .3 ? 1 : 0 });
    }
    // x, y tính theo tỉ lệ 0 đến 1 của thân xe
    function phun(x, y) {
      var r = W < 600 ? .085 : .062, tl = W / H;
      var a = cu || { x: x, y: y }, dai = Math.hypot(x - a.x, (y - a.y) / tl), n = Math.max(1, Math.ceil(dai / (r * .4)));
      for (var i = 1; i <= n; i++) {
        var px = a.x + (x - a.x) * i / n, py = a.y + (y - a.y) * i / n;
        var cx = px * dirt.width, cy = py * dirt.height, cr = r * dirt.width;
        var g = dctx.createRadialGradient(cx, cy, cr * .45, cx, cy, cr);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        dctx.globalCompositeOperation = 'destination-out';
        dctx.fillStyle = g; dctx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
        for (var b = 0; b < 4; b++) {
          var goc = Math.random() * 6.3, xa = Math.sqrt(Math.random()) * r * .85;
          bongBong((px + Math.cos(goc) * xa) * W, py * H + Math.sin(goc) * xa * W, W * (.008 + Math.random() * .02));
        }
        for (var gy = 0; gy < 13; gy++) for (var gx = 0; gx < 34; gx++) {
          if (LUOI[gy][gx] !== '1' || o[gy * 34 + gx]) continue;
          if (Math.hypot((gx + .5) / 34 - px, ((gy + .5) / 13 - py) / tl) < r * .85) { o[gy * 34 + gx] = 1; sach++; }
        }
      }
      cu = { x: x, y: y };
      var p = Math.round(sach / tong * 100);
      if (!xong && p >= 90) {
        xong = true; $car.addClass('is-clean');
        $msg.attr('aria-live', 'polite').text('Sạch bóng. Giờ tới xe của bạn');
      } else if (!xong && p > 2) $msg.attr('aria-live', 'off').text('Sạch ' + p + '%, rê tiếp nào');
      if (!chay) { chay = true; truoc = performance.now(); window.requestAnimationFrame(ve); }
    }
    function ve(t) {
      var dt = Math.min(.05, (t - truoc) / 1000); truoc = t;
      ctx.setTransform(k, 0, 0, k, W * LE.x * k, H * LE.y * k);
      ctx.clearRect(-W, -H, W * 3, H * 3);
      if (xong) mo = Math.max(0, mo - dt * 2.4);
      if (mo > 0) { ctx.globalAlpha = mo; ctx.drawImage(dirt, 0, 0, W, H); }
      bot = bot.filter(function (b) { return b.t < b.song; });
      bot.forEach(function (b) {
        b.t += dt;
        var p = b.t / b.song, r = b.r * Math.min(1, b.t * 7) * (1 - Math.max(0, p - .55) * 1.5);
        b.x += b.vx * dt * (1 - p); b.y += W * .09 * p * p * dt * 2;
        ctx.globalAlpha = p > .6 ? Math.max(0, (1 - p) / .4) : 1;
        ctx.drawImage(mau[b.m], b.x - r, b.y - r, r * 2, r * 2);
      });
      ctx.globalAlpha = 1;
      if ((bot.length || (xong && mo > 0)) && seen) window.requestAnimationFrame(ve); else chay = false;
    }
    function tay(e) {
      if (e.pointerType === 'mouse' && e.type === 'pointerdown' && e.button) return;
      window.cancelAnimationFrame(auto); auto = -1;
      var box = car.getBoundingClientRect();
      phun((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
    }
    function tuRua() {
      if (STILL || auto === -1) return;
      var dau = performance.now();
      cu = null;
      (function buoc(t) {
        if (auto === -1) return;
        var p = Math.min(1, Math.max(0, (t - dau) / 2600));
        phun(.99 - p * .43, .56 + Math.sin(p * 23) * .4);
        if (p < 1) auto = window.requestAnimationFrame(buoc); else cu = null;
      })(dau);
    }
    function batDau() {
      doLon(); lamBan(); ve(truoc = performance.now());
      $car.on('pointermove pointerdown', function (e) { tay(e.originalEvent); }).on('pointerleave pointercancel pointerup', function () { cu = null; });
      $('.s-hero__again').on('click', function () { auto = -1; lamBan(); $msg.text('Rê tay lên xe để phun bọt'); if (!chay) ve(performance.now()); });
      var rong = W;
      $(window).on('resize', function () {
        if (car.clientWidth === rong) return;
        doLon(); rong = W; if (!chay) ve(performance.now());
      });
      if (window.IntersectionObserver) new IntersectionObserver(function (v) {
        seen = v[0].isIntersecting;
        if (seen && !chay && bot.length) { chay = true; truoc = performance.now(); window.requestAnimationFrame(ve); }
      }).observe(car);
      window.setTimeout(tuRua, 1150);
    }
    if (img.complete && img.naturalWidth) batDau(); else $(img).one('load', batDau);
  });
})(jQuery);

/* ===== home/02-price ===== */
// Đổi cỡ xe: xe cũ chạy ra, xe mới chạy vào, to nhỏ theo chiều dài thật. Tổng tiền đếm chạy
(function ($) {
  'use strict';
  $(function () {
    var $stage = $('.s-price__stage');
    if (!$stage.length) return;
    var $total = $('.s-price__total'), $eg = $('.s-price__eg');
    var dang = '', so = 0, chay = 0;
    function ve() {
      var x = Gia.xe();
      if (x.id !== dang) {
        var dau = !dang;
        dang = x.id;
        $stage.find('img').removeClass('is-in').addClass('is-out').each(function () { var el = this; window.setTimeout(function () { $(el).remove(); }, 520); });
        $('<img>', { src: 'assets/images/' + x.anh + '.webp', width: x.w, height: x.h, alt: '' }).css({ width: (x.dai / 5.3 * 92) + '%', height: 'auto' }).toggleClass('is-in', !dau).appendTo($stage);
        $eg.text('Như ' + x.vd);
      }
      var dich = Gia.tong(), n = Gia.chon().length, tu = so, t0 = performance.now();
      window.cancelAnimationFrame(chay);
      (function dem(t) {
        var p = STILL ? 1 : Math.min(1, Math.max(0, (t - t0) / 500));
        so = Math.round((tu + (dich - tu) * (1 - Math.pow(1 - p, 3))) / 10) * 10;
        if (p === 1) so = dich;
        $total.text(Gia.tien(so));
        if (p < 1) chay = window.requestAnimationFrame(dem);
      })(t0);
      $('.s-price__time').text(n ? n + ' dịch vụ, ' + Gia.tongGio().toLowerCase() : 'Chọn ít nhất một dịch vụ');
    }
    $(document).on('gio:doi', ve);
    ve();
  });
})(jQuery);

/* ===== home/03-wash ===== */
(function ($) {
  'use strict';
  $(function () {
    var root = $('.s-wash')[0];
    if (!root) return;
    if (STILL) { $(root).addClass('is-still'); return; }
    var steps = $('.s-wash__step').get(), blade = $('.s-wash__blade')[0];
    var wait = false;
    function ve() {
      wait = false;
      var box = root.getBoundingClientRect(), h = window.innerHeight;
      if (box.top > h || box.bottom < 0) return;
      var p = Math.min(1, Math.max(0, -box.top / (box.height - h))) * (steps.length - .4);
      var gat = null;
      steps.forEach(function (el, i) {
        var q = Math.min(1, Math.max(0, (p - (i - 1) - .42) / .58));
        el.firstElementChild.style.transform = 'scale(' + (1.12 - Math.min(1, Math.max(0, p - i + 1) / 2) * .12).toFixed(3) + ')';
        if (!i) return;
        var x = q * 124 - 12;
        el.style.clipPath = 'polygon(-20% 0,' + (x + 10).toFixed(2) + '% 0,' + (x - 10).toFixed(2) + '% 100%,-20% 100%)';
        el.style.visibility = q > 0 ? 'visible' : 'hidden';
        if (q > 0 && q < 1) gat = x;
      });
      blade.style.clipPath = gat === null ? 'polygon(0 0,0 0,0 0)' : 'polygon(' + (gat + 10) + '% 0,' + (gat + 12.2) + '% 0,' + (gat - 9.200) + '% 100%,' + (gat - 10) + '% 100%)';
    }
    $(window).on('scroll resize', function () { if (!wait) { wait = true; window.requestAnimationFrame(ve); } });
    ve();
  });
})(jQuery);

/* ===== home/04-beads ===== */
// Mô phỏng nước trên hai mặt sơn. Ceramic: giọt tròn, lăn sớm, không để vệt. Thường: vũng dẹt, bám lâu, để vệt
(function ($) {
  'use strict';
  $(function () {
    var $root = $('.s-beads');
    if (!$root.length) return;
    var $range = $('#nghieng'), goc = +$range.val(), seen = false, chay = false, truoc = 0;
    var tam = $root.find('canvas').get().map(function (el) {
      return { el: el, ctx: el.getContext('2d'), vet: document.createElement('canvas'), cera: el.getAttribute('data-kind') === 'ceramic', giot: [], w: 0, h: 0 };
    });
    function them(m, x, y, r) {
      if (m.giot.length > 190) return;
      m.giot.push({ x: x, y: y, r: r, v: 0, s: [Math.random() * 6.3, .75 + Math.random() * .5, .7 + Math.random() * .5] });
    }
    function mua(m, n) { for (var i = 0; i < n; i++) them(m, Math.random() * m.w, Math.random() * m.h, 2.5 + Math.pow(Math.random(), 2.2) * 13); }
    function doLon() {
      var k = Math.min(window.devicePixelRatio || 1, 2);
      tam.forEach(function (m) {
        var w = m.el.clientWidth, h = m.el.clientHeight;
        if (w === m.w && h === m.h) return;
        m.w = w; m.h = h;
        m.el.width = w * k; m.el.height = h * k; m.ctx.setTransform(k, 0, 0, k, 0, 0);
        m.vet.width = w; m.vet.height = h;
        m.giot = []; mua(m, 110);
        buoc(m, 0); ve(m);
      });
    }
    function buoc(m, dt) {
      var keo = Math.sin(goc * Math.PI / 180), v = m.vet.getContext('2d');
      m.giot.sort(function (a, b) { return a.y - b.y; });
      m.giot.forEach(function (g) {
        // Giọt càng to càng dễ trôi; sơn thường cần dốc và nặng hơn nhiều mới trôi
        var ngu = m.cera ? 1.1 / g.r : 9.500 / g.r;
        if (keo > ngu) g.v += (keo - ngu) * (m.cera ? 1500 : 190) * dt; else g.v *= .85;
        g.v = Math.min(g.v, m.cera ? 950 : 130);
        var y0 = g.y;
        g.y += g.v * dt;
        if (!m.cera && g.v > 2) {
          v.strokeStyle = 'rgba(205,216,255,.1)'; v.lineWidth = g.r * 1.3; v.lineCap = 'round';
          v.beginPath(); v.moveTo(g.x, y0); v.lineTo(g.x, g.y); v.stroke();
          g.r -= dt * .5;
        }
      });
      for (var i = 0; i < m.giot.length; i++) {
        var a = m.giot[i];
        if (!a.r) continue;
        for (var j = i + 1; j < m.giot.length && m.giot[j].y - a.y < 44; j++) {
          var b = m.giot[j], d = a.r + b.r;
          if (!b.r || Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2) > d * d * .72) continue;
          var to = a.r > b.r ? a : b, nho = to === a ? b : a;
          to.x += (nho.x - to.x) * .25; to.y = Math.max(a.y, b.y); to.v = Math.max(a.v, b.v);
          to.r = Math.min(24, Math.sqrt(a.r * a.r + b.r * b.r)); nho.r = 0;
          if (nho === a) break;
        }
      }
      m.giot = m.giot.filter(function (g) { return g.r > 1.500 && g.y - g.r < m.h; });
      if (!m.cera && dt) { v.globalCompositeOperation = 'destination-out'; v.fillStyle = 'rgba(0,0,0,.006)'; v.fillRect(0, 0, m.w, m.h); v.globalCompositeOperation = 'source-over'; }
      if (dt && Math.random() < dt * (m.giot.length < 60 ? 34 : 8)) mua(m, 1);
    }
    function ve(m) {
      var c = m.ctx, s = c.createLinearGradient(0, 0, m.w * .7, m.h);
      s.addColorStop(0, '#0e1a66'); s.addColorStop(.42, '#2447f0'); s.addColorStop(.5, '#5f7dff'); s.addColorStop(.58, '#2140dc'); s.addColorStop(1, '#0a1350');
      c.globalAlpha = 1; c.fillStyle = s; c.fillRect(0, 0, m.w, m.h);
      if (!m.cera) { c.fillStyle = 'rgba(150,150,170,.2)'; c.fillRect(0, 0, m.w, m.h); c.drawImage(m.vet, 0, 0); }
      m.giot.forEach(function (g) {
        var r = g.r;
        if (m.cera) {
          var dai = 1 + Math.min(.5, g.v / 900);
          c.save(); c.translate(g.x, g.y); c.scale(1 / Math.sqrt(dai), dai);
          c.fillStyle = 'rgba(3,8,40,.5)'; c.beginPath(); c.arc(r * .16, r * .24, r * 1.02, 0, 7); c.fill();
          var q = c.createRadialGradient(r * .3, r * .45, r * .1, 0, 0, r);
          q.addColorStop(0, '#a9bbff'); q.addColorStop(.6, '#3557ee'); q.addColorStop(1, '#0b1658');
          c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(-r * .35, -r * .42, r * .28, r * .18, -.7, 0, 7); c.fill();
          c.restore();
        } else {
          c.fillStyle = 'rgba(190,205,255,.3)'; c.strokeStyle = 'rgba(235,240,255,.45)'; c.lineWidth = 1;
          c.beginPath();
          for (var a = 0; a <= 14; a++) {
            var t = a / 14 * Math.PI * 2, rr = r * 1.25 * (1 + .16 * Math.sin(t * 2 + g.s[0]) + .1 * Math.sin(t * 3 + g.s[0] * 2));
            c.lineTo(g.x + Math.cos(t) * rr * g.s[1], g.y + Math.sin(t) * rr * g.s[2]);
          }
          c.fill(); c.stroke();
        }
      });
    }
    function vong(t) {
      var dt = Math.min(.04, (t - truoc) / 1000); truoc = t;
      tam.forEach(function (m) { buoc(m, dt); ve(m); });
      if (seen) window.requestAnimationFrame(vong); else chay = false;
    }
    $range.on('input', function () { goc = +this.value; $root.find('output').text(goc + '°'); });
    $root.find('.s-beads__ctrl button').on('click', function () { tam.forEach(function (m) { mua(m, 70); }); if (!chay) tam.forEach(ve); });
    $root.find('canvas').on('pointermove pointerdown', function (e) {
      if (e.type === 'pointermove' && Math.random() < .6) return;
      var m = tam[$root.find('canvas').index(this)], b = this.getBoundingClientRect();
      for (var i = 0; i < 3; i++) them(m, e.clientX - b.left + (Math.random() - .5) * 44, e.clientY - b.top + (Math.random() - .5) * 44, 3 + Math.random() * 7);
    });
    $(window).on('resize', doLon);
    doLon();
    if (STILL || !window.IntersectionObserver) return;
    new IntersectionObserver(function (v) {
      seen = v[0].isIntersecting;
      if (seen && !chay) { chay = true; truoc = performance.now(); window.requestAnimationFrame(vong); }
    }).observe($root.find('.s-beads__panels')[0]);
  });
})(jQuery);

/* ===== home/05-odo ===== */
(function ($) {
  'use strict';
  // Chu kỳ tham khảo, tính bằng km. Chỉnh theo khuyến nghị của gara
  var CHU_KY = [
    { dv: 'thay-dau', km: 5000 }, { dv: 'lop', km: 10000 }, { dv: 'loc-gio', km: 20000 },
    { dv: 'phanh', km: 20000 }, { dv: 'dieu-hoa', km: 40000 }, { dv: 'kiem-tra', km: 40000 }
  ];
  $(function () {
    var $in = $('#so-km');
    if (!$in.length) return;
    var $reel = $('.s-odo__reel').html(new Array(7).join('<span><i>0\n1\n2\n3\n4\n5\n6\n7\n8\n9</i></span>'));
    var viec = [], cu = '';
    function cham(n) { return Gia.tien(n).replace('.000đ', ''); }
    function ve() {
      var km = +$in.val();
      ('00000' + km).slice(-6).split('').forEach(function (so, i) { $reel.find('i').eq(i).css('transform', 'translateY(' + (-10 * so) + '%)'); });
      $in.attr('aria-valuetext', cham(km) + ' km');
      var ds = CHU_KY.map(function (c) {
        var qua = km % c.km, con = c.km - qua;
        return { d: Gia.dv(c.dv), con: con, han: km >= c.km * .9 && (qua <= c.km * .1 || con <= c.km * .1) };
      }).sort(function (a, b) { return (b.han - a.han) || (a.con - b.con); });
      var han = ds.filter(function (x) { return x.han; });
      viec = (han.length ? han : ds.slice(0, 1)).map(function (x) { return x.d.id; });
      $('.s-odo__say').text(han.length ? 'Tới hạn ' + han.length + ' việc ở mốc này' : 'Chưa việc nào tới hạn. Gần nhất còn ' + cham(ds[0].con) + ' km');
      $('.s-odo__add').text(han.length ? 'Đưa ' + han.length + ' việc này vào lịch' : 'Hẹn trước việc gần nhất');
      var hien = han.length ? han : ds.slice(0, 3), khoa = JSON.stringify([hien.map(function (x) { return [x.d.id, x.con]; }), Gia.stt()]);
      if (khoa === cu) return;
      cu = khoa;
      $('.s-odo__list').html(hien.map(function (x) {
        return '<li><b>' + x.d.ten + '</b><b class="num">' + Gia.tien(Gia.gia(x.d)) + '</b><span>' + (x.han ? x.d.mo : 'Còn ' + cham(x.con) + ' km nữa') + '</span></li>';
      }).join(''));
    }
    $in.on('input', ve);
    $(document).on('gio:doi', ve);
    $('.s-odo__add').on('click', function () { viec.forEach(function (d) { Gia.bat(d, true); }); window.location.href = 'dat-lich.html'; });
    ve();
  });
})(jQuery);

/* ===== home/06-bays ===== */
(function ($) {
  'use strict';
  // Dịch vụ gợi ý khi chạm vào ô trống của từng loại khoang, thử lần lượt tới khi vừa chỗ
  var GOI_Y = { rua: ['rua-ky', 'rua-nhanh'], gara: ['thay-dau', 'loc-gio'], son: ['o-kinh'] };
  $(function () {
    var $board = $('.s-bays__board');
    if (!$board.length) return;
    var ngay = new Date(), mai = Lich.som(ngay) > 1020;
    if (mai) ngay = Lich.cong(ngay, 1);
    var som = Lich.som(ngay), h = '<span></span>';
    $('.s-bays h2').text((mai ? 'Ngày mai' : 'Hôm nay') + ' còn trống lúc nào?');
    function vua(nhom, t) { return GOI_Y[nhom].filter(function (d) { return Lich.xep(ngay, t, [Gia.dv(d)]); })[0]; }
    for (var g = 8; g <= 18; g++) h += '<span class="s-bays__hour num">' + g + ':00</span>';
    Lich.KHOANG.forEach(function (k, i) {
      h += '<span class="s-bays__name">' + k.ten + '</span>';
      var ban = Lich.ban(ngay, i);
      for (var t = Lich.MO; t < Lich.DONG; t += 30) {
        var q = ban.filter(function (b) { return t >= b[0] && t < b[1]; })[0];
        if (q) {
          var o = (q[1] - t) / 30;
          h += '<span class="s-bays__busy" data-o="' + o + '">' + (o > 1 ? 'Có xe' : '') + '</span>';
          t = q[1] - 30;
        } else if (t < som || !Lich.trong(ngay, i, t, t + (k.nhom === 'son' ? 60 : 30))) h += '<span class="s-bays__past"></span>';
        else h += '<button type="button" class="num" data-t="' + t + '" data-nhom="' + k.nhom + '" aria-label="Đặt ' + k.ten + ' lúc ' + Lich.gio(t) + '">' + Lich.gio(t) + '</button>';
      }
    });
    $board.html(h).find('[data-o]').each(function () { this.style.gridColumn = 'span ' + this.getAttribute('data-o'); });
    $board.find('.s-bays__hour').last().css('grid-column', 'span 1');
    $board.on('click', 'button', function () {
      var t = +$(this).data('t'), nhom = $(this).data('nhom'), chon = Gia.chon();
      // Giỏ đang có mà không vừa giờ này, hoặc không có việc của khoang này, thì đổi sang việc gợi ý
      if (!chon.some(function (d) { return d.nhom === nhom; }) || !Lich.xep(ngay, t, chon)) {
        chon.forEach(function (d) { Gia.bat(d.id, false); });
        Gia.bat(vua(nhom, t), true);
      }
      window.location.href = 'dat-lich.html?ngay=' + Lich.ma(ngay) + '&gio=' + t;
    });
  });
})(jQuery);

/* ===== dich-vu/02-groups ===== */
(function ($) {
  'use strict';
  $(function () {
    var $list = $('.s-group__list');
    if (!$list.length) return;
    $list.each(function () {
      var id = $(this).data('nhom');
      var n = Gia.NHOM.filter(function (x) { return x.id === id; })[0];
      $(this).html(n.dv.map(function (d) {
        return '<li data-ma="' + d.id + '"><h3>' + d.ten + '</h3><button type="button" class="chip chip--add" data-dv="' + d.id + '" aria-label="Thêm ' + d.ten.toLowerCase() + ' vào lịch"><span>Thêm vào lịch</span></button><p class="s-group__price num"></p><p>' + d.mo + '</p></li>';
      }).join(''));
    });
    function ve() {
      $('.js-xe').text(Gia.xe().ten.toLowerCase());
      $list.find('li').each(function () { var d = Gia.dv($(this).data('ma')); $(this).find('.s-group__price').text(Gia.tien(Gia.gia(d)) + ', ' + Gia.gio(d.phut, d.qua).toLowerCase()); });
    }
    $(document).on('gio:doi', ve);
    ve();
  });
})(jQuery);

/* ===== dich-vu/03-lamps ===== */
(function ($) {
  'use strict';
  $(function () {
    var $btn = $('.s-lamps__btn');
    if (!$btn.length) return;
    var $say = $('.s-lamps__say'), dv = '';
    function chon($b) {
      $btn.attr('aria-pressed', 'false'); $b.attr('aria-pressed', 'true');
      dv = $b.data('dv');
      $say.find('h3').text($b.find('span').text()); $say.find('p').first().text($b.data('say'));
    }
    $btn.on('click', function () { chon($(this)); });
    $say.find('.btn-main').on('click', function () { Gia.bat(dv, true); });
    chon($btn.first());
  });
})(jQuery);

/* ===== bang-gia/02-table ===== */
(function ($) {
  'use strict';
  $(function () {
    var $all = $('.s-table__all');
    if (!$all.length) return;
    $all.html(Gia.NHOM.map(function (n) {
      return '<h2>' + n.ten + '</h2><table><thead><tr><th><span class="sr-only">Dịch vụ</span></th>' + Gia.XE.map(function (x) { return '<th scope="col">' + x.ten + '</th>'; }).join('') + '</tr></thead><tbody>' +
        n.dv.map(function (d) {
          return '<tr data-ma="' + d.id + '"><th scope="row"><label><input type="checkbox" id="g-' + d.id + '"><span>' + d.ten + '<small>' + d.mo + ' ' + Gia.gio(d.phut, d.qua) + '.</small></span></label></th>' + d.gia.map(function (g) { return '<td class="num">' + Gia.tien(g) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table>';
    }).join(''));
    $all.on('change', 'input', function () { Gia.bat($(this).closest('tr').data('ma'), this.checked); });
    $all.on('click', 'td', function () { var id = $(this).closest('tr').data('ma'); Gia.bat(id, !Gia.co(id)); });
    function ve() {
      var i = Gia.stt(), n = Gia.chon().length;
      $all.find('tr').each(function () { $(this).children().removeClass('is-size').eq(i + 1).addClass('is-size'); });
      $all.find('tbody tr').each(function () { var on = Gia.co($(this).data('ma')); $(this).toggleClass('is-on', on).find('input').prop('checked', on); });
      $('.s-total b').text(Gia.tien(Gia.tong()));
      $('.s-total span').text(n ? Gia.xe().ten + ', ' + n + ' dịch vụ' : 'Chưa chọn dịch vụ nào');
    }
    $(document).on('gio:doi', ve);
    ve();
  });
})(jQuery);

/* ===== dat-lich/02-book ===== */
(function ($) {
  'use strict';
  $(function () {
    var $form = $('.s-book__form');
    if (!$form.length) return;
    var $slots = $('.s-book__slots'), $days = $('.s-book__days'), $t = $('.ticket');
    var hoi = new URLSearchParams(window.location.search);
    var nay = new Date(), ngay = null, gio = null, phien = '';
    function cacGio(d) {
      var ra = [];
      if (Gia.chon().length) for (var t = Lich.MO; t < Lich.DONG; t += 30) if (Lich.xep(d, t, Gia.chon())) ra.push(t);
      return ra;
    }
    function trongTuan() { for (var i = 0; i < 14; i++) { var d = Lich.cong(nay, i); if (cacGio(d).length) return d; } return nay; }
    var xin = Lich.doc(hoi.get('ngay'));
    if (xin && xin >= Lich.cong(nay, 0) && xin < Lich.cong(nay, 14)) { ngay = xin; gio = /^\d+$/.test(hoi.get('gio') || '') ? +hoi.get('gio') : null; } else ngay = trongTuan();

    function veNgay() {
      var h = '';
      for (var i = 0; i < 14; i++) {
        var d = Lich.cong(nay, i);
        h += '<button type="button" data-ngay="' + Lich.ma(d) + '" aria-pressed="' + (Lich.ma(d) === Lich.ma(ngay)) + '">' + (i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : Lich.THU[d.getDay()]) + '<b class="num">' + d.getDate() + '</b>Tháng ' + (d.getMonth() + 1) + '</button>';
      }
      $days.html(h);
    }
    function ve() {
      var chon = Gia.chon(), ds = cacGio(ngay);
      if (gio !== null && ds.indexOf(gio) < 0) gio = null;
      // Chỉ dựng lại khi danh sách giờ đổi, để hiệu ứng không chạy lại mỗi lần bấm
      var khoa = Lich.ma(ngay) + ds.join();
      if (khoa !== phien) {
        phien = khoa;
        $slots.html(!chon.length ? '<p>Chọn ít nhất một dịch vụ để xem giờ trống.</p>' : !ds.length ? '<p>Ngày này không còn chỗ cho ngần ấy việc. Thử ngày khác, hoặc bớt một dịch vụ.</p>' :
          '<ul>' + ds.map(function (t) { return '<li><button type="button" class="num" data-t="' + t + '">' + Lich.gio(t) + '</button></li>'; }).join('') + '</ul>');
        $slots.find('button').each(function (i) { this.style.animationDelay = i * 22 + 'ms'; });
      }
      $slots.find('button').each(function () { $(this).attr('aria-pressed', String(+$(this).data('t') === gio)); });

      var x = Gia.xe(), ke = gio === null ? null : Lich.xep(ngay, gio, chon);
      if ($t.data('xe') !== x.id) $t.data('xe', x.id).find('.ticket__car').html('<img src="assets/images/' + x.anh + '.webp" width="' + x.w + '" height="' + x.h + '" alt="' + x.ten + '">');
      $t.find('.ticket__when').text(gio === null ? 'Chưa chọn giờ' : Lich.gio(gio) + ', ' + Lich.ngay(ngay).toLowerCase());
      var h = '';
      if (ke && ke.qua) h = '<li><b>' + Lich.gio(gio) + ' ' + Lich.ngan(ngay) + '</b> giao xe</li><li><b>' + Lich.gio(ke.xong) + ' ' + Lich.ngan(Lich.cong(ngay, 1)) + '</b> lấy xe</li>';
      else if (ke) h = ke.chang.map(function (c) { return '<li><b class="num">' + Lich.gio(c.tu) + '</b> ' + c.khoang + ': ' + c.viec.join(', ').toLowerCase() + '</li>'; }).join('') + '<li><b class="num">' + Lich.gio(ke.xong) + '</b> lấy xe</li>';
      $t.find('.ticket__plan').html(h);
      $t.find('.ticket__list').html(chon.map(function (d) { return '<li><span>' + d.ten + '</span><span class="num">' + Gia.tien(Gia.gia(d)) + '</span></li>'; }).join('') || '<li>Chưa chọn dịch vụ</li>');
      $t.find('.ticket__sum b').text(Gia.tien(Gia.tong()));
    }
    function bien() {
      // 47A12345 thành 47A-123.45
      var v = $('#b-bien').val().toUpperCase().replace(/[^A-Z0-9]/g, '');
      var m = /^(\d{2}[A-Z]{1,2})(\d{3})(\d{2})$/.exec(v) || /^(\d{2}[A-Z]{1,2})(\d{1,4})$/.exec(v);
      $t.find('.ticket__plate').text(!v ? '47A-000.00' : m ? m[1] + '-' + m[2] + (m[3] ? '.' + m[3] : '') : v).toggleClass('is-empty', !v);
    }
    $days.on('click', 'button', function () {
      ngay = Lich.doc($(this).data('ngay'));
      $days.find('button').attr('aria-pressed', 'false'); $(this).attr('aria-pressed', 'true');
      ve();
    });
    $slots.on('click', 'button', function () { gio = +$(this).data('t'); $form.find('.f-msg').text(''); ve(); });
    $('#b-bien').on('input', bien);
    $(document).on('gio:doi', ve);
    veNgay(); bien(); ve();

    $form.on('submit', function (e) {
      e.preventDefault();
      var $msg = $form.find('.f-msg');
      if (gio === null) {
        $msg.addClass('is-error').text(Gia.chon().length ? 'Bạn chưa chọn giờ tới.' : 'Bạn chưa chọn dịch vụ.');
        (Gia.chon().length ? $slots : $form.find('.js-chips'))[0].scrollIntoView({ block: 'center' });
        return;
      }
      if (!checkForm($form)) return;
      // Bản demo: chưa gửi đi đâu. Khi chạy thật, gửi dữ liệu lên máy chủ ở đây rồi mới hiện màn xong
      if (!$('#b-bien').val()) $t.find('.ticket__plate').remove();
      $('.s-done__ticket').append($t);
      $('.s-top, .s-book').prop('hidden', true);
      $('.s-done').prop('hidden', false).find('h1').trigger('focus');
      window.scrollTo(0, 0);
    });
  });
})(jQuery);
