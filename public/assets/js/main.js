/* ZyroWorld — общие скрипты: меню, анимации появления, копирование, уведомления */
(function () {
  'use strict';
  var header = document.querySelector('[data-header]');
  var burger = document.querySelector('[data-burger]');
  var nav = document.querySelector('[data-nav]');

  // ── шапка при прокрутке ──
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── мобильное меню ──
  function setMenu(open) {
    if (!header || !burger) return;
    header.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!header.classList.contains('is-open')); });
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1200) setMenu(false); });

  // ── анимации появления ──
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ── уведомление ──
  var toastEl = document.querySelector('[data-toast]');
  var toastTimer;
  window.zyroToast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2600);
  };

  // ── копирование ──
  window.zyroCopy = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
  };
  // эффект нажатия: «волна» от точки касания
  function ripple(btn, e) {
    var r = btn.getBoundingClientRect();
    var wave = document.createElement('span');
    wave.className = 'ripple';
    var size = Math.max(r.width, r.height) * 1.6;
    var x = (e.clientX || r.left + r.width / 2) - r.left - size / 2;
    var y = (e.clientY || r.top + r.height / 2) - r.top - size / 2;
    wave.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + x + 'px;top:' + y + 'px';
    btn.appendChild(wave);
    setTimeout(function () { wave.remove(); }, 650);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn || btn.disabled) return;
    var value = btn.getAttribute('data-copy');
    var label = btn.getAttribute('data-copy-label') || 'текст';
    var toast = btn.getAttribute('data-copy-toast') || 'Скопировано!';
    ripple(btn, e);
    window.zyroCopy(value).then(function (ok) {
      if (ok) {
        window.zyroToast(toast);
        btn.classList.add('is-copied');
        var span = btn.querySelector('span:not(.ripple)'); var prev = span && span.textContent;
        if (span) span.textContent = 'Скопировано';
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(function () { btn.classList.remove('is-copied'); if (span) span.textContent = prev; }, 1800);
        if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) { /* не поддерживается */ } }
      } else {
        window.zyroToast('Не удалось скопировать ' + label + ' — выдели и скопируй вручную');
      }
    });
  });
})();
