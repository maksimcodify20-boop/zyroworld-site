// Сборка сайта ZyroWorld: src/ + public/ → dist/
// Без внешних зависимостей, нужен только Node.js 18+.
import { mkdirSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { site, servers, links } from './src/site.config.mjs';
import { createHash } from 'node:crypto';
import { layout, INLINE_HEAD_SCRIPT } from './src/layout.mjs';
import { pages } from './src/pages.mjs';

const DIST = new URL('./dist/', import.meta.url).pathname;
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// 1. Статические файлы
cpSync(new URL('./public/', import.meta.url).pathname, DIST, { recursive: true });

// 2. Конфиг для браузера (только публичные данные)
const clientConfig = {
  servers,
  links: { discordInviteCode: links.discordInviteCode, telegramBot: links.telegramBot, discord: links.discord },
  version: site.version,
};
writeFileSync(join(DIST, 'assets/js/config.js'),
  `/* Сгенерировано build.mjs из src/site.config.mjs — не редактируйте вручную */\nwindow.ZYRO_CONFIG = ${JSON.stringify(clientConfig, null, 2)};\n`);

// 3. Страницы
for (const p of pages) {
  const html = layout({ ...p, body: p.body() });
  writeFileSync(join(DIST, p.file), html);
  console.log('  ✓', p.file.padEnd(14), p.path);
}

// 4. sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter((p) => !p.noindex).map((p) =>
  `  <url><loc>${site.url}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod><priority>${p.path === '/' ? '1.0' : '0.7'}</priority></url>`);
writeFileSync(join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

// 5. Заголовки Cloudflare Pages (безопасность + кеширование)
const inlineHash = createHash('sha256').update(INLINE_HEAD_SCRIPT).digest('base64');
const csp = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${inlineHash}'`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://mc-heads.net",
  "connect-src 'self' https://api.mcsrvstat.us https://discord.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');
writeFileSync(join(DIST, '_headers'), `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains

/assets/img/*
  Cache-Control: public, max-age=604800

/assets/css/*
  Cache-Control: public, max-age=3600, must-revalidate

/assets/js/*
  Cache-Control: public, max-age=3600, must-revalidate
`);

console.log(`Готово: ${pages.length} страниц → dist/`);
