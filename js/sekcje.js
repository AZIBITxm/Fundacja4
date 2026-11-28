/* Przewijanie strony głównej moduł po module (Adam 28.11.2026). Style: css/sekcje.css
 *
 * Moduły (w kolejności): Start (slider + pasek wpłat) → Konsultacje → Poznaj siebie → Nasze programy →
 * Jesteś psychologiem? + O nas → [w pełnej wersji: #experience, #projects, #pricing] → Zarząd → [#contact-info, #contacts] → stopka.
 *
 *  • Moduł mieszczący się na ekranie: jeden ruch kółkiem / jedno przesunięcie palcem = przejazd do następnego (poprzedniego) modułu.
 *  • Moduł dłuższy od ekranu (Start, Programy, rozwinięte „O nas”, telefon): w środku zwykłe przewijanie; po dojechaniu do końca
 *    następny ruch od razu przenosi dalej (29.11, Adam: bez „pustego” ruchu). Końcówka ruchu, który dojechał do krawędzi, nie przerzuca.
 *  • Po dojechaniu do końca sekcji na dole pojawia się przezroczysty przycisk z nazwą następnej sekcji (.wfs-next).
 *  • Telefon: strona jedzie za palcem i sama wyhamowuje, miękko stając na granicy modułu (bez cofania = bez podskakiwania).
 *  • Każdy moduł zaczyna się tuż pod przypiętym menu. W górę działa odwrotnie (lądujemy na końcu poprzedniego modułu).
 *  • Na komputerze moduły, które mają się mieścić na jednym ekranie, są w razie potrzeby lekko pomniejszane (zoom).
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var STARTS = ['#services', '#poznaj-sec', '#programy', '#join', '#experience', '#projects', '#pricing', '#team', '#contact-info', '#contacts', '#footer-placeholder'];
  var NAMES = { services: 'Konsultacje', 'poznaj-sec': 'Poznaj siebie', programy: 'Nasze programy', join: 'Dołącz do nas · O nas',
    experience: 'Doświadczenie', projects: 'Projekty', pricing: 'Wsparcie', team: 'Zarząd', 'contact-info': 'Kontakt', contacts: 'Formularz', 'footer-placeholder': 'Kontakt' };
  // część modułu, która ma się zmieścić na jednym ekranie komputera (do dolnej krawędzi tego elementu)
  var FIT = { services: '#services .wf-help-row', 'poznaj-sec': '#poznaj-siebie', programy: '.wfp3__dots', join: '#about .parallax-content', team: '#team .row' };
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

  /* ---------- moduły: granice ---------- */
  function measure() {
    var els = [];
    STARTS.forEach(function (s) { var e = $(s); if (visible(e)) els.push(e); });
    els.sort(function (a, b) { return docTop(a) - docTop(b); });
    var nh = navH(), vh = window.innerHeight, my = maxY();
    mods = [{ el: null, id: 'start', start: 0 }].concat(els.map(function (e) { return { el: e, id: e.id, start: docTop(e) }; }));
    mods.forEach(function (m, i) {
      var next = mods[i + 1];
      m.snap = i === 0 ? 0 : Math.min(my, Math.max(0, Math.round(m.start - nh)));
      m.end = next ? Math.round(next.start - vh) : my;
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

  /* ---------- pełny ekran i dopasowanie (komputer) ---------- */
  function layout() {
    var vh = window.innerHeight, nh = navH(), avail = vh - nh;
    html.style.setProperty('--wfs-h', avail + 'px');
    var join = $('#join');
    html.style.setProperty('--wfs-join', (join ? join.offsetHeight : 0) + 'px');
    Object.keys(FIT).forEach(function (id) {
      var sec = document.getElementById(id), part = $(FIT[id]);
      if (!sec || !part || !visible(sec)) return;
      // pomniejszamy tylko treść pod nagłówkiem — nagłówki sekcji zostają w jednym rozmiarze
      var box = sec.querySelector(':scope > .container, :scope > .container-fluid') || sec;
      if (id === 'services') box = $('#services .wf-help-row') || box;
      if (id === 'join') box = $('#about .parallax-content') || box;
      var cur = parseFloat(box.style.zoom) || 1, z = 1;
      // rozwinięte „O nas” i telefon/tablet — bez pomniejszania, zwykłe przewijanie
      if (desktop() && !(id === 'join' && $('#about.about-open'))) {
        // wysokość „naturalna” = zmierzona / obecny zoom (bez zdejmowania zoomu — inaczej ResizeObserver kręciłby się w kółko)
        var boxTop = docTop(box), pre = boxTop - docTop(sec);
        var post = box === sec ? 0 : parseFloat(getComputedStyle(sec).paddingBottom) || 0;
        var need = (docTop(part) + part.getBoundingClientRect().height - boxTop) / cur + 8;
        var room = avail - pre - post;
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
    stopSmooth(); stopGlide();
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
    if (!(dir > 0 ? y >= m.end - 2 : y <= m.snap + 2)) return false;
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
      if (i < mods.length - 1 && y >= m.end - 2) {
        show = true;
        if (nextIdx !== i + 1) {
          nextIdx = i + 1;
          var n = mods[nextIdx], name = NAMES[n.id] || 'Dalej';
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
    if (document.body.classList.contains('modal-open') || html.style.overflow === 'hidden') return true;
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
    e.preventDefault();
    var now = Date.now(), a = Math.abs(dy);
    var fresh = now - wLast > 160 || dir !== wDir || (a > wAbs * 1.8 && a > 20 && now - wAt > 220);
    wLast = now; wAbs = a; wDir = dir;
    if (fresh) { wUsed = false; wAt = now; }
    stopGlide();
    if (anim) { if (fresh && !wUsed) { wUsed = true; queued = dir; } return; }
    if (wUsed) return;
    measure();
    var y = sTarget !== null ? sTarget : window.pageYOffset, m = mods[curIndex(window.pageYOffset)];
    if (dir > 0 ? y >= m.end - 2 : y <= m.snap + 2) {
      if (!fresh) return;                  // końcówka bezwładności po dojechaniu do krawędzi — nie przerzuca dalej
      wUsed = true; stopSmooth(); edge(dir); return;
    }
    var t = smoothBy(dy, m.snap, m.end);
    if ((dir > 0 && t >= m.end - 1) || (dir < 0 && t <= m.snap + 1)) wUsed = true;   // dojechał w tym ruchu — dalej dopiero nowym ruchem
  }, { passive: false });

  /* ---------- palec: strona jedzie za palcem, po puszczeniu sama wyhamowuje i miękko staje na granicy modułu
     (bez przewijania przeglądarki — dzięki temu nic nie „podskakuje” na granicy) ---------- */
  var tY = 0, tX = 0, tMode = '', tDir = 0, tMod = null, tFrom = 0, tSamples = [], tDone = false, glide = 0;
  function stopGlide() { if (glide) cancelAnimationFrame(glide); glide = 0; }
  window.addEventListener('touchstart', function (e) {
    tMode = '';
    if (e.touches.length !== 1) { tMode = 'free'; return; }
    tY = e.touches[0].clientY; tX = e.touches[0].clientX; tDir = 0; tDone = false; tSamples = [];
    if (ownScroller(e.target)) { tMode = 'free'; return; }
    stopGlide(); stopSmooth();
    measure(); tMod = mods[curIndex()]; tFrom = window.pageYOffset;
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (tMode === 'free' || !tMod) return;
    if (e.defaultPrevented && !tMode) { tMode = 'free'; return; }   // np. slider, który sam obsłużył ruch
    var cy = e.touches[0].clientY, dy = tY - cy, dx = tX - e.touches[0].clientX;
    if (!tMode) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { tMode = 'free'; return; }
      tDir = dy > 0 ? 1 : -1;
      var y0 = window.pageYOffset;
      tMode = anim || (tDir > 0 ? y0 >= tMod.end - 2 : y0 <= tMod.snap + 2) ? 'edge' : 'scroll';
    }
    e.preventDefault();
    if (tMode === 'edge') {
      if (!tDone && tDir * dy > 28) {
        tDone = true;
        if (anim) queued = tDir; else edge(tDir);
      }
      return;
    }
    if (anim) return;
    var y = Math.max(tMod.snap, Math.min(tMod.end, tFrom + dy));
    window.scrollTo(0, y);
    var now = performance.now();
    tSamples.push([now, y]);
    while (tSamples.length > 2 && now - tSamples[0][0] > 100) tSamples.shift();
  }, { passive: false });
  window.addEventListener('touchend', function () {
    var mode = tMode; tMode = '';
    if (mode !== 'scroll' || anim) return;
    // prędkość z ostatnich ~100 ms → wyhamowanie jak w telefonie, zakończone miękko na granicy modułu
    var s = tSamples, v = 0;
    if (s.length > 1) { var a = s[0], b = s[s.length - 1]; if (b[0] - a[0] > 8 && performance.now() - b[0] < 80) v = (b[1] - a[1]) / (b[0] - a[0]); }
    if (Math.abs(v) < 0.15) return;
    var from = window.pageYOffset, dist = v * 330;
    var target = Math.max(tMod.snap, Math.min(tMod.end, from + dist));
    if (Math.abs(target - from) < 2) return;
    var part = Math.abs(target - from) / Math.abs(dist);
    var dur = Math.max(260, (400 + 1000 * Math.min(1, Math.abs(v) / 2.5)) * Math.sqrt(part));
    var t0 = performance.now(), d = target - from;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, Math.round(from + d * easeOut(p)));
      glide = p < 1 ? requestAnimationFrame(step) : 0;
    })(t0);
  }, { passive: true });
  window.addEventListener('touchcancel', function () { tMode = ''; }, { passive: true });

  /* ---------- klawiatura ---------- */
  window.addEventListener('keydown', function (e) {
    var k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : ((k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0);
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target || {};
    if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName || '') || t.isContentEditable || ownScroller(t)) return;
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
    ['#services', '#programy', '#about', '#team', '#footer-placeholder'].forEach(function (s) { var e = $(s); if (e) ro.observe(e); });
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

  makeNext();
  html.classList.add('wfs-on');
})();
