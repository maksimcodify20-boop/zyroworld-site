import { site, servers, links, features, shop, rules, team, news, faq } from './site.config.mjs';
import { pixelIcon, icon, brand } from './icons.mjs';
import { esc, ext } from './layout.mjs';

// ─────────────────────────── helpers ───────────────────────────
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const fmtDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

const STATUS_LABEL = {
  available: ['Доступно', 'ok'],
  unconfirmed: ['Уточняется', 'wait'],
  planned: ['Скоро', 'soon'],
};

function pageHero(kicker, title, text, extra = '') {
  return `
<section class="page-hero">
  <div class="page-hero-bg" aria-hidden="true"></div>
  <div class="container">
    <p class="kicker">${kicker}</p>
    <h1 class="page-title">${title}</h1>
    ${text ? `<p class="lead">${text}</p>` : ''}
    ${extra}
  </div>
</section>`;
}

function sectionHead(kicker, title, text = '', center = true) {
  return `<div class="section-head${center ? ' center' : ''} reveal">
    <p class="kicker">${kicker}</p>
    <h2 class="section-title">${title}</h2>
    ${text ? `<p class="section-text">${text}</p>` : ''}
  </div>`;
}

// Поле со значением и кнопкой копирования.
// toast — текст уведомления после копирования, btnText — подпись кнопки.
function copyField({ value, label, btnText = 'Копировать', toast = 'Скопировано!', emptyText = 'Адрес ещё не опубликован', mono = true }) {
  if (!value) {
    return `<div class="ip-field is-empty">
      <code>${esc(emptyText)}</code>
      <button class="btn btn-sm btn-ghost copy-btn" type="button" disabled title="${esc(emptyText)}">${icon('copy')}<span>${esc(btnText)}</span></button>
    </div>`;
  }
  return `<div class="ip-field${mono ? '' : ' is-text'}">
    <code data-copy-source>${esc(value)}</code>
    <button class="btn btn-sm btn-primary copy-btn" type="button" data-copy="${esc(value)}" data-copy-label="${esc(label)}" data-copy-toast="${esc(toast)}" aria-label="${esc(btnText)}: ${esc(value)}">${icon('copy', 'ic ic-copy')}${icon('check', 'ic ic-done')}<span>${esc(btnText)}</span></button>
  </div>`;
}

function serverState(kind) {
  return `<div class="server-state" data-server-state="${kind}" data-state="loading">
    <span class="dot"></span><span class="state-text" data-state-text>Проверяем статус…</span>
    <span class="players" data-players></span>
  </div>`;
}

// Полный адрес Java для копирования: адрес или адрес:порт, если порт известен
export const javaFull = () => servers.java.port ? `${servers.java.address}:${servers.java.port}` : servers.java.address;

