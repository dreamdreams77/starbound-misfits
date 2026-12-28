// The great station roof and the room underneath it: train-shed vaults, arcades and the hanging clock for the
// Concourse; steel drawers, a slab and tiled fittings for the mortuary.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, inZone } from './world.js';
import { group, sconce, IRON, DARK, BRASS, WOOD, WARM } from './scenery.js';
import { glowMat } from './models.js';
import { lampVolume } from './atmos.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const STEEL = 0xa9b4b2, STEEL2 = 0x7f8b8a, ENAMEL = 0xb9c4ba;
// Overhead ironwork is never lit from above, so it casts nothing: the hall keeps its floor light.
const overhead = (w, g) => { g.traverse(o => { if (o.isMesh) o.castShadow = false; }); w.add(g); return g; };
const pointLight = (w, x, y, z, c, i, d) => { const L = new THREE.PointLight(c, i, d, 1.6); L.position.set(x, y, z); w.add(L); w.lights.push(L); };
const glass = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });

Object.assign(PROPS, {
  vault(w, p) { // a barrel roof on lattice ribs: boarded at the sides, glazed along the crown. Runs along z, or along x with axis: 'x'
    const W = p.w / 2, y0 = p.y ?? 9, rise = p.rise ?? W * 0.8, L = p.d, n = Math.max(1, Math.round(L / (p.bay || 7))), S = E.lowfx ? 10 : 16;
    const pt = (i, k = 1) => { const a = PI * i / S; return V(-Math.cos(a) * W * k, y0 + Math.sin(a) * rise * (k < 1 ? k - 0.02 : 1), 0); };
    const lit = i => i >= S * 0.3 && i < S * 0.7, half = Math.ceil(n / 2);
    for (const [from, to] of n > 3 ? [[0, half], [half, n + 1]] : [[0, n + 1]]) {
      const g = group(q => {
        for (let j = from; j < to; j++) {
          const z = -L / 2 + j * L / n, r = q.at(0, 0, z), k = 1 - Math.min(0.09, 0.95 / W);
          for (let i = 0; i < S; i++) {
            const a = pt(i), b = pt(i + 1), c = pt(i, k), d = pt(i + 1, k);
            r.bar('plate', DARK, a, b, 0.34, 0.14); r.bar('plate', DARK, c, d, 0.3, 0.12);
            if (!E.lowfx) { r.bar('plate', IRON, a, d, 0.08); r.bar('plate', IRON, c, b, 0.08); } r.bar('plate', DARK, a, c, 0.1);
          }
          if (j === n) continue;
          const bay = q.at(0, 0, z + L / n / 2);
          for (let i = 0; i < S; i++) {
            const a = pt(i), b = pt(i + 1), m = a.clone().lerp(b, 0.5), len = a.distanceTo(b), tilt = Math.atan2(b.y - a.y, b.x - a.x);
            if (i) bay.box('plate', DARK, a.x, a.y, 0, 0.16, 0.24, L / n, 0, 0, tilt);
            if (!lit(i)) bay.box('wood', 0x8a6a50, m.x, m.y + 0.1, 0, len, 0.07, L / n, 0, 0, tilt);
            else if (!E.lowfx) for (const f of [0.17, 0.33, 0.5, 0.67, 0.83]) bay.box('plate', DARK, m.x, m.y, (f - 0.5) * L / n, len, 0.05, 0.05, 0, 0, tilt);
          }
        }
      });
      g.position.set(p.x, 0, p.z); if (p.axis === 'x') g.rotation.y = PI / 2; overhead(w, g);
    }
    // the glass itself, with a few panes gone where the roof is broken
    const pos = [], put = (...v) => pos.push(...v.flatMap(q => [q.x, q.y, q.z]));
    for (let j = 0; j < n; j++) for (let i = 0; i < S; i++) { if (!lit(i) || (p.broken && (i * 7 + j * 5) % 6 === 0)) continue;
      const a = pt(i), b = pt(i + 1), za = -L / 2 + j * L / n, zb = za + L / n; const A = V(a.x, a.y, za), B = V(b.x, b.y, za), C = V(b.x, b.y, zb), D = V(a.x, a.y, zb); put(A, B, C, A, C, D); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const pane = new THREE.Mesh(geo, glass(p.glass ?? 0x9fc0bc, p.glow ?? 0.3)); pane.position.set(p.x, 0.05, p.z); if (p.axis === 'x') pane.rotation.y = PI / 2; w.add(pane);
  },
  arcade(w, p) { // iron arches between the columns, along z, carrying the edge of a roof
    const zs = p.zs, y = p.y ?? 9;
    overhead(w, group(q => {
      const z0 = zs[0], z1 = zs[zs.length - 1], c = q.at(p.x, 0, 0);
      for (const dy of [-0.1, 0.75]) c.box('plate', DARK, 0, y + dy, (z0 + z1) / 2, 0.42, 0.16, z1 - z0);
      const m = Math.round((z1 - z0) / 1.1); for (let i = 0; i < m; i++) { const a = z0 + (z1 - z0) * i / m, b = z0 + (z1 - z0) * (i + 1) / m; c.bar('plate', IRON, V(0, y + (i % 2 ? 0.75 : -0.1), a), V(0, y + (i % 2 ? -0.1 : 0.75), b), 0.09); }
      for (let k = 0; k < zs.length - 1; k++) { const a = zs[k], b = zs[k + 1], r = (b - a) / 2 - 0.5, mid = (a + b) / 2, S = E.lowfx ? 8 : 14, at = (i, s) => V(0, y - 3.5 + Math.sin(PI * i / S) * 3.2 * s, mid - Math.cos(PI * i / S) * r * (s > 1 ? 1 : 0.93));
        for (let i = 0; i < S; i++) { c.bar('plate', DARK, at(i, 1.02), at(i + 1, 1.02), 0.3, 0.12); c.bar('plate', IRON, at(i, 0.88), at(i + 1, 0.88), 0.2, 0.08); if (i) c.bar('plate', IRON, at(i, 0.88), at(i, 1.02), 0.07); }
        for (const s of [-1, 1]) c.ring('plate', IRON, 0, y - 0.95, mid + s * (r - 1.05), 0.62, 0.05, { ry: PI / 2, seg: 18, ts: 4 }); }
    }));
  },
  lunette(w, p) { // the great fan window that closes the end of a vault, facing z
    const W = p.w / 2, y0 = p.y, H = p.h, N = E.lowfx ? 8 : 12;
    const s = new THREE.Shape(); s.moveTo(-W, 0); for (let i = 0; i <= 24; i++) s.lineTo(-Math.cos(PI * i / 24) * W, Math.sin(PI * i / 24) * H); s.lineTo(-W, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), glass(p.color ?? 0xb8d0c4, 0.42)); m.position.set(p.x, y0, p.z); w.add(m);
    const g = group(q => { const e = (t, k) => V(-Math.cos(t) * W * k, Math.sin(t) * H * k, 0);
      for (let i = 1; i < N; i++) { const t = PI * i / N; q.bar('plate', DARK, e(t, 0.24), e(t, 1), 0.12, 0.16); }
      for (const [k, th] of [[0.24, 0.2], [0.62, 0.12], [1, 0.4]]) for (let i = 0; i < 24; i++) q.bar('plate', DARK, e(PI * i / 24, k), e(PI * (i + 1) / 24, k), th, 0.24);
      q.box('plate', DARK, 0, 0, 0, W * 2, 0.4, 0.4); q.box('brass', BRASS, 0, 0.24, 0.12, W * 2, 0.06, 0.2); });
    g.position.set(p.x, y0, p.z); overhead(w, g);
  },
  hangclock(w, p) { // the station clock on its rod: a face each way in a carved gilt case
    const R = p.r || 1.7; for (const s of [0, PI]) PROPS.clock(w, { x: p.x, y: p.y, z: p.z + (s ? -0.24 : 0.24), r: R, rot: s, gears: false });
    const g = group(q => {
      q.cyl('brass', 0xc8a070, 0, 0, 0, R * 1.16, 0.4, { rx: PI / 2, seg: 40 });
      for (let i = 0; i < 20; i++) { const a = i * PI / 10; q.ball('brass', BRASS, Math.sin(a) * R * 1.22, Math.cos(a) * R * 1.22, 0, R * 0.1); }
      for (const v of [1, -1]) { for (const [x, y, r] of [[0, 1.4, 0.24], [-0.3, 1.32, 0.17], [0.3, 1.32, 0.17], [-0.55, 1.2, 0.12], [0.55, 1.2, 0.12]]) q.ring('brass', BRASS, x * R, v * y * R, 0, r * R, r * R * 0.34, { seg: 16 }); q.cyl('brass', BRASS, 0, v * R * 1.72, 0, R * 0.09, R * 0.42, { top: v > 0 ? 0.3 : 1 }); }
      q.cyl('plate', DARK, 0, (p.top - p.y + R * 1.7) / 2, 0, 0.07, p.top - p.y - R * 1.7, { seg: 8 });
    });
    g.position.set(p.x, p.y, p.z); overhead(w, g);
  },
  twinlamp(w, p) { // platform standard with a lantern either side
    const h = p.h || 4.4; w.kit.prop(p, inZone, q => {
      q.cyl('plate', DARK, 0, 0.3, 0, 0.3, 0.6, { seg: 8, top: 0.7 }); q.cyl('plate', IRON, 0, h / 2, 0, 0.09, h, { seg: 8, top: 0.8 }); q.box('plate', DARK, 0, h - 0.25, 0, 1.7, 0.08, 0.08); q.ball('brass', BRASS, 0, h + 0.08, 0, 0.12);
      for (const s of [-1, 1]) { const l = q.at(s * 0.85, h - 0.12, 0); l.cyl('plate', DARK, 0, 0.42, 0, 0.25, 0.16, { seg: 8, top: 0.25 }); l.cyl('lit', new THREE.Color(WARM).multiplyScalar(1.7), 0, 0.15, 0, 0.17, 0.4, { seg: 8, top: 1.25 }); l.cyl('brass', BRASS, 0, -0.07, 0, 0.18, 0.06, { seg: 8 }); for (const r of [0, PI]) l.halo(WARM, 0, 0.15, r ? -0.2 : 0.2, 2.2, 0.4, { ry: r }); }
    });
    w.circle(p.x, p.z, 0.36, -1, h); if (!E.lowfx) pointLight(w, p.x, (p.y || 0) + h - 0.3, p.z, 0xffa850, p.i ?? 26, 14);
  },
  tactile(w, p) { // the yellow line you are asked to stand behind
    const L = p.w, q = w.kit.pen(p.x, p.y || 0, p.z); q.box('flat', 0xa8843e, 0, 0.012, 0, L, 0.024, 0.62); q.box('stone', 0xb8b0a0, 0, 0.014, p.edge ?? -0.62, L, 0.028, 0.5);
    if (E.quality === 'high') for (let i = 0; i < L / 0.62; i++) q.box('flat', 0xbf9a4c, -L / 2 + 0.31 + i * 0.62, 0.03, 0, 0.44, 0.02, 0.46);
  },

  // ---------------------------------------------------------------- the mortuary
  drawers(w, p) { // refrigerated steel drawers, three high, with strap hinges, latches and card labels
    const n = p.n || 4, cw = 2.1, ch = 1.18, H = ch * 3 + 0.5, W = n * cw + 0.4;
    w.kit.prop(p, inZone, q => {
      q.box('steel', STEEL2, 0, H / 2, -0.5, W, H, 1); q.box('flat', 0x343c3c, 0, 0.1, 0.02, W, 0.2, 0.08); for (const y of [0.24, H - 0.05]) q.box('steel', STEEL, 0, y, 0.02, W + 0.08, 0.1, 0.12);
      for (let c = 0; c < n; c++) for (let r = 0; r < 3; r++) { const flip = c % 2 ? -1 : 1, d = q.at((c + 0.5 - n / 2) * cw, 0.34 + (r + 0.5) * ch, 0);
        d.box('flat', 0x2a3232, 0, 0, 0.01, 1.86, 1.06, 0.03); d.box('steel', STEEL, 0, 0, 0.06, 1.78, 0.98, 0.09); d.box('steel', 0xc6d0cc, 0, 0, 0.11, 1.62, 0.82, 0.02);
        for (const y of [-0.34, 0.34]) { d.box('steel', STEEL2, -flip * 0.82, y, 0.14, 0.42, 0.09, 0.05); d.cyl('steel', STEEL, -flip * 0.98, y, 0.13, 0.05, 0.16, { seg: 8 }); }
        d.box('steel', STEEL2, flip * 0.84, 0, 0.15, 0.26, 0.15, 0.06); d.box('steel', 0xd2dcd8, flip * 0.66, 0, 0.2, 0.46, 0.06, 0.05);
        d.box('brass', BRASS, 0, 0.32, 0.125, 0.4, 0.17, 0.02); d.box('flat', 0xe6dcc0, 0, 0.32, 0.138, 0.34, 0.11, 0.01); }
    });
    w.wallAbs(p.x, p.z - 0.44, W, 1.2, -1, H);
  },
  slab(w, p) { // post-mortem table: raised rim, drainage grille, pedestal
    w.kit.prop(p, inZone, q => {
      q.box('steel', STEEL2, 0, 0.09, 0, 1.25, 0.18, 1.5); q.box('steel', STEEL2, 0, 0.5, 0, 0.78, 0.72, 0.95); q.box('steel', STEEL, 0, 0.9, 0, 1.42, 0.09, 3.0);
      for (const s of [-1, 1]) { q.box('steel', 0xd0dad6, s * 0.74, 0.98, 0, 0.1, 0.16, 3.1); q.box('steel', 0xd0dad6, 0, 0.98, s * 1.52, 1.58, 0.16, 0.1); }
      for (let i = 0; i < 13; i++) q.box('flat', 0x29302f, -0.57 + i * 0.095, 0.951, 0.95, 0.04, 0.012, 0.62); q.cyl('flat', 0x29302f, 0, 0.95, -1.2, 0.09, 0.012, { seg: 14 }); q.box('steel', STEEL, 0, 0.95, 0.5, 1.36, 0.02, 0.04);
      q.rod('steel', STEEL, V(0.4, 0.6, 0.9), V(0.4, 0.88, 1.2), 0.035);
    });
    w.wallAbs(p.x, p.z, 1.6, 3.2, -1, 1.05);
  },
  surgical(w, p) { // twin theatre lamps on a ceiling post
    const y = p.y || 5; overhead(w, (() => { const g = group(q => {
      q.cyl('steel', STEEL2, 0, y - 0.06, 0, 0.42, 0.12, { seg: 20 }); q.cyl('steel', STEEL, 0, y - 0.75, 0, 0.07, 1.4, { seg: 10 }); q.cyl('steel', STEEL2, 0, y - 1.45, 0, 0.13, 0.36, { seg: 12 });
      for (const s of [-1, 1]) { q.rod('steel', STEEL, V(0, y - 1.45, 0), V(s * 1.35, y - 1.75, 0), 0.055); q.rod('steel', STEEL, V(s * 1.35, y - 1.6, 0), V(s * 1.35, y - 2.05, 0), 0.05);
        const h = q.at(s * 1.2, y - 2.15, 0, 0, 0, s * 0.22); h.cyl('steel', STEEL, 0, 0.08, 0, 0.62, 0.2, { seg: 24, top: 0.55 }); h.cyl('steel', STEEL2, 0, -0.04, 0, 0.64, 0.07, { seg: 24 }); h.cyl('steel', STEEL, 0, -0.2, 0, 0.035, 0.26, { seg: 8 });
        for (let i = 0; i < 6; i++) h.cyl('lit', new THREE.Color(0xf4f6e0).multiplyScalar(1.7), Math.cos(i * PI / 3) * 0.38, -0.085, Math.sin(i * PI / 3) * 0.38, 0.14, 0.02, { seg: 12 }); }
    }); g.position.set(p.x, 0, p.z); return g; })());
    for (const s of [-1, 1]) lampVolume(w, p.x + s * 1.2, y - 2.3, p.z, 0xe8f0dc, { h: y - 3.2, r: 1.3, strength: 0.1 });
    if (!E.lowfx) { const L = new THREE.SpotLight(0xf0f4e0, 22, 9, 0.75, 0.7, 1.4); L.position.set(p.x, y - 1.9, p.z); L.target.position.set(p.x, 0, p.z); w.add(L); w.add(L.target); }
  },
  washbench(w, p) { // enamel cupboards with a steel top, a sink and taps; wall cupboards above
    const W = p.w || 5; w.kit.prop(p, inZone, q => {
      q.box('flat', 0x3a4240, 0, 0.08, 0, W - 0.1, 0.16, 0.7); q.box('flat', ENAMEL, 0, 0.5, 0, W, 0.7, 0.82); q.box('steel', STEEL, 0, 0.9, 0.02, W + 0.06, 0.08, 0.92); q.box('steel', STEEL, 0, 1.02, -0.42, W, 0.2, 0.04);
      const n = Math.round(W / 0.62); for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n - W / 2, dw = W / n - 0.05; if (i % 4 === 3) for (const y of [0.27, 0.5, 0.73]) { q.box('flat', 0xc8d2c6, x, y, 0.42, dw, 0.19, 0.03); q.box('steel', STEEL2, x, y + 0.02, 0.46, 0.2, 0.03, 0.04); } else { q.box('flat', 0xc8d2c6, x, 0.5, 0.42, dw, 0.64, 0.03); q.box('steel', STEEL2, x + (i % 2 ? -1 : 1) * (dw / 2 - 0.08), 0.62, 0.46, 0.03, 0.2, 0.04); } }
      const s = q.at(p.sink ?? 0, 0.95, 0.04); s.box('flat', 0x3c4646, 0, 0, 0, 0.9, 0.02, 0.52); s.box('steel', STEEL2, 0, 0.004, 0, 0.74, 0.02, 0.4); s.cyl('steel', 0xd0dad6, 0, 0.18, -0.3, 0.025, 0.36, { seg: 8 }); s.ring('steel', 0xd0dad6, 0, 0.36, -0.18, 0.12, 0.024, { ry: PI / 2, arc: PI, seg: 14 }); for (const x of [-0.2, 0.2]) s.cyl('steel', 0xd0dad6, x, 0.06, -0.3, 0.05, 0.12, { seg: 8 });
      if (p.cupboards) for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.72 - W * 0.12; q.box('flat', ENAMEL, x, 2.55, -0.2, 0.72, 1.2, 0.44); q.box('flat', 0xc8d2c6, x, 2.55, 0.03, 0.66, 1.12, 0.03); q.box('steel', STEEL2, x + (i % 2 ? -0.24 : 0.24), 2.2, 0.06, 0.03, 0.22, 0.04); }
      if (p.mirror) { q.box('steel', STEEL2, 0, 2.2, -0.4, 1.9, 1.3, 0.06); q.box('steel', 0xdfe9e6, 0, 2.2, -0.365, 1.76, 1.16, 0.02); }
      const d = q.at(W * 0.42, 1.75, -0.34); d.box('flat', 0xc8d2c6, 0, 0, 0, 0.36, 0.5, 0.22); d.box('flat', 0xe8e4d4, 0, -0.32, 0.02, 0.2, 0.14, 0.01);
    });
    const t = Math.abs(Math.sin(p.rot || 0)) > 0.5; w.wallAbs(p.x, p.z, t ? 0.95 : W, t ? W : 0.95, -1, 2);
  },
  steeldoor(w, p) { // cold-room door in a frame, with a wheel latch and a frosted light
    w.kit.prop(p, inZone, q => { q.box('steel', STEEL2, 0, 1.45, 0, 1.9, 2.9, 0.16); q.box('steel', STEEL, 0, 1.4, 0.08, 1.6, 2.66, 0.1); q.box('steel', 0xc6d0cc, 0, 1.4, 0.14, 1.44, 2.5, 0.02); for (const y of [0.55, 2.25]) q.box('steel', STEEL2, -0.62, y, 0.17, 0.5, 0.12, 0.05); q.ring('steel', 0xd0dad6, 0.48, 1.25, 0.24, 0.16, 0.025, { seg: 18 }); q.cyl('steel', STEEL, 0.48, 1.25, 0.18, 0.04, 0.12, { rx: PI / 2, seg: 8 }); q.box('lit', new THREE.Color(0xd8f0e0).multiplyScalar(1.1), 0, 2.02, 0.156, 0.6, 0.3, 0.01); q.halo(0xd8f0e0, 0, 2.02, 0.2, 1.6, 0.35); });
  },
  trolley(w, p) { // two-tier instrument trolley with labelled bags
    w.kit.prop(p, inZone, q => { for (const x of [-0.42, 0.42]) for (const z of [-0.26, 0.26]) { q.cyl('steel', STEEL, x, 0.5, z, 0.022, 0.86, { seg: 6 }); q.cyl('flat', 0x222626, x, 0.06, z, 0.06, 0.04, { rx: PI / 2, seg: 10 }); } for (const y of [0.3, 0.88]) q.box('steel', STEEL, 0, y, 0, 0.94, 0.04, 0.6); for (const z of [-0.29, 0.29]) q.box('steel', STEEL2, 0, 0.96, z, 0.94, 0.03, 0.02);
      for (const [x, y, z, c] of [[-0.25, 0.97, 0, 0xb89a68], [0.05, 0.96, 0.08, 0xa08458], [0.29, 0.98, -0.05, 0xc4a878], [-0.12, 0.4, 0, 0xa88c60], [0.2, 0.39, 0.03, 0xb89a68]]) { q.box('flat', c, x, y, z, 0.24, 0.16, 0.3, x); q.box('flat', 0xe8dfc4, x, y + 0.085, z, 0.12, 0.01, 0.08, x); } });
    w.circle(p.x, p.z, 0.55, -1, 1.2);
  },
  tileceiling(w, p) { // suspended ceiling with light panels; only its underside is drawn, so the camera can sit above it
    const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#59635f'; k.fillRect(0, 0, 128, 128); k.strokeStyle = '#2c3432'; k.lineWidth = 5; k.strokeRect(0, 0, 128, 128); for (let i = 0; i < 90; i++) { k.fillStyle = `rgba(20,28,26,${0.1 + (i % 5) * 0.05})`; k.fillRect((i * 37) % 124, (i * 71) % 124, 2, 2); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(p.w / 1.4, p.d / 1.4);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.rotation.x = PI / 2; m.position.set(p.x, p.y, p.z); w.add(m);
    for (const [x, z, on] of p.panels || []) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.36), glowMat(0xe4f0e4, on === 0 ? 0.25 : 1.25)); l.rotation.x = PI / 2; l.position.set(x, p.y - 0.02, z); w.add(l); if (on !== 0 && !E.lowfx) pointLight(w, x, p.y - 0.5, z, 0xd4e8dc, 9, 11); if (on === 2) w.updaters.push((dt, s) => { l.visible = Math.sin(s * 31) * Math.sin(s * 2.3) > -0.55; }); }
  },
});
