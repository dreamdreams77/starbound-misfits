// Tap to walk: from a tap on the screen to a spot on the floor, and a way of getting there that a person would take.
const STEP = 0.5;

// Where on the floor a line from the camera lands. Things closer than `near` are what the camera is already looking past.
export function pickGround(w, o, d, near, y0) {
  const wall = w.rayDist({ x: o.x + d.x * near, y: o.y + d.y * near, z: o.z + d.z * near }, d, 60) + near;
  const land = (t, y) => { const x = o.x + d.x * t, z = o.z + d.z * t; return { x, z, y: Math.max(y0 - 4, w.groundAt(x, z, y, 0.7)) }; };
  for (let t = 0.5; t < Math.min(60, wall); t += 0.15) { const y = o.y + d.y * t, g = w.groundAt(o.x + d.x * t, o.z + d.z * t, y + 0.2, 0); if (g !== -Infinity && y <= g + 0.05) return land(t, g); }
  if (wall < 60) return land(wall - 0.6, y0); // a wall: up to the foot of it
  const h = Math.hypot(d.x, d.z) || 1; return { x: o.x + d.x / h * (near + 14), z: o.z + d.z / h * (near + 14), y: y0 }; // the sky: well, that way
}

// The same world, asked one small patch at a time, so a long route doesn't check every wall in the building at every step.
function patches(w) {
  const P = 4, M = 1.2, map = new Map();
  return (x, z) => {
    const px = Math.floor(x / P), pz = Math.floor(z / P), k = px * 1000 + pz; let c = map.get(k); if (c) return c;
    const x0 = px * P - M, x1 = px * P + P + M, z0 = pz * P - M, z1 = pz * P + P + M, box = b => b.maxX > x0 && b.minX < x1 && b.maxZ > z0 && b.minZ < z1;
    c = Object.create(w); c.walls = w.walls.filter(box); c.floors = w.floors.filter(box); c.circles = w.circles.filter(o => o.x + o.r > x0 && o.x - o.r < x1 && o.z + o.r > z0 && o.z - o.r < z1); map.set(k, c); return c;
  };
}

// Still inside something after being pushed out of everything: the gap between a desk and its chair, pushing back equally from both sides.
export function wedged(w, x, z, y, r = 0.36) {
  const lo = y + 0.25, hi = y + 1.6;
  return w.circles.some(c => hi >= c.y0 && lo <= c.y1 && Math.hypot(x - c.x, z - c.z) < r + c.r) ||
    w.walls.some(b => hi >= b.y0 && lo <= b.y1 && Math.hypot(x - Math.max(b.minX, Math.min(x, b.maxX)), z - Math.max(b.minZ, Math.min(z, b.maxZ))) < r);
}

// `avoid(x, z)` is an extra cost for a spot (people), or Infinity for somewhere not to wander into by accident (doors).
export function findPath(w, from, to, avoid = () => 0, keen = false) { // keen: there is somebody there, so look everywhere before settling for close by
  const patch = patches(w), resolve = (x, z, r, y) => patch(x, z).resolve(x, z, r, y), floor = (x, z, y) => patch(x, z).groundAt(x, z, y, 0.7);
  const key = (x, z, y) => ((x + 512) * 1024 + z + 512) * 64 + Math.round(y) + 32, best = new Map(), heap = [];
  const put = n => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
  const pull = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
  const h = (x, z, y) => Math.hypot(x - to.x, z - to.z) + Math.abs(y - to.y) * 1.2;
  const spots = new Map(), spot = (ix, iz, y0) => { // floor to stand on here, and how tight a squeeze it is
    const k = key(ix, iz, y0); if (spots.has(k)) return spots.get(k); const x = ix * STEP, z = iz * STEP, y = floor(x, z, y0); let s = null;
    if (y !== -Infinity && y > y0 - 1.2) { const r = resolve(x, z, 0.35, y), off = Math.hypot(r.x - x, r.z - z), a = avoid(x, z); if (off < 0.28 && a < 1e6) { const b = resolve(r.x, r.z, 0.42, y), b2 = resolve(b.x, b.z, 0.42, y), q = resolve(x, z, 0.6, y); if (Math.hypot(b2.x - b.x, b2.z - b.z) < 0.04 && !wedged(patch(b.x, b.z), b.x, b.z, y)) /* a gap nobody fits in pushes you from both sides */ s = { x: r.x, z: r.z, y, cost: a + (Math.hypot(q.x - x, q.z - z) > 0.02 ? 0.35 : 0) }; } }
    spots.set(k, s); return s;
  };
  const first = { ix: Math.round(from.x / STEP), iz: Math.round(from.z / STEP), x: from.x, z: from.z, y: from.y, g: 0, prev: null }; first.f = h(first.x, first.z, first.y);
  best.set(key(first.ix, first.iz, first.y), 0); put(first); let near = first, nearH = first.f, n = 0, since = 0;
  while (heap.length && n++ < 24000 && (keen || n - since < 5000)) {
    const c = pull(); if (c.g > (best.get(key(c.ix, c.iz, c.y)) ?? 1e9) + 1e-6) continue;
    const ch = h(c.x, c.z, c.y); const score = keen || ch < 0.5 ? ch : ch + c.g * 0.12; if (score < nearH - 0.01) { near = c; nearH = score; since = n; } if (ch < 0.5) break;
    const open = []; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      if (dx && dz && !(open[(dx + 1) * 3 + 1] && open[4 + dz])) continue;
      const s = spot(c.ix + dx, c.iz + dz, c.y); if (!s) continue; open[(dx + 1) * 3 + dz + 1] = true;
      const g = c.g + STEP * (dx && dz ? 1.414 : 1) + s.cost, k = key(c.ix + dx, c.iz + dz, s.y); if (g >= (best.get(k) ?? 1e9)) continue;
      best.set(k, g); put({ ix: c.ix + dx, iz: c.iz + dz, x: s.x, z: s.z, y: s.y, g, f: g + h(s.x, s.z, s.y) * 1.15, prev: c });
    }
  }
  const raw = []; for (let c = near; c; c = c.prev) raw.unshift(c);
  const clear = (a, b) => { // could you just walk straight there?
    const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.25); let y = a.y;
    for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n, g = floor(x, z, y); if (g === -Infinity || Math.abs(g - y) > 0.7 || avoid(x, z) > 0) return false; const r = resolve(x, z, 0.44, g); if (Math.hypot(r.x - x, r.z - z) > 0.01 || wedged(patch(x, z), x, z, g)) return false; y = g; }
    return Math.abs(y - b.y) < 0.5;
  };
  const path = []; let i = 0; while (i < raw.length - 1) { let j = i + 1; for (let hop = 8; hop >= 1; hop >>= 1) while (j + hop < raw.length && j - i < 60 && clear(raw[i], raw[j + hop])) j += hop; path.push({ x: raw[j].x, y: raw[j].y, z: raw[j].z }); i = j; }
  if (path.length && nearH < 0.75 && avoid(to.x, to.z) === 0) { const r = resolve(to.x, to.z, 0.42, to.y), l = path[path.length - 1]; if (Math.hypot(r.x - to.x, r.z - to.z) < 0.3 && Math.abs(floor(r.x, r.z, l.y) - l.y) < 0.5) { l.x = r.x; l.z = r.z; } }
  return { path };
}
