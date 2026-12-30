// Where a newcomer should be heading in Chapters 1 and 2, in order: the first step that applies is the one shown.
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
  { if: 'flag:met_vela & !flag:lift_lit & !flag:engine_done', in: 'penumbra_market', x: 12, z: -13, y: -4, name: 'The bucket lift' },
  { if: 'flag:lift_lit & !flag:hosp_seen & !flag:engine_done', in: 'penumbra_hospice', x: 0, z: 18, name: 'The hospice' },
  { if: 'flag:hosp_seen & !flag:adhara_won & !flag:engine_done', in: 'penumbra_hospice', x: -1.8, z: 8.4, name: 'Mother Adhara' },
  { if: 'flag:adhara_won & !flag:engine_done', in: 'penumbra_hospice', x: 0, z: 5.4, name: 'The chapel' },
  { if: 'flag:engine_done & !flag:clear_seen & !flag:clearing_done', in: 'penumbra_market', x: -25, z: -17, y: 4, name: 'The Clearing House' },
  { if: 'flag:clearing_done & !flag:k_arrived', in: 'penumbra_market', x: -14, z: 23, name: 'The night freight' },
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

// Ways from one place to another that aren't doors, and the one lift.
const LINKS = { concourse: [{ to: 'concourse_winter', x: 0, z: 6, if: 'flag:algol_joined' }], concourse_winter: [{ to: 'concourse', x: 0, z: 6 }] };
const LIFTS = { concourse: { foot: { x: 2, z: 19.5, y: 0 }, top: { x: 5.5, z: 22, y: 5 } } };

// The step for now, as { x, z, name } in the area you are standing in (a door, if it is somewhere else), or null.
export function heading(area, places, cond, me, props) {
  const s = GUIDE.find(g => cond(g.if)); if (!s) return null; if (s.board) return s; if (s.in === area) return byRamp(s, me, props, area);
  const from = new Map([[area, null]]), queue = [area];
  while (queue.length) {
    const a = queue.shift();
    for (const e of [...(places[a]?.exits || []), ...(LINKS[a] || [])]) if (e.to && !from.has(e.to) && cond(e.if)) {
      from.set(e.to, from.get(a) || e); if (e.to === s.in) { const d = from.get(e.to); return byRamp({ x: d.x, z: d.z, y: d.y, name: s.name }, me, props, area); } queue.push(e.to);
    }
  }
  return null;
}
