/* ==========================================================
   MARICO BAKES AND BITES — script.js
   Vanilla JS + GSAP / ScrollTrigger / Lenis (CDN)
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Business contact ---------- */
  var WHATSAPP_NUMBER = '9779828585123';

  // Fallback image URLs (Higgsfield-generated concept imagery). Used only if a file is
  // missing from assets/images/. Remove once the images are saved locally.
  var CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_3MXQE56vOsl6Ikm8TqQUke8K6WK/';
  var IMAGE_FALLBACKS = {
    'hero-bakery.png': CDN + 'hf_20261219_040329_9b114f10-9c3a-4cd0-9f46-09d71b56a3c3.28c83bb1619427739a5b1ad465d1ffc391878d60aaf054d589ab51efca151744.png',
    'croissant-macro.png': CDN + 'hf_20261219_040357_1f466365-a264-4511-bb47-776fee1e3462.c0c400b09fe75fd39116907035a189dc80b9eca05b367f31010040b13e79f5a3.png',
    'cake-chocolate.png': CDN + 'hf_20261219_040628_51a1b1a1-adfa-4377-a9e1-591c0754683b.4dbdd2f8e3cc886f47cf24a83d6b1a9c6926354c68514d6339cecf191bfbb249.png',
    'cookies-artisan.png': CDN + 'hf_20261219_040727_99befd2e-93a9-4070-90b5-1e80d0a6c50d.cb0afa50da92d818a726b681fd1a1f6f06e8166e20c13f3d5ae8c6fd90f466e5.png',
    'bread-sourdough.png': CDN + 'hf_20261219_040926_384c6945-05e2-40c9-bd77-a6536fc78893.c5f9183457246cdc50c5e6f432c22c519f4882b77314a17284759fc92e5dadd9.png',
    'process-dough.png': CDN + 'hf_20261219_040949_395bf39c-ba0e-40fc-a47d-3ba2e2761952.png',
    'atmosphere-bakery.png': CDN + 'hf_20261219_041012_f3c2b869-4ee0-439d-b14c-c0d3b2e0bdc7.66f9824cf5592e3273132101dae74d700d5527e38b73084a8639c55407614625.png',
    'ingredients-flatlay.png': CDN + 'hf_20261219_041034_e67d1f43-455f-4bb8-adc5-ee584858a7a8.792384cca4b6d69c5b94aaffc2efd29e4b359070ce1350e2b15f5b43783020ec.png',
    'pastries-assortment.png': CDN + 'hf_20261219_041056_2e80fd16-a681-419a-9ef8-31cf81ba2044.1d7dfa23054b761d21a79e31abca4b11bca260df74e76627842e7a5cccf1ff43.png',
    'savouries-focaccia.png': CDN + 'hf_20261219_041117_a3b44f1b-ba65-4fd9-9700-b3e2192f6952.17f201dd88ed32c18428cc214541720e64a53cb7ef3bedafd88e080685737fe4.png',
    'chocolate-pour.png': CDN + 'hf_20261219_041143_2e01de30-4391-4e3e-8a0f-6d07162b80cb.60543124ea8c96c3d4600f00727b0dc7403509b121695e9dcf772e0b1052aed3.png'
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.matchMedia('(max-width: 860px)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Image fallbacks ---------- */
  function useFallback(img) {
    var name = (img.getAttribute('src') || '').split('/').pop();
    var alt = IMAGE_FALLBACKS[name];
    if (alt && img.getAttribute('src') !== alt) { img.removeAttribute('loading'); img.src = alt; }
    else { img.style.visibility = 'hidden'; } // frame keeps its warm gradient
  }
  $$('img').forEach(function (img) {
    img.addEventListener('error', function () { useFallback(img); }, { once: true });
    // Image may have already failed before this script ran
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) useFallback(img);
  });

  /* ---------- Footer year ---------- */
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  function initLenis() {
    if (reduceMotion || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.4 });
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }

  function scrollToTarget(hash) {
    var el = hash === '#home' || hash === '#' ? document.body : $(hash);
    if (!el) return;
    var offset = hash === '#home' ? 0 : -56;
    if (lenis) lenis.scrollTo(hash === '#home' ? 0 : el, { offset: offset, duration: 1.4 });
    else window.scrollTo({ top: hash === '#home' ? 0 : el.getBoundingClientRect().top + window.scrollY + offset, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* ---------- Anchor links ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#' || href.length < 2) { e.preventDefault(); return; }
    if (!$(href)) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(href);
    history.replaceState(null, '', href);
  });

  /* ---------- Navigation: scroll state ---------- */
  var nav = $('#nav');
  var toTop = $('#to-top');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('is-scrolled', y > 60);
    nav.classList.toggle('is-hidden', y > lastY && y > 500 && !document.body.classList.contains('menu-open'));
    toTop.classList.toggle('is-visible', y > 900);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Active link highlight */
  var sections = ['home', 'story', 'menu', 'gallery', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          $$('.nav__links a').forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Mobile menu ---------- */
  var burger = $('#burger');
  var menu = $('#mobile-menu');
  function openMenu() {
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open'); if (lenis) lenis.stop();
    nav.classList.remove('is-hidden');
  }
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open'); if (lenis) lenis.start();
  }
  burger.addEventListener('click', function () { menu.classList.contains('is-open') ? closeMenu() : openMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeTray(); } });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', closeMenu);

  /* ---------- Back to top ---------- */
  function goTop() { if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
  toTop.addEventListener('click', goTop);
  $('#to-top-inline').addEventListener('click', goTop);

  /* ---------- Product filtering ---------- */
  var chips = $$('.chip');
  var grid = $('#product-grid');
  var products = $$('.product', grid);
  var emptyNote = $('#empty-note');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var visible = 0;
      products.forEach(function (p) {
        var show = f === 'all' || p.getAttribute('data-cat') === f;
        p.hidden = !show; if (show) visible++;
      });
      grid.classList.toggle('is-filtered', f !== 'all');
      emptyNote.hidden = visible > 0;
      if (window.gsap && !reduceMotion) {
        gsap.fromTo(products.filter(function (p) { return !p.hidden; }), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .08, ease: 'power3.out', clearProps: 'all' });
      }
      if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 60);
    });
  });

  /* ---------- Order tray (WhatsApp ordering) ---------- */
  var order = {}; // id -> {name, qty}
  var tray = $('#tray'), trayToggle = $('#tray-toggle'), trayList = $('#tray-list'), trayCount = $('#tray-count'), traySend = $('#tray-send');

  function waLink(text) { return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text); }

  function renderTray() {
    var ids = Object.keys(order);
    var total = ids.reduce(function (s, id) { return s + order[id].qty; }, 0);
    trayCount.textContent = total;
    trayToggle.hidden = total === 0 && !tray.classList.contains('is-open');
    trayList.innerHTML = '';
    if (!ids.length) {
      var li = document.createElement('li'); li.className = 'tray__empty'; li.textContent = 'Your order is empty.'; trayList.appendChild(li);
      traySend.setAttribute('aria-disabled', 'true'); traySend.removeAttribute('href');
      return;
    }
    ids.forEach(function (id) {
      var it = order[id];
      var li = document.createElement('li');
      li.innerHTML = '<span class="tray__item-name"></span><span class="qty"><button type="button" aria-label="Decrease quantity">−</button><span></span><button type="button" aria-label="Increase quantity">+</button></span>';
      li.querySelector('.tray__item-name').textContent = it.name;
      li.querySelector('.qty span').textContent = it.qty;
      var btns = li.querySelectorAll('.qty button');
      btns[0].addEventListener('click', function () { changeQty(id, -1); });
      btns[1].addEventListener('click', function () { changeQty(id, 1); });
      trayList.appendChild(li);
    });
    var lines = ids.map(function (id) { return '• ' + order[id].qty + ' × ' + order[id].name; });
    var msg = 'Hello Marico Bakes And Bites! I would like to order:\n' + lines.join('\n') + '\n\nPlease confirm availability and price. Thank you!';
    traySend.removeAttribute('aria-disabled');
    traySend.setAttribute('href', waLink(msg));
  }
  function changeQty(id, d) {
    if (!order[id]) return;
    order[id].qty += d;
    if (order[id].qty <= 0) delete order[id];
    renderTray();
  }
  function addToOrder(id, name, btn) {
    if (order[id]) order[id].qty += 1; else order[id] = { name: name, qty: 1 };
    renderTray();
    trayToggle.hidden = false;
    trayToggle.classList.remove('is-bump'); void trayToggle.offsetWidth; trayToggle.classList.add('is-bump');
    if (btn && btn.classList.contains('add')) {
      var label = btn.querySelector('span'); var prev = label.textContent;
      btn.classList.add('is-added'); label.textContent = 'Added ✓';
      setTimeout(function () { btn.classList.remove('is-added'); label.textContent = prev; }, 1400);
    }
  }
  function openTray() {
    tray.classList.add('is-open'); tray.setAttribute('aria-hidden', 'false'); trayToggle.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop(); $('#tray-close').focus();
  }
  function closeTray() {
    if (!tray.classList.contains('is-open')) return;
    tray.classList.remove('is-open'); tray.setAttribute('aria-hidden', 'true'); trayToggle.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start(); renderTray();
  }
  trayToggle.addEventListener('click', openTray);
  $('#tray-close').addEventListener('click', closeTray);

  $$('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.product');
      addToOrder(card.getAttribute('data-id'), card.getAttribute('data-name'), btn);
    });
  });
  $$('[data-add-direct]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-add-direct');
      var card = $('.product[data-id="' + id + '"]');
      if (card) addToOrder(id, card.getAttribute('data-name'), null);
      openTray();
    });
  });
  renderTray();

  /* General WhatsApp CTA */
  var waGeneral = $('#wa-general');
  if (waGeneral) waGeneral.setAttribute('href', waLink('Hello Marico Bakes And Bites! I have a question.'));

  /* ---------- Gallery lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lightbox-img'), lbCap = $('#lightbox-cap');
  var gItems = $$('[data-lightbox]');
  var gIndex = 0;
  function showG(i) {
    gIndex = (i + gItems.length) % gItems.length;
    var img = gItems[gIndex].querySelector('img');
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
  }
  gItems.forEach(function (b, i) {
    b.addEventListener('click', function () {
      showG(i);
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
      if (lenis) lenis.stop();
    });
  });
  function closeLb() { if (lb.open) lb.close(); }
  lb.addEventListener('close', function () { if (lenis) lenis.start(); });
  $('#lightbox-close').addEventListener('click', closeLb);
  $('#lightbox-prev').addEventListener('click', function () { showG(gIndex - 1); });
  $('#lightbox-next').addEventListener('click', function () { showG(gIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') showG(gIndex - 1);
    if (e.key === 'ArrowRight') showG(gIndex + 1);
  });

  /* ---------- Contact form (client-side demo only) ---------- */
  var form = $('#contact-form');
  var success = $('#form-success');
  function setErr(input, msg) {
    var f = input.closest('.field'); f.classList.toggle('has-error', !!msg);
    f.querySelector('.err').textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validate(input) {
    var v = input.value.trim(), msg = '';
    if (input.name === 'name') { if (v.length < 2) msg = 'Please enter your name.'; }
    else if (input.name === 'contact') {
      var email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), phone = /^[+\d][\d\s\-()]{6,}$/.test(v);
      if (!email && !phone) msg = 'Enter a valid email address or phone number.';
    } else if (input.name === 'message') { if (v.length < 10) msg = 'Please write at least 10 characters.'; }
    setErr(input, msg); return !msg;
  }
  var fields = $$('input, textarea', form);
  fields.forEach(function (f) {
    f.addEventListener('blur', function () { validate(f); });
    f.addEventListener('input', function () { if (f.closest('.field').classList.contains('has-error')) validate(f); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    success.hidden = true;
    var ok = true, first = null;
    fields.forEach(function (f) { if (!validate(f)) { ok = false; if (!first) first = f; } });
    if (!ok) { first.focus(); return; }
    // DEMO ONLY: nothing is transmitted. Connect a real backend or form service here.
    form.reset(); success.hidden = false;
  });

  /* ==========================================================
     ANIMATION (GSAP) — content is visible by default; GSAP
     only animates *from* hidden states, so nothing is lost if
     the CDN fails.
     ========================================================== */
  function initAnimations() {
    if (!window.gsap || !window.ScrollTrigger || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    // Page entrance
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.hero__media img', { scale: 1.18, duration: 2.2, ease: 'power3.out' }, 0)
      .from('.nav__inner > *', { y: -20, opacity: 0, duration: .9, stagger: .08 }, .3)
      .from('.hero__eyebrow', { y: 20, opacity: 0, duration: .9 }, .5)
      .from('.hero__title .line > span', { yPercent: 110, duration: 1.3, stagger: .13 }, .55)
      .from('.hero__actions, .hero__meta', { y: 24, opacity: 0, duration: 1, stagger: .12 }, 1.2);

    // Hero image parallax
    gsap.to('.hero__media img', {
      yPercent: isMobile ? 6 : 12, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    // Text / block reveals
    $$('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 40, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    // Image reveals (clip-path wipe) + inner scale
    $$('.reveal-img').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });

    // Product cards stagger in rows
    ScrollTrigger.batch('.product', {
      start: 'top 90%', once: true,
      onEnter: function (batch) { gsap.from(batch, { y: 60, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', clearProps: 'transform,opacity' }); }
    });

    // Parallax on images (lighter on mobile)
    var amt = isMobile ? 4 : 9;
    $$('[data-parallax]').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -amt }, {
        yPercent: amt, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      // Make sure parallax images are large enough to avoid exposing the frame edges
      gsap.set(img, { scale: 1.2 });
    });

    // Gallery tiles
    ScrollTrigger.batch('.g', {
      start: 'top 92%', once: true,
      onEnter: function (batch) { gsap.from(batch, { scale: .92, opacity: 0, y: 40, duration: 1, stagger: .09, ease: 'power3.out' }); }
    });

    // Giant footer word
    gsap.from('.footer__word', {
      yPercent: 40, opacity: 0, duration: 1.4, ease: 'power3.out',
      scrollTrigger: { trigger: '.footer__word', start: 'top 100%', once: true }
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- Boot (scripts are deferred, CDN libs load first) ---------- */
  initLenis();
  initAnimations();
})();
