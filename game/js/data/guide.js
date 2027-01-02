// Where to be heading, in order: the first step that applies is the one shown.
// `board`: nowhere to walk to; two papers in hand want setting against each other. It never says which two.
export const GUIDE = [
  { if: '!flag:van_open', in: 'concourse', x: 11, z: -30, name: 'Platform 4' },
  { if: 'flag:van_open & !flag:got_return', in: 'concourse', x: 18, z: -36, name: 'Luggage van' },
  { if: 'flag:got_return & !flag:lockdown', in: 'concourse', x: 12, z: -29, name: 'Off the platform' },
  { if: 'flag:lockdown & !flag:met_capella', in: 'depot', x: 26, z: 3, name: 'Capella\'s workshop' },
  { if: 'flag:depot_clear & !flag:algol_joined', in: 'concourse', x: 24, z: 2, name: 'The Concourse' },
  { if: 'flag:algol_joined & !flag:mira_fled', in: 'concourse', x: 0, z: 6, name: 'The light under the clock' },
  { if: 'flag:mira_fled & !flag:gienah_done & !ev:ev_fare', in: 'concourse', x: 6, z: 13, name: 'Where Mira was sitting' },
  { if: 'flag:mira_fled & !flag:gienah_done', in: 'undercroft', x: 20, z: 6, name: 'Mira' },
  { if: 'flag:gienah_done & !flag:winter_seen', in: 'concourse', x: 0, z: 6, name: 'The light under the clock' },
  { if: 'flag:winter_seen & !ev:ev_roster & !flag:omega_open', in: 'concourse_winter', x: 29.5, z: -17, name: 'The Inspector, first day' },
  { if: 'ev:ev_roster & !ev:ev_order12 & !era:concourse.counterweight & !flag:omega_open', in: 'concourse_winter', x: 3.2, z: 20.6, name: 'The lift, seizing up' },
  { if: 'ev:ev_roster & !ev:ev_order12 & !flag:omega_open', in: 'concourse', x: 14, z: 22, y: 5, name: 'Stationmaster\'s office' },
  { if: 'ev:ev_order12 & !c:c_relief & !flag:omega_open', board: true, name: 'Clue Board' },
  { if: 'c:c_relief & !ev:ev_register & !flag:omega_open', in: 'concourse', x: -12, z: -19.4, name: 'Zaurak, Arrivals' },
  { if: 'c:c_relief & !c:c_relief2 & !flag:omega_open', board: true, name: 'Clue Board' },
  { if: 'c:c_relief2 & !flag:omega_open', in: 'concourse', x: 29.5, z: -17, name: 'The Omega gate' },
  { if: 'flag:omega_open & !flag:zuben_done', in: 'omega', x: -12, z: -4, name: 'Officer Zuben' },
  { if: 'flag:p_arrived & !flag:met_vela & !flag:hosp_seen & !flag:engine_done', in: 'penumbra_market', x: 14, z: 6, name: 'Vela, maps' },
  { if: 'flag:met_vela & !ev:ev_pricelist & !flag:adhara_won & !flag:engine_done', in: 'penumbra_market', x: 0.6, z: -6.6, name: 'Notice board' },
  { if: 'flag:met_vela & !flag:lift_lit & !flag:engine_done', in: 'penumbra_market', x: 12, z: -13, y: -4, name: 'The bucket lift' },
  { if: 'flag:lift_lit & !ev:ev_remit & !flag:adhara_won & !flag:engine_done', in: 'penumbra_market', x: 26, z: -14, y: -4, name: 'Bucket-lift manifest' },
  { if: 'flag:lift_lit & !flag:hosp_seen & !flag:engine_done', in: 'penumbra_hospice', x: 0, z: 18, name: 'The hospice' },
  { if: 'flag:hosp_seen & !ev:ev_signatures & !flag:adhara_won & !flag:engine_done', in: 'penumbra_hospice', x: 0, z: 18.6, name: 'Signing ledger' },
  { if: 'flag:hosp_seen & !ev:ev_9b & !flag:adhara_won & !flag:engine_done', in: 'penumbra_hospice', x: 1.9, z: 17.5, name: 'A stack of forms' },
  { if: 'flag:hosp_seen & !c:c_remit & !flag:adhara_won & !flag:engine_done', board: true, name: 'Clue Board' },
  { if: 'flag:hosp_seen & !flag:adhara_won & !flag:engine_done', in: 'penumbra_hospice', x: -1.8, z: 8.4, name: 'Mother Adhara' },
  { if: 'flag:adhara_won & !flag:engine_done', in: 'penumbra_hospice', x: 0, z: 5.4, name: 'The chapel' },
  { if: 'flag:engine_done & !flag:clear_seen & !flag:clearing_done', in: 'penumbra_market', x: -25, z: -17, y: 4, name: 'The Clearing House' },
  { if: 'flag:clear_seen & !ev:ev_purchase & !flag:clearing_done', in: 'clearing_house', x: 1.4, z: 6, name: 'The counter' },
  { if: 'flag:clear_seen & !flag:clearing_done', in: 'clearing_house', x: 15.4, z: -7.4, name: 'The collateral safe' },
  { if: 'flag:clearing_done & !flag:k_arrived', in: 'penumbra_market', x: -14, z: 23, name: 'The night freight' },
  { if: 'flag:k_arrived & !flag:alcyone_done & !flag:k_gate_open & !flag:met_nashira', in: 'kiln_yard', x: 6, z: 15, name: 'Nashira, by the brazier' },
  { if: 'flag:k_arrived & !flag:alcyone_done & !flag:k_gate_open & !flag:got_chits', in: 'kiln_yard', x: 30, z: 2, name: 'Combine site office' },
  { if: 'flag:k_arrived & !flag:alcyone_done & !flag:k_gate_open', in: 'kiln_yard', x: 6, z: 15, name: 'Nashira, by the brazier' },
  { if: 'flag:k_gate_open & !flag:mirfak_joined & !flag:alcyone_done', in: 'kiln_yard', x: -4, z: 2, name: 'Somebody in uniform' },
  { if: 'flag:k_gate_open & !flag:alcyone_done & !flag:k_gauge', in: 'kiln_furnace', x: -16, z: 6.8, name: 'Pressure board' },
  { if: 'flag:k_gate_open & !flag:alcyone_done', in: 'kiln_furnace', x: 15, z: 7.6, name: 'Diversion lever' },
  { if: 'flag:alcyone_done & !flag:rigel_done', in: 'kiln_depot', x: -14, z: 0, name: 'Head Auditor Rigel' },
  { if: 'flag:act2 & !flag:o_arrived', in: 'meridian_observatory', x: -4, z: 18, name: 'The Observatory' },
  { if: 'flag:o_arrived & !flag:o_read & !flag:mp_arrived', in: 'meridian_observatory', x: 24, z: 0.8, name: 'The Issuing Office' },
  { if: 'flag:o_arrived & !flag:mp_fight_done', in: 'meridian_past', x: 5.8, z: -0.8, name: 'The night it happened' },
  { if: 'flag:o_arrived & !flag:scope_aimed', in: 'meridian_past', x: 0, z: -6, name: 'The great refractor' },
  { if: 'flag:o_arrived & !ev:ev_redaction & !flag:eta_joined & !flag:w_arrived', in: 'meridian_past', x: 5.8, z: 0.4, name: 'Works order' },
  { if: 'flag:o_arrived & !ev:ev_preamble & !flag:w_arrived', in: 'meridian_observatory', x: 24, z: 0.8, name: 'The Issuing Office' },
  { if: 'flag:o_arrived & !flag:eta_joined & !flag:eta_stays & !flag:w_arrived', in: 'meridian_observatory', x: -19.5, z: 1.2, name: 'Eta Carinae' },
  { if: 'flag:o_arrived & !flag:w_arrived', in: 'coalsack_wood', x: -24, z: 20, name: 'The Coalsack Wood' },
  { if: 'flag:w_arrived & !flag:w_clearing & !flag:w_pruners_done', in: 'coalsack_wood', x: 0, z: -4, name: 'The bright tree' },
  { if: 'flag:w_arrived & !flag:w_read_pup & !flag:w_pruners_done', in: 'coalsack_wood', x: 0, z: -8.6, name: 'The bright tree' },
  { if: 'flag:w_read_pup & !flag:gomeisa_joined & !flag:gomeisa_waits & !flag:l_arrived', in: 'coalsack_wood', x: 1.2, z: -8.4, name: 'The dog' },
  { if: 'flag:w_arrived & !flag:w_pruners_done', in: 'coalsack_wood', x: 21, z: 15, name: 'The Pruners\' camp' },
  { if: 'flag:w_pruners_done & !flag:l_arrived', in: 'deleted_library', x: 0, z: 22, name: 'The Deleted Library' },
  { if: 'flag:l_arrived & !flag:l_catalogued', in: 'deleted_library', x: -8, z: 4.8, name: 'Card catalogue' },
  { if: 'flag:l_catalogued & !flag:ld_polaris_left & !ev:ev_draft', in: 'library_drafting', x: 3.9, z: 0, name: 'The Drafting Room' },
  { if: 'flag:ld_polaris_left & !ev:ev_draft', in: 'library_drafting', x: 2.4, z: 0, name: 'The blotter' },
  { if: 'ev:ev_draft & !flag:l_back & !flag:l_polaris_done', in: 'deleted_library', x: -18, z: 0, name: 'The Library' },
  { if: 'flag:l_back & !flag:antares_joined', in: 'deleted_library', x: 8, z: 3.4, name: 'The reading desk' },
  { if: 'flag:l_back & !flag:l_fracture & !flag:l_polaris_done', in: 'deleted_library', x: -18, z: -4.6, name: 'A drawer, open' },
  { if: 'flag:l_fracture & !flag:l_polaris_done', in: 'deleted_library', x: 0, z: -2, name: 'The Reading Room' },
  { if: 'flag:l_polaris_done & !flag:r_arrived', in: 'retrograde_saltmarch', x: -27, z: -1, name: 'Saltmarch' },
  { if: 'flag:r_arrived & !flag:r_keeper_done', in: 'retrograde_saltmarch', x: 20, z: -4, name: 'The pier' },
  { if: 'flag:r_keeper_done & !flag:r_chosen', in: 'retrograde_saltmarch', x: 30, z: -14, name: 'Saltmarch\'s Ledger' },
  { if: 'flag:r_chosen & !flag:pl_arrived', in: 'pleiades_resort', x: -24, z: 16, name: 'The Pleiades' },
  { if: 'flag:pl_arrived & !flag:pl_maia_done', in: 'pleiades_resort', x: 14, z: -6, name: 'The Spa Pavilion' },
  { if: 'flag:pl_maia_done & !flag:st_arrived', in: 'still_city', x: 0, z: 24, name: 'The Still City' },
  { if: 'flag:st_arrived & !flag:st_pass', in: 'still_city', x: -17, z: 0.8, name: 'The west desks' },
  { if: 'flag:st_pass & !flag:met_mizar_still & !flag:st_achernar_done', in: 'still_city', x: 22, z: -4, name: 'The archivist' },
  { if: 'flag:st_pass & !flag:st_achernar_done', in: 'still_city', x: 0, z: -30, name: 'The Afternoon Court' },
  { if: 'flag:st_achernar_done & !flag:cm_arrived', in: 'compiling_hall', x: 0, z: 26, name: 'The Compiling Hall' },
  { if: 'flag:cm_arrived & ev:ev_draft & ev:ev_preamble & !c:c_backdated & !flag:cm_tribunal_done', board: true, name: 'Clue Board' },
  { if: 'flag:cm_arrived & !flag:cm_tribunal_done', in: 'compiling_hall', x: 0, z: 12.8, name: 'The dock' },
  { if: 'flag:cm_tribunal_done & !flag:cm_polaris_done', in: 'compiling_hall', x: 0, z: -6, name: 'The compiling engine' },
];

