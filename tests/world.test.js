// Walks every place in the real engine: can you reach everything, and can you walk through anything you should not?
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { AREAS } from '../game/js/data/areas.js';
import '../game/js/data/chapters.js';
import { openGame } from './browser.js';

let game; before(async () => { game = await openGame(); }); after(() => game?.close());

// Meant to be walked through: the depot's four ramps are cut through the platform edge, and the edge is drawn straight across them.
const RAMPS = { depot: [[10, 14], [-10, -14], [18, -22], [-18, 22]].map(([x, z]) => ({ x, z })) };
const SURVEY = async area => {
  const THREE = await import('three'), { AREAS, PLACES } = await import('/js/data/areas.js'), { flood } = await import('/js/dev/autoplay.js');
  const G = window.__G, { S } = G.dbg, def = AREAS[area], P = PLACES[area], bad = [];
  S.reset(0); S.sandbox = true; for (const s of def.sectors || []) S.setFlag(`sector_${area}_${s.id}`, true);
  G.dbg.enter(area, Object.keys(def.spawns)[0]); await new Promise(r => setTimeout(r, 60)); G.busy = true;
  const w = G.world, cells = new Map();
  for (const [name, s] of Object.entries(def.spawns)) {
    const y = s.y ?? Math.max(0, w.groundAt(s.x, s.z, 20)), r = w.resolve(s.x, s.z, 0.35, y);
    if (Math.hypot(r.x - s.x, r.z - s.z) > 1) bad.push(`arriving at "${name}" puts you inside something`);
    for (const c of flood(G, { x: s.x, y, z: s.z })) cells.set([c.ix, c.iz, Math.round(c.y)].join(), c);
  }
  const all = [...cells.values()];
  for (const [kind, list] of Object.entries({ person: P.npcs, thing: P.items, trigger: P.triggers.filter(t => t.scene || t.encounter), exit: P.exits }))
    for (const t of list) { const r = kind === 'person' ? 2.1 : kind === 'exit' ? 0.9 : (t.r || 1.8) * 0.9; if (!all.some(c => Math.hypot(c.x - t.x, c.z - t.z) < r && (kind !== 'thing' || Math.abs(c.y - (t.y || 0)) < 1.4))) bad.push(`${kind} ${t.id || t.to} cannot be reached`); }
  // Slice every solid mesh at chest height; anywhere the cut crosses floor a player can stand on is a wall you can walk into.
  const at = new Map(), levels = [...new Set(all.map(c => Math.round(c.y * 2) / 2))], hits = new Map(), v = [0, 1, 2].map(() => new THREE.Vector3()), m = new THREE.Matrix4(), im = new THREE.Matrix4();
  for (const c of all) { const k = c.ix + ',' + c.iz; (at.get(k) || at.set(k, []).get(k)).push(c.y); }
  w.group.updateMatrixWorld(true);
  w.group.traverse(o => {
    if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return;
    const mat = [].concat(o.material)[0], pos = o.geometry.attributes.position, ix = o.geometry.index;
    if (!pos || !mat || mat.transparent || mat.opacity < 1 || mat.blending === THREE.AdditiveBlending) return;
    for (let n = 0; n < (o.isInstancedMesh ? o.count : 1); n++) {
      m.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(n, im); m.multiply(im); }
      for (let t = 0; t < (ix ? ix.count : pos.count); t += 3) {
        for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(pos, ix ? ix.getX(t + j) : t + j).applyMatrix4(m);
        for (const y of levels) {
          const h = y + 0.9, cut = [];
          for (let j = 0; j < 3; j++) { const a = v[j], b = v[(j + 1) % 3]; if ((a.y - h) * (b.y - h) < 0) { const f = (h - a.y) / (b.y - a.y); cut.push([a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f]); } }
          if (cut.length < 2) continue; const [[ax, az], [bx, bz]] = cut, steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2));
          for (let s = 0; s <= steps; s++) {
            const x = ax + (bx - ax) * s / steps, z = az + (bz - az) * s / steps;
            if (!at.get(Math.round(x * 2) + ',' + Math.round(z * 2))?.some(u => Math.abs(u - y) < 0.3)) continue;
            const r = w.resolve(x, z, 0.35, y); if (Math.hypot(r.x - x, r.z - z) < 0.02) hits.set([Math.round(x * 5), Math.round(z * 5), y].join(), [x, z, y]);
          }
        }
      }
    }
  });
  // Group the hits; specks are rivets and pipe ends, anything wider than a person is a wall.
  const left = new Set(hits.values());
  while (left.size) {
    const [first] = left, q = [first]; left.delete(first);
    for (const a of q) for (const b of left) if (a[2] === b[2] && Math.abs(a[0] - b[0]) < 0.7 && Math.abs(a[1] - b[1]) < 0.7) { left.delete(b); q.push(b); }
    const X = q.map(p => p[0]), Z = q.map(p => p[1]), W = Math.max(...X) - Math.min(...X), D = Math.max(...Z) - Math.min(...Z);
    if (q.length >= 8 && Math.max(W, D) > 0.7) bad.push(`can walk into something ${W.toFixed(1)} by ${D.toFixed(1)} at ${((Math.max(...X) + Math.min(...X)) / 2).toFixed(1)}, ${((Math.max(...Z) + Math.min(...Z)) / 2).toFixed(1)}, height ${first[2]}`);
  }
  return bad;
};

