export async function waitFor(h, fn, ms = 20000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await h.ev(fn)) return true; await h.sleep(200); } return false; }
export async function talkThrough(h, max = 60) { for (let i = 0; i < max; i++) { const st = await h.ev(() => ({ d: !document.getElementById('dialogue').classList.contains('hidden'), c: document.querySelectorAll('#dlg-choices button').length })); if (!st.d) return; if (st.c) await h.key('Digit1'); else await h.key('Enter'); await h.sleep(110); } }
export const state = h => h.ev(() => JSON.stringify({ mode: __G.mode, area: __G.areaId, busy: __G.busy, en: __C.enemies.map(e => [e.type, Math.round(e.hp), e.dead ? 'X' : '', e.pos.x.toFixed(1), e.pos.z.toFixed(1)]), party: __C.party.map(p => [p.id, Math.round(p.hp), +p.ap.toFixed(1)]), L: __G.leader && [__G.leader.pos.x.toFixed(1), __G.leader.pos.y.toFixed(1), __G.leader.pos.z.toFixed(1)] }));
export async function fight(h, rounds = 60, shotAt = {}) {
  for (let r = 0; r < rounds; r++) {
    const st = await h.ev(() => { const L = __G.leader; const e = __C.enemies.filter(e => !e.dead).sort((a, b) => Math.hypot(a.pos.x - L.pos.x, a.pos.z - L.pos.z) - Math.hypot(b.pos.x - L.pos.x, b.pos.z - L.pos.z))[0]; if (!e || __G.mode !== 'combat') return null;
      // project direction into camera-relative keys
      const yaw = __G.camYaw(); const dx = e.pos.x - L.pos.x, dz = e.pos.z - L.pos.z; const fx = -Math.sin(yaw), fz = -Math.cos(yaw); const fwd = dx * fx + dz * fz, right = dx * (-fz) + dz * fx; const d = Math.hypot(dx, dz);
      const threat = __C.enemies.some(x => !x.dead && x.next && x.next.target === L && x.next.left < 0.35 && x.next.def.kind !== 'circle');
      return { fwd, right, d, threat, r: e.radius }; });
    if (!st) break;
    if (st.threat) { await h.key('KeyL', 60); }
    if (st.d > 2.4 + st.r) { const k = Math.abs(st.fwd) > Math.abs(st.right) ? (st.fwd > 0 ? 'KeyW' : 'KeyS') : (st.right > 0 ? 'KeyD' : 'KeyA'); await h.hold(k, 220); }
    else { await h.key('KeyJ'); await h.sleep(380); await h.key('KeyJ'); if (r % 4 === 3) await h.key('KeyK'); }
    if (shotAt[r]) await h.shot(shotAt[r]);
  }
}
export async function dieThrough(h) { for (let i = 0; i < 80; i++) { const v = await h.ev(() => !document.getElementById('die').classList.contains('hidden')); if (!v) return; await h.key('Enter'); await h.sleep(350); } }
export async function useItem(h, area, id) { return h.ev((a, i) => { const it = __G.dbg.PLACES[a].items.find(x => x.id === i); __G.dbg.act({ kind: 'item', it }); return !!it; }, area, id); }
export async function tp(h, x, z, y = 0) { await h.ev((x, z, y) => __G.dbg.moveParty({ x, z, y }), x, z, y); await h.sleep(400); }
export async function settle(h, ms = 30000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const st = await h.ev(() => ({ d: !document.getElementById('dialogue').classList.contains('hidden'), die: !document.getElementById('die').classList.contains('hidden'), duel: !document.getElementById('duel').classList.contains('hidden'), menu: !document.getElementById('menu').classList.contains('hidden'), mode: __G.mode, busy: __G.busy })); if (st.die) { await dieThrough(h); continue; } if (st.d) { await talkThrough(h, 5); continue; } if (st.mode === 'combat' || st.duel || st.menu) return st; if (!st.busy) { await h.sleep(500); const again = await h.ev(() => __G.busy || !document.getElementById('dialogue').classList.contains('hidden')); if (!again) return st; } await h.sleep(250); } return null; }
export async function cheatWin(h) { await h.ev(() => { for (const e of __C.enemies) if (!e.dead) { e.hp = 1; } }); await h.ev(() => { for (const e of __C.enemies) if (!e.dead) __G.dbg.hurt(e); }); }
import fs from 'fs';
export async function saveState(h, name) { const j = await h.ev(() => JSON.stringify(__S.snapshotSave('t'))); fs.writeFileSync(new URL(`./states/${name}.json`, import.meta.url), j); }
export async function loadState(h, name, spawn = 'bench') { const j = fs.readFileSync(new URL(`./states/${name}.json`, import.meta.url), 'utf8'); await h.sleep(2000); await h.ev((j, sp) => { __S.restore(JSON.parse(j)); __G.dbg.enter(__S.meta.area, sp); }, j, spawn); await h.sleep(1500); }
