// Where a newcomer should be heading in Chapter 1, in order: the first step that applies is the one shown.
// It stops short of the puzzles. Finding the roster is the player's job, and so is the office.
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
];

// The step for now, as { x, z, name } in the area you are standing in (a door, if it is somewhere else), or null.
export function heading(area, places, cond) {
  const s = GUIDE.find(g => cond(g.if)); if (!s) return null; if (s.in === area) return s;
  const from = new Map([[area, null]]), queue = [area];
  while (queue.length) {
    const a = queue.shift();
    for (const e of places[a]?.exits || []) if (e.to && !from.has(e.to) && cond(e.if)) {
      from.set(e.to, from.get(a) || e); if (e.to === s.in) return { x: from.get(e.to).x, z: from.get(e.to).z, y: from.get(e.to).y, name: s.name }; queue.push(e.to);
    }
  }
  return null;
}
