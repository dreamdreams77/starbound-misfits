// The Coalsack Wood: tall trees with mossy roots, spruces, ferns, a leaf-strewn trail and the dark wood beyond.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, inZone } from './world.js';
import { BRASS, CYAN } from './scenery.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const OAK = 0, FIR = 1, FERN = 2, BUSH = 3; // cells of the foliage sheet
const BARK = [1.15, 0.9, 0.7], GREY = [0.62, 0.56, 0.5], MOSS = [0.5, 0.72, 0.28];
const rng = (x, z) => { let s = Math.abs(Math.round(x * 131 + z * 977)) % 2147483646 + 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Leaves are flat cards cut from one painted sheet. Every card is lit from above, as a canopy is.
class Cards {
  constructor() { this.n = new Map(); }
  strip(cell, col, pts, wide) { // a ribbon through pts, wide[i] either side
    if (!this.n.has(col)) this.n.set(col, { p: [], u: [], n: [] }); const o = this.n.get(col), u0 = (cell % 2) / 2, v0 = cell < 2 ? 0.5 : 0, L = pts.length - 1;
    for (let i = 0; i < L; i++) { const [a, b, s, t] = [pts[i], pts[i + 1], wide[i], wide[i + 1]], q = [[a.clone().sub(s), i / L, 0], [b.clone().sub(t), (i + 1) / L, 0], [b.clone().add(t), (i + 1) / L, 1], [a.clone().add(s), i / L, 1]]; for (const k of [0, 1, 2, 0, 2, 3]) { const [v, x, y] = q[k]; o.p.push(v.x, v.y, v.z); o.u.push(u0 + (0.008 + x * 0.984) / 2, v0 + (0.008 + y * 0.984) / 2); o.n.push(0.15, 0.95, 0.25); } }
  }
  card(cell, col, at, along, across) { this.strip(cell, col, [at.clone().sub(along), at.clone().add(along)], [across, across]); }
  into(q) { for (const [col, o] of this.n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); g.setIndex([...Array(o.p.length / 3).keys()]); q.geo('foliage', g, col); } }
}
const tint = (col, k) => new THREE.Color(col).multiplyScalar(k).getHex();

