/* ZyroWorld — поддержка: форма собирает текст обращения (без отправки на сервер) */
(function () {
  'use strict';
  var form = document.querySelector('[data-ticket]');
  if (!form) return;
  var err = form.querySelector('[data-form-error]');
  var result = form.querySelector('[data-ticket-result]');
  var out = form.querySelector('[data-ticket-text]');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var nick = String(f.get('nick') || '').trim();
    var msg = String(f.get('message') || '').trim();
    var problems = [];
    if (nick.length < 3) problems.push('укажи ник (минимум 3 символа)');
    if (msg.length < 10) problems.push('опиши ситуацию подробнее (минимум 10 символов)');
    if (problems.length) {
      err.textContent = 'Пожалуйста, ' + problems.join(' и ') + '.';
      err.hidden = false; result.hidden = true;
      return;
    }
    err.hidden = true;
    out.textContent = [
      'Обращение с сайта ZyroWorld',
      'Тема: ' + f.get('topic'),
      'Ник: ' + nick,
      'Издание: ' + f.get('edition'),
      '',
      'Сообщение:',
      msg,
    ].join('\n');
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ticket-open]');
    if (!b) return;
    var url = b.getAttribute('data-ticket-open');
    // окно открываем сразу (в обработчике клика), чтобы его не заблокировал браузер
    var win = window.open(url, '_blank', 'noopener');
    window.zyroCopy(out.textContent).then(function (ok) {
      window.zyroToast(ok ? 'Текст скопирован — вставь его в чат' : 'Скопируй текст обращения вручную');
    });
    if (!win) location.href = url;
  });
})();
