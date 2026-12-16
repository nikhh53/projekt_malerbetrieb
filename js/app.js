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
    var pr = $('.fp[aria-pressed="true"]'), fl = $('#flabn'); if (pr && fl) fl.textContent = pr.dataset.name + ' ' + pr.dataset.code;
  }
  $$('[data-color]').forEach(function (b) {
    b.style.background = b.dataset.color;
    b.addEventListener('click', function () { setColor(b.dataset.color, b.dataset.name); var t = $('#fantext'); if (t && b.dataset.text) t.textContent = b.dataset.text; });
  });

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

  /* Pinsel als Mauszeiger: kein Nachlaufen, die Spitze sitzt genau auf dem Zeiger */
  if (fine && !reduce) {
    document.body.insertAdjacentHTML('beforeend',
      '<svg id="brush" viewBox="0 0 60 116" aria-hidden="true">' +
      '<defs><linearGradient id="wd" x1="0" x2="1"><stop offset="0" stop-color="#7c4f27"/><stop offset=".45" stop-color="#b98350"/><stop offset="1" stop-color="#6e4421"/></linearGradient>' +
      '<linearGradient id="mt" x1="0" x2="1"><stop offset="0" stop-color="#8d9096"/><stop offset=".4" stop-color="#e9ebee"/><stop offset="1" stop-color="#7b7e84"/></linearGradient></defs>' +
      '<path d="M25 5 Q30 -1 35 5 L38 54 L22 54 Z" fill="url(#wd)"/>' +
      '<path d="M21 52 H39 L41 74 H19 Z" fill="url(#mt)"/><path d="M20.2 59 H39.8 M19.6 65 H40.4" stroke="#5f6268" stroke-width="1.4" opacity=".7"/>' +
      '<path id="bris" d="M19 74 H41 Q45 98 35 113 Q30 117 25 113 Q15 98 19 74 Z" fill="' + cur + '"/>' +
      '<path d="M24 78 Q22 96 27 112 M30 78 V114 M36 78 Q38 96 33 112" stroke="#000" stroke-opacity=".22" stroke-width="1" fill="none"/></svg>');
    bris = $('#bris');
    var br = $('#brush'), down = false;
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      br.style.opacity = 1;
      br.style.transform = 'translate(' + (e.clientX - 13) + 'px,' + (e.clientY - 49) + 'px) rotate(' + (down ? 128 : 135) + 'deg)';
    }, { passive: true });
    document.addEventListener('mouseleave', function () { br.style.opacity = 0; });
    addEventListener('pointerdown', function () { down = true; }); addEventListener('pointerup', function () { down = false; });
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


  /* Hintergrund: gut gezeichnete Farbspritzer, die beim Scrollen aufklatschen */
  function rng(seed) { var x = seed % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function splatSvg(seed) {
    var r = rng(seed), P = Math.PI * 2, n = 15, pts = [], i;
    for (i = 0; i < n; i++) { var a = i / n * P, rad = 40 + r() * 14 + (i % 3 === 0 ? 7 : 0); pts.push([Math.cos(a) * rad, Math.sin(a) * rad]); }
    function blob(sc, ox, oy) {
      var p = pts.map(function (q) { return [q[0] * sc + ox, q[1] * sc + oy]; }), dd = 'M' + ((p[0][0] + p[n - 1][0]) / 2).toFixed(1) + ' ' + ((p[0][1] + p[n - 1][1]) / 2).toFixed(1);
      for (var k = 0; k < n; k++) { var q = p[k], nx = p[(k + 1) % n]; dd += 'Q' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' ' + ((q[0] + nx[0]) / 2).toFixed(1) + ' ' + ((q[1] + nx[1]) / 2).toFixed(1); }
      return dd + 'Z';
    }
    var spikes = '', drops = '', m = 10 + Math.floor(r() * 4), j2;
    for (j2 = 0; j2 < m; j2++) {
      var ang = j2 / m * P + r() * .35, ca = Math.cos(ang), sa = Math.sin(ang), len = 62 + r() * 38, w = 3 + r() * 5, b0 = 36;
      spikes += 'M' + (ca * b0 - sa * w).toFixed(1) + ' ' + (sa * b0 + ca * w).toFixed(1) + 'Q' + (ca * (b0 + len * .6) + sa * w * .3).toFixed(1) + ' ' + (sa * (b0 + len * .6) - ca * w * .3).toFixed(1) + ' ' + (ca * (b0 + len)).toFixed(1) + ' ' + (sa * (b0 + len)).toFixed(1) +
        'Q' + (ca * (b0 + len * .6) - sa * w * .3).toFixed(1) + ' ' + (sa * (b0 + len * .6) + ca * w * .3).toFixed(1) + ' ' + (ca * b0 + sa * w).toFixed(1) + ' ' + (sa * b0 - ca * w).toFixed(1) + 'Z';
      if (r() > .25) { var dist = b0 + len + 8 + r() * 26, rr = 2 + r() * 5.5; drops += '<circle cx="' + (ca * dist).toFixed(1) + '" cy="' + (sa * dist).toFixed(1) + '" r="' + rr.toFixed(1) + '"/>'; if (r() > .6) drops += '<circle cx="' + (ca * (dist + 16 + r() * 14)).toFixed(1) + '" cy="' + (sa * (dist + 16 + r() * 14)).toFixed(1) + '" r="' + (1.2 + r() * 2.2).toFixed(1) + '"/>'; }
    }
    var dr = '', dn = 2 + Math.floor(r() * 2), k2;
    for (k2 = 0; k2 < dn; k2++) {
      var x = -22 + k2 * 24 + r() * 12, hw = 3 + r() * 3.5, L = 34 + r() * 70, y0 = 30;
      dr += '<path class="dr" d="M' + (x - hw) + ' ' + y0 + 'H' + (x + hw) + 'V' + (y0 + L) + 'A' + hw + ' ' + hw + ' 0 0 1 ' + (x - hw) + ' ' + (y0 + L) + 'Z"/>';
    }
    return '<svg viewBox="-110 -110 220 250" aria-hidden="true"><g fill="currentColor">' + dr +
      '<path class="fx s1" d="' + blob(1, 0, 0) + '"/><path class="fx s2" d="' + spikes + '"/><g class="fx s3">' + drops + '</g></g>' +
      '<path class="fx s3" fill="#fff" fill-opacity=".16" d="' + blob(.5, -9, -10) + '"/></svg>';
  }
  var fxBox = document.createElement('div'); fxBox.className = 'bgfx'; fxBox.setAttribute('aria-hidden', 'true'); document.body.insertBefore(fxBox, document.body.firstChild);
  var splats = [], sio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); sio.unobserve(e.target); } }); }, { threshold: .25 });
  function buildSplats() {
    fxBox.innerHTML = ''; splats = [];
    var seed = 11, side = 0;
    $$('main > section').forEach(function (sec) {
      if (sec.classList.contains('dark') || sec.classList.contains('paint') || sec.classList.contains('wallpaint')) return;
      var rc = sec.getBoundingClientRect(), top = rc.top + scrollY, hgt = rc.height, cnt = hgt > 900 ? 2 : 1;
      for (var k = 0; k < cnt; k++) {
        var size = Math.max(190, Math.min(430, innerWidth * (innerWidth < 700 ? .5 : .27))), el = document.createElement('div');
        el.className = 'bs'; el.innerHTML = splatSvg(seed += 7);
        var y = top + hgt * (cnt === 1 ? .12 : .08 + k * .5) + (seed % 40);
        el.style.cssText = 'width:' + size + 'px;top:' + y + 'px;' + (side++ % 2 ? 'right:' + (-size * .42) + 'px' : 'left:' + (-size * .42) + 'px');
        fxBox.appendChild(el); sio.observe(el); splats.push({ el: el, y: y, h: size * 1.1 });
      }
    });
    place();
  }
  var ticking = false;
  function place() {
    ticking = false;
    var mid = scrollY + innerHeight / 2;
    splats.forEach(function (s) { s.el.style.transform = 'translate3d(0,' + ((mid - (s.y + s.h / 2)) * -.07).toFixed(1) + 'px,0)'; });
    wallUpdate();
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(place); } }, { passive: true });
  /* Wand wird beim Scrollen Bahn für Bahn angemalt */
  var wp = $('.wallpaint'), bands = wp ? $$('.pwall i', wp) : [];
  function wallUpdate() {
    if (!wp) return;
    var rc = wp.getBoundingClientRect(), vh = innerHeight, t = Math.max(0, Math.min(1, (vh * .92 - rc.top) / (vh * .92 - (vh / 2 - rc.height / 2))));
    bands.forEach(function (b, i) { var bt = Math.max(0, Math.min(1, t * 1.7 - i * .12)), e = 1 - Math.pow(1 - bt, 3), pos = (100 - e * 100) + '% 0'; b.style.webkitMaskPosition = pos; b.style.maskPosition = pos; });
    wp.classList.toggle('done', t > .72);
  }
  buildSplats(); var bt2; addEventListener('resize', function () { clearTimeout(bt2); bt2 = setTimeout(buildSplats, 300); });
  addEventListener('load', buildSplats);


  /* Akzentfarbe als dauerhafter Hintergrund, Zollstock links, Farbroller rechts */
  document.body.insertAdjacentHTML('afterbegin', '<div class="bgwash" aria-hidden="true"><i></i><i></i></div><div class="rail-l" aria-hidden="true"></div>' +
    '<div class="rail-r" aria-hidden="true"><div class="fill"></div><svg viewBox="0 0 54 50"><rect class="rc" x="4" y="4" width="34" height="15" rx="7"/><rect x="4" y="4" width="34" height="15" rx="7" fill="url(#rg)"/>' +
    '<defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>' +
    '<path d="M38 11.5H46V32" stroke="#8d9096" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="42.5" y="31" width="7" height="17" rx="3" fill="#b98350"/></svg></div>');
  var rFill = $('.rail-r .fill'), rSvg = $('.rail-r svg'), rBox = $('.rail-r');
  function rail() {
    var h = root.scrollHeight - innerHeight, p = h > 0 ? scrollY / h : 0, H = rBox.clientHeight, y = Math.max(0, p * (H - 40));
    rFill.style.height = y + 'px'; rSvg.style.transform = 'translateY(' + y + 'px)';
  }
  addEventListener('scroll', rail, { passive: true }); addEventListener('resize', rail); rail();

  /* Weiches Scrollen mit Trägheit (nur Maus/Trackpad, nicht bei reduzierter Bewegung) */
  if (!reduce && fine) (function () {
    var target = scrollY, cur2 = scrollY, raf = 0, ours = false;
    function max() { return root.scrollHeight - innerHeight; }
    function loop() {
      cur2 += (target - cur2) * .085;
      if (Math.abs(target - cur2) < .4) { cur2 = target; raf = 0; }
      ours = true; scrollTo(0, cur2);
      if (raf !== 0 || cur2 !== target) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;
      var t = e.target, sc = t.closest && t.closest('textarea,select,input[type=range]'); if (sc) return;
      e.preventDefault();
      target = Math.max(0, Math.min(max(), target + e.deltaY * (e.deltaMode === 1 ? 34 : 1)));
      kick();
    }, { passive: false });
    addEventListener('scroll', function () { if (ours) { ours = false; return; } if (!raf) { target = cur2 = scrollY; } }, { passive: true });
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) { var el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); target = Math.max(0, Math.min(max(), el.getBoundingClientRect().top + scrollY - 90)); kick(); });
    });
  })();

  /* Kontaktformular: keine Übertragung, nur Bestätigung (Testprojekt) */
  var f = $('#form');
  if (f) f.addEventListener('submit', function (e) { e.preventDefault(); var o = $('#ok'); o.textContent = 'Danke, ' + ($('#name').value || 'wir') + '. Dies ist ein Testprojekt: Es wurde nichts gesendet, aber so würde sich der Betrieb melden.'; o.classList.add('show'); f.reset(); });
})();