export function connectCards() {
  const j = servers.java, b = servers.bedrock;
  return `
<div class="connect-grid">
  <article class="connect-card card-glow reveal" data-server="java">
    <div class="connect-top">
      <div class="connect-icon">${pixelIcon('crossplay')}</div>
      <div>
        <p class="pixel-label">JAVA EDITION</p>
        <h3>${esc(j.name)}</h3>
        <p class="connect-sub">ПК: Windows, macOS, Linux</p>
      </div>
      <span class="chip chip-turq">v${esc(j.version)}</span>
    </div>
    ${serverState('java')}
    <dl class="connect-list">
      <div><dt>IP сервера</dt><dd>${copyField({ value: javaFull(), label: 'IP Java', btnText: 'Скопировать IP', toast: 'IP скопирован!' })}</dd></div>
      <div><dt>Порт</dt><dd>${copyField({ value: j.port ? String(j.port) : '', label: 'порт Java', btnText: 'Скопировать порт', toast: 'Порт скопирован!', emptyText: 'Порт будет указан позже' })}</dd></div>
      <div class="connect-meta"><dt>Версия</dt><dd>${esc(j.version)}</dd><dt>Ядро</dt><dd>${site.core}</dd></div>
    </dl>
    <ol class="steps">
      <li>Запусти Minecraft Java Edition <b>${esc(j.version)}</b></li>
      <li>«Сетевая игра» → «Добавить сервер»</li>
      <li>Вставь IP в поле «Адрес сервера» и нажми «Готово»</li>
    </ol>
  </article>
  <article class="connect-card card-glow card-violet reveal" data-server="bedrock" style="--d:90ms">
    <div class="connect-top">
      <div class="connect-icon">${pixelIcon('teleport')}</div>
      <div>
        <p class="pixel-label">BEDROCK EDITION</p>
        <h3>${esc(b.name)}</h3>
        <p class="connect-sub">Телефоны, консоли, Windows</p>
      </div>
      <span class="chip chip-violet">${esc(b.protocol || 'Bedrock')}</span>
    </div>
    ${serverState('bedrock')}
    <dl class="connect-list">
      <div><dt>Адрес сервера</dt><dd>${copyField({ value: b.address, label: 'адрес Bedrock', btnText: 'Скопировать адрес', toast: 'IP скопирован!' })}</dd></div>
      <div class="connect-two">
        <div><dt>Порт</dt><dd>${copyField({ value: b.port ? String(b.port) : '', label: 'порт Bedrock', btnText: 'Скопировать порт', toast: 'Порт скопирован!', emptyText: 'Порт ещё не опубликован' })}</dd></div>
        <div><dt>Протокол</dt><dd><div class="ip-field is-static"><code>${esc(b.protocol || '—')}</code></div></dd></div>
      </div>
    </dl>
    <ol class="steps">
      <li>Открой Minecraft Bedrock</li>
      <li>«Играть» → «Серверы» → «Добавить сервер»</li>
      <li>Вставь адрес и порт, сохрани и подключись</li>
    </ol>
  </article>
</div>`;
}

function featureCards(list = features) {
  return `<div class="feature-grid">${list.map((f, i) => {
    const [label, cls] = STATUS_LABEL[f.status] || STATUS_LABEL.unconfirmed;
    return `<article class="feature-card reveal" style="--d:${i * 60}ms">
      <div class="feature-icon">${pixelIcon(f.icon)}</div>
      <span class="badge badge-${cls}">${label}</span>
      <h3>${esc(f.title)}</h3>
      <p>${esc(f.text)}</p>
    </article>`;
  }).join('')}</div>`;
}

function newsCard(n, full = false) {
  return `<article class="news-card reveal" id="${n.id}">
    <div class="news-meta"><span class="chip chip-blue">${esc(n.tag)}</span><time datetime="${n.date}">${fmtDate(n.date)}</time></div>
    <h3>${esc(n.title)}</h3>
    <p>${esc(full ? n.text : n.text.length > 170 ? n.text.slice(0, 167) + '…' : n.text)}</p>
    ${full ? '' : `<a class="link-arrow" href="/news#${n.id}">Читать ${icon('arrow')}</a>`}
  </article>`;
}

function socialCards() {
  const cards = [
    { cls: 'tg', href: links.telegram, ico: brand.telegram, title: 'Telegram', handle: '@zyroworldmn', text: 'Новости, анонсы и обновления сервера.', cta: 'Подписаться' },
    { cls: 'bot', href: links.telegramBot, ico: icon('bot'), title: 'Telegram-бот', handle: '@ZyroWorldServerBot', text: 'Бот сервера ZyroWorld в Telegram.', cta: 'Открыть бота' },
    { cls: 'ds', href: links.discord, ico: brand.discord, title: 'Discord', handle: 'discord.gg/e7N9hbuSy', text: 'Общение с игроками, голосовые каналы и поддержка.', cta: 'Вступить', discord: true },
    { cls: 'web', href: links.site, ico: icon('globe'), title: 'Сайт', handle: 'zyro-world.pages.dev', text: 'Официальный сайт ZyroWorld — ты здесь.', cta: 'Открыть', internal: true },
  ];
  return `<div class="social-grid">${cards.map((c, i) => `
    <a class="social-card social-${c.cls} reveal" style="--d:${i * 70}ms" ${c.internal ? `href="${c.href}"` : ext(c.href)}>
      <span class="social-ico">${c.ico}</span>
      <span class="social-body">
        <strong>${c.title}</strong>
        <span class="social-handle">${c.handle}</span>
        <span class="social-text">${c.text}</span>
        ${c.discord ? '<span class="social-live" data-discord-counts hidden></span>' : ''}
      </span>
      <span class="social-cta">${c.cta} ${icon('arrow')}</span>
    </a>`).join('')}</div>`;
}

