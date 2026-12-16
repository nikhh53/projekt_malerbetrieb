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
    var uid = 0;
    function room(cls, col, dirty) {
      var u = 'r' + (uid++), s = '';
      function a(x) { s += x; }
      a('<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        '<filter id="' + u + 'n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .5 0"/></filter>' +
        '<filter id="' + u + 'p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .08  0 0 0 1.6 -.55"/></filter>' +
        '<filter id="' + u + 'b"><feGaussianBlur stdDeviation="14"/></filter><filter id="' + u + 'b2"><feGaussianBlur stdDeviation="5"/></filter><filter id="' + u + 'b3"><feGaussianBlur stdDeviation="2"/></filter>' +
        '<linearGradient id="' + u + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0e6"/><stop offset="1" stop-color="#dcecf6"/></linearGradient>' +
        '<radialGradient id="' + u + 'lt" cx=".62" cy=".42" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>' +
        '<linearGradient id="' + u + 'fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9784a"/><stop offset="1" stop-color="#c79563"/></linearGradient>' +
        '<linearGradient id="' + u + 'sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34436a"/><stop offset="1" stop-color="#1c2540"/></linearGradient>' +
        '<clipPath id="' + u + 'fc"><polygon points="0,600 210,400 650,400 800,600"/></clipPath><clipPath id="' + u + 'bw"><rect x="210" y="110" width="440" height="290"/></clipPath>' +
        '</defs>');
      /* Wände, Decke, Boden */
      a('<polygon points="0,0 800,0 650,110 210,110" fill="#f4f1ea"/>');
      a('<rect x="210" y="110" width="440" height="290" fill="' + col + '"/>');
      a('<polygon points="0,0 210,110 210,400 0,600" fill="' + col + '"/><polygon points="0,0 210,110 210,400 0,600" fill="#000" opacity=".16"/>');
      a('<polygon points="800,0 650,110 650,400 800,600" fill="' + col + '"/><polygon points="800,0 650,110 650,400 800,600" fill="#000" opacity=".28"/>');
      a('<polygon points="0,600 210,400 650,400 800,600" fill="url(#' + u + 'fl)"/>');
      /* Dielen in Perspektive */
      a('<g clip-path="url(#' + u + 'fc)">');
      for (var i = -6; i <= 14; i++) {
        var x1 = 210 + i * 32, x0 = 400 + (x1 - 430) * 2.6 - (i > 4 ? 0 : 0);
        a('<line x1="' + x1 + '" y1="400" x2="' + (430 + (x1 - 430) * 3.2) + '" y2="600" stroke="#6b4526" stroke-opacity=".38" stroke-width="1.3"/>');
      }
      [418, 440, 470, 510, 560].forEach(function (y) { a('<line x1="' + (210 - (y - 400) * 1.05) + '" y1="' + y + '" x2="' + (650 + (y - 400) * 0.75) + '" y2="' + y + '" stroke="#6b4526" stroke-opacity=".22"/>'); });
      a('</g>');
      /* Sockelleisten */
      a('<rect x="210" y="384" width="440" height="16" fill="#f7f5ef"/><rect x="210" y="399" width="440" height="3" fill="#000" opacity=".25"/>');
      a('<polygon points="0,570 210,384 210,400 0,600" fill="#e9e6df"/><polygon points="800,570 650,384 650,400 800,600" fill="#d6d3cc"/>');
      if (dirty) {
        a('<g clip-path="url(#' + u + 'bw)">' +
          '<ellipse cx="640" cy="120" rx="90" ry="60" fill="#5a4220" opacity=".5" filter="url(#' + u + 'b)"/>' +
          '<ellipse cx="300" cy="360" rx="120" ry="36" fill="#6d5a3a" opacity=".35" filter="url(#' + u + 'b)"/>' +
          '<path d="M520 118 q10 40 4 78 M520 118 q22 18 30 52" stroke="#6b5434" stroke-width="22" opacity=".18" fill="none" filter="url(#' + u + 'b2)"/>' +
          '<rect x="210" y="110" width="440" height="290" filter="url(#' + u + 'p)" opacity=".8"/>' +
          '<path d="M300 112 l10 30 -8 22 14 26 -6 30" stroke="#3a2c1a" stroke-width="1.6" fill="none" opacity=".7"/>' +
          '<path d="M600 350 l-14 -28 12 -20 -8 -26" stroke="#3a2c1a" stroke-width="1.4" fill="none" opacity=".6"/>' +
          '<path d="M232 128 q18 -8 30 6 q-6 18 -22 12 z" fill="#f0e8d2" opacity=".85" stroke="#000" stroke-opacity=".25"/>' +
          '<path d="M575 292 q20 -10 32 8 q-4 20 -26 10 z" fill="#efe5cd" opacity=".8" stroke="#000" stroke-opacity=".25"/>' +
          '<path d="M300 300 h38 M420 150 h26" stroke="#000" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/></g>');
        a('<polygon points="0,0 800,0 650,110 210,110" fill="#c9bea4" opacity=".35"/><ellipse cx="640" cy="112" rx="70" ry="14" fill="#2b2418" opacity=".45" filter="url(#' + u + 'b2)"/>');
        a('<rect width="800" height="600" fill="#9c8a5c" opacity=".12"/>');
      }
      /* Fenster */
      a('<rect x="468" y="158" width="150" height="170" fill="#fff"/><rect x="480" y="170" width="126" height="146" fill="url(#' + u + 'sky)"/>' +
        '<ellipse cx="520" cy="205" rx="30" ry="11" fill="#fff" opacity=".85" filter="url(#' + u + 'b3)"/><ellipse cx="575" cy="232" rx="22" ry="8" fill="#fff" opacity=".7" filter="url(#' + u + 'b3)"/>' +
        '<rect x="541" y="170" width="6" height="146" fill="#fff"/><rect x="480" y="239" width="126" height="6" fill="#fff"/>' +
        '<rect x="458" y="328" width="170" height="10" fill="#fbfaf6"/><rect x="458" y="337" width="170" height="4" fill="#000" opacity=".22"/>' +
        '<rect x="468" y="158" width="150" height="170" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/>');
      /* Lichtfleck auf dem Boden */
      a('<polygon points="470,402 606,402 700,560 520,560" fill="#fff" opacity=".2" filter="url(#' + u + 'b2)"/>');
      /* Regal */
      a('<rect x="250" y="190" width="150" height="9" fill="#7a5a3a"/><rect x="250" y="199" width="150" height="5" fill="#000" opacity=".25" filter="url(#' + u + 'b3)"/>' +
        '<rect x="268" y="150" width="14" height="40" fill="#c9553a"/><rect x="284" y="156" width="12" height="34" fill="#e8c66a"/><rect x="298" y="146" width="16" height="44" fill="#4d6d5a"/>' +
        '<ellipse cx="370" cy="178" rx="14" ry="12" fill="#e9e2d3"/><rect x="360" y="160" width="20" height="6" fill="#e9e2d3"/><path d="M370 160 q-10 -26 -22 -30 M370 160 q8 -28 22 -32" stroke="#3f6b45" stroke-width="3" fill="none"/>');
      /* Bild */
      a('<rect x="262" y="236" width="0" height="0"/>');
      /* Sofa */
      a('<ellipse cx="342" cy="402" rx="140" ry="12" fill="#000" opacity=".4" filter="url(#' + u + 'b2)"/>' +
        '<rect x="226" y="296" width="232" height="92" rx="18" fill="url(#' + u + 'sf)"/>' +
        '<rect x="214" y="330" width="40" height="70" rx="14" fill="#2a3556"/><rect x="430" y="330" width="40" height="70" rx="14" fill="#2a3556"/>' +
        '<rect x="248" y="336" width="90" height="58" rx="10" fill="#3a4a74"/><rect x="342" y="336" width="90" height="58" rx="10" fill="#3a4a74"/>' +
        '<rect x="262" y="306" width="46" height="40" rx="8" fill="#e8c66a" transform="rotate(-8 285 326)"/><rect x="378" y="310" width="44" height="38" rx="8" fill="#c9553a" transform="rotate(7 400 329)"/>' +
        '<rect x="232" y="394" width="8" height="12" fill="#1a1a1a"/><rect x="444" y="394" width="8" height="12" fill="#1a1a1a"/>');
      /* Teppich */
      a('<polygon points="260,440 590,440 640,540 205,540" fill="#e8dfcc" opacity=".92"/><polygon points="260,440 590,440 640,540 205,540" fill="none" stroke="#b9a98a" stroke-width="3"/>');
      /* Stehlampe */
      a('<ellipse cx="690" cy="470" rx="26" ry="6" fill="#000" opacity=".3" filter="url(#' + u + 'b3)"/><rect x="687" y="250" width="4" height="220" fill="#222"/><path d="M668 262 L710 262 L702 226 L676 226 Z" fill="#f1e6c8"/>');
      /* Wandtextur und Licht */
      a('<rect x="0" y="0" width="800" height="400" filter="url(#' + u + 'n)" opacity=".5" style="mix-blend-mode:multiply" clip-path="url(#' + u + 'bw)"/>');
      if (!dirty) {
        a('<rect x="210" y="110" width="440" height="290" fill="#fff" opacity=".05"/>');
      }
      a('<rect width="800" height="600" fill="url(#' + u + 'lt)" style="mix-blend-mode:soft-light"/><rect width="800" height="600" fill="url(#' + u + 'lt)" opacity=".35"/>');
      a('</svg>');
      return '<div class="room ' + cls + '">' + s + '</div>';
    }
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
