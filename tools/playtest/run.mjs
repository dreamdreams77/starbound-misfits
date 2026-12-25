import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8200 + Math.floor(Math.random() * 700);
const ROOT = path.resolve(process.env.GAME_ROOT || path.join(HERE, '../../game')), THREE = path.join(HERE, 'node_modules/three');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u0 = decodeURIComponent(q.url.split('?')[0]); let f = u0.startsWith('/__sim/') ? path.join(HERE, u0.slice(7)) : path.join(ROOT, u0); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(PORT, r));
const exe = await chromium.executablePath();
const W = +(process.env.W || 1280), H = +(process.env.H || 720);
const b = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'], headless: true, protocolTimeout: 600000, defaultViewport: { width: W, height: H, isMobile: !!process.env.MOBILE, hasTouch: !!process.env.MOBILE } });
const p = await b.newPage();
await p.setRequestInterception(true);
p.on('request', q => {
  const u = q.url();
  const m = u.match(/unpkg\.com\/three@[^/]+\/(.*)$/);
  if (m) { const f = path.join(THREE, m[1]); try { return q.respond({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(f) }); } catch { return q.respond({ status: 404 }); } }
  if (u.startsWith('https://fonts.')) return q.respond({ status: 200, contentType: 'text/css', body: '' });
  q.continue();
});
const logs = [];
p.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warning' || t === 'log') logs.push(`[${t}] ${m.text()}`); });
p.on('pageerror', e => logs.push('[pageerror] ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
await p.goto(`http://localhost:${PORT}/index.html`, { waitUntil: 'load' });
const H2 = {
  p, sleep: ms => new Promise(r => setTimeout(r, ms)),
  async shot(name) { await p.screenshot({ path: path.join(HERE, 'shots', `${name}.png`) }); console.log('shot', name); },
  async key(k, ms = 80) { await p.keyboard.down(k); await H2.sleep(ms); await p.keyboard.up(k); },
  async hold(k, ms) { await p.keyboard.down(k); await H2.sleep(ms); await p.keyboard.up(k); },
  ev: (f, ...a) => p.evaluate(f, ...a),
  async adv(n = 1, gap = 150) { for (let i = 0; i < n; i++) { await H2.key('Enter'); await H2.sleep(gap); } },
  logs,
};
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
const test = await import(path.resolve(process.argv[2]));
try { await test.default(H2); } catch (e) { console.log('TEST ERROR', e.message); }
console.log(logs.slice(0, 60).join('\n'));
await b.close(); srv.close();
