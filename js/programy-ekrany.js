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
  var main = document.querySelector('main.wfl-page') || (document.querySelector('.wfd-hero') && document.querySelector('main.wfd-page'));
  if (!main) return;
  var JOIN = !main.classList.contains('wfl-page');   // pl/dolacz.html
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
  function count(n) { return '<b class="wfx-count" data-n="' + n + '">' + spaced(n) + '</b>'; }
  /* Procenty (zgoda Adama 29.11.2026) = przybliżone przeliczenie wyników badań, punkt odniesienia 50%:
     filmy: 1/2 + arcsin(r)/π (r z B1.11: 0,41 / 0,38 / 0,34 / 0,21); ruch: Φ(d) (d z B6.4: 0,78 / 0,76 / 0,61). Sen: ilorazy szans z B2.6 bez przeliczania. */
  function row(l, v) {
    return '<div class="wfx-row"><span>' + l + '</span><div class="wfx-tube"><i class="a"></i><i class="b" style="left:50%;width:' + (v - 50) + '%"></i><u></u></div><b>ok. ' + v + '%</b></div>';
  }
  function cols(l, a, b) {
    function c(v, k) { return '<div class="wfx-cyl ' + k + '" style="height:' + (v / 3 * 100).toFixed(1) + '%"><b>' + pl(v) + '×</b></div>'; }
    return '<div class="wfx-grp"><div class="wfx-cols">' + c(a, 'is-a') + c(b, 'is-b') + '</div><span>' + l + '</span></div>';
  }
  function gauge(l, v) {
    return '<div class="wfx-gauge"><svg viewBox="0 0 120 70" aria-hidden="true"><path class="bg" pathLength="100" d="M12 62a48 48 0 0 1 96 0"/><path class="fg" pathLength="100" style="stroke-dasharray:' + v + ' 200" d="M12 62a48 48 0 0 1 96 0"/><path class="mid" d="M60 5v18"/></svg><b>ok. ' + v + '%</b><span>' + l + '</span></div>';
  }
  var NOTE = 'Procenty to przybliżone przeliczenie Fundacji na podstawie wyniku badania; nie są podane wprost w badaniu.';
  function tiles() {
    return [
      { cls: 'wfx-t--films', title: 'Krótkie filmy a uwaga', key: 'B1-11', sub: 'Jaki procent osób oglądających dużo ma słabszy wynik niż przeciętna osoba',
        plot: row('Samokontrola', 63) + row('Uwaga', 62) + row('Sprawność umysłowa', 61) + row('Zdrowie psychiczne', 57),
        foot: 'Kreska: 50% = bez różnicy',
        more: '<h4>Jak to czytać?</h4><p>Na 100 osób, które oglądają krótkie filmy częściej niż przeciętnie, około 63 mają słabszą samokontrolę (powstrzymywanie automatycznej reakcji) niż przeciętna osoba. Gdyby filmy nie miały z tym związku, byłoby to 50 osób.</p><p>Badanie pokazuje związek, nie przyczynę.</p><p class="wfx-nums"><span>' + count(71) + ' badań</span><span>' + count(98299) + ' uczestników</span></p><p class="wfx-small">' + NOTE + ' Wyniki źródłowe (r): samokontrola −0,41, uwaga −0,38, sprawność umysłowa ogółem −0,34, zdrowie psychiczne −0,21.</p>' },
      { cls: 'wfx-t--sleep', title: 'Urządzenie a sen dziecka', key: 'B2-6', sub: 'Ile razy większe szanse na kłopot niż u dziecka bez urządzenia',
        plot: '<div class="wfx-plot">' + cols('Za krótki sen', 2.17, 1.79) + cols('Gorsza jakość snu', 1.46, 1.53) + cols('Senność w dzień', 2.72, 2.27) + '</div>',
        foot: '<span class="wfx-leg"><i class="wfx-k is-a"></i>używane przed snem</span> <span class="wfx-leg"><i class="wfx-k is-b"></i>tylko w sypialni</span>',
        more: '<h4>Jak to czytać?</h4><p>Linia 1× to dziecko bez urządzenia. 2,17× znaczy, że szanse na za krótki sen są ponad dwa razy większe, gdy dziecko korzysta z urządzenia przed snem. Gdy urządzenie tylko jest w sypialni — 1,79 raza większe.</p><p>„Szanse” to iloraz szans, a nie odsetek dzieci. Badanie pokazuje związek, nie przyczynę.</p><p class="wfx-nums"><span>' + count(20) + ' badań</span><span>' + count(125198) + ' dzieci w wieku 6–19 lat</span></p>' },
      { cls: 'wfx-t--move', title: 'Ćwiczenia przy ADHD', key: 'B6-4', sub: 'Przeciętne dziecko po ćwiczeniach wypada lepiej niż tyle procent dzieci, które nie ćwiczyły',
        plot: '<div class="wfx-gs">' + gauge('Elastyczność myślenia', 78) + gauge('Samokontrola', 78) + gauge('Ogółem', 73) + '</div>',
        foot: 'Kreska: 50% = bez różnicy',
        more: '<h4>Jak to czytać?</h4><p>Przeciętne dziecko z ADHD po programie ćwiczeń wypada w testach samokontroli lepiej niż około 78 na 100 dzieci z ADHD, które nie ćwiczyły. Gdyby ćwiczenia nic nie dawały, byłoby to 50 dzieci.</p><p>Badanie nie porównuje ćwiczeń z lekami i nie potwierdza, że ruch może je zastąpić.</p><p class="wfx-nums"><span>' + count(15) + ' badań w metaanalizie</span></p><p class="wfx-small">' + NOTE + ' Wyniki źródłowe (wielkość efektu): elastyczność poznawcza 0,78, kontrola hamowania 0,76, funkcje wykonawcze ogółem 0,61.</p>' }
    ];
  }
  function tileEl(t) {
    var f = h('figure', 'wfx-tile ' + t.cls, '<figcaption>' + t.title + ' ' + cyt(t.key) + '</figcaption><p class="wfx-sub">' + t.sub + '</p><div class="wfx-draw">' + t.plot + '</div><p class="wfx-foot">' + t.foot + '</p>');
    var b = btn('wfx-zoom', '<span>Powiększ wykres: ' + t.title + '</span>');
    b.addEventListener('click', function () {
      var big = h('figure', 'wfx-tile is-big ' + t.cls, '<figcaption>' + t.sub + ' ' + cyt(t.key) + '</figcaption><div class="wfx-draw">' + t.plot + '</div><p class="wfx-foot">' + t.foot + '</p>');
      win(t.title, put(h('div'), big, h('div', 'wfx-how', t.more)), { origin: b, clone: true, wide: true });
    });
    f.appendChild(b); return f;
  }
  function chartNorms() {
    return h('figure', 'wfx-chart wfx-chart--ring', '<figcaption>Krzywda czy umowa? ' + cyt('B5-6') + '</figcaption>' +
      '<div class="wfx-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="50" pathLength="100"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100" style="stroke-dasharray:83 100"/></svg><b>83%</b></div>' +
      '<p class="wfx-chart__s">W 83% przypadków przedszkolaki oceniały zdarzenie tak samo jak badacze — jako sprawę moralną albo umowną.</p>');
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
  // Zestaw „wybierz → zobacz opis”: komputer — najechanie pokazuje, kliknięcie zatrzymuje; telefon — okno
  var hubs = [];
  function hub(btns, nodes, titles, fold) {
    var H = { btns: btns, nodes: nodes, pin: -1, on: 0, fold: fold }, timer = 0;
    // telefon, „Dołącz”: opis rozwija się pod przyciskiem; drugie dotknięcie zwija, otwarty jest jeden
    var homes = nodes.map(function (n) { return n.parentNode; }), opened = -1;
    H.close = function () {
      if (opened < 0) return;
      var i = opened; opened = -1; btns[i].classList.remove('is-open'); btns[i].setAttribute('aria-expanded', 'false');
      nodes[i].getAnimations && nodes[i].getAnimations().forEach(function (a) { a.cancel(); });
      nodes[i].classList.remove('is-folded');
      homes[i].insertBefore(nodes[i], nodes[i + 1] || null);
      setTimeout(updNext, 0);
    };
    H.unfold = function (i) {
      if (opened === i) { H.close(); return; }
      H.close(); opened = i;
      var b = btns[i], n = nodes[i];
      b.classList.add('is-open'); b.setAttribute('aria-expanded', 'true');
      b.parentNode.insertBefore(n, b.nextSibling); n.classList.add('is-folded');
      if (CAN) { n.style.overflow = 'hidden'; var an = n.animate([{ height: '0px', opacity: 0 }, { height: n.offsetHeight + 'px', opacity: 1 }], { duration: 300, easing: SOFT }); an.onfinish = an.oncancel = function () { n.style.overflow = ''; updNext(); }; }
      var sl = slides.filter(function (s) { return s.el.contains(b); })[0];
      if (sl) setTimeout(function () { var r = n.getBoundingClientRect(), lim = window.innerHeight - 84; if (opened === i && r.bottom > lim) sl.el.scrollBy({ top: Math.min(r.bottom - lim, b.getBoundingClientRect().top - navH() - 12), behavior: 'smooth' }); updNext(); }, 320);
    };
    H.show = function (i) {
      var ch = H.on !== i; H.on = i;
      btns.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
      nodes.forEach(function (n, k) { n.classList.toggle('is-on', k === i); });
      if (ch && CAN && !phone()) { nodes[i].animate([{ opacity: 0.1, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: SOFT }); charts(nodes[i]); }
    };
    H.open = function (i) { if (fold) { H.unfold(i); return; } win(titles[i], nodes[i], { origin: btns[i] }); };
    H.setPin = function (i) { H.pin = i; btns.forEach(function (b, k) { b.classList.toggle('is-pin', k === i); }); if (i >= 0) H.show(i); };
    H.reset = function () { H.close(); H.setPin(-1); H.show(0); };
    btns.forEach(function (b, i) {
      // krótka zwłoka: przejazd myszką do tekstu nie przełącza opisu po drodze
      b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || H.pin >= 0) return; clearTimeout(timer); timer = setTimeout(function () { if (H.pin < 0) H.show(i); }, 90); });
      b.addEventListener('pointerleave', function () { clearTimeout(timer); });
      b.addEventListener('focus', function () { if (!phone() && H.pin < 0 && b.matches(':focus-visible')) H.show(i); });
      b.addEventListener('click', function () {
        clearTimeout(timer);
        if (phone()) { H.open(i); return; }
        H.setPin(H.pin === i ? -1 : i); H.show(i);
      });
    });
    H.reset(); hubs.push(H); return H;
  }
  function buildTech() {
    slide('Początek', [$('.wfl-hero', main)], { top: true });

    var dk = $('#dla-kogo'), dkP = dk.lastElementChild;
    $$('.wfl-facts li', dk).forEach(function (li, i) {
      if (!i) li.insertBefore(h('span', 'wfx-clock', '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="20" pathLength="100"/><circle class="fg" cx="24" cy="24" r="20" pathLength="100"/><path d="M24 12v12l8 5"/></svg>'), li.firstChild);
    });
    slide('Dla kogo', [dk]);
    slide('Jak wygląda spotkanie', [put(panel('wfx-quiet'), head2('Jak wygląda spotkanie'), dkP)]);

    var oc = $('#o-czym'), bloki = $$('.wfl-blok', oc), closing = $('.wfl-closing', oc);
    var toc = $$('.wfl-toc .lv3 a').map(function (a) { return a.textContent.replace(/^\d+\.\s*/, ''); });
    var SHORT = ['dlaczego trudno odłożyć telefon', 'nuda, pomysły i wspólny czas', 'jak słuchać, żeby dziecko mówiło', 'technoferencja i nasz przykład', 'jak tłumaczyć zasady', 'jelita, ruch i odwaga', 'kiedy pomoc przestaje pomagać'];
    var ring = h('div', 'wfx-seven'), stage = h('div', 'wfx-stage'), hb = [];
    ring.setAttribute('role', 'group'); ring.setAttribute('aria-label', 'Części programu');
    bloki.forEach(function (b, i) {
      var n = i + 1, left = h('div', 'wfx-part__l'), right = h('div', 'wfx-part__r');
      put(left, $('.wfl-blok__no', b), $('h3', b), $('ul', b));
      var fact = $('.wfl-fact', b), ch = n === 5 ? chartNorms() : (n === 7 ? chartSelf() : null);
      put(right, fact, ch);
      if (!fact && !ch) right.appendChild(h('div', 'wfx-art', ART[n] || ''));
      put(b, left, right); stage.appendChild(b);
      var k = btn('wfx-seven__b', '<span>' + n + '</span><em></em><small></small>');
      $('em', k).textContent = toc[i] || $('h3', b).textContent; $('small', k).textContent = SHORT[i];
      hb.push(k); ring.appendChild(k);
    });
    hub(hb, bloki, bloki.map(function (b) { return $('h3', b).textContent; }));
    slide('Treść programu', [put(oc, ring, stage)]);
    slide('Po spotkaniu', [put(panel('wfx-quiet'), head2('Po spotkaniu'), closing)]);

    var zr = $('#zrodla'), tl = h('div', 'wfx-tiles');
    tiles().forEach(function (t) { tl.appendChild(tileEl(t)); });
    zr.insertBefore(tl, $('.wfp-srcbox', zr));
    slide('Badania naukowe', [zr]);
    slide('Pełna dokumentacja', [$('#dokumentacja')]);

    var poj = $('#pojecia'), box = h('div', 'wfx-gloss'), grid = h('div', 'wfx-gloss__g'), view = h('div', 'wfx-gloss__v'), gb = [], gn = [], gt = [];
    $$('.wfl-glossary > div', poj).forEach(function (d) {
      var t = $('dt', d).textContent, b = btn('wfx-term'), n = h('div', 'wfx-def', '<h3></h3><p></p>');
      b.textContent = t; $('h3', n).textContent = t; $('p', n).textContent = $('dd', d).textContent;
      gb.push(b); gn.push(n); gt.push(t); grid.appendChild(b); view.appendChild(n);
    });
    var det = $('details', poj); if (det) det.remove();
    hub(gb, gn, gt);
    slide('Pojęcia', [put(poj, put(box, grid, view))]);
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

  /* ---------- ekrany: Dołącz (Adam 30.11.2026): 5 zwartych ekranów ---------- */
  // Strony obok siebie na jednym ekranie: zakładki u góry, przesunięcie palcem w bok
  var pagers = [];
  function pager(pages, names) {
    var root = h('div', 'wfx-pager'), tabs = h('div', 'wfx-tabs'), box = h('div', 'wfx-pages'), P = { pages: pages, on: 0, root: root }, bs = [];
    tabs.setAttribute('role', 'tablist');
    pages.forEach(function (p, i) {
      var b = btn('wfx-tab', ''); b.textContent = names[i]; b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { P.show(i); }); bs.push(b); tabs.appendChild(b);
      p.classList.add('wfx-page'); box.appendChild(p);
    });
    P.show = function (i) {
      if (i < 0 || i >= pages.length) return;
      var d = i - P.on; P.on = i;
      pages.forEach(function (p, k) { p.classList.toggle('is-on', k === i); p.setAttribute('aria-hidden', String(k !== i)); });
      bs.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-selected', String(k === i)); });
      if (d && CAN) { pages[i].animate([{ opacity: 0.1, translate: (d > 0 ? 70 : -70) + 'px 0' }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: SOFT }); charts(pages[i]); if (phone()) balls(pages[i]); }
    };
    var x = null, y = 0;
    box.addEventListener('touchstart', function (e) { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x === null) return;
      var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; x = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) P.show(P.on + (dx < 0 ? 1 : -1));
    }, { passive: true });
    put(root, tabs, box); P.show(0); pagers.push(P);
    return root;
  }
  // zdjęcia: Unsplash (licencja Unsplash), https://unsplash.com/photos/<id>: 01 K_MSe-zglGI, 02 RqR2pnTpmHA, 03 izxMVv2Z9dw, 04 2bTuXAsVxl4, 05 BWKb7aPdR14, 06 q8U1YgBaRQk, 07 9yCYGgPe5Kg, 08 5fNmWej4tAA, 09 GJao3ZTX9gU, 10 FoKO4DpXamQ, 11 p74ndnYWRY4
  var PH = {"1": "../images/dolacz/01.webp", "2": "../images/dolacz/02.webp", "3": "../images/dolacz/03.webp", "4": "../images/dolacz/04.webp", "5": "../images/dolacz/05.webp", "6": "../images/dolacz/06.webp", "7": "../images/dolacz/07.webp", "8": "../images/dolacz/08.webp", "9": "../images/dolacz/09.webp", "10": "../images/dolacz/10.webp", "11": "../images/dolacz/11.webp"};
  function photo(el, n) { if (PH[n]) el.style.backgroundImage = 'url("' + PH[n] + '")'; return el; }
  function buildJoin() {
    $$('.wow', main).forEach(function (e) { e.classList.remove('wow', 'fadeInUp'); });
    var hero = $('.wfd-hero', main);
    photo($('.wfd-hero__bg', hero), 1);
    slide('Dołącz do zespołu', [hero], { top: true });

    var ks = $('#kogo-szukamy'), note = $('.wfd-join-note', ks), who = h('div', 'wfj-who');
    $$('.wfd-who__item', ks).forEach(function (w, i) {
      var c = h('div', 'wfj-card'), t = h('div', 'wfj-card__t'); c.tabIndex = 0;
      put(t, $('.wfd-ico', w), $('h3', w));
      put(c, photo(h('i', 'wfj-img'), i + 2), t); who.appendChild(c);
    });
    $('.wfd-who', ks).remove();
    note.insertBefore(photo(h('i', 'wfj-img'), 5), note.firstChild);
    note.parentNode.insertBefore(who, note);
    slide('Kogo szukamy', [ks]);

    var ap = $('#aplikacja'), feats = $$('.wfd-feats li', ap), get = $('#pobierz'), grid = h('div', 'wfj-app'), list = h('div', 'wfj-feats'), ph = h('div', 'wfj-phone'), fb = [], fn = [];
    feats.forEach(function (li) {
      var b = btn('wfj-feat'), s = h('div', 'wfj-screen'), ic = $('.wfd-ico', li);
      put(b, ic.cloneNode(true)); b.appendChild(h('span', '', $('h3', li).textContent));
      put(s, ic, $('h3', li), $('p', li)); fb.push(b); fn.push(s); list.appendChild(b); ph.appendChild(s);
    });
    var head = $('.wfd-head', ap);
    hub(fb, fn, fb.map(function (b) { return b.textContent; }), true);
    get.insertBefore(photo(h('i', 'wfj-img'), 6), get.firstChild);
    $('.wfd-qr', get).appendChild(h('i', 'wfj-scan'));
    put(grid, list, ph, get);
    $('.wfd-app', ap).remove();
    put($('.container', ap), head, grid);
    slide('Aplikacja', [ap]);

    var kr = $('#krok-po-kroku'), steps = $$('.wfd-step', kr), ring = h('div', 'wfx-seven'), stage = h('div', 'wfx-stage'), kb = [], sum = 0;
    steps.forEach(function (st, i) {
      var tag = $('.wfd-tag', st), box = h('div', 'wfj-step'), h3 = $('h3', st), m = parseInt(tag && tag.textContent, 10) || 0, b = btn('wfx-seven__b', '<span>' + (i + 1) + '</span><em></em><small></small>');
      sum += m;
      if (tag) tag.remove();
      $('em', b).textContent = h3.textContent.trim(); $('small', b).textContent = tag ? tag.textContent : '';
      b.style.setProperty('--m', m || 2);
      put(box, h3, $('ol, ul', st)); kb.push(b); ring.appendChild(b); stage.appendChild(box);
    });
    ring.setAttribute('role', 'group'); ring.setAttribute('aria-label', 'Kroki');
    hub(kb, [].slice.call(stage.children), kb.map(function (b) { return $('em', b).textContent; }), true);
    var more = $('.wfd-more', kr);
    if (sum) more.insertBefore(h('span', 'wfj-sum', 'Razem około ' + sum + ' minut '), more.firstChild);
    $('.wfd-steps', kr).remove();
    var kc = $('.container', kr); put(kc, ring, stage, more);
    var ws = $('#wspolpraca');
    $$('.wfd-flow li', ws).forEach(function (li, i) { li.insertBefore(photo(h('i', 'wfj-img'), i + 7), li.firstChild); });
    slide('Krok po kroku i współpraca', [put(panel('wfj-steps'), pager([kr, ws], ['Krok po kroku', 'Jak wygląda współpraca']))]);

    var fin = $('.wfd-final', main);
    fin.insertBefore(photo(h('i', 'wfj-img'), 11), fin.firstChild);
    slide('Dołącz i kontakt', [fin, $('#footer-placeholder')], { foot: true });
  }

  if (JOIN) buildJoin(); else if (NJS) buildNjs(); else buildTech();
  if (!JOIN) slide('Kontakt', [$('#footer-placeholder')], { foot: true });

  /* ---------- budowa ---------- */
  var SCOPE = 'wfd-page wfp-page wfl-page wfr-page';
  var deck = h('div', SCOPE); deck.id = 'wfx';
  var playing = $$('video').filter(function (v) { return !v.paused || v.autoplay; });
  var slides = defs.map(function (cfg, i) {
    var el = h('div', 'wfx-slide' + (cfg.top ? ' wfx-slide--top' : '') + (cfg.foot ? ' wfx-slide--foot' : '') + (cfg.form ? ' wfx-slide--form' : '') +
      (cfg.quiet ? ' wfx-slide--quiet' : '') + (cfg.kind ? ' wfx-slide--' + cfg.kind : '') + (i % 2 ? ' is-alt' : ''));
    var inn = h('div', 'wfx-in' + (cfg.top || cfg.foot || JOIN ? '' : ' wfp-text wfl-text'));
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
  if (JOIN) html.classList.add('wfx-join');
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
    var box = s.cfg.top ? $(JOIN ? '.wfd-hero__grid' : '.wfd-hero__inner', s.el) : $('.wfx-panel, .wfl-sec, .wfd-section', s.inn); if (!box) return;
    shrink(box, function () { return s.el.scrollHeight / Math.max(1, s.el.clientHeight); }, s.cfg.form ? 0.6 : (desktop() ? 0.68 : 0.72));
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
    if (JOIN && phone()) balls(root);
    var list = $$('.wfl-facts li, .wfj-card, .wfj-feat, .wfd-flow li, .wfx-seven__b, .wfx-tile, .wfx-term, .wfr-rule, .wfr-chip, .wfx-ticks li, .wfx-area__list li, .wfr-faq .wfr-acc, .wfl-figure, .wfr-photo, .wfr-quote', root);
    if (JOIN && phone()) list = list.filter(function (e) { return !e.classList.contains('wfx-seven__b'); });
    list.filter(function (e) { return e.offsetParent; }).slice(0, 24).forEach(function (e, k) {
      e.animate([{ opacity: 0.15, translate: '0 ' + (NJS ? 10 : 18) + 'px' }, { opacity: 1, translate: '0 0' }], { duration: NJS ? 620 : 480, delay: 60 * k, easing: SOFT, fill: 'backwards' });
    });
    charts(root);
  }
  // „Dołącz”, telefon: kuleczki 1–6 wjeżdżają po kolei, od góry do dołu, każda ze swoim napisem
  function balls(root) {
    $$('.wfx-seven__b', root).forEach(function (b, k) {
      var t = 180 + k * 190, o = { duration: 520, delay: t, easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'backwards' };
      var s = b.firstElementChild; s.animate([{ opacity: 0, transform: 'translateY(-46px) scale(.3)' }, { opacity: 1, transform: 'none' }], o);
      [].slice.call(b.children, 1).forEach(function (x) { x.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: t + 130, easing: SOFT, fill: 'backwards' }); });
    });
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
    hubs.forEach(function (H) { if (s.el.contains(H.btns[0])) H.reset(); });
    pagers.forEach(function (P) { if (s.el.contains(P.root)) P.show(0); });
    var end = !(dir > 0 || opt.top);
    s.el.scrollTop = end ? s.el.scrollHeight : 0;
    if (s.cfg.kind === 'deck') s.cards[s.k].scrollTop = end ? s.cards[s.k].scrollHeight : 0;
    if (opt.target && opt.target.offsetParent && !(phone() && hubs.some(function (H) { return H.nodes.some(function (n) { return n.contains(opt.target); }); }))) reach(s, opt.target);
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
    if (o.wide) w.classList.add('is-wide');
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
    if (!NJS && !o.cards) {
      var fc = h('div', 'wfx-win__nav wfx-win__nav--c'), cb = btn('wfd-btn wfd-btn--primary', 'Zamknij');
      cb.addEventListener('click', function () { closeWin(); }); fc.appendChild(cb); $('.wfx-win__sheet', w).appendChild(fc);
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
      pagers.forEach(function (P) { P.pages.forEach(function (p, k) { if (p.contains(t)) P.show(k); }); });
      var found = false;
      hubs.forEach(function (H) {
        H.nodes.forEach(function (n, k) {
          if (!n.contains(t)) return;
          found = true;
          if (!phone()) { H.setPin(k); flash(t); return; }
          setTimeout(function () {
            if (slides[cur] !== s) return;
            H.open(k);
            var b = $('.wfx-win__body'); if (b && t !== n) b.scrollTop += t.getBoundingClientRect().top - b.getBoundingClientRect().top - 80;
            flash(t);
          }, 30);
        });
      });
      if (found) return;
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
      if (!phone()) hubs.forEach(function (H) { H.close(); });
      navState(cur); fit(slides[cur]); updNext();
    }, 140);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { flush(); updNext(); } });
  // po powrocie do karty nie zostawiamy niedokończonej animacji
  document.addEventListener('visibilitychange', function () { if (!document.hidden && anim) anim.end(); });
})();
