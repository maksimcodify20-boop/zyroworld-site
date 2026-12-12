// Генератор пиксельной иллюстрации для первого экрана (лобби ZyroWorld).
// Запуск: node scripts/gen-art.mjs  → public/assets/img/hero-lobby.svg
// Иллюстрация полностью оригинальная и рисуется кодом, без чужих текстур.
import { writeFileSync } from 'node:fs';

const B = 4;            // размер блока в единицах viewBox
const COLS = 80, ROWS = 45;
const W = COLS * B, H = ROWS * B;

let seed = 20261212;
const rnd = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

const out = [];
const rect = (x, y, w, h, fill, extra = '') =>
  out.push(`<rect x="${+x.toFixed(2)}" y="${+y.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" fill="${fill}"${extra}/>`);
const block = (bx, by, fill, extra = '') => rect(bx * B, by * B, B, B, fill, extra);

// ---------- палитра ----------
const P = {
  grass: ['#1fd6b0', '#19c4a2', '#22e0bb'],
  dirt: ['#3a2a5c', '#332552', '#40306a'],
  stone: ['#1b2340', '#1e2848', '#18203a', '#222c50'],
  deep: ['#121933', '#0f152b', '#141c38'],
  castle: ['#26335f', '#2a386a', '#223058', '#2e3d72'],
  castleDark: ['#1a2447', '#1d284f'],
  trim: '#3b4f94',
  glow: '#33f5e0',
  purple: ['#7c3aed', '#6d28d9', '#8b5cf6'],
  leaves: ['#14b88a', '#10a37a', '#19c995', '#0e8f6c'],
  trunk: ['#5b3a2a', '#4d3123'],
  plank: ['#8a5a3c', '#7d5236', '#946143'],
};