// Somewhere on another level is reached by a ramp: first the end you can get to, then, once you are at it, the other one.
function byRamp(to, me, props, area) {
  const lift = LIFTS[area]; if (lift && me && Math.abs((to.y || 0) - me.y) > 2.5) return { ...(me.y > 2.5 ? lift.top : lift.foot), name: to.name };
  const y = to.y || 0; if (!me || Math.abs(y - me.y) < 1.2) return to;
  let best = null, bd = Math.abs(y - me.y);
  for (const r of props || []) {
    if (r.t !== 'ramp') continue;
    const x = r.axis === 'x', half = (x ? r.w : r.d) / 2, end = (k, y) => ({ x: r.x + (x ? k * half : 0), z: r.z + (x ? 0 : k * half), y, name: to.name });
    const k = Math.abs(r.h0 - y) < Math.abs(r.h1 - y) ? 1 : -1, near = end(k, k > 0 ? r.h1 : r.h0), far = end(-k * 1.4, k > 0 ? r.h0 : r.h1), d = Math.abs(far.y - y), there = Math.hypot(near.x - me.x, near.z - me.z) < 3.5;
    if (d < bd && (there || Math.abs(near.y - me.y) < 1 || Math.hypot(r.x - me.x, r.z - me.z) < half + 1)) { bd = d; best = there || Math.abs(near.y - me.y) >= 1 ? far : near; }
  }
  return best || to;
}

