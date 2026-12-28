// The Kiln furnace: a riveted blast furnace on a brick hearth, its stacks, stagings, coal chutes and shed roof.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, inZone } from './world.js';
import { group, IRON, DARK, BRASS } from './scenery.js';
import { matFor } from './textures.js';
import { glowMat } from './models.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const RUSTY = 0xa8a49c, BRICK = 0xd0c0b0, STONE = 0xa8a090, COAL = 0x1c1a1a;
const rng = (x, z) => { let s = Math.abs(Math.round(x * 131 + z * 977)) % 2147483646 + 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const overhead = (w, g) => { g.traverse(o => { if (o.isMesh) o.castShadow = false; }); w.add(g); return g; };
const wheel = (q, r, col = 0x8a3a26) => { q.ring('plate', col, 0, 0, 0, r, r * 0.12, { seg: 18 }); for (let i = 0; i < 3; i++) q.box('plate', col, 0, 0, 0, r * 2, r * 0.13, r * 0.13, 0, 0, i * PI / 3); q.cyl('brass', BRASS, 0, 0, 0.04, r * 0.18, 0.12, { rx: PI / 2, seg: 8 }); };
// A pipe through a list of points, with a ball at each bend and bolted collars.
function run(q, pts, r, cls = 'rust', col = RUSTY) {
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a).normalize(), k = r * 1.1; q.rod(cls, col, a, b, r, 14); if (i) q.ball(cls, col, a.x, a.y, a.z, r * 1.04); for (const [c, s] of [[a, k], [b, -k]]) q.rod('plate', IRON, c.clone().addScaledVector(d, s - 0.07), c.clone().addScaledVector(d, s + 0.07), r * 1.24, 14); }
}
const heap = (q, R, w, d, h, n) => { for (let i = 0; i < n; i++) { const x = (R() - .5) * w, z = (R() - .5) * d, k = 1 - Math.max(Math.abs(x) / w, Math.abs(z) / d) * 1.7; q.geo('plate', new THREE.OctahedronGeometry(1, 0), new THREE.Color(COAL).multiplyScalar(0.9 + R() * 1.4), x, h * Math.max(0, k), z, R() * 3, R() * 3, 0, 0.13 + R() * 0.1); } };
function ringwalk(q, y, r, wide = 0.95) { // a round catwalk with its handrail
  const n = E.lowfx ? 16 : 26; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, s = q.at(Math.sin(a) * (r + wide / 2), y, Math.cos(a) * (r + wide / 2), a), L = TAU * (r + wide) / n; s.box('plate', IRON, 0, 0, 0, L + 0.04, 0.1, wide); s.box('plate', DARK, 0, -0.1, wide / 2, L + 0.04, 0.26, 0.07); for (const h of [0.5, 1.0]) s.box('plate', IRON, 0, h, wide / 2 - 0.05, L + 0.03, 0.05, 0.05); s.box('plate', IRON, L / 2, 0.5, wide / 2 - 0.05, 0.05, 1.0, 0.05); if (i % 2) s.bar('plate', DARK, V(0, -0.1, wide * 0.4), V(0, -0.95, -wide * 0.5), 0.12); }
}

