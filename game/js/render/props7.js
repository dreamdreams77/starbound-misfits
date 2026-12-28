// Saltmarch harbour: timber-framed and stone houses, a planked pier on piles, moored fishing boats and the sea.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, inZone, textSprite } from './world.js';
import { group, crateBox, barrel, DARK, IRON, BRASS, WARM } from './scenery.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const OAK = 0x8c6c52, OAK2 = 0x64493a, STONE = 0xb4ac9c, PLASTER = 0xe2d8bc, SLATE = 0x4c545c, ROPE = 0x9a8258;
const rng = (x, z) => { let s = Math.abs(Math.round(x * 131 + z * 977)) % 2147483646 + 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const turned = p => Math.abs(Math.sin(p.rot || 0)) > 0.5;
// A leaded window in a timber frame, facing +z.
export function casement(q, w, h, lit) {
  q.box('lit', new THREE.Color(lit ? 0xf09a40 : 0x1c2a30).multiplyScalar(lit ? lit * 0.8 : 1), 0, 0, 0.03, w, h, 0.03);
  for (const s of [-1, 1]) { q.box('wood', OAK, s * w / 2, 0, 0.07, 0.1, h + 0.1, 0.12); q.box('wood', OAK, 0, s * h / 2, 0.07, w + 0.2, 0.1, 0.14); }
  const nx = Math.max(2, Math.round(w / 0.36)), ny = Math.max(2, Math.round(h / 0.42)); for (let i = 1; i < nx; i++) q.box('plate', DARK, (i / nx - 0.5) * w, 0, 0.07, 0.045, h, 0.05); for (let i = 1; i < ny; i++) q.box('plate', DARK, 0, (i / ny - 0.5) * h, 0.07, w, 0.045, 0.05); if (lit) q.halo(WARM, 0, 0, 0.2, w * 2.6, 0.16, { sy: h * 2.2 });
}
// A length of net slung between two points, sagging.
export function net(q, a, b, sag, drop) {
  const n = E.lowfx ? 5 : 10, m = E.lowfx ? 3 : 5, at = (i, j) => { const t = i / n, p = a.clone().lerp(b, t), k = Math.sin(PI * t); p.y -= k * sag * (0.35 + 0.65 * j / m) + drop * j / m * (0.25 + 0.75 * k); p.z += 0.12 + 0.1 * k * j / m; return p; };
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) q.bar('flat', 0x77684c, at(i, j), at(i + 1, j), j ? 0.018 : 0.05); for (let i = 1; i < n; i++) for (let j = 0; j < m; j++) q.bar('flat', 0x77684c, at(i, j), at(i, j + 1), 0.018);
}
export const coil = (q, r = 0.34) => { for (let i = 0; i < 3; i++) q.ring('flat', ROPE, 0, 0.05 + i * 0.07, 0, r - i * 0.03, 0.045, { rx: PI / 2, seg: 16, ts: 5 }); };
let ripple = null;
function ripples() {
  if (ripple) return ripple; const N = 128, H = new Float32Array(N * N), W = [[1, 2, .3, 1], [3, 1, 1.7, .7], [2, -4, 4.1, .55], [6, 3, 2.2, .35], [-5, 7, .8, .3], [9, -4, 3.3, .2], [4, 12, 5.2, .16]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [a, b, c, k] of W) H[y * N + x] += k * Math.sin((a * x + b * y) / N * PI * 2 + c);
  const d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = (i, j) => H[((j + N) % N) * N + (i + N) % N], v = V((g(x - 1, y) - g(x + 1, y)) * 1.6, (g(x, y - 1) - g(x, y + 1)) * 1.6, 1).normalize(), i = (y * N + x) * 4; d[i] = v.x * 127 + 128; d[i + 1] = v.y * 127 + 128; d[i + 2] = v.z * 127 + 128; d[i + 3] = 255; }
  ripple = new THREE.DataTexture(d, N, N); ripple.wrapS = ripple.wrapT = THREE.RepeatWrapping; ripple.magFilter = THREE.LinearFilter; ripple.minFilter = THREE.LinearMipmapLinearFilter; ripple.generateMipmaps = true; ripple.needsUpdate = true; return ripple;
}

