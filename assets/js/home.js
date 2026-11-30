// Home page motion engine. No dependencies.
// 1. Hero headline resolve   2. Noise field (canvas)   3. "How I think" pinned sequence
// 4. Exploded career assembly   5. "Send me your mess" form
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function cssVar(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function hexToRgb(h) {
    h = (h || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h || '000000', 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // Per-frame work is batched into one rAF on scroll.
  var scrollTasks = [];
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; scrollTasks.forEach(function (fn) { fn(); }); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ------------------------------------------------------------------ */
  /* 1. Hero headline: words resolve from cold/blurred to sharp          */
  /* ------------------------------------------------------------------ */
  var title = document.querySelector('.resolve');
  function resolveTitle() { if (title) title.classList.add('is-resolved'); }
  if (reduce) { resolveTitle(); }
  else {
    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () { setTimeout(resolveTitle, 120); });
    setTimeout(resolveTitle, 700); // start within 0.7s even if fonts are still loading
  }

  /* ------------------------------------------------------------------ */
  /* 2. Noise field: real-world fragments that heat up near the cursor   */
  /*    and converge as you scroll out of the hero.                      */
  /* ------------------------------------------------------------------ */
  var canvas = document.querySelector('.noise');
  var hero = document.querySelector('.hero');
  if (canvas && canvas.getContext && hero) (function () {
    var FRAGS = [
      'leak near engine', 'noise from front side', 'after rain?', 'could not confirm', 'serial: —',
      'truck waiting 3h', 'who owns this?', 'dispatch delayed', '=VLOOKUP(#N/A)', '#REF!',
      'final_v3_FINAL.xlsx', 'voice_note_014.m4a', 'pls check', 'same issue again', 'handoff missed',
      'data in 4 tools', 'TTAT ↑', 'BOM rev C?', 'call notes', 'half-filled record',
      'asked again', '“urgent”', 'timestamps don’t match', 'see thread', 'NULL', 'PN-????'
    ];
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = 0, H = 0, parts = [], waves = [];
    var mouse = { x: -9999, y: -9999 };
    var progress = 0, visible = true, raf = 0;
    var cold, hot, monoFont = 'ui-monospace, monospace';
    var keep = { x: 0, y: 0, w: 0, h: 0 };
    var inner = hero.querySelector('.hero-inner');

    function readColors() { cold = hexToRgb(cssVar('--cold')); hot = hexToRgb(cssVar('--hot')); monoFont = cssVar('--f-mono') || monoFont; }
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

    function size() {
      var r = canvas.getBoundingClientRect();
      var changed = Math.abs(r.width - W) > 40;
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (inner) {
        var ir = inner.getBoundingClientRect();
        keep = { x: ir.left - r.left, y: ir.top - r.top - 16, w: ir.width, h: ir.height + 16 };
      }
      if (changed || !parts.length) build();
    }

    function build() {
      var small = W < 700;
      var n = small ? 16 : 30;
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: 60 + Math.random() * (H * (small ? 0.42 : 0.62)),
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.14,
          t: FRAGS[i % FRAGS.length],
          s: (small ? 9.5 : 11) + Math.random() * (small ? 3 : 6),
          a: 0.22 + Math.random() * 0.4,
          heat: 0
        });
      }
      waves = [];
      var wn = small ? 1 : 3;
      for (var w = 0; w < wn; w++) {
        var bars = [];
        for (var b = 0; b < 26; b++) bars.push(0.2 + Math.random() * 0.8);
        waves.push({ x: Math.random() * (W - 160), y: 80 + Math.random() * H * 0.5, bars: bars, phase: Math.random() * 6, heat: 0 });
      }
    }

    function heroProgress() {
      progress = clamp(window.scrollY / (hero.offsetHeight * 0.85), 0, 1);
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var k = easeOut(progress);
      var cx = W * 0.5, cy = H * 0.42;

      // Waveforms (voice notes)
      waves.forEach(function (wv) {
        var dx = wv.x + 70 - mouse.x, dy = wv.y - mouse.y;
        var near = Math.sqrt(dx * dx + dy * dy) < 170;
        wv.heat = clamp(wv.heat + (near ? 0.05 : -0.015), 0, 1);
        var h = Math.max(wv.heat, k);
        var c = mix(cold, hot, h);
        var x0 = wv.x + (cx - 70 - wv.x) * k * 0.85, y0 = wv.y + (cy - wv.y) * k * 0.9;
        var wa = 0.35 * (1 - k * 0.5) + wv.heat * 0.4;
        var wcx = x0 + 70;
        if (wcx > keep.x - 80 && wcx < keep.x + keep.w && y0 > keep.y - 20 && y0 < keep.y + keep.h) wa *= 0.15;
        ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + wa + ')';
        for (var i = 0; i < wv.bars.length; i++) {
          var amp = wv.bars[i] * (0.6 + 0.4 * Math.sin(t / 420 + i * 0.7 + wv.phase)) * (1 - k * 0.7);
          var bh = 4 + amp * 26;
          ctx.fillRect(x0 + i * 5.5, y0 - bh / 2, 2.5, bh);
        }
      });

      // Text fragments
      var hotOnes = [];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -200) p.x = W + 20; if (p.x > W + 200) p.x = -180;
          if (p.y < 40) p.vy = Math.abs(p.vy); if (p.y > H * 0.8) p.vy = -Math.abs(p.vy);
        }
        var dx = p.x - mouse.x, dy = p.y - mouse.y;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < 170) {
          p.heat = Math.min(1, p.heat + 0.07);
          p.x += (dx / d) * 0.5; p.y += (dy / d) * 0.5;
        } else {
          p.heat = Math.max(0, p.heat - 0.012);
        }
        var x = p.x + (cx - p.x) * k * 0.8;
        var y = p.y + (cy - p.y) * k * 0.92;
        var h = Math.max(p.heat, k);
        var c = mix(cold, hot, h);
        var alpha = clamp(p.a * (1 - k * 0.75) + p.heat * 0.5, 0, 1);
        // Keep the headline and copy readable: fragments dim while they pass behind text
        if (x > keep.x - 20 && x < keep.x + keep.w && y > keep.y && y < keep.y + keep.h) alpha *= (0.18 + p.heat * 0.4);
        ctx.font = (p.heat > 0.4 ? '500 ' : '300 ') + p.s.toFixed(1) + 'px ' + monoFont;
        ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha + ')';
        ctx.fillText(p.t, x, y);
        if (p.heat > 0.35) hotOnes.push([x, y, p.heat]);
      }

      // Connect heated fragments: structure appearing out of the mess
      ctx.lineWidth = 1;
      for (var a = 0; a < hotOnes.length; a++) {
        for (var b = a + 1; b < hotOnes.length; b++) {
          var ex = hotOnes[a][0] - hotOnes[b][0], ey = hotOnes[a][1] - hotOnes[b][1];
          var dd = Math.sqrt(ex * ex + ey * ey);
          if (dd < 240) {
            var al = (1 - dd / 240) * Math.min(hotOnes[a][2], hotOnes[b][2]) * 0.55;
            ctx.strokeStyle = 'rgba(' + hot[0] + ',' + hot[1] + ',' + hot[2] + ',' + al + ')';
            ctx.beginPath(); ctx.moveTo(hotOnes[a][0], hotOnes[a][1] - 4); ctx.lineTo(hotOnes[b][0], hotOnes[b][1] - 4); ctx.stroke();
          }
        }
      }
    }

    function loop(t) {
      raf = 0;
      if (!visible) return;
      draw(t || 0);
      if (!reduce) raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf) raf = requestAnimationFrame(loop); }

    readColors();
    size();
    heroProgress();
    var fr = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    fr.then(function () { draw(0); start(); });

    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (reduce) draw(0);
    });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    window.addEventListener('resize', function () { size(); if (reduce) draw(0); });
    window.addEventListener('themechange', function () { readColors(); if (reduce) draw(0); });
    scrollTasks.push(heroProgress);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () {
      visible = !document.hidden;
      if (visible) start();
    });
  })();

  /* ------------------------------------------------------------------ */
  /* 3. "How I think": pinned on desktop, stacked on mobile               */
  /* ------------------------------------------------------------------ */
  var method = document.getElementById('method');
  var N = 6;
  var api = { goto: function () {}, setDomain: function () {} };
  if (method) (function () {
    var track = method.querySelector('.method-track');
    var rail = method.querySelector('.rail');
    var railItems = method.querySelectorAll('.rail li');
    var fill = method.querySelector('.rail-fill');
    var tabs = method.querySelectorAll('.tab');
    var desk = window.matchMedia('(min-width: 900px) and (min-height: 620px)');
    var pinned = false, active = -1, stackIO = null;

    function steps() { return method.querySelectorAll('.spec[data-domain="' + method.dataset.domain + '"] .step'); }

    function setActive(i) {
      active = i;
      steps().forEach(function (s, j) { s.classList.toggle('is-active', j === i); });
      railItems.forEach(function (li, j) { li.classList.toggle('on', j === i); li.classList.toggle('done', j < i); });
    }

    function update() {
      if (!pinned) return;
      var r = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      var p = clamp(-r.top / total, 0, 1);
      var i = Math.min(N - 1, Math.floor(p * N));
      if (fill) fill.style.height = 'calc((100% - 28px) * ' + p.toFixed(4) + ')';
      if (i !== active) setActive(i);
    }

    function setupStacked() {
      var all = method.querySelectorAll('.step');
      if (reduce || !('IntersectionObserver' in window)) { all.forEach(function (s) { s.classList.add('is-active'); }); return; }
      all.forEach(function (s) { s.classList.remove('is-active'); });
      stackIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-active'); stackIO.unobserve(e.target); } });
      }, { threshold: 0.3 });
      all.forEach(function (s) { stackIO.observe(s); });
    }
    function teardownStacked() {
      if (stackIO) { stackIO.disconnect(); stackIO = null; }
      method.querySelectorAll('.step').forEach(function (s) { s.classList.remove('is-active'); });
    }

    function layout() {
      var want = !reduce && desk.matches;
      if (want === pinned && (pinned || stackIO || reduce)) { update(); return; }
      pinned = want;
      method.classList.toggle('is-pinned', pinned);
      if (pinned) { teardownStacked(); active = -1; update(); }
      else { if (fill) fill.style.height = '0'; setupStacked(); }
    }

    function trackTop() { return window.scrollY + track.getBoundingClientRect().top; }

    api.goto = function (i) {
      if (!pinned) { method.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
      var total = track.offsetHeight - window.innerHeight;
      window.scrollTo({ top: trackTop() + total * ((i + 0.5) / N), behavior: reduce ? 'auto' : 'smooth' });
    };

    api.setDomain = function (d) {
      method.dataset.domain = d;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.domain === d ? 'true' : 'false'); });
      if (pinned) {
        var cur = Math.max(0, active);
        steps().forEach(function (s) { s.classList.remove('is-active'); });
        void method.offsetWidth; // restart transitions so the new problem resolves in front of you
        setActive(cur);
      }
    };

    tabs.forEach(function (t, idx) {
      t.addEventListener('click', function () { api.setDomain(t.dataset.domain); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus(); next.click();
      });
    });
    method.querySelectorAll('[data-goto]').forEach(function (b) {
      b.addEventListener('click', function () { api.goto(parseInt(b.getAttribute('data-goto'), 10)); });
    });

    if (desk.addEventListener) desk.addEventListener('change', layout); else desk.addListener(layout);
    scrollTasks.push(update);
    layout();
  })();

  // Hero "pick a mess" buttons jump into the method with that problem loaded
  document.querySelectorAll('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      api.setDomain(b.getAttribute('data-pick'));
      api.goto(-0.45);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 4. Career as an exploded drawing: parts separate as you scroll in   */
  /* ------------------------------------------------------------------ */
  var asm = document.querySelector('[data-explode]');
  if (asm && !reduce) (function () {
    var parts = asm.querySelectorAll('.part');
    function explode() {
      var r = asm.getBoundingClientRect();
      var vh = window.innerHeight;
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = clamp((vh * 0.92 - r.top) / (vh * 0.55), 0, 1);
      var e = easeOut(p);
      var gap = window.innerWidth < 640 ? 34 : 58;
      parts.forEach(function (el, i) {
        el.style.setProperty('--ty', ((1 - e) * -i * gap).toFixed(1) + 'px');
        var lbl = el.querySelector('.part-label');
        if (lbl) lbl.style.opacity = i === 0 ? 1 : clamp(e * 1.6 - i * 0.1, 0, 1).toFixed(3);
      });
    }
    scrollTasks.push(explode);
    explode();
  })();

  /* ------------------------------------------------------------------ */
  /* 4b. Inspector: spec sheet + line drawing for the active part        */
  /* ------------------------------------------------------------------ */
  var insp = document.querySelector('.inspector');
  if (asm && insp) (function () {
    var parts = Array.prototype.slice.call(asm.querySelectorAll('.part'));
    var body = insp.querySelector('.insp-body');
    var pnEl = insp.querySelector('.insp-pn');
    var whenEl = insp.querySelector('.insp-when');
    var titleEl = insp.querySelector('.insp-title');
    var specEl = insp.querySelector('.insp-spec');
    var drawings = insp.querySelectorAll('.drawing');
    var current = null, pointerInside = false;

    function activate(part) {
      if (!part || part === current) return;
      current = part;
      var pn = part.getAttribute('data-pn');
      parts.forEach(function (p) { p.classList.toggle('is-active', p === part); });
      var h = part.querySelector('h3').cloneNode(true);
      var badge = h.querySelector('.badge'); if (badge) badge.remove();
      pnEl.textContent = pn;
      whenEl.textContent = part.querySelector('.part-label .mono').textContent;
      titleEl.textContent = h.textContent.trim();
      var spec = part.querySelector('.part-spec');
      specEl.innerHTML = spec ? spec.innerHTML : '';
      body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
      drawings.forEach(function (d) {
        var on = d.getAttribute('data-d') === pn;
        if (on) { d.classList.remove('on'); void d.getBoundingClientRect(); d.classList.add('on'); }
        else d.classList.remove('on');
      });
    }

    function byScroll() {
      if (pointerInside || insp.offsetParent === null) return;
      var r = asm.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var line = window.innerHeight * 0.42, best = null, bestD = Infinity;
      parts.forEach(function (p) {
        var pr = p.getBoundingClientRect();
        var d = Math.abs(pr.top + pr.height / 2 - line);
        if (d < bestD) { bestD = d; best = p; }
      });
      activate(best);
    }

    parts.forEach(function (p) {
      p.addEventListener('pointerenter', function () { activate(p); });
      p.addEventListener('focus', function () { activate(p); });
      p.addEventListener('click', function () { activate(p); });
    });
    asm.addEventListener('pointerenter', function () { pointerInside = true; });
    asm.addEventListener('pointerleave', function () { pointerInside = false; });
    scrollTasks.push(byScroll);
    activate(parts[0]);
  })();

  /* ------------------------------------------------------------------ */
  /* 5. Send me your mess                                                */
  /* ------------------------------------------------------------------ */
  // Three ways to send, because many visitors have no desktop mail app set up:
  // Gmail compose in a new tab, the system mail app (mailto), or copy the text.
  var form = document.getElementById('mess-form');
  if (form) {
    var EMAIL = 'ajhayram7@gmail.com';
    var SUBJECT = 'A messy workflow';
    var ta = form.querySelector('textarea');
    var box = form.querySelector('.mess-box');
    var status = form.querySelector('.mess-status');
    var gmail = form.querySelector('[data-send="gmail"]');
    var app = form.querySelector('[data-send="app"]');
    var copy = form.querySelector('[data-send="copy"]');

    function body() { return ta.value.trim() + '\n\n(sent from your portfolio)'; }
    function refresh() {
      var b = encodeURIComponent(body());
      var su = encodeURIComponent(SUBJECT);
      gmail.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + EMAIL + '&su=' + su + '&body=' + b;
      app.href = 'mailto:' + EMAIL + '?subject=' + su + '&body=' + b;
    }
    function heat(msg) {
      status.textContent = msg;
      box.classList.remove('heating'); void box.offsetWidth; box.classList.add('heating');
      setTimeout(function () { box.classList.remove('heating'); }, 1800);
    }
    function needText(e) {
      if (ta.value.trim()) return false;
      if (e) e.preventDefault();
      status.textContent = 'Write a sentence or two first. Messy is fine.';
      ta.focus();
      return true;
    }

    ta.addEventListener('input', refresh);
    refresh();
    gmail.addEventListener('click', function (e) { if (!needText(e)) { refresh(); heat('Opening Gmail in a new tab…'); } });
    app.addEventListener('click', function (e) {
      if (needText(e)) return;
      refresh();
      heat('Opening your email app… nothing happened? Use Gmail or copy the message.');
    });
    copy.addEventListener('click', function () {
      if (needText()) return;
      var text = 'To: ' + EMAIL + '\nSubject: ' + SUBJECT + '\n\n' + body();
      var ok = function () { heat('Copied. Paste it into any email to ' + EMAIL); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { status.textContent = 'Copy failed. Email ' + EMAIL + ' directly.'; });
      else status.textContent = 'Copy not supported here. Email ' + EMAIL + ' directly.';
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (!needText()) gmail.click(); });
  }
})();
