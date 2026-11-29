/* Konsultacje na stronie głównej (Adam 29.11.2026), tylko komputer ≥ 1200 px: z lewej kalendarz, z prawej przycisk i napisy.
   Węższe okna dostają pierwotną kolejność elementów. Działanie kalendarza i rezerwacji: js/booking.js (bez zmian). */
(function () {
  'use strict';
  var mini = document.querySelector('#services [data-wfb-mini]');
  if (!mini) return;
  var mq = window.matchMedia('(min-width: 1200px)'), order = null, cal, info, tries = 0;
  function apply() {
    if (!order) {
      if (!mini.querySelector('.wfb-mini-title')) { if (tries++ < 100) setTimeout(apply, 100); return; }
      order = [].slice.call(mini.children);
      cal = document.createElement('div'); cal.className = 'wfk-cal';
      info = document.createElement('div'); info.className = 'wfk-info';
    }
    mini.classList.toggle('is-split', mq.matches);
    if (mq.matches) {
      order.forEach(function (e) { (/wfb-mini-(head|week|grid-wrap)/.test(e.className) ? cal : info).appendChild(e); });
      mini.appendChild(cal); mini.appendChild(info);
    } else {
      order.forEach(function (e) { mini.appendChild(e); });
      cal.remove(); info.remove();
    }
  }
  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply); else mq.addListener(apply);
  var slide = mini.closest('.wfe-slide');
  if (slide) {
    var bg = document.createElement('div'); bg.className = 'wfk-bg'; bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = '<i></i><i></i><i></i><i></i>'; slide.appendChild(bg);
  }
})();