function draftNote(text) {
  return `<div class="notice notice-warn reveal">${icon('info')}<div>${text}</div></div>`;
}

// ─────────────────────────── pages ───────────────────────────
const home = {
  path: '/', file: 'index.html', title: 'Главная',
  jsonld: {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', name: site.name, url: site.url + '/', inLanguage: 'ru', description: site.description },
      { '@type': 'Organization', name: site.name, url: site.url + '/', logo: site.url + '/assets/img/icon-512.png',
        founder: { '@type': 'Person', name: site.owner }, sameAs: [links.telegram, links.discord] },
    ],
  },
  body: () => `
<section class="hero">
  <div class="hero-bg" aria-hidden="true"><img src="/assets/img/hero-lobby.svg" alt="" width="1600" height="900" fetchpriority="high"></div>
  <div class="hero-shade" aria-hidden="true"></div>
  <div class="container hero-inner">
    <div class="hero-content">
      <p class="hero-badge"><span class="badge-cube"></span> Java + Bedrock · Paper · ${site.version}</p>
      <h1 class="hero-title"><span class="glitch" data-text="ZYROWORLD">ZYRO<span>WORLD</span></span></h1>
      <p class="hero-tagline">${esc(site.tagline)}</p>
      <p class="hero-sub">${esc(site.subtitle)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="#play">${pixelIcon('survival', 'px-icon btn-px')}Играть сейчас</a>
        <a class="btn btn-discord btn-lg" ${ext(links.discord)}>${brand.discord}Discord</a>
        <a class="btn btn-telegram btn-lg" ${ext(links.telegram)}>${brand.telegram}Telegram</a>
      </div>
      <div class="hero-status" data-hero-status>
        <div class="hero-ip">
          <span class="hero-ip-label">IP Java</span>
          <code>${esc(javaFull())}</code>
          <button class="btn btn-sm btn-primary copy-btn" type="button" data-copy="${esc(javaFull())}" data-copy-label="IP Java" data-copy-toast="IP скопирован!" aria-label="Скопировать IP: ${esc(javaFull())}">${icon('copy', 'ic ic-copy')}${icon('check', 'ic ic-done')}<span>Скопировать IP</span></button>
        </div>
        <a class="hero-ip-more" href="#play">Bedrock, порт и инструкция ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section class="facts-strip" aria-label="Коротко о сервере">
  <div class="container facts">
    <div class="fact"><span class="fact-k">Издания</span><span class="fact-v">Java + Bedrock</span></div>
    <div class="fact"><span class="fact-k">Версия</span><span class="fact-v">${site.version}</span></div>
    <div class="fact"><span class="fact-k">Ядро</span><span class="fact-v">${site.core}</span></div>
    <div class="fact"><span class="fact-k">Владелец</span><span class="fact-v">${site.owner}</span></div>
  </div>
</section>

<section class="section" id="play">
  <div class="container">
    ${sectionHead('Подключение', 'Как зайти на сервер', 'Выбери своё издание Minecraft, скопируй IP одним нажатием и подключайся.')}
    ${connectCards()}
  </div>
</section>

<section class="section section-alt" id="features">
  <div class="container">
    ${sectionHead('Игровые возможности', 'Что ждёт тебя на ZyroWorld', 'Метка на карточке показывает реальное состояние функции: «Доступно» — уже работает, «Уточняется» — наличие подтверждает администрация.')}
    ${featureCards()}
  </div>
</section>

<section class="section" id="shop-teaser">
  <div class="container">
    ${sectionHead('Магазин', 'Привилегии, кейсы и наборы', 'Каталог уже можно посмотреть. Онлайн-оплата будет подключена после выбора платёжного провайдера.')}
    <div class="cat-row reveal">
      ${shop.categories.map((c) => `<a class="cat-tile" href="/shop#${c.id}">${pixelIcon(c.icon)}<span>${c.title}</span></a>`).join('')}
    </div>
    <div class="center mt-32 reveal"><a class="btn btn-ghost" href="/shop">${icon('cart')}Открыть магазин</a></div>
  </div>
</section>

<section class="section section-alt" id="news">
  <div class="container">
    ${sectionHead('Новости', 'Последние события')}
    <div class="news-grid">${news.slice(0, 3).map((n) => newsCard(n)).join('')}</div>
    <div class="center mt-32 reveal"><a class="btn btn-ghost" href="/news">Все новости ${icon('arrow')}</a></div>
  </div>
</section>

<section class="section" id="community">
  <div class="container">
    ${sectionHead('Сообщество', 'Будь с нами на связи', 'Анонсы, общение с игроками и помощь — в наших каналах.')}
    ${socialCards()}
  </div>
</section>

<section class="section cta-section">
  <div class="container">
    <div class="cta-box reveal">
      <div class="cta-art" aria-hidden="true">${pixelIcon('clans')}</div>
      <div>
        <h2>Начни свою историю на ZyroWorld</h2>
        <p>Скопируй адрес, позови друзей и построй свой мир.</p>
      </div>
      <div class="cta-actions">
        <a class="btn btn-primary btn-lg" href="#play">Играть сейчас</a>
        <a class="btn btn-ghost btn-lg" href="/rules">Правила</a>
      </div>
    </div>
  </div>
</section>`,
};