// A fluted trunk that spreads into roots. Moss climbs it from the ground.
function trunk(q, R, r, h, top, bark, moss = 1) {
  const seg = E.quality === 'high' ? 20 : E.lowfx ? 9 : 13, ys = [-0.1, 0.12, 0.35, 0.7, 1.2, 2, 3.2, 5, h * 0.62, h], lobes = 4 + (R() * 3 | 0), ph = R() * 6, bend = (R() - .5) * 0.5, g = new THREE.CylinderGeometry(1, 1, 1, seg, ys.length - 1, true), P = g.attributes.position, at = y => bend * (y / h) * (y / h) * 2;
  for (let i = 0; i < P.count; i++) { const row = ys.length - 1 - Math.floor(i / (seg + 1)), y = ys[row], a = (i % (seg + 1)) / seg * TAU, fl = Math.exp(-Math.max(0, y) * 1.5), lobe = Math.pow(0.5 + 0.5 * Math.cos(a * lobes + ph), 2), rr = (r + (top - r) * Math.pow(Math.max(0, y) / h, 0.8)) * (1 + 0.05 * Math.sin(a * 9 + ph) + fl * (0.28 + 0.95 * lobe)); P.setXYZ(i, Math.sin(a) * rr + at(y), y, Math.cos(a) * rr); }
  g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j < ys.length; j++) { const a = j * (seg + 1), b = a + seg; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  const shade = (x, y, z) => { const m = moss * (1 - smooth(0.15, 1.9 + Math.sin(x * 7 + z * 5) * 0.7, y)); return bark.map((c, i) => c + (MOSS[i] - c) * m); }; q.b.add('bark', g, 0xffffff, q.m, shade);
  for (let i = 0; i < lobes; i++) { const a = (i * TAU - ph) / lobes, d = r * (2.2 + R() * 1.5), n = E.lowfx ? 4 : 6, k = (R() - .5) * 0.9; const c = new THREE.CatmullRomCurve3([V(Math.sin(a) * r * 0.9, 0.42, Math.cos(a) * r * 0.9), V(Math.sin(a) * r * 1.7, 0.16, Math.cos(a) * r * 1.7), V(Math.sin(a + k * 0.5) * d * 0.85, 0.05, Math.cos(a + k * 0.5) * d * 0.85), V(Math.sin(a + k) * d * 1.2, -0.12, Math.cos(a + k) * d * 1.2)]); const T = new THREE.TubeGeometry(c, n, 1, 6), Q = T.attributes.position; for (let j = 0; j < Q.count; j++) { const t = Math.floor(j / 7) / n, o = c.getPointAt(t), w = r * (0.3 - 0.22 * t); Q.setXYZ(j, o.x + (Q.getX(j) - o.x) * w, o.y + (Q.getY(j) - o.y) * w, o.z + (Q.getZ(j) - o.z) * w); } q.b.add('bark', T, 0xffffff, q.m, shade); }
  return at;
}
function limb(q, a, b, r0, r1, sag, bark) { const c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.55).add(V(0, sag, 0)), b), T = new THREE.TubeGeometry(c, 4, 1, E.lowfx ? 4 : 6), P = T.attributes.position, k = E.lowfx ? 5 : 7; for (let i = 0; i < P.count; i++) { const t = Math.floor(i / k) / 4, o = c.getPointAt(t), r = r0 + (r1 - r0) * t; P.setXYZ(i, o.x + (P.getX(i) - o.x) * r, o.y + (P.getY(i) - o.y) * r, o.z + (P.getZ(i) - o.z) * r); } q.b.add('bark', T, new THREE.Color(...bark), q.m); }
function fern(c, R, x, z, s, col) { const n = E.lowfx ? 5 : 8; for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * 0.5, l = s * (0.8 + R() * 0.45), dx = Math.sin(a), dz = Math.cos(a), w = V(dz, 0, -dx).multiplyScalar(l * 0.27); c.strip(FERN, tint(col, 0.8 + R() * 0.5), [V(x, 0.02, z), V(x + dx * l * 0.36, l * 0.5, z + dz * l * 0.36), V(x + dx * l * 0.75, l * 0.56, z + dz * l * 0.75), V(x + dx * l * 1.08, l * 0.3, z + dz * l * 1.08)], [w, w, w, w]); } }
function bush(c, R, x, z, s, col) { for (let i = 0; i < 3; i++) { const a = i * PI / 3 + R(), k = s * (0.8 + R() * 0.4); c.strip(BUSH, tint(col, 0.8 + R() * 0.5), [V(x - Math.cos(a) * k, k * 0.62, z - Math.sin(a) * k), V(x + Math.cos(a) * k, k * 0.62, z + Math.sin(a) * k)], [V(0, k * 0.68, 0), V(0, k * 0.68, 0)]); } }
// Starlight in the cracks of the bark.
function veins(q, R, r, h, col, n, k = 1) { for (let i = 0; i < n; i++) { let a = R() * TAU; const y0 = 0.5 + R() * 1.2, y1 = Math.min(h * 0.7, y0 + 1.6 + R() * 3.4), pts = []; for (let j = 0; j <= 6; j++) { const y = y0 + (y1 - y0) * j / 6, rr = r * (1.03 + Math.exp(-y * 1.5) * 0.9); pts.push(V(Math.sin(a) * rr, y, Math.cos(a) * rr)); a += (R() - .5) * 0.34; } q.geo('vein', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.016 * k, 4), col); } }

