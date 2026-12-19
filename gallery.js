/* Open Teradata Viewer - galleria screenshot (solo mobile, caricata da mobile.js).
   Tocca un'immagine: vola a schermo intero. Swipe = cambia, pizzico/doppio tocco = zoom,
   trascina in giù = chiudi (anche il tasto Indietro di Android chiude). */
(function () {
  var d = document, mq = matchMedia('(max-width: 860px)'), still = matchMedia('(prefers-reduced-motion: reduce)').matches,
      EASE = 'cubic-bezier(.22,1,.36,1)', thumbs = [].slice.call(d.querySelectorAll('.accordian li img')),
      caps = [].slice.call(d.querySelectorAll('.image_title a')).map(function (a) { return a.textContent.trim(); });
  if (!thumbs.length) return;
  var g, track, num, cap, W, H, tm, idx = 0, isOn = false, slides = [], dots = [],
      s = 1, px = 0, py = 0, P = {}, mode = '', sx, sy, lx, ly, lt, v, dragX, pin = {}, tap = { t: 0, x: 0, y: 0 };
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  function el(t, c) { var e = d.createElement(t); e.className = c; return e; }

  function apply(im) {
    (im || slides[idx]).style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) scale(' + s + ')';
    g.classList.toggle('zoomed', s > 1.02);
  }
  function reset() { s = 1; px = py = 0; }
  function lim() {
    var im = slides[idx], mx = Math.max(0, (im.offsetWidth * s - W) / 2), my = Math.max(0, (im.offsetHeight * s - H) / 2);
    px = clamp(px, -mx, mx); py = clamp(py, -my, my);
  }
  function thumbT(i) {
    var r = thumbs[i].getBoundingClientRect(), k = r.width / (slides[i].offsetWidth || r.width);
    return 'translate3d(' + (r.left + r.width / 2 - W / 2) + 'px,' + (r.top + r.height / 2 - H / 2) + 'px,0) scale(' + k + ')';
  }
  function show(i, anim) {
    slides[idx].style.transform = ''; reset(); idx = i;
    track.classList.toggle('snap', !!anim); track.style.transform = 'translate3d(' + (-i * W) + 'px,0,0)';
    num.textContent = (i + 1) + ' / ' + slides.length; cap.textContent = caps[i] || '';
    dots.forEach(function (x, j) { x.classList.toggle('on', j === i); }); g.classList.remove('zoomed');
  }

  function build() {
    g = el('div', 'g'); g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', 'Screenshots');
    g.innerHTML = '<div class="g-bar"><span class="g-n"></span><button class="g-x" aria-label="Close">&times;</button></div>' +
      '<div class="g-track"></div><div class="g-cap"><p></p><div class="g-dots"></div></div>';
    track = g.querySelector('.g-track'); num = g.querySelector('.g-n'); cap = g.querySelector('.g-cap p');
    var dd = g.querySelector('.g-dots');
    thumbs.forEach(function (t, i) {
      var sl = el('div', 'g-s'), im = el('img', ''); im.src = t.currentSrc || t.src; im.alt = caps[i] || ''; im.draggable = false;
      sl.appendChild(im); track.appendChild(sl); slides.push(im); dots.push(dd.appendChild(el('i', '')));
    });
    var xBtn = g.querySelector('.g-x');
    xBtn.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); history.back(); });
    xBtn.addEventListener('touchend', function (e) { e.stopPropagation(); e.preventDefault(); history.back(); }, { passive: false });
    xBtn.style.touchAction = 'manipulation';
    bind(); d.body.appendChild(g);
  }

  function openAt(i) {
    if (!g) build();
    clearTimeout(tm); W = g.clientWidth; H = g.clientHeight;
    g.style.setProperty('--o', 1); show(i, false);
    d.body.style.overflow = 'hidden'; g.classList.add('on'); isOn = true; history.pushState({ otvg: 1 }, '');
    var im = slides[i]; im.getAnimations().forEach(function (a) { a.cancel(); });
    if (!still) im.animate([{ transform: thumbT(i) }, { transform: 'translate3d(0,0,0) scale(1)' }], { duration: 620, easing: EASE });
  }
  function doClose() {
    if (!isOn) return; isOn = false;
    var im = slides[idx]; im.classList.remove('snap');
    thumbs[idx].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
    var r = thumbs[idx].getBoundingClientRect();
    if (!still && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W)
      im.animate([{ transform: im.style.transform || 'translate3d(0,0,0) scale(1)' }, { transform: thumbT(idx) }], { duration: 520, easing: EASE, fill: 'forwards' });
    g.classList.remove('on');
    tm = setTimeout(function () { d.body.style.overflow = ''; im.getAnimations().forEach(function (a) { a.cancel(); }); im.style.transform = ''; }, 650);
  }

  function bind() {
    g.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      g.setPointerCapture(e.pointerId); P[e.pointerId] = { x: e.clientX, y: e.clientY };
      slides[idx].classList.remove('snap'); track.classList.remove('snap');
      var ids = Object.keys(P);
      if (ids.length === 1) { sx = lx = e.clientX; sy = ly = e.clientY; lt = e.timeStamp; mode = ''; dragX = 0; v = 0; }
      else if (ids.length === 2) {
        var a = P[ids[0]], b = P[ids[1]];
        pin = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: s, mx: (a.x + b.x) / 2 - W / 2, my: (a.y + b.y) / 2 - H / 2 }; mode = 'pinch';
      }
    });
    g.addEventListener('pointermove', function (e) {
      var p = P[e.pointerId]; if (!p) return; p.x = e.clientX; p.y = e.clientY;
      var ids = Object.keys(P), im = slides[idx];
      if (ids.length > 1) { /* pizzico: il punto sotto le dita resta sotto le dita */
        var a = P[ids[0]], b = P[ids[1]], mx = (a.x + b.x) / 2 - W / 2, my = (a.y + b.y) / 2 - H / 2,
            ns = clamp(pin.s * Math.hypot(a.x - b.x, a.y - b.y) / pin.d, .85, 5), k = ns / s;
        px = mx - (pin.mx - px) * k; py = my - (pin.my - py) * k; s = ns; pin.mx = mx; pin.my = my; apply(im); return;
      }
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!mode) { if (Math.hypot(dx, dy) < 8) return; mode = s > 1.02 ? 'pan' : Math.abs(dx) > Math.abs(dy) ? 'swipe' : 'dismiss'; }
      if (mode === 'pan') { px += e.clientX - lx; py += e.clientY - ly; apply(im); }
      else if (mode === 'swipe') {
        v = (e.clientX - lx) / Math.max(1, e.timeStamp - lt); dragX = dx;
        var edge = (idx === 0 && dx > 0) || (idx === slides.length - 1 && dx < 0);
        track.style.transform = 'translate3d(' + (-idx * W + (edge ? dx * .35 : dx)) + 'px,0,0)';
      } else if (mode === 'dismiss') {
        py = dy; s = 1 - Math.min(Math.abs(dy) / H, .5) * .4; apply(im);
        g.style.setProperty('--o', 1 - Math.min(Math.abs(dy) / (H * .45), 1));
      }
      lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
    });
    function up(e) {
      if (!P[e.pointerId]) return; delete P[e.pointerId];
      var ids = Object.keys(P), im = slides[idx];
      if (ids.length) { if (mode === 'pinch' && ids.length === 1) { mode = 'pan'; sx = lx = P[ids[0]].x; sy = ly = P[ids[0]].y; } return; }
      if (mode === 'pinch' || mode === 'pan') { if (s < 1.08) reset(); lim(); im.classList.add('snap'); apply(im); }
      else if (mode === 'swipe') {
        var n = idx + (dragX < 0 ? 1 : -1), ok = Math.abs(dragX) > W * .18 || Math.abs(v) > .45;
        show(ok && n >= 0 && n < slides.length ? n : idx, true);
      } else if (mode === 'dismiss') {
        if (Math.abs(py) > H * .14) history.back(); else { reset(); g.style.setProperty('--o', 1); im.classList.add('snap'); apply(im); }
      } else if (e.type === 'pointerup') { /* doppio tocco: zoom avanti/indietro nel punto toccato */
        if (e.timeStamp - tap.t < 320 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 32) {
          if (s > 1.02) reset(); else { s = 2.6; px = (e.clientX - W / 2) * (1 - s); py = (e.clientY - H / 2) * (1 - s); lim(); }
          im.classList.add('snap'); apply(im); tap.t = 0;
        } else tap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
      }
      mode = '';
    }
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  }

  d.querySelector('.accordian').addEventListener('click', function (e) {
    var li = e.target.closest('li'); if (!li || !mq.matches) return;
    e.preventDefault(); openAt(thumbs.indexOf(li.querySelector('img')));
  });
  d.addEventListener('keydown', function (e) {
    if (!isOn) return;
    if (e.key === 'Escape') history.back();
    if (e.key === 'ArrowRight' && idx < slides.length - 1) show(idx + 1, true);
    if (e.key === 'ArrowLeft' && idx > 0) show(idx - 1, true);
  });
  addEventListener('popstate', doClose);
  addEventListener('resize', function () { if (g) { W = g.clientWidth; H = g.clientHeight; if (isOn) show(idx, false); } });
})();
