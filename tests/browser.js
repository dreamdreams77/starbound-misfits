// Opens the real game in a headless browser at the lowest graphics setting, unless asked for another.
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './server.js';

export async function openGame({ hurry = false, width = 240, height = 420, query = '', warp = 1, quality = 'low', scale = 1 } = {}) {
  const site = await serve(), errors = [], exe = process.env.CHROME || '/opt/pw-browsers/chromium';
  const browser = await chromium.launch({ ...(existsSync(exe) ? { executablePath: exe } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale }); page.setDefaultTimeout(0);
  page.on('pageerror', e => errors.push(e.stack || e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(({ hurry, warp, quality }) => {
    if (!localStorage.length) localStorage.setItem('starbound-misfits-ledger-v1-opt', JSON.stringify({ quality }));
    if (!hurry) return;
    if (warp > 1) { const now = performance.now.bind(performance); performance.now = () => now() * warp; } // and the clock as well
    const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => later(f, ms > 100 ? ms / 12 : ms, ...a); // title cards and fades, twelve times faster
    window.requestAnimationFrame = f => later(() => f(performance.now()), 0); // and frames as fast as they can be worked out
  }, { hurry, warp, quality });
  await page.goto(site.url + query);
  await page.waitForFunction(() => window.__G?.dbg && /open/.test(document.getElementById('load-progress').textContent), null, { timeout: 60000 });
  return { page, errors, close: async () => { await browser.close(); site.close(); } };
}