Object.assign(PROPS, {
  blastfurnace(w, p) {
    const R = p.r || 5.2, seg = E.lowfx ? 20 : 32, y1 = 4.4;
    // the shell: height, radius below, radius above
    const shell = [[y1, 8, R * 0.98, R * 0.8], [8, 11.2, R * 0.8, R * 0.62], [11.2, 14.2, R * 0.62, R * 0.38], [14.2, 15.6, R * 0.38, R * 0.3]];
    w.kit.prop(p, inZone, q => {
      q.cyl('stone', STONE, 0, 0.5, 0, R + 0.35, 1, { seg }); q.cyl('brick', BRICK, 0, y1 / 2, 0, R + 0.1, y1, { seg }); q.cyl('plate', IRON, 0, y1 + 0.05, 0, R + 0.3, 0.36, { seg });
      for (const [a, b, r0, r1] of shell) { q.cyl('rust', RUSTY, 0, (a + b) / 2, 0, r0, b - a, { seg, top: r1 / r0 }); q.cyl('plate', IRON, 0, b, 0, r1 + 0.09, 0.22, { seg }); const n = E.quality === 'high' ? 40 : E.lowfx ? 0 : 20; for (let i = 0; i < n; i++) { const t = i / n * TAU; for (const [yy, r] of [[a + 0.35, r0 - (r0 - r1) * 0.35 / (b - a)], [b - 0.35, r1 + (r0 - r1) * 0.35 / (b - a)]]) q.geo('plate', new THREE.OctahedronGeometry(1, 0), IRON, Math.sin(t) * (r + 0.02), yy, Math.cos(t) * (r + 0.02), 0, 0, 0, 0.055); } for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU; q.bar('plate', IRON, V(Math.sin(t) * (r0 + 0.02), a, Math.cos(t) * (r0 + 0.02)), V(Math.sin(t) * (r1 + 0.02), b, Math.cos(t) * (r1 + 0.02)), 0.16, 0.08); } }
      q.cyl('plate', IRON, 0, 15.7, 0, R * 0.36, 0.3, { seg }); q.ring('rust', RUSTY, 0, 5.9, 0, R + 0.35, 0.24, { rx: PI / 2, seg: 40, ts: 8 }); ringwalk(q, 7.3, R * 0.84); ringwalk(q, 12.6, R * 0.52, 0.8);
      const f = q.at(0, 0, R + 0.02); // the hearth: a brick arch, iron doors, and bars with the fire behind them
      f.box('brick', BRICK, 0, 1.8, -0.35, 5.0, 3.6, 1.1); for (const s of [-1, 1]) { f.box('stone', STONE, s * 2.2, 0.55, 0.3, 1.0, 1.1, 0.7); f.box('brick', BRICK, s * 2.1, 1.7, 0.22, 0.6, 1.4, 0.5); }
      const N = 17; for (let i = 0; i < N; i++) { const a = PI * (i + 0.5) / N; f.box('brick', new THREE.Color(BRICK).multiplyScalar(i % 2 ? 1 : 0.82), Math.cos(a) * 2.1, 2.3 + Math.sin(a) * 1.75, 0.24, 0.62, 0.4, 0.5, 0, 0, a); } f.box('stone', STONE, 0, 4.12, 0.3, 0.5, 0.72, 0.6);
      const arch = new THREE.Shape(); arch.moveTo(-1.8, 0); arch.lineTo(1.8, 0); arch.lineTo(1.8, 2.3); arch.absellipse(0, 2.3, 1.8, 1.45, 0, PI, false); f.geo('rust', new THREE.ExtrudeGeometry(arch, { depth: 0.12, bevelEnabled: false, curveSegments: 14 }), 0x9a8478, 0, 0.12, 0.24); f.box('plate', DARK, 0, 1.85, 0.4, 0.09, 3.6, 0.08);
      for (const s of [-1, 1]) { for (const y of [0.35, 1.45, 2.5]) { f.box('plate', IRON, s * 1.05, y, 0.41, 1.5, 0.15, 0.08); f.cyl('plate', IRON, s * 1.78, y, 0.42, 0.09, 0.34, { seg: 8 }); } f.box('plate', DARK, s * 0.9, 0.9, 0.38, 1.4, 0.74, 0.03); } f.box('plate', IRON, 0, 2.0, 0.52, 1.5, 0.12, 0.12); for (const s of [-1, 1]) f.box('plate', IRON, s * 0.6, 2.0, 0.48, 0.16, 0.42, 0.2);
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) f.box('plate', DARK, s * 0.9 + (i / 6 - 0.5) * 1.24, 0.9, 0.46, 0.075, 0.68, 0.05); f.halo(0xff9040, 0, 1.0, 1.0, 5.5, 0.35, { sy: 4 }); f.halo(0xff8a40, 0, 0.03, 3.0, 8, 0.25, { rx: -PI / 2, sy: 7 });
      // gauge and water pipe at the left of the doors, a ladder at the right
      const g = q.at(Math.sin(-0.62) * (R + 0.25), 0, Math.cos(-0.62) * (R + 0.25), -0.62); run(g, [V(0, 0.1, 0.2), V(0, 3.9, 0.2), V(0.3, 5.0, -0.3)], 0.11, 'brass', 0xb08a5a); g.cyl('brass', BRASS, 0, 2.5, 0.4, 0.34, 0.16, { rx: PI / 2, seg: 20 }); g.cyl('lit', 0xcfc6a8, 0, 2.5, 0.49, 0.28, 0.01, { rx: PI / 2, seg: 20 }); g.box('plate', DARK, 0.06, 2.56, 0.505, 0.03, 0.24, 0.01, 0, 0, -0.7); wheel(g.at(0, 1.5, 0.42), 0.34);
      const l = q.at(Math.sin(0.72) * (R + 0.5), 0, Math.cos(0.72) * (R + 0.5), 0.72); for (const s of [-0.26, 0.26]) l.bar('plate', IRON, V(s, 0, 0.35), V(s, 7.3, -0.55), 0.07); for (let y = 0.3; y < 7.2; y += 0.38) l.box('plate', IRON, 0, y, 0.35 - 0.9 * y / 7.3, 0.52, 0.05, 0.05);
      for (const s of [-1, 1]) { run(q, [V(s * R * 0.5, 10.4, 1.2), V(s * 7.6, 10.4, 1.2), V(s * 7.6, 4.9, 1.2)], 0.68); const h = q.at(s * R * 0.74, 9.2, -0.2, s * PI / 2); h.cyl('plate', IRON, 0, 0, 0.0, 0.95, 0.7, { rx: PI / 2, seg: 20 }); h.cyl('lit', new THREE.Color(0xffe0b0).multiplyScalar(2.2), 0, 0, 0.37, 0.72, 0.02, { rx: PI / 2, seg: 20 }); h.halo(0xff8a3a, 0, 0, 0.6, 5, 0.55); }
      const r = q.at(0, 9.7, R * 0.72); r.cyl('plate', IRON, 0, 0, 0, 0.62, 0.2, { rx: PI / 2 - 0.2, seg: 22 }); r.cyl('rust', RUSTY, 0, 0, 0.12, 0.44, 0.1, { rx: PI / 2 - 0.2, seg: 20 });
    });
    const fire = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), glowMat(0xffa040, 2)); fire.position.set(p.x, 0.9, p.z + R + 0.42); w.add(fire);
    const L = new THREE.PointLight(0xffa860, p.i ?? 60, 30, 1.5); L.position.set(p.x, 2.4, p.z + R + 3.4); w.add(L);
    w.updaters.push((dt, t) => { const k = 2.0 + Math.sin(t * 5) * 0.3 + Math.sin(t * 13) * 0.16; fire.material.color.setRGB(k, k * 0.46, k * 0.12); L.intensity = (p.i ?? 60) * (0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 5) * 0.08); });
    w.circle(p.x, p.z, R + 0.4, -1, 16); w.wallAbs(p.x, p.z + R - 0.1, 5.2, 1.2, -1, 5);
  },
  brickstack(w, p) { // a round brick chimney going up through the roof
    const r = p.r || 1.7, h = p.h || 24; w.kit.prop(p, inZone, q => { q.cyl('stone', STONE, 0, 0.6, 0, r * 1.25, 1.2, { seg: 20 }); q.cyl('brick', BRICK, 0, h / 2, 0, r * 1.08, h, { seg: 24, top: 0.84 }); for (let y = 4; y < h; y += 4.5) q.cyl('plate', IRON, 0, y, 0, r * (1.1 - 0.17 * y / h) + 0.05, 0.22, { seg: 24 }); }); w.circle(p.x, p.z, r * 1.25, -1, h);
  },
  staging(w, p) { // a steel platform with a tank and a hopper; coal slides down a chute into a cart. side: 1 or -1
    const s = p.side || 1, R = rng(p.x, p.z), h = 4.6, W = 6, D = 6;
    w.kit.prop(p, inZone, q => {
      q.box('plate', IRON, 0, h, 0, W, 0.16, D); for (const x of [-1, 1]) q.box('plate', DARK, x * W / 2, h - 0.16, 0, 0.14, 0.4, D); for (const z of [-1, 1]) q.box('plate', DARK, 0, h - 0.16, z * D / 2, W, 0.4, 0.14);
      for (const x of [-1, 1]) for (const z of [-1, 1]) { const c = q.at(x * (W / 2 - 0.25), 0, z * (D / 2 - 0.25)); c.box('rust', RUSTY, 0, h / 2, 0, 0.14, h, 0.44); for (const k of [-0.2, 0.2]) c.box('rust', RUSTY, 0, h / 2, k, 0.44, h, 0.08); c.box('plate', DARK, 0, 0.06, 0, 0.7, 0.12, 0.7); c.rivets(0, 0.4, 0.26, 0, h - 0.4, 0.26, 9); c.bar('plate', IRON, V(0, h - 1.2, 0), V(-x * 1.1, h - 0.3, 0), 0.14); }
      for (const y of [0.55, 1.08]) { q.box('plate', IRON, 0, h + y, D / 2 - 0.08, W, 0.05, 0.05); q.box('plate', IRON, s * (W / 2 - 0.08), h + y, 0, 0.05, 0.05, D); } for (let i = 0; i <= 6; i++) { q.box('plate', IRON, (i / 6 - 0.5) * (W - 0.1), h + 0.55, D / 2 - 0.08, 0.06, 1.1, 0.06); q.box('plate', IRON, s * (W / 2 - 0.08), h + 0.55, (i / 6 - 0.5) * (D - 0.1), 0.06, 1.1, 0.06); }
      const t = q.at(s * 1.3, h, -1.2); t.cyl('rust', RUSTY, 0, 1.7, 0, 1.15, 3.2, { seg: 20 }); t.ball('rust', RUSTY, 0, 3.3, 0, 1.15, 0.6); for (const y of [0.5, 1.7, 2.9]) t.cyl('plate', IRON, 0, y, 0, 1.2, 0.16, { seg: 20 }); run(t, [V(0, 3.8, 0), V(0, 4.9, 0), V(s * 4, 4.9, 0)], 0.26); wheel(q.at(-s * 1.4, h + 1.7, 1.9), 0.6); q.cyl('rust', RUSTY, -s * 1.4, h + 0.9, 1.6, 0.16, 1.8, { seg: 10 });
      const c = q.at(0, 0, 1.2); c.cyl('rust', RUSTY, 0, h - 1.2, 0, 0.7, 1.9, { seg: 4, ry: PI / 4, top: 1.9 }); const a = V(0, 3.0, 0.3), b = V(0, 1.75, 3.0); c.bar('rust', RUSTY, a, b, 1.1, 0.1); for (const x of [-0.55, 0.55]) c.bar('rust', RUSTY, a.clone().add(V(x, 0.2, 0)), b.clone().add(V(x, 0.2, 0)), 0.08, 0.5);
      for (const x of [-0.5, 0.5]) c.box('plate', IRON, x, 0.95, 2.5, 0.12, 1.9, 0.12); const n = E.lowfx ? 24 : 60; for (let i = 0; i < n; i++) { const k = R(); c.geo('plate', new THREE.OctahedronGeometry(1, 0), new THREE.Color(COAL).multiplyScalar(0.9 + R() * 1.4), (R() - .5) * 0.8, 3.18 - 1.25 * k, 0.3 + 2.7 * k, R() * 3, R() * 3, 0, 0.12 + R() * 0.08); }
    });
    for (const x of [-1, 1]) for (const z of [-1, 1]) w.wallAbs(p.x + x * (W / 2 - 0.25), p.z + z * (D / 2 - 0.25), 0.6, 0.6, -1, h); w.wallAbs(p.x, p.z + 2.9, 1.4, 3.2, -1, 3); w.wallAbs(p.x, p.z + 1.2, 1.5, 1.5, -1, h);
  },
  coalcart(w, p) { // a tub of coal on four wheels
    const R = rng(p.x, p.z); w.kit.prop(p, inZone, q => {
      const g = new THREE.CylinderGeometry(1, 0.74, 1, 4, 1).rotateY(PI / 4); q.geo('wood', g, 0xa07c62, 0, 0.95, 0, 0, 0, 0, 1.0, 0.95, 1.35); for (const y of [0.55, 1.4]) q.geo('plate', g, IRON, 0, y, 0, 0, 0, 0, y > 1 ? 1.04 : 0.86, 0.1, y > 1 ? 1.4 : 1.16); q.box('flat', 0x0c0b0b, 0, 1.44, 0, 1.36, 0.02, 1.8);
      for (const x of [-1, 1]) for (const z of [-1, 1]) q.cyl('plate', IRON, x * 0.62, 0.3, z * 0.6, 0.3, 0.12, { rz: PI / 2, seg: 14 }); heap(q.at(0, 1.42, 0), R, 1.4, 1.9, 0.5, E.lowfx ? 24 : 70); for (let i = 0; i < 6; i++) q.geo('plate', new THREE.OctahedronGeometry(1, 0), COAL, (R() - .5) * 2.8, 0.06, (R() - .5) * 3.2, R(), R(), 0, 0.1);
    }); w.wallAbs(p.x, p.z, 1.6, 2.1, -1, 1.7);
  },
  shedroof(w, p) { // pitched iron roof on trusses, ridge along z; only its underside is drawn
    const W = p.w / 2, H = p.rise, L = Math.hypot(W, H), a = Math.atan2(H, W), n = Math.round(p.d / 6.5);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L, p.d), matFor('plate', L / 5, p.d / 5, { color: 0x6a5c54 })); m.rotation.set(PI / 2, s * a, 0); m.position.set(p.x + s * W / 2, p.y + H / 2, p.z); w.add(m); }
    overhead(w, group(q => { const r = q.at(p.x, p.y, p.z); for (let i = 0; i <= n; i++) { const t = r.at(0, -0.1, (i / n - 0.5) * p.d); t.bar('plate', DARK, V(-W, 0, 0), V(W, 0, 0), 0.26, 0.3); t.bar('plate', DARK, V(0, 0, 0), V(0, H, 0), 0.16); for (const s of [-1, 1]) { t.bar('plate', DARK, V(s * W, 0, 0), V(0, H, 0), 0.26, 0.3); for (const k of [0.33, 0.66]) { t.bar('plate', IRON, V(s * W * k, 0, 0), V(s * W * k, H * (1 - k), 0), 0.13); t.bar('plate', IRON, V(s * W * k, 0, 0), V(s * W * (k - 0.33), H * (1.33 - k), 0), 0.11); } } } for (const s of [-1, 1]) for (const k of [0.25, 0.5, 0.75]) r.bar('plate', DARK, V(s * W * k, H * (1 - k) - 0.1, -p.d / 2), V(s * W * k, H * (1 - k) - 0.1, p.d / 2), 0.16); }));
  },
  wallwalk(w, p) { // an iron gallery along a side wall, with pipes under it. side: which way it faces in x
    const s = p.side; overhead(w, group(q => { const r = q.at(p.x, p.y, p.z); r.box('plate', IRON, 0, 0, 0, 2.2, 0.14, p.d); r.box('plate', DARK, s * 1.1, -0.08, 0, 0.12, 0.42, p.d); for (const y of [0.55, 1.08]) r.box('plate', IRON, s * 1.05, y, 0, 0.05, 0.05, p.d); const n = Math.round(p.d / 1.6); for (let i = 0; i <= n; i++) { const z = (i / n - 0.5) * p.d; r.box('plate', IRON, s * 1.05, 0.55, z, 0.06, 1.1, 0.06); if (i % 3 === 0) r.bar('plate', DARK, V(s * 1.0, -0.1, z), V(-s * 1.0, -1.7, z), 0.16); } run(r, [V(-s * 0.7, -0.6, -p.d / 2), V(-s * 0.7, -0.6, p.d / 2)], 0.26); run(r, [V(-s * 0.75, -1.4, -p.d / 2), V(-s * 0.75, -1.4, p.d / 2)], 0.16, 'brass', 0xb08a5a); }));
  },
  gatewall(w, p) { // brick over an entrance, with an iron lintel and a dark passage beyond
    w.kit.prop(p, inZone, q => { q.box('brick', BRICK, 0, (p.h + p.top) / 2, 0, p.w, p.top - p.h, 0.6); q.box('plate', IRON, 0, p.h, 0, p.w + 0.6, 0.5, 0.8); q.rivets(-p.w / 2, p.h, -0.42, p.w / 2, p.h, -0.42, 12); for (const s of [-1, 1]) { q.box('plate', IRON, s * (p.w / 2 + 0.1), p.h / 2, 0, 0.34, p.h, 0.8); q.box('brick', 0x6a5a50, s * (p.w / 2 + 0.2), p.h / 2, 2, 0.4, p.h, 4); } q.box('plate', DARK, 0, p.h + 0.1, 2, p.w + 0.8, 0.2, 4); q.box('flat', 0x0c0806, 0, p.h / 2, 3.9, p.w + 0.6, p.h, 0.1); });
    for (const s of [-1, 1]) w.wallAbs(p.x + s * (p.w / 2 + 0.2), p.z + 2, 0.4, 4, -1, p.h); w.wallAbs(p.x, p.z + 3.4, p.w, 0.6, -1, p.h);
  },
});
