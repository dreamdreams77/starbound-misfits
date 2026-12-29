// Does a bag full of supplies spoil the fights? Runs each fight with the supplies it was tuned for and with a hoarder's.
//   node tools/playtest/stock.mjs gienah,rigel   (from the top folder; PROF, SEEDS, DIFF and TEA=tuned,60 narrow it down)
import fs from 'node:fs';
import { openGame } from '../../tests/browser.js';
import { E } from './tenc.mjs';
import { CFG } from './tsim.mjs';
const list = (k, d) => (process.env[k] || d).split(',');
const { page, errors, close } = await openGame({ hurry: true });
const ready = async () => { await page.waitForFunction(() => window.__G?.dbg && /open/.test(document.getElementById('load-progress').textContent)); await page.evaluate(async log => { await import('/js/dev/simbot.js'); if (log) window.WHERE = []; }, !!process.env.LOG); };
await ready();
for (const enc of process.argv[2].split(',')) for (const prof of list('PROF', 'skilled,weak')) for (const diff of list('DIFF', 'standard')) for (const tea of list('TEA', 'tuned,60')) for (const seed of list('SEEDS', '7,19')) {
  const c = structuredClone(E[enc] || CFG[enc]), save = JSON.parse(fs.readFileSync(new URL(`./states/${c.state}.json`, import.meta.url), 'utf8'));
  if (tea !== 'tuned') c.items = { tea: +tea, salts: Math.round(+tea / 4) };
  const r = await page.evaluate(async ({ c, save, enc, prof, diff, seed }) => {
    const G = window.__G, { S } = G.dbg, tick = ms => new Promise(r => setTimeout(r, ms)); let n = 0; while (G.mode === 'combat' && n++ < 200) await tick(20);
    G.simulating = true; S.restore(save); S.options.diff = diff; G.dbg.enter(S.meta.area || c.area?.[0], 'bench'); await tick(50);
    if (c.area) G.dbg.loadArea(c.area[0], c.area[1]); if (c.at) G.dbg.moveParty({ x: c.at[0], z: c.at[1] });
    G.simulating = true; G.mode = 'explore'; G.busy = true; document.getElementById('dialogue').classList.add('hidden');
    window.SIM.prep(c); for (const [k, v] of Object.entries(c.flags || {})) S.setFlag(k, v, 'sim');
    const { C } = await import('/js/game/combat.js'), tick0 = G.dbg.simTick, cut = {}; let k = 0; // how often a wall stands between somebody and the boss
    const blocked = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z); for (let s = 1; s < d - 1.5; s += 0.4) { const x = a.x + (b.x - a.x) * s / d, z = a.z + (b.z - a.z) * s / d, r = G.world.resolve(x, z, 0.1, a.y); if (Math.hypot(r.x - x, r.z - z) > 0.02) return true; } return false; };
    G.dbg.simTick = dt => { tick0(dt); if (k++ % 30 || !C.enemies[0] || C.enemies[0].dead) return; cut.n = (cut.n || 0) + 1; for (const p of C.party) if (!p.dead && blocked(p.pos, C.enemies[0].pos)) { cut[p.id] = (cut[p.id] || 0) + 1; if (window.WHERE) window.WHERE.push(`${C.t.toFixed(0)} ${p.id} ${p.pos.x.toFixed(1)},${p.pos.z.toFixed(1)} boss ${C.enemies[0].pos.x.toFixed(1)},${C.enemies[0].pos.z.toFixed(1)}`); } };
    const r = await window.SIM.fight(enc, prof, { seed, maxT: 600 }); G.dbg.simTick = tick0;
    r.cut = Object.entries(cut).filter(([k]) => k !== 'n').map(([k, v]) => `${k} ${Math.round(v / cut.n * 100)}%`).join(' '); return r;
  }, { c, save, enc, prof, diff, seed: +seed });
  console.log([enc, prof, diff, 'tea' + tea, r.result, r.time + 's', `boss left ${r.bossLeft}%`, `party low ${r.partyMin}% end ${r.partyEnd}%`, `downs ${r.kos}`, `drank ${r.tea}`, `salts ${r.salts}`, `walled off: ${r.cut || 'nobody'}`].join(' | '));
  if (process.env.LOG) console.log((await page.evaluate(() => (window.WHERE || []).splice(0).filter((_, i) => i % 6 === 0).join(' ; '))) + '\n','   ' + r.log.join(' | '), JSON.stringify(r.tally));
  if (r.result === 'lose') { await page.reload(); await ready(); } // rather than sit through the defeat
}
if (errors.length) console.log(errors.slice(0, 3));
await close();