const newsPage = {
  path: '/news', file: 'news.html', title: 'Новости',
  description: 'Новости Minecraft-сервера ZyroWorld: обновления, события и анонсы.',
  body: () => `
${pageHero('Новости', 'Новости ZyroWorld', 'Обновления сервера, события и анонсы. Самое свежее — также в Telegram и Discord.')}
<section class="section pt-0">
  <div class="container narrow">
    <div class="news-list">${news.map((n) => newsCard(n, true)).join('')}</div>
    <div class="notice reveal">${brand.telegram}<div>Хочешь узнавать новости первым? <a ${ext(links.telegram)}>Подпишись на Telegram-канал</a> или <a ${ext(links.discord)}>зайди в Discord</a>.</div></div>
  </div>
</section>`,
};

const shopPage = {
  path: '/shop', file: 'shop.html', title: 'Магазин',
  description: 'Магазин Minecraft-сервера ZyroWorld: привилегии, кейсы, валюта, наборы и бонусы.',
  scripts: ['/assets/js/shop.js'],
  body: () => `
${pageHero('Магазин', 'Магазин ZyroWorld', 'Привилегии, кейсы, игровая валюта, наборы и бонусы.')}
<section class="section pt-0">
  <div class="container">
    ${shop.paymentConnected ? '' : draftNote('<b>Онлайн-оплата пока не подключена.</b> Каталог показан для ознакомления: состав и цены — черновик и утверждаются владельцем. Покупка станет доступна после подключения платёжного провайдера — мы сообщим об этом в новостях.')}
    <div class="tabs reveal" role="tablist" aria-label="Категории магазина" data-shop-tabs>
      <button class="tab is-active" type="button" role="tab" aria-selected="true" data-filter="all">Все</button>
      ${shop.categories.map((c) => `<button class="tab" type="button" role="tab" aria-selected="false" data-filter="${c.id}" id="${c.id}">${pixelIcon(c.icon)}${c.title}</button>`).join('')}
    </div>
    <div class="shop-grid" data-shop-grid>
      ${shop.items.map((it, i) => {
        const cat = shop.categories.find((c) => c.id === it.cat);
        const price = it.price != null ? `${it.price} ${shop.currency}` : 'Цена не утверждена';
        return `<article class="product accent-${it.accent}${it.featured ? ' is-featured' : ''} reveal" data-cat="${it.cat}" style="--d:${(i % 4) * 60}ms">
          ${it.featured ? '<span class="product-ribbon">Популярное</span>' : ''}
          <div class="product-art">${pixelIcon(cat.icon)}</div>
          <p class="product-cat">${cat.title}</p>
          <h3>${esc(it.name)}</h3>
          <p class="product-text">${esc(it.text)}</p>
          <ul class="perks">${it.perks.map((p) => `<li>${icon('check')}${esc(p)}</li>`).join('')}</ul>
          <div class="product-foot">
            <span class="price${it.price == null ? ' is-tbd' : ''}">${price}</span>
            <button class="btn btn-sm btn-primary" type="button" data-buy="${esc(it.name)}">${icon('cart')}Купить</button>
          </div>
        </article>`;
      }).join('')}
    </div>
  </div>
</section>
<dialog class="modal" data-buy-modal aria-labelledby="buy-title">
  <form method="dialog" class="modal-box">
    <button class="modal-close" value="close" aria-label="Закрыть">${icon('close')}</button>
    <div class="modal-icon">${pixelIcon('chest')}</div>
    <h2 id="buy-title">Оплата скоро появится</h2>
    <p>Товар: <b data-buy-name></b></p>
    <p class="muted">Онлайн-оплата на сайте ещё не подключена — мы не принимаем платежи через сайт и не просим вводить данные карты. Когда владелец подключит платёжного провайдера, покупка заработает здесь же.</p>
    <p class="muted">Вопросы по донату — в поддержку:</p>
    <div class="modal-actions">
      <a class="btn btn-telegram" ${ext(links.telegramBot)}>${icon('bot')}Telegram-бот</a>
      <a class="btn btn-discord" ${ext(links.discord)}>${brand.discord}Discord</a>
    </div>
  </form>
</dialog>`,
};

