// Small modelling kit used by the characters and the scenery: lofted bodies, thick cloth sheets,
// and a "bag" that collects pieces by material class and bakes them into one mesh per class, with
// per-vertex colour, so a detailed model still costs only a few draw calls.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

function finish(pos, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// A closed tube through elliptical rings [y, halfWidth, halfDepth, centreX, centreZ], smoothed between them.
// warp(p, u, v) may move each vertex (folds, creases). u runs front -> right -> back, v along the rings.
export function loft(rings, { nu = 18, nv = 12, warp = null, caps = true, uv = [2, 2], power = 2 } = {}) {
  const pos = [], uvs = [], idx = []; const n = rings.length - 1; const up = rings[n][0] > rings[0][0];
  const at = (v, k) => { const f = v * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; const r = j => rings[Math.max(0, Math.min(n, j))][k] ?? 0; return cr(r(i - 1), r(i), r(i + 1), r(i + 2), t); };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = j / nv, u = i / nu, a = u * Math.PI * 2; let s = Math.sin(a), c = Math.cos(a);
    if (power !== 2) { const e = 2 / power; s = Math.sign(s) * Math.abs(s) ** e; c = Math.sign(c) * Math.abs(c) ** e; }
    const p = V(at(v, 3) + at(v, 1) * s, at(v, 0), at(v, 4) + at(v, 2) * c);
    if (warp) warp(p, i === nu ? 0 : u, v);
    pos.push(p.x, p.y, p.z); uvs.push(u * uv[0], v * uv[1]);
  }
  const W = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, d = a + W, c = d + 1; up ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); }
  if (caps) for (const j of [0, nv]) {
    const k = pos.length / 3; let x = 0, y = 0, z = 0; for (let i = 0; i < nu; i++) { const o = (j * W + i) * 3; x += pos[o]; y += pos[o + 1]; z += pos[o + 2]; } pos.push(x / nu, y / nu, z / nu); uvs.push(0.5, 0.5);
    for (let i = 0; i < nu; i++) { const a = j * W + i; ((j === 0) === up) ? idx.push(k, a + 1, a) : idx.push(k, a, a + 1); }
  }
  const g = finish(pos, uvs, idx);
  const nr = g.attributes.normal; // weld the seam so it doesn't show as a crease
  for (let j = 0; j <= nv; j++) { const a = j * W, b = a + nu; const m = V(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize(); nr.setXYZ(a, m.x, m.y, m.z); nr.setXYZ(b, m.x, m.y, m.z); }
  return g;
}

// A sheet with thickness from fn(u, v) -> Vector3. The visible side is (d/du x d/dv).
export function sheet(fn, nu = 8, nv = 8, th = 0.012, uv = [1, 1]) {
  const P = [], pos = [], uvs = [], idx = []; const W = nu + 1, N = W * (nv + 1);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(fn(i / nu, j / nv));
  const at = (i, j) => P[Math.max(0, Math.min(nv, j)) * W + Math.max(0, Math.min(nu, i))];
  const nrm = P.map((_, k) => { const i = k % W, j = (k / W) | 0; const n = at(i + 1, j).clone().sub(at(i - 1, j)).cross(at(i, j + 1).clone().sub(at(i, j - 1))); return n.lengthSq() > 1e-14 ? n.normalize() : V(0, 0, 1); });
  for (let s = 0; s < 2; s++) P.forEach((p, k) => { const q = s ? p.clone().addScaledVector(nrm[k], -th) : p; pos.push(q.x, q.y, q.z); uvs.push((k % W) / nu * uv[0], ((k / W) | 0) / nv * uv[1]); });
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, d = a + W, c = d + 1; idx.push(a, b, c, a, c, d, a + N, c + N, b + N, a + N, d + N, c + N); }
  const edge = (a, b) => idx.push(a, a + N, b + N, a, b + N, b);
  for (let i = 0; i < nu; i++) { edge(i, i + 1); edge(nv * W + i + 1, nv * W + i); }
  for (let j = 0; j < nv; j++) { edge((j + 1) * W, j * W); edge(j * W + nu, (j + 1) * W + nu); }
  return finish(pos, uvs, idx);
}