for (const area of Object.keys(AREAS)) test(AREAS[area].name + ' (' + area + ')', async () => {
  const found = (await game.page.evaluate(SURVEY, area)).filter(b => {
    const m = b.match(/^can walk into something ([\d.]+) by ([\d.]+) at (-?[\d.]+), (-?[\d.]+)/);
    return !(m && +m[1] < 2.6 && +m[2] < 0.4 && RAMPS[area]?.some(r => Math.hypot(r.x - m[3], r.z - m[4]) < 0.3));
  });
  assert.deepEqual(found, []); assert.deepEqual(game.errors.splice(0), []);
});

// The survey above asks where there is floor. This one sends somebody up every ramp on their own feet, at a walk and at a run, on quick phones and slow ones.
test('every ramp can be walked up and down', async () => {
  const bad = await game.page.evaluate(async () => {
    const { AREAS, PLACES } = await import('/js/data/areas.js'), { Actor } = await import('/js/game/actors.js'), { S, enter } = window.__G.dbg, bad = []; let n = 0;
    for (const area in AREAS) {
      const ramps = (AREAS[area].props || []).filter(p => p.t === 'ramp'); if (!ramps.length) continue;
      S.reset(0); S.sandbox = true; for (const s of AREAS[area].sectors || []) S.setFlag(`sector_${area}_${s.id}`, true); PLACES[area].triggers.length = 0; enter(area, Object.keys(AREAS[area].spawns)[0]);
      // each end has to meet the floor beyond it: a ramp put in back to front goes from nowhere to nowhere
      for (const r of ramps) for (const [end, h] of [[-1, r.h0], [1, r.h1]]) { const u = end * ((r.axis === 'x' ? r.w : r.d) / 2 + 0.3), g = window.__G.world.groundAt(r.x + (r.axis === 'x' ? u : 0), r.z + (r.axis === 'x' ? 0 : u), h + 0.05); if (g !== -Infinity && Math.abs(g - h) > 0.7) bad.push(`${area}: the ramp at ${r.x}, ${r.z} ends at height ${h}, and the floor there is at ${g}`); }
      for (const r of ramps) for (const [from, to, s] of [[r.h0, r.h1, 1], [r.h1, r.h0, -1]]) for (const off of [-0.25, 0, 0.25]) for (const [speed, fps] of [[3.6, 60], [7, 60], [7, 20]]) {
        const x = r.axis === 'x', run = x ? r.w : r.d, side = off * (x ? r.d : r.w), u = -s * (run / 2 - 0.05), a = new Actor({ id: 't', kind: 'party', model: 'sirius', x: r.x + (x ? u : side), z: r.z + (x ? side : u) }); a.pos.y = from; n++;
        let there = false; for (let i = 0; i < fps * (run / speed + 1.5) && !there; i++) { a.step(1 / fps, window.__G.world, x ? { x: s * speed, z: 0 } : { x: 0, z: s * speed }, 30, true); there = s * ((x ? a.pos.x - r.x : a.pos.z - r.z)) > run / 2 - 0.45; }
        if (!there) bad.push(`${area}: the ramp at ${r.x}, ${r.z}, from ${from} to ${to}, stops you part-way at height ${a.pos.y.toFixed(1)}`); a.dispose();
      }
    }
    if (n < 100) bad.push('hardly any ramps tried: ' + n); return [...new Set(bad)];
  });
  assert.deepEqual(bad, []);
});
