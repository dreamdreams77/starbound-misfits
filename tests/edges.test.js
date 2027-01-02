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
      const rt = E.composer.renderTarget2; if (!rt.samples) { rt.samples = 2; rt.dispose(); } // a slow test machine will have given up smoothing by now; this is about how it looks with it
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

test('the picture reaches every edge of the screen, and the buttons keep clear of the notch', async () => {
  const { page, errors, close } = await openGame({ width: 360, height: 667 });
  try {
    await page.evaluate(async () => { document.body.classList.add('touch'); const { begin } = await import('/js/dev/chapters.js'), G = window.__G; await begin(G, 'ch3'); for (const p of Object.values(G.dbg.PLACES)) p.triggers.length = 0; G.dbg.enter('kiln_yard', 'start'); });
    const cdp = await page.context().newCDPSession(page), fits = (w, h, l, t) => page.waitForFunction(([w, h, l, t]) => {
      const v = document.getElementById('view'), r = v.getBoundingClientRect(), m = document.getElementById('menu-btn').getBoundingClientRect(), E = window.__G.dbg.E;
      return r.left === 0 && r.top === 0 && r.width === w && r.height === h && v.width === w && v.height === h && Math.abs(E.camera.aspect - w / h) < 0.001 && m.right <= w - l && m.top >= t && E.left === l && E.top === t;
    }, [w, h, l, t], { timeout: 15000 });
    await fits(360, 667, 0, 0);
    await page.setViewportSize({ width: 411, height: 731 }); await fits(411, 731, 0, 0);
    await page.setViewportSize({ width: 667, height: 360 }); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 47, right: 47, bottom: 21, top: 0 } }); await fits(667, 360, 47, 0);
    await page.setViewportSize({ width: 360, height: 667 }); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 0, right: 0, bottom: 34, top: 47 } }); await fits(360, 667, 0, 47);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 0, right: 0, bottom: 0, top: 0 } });
    await page.evaluate(() => { document.getElementById('app').style.right = '-40px'; }); await fits(400, 667, 0, 0); // the page grew, and nobody told the window
    assert.deepEqual(errors, []);
  } finally { await close(); }
});

test('every area has its light on the floor and its people on the ground', async () => {
  const { page, errors, close } = await openGame({ width: 360, height: 667 });
  try {
    const r = await page.evaluate(async () => {
      const { begin } = await import('/js/dev/chapters.js'), G = window.__G, D = G.dbg, out = {}; await begin(G, 'ch3');
      for (const [id, P] of Object.entries(D.PLACES)) { P.triggers.length = 0; D.enter(id, 'start'); await new Promise(r => setTimeout(r, 120)); const names = []; G.world.group.traverse(o => { if (o.name) names.push(o.name); }); const a = G.leader; out[id] = { names, off: Math.abs(a.blob.position.y - a.groundY) > 0.1 || !a.blob.visible }; }
      return out;
    });
    for (const id of ['kiln_yard', 'penumbra_market', 'retrograde_saltmarch', 'still_city']) assert.ok(r[id].names.includes('floor glow'), `${id} has no light on the floor`);
    assert.ok(r.kiln_yard.names.includes('drift'), 'no ash in the air'); assert.deepEqual(Object.keys(r).filter(k => r[k].off), [], 'standing off the ground'); assert.deepEqual(errors, []);
  } finally { await close(); }
});
