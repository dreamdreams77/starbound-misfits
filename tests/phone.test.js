// Things a phone has to be able to do without a keyboard, by pressing what is on the screen and nothing else.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './browser.js';
const { page, errors, close } = await openGame({ width: 360, height: 667 }); after(close);
const shot = n => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
await page.evaluate(async () => { await import('/js/dev/simbot.js'); const z = document.getElementById('stick-zone'), t = new Touch({ identifier: 5, target: z, clientX: 5, clientY: 300 }); for (const e of ['touchstart', 'touchend']) z.dispatchEvent(new TouchEvent(e, { bubbles: true, cancelable: true, changedTouches: [t], touches: [] })); window.__G.dbg.S.options.tapHint = true; });
const enter = (area, party, flags, quiet = true, spawn) => page.evaluate(([area, party, flags, quiet, spawn]) => { const { S, PLACES, enter } = window.__G.dbg; S.reset(0); S.sandbox = true; window.SIM.prep({ party, level: 9 }); for (const f of flags) S.setFlag(f); if (quiet) PLACES[area].triggers.length = 0; enter(area, spawn || 'start'); }, [area, party, flags, quiet, spawn]);
const talk = async () => { for (let k = 0; k < 200 && await page.evaluate(() => window.__G.busy); k++) { await page.evaluate(() => { const c = document.querySelector('#dlg-choices button'); c ? c.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true })) : document.getElementById('dialogue').click(); }); await page.waitForTimeout(30); } };
const state = id => page.evaluate(id => window.__G.world.objects.get(id).state, id);
const beside = async id => { await page.evaluate(id => { const G = window.__G, o = G.world.objects.get(id); let best = null; for (let r = 1.4; r < 2.6 && !best; r += 0.3) for (let a = 0; a < 12 && !best; a++) { const x = o.x + Math.cos(a / 6 * Math.PI) * r, z = o.z + Math.sin(a / 6 * Math.PI) * r, q = G.world.resolve(x, z, 0.35, o.y || 0); if (Math.hypot(q.x - x, q.z - z) < 0.05 && Math.abs(G.world.groundAt(x, z, (o.y || 0) + 1) - (o.y || 0)) < 0.7) best = { x, y: o.y || 0, z }; } G.dbg.moveParty(best); }, id); await page.waitForTimeout(350); };
const press = async (id, how) => { await beside(id); const box = await page.evaluate(how => { const r = document.querySelector(`#chrono:not(.hidden) button[data-c=${how}]`)?.getBoundingClientRect(); if (!r?.width) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); return { x, y, h: r.height, l: r.left, r: r.right, own: !!top?.closest('#chrono') }; }, how); assert.ok(box, `${id}: no ${how} button`); assert.ok(box.own && box.h >= 44 && box.l >= 0 && box.r <= 360, `${id}: you can't press it (${JSON.stringify(box)})`); await page.mouse.click(box.x, box.y); await page.waitForTimeout(200); };

test('Chapter 3: the furnace valves turn', async () => {
  await enter('kiln_furnace', ['sirius', 'capella', 'algol'], ['tut_combat', 'k_arrived']); await page.waitForTimeout(500);
  for (const v of ['valve1', 'valve2', 'valve3']) for (const how of [await state(v) === 'aged' ? 'rewind' : 'age', await state(v) === 'aged' ? 'age' : 'rewind']) { await press(v, how); if (v === 'valve1') await shot('p0'); assert.equal(await state(v), how === 'age' ? 'aged' : 'now', `${v} ${how}`); }
});
test('Chapter 4: the great refractor seizes', async () => {
  const area = await page.evaluate(async () => { const { AREAS } = await import('/js/data/areas.js'); return Object.keys(AREAS).find(a => (AREAS[a].props || []).some(p => p.id === 'refractor_p')); });
  await enter(area, ['sirius', 'capella'], ['tut_combat', 'mp_fight_done']); await page.waitForTimeout(500); await press('refractor_p', 'age'); await shot('p1'); assert.ok(await page.evaluate(() => window.__G.dbg.S.flag('scope_aimed')));
});
test('Chapter 9: three clerks, three clocks, with the clerks in the way', async () => {
  await enter('still_city', ['sirius', 'capella'], ['tut_combat']); await page.waitForTimeout(500);
  for (const k of ['r', 'c', 's']) { await press('dc_' + k, 'age'); if (k === 'r') await shot('p2'); await talk(); assert.ok(await page.evaluate(k => window.__G.dbg.S.flag('st_' + k), k), 'clock ' + k); }
  await talk(); assert.ok(await page.evaluate(() => window.__G.dbg.S.flag('st_pass')));
});
test('Chapter 2: the pointer takes you from the train to Mother Adhara, by way of the papers that beat her', async () => {
  await enter('penumbra_market', ['sirius', 'capella', 'algol'], 'tut_combat con_started van_open got_return lockdown met_capella depot_clear algol_joined mira_fled gienah_done mira_safe winter_seen omega_open zuben_done e_under'.split(' '), false); await page.waitForTimeout(900); await shot('p3');
  const far = await page.evaluate(() => { const G = window.__G; return window.__G.dbg.E.camera.position.distanceTo(G.leader.pos); }); assert.ok(far > 5, `the camera is in his coat (${far.toFixed(1)})`);
  const seen = []; await page.evaluate(async () => { window.way = { ...(await import('/js/data/guide.js')), ...(await import('/js/game/scenes.js')), ...(await import('/js/data/areas.js')) }; });
  const t0 = Date.now(); let shots = 0;
  while (Date.now() - t0 < 70000) {
    const at = await page.evaluate(() => {
      const G = window.__G, D = G.dbg, L = G.leader, { S } = D; if (S.flag('hosp_seen') && S.d.contradictions.includes('c_remit') && !G.busy && D.nearby()?.n?.def.id === 'adhara') return 'ADHARA'; if (G.mode === 'combat') return 'FIGHT';
      if (G.busy) { const c = document.querySelector('#dlg-choices button'); c ? c.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true })) : document.getElementById('dialogue').click(); return 'talk'; }
      const h = way.heading(G.areaId, D.PLACES, way.cond, L.pos, way.AREAS[G.areaId].props); if (!h) return 'LOST';
      if (h.board) { document.getElementById('menu-btn').click(); document.querySelector('#menu-tabs [data-t=clue]').click(); for (const d of ['ev_remit', 'ev_pricelist']) document.querySelector(`#menu-body .ev[data-id="${d}"]`).click(); document.getElementById('menu-close').click(); return 'the Clue Board'; }
      const n = D.nearby(), o = n?.n?.def || n?.it; if (o && Math.hypot(o.x - h.x, o.z - h.z) < 0.6) { document.getElementById('prompt').click(); return 'use ' + o.id; }
      if (!D.trip() && !D.setOff({ x: h.x, y: h.y || 0, z: h.z })) { const d = Math.hypot(h.x - L.pos.x, h.z - L.pos.z); if (d > 3) return 'STUCK ' + JSON.stringify(h) + JSON.stringify(L.pos); } return 'to ' + h.name;
    });
    if (seen.at(-1) !== at) { if (process.env.SHOTS) console.error(((Date.now() - t0) / 1000).toFixed(0), at); seen.push(at); if (/^to /.test(at) && shots < 4) { await page.waitForTimeout(700); await shot('p' + (4 + shots++)); } } if (/ADHARA|FIGHT|LOST|STUCK/.test(at)) break; await page.waitForTimeout(80);
  }
  await shot('p8'); assert.equal(seen.at(-1), 'ADHARA', seen.join(' > ')); assert.deepEqual(errors, []);
});
