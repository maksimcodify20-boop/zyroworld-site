import { site, links } from './site.config.mjs';
import { icon, brand, logoMark } from './icons.mjs';

// Единственный встроенный скрипт: его SHA-256 добавляется в CSP (dist/_headers)
export const INLINE_HEAD_SCRIPT = "document.documentElement.classList.add('js');try{if(localStorage.getItem('zyro_reduce_motion')==='1')document.documentElement.classList.add('reduce-motion')}catch(e){}";

export const NAV = [
  { path: '/', label: 'Главная' },
  { path: '/#play', label: 'Как зайти' },
  { path: '/news', label: 'Новости' },
  { path: '/shop', label: 'Магазин' },
  { path: '/rules', label: 'Правила' },
  { path: '/team', label: 'Команда' },
  { path: '/support', label: 'Поддержка' },
  { path: '/status', label: 'Статус' },
];

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const ext = (href) => `href="${href}" target="_blank" rel="noopener noreferrer"`;

function header(active) {
  const items = NAV.map((n) =>
    `<li><a href="${n.path}"${n.path === active ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  return `
<a class="skip-link" href="#main">Перейти к содержимому</a>
<header class="site-header" data-header>
  <div class="container header-inner">
    <a class="logo" href="/" aria-label="ZyroWorld — на главную">${logoMark}<span class="logo-text">ZYRO<b>WORLD</b></span></a>
    <nav class="main-nav" id="main-nav" aria-label="Основная навигация" data-nav>
      <ul>${items}</ul>
      <div class="nav-mobile-extra">
        <a class="btn btn-primary btn-block" href="/account">${icon('user')}Личный кабинет</a>
        <div class="nav-socials">
          <a class="icon-btn" ${ext(links.telegram)} aria-label="Telegram-канал">${brand.telegram}</a>
          <a class="icon-btn" ${ext(links.discord)} aria-label="Discord">${brand.discord}</a>
          <a class="icon-btn" ${ext(links.telegramBot)} aria-label="Telegram-бот">${icon('bot')}</a>
        </div>
      </div>
    </nav>
    <div class="header-actions">
      <a class="status-pill" href="/status" data-status-pill title="Статус сервера">
        <span class="dot" data-status-dot></span><span data-status-pill-text>Статус</span>
      </a>
      <a class="btn btn-ghost btn-sm header-account${active === '/account' ? ' is-active' : ''}" href="/account">${icon('user')}<span>Кабинет</span></a>
      <button class="burger" type="button" aria-label="Открыть меню" aria-controls="main-nav" aria-expanded="false" data-burger>
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</header>`;
}

function footer() {
  const year = new Date().getFullYear();
  return `
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="logo" href="/" aria-label="ZyroWorld — на главную">${logoMark}<span class="logo-text">ZYRO<b>WORLD</b></span></a>
        <p>${esc(site.tagline)}</p>
        <p class="muted small">Minecraft Java + Bedrock · ядро ${site.core} · версия ${site.version}<br>Владелец проекта — ${site.owner}</p>
      </div>
      <div>
        <h3 class="footer-title">Сервер</h3>
        <ul class="footer-links">
          <li><a href="/#play">Как начать играть</a></li>
          <li><a href="/status">Статус сервера</a></li>
          <li><a href="/news">Новости</a></li>
          <li><a href="/rules">Правила</a></li>
        </ul>
      </div>
      <div>
        <h3 class="footer-title">Проект</h3>
        <ul class="footer-links">
          <li><a href="/shop">Магазин</a></li>
          <li><a href="/team">Команда</a></li>
          <li><a href="/support">Поддержка</a></li>
          <li><a href="/account">Личный кабинет</a></li>
        </ul>
      </div>
      <div>
        <h3 class="footer-title">Сообщество</h3>
        <ul class="footer-links">
          <li><a ${ext(links.telegram)}>${brand.telegram} Telegram</a></li>
          <li><a ${ext(links.telegramBot)}>${icon('bot')} Telegram-бот</a></li>
          <li><a ${ext(links.discord)}>${brand.discord} Discord</a></li>
          <li><a href="${links.site}">${icon('globe')} zyro-world.pages.dev</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ${year} ZyroWorld. Все права защищены.</p>
      <p class="muted small">ZyroWorld не является официальным продуктом Minecraft. Не одобрено и не связано с Mojang или Microsoft.</p>
    </div>
  </div>
</footer>
<div class="toast" role="status" aria-live="polite" data-toast></div>`;
}

export function layout({ path, title, description, body, scripts = [], jsonld, noindex }) {
  const fullTitle = path === '/' ? `${site.name} — ${site.tagline}` : `${title} — ${site.name}`;
  const canonical = site.url + (path === '/' ? '/' : path);
  const desc = description || site.description;
  const ld = jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : '';
  const scriptTags = ['/assets/js/config.js', '/assets/js/main.js', '/assets/js/status.js', ...scripts]
    .map((s) => `<script src="${s}" defer></script>`).join('\n');
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<script>${INLINE_HEAD_SCRIPT}</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta name="theme-color" content="#060913">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="ru_RU">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}/assets/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${site.url}/assets/img/og-image.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Unbounded:wght@500;700;800;900&family=Press+Start+2P&display=swap">
<link rel="stylesheet" href="/assets/css/style.css">
${ld}
</head>
<body data-page="${path}">
${header(path)}
<main id="main">
${body}
</main>
${footer()}
${scriptTags}
</body>
</html>
`;
}
