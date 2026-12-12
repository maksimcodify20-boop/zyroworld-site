// Локальный предпросмотр dist/ с «чистыми» адресами, как на Cloudflare Pages.
// Запуск: npm run dev  →  http://localhost:8788
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const ROOT = new URL('./dist/', import.meta.url).pathname;
const PORT = Number(process.env.PORT) || 8788;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };

async function tryFile(p) { try { const s = await stat(p); return s.isFile() ? p : null; } catch { return null; } }

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const safe = normalize(url).replace(/^(\.\.[/\\])+/, '');
  let file = await tryFile(join(ROOT, safe)) || await tryFile(join(ROOT, safe, 'index.html')) || await tryFile(join(ROOT, safe + '.html'));
  let code = 200;
  if (!file) { file = join(ROOT, '404.html'); code = 404; }
  res.writeHead(code, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
}).listen(PORT, () => console.log(`ZyroWorld: http://localhost:${PORT}`));
