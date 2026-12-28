// Meridian College: a stone quadrangle with cloister arches, leaded windows, slate roofs and very tidy lawns.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { E } from './engine.js';
import { PROPS } from './world.js';
import { DARK, BRASS, WARM } from './scenery.js';
import { Cards, bush } from './props10.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const pale = (c, k) => new THREE.Color(c).multiplyScalar(k), STONE = pale(0xf0e4c8, 1.45), TRIM = pale(0xfff2d8, 1.6), SHADE = pale(0xc4b8a0, 1.25), SLATE = 0x8a98a4;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const seed = p => Math.abs(Math.round(p.x * 131 + p.z * 977)) + 7;
const turned = p => Math.abs(Math.sin(p.rot || 0)) > 0.5;
// A collider given in the prop's own space; props here only ever turn by quarter turns.
const solid = (w, p, x, z, a, b, y0, y1) => { const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), t = turned(p); w.wallAbs(p.x + x * c + z * s, p.z - x * s + z * c, t ? b : a, t ? a : b, y0, y1); };
const place = (w, p, x, y, z) => { const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0); return [p.x + x * c + z * s, y, p.z - x * s + z * c]; };

// ---------- pointed arches ----------
const point = (S, r, spring, top) => { S.lineTo(r, spring); S.quadraticCurveTo(r * 0.92, spring + (top - spring) * 0.62, 0, top); S.quadraticCurveTo(-r * 0.92, spring + (top - spring) * 0.62, -r, spring); };
const archway = (w, h, r, spring, top, d) => { const S = new THREE.Shape(); S.moveTo(-w / 2, 0); S.lineTo(-w / 2, h); S.lineTo(w / 2, h); S.lineTo(w / 2, 0); S.lineTo(r, 0); point(S, r, spring, top); S.lineTo(-r, 0); S.closePath(); return new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: false, curveSegments: E.lowfx ? 4 : 8 }); };
const hood = (r, spring, top, t, d, foot = spring) => { const S = new THREE.Shape(); S.moveTo(r + t, foot); point(S, r + t, spring, top + t * 1.3); S.lineTo(-r - t, foot); S.lineTo(-r, foot); S.lineTo(-r, spring); S.quadraticCurveTo(-r * 0.92, spring + (top - spring) * 0.62, 0, top); S.quadraticCurveTo(r * 0.92, spring + (top - spring) * 0.62, r, spring); S.lineTo(r, foot); S.closePath(); return new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: false, curveSegments: E.lowfx ? 4 : 8 }); };
const light = (r, spring, top) => { const S = new THREE.Shape(); S.moveTo(-r, 0); S.lineTo(r, 0); point(S, r, spring, top); S.closePath(); return new THREE.ShapeGeometry(S, 5); };

