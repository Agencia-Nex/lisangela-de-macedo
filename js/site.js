/* Lisângela de Macedo & Advogados Associados · comportamento do site (sem dependências) */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: filete ao rolar; botão flutuante depois do hero */
  var header = doc.querySelector('.site-header');
  var wa = doc.querySelector('.wa-float');
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (wa) wa.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.9);
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* Menu mobile */
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('menu');
  var mq = window.matchMedia('(min-width: 1100px)');
  var outside = [].slice.call(doc.querySelectorAll('main, footer, .wa-float, .header-wa, .skip-link, .logo-link'));
  function setMenu(open, returnFocus) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    var label = toggle.querySelector('.sr-only');
    if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    nav.classList.toggle('is-open', open);
    doc.body.classList.toggle('menu-open', open);
    outside.forEach(function (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
    if (open) {
      var first = nav.querySelector('a[href]');
      if (first) setTimeout(function () { first.focus(); }, 60);
    } else if (returnFocus) {
      toggle.focus();
    }
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      if (e.key === 'Tab') {
        var f = [toggle].concat([].slice.call(nav.querySelectorAll('a[href], button')));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var onMq = function () { if (mq.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* Reveal ao rolar (escalonado) */
  var els = [].slice.call(doc.querySelectorAll('.reveal, [data-io]'));
  if (!('IntersectionObserver' in window) || reduce) {
    els.forEach(function (e) { e.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) {
      var sib = e.parentNode ? [].slice.call(e.parentNode.children).filter(function (n) { return n.classList.contains('reveal'); }) : [];
      e.style.setProperty('--i', Math.max(0, sib.indexOf(e)) % 4);
      io.observe(e);
    });
  }

  /* Contador "40+" */
  var counters = [].slice.call(doc.querySelectorAll('[data-count]'));
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        cio.unobserve(x.target);
        var el = x.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null, dur = 1300;
        function step(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(end * e));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { el.textContent = '0'; cio.observe(el); });
  }

  /* Item ativo do menu (home) */
  var links = [].slice.call(doc.querySelectorAll('.nav__links a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting && map[x.target.id]) {
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          map[x.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var s = doc.getElementById(id); if (s) spy.observe(s); });
  }

  /* FAQ: abertura e fechamento com altura animada (sem JS, o details nativo funciona) */
  var items = [].slice.call(doc.querySelectorAll('details.faq__item'));
  function animate(d, open) {
    var a = d.querySelector('.faq__a');
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    if (reduce || !a.animate) { d.open = open; return; }
    if (open) {
      d.open = true;
      var h = a.scrollHeight;
      d._anim = a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.22,.61,.36,1)' });
      d._anim.onfinish = function () { d._anim = null; };
    } else {
      var h0 = a.offsetHeight;
      d._anim = a.animate([{ height: h0 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.22,.61,.36,1)' });
      d._anim.onfinish = function () { d.open = false; d._anim = null; };
    }
  }
  items.forEach(function (d) {
    var s = d.querySelector('summary');
    s.addEventListener('click', function (e) {
      e.preventDefault();
      var willOpen = !d.open || (d._anim && !d._closing);
      willOpen = !d.open;
      if (willOpen) {
        items.forEach(function (o) { if (o !== d && o.open && o.getAttribute('data-group') === d.getAttribute('data-group')) animate(o, false); });
      }
      animate(d, willOpen);
    });
  });

  /* Rede de pontos no hero (canvas), só em telas largas e sem reduced-motion */
  var cv = doc.getElementById('net');
  if (cv && !reduce && window.innerWidth >= 768 && cv.getContext) {
    var cx = cv.getContext('2d'), W = 0, H = 0, pts = [], mx = -999, my = -999, vis = true, raf = 0;
    var light = cv.hasAttribute('data-light');
    var size = function () {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.round(Math.min(light ? 34 : 60, W * H / (light ? 26000 : 18000))); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 });
    };
    var frame = function () {
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        var dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy;
        if (dd < 14000) { p.x += dx * .004; p.y += dy * .004; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, d2 = ax * ax + ay * ay;
          if (d2 < 15000) {
            cx.globalAlpha = (1 - d2 / 15000) * (light ? .22 : .32);
            cx.strokeStyle = '#9A7440'; cx.lineWidth = 1;
            cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke();
          }
        }
        cx.globalAlpha = light ? .45 : .6;
        cx.fillStyle = i % 9 === 0 ? '#C9A25F' : '#9A7440';
        cx.beginPath(); cx.arc(p.x, p.y, i % 9 === 0 ? 3 : 2, 0, 7); cx.fill();
      }
      cx.globalAlpha = 1;
      if (vis) raf = requestAnimationFrame(frame);
    };
    size(); frame();
    var heroEl = cv.parentNode;
    heroEl.addEventListener('mousemove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    heroEl.addEventListener('mouseleave', function () { mx = -999; my = -999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        vis = es[0].isIntersecting;
        cancelAnimationFrame(raf);
        if (vis) frame();
      }).observe(heroEl);
    }
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
  }

  /* Preferências de cookies: só faz sentido se houver ferramenta de medição configurada */
  var cfg = window.NEX_METRICS || {};
  var hasTracking = !!(cfg.gtm || cfg.ga4 || cfg.metaPixel);
  [].forEach.call(doc.querySelectorAll('[data-cookie-prefs]'), function (b) {
    if (!hasTracking) { b.hidden = true; return; }
    b.addEventListener('click', function () {
      try { localStorage.removeItem('nex-consent'); } catch (e) {}
      location.reload();
    });
  });

  /* O botão flutuante sobe enquanto o aviso de cookies estiver visível */
  function checkConsent() {
    var has = !!doc.querySelector('[role="region"][aria-label="Aviso de cookies"]');
    root.classList.toggle('has-consent', has);
  }
  if ('MutationObserver' in window) {
    new MutationObserver(checkConsent).observe(doc.body, { childList: true });
  }
  checkConsent();
})();
