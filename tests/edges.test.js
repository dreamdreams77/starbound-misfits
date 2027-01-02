// The party should not glitter: counts pixels on the figures that are much brighter than the pixels either side of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './browser.js';

test('no bright fringe round the characters', async () => {
  const { page, errors, close } = await openGame({ width: 360, height: 667 });
  try {
    const r = await page.evaluate(async () => {
      const { begin } = await import('/js/dev/chapters.js'), { outlineMat } = await import('/js/render/figure.js'), { render, E } = await import('/js/render/engine.js'), G = window.__G;
      await begin(G, 'ch7'); for (const p of Object.values(G.dbg.PLACES)) p.triggers.length = 0; G.dbg.enter('retrograde_saltmarch', 'start'); await new Promise(r => setTimeout(r, 3000)); G.paused = true;
      const people = []; E.scene.traverse(o => { if (o.isMesh && o.material === outlineMat) for (const c of o.parent.children) if (c.isMesh) people.push(c); });
      const c = E.renderer.domElement, k = document.createElement('canvas'), W = k.width = c.width; k.height = c.height; const x = k.getContext('2d', { willReadFrequently: true });
      const grab = () => { render(1); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, W, k.height).data; return Float32Array.from({ length: d.length / 4 }, (_, i) => 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]); };
      const a = grab(); for (const m of people) m.visible = false; const b = grab(); let fringe = 0, figure = 0;
      for (let i = W; i < a.length - W; i++) { if (Math.abs(a[i] - b[i]) < 6) continue; figure++; if (a[i] - Math.min(Math.max(a[i - 1], a[i + 1]), Math.max(a[i - W], a[i + W])) > 14) fringe++; }
      return { fringe, figure };
    });
    assert.ok(r.figure > 8000, `the party is on screen (${r.figure} pixels)`); // or the count means nothing
    const per = 1000 * r.fringe / r.figure; assert.ok(per < 45, `${per.toFixed(1)} bright specks in every thousand pixels of character`); assert.deepEqual(errors, []);
    console.log(`${per.toFixed(1)} per thousand`);
  } finally { await close(); }
});
