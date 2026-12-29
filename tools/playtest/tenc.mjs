import { loadState, waitFor } from './lib.mjs';
const S3 = ['sirius', 'capella', 'algol'], S4 = [...S3, 'mirfak'], SA = [...S3, 'antares'];
// where each fight happens, who is there, and the level the XP curve gives at that point (every fight on the main path taken once)
export const E = {
  depot_yard: { xp: 28, state: 'pre_under', area: ['depot', 'start'], at: [6, 2], party: ['sirius', 'capella'], level: 1, items: { tea: 2, salts: 0 } },
  under_hall: { xp: 130, state: 'pre_gienah', area: ['undercroft', 'start'], at: [-9, -6], party: S3, level: 3, levels: { algol: 3 }, items: { tea: 3, salts: 0 } },
  under_moths: { xp: 160, state: 'pre_gienah', area: ['undercroft', 'start'], at: [-9, 9], party: S3, level: 3, levels: { algol: 3 }, items: { tea: 3, salts: 0 } },
  under_auto: { xp: 184, state: 'pre_gienah', area: ['undercroft', 'start'], at: [8, -6], party: S3, level: 3, levels: { algol: 3 }, items: { tea: 3, salts: 0 } },
  gienah: { xp: 224, state: 'pre_gienah', area: null, party: S3, level: 4, items: { tea: 3, salts: 0 } },
  depot_heat: { xp: 600, state: 'post_gienah', area: ['depot', 'start'], at: [0, 0], party: S3, level: 6, items: { tea: 3, salts: 1 } },
  pn_wisps: { xp: 784, state: 'ch2_hospice', area: ['penumbra_market', 'start'], at: [-18, -17], party: S3, level: 7, items: { tea: 4, salts: 1 } },
  pn_fences: { xp: 858, state: 'ch2_hospice', area: ['penumbra_market', 'start'], at: [15, -17], party: S3, level: 8, items: { tea: 4, salts: 1 } },
  pn_acolytes: { xp: 948, state: 'ch2_hospice', area: ['penumbra_hospice', 'chapel'], at: null, party: S3, level: 8, items: { tea: 4, salts: 1 } },
  quiet_engine: { xp: 948, state: 'ch2_hospice', area: ['penumbra_hospice', 'chapel'], party: S3, level: 8, items: { tea: 4, salts: 1 } },
  k_office: { xp: 1268, state: 'ch3_alcyone', area: ['kiln_yard', 'start'], at: [17, 0], party: S4, level: 10, levels: { mirfak: 9 }, items: { tea: 4, salts: 2 } },
  k_floor: { xp: 1356, state: 'ch3_alcyone', area: ['kiln_furnace', 'start'], at: [0, 2], party: S4, level: 10, items: { tea: 4, salts: 2 } },
  k_steam: { xp: 1466, state: 'ch3_alcyone', area: ['kiln_furnace', 'start'], at: null, party: S4, level: 11, items: { tea: 4, salts: 2 } },
  rigel: { xp: 1466, state: 'ch3_alcyone', area: ['kiln_depot', 'start'], party: S4, level: 11, items: { tea: 4, salts: 2 } },
  o_office: { xp: 1946, state: 'ch4_done', area: ['meridian_observatory', 'start'], at: [15, 0], party: S4, level: 13, items: { tea: 5, salts: 2 } },
  mp_redactors: { xp: 2090, state: 'ch4_done', area: ['meridian_past', 'start'], at: null, party: S4, level: 13, items: { tea: 5, salts: 2 } },
  w_shades: { xp: 2274, state: 'ch4_done', area: ['coalsack_wood', 'start'], at: [10, 10], party: S4, level: 14, items: { tea: 5, salts: 2 } },
  w_pruners: { xp: 2364, state: 'ch4_done', area: ['coalsack_wood', 'start'], at: null, party: S4, level: 14, items: { tea: 5, salts: 2 } },
  st_square: { xp: 4400, state: 'ch9_done', area: ['still_city', 'start'], at: [0, 8], party: SA, level: 21, items: { tea: 6, salts: 2 } },
  st_index: { xp: 4576, state: 'ch9_done', area: ['still_city', 'start'], at: [18, -6], party: SA, level: 21, items: { tea: 6, salts: 2 } },
  st_reset: { xp: 4774, state: 'ch9_done', area: ['still_city', 'start'], at: [-14, 0], party: SA, level: 22, items: { tea: 6, salts: 2 } },
  achernar: { xp: 4774, state: 'ch9_done', area: ['still_city', 'court'], at: [0, -29], party: SA, level: 22, items: { tea: 6, salts: 2 } },
  cm_guard: { xp: 5574, state: 'ch10_pre_tribunal', area: ['compiling_hall', 'start'], at: [0, 14], party: SA, level: 25, items: { tea: 6, salts: 2 } },
};
export default async function (h) {
  const runs = (process.env.ENC || 'under_hall').split(';').map(r => r.split(',')); // ';' separates runs, ',' chains fights with no rest
  const profiles = (process.env.PROF || 'skilled,weak').split(','), seeds = (process.env.SEEDS || '7').split(',').map(Number), diffs = (process.env.DIFF || 'standard').split(',');
  for (const chain of runs) for (const prof of profiles) for (const df of diffs) for (const seed of seeds) {
    const c0 = E[chain[0]];
    await loadState(h, c0.state, 'bench');
    await h.ev(async () => { await import('/js/dev/simbot.js'); __G.simulating = true; __G.mode = 'explore'; __G.busy = true; document.getElementById('dialogue').classList.add('hidden'); });
    await h.ev(d => { __S.options.diff = d; }, df);
    let i = 0; const out = [];
    for (const enc of chain) {
      if (enc === 'rest') { await h.ev(() => { for (const id of __S.d.party) __S.d.chars[id].hp = __G.dbg.CB.statsFor(id).maxHp; }); continue; }
      const c = E[enc];
      const r = await h.ev(async (c, enc, first, prof, seed) => {
        __G.simulating = true;
        if (c.area && (first || __G.areaId !== c.area[0])) __G.dbg.loadArea(c.area[0], c.area[1]);
        if (c.at) __G.dbg.moveParty({ x: c.at[0], z: c.at[1] });
        __G.mode = 'explore'; __G.busy = true; document.getElementById('dialogue').classList.add('hidden');
        if (first) SIM.prep(c);
        const lv = __S.d.chars.sirius.lvl, hp0 = Math.round(__S.d.party.reduce((s, id) => s + __S.d.chars[id].hp, 0) / __S.d.party.reduce((s, id) => s + __G.dbg.CB.statsFor(id).maxHp, 0) * 100);
        const tea0 = __S.item('tea');
        const r = await SIM.fight(enc, prof, { seed: seed + 11 * enc.length, maxT: 400 });
        return { ...r, lv, hp0, tea0, log: undefined };
      }, c, enc, i === 0, prof, seed).catch(e => ({ enc, err: e.message }));
      await waitFor(h, () => __G.mode !== 'combat', 20000); if (r.result === 'lose') await h.sleep(6500);
      await h.ev(() => { document.getElementById('dialogue').classList.add('hidden'); __G.busy = false; });
      out.push(r); console.log(JSON.stringify({ chain: chain.join('>'), step: i, profile: prof + '/' + df, seed, ...r }));
      i++; if (r.result !== 'win') break;
    }
  }
}
