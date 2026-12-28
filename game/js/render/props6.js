// The great reading hall of the Deleted Library: ribbed stone vaults on paired columns, timber galleries
// full of books, tall pale windows and rows of reading desks under green lamps.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, inZone } from './world.js';
import { group, DARK, BRASS } from './scenery.js';
import { matFor } from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const PALE = 0xe6dfd0, SHADE = 0xb8b0a2, OAK = 0xa07a5c, OAK2 = 0x7c5c44;
const BOOKS = [0x6e3a30, 0x3c4c62, 0x4a5e44, 0x86683c, 0x5a4456, 0xa89a78, 0x4c3a2e];
const rng = (x, z) => { let s = Math.abs(Math.round(x * 131 + z * 977)) % 2147483646 + 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
// Everything overhead casts nothing, so the hall keeps its floor light.
const overhead = (w, g) => { g.traverse(o => { if (o.isMesh) o.castShadow = false; }); w.add(g); return g; };
// One shelf of books, x0 to x1, standing at y and facing +z. Wider spines when the picture is simpler.
function books(q, R, x0, x1, y, z, h, gaps = 0.1) {
  const wide = E.lowfx ? 0.42 : E.quality === 'high' ? 0.15 : 0.24;
  for (let x = x0; x < x1 - wide;) { if (R() < gaps) { x += 0.2 + R() * 0.4; continue; } const bw = wide * (0.7 + R() * 0.7), bh = h * (0.68 + R() * 0.26); q.box('flat', new THREE.Color(BOOKS[R() * 7 | 0]).multiplyScalar(0.7 + R() * 0.5), x + bw / 2, y + bh / 2, z, bw * 0.95, bh, 0.34); x += bw; }
}

Object.assign(PROPS, {
  stonevault(w, p) { // groin vault, bay by bay along z: a shell, a rib over each pair of columns, two diagonals and a boss
    const W = p.w / 2, y0 = p.y, rise = p.rise, B = p.bay || 8, n = p.n, N = E.lowfx ? 8 : 14, z0 = p.z - B * n / 2;
    const arc = t => Math.sqrt(Math.max(0, 1 - t * t)), pos = [], uv = [], idx = [];
    for (let j = 0; j < n; j++) { const base = pos.length / 3; for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) { const u = -Math.cos(PI * a / N), v = -Math.cos(PI * b / N); pos.push(p.x + u * W, y0 + rise * Math.max(arc(u), arc(v)) + 0.12, z0 + (j + 0.5 + v / 2) * B); uv.push(u * W / 4, v * B / 8); }
      for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const i = base + a * (N + 1) + b; idx.push(i, i + N + 1, i + 1, i + 1, i + N + 1, i + N + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, matFor('ashlar', 1, 1, { color: 0xb4b0a6 })); w.add(m);
    const S = E.lowfx ? 10 : 18, at = (i, za, zb) => { const u = -Math.cos(PI * i / S); return V(p.x + u * W, y0 + rise * arc(u), za + (zb - za) * (u + 1) / 2); };
    const run = (q, za, zb, th, d, col) => { for (let i = 0; i < S; i++) q.bar('stone', col, at(i, za, zb), at(i + 1, za, zb), th, d); };
    overhead(w, group(q => {
      for (let j = 0; j <= n; j++) { const z = z0 + j * B; run(q, z, z, 0.85, 0.5, PALE); run(q, z, z, 0.45, 0.85, SHADE); }
      for (let j = 0; j < n; j++) { const a = z0 + j * B, b = a + B; run(q, a, b, 0.34, 0.42, PALE); run(q, b, a, 0.34, 0.42, PALE); q.cyl('stone', PALE, p.x, y0 + rise - 0.14, a + B / 2, 0.75, 0.36, { seg: 16 }); q.ring('stone', SHADE, p.x, y0 + rise - 0.32, a + B / 2, 0.48, 0.09, { rx: PI / 2, seg: 16 });
        for (const s of [-1, 1]) for (let i = 0; i < S; i++) { const e = k => { const v = -Math.cos(PI * k / S); return V(p.x + s * W, y0 + rise * arc(v), a + B / 2 + v * B / 2); }; q.bar('stone', PALE, e(i), e(i + 1), 0.6, 0.4); } }
    }));
  },
  paircolumn(w, p) { // two clustered shafts on one plinth, with carved capitals
    const h = p.h || 10.5, seg = E.lowfx ? 10 : 18; w.kit.prop(p, inZone, q => {
      q.box('stone', SHADE, 0, 0.35, 0, 1.3, 0.7, 2.1); q.box('stone', PALE, 0, 0.78, 0, 1.16, 0.18, 1.96);
      for (const s of [-1, 1]) { const c = q.at(0, 0, s * 0.48); c.cyl('stone', PALE, 0, 1.0, 0, 0.53, 0.26, { seg, top: 0.86 }); c.cyl('stone', 0xdcd4c4, 0, h / 2 + 0.3, 0, 0.4, h - 1.7, { seg, top: 0.94 }); c.cyl('stone', SHADE, 0, h * 0.52, 0, 0.44, 0.16, { seg }); c.cyl('stone', SHADE, 0, h - 1.05, 0, 0.45, 0.12, { seg }); c.cyl('stone', PALE, 0, h - 0.62, 0, 0.42, 0.76, { seg, top: 1.35 });
        if (!E.lowfx) for (let i = 0; i < 8; i++) { const a = i * PI / 4; for (const [y, r] of [[h - 0.72, 0.47], [h - 0.42, 0.54]]) c.ball('stone', PALE, Math.sin(a + y) * r, y, Math.cos(a + y) * r, 0.1, 0.17); } }
      q.box('stone', PALE, 0, h - 0.12, 0, 1.3, 0.24, 2.1);
    });
    w.wallAbs(p.x, p.z, 1.3, 2.1, -1, h);
  },
  gallery(w, p) { // a timber balcony running along z with books behind it, looking towards +x (side 1) or -x (side -1)
    const y = p.y, D = p.d || 4, n = p.n, B = p.bay || 8, z0 = p.z - n * B / 2;
    for (let j = 0; j < n; j++) { const R = rng(p.x + j, p.z), g = group(q0 => {
      const q = q0.at(0, 0, 0, p.side > 0 ? PI / 2 : -PI / 2); // x along the balcony, +z towards the hall
      q.box('wood', OAK2, 0, y - 0.12, -D / 2, B, 0.24, D); q.box('wood', OAK, 0, y - 0.2, 0.02, B, 0.55, 0.22); q.box('wood', OAK, 0, y - 0.5, 0.06, B, 0.1, 0.32);
      q.box('wood', OAK, 0, y + 1.08, 0, B, 0.13, 0.26); q.box('wood', OAK, 0, y + 0.14, 0, B, 0.1, 0.2);
      const k = E.lowfx ? 12 : 24; for (let i = 0; i < k; i++) { const x = (i + 0.5) * B / k - B / 2; q.cyl('wood', OAK, x, y + 0.42, 0, 0.055, 0.5, { seg: 6, top: 0.5 }); if (!E.lowfx) q.cyl('wood', OAK, x, y + 0.84, 0, 0.03, 0.4, { seg: 6, top: 1.5 }); }
      for (const x of [-B / 2 + 0.2, B / 2 - 0.2]) { q.box('wood', OAK2, x, y + 0.6, 0, 0.24, 1.2, 0.3); q.box('wood', OAK2, x, y - 0.85, -0.5, 0.2, 0.5, 1.0); q.box('wood', OAK2, x, y - 1.35, -0.8, 0.2, 0.7, 0.4); }
      const H = 3.9, zb = -D + 0.3; q.box('wood', OAK2, 0, y + H / 2, zb - 0.24, B - 1, H, 0.08); q.box('wood', OAK, 0, y + H, zb, B - 0.8, 0.22, 0.72); for (let i = 0; i <= 3; i++) q.box('wood', OAK, (i / 3 - 0.5) * (B - 1), y + H / 2, zb, 0.12, H, 0.56);
      for (let r = 0; r < 5; r++) { const yy = y + 0.1 + r * 0.75; q.box('wood', OAK2, 0, yy, zb, B - 1, 0.05, 0.52); for (let c = 0; c < 3; c++) books(q, R, (c / 3 - 0.5) * (B - 1) + 0.08, ((c + 1) / 3 - 0.5) * (B - 1) - 0.08, yy + 0.03, zb, 0.66, p.gaps ?? 0.12); }
    }); g.position.set(p.x, 0, z0 + (j + 0.5) * B); overhead(w, g); }
  },
  tallwindow(w, p) { // round-headed window of small leaded panes, pale with whatever is outside
    const W = p.w / 2, H = p.h, s = new THREE.Shape(); s.moveTo(-W, 0); s.lineTo(W, 0); s.lineTo(W, H - W); s.absarc(0, H - W, W, 0, PI, false); s.lineTo(-W, 0);
    const g = group(q => { const top = x => H - W + Math.sqrt(Math.max(0, W * W - x * x)), nx = Math.max(2, Math.round(p.w / 0.8)), ny = Math.round(H / (E.lowfx ? 1.6 : 0.8));
      for (let i = 1; i < nx; i++) { const x = (i / nx - 0.5) * p.w, t = top(x); q.box('plate', DARK, x, t / 2, 0.05, 0.07, t, 0.08); }
      for (let i = 1; i < ny; i++) { const y = i * H / ny, hw = y < H - W ? W : Math.sqrt(Math.max(0, W * W - (y - H + W) ** 2)); q.box('plate', DARK, 0, y, 0.05, hw * 2, 0.05, 0.07); }
      for (const v of [-1, 1]) q.box('stone', PALE, v * (W + 0.18), (H - W) / 2, 0.1, 0.4, H - W, 0.5); q.box('stone', PALE, 0, -0.15, 0.2, p.w + 1.1, 0.3, 0.8);
      for (let i = 0; i < 12; i++) { const e = k => V(-Math.cos(PI * k / 12) * (W + 0.18), H - W + Math.sin(PI * k / 12) * (W + 0.18), 0.1); q.bar('stone', PALE, e(i), e(i + 1), 0.5, 0.4); } });
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color ?? 0xb4c4c0).multiplyScalar(p.glow ?? 0.7) })); m.position.z = 0.02; g.add(m);
    g.position.set(p.x, p.y, p.z); g.rotation.y = p.rot || 0; overhead(w, g);
  },
  halldoor(w, p) { // panelled double doors in a stone arch, shut
    w.kit.prop(p, inZone, q => { q.box('stone', SHADE, 0, 2.4, -0.1, 3.9, 4.8, 0.3); for (const s of [-1, 1]) { q.box('stone', PALE, s * 1.65, 1.6, 0.1, 0.5, 3.2, 0.5); q.box('wood', OAK2, s * 0.68, 1.55, 0.1, 1.32, 3.1, 0.14); for (const [y, h] of [[0.6, 0.8], [1.6, 0.9], [2.6, 0.8]]) q.box('wood', OAK, s * 0.68, y, 0.2, 0.92, h, 0.06); q.ball('brass', BRASS, s * 0.14, 1.4, 0.24, 0.06); }
      for (let i = 0; i < 10; i++) { const e = k => V(-Math.cos(PI * k / 10) * 1.65, 3.2 + Math.sin(PI * k / 10) * 1.4, 0.1); q.bar('stone', PALE, e(i), e(i + 1), 0.5, 0.5); } });
    w.wallAbs(p.x, p.z, 3.9, 0.7, -1, 4.8);
  },
  aisleceiling(w, p) { // timber ceiling over the side aisles; only its underside is drawn
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), matFor('planks', p.w / 5, p.d / 5, { color: 0x8a7868 })); m.rotation.x = PI / 2; m.position.set(p.x, p.y, p.z); w.add(m);
  },
  readingdesk(w, p) { // pedestal desk with an open book, quill and ink, a green lamp, and a chair pushed nearly in
    const W = p.w || 3, D = 1.25, R = rng(p.x, p.z), m = R() < 0.5 ? -1 : 1, hi = !E.lowfx;
    w.kit.prop(p, inZone, q => {
      q.box('wood', 0xc89c78, 0, 0.96, 0, W, 0.09, D); q.box('wood', OAK2, 0, 0.87, 0, W * 0.96, 0.1, D * 0.92); q.box('wood', OAK2, 0, 0.5, -D * 0.38, W * 0.5, 0.7, 0.06);
      for (const s of [-1, 1]) { const c = q.at(s * W * 0.33, 0, 0); c.box('wood', OAK, 0, 0.45, 0, W * 0.27, 0.8, D * 0.86); c.box('wood', OAK2, 0, 0.06, 0, W * 0.3, 0.12, D * 0.93); for (const f of [-1, 1]) for (const y of [0.24, 0.46, 0.68]) { c.box('wood', 0xb48c6a, 0, y, f * D * 0.435, W * 0.23, 0.18, 0.04); if (hi) c.box('brass', BRASS, 0, y + 0.02, f * (D * 0.435 + 0.035), 0.16, 0.025, 0.03); } }
      const b = q.at(m * -0.2, 1.01, 0.12, (R() - .5) * 0.3); b.box('flat', 0x54382a, 0, 0.01, 0, 0.86, 0.02, 0.56); for (const s of [-1, 1]) { b.box('flat', 0xd8ccac, s * 0.21, 0.05, 0, 0.4, 0.05, 0.5, 0, 0, s * -0.1); if (hi) for (let i = 0; i < 6; i++) b.box('flat', 0x8a7e66, s * 0.21, 0.08, -0.18 + i * 0.07, 0.3, 0.004, 0.012, 0, 0, s * -0.1); }
      const k = 2 + (R() * 4 | 0); for (let i = 0; i < k; i++) q.box('flat', new THREE.Color(BOOKS[R() * 7 | 0]), m * -W * 0.37, 1.04 + i * 0.08, -0.12, 0.4, 0.075, 0.3, (R() - .5) * 0.5); q.box('flat', 0xd8ccac, m * W * 0.17, 1.012, 0.3, 0.26, 0.008, 0.36, 0.3);
      if (hi && R() < 0.6) { q.cyl('flat', 0x161a20, m * W * 0.16, 1.06, -0.22, 0.06, 0.1, { seg: 8 }); q.rod('flat', 0xe8e2d2, V(m * W * 0.16, 1.06, -0.22), V(m * W * 0.16 + 0.12, 1.5, -0.3), 0.018, 4); }
      const l = q.at(m * W * 0.36, 1.0, -0.1, R() * 0.6 - 0.3), on = p.dark ? 0 : 1; l.cyl('brass', BRASS, 0, 0.03, 0, 0.14, 0.05, { seg: 14 }); l.rod('brass', BRASS, V(0, 0.04, -0.06), V(0, 0.46, -0.1), 0.022, 6); l.geo('flat', new THREE.CylinderGeometry(0.14, 0.14, 0.52, 12, 1, true, 0, PI), new THREE.Color(0x2e8a5c), 0, 0.42, 0.02, 0, 0, PI / 2);
      if (on) { l.geo('lit', new THREE.CylinderGeometry(0.143, 0.143, 0.5, 12, 1, true, 0, PI), new THREE.Color(0x2c8a58).multiplyScalar(0.75), 0, 0.424, 0.02, 0, 0, PI / 2); l.cyl('lit', new THREE.Color(0xffdc9a).multiplyScalar(1.7), 0, 0.4, 0.02, 0.035, 0.42, { rz: PI / 2, seg: 6 }); l.halo(0xffd890, 0, 0.02, 0.1, 1.5, 0.5, { rx: -PI / 2 }); l.halo(0xe8d890, 0, 0.36, 0.18, 1.2, 0.3); }
      const c = q.at((R() - .5) * 0.3, 0, D * 0.5 + 0.42, (R() - .5) * 0.35); c.box('wood', OAK, 0, 0.5, 0, 0.56, 0.06, 0.5); for (const x of [-0.24, 0.24]) { c.box('wood', OAK2, x, 0.25, -0.2, 0.06, 0.5, 0.06); c.box('wood', OAK2, x, 0.6, 0.23, 0.06, 1.2, 0.06); } c.box('wood', OAK, 0, 1.16, 0.23, 0.58, 0.12, 0.06); for (const x of [-0.14, 0, 0.14]) c.box('wood', OAK, x, 0.82, 0.23, 0.06, 0.6, 0.03);
    });
    w.wallAbs(p.x, p.z, W, D, -1, 1.05); w.wallAbs(p.x, p.z + D * 0.5 + 0.42, 0.8, 0.66, -1, 1.2);
    if (p.light && !E.lowfx) { const L = new THREE.PointLight(0xffd08a, 7, 7, 1.6); L.position.set(p.x + m * W * 0.36, 1.7, p.z + 0.1); w.add(L); w.lights.push(L); }
  },
});
