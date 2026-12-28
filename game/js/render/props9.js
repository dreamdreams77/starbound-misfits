// The night market at Penumbra: gothic house fronts, towers, arched bridges over the street, and a fountain.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, inZone } from './world.js';
import { DARK, STONE, WARM, BRASS, archWindow, sconce } from './scenery.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const PALE = 0xb8a890, TILE = 0x8a4a38, OAK = 0x6a4c38, CLOTHS = [0x8a3a34, 0x4a6a5a, 0x8a6a38, 0x4a4a72, 0x7a4a5a];
const rng = (x, z) => { let s = Math.abs(Math.round(x * 131 + z * 977)) % 2147483646 + 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const turned = p => Math.abs(Math.sin(p.rot || 0)) > 0.5;
const ink = new THREE.Color(0x05090a);

// A pointed window: two tall lights under a gothic head.
function lancet(q, w, h, lit) {
  const s = new THREE.Shape(), k = w / 2, y = h - w * 0.95; const path = (S, g) => { S.moveTo(-k - g, -g); S.lineTo(k + g, -g); S.lineTo(k + g, y); S.quadraticCurveTo(k + g, h - w * 0.3, 0, h + g * 1.5); S.quadraticCurveTo(-k - g, h - w * 0.3, -k - g, y); S.lineTo(-k - g, -g); };
  path(s, w * 0.18); const hole = new THREE.Path(); path(hole, 0); s.holes.push(hole); q.geo('stone', new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false, curveSegments: 5 }), STONE);
  const g = new THREE.Shape(); path(g, 0); const pane = new THREE.ShapeGeometry(g, 5), P = pane.attributes.position, U = pane.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + 0.5, P.getY(i) / h);
  q.geo('pane', pane, lit > 0 ? new THREE.Color(1, 0.86, 0.62).multiplyScalar(lit) : ink, 0, 0, 0.05); q.box('stone', STONE, 0, y / 2, 0.12, w * 0.1, y, 0.12); if (!E.lowfx) q.ring('stone', STONE, 0, y + w * 0.12, 0.12, w * 0.2, w * 0.05, { seg: 12, ts: 4 });
  if (lit > 0.4) q.halo(WARM, 0, h * 0.5, 0.5, w * 3, 0.14 * lit, { sy: h * 1.7 });
}
function pinnacle(q, r, h) { q.box('stone', STONE, 0, h * 0.2, 0, r * 2, h * 0.4, r * 2); q.cyl('stone', STONE, 0, h * 0.7, 0, r * 1.3, h * 0.6, { seg: 4, ry: PI / 4, top: 0.04 }); q.box('stone', STONE, 0, h * 0.4, 0, r * 2.6, 0.12, r * 2.6); }
function balustrade(q, a, b, y) { const L = b - a, n = Math.max(2, Math.round(L / (E.lowfx ? 0.9 : 0.45))); q.box('stone', STONE, (a + b) / 2, y + 0.06, 0, L, 0.14, 0.34); q.box('stone', STONE, (a + b) / 2, y + 0.92, 0, L, 0.16, 0.36); for (let i = 0; i <= n; i++) q.cyl('stone', STONE, a + L * i / n, y + 0.5, 0, i % 6 ? 0.08 : 0.17, 0.76, { seg: i % 6 ? 6 : 4, ry: PI / 4 }); }
function hangLantern(q, arm) { // a big glazed lantern on a scrolled iron arm; origin on the wall
  q.box('plate', DARK, 0, 0, arm / 2, 0.06, 0.07, arm); q.box('plate', DARK, 0, -0.3, 0.03, 0.1, 0.9, 0.06); q.ring('plate', DARK, 0, -0.32, 0.36, 0.28, 0.03, { ry: PI / 2, seg: 14, ts: 4 }); q.ring('plate', DARK, 0, -0.16, arm - 0.3, 0.13, 0.024, { ry: PI / 2, seg: 12, ts: 4 });
  const l = q.at(0, -0.2, arm - 0.05); l.cyl('plate', DARK, 0, 0, 0, 0.03, 0.3, { seg: 5 }); l.cyl('plate', DARK, 0, -0.26, 0, 0.27, 0.24, { seg: 6, top: 0.15 }); l.cyl('lit', new THREE.Color(WARM).multiplyScalar(1.9), 0, -0.66, 0, 0.15, 0.52, { seg: 6, top: 1.4 }); l.cyl('plate', DARK, 0, -0.95, 0, 0.17, 0.08, { seg: 6 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; l.bar('plate', DARK, V(Math.sin(a) * 0.23, -0.38, Math.cos(a) * 0.23), V(Math.sin(a) * 0.17, -0.93, Math.cos(a) * 0.17), 0.03); }
  for (const r of [0, PI / 2]) l.halo(WARM, 0, -0.6, 0, 3, 0.42, { ry: r });
}
const boards = new Map();
function board(text) { // a painted board with hand lettering
  if (boards.has(text)) return boards.get(text); const c = document.createElement('canvas'); c.width = 512; c.height = 144; const g = c.getContext('2d'); g.fillStyle = '#b89a6c'; g.fillRect(0, 0, 512, 144); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,38,20,${0.04 + (i * 7 % 5) * 0.02})`; g.fillRect((i * 97) % 512, (i * 53) % 144, 90, 2); } g.strokeStyle = '#3a2618'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 132);
  g.fillStyle = '#20140c'; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 74; do g.font = `bold ${z}px serif`; while (g.measureText(text).width > 456 && (z -= 3) > 20); g.fillText(text, 256, 76); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; boards.set(text, t); return t;
}
function signboard(w, text, x, y, z, ry, W = 2.6) { const t = board(text), m = new THREE.Mesh(new THREE.PlaneGeometry(W, W * 0.28), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 })); m.position.set(x, y, z); m.rotation.y = ry; w.add(m); }

Object.assign(PROPS, {
  gothichouse(w, p) { // tall stone house, front at +z: arches, corbels, tiled roof. sign, lantern, cloth, both (windows at the back)
    const W = p.w || 6.4, D = p.d || 3.4, H = p.h || 7.6, F = D / 2, R = rng(p.x, p.z), lit = p.lit ?? 1, far = !!p.far, m = p.flip ? -1 : 1;
    w.kit.prop(p, inZone, q => {
      q.box('stone', PALE, 0, H / 2, 0, W, H, D); if (p.base) q.box('stone', 0x9a8c78, 0, -p.base / 2, 0, W, p.base, D);
      const n = Math.round(W / 0.62);
      for (const f of p.both ? [1, -1] : [1]) { const k = f > 0 ? q : q.at(0, 0, 0, PI); k.box('stone', STONE, 0, 3.35, F + 0.06, W + 0.1, 0.24, 0.26); k.box('stone', STONE, 0, H - 0.1, F + 0.18, W + 0.3, 0.3, 0.5); for (let i = 0; i < n && !E.lowfx; i++) k.box('stone', STONE, (i + 0.5 - n / 2) * W / n, H - 0.42, F + 0.12, 0.2, 0.38, 0.32); for (const s of [-1, 1]) for (let y = 0.35, i = 0; y < H - 0.6; y += 0.62, i++) k.box('stone', STONE, s * (W / 2 - (i % 2 ? 0.2 : 0.28)), y, F + 0.02, i % 2 ? 0.44 : 0.6, 0.54, 0.1); }
      const wins = W > 5 ? [-0.32, 0, 0.32] : [-0.25, 0.25]; for (const x of wins) { archWindow(q.at(x * W, 4.2, F), 0.95, 2.1, R() < 0.62 ? lit * (0.7 + R() * 0.35) : 0); if (H > 10) archWindow(q.at(x * W, 7.6, F), 0.9, 1.9, R() < 0.5 ? lit * 0.8 : 0); if (p.both) archWindow(q.at(x * W, 4.2, -F, PI), 0.95, 2.1, R() < 0.5 ? lit * 0.8 : 0); }
      if (!far) { const d = q.at(-m * W * 0.24, 0, F); d.geo('stone', new THREE.TorusGeometry(0.72, 0.16, 4, 12, PI), STONE, 0, 1.75, 0.05); for (const s of [-1, 1]) d.box('stone', STONE, s * 0.72, 0.88, 0.05, 0.3, 1.76, 0.3); d.cyl('wood', OAK, 0, 1.72, 0, 0.62, 0.16, { rx: PI / 2, seg: 18 }); d.box('wood', OAK, 0, 0.88, 0, 1.2, 1.76, 0.16); d.ball('brass', BRASS, 0.36, 1, 0.12, 0.05); d.box('stone', STONE, 0, 0.08, 0.3, 1.7, 0.16, 0.6); archWindow(q.at(m * W * 0.2, 0.95, F), 1.5, 1.9, lit * 0.95); }
      // roof: tiles sloping to the street, ragged at the eaves
      const rise = p.rise ?? 1.9, half = F + 0.55, a = Math.atan2(rise, half), L = Math.hypot(rise, half); for (const f of [1, -1]) { const r = q.at(0, H + rise / 2 + 0.05, f * half / 2, 0, f * a); r.box('slab', TILE, 0, 0, 0, W + 0.5, 0.12, L); if (!far && !E.lowfx) for (let j = 0; j < 6; j++) r.box('slab', new THREE.Color(TILE).multiplyScalar(j % 2 ? 0.8 : 1.05), 0, 0.08, (j / 5 - 0.5) * (L - 0.3), W + 0.56, 0.06, 0.36, 0, f * 0.1); }
      for (const s of [-1, 1]) { const g = new THREE.Shape(); g.moveTo(-F, 0); g.lineTo(F, 0); g.lineTo(0, rise * F / half); g.lineTo(-F, 0); q.geo('stone', new THREE.ExtrudeGeometry(g, { depth: 0.2, bevelEnabled: false }), PALE, s * (W / 2 - 0.1) - 0.1, H, 0, 0, PI / 2, 0); } q.box('slab', 0x5a342a, 0, H + rise + 0.1, 0, W + 0.55, 0.18, 0.3); q.box('stone', PALE, m * W * 0.3, H + rise * 0.8, 0, 0.8, 2.2, 0.7); for (const x of [-0.18, 0.18]) q.cyl('stone', 0x9a6a50, m * W * 0.3 + x, H + rise * 0.8 + 1.3, 0, 0.13, 0.5, { seg: 7 });
      if (p.lantern) hangLantern(q.at(-m * W * 0.44, 4.9, F), 1.15);
      if (p.sign) q.box('wood', OAK, m * W * 0.12, 3.62, F + 0.24, 2.8, 0.86, 0.12);
      if (p.cloth != null) { const c = new THREE.Color(CLOTHS[p.cloth % 5]); q.rod('plate', DARK, V(m * W * 0.42, 6.3, F), V(m * W * 0.42, 6.3, F + 1.1), 0.035, 6); const B = q.at(m * W * 0.42, 6.2, F + 0.58, PI / 2); B.box('flat', c, 0, -0.75, 0, 0.85, 1.5, 0.03); for (const s of [-1, 0, 1]) B.geo('flat', new THREE.ConeGeometry(0.14, 0.34, 3), c, s * 0.28, -1.65, 0, PI, 0, 0, 1, 1, 0.12); for (const s of [-1, 1]) { B.ring('flat', 0xd0b070, 0, -0.75, s * 0.03, 0.24, 0.025, { seg: 16, ts: 4 }); B.box('flat', 0xd0b070, 0, -0.75, s * 0.03, 0.04, 0.7, 0.02); B.box('flat', 0xd0b070, 0, -0.62, s * 0.03, 0.3, 0.04, 0.02); } }
    });
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), out = (x, z) => [p.x + x * c + z * s, p.z - x * s + z * c];
    if (p.sign) { const [x, z] = out(m * W * 0.12, F + 0.31); signboard(w, p.sign, x, 3.62, z, p.rot || 0); }
    if (p.lantern && !E.lowfx) { const [x, z] = out(-m * W * 0.44, F + 1.6), L = new THREE.PointLight(0xffa850, 18, 12, 1.6); L.position.set(x, 4.2, z); w.add(L); w.lights.push(L); }
    if (p.solid !== false) w.wallAbs(p.x, p.z, turned(p) ? D : W, turned(p) ? W : D, -0.5, 9);
  },
  gothictower(w, p) { // a cathedral tower with buttresses, lit lancets and a crown of pinnacles
    const r = p.r || 3.4, H = p.h || 26, y0 = p.y0 ?? -12;
    w.kit.prop(p, inZone, q => {
      q.box('stone', 0x8e8678, 0, (H + y0) / 2, 0, r * 2, H - y0, r * 2); for (let y = 2; y < H; y += H / 4) q.box('stone', STONE, 0, y, 0, r * 2.16, 0.4, r * 2.16);
      for (const x of [-1, 1]) for (const z of [-1, 1]) { const c = q.at(x * r, 0, z * r); c.box('stone', 0x8e8678, 0, (H * 0.96 + y0) / 2, 0, r * 0.42, H * 0.96 - y0, r * 0.42); c.box('stone', 0x8e8678, x * r * 0.14, (H * 0.6 + y0) / 2, z * r * 0.14, r * 0.42, H * 0.6 - y0, r * 0.42); pinnacle(c.at(0, H * 0.96, 0), r * 0.2, r * 1.5); }
      for (const a of [0, PI / 2, -PI / 2]) for (const [k, h] of [[0.70, 0.22], [0.36, 0.2]]) lancet(q.at(Math.sin(a) * r, H * k, Math.cos(a) * r, a), r * 0.62, H * h, k > 0.5 || a === 0 ? 0.95 : 0);
      if (p.spire) { q.cyl('slab', 0x4a4c54, 0, H + r * 1.7, 0, r * 1.25, r * 3.4, { seg: 4, ry: PI / 4, top: 0.02 }); } else for (const a of [0, PI / 2, PI, -PI / 2]) balustrade(q.at(Math.sin(a) * r, H, Math.cos(a) * r, a), -r, r, 0);
    });
  },
  archbridge(w, p) { // a stone bridge across the street: span w along x, springing at y, with a balustrade walk on top
    const W = p.w || 8, D = p.d || 1.6, y = p.y || 3, top = y + W / 2 + 0.8, R = W / 2 - 0.2;
    w.kit.prop({ ...p, y: 0 }, inZone, q => {
      const s = new THREE.Shape(); s.moveTo(-W / 2, y - 1.4); s.lineTo(-W / 2, top); s.lineTo(W / 2, top); s.lineTo(W / 2, y - 1.4); s.lineTo(R, y - 1.4); s.lineTo(R, y); s.absarc(0, y, R, 0, PI, false); s.lineTo(-R, y - 1.4); s.lineTo(-W / 2, y - 1.4);
      q.geo('stone', new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: E.lowfx ? 10 : 18 }), PALE, 0, 0, -D / 2);
      const n = Math.round(W * 2.2) | 1; for (const f of [0, PI]) { const k = q.at(0, 0, 0, f); if (!E.lowfx) for (let i = 0; i < n; i++) { const a = PI * (i + 0.5) / n; k.box('stone', new THREE.Color(STONE).multiplyScalar(i % 2 ? 1 : 0.84), Math.cos(a) * (R + 0.24), y + Math.sin(a) * (R + 0.24), D / 2 + 0.05, 0.5, PI * R / n * 1.05, 0.14, 0, 0, a); } k.box('stone', STONE, 0, y + R + 0.35, D / 2 + 0.1, 0.5, 0.9, 0.3); for (const s of [-1, 1]) k.ring('stone', STONE, s * W * 0.39, top - 0.85, D / 2 + 0.02, 0.42, 0.07, { seg: 16, ts: 4 }); k.box('stone', STONE, 0, top, D / 2 + 0.05, W, 0.22, 0.3); balustrade(k.at(0, top, D / 2 - 0.12), -W / 2, W / 2, 0); }
      q.box('stone', PALE, 0, top + 0.02, 0, W, 0.1, D); if (p.sign) q.box('wood', OAK, 0, top + 0.5, D / 2 + 0.16, 5.4, 1.62, 0.12);
    });
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0); if (p.sign) signboard(w, p.sign, p.x + s * (D / 2 + 0.24), top + 0.5, p.z + c * (D / 2 + 0.24), p.rot || 0, 5.2);
    if (p.lantern) for (const k of [-1, 1]) sconce(w.kit.pen(p.x + c * k * (W / 2 - 0.12), 2.5, p.z - s * k * (W / 2 - 0.12), (p.rot || 0) - k * PI / 2));
  },
  fountain(w, p) { // an eight-sided basin round a carved column; the water glows a little
    const R = p.r || 1.7; w.kit.prop(p, inZone, q => {
      q.cyl('stone', STONE, 0, 0.08, 0, R + 0.35, 0.16, { seg: 8 }); q.cyl('stone', PALE, 0, 0.45, 0, R, 0.7, { seg: 8, open: true }); q.ring('stone', STONE, 0, 0.8, 0, R, 0.13, { rx: PI / 2, rz: PI / 8, seg: 8, ts: 4 }); q.cyl('stone', 0x7a7264, 0, 0.3, 0, R - 0.1, 0.3, { seg: 8 });
      q.box('stone', PALE, 0, 0.95, 0, 0.95, 1.3, 0.95); q.box('stone', STONE, 0, 1.65, 0, 1.15, 0.16, 1.15); q.cyl('stone', PALE, 0, 2.75, 0, 0.32, 2.1, { seg: 12, top: 0.82 }); q.box('stone', STONE, 0, 3.85, 0, 0.8, 0.18, 0.8); q.cyl('stone', PALE, 0, 4.1, 0, 0.34, 0.36, { seg: 8, top: 0.5 }); q.ball('stone', STONE, 0, 4.5, 0, 0.26, 0.34); q.cyl('stone', STONE, 0, 4.95, 0, 0.08, 0.5, { seg: 5, top: 0.05 });
      for (let i = 0; i < 4; i++) { const k = q.at(0, 0, 0, i * PI / 2); k.ball('stone', STONE, 0, 1.32, 0.5, 0.17); k.cyl('plate', DARK, 0, 1.3, 0.68, 0.05, 0.2, { rx: PI / 2, seg: 8 }); let a = V(0, 1.3, 0.78); for (let j = 1; j <= 6; j++) { const t = j / 6, b = V(0, 1.3 - 0.65 * t * t, 0.78 + 0.42 * t); k.rod('lit', 0x4a8a8a, a, b, 0.028, 5); a = b; } }
    });
    const m = new THREE.MeshStandardMaterial({ color: 0x2a6a6a, roughness: 0.12, metalness: 0.5, emissive: 0x1a6a68, emissiveIntensity: 0.55 }), water = new THREE.Mesh(new THREE.CircleGeometry(R - 0.08, 8), m); water.rotation.x = -PI / 2; water.position.set(p.x, 0.62, p.z); w.add(water); w.updaters.push((dt, t) => { m.emissiveIntensity = 0.5 + Math.sin(t * 1.7) * 0.12; });
    const L = new THREE.PointLight(0x7adcd0, 9, 7, 1.6); L.position.set(p.x, 1.6, p.z); w.add(L); w.lights.push(L); w.circle(p.x, p.z, R + 0.25, -0.5, 4);
  },
  pennants(w, p) { // little flags and glass lanterns strung over the street
    const a = V(p.x1, p.y, p.z1), b = V(p.x2, p.y2 ?? p.y, p.z2), L = a.distanceTo(b), n = Math.round(L / 0.62), at = t => { const v = a.clone().lerp(b, t); v.y -= Math.sin(t * PI) * (p.sag ?? 0.9); return v; }, ry = Math.atan2(b.x - a.x, b.z - a.z) - PI / 2, off = p.lamps ? 4 : 1e9;
    for (let i = 0; i < n; i++) { const u = at(i / n), v = at((i + 1) / n), q = w.kit.pen(u.x, u.y, u.z); q.rod('plate', DARK, V(0, 0, 0), v.clone().sub(u), 0.016, 4); const m = w.kit.pen((u.x + v.x) / 2, (u.y + v.y) / 2, (u.z + v.z) / 2, ry);
      if (i % off === 2) { m.cyl('plate', DARK, 0, -0.16, 0, 0.12, 0.12, { seg: 6, top: 0.2 }); m.cyl('lit', new THREE.Color(WARM).multiplyScalar(1.9), 0, -0.34, 0, 0.09, 0.26, { seg: 6, top: 1.3 }); m.cyl('plate', DARK, 0, -0.48, 0, 0.1, 0.04, { seg: 6 }); for (const r of [0, PI / 2]) m.halo(WARM, 0, -0.32, 0, 1.7, 0.36, { ry: r }); }
      else m.geo('flat', new THREE.ConeGeometry(0.2, 0.44, 3), CLOTHS[(i * 3 + (p.k || 0)) % 5], 0, -0.22, 0, PI, 0, 0, 1, 1, 0.1); }
  },
  marketcrowd(w, p) { // hooded shoppers, too far off to talk to
    const R = rng(p.x, p.z); for (let i = 0; i < (E.lowfx ? p.n / 2 : p.n); i++) { const q = w.kit.pen(p.x + (R() - .5) * p.w, p.y || 0, p.z + (R() - .5) * p.d, R() * TAU), h = 1.5 + R() * 0.3, c = [0x3a3a40, 0x4a3a30, 0x2e3a38, 0x40343c][R() * 4 | 0]; q.cyl('flat', c, 0, h * 0.42, 0, 0.34, h * 0.84, { seg: 9, top: 0.5 }); q.ball('flat', c, 0, h * 0.74, 0, 0.24, 0.2); q.ball('flat', c, 0, h * 0.94, 0, 0.15, 0.19); q.ball('flat', 0x8a6a54, 0, h * 0.92, 0.06, 0.11, 0.13); }
  },
});
