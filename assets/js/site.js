// Shared behaviour for every page. No dependencies.
// Theme toggle · "Show my thinking" · mobile menu · header state · reveal · copy email · year
(function () {
  var root = document.documentElement;
  var body = document.body;

  function store(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

  // ---- Theme ----
  var themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = root.getAttribute('data-theme');
      if (!cur) cur = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      var next = cur === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store('theme', next);
      window.dispatchEvent(new CustomEvent('themechange'));
    });
  }

  // ---- Show my thinking ----
  var thinkBtn = document.querySelector('.think-toggle');
  function setThinking(on) {
    body.classList.toggle('thinking', on);
    if (thinkBtn) thinkBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    store('thinking', on ? '1' : '0');
    window.dispatchEvent(new Event('resize'));
  }
  if (root.classList.contains('pre-thinking')) setThinking(true);
  if (thinkBtn) {
    thinkBtn.addEventListener('click', function () { setThinking(!body.classList.contains('thinking')); });
  }

  // ---- Mobile menu ----
  var menuBtn = document.querySelector('.menu-toggle');
  var links = document.querySelector('.nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ---- Header background once scrolled ----
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---- Reveal on scroll ----
  var items = document.querySelectorAll('.reveal, .run');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // ---- Copy email ----
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var label = btn.textContent;
      var done = function () { btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = label; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { btn.textContent = text; });
      } else { btn.textContent = text; }
    });
  });

  // ---- Case study: system trace lights up as you read ----
  var traceItems = document.querySelectorAll('.trace li');
  var markers = document.querySelectorAll('[data-trace]');
  if (traceItems.length && markers.length) {
    var last = -2;
    var updateTrace = function () {
      var line = window.innerHeight * 0.5;
      var n = -1;
      markers.forEach(function (m) {
        if (m.getBoundingClientRect().top < line) n = Math.max(n, parseInt(m.getAttribute('data-trace'), 10));
      });
      if ((window.innerHeight + window.scrollY) >= document.body.scrollHeight - 4) n = traceItems.length - 1;
      if (n === last) return;
      last = n;
      traceItems.forEach(function (li, i) { li.classList.toggle('on', i <= n); });
    };
    updateTrace();
    window.addEventListener('scroll', function () { requestAnimationFrame(updateTrace); }, { passive: true });
  }

  // ---- Footer year ----
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