const rulesPage = {
  path: '/rules', file: 'rules.html', title: 'Правила',
  description: 'Правила Minecraft-сервера ZyroWorld: общение, читы, PvP, гриферство, баги и наказания.',
  body: () => `
${pageHero('Правила', 'Правила сервера', 'Играя на ZyroWorld, ты соглашаешься соблюдать эти правила.', `<p class="muted small">Обновлено: ${fmtDate(rules.updated)}</p>`)}
<section class="section pt-0">
  <div class="container">
    ${rules.approved ? '' : draftNote('<b>Черновик правил.</b> Текст подготовлен как основа и должен быть утверждён владельцем сервера ZyroVantor. Сроки наказаний будут добавлены после утверждения.')}
    <div class="rules-layout">
      <nav class="rules-toc reveal" aria-label="Разделы правил">
        <p class="pixel-label">РАЗДЕЛЫ</p>
        <ol>${rules.sections.map((s, i) => `<li><a href="#${s.id}"><span>${i + 1}</span>${s.title}</a></li>`).join('')}</ol>
      </nav>
      <div class="rules-body">
        ${rules.sections.map((s, i) => `
        <section class="rule-section reveal" id="${s.id}">
          <h2><span class="rule-num">${i + 1}</span>${s.title}</h2>
          <ol class="rule-list">${s.items.map((t, k) => `<li id="${s.id}-${k + 1}"><a class="rule-code" href="#${s.id}-${k + 1}">${i + 1}.${k + 1}</a><p>${esc(t)}</p></li>`).join('')}</ol>
        </section>`).join('')}
        <div class="notice reveal">${icon('info')}<div>Незнание правил не освобождает от ответственности. Вопросы по правилам и обжалование наказаний — через <a href="/support">поддержку</a>.</div></div>
      </div>
    </div>
  </div>
</section>`,
};

const teamPage = {
  path: '/team', file: 'team.html', title: 'Команда',
  description: 'Команда Minecraft-сервера ZyroWorld: владелец, администраторы, модераторы и помощники.',
  body: () => `
${pageHero('Команда', 'Команда проекта', 'Люди, которые создают и развивают ZyroWorld.')}
<section class="section pt-0">
  <div class="container">
    ${team.map((g) => `
    <div class="team-group reveal" id="${g.id}">
      <h2 class="team-role role-${g.color}">${g.role}</h2>
      ${g.members.length ? `<div class="team-grid">${g.members.map((m) => `
        <article class="member-card role-${g.color}">
          <div class="member-avatar">${pixelIcon('person')}</div>
          <div>
            <h3>${esc(m.name)}</h3>
            <span class="chip chip-${g.color === 'gold' ? 'gold' : g.color}">${g.role === 'Владелец' ? 'Владелец' : g.role.replace(/ы$|и$/, '')}</span>
            ${m.note ? `<p>${esc(m.note)}</p>` : ''}
          </div>
        </article>`).join('')}</div>` : `
        <div class="empty-card">
          ${pixelIcon('person', 'px-icon is-ghost')}
          <div><b>Пока никого нет</b><p>Состав будет опубликован после назначения. Новости о наборе в команду — в <a ${ext(links.discord)}>Discord</a>.</p></div>
        </div>`}
    </div>`).join('')}
    <div class="cta-box small reveal">
      <div class="cta-art" aria-hidden="true">${pixelIcon('heart')}</div>
      <div><h2>Хочешь в команду?</h2><p>Следи за объявлениями о наборе в Discord и Telegram.</p></div>
      <div class="cta-actions"><a class="btn btn-discord" ${ext(links.discord)}>${brand.discord}Discord</a></div>
    </div>
  </div>
</section>`,
};

