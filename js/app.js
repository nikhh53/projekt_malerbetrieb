(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;
  var root = document.documentElement;
  var cur = '#c4472b';
  try { cur = sessionStorage.getItem('paint') || cur; } catch (e) {}

  /* Farbe wählen: gilt auf der ganzen Seite und bleibt beim Seitenwechsel */
  var bris;
  function setColor(c, name) {
    cur = c; root.style.setProperty('--paint', c);
    var n = parseInt(c.slice(1), 16), L = 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255);
    root.style.setProperty('--on', L > 150 ? '#1b1713' : '#ffffff');
    if (bris) bris.setAttribute('fill', c);
    try { sessionStorage.setItem('paint', c); } catch (e) {}
    $$('[data-color]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.color === c)); });
    var fn = $('#fanname'); if (fn && name) fn.textContent = name;
  }
  $$('[data-color]').forEach(function (b) {
    b.style.background = b.dataset.color;
    b.addEventListener('click', function () { setColor(b.dataset.color, b.dataset.name); var t = $('#fantext'); if (t && b.dataset.text) t.textContent = b.dataset.text; });
  });

  /* Buttons bekommen eine Farbrolle */
  $$('.btn').forEach(function (b) { b.insertAdjacentHTML('beforeend', '<i class="roll" aria-hidden="true"></i>'); });

  /* Menü am Handy */
  var mb = $('.menu'), nv = $('header nav');
  if (mb) mb.addEventListener('click', function () { var o = nv.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });

  /* Lesefortschritt als Farbstreifen */
  var pg = $('#prog');
  function onScroll() { var h = root.scrollHeight - innerHeight; pg.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Einblenden und Zählen */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in');
      if (e.target.dataset.count) count(e.target);
    });
  }, { threshold: .15 });
  $$('.rv,[data-count],.drip,.mk').forEach(function (el) { io.observe(el); });
  function count(el) {
    var to = +el.dataset.count, t0 = performance.now(), d = reduce ? 1 : 1600, suf = el.dataset.suffix || '';
    (function f(t) { var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e).toLocaleString('de-DE') + suf; if (k < 1) requestAnimationFrame(f); })(t0);
  }

  /* Pinsel-Cursor: ein Klick lässt einen Tropfen fallen */
  var px = innerWidth / 2, py = innerHeight / 2;
  if (fine && !reduce) {
    document.body.insertAdjacentHTML('beforeend',
      '<canvas id="drops" aria-hidden="true"></canvas>' +
      '<svg id="brush" viewBox="0 0 60 116" aria-hidden="true">' +
      '<defs><linearGradient id="wd" x1="0" x2="1"><stop offset="0" stop-color="#7c4f27"/><stop offset=".45" stop-color="#b98350"/><stop offset="1" stop-color="#6e4421"/></linearGradient>' +
      '<linearGradient id="mt" x1="0" x2="1"><stop offset="0" stop-color="#8d9096"/><stop offset=".4" stop-color="#e9ebee"/><stop offset="1" stop-color="#7b7e84"/></linearGradient></defs>' +
      '<path d="M25 5 Q30 -1 35 5 L38 54 L22 54 Z" fill="url(#wd)"/>' +
      '<ellipse cx="30" cy="10" rx="2.2" ry="2.8" fill="#2b1a0b" opacity=".6"/>' +
      '<path d="M21 52 H39 L41 74 H19 Z" fill="url(#mt)"/><path d="M20.2 59 H39.8 M19.6 65 H40.4" stroke="#5f6268" stroke-width="1.4" opacity=".7"/>' +
      '<path id="bris" d="M19 74 H41 Q45 98 35 113 Q30 117 25 113 Q15 98 19 74 Z" fill="' + cur + '"/>' +
      '<path d="M24 78 Q22 96 27 112 M30 78 V114 M36 78 Q38 96 33 112" stroke="#000" stroke-opacity=".22" stroke-width="1" fill="none"/>' +
      '<path d="M22 79 Q21 92 24 103" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/></svg>');
    bris = $('#bris');
    var dc = $('#drops'), dx = dc.getContext('2d'), br = $('#brush'), bx = px, by = py, down = false, drops = [];
    var fit = function () { dc.width = innerWidth; dc.height = innerHeight; }; fit(); addEventListener('resize', fit);
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; px = e.clientX; py = e.clientY; br.style.opacity = 1; });
    document.addEventListener('mouseleave', function () { br.style.opacity = 0; });
    addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return; down = true;
      drops.push({ x: e.clientX, y0: e.clientY, y: e.clientY, vy: 0, r: 3.5 + Math.random() * 2.5, t: 0, fall: 140 + Math.random() * 220, c: cur, splat: -1, bits: null });
    });
    addEventListener('pointerup', function () { down = false; });
    var last = performance.now();
    (function loop(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var k = 1 - Math.pow(.0005, dt); bx += (px - bx) * k; by += (py - by) * k;
      br.style.transform = 'translate(' + (bx - 13) + 'px,' + (by - 49) + 'px) rotate(' + (down ? 18 : 26) + 'deg)';
      $$('.splat').forEach(function (el) { var d = +el.dataset.depth || 20; el.style.transform = 'translate(' + ((px / innerWidth - .5) * d) + 'px,' + ((py / innerHeight - .5) * d) + 'px)'; });
      dx.clearRect(0, 0, dc.width, dc.height);
      drops = drops.filter(function (d) {
        d.t += dt; var c = d.c;
        dx.fillStyle = c; dx.strokeStyle = c; dx.lineCap = 'round';
        if (d.splat < 0) {
          if (d.t < .22) { dx.globalAlpha = 1; dx.beginPath(); dx.arc(d.x, d.y0 + d.r * .6, d.r * d.t / .22, 0, 7); dx.fill(); return true; }
          d.vy += 2100 * dt; d.y += d.vy * dt;
          var len = d.y - d.y0;
          dx.globalAlpha = 1; dx.lineWidth = d.r * .55; dx.beginPath(); dx.moveTo(d.x, d.y0); dx.lineTo(d.x, d.y); dx.stroke();
          dx.beginPath(); dx.ellipse(d.x, d.y, d.r, d.r * (1.15 + Math.min(.5, d.vy / 2500)), 0, 0, 7); dx.fill();
          dx.fillStyle = '#fff'; dx.globalAlpha = .45; dx.beginPath(); dx.arc(d.x - d.r * .3, d.y - d.r * .3, d.r * .25, 0, 7); dx.fill(); dx.globalAlpha = 1;
          if (len > d.fall || d.y > innerHeight - 8) { d.splat = 0; d.bits = []; for (var i = 0; i < 5; i++) d.bits.push({ vx: (Math.random() - .5) * 360, vy: -120 - Math.random() * 200, x: d.x, y: d.y, r: 1.5 + Math.random() * 2.5 }); }
          return true;
        }
        d.splat += dt; dx.globalAlpha = Math.max(0, 1 - d.splat / 1.8);
        dx.lineWidth = d.r * .55; dx.beginPath(); dx.moveTo(d.x, d.y0); dx.lineTo(d.x, d.y); dx.stroke();
        var k = Math.min(1, d.splat / .12); dx.beginPath(); dx.ellipse(d.x, d.y, d.r * (1 + 1.5 * k), d.r * (1.2 - .75 * k), 0, 0, 7); dx.fill();
        d.bits.forEach(function (b) { b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; dx.beginPath(); dx.arc(b.x, b.y, b.r, 0, 7); dx.fill(); });
        dx.globalAlpha = 1; return d.splat < 1.8;
      });
      requestAnimationFrame(loop);
    })(last);
  }
  /* Farbtropfen-Kanten zwischen den Abschnitten */
  function rnd(seed) { var x = seed; return function () { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
  function drips() {
    $$('.drip').forEach(function (el, n) {
      var w = el.clientWidth || innerWidth, r = rnd(31 + n * 17), step = Math.max(26, w / 26), seg = '';
      for (var cx = 14 + r() * 20; cx < w - 10; cx += step * (.55 + r() * 1.1)) {
        var hw = 3 + r() * 6, L = 14 + r() * (r() > .72 ? 62 : 34);
        seg += 'M' + (cx - hw - 7) + ' 6Q' + (cx - hw) + ' 9 ' + (cx - hw) + ' 20V' + L + 'A' + hw + ' ' + hw + ' 0 0 0 ' + (cx + hw) + ' ' + L + 'V20Q' + (cx + hw) + ' 9 ' + (cx + hw + 7) + ' 6Z';
      }
      el.innerHTML = '<svg viewBox="0 0 ' + w + ' 80" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 0H' + w + 'V9H0Z' + seg + '"/></svg>';
    });
  }
  drips(); var dt2; addEventListener('resize', function () { clearTimeout(dt2); dt2 = setTimeout(drips, 250); });
  setColor(cur);

  /* Wand zum Selbststreichen (Startseite) */
  var wall = $('#wall');
  if (wall) (function () {
    var pl = $('#plaster'), pc = $('#paint'), px = pc.getContext('2d'), W, H, N = 36, hit, cells;
    function say(t) { $('#msg').textContent = t; }
    function upd() { var p = Math.round(cells / (N * N) * 100); $('#pct').textContent = p + ' % gestrichen'; $('#pbar').style.width = p + '%'; if (p >= 96) say('Fertig. So zügig arbeiten wir auch beim Kunden.'); }
    function size() {
      var r = wall.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
      [pl, pc].forEach(function (c) { c.width = W * d; c.height = H * d; }); px.setTransform(d, 0, 0, d, 0, 0);
      var g = pl.getContext('2d'), im = g.createImageData(pl.width, pl.height), dd = im.data;
      for (var i = 0; i < dd.length; i += 4) { var n = 228 + Math.random() * 26 - 13; dd[i] = n; dd[i + 1] = n - 6; dd[i + 2] = n - 18; dd[i + 3] = 255; }
      g.putImageData(im, 0, 0); reset(true);
    }
    function reset(q) { px.clearRect(0, 0, W, H); hit = new Uint8Array(N * N); cells = 0; upd(); if (!q) say(''); $('#hint').style.opacity = 1; }
    function mark(x, y, r) {
      var a = Math.max(0, Math.floor((x - r) / W * N)), b = Math.min(N - 1, Math.floor((x + r) / W * N)), c = Math.max(0, Math.floor((y - r) / H * N)), d = Math.min(N - 1, Math.floor((y + r) / H * N));
      for (var i = a; i <= b; i++) for (var j = c; j <= d; j++) if (!hit[j * N + i]) { hit[j * N + i] = 1; cells++; } upd();
    }
    function stroke(x0, y0, x1, y1) {
      var r = Math.max(W, H) * .05, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      px.strokeStyle = cur; px.lineCap = 'round'; px.globalAlpha = .7; px.lineWidth = r * .3;
      for (var k = -3; k <= 3; k++) { var o = k * r * .22 + (Math.random() - .5) * 2; px.beginPath(); px.moveTo(x0 + nx * o, y0 + ny * o); px.lineTo(x1 + nx * o, y1 + ny * o); px.stroke(); }
      px.globalAlpha = 1; mark(x1, y1, r);
    }
    var down = false, lx, ly;
    function pos(e) { var r = wall.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    pc.addEventListener('pointerdown', function (e) { down = true; pc.setPointerCapture(e.pointerId); var p = pos(e); lx = p[0]; ly = p[1]; stroke(lx, ly, lx + .1, ly + .1); $('#hint').style.opacity = 0; });
    pc.addEventListener('pointermove', function (e) { if (!down) return; var p = pos(e); stroke(lx, ly, p[0], p[1]); lx = p[0]; ly = p[1]; });
    ['pointerup', 'pointercancel'].forEach(function (n) { pc.addEventListener(n, function () { down = false; }); });
    var rolling = false;
    $('#roll').addEventListener('click', function () {
      if (rolling) return; $('#hint').style.opacity = 0;
      function done() { px.globalAlpha = 1; px.fillStyle = cur; px.fillRect(0, 0, W, H); hit.fill(1); cells = N * N; upd(); rolling = false; }
      if (reduce) { done(); return; } rolling = true;
      var y = 0, rh = H * .12, t0 = performance.now(), dur = 1600;
      (function f(t) {
        var k = Math.min(1, (t - t0) / dur), ny = k * (H + rh);
        px.globalAlpha = .92; px.fillStyle = cur; px.fillRect(0, y - 2, W, ny - y + rh * .6); px.globalAlpha = 1;
        for (var i = 0; i < 6; i++) { px.fillStyle = 'rgba(0,0,0,.05)'; px.fillRect(Math.random() * W, y, 2 + Math.random() * 6, ny - y + rh * .6); }
        cells = Math.max(cells, Math.round(k * N * N)); upd(); y = ny;
        if (k < 1) requestAnimationFrame(f); else done();
      })(t0);
    });
    $('#reset').addEventListener('click', function () { reset(); });
    size(); var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 250); });
  })();

  /* Vorher/Nachher-Regler: Zimmer entstehen aus data-before / data-after */
  $$('.cmp').forEach(function (c) {
    function room(cls, col, dirty) { return '<div class="room ' + cls + '" style="--c:' + col + '"><div class="wl"></div>' + (dirty ? '<div class="dirt"></div>' : '') + '<div class="fl"></div><div class="wn"></div><div class="sh"></div><div class="sf"></div></div>'; }
    c.innerHTML = room('before', c.dataset.before, true) + room('after', c.dataset.after) +
      '<i class="tape"></i><span class="lab l">Vorher</span><span class="lab r">Nachher</span><div class="grip"></div>' +
      '<input type="range" min="0" max="100" value="50" aria-label="Vorher-Nachher-Regler: ' + (c.dataset.label || '') + '">';
    var inp = $('input', c);
    inp.addEventListener('input', function () { c.style.setProperty('--p', inp.value + '%'); });
  });

  /* Farbmengen-Rechner */
  var area = $('#area');
  if (area) {
    var coats = $('#coats');
    var calc = function () {
      var m2 = +area.value, h = +$('#height').value, wallArea = Math.round(Math.sqrt(m2) * 4 * h * 0.9);
      var liters = Math.max(1, Math.ceil(wallArea * (+coats.value) / 7 * 10) / 10);
      $('#areaOut').textContent = m2 + ' m² Grundfläche';
      $('#wallOut').textContent = '≈ ' + wallArea + ' m² Wandfläche';
      $('#litOut').textContent = liters.toLocaleString('de-DE', { minimumFractionDigits: 1 }) + ' l';
    };
    ['input', 'change'].forEach(function (n) { $('#calc').addEventListener(n, calc); }); calc();
  }

  /* Kontaktformular: keine Übertragung, nur Bestätigung (Testprojekt) */
  var f = $('#form');
  if (f) f.addEventListener('submit', function (e) { e.preventDefault(); var o = $('#ok'); o.textContent = 'Danke, ' + ($('#name').value || 'wir') + '. Dies ist ein Testprojekt: Es wurde nichts gesendet, aber so würde sich der Betrieb melden.'; o.classList.add('show'); f.reset(); });
})();
