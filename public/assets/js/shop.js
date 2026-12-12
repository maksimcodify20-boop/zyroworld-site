/* ZyroWorld — магазин: фильтр категорий и окно «оплата не подключена» */
(function () {
  'use strict';
  var tabs = document.querySelectorAll('[data-shop-tabs] [data-filter]');
  var items = document.querySelectorAll('[data-shop-grid] [data-cat]');

  function select(cat, push) {
    var found = false;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-filter') === cat;
      if (on) found = true;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    if (!found) return select('all', push);
    items.forEach(function (it) {
      var show = cat === 'all' || it.getAttribute('data-cat') === cat;
      it.classList.toggle('is-hidden', !show);
      if (show) it.classList.add('is-in');
    });
    if (push) history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { select(t.getAttribute('data-filter'), true); }); });
  var hash = location.hash.replace('#', '');
  if (hash) select(hash, false);
  window.addEventListener('hashchange', function () { select(location.hash.replace('#', '') || 'all', false); });

  var modal = document.querySelector('[data-buy-modal]');
  var nameEl = modal && modal.querySelector('[data-buy-name]');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-buy]');
    if (!b || !modal) return;
    nameEl.textContent = b.getAttribute('data-buy');
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  });
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
})();