// ---------- leaded glass ----------
let leadMat; function leaded() {
  if (leadMat) return leadMat; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = rng(91);
  for (let i = -1; i < 9; i++) for (let j = 0; j < 9; j++) { const x = (i + (j % 2) / 2) * 32, y = j * 32, v = 150 + R() * 90 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(x, y - 32); g.lineTo(x + 16, y); g.lineTo(x, y + 32); g.lineTo(x - 16, y); g.closePath(); g.fill(); }
  g.strokeStyle = '#1c1e20'; g.lineWidth = 4; for (let i = -9; i < 18; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + s * 128, 256); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.62, 0.45); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; leadMat = new THREE.MeshBasicMaterial({ map: t, vertexColors: true }); leadMat.userData.shared = true; return leadMat;
}
const GLASS = [0.105, 0.135, 0.155], LIT = [1.5, 0.86, 0.36];
class Panes { // every pane on a building, baked into one mesh
  constructor() { this.g = []; }
  add(q, g, x, y, z, lit) { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, col = new Float32Array(n * 3), P = g.attributes.position, k = lit ? LIT : GLASS; for (let i = 0; i < n; i++) { const f = lit ? 1 : 0.8 + 0.35 * Math.max(0, Math.min(1, P.getY(i) / 3)); col.set(k.map(c => c * f), i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.applyMatrix4(q.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z))); this.g.push(g); }
  done(w) { if (!this.g.length) return; w.add(new THREE.Mesh(mergeGeometries(this.g), leaded())); }
}
// A window: n pointed lights in one frame, either square-headed under a label mould or under one great arch with tracery.
function gothic(q, G, x, y, z, w, h, n, { lit = 0, arch = false, sill = true } = {}) {
  const c = q.at(x, y, z), lw = w / n;
  if (!arch) { c.box('stone', SHADE, 0, h / 2, 0.02, w + 0.1, h + 0.1, 0.06); for (const s of [-1, 1]) c.box('stone', TRIM, s * (w / 2 + 0.09), h / 2, 0.08, 0.2, h + 0.3, 0.22); c.box('stone', TRIM, 0, h + 0.12, 0.1, w + 0.5, 0.22, 0.28); for (const s of [-1, 1]) c.box('stone', TRIM, s * (w / 2 + 0.24), h - 0.12, 0.11, 0.12, 0.42, 0.24); }
  else { c.geo('stone', hood(w / 2, h * 0.5, h, 0.24, 0.26, 0), TRIM, 0, 0, 0); if (!E.lowfx) c.geo('stone', hood(w / 2 + 0.24, h * 0.5, h + 0.3, 0.12, 0.38), SHADE, 0, 0, 0); G.add(c, light(w / 2, h * 0.5, h), 0, 0, 0.03, lit); }
  const H = arch ? h * 0.56 : h; for (let i = 0; i < n; i++) { const X = (i + 0.5 - n / 2) * lw, r = lw / 2 - 0.05; if (!arch) G.add(c, light(r, H * 0.72, H * 0.97), X, 0.02, 0.07, lit); c.geo('stone', hood(r, H * 0.72, H * 0.97, 0.07, 0.13, 0), TRIM, X, 0, 0.04); }
  if (arch) { c.ring('stone', TRIM, 0, h * 0.73, 0.09, w * 0.17, 0.055, { seg: 18, ts: 5 }); if (!E.lowfx) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; c.ring('stone', TRIM, Math.cos(a) * w * 0.075, h * 0.73 + Math.sin(a) * w * 0.075, 0.09, w * 0.07, 0.03, { seg: 10, ts: 4 }); } for (const s of [-1, 1]) c.ring('stone', TRIM, s * w * 0.25, h * 0.6, 0.09, w * 0.085, 0.04, { seg: 12, ts: 5 }); }
  if (sill) c.box('stone', TRIM, 0, -0.1, 0.14, w + 0.5, 0.18, 0.34); if (lit) c.halo(WARM, 0, h / 2, 0.4, w * 2.4, 0.3, { sy: h * 1.8 });
}
const finial = (q, x, y, z, k = 1) => { q.cyl('stone', TRIM, x, y + 0.3 * k, z, 0.1 * k, 0.6 * k, { seg: 8, top: 0.6 }); q.ball('stone', TRIM, x, y + 0.5 * k, z, 0.19 * k, 0.13 * k); q.cyl('stone', TRIM, x, y + 0.95 * k, z, 0.13 * k, 0.6 * k, { seg: 8, top: 0.05 }); };
function battlement(q, x0, x1, y, z, d = 0.5) { const n = Math.max(1, Math.round((x1 - x0) / 1.5)), s = (x1 - x0) / n; q.box('stone', STONE, (x0 + x1) / 2, y + 0.3, z, x1 - x0, 0.6, d); q.box('stone', TRIM, (x0 + x1) / 2, y - 0.02, z + 0.08, x1 - x0, 0.16, d + 0.22); for (let i = 0; i < n; i++) { q.box('stone', STONE, x0 + (i + 0.5) * s, y + 0.85, z, s * 0.56, 0.52, d); q.box('stone', TRIM, x0 + (i + 0.5) * s, y + 1.14, z, s * 0.62, 0.1, d + 0.12); } }
function roof(q, x0, x1, y, z, rise, run) { const n = E.lowfx ? 5 : 10, a = Math.atan2(rise, run), L = Math.hypot(rise, run) / n; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; q.box('slab', new THREE.Color(SLATE).multiplyScalar(i % 2 ? 0.95 : 1.15), (x0 + x1) / 2, y + rise * t, z - run * t, x1 - x0, 0.08, L * 1.16, 0, a - 0.05); } q.cyl('slab', SLATE, (x0 + x1) / 2, y + rise + 0.05, z - run, 0.13, x1 - x0, { seg: 8, rz: PI / 2 }); }
function gable(q, G, w, y, z, h, win) { // a steep gable end with coping and a finial
  const S = new THREE.Shape(); S.moveTo(-w / 2, 0); S.lineTo(w / 2, 0); S.lineTo(0, h); S.closePath(); q.geo('stone', new THREE.ExtrudeGeometry(S, { depth: 0.6, bevelEnabled: false }), STONE, 0, y, z - 0.6);
  for (const s of [-1, 1]) { q.bar('stone', TRIM, V(s * (w / 2 + 0.12), y - 0.1, z - 0.25), V(0, y + h + 0.12, z - 0.25), 0.9, 0.24); q.box('stone', TRIM, s * (w / 2 + 0.05), y - 0.12, z - 0.2, 0.5, 0.4, 0.95); const L = Math.hypot(w / 2, h), a = Math.atan2(h, w / 2); q.box('slab', SLATE, s * w / 4, y + h / 2 - 0.06, z - 3, L, 0.1, 5, 0, 0, -s * a); }
  finial(q, 0, y + h + 0.1, z - 0.25, 1.15); if (win) gothic(q, G, 0, y + h * 0.16, z, 0.62, 1.5, 1, { arch: true });
}
function chimney(q, x, y, z) { q.box('stone', STONE, x, y, z, 1, 3.6, 1); q.box('stone', TRIM, x, y - 0.6, z, 1.16, 0.16, 1.16); q.box('stone', TRIM, x, y + 1.85, z, 1.24, 0.24, 1.24); for (const s of [-1, 1]) q.cyl('slab', 0xc88a68, x + s * 0.24, y + 2.2, z, 0.16, 0.6, { seg: 8, top: 0.8 }); }
function lantern(w, p, q, x, y, z) { // iron lantern on a bracket
  q.bar('plate', DARK, V(x, y + 0.62, z - 0.5), V(x, y + 0.62, z), 0.05); q.cyl('plate', DARK, x, y + 0.5, z, 0.2, 0.2, { seg: 6, top: 0.2 }); q.cyl('lit', new THREE.Color(1.9, 1.15, 0.5), x, y + 0.12, z, 0.1, 0.5, { seg: 6, top: 1.5 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; q.rod('plate', DARK, V(x + Math.sin(a) * 0.12, y - 0.16, z + Math.cos(a) * 0.12), V(x + Math.sin(a) * 0.19, y + 0.4, z + Math.cos(a) * 0.19), 0.016, 4); } q.cyl('plate', DARK, x, y - 0.2, z, 0.1, 0.1, { seg: 6 }); q.halo(WARM, x, y + 0.1, z + 0.15, 2, 0.45);
  const L = new THREE.PointLight(0xffb060, 12, 10, 1.5); L.position.set(...place(w, p, x, y, z + 0.6)); w.add(L); w.lights.push(L);
}

Object.assign(PROPS, {
  collegerange(w, p) { // n bays of b metres: a cloister you can walk in, a floor of windows over it, battlements and a slate roof. Front at z = 0, facing +z
    const n = p.n, B = p.b, L = n * B, D = 4, H = 5, T = 10.4, G = new Panes(), q = w.kit.pen(p.x, 0, p.z, p.rot || 0), r = B / 2 - 0.62, arch = archway(B, H, r, 2.55, 4.45, 0.6), ring = hood(r, 2.55, 4.45, 0.2, 0.14), inner = hood(r - 0.12, 2.55, 4.33, 0.14, 0.3, 0), feat = p.feat || {}, lit = p.lit || [];
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * B - L / 2, c = q.at(x, 0, 0), f = feat[i];
      c.geo('stone', arch, STONE, 0, 0, -0.6); c.geo('stone', ring, TRIM, 0, 0, 0); c.geo('stone', inner, SHADE, 0, 0, -0.42);
      gothic(c, G, 0, 1.5, -D + 0.02, 1.5, 2.3, 2, { lit: lit.includes(-i - 1) });
      c.box('stone', STONE, 0, (H + T) / 2, -0.3, B, T - H, 0.6);
      if (f === 'gable') { // the oriel, and the gable over it
        const o = c.at(0, 5.9, 0); for (const [y, a, b, h] of [[-0.75, 1.5, 0.55, 0.3], [-0.45, 2.1, 0.85, 0.32], [-0.12, 2.8, 1.15, 0.36]]) o.box('stone', y < -0.4 ? SHADE : TRIM, 0, y, b / 2, a, h, b); o.box('stone', STONE, 0, 0.45, 0.62, 2.7, 0.8, 1.2); o.box('stone', STONE, 0, 1.9, 0.5, 2.3, 3.4, 0.9); o.box('stone', TRIM, 0, 0.9, 0.64, 2.9, 0.14, 1.34); gothic(o, G, 0, 1.1, 0.97, 1.7, 2.5, 2, { lit: lit.includes(i), sill: false });
        for (const s of [-1, 1]) { const k = o.at(s * 1.17, 0, 0.5, s * PI / 2); gothic(k, G, 0, 1.1, 0, 0.62, 2.5, 1, { lit: lit.includes(i), sill: false }); } battlement(o.at(0, 0, 0), -1.4, 1.4, 3.75, 0.62, 1.3); gable(c, G, B * 0.98, T + 0.3, 0.06, 5, true);
      } else { gothic(c, G, 0, 6.3, 0, Math.min(2.2, B * 0.46), 2.9, 2, { lit: lit.includes(i) }); battlement(c, -B / 2, B / 2, T, -0.25); if (f === 'chimney') chimney(c, 0, T + 3.6, -2.4); }
      if (i) { q.cyl('plate', DARK, x - B / 2, 7.7, 0.12, 0.09, 5.2, { seg: 8 }); q.box('plate', DARK, x - B / 2, 10.1, 0.14, 0.34, 0.34, 0.28); }
    }
    for (let i = 0; i <= n; i++) { const x = i * B - L / 2; for (const s of i === 0 ? [1] : i === n ? [-1] : [-1, 1]) for (const [dx, z] of [[0.5, 0.06], [0.24, 0.12]]) { q.cyl('stone', TRIM, x + s * dx, 1.45, z, 0.13, 2.3, { seg: 8 }); q.cyl('stone', TRIM, x + s * dx, 2.5, z, 0.14, 0.3, { seg: 8, top: 1.45 }); q.cyl('stone', TRIM, x + s * dx, 0.32, z, 0.2, 0.16, { seg: 8, top: 0.7 }); } q.box('stone', SHADE, x, 0.12, 0, 1.4, 0.24, 0.6); q.box('stone', TRIM, x, 2.72, 0.02, 1.36, 0.14, 0.5); solid(w, p, x, -0.22, 1.4, 0.94, -1, H); }
    q.box('stone', STONE, 0, H / 2, -D - 0.2, L, H, 0.4); q.box('wood', 0x6a5a4c, 0, H - 0.06, -D / 2 - 0.3, L, 0.12, D - 0.6); if (!E.lowfx) for (let x = -L / 2 + 0.6; x < L / 2; x += 1.2) q.box('wood', 0x54463a, x, H - 0.2, -D / 2 - 0.3, 0.16, 0.2, D - 0.6);
    for (const [y, h] of [[H + 0.1, 0.24], [H + 0.95, 0.12]]) q.box('stone', TRIM, 0, y, 0.06, L, h, 0.3); roof(q, -L / 2, L / 2, T + 0.3, -0.7, 4.4, 4.6);
    solid(w, p, 0, -D - 0.2, L, 0.44, -1, H + 6); solid(w, p, 0, -0.3, L, 0.7, 4.6, T + 1); G.done(w);
  },
  collegeporch(w, p) { // the great door: carved arch and steps, a balcony, one enormous window and a gable
    const W = p.w || 6, G = new Panes(), q = w.kit.pen(p.x, 0, p.z, p.rot || 0), Z = 0.9; q.geo('stone', archway(W, 5.2, 1.75, 2.7, 4.7, 0.9), STONE, 0, 0, Z - 0.9); q.box('stone', STONE, 0, 8.6, Z - 0.6, W, 6.9, 1.2); q.box('stone', SHADE, 0, 2.6, -0.5, W, 5.2, 0.5);
    [[1.55, 0.2, 0.1, TRIM], [1.38, 0.18, -0.16, SHADE], [1.22, 0.18, -0.42, TRIM]].forEach(([r, t, z, col]) => q.geo('stone', hood(r, 2.7, 4.5 - (1.55 - r), t, 0.28, 0), col, 0, 0, Z + z - 0.1)); q.geo('stone', hood(1.98, 2.7, 4.95, 0.13, 0.2), TRIM, 0, 0, Z);
    for (const s of [-1, 1]) { q.box('wood', 0x7a5238, s * 0.6, 1.95, -0.16, 1.17, 3.3, 0.12); for (const y of [0.85, 1.75, 2.75]) for (const x of [-0.27, 0.27]) q.box('wood', 0x96684a, s * 0.6 + x, y, -0.08, 0.42, 0.72, 0.06); q.ball('brass', BRASS, s * 0.12, 1.55, -0.02, 0.06); } q.box('wood', 0x5c3e2c, 0, 3.95, -0.14, 2.6, 1.1, 0.12); q.box('wood', 0x96684a, 0, 3.5, -0.08, 2.5, 0.14, 0.1);
    for (let i = 0; i < 3; i++) q.box('stone', TRIM, 0, 0.06 + i * 0.12, Z + 0.62 - i * 0.42, 5.1 - i * 0.5, 0.13, 1.3);
    // balcony of pierced panels, running on over the arches either side
    for (const [x0, x1] of [[-W / 2, W / 2]]) { q.box('stone', TRIM, 0, 5.3, Z + 0.15, W, 0.2, 0.7); q.box('stone', STONE, 0, 5.8, Z + 0.3, W, 0.85, 0.16); q.box('stone', TRIM, 0, 6.28, Z + 0.3, W + 0.1, 0.14, 0.34); if (!E.lowfx) for (let x = x0 + 0.45; x < x1; x += 0.73) { q.ring('stone', TRIM, x, 5.8, Z + 0.39, 0.27, 0.045, { seg: 14, ts: 5 }); for (let k = 0; k < 4; k++) q.ring('stone', SHADE, x + Math.cos(k * PI / 2) * 0.1, 5.8 + Math.sin(k * PI / 2) * 0.1, Z + 0.39, 0.09, 0.025, { seg: 8, ts: 4 }); } }
    gothic(q, G, 0, 6.6, Z, 2.9, 5, 3, { arch: true, lit: p.lit }); gable(q, G, W, 12, Z + 0.06, 4.6, true);
    for (const s of [-1, 1]) { const x = s * (W / 2 - 0.2); q.box('stone', STONE, x, 2.7, Z + 0.45, 0.8, 5.4, 1); q.box('stone', TRIM, x, 5.5, Z + 0.45, 0.94, 0.2, 1.1); q.box('stone', STONE, x, 7.6, Z + 0.3, 0.7, 4, 0.7); q.box('stone', TRIM, x, 9.7, Z + 0.3, 0.84, 0.22, 0.84); q.cyl('stone', STONE, x, 6.4, Z + 0.72, 0.42, 1.5, { seg: 4, top: 0.04, ry: PI / 4 }); finial(q, x, 6.9, Z + 0.72, 0.7); q.box('stone', SHADE, x, 0.3, Z + 0.45, 1, 0.6, 1.2); lantern(w, p, q, x, 3.3, Z + 1.42); solid(w, p, x, Z + 0.45, 1, 1.2, -1, 10); }
    solid(w, p, 0, -0.1, W, 0.8, -1, 14); solid(w, p, s0(W, -1), Z / 2, W / 2 - 1.7, 0.9, -1, 6); solid(w, p, s0(W, 1), Z / 2, W / 2 - 1.7, 0.9, -1, 6); G.done(w);
  },
  collegegate(w, p) { // a wall with a gate arch in it, dark beyond. w across, h high
    const W = p.w, H = p.h || 5.4, q = w.kit.pen(p.x, 0, p.z, p.rot || 0), t = 6; q.geo('stone', archway(t, H + 1.4, 1.5, 2.3, 4.1, 0.9), STONE, 0, 0, -0.45); for (const s of [-1, 1]) { if (W > t) { const L = (W - t) / 2; q.box('stone', STONE, s * (t + L) / 2, H / 2, 0, L, H, 0.7); q.box('stone', SHADE, s * (t + L) / 2, 0.25, 0, L, 0.5, 0.9); battlement(q, s > 0 ? t / 2 : -W / 2, s > 0 ? W / 2 : -t / 2, H, 0, 0.7); } q.box('stone', STONE, s * 2.6, 2.2, 0.62, 0.8, 4.4, 0.6); q.box('stone', TRIM, s * 2.6, 4.5, 0.6, 0.94, 0.2, 0.76); lantern(w, p, q, s * 2.6, 3, 1.4); }
    q.geo('stone', hood(1.5, 2.3, 4.1, 0.22, 0.14, 0), TRIM, 0, 0, 0.45); q.geo('lit', light(1.5, 2.3, 4.1), new THREE.Color(0.02, 0.028, 0.03), 0, 0, 0.1); battlement(q, -t / 2, t / 2, H + 1.4, 0, 0.9); for (let i = -2; i <= 2; i++) q.rod('plate', DARK, V(i * 0.5, 2.7 - Math.abs(i) * 0.1, 0.3), V(i * 0.5, 4 - Math.abs(i) * 0.55, 0.3), 0.035, 6); q.rod('plate', DARK, V(-1.4, 2.8, 0.3), V(1.4, 2.8, 0.3), 0.03, 6);
    solid(w, p, 0, -0.1, W, 0.7, -1, H + 1); for (const s of [-1, 1]) solid(w, p, s * (t / 2 + 1.5) / 2, 0.25, (t / 2 - 1.5), 1.4, -1, H);
  },
  lawn(w, p) { // clipped grass inside a stone kerb, with a few tufts the mower missed
    const q = w.kit.pen(p.x, 0, p.z), R = rng(seed(p)), k = 0.16; for (const s of [-1, 1]) { q.box('stone', TRIM, s * (p.w / 2 + k / 2), 0.06, 0, k, 0.16, p.d + k * 2); q.box('stone', TRIM, 0, 0.06, s * (p.d / 2 + k / 2), p.w, 0.16, k); }
    PROPS.floor(w, { x: p.x, z: p.z, w: p.w, d: p.d, h: 0.07, th: 0.1, mat: 'moss', tile: 5, color: 0xf4f0b0 }); const c = new Cards(), n = E.lowfx ? 10 : 34; for (let i = 0; i < n; i++) bush(c, R, (R() - .5) * (p.w - 0.6), (R() - .5) * (p.d - 0.6), 0.1 + R() * 0.12, 0x7c9450); c.into(q);
  },
  hedge(w, p) { // round shrubs: [x, z, size]
    for (const [x, z, s] of p.at) { const c = new Cards(), R = rng(Math.abs(x * 71 + z * 37 | 0) + 3); for (let i = 0; i < (E.lowfx ? 1 : 3); i++) bush(c, R, (R() - .5) * s * 0.5, (R() - .5) * s * 0.5, s * (0.55 + R() * 0.15), [0x5c7c48, 0x6a8a50, 0x4e7044][i]); c.into(w.kit.pen(x, 0, z)); w.circle(x, z, s * 0.85, -1, s); }
  },
  potplant(w, p) { // terracotta pot. tall: clipped to a cone
    const s = p.s || 1; w.kit.prop(p, () => {}, q => { q.cyl('slab', new THREE.Color(0xe08a5c).multiplyScalar(1.5), 0, 0.3 * s, 0, 0.27 * s, 0.6 * s, { seg: 16, top: 1.35 }); q.cyl('slab', new THREE.Color(0xe08a5c).multiplyScalar(1.7), 0, 0.6 * s, 0, 0.4 * s, 0.13 * s, { seg: 16 }); q.cyl('flat', 0x2c2218, 0, 0.66 * s, 0, 0.34 * s, 0.03, { seg: 14 });
      const R = rng(seed(p)), b = new Cards(), u = q.at(0, 0.55 * s, 0); for (let i = 0; i < (E.lowfx ? 1 : 2); i++) bush(b, R, 0, 0, 0.42 * s, 0x6a8a50); b.into(u); if (p.tall) for (const [y, k] of [[0.95, 0.34], [1.35, 0.24]]) { const d = new Cards(); bush(d, R, 0, 0, k * s, 0x5c7c48); d.into(q.at(0, y * s, 0)); } });
    w.circle(p.x, p.z, 0.45 * s, -1, 1.5);
  },
  noticeboard(w, p) { // green baize behind glass, with a sheet full of holes
    w.kit.prop(p, () => {}, q => { q.box('wood', 0x6a4a34, 0, 1.75, 0.06, 2.1, 1.4, 0.12); q.box('flat', 0x34483a, 0, 1.75, 0.125, 1.9, 1.2, 0.02); q.box('flat', 0xd8d0b8, -0.3, 1.78, 0.14, 0.78, 1.04, 0.01); q.box('flat', 0xc8bea0, 0.55, 1.95, 0.14, 0.5, 0.6, 0.01, 0, 0, 0.05); for (let i = 0; i < 10; i++) { q.box('flat', 0x2c3a30, -0.42, 2.2 - i * 0.09, 0.148, 0.34, 0.045, 0.004); q.box('flat', 0x55504a, -0.08, 2.2 - i * 0.09, 0.148, 0.1, 0.02, 0.004); } });
  },
});
function s0(W, s) { return s * (W / 2 + 1.7) / 2; }
