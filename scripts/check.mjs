// Проверка собранного сайта без зависимостей: npm test
// Убеждается, что все страницы собраны, а внутренние ссылки, якоря и файлы существуют.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const PAGES = { '/': 'index.html', '/news': 'news.html', '/shop': 'shop.html', '/rules': 'rules.html', '/team': 'team.html',
  '/support': 'support.html', '/status': 'status.html', '/account': 'account.html', '/404': '404.html' };
const REQUIRED = ['sitemap.xml', 'robots.txt', '_headers', '_redirects', 'favicon.svg', 'site.webmanifest',
  'assets/css/style.css', 'assets/js/config.js', 'assets/js/main.js', 'assets/js/status.js', 'assets/js/shop.js',
  'assets/js/support.js', 'assets/js/account.js', 'assets/img/hero-lobby.svg', 'assets/img/og-image.png',
  'assets/img/apple-touch-icon.png', 'assets/img/icon-192.png', 'assets/img/icon-512.png'];
const EXTERNAL = ['https://t.me/zyroworldmn', 'https://t.me/ZyroWorldServerBot', 'https://discord.gg/e7N9hbuSy', 'https://zyro-world.pages.dev/'];

let fails = 0, checks = 0;
const check = (cond, msg) => { checks++; if (!cond) { fails++; console.error('FAIL', msg); } };

for (const f of REQUIRED) check(existsSync(join(DIST, f)), `файл ${f}`);
const html = {};
for (const [path, file] of Object.entries(PAGES)) {
  check(existsSync(join(DIST, file)), `страница ${path}`);
  if (existsSync(join(DIST, file))) html[path] = readFileSync(join(DIST, file), 'utf8');
}
const ids = (s) => new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const allHtml = Object.values(html).join('\n');
for (const ext of EXTERNAL) check(allHtml.includes(`href="${ext}"`), `внешняя ссылка ${ext}`);

for (const [page, s] of Object.entries(html)) {
  check(/<title>[^<]+<\/title>/.test(s), `${page}: <title>`);
  check(/<meta name="description" content="[^"]+">/.test(s), `${page}: meta description`);
  for (const [, attr] of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(attr)) continue;
    const [p, hash] = attr.split('#');
    const target = p === '' ? page : p;
    if (/\.[a-z0-9]+$/i.test(target)) { check(existsSync(join(DIST, target)), `${page}: файл ${attr}`); continue; }
    const file = PAGES[target];
    check(!!file, `${page}: ссылка ${attr}`);
    if (file && hash) check(ids(html[target] || '').has(hash), `${page}: якорь ${attr}`);
  }
}
// Блок «Как зайти на сервер»: адреса берутся из src/site.config.mjs
const { servers } = await import('../src/site.config.mjs');
const home = html['/'] || '';
check(home.includes('id="play"'), 'главная: блок #play');
check(/<a href="\/#play"[^>]*>Как зайти<\/a>/.test(allHtml), 'навигация: ссылка «Как зайти»');
check(home.includes(`data-copy="${servers.java.address}${servers.java.port ? ':' + servers.java.port : ''}"`), 'главная: копирование IP Java');
check(home.includes(`data-copy="${servers.bedrock.address}"`), 'главная: копирование адреса Bedrock');
if (servers.bedrock.port) check(home.includes(`data-copy="${servers.bedrock.port}"`), 'главная: копирование порта Bedrock');
check(home.includes('Скопировать IP') && home.includes('Скопировать адрес') && home.includes('Скопировать порт'), 'главная: подписи кнопок');
check(home.includes('data-copy-toast="IP скопирован!"'), 'главная: уведомление «IP скопирован!»');
if (!servers.java.port) {
  check(home.includes('Порт будет указан позже'), 'главная: поле порта Java ждёт заполнения');
  check(!/data-copy="[^"]*tun\.ply\.gg:\d+"/.test(home.replace(`data-copy="${servers.bedrock.address}"`, '')), 'главная: Java-порт не выдуман');
}
const cfgJs = readFileSync(join(DIST, 'assets/js/config.js'), 'utf8');
check(cfgJs.includes(servers.java.address) && cfgJs.includes(servers.bedrock.address), 'config.js: адреса для проверки статуса');

const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
check((sitemap.match(/<loc>/g) || []).length === 8, 'sitemap: 8 адресов');

console.log(fails ? `\n${fails} из ${checks} проверок не прошли` : `Все проверки пройдены: ${checks}`);
process.exit(fails ? 1 : 0);
