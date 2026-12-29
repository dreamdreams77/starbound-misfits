// Walking about with real touches and keys: one thumb is enough, and nothing small stops you dead.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './browser.js';

let game, page; before(async () => { game = await openGame(); page = game.page; }); after(() => game?.close());
const enter = (area, follow = true) => page.evaluate(([area, follow]) => { const G = window.__G, { S, PLACES } = G.dbg; S.reset(0); S.sandbox = true; S.options.follow = follow; PLACES[area].triggers.length = 0; G.dbg.enter(area, 'start'); }, [area, follow]);
const at = () => page.evaluate(() => { const G = window.__G; return { x: G.leader.pos.x, z: G.leader.pos.z, yaw: G.dbg.E.cam.yaw }; });
const thumb = (type, x, y) => page.evaluate(([type, x, y]) => {
  document.body.classList.add('touch'); const el = document.getElementById('stick-zone'), r = el.getBoundingClientRect(), t = new Touch({ identifier: 7, target: el, clientX: r.left + r.width / 2 + x, clientY: r.top + r.height / 2 + y });
  el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: type === 'touchend' ? [] : [t] }));
}, [type, x, y]);
const push = async (x, y, ms) => { await thumb('touchstart', 0, 0); await thumb('touchmove', x, y); await page.waitForTimeout(ms); const p = await at(); await thumb('touchend', x, y); return p; };

test('the camera comes round with one thumb, and stays put when told to', async () => {
  await enter('coalsack_wood'); let a = await at(), b = await push(30, -26, 1500);
  assert.ok(b.yaw < a.yaw - 0.3, `walking right should turn the view right (${a.yaw.toFixed(2)} to ${b.yaw.toFixed(2)})`);
  await enter('coalsack_wood'); a = await at(); b = await push(0, -40, 1200); assert.ok(Math.abs(b.yaw - a.yaw) < 0.02, 'walking straight should not turn it');
  await enter('coalsack_wood', false); a = await at(); b = await push(30, -26, 1200); assert.equal(b.yaw, a.yaw);
});

test('you are eased round a post, and a wall is still a wall', async () => {
  const walk = shape => page.evaluate(async shape => {
    const { Actor } = await import('/js/game/actors.js'), { World } = await import('/js/render/world.js');
    const w = Object.create(World.prototype); Object.assign(w, { walls: [], circles: [], floors: [{ minX: -20, maxX: 20, minZ: -20, maxZ: 20, h: 0 }], ramps: [], sectors: [] });
    if (shape === 'post') w.circles.push({ x: 0, z: 0, r: 0.3, y0: 0, y1: 3 }); else w.walls.push({ minX: -15, maxX: 15, minZ: -0.2, maxZ: 0.2, y0: 0, y1: 3 });
    const a = new Actor({ id: 't', kind: 'party', model: 'sirius', x: 0, z: -3 }); for (let i = 0; i < 120; i++) a.step(1 / 60, w, { x: 0, z: 5 }, 30, true);
    const r = [a.pos.x, a.pos.z]; a.dispose(); return r;
  }, shape);
  const [, z] = await walk('post'); assert.ok(z > 3, `stopped at the post (${z.toFixed(1)})`);
  const [x, zw] = await walk('wall'); assert.ok(zw < -0.5 && Math.abs(x) < 0.1, `went through or along the wall (${x.toFixed(1)}, ${zw.toFixed(1)})`);
});