// Ways from one place to another that aren't doors: old light, a path in a wood, a lift, and the train, which goes anywhere it has been and the next place along.
const GO = { lightwell: 'concourse_winter', lightwellBack: 'concourse', toLibrary: 'deleted_library', toCompiling: 'compiling_hall' };
const STOPS = ['concourse', 'penumbra_market', 'kiln_yard', 'meridian_observatory', 'coalsack_wood', 'deleted_library', 'retrograde_saltmarch', 'pleiades_resort', 'still_city', 'compiling_hall'];
const ways = (place, cond, want) => {
  const on = (place?.items || []).filter(i => cond(i.if)), at = (i, to) => ({ to, x: i.x, z: i.z, y: i.y });
  return [...(place?.exits || []).filter(e => e.to && cond(e.if)), ...on.filter(i => GO[i.action] || i.action === 'oldLight').map(i => at(i, GO[i.action] || i.to[0])), ...on.filter(i => i.action === 'longExposure').flatMap(i => STOPS.filter(a => a === want || cond('flag:visited_' + a)).map(a => at(i, a)))];
};
const LIFTS = { concourse: { foot: { x: 2, z: 19.5, y: 0 }, top: { x: 5.5, z: 22, y: 5 } } };

// The step for now, as { x, z, name } in the area you are standing in (a door, if it is somewhere else), or null.
export function heading(area, places, cond, me, props) {
  const s = GUIDE.find(g => cond(g.if)); if (!s) return null; if (s.board) return s; if (s.in === area) return byRamp(s, me, props, area);
  const from = new Map([[area, null]]), queue = [area];
  while (queue.length) {
    const a = queue.shift();
    for (const e of ways(places[a], cond, s.in)) if (!from.has(e.to)) {
      from.set(e.to, from.get(a) || e); if (e.to === s.in) { const d = from.get(e.to); return byRamp({ x: d.x, z: d.z, y: d.y, name: s.name }, me, props, area); } queue.push(e.to);
    }
  }
  return null;
}