const supportPage = {
  path: '/support', file: 'support.html', title: 'Поддержка',
  description: 'Поддержка игроков ZyroWorld: ответы на вопросы, жалобы, сообщения об ошибках и контакты.',
  scripts: ['/assets/js/support.js'],
  body: () => `
${pageHero('Поддержка', 'Центр поддержки', 'Ответы на частые вопросы и связь с администрацией.')}
<section class="section pt-0">
  <div class="container">
    <div class="support-contacts">
      <a class="contact-card reveal" ${ext(links.telegramBot)}><span class="social-ico tg">${icon('bot')}</span><span><b>Telegram-бот</b><small>@ZyroWorldServerBot</small></span>${icon('external')}</a>
      <a class="contact-card reveal" ${ext(links.discord)}><span class="social-ico ds">${brand.discord}</span><span><b>Discord</b><small>Сервер сообщества</small></span>${icon('external')}</a>
      <a class="contact-card reveal" ${ext(links.telegram)}><span class="social-ico tg">${brand.telegram}</span><span><b>Telegram-канал</b><small>@zyroworldmn</small></span>${icon('external')}</a>
    </div>

    <div class="support-layout">
      <div>
        <h2 class="block-title reveal">Частые вопросы</h2>
        <div class="faq">${faq.map((f) => `<details class="faq-item reveal"><summary>${esc(f.q)}<span class="faq-plus"></span></summary><p>${esc(f.a)}</p></details>`).join('')}</div>
      </div>
      <div>
        <h2 class="block-title reveal">Написать обращение</h2>
        <form class="ticket-form card-glow reveal" data-ticket novalidate>
          <p class="muted small">Форма ничего не отправляет на сервер: она соберёт текст обращения, который ты скопируешь и отправишь в Telegram-бот или Discord.</p>
          <label>Тема
            <select name="topic" required>
              <option>Вопрос</option>
              <option>Жалоба на игрока</option>
              <option>Сообщение об ошибке (баг)</option>
              <option>Обжалование наказания</option>
              <option>Вопрос по донату</option>
              <option>Другое</option>
            </select>
          </label>
          <div class="form-row">
            <label>Твой ник
              <input name="nick" type="text" maxlength="32" autocomplete="nickname" placeholder="Ник в Minecraft" required>
            </label>
            <label>Издание
              <select name="edition"><option>Java Edition</option><option>Bedrock Edition</option></select>
            </label>
          </div>
          <label>Сообщение
            <textarea name="message" rows="5" maxlength="2000" placeholder="Опиши ситуацию: что, где и когда произошло" required></textarea>
          </label>
          <p class="form-error" data-form-error hidden></p>
          <button class="btn btn-primary btn-block" type="submit">${icon('send')}Подготовить обращение</button>
          <div class="ticket-result" data-ticket-result hidden>
            <pre data-ticket-text></pre>
            <div class="ticket-actions">
              <button class="btn btn-telegram" type="button" data-ticket-open="${links.telegramBot}">${icon('bot')}Скопировать и открыть бота</button>
              <button class="btn btn-discord" type="button" data-ticket-open="${links.discord}">${brand.discord}Скопировать и открыть Discord</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</section>`,
};

