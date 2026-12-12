// Пиксельные иконки ZyroWorld (оригинальные, рисуются из сеток символов)
// и несколько векторных UI-иконок.

const PAL = {
  w: '#e9fbff', b: '#2de2e6', B: '#2f7bff', v: '#8b5cf6', V: '#5b21b6',
  g: '#f5c84b', G: '#c08a1e', c: '#8a5a3c', C: '#5e3b27', d: '#0b1020',
  s: '#9aa6c7', r: '#ef4444',
};

const GRIDS = {
  survival: [
    '.bbbbbb...',
    'bBBBBBBb..',
    '.....cBBb.',
    '....c..Bb.',
    '...c...Bb.',
    '..c.....b.',
    '.c........',
    'c.........',
  ],
  pvp: [
    '.......www',
    '......wbbw',
    '.....wbbw.',
    '....wbbw..',
    '.g.wbbw...',
    '..gbbw....',
    '..cgw.....',
    '.c..g.....',
    'c.........',
  ],
  clans: [
    '.vvvvvvvv.',
    'vVbbbbbbVv',
    'vVbwwwwbVv',
    'vVbwbbwbVv',
    'vVbbwwbbVv',
    '.vVbbbbVv.',
    '.vVVbbVVv.',
    '..vVVVVv..',
    '...vVVv...',
    '....vv....',
  ],
  economy: [
    '..gggggg..',
    '.gwwggggG.',
    'gwgGGGGgGG',
    'ggGggggGgG',
    'ggGggggGgG',
    'ggGggggGgG',
    'ggGGGGGGgG',
    '.gggggggG.',
    '..GGGGGG..',
  ],
  regions: [
    '...ssss...',
    '..s....s..',
    '..s....s..',
    '.bbbbbbbb.',
    '.bBBBBBBb.',
    '.bBBddBBb.',
    '.bBBddBBb.',
    '.bBBBBBBb.',
    '.bbbbbbbb.',
  ],
  teleport: [
    '..vvvvvv..',
    '.vbbbbbbv.',
    'vbBBBBBBbv',
    'vbBwwBBBbv',
    'vbBwBBBBbv',
    'vbBBBBBBbv',
    'vbBBBBBBbv',
    '.vbbbbbbv.',
    '..vvvvvv..',
  ],
  events: [
    '....gg....',
    '....gg....',
    '...gwwg...',
    'gggwwwwggg',
    '.gwwwwwwg.',
    '..gwwwwg..',
    '..gwggwg..',
    '.gwg..gwg.',
    '.gg....gg.',
  ],
  voice: [
    '...bbbb...',
    '..bwwbbb..',
    '..bwbbbb..',
    '..bbbbbb..',
    's.bbbbbb.s',
    's.bbbbbb.s',
    '.s.bbbb.s.',
    '..ssssss..',
    '....ss....',
    '..ssssss..',
  ],
  crossplay: [
    'BBBBBBB...',
    'BbbbbbB...',
    'BbwbbbBvvv',
    'BbbbbbBvbv',
    'BBBBBBBvbv',
    '...ss..vbv',
    '..ssss.vwv',
    '.......vvv',
  ],
  crown: [
    'g...gg...g',
    'gg.gwwg.gg',
    'gggggggggg',
    'gGgGbbGgGg',
    'gggggggggg',
    'GGGGGGGGGG',
  ],
  chest: [
    'cccccccccc',
    'cCCCCCCCCc',
    'cCCCCCCCCc',
    'ssssggssss',
    'cCCCgGCCCc',
    'cCCCCCCCCc',
    'cCCCCCCCCc',
    'cccccccccc',
  ],
  kit: [
    '...cccc...',
    '..c....c..',
    '.bbbbbbbb.',
    'bBBBBBBBBb',
    'bBBggggBBb',
    'bBBBgBBBBb',
    'bBBBBBBBBb',
    'bbbbbbbbbb',
  ],
  gift: [
    '.vvv..vvv.',
    '..vvvvvv..',
    'bbbbvvbbbb',
    'bBBBvvBBBb',
    '.bBBvvBBb.',
    '.bBBvvBBb.',
    '.bBBvvBBb.',
    '.bbbvvbbb.',
  ],
  person: [
    '..CCCCCC..',
    '..CggggC..',
    '..gdggdg..',
    '..gggggg..',
    '.bbbbbbbb.',
    'gbbbbbbbbg',
    'gbbbbbbbbg',
    '..BBBBBB..',
    '..BB..BB..',
    '..BB..BB..',
  ],
  book: [
    '.vvvvvvvv.',
    '.vwwwwwwV.',
    '.vwssssWV.',
    '.vwwwwwwV.',
    '.vwssssWV.',
    '.vwwwwwwV.',
    '.vVVVVVVV.',
  ],
  heart: [
    '.rr...rr..',
    'rwrr.rrrr.',
    'rwrrrrrrr.',
    'rrrrrrrrr.',
    '.rrrrrrr..',
    '..rrrrr...',
    '...rrr....',
    '....r.....',
  ],
};
// W — светлая тень для книги
PAL.W = '#c7d2fe';

export function pixelIcon(name, cls = 'px-icon') {
  const g = GRIDS[name] || GRIDS[{ coin: 'economy' }[name]];
  if (!g) return '';
  const h = g.length, w = Math.max(...g.map((r) => r.length));
  const size = Math.max(w, h);
  const ox = (size - w) / 2, oy = (size - h) / 2;
  let rects = '';
  g.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '.' && PAL[ch]) rects += `<rect x="${x + ox}" y="${y + oy}" width="1.02" height="1.02" fill="${PAL[ch]}"/>`;
  }));
  return `<svg class="${cls}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

const LINE = {
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M2 13v2M22 13v2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  wifi: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0M12 19.5h.01"/>',
};
export function icon(name, cls = 'ic') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE[name] || ''}</svg>`;
}

export const brand = {
  telegram: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 18.7 19.7c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.6 13.5 1.9 12c-1-.3-1-1 .2-1.5L20.6 3.4c.9-.3 1.6.2 1.3 1.2z"/></svg>',
  discord: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.3-2.1c-.7-.3-1.4-.6-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg>',
};

// Логотип: пиксельный кристалл-куб
export const logoMark = `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">
<defs><linearGradient id="lmA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33f5e0"/><stop offset="1" stop-color="#2f7bff"/></linearGradient>
<linearGradient id="lmB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#5b21b6"/></linearGradient></defs>
<path d="M16 2 29 9 16 16 3 9z" fill="#9ffcff"/>
<path d="M3 9l13 7v14L3 23z" fill="url(#lmA)"/>
<path d="M29 9 16 16v14l13-7z" fill="url(#lmB)"/>
<path d="M10 12h6v2h-3.2l3.2 3v2h-6v-2h3.2L10 14z" fill="#0b1020" opacity=".85"/>
</svg>`;
