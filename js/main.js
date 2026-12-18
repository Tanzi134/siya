/* Siya Enterprises — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  var mobile = function () { return window.innerWidth <= 1060; };

  /* header: compact on scroll, progress, back-to-top */
  var hd = $('#hd'), prog = $('#prog'), toTop = $('#toTop'), tick = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    hd.classList.toggle('is-compact', y > 60);
    prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    toTop.classList.toggle('is-visible', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* sliding blob */
  var nav = $('#nav'), blob = $('#navB'), items = $$('#nav > ul > li'), cur = $('#nav > ul > li.is-active');
  function moveTo(li) {
    items.forEach(function (x) { x.classList.toggle('on', x === li && !mobile()); });
    if (!li || mobile()) { blob.style.opacity = 0; return; }
    var a = $('a', li), n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    blob.style.width = r.width + 'px'; blob.style.transform = 'translateX(' + (r.left - n.left) + 'px)'; blob.style.opacity = 1;
  }
  items.forEach(function (li) { li.addEventListener('mouseenter', function () { moveTo(li); }); li.addEventListener('focusin', function () { moveTo(li); }); });
  nav.addEventListener('mouseleave', function () { moveTo(cur); });
  nav.addEventListener('focusout', function () { setTimeout(function () { if (!nav.contains(document.activeElement)) moveTo(cur); }, 0); });
  var rest = function () { moveTo(cur); };
  rest(); window.addEventListener('resize', rest); window.addEventListener('load', rest);
  var isl = $('#isl'); if (isl) isl.addEventListener('transitionend', function (e) { if (e.propertyName === 'width' && e.target === isl) rest(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rest);

  /* dropdown: click/keyboard */
  var dd = $('.dd');
  if (dd) {
    var open = function (o) { dd.classList.toggle('is-open', o); };
    $('a', dd).addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); open(true); $('.dd__m a', dd).focus(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) open(false); });
  }

  /* split-door mobile menu */
  var bg = $('#burger'), doors = $('#doors');
  var setM = function (o) {
    doors.classList.toggle('is-open', o); doors.setAttribute('aria-hidden', o ? 'false' : 'true'); bg.setAttribute('aria-expanded', o ? 'true' : 'false');
    bg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); bg.querySelector('use').setAttribute('href', o ? '#i-x' : '#i-menu'); document.body.classList.toggle('lock', o);
  };
  bg.addEventListener('click', function () { setM(!doors.classList.contains('is-open')); });
  $$('a', doors).forEach(function (a) { a.addEventListener('click', function () { setM(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setM(false); });
  window.addEventListener('resize', function () { if (!mobile()) setM(false); });

  /* reveal + counters */
  var rev = $$('[data-reveal]');
  var count = function (el) {
    var n = +el.getAttribute('data-count'), t0 = null; if (reduce) { el.textContent = n; return; }
    var f = function (t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  };
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); var c = $('[data-count]', e.target); if (c) count(c); io.unobserve(e.target); } }); }, { threshold: .06, rootMargin: '0px 0px -30px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-visible'); });

  /* hero */
  var slides = $$('.slide'), dots = $$('.hero__d button');
  if (slides.length) {
    var si = 0, st, DUR = 6500, hero = $('#hero');
    var show = function (i) {
      si = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === si); });
      dots.forEach(function (d, k) { d.classList.remove('is-on', 'done'); if (k < si) d.classList.add('done'); });
      void dots[si].offsetWidth; dots[si].style.setProperty('--dur', DUR + 'ms'); dots[si].classList.add('is-on');
      clearTimeout(st); if (!reduce) st = setTimeout(function () { show(si + 1); }, DUR);
    };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    $('#hPrev').addEventListener('click', function () { show(si - 1); }); $('#hNext').addEventListener('click', function () { show(si + 1); });
    var sx = 0; hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(si + (d < 0 ? 1 : -1)); }, { passive: true });
    show(0);
  }

  /* testimonials */
  $$('[data-tm]').forEach(function (tm) {
    var qs = $$('blockquote', tm), ds = $$('.tm__d button', tm), ti = 0, tt;
    var tshow = function (i) { ti = (i + qs.length) % qs.length; qs.forEach(function (q, k) { q.classList.toggle('is-on', k === ti); }); ds.forEach(function (d, k) { d.classList.toggle('is-on', k === ti); }); clearTimeout(tt); if (!reduce) tt = setTimeout(function () { tshow(ti + 1); }, 6500); };
    ds.forEach(function (d, k) { d.addEventListener('click', function () { tshow(k); }); }); tshow(0);
  });

  /* lightbox */
  var lb = $('#lb');
  if (lb) {
    var links = $$('[data-zoom]'), li = 0, im = $('#lbImg');
    var go = function (i) { li = (i + links.length) % links.length; im.src = links[li].getAttribute('href'); im.alt = $('img', links[li]).alt; };
    links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); go(i); lb.showModal(); document.body.classList.add('lock'); }); });
    $('[data-close]', lb).addEventListener('click', function () { lb.close(); });
    $('[data-prev]', lb).addEventListener('click', function () { go(li - 1); });
    $('[data-next]', lb).addEventListener('click', function () { go(li + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', function () { document.body.classList.remove('lock'); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(li - 1); if (e.key === 'ArrowRight') go(li + 1); });
  }

  /* contact form → mailto */
  var f = $('#cform');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault(); var ok = true;
    $$('.field', f).forEach(function (w) {
      var i = $('input,textarea', w), bad = i.hasAttribute('required') && !i.value.trim();
      if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
      w.classList.toggle('has-error', bad); if (bad) ok = false;
    });
    if (!ok) return;
    var v = function (k) { return f.elements[k].value.trim(); };
    var body = 'Name: ' + v('name') + '\nContact: ' + v('phone') + (v('email') ? '\nEmail: ' + v('email') : '') + '\n\n' + v('comment');
    window.location.href = 'mailto:parag.patwardhan2626@gmail.com?subject=' + encodeURIComponent(v('subject')) + '&body=' + encodeURIComponent(body);
    $('.form__st', f).textContent = 'Opening your email app…';
  });
})();
