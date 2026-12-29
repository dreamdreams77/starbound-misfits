import { loadState, settle, waitFor } from './lib.mjs';
export const CFG = {
  gienah: { state: 'pre_gienah', area: null, party: ['sirius', 'capella', 'algol'], level: 4, items: { tea: 3, salts: 1 } },
  reconciler: { state: 'post_gienah', area: ['omega', 'start'], party: ['sirius', 'capella', 'algol'], level: 5, items: { tea: 4, salts: 1 } },
  quiet_engine: { state: 'ch2_hospice', area: ['penumbra_hospice', 'chapel'], party: ['sirius', 'capella', 'algol'], level: 8, items: { tea: 4, salts: 2 } },
  polaris: { state: 'ch4_done', area: ['deleted_library', 'reading'], party: ['sirius', 'capella', 'algol', 'antares'], level: 15, items: { tea: 5, salts: 2 } },
  keeper: { state: 'ch6_done', area: ['retrograde_saltmarch', 'pier'], party: ['sirius', 'capella', 'algol', 'antares'], level: 17, items: { tea: 5, salts: 2 } },
  maia: { state: 'ch8_start', area: ['pleiades_resort', 'spa'], party: ['sirius', 'capella', 'algol', 'antares'], level: 19, items: { tea: 6, salts: 2 } },
  gienah_c: { state: 'pre_gienah', area: null, party: ['sirius', 'capella', 'algol'], level: 4, items: { tea: 2, salts: 0 } },
  quiet_engine_c: { state: 'ch2_hospice', area: ['penumbra_hospice', 'chapel'], party: ['sirius', 'capella', 'algol'], level: 9, items: { tea: 2, salts: 1 } },
  quiet_engine_r: { state: 'ch2_hospice', area: ['penumbra_hospice', 'chapel'], party: ['sirius', 'capella', 'algol'], level: 9, items: { tea: 4, salts: 2 } },
  rigel_c: { state: 'ch3_alcyone', area: ['kiln_depot', 'start'], party: ['sirius', 'capella', 'algol', 'mirfak'], level: 11, items: { tea: 3, salts: 2 } },
  achernar: { state: 'ch9_done', area: ['still_city', 'court'], at: [0, -29], party: ['sirius', 'capella', 'algol', 'antares'], level: 22, items: { tea: 6, salts: 2 } },
  polaris_final: { state: 'ch10_pre_polaris', area: ['compiling_hall', 'start'], at: [0, -2], party: ['sirius', 'capella', 'algol', 'eta'], level: 25, items: { tea: 6, salts: 2 }, flags: { case_broken: true } },
  polaris_final_r: { state: 'ch10_pre_polaris', area: ['compiling_hall', 'start'], at: [0, -2], party: ['sirius', 'capella', 'algol', 'eta'], level: 25, items: { tea: 6, salts: 2 }, flags: { case_broken: false } },
  maia_seal: { state: 'ch8_start', area: ['pleiades_resort', 'spa'], party: ['sirius', 'algol', 'mirfak', 'antares'], level: 19, items: { tea: 6, salts: 2 } },
  rigel: { state: 'ch3_alcyone', area: ['kiln_depot', 'start'], party: ['sirius', 'capella', 'algol', 'mirfak'], level: 10, items: { tea: 5, salts: 2 } },
};
export default async function (h) {
  const bosses = (process.env.BOSS || 'gienah').split(','), profiles = (process.env.PROF || 'skilled,weak').split(','), seeds = (process.env.SEEDS || '7').split(',').map(Number);
  const diffs = (process.env.DIFF || 'standard').split(',');
  for (const boss of bosses) for (const prof of profiles) for (const df of diffs) for (const seed of seeds) {
    const c = CFG[boss];
    await loadState(h, c.state, 'bench');
    await h.ev(async (c, boss) => {
      await import('/js/dev/simbot.js');
      __G.simulating = true; // stop the real-time loop driving triggers
      if (c.area) __G.dbg.loadArea(c.area[0], c.area[1]); if (c.at) __G.dbg.moveParty({ x: c.at[0], z: c.at[1] });
      __G.mode = 'explore'; __G.busy = true;
      document.getElementById('dialogue').classList.add('hidden');
      SIM.prep(c); for (const [k, v] of Object.entries(c.flags || {})) __S.setFlag(k, v, 'sim');
    }, c, boss).catch(e => console.log('prep err', e.message));
    if (process.env.DUEL === '0' && boss === 'gienah') await h.ev(() => __S.setFlag('gienah_collateral_broken', false, 'sim'));
    await h.ev(d => { __S.options.diff = d; }, df);
    const r = await h.ev(async (b, p, s) => { const r = await SIM.fight(b, p, { seed: s }); return r; }, boss.replace('_seal', '').replace(/_[cr]$/, ''), prof, seed);
    await waitFor(h, () => __G.mode !== 'combat', 20000); if (r.result === 'lose') await h.sleep(6500);
    console.log(JSON.stringify({ ...r, profile: r.profile + '/' + df, log: undefined }));
    if (process.env.LOG) console.log(r.log.join(' | '));
    if (process.env.SHOT) { await h.ev(() => __G.dbg.render()); await h.shot(`sim-${boss}-${prof}-${seed}`); }
  }
}