Object.assign(PROPS, {
  sea(w, p) { // grey water out to where the fog takes it, moving very slightly the wrong way
    const n = ripples().clone(); n.needsUpdate = true; n.repeat.set(p.w / 9, p.d / 9);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), new THREE.MeshStandardMaterial({ color: p.color ?? 0x32464c, roughness: 0.3, metalness: 0.25, normalMap: n, normalScale: new THREE.Vector2(0.7, 0.7) }));
    m.rotation.x = -PI / 2; m.position.set(p.x, p.y, p.z); m.receiveShadow = true; w.add(m); w.updaters.push((dt, t) => { n.offset.set(t * -0.012, t * -0.02); });
  },
  quaywall(w, p) { // coping stones and the wet face of the quay below, facing +x
    const q = w.kit.pen(p.x, 0, p.z); q.box('stone', 0x6c6a62, -0.2, -1.6, 0, 0.4, 3, p.d); const n = Math.round(p.d / 1.5); for (let i = 0; i < n; i++) q.box('stone', STONE, -0.35, 0.03, (i + 0.5) * p.d / n - p.d / 2, 0.8, 0.14, p.d / n - 0.04);
  },
  piles(w, p) { // the timbers under a pier, and a beam along each edge
    const q = w.kit.pen(p.x, 0, p.z); for (const s of [-1, 1]) { q.box('wood', OAK2, 0, -0.32, s * (p.d / 2 - 0.12), p.w, 0.4, 0.26); q.box('wood', OAK2, s * (p.w / 2 - 0.12), -0.32, 0, 0.26, 0.4, p.d); }
    for (let x = -p.w / 2 + 0.6; x < p.w / 2; x += 3.2) for (const s of [-1, 1]) { q.cyl('wood', OAK2, x, -1.3, s * (p.d / 2 - 0.3), 0.2, 2.4, { seg: 9 }); if (!E.lowfx) q.bar('wood', OAK2, V(x, -0.5, s * (p.d / 2 - 0.3)), V(x + 1.6, -1.7, s * (p.d / 2 - 0.3)), 0.12); }
  },
  mooring(w, p) { // a mooring post with rope wound round it, and sometimes the rest of the rope
    const h = p.h || 1.25; w.kit.prop(p, inZone, q => { q.cyl('wood', OAK, 0, h / 2 - 0.2, 0, 0.21, h + 0.4, { seg: 11 }); q.cyl('wood', OAK2, 0, h + 0.03, 0, 0.225, 0.07, { seg: 11 }); if (p.rope !== false) for (let i = 0; i < 4; i++) q.ring('flat', ROPE, 0, h * 0.5 + i * 0.075, 0, 0.225, 0.04, { rx: PI / 2 + (i % 2 ? 0.08 : -0.06), seg: 14, ts: 5 }); if (p.coil) coil(q.at(0.62, 0, p.coil * 0.3)); });
    w.circle(p.x, p.z, 0.24, -1, h);
  },
  quayside(w, p) { // the things that collect on a quay: kind 0 barrels, 1 net and floats, 2 sacks, 3 stacked crates, 4 lobster pots
    const k = p.kind || 0; w.kit.prop(p, inZone, q => {
      if (k === 0) { for (const [x, z, s] of [[-0.42, 0, 1], [0.42, 0.1, 0.92]]) { const b = q.at(x, 0, z); b.cyl('wood', 0xa0785a, 0, 0.28 * s, 0, 0.33, 0.56 * s, { seg: 14, top: 1.16 }); b.cyl('wood', 0xa0785a, 0, 0.84 * s, 0, 0.383, 0.56 * s, { seg: 14, top: 0.86 }); b.cyl('wood', OAK2, 0, 1.11 * s, 0, 0.29, 0.03, { seg: 14 }); for (const y of [0.12, 0.42, 0.72, 1.02]) b.cyl('plate', IRON, 0, y * s, 0, 0.352 + (y > 0.3 && y < 0.8 ? 0.035 : 0), 0.06, { seg: 14 }); } }
      else if (k === 1) { q.ball('flat', 0x54503a, 0, 0.24, 0, 0.7, 0.36); q.ball('flat', 0x605a40, 0.3, 0.3, 0.2, 0.44, 0.34); for (let i = 0; i < 9; i++) q.ring('flat', 0x8a7c58, 0, 0.12 + i * 0.045, 0, 0.72 - i * 0.055, 0.018, { rx: PI / 2 + Math.sin(i * 2) * 0.16, ry: i, seg: 14, ts: 4 }); for (let i = 0; i < 5; i++) q.ball('flat', i % 2 ? 0x8a4a30 : 0xa89a74, Math.cos(i * 1.4) * 0.6, 0.24, Math.sin(i * 1.4) * 0.6, 0.12); }
      else if (k === 2) for (const [x, y, z, s] of [[-0.35, 0, 0, 1], [0.35, 0, 0.1, 0.9], [0, 0.42, 0, 0.8]]) { q.ball('flat', 0x7c6a4c, x, y + 0.3 * s, z, 0.4 * s, 0.34 * s); q.ball('flat', 0x8a7858, x, y + 0.66 * s, z, 0.1, 0.12); }
      else if (k === 3) { crateBox(q.at(-0.5, 0.45, 0, 0.08), 0.9); crateBox(q.at(0.5, 0.45, 0.1, -0.1), 0.9); crateBox(q.at(-0.1, 1.28, 0.05, 0.3), 0.76); }
      else for (const [x, y, z] of [[-0.45, 0, 0], [0.45, 0, 0.1], [0, 0.55, 0]]) { const c = q.at(x, y, z, x); c.box('wood', OAK2, 0, 0.04, 0, 0.8, 0.06, 0.55); for (const s of [-0.38, 0, 0.38]) c.ring('wood', OAK, s, 0.06, 0, 0.27, 0.025, { ry: PI / 2, arc: PI, seg: 10, ts: 4 }); for (let i = 0; i < 6; i++) { const a = PI * i / 5; c.box('wood', OAK, 0, 0.06 + Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0.8, 0.03, 0.04); } }
    });
    w.wallAbs(p.x, p.z, turned(p) ? 1.2 : 1.8, turned(p) ? 1.8 : 1.2, -1, 1.2);
  },
  quayhouse(w, p) { // gable to the street: rubble stone below, and timber and plaster leaning out above (or stone:true all the way up)
    const W = p.w || 6, D = p.d || 7, h1 = 3.1, h2 = p.stone ? 2.5 : 2.9, H = h1 + h2, rise = W * (p.stone ? 0.62 : 0.72), j = p.stone ? 0 : 0.45, R = rng(p.x, p.z), lit = p.lit ?? 1;
    w.kit.prop(p, inZone, q => {
      q.box('stone', 0xd0c8b8, 0, h1 / 2, 0, W, h1, D); q.box('stone', STONE, 0, 0.2, 0, W + 0.16, 0.4, D + 0.16); const F = D / 2, F2 = F + j, up = p.stone ? 'stone' : 'flat', col = p.stone ? 0xd4ccbc : PLASTER;
      q.box(up, col, 0, h1 + h2 / 2, j / 2, W + j * 0.6, h2, D + j); const WW = W + j * 0.6, hw = WW / 2;
      // the gable is a stack of narrowing courses, front and back
      const tri = new THREE.Shape(); tri.moveTo(-hw, 0); tri.lineTo(hw, 0); tri.lineTo(0, rise); tri.lineTo(-hw, 0); const g = new THREE.ExtrudeGeometry(tri, { depth: D + j, bevelEnabled: false }); q.geo(up, g, col, 0, H, -D / 2);
      const a = Math.atan2(rise, hw), L = Math.hypot(rise, hw) + 0.55; for (const s of [-1, 1]) { const r = q.at(s * (hw / 2 + 0.12), H + rise / 2 - 0.1, j / 2, 0, 0, -s * a); r.box('slab', SLATE, 0, 0.12, 0, L, 0.14, D + j + 0.9); if (!E.lowfx) for (let i = 0; i < 9; i++) r.box('slab', i % 2 ? 0x444c54 : 0x565e66, (i / 8 - 0.5) * (L - 0.2), 0.2, 0, 0.42, 0.05, D + j + 0.94, 0, 0, s * 0.09); r.box('wood', OAK2, 0, 0.02, (D + j) / 2 + 0.42, L, 0.3, 0.12); }
      q.box('slab', 0x3c444c, 0, H + rise + 0.12, j / 2, 0.36, 0.2, D + j + 0.95);
      if (!p.stone) { // the frame
        const z = F2 + 0.05, b = (x0, y0, x1, y1, t = 0.22) => q.bar('wood', OAK, V(x0, y0, z), V(x1, y1, z), t, 0.14); q.box('wood', OAK, 0, h1 + 0.1, F2, WW + 0.1, 0.34, 0.3); b(-hw, H, hw, H, 0.28); for (const x of [-hw + 0.1, -hw * 0.36, hw * 0.36, hw - 0.1]) b(x, h1, x, H); b(0, H, 0, H + rise, 0.2); b(-hw * 0.52, H + rise * 0.46, hw * 0.52, H + rise * 0.46, 0.2); for (const s of [-1, 1]) { b(s * hw * 0.38, h1 + 0.3, s * (hw - 0.2), H - 0.9); b(s * hw * 0.55, H, 0.0, H + rise * 0.42, 0.16); }
        for (const s of [-1, 1]) for (let i = 0; i <= 4; i++) { const zz = (i / 4 - 0.5) * D + j / 2; q.box('wood', OAK, s * (hw + 0.04), h1 + h2 / 2, zz, 0.12, h2, 0.22); if (i < 4) q.bar('wood', OAK, V(s * (hw + 0.04), i % 2 ? h1 + 0.2 : H - 0.2, zz), V(s * (hw + 0.04), i % 2 ? H - 0.2 : h1 + 0.2, zz + D / 4), 0.12, 0.18); }
        for (const x of [-hw * 0.75, 0, hw * 0.75]) q.box('wood', OAK2, x, h1 - 0.18, F + j / 2, 0.2, 0.26, j + 0.1);
      }
      const win = (x, y, ww, hh, zz, on) => casement(q.at(x, y, zz), ww, hh, on ? lit * (0.75 + R() * 0.3) : 0); const m = p.flip ? -1 : 1;
      win(0, h1 + h2 * 0.52, 1.05, 1.4, F2, true); win(-W * 0.31, h1 + h2 * 0.52, 0.8, 1.3, F2, R() < 0.5); win(W * 0.31, h1 + h2 * 0.52, 0.8, 1.3, F2, R() < 0.6); win(0, H + rise * 0.26, 0.7, 0.9, F2, R() < 0.4); win(m * W * 0.22, 1.7, 1.5, 1.5, F, true); q.box('stone', STONE, m * W * 0.22, 2.62, F + 0.08, 2.1, 0.22, 0.24); q.box('stone', STONE, m * W * 0.22, 0.86, F + 0.12, 2, 0.14, 0.34);
      const d = q.at(-m * W * 0.24, 0, F); d.box('wood', OAK, 0, 1.12, 0.05, 1.2, 2.24, 0.14); d.box('wood', 0x7a5844, 0, 1.08, 0.13, 1.0, 2.05, 0.08); for (const x of [-0.25, 0, 0.25]) d.box('wood', OAK2, x, 1.08, 0.175, 0.02, 2, 0.02); casement(d.at(0, 1.6, 0.14), 0.36, 0.5, lit * 0.9); d.ball('brass', BRASS, 0.38, 1.05, 0.2, 0.05); d.box('stone', STONE, 0, 0.09, 0.35, 1.5, 0.18, 0.7); d.box('wood', OAK2, 0, 2.38, 0.1, 1.7, 0.24, 0.26);
      for (const s of [-1, 1]) { for (const z of [-D * 0.25, D * 0.2]) casement(q.at(s * W / 2, 1.8, z, s * PI / 2), 0.9, 1.1, R() < 0.5 ? lit * 0.7 : 0); casement(q.at(s * (hw + 0.02), h1 + h2 * 0.5, 0, s * PI / 2), 0.9, 1.2, R() < 0.6 ? lit * 0.8 : 0); }
      const c = q.at(m * W * 0.2, H + rise * 0.55, -D * 0.28); c.box('stone', 0x9a9486, 0, 0.9, 0, 0.9, 2.6, 0.8); c.box('stone', STONE, 0, 2.2, 0, 1.06, 0.2, 0.96); for (const x of [-0.2, 0.2]) c.cyl('stone', 0x9a6a50, x, 2.55, 0, 0.14, 0.55, { seg: 8, top: 0.85 });
      if (p.net) net(q, V(-W * 0.46, h1 + 1.5, F2), V(W * 0.02, h1 + 1.1, F2), 0.8, 1.2);
      if (p.lantern) { const l = q.at(m * W * 0.5 - m * 0.3, h1 + 1.5, F2); l.box('wood', OAK2, 0, 0, 0.35, 0.12, 0.12, 0.7); l.bar('wood', OAK2, V(0, -0.6, 0), V(0, -0.05, 0.5), 0.08); l.cyl('plate', DARK, 0, -0.24, 0.62, 0.16, 0.14, { seg: 6, top: 0.2 }); l.cyl('lit', new THREE.Color(WARM).multiplyScalar(2), 0, -0.48, 0.62, 0.1, 0.32, { seg: 6, top: 1.3 }); l.cyl('plate', DARK, 0, -0.67, 0.62, 0.13, 0.05, { seg: 6 }); for (const r of [0, PI / 2]) l.halo(WARM, 0, -0.48, 0.62, 2.6, 0.4, { ry: r }); }
      if (p.sign) q.box('wood', OAK2, m * W * 0.16, h1 + 0.14, F2 + 0.2, 3, 0.8, 0.1);
    });
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), out = (x, z) => [p.x + x * c + z * s, p.z - x * s + z * c];
    if (p.sign) { const m = (p.flip ? -1 : 1) * W * 0.16, cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#7c5c42'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#2e2018'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#21160f'; g.textAlign = 'center'; g.textBaseline = 'middle'; const [a, b] = p.sign.split('\n'); g.font = 'bold 58px serif'; g.fillText(a, 256, 44); g.font = 'bold 40px serif'; g.fillText(b || '', 256, 94);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const b2 = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 0.7), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22 })), [x, z] = out(m, D / 2 + j + 0.26); b2.position.set(x, h1 + 0.14, z); b2.rotation.y = p.rot || 0; w.add(b2); }
    if (p.lantern && !E.lowfx) { const [x, z] = out((p.flip ? -1 : 1) * (W * 0.5 - 0.3), D / 2 + j + 1), L = new THREE.PointLight(0xffa850, 16, 12, 1.6); L.position.set(x, 3.6, z); w.add(L); w.lights.push(L); }
    w.wallAbs(p.x, p.z, turned(p) ? D : W, turned(p) ? W : D, -1, 9);
  },
  fishingboat(w, p) { // an old wooden boat: clinker hull, wheelhouse, mast and rigging, rising and falling on nothing much
    const L = p.len || 8, B = p.beam || 2.7, g = group(q => {
      const pos = [], idx = [], nu = 18, nv = 6, col = p.color ?? 0x4c6a74, sec = (u, v) => { const t = u * 2 - 1, full = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), t > 0 ? 2.4 : 5)), 0.6), k = Math.sin(v * PI / 2); return [t * L / 2 * (0.88 + 0.12 * v), -0.75 + v * (1.75 + 0.75 * Math.max(0, t) ** 2 + 0.2 * t * t), B / 2 * full * (0.35 + 0.65 * k)]; };
      for (const s of [1, -1]) { const base = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, y, z] = sec(i / nu, j / nv); pos.push(x, y, z * s); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j, b = a + nv + 1; s > 0 ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); } }
      const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); h.setIndex(idx); h.computeVertexNormals(); q.geo('wood', h, col);
      for (const s of [1, -1]) for (let i = 0; i < nu; i++) { for (const [v, t, c, o] of [[1, 0.13, OAK, 0], [0.8, 0.05, 0xb8ac94, 0.02], [0.6, 0.04, OAK2, 0.02], [0.42, 0.04, OAK2, 0.02]]) { const a = sec(i / nu, v), b = sec((i + 1) / nu, v); q.bar('wood', c, V(a[0], a[1], s * (a[2] + o)), V(b[0], b[1], s * (b[2] + o)), t, t); } }
      q.box('wood', OAK2, -L * 0.03, 0.62, 0, L * 0.82, 0.08, B * 0.84); for (const [x, sx] of [[-L * 0.2, 0]]) { const c = q.at(x, 0.66, 0); c.box('wood', 0xb4ac98, 0, 0.8, 0, 1.9, 1.6, 1.5); c.box('wood', OAK2, 0, 1.66, 0, 2.2, 0.12, 1.8); for (const s of [-1, 1]) { for (const k of [-0.5, 0.2]) casement(c.at(k, 1.08, s * 0.76, s > 0 ? 0 : PI), 0.5, 0.5, p.lit ? 0.8 : 0); casement(c.at(s * 0.96, 1.08, 0, s * PI / 2), 0.9, 0.5, p.lit ? 0.8 : 0); } c.cyl('plate', IRON, -0.6, 2.1, 0.3, 0.12, 0.9, { seg: 8 }); }
      const mx = L * 0.12, top = 5.4; q.cyl('wood', OAK, mx, top / 2 + 0.3, 0, 0.09, top - 0.6, { seg: 8, top: 0.6 }); q.rod('wood', OAK, V(mx, 1.5, 0), V(mx + 1.9, 3.9, 0), 0.05, 6); for (const [x, y, z] of [[L * 0.48, 1.9, 0], [-L * 0.47, 1.2, 0], [mx - 0.4, 1.05, B * 0.46], [mx - 0.4, 1.05, -B * 0.46], [mx + 0.5, 1.1, B * 0.44], [mx + 0.5, 1.1, -B * 0.44]]) q.bar('flat', 0x3a342c, V(mx, top - 0.3, 0), V(x, y, z), 0.022); q.bar('flat', 0x3a342c, V(mx, top - 0.5, 0), V(mx + 1.9, 3.9, 0), 0.022);
      if (!E.lowfx) { q.box('flat', 0x54503a, L * 0.24, 0.8, 0.1, 0.9, 0.3, 0.8, 0.3); barrel(q.at(-L * 0.4, 0.66, 0.2)); for (const s of [-1, 1]) for (const x of [-0.24, 0.06, 0.28]) { q.ring('flat', 0x26221e, x * L, 0.55, s * (B / 2 + 0.08), 0.22, 0.08, { seg: 12, ts: 6 }); } }
    });
    g.position.set(p.x, p.y ?? -1.2, p.z); g.rotation.y = p.rot || 0; w.add(g);
    if (p.name) { const s = textSprite(p.name, '#d8ccac', 48, 'rgba(0,0,0,0)'); s.scale.multiplyScalar(0.28); s.position.set(-L / 2 - 0.15, 0.7, 0); g.add(s); }
    const y0 = g.position.y; w.updaters.push((dt, t) => { g.position.y = y0 + Math.sin(t * 0.7 + p.x) * 0.06; g.rotation.x = Math.sin(t * 0.55 + p.z) * 0.025; g.rotation.z = Math.sin(t * 0.42 + p.x) * 0.012; });
  },
  jetty(w, p) { // a farther jetty, only ever seen across the water
    const q = w.kit.pen(p.x, 0, p.z, p.rot || 0); q.box('wood', OAK2, 0, -0.1, 0, p.w, 0.3, 2.4); for (let x = -p.w / 2; x <= p.w / 2; x += 2.4) for (const s of [-1, 1]) q.cyl('wood', OAK2, x, -0.5, s * 1.2, 0.18, 2.8, { seg: 7 });
  },
});