const statusPage = {
  path: '/status', file: 'status.html', title: 'Статус сервера',
  description: 'Статус Minecraft-сервера ZyroWorld в реальном времени: онлайн, количество игроков и версия.',
  body: () => `
${pageHero('Мониторинг', 'Статус сервера', 'Проверка в реальном времени. Данные обновляются автоматически каждую минуту.')}
<section class="section pt-0">
  <div class="container">
    <div class="status-board" data-status-board>
      ${['java', 'bedrock'].map((k) => `
      <article class="status-card card-glow reveal" data-status-detail="${k}">
        <header>
          <div class="connect-icon">${pixelIcon(k === 'java' ? 'crossplay' : 'teleport')}</div>
          <div><p class="pixel-label">${k === 'java' ? 'JAVA EDITION' : 'BEDROCK EDITION'}</p>
          <h2 data-detail-address>${esc(k === 'java' ? javaFull() || 'Адрес не опубликован' : (servers.bedrock.address ? servers.bedrock.address + (servers.bedrock.port ? ':' + servers.bedrock.port : '') : 'Адрес не опубликован'))}</h2></div>
        </header>
        ${serverState(k)}
        <dl class="stat-grid">
          <div><dt>Игроки</dt><dd data-detail="players">—</dd></div>
          <div><dt>Версия</dt><dd data-detail="version">—</dd></div>
          <div><dt>Ядро / ПО</dt><dd data-detail="software">—</dd></div>
          <div><dt>Проверено</dt><dd data-detail="checked">—</dd></div>
        </dl>
        <div class="motd" data-detail="motd" hidden></div>
        <div class="player-list" data-detail="list" hidden></div>
      </article>`).join('')}
    </div>
    <div class="status-actions reveal">
      <button class="btn btn-ghost" type="button" data-status-refresh>${icon('refresh')}Обновить сейчас</button>
      <p class="muted small">Источник данных: публичный API <a ${ext('https://mcsrvstat.us/')}>mcsrvstat.us</a> (кешируется до ~1 минуты). Если адрес сервера не опубликован, проверка не выполняется.</p>
    </div>

    <div class="community-status reveal">
      <h2 class="block-title">Сообщество</h2>
      <div class="stat-grid wide">
        <div><dt>Discord: участников</dt><dd data-discord="members">—</dd></div>
        <div><dt>Discord: сейчас в сети</dt><dd data-discord="online">—</dd></div>
      </div>
      <p class="muted small" data-discord-note>Данные приглашения Discord загружаются из публичного API Discord.</p>
    </div>
  </div>
</section>`,
};

