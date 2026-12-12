/* ZyroWorld — реальная проверка статуса сервера.
   Источник: публичный API https://api.mcsrvstat.us (v3). Фиктивный онлайн не показывается:
   если адрес сервера не указан в src/site.config.mjs, запрос не выполняется. */
(function () {
  'use strict';
  var CFG = window.ZYRO_CONFIG || { servers: {} };
  var TTL = 60 * 1000;
  var CACHE_KEY = 'zyro_status_';

  function endpoint(kind) {
    var s = CFG.servers[kind] || {};
    var addr = (s.address || '').trim();
    if (!addr) return null;
    var host = encodeURIComponent(addr) + (s.port ? ':' + Number(s.port) : '');
    if (kind === 'bedrock') return 'https://api.mcsrvstat.us/bedrock/3/' + host;
    return 'https://api.mcsrvstat.us/3/' + host;
  }

  function readCache(kind) {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY + kind);
      if (!raw) return null;
      var c = JSON.parse(raw);
      return Date.now() - c.t < TTL ? c.v : null;
    } catch (e) { return null; }
  }
  function writeCache(kind, v) {
    try { sessionStorage.setItem(CACHE_KEY + kind, JSON.stringify({ t: Date.now(), v: v })); } catch (e) { /* приватный режим */ }
  }

  function query(kind, force) {
    var s = CFG.servers[kind] || {};
    if (!(s.address || '').trim()) return Promise.resolve({ state: 'unset' });
    // Java через туннель без известного порта не проверяем: результат был бы недостоверным
    if (kind === 'java' && !s.port) return Promise.resolve({ state: 'noport' });
    var url = endpoint(kind);
    if (!force) { var cached = readCache(kind); if (cached) return Promise.resolve(cached); }
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 12000);
    return fetch(url, { signal: ctrl && ctrl.signal, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        var res = { state: d.online ? 'online' : 'offline', data: d, checked: Date.now() };
        writeCache(kind, res);
        return res;
      })
      .catch(function () { return { state: 'error', checked: Date.now() }; })
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  var TEXT = {
    online: 'Онлайн',
    offline: 'Оффлайн',
    unset: 'Адрес сервера ещё не опубликован',
    noport: 'Статус Java появится после указания порта',
    error: 'Не удалось проверить статус',
    loading: 'Проверяем статус…',
  };

  function playersText(d) {
    if (!d || !d.players) return '';
    return d.players.online + ' / ' + d.players.max + ' игроков';
  }
  function timeText(t) {
    if (!t) return '—';
    return new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function renderState(kind, res) {
    document.querySelectorAll('[data-server-state="' + kind + '"]').forEach(function (el) {
      el.setAttribute('data-state', res.state);
      var t = el.querySelector('[data-state-text]');
      if (t) t.textContent = TEXT[res.state];
      var p = el.querySelector('[data-players]');
      if (p) p.textContent = res.state === 'online' ? playersText(res.data) : '';
    });

    var card = document.querySelector('[data-status-detail="' + kind + '"]');
    if (!card) return;
    var d = res.data || {};
    var set = function (key, val) { var n = card.querySelector('[data-detail="' + key + '"]'); if (n) n.textContent = val; };
    set('players', res.state === 'online' ? playersText(d) : '—');
    set('version', d.version || (res.state === 'unset' ? 'Не опубликован' : '—'));
    var unchecked = res.state === 'unset' || res.state === 'noport';
    set('software', d.software || '—');
    set('checked', unchecked ? 'Не выполнялась' : timeText(res.checked));

    var motd = card.querySelector('[data-detail="motd"]');
    if (motd) {
      var lines = d.motd && d.motd.clean;
      motd.hidden = !(res.state === 'online' && lines && lines.length);
      motd.textContent = lines ? lines.join('\n') : '';
    }
    var list = card.querySelector('[data-detail="list"]');
    if (list) {
      var names = (d.players && d.players.list) || [];
      list.hidden = !(res.state === 'online' && names.length);
      list.innerHTML = '';
      names.slice(0, 100).forEach(function (pl) {
        var s = document.createElement('span'); s.textContent = pl.name || pl; list.appendChild(s);
      });
    }
  }

  function renderPill(results) {
    var pill = document.querySelector('[data-status-pill]');
    if (!pill) return;
    var checkable = function (r) { return r.state !== 'unset' && r.state !== 'noport'; };
    var main = checkable(results.java) ? results.java : results.bedrock;
    var dot = pill.querySelector('[data-status-dot]');
    var text = pill.querySelector('[data-status-pill-text]');
    dot.className = 'dot' + (main.state === 'online' ? ' is-online' : main.state === 'offline' ? ' is-offline' : '');
    if (main.state === 'online') text.textContent = 'Онлайн · ' + (main.data.players ? main.data.players.online : 0);
    else if (main.state === 'offline') text.textContent = 'Оффлайн';
    else text.textContent = 'Статус';
    pill.title = checkable(main) ? 'Статус сервера: ' + TEXT[main.state] : TEXT[main.state];
  }

  function refresh(force) {
    ['java', 'bedrock'].forEach(function (k) {
      if (force) renderState(k, { state: 'loading' });
    });
    return Promise.all([query('java', force), query('bedrock', force)]).then(function (r) {
      var results = { java: r[0], bedrock: r[1] };
      renderState('java', results.java);
      renderState('bedrock', results.bedrock);
      renderPill(results);
    });
  }

  refresh(false);

  var board = document.querySelector('[data-status-board]');
  var btn = document.querySelector('[data-status-refresh]');
  if (btn) btn.addEventListener('click', function () {
    btn.disabled = true;
    refresh(true).then(function () { btn.disabled = false; window.zyroToast && window.zyroToast('Статус обновлён'); });
  });
  if (board) setInterval(function () { if (!document.hidden) refresh(true); }, TTL);

  // ── Discord: число участников по публичному приглашению ──
  var code = CFG.links && CFG.links.discordInviteCode;
  var dTargets = document.querySelectorAll('[data-discord], [data-discord-counts]');
  if (code && dTargets.length) {
    fetch('https://discord.com/api/v10/invites/' + encodeURIComponent(code) + '?with_counts=true')
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (d) {
        var members = d.approximate_member_count, online = d.approximate_presence_count;
        if (members == null) throw new Error();
        var fmt = function (n) { return Number(n).toLocaleString('ru-RU'); };
        document.querySelectorAll('[data-discord="members"]').forEach(function (n) { n.textContent = fmt(members); });
        document.querySelectorAll('[data-discord="online"]').forEach(function (n) { n.textContent = fmt(online); });
        document.querySelectorAll('[data-discord-counts]').forEach(function (n) {
          n.innerHTML = '<span class="dot is-online"></span>' + fmt(online) + ' в сети · ' + fmt(members) + ' участников';
          n.hidden = false;
        });
      })
      .catch(function () {
        var note = document.querySelector('[data-discord-note]');
        if (note) note.textContent = 'Не удалось загрузить данные Discord (приглашение недоступно или запрос заблокирован браузером).';
      });
  }
})();