const EUL = new THREE.Euler(), QT = new THREE.Quaternion();
export const xf = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), QT.setFromEuler(EUL.set(rx, ry, rz)).clone(), V(sx, sy, sz));

// A flat toothed wheel with spokes and a hub, in the XY plane, centred on the origin.
const gearCache = new Map();
export function gearGeo(R = 1, teeth = 24, depth = 0.16, spokes = 6) {
  const key = [R, teeth, depth, spokes].join(); if (gearCache.has(key)) return gearCache.get(key).clone();
  const sh = new THREE.Shape(); const n = teeth * 4; const ro = R, ri = R * (1 - Math.min(0.14, 2.6 / teeth));
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = (i % 4 === 1 || i % 4 === 2) ? ro : ri; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const rin = R * 0.7, hub = R * 0.24;
  for (let k = 0; k < spokes; k++) { // windows between the spokes
    const a0 = (k + 0.13) / spokes * Math.PI * 2, a1 = (k + 0.87) / spokes * Math.PI * 2, b0 = (k + 0.3) / spokes * Math.PI * 2, b1 = (k + 0.7) / spokes * Math.PI * 2;
    const h = new THREE.Path(); const S = 6; for (let i = 0; i <= S; i++) { const a = a0 + (a1 - a0) * i / S; i ? h.lineTo(Math.cos(a) * rin, Math.sin(a) * rin) : h.moveTo(Math.cos(a) * rin, Math.sin(a) * rin); }
    for (let i = 0; i <= S; i++) { const a = b1 + (b0 - b1) * i / S; h.lineTo(Math.cos(a) * hub, Math.sin(a) * hub); } h.closePath(); sh.holes.push(h);
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: depth * R, bevelEnabled: true, bevelSize: R * 0.012, bevelThickness: R * 0.012, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -depth * R / 2);
  const rim = new THREE.TorusGeometry(R * 0.76, R * 0.035, 5, 40), hb = new THREE.CylinderGeometry(R * 0.13, R * 0.15, depth * R * 2, 14); hb.rotateX(Math.PI / 2);
  const out = mergeGeometries([g, rim, hb].map(strip)); gearCache.set(key, out); return out.clone();
}
export function strip(g) { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(k)) h.deleteAttribute(k); h.morphAttributes = {}; return h; }

// Collects geometry by material class; bake() returns one merged geometry for each class.
const C0 = new THREE.Color();
export class Bag {
  constructor() { this.p = new Map(); }
  add(cls, geo, color = 0xffffff, m = null, shade = null) {
    const g = strip(geo === undefined ? null : geo.clone()); if (m) g.applyMatrix4(m);
    const n = g.attributes.position.count, c = new Float32Array(n * 3); C0.set(color); const P = g.attributes.position;
    for (let i = 0; i < n; i++) { const k = shade ? shade(P.getX(i), P.getY(i), P.getZ(i)) : 1; if (k.length) { c[i * 3] = C0.r * k[0]; c[i * 3 + 1] = C0.g * k[1]; c[i * 3 + 2] = C0.b * k[2]; } else { c[i * 3] = C0.r * k; c[i * 3 + 1] = C0.g * k; c[i * 3 + 2] = C0.b * k; } }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    if (!this.p.has(cls)) this.p.set(cls, []); this.p.get(cls).push(g); return this;
  }
  bake(scale = 1) { const out = new Map(); for (const [k, l] of this.p) { const g = mergeGeometries(l); if (scale !== 1) g.scale(scale, scale, scale); g.computeBoundingSphere(); out.set(k, g); for (const x of l) x.dispose(); } this.p.clear(); return out; }
}