Object.assign(PROPS, {
  woodtree(w, p) { // kind: 'oak' (default) or 'fir'
    const R = rng(p.x * 3, p.z * 7), s = p.s || 1, h = p.h || 13, r = (p.r || 0.55) * s, col = p.leaf ?? 0x6f8f4c, fir = p.kind === 'fir', bark = p.dead ? GREY : BARK.map(c => c * (0.75 + R() * 0.35)), hi = E.quality === 'high';
    w.kit.prop({ ...p, rot: p.rot ?? (p.plaque === 2 ? 0 : R() * 6) }, inZone, q => {
      const at = trunk(q, R, r, h, r * 0.4, bark), c = new Cards();
      if (fir) { const y0 = p.low ?? 3.2, n = E.lowfx ? 16 : hi ? 40 : 28; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = y0 + (h * 1.12 - y0) * t, l = (2.9 * (1 - t) + 0.45) * s, a = i * 2.4 + R() * 0.6, d = V(Math.sin(a), 0, Math.cos(a)), o = V(at(Math.min(y, h)), y, 0), side = V(d.z, 0, -d.x).multiplyScalar(l * 0.42); c.strip(FIR, tint(col, 0.9 + R() * 0.7), [o, o.clone().addScaledVector(d, l * 0.5).add(V(0, 0.05, 0)), o.clone().addScaledVector(d, l).add(V(0, -l * 0.3, 0))], [side, side, side]); if (hi && i % 3 === 0 && t < 0.7) limb(q, o, o.clone().addScaledVector(d, l * 0.75).add(V(0, -l * 0.1, 0)), 0.05 * s, 0.015, 0.1, bark); } }
      else { const n = p.dead ? 6 : 7; for (let i = 0; i < n; i++) { const y = h * (0.34 + 0.56 * i / n) + R() * 0.7, a = i * 2.4 + R(), l = (3.3 - 1.4 * i / n + R() * 1.1) * s, d = V(Math.sin(a), 0, Math.cos(a)), o = V(at(y), y, 0), e = o.clone().addScaledVector(d, l).add(V(0, 1.1 + R() * 1.4, 0)); limb(q, o, e, r * (0.34 - 0.2 * i / n), 0.035, -0.5, bark); const f = e.clone().lerp(o, 0.4), e2 = f.clone().add(V((R() - .5) * 2.6, 0.8 + R(), (R() - .5) * 2.6)); limb(q, f, e2, r * 0.12, 0.02, 0.1, bark);
        if (!p.dead) for (const [m, k] of [[e, 1], [e2, 0.85], [e.clone().lerp(o, 0.25), 0.8]]) for (let j = 0; j < (E.lowfx ? 1 : hi ? 3 : 2); j++) { const b = R() * TAU, z = (1.25 + R() * 0.6) * k * s, tl = (R() - .5) * 0.9; c.card(OAK, tint(col, 0.8 + R() * 0.7), m.clone().add(V((R() - .5) * 1.4, (R() - .2) * 1.0, (R() - .5) * 1.4)), V(Math.cos(b) * z, tl * z * 0.5, Math.sin(b) * z), j % 2 ? V(-Math.sin(b) * z * 0.9, z * 0.45, Math.cos(b) * z * 0.9) : V(-Math.sin(b) * z * 0.35, z * 0.92, Math.cos(b) * z * 0.35)); } } }
      if (!p.dead && p.vein !== 0) veins(q, R, r, h, p.vein ?? CYAN, p.plaque === 2 ? (hi ? 6 : 4) : 1 + (R() * 2 | 0), p.plaque === 2 ? 1.25 : 0.8);
      if (p.plaque) { const z = r * 1.2 + 0.08; q.box('leaf', 0xc89a4c, 0, 1.45, z, 0.5, 0.32, 0.05); for (const x of [-0.2, 0.2]) q.ball('leaf', 0x5a4424, x, 1.56, z + 0.03, 0.018); }
      if (p.halo) for (const a of [0, PI / 2]) q.halo(p.halo, 0, h * 0.5, 0, h * 0.8, 0.22, { ry: a }); c.into(q);
    });
    if (p.solid !== false) w.circle(p.x, p.z, Math.max(p.plaque === 2 ? 0.8 : 0.5, r * 1.45), -1, 8);
  },
  stump(w, p) { // cut off clean, with its rings showing and its plaque still on
    const R = rng(p.x * 5, p.z * 3), r = p.r || 0.6, h = p.h || 0.75; w.kit.prop({ ...p, rot: p.rot ?? 0 }, inZone, q => {
      const g = new THREE.CylinderGeometry(r, r * 1.35, h, 14, 2, true); q.b.add('bark', g.translate(0, h / 2, 0), 0xffffff, q.m, (x, y) => BARK.map((c, i) => c * 0.9 + (MOSS[i] - c) * (1 - smooth(0, 0.6, y)) * 0.8)); q.cyl('flat', 0xb08a5c, 0, h, 0, r, 0.03, { seg: 14 }); for (const k of [0.82, 0.6, 0.4, 0.2]) q.ring('flat', 0x6a4a2c, 0, h + 0.018, 0, r * k, 0.012, { rx: PI / 2, seg: 18, ts: 3 });
      if (p.warm) { q.ring('plasma', CYAN, 0, h + 0.03, 0, r * 0.5, 0.02, { rx: PI / 2, seg: 20, ts: 4 }); q.halo(CYAN, 0, h + 0.1, 0, 2.4, 0.4, { rx: -PI / 2 }); } for (let i = 0; i < 5; i++) { const a = i * 1.26 + R(); q.rod('bark', 0xb08a6a, V(Math.sin(a) * r, 0.16, Math.cos(a) * r), V(Math.sin(a) * r * 2.1, -0.06, Math.cos(a) * r * 2.1), 0.1, 6); }
      if (p.plaque) q.box('brass', BRASS, 0, h * 0.55, r * 1.2 + 0.05, 0.4, 0.26, 0.05, 0, -0.2); if (!E.lowfx) for (let i = 0; i < 8; i++) q.geo('flat', new THREE.TetrahedronGeometry(0.09), 0xb89468, (R() - .5) * 3, 0.03, (R() - .5) * 3, R() * 3, R() * 3, 0);
    }); w.circle(p.x, p.z, r * 1.2, -1, h);
  },
  woodland(w, p) { // the planted wood: p.n trees kept off p.keep and the trails, then ferns and bushes between
    let sd = p.seed || 4242; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; const near = (x, z, pad) => p.keep.some(k => Math.hypot(x - k[0], z - k[1]) < (k[2] || 3.2) - 1.2 + pad) || p.trails.some(t => trailGap(t, x, z) < 1.7 + pad), put = [];
    for (let i = 0, tries = 0; i < p.n && tries < 1500; tries++) { const x = p.x + (R() - .5) * p.w, z = p.z + (R() - .5) * p.d, big = R() < 0.35, r = big ? 0.6 + R() * 0.25 : 0.32 + R() * 0.16; if (near(x, z, r * 1.6 + 0.4) || put.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.3)) continue; put.push([x, z]); i++; const fir = !big && R() < 0.62; PROPS.woodtree(w, { x, z, r, h: 12 + R() * 6, kind: fir ? 'fir' : 'oak', leaf: fir ? 0x567f46 : [0x6f9450, 0x5c8a58, 0x82985a][R() * 3 | 0], dead: R() < 0.08, plaque: 1 }); }
    const n = E.lowfx ? 60 : E.quality === 'high' ? 230 : 130, cells = new Map(); for (let i = 0; i < n; i++) { let x, z; if (i % 2 && put.length) { const t = put[R() * put.length | 0], a = R() * TAU, d = 1.1 + R() * 1.3; x = t[0] + Math.cos(a) * d; z = t[1] + Math.sin(a) * d; } else { x = p.x + (R() - .5) * p.w; z = p.z + (R() - .5) * p.d; } if (p.keep.some(k => Math.hypot(x - k[0], z - k[1]) < Math.min(2, k[2] || 2)) || p.trails.some(t => trailGap(t, x, z) < 1.5)) continue; const k = Math.floor(x / 26) + ',' + Math.floor(z / 26); if (!cells.has(k)) cells.set(k, [x, z, new Cards()]); const [ox, oz, c] = cells.get(k); R() < 0.62 ? fern(c, R, x - ox, z - oz, 0.75 + R() * 0.4, 0x6a9a4a) : bush(c, R, x - ox, z - oz, 0.36 + R() * 0.2, 0x5a8650); }
    for (const [x, z, c] of cells.values()) c.into(w.kit.pen(x, 0, z));
  },
  treeline(w, p) { // the wood you can't walk into, all round the edge
    const R = rng(31, 17), n = E.lowfx ? 60 : 120, X = p.w / 2, Z = p.d / 2; for (let i = 0; i < n; i++) { const t = (i + R() * 0.6) / n * (4 * (X + Z)), d = 1.6 + (i % 3) * 3.4 + R() * 1.6; let x, z; if (t < 2 * X) { x = t - X; z = -Z - d; } else if (t < 2 * X + 2 * Z) { x = X + d; z = t - 2 * X - Z; } else if (t < 4 * X + 2 * Z) { x = 3 * X + 2 * Z - t; z = Z + d; } else { x = -X - d; z = 4 * X + 3 * Z - t; } if (p.gap && x > p.gap[0] && x < p.gap[1] && z > p.gap[2] && z < p.gap[3]) continue;
      const q = w.kit.pen(x, 0, z, R() * 6), r = 0.3 + R() * 0.4, h = 15 + R() * 5; q.cyl('bark', new THREE.Color(0.62, 0.5, 0.42), 0, h / 2, 0, r, h, { seg: 8, top: 0.5 }); const c = new Cards(), col = i % 2 ? 0x567f46 : 0x648a52; for (let k = 0; k < (E.lowfx ? 4 : 7); k++) { const a = R() * TAU, z2 = 2 + R() * 1.4, y = 3.5 + k * 1.9; c.card(OAK, tint(col, 0.75 + R() * 0.6), V((R() - .5) * 2, y, (R() - .5) * 2), V(Math.cos(a) * z2, 0, Math.sin(a) * z2), V(0, z2 * 0.85, 0)); } bush(c, R, (R() - .5) * 2, (R() - .5) * 2, 1.3 + R() * 0.7, 0x4a7450); c.into(q); }
  },
  trail(w, p) { // a worn dirt path with leaves on it, soft at the edges
    const pts = p.pts, crv = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), L = crv.getLength(), n = Math.ceil(L / 0.8), pos = [], uv = [], nor = [], idx = [], W = p.w || 1.9; for (let i = 0; i <= n; i++) { const c = crv.getPointAt(i / n), t = crv.getTangentAt(i / n), k = W * (1 + 0.12 * Math.sin(i * 0.9)); for (const s of [-1, 1]) { pos.push(c.x + t.z * s * k, 0.018, c.z - t.x * s * k); uv.push((s + 1) / 2, i / n * L / 5); nor.push(0, 1, 0); } if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: dirt(), roughness: 1, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.renderOrder = 1; w.add(m);
    const R = rng(pts[0][0], pts[0][1]), cols = [0x9a5a2c, 0xb07a34, 0x7a4426, 0xa06a3a]; if (!E.lowfx) for (let i = 0; i < L * 3; i++) { const c = crv.getPointAt(R()), q = w.kit.pen(c.x + (R() - .5) * 5, 0.03, c.z + (R() - .5) * 5, R() * 6); q.geo('flat', leafShape, cols[R() * 4 | 0], 0, R() * 0.03, 0, -PI / 2 + (R() - .5) * 0.5, 0, 0, 0.09 + R() * 0.07); if (i % 14 === 0) q.geo('stone', new THREE.DodecahedronGeometry(1, 0), 0x9a968a, 1.3, 0.02, 0, R(), R(), 0, 0.12 + R() * 0.16, 0.1, 0.12 + R() * 0.12); }
  },
});
const leafShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -1); s.quadraticCurveTo(0.9, -0.5, 0.55, 0.1); s.lineTo(0.75, 0.45); s.lineTo(0.3, 0.5); s.lineTo(0, 1.1); s.lineTo(-0.3, 0.5); s.lineTo(-0.75, 0.45); s.lineTo(-0.55, 0.1); s.quadraticCurveTo(-0.9, -0.5, 0, -1); return new THREE.ShapeGeometry(s, 2); })();
function trailGap(pts, x, z) { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(a + (c - a) * t - x, b + (e - b) * t - z)); } return d; }
let dirtTex = null;
function dirt() { if (dirtTex) return dirtTex; const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = rng(5, 9); g.fillStyle = '#6a5038'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const y = R() * N, x = R() * N, l = 12 + R() * 70; g.fillStyle = `rgba(${R() < 0.5 ? '40,28,18' : '150,118,84'},${0.05 + R() * 0.1})`; for (const o of [-N, 0, N]) { g.beginPath(); g.ellipse(x, y + o, l, 2 + R() * 7, (R() - .5) * 0.3, 0, TAU); g.fill(); } } for (let i = 0; i < 260; i++) { g.fillStyle = ['#8a7a64', '#3c2c1e', '#a08c70'][R() * 3 | 0]; g.beginPath(); g.ellipse(R() * N, 6 + R() * (N - 12), 1.5 + R() * 3, 1 + R() * 2, 0, 0, TAU); g.fill(); }
  const d = g.getImageData(0, 0, N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = Math.min(x, N - x) / N * 2, w = 0.3 + 0.1 * Math.sin(y / N * TAU * 3 + (x < N / 2 ? 0 : 2)) + 0.07 * Math.sin(y / N * TAU * 11 + x * 0.02); d.data[(y * N + x) * 4 + 3] = 255 * smooth(w - 0.22, w + 0.16, e + (R() - .5) * 0.12); } g.putImageData(d, 0, 0);
  dirtTex = new THREE.CanvasTexture(c); dirtTex.wrapT = THREE.RepeatWrapping; dirtTex.colorSpace = THREE.SRGBColorSpace; dirtTex.anisotropy = 4; return dirtTex; }
