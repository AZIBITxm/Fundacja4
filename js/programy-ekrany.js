/* Podstrony programów jako osobne ekrany (Adam 29.11.2026): program-dla-rodzicow.html i program-rodzic-nie-jestes-sam.html.
 * Style: css/programy-ekrany.css. To osobny silnik — strona główna i Technologia mają js/ekrany.js i tego pliku nie wczytują.
 *
 *  • Treść zostaje w HTML; skrypt przenosi ją na ekrany (musi się wykonać PRZED js/rodzic.js).
 *  • Jeden ruch = jeden krok albo ekran. Ruchy w trakcie animacji trafiają do kolejki i są wykonywane szybciej — nic nie przepada.
 *  • Treść ekranu jest widoczna bez animacji; animacje wejścia tylko ją ożywiają (bez trwałego „ukryte, dopóki…”).
 *  • Talia/kroki: pole `cards` ekranu. Pełne treści w oknie (window-sheet), „wstecz” zamyka okno.
 *  • ?ekrany=0 = zwykła strona.
 *  • Wykresy: liczby wyłącznie z pl/zrodla-programu.html; nie dopisywać nowych bez źródła.
 */
(function () {
  'use strict';
  if (/[?&]ekrany=0\b/.test(location.search)) return;
  var html = document.documentElement, body = document.body;
  var main = document.querySelector('main.wfl-page');
  if (!main) return;
  // arkusz stylów się nie wczytał (słaba sieć)? — zostaje zwykła strona zamiast rozsypanych ekranów
  if (getComputedStyle(html).getPropertyValue('--wfx-css').trim() !== '1') return;
  var NJS = main.classList.contains('wfr-page');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CAN = !!Element.prototype.animate && !reduce;
  var DUR = NJS ? 780 : 680, FAST = 240;
  var EASE = 'cubic-bezier(.65, 0, .35, 1)', SOFT = 'cubic-bezier(.2, .7, .3, 1)';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function h(tag, cls, inner) { var e = document.createElement(tag); if (cls) e.className = cls; if (inner) e.innerHTML = inner; return e; }
  function phone() { return window.innerWidth < 768; }
  function desktop() { return window.innerWidth >= 992 && window.innerHeight >= 480; }
  function put(box) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) box.appendChild(arguments[i]); return box; }
  function btn(cls, inner) { var b = h('button', cls, inner); b.type = 'button'; return b; }

  var defs = [];
  function slide(name, els, o) { o = o || {}; o.name = name; o.els = els.filter(Boolean); defs.push(o); return o; }
  function panel(cls) { return h('div', 'wfx-panel ' + (cls || '')); }
  function head2(text, sub) { return h('h2', '', text + (sub ? ' <small>' + sub + '</small>' : '')); }

  /* ---------- wykresy ---------- */
  function cyt(k) { return '<a class="wfp-cyt" href="zrodla-programu.html#' + k + '">[' + k.replace('-', '.') + ']</a>'; }
  function pl(v) { return String(v).replace('.', ','); }
  function spaced(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function bar(label, v, max, cls) {
    return '<div class="wfx-bar ' + (cls || '') + '"><span class="wfx-bar__l">' + label + '</span><span class="wfx-bar__t"><i style="width:' + (v / max * 100).toFixed(2) + '%"></i></span><b>' + pl(v) + '</b></div>';
  }
  function count(n) { return '<b class="wfx-count" data-n="' + n + '">' + spaced(n) + '</b>'; }
  function chartFilms() {
    return h('figure', 'wfx-chart', '<figcaption>Krótkie filmy: im więcej, tym słabiej ' + cyt('B1-11') + '</figcaption>' +
      '<p class="wfx-chart__s">Siła związku (wartość |r|) między oglądaniem krótkich filmów a gorszym wynikiem</p>' +
      bar('Kontrola hamowania', 0.41, 0.5) + bar('Uwaga', 0.38, 0.5) + bar('Funkcjonowanie poznawcze ogółem', 0.34, 0.5) + bar('Zdrowie psychiczne', 0.21, 0.5) +
      '<p class="wfx-nums"><span>' + count(71) + ' badań</span><span>' + count(98299) + ' uczestników</span></p>' +
      '<p class="wfx-chart__n">Badanie pokazuje związek, nie przyczynę.</p>');
  }
  function chartSleep() {
    function pair(l, a, b) { return '<div class="wfx-pair"><p>' + l + '</p>' + bar('Korzystanie przed snem', a, 3) + bar('Sam telefon w sypialni', b, 3, 'is-b') + '</div>'; }
    return h('figure', 'wfx-chart wfx-chart--sleep', '<figcaption>Urządzenie przenośne a sen dziecka ' + cyt('B2-6') + '</figcaption>' +
      '<p class="wfx-chart__s">Iloraz szans. Kreska = 1, czyli brak różnicy; im dłuższy pasek za kreską, tym częściej kłopot.</p>' +
      '<p class="wfx-leg"><span><i></i>korzystanie przed snem</span><span class="is-b"><i></i>samo urządzenie w sypialni</span></p>' +
      pair('Za krótki sen', 2.17, 1.79) + pair('Gorsza jakość snu', 1.46, 1.53) + pair('Nadmierna senność w ciągu dnia', 2.72, 2.27) +
      '<p class="wfx-nums"><span>' + count(20) + ' badań</span><span>' + count(125198) + ' dzieci w wieku 6–19 lat</span></p>' +
      '<p class="wfx-chart__n">Badanie pokazuje związek, nie przyczynę.</p>');
  }
  function chartNorms() {
    return h('figure', 'wfx-chart wfx-chart--ring', '<figcaption>Krzywda czy umowa? ' + cyt('B5-6') + '</figcaption>' +
      '<div class="wfx-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="50" pathLength="100"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100" style="stroke-dasharray:83 100"/></svg><b>83%</b></div>' +
      '<p class="wfx-chart__s">W 83% przypadków przedszkolaki oceniały zdarzenie tak samo jak badacze — jako sprawę moralną albo umowną.</p>');
  }
  function chartMove() {
    return h('figure', 'wfx-chart', '<figcaption>Ćwiczenia a funkcje wykonawcze przy ADHD ' + cyt('B6-4') + '</figcaption>' +
      '<p class="wfx-chart__s">Wielkość efektu ćwiczeń u dzieci i młodzieży z ADHD</p>' +
      bar('Elastyczność poznawcza', 0.78, 1) + bar('Kontrola hamowania', 0.76, 1) + bar('Funkcje wykonawcze ogółem', 0.61, 1) +
      '<p class="wfx-nums"><span>' + count(15) + ' badań w metaanalizie</span></p>' +
      '<p class="wfx-chart__n">Badanie nie porównuje ćwiczeń z lekami i nie potwierdza, że ruch może je zastąpić.</p>');
  }
  function chartSelf() {
    return h('figure', 'wfx-chart wfx-chart--line', '<figcaption>Nadmierna kontrola a samoregulacja ' + cyt('B7-3') + '</figcaption>' +
      '<ol class="wfx-ages"><li><b>2 lata</b>nadmierna kontrola rodzica podczas zabawy i zadań</li><li><b>5 lat</b>wiązała się ze słabszą regulacją emocji i kontrolą hamowania</li><li><b>10 lat</b>te z kolei — z większą liczbą problemów emocjonalnych i szkolnych</li></ol>' +
      '<p class="wfx-nums"><span>' + count(422) + ' dzieci</span><span>' + count(8) + ' lat obserwacji</span></p>');
  }
  var ART = {
    3: '<svg viewBox="0 0 240 180"><path class="d" pathLength="1" d="M30 30h110a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16H76l-26 22v-22H30a16 16 0 0 1-16-16V46a16 16 0 0 1 16-16z"/><path class="d d2" pathLength="1" d="M176 74h34a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14h-8v20l-24-20h-46a14 14 0 0 1-14-14v-2"/><circle class="p" cx="60" cy="68" r="5"/><circle class="p p2" cx="85" cy="68" r="5"/><circle class="p p3" cx="110" cy="68" r="5"/></svg>',
    4: '<svg viewBox="0 0 240 180"><circle class="d" pathLength="1" cx="88" cy="48" r="26"/><path class="d" pathLength="1" d="M40 160v-24a48 48 0 0 1 96 0v24"/><circle class="d d2" pathLength="1" cx="168" cy="92" r="18"/><path class="d d2" pathLength="1" d="M136 160a32 32 0 0 1 64 0"/><circle class="p" cx="128" cy="66" r="5"/><circle class="p p2" cx="142" cy="76" r="5"/></svg>',
    6: '<svg viewBox="0 0 240 180"><path class="d" pathLength="1" d="M120 156S36 108 36 62a42 42 0 0 1 84-12 42 42 0 0 1 84 12c0 46-84 94-84 94z"/><path class="d d2" pathLength="1" d="M18 92h62l16-30 24 56 18-26h84"/></svg>'
  };

  /* ---------- ekrany: Technoferencja ---------- */
  function buildTech() {
    slide('Początek', [$('.wfl-hero', main)], { top: true });

    var dk = $('#dla-kogo'), dkP = dk.lastElementChild;
    $$('.wfl-facts li', dk).forEach(function (li, i) {
      if (!i) li.insertBefore(h('span', 'wfx-clock', '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="20" pathLength="100"/><circle class="fg" cx="24" cy="24" r="20" pathLength="100"/><path d="M24 12v12l8 5"/></svg>'), li.firstChild);
    });
    slide('Dla kogo', [dk]);
    slide('Jak wygląda spotkanie', [put(panel('wfx-quiet'), head2('Jak wygląda spotkanie'), dkP)]);

    var oc = $('#o-czym'), bloki = $$('.wfl-blok', oc), closing = $('.wfl-closing', oc);
    var ring = h('nav', 'wfx-seven'); ring.setAttribute('aria-label', 'Części programu');
    bloki.forEach(function (b, i) {
      var a = h('a', '', '<span>' + (i + 1) + '</span><em>' + $('h3', b).textContent + '</em>'); a.href = '#' + b.id; ring.appendChild(a);
    });
    var cards = bloki.map(function (b, i) {
      var n = i + 1, c = h('div', 'wfx-card wfx-part'), left = h('div', 'wfx-part__l'), right = h('div', 'wfx-part__r');
      put(left, $('.wfl-blok__no', b), $('h3', b), $('ul', b));
      var fact = $('.wfl-fact', b), ch = n === 5 ? chartNorms() : (n === 7 ? chartSelf() : null);
      put(right, fact, ch);
      if (fact || ch) {
        right.classList.add('wfx-more');
        var o = btn('wfd-btn wfd-btn--primary wfx-open', 'Zobacz badania'); o.addEventListener('click', function () { win($('h3', left).textContent, right, { origin: o, cards: cards, i: i }); });
        left.appendChild(o);
      } else right.appendChild(h('div', 'wfx-art', ART[n] || ''));
      put(b, left, right); put(c, b); c.style.setProperty('--n', '"' + n + '"');
      return c;
    });
    slide('Treść programu', [put(oc, ring)]);
    slide('Siedem części programu', [], { cards: cards, kind: 'deck' });
    slide('Po spotkaniu', [put(panel('wfx-quiet'), head2('Po spotkaniu'), closing)]);

    var poj = $('#pojecia'), items = $$('.wfl-glossary > div', poj).map(function (d) {
      var b = btn('wfx-flip', '<span class="wfx-flip__in"><span class="wfx-flip__f"><strong></strong><em>odwróć kartę</em></span><span class="wfx-flip__b"></span></span>');
      $('strong', b).textContent = $('dt', d).textContent; $('.wfx-flip__b', b).textContent = $('dd', d).textContent;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.classList.toggle('is-back'))); });
      return b;
    });
    var det = $('details', poj); if (det) det.remove();
    var g1 = h('div', 'wfx-flips wfx-side'), g2 = h('div', 'wfx-flips wfx-side');
    items.forEach(function (b, i) { (i < 7 ? g1 : g2).appendChild(b); });
    slide('Pojęcia', [put(poj, g1)]);
    slide('Pojęcia, część druga', [put(panel(), head2('Pojęcia, o których mówimy', '2 z 2'), g2)]);

    slide('Telefon a sen', [put(panel(), head2('Liczby z badań'), chartSleep())]);
    slide('Krótkie filmy i ruch', [put(panel(), head2('Liczby z badań'), put(h('div', 'wfx-two wfx-side'), chartFilms(), chartMove()))]);
    slide('Badania naukowe', [$('#zrodla')], { quiet: true });
    slide('Pełna dokumentacja', [$('#dokumentacja')]);
    slide('Zgłoszenie', [$('#zgloszenie')], { form: true });
  }

  /* ---------- ekrany: Nie jesteś sam ---------- */
  function buildNjs() {
    slide('Początek', [$('.wfl-hero', main)], { top: true });
    var dk = $('#dla-kogo'), cf = $('.wfr-cf', dk);
    slide('Dla kogo', [dk], { quiet: true });
    slide('Dla kogo jest program', [put(panel('wfx-cf'), head2('Dla kogo jest ten program?'), cf)]);

    var jp = $('#jak-pomagamy'), areas = $$('.wfr-area', jp), shelf = $('.wfr-shelf', jp);
    var cards = areas.map(function (a, i) {
      var c = h('div', 'wfx-card wfx-area'), accs = $('.wfr-accs', a), full = h('div', 'wfx-full'), list = h('ul', 'wfx-area__list');
      var kids = [].slice.call(a.children), firstP = null;
      kids.forEach(function (k) {
        if (k.classList.contains('wfr-area__head') || k.classList.contains('wfr-area__motto')) return;
        if (!firstP && k.tagName === 'P') { firstP = k; k.classList.add('wfx-area__p'); return; }
        full.appendChild(k);
      });
      $$('summary', accs).forEach(function (s) { var li = h('li'); li.innerHTML = s.innerHTML; list.appendChild(li); });
      var title = $('h3', a).textContent;
      var o = btn('wfd-btn wfx-open', '<span class="wfx-d">Przeczytaj całość</span><span class="wfx-m">Otwórz obszar</span>');
      o.addEventListener('click', function () { win(title, full, { origin: o, cards: cards, i: i, color: a.getAttribute('style'), lead: firstP }); });
      put(a, list, o, full); put(c, a);
      return c;
    });
    if (shelf) shelf.remove();
    slide('Jak pomagamy', [jp]);
    slide('Pięć obszarów wsparcia', [], { cards: cards, kind: 'deck' });

    var ju = $('#jak-uzyskac'), steps = $('.wfr-steps', ju), note = $('.wfr-note', ju);
    ju.classList.add('wfx-media');
    slide('Jak uzyskać pomoc', [ju]);
    slide('Cztery kroki', [put(panel('wfx-steps'), head2('Cztery kroki'), steps, note)], { cards: $$('.wfr-step', steps), kind: 'steps', steps: steps });

    var po = $('#podejscie'), rules = $('.wfr-rules', po);
    po.classList.add('wfx-media');
    rules.classList.add('wfx-side');
    slide('Nasze podejście', [po]);
    slide('Cztery zasady', [put(panel(), head2('Nasze podejście', 'cztery zasady'), rules)]);

    var op = $('#o-programie'), goals = $('.wfr-goals', op), gul = $('ul', goals);
    var gb = btn('wfd-btn wfd-btn--primary wfx-goals-open', 'Nasze cele');
    gb.addEventListener('click', function () { win('Nasze cele', goals, { origin: gb }); });
    $('.wfr-about', op).firstElementChild.appendChild(gb);
    if (gul) gul.classList.add('wfx-ticks');
    slide('O programie', [op]);
    var py = $('#pytania');
    $$('.wfr-acc', py).forEach(function (d) {
      $('summary', d).addEventListener('click', function (e) {
        if (!phone()) return;
        e.preventDefault(); e.stopImmediatePropagation();
        win($('summary', d).textContent, $('.wfr-acc__body', d).cloneNode(true), { origin: $('summary', d), clone: true });
      }, true);
    });
    slide('Pytania', [py]);
    slide('Napisz do nas', [$('#zgloszenie')], { form: true });
  }

  if (NJS) buildNjs(); else buildTech();
  slide('Kontakt', [$('#footer-placeholder')], { foot: true });

  /* ---------- budowa ---------- */
  var SCOPE = 'wfd-page wfp-page wfl-page wfr-page';
  var deck = h('div', SCOPE); deck.id = 'wfx';
  var playing = $$('video').filter(function (v) { return !v.paused || v.autoplay; });
  var slides = defs.map(function (cfg, i) {
    var el = h('div', 'wfx-slide' + (cfg.top ? ' wfx-slide--top' : '') + (cfg.foot ? ' wfx-slide--foot' : '') + (cfg.form ? ' wfx-slide--form' : '') +
      (cfg.quiet ? ' wfx-slide--quiet' : '') + (cfg.kind ? ' wfx-slide--' + cfg.kind : '') + (i % 2 ? ' is-alt' : ''));
    var inn = h('div', 'wfx-in' + (cfg.top || cfg.foot ? '' : ' wfp-text wfl-text'));
    cfg.els.forEach(function (e) { inn.appendChild(e); });
    if (cfg.kind === 'deck') { var st = h('div', 'wfx-stack'); cfg.cards.forEach(function (c) { st.appendChild(c); }); inn.appendChild(st); }
    if (cfg.cards) {
      var pg = h('div', 'wfx-prog'); pg.setAttribute('aria-hidden', 'true');
      cfg.cards.forEach(function () { pg.appendChild(h('i')); }); cfg.prog = pg; inn.appendChild(pg);
    }
    el.appendChild(inn); deck.appendChild(el);
    return { el: el, inn: inn, cfg: cfg, cards: cfg.cards || null, k: 0, i: i };
  });
  // przewijanie w bok (telefon): podpowiedź „1 / n”
  $$('.wfx-side', deck).forEach(function (s) {
    var n = s.children.length, hint = h('p', 'wfx-hint', '‹ przesuń w bok › <b>1 / ' + n + '</b>');
    s.parentNode.insertBefore(hint, s.nextSibling);
    s.addEventListener('scroll', function () {
      var w = s.children[0].getBoundingClientRect().width || 1;
      $('b', hint).textContent = Math.min(n, Math.round(s.scrollLeft / (w + 12)) + 1) + ' / ' + n;
    }, { passive: true });
  });
  body.appendChild(deck);
  html.classList.add('wfe-on', 'wfx-on');
  if (NJS) html.classList.add('wfx-njs');
  playing.forEach(function (v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });

  /* ---------- menu ---------- */
  var nav = $('.rd-navbar');
  function navH() {
    var p = $('.rd-navbar-panel'), x = 0;
    if (window.innerWidth < 992 && p) x = p.offsetHeight;
    else if (nav) x = ($('.rd-navbar-main-outer') || nav).offsetHeight;
    return x > 20 && x < 140 ? x : (window.innerWidth >= 992 ? 77 : 56);
  }
  function navState(i) {
    var solid = i > 0 || window.innerWidth < 992;
    body.classList.toggle('navbar-scrolled', i > 0);
    if (nav) { nav.classList.toggle('rd-navbar--transparent', !solid); nav.classList.toggle('wfe-solid', i > 0); nav.classList.toggle('rd-navbar--is-stuck', i > 0); }
    html.style.setProperty('--wfe-nav', navH() + 'px');
    $$('a', dots).forEach(function (a) { a.classList.toggle('is-on', +a.getAttribute('data-i') === i); });
  }

  /* ---------- spis treści ---------- */
  var dots = h('nav', 'wfx-dots'); dots.setAttribute('aria-label', 'Na tej stronie');
  slides.forEach(function (s, i) { dots.appendChild(tocLink(s, i)); });
  function tocLink(s, i) {
    var a = h('a', '', '<span></span><i aria-hidden="true"></i>'); a.href = '#'; a.setAttribute('data-i', i);
    $('span', a).textContent = s.cfg.name;
    a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (stack) closeWin(function () { goTo(i, { top: true }); }); else goTo(i, { top: true }); });
    return a;
  }
  body.appendChild(dots);
  var spis = btn('wfx-spis', 'Spis');
  spis.addEventListener('click', function () {
    var l = h('div', 'wfx-toc'); slides.forEach(function (s, i) { var a = tocLink(s, i); if (i === cur) a.classList.add('is-on'); l.appendChild(a); });
    win('Na tej stronie', l, { origin: spis, clone: true });
  });
  body.appendChild(spis);

  /* ---------- dopasowanie wysokości ---------- */
  function scOf(s) { return s.cfg.kind === 'deck' ? s.cards[s.k] : s.el; }
  function canScroll(s, dir) {
    var sc = scOf(s);
    return dir > 0 ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 6 : sc.scrollTop > 6;
  }
  function shrink(box, over, min) {   // pomniejsza box, aż przestanie wystawać (lub do min)
    box.style.zoom = '';
    for (var k = 0, z = 1; k < 4; k++) {
      var o = over(); if (o <= 1.0005) return;
      z = Math.max(min, z / o * 0.995); box.style.zoom = z.toFixed(3);
      if (z <= min) return;
    }
  }
  function fit(s) {
    if (s.cfg.foot) return;
    if (s.cfg.kind === 'deck') {
      s.cards.forEach(function (c) { var b = c.firstElementChild; shrink(b, function () { return c.scrollHeight / Math.max(1, c.clientHeight); }, desktop() ? 0.66 : 0.82); });
      return;
    }
    if (s.cfg.form && !desktop()) { s.inn.style.zoom = ''; return; }
    var box = s.cfg.top ? $('.wfd-hero__inner', s.el) : $('.wfx-panel, .wfl-sec', s.inn); if (!box) return;
    shrink(box, function () { return s.el.scrollHeight / Math.max(1, s.el.clientHeight); }, s.cfg.form ? 0.6 : (desktop() ? 0.68 : 0.78));
  }

  /* ---------- przycisk „następny ekran” ---------- */
  var nextBtn = btn('wfs-next', '<span class="wfs-next__lbl"></span><span class="wfs-next__arr" aria-hidden="true">↓</span>');
  nextBtn.tabIndex = -1;
  nextBtn.addEventListener('click', function () { goTo(cur + 1); });
  body.appendChild(nextBtn);
  function updNext() {
    var s = slides[cur], show = !anim && !stack && cur < slides.length - 1 && (!s.cards || s.k === s.cards.length - 1) && !canScroll(s, 1);
    if (show) {
      var name = slides[cur + 1].cfg.name;
      nextBtn.firstChild.textContent = name; nextBtn.setAttribute('aria-label', 'Przejdź do: ' + name);
    }
    nextBtn.classList.toggle('is-on', show); nextBtn.tabIndex = show ? 0 : -1;
  }

  /* ---------- animacje wejścia treści (bez stanu „ukryte na stałe”) ---------- */
  function enterFx(root) {
    if (!CAN) return;
    var list = $$('.wfl-facts li, .wfx-seven a, .wfx-flip, .wfr-rule, .wfr-chip, .wfx-ticks li, .wfx-area__list li, .wfr-faq .wfr-acc, .wfl-figure, .wfr-photo, .wfr-quote', root);
    list.filter(function (e) { return e.offsetParent; }).slice(0, 24).forEach(function (e, k) {
      e.animate([{ opacity: 0.15, translate: '0 ' + (NJS ? 10 : 18) + 'px' }, { opacity: 1, translate: '0 0' }], { duration: NJS ? 620 : 480, delay: 60 * k, easing: SOFT, fill: 'backwards' });
    });
    charts(root);
  }
  function charts(root) {
    if (!CAN) return;
    root.classList.remove('is-go'); void root.offsetWidth; root.classList.add('is-go');
    $$('.wfx-count', root).forEach(function (b) {
      var n = +b.getAttribute('data-n'), t0 = performance.now(), tok = b._t = {};
      b.style.minWidth = b.style.minWidth || Math.ceil(b.offsetWidth) + 'px';
      (function f(t) {
        if (b._t !== tok) return;
        var p = Math.min(1, Math.max(0, (t - t0) / 1300)); b.textContent = spaced(Math.round(n * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    });
  }

  /* ---------- zmiana ekranu i kroku ---------- */
  var cur = 0, anim = null, pending = [];
  function dur() { return pending.length ? FAST : DUR; }
  function run(parts, done) {            // parts: [element, klatki]; koniec przez finish albo awaryjnie po czasie
    var list = parts.map(function (p) { return p[0].animate(p[1], { duration: dur(), easing: EASE, fill: 'both' }); });
    var over = false, timer = setTimeout(end, dur() + 400);
    function end() {
      if (over) return; over = true; clearTimeout(timer); anim = null;
      done(); list.forEach(function (a) { a.cancel(); });
      updNext(); drain();
    }
    list[0].onfinish = end;
    anim = { end: end, hurry: function () { list.forEach(function (a) { a.playbackRate = 3; }); } };
    updNext();
  }
  function drain() { if (pending.length && !anim) edge(pending.shift()); }
  function push(dir) {
    if (pending.length && pending[pending.length - 1] === -dir) pending.pop();   // przeciwny ruch znosi poprzedni, który jeszcze czeka
    else pending.push(dir);
    if (anim) anim.hurry();
  }
  function flush() { pending = []; if (anim) anim.end(); }

  function paint(s) {   // stan kart/kroków bez animacji
    if (!s.cards) return;
    s.cards.forEach(function (c, i) {
      c.classList.toggle('is-on', i === s.k); c.classList.toggle('is-done', i <= s.k);
      if (s.cfg.kind === 'deck') c.setAttribute('aria-hidden', i === s.k ? 'false' : 'true');
    });
    [].slice.call(s.cfg.prog.children).forEach(function (d, i) { d.classList.toggle('is-on', i === s.k); });
    if (s.cfg.steps) { s.cfg.steps.style.setProperty('--p', s.cards.length > 1 ? s.k / (s.cards.length - 1) : 1); s.el.classList.toggle('is-last', s.k === s.cards.length - 1); }
  }
  function step(s, dir) {
    var k = s.k + dir; if (k < 0 || k >= s.cards.length) return false;
    var a = s.cards[s.k], b = s.cards[k];
    s.k = k;
    if (s.cfg.kind === 'deck') b.scrollTop = dir > 0 ? 0 : b.scrollHeight;
    paint(s);
    if (s.cfg.kind === 'steps') { fit(s); s.el.scrollTop = dir > 0 ? 0 : s.el.scrollHeight; }
    if (!CAN) { updNext(); return true; }
    if (s.cfg.kind === 'deck') {
      a.classList.add('is-out'); b.classList.add('is-in');
      run(dir > 0 ? [[b, [{ transform: 'translate3d(0,112%,0)' }, { transform: 'none' }]], [a, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.92)', opacity: 0 }]]]
                  : [[a, [{ transform: 'none', zIndex: 3 }, { transform: 'translate3d(0,112%,0)', zIndex: 3 }]], [b, [{ transform: 'scale(.92)', opacity: .2 }, { transform: 'none', opacity: 1 }]]],
        function () { a.classList.remove('is-out'); b.classList.remove('is-in'); });
      enterFx(b);
    } else run([[b, [{ opacity: .3, transform: 'translate3d(0,' + dir * 22 + 'px,0)' }, { opacity: 1, transform: 'none' }]]], function () {});
    return true;
  }
  function vids(s, on) {
    $$('video', s.el).forEach(function (v) { try { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); } catch (e) {} });
  }
  function prepare(i, dir, opt) {
    var s = slides[i];
    s.el.classList.add('is-vis');
    if (s.cards) { s.k = opt.card != null ? opt.card : (dir > 0 || opt.top ? 0 : s.cards.length - 1); paint(s); }
    fit(s);
    var end = !(dir > 0 || opt.top);
    s.el.scrollTop = end ? s.el.scrollHeight : 0;
    if (s.cfg.kind === 'deck') s.cards[s.k].scrollTop = end ? s.cards[s.k].scrollHeight : 0;
    if (opt.target) reach(s, opt.target);
    vids(s, true);
    enterFx(s.cfg.kind === 'deck' ? s.cards[s.k] : s.el);
  }
  function reach(s, t) {
    var sc = scOf(s); if (!sc.contains(t)) return;
    var r = t.getBoundingClientRect(), q = sc.getBoundingClientRect();
    if (r.top < q.top + navH() || r.bottom > q.bottom - 20) sc.scrollTop += r.top - q.top - navH() - 20;
  }
  function goTo(i, opt) {
    opt = opt || {};
    if (i < 0 || i >= slides.length) { pending = []; return false; }
    if (opt.top || opt.instant) flush();
    if (i === cur) { if (opt.top || opt.target) { prepare(i, 1, opt); updNext(); } return true; }
    var from = slides[cur], to = slides[i], dir = i > cur ? 1 : -1;
    navState(i); prepare(i, dir, opt); cur = i;
    function done() {
      slides.forEach(function (s) { if (s !== to) { if (s.el.classList.contains('is-vis')) vids(s, false); s.el.classList.remove('is-vis', 'is-top', 'is-go'); } });
      to.el.classList.remove('is-top'); deck.scrollTop = 0; html.classList.remove('wfe-moving');
      if (opt.after) opt.after();
    }
    if (opt.instant || !CAN) { done(); updNext(); return true; }
    html.classList.add('wfe-moving'); to.el.classList.add('is-top');
    run([[to.el, [{ transform: 'translate3d(0,' + dir * 100 + '%,0)' }, { transform: 'translate3d(0,0,0)' }]],
         [from.el, [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,' + (-dir * 22) + '%,0)', opacity: 0.35 }]]], done);
    return true;
  }
  function edge(dir) {
    if (anim) { push(dir); return true; }
    var s = slides[cur];
    if (s.cards && step(s, dir)) return true;
    return goTo(cur + dir);
  }
  window.WFE = { go: function (d) { return goTo(cur + d); }, cur: function () { return cur; }, state: function () { return { cur: cur, k: slides[cur].k, n: slides.length, anim: !!anim, queue: pending.length }; } };

  /* ---------- okno z treścią ---------- */
  var stack = null;
  function win(title, node, o) {
    if (stack) return;
    flush();
    var w = h('div', 'wfx-win ' + SCOPE, '<div class="wfx-win__sheet"><div class="wfx-win__bar"><h3></h3><button type="button" class="wfx-win__x" aria-label="Zamknij">×</button></div><div class="wfx-win__body wfp-text wfl-text"></div></div>');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', title);
    if (o.color) w.setAttribute('style', o.color);
    $('h3', w).textContent = title;
    var mark = document.createComment('wfx'), bodyEl = $('.wfx-win__body', w);
    stack = { w: w, o: o, node: node, mark: mark };
    if (o.lead) { var lead = o.lead.cloneNode(true); lead.className = ''; bodyEl.appendChild(lead); }
    if (!o.clone) node.parentNode.insertBefore(mark, node);
    bodyEl.appendChild(node);
    if (o.cards) {
      var ft = h('div', 'wfx-win__nav');
      [[-1, '← Poprzedni'], [1, 'Następny →']].forEach(function (x) {
        var t = o.i + x[0]; while (o.cards[t] && !$('.wfx-open', o.cards[t])) t += x[0];
        var b = btn('wfd-btn wfd-btn--outline', x[1]);
        if (!o.cards[t]) b.disabled = true;
        else b.addEventListener('click', function () { closeWin(function () { var s = slides[cur]; s.k = t; paint(s); fit(s); $('.wfx-open', o.cards[t]).click(); }); });
        ft.appendChild(b);
      });
      $('.wfx-win__sheet', w).appendChild(ft);
    }
    body.appendChild(w); html.classList.add('wfx-lock'); deck.inert = true; dots.inert = true;
    $('.wfx-win__x', w).addEventListener('click', function () { closeWin(); });
    w.addEventListener('click', function (e) { if (e.target === w) closeWin(); });
    try { history.pushState({ wfx: 1 }, ''); } catch (e) {}
    $('.wfx-win__x', w).focus({ preventScroll: true });
    if (CAN) $('.wfx-win__sheet', w).animate([{ transform: 'translate3d(0,60px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: SOFT });
    enterFx(bodyEl); updNext();
  }
  var afterClose = null;
  function closeWin(then) {
    if (!stack) { if (then) then(); return; }
    afterClose = then || null;
    if (history.state && history.state.wfx) history.back(); else shut();
  }
  function shut() {
    var s = stack; if (!s) return; stack = null;
    if (!s.o.clone && s.mark.parentNode) s.mark.parentNode.replaceChild(s.node, s.mark);
    s.w.remove(); html.classList.remove('wfx-lock'); deck.inert = false; dots.inert = false;
    if (s.o.origin && s.o.origin.focus) s.o.origin.focus({ preventScroll: true });
    updNext();
    var f = afterClose; afterClose = null; if (f) f();
  }
  window.addEventListener('popstate', function () { if (stack) shut(); });
  window.addEventListener('pagehide', function () { if (stack) { afterClose = null; shut(); } });

  /* ---------- co przewija się samo ---------- */
  function free(t) {
    if (body.classList.contains('modal-open') || stack) return true;
    for (var el = t; el && el !== body && el !== html; el = el.parentElement) {
      var cl = el.classList; if (!cl) continue;
      if (cl.contains('wfx-slide') || cl.contains('wfx-card') || el === nextBtn) return false;
      if (el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true') return true;
      if (cl.contains('wfx-side')) continue;
      if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 2) return true;
      if (cl.contains('rd-navbar-nav-wrap') && cl.contains('active')) return true;
    }
    return !!(t && t.closest && t.closest('.modal, .wfc, #wfa-chat, #wfa-fab, .wfa-teaser'));
  }

  /* ---------- kółko / gładzik (reguły jak w js/ekrany.js) ---------- */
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
    if (anim) { e.preventDefault(); if (fresh && !wUsed) { wUsed = true; push(dir); } return; }
    if (canScroll(s, dir)) {
      if (!scOf(s).contains(e.target)) { e.preventDefault(); scOf(s).scrollBy(0, dy); }
      wUsed = true; return;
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
  }, { passive: true, capture: true });
  window.addEventListener('touchmove', function (e) {
    if (tMode === 'free' || tMode === 'native') return;
    var dy = tY - e.touches[0].clientY, dx = tX - e.touches[0].clientX;
    if (!tMode) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { tMode = 'free'; return; }
      tDir = dy > 0 ? 1 : -1;
      tMode = anim || !canScroll(slides[cur], tDir) ? 'edge' : 'native';
      if (tMode === 'native') return;
    }
    if (e.cancelable) e.preventDefault();
    if (!tDone && tDir * dy > 24) { tDone = true; edge(tDir); }
  }, { passive: false, capture: true });
  // bardzo krótki, szybki ruch: zakończony, zanim dojechał do progu — też się liczy
  window.addEventListener('touchend', function (e) {
    if (tMode === 'edge' && !tDone && e.changedTouches.length) { var d = tY - e.changedTouches[0].clientY; if (Math.abs(d) > 12) edge(d > 0 ? 1 : -1); }
    tMode = '';
  }, { passive: true, capture: true });
  window.addEventListener('touchcancel', function () { tMode = ''; }, { passive: true, capture: true });

  /* ---------- klawiatura ---------- */
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    if (stack) {
      if (k === 'Escape') { e.preventDefault(); closeWin(); }
      return;
    }
    var dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : ((k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0);
    if (k === 'Home') dir = -9; if (k === 'End') dir = 9;
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target || {};
    if (/INPUT|TEXTAREA|SELECT/.test(t.tagName || '') || t.isContentEditable || (/BUTTON|SUMMARY|^A$/.test(t.tagName || '') && k === ' ') || free(t)) return;
    e.preventDefault();
    if (dir === 9 || dir === -9) { goTo(dir > 0 ? slides.length - 1 : 0, { top: true }); return; }
    var s = slides[cur];
    if (!anim && canScroll(s, dir)) { scOf(s).scrollBy({ top: dir * (/Page| /.test(k) ? s.el.clientHeight * 0.85 : 120), behavior: 'smooth' }); return; }
    edge(dir);
  });
  // Tab nie może przewinąć kontenera na ukryty ekran (ukryte ekrany mają visibility:hidden); na wszelki wypadek prostujemy
  deck.addEventListener('scroll', function () { deck.scrollTop = 0; deck.scrollLeft = 0; });

  /* ---------- linki ---------- */
  function slideOf(el) { for (var i = 0; i < slides.length; i++) if (slides[i].el.contains(el)) return i; return -1; }
  function goEl(t, instant) {
    var i = slideOf(t); if (i < 0) return false;
    var s = slides[i], opt = { top: true, instant: instant, target: t };
    if (s.cards) s.cards.forEach(function (c, k) { if (c.contains(t)) opt.card = k; });
    if (t.classList.contains('wfx-card') || t.closest('.wfx-card') && !t.closest('.wfp-cyt')) opt.target = null;
    opt.after = function () {
      var more = t.closest('.wfx-more');
      if (more && !t.offsetParent && opt.card != null) { var b = $('.wfx-open', s.cards[opt.card]); if (b) setTimeout(function () { b.click(); flash(t); }, 30); } else flash(t);
    };
    var was = cur; goTo(i, opt);
    if (was === i) opt.after();
    return true;
  }
  function flash(t) { if (!t.classList.contains('wfp-cyt')) return; t.classList.remove('wfp-flash'); void t.offsetWidth; t.classList.add('wfp-flash'); setTimeout(function () { t.classList.remove('wfp-flash'); }, 2600); }
  function sameDoc(a) { try { return new URL(a.href, location.href).pathname === location.pathname; } catch (e) { return false; } }
  // okno, faza przechwytywania: przed js/przebudowa.js (które w trybie publicznym przewija do stopki)
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || a.hasAttribute('data-toggle') || a.hasAttribute('data-wfc-open') || a.closest('.wfx-dots, .wfx-toc')) return;
    var id = ''; try { id = decodeURIComponent(a.getAttribute('href').split('#')[1] || ''); } catch (x) {}
    var t = null, menu = function () { var tg = $('.rd-navbar-toggle'); if (tg && tg.classList.contains('active')) tg.click(); };
    if (sameDoc(a)) t = id && document.getElementById(id);
    else if (html.classList.contains('wf-rebuild') && /(^|\/)index\.html#(contact-info|contacts)$/.test(a.getAttribute('href'))) t = $('#footer-placeholder');
    if (!t || slideOf(t) < 0) return;
    e.preventDefault(); e.stopPropagation(); menu();
    if (stack) closeWin(function () { goEl(t); }); else goEl(t);
  }, true);
  function fromHash(instant) {
    var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (x) {}
    var t = id && document.getElementById(id);
    return t ? goEl(t, instant) : false;
  }
  window.addEventListener('hashchange', function () { fromHash(false); });

  /* ---------- start ---------- */
  slides.forEach(paint);
  slides[0].el.classList.add('is-vis');
  slides.forEach(function (s) {
    (s.cards && s.cfg.kind === 'deck' ? s.cards : [s.el]).forEach(function (sc) { sc.addEventListener('scroll', function () { if (!s._r) s._r = requestAnimationFrame(function () { s._r = 0; if (slides[cur] === s) updNext(); }); }, { passive: true }); });
  });
  var started = false;
  function init() {
    navState(cur); slides.forEach(fit);
    if (!started) { started = true; fromHash(true); }
    updNext();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', function () { init(); setTimeout(init, 600); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { slides.forEach(fit); updNext(); });
  var rT = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rT);
    rT = setTimeout(function () {
      // klawiatura ekranowa na telefonie zmienia wysokość — w trakcie pisania nic nie przestawiamy
      if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') && phone()) return;
      navState(cur); fit(slides[cur]); updNext();
    }, 140);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { flush(); updNext(); } });
  // po powrocie do karty nie zostawiamy niedokończonej animacji
  document.addEventListener('visibilitychange', function () { if (!document.hidden && anim) anim.end(); });
})();
