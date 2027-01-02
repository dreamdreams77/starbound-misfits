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
const frames = n => page.evaluate(async n => { for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(r)); }, n); // a slow machine gets as many turns as a quick one
const push = async (x, y, ms) => { await thumb('touchstart', 0, 0); await thumb('touchmove', x, y); await Promise.all([page.waitForTimeout(ms), frames(Math.ceil(ms / 50))]); const p = await at(); await thumb('touchend', x, y); return p; };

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

test('a tap walks you there, a tap on somebody starts the conversation, and the stick takes over', async () => {
  const tap = (x, y, ms = 40, stall = 0) => page.evaluate(async ([x, y, ms, stall]) => { const el = document.elementFromPoint(x, y), t = new Touch({ identifier: 9, target: el, clientX: x, clientY: y }), t0 = performance.now(), go = (n, l, at) => { const e = new TouchEvent(n, { bubbles: true, cancelable: true, changedTouches: [t], touches: l }); Object.defineProperty(e, 'timeStamp', { value: at }); el.dispatchEvent(e); }; go('touchstart', [t], t0); await new Promise(r => setTimeout(r, stall || ms)); go('touchend', [], t0 + ms); }, [x, y, ms, stall]); // stall: the game hitches, and hears about the finger late
  const trip = () => page.evaluate(() => { const t = window.__G.dbg.trip(); return t && { x: t.mx, z: t.mz }; });
  await enter('still_city'); await page.waitForTimeout(500); await page.waitForFunction(() => !window.__G.busy && window.__G.mode === 'explore'); await frames(4); await tap(120, 190, 40, 450); await page.waitForTimeout(150); await frames(4); const goal = await trip(); assert.ok(goal, 'the tap went nowhere');
  await page.waitForFunction(() => !window.__G.dbg.trip(), null, { timeout: 40000 }); const p = await at(); assert.ok(Math.hypot(p.x - goal.x, p.z - goal.z) < 0.6, 'stopped short');
  await tap(120, 190); await page.waitForTimeout(150); await frames(4); assert.ok(await trip()); await push(0, 40, 200); assert.equal(await trip(), null, 'the stick should win');
  await tap(120, 190, 500); await page.waitForTimeout(150); await frames(4); assert.equal(await trip(), null, 'resting a finger is not a tap');
  await enter('coalsack_wood'); await page.evaluate(() => { const D = window.__G.dbg, n = window.__G.npcs.find(n => n.def.dlg); D.setOff({ x: n.actor.pos.x, y: n.actor.pos.y, z: n.actor.pos.z }, { kind: 'npc', n }); });
  await page.waitForFunction(() => !document.getElementById('dialogue').classList.contains('hidden'), null, { timeout: 60000 });
});

test('there is a way on foot from every way in to every person, thing, crate and door', async () => {
  const bad = await page.evaluate(async () => {
    const G = window.__G, { S, PLACES, setOff } = G.dbg, { AREAS } = await import('/js/data/areas.js'), { flood } = await import('/js/dev/autoplay.js'), bad = []; S.reset(0); S.sandbox = true;
    for (const [area, P] of Object.entries(PLACES)) {
      if (!P.npcs.length && !P.items.length) continue; for (const s of AREAS[area].sectors || []) S.setFlag(`sector_${area}_${s.id}`, true);
      P.triggers.length = 0; const spawns = Object.values(AREAS[area].spawns); G.dbg.enter(area, Object.keys(AREAS[area].spawns)[0]); await new Promise(r => setTimeout(r, 60)); G.busy = true;
      const w = G.world, L = G.leader, all = [...G.npcs.filter(n => n.def.dlg || n.def.shop).map(n => [n.def.id, n.actor.pos, 2.4, { kind: 'npc', n }]), ...P.items.map(it => [it.id, it, it.r || 1.8, { kind: 'item', it }]), ...w.smash.map(c => ['crate', c, c.s / 2 + 1.5, { kind: 'crate', c }]), ...P.exits.map(e => [e.to, e, Math.max(e.w, e.d) / 2 + 0.4, null])];
      for (const s of spawns.slice(0, 2)) {
        const y = s.y ?? Math.max(0, w.groundAt(s.x, s.z, 20)); L.pos.set(s.x, y, s.z); const cells = flood(G);
        for (const [name, p, r, t] of all) { if (!cells.some(c => Math.hypot(c.x - p.x, c.z - p.z) < r * 0.95 && Math.abs(c.y - (p.y || 0)) < 1.4)) continue; setOff({ x: p.x, y: p.y || 0, z: p.z }, t); const e = G.dbg.trip()?.path.at(-1) || L.pos; if (Math.hypot(e.x - p.x, e.z - p.z) > r) bad.push(`${area}: ${name} from ${s.x},${s.z}`); }
      }
    }
    return bad;
  });
  assert.deepEqual(bad, []);
});

test('no route goes through a gap too narrow for anybody', async () => {
  const bad = await page.evaluate(async () => {
    const G = window.__G, { S, PLACES, enter } = G.dbg, { AREAS } = await import('/js/data/areas.js'), { findPath, wedged } = await import('/js/game/path.js'), bad = []; S.reset(0); S.sandbox = true;
    for (const area of Object.keys(PLACES)) {
      PLACES[area].triggers.length = 0; const names = Object.keys(AREAS[area].spawns); enter(area, names[0]); await new Promise(r => setTimeout(r, 60)); G.busy = true; const w = G.world, from = [G.leader.pos.clone()];
      // from beside every piece of furniture, as well as from the door
      for (const c of w.circles) if (c.y0 < 1 && from.length < 40) for (const a of [0, 2, 4]) { const q = w.resolve(c.x + Math.cos(a) * (c.r + 0.5), c.z + Math.sin(a) * (c.r + 0.5), 0.42, 0); if (Math.abs(w.groundAt(q.x, q.z, 0.5)) < 0.1 && !wedged(w, q.x, q.z, 0)) from.push({ x: q.x, y: 0, z: q.z }); }
      const to = [...PLACES[area].exits, ...G.npcs.map(n => n.actor.pos)].slice(0, 4);
      for (const a of from) for (const b of to) for (const p of findPath(w, a, { x: b.x, y: b.y || 0, z: b.z }).path.slice(0, -1)) { const q = w.resolve(p.x, p.z, 0.42, p.y); if (wedged(w, q.x, q.z, p.y, 0.3)) bad.push(`${area} at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }
    }
    return [...new Set(bad)];
  });
  assert.deepEqual(bad, []);
});