const accountPage = {
  path: '/account', file: 'account.html', title: 'Личный кабинет',
  description: 'Личный кабинет игрока ZyroWorld: профиль, статистика, покупки и привилегии.',
  scripts: ['/assets/js/account.js'],
  body: () => `
${pageHero('Аккаунт', 'Личный кабинет', '')}
<section class="section pt-0">
  <div class="container">
    <div class="notice notice-warn reveal">${icon('lock')}<div><b>Вход в аккаунт пока не подключён.</b> Это интерфейс будущего кабинета. Мы не запрашиваем пароли и не создаём аккаунты на сайте. Статистика, покупки и привилегии появятся, когда владелец выберет способ авторизации и подключит API сервера.</div></div>

    <div class="account-layout">
      <aside class="account-side card-glow reveal">
        <div class="account-avatar" data-avatar>
          ${pixelIcon('person')}
        </div>
        <p class="account-nick" data-nick-display>Гость</p>
        <span class="chip chip-muted">Не авторизован</span>
        <nav class="account-tabs" role="tablist" aria-label="Разделы кабинета" data-account-tabs>
          <button role="tab" type="button" class="is-active" aria-selected="true" data-tab="profile">${icon('user')}Профиль</button>
          <button role="tab" type="button" aria-selected="false" data-tab="stats">${icon('chart')}Статистика</button>
          <button role="tab" type="button" aria-selected="false" data-tab="purchases">${icon('history')}История покупок</button>
          <button role="tab" type="button" aria-selected="false" data-tab="ranks">${icon('cart')}Привилегии</button>
          <button role="tab" type="button" aria-selected="false" data-tab="settings">${icon('settings')}Настройки</button>
        </nav>
      </aside>

      <div class="account-main">
        <section class="account-panel card-glow is-active" data-panel="profile" role="tabpanel">
          <h2>Профиль игрока</h2>
          <form class="nick-form" data-nick-form>
            <label>Minecraft-ник
              <input name="nick" type="text" maxlength="16" pattern="[A-Za-z0-9_]{3,16}" placeholder="Например, Steve_2026" autocomplete="nickname" data-nick-input>
            </label>
            <button class="btn btn-primary" type="submit">Сохранить на этом устройстве</button>
          </form>
          <p class="muted small">Ник хранится только в твоём браузере (localStorage) и нужен для предпросмотра. Это не вход в аккаунт. Скин подгружается с mc-heads.net и отображается только для ников лицензионной Java Edition.</p>
          <div class="profile-preview" data-profile-preview hidden>
            <img data-skin alt="Скин игрока" width="120" height="270" loading="lazy">
            <dl class="stat-grid">
              <div><dt>Ник</dt><dd data-p="nick">—</dd></div>
              <div><dt>Ранг</dt><dd>Нет данных</dd></div>
              <div><dt>Первый вход</dt><dd>Нет данных</dd></div>
              <div><dt>Клан</dt><dd>Нет данных</dd></div>
            </dl>
          </div>
        </section>

        <section class="account-panel card-glow" data-panel="stats" role="tabpanel" hidden>
          <h2>Статистика</h2>
          <dl class="stat-grid">
            <div><dt>Время в игре</dt><dd>—</dd></div>
            <div><dt>Убийства</dt><dd>—</dd></div>
            <div><dt>Смерти</dt><dd>—</dd></div>
            <div><dt>Баланс</dt><dd>—</dd></div>
            <div><dt>Добыто блоков</dt><dd>—</dd></div>
            <div><dt>Поставлено блоков</dt><dd>—</dd></div>
          </dl>
          <p class="muted small">Статистика появится после подключения API, которое отдаёт данные игроков с сервера (например, плагин с HTTP API или экспорт в базу данных).</p>
        </section>

        <section class="account-panel card-glow" data-panel="purchases" role="tabpanel" hidden>
          <h2>История покупок</h2>
          <div class="empty-card">${pixelIcon('chest', 'px-icon is-ghost')}<div><b>Покупок пока нет</b><p>Онлайн-оплата ещё не подключена. После запуска здесь будет история заказов.</p></div></div>
        </section>

        <section class="account-panel card-glow" data-panel="ranks" role="tabpanel" hidden>
          <h2>Привилегии</h2>
          <div class="empty-card">${pixelIcon('crown', 'px-icon is-ghost')}<div><b>Активных привилегий нет</b><p>Посмотреть доступные привилегии можно в <a href="/shop#ranks">магазине</a>.</p></div></div>
        </section>

        <section class="account-panel card-glow" data-panel="settings" role="tabpanel" hidden>
          <h2>Настройки</h2>
          <label class="switch"><input type="checkbox" data-setting="reduceMotion"><span class="switch-ui"></span><span>Уменьшить анимации на сайте</span></label>
          <p class="muted small">Настройки сохраняются только в этом браузере.</p>
          <button class="btn btn-ghost" type="button" data-clear-local>Очистить данные сайта на этом устройстве</button>
        </section>

        <section class="account-roadmap reveal">
          <h2 class="block-title">Что нужно для запуска кабинета</h2>
          <ol class="steps">
            <li>Выбрать способ входа: через Telegram (Telegram Login / бот @ZyroWorldServerBot), Discord OAuth или привязка по коду из игры.</li>
            <li>Подключить серверную часть (например, Cloudflare Worker + база D1) для хранения аккаунтов и покупок.</li>
            <li>Добавить плагин на сервер Paper, который отдаёт статистику игроков по API.</li>
            <li>Подключить платёжного провайдера для истории покупок и автоматической выдачи привилегий.</li>
          </ol>
        </section>
      </div>
    </div>
  </div>
</section>`,
};

const notFound = {
  path: '/404', file: '404.html', title: 'Страница не найдена', noindex: true,
  body: () => `
<section class="section notfound">
  <div class="container center">
    <div class="nf-code" aria-hidden="true">404</div>
    <h1 class="page-title">Этот чанк ещё не сгенерирован</h1>
    <p class="lead">Страница не найдена. Возможно, её перенесли или адрес набран с ошибкой.</p>
    <div class="hero-actions center-row">
      <a class="btn btn-primary" href="/">На главную</a>
      <a class="btn btn-ghost" href="/support">Поддержка</a>
    </div>
  </div>
</section>`,
};

export const pages = [home, newsPage, shopPage, rulesPage, teamPage, supportPage, statusPage, accountPage, notFound];
