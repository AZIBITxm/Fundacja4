/* Przewijanie strony głównej moduł po module (Adam 28.11.2026). Style: css/sekcje.css
 *
 * Strona główna i (29.11) „Technologia dla zdrowia” — konfiguracja CFG niżej.
 * Moduły strony głównej (w kolejności): Start (slider + pasek wpłat) → Konsultacje → Poznaj siebie → Nasze programy →
 * Jesteś psychologiem? + O nas → [w pełnej wersji: #experience, #projects, #pricing] → Zarząd → [#contact-info, #contacts] → stopka.
 *
 *  • Moduł mieszczący się na ekranie: jeden ruch kółkiem / jedno przesunięcie palcem = przejazd do następnego (poprzedniego) modułu.
 *  • Moduł dłuższy od ekranu (Start, Programy, rozwinięte „O nas”, telefon): w środku zwykłe przewijanie; po dojechaniu do końca
 *    następny ruch od razu przenosi dalej (29.11, Adam: bez „pustego” ruchu). Końcówka ruchu, który dojechał do krawędzi, nie przerzuca.
 *  • Po dojechaniu do końca sekcji na dole pojawia się przezroczysty przycisk z nazwą następnej sekcji (.wfs-next).
 *  • Telefon (29.11): w środku sekcji przewija sama przeglądarka; na krawędzi ruch przenosi dalej; po rozpędzie za krawędź łagodny dojazd.
 *  • Każdy moduł zaczyna się tuż pod przypiętym menu. W górę działa odwrotnie (lądujemy na końcu poprzedniego modułu).
 *  • Na komputerze moduły, które mają się mieścić na jednym ekranie, są w razie potrzeby lekko pomniejszane (zoom).
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var TECH = !!document.getElementById('wft');      // strona „Technologia dla zdrowia” (29.11)

  /* ---------- konfiguracja stron ----------
     starts — elementy, od których zaczynają się kolejne moduły (pierwszy moduł = początek strony)
     names  — napisy na przycisku „następna sekcja”
     fit    — części, które na komputerze mają się zmieścić na jednym ekranie (box = co pomniejszyć, part = do dolnej krawędzi czego)
     center — moduły niższe niż ekran, ustawiane na środku (widać kawałek sąsiednich sekcji) */
  var CFG = TECH ? {
    starts: ['#co-na-co', '.wft-ticker', '.wft-deck__track', '#producenci', '#wiedza', '#swiadome-wybory', '#zgloszenie', '#footer-placeholder'],
    names: { '#co-na-co': 'Co zamienić na co', '.wft-ticker': 'Moduły programu', '.wft-deck__track': 'Przeglądaj moduły', '#producenci': 'Dla producentów',
      '#wiedza': 'Wiedza, która pomaga wybierać', '#swiadome-wybory': 'Świadome wybory', '#zgloszenie': 'Napisz do nas', '#footer-placeholder': 'Kontakt' },
    fit: [{ key: 'start', sec: '.wft-hero', box: '.wft-hero__panel', part: '.wft-hero__panel', top0: true }],
    center: ['#producenci'],
    observe: ['.wft-hero', '#moduly', '#wiedza', '#zgloszenie', '#footer-placeholder']
  } : {
    starts: ['#services', '#poznaj-sec', '#programy', '#join', '#experience', '#projects', '#pricing', '#team', '#contact-info', '#contacts', '#footer-placeholder'],
    names: { '#services': 'Konsultacje', '#poznaj-sec': 'Poznaj siebie', '#programy': 'Nasze programy', '#join': 'Dołącz do nas · O nas',
      '#experience': 'Doświadczenie', '#projects': 'Projekty', '#pricing': 'Wsparcie', '#team': 'Zarząd', '#contact-info': 'Kontakt', '#contacts': 'Formularz', '#footer-placeholder': 'Kontakt' },
    fit: [
      { key: '#services', sec: '#services', box: '#services .wf-help-row', part: '#services .wf-help-row' },
      { key: '#poznaj-sec', sec: '#poznaj-sec', box: '#poznaj-sec > .container', part: '#poznaj-siebie' },
      { key: '#programy', sec: '#programy', box: '#programy > .container', part: '.wfp3__dots' },
      { key: '#join', sec: '#join', box: '#about .parallax-content', part: '#about .parallax-content', skip: '#about.about-open' },
      { key: '#team', sec: '#team', box: '#team > .container-fluid', part: '#team .row' }
    ],
    center: [],
    observe: ['#services', '#programy', '#about', '#team', '#footer-placeholder']
  };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = reduce ? 1 : 750;

  var mods = [], navCache = 0;
  function $(s) { return document.querySelector(s); }
  function docTop(el) { return el.getBoundingClientRect().top + window.pageYOffset; }
  function visible(el) { return el && el.offsetParent !== null && el.offsetHeight > 0 || (el && el.id === 'footer-placeholder' && el.offsetHeight > 0); }
  function navH() {
    var n = $('.rd-navbar');
    if (n && getComputedStyle(n).position === 'fixed' && n.offsetHeight > 0 && n.offsetHeight < 140) navCache = n.offsetHeight;
    return navCache || (window.innerWidth >= 1200 ? 77 : 56);
  }
  function maxY() { return Math.max(0, html.scrollHeight - window.innerHeight); }
  function desktop() { return window.innerWidth >= 992 && window.innerHeight >= 520; }
  // sceny krokowe z js/technologia.js (zamiany, talia modułów): window.WFT = { steppers: [...], handles(dir) }
  function stepperFor(el) {
    var W = window.WFT; if (!W || !W.steppers) return null;
    for (var i = 0; i < W.steppers.length; i++) if (W.steppers[i].track === el) return W.steppers[i];
    return null;
  }
  function wftHandles(dir) { return !!(window.WFT && window.WFT.handles && window.WFT.handles(dir)); }

  /* ---------- moduły: granice ---------- */
  function measure() {
    var els = [];
    CFG.starts.forEach(function (s) { var e = $(s); if (visible(e)) els.push({ el: e, key: s }); });
    els.sort(function (a, b) { return docTop(a.el) - docTop(b.el); });
    var nh = navH(), vh = window.innerHeight, my = maxY();
    mods = [{ el: null, id: 'start', key: 'start', start: 0 }].concat(els.map(function (o) { return { el: o.el, id: o.el.id, key: o.key, start: docTop(o.el) }; }));
    mods.forEach(function (m, i) {
      var next = mods[i + 1], st = m.el && stepperFor(m.el);
      m.stepper = st || null;
      if (st) { m.snap = Math.round(st.pos(0)); m.end = Math.round(st.pos(st.last)); }
      else {
        m.snap = i === 0 ? 0 : Math.round(m.start - nh);
        m.end = next ? Math.round(next.start - vh) : my;
        if (next && CFG.center.indexOf(m.key) >= 0) {
          var h = next.start - m.start, room = vh - nh;
          if (h < room) m.snap = m.end = Math.round(m.start - nh - (room - h) / 2);
        }
      }
      m.snap = Math.min(my, Math.max(0, m.snap));
      m.end = Math.min(my, Math.max(m.snap, m.end));
    });
    return mods;
  }
  function curIndex(y) {
    if (y === undefined) y = window.pageYOffset;
    var c = 0;
    for (var i = 0; i < mods.length; i++) if (y >= mods[i].snap - 2) c = i;
    return c;
  }
  function nameOf(m) { return CFG.names[m.key] || 'Dalej'; }

  /* ---------- pełny ekran i dopasowanie ---------- */
  function layout() {
    var vh = window.innerHeight, nh = navH(), avail = vh - nh;
    html.style.setProperty('--wfs-h', avail + 'px');
    html.style.setProperty('--wfs-vh', vh + 'px');
    var join = $('#join');
    if (join) html.style.setProperty('--wfs-join', join.offsetHeight + 'px');
    // Technologia: pasek z hasłami + nagłówek „Moduły programu” wypełniają razem jeden ekran
    var tick = $('.wft-ticker'), track = $('.wft-deck__track');
    if (tick && track) {
      var fillNow = parseFloat(getComputedStyle(html).getPropertyValue('--wfs-tickfill')) || 0;
      var natural = docTop(track) - docTop(tick) - fillNow;
      html.style.setProperty('--wfs-tickfill', Math.max(0, Math.round(avail - natural)) + 'px');
    }
    CFG.fit.forEach(function (f) {
      var sec = $(f.sec), part = $(f.part), box = $(f.box);
      if (!sec || !part || !box || !visible(sec)) return;
      var cur = parseFloat(box.style.zoom) || 1, z = 1;
      // telefon/tablet i rozwinięte „O nas” — bez pomniejszania, zwykłe przewijanie
      if (desktop() && !(f.skip && $(f.skip))) {
        // wysokość „naturalna” = zmierzona / obecny zoom (bez zdejmowania zoomu — inaczej ResizeObserver kręciłby się w kółko)
        var boxTop = docTop(box), pre = boxTop - docTop(sec);
        var post = box === sec ? 0 : parseFloat(getComputedStyle(sec).paddingBottom) || 0;
        var need = (docTop(part) + part.getBoundingClientRect().height - boxTop) / cur + 8;
        var room = avail - pre - post;
        if (f.top0) { var cs = getComputedStyle(sec); room = vh - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); need = box.getBoundingClientRect().height / cur + 8; }
        if (need > room) z = Math.max(0.72, room / need);
      }
      if (Math.abs(z - cur) > 0.01) box.style.zoom = z >= 0.999 ? '' : z.toFixed(3);
    });
    measure(); updNext();
  }

  /* ---------- animowany przejazd ---------- */
  var anim = null;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function animTo(y, dur, done) {
    stopSmooth();
    var from = window.pageYOffset, d = y - from, t0 = performance.now(), me = {};
    if (anim) cancelAnimationFrame(anim.raf);
    anim = me;
    (function step(now) {
      if (anim !== me) return;
      var p = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, Math.round(from + d * ease(p)));
      if (p < 1) me.raf = requestAnimationFrame(step);
      else { anim = null; if (done) done(); }
    })(t0);
  }
  var queued = 0;
  function go(i, dir) {
    measure();
    if (i < 0 || i >= mods.length) return;
    var m = mods[i], y = dir > 0 ? m.snap : m.end;
    if (m.stepper) m.stepper.set(dir > 0 ? 0 : m.stepper.last);
    html.classList.add('wfs-moving');
    animTo(y, DUR, function () {
      html.classList.remove('wfs-moving');
      var q = queued; queued = 0;
      updNext();
      if (q) edge(q);
    });
    updNext();
  }
  // ruch na granicy modułu (albo w module mieszczącym się na ekranie) → od razu następny/poprzedni moduł
  function edge(dir) {
    measure();
    var y = window.pageYOffset, i = curIndex(y), m = mods[i];
    if (!m.stepper && !(dir > 0 ? y >= m.end - 2 : y <= m.snap + 2)) return false;
    if ((dir > 0 && i < mods.length - 1) || (dir < 0 && i > 0)) go(i + dir, dir);
    return true;
  }

  /* ---------- przycisk „następna sekcja” na dole (szkło) ---------- */
  var nextBtn = null, nextIdx = -1, updRaf = 0;
  function makeNext() {
    nextBtn = document.createElement('button');
    nextBtn.type = 'button'; nextBtn.className = 'wfs-next'; nextBtn.tabIndex = -1;
    nextBtn.innerHTML = '<span class="wfs-next__lbl"></span><span class="wfs-next__arr" aria-hidden="true">↓</span>';
    nextBtn.addEventListener('click', function () { if (nextIdx > 0 && !anim) go(nextIdx, 1); });
    document.body.appendChild(nextBtn);
  }
  function updNext() {
    if (!nextBtn) return;
    var show = false;
    if (!anim && mods.length) {
      var y = window.pageYOffset, i = curIndex(y), m = mods[i];
      if (i < mods.length - 1 && !m.stepper && y >= m.end - 2) {
        show = true;
        if (nextIdx !== i + 1) {
          nextIdx = i + 1;
          var name = nameOf(mods[nextIdx]);
          nextBtn.querySelector('.wfs-next__lbl').textContent = name;
          nextBtn.setAttribute('aria-label', 'Przejdź do sekcji: ' + name);
        }
      }
    }
    nextBtn.classList.toggle('is-on', show);
    nextBtn.tabIndex = show ? 0 : -1;
  }
  var mT = 0;
  window.addEventListener('scroll', function () {
    if (updRaf) return;
    updRaf = requestAnimationFrame(function () {
      updRaf = 0;
      if (anim) return;
      var now = Date.now(); if (now - mT > 400) { mT = now; measure(); }
      updNext();
    });
  }, { passive: true });

  /* ---------- płynne przewijanie w środku modułu (kółko / gładzik / klawiatura) ---------- */
  var sTarget = null, sRaf = 0;
  function stopSmooth() { if (sRaf) cancelAnimationFrame(sRaf); sRaf = 0; sTarget = null; }
  function smoothBy(dy, lo, hi) {
    if (sTarget === null) sTarget = window.pageYOffset;
    sTarget = Math.max(lo, Math.min(hi, sTarget + dy));
    var last = null;
    if (!sRaf) sRaf = requestAnimationFrame(function tick() {
      var y = window.pageYOffset, d = sTarget - y;
      // koniec: u celu albo strona nie drgnęła od ostatniej klatki (zaokrąglenia / ktoś inny przewija) — nigdy nie kręcić się w miejscu
      if (Math.abs(d) <= 1.5 || (last !== null && Math.abs(y - last) < 0.5)) { if (Math.abs(d) <= 1.5) window.scrollTo(0, sTarget); sRaf = 0; sTarget = null; return; }
      var st = d * 0.22;
      if (Math.abs(st) < 1.5) st = d > 0 ? 1.5 : -1.5;
      last = y;
      window.scrollTo(0, y + st);
      sRaf = requestAnimationFrame(tick);
    });
    return sTarget;
  }

  /* czy zdarzenie dotyczy czegoś, co przewija się samo (okna, czat, modale)? */
  function ownScroller(t) {
    if (document.body.classList.contains('modal-open') || html.style.overflow === 'hidden' || html.classList.contains('wft-lock')) return true;
    for (var el = t; el && el !== document.body && el !== html; el = el.parentElement) {
      if (el === nextBtn) return false;
      if (el.getAttribute && (el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true')) return true;
      var cs = getComputedStyle(el);
      if (cs.position === 'fixed' && el.offsetHeight > 0 && !el.classList.contains('rd-navbar')) return true;
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2) return true;
    }
    return false;
  }

  /* ---------- kółko myszy / gładzik ---------- */
  var wLast = 0, wDir = 0, wAbs = 0, wAt = 0, wUsed = false;
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || ownScroller(e.target)) return;
    var dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
    var dir = dy > 0 ? 1 : (dy < 0 ? -1 : 0); if (!dir) return;
    var now = Date.now(), a = Math.abs(dy);
    var fresh = now - wLast > 160 || dir !== wDir || (a > wAbs * 1.8 && a > 20 && now - wAt > 220);
    wLast = now; wAbs = a; wDir = dir;
    if (fresh) { wUsed = false; wAt = now; }
    if (!anim && wftHandles(dir)) { wUsed = true; stopSmooth(); return; }   // krok sceny Technologii — obsługuje js/technologia.js
    e.preventDefault();
    stopGlide();
    if (anim) { if (fresh && !wUsed) { wUsed = true; queued = dir; } return; }
    if (wUsed) return;
    measure();
    var y = sTarget !== null ? sTarget : window.pageYOffset, m = mods[curIndex(window.pageYOffset)];
    if (m.stepper || (dir > 0 ? y >= m.end - 2 : y <= m.snap + 2)) {
      if (!fresh) return;                  // końcówka bezwładności po dojechaniu do krawędzi — nie przerzuca dalej
      wUsed = true; stopSmooth(); edge(dir); return;
    }
    var t = smoothBy(dy, m.snap, m.end);
    if ((dir > 0 && t >= m.end - 1) || (dir < 0 && t <= m.snap + 1)) wUsed = true;   // dojechał w tym ruchu — dalej dopiero nowym ruchem
  }, { passive: false });

  /* ---------- palec (29.11, płynność): w środku sekcji przewija sama przeglądarka (płynnie, jak dawniej).
     Ruch zaczęty na krawędzi sekcji → przejazd do następnej/poprzedniej. Gdy rozpęd wyniesie za krawędź,
     po zatrzymaniu strona łagodnie dojeżdża do najbliższej sekcji (bez gwałtownego cofania). ---------- */
  var tY = 0, tX = 0, tMode = '', tDir = 0, tMod = null, tDone = false, touching = false;
  function stopGlide() { if (anim && anim.settle) { cancelAnimationFrame(anim.raf); anim = null; html.classList.remove('wfs-moving'); } }
  window.addEventListener('touchstart', function (e) {
    tMode = ''; touching = true; clearTimeout(settleT);
    if (e.touches.length !== 1) { tMode = 'free'; return; }
    tY = e.touches[0].clientY; tX = e.touches[0].clientX; tDir = 0; tDone = false;
    if (ownScroller(e.target)) { tMode = 'free'; return; }
    stopGlide(); stopSmooth();
    measure(); tMod = mods[curIndex()];
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (tMode === 'free' || tMode === 'native' || !tMod) return;
    if (e.defaultPrevented && !tMode) { tMode = 'free'; return; }   // np. slider, który sam obsłużył ruch
    var dy = tY - e.touches[0].clientY, dx = tX - e.touches[0].clientX;
    if (!tMode) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { tMode = 'free'; return; }
      tDir = dy > 0 ? 1 : -1;
      if (!anim && wftHandles(tDir)) { tMode = 'free'; return; }   // krok sceny Technologii
      var y0 = window.pageYOffset;
      tMode = anim || tMod.stepper || (tDir > 0 ? y0 >= tMod.end - 2 : y0 <= tMod.snap + 2) ? 'edge' : 'native';
      if (tMode === 'native') return;                             // przeglądarka przewija sama
    }
    e.preventDefault();
    if (!tDone && tDir * dy > 28) {
      tDone = true;
      if (anim) queued = tDir; else edge(tDir);
    }
  }, { passive: false });
  window.addEventListener('touchend', function () { touching = false; tMode = ''; scheduleSettle(); }, { passive: true });
  window.addEventListener('touchcancel', function () { touching = false; tMode = ''; scheduleSettle(); }, { passive: true });

  // dojazd po zatrzymaniu: pozycja między końcem sekcji a początkiem następnej → do bliższej z nich
  var settleT = 0;
  function scheduleSettle() { clearTimeout(settleT); settleT = setTimeout(settle, 160); }
  window.addEventListener('scroll', function () { if (!anim && !sRaf && !touching) scheduleSettle(); }, { passive: true });
  function settle() {
    if (anim || sRaf || touching || html.classList.contains('wft-lock')) return;
    measure();
    var y = window.pageYOffset, i = curIndex(y), m = mods[i], next = mods[i + 1];
    if (!next || m.stepper || y <= m.end + 2) return;
    var gap = next.snap - m.end;
    if (gap <= 4) return;
    if (y - m.end > gap / 2) go(i + 1, 1);
    else {
      html.classList.add('wfs-moving');
      animTo(m.end, 380, function () { html.classList.remove('wfs-moving'); updNext(); });
      if (anim) anim.settle = true;
    }
  }

  /* ---------- klawiatura ---------- */
  window.addEventListener('keydown', function (e) {
    var k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : ((k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0);
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target || {};
    if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName || '') || t.isContentEditable || ownScroller(t)) return;
    if (!anim && wftHandles(dir)) return;
    e.preventDefault();
    if (anim) { queued = dir; return; }
    if (edge(dir)) return;
    var m = mods[curIndex()];
    smoothBy(dir * (/Page| /.test(k) ? window.innerHeight * 0.8 : 120), m.snap, m.end);
  });

  /* ---------- start ---------- */
  var rT = 0;
  function relayout() { clearTimeout(rT); rT = setTimeout(layout, 120); }
  window.addEventListener('resize', relayout);
  window.addEventListener('load', layout);
  document.addEventListener('DOMContentLoaded', layout);
  // stopka i kalendarzyk wczytują się później; „Pokaż więcej” w „O nas” zmienia wysokość
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(relayout);
    CFG.observe.forEach(function (s) { var e = $(s); if (e) ro.observe(e); });
  }
  /* ---------- kotwice: wejście z podstrony (index.html#team) i linki w stopce → sekcja tuż pod menu (29.11) ---------- */
  function hashY(id) {
    var el = id && document.getElementById(id);
    if (!el || !el.offsetHeight || el.closest('.modal')) return null;
    measure();
    var top = docTop(el), i = curIndex(Math.max(0, top - navH()) + 2), m = mods[i];
    if (m.el === el) return m.snap;
    return Math.max(m.snap, Math.min(m.end, Math.round(top - navH())));
  }
  function goHash(id, smooth) {
    var y = hashY(id); if (y === null) return false;
    if (smooth) { html.classList.add('wfs-moving'); animTo(y, DUR, function () { html.classList.remove('wfs-moving'); updNext(); }); }
    else { window.scrollTo(0, y); updNext(); }
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || a.closest('.rd-navbar-nav') || a.hasAttribute('data-toggle') || a.hasAttribute('data-wfc-open')) return;
    var url; try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.pathname !== location.pathname || !url.hash) return;
    if (goHash(decodeURIComponent(url.hash.slice(1)), true)) e.preventDefault();
  });
  if (location.hash) {
    // poprawki po doczytaniu stopki/obrazków — tylko dopóki użytkownik sam nie przewinął
    var hid = decodeURIComponent(location.hash.slice(1)), lastFix = null, fix = function () {
      if (lastFix !== null && Math.abs(window.pageYOffset - lastFix) > 3) return;
      goHash(hid, false); lastFix = window.pageYOffset;
    };
    window.addEventListener('load', function () { fix(); setTimeout(fix, 400); setTimeout(fix, 1200); });
  }

  // dla js/technologia.js: „Pomiń” w scenie/talii → równo na następną (poprzednią) sekcję
  window.WFS = {
    leave: function (el, dir) {
      measure();
      for (var i = 0; i < mods.length; i++) if (mods[i].el === el) {
        if (i + dir < 0 || i + dir >= mods.length) return false;
        stopSmooth(); stopGlide(); go(i + dir, dir); return true;
      }
      return false;
    }
  };

  makeNext();
  if (TECH) html.classList.add('wfs-dark');
  html.classList.add('wfs-on');
})();
