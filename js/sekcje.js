/* Przewijanie strony głównej moduł po module (Adam 28.11.2026). Style: css/sekcje.css
 *
 * Moduły (w kolejności): Start (slider + pasek wpłat) → Konsultacje → Poznaj siebie → Nasze programy →
 * Jesteś psychologiem? + O nas → [w pełnej wersji: #experience, #projects, #pricing] → Zarząd → [#contact-info, #contacts] → stopka.
 *
 *  • Moduł mieszczący się na ekranie: jeden ruch kółkiem / jedno przesunięcie palcem = przejazd do następnego (poprzedniego) modułu.
 *  • Moduł dłuższy od ekranu (Start, Programy, rozwinięte „O nas”, telefon): w środku zwykłe przewijanie; po dojechaniu do końca
 *    pierwszy ruch jest „pusty” (pokazuje podpowiedź, dokąd dalej), dopiero następny przenosi do kolejnego modułu.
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
    measure();
  }

  /* ---------- animowany przejazd ---------- */
  var anim = null;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function animTo(y, dur, done) {
    stopSmooth();
    var from = window.pageYOffset, d = y - from, t0 = performance.now();
    if (anim) cancelAnimationFrame(anim.raf);
    anim = {};
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, Math.round(from + d * ease(p)));
      if (p < 1) anim.raf = requestAnimationFrame(step);
      else { anim = null; if (done) done(); }
    })(t0);
  }
  var armed = 0;          // kierunek (1/-1), w którym następny ruch przenosi od razu; 2 = oba
  var queued = 0;
  function go(i, dir) {
    measure();
    if (i < 0 || i >= mods.length) return;
    var m = mods[i], y = dir > 0 ? m.snap : m.end;
    hideHint();
    html.classList.add('wfs-moving');
    animTo(y, DUR, function () {
      html.classList.remove('wfs-moving');
      armed = 2; edgeHit = 0;
      var q = queued; queued = 0;
      if (q) edge(q);
    });
  }
  function edge(dir) {
    // ruch na granicy modułu (albo w module mieszczącym się na ekranie)
    measure();
    var y = window.pageYOffset, i = curIndex(y), m = mods[i];
    var atEnd = dir > 0 ? y >= m.end - 2 : y <= m.snap + 2;
    if (!atEnd) return false;
    if (dir > 0 && i === mods.length - 1) return true;
    if (dir < 0 && i === 0) return y <= 2;
    if (armed === 2 || armed === dir) { go(i + dir, dir); return true; }
    armed = dir; showHint(dir, mods[i + dir]);
    return true;
  }

  /* ---------- podpowiedź na granicy ---------- */
  var hint = null, hintT = 0;
  function showHint(dir, m) {
    if (!m) return;
    if (!hint) { hint = document.createElement('div'); hint.className = 'wfs-hint'; hint.setAttribute('aria-hidden', 'true'); document.body.appendChild(hint); }
    var name = NAMES[m.id] || (m.id === 'start' ? 'Początek strony' : '');
    hint.innerHTML = (dir > 0 ? '<span>Przewiń jeszcze raz</span><b>' + name + ' ↓</b>' : '<span>Przewiń jeszcze raz</span><b>↑ ' + name + '</b>');
    hint.className = 'wfs-hint wfs-hint--' + (dir > 0 ? 'down' : 'up');
    hint.style.top = dir < 0 ? (navH() + 14) + 'px' : '';
    void hint.offsetWidth; hint.classList.add('is-on');
    clearTimeout(hintT); hintT = setTimeout(hideHint, 1800);
  }
  function hideHint() { if (hint) hint.classList.remove('is-on'); }

  /* ---------- płynne przewijanie w środku modułu (kółko / gładzik) ---------- */
  var sTarget = null, sRaf = 0;
  function stopSmooth() { if (sRaf) cancelAnimationFrame(sRaf); sRaf = 0; sTarget = null; }
  function smoothBy(dy, lo, hi) {
    if (sTarget === null) sTarget = window.pageYOffset;
    sTarget = Math.max(lo, Math.min(hi, sTarget + dy));
    if (!sRaf) sRaf = requestAnimationFrame(function tick() {
      var y = window.pageYOffset, d = sTarget - y;
      if (Math.abs(d) < 1) { window.scrollTo(0, sTarget); sRaf = 0; sTarget = null; return; }
      window.scrollTo(0, y + d * 0.22);
      sRaf = requestAnimationFrame(tick);
    });
    return sTarget;
  }

  /* czy zdarzenie dotyczy czegoś, co przewija się samo (okna, czat, modale)? */
  function ownScroller(t) {
    if (document.body.classList.contains('modal-open') || html.style.overflow === 'hidden' && !html.classList.contains('wfs-moving')) return true;
    for (var el = t; el && el !== document.body && el !== html; el = el.parentElement) {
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
    if (anim) { if (fresh && !wUsed) { wUsed = true; queued = dir; } return; }
    if (wUsed) return;
    measure();
    var y = sTarget !== null ? sTarget : window.pageYOffset, m = mods[curIndex(window.pageYOffset)];
    var atEnd = dir > 0 ? y >= m.end - 2 : y <= m.snap + 2;
    if (atEnd) {
      if (!fresh) return;                  // reszta bezwładności po dojechaniu do końca — nic
      wUsed = true; stopSmooth(); edge(dir); return;
    }
    armed = 0;
    var t = smoothBy(dy, m.snap, m.end);
    if ((dir > 0 && t >= m.end - 1) || (dir < 0 && t <= m.snap + 1)) wUsed = true;   // dojechaliśmy w tym ruchu — następny ruch będzie „pusty”
  }, { passive: false });

  /* ---------- palec ---------- */
  var tY = null, tX = 0, tMode = '', tDir = 0, tMod = null, touching = false, relT = 0;
  window.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { tY = null; return; }
    tY = e.touches[0].clientY; tX = e.touches[0].clientX; tMode = ''; tDir = 0; touching = true;
    if (ownScroller(e.target)) { tMode = 'free'; return; }
    measure(); tMod = mods[curIndex()];
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (tY === null || tMode === 'free') return;
    if (anim) { e.preventDefault(); return; }
    var dy = tY - e.touches[0].clientY, dx = tX - e.touches[0].clientX;
    if (!tMode) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { tMode = 'free'; return; }
      tDir = dy > 0 ? 1 : -1;
      var y = window.pageYOffset;
      tMode = (tDir > 0 ? y >= tMod.end - 2 : y <= tMod.snap + 2) ? 'edge' : 'scroll';
    }
    if (tMode === 'edge') {
      e.preventDefault();
      if (tDir * dy > 28 && !tUsedEdge) { tUsedEdge = true; edge(tDir); }
      return;
    }
    // zwykłe przewijanie w module — nie dalej niż do jego granicy
    var yy = window.pageYOffset;
    if ((dy > 0 && yy >= tMod.end - 1) || (dy < 0 && yy <= tMod.snap + 1)) { e.preventDefault(); clampTo(dy > 0 ? tMod.end : tMod.snap); }
    else armed = 0;
  }, { passive: false });
  var tUsedEdge = false;
  window.addEventListener('touchstart', function () { tUsedEdge = false; }, { passive: true });
  window.addEventListener('touchend', function () { tY = null; touching = false; relT = Date.now(); }, { passive: true });

  // bezwładność po puszczeniu palca nie może przejechać za granicę modułu
  var edgeHit = 0;
  function clampTo(y) {
    if (Math.abs(window.pageYOffset - y) > 1) {
      html.style.overflow = 'hidden';
      window.scrollTo(0, y);
      setTimeout(function () { html.style.overflow = ''; }, 300);
    }
    armed = 0;
  }
  window.addEventListener('scroll', function () {
    if (anim || !tMod || (!touching && Date.now() - relT > 1600)) return;
    var y = window.pageYOffset;
    if (y > tMod.end + 1) clampTo(tMod.end);
    else if (y < tMod.snap - 1) clampTo(tMod.snap);
  }, { passive: true });

  /* ---------- klawiatura ---------- */
  window.addEventListener('keydown', function (e) {
    var k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : ((k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0);
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target || {};
    if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName || '') || t.isContentEditable || ownScroller(t)) return;
    e.preventDefault();
    if (anim) { queued = dir; return; }
    measure();
    var y = window.pageYOffset, m = mods[curIndex(y)];
    if (dir > 0 ? y >= m.end - 2 : y <= m.snap + 2) { armed = 2; edge(dir); return; }
    var stepPx = /Page| /.test(k) ? window.innerHeight * 0.8 : 120;
    smoothBy(dir * stepPx, m.snap, m.end);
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
  html.classList.add('wfs-on');
})();
