/* ZyroWorld — интерфейс личного кабинета.
   ВНИМАНИЕ: это не авторизация. Пароли не запрашиваются и не хранятся.
   В localStorage хранится только введённый ник (для предпросмотра) и настройки сайта. */
(function () {
  'use strict';
  var NICK_KEY = 'zyro_nick';
  var NICK_RE = /^[A-Za-z0-9_]{3,16}$/;

  // ── вкладки ──
  var tabs = document.querySelectorAll('[data-account-tabs] [data-tab]');
  var panels = document.querySelectorAll('[data-panel]');
  function openTab(id) {
    tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === id; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); });
    panels.forEach(function (p) { var on = p.getAttribute('data-panel') === id; p.hidden = !on; p.classList.toggle('is-active', on); });
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { openTab(t.getAttribute('data-tab')); history.replaceState(null, '', '#' + t.getAttribute('data-tab')); }); });
  var h = location.hash.replace('#', '');
  if (h && document.querySelector('[data-panel="' + h + '"]')) openTab(h);

  // ── ник и предпросмотр скина ──
  var form = document.querySelector('[data-nick-form]');
  var input = document.querySelector('[data-nick-input]');
  var display = document.querySelector('[data-nick-display]');
  var avatar = document.querySelector('[data-avatar]');
  var preview = document.querySelector('[data-profile-preview]');
  var skin = document.querySelector('[data-skin]');
  var defaultAvatar = avatar ? avatar.innerHTML : '';

  function show(nick) {
    if (!nick) {
      display.textContent = 'Гость'; avatar.innerHTML = defaultAvatar; preview.hidden = true; return;
    }
    display.textContent = nick;
    var img = new Image();
    img.alt = 'Аватар ' + nick; img.width = 96; img.height = 96;
    img.onerror = function () { avatar.innerHTML = defaultAvatar; };
    img.src = 'https://mc-heads.net/avatar/' + encodeURIComponent(nick) + '/96';
    avatar.innerHTML = ''; avatar.appendChild(img);
    skin.onerror = function () { skin.hidden = true; };
    skin.hidden = false;
    skin.src = 'https://mc-heads.net/body/' + encodeURIComponent(nick) + '/120';
    preview.querySelector('[data-p="nick"]').textContent = nick;
    preview.hidden = false;
  }

  var saved = null;
  try { saved = localStorage.getItem(NICK_KEY); } catch (e) { /* хранилище недоступно */ }
  if (saved && NICK_RE.test(saved)) { input.value = saved; show(saved); }

  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nick = input.value.trim();
    if (!NICK_RE.test(nick)) {
      window.zyroToast('Ник: 3–16 символов, латиница, цифры и _');
      input.focus(); return;
    }
    try { localStorage.setItem(NICK_KEY, nick); } catch (err) { /* ignore */ }
    show(nick);
    window.zyroToast('Ник сохранён на этом устройстве');
  });

  // ── настройки ──
  var rm = document.querySelector('[data-setting="reduceMotion"]');
  if (rm) {
    try { rm.checked = localStorage.getItem('zyro_reduce_motion') === '1'; } catch (e) { /* ignore */ }
    rm.addEventListener('change', function () {
      try { localStorage.setItem('zyro_reduce_motion', rm.checked ? '1' : '0'); } catch (e) { /* ignore */ }
      document.documentElement.classList.toggle('reduce-motion', rm.checked);
      window.zyroToast(rm.checked ? 'Анимации уменьшены' : 'Анимации включены');
    });
  }
  var clear = document.querySelector('[data-clear-local]');
  if (clear) clear.addEventListener('click', function () {
    try {
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf('zyro_') === 0) localStorage.removeItem(k); });
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('zyro_') === 0) sessionStorage.removeItem(k); });
    } catch (e) { /* ignore */ }
    input.value = ''; if (rm) rm.checked = false;
    document.documentElement.classList.remove('reduce-motion');
    show(null);
    window.zyroToast('Данные сайта на этом устройстве очищены');
  });
})();