// ---------- небо ----------
out.push(`<rect width="${W}" height="${H}" fill="url(#sky)"/>`);
// звёзды
for (let i = 0; i < 160; i++) {
  const x = rnd() * W, y = rnd() * H * 0.6, s = rnd() < 0.85 ? 0.6 : 1.2;
  rect(x, y, s, s, '#ffffff', ` opacity="${(0.25 + rnd() * 0.7).toFixed(2)}"`);
}
// мерцающие звёзды
for (let i = 0; i < 14; i++) {
  const x = rnd() * W, y = rnd() * H * 0.5;
  out.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="1.2" height="1.2" fill="#9ffcff"><animate attributeName="opacity" values="0.2;1;0.2" dur="${(2 + rnd() * 3).toFixed(1)}s" repeatCount="indefinite"/></rect>`);
}
// пиксельная луна
{
  const cx = 14, cy = 7, r = 3.6;
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
    if (x * x + y * y <= r * r) {
      const shade = (x + y > 2) ? '#a6b4ff' : pick(['#dfe6ff', '#cfd8ff', '#e9eeff']);
      block(cx + x, cy + y, shade);
    }
  }
  out.push(`<circle cx="${cx * B + 2}" cy="${cy * B + 2}" r="26" fill="url(#moonGlow)"/>`);
}

// ---------- горы (два слоя) ----------
function mountains(base, amp, freq, color, phase) {
  let d = `M0 ${H}`;
  for (let x = 0; x <= COLS; x++) {
    const h = Math.round(base - amp * (Math.sin(x * freq + phase) * 0.6 + Math.sin(x * freq * 2.3 + phase * 1.7) * 0.4) - rnd() * 1.2);
    d += ` L${x * B} ${h * B} L${(x + 1) * B} ${h * B}`;
  }
  d += ` L${W} ${H} Z`;
  out.push(`<path d="${d}" fill="${color}"/>`);
}
mountains(24, 6, 0.18, '#151c3d', 0.5);
mountains(28, 4, 0.27, '#10173a', 2.1);

// ---------- рельеф ----------
const surface = [];
for (let x = 0; x < COLS; x++) {
  let s = 33 + Math.round(Math.sin(x * 0.21) * 1.6 + Math.sin(x * 0.53 + 1) * 1.1);
  if (x >= 40 && x <= 69) s = 32;            // ровная площадка лобби
  surface.push(s);
}

// ---------- лучи маяка (позади построек) ----------
const beaconX = 75;
out.push(`<rect x="${beaconX * B + 0.4}" y="0" width="${B - 0.8}" height="${surface[beaconX] * B - B}" fill="url(#beam)" filter="url(#glow)"><animate attributeName="opacity" values="0.65;1;0.65" dur="3s" repeatCount="indefinite"/></rect>`);

// ---------- замок-лобби ----------
const castle = [];
function cblock(bx, by, fill) { castle.push([bx, by, fill]); }
// внешняя стена
for (let x = 42; x <= 67; x++) for (let y = 25; y < 32; y++) cblock(x, y, pick(P.castleDark));
for (let x = 42; x <= 67; x += 2) cblock(x, 24, pick(P.castleDark));
// боковые башни
for (const [x0, x1] of [[45, 49], [60, 64]]) {
  for (let x = x0; x <= x1; x++) for (let y = 18; y < 32; y++) cblock(x, y, pick(P.castle));
  for (let x = x0; x <= x1; x += 2) cblock(x, 17, pick(P.castle));
}
// главная башня
for (let x = 50; x <= 59; x++) for (let y = 12; y < 32; y++) cblock(x, y, pick(P.castle));
for (let x = 50; x <= 59; x += 3) { cblock(x, 11, pick(P.castle)); cblock(x + 1, 11, pick(P.castle)); }
castle.forEach(([x, y, f]) => block(x, y, f));
// карниз
for (let x = 50; x <= 59; x++) block(x, 12, P.trim);
for (let x = 45; x <= 49; x++) block(x, 18, P.trim);
for (let x = 60; x <= 64; x++) block(x, 18, P.trim);
// шпиль
for (let r = 0; r < 6; r++) {
  for (let x = 51 + Math.floor(r * 0.7); x <= 58 - Math.floor(r * 0.7); x++) block(x, 10 - r, pick(P.purple));
}
block(54, 3, P.glow); block(55, 3, P.glow); block(54, 2, P.glow, ' opacity="0.7"');
// флаги
for (const fx of [47, 62]) {
  rect(fx * B + 1.6, 12 * B, 0.8, 5 * B, '#c9d4ff');
  out.push(`<path d="M${fx * B + 2.4} ${12 * B} h9 l-2.5 3 l2.5 3 h-9 z" fill="${fx === 47 ? '#2f7bff' : '#8b5cf6'}"/>`);
}
// окна
const windows = [[52, 15], [57, 15], [52, 19], [57, 19], [47, 21], [62, 21], [52, 23], [57, 23]];
for (const [x, y] of windows) {
  out.push(`<rect x="${x * B}" y="${y * B}" width="${B}" height="${B * 2}" fill="${P.glow}" filter="url(#glow)"><animate attributeName="opacity" values="0.75;1;0.75" dur="${(2 + rnd() * 2).toFixed(1)}s" repeatCount="indefinite"/></rect>`);
}
// большая вывеска-кристалл на башне
out.push(`<path d="M${54.5 * B} ${13.4 * B} l5 5 l-5 5 l-5 -5 z" fill="url(#crystal)" filter="url(#glow)"/>`);
// портал
for (let y = 24; y < 32; y++) { block(52, y, pick(P.purple)); block(57, y, pick(P.purple)); }
for (let x = 52; x <= 57; x++) block(x, 24, pick(P.purple));
out.push(`<rect x="${53 * B}" y="${25 * B}" width="${4 * B}" height="${7 * B}" fill="url(#portal)" filter="url(#glow)"><animate attributeName="opacity" values="0.8;1;0.8" dur="2.4s" repeatCount="indefinite"/></rect>`);

// ---------- земля ----------
for (let x = 0; x < COLS; x++) {
  const s = surface[x];
  for (let y = s; y < ROWS; y++) {
    let f;
    if (y === s) f = pick(P.grass);
    else if (y < s + 3) f = pick(P.dirt);
    else if (y < s + 8) f = pick(P.stone);
    else f = pick(P.deep);
    block(x, y, f);
  }
  // кристаллы в породе
  if (rnd() < 0.12) block(x, s + 4 + Math.floor(rnd() * 6), rnd() < 0.5 ? '#2de2e6' : '#8b5cf6', ' opacity="0.85"');
}
// дорожка к порталу
for (let x = 50; x <= 59; x++) block(x, 32, pick(['#4a5a8f', '#52639c', '#44548a']));

// ---------- деревья ----------
function tree(bx, by, h = 4) {
  for (let i = 1; i <= h; i++) block(bx, by - i, pick(P.trunk));
  const top = by - h;
  for (let y = -2; y <= 1; y++) for (let x = -2; x <= 2; x++) {
    if (Math.abs(x) === 2 && (y === -2 || y === 1)) continue;
    block(bx + x, top + y, pick(P.leaves));
  }
  block(bx, top - 3, pick(P.leaves));
}
tree(4, surface[4]); tree(20, surface[20], 5); tree(37, surface[37]); tree(71, surface[71], 3);

// ---------- дома ----------
function house(bx, by, w = 6, h = 4, roof = '#6d28d9') {
  for (let x = 0; x < w; x++) for (let y = 1; y <= h; y++) block(bx + x, by - y, pick(P.plank));
  for (let r = 0; r < Math.ceil(w / 2) + 1; r++) for (let x = r - 1; x <= w - r; x++) block(bx + x, by - h - 1 - r, roof);
  block(bx + 1, by - 3, '#ffd27a', ' opacity="0.9"');
  block(bx + w - 2, by - 3, '#ffd27a', ' opacity="0.9"');
  block(bx + Math.floor(w / 2), by - 1, '#3a2418'); block(bx + Math.floor(w / 2), by - 2, '#3a2418');
}
house(8, surface[8], 6, 4, '#5b21b6');
house(27, surface[27], 5, 3, '#1d4ed8');

// ---------- маяк ----------
block(beaconX, surface[beaconX] - 1, '#9ffcff', ' filter="url(#glow)"');
for (let x = beaconX - 1; x <= beaconX + 1; x++) block(x, surface[beaconX], '#3b4f94');

// ---------- парящие острова ----------
function island(bx, by, w, deco) {
  for (let r = 0; r < 4; r++) {
    for (let x = bx + r; x < bx + w - r; x++) {
      block(x, by + r, r === 0 ? pick(P.grass) : (r === 1 ? pick(P.dirt) : pick(P.stone)));
    }
  }
  deco && deco();
}
island(24, 11, 10, () => { tree(27, 11, 3); block(31, 10, '#2de2e6', ' filter="url(#glow)"'); });
island(66, 15, 9, () => house(68, 15, 4, 2, '#7c3aed'));

// ---------- персонажи ----------
// спрайт 8x16 «пикселей» по 0.5 единицы: оригинальные блочные герои
function hero(bx, by, c) {
  const px = 0.75, x0 = bx * B, y0 = by * B - 16 * px;
  const p = (x, y, w, h, f) => rect(x0 + x * px, y0 + y * px, w * px, h * px, f);
  p(2, 0, 4, 4, c.skin);            // голова
  p(2, 0, 4, 1, c.hair);            // волосы / шлем
  if (c.helmet) p(1, 0, 6, 2, c.hair);
  p(3, 2, 1, 1, '#0b1020'); p(5, 2, 1, 1, '#0b1020'); // глаза
  p(2, 4, 4, 6, c.shirt);           // корпус
  p(2, 4, 4, 1, c.trim);
  p(0, 4, 2, 6, c.shirt); p(6, 4, 2, 6, c.shirt); // руки
  p(0, 9, 2, 1, c.skin); p(6, 9, 2, 1, c.skin);
  p(2, 10, 2, 6, c.pants); p(4, 10, 2, 6, c.pantsDark);
  if (c.sword) { p(8, 3, 1, 7, '#9ffcff'); p(7, 9, 3, 1, '#c9a227'); }
  if (c.glow) out.push(`<rect x="${x0 - 1}" y="${y0 - 1}" width="${8 * px + 2}" height="${16 * px + 2}" fill="none" stroke="${c.glow}" stroke-width="0.3" opacity="0.6" rx="1"/>`);
}
const sy = (bx) => surface[bx];
hero(47, sy(47), { skin: '#e7b98f', hair: '#2b1a12', shirt: '#2f7bff', trim: '#9ffcff', pants: '#1e2848', pantsDark: '#18203a', sword: true });
hero(62.5, sy(62), { skin: '#c98d62', hair: '#7c3aed', helmet: true, shirt: '#8b5cf6', trim: '#e9d5ff', pants: '#2a2050', pantsDark: '#221a42' });
hero(40.5, sy(41), { skin: '#f0c9a4', hair: '#f5d060', shirt: '#19c4a2', trim: '#d1fff6', pants: '#3a2a5c', pantsDark: '#332552' });
hero(66, sy(66), { skin: '#8d5a3b', hair: '#111827', shirt: '#ef4444', trim: '#fecaca', pants: '#1f2937', pantsDark: '#111827', sword: true });
hero(16, sy(16), { skin: '#e7b98f', hair: '#6b3e1f', shirt: '#f59e0b', trim: '#fff1c1', pants: '#1e3a8a', pantsDark: '#1e3070' });

// ---------- частицы ----------
for (let i = 0; i < 40; i++) {
  const x = 30 * B + rnd() * 45 * B, y = 8 * B + rnd() * 22 * B;
  const c = pick(['#33f5e0', '#8b5cf6', '#2f7bff']);
  out.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="0.9" height="0.9" fill="${c}"><animate attributeName="y" values="${y.toFixed(1)};${(y - 12).toFixed(1)}" dur="${(4 + rnd() * 4).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="${(4 + rnd() * 4).toFixed(1)}s" repeatCount="indefinite"/></rect>`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">
<title>ZyroWorld — пиксельное лобби сервера</title>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050816"/><stop offset="0.55" stop-color="#121640"/><stop offset="1" stop-color="#2a1858"/></linearGradient>
<radialGradient id="moonGlow"><stop offset="0" stop-color="#a6b4ff" stop-opacity="0.35"/><stop offset="1" stop-color="#a6b4ff" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#33f5e0" stop-opacity="0.9"/><stop offset="1" stop-color="#33f5e0" stop-opacity="0"/></linearGradient>
<linearGradient id="portal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33f5e0"/><stop offset="0.5" stop-color="#2f7bff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
<linearGradient id="crystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ffcff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient>
<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
${out.join('\n')}
</svg>
`;
writeFileSync(new URL('../public/assets/img/hero-lobby.svg', import.meta.url), svg);
console.log('hero-lobby.svg:', (svg.length / 1024).toFixed(1), 'KB,', out.length, 'elements');
