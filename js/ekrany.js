/* Strona jako osobne ekrany (Adam 29.11.2026, zamiast przewijania moduł po module, które cięło się na telefonie). Style: css/ekrany.css
 *
 *  • Każda sekcja to osobny ekran w nieruchomym kontenerze; strona jako całość się nie przewija.
 *  • Zmiana ekranu = przesunięcie gotowych ekranów (animacja transform, liczy ją karta graficzna — nic się nie tnie).
 *  • Dłuższy ekran przewija się w środku sam (przeglądarka, płynnie); rozpęd zatrzymuje się na jego końcu.
 *    Następny ruch na krawędzi = następny ekran. Jeden ruch = najwyżej jeden ekran.
 *  • „Co zamienić na co” i talia płyt (Technologia): każdy ruch = krok; po ostatnim kroku następny ruch = następny ekran.
 *  • Menu, linki w stopce i wejście z podstron (index.html#team) → od razu właściwy ekran.
 *  • Awaryjnie: ?ekrany=0 w adresie = zwykła, przewijana strona.
 */
(function () {
  'use strict';
  if (/[?&]ekrany=0\b/.test(location.search)) return;
  var html = document.documentElement, body = document.body;
  var TECH = !!document.getElementById('wft');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = reduce ? 1 : 700;
  var EASE = 'cubic-bezier(.65, 0, .35, 1)';

  /* ---------- ekrany ----------
     els — co trafia na ekran (w tej kolejności); top — ekran pod przezroczystym menu (baner);
     center — treść na środku; fill — treść wypełnia ekran (sceny krokowe); step — element sceny krokowej (Technologia);
     fit — na komputerze pomniejsz „box”, żeby „part” zmieścił się na ekranie */
  var SLIDES = TECH ? [
    { name: 'Technologia dla zdrowia', els: ['.wft-hero'], top: true, fit: { box: '.wft-hero__panel' } },
    { name: 'Co zamienić na co', els: ['#co-na-co'], fill: true, step: '#co-na-co' },
    { name: 'Moduły programu', els: ['.wft-ticker', '#moduly > .wft-deck__head'], wrap: 'wft-deck wfe-dhead', center: true },
    { name: 'Przeglądaj moduły', els: ['#moduly'], fill: true, step: '.wft-deck__track' },
    { name: 'Dla producentów', els: ['#producenci'], center: true },
    { name: 'Wiedza, która pomaga wybierać', els: ['#wiedza'] },
    { name: 'Świadome wybory', els: ['#swiadome-wybory'], center: true },
    { name: 'Napisz do nas', els: ['#zgloszenie'] },
    { name: 'Kontakt', els: ['#footer-placeholder'], plain: true, foot: true }
  ] : [
    { name: 'Start', els: ['.swiper-slider', '#wplaty'], top: true },
    { name: 'Konsultacje', els: ['#services'], center: true, fit: { box: '#services .wf-help-row' } },
    { name: 'Poznaj siebie', els: ['#poznaj-sec'], center: true },
    { name: 'Nasze programy', els: ['#programy'], fit: { box: '#programy > .container', part: '.wfp3__dots' } },
    { name: 'Dołącz do nas · O nas', els: ['#join', '#about'], fit: { box: '#about .parallax-content', skip: '#about.about-open' } },
    { name: 'Doświadczenie', els: ['#experience'] },
    { name: 'Projekty', els: ['#projects'] },
    { name: 'Wsparcie', els: ['#pricing'] },
    { name: 'Zarząd', els: ['#team'], center: true, fit: { box: '#team > .container-fluid' } },
    { name: 'Kontakt', els: ['#contact-info'] },
    { name: 'Formularz', els: ['#contacts'] },
    { name: 'Kontakt', els: ['#footer-placeholder'], plain: true, foot: true }
  ];

  function $(s, r) { return (r || document).querySelector(s); }
  function shown(el) { return el && getComputedStyle(el).display !== 'none'; }

  /* ---------- budowa (zanim ruszą wtyczki motywu: suwak, WOW, menu) ---------- */
  var deck = document.createElement('div');
  deck.className = 'wfe-deck' + (TECH ? ' wfe-deck--dark' : '');
  var playing = [].slice.call(document.querySelectorAll('video')).filter(function (v) { return !v.paused || v.autoplay; });
  var slides = [];
  SLIDES.forEach(function (cfg) {
    var els = cfg.els.map(function (s) { return $(s); }).filter(function (e) { return e && shown(e); });
    if (!els.length) return;
    var sl = document.createElement('div');
    sl.className = 'wfe-slide' + (cfg.top ? ' wfe-slide--top' : '') + (cfg.center ? ' wfe-slide--center' : '') + (cfg.fill ? ' wfe-slide--fill' : '') + (cfg.foot ? ' wfe-slide--foot' : '') +
      (TECH && !cfg.plain ? ' wft' : '');
    var inn = document.createElement('div'); inn.className = 'wfe-in';
    var host = inn;
    if (cfg.wrap) { host = document.createElement('section'); host.className = cfg.wrap; inn.appendChild(host); }
    els.forEach(function (e) { host.appendChild(e); });
    sl.appendChild(inn);
    deck.appendChild(sl);
    slides.push({ el: sl, sc: sl, cfg: cfg, step: cfg.step ? $(cfg.step, sl) : null, seen: false });
  });
  if (slides.length < 2) return;
  body.appendChild(deck);
  html.classList.add('wfe-on');
  playing.forEach(function (v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });

  // wjazdy WOW (strona główna): WOW liczy pozycje przy przewijaniu strony — tu sami włączamy animację przy wejściu na ekran
  var wows = slides.map(function (s, i) {
    if (i === 0) return [];
    return [].slice.call(s.el.querySelectorAll('.wow')).map(function (w) { w.classList.remove('wow'); w.classList.add('wfe-wow'); return w; });
  });
  function reveal(i) {
    var s = slides[i]; if (s.seen) return; s.seen = true;
    (wows[i] || []).forEach(function (w) {
      var d = w.getAttribute('data-wow-delay'); if (d) w.style.animationDelay = d;
      w.classList.add('animated', 'wfe-in-view');
    });
  }

  /* ---------- menu ---------- */
  var nav = $('.rd-navbar');
  function navH() {
    var p = $('.rd-navbar-panel'), h = 0;
    if (window.innerWidth < 992 && p) h = p.offsetHeight;
    else if (nav) { var m = $('.rd-navbar-main-outer') || nav; h = m.offsetHeight; }
    return h > 20 && h < 140 ? h : (window.innerWidth >= 992 ? 77 : 56);
  }
  function navState(i) {
    var solid = i > 0 || window.innerWidth < 992;
    body.classList.toggle('navbar-scrolled', i > 0);
    // poza pierwszym ekranem menu wygląda jak przypięte po przewinięciu (węższy biały pasek)
    if (nav) { nav.classList.toggle('rd-navbar--transparent', !solid); nav.classList.toggle('wfe-solid', i > 0); nav.classList.toggle('rd-navbar--is-stuck', i > 0); }
    html.style.setProperty('--wfe-nav', navH() + 'px');
    // podświetlenie pozycji menu: link, którego cel leży na tym ekranie
    var links = [].slice.call(document.querySelectorAll('.rd-navbar-nav > li > a[href*="#"]')), hit = null;
    links.forEach(function (a) {
      var id = (a.getAttribute('href') || '').split('#')[1], t = id && document.getElementById(id);
      if (!hit && t && slides[i].el.contains(t) && sameDoc(a)) hit = a;
    });
    if (hit) links.forEach(function (a) { a.parentNode.classList.toggle('active', a === hit); });
  }
  function sameDoc(a) { try { var u = new URL(a.href, location.href); return u.pathname === location.pathname; } catch (e) { return false; } }

  /* ---------- przewijanie wewnątrz ekranu ---------- */
  function canScroll(s, dir) {
    var sc = s.sc;
    return dir > 0 ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2 : sc.scrollTop > 2;
  }

  /* ---------- dopasowanie na komputerze (pomniejszenie treści, żeby ekran mieścił całość) ---------- */
  function desktop() { return window.innerWidth >= 992 && window.innerHeight >= 520; }
  function fit(s) {
    var f = s.cfg.fit; if (!f) return;
    var box = $(f.box, s.el), part = f.part ? $(f.part, s.el) : box; if (!box || !part) return;
    for (var k = 0; k < 3; k++) {
      var cur = parseFloat(box.style.zoom) || 1, z = 1;
      if (desktop() && !(f.skip && $(f.skip))) {
        var top = s.sc.getBoundingClientRect().top - s.sc.scrollTop, room = s.sc.clientHeight - 58;   // 58 px na przycisk „dalej”
        var bTop = box.getBoundingClientRect().top - top, pBot = part.getBoundingClientRect().bottom - top;
        var need = (pBot - bTop) / cur, avail = room - bTop;
        if (pBot > room) z = Math.max(0.72, Math.min(1, avail / need));
        else if (cur < 1) z = Math.min(1, avail / need);
      }
      if (Math.abs(z - cur) < 0.01) break;
      box.style.zoom = z >= 0.999 ? '' : z.toFixed(3);
    }
  }

  /* ---------- przycisk „następny ekran” ---------- */
  var nextBtn = document.createElement('button');
  nextBtn.type = 'button'; nextBtn.className = 'wfs-next'; nextBtn.tabIndex = -1;
  nextBtn.innerHTML = '<span class="wfs-next__lbl"></span><span class="wfs-next__arr" aria-hidden="true">↓</span>';
  nextBtn.addEventListener('click', function () { if (!anim) go(1); });
  body.appendChild(nextBtn);
  if (TECH) html.classList.add('wfs-dark');
  function updNext() {
    var s = slides[cur], show = !anim && cur < slides.length - 1 && !s.step && !canScroll(s, 1);
    if (show) {
      var name = slides[cur + 1].cfg.name;
      nextBtn.querySelector('.wfs-next__lbl').textContent = name;
      nextBtn.setAttribute('aria-label', 'Przejdź do: ' + name);
    }
    nextBtn.classList.toggle('is-on', show); nextBtn.tabIndex = show ? 0 : -1;
  }

  /* ---------- zmiana ekranu ---------- */
  var cur = 0, anim = null, queued = 0;
  function W() { return window.WFT || null; }
  function enterStep(s, dir) { if (s.step && W() && W().enter) W().enter(s.step, dir > 0 ? 'first' : 'last'); }
  function prepare(i, dir, target, fromTop) {
    var s = slides[i];
    s.el.classList.add('is-vis');
    fit(s);
    // cel linku tuż pod menu (treść ekranu i tak zaczyna się pod menu, więc pierwszy element = początek ekranu)
    if (target) s.sc.scrollTop = Math.max(0, target.getBoundingClientRect().top - s.sc.getBoundingClientRect().top + s.sc.scrollTop - navH());
    else s.sc.scrollTop = dir > 0 || fromTop ? 0 : s.sc.scrollHeight;   // link z menu = zawsze od początku ekranu
    enterStep(s, dir);
    reveal(i);
    vids(s, true);
  }
  function vids(s, on) {
    [].slice.call(s.el.querySelectorAll('video[autoplay], video[loop]')).forEach(function (v) {
      try { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); } catch (e) {}
    });
  }
  function goTo(i, opt) {
    opt = opt || {};
    if (i < 0 || i >= slides.length || anim) return false;
    if (i === cur) { if (opt.target || opt.top) prepare(i, 1, opt.target, true); return true; }
    var from = slides[cur], to = slides[i], dir = i > cur ? 1 : -1;
    navState(i);                                          // menu (i odstęp pod nim) od razu w docelowym wyglądzie — bez skoku po animacji
    prepare(i, dir, opt.target, opt.top);
    if (opt.instant || reduce) { finish(); return true; }
    html.classList.add('wfe-moving');
    to.el.classList.add('is-top');
    var a1 = to.el.animate([{ transform: 'translate3d(0,' + (dir * 100) + '%,0)' }, { transform: 'translate3d(0,0,0)' }], { duration: DUR, easing: EASE });
    from.el.animate([{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,' + (-dir * 22) + '%,0)', opacity: 0.35 }], { duration: DUR, easing: EASE });
    anim = a1; updNext();
    a1.onfinish = finish;
    function finish() {
      from.el.classList.remove('is-vis', 'is-cur'); to.el.classList.remove('is-top'); to.el.classList.add('is-cur');
      if (from !== to) vids(from, false);
      cur = i; anim = null; html.classList.remove('wfe-moving');
      navState(cur); updNext();
      var q = queued; queued = 0;
      if (q) edge(q);
    }
    return true;
  }
  function go(dir) { return goTo(cur + dir); }
  // ruch na krawędzi ekranu: scena krokowa robi krok, a po ostatnim — następny ekran
  function edge(dir) {
    var s = slides[cur];
    if (s.step && W() && W().step && W().step(s.step, dir)) return true;
    return go(dir);
  }
  window.WFE = { go: function (dir) { return go(dir); }, cur: function () { return cur; } };

  /* ---------- zdarzenia: co przewija się samo (okna, czat, modale)? ---------- */
  function free(t) {
    if (body.classList.contains('modal-open') || html.classList.contains('wft-lock')) return true;
    for (var el = t; el && el !== body && el !== html; el = el.parentElement) {
      if (el.classList && el.classList.contains('wfe-slide')) return false;
      if (el === nextBtn) return false;
      if (el.getAttribute && (el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true')) return true;
      var cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2) return true;
      if (el.classList && (el.classList.contains('rd-navbar-nav-wrap') && el.classList.contains('active'))) return true;
    }
    return !!(t && t.closest && t.closest('.modal, .wft-win, .wfc, #wfa-chat, #wfa-fab, .wfa-teaser'));   // okna, ciasteczka, czat
  }

  /* ---------- kółko / gładzik ---------- */
  var wLast = 0, wDir = 0, wAbs = 0, wAt = 0, wUsed = false;
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || free(e.target)) return;
    var dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
    var dir = dy > 0 ? 1 : (dy < 0 ? -1 : 0); if (!dir) return;
    var now = Date.now(), a = Math.abs(dy);
    var fresh = now - wLast > 160 || dir !== wDir || (a > wAbs * 1.8 && a > 20 && now - wAt > 220);
    wLast = now; wAbs = a; wDir = dir;
    if (fresh) { wUsed = false; wAt = now; }
    var s = slides[cur];
    if (anim) { e.preventDefault(); if (fresh && !wUsed) { wUsed = true; queued = dir; } return; }
    if (!s.step && canScroll(s, dir)) {
      wUsed = true;                                     // ten ruch przewija treść — do następnego ekranu dopiero nowym ruchem
      if (!s.el.contains(e.target)) { e.preventDefault(); s.sc.scrollBy(0, dy); }   // kółko nad menu itp.
      return;
    }
    e.preventDefault();
    if (!fresh || wUsed) return;
    wUsed = true; edge(dir);
  }, { passive: false });

  /* ---------- palec ---------- */
  var tY = 0, tX = 0, tMode = '', tDir = 0, tDone = false;
  window.addEventListener('touchstart', function (e) {
    tMode = ''; tDone = false;
    if (e.touches.length !== 1 || free(e.target)) { tMode = 'free'; return; }
    tY = e.touches[0].clientY; tX = e.touches[0].clientX;
  }, { passive: true, capture: true });   // capture: suwak w banerze zatrzymuje zdarzenia dotyku przed oknem
  window.addEventListener('touchmove', function (e) {
    if (tMode === 'free' || tMode === 'native') return;
    var dy = tY - e.touches[0].clientY, dx = tX - e.touches[0].clientX;
    if (!tMode) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { tMode = 'free'; return; }
      tDir = dy > 0 ? 1 : -1;
      var s = slides[cur];
      tMode = anim || s.step || !canScroll(s, tDir) ? 'edge' : 'native';
      if (anim) tDone = true;                           // ruch zaczety w trakcie animacji pomijamy (telefon, 29.11) - nic nie wykonuje sie z opoznieniem
      if (tMode === 'native') return;                   // przewija przeglądarka, w obrębie ekranu
    }
    if (e.cancelable) e.preventDefault();
    if (!tDone && tDir * dy > 30) {
      tDone = true;
      if (!anim) edge(tDir);
    }
  }, { passive: false, capture: true });
  window.addEventListener('touchend', function () { tMode = ''; }, { passive: true });

  /* ---------- klawiatura ---------- */
  window.addEventListener('keydown', function (e) {
    var k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : ((k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0);
    if (k === 'Home') dir = -9; if (k === 'End') dir = 9;
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target || {};
    if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName || '') || t.isContentEditable || free(t)) return;
    e.preventDefault();
    if (anim) { queued = dir > 0 ? 1 : -1; return; }
    if (dir === 9 || dir === -9) { goTo(dir > 0 ? slides.length - 1 : 0); return; }
    var s = slides[cur];
    if (!s.step && canScroll(s, dir)) { s.sc.scrollBy({ top: dir * (/Page| /.test(k) ? s.sc.clientHeight * 0.85 : 120), behavior: 'smooth' }); return; }
    edge(dir);
  });

  /* ---------- linki do sekcji (menu, stopka, przyciski) ---------- */
  function slideOf(el) { for (var i = 0; i < slides.length; i++) if (slides[i].el.contains(el)) return i; return -1; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || a.hasAttribute('data-toggle') || a.hasAttribute('data-wfc-open') || a.closest('.wft-win')) return;
    if (!sameDoc(a)) return;
    var id = decodeURIComponent((a.getAttribute('href') || '').split('#')[1] || '');
    if (!id || /^t\//.test(id)) return;
    var t = id === 'home' ? slides[0].el : document.getElementById(id);
    var i = t ? slideOf(t) : -1; if (i < 0) return;
    e.preventDefault(); e.stopPropagation();
    var tg = $('.rd-navbar-toggle'); if (tg && tg.classList.contains('active')) tg.click();   // menu na telefonie się chowa
    var first = slides[i].el.querySelector('.wfe-in > *, .wfe-in > section > *');
    goTo(i, { top: true, target: t === slides[i].el || (first && (t === first || t.contains(first))) ? null : t });
  }, true);

  /* ---------- start ---------- */
  slides.forEach(function (s, i) {
    s.el.setAttribute('data-wfe', i);
    if (!s.step) s.sc.addEventListener('scroll', function () { if (i === cur && !anim) { if (!s._r) s._r = requestAnimationFrame(function () { s._r = 0; updNext(); }); } }, { passive: true });
  });
  slides[0].el.classList.add('is-vis', 'is-cur');
  reveal(0);
  var startHash = decodeURIComponent((location.hash || '').slice(1)), startT = startHash && !/^t\//.test(startHash) ? document.getElementById(startHash) : null;
  function init() {
    navState(cur);
    slides.forEach(fit);
    if (startT) { var i = slideOf(startT); if (i > 0) goTo(i, { instant: true, target: startT }); startT = null; }
    updNext();
  }
  var rT = 0;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { navState(cur); fit(slides[cur]); updNext(); }, 120); });
  // suwak w banerze (strona główna): bez przesuwania palcem — palec zmienia ekrany, slajdy zmieniają się same
  function calmSwipers() {
    [].slice.call(slides[0].el.querySelectorAll('.swiper-container')).forEach(function (el) { if (el.swiper && el.swiper.params) el.swiper.params.onlyExternal = true; });
  }
  window.addEventListener('load', function () { calmSwipers(); init(); setTimeout(function () { navState(cur); fit(slides[cur]); updNext(); }, 600); });
  document.addEventListener('DOMContentLoaded', init);
  // stopka i kalendarzyk doczytują się później; „Pokaż więcej” w „O nas” zmienia wysokość
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { if (!anim) { if (!ro._t) ro._t = setTimeout(function () { ro._t = 0; fit(slides[cur]); updNext(); }, 100); } });
    slides.forEach(function (s) { ro.observe(s.el.firstChild); });
  }
})();
