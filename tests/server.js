// Serves game/ with Three.js from node_modules instead of the CDN, so tests and offline work need no network.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../game/', import.meta.url)), THREE = fileURLToPath(new URL('../node_modules/three/', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

export function serve(port = 0) {
  const server = http.createServer(async (req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]), three = url.startsWith('/three/'), base = three ? THREE : ROOT;
    const file = path.join(base, three ? url.slice(7) : url === '/' ? 'index.html' : url);
    if (!file.startsWith(base)) return res.writeHead(403).end();
    try {
      let body = await readFile(file);
      if (url === '/' || url === '/index.html') body = body.toString().replace(/https:\/\/unpkg\.com\/three@[^/]+\//g, '/three/').replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/g, '');
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  return new Promise(ok => server.listen(port, () => ok({ url: `http://localhost:${server.address().port}/`, close: () => server.close() })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('The Terminal is open at', (await serve(+process.env.PORT || 8080)).url);
