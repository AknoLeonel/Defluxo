/* DEFLUXO® desentupimentos · motion "água" e interações
   JavaScript puro, sem dependências. Um só ciclo rAF, IntersectionObserver,
   listeners passivos. Tudo desligado com prefers-reduced-motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  if (root.className.indexOf('js') === -1) root.className += ' js';

  // ?motion=1 força o motion (demonstração em máquinas com "reduzir movimento" ligado)
  var forceMotion = /[?&]motion=1/.test(location.search);
  if (forceMotion) root.className += ' force-motion';
  var reduceMotion = !forceMotion && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var WA = 'https://wa.me/351919413536?text=';

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* =====================================================
     Ciclo único de animação
     ===================================================== */
  var scrollDirty = true;
  var running = false;
  var lastT = 0;

  function tick() {
    if (!running) { running = true; lastT = 0; requestAnimationFrame(frame); }
  }
  function frame(t) {
    var dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0.016;
    lastT = t;
    if (scrollDirty) { scrollDirty = false; onScrollFrame(); }
    var alive = splash.step(dt);
    if (alive || scrollDirty) requestAnimationFrame(frame);
    else running = false;
  }

  /* =====================================================
     Cabeçalho que encolhe + barra fixa
     ===================================================== */
  var header = $('.header');
  var dock = $('.dock');
  var heroActions = $('.hero__actions');

  /* =====================================================
     Partículas de água (canvas)
     ===================================================== */
  var splash = (function () {
    var canvas = $('.splash-canvas');
    var api = { spawn: function () {}, step: function () { return false; } };
    if (!canvas || reduceMotion || !canvas.getContext) return api;
    var ctx = canvas.getContext('2d');
    var dpr = 1, W = 0, H = 0;
    var drops = [], rings = [];
    var MAX = 180, G = 1100;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    api.spawn = function (x, y, power, count) {
      if (document.hidden) return;
      power = power || 1;
      count = Math.min(count || 18, MAX - drops.length);
      rings.push({ x: x, y: y, r: 4, max: 46 * power, life: 0, dur: .7 });
      rings.push({ x: x, y: y, r: 2, max: 26 * power, life: -.08, dur: .6 });
      for (var i = 0; i < count; i++) {
        var a = -Math.PI / 2 + (Math.random() - .5) * 2.3;
        var v = (260 + Math.random() * 360) * power;
        drops.push({
          x: x, y: y,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          r: 1.4 + Math.random() * 2.8 * power,
          life: 0, dur: .6 + Math.random() * .55
        });
      }
      tick();
    };

    api.step = function (dt) {
      ctx.clearRect(0, 0, W, H);
      if (!drops.length && !rings.length) return false;
      var i, p, k;
      for (i = rings.length - 1; i >= 0; i--) {
        p = rings[i]; p.life += dt;
        if (p.life < 0) continue;
        k = p.life / p.dur;
        if (k >= 1) { rings.splice(i, 1); continue; }
        var e = 1 - Math.pow(1 - k, 3);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r + p.max * e, (p.r + p.max * e) * .38, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(76,195,255,' + (0.85 * (1 - k)) + ')';
        ctx.lineWidth = 2 * (1 - k) + .5;
        ctx.stroke();
      }
      ctx.lineCap = 'round';
      for (i = drops.length - 1; i >= 0; i--) {
        p = drops[i]; p.life += dt;
        k = p.life / p.dur;
        if (k >= 1 || p.y > H + 20) { drops.splice(i, 1); continue; }
        p.vy += G * dt; p.vx *= .985;
        p.x += p.vx * dt; p.y += p.vy * dt;
        var al = 1 - k * k;
        // cauda (gota esticada na direção do movimento)
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * .022, p.y - p.vy * .022);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = 'rgba(42,163,240,' + (al * .5) + ')';
        ctx.lineWidth = p.r * 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(42,163,240,' + al + ')';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x - p.r * .35, p.y - p.r * .35, p.r * .38, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (al * .9) + ')';
        ctx.fill();
      }
      return drops.length > 0 || rings.length > 0;
    };

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { drops.length = 0; rings.length = 0; ctx.clearRect(0, 0, W, H); }
    });
    return api;
  })();

  // Salpico ao tocar num CTA
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('[data-splash]');
    if (el) splash.spawn(e.clientX, e.clientY, 1, 20);
  }, { passive: true });

  var lastReveal = 0;
  function splashAt(el, power) {
    var now = Date.now();
    if (now - lastReveal < 700) return;
    var r = el.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight) return;
    lastReveal = now;
    splash.spawn(r.left + 6, r.top + 8, power || .5, 10);
  }

  /* =====================================================
     Contadores
     ===================================================== */
  function fmt(v, d) { return v.toLocaleString('pt-PT', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function runCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    var target = parseFloat(el.dataset.count), d = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion || isNaN(target)) return;
    var start = null, dur = 1500;
    function step(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / dur, 1);
      el.textContent = fmt(target * (1 - Math.pow(1 - t, 3)), d);
      if (t < 1) requestAnimationFrame(step); else el.textContent = fmt(target, d);
    }
    el.textContent = fmt(0, d);
    requestAnimationFrame(step);
  }

  /* =====================================================
     Revelar ao rolar
     ===================================================== */
  var revealEls = $$('[data-reveal]');
  if (!hasIO || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-in');
        io.unobserve(el);
        var eb = el.classList.contains('section__head') ? $('.eyebrow', el) : null;
        if (eb) setTimeout(function () { splashAt(eb, .55); }, 260);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });

    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        runCounter(en.target); cio.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { cio.observe(el); });

    // Pausar animações CSS contínuas fora do ecrã
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-paused', !en.isIntersecting); });
    });
    $$('.hero, .contact, .waves, .sonar').forEach(function (el) { pio.observe(el); });
  }

  /* =====================================================
     Escritório aberto agora? (hora de Lisboa) — o piquete está sempre disponível
     ===================================================== */
  var status = $('[data-status]'), statusText = $('[data-status-text]');
  if (status && statusText && window.Intl && Intl.DateTimeFormat) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
      var mins = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
      var weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(get('weekday')) !== -1;
      var office = weekday && ((mins >= 540 && mins < 780) || (mins >= 840 && mins < 1080));
      if (office) {
        status.classList.add('is-open');
        statusText.textContent = 'Escritório aberto agora · piquete 24h sempre disponível';
      } else {
        statusText.textContent = 'Escritório fechado · piquete 24h para urgências: 919 413 536';
      }
      status.hidden = false;
    } catch (e) { /* sem estado: o horário está no contacto */ }
  }

  /* =====================================================
     "O que se passa?" — seletor de problema
     ===================================================== */
  var panel = $('.picker__panel');
  if (panel) {
    var pService = $('[data-p-service]', panel), pText = $('[data-p-text]', panel);
    var pWa = $('[data-p-wa]', panel), pAnchor = $('[data-p-anchor]', panel);
    $$('.picker .chip').forEach(function (chip, idx, all) {
      chip.addEventListener('click', function () {
        all.forEach(function (c) { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false'); });
        chip.classList.add('is-active'); chip.setAttribute('aria-pressed', 'true');
        pService.textContent = chip.dataset.service;
        pText.textContent = chip.dataset.text;
        pAnchor.setAttribute('href', chip.dataset.anchor);
        pWa.setAttribute('href', WA + encodeURIComponent(
          'Olá Defluxo! Tenho ' + chip.dataset.problem + '. Vou enviar uma foto do problema. A minha localidade/morada é: '));
        panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap');
        var r = chip.getBoundingClientRect();
        splash.spawn(r.left + r.width / 2, r.top + 4, .45, 8);
      });
    });
  }

  /* Toque nos cartões de serviço: brilho de água */
  $$('.svc').forEach(function (card) {
    card.addEventListener('touchstart', function () {
      card.classList.add('is-touch');
      setTimeout(function () { card.classList.remove('is-touch'); }, 900);
    }, { passive: true });
  });

  /* =====================================================
     CTA magnético (só rato)
     ===================================================== */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-magnet]').forEach(function (el) {
      var tx = 0, ty = 0, pressed = false;
      function apply() { el.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + (pressed ? .97 : 1) + ')'; }
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - .5) * 10;
        ty = ((e.clientY - r.top) / r.height - .5) * 8;
        apply();
      }, { passive: true });
      el.addEventListener('pointerleave', function () { tx = ty = 0; pressed = false; apply(); });
      el.addEventListener('pointerdown', function () { pressed = true; apply(); }, { passive: true });
      el.addEventListener('pointerup', function () { pressed = false; apply(); });
    });
  }

  /* =====================================================
     Linha de água ao longo da página ("a água corre até si")
     ===================================================== */
  var flow = $('.flow'), main = $('main'), hero = $('.hero');
  var flowEnd = $('[data-flow-end]'), contact = $('#contacto');
  var F = null;

  function buildFlow() {
    if (!flow || reduceMotion || !hero || !flowEnd) return;
    var vw = window.innerWidth;
    var desktop = vw >= 1000;
    var pad = vw >= 640 ? 32 : 20;
    var wrapW = Math.min(vw, 1180 + pad * 2);
    var contentLeft = (vw - wrapW) / 2 + pad;
    var x = Math.max(desktop ? 12 : 7, contentLeft - (desktop ? 30 : 14));
    var amp = desktop ? 6 : 2.5;
    var mainTop = main.getBoundingClientRect().top + window.scrollY;
    var top = hero.offsetTop + hero.offsetHeight - 30;
    var endR = flowEnd.getBoundingClientRect();
    var end = endR.top + window.scrollY - mainTop + endR.height / 2;
    var h = Math.max(0, end - top);
    var d = 'M' + x.toFixed(1) + ' 0';
    for (var y = 24; y <= h; y += 24) d += ' L' + (x + Math.sin(y / 260) * amp).toFixed(1) + ' ' + y;
    var pipe = $('.flow__pipe', flow), water = $('.flow__water', flow);
    pipe.setAttribute('d', d); water.setAttribute('d', d);
    flow.style.top = top + 'px';
    flow.style.height = h + 'px';
    flow.style.width = (x + 20) + 'px';
    var L = water.getTotalLength();
    water.style.strokeDasharray = L + ' ' + L;
    F = { top: top + mainTop, h: h, L: L, x: x, amp: amp, water: water, head: $('.flow__head', flow), arrived: false };
    scrollDirty = true; tick();
  }

  function updateFlow() {
    if (!F) return;
    var y = clamp(window.scrollY + window.innerHeight * .62 - F.top, 0, F.h);
    var k = F.h ? y / F.h : 0;
    F.water.style.strokeDashoffset = (F.L * (1 - k)).toFixed(1);
    F.head.setAttribute('transform', 'translate(' + (F.x + Math.sin(y / 260) * F.amp).toFixed(1) + ' ' + y.toFixed(1) + ')');
    F.head.style.opacity = y > 2 ? 1 : 0;
    if (k >= .999 && !F.arrived) {
      F.arrived = true;
      contact && contact.classList.add('is-arrived');
      var btn = $('.btn', flowEnd);
      if (btn) { var r = btn.getBoundingClientRect(); splash.spawn(r.left + 28, r.top + 6, 1.1, 26); }
    } else if (k < .97) F.arrived = false;
  }

  /* =====================================================
     ShortLiner: a manta insufla ao longo dos 4 passos
     ===================================================== */
  var liner = $('[data-liner]');
  var linerFill = liner && $('.liner__fill', liner);
  var linerSteps = liner ? $$('[data-step]', liner) : [];
  var mqH = window.matchMedia('(min-width: 768px)');

  function updateLiner() {
    if (!liner) return;
    if (reduceMotion) { linerSteps.forEach(function (s) { s.classList.add('is-on'); }); return; }
    var r = liner.getBoundingClientRect(), vh = window.innerHeight;
    var k = mqH.matches
      ? clamp((vh * .8 - r.top) / (vh * .5), 0, 1)
      : clamp((vh * .7 - r.top) / (r.height * .85), 0, 1);
    linerFill.style.transform = mqH.matches ? 'scaleX(' + k.toFixed(3) + ')' : 'scaleY(' + k.toFixed(3) + ')';
    var n = linerSteps.length - 1;
    linerSteps.forEach(function (s, i) { s.classList.toggle('is-on', k > 0 && k >= i / n - .03); });
  }

  /* =====================================================
     Scroll
     ===================================================== */
  function onScrollFrame() {
    var sy = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', sy > 24);
    if (dock) {
      var show = true;
      if (heroActions) show = heroActions.getBoundingClientRect().bottom < 0;
      dock.classList.toggle('is-on', show);
    }
    updateFlow();
    updateLiner();
  }

  window.addEventListener('scroll', function () { scrollDirty = true; tick(); }, { passive: true });
  var rT;
  window.addEventListener('resize', function () {
    clearTimeout(rT);
    rT = setTimeout(function () { buildFlow(); scrollDirty = true; tick(); }, 150);
  }, { passive: true });
  window.addEventListener('load', buildFlow);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildFlow);
  // reconstruir quando o FAQ abre/fecha (muda a altura da página)
  $$('.faq__item').forEach(function (d) { d.addEventListener('toggle', function () { buildFlow(); }); });

  buildFlow();
  scrollDirty = true; tick();
})();
