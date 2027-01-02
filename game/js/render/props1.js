// The shared street furniture of every district, modelled with the scenery pen: ironwork, lamps, trains,
// crates, machines. Static pieces are batched by the world's Kit; anything the Pocket Chronometer or a
// fight can change keeps its own group. Colliders and object records are what the game logic relies on.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, inZone, textSprite } from './world.js';
import { matFor } from './textures.js';
import { lampVolume, steam } from './atmos.js';
import { glowMat } from './models.js';
import { group, pilaster, bracket, truss, tube, pipe, cagedLamp, crateBox, barrel, suitcase, gearDraw, IRON, DARK, RUST, BRASS, WOOD, STONE, WARM, CYAN } from './scenery.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI, CASES = [0x6a4428, 0x4e3420, 0x7a5a36, 0x3c4a48, 0x7a3626];
const turned = p => Math.abs(Math.sin(p.rot || 0)) > 0.5;
const rng = (a, b = 0) => { let s = (Math.abs(Math.round(a * 71 + b * 131)) % 2147483646) + 1; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; r(); r(); return r; };
const pointLight = (w, x, y, z, c, i, d) => { const L = new THREE.PointLight(c, i, d, 1.6); L.position.set(x, y, z); w.add(L); w.lights.push(L); return L; };

Object.assign(PROPS, {
  column(w, p) { // riveted box column, stone foot, spreading brackets, a glass main up one face
    const h = p.h || 9, r = p.r || 0.55;
    w.kit.prop(p, inZone, q => {
      q.box('stone', STONE, 0, 0.22, 0, r * 2.9, 0.44, r * 2.9); q.box('stone', STONE, 0, 0.55, 0, r * 2.3, 0.24, r * 2.3);
      q.box('plate', DARK, 0, h / 2, 0, r * 1.25, h, r * 1.25);
      for (let a = 0; a < 4; a++) { const f = q.at(0, 0, 0, a * PI / 2); const z = r * 0.72;
        for (const s of [-1, 1]) { f.box('plate', IRON, s * r * 0.6, h / 2, z, r * 0.32, h, 0.08); f.rivets(s * r * 0.6, 0.95, z + 0.05, s * r * 0.6, h - 0.8, z + 0.05, 13, 0.03); }
        for (let y = 1.6; y < h - 1; y += 1.35) f.box('plate', IRON, 0, y, z - 0.03, r * 1.3, 0.09, 0.05, 0, 0, (Math.round(y / 1.35) % 2 ? 1 : -1) * 0.75);
        f.box('plate', IRON, 0, 2.9, z + 0.03, r * 1.66, 0.34, 0.1); f.box('brass', BRASS, 0, 3.12, z + 0.05, r * 1.7, 0.06, 0.12);
        f.box('plate', IRON, 0, h - 0.25, z + 0.05, r * 1.9, 0.5, 0.16); if (h > 5) bracket(f.at(0, h - 0.1, z, -PI / 2), Math.min(2.1, h * 0.22)); }
      if (p.conduit !== false) tube(q, V(r * 0.95, 0.55, r * 0.95), V(r * 0.95, h - 0.4, r * 0.95), 0.12, 2.1);
    });
    w.circle(p.x, p.z, r * 1.15, (p.y || 0) - 1, (p.y || 0) + h);
  },
  arch(w, p) { // a stone portal with stepped jambs, a brass sunburst and lanterns
    const W = p.w || 10, H = p.h || 12;
    w.kit.prop(p, inZone, q => {
      for (let i = 0; i < 3; i++) { const inset = i * 0.6, d = 1.1 - i * 0.22, hh = H - inset * 1.4; for (const s of [-1, 1]) q.box('stone', STONE, s * (W / 2 + 0.6 - inset * 0.5), hh / 2, i * 0.26, 1.2 - i * 0.24, hh, d); q.box('stone', STONE, 0, hh - 0.5, i * 0.26, W + 2.4 - inset, 1.0 - i * 0.12, d); }
      for (const s of [-1, 1]) { q.box('stone', STONE, s * (W / 2 + 0.6), 0.5, 0.2, 1.7, 1, 1.7); bracket(q.at(s * W / 2, H - 1.4, 0.3, s > 0 ? PI : 0), Math.min(2.4, W * 0.24)); q.box('brass', BRASS, s * (W / 2 + 0.6), H * 0.62, 0.62, 0.3, H * 0.2, 0.06); }
      const n = 13, R = W * 0.2; for (let i = 0; i < n; i++) { const a = PI * i / (n - 1), L = R * (i % 2 ? 0.8 : 1.1); q.box('brass', BRASS, Math.cos(a) * L * 0.62, H - 0.9 + Math.sin(a) * L * 0.62, 0.66, 0.1, L * 0.8, 0.06, 0, 0, a - PI / 2); }
      q.cyl('brass', BRASS, 0, H - 0.9, 0.66, R * 0.22, 0.16, { rx: PI / 2, seg: 20 }); q.ring('brass', BRASS, 0, H - 0.9, 0.66, R * 1.06, 0.05, { arc: PI });
      for (const s of [-1, 1]) q.ring('plasma', CYAN, 0, H - 0.9, 0.2 * s + 0.1, W * 0.27, 0.05, { arc: PI, seg: 28 });
    });
    if (p.solid !== false) { const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0); for (const sx of [-1, 1]) { const lx = sx * (W / 2 + 0.6); w.circle(p.x + lx * c, p.z - lx * s, 0.85); } }
  },
  lamp(w, p) { // gooseneck street lamp: caged bulb under an enamel shade, with a real light
    const h = p.h || 4.2, col = p.color === 'cyan' ? CYAN : 0xffa850, X = 0.95;
    const g = group(q => {
      q.cyl('plate', DARK, 0, 0.12, 0, 0.26, 0.24, { seg: 10, top: 0.8 }); q.cyl('plate', IRON, 0, 0.55, 0, 0.15, 0.66, { seg: 10, top: 0.6 }); q.cyl('plate', IRON, 0, h / 2 + 0.2, 0, 0.075, h - 0.5, { seg: 8, top: 0.75 });
      for (const y of [0.9, h * 0.55, h - 0.35]) q.cyl('brass', BRASS, 0, y, 0, 0.105, 0.09, { seg: 10 });
      q.ring('plate', IRON, X / 2, h - 0.12, 0, X / 2, 0.045, { arc: PI, seg: 14 }); q.ring('plate', DARK, 0.26, h - 0.42, 0, 0.17, 0.02, { seg: 14, ts: 4 }); q.rod('plate', DARK, V(0.02, h - 0.72, 0), V(0.46, h + 0.2, 0), 0.018, 5);
      cagedLamp(q.at(X, h - 0.1, 0), col, 1.05, p.off ? 0.12 : 1);
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), glowMat(col, p.off ? 0.2 : 2.6)); bulb.position.set(X, h - 0.46, 0); g.add(bulb);
    const wp = V(X, 0, 0).applyAxisAngle(V(0, 1, 0), p.rot || 0), y = p.y || 0;
    const cone = lampVolume(w, p.x + wp.x, y + h - 0.38, p.z + wp.z, col, { h: h - 0.38, r: 1.5 + h * 0.2, strength: p.color === 'cyan' ? 0.14 : 0.2, pool: !p.off && !p.sector && !p.fade }); if (cone) { g.userData.cone = cone; cone.visible = !p.off; }
    g.position.set(p.x, y, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g); w.circle(p.x, p.z, 0.25, y - 1, y + h);
    if (!E.lowfx || p.important) {
      const base = (p.i ?? 18) * 1.7, L = pointLight(w, p.x + wp.x, y + h - 0.55, p.z + wp.z, col, p.off ? 0 : base, (p.dist ?? 14) * 1.15);
      g.userData.light = L; g.userData.bulb = bulb; g.userData.baseI = base;
      if (p.flicker) w.updaters.push((dt, t) => { if (L.intensity > 0) L.intensity = base * (0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.1)); });
    }
    if (p.id) w.objects.set(p.id, { id: p.id, type: 'lamp', x: p.x, z: p.z, group: g, state: p.off ? 'aged' : 'now', label: p.label || 'Lamp' });
  },
  conduit(w, p) { // glass star-conduit on iron saddles
    const y = p.y ?? 0.3, y2 = p.y2 ?? y, at = f => V(p.x1 + (p.x2 - p.x1) * f, y + (y2 - y) * f, p.z1 + (p.z2 - p.z1) * f);
    const n = Math.max(1, Math.round(Math.hypot(p.x2 - p.x1, p.z2 - p.z1) / 20)); // long mains are split so each part lands in its own block
    for (let i = 0; i < n; i++) {
      const a = at(i / n), b = at((i + 1) / n), o = a.clone().lerp(b, 0.5).setY(0); a.sub(o); b.sub(o);
      w.kit.prop({ x: o.x, z: o.z, fade: p.fade, sector: p.sector }, inZone, q => {
        tube(q, a, b, 0.2, 2.2); const L = a.distanceTo(b); if (y < 1.5 && Math.abs(y - y2) < 0.1) for (let s = 1.1; s < L; s += 4.4) { const c = a.clone().lerp(b, s / L); q.box('plate', DARK, c.x, y / 2 - 0.06, c.z, 0.42, Math.max(0.1, y - 0.12), 0.42); }
      });
    }
  },
  crate(w, p) { // plain ones can be whacked, wherever they are; the wood depends on who ordered it
    const s = p.s || 1.2, y = p.y || 0, tint = { 5: 0x8a9468, 7: 0xa8b4b0, 8: 0xe0b8a8, 9: 0x7c808c, 10: 0x6c5c58 }[w.def.chapter]; const g = group(q => crateBox(q.at(0, -s / 2, 0), s, s, tint));
    // the Chronometer squashes and tints this crate, so it hands the game one mesh-like object
    const c = p.id ? Object.assign(new THREE.Group(), { material: { color: new THREE.Color(0xffffff), clone() { return this; } } }) : g; if (p.id) { c.add(g); const own = []; g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); own.push(o.material); } }); w.updaters.push(() => { for (const m of own) m.color.copy(c.material.color); }); }
    c.position.set(p.x, y + s / 2, p.z); c.rotation.y = p.rot || 0; const loot = !p.id; if (loot || p.id || p.fade || p.sector) { w.add(c); inZone(w, p, c); } else { w.kit.prop(p, inZone, q => crateBox(q, s, s, tint)); }
    const col = { minX: p.x - s / 2, maxX: p.x + s / 2, minZ: p.z - s / 2, maxZ: p.z + s / 2, y0: y - 0.1, y1: y + s }; w.walls.push(col);
    if (loot) w.smash.push({ key: `${Math.round(p.x * 10)}_${Math.round(p.z * 10)}`, x: p.x, y, z: p.z, s, mesh: c, col, tint });
    if (p.id) w.objects.set(p.id, { id: p.id, type: 'crate', x: p.x, z: p.z, mesh: c, col, state: 'now', cover: true, label: p.label || 'Crate' });
  },
  openbox(w, p) { // a crate with the lid off, and room for one
    const s = p.s, h = s * 0.72; w.kit.prop(p, inZone, q => { for (const a of [0, 1, 2, 3]) { const f = q.at(0, 0, 0, a * PI / 2); for (const i of [0, 1, 2]) f.box('wood', 0x9a7a52, 0, h * (0.18 + i * 0.32), s / 2, s, h * 0.29, 0.05); f.box('wood', 0xb8986c, s / 2 - 0.03, h / 2, s / 2 + 0.02, 0.12, h + 0.04, 0.07); } q.at(s * 0.95, 0, 0.1, 0.4).box('wood', 0xb8986c, 0, 0.05, 0, s, 0.06, s * 0.9, 0, 0, 0.05); }); w.circle(p.x, p.z, s * 0.55, 0, 1.2);
  },
  cratebits(w, p) { // what is left of one: planks going everywhere, then nowhere
    const s = p.s, n = E.lowfx ? 7 : 14, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.9 }), n), o = new THREE.Object3D(), B = []; for (let i = 0; i < n; i++) { m.setColorAt(i, new THREE.Color(p.tint || 0x8a6844).multiplyScalar(0.7 + Math.random() * 0.6)); const a = Math.random() * PI * 2, k = 1 + Math.random() * 2.4; B.push({ p: V(p.x + (Math.random() - 0.5) * s, p.y + Math.random() * s, p.z + (Math.random() - 0.5) * s), v: V(Math.sin(a) * k + (p.dx || 0) * 2, 1.6 + Math.random() * 2.8, Math.cos(a) * k + (p.dz || 0) * 2), r: V(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: V(Math.random() * 12 - 6, Math.random() * 8 - 4, Math.random() * 12 - 6), d: [s * (0.3 + Math.random() * 0.55), 0.05, s * 0.13] }); }
    m.frustumCulled = false; w.add(m); let t = 0; const tick = dt => { t += dt; B.forEach((b, i) => { b.v.y -= 11 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < p.y + 0.04) { b.p.y = p.y + 0.04; b.v.set(b.v.x * 0.5, Math.abs(b.v.y) * 0.25, b.v.z * 0.5); b.w.multiplyScalar(0.4); b.r.x *= 0.7; b.r.z *= 0.7; } b.r.addScaledVector(b.w, dt); o.position.copy(b.p); o.rotation.set(b.r.x, b.r.y, b.r.z); const k = Math.max(0.001, Math.min(1, (5 - t) * 1.4)); o.scale.set(b.d[0] * k, b.d[1] * k, b.d[2] * k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; if (t > 5) { m.parent?.remove(m); const i = w.updaters.indexOf(tick); if (i >= 0) w.updaters[i] = () => {}; } }; w.updaters.push(tick);
  },
  rails(w, p) { // bullhead rail in chairs on sleepers, set in ballast
    const a = V(p.x1, p.y ?? 0, p.z1), b = V(p.x2, p.y ?? 0, p.z2), len = a.distanceTo(b), dir = b.clone().sub(a).normalize(), ry = Math.atan2(dir.x, dir.z), n = Math.max(1, Math.round(len / 20)), R = rng(p.x1, p.z1);
    for (let i = 0; i < n; i++) { const c = a.clone().lerp(b, (i + 0.5) / n), L = len / n; const q = w.kit.pen(c.x, c.y, c.z, ry);
      for (const s of [-0.72, 0.72]) { q.box('plate', 0x9a8878, s, 0.11, 0, 0.03, 0.1, L); q.box('brass', 0xd8dce0, s, 0.165, 0, 0.075, 0.035, L); q.box('plate', RUST, s, 0.055, 0, 0.13, 0.03, L); }
      q.box('slab', 0x6a6258, 0, 0.006, 0, 2.9, 0.02, L);
      for (let z = -L / 2 + 0.4; z < L / 2; z += 0.8) { q.box('wood', 0xa09080, 0, 0.03, z, 2.3, 0.07, 0.26, (R() - .5) * 0.05); if (E.quality === 'high') for (const s of [-0.72, 0.72]) q.box('plate', DARK, s, 0.085, z, 0.26, 0.05, 0.16); } }
  },
  train(w, p) { // an electric tramcar set along x; engine: true puts a star-boiler locomotive at the head
    const cars = p.cars || 3, L = 14, gap = 1.0, on = p.dark ? 0.16 : 1.05, H2 = 1.5; const body = new THREE.Color(p.color ?? 0x3a2a1e).lerp(new THREE.Color(0x9a6a44), 0.45);
    const wheels = (q, x, r = 0.46) => { for (const s of [-1, 1]) { q.cyl('plate', DARK, x, r, s * 0.78, r, 0.12, { rx: PI / 2, seg: 18 }); q.ring('brass', 0xd8dce0, x, r, s * 0.84, r * 0.92, 0.03, { seg: 18, ts: 4 }); q.cyl('plate', RUST, x, r, s * 0.88, r * 0.28, 0.1, { rx: PI / 2, seg: 10 }); } };
    const g = group(q => {
      for (let i = 0; i < cars; i++) { const c = q.at(i * (L + gap), 0, 0);
        c.box('plate', body, 0, 1.72, 0, L, 1.15, 3.0); c.box('plate', body, 0, 3.62, 0, L, 0.5, 3.0); c.box('plate', DARK, 0, 2.8, 0, L - 0.2, 1.4, 2.8);
        c.geo('plate', new THREE.CylinderGeometry(1.62, 1.62, 1, 18, 1, false, 0, PI), RUST, 0, 3.86, 0, 0, 0, PI / 2, 0.36, L + 0.3, 1); c.box('plate', DARK, 0, 3.88, 0, L + 0.36, 0.09, 3.3); c.box('plate', IRON, 0, 4.52, 0, L - 2.5, 0.16, 1.0);
        for (let k = -2; k <= 2; k++) c.box('plate', DARK, k * 2.4, 4.64, 0, 0.8, 0.14, 0.5); for (let k = -6; k <= 6; k++) c.box('plate', DARK, k * 1.07, 4.2, 0, 0.05, 0.6, 2.9);
        for (const s of [-1, 1]) { const f = c.at(0, 0, s * 1.5, s > 0 ? 0 : PI);
          f.box('brass', BRASS, 0, 2.28, 0.03, L, 0.07, 0.07); f.box('brass', BRASS, 0, 3.4, 0.03, L, 0.06, 0.06); f.box('plate', DARK, 0, 1.16, 0.02, L, 0.12, 0.08); f.rivets(-L / 2 + 0.2, 2.12, 0.02, L / 2 - 0.2, 2.12, 0.02, 30, 0.028, body); f.rivets(-L / 2 + 0.2, 1.3, 0.02, L / 2 - 0.2, 1.3, 0.02, 30, 0.028, body);
          for (let k = 0; k <= 10; k++) f.box('plate', body, -L / 2 + 0.14 + k * (L - 0.28) / 10, 2.84, 0, 0.22, 1.12, 0.1);
          for (let k = 0; k < 10; k++) { const x = -L / 2 + 0.14 + (k + 0.5) * (L - 0.28) / 10, door = k === 2 || k === 7; f.geo('pane', new THREE.PlaneGeometry(1, 1), new THREE.Color(1, 0.93, 0.8).multiplyScalar(on), x, 2.84, -0.08, 0, 0, 0, 1.18, 1.1, 1); f.box('plate', DARK, x, 3.06, -0.03, 1.2, 0.05, 0.05); if (door) { f.box('plate', DARK, x, 1.75, 0.02, 1.24, 1.05, 0.05); f.box('plate', body, x - 0.31, 1.75, 0.05, 0.54, 0.92, 0.03); f.box('plate', body, x + 0.31, 1.75, 0.05, 0.54, 0.92, 0.03); f.box('plate', DARK, x, 2.4, 0.03, 0.06, 2.2, 0.06); f.box('plate', IRON, x, 0.86, 0.12, 1.3, 0.07, 0.42); f.box('brass', BRASS, x + 0.74, 2.2, 0.1, 0.03, 0.9, 0.03); } }
          if (!p.dark) f.halo(WARM, 0, 2.8, 0.25, L * 1.15, 0.16, { sy: 3.4 }); }
        c.box('plate', DARK, 0, 0.98, 0, L - 0.4, 0.28, 2.5); c.box('plate', DARK, 0, 0.62, 0.9, 3.2, 0.5, 0.6); c.box('plate', DARK, 0, 0.62, -0.9, 2.6, 0.5, 0.6);
        for (const bx of [-L / 2 + 2.4, L / 2 - 2.4]) { c.box('plate', DARK, bx, 0.62, 0, 2.5, 0.28, 2.1); for (const o of [-0.8, 0.8]) wheels(c, bx + o); for (const s of [-1, 1]) c.box('plate', RUST, bx, 0.55, s * 1.02, 2.2, 0.2, 0.1); }
        for (const e of [-1, 1]) { const f = c.at(e * L / 2, 0, 0, e * PI / 2); f.box('plate', body, 0, 2.4, 0.08, 2.5, 2.6, 0.2); f.box('plate', DARK, 0, 1.0, 0.24, 2.6, 0.24, 0.24); for (const x of [-0.78, 0, 0.78]) { f.box('plate', DARK, x, 2.86, 0.18, 0.72, 0.92, 0.04); f.geo('pane', new THREE.PlaneGeometry(1, 1), new THREE.Color(1, 0.9, 0.75).multiplyScalar(on * 0.9), x, 2.86, 0.21, 0, 0, 0, 0.6, 0.8, 1); } for (const x of [-0.85, 0.85]) { f.cyl('brass', BRASS, x, 1.75, 0.24, 0.22, 0.16, { rx: PI / 2, seg: 16 }); f.cyl('lit', new THREE.Color(0xffe2a8).multiplyScalar(p.dark ? 0.3 : 2.6), x, 1.75, 0.325, 0.17, 0.02, { rx: PI / 2, seg: 16 }); if (!p.dark && (e < 0 ? i === 0 && !p.engine : i === cars - 1)) f.halo(WARM, x, 1.75, 0.5, 1.8, 0.7); } f.cyl('plate', IRON, 0, 1.0, 0.42, 0.1, 0.5, { rx: PI / 2, seg: 8 }); }
        const pt = c.at(-1, 4.6, 0); for (const s of [-1, 1]) { pt.rod('plate', DARK, V(-0.8, 0, s * 0.5), V(0.1, 0.75, s * 0.4), 0.03, 5); pt.rod('plate', DARK, V(0.1, 0.75, s * 0.4), V(-0.6, 1.4, s * 0.5), 0.03, 5); } pt.rod('brass', BRASS, V(-0.6, 1.42, -0.9), V(-0.6, 1.42, 0.9), 0.04, 6);
      }
      if (p.engine) { const c = q.at(-L / 2 - 6, 0, 0);
        c.cyl('plate', 0x6c6a66, -0.6, 2.35, 0, 1.18, 7.6, { rz: PI / 2, seg: 24 }); for (let x = -4; x <= 3; x += 1.25) c.cyl('brass', BRASS, x, 2.35, 0, 1.22, 0.1, { rz: PI / 2, seg: 24 });
        c.cyl('plate', DARK, -4.55, 2.35, 0, 1.24, 0.5, { rz: PI / 2, seg: 24 }); const f = c.at(-4.82, 2.35, 0, -PI / 2); f.ring('brass', BRASS, 0, 0, 0, 0.98, 0.07); f.cyl('lit', new THREE.Color(CYAN).multiplyScalar(1.5), 0, 0, 0, 0.72, 0.05, { rx: PI / 2, seg: 24 }); for (let i = 0; i < 6; i++) f.box('brass', BRASS, 0, 0, 0.05, 0.07, 1.7, 0.05, 0, 0, i * PI / 6); f.halo(CYAN, 0, 0, 0.35, 4.6, 0.6);
        c.cyl('plate', DARK, -3.4, 4.05, 0, 0.3, 1.2, { seg: 14, top: 1.25 }); c.cyl('brass', BRASS, -3.4, 4.7, 0, 0.42, 0.12, { seg: 14 }); for (const x of [-1.6, 0.4]) { c.cyl('brass', BRASS, x, 3.65, 0, 0.42, 0.4, { seg: 14 }); c.ball('brass', BRASS, x, 3.85, 0, 0.42, 0.3); }
        for (const s of [-1, 1]) { tube(c, V(-4.2, 3.35, s * 0.75), V(2.6, 3.35, s * 0.75), 0.09, 1.7); c.box('plate', IRON, -0.8, 1.3, s * 1.3, 8, 0.1, 0.5); for (const x of [-3.2, -1.4, 0.4]) { c.geo('plate', new THREE.TorusGeometry(0.72, 0.09, 5, 24), 0xa04a30, x, 0.8, s * 0.95); for (let k = 0; k < 4; k++) c.box('plate', 0xa04a30, x, 0.8, s * 0.95, 0.07, 1.36, 0.06, 0, 0, k * PI / 4); } c.box('brass', 0xd8dce0, -1.4, 0.72, s * 1.12, 4.4, 0.14, 0.08); c.cyl('plate', DARK, -4.1, 0.95, s * 1.15, 0.34, 1.2, { rz: PI / 2, seg: 14 }); }
        c.box('plate', DARK, -0.6, 1.0, 0, 9, 0.3, 1.6); c.box('plate', body, 4.6, 2.5, 0, 2.6, 2.9, 2.9); c.box('plate', DARK, 4.6, 4.05, 0, 3.2, 0.16, 3.4); for (const s of [-1, 1]) c.geo('pane', new THREE.PlaneGeometry(1, 1), new THREE.Color(1, 0.9, 0.75).multiplyScalar(on), 4.6, 3.1, s * 1.47, 0, s > 0 ? 0 : PI, 0, 1.4, 0.9, 1);
        for (let i = -4; i <= 4; i++) c.box('plate', RUST, -5.5, 0.55, i * 0.3, 0.1, 0.9, 0.1, 0, 0, -0.5); }
    });
    g.position.set(p.x, p.y ?? 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
    if (p.solid !== false) { const total = cars * (L + gap) - gap; w.wallAbs(p.x + total / 2 - L / 2, p.z, total + (p.engine ? 14 : 0) + 0.8, 3.2, (p.y ?? 0) - 1, (p.y ?? 0) + 5); }
    if (!p.dark && !E.lowfx && !p.rot) { pointLight(w, p.x + (cars > 1 ? L * 1.1 : 0), (p.y ?? 0) + 3, p.z + 3.4, 0xffb45c, 22, 13); steam(w, p.x + 3, (p.y ?? 0) + 0.3, p.z + 1.9, { n: 9, rise: 0.9, spread: 3, size: 2.4, opacity: 0.22 }); }
    w.train = g;
  },
  bench(w, p) { // slatted bench on cast-iron ends
    const draw = q => {
      for (let i = 0; i < 4; i++) q.box('wood', WOOD, 0, 0.5, -0.2 + i * 0.145, 2.4, 0.05, 0.12); for (let i = 0; i < 4; i++) q.box('wood', WOOD, 0, 0.66 + i * 0.15, -0.31 - i * 0.03, 2.4, 0.115, 0.045, 0, -0.18);
      for (const s of [-1.12, 0, 1.12]) { q.box('plate', DARK, s, 0.25, 0.22, 0.06, 0.5, 0.06, 0, 0.1); q.box('plate', DARK, s, 0.6, -0.33, 0.06, 1.22, 0.06, 0, -0.16); q.box('plate', DARK, s, 0.45, -0.02, 0.06, 0.05, 0.62); if (s) { q.ring('plate', DARK, s, 0.72, 0.14, 0.13, 0.024, { ry: PI / 2, seg: 14, ts: 4 }); q.box('plate', DARK, s, 0.84, -0.05, 0.07, 0.05, 0.52); } }
      if (p.save) { q.cyl('plate', DARK, 1.45, 0.6, 0, 0.045, 1.2, { seg: 8 }); q.cyl('brass', BRASS, 1.45, 1.22, 0, 0.13, 0.06, { seg: 12 }); q.cyl('plasma', CYAN, 1.45, 1.42, 0, 0.1, 0.34, { seg: 12 }); q.cyl('brass', BRASS, 1.45, 1.62, 0, 0.14, 0.09, { seg: 12, top: 0.4 }); q.halo(CYAN, 1.45, 1.42, 0.15, 1.5, 0.5); q.halo(CYAN, 1.45, 1.42, -0.15, 1.5, 0.5, { ry: PI }); }
    };
    w.kit.prop(p, inZone, draw);
    w.circle(p.x, p.z, 0.6); w.circle(p.x + Math.cos(p.rot || 0) * 0.9, p.z - Math.sin(p.rot || 0) * 0.9, 0.5); w.circle(p.x - Math.cos(p.rot || 0) * 0.9, p.z + Math.sin(p.rot || 0) * 0.9, 0.5);
    if (p.save) pointLight(w, p.x + Math.cos(p.rot || 0) * 1.45, (p.y || 0) + 1.6, p.z - Math.sin(p.rot || 0) * 1.45, CYAN, 9, 7);
  },
  clock(w, p) { // station clock: lit face, Roman numerals, the gear train turning behind it
    const R = p.r || 2.4; const g = group(q => { q.ring('brass', BRASS, 0, 0, 0, R, R * 0.085, { seg: 48, ts: 8 }); q.ring('plate', DARK, 0, 0, -0.1, R * 1.13, R * 0.07, { seg: 48 }); q.cyl('plate', DARK, 0, 0, -0.16, R * 1.05, 0.2, { rx: PI / 2, seg: 40 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; q.ball('brass', BRASS, Math.sin(a) * R * 1.13, Math.cos(a) * R * 1.13, 0, R * 0.045); } q.halo(0xffd890, 0, 0, 0.12, R * 4, 0.3); });
    const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'); const gr = k.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#fff2cc'); gr.addColorStop(0.75, '#e2c288'); gr.addColorStop(1, '#a87c42'); k.fillStyle = gr; k.fillRect(0, 0, 512, 512); k.translate(256, 256); k.strokeStyle = '#2a1c0e'; k.fillStyle = '#2a1c0e'; for (const [r, l] of [[236, 5], [168, 3], [60, 2]]) { k.lineWidth = l; k.beginPath(); k.arc(0, 0, r, 0, 7); k.stroke(); }
    k.font = '700 50px Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; 'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((n, i) => { k.save(); k.rotate(i * PI / 6); k.fillText(n, 0, -200); k.restore(); }); for (let i = 0; i < 60; i++) { k.save(); k.rotate(i * PI / 30); k.fillRect(-1.5, -236, 3, i % 5 ? 8 : 14); k.restore(); } for (let i = 0; i < 8; i++) { k.save(); k.rotate(i * PI / 4); k.beginPath(); k.moveTo(0, -56); k.lineTo(9, -14); k.lineTo(-9, -14); k.fill(); k.restore(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: tx })); g.add(face);
    const hand = (l, wd, z) => { const s = new THREE.Shape(); s.moveTo(-wd * 0.6, -l * 0.18); s.lineTo(wd * 0.6, -l * 0.18); s.lineTo(wd * 0.35, 0); s.lineTo(wd, l * 0.62); s.lineTo(0, l); s.lineTo(-wd, l * 0.62); s.lineTo(-wd * 0.35, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0x140c06 })); m.position.z = z; g.add(m); return m; };
    const hh = hand(R * 0.52, R * 0.055, 0.04), mh = hand(R * 0.82, R * 0.035, 0.05);
    g.position.set(p.x, p.y ?? 10, p.z); g.rotation.y = p.rot || 0; w.add(g);
    if (R > 1.4 && p.gears !== false && !E.lowfx) for (const [x, y, r, s] of [[-1.55, -0.3, 0.95, 1], [1.5, 0.25, 0.8, -1.2], [1.1, -1.35, 0.55, 1.7], [-0.9, 1.35, 0.6, -1.6]]) { const e = group(q => gearDraw(q, R * r, r > 0.7 ? 32 : 20)); e.position.set(x * R, y * R, -0.35 - Math.abs(s) * 0.1); g.add(e); w.updaters.push((dt, t) => { e.rotation.z = t * 0.12 * s; }); }
    w.updaters.push((dt, t) => { const m = p.stopped ? 0 : t * 0.02; mh.rotation.z = -m * PI * 2 - 1.2; hh.rotation.z = -m / 12 * PI * 2 - 2.9 + (w.ctx?.clockSkip?.() || 0); });
  },
  roof(w, p) { // glazed train-shed roof on lattice girders, with a glass main slung underneath
    const H = p.h || 16, nx = Math.max(1, Math.round(p.w / 10)), nz = Math.max(1, Math.round(p.d / 8));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d, 1, 1), new THREE.MeshStandardMaterial({ color: 0x6a8a90, transparent: true, opacity: p.broken ? 0.08 : 0.2, roughness: 0.15, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false })); glass.rotation.x = -PI / 2; glass.position.set(p.x, H + 0.95, p.z); w.add(glass);
    for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) { const x = p.x - p.w / 2 + (i + 0.5) * p.w / nx, z = p.z - p.d / 2 + j * p.d / nz, q = w.kit.pen(x, H, z); truss(q, V(-p.w / nx / 2, 0, 0), V(p.w / nx / 2, 0, 0), 0.95); if (j < nz) { q.box('plate', IRON, -p.w / nx / 2, 0.5, p.d / nz / 2, 0.22, 0.6, p.d / nz); for (const f of [0.25, 0.5, 0.75]) q.box('plate', DARK, 0, 0.98, p.d / nz * f, p.w / nx, 0.09, 0.07); if (i % 2 === j % 2 && !E.lowfx) { q.rod('plate', DARK, V(0, 0, 0), V(0, -2.2, 0), 0.02, 4); cagedLamp(q.at(0, -2.2, 0), WARM, 1.5); q.ball('lit', new THREE.Color(WARM).multiplyScalar(2.6), 0, -2.74, 0, 0.16); for (const a of [0, PI / 2, PI, -PI / 2]) q.halo(WARM, Math.sin(a) * 0.1, -2.8, Math.cos(a) * 0.1, 3.2, 0.3, { ry: a }); } } }
    for (const f of p.d > 20 ? [0.3, 0.7] : [0.42]) PROPS.conduit(w, { x1: p.x - p.w / 2, x2: p.x + p.w / 2, z1: p.z - p.d / 2 + p.d * f, z2: p.z - p.d / 2 + p.d * f, y: H - 0.35 });
  },
  railing(w, p) { // bar railing with ball finials
    const y = p.y || 0, a = V(p.x1, y, p.z1), b = V(p.x2, y, p.z2), len = a.distanceTo(b), mid = a.clone().lerp(b, 0.5), ry = Math.atan2(b.x - a.x, b.z - a.z);
    w.kit.prop({ ...p, x: mid.x, z: mid.z, y, rot: ry }, inZone, q => { q.box('plate', IRON, 0, 1.06, 0, 0.1, 0.07, len); q.box('plate', DARK, 0, 0.92, 0, 0.05, 0.04, len); q.box('plate', DARK, 0, 0.14, 0, 0.06, 0.05, len); const n = Math.max(1, Math.round(len / 1.8)); for (let i = 0; i <= n; i++) { const z = -len / 2 + i * len / n; q.box('plate', IRON, 0, 0.56, z, 0.11, 1.12, 0.11); q.ball('plate', IRON, 0, 1.18, z, 0.075); if (i < n) { const m = E.quality === 'high' ? 7 : 4; for (let k = 1; k <= m; k++) q.box('plate', DARK, 0, 0.53, z + k * len / n / (m + 1), 0.028, 0.78, 0.028); } } });
    if (p.solid !== false) w.walls.push({ minX: Math.min(a.x, b.x) - 0.12, maxX: Math.max(a.x, b.x) + 0.12, minZ: Math.min(a.z, b.z) - 0.12, maxZ: Math.max(a.z, b.z) + 0.12, y0: y - 0.3, y1: y + 1.1 });
  },
  desk(w, p) { // panelled clerk's desk: green banker's lamp, papers, typewriter
    const W = p.w || 2.4, D = p.d || 1.1, y = p.y || 0;
    w.kit.prop(p, inZone, q => {
      q.box('wood', 0xd8b890, 0, 0.94, 0, W, 0.08, D); q.box('flat', 0x2c4034, 0, 0.984, 0, W * 0.72, 0.012, D * 0.7); q.box('wood', 0xa88060, 0, 0.47, 0, W * 0.92, 0.88, D * 0.86); q.box('wood', 0x80604a, 0, 0.06, 0, W * 0.96, 0.12, D * 0.92); q.box('brass', BRASS, 0, 0.88, 0, W * 1.005, 0.025, D * 1.008);
      for (const s of [-1, 1]) { const f = q.at(0, 0, s * D * 0.43, s > 0 ? 0 : PI); const n = Math.max(2, Math.round(W / 0.8)); for (let i = 0; i < n; i++) { const x = (i + 0.5 - n / 2) * W * 0.9 / n; for (const [yy, h] of [[0.68, 0.22], [0.32, 0.38]]) { f.box('wood', 0xc8a078, x, yy, 0.012, W * 0.9 / n - 0.08, h, 0.03); f.ball('brass', BRASS, x, yy, 0.045, 0.022); } } }
      const R = rng(p.x, p.z); for (let i = 0; i < 4; i++) q.box('flat', 0xd2c4a0, -W * 0.22 + i * 0.2, 1.0 + i * 0.012, (R() - .5) * D * 0.3, 0.24, 0.02 + (i === 1 ? 0.05 : 0), 0.33, (R() - .5) * 0.9);
      q.box('plate', 0x3c3a36, -W * 0.36, 1.08, 0, 0.36, 0.16, 0.34); q.cyl('plate', DARK, -W * 0.36, 1.19, -0.06, 0.045, 0.42, { rz: PI / 2, seg: 8 }); q.box('flat', 0xe2d8bc, -W * 0.36, 1.28, -0.08, 0.22, 0.2, 0.01);
      if (p.lamp !== false) { const l = q.at(W * 0.34, 0.98, 0); l.cyl('brass', BRASS, 0, 0.02, 0, 0.1, 0.04); l.cyl('brass', BRASS, 0, 0.18, 0, 0.018, 0.32, { seg: 6 }); l.geo('flat', new THREE.CylinderGeometry(0.1, 0.1, 0.34, 12, 1, true, 0, PI), 0x2c7a54, 0, 0.33, 0, 0, 0, PI / 2); l.cyl('lit', new THREE.Color(0xffd890).multiplyScalar(1.8), 0, 0.31, 0, 0.03, 0.28, { rz: PI / 2, seg: 6 }); l.halo(0xffd890, 0, 0.012, 0, 1.0, 0.55, { rx: -PI / 2 }); l.halo(0xffd890, 0, 0.25, 0.13, 0.9, 0.35); l.halo(0xffd890, 0, 0.25, -0.13, 0.9, 0.35, { ry: PI }); }
    });
    w.wallAbs(p.x, p.z, turned(p) ? D : W, turned(p) ? W : D, y - 0.2, y + 1.0);
  },
  shelf(w, p) { // tall iron shelving of ledgers or luggage
    const L = p.w || 6, H = p.hgt || 4, R = rng(p.x, p.z), cols = [0x7a3a30, 0x3c5070, 0x506a40, 0x8a7a50, 0x4a4844];
    w.kit.prop(p, inZone, q => {
      const n = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= n; i++) for (const z of [-0.42, 0.42]) q.box('plate', IRON, -L / 2 + i * L / n, H / 2, z, 0.09, H, 0.07); q.box('wood', 0x90705a, 0, H / 2, -0.45, L, H, 0.03); q.box('plate', IRON, 0, H, 0, L + 0.16, 0.12, 1.0);
      for (let s = 0; s < Math.floor(H / 1.1); s++) { const y = 0.15 + s * 1.1; q.box('wood', 0xb89070, 0, y, 0, L, 0.06, 0.88); q.box('plate', DARK, 0, y, 0.45, L, 0.09, 0.03);
        let x = -L / 2 + 0.16; while (x < L / 2 - 0.4) { if (p.luggage) { const bw = 0.6 + R() * 0.5, bh = 0.4 + R() * 0.4; suitcase(q.at(x + bw / 2, y + 0.03, 0, (R() - .5) * 0.15), bw, bh, 0.62, CASES[R() * 5 | 0]); x += bw + 0.05; } else { if (R() < 0.09) { x += 0.25; continue; } const bw = 0.09 + R() * 0.1, bh = 0.55 + R() * 0.35, c = cols[R() * 5 | 0]; q.box('flat', c, x + bw / 2, y + bh / 2 + 0.03, 0.05, bw, bh, 0.55, 0, 0, R() < 0.08 ? 0.12 : 0); q.box('brass', BRASS, x + bw / 2, y + bh * 0.75, 0.327, bw * 0.9, 0.03, 0.006); x += bw + 0.008; } } }
    });
    const rotd = turned(p); w.wallAbs(p.x, p.z, rotd ? 1 : L, rotd ? L : 1, (p.y || 0) - 0.2, (p.y || 0) + H);
  },
  luggage(w, p) { const n = p.n || 6, R = rng(p.x, p.z); w.kit.prop(p, inZone, q => { for (let i = 0; i < n; i++) suitcase(q.at((R() - .5) * 1.5, Math.floor(i / 3) * 0.42, (R() - .5) * 1.1, R() * 3), 0.7 + R() * 0.4, 0.38 + R() * 0.08, 0.5, CASES[i % 5]); }); w.circle(p.x, p.z, 1.0); },
  conveyor(w, p) {
    const ax = p.axis === 'x', L = ax ? p.w : p.d, D = ax ? p.d : p.w;
    const g = group(q0 => { const q = q0.at(0, 0, 0, ax ? 0 : PI / 2); q.box('flat', 0x2a2826, 0, 0.8, 0, L, 0.16, D * 0.86); for (const s of [-1, 1]) { q.box('plate', IRON, 0, 0.82, s * D / 2, L, 0.36, 0.1); q.rivets(-L / 2 + 0.2, 0.82, s * (D / 2 + 0.06), L / 2 - 0.2, 0.82, s * (D / 2 + 0.06), Math.round(L / 0.6)); for (let x = -L / 2 + 0.3; x <= L / 2; x += 2) q.box('plate', DARK, x, 0.35, s * D * 0.42, 0.14, 0.7, 0.14); } for (let x = -L / 2 + 0.3; x < L / 2; x += 0.6) q.cyl('brass', 0xc8c8c8, x, 0.72, 0, 0.09, D * 0.95, { rx: PI / 2, seg: 10 }); gearDraw(q.at(L / 2 - 0.5, 0.75, D / 2 + 0.14), 0.42, 16); });
    const bags = []; for (let i = 0; i < 5; i++) { const b = group(q => suitcase(q, 0.66, 0.36, 0.46, CASES[i])); b.position.y = 0.9; g.add(b); bags.push(b); }
    g.position.set(p.x, p.y || 0, p.z); w.add(g); inZone(w, p, g); w.wallAbs(p.x, p.z, p.w, p.d, (p.y || 0) - 0.1, (p.y || 0) + 1.0);
    w.updaters.push((dt, t) => bags.forEach((b, i) => { const u = ((t * 0.6 + i / 5) % 1) * L - L / 2; if (ax) b.position.x = u; else b.position.z = u; }));
  },
  crane(w, p) { // lattice gantry with a load on a chain over its drop point
    const H = p.hgt || 9, ox = p.ox || 0, col = 0xb07840;
    const g = group(q => {
      for (const s of [-1, 1]) { for (const z of [-0.45, 0.45]) q.bar('plate', col, V(s * 5, 0, z * 1.8), V(s * 5, H, z), 0.16); for (let y = 0.4; y < H - 0.6; y += 1.2) { q.bar('plate', col, V(s * 5, y, -0.7), V(s * 5, y + 1.2, 0.6), 0.07); q.bar('plate', col, V(s * 5, y, 0.7), V(s * 5, y + 1.2, -0.6), 0.07); } q.box('plate', DARK, s * 5, 0.15, 0, 0.7, 0.3, 2.2); }
      for (const z of [-0.45, 0.45]) truss(q, V(-5.6, H, z), V(5.6, H, z), 0.8, col); q.box('plate', IRON, ox, H + 0.2, 0, 1.4, 0.6, 1.2); gearDraw(q.at(ox, H + 0.35, 0.7), 0.5, 18); q.cyl('plate', DARK, ox, H - 0.15, 0, 0.22, 0.7, { rx: PI / 2 }); q.box('plate', RUST, 4.2, H + 0.9, 0, 1.6, 1.5, 1.3); q.geo('pane', new THREE.PlaneGeometry(1, 1), 0xffffff, 4.2, H + 1.05, 0.67, 0, 0, 0, 1.1, 0.7, 1);
    });
    const n = Math.floor((H - 3.2) / 0.26), chain = group(q => { for (let i = 0; i < n; i++) q.ring('plate', DARK, 0, (i - n / 2) * 0.26, 0, 0.1, 0.03, { ry: i % 2 ? PI / 2 : 0, seg: 8, ts: 4 }); }); chain.position.set(ox, H - (H - 3.2) / 2, 0); g.add(chain);
    const load = group(q => { q.box('plate', RUST, 0, 0, 0, 2.0, 1.6, 2.0); for (const y of [-0.74, 0.74]) q.box('plate', DARK, 0, y, 0, 2.1, 0.16, 2.1); for (const a of [0, 1, 2, 3]) { const f = q.at(0, 0, 0, a * PI / 2); f.box('plate', IRON, 0, 0, 1.0, 0.14, 1.5, 0.08, 0, 0, 0.9); f.box('plate', DARK, 1.0, 0, 1.0, 0.16, 1.6, 0.16); f.rivets(-0.85, 0.55, 1.01, 0.85, 0.55, 1.01, 8); f.rod('plate', DARK, V(0.9, 0.8, 0.9), V(0, 1.5, 0), 0.03, 4); } }); load.position.set(ox, 2.4, 0); g.add(load);
    const mark = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.6 })); mark.rotation.x = -PI / 2; mark.position.set(ox, 0.03, 0); g.add(mark);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0);
    for (const sx of [-1, 1]) w.circle(p.x + sx * 5 * c, p.z - sx * 5 * s, 0.4);
    w.objects.set(p.id || 'crane', { id: p.id || 'crane', type: 'crane', x: p.x + ox * c, z: p.z - ox * s, chain, load, mark, state: 'now', label: 'Crane chain', dropY: (p.y || 0) + 0.8 });
  },
  pipe(w, p) { // arena pipe: rewind seals it, fast-forward bursts it into a spill of oil or sludge
    const L = p.len || 5, y = p.y || 0, a = p.rot || 0; w.kit.prop(p, inZone, q => { pipe(q, V(-L / 2, 0.45, 0), V(L / 2, 0.45, 0), 0.28, 0xc08a50, 'brass', 1.7); for (const x of [-L * 0.36, L * 0.36]) q.box('plate', DARK, x, 0.14, 0, 0.3, 0.28, 0.7); q.cyl('plate', DARK, 0, 0.8, 0, 0.05, 0.5, { seg: 6 }); q.cyl('brass', BRASS, 0, 0.7, 0, 0.13, 0.12); q.ring('plate', 0xd04a34, 0, 1.03, 0, 0.27, 0.04, { rx: PI / 2, seg: 18 }); for (const r of [0, PI / 3, -PI / 3]) q.box('plate', 0xd04a34, 0, 1.03, 0, 0.52, 0.03, 0.04, r); const gx = L * 0.2; q.cyl('brass', BRASS, gx, 0.86, 0.1, 0.13, 0.07, { rx: PI / 2, seg: 14 }); q.cyl('lit', 0xcfc09a, gx, 0.86, 0.14, 0.1, 0.01, { rx: PI / 2, seg: 14 }); q.cyl('brass', BRASS, gx, 0.74, 0.08, 0.025, 0.2, { seg: 6 }); });
    const spillCol = p.fluid === 'oil' ? 0x1a1408 : p.fluid === 'water' ? 0x2a4a5a : 0x2a4a3a;
    const spill = new THREE.Mesh(new THREE.CircleGeometry(p.spill || 3, 40), new THREE.MeshStandardMaterial({ color: spillCol, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.85 }));
    spill.rotation.x = -PI / 2; spill.position.set(p.x + (p.sx || 0), y + 0.025, p.z + (p.sz || 1.8)); spill.visible = false; w.add(spill);
    const flat = Math.abs(Math.cos(a)) > 0.5; w.wallAbs(p.x, p.z, flat ? L : 0.6, flat ? 0.6 : L, y - 0.1, y + 0.8);
    w.objects.set(p.id, { id: p.id, type: 'pipe', fluid: p.fluid || 'oil', x: p.x, z: p.z, spill, spillR: p.spill || 3, sx: p.x + (p.sx || 0), sz: p.z + (p.sz || 1.8), state: 'now', label: (p.fluid === 'water' ? 'Water main' : p.fluid === 'sludge' ? 'Sludge line' : 'Oil pipe') });
  },
  turntable(w, p) {
    const R = p.r || 14, h = p.h || 0; const disc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.6, 64), matFor('concrete', R / 2.6, R / 2.6)); disc.receiveShadow = true; disc.position.y = -0.3;
    const g = group(q => { q.ring('brass', BRASS, 0, 0.015, 0, R, 0.2, { rx: PI / 2, seg: 72 }); for (const s of [-0.72, 0.72]) { q.box('plate', RUST, s, 0.03, 0, 0.16, 0.06, R * 1.94); q.box('brass', 0xd8dce0, s, 0.07, 0, 0.08, 0.05, R * 1.94); } for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; q.box('plate', IRON, Math.cos(a) * R * 0.82, 0.012, Math.sin(a) * R * 0.82, R * 0.3, 0.03, 0.12, -a); } q.ring('plate', IRON, 0, 0.012, 0, R * 0.66, 0.07, { rx: PI / 2, seg: 60, ts: 4 }); q.ring('plasma', CYAN, 0, 0.02, 0, R * 0.35, 0.1, { rx: PI / 2, seg: 48 }); q.ring('brass', BRASS, 0, 0.01, 0, R * 0.35 + 0.16, 0.06, { rx: PI / 2, seg: 48 }); q.halo(CYAN, 0, 0.03, 0, R * 1.3, 0.22, { rx: -PI / 2 }); });
    g.add(disc); g.position.set(p.x, h, p.z); w.add(g); w.floor(p.x, p.z, R * 2, R * 2, h); w.updaters.push((dt, t) => { g.rotation.y = t * 0.03; });
  },
  boiler(w, p) { // riveted boiler with hoops, domes, gauges and a firebox door
    const r = p.r || 1.6, L = p.len || 5, y = p.y || 0;
    w.kit.prop(p, inZone, q => {
      q.cyl('rust', WOOD, 0, r, 0, r * 0.94, L * 0.92, { rz: PI / 2, seg: 24 }); for (const s of [-1, 1]) { q.geo('rust', new THREE.SphereGeometry(1, 20, 8, 0, PI * 2, 0, PI / 2), WOOD, s * L * 0.46, r, 0, 0, 0, -s * PI / 2, r * 0.94, r * 0.3, r * 0.94); q.box('plate', DARK, s * L * 0.3, r * 0.3, 0, 0.4, r * 0.6, r * 1.5); }
      for (let i = 0; i <= 4; i++) { const x = (i / 4 - 0.5) * L * 0.88; q.cyl('plate', RUST, x, r, 0, r, 0.14, { rz: PI / 2, seg: 24 }); if (E.quality === 'high') for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; q.ball('brass', BRASS, x, r + Math.cos(a) * r, Math.sin(a) * r, 0.04); } }
      q.cyl('brass', BRASS, -L * 0.18, r * 2.02, 0, 0.32, 0.4, { seg: 14 }); q.ball('brass', BRASS, -L * 0.18, r * 2.02 + 0.2, 0, 0.32, 0.2); pipe(q, V(L * 0.2, r * 1.9, 0), V(L * 0.2, r * 1.9 + 1.6, 0), 0.13, RUST); q.cyl('brass', BRASS, 0.2, r * 1.25, r * 0.97, 0.18, 0.12, { rx: PI / 2 }); q.cyl('lit', 0xcfc09a, 0.2, r * 1.25, r * 0.97 + 0.07, 0.14, 0.01, { rx: PI / 2 });
      const f = q.at(L / 2 + 0.04, r, 0, PI / 2); f.cyl('plate', DARK, 0, 0, 0.1, 0.62, 0.16, { rx: PI / 2, seg: 18 }); f.cyl('lit', new THREE.Color(0xff6a20).multiplyScalar(1.9), 0, 0, 0.2, 0.42, 0.02, { rx: PI / 2, seg: 18 }); for (let i = -2; i <= 2; i++) f.box('plate', DARK, i * 0.16, 0, 0.22, 0.04, 0.84, 0.03); f.halo(0xff6a20, 0, 0, 0.35, 2.6, 0.6);
    });
    pointLight(w, p.x + Math.cos(p.rot || 0) * (L / 2 + 0.8), y + 1.5, p.z - Math.sin(p.rot || 0) * (L / 2 + 0.8), 0xff6a20, 14, 9); if (!E.lowfx) steam(w, p.x, y + r * 2 + 1.2, p.z, { n: 8, size: 1.8, opacity: 0.25 });
    const rotd = turned(p); w.wallAbs(p.x, p.z, rotd ? r * 2 : L, rotd ? L : r * 2, y - 0.1, y + 3.4);
  },
  gear(w, p) { const r = (p.r || 2) * 1.2; const g = group(q => gearDraw(q, r, Math.round(16 + r * 6))); g.position.set(p.x, p.y ?? (p.r || 2), p.z); g.rotation.y = p.rot || 0; w.add(g); w.updaters.push((dt, t) => { g.rotation.z = t * (p.spin ?? 0.2); }); },
  scaffold(w, p) {
    const W = p.w || 4, H = p.hgt || 6; w.kit.prop(p, inZone, q => { for (const x of [-W / 2, W / 2]) for (const z of [-0.8, 0.8]) q.cyl('plate', RUST, x, H / 2, z, 0.055, H, { seg: 8 }); for (let y = 1.5; y < H; y += 1.5) { for (const z of [-0.6, 0, 0.6]) q.box('wood', WOOD, (z * 0.2), y, z, W + 0.3, 0.06, 0.54); for (const z of [-0.8, 0.8]) { q.rod('plate', IRON, V(-W / 2, y, z), V(W / 2, y, z), 0.035, 6); q.rod('plate', IRON, V(-W / 2, y - 1.5, z), V(W / 2, y, z), 0.028, 6); } } });
    if (p.solid !== false) w.wallAbs(p.x, p.z, W, 1.8, -1, H);
  },
  brazier(w, p) {
    const y = p.y || 0; w.kit.prop(p, inZone, q => { q.cyl('plate', DARK, 0, 0.62, 0, 0.3, 0.9, { seg: 12, top: 1.2 }); for (const h of [0.3, 0.65, 1.0]) q.ring('plate', RUST, 0, h, 0, 0.3 + h * 0.06, 0.03, { rx: PI / 2, seg: 14, ts: 4 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; q.box('lit', new THREE.Color(0xff6a20).multiplyScalar(1.6), Math.cos(a) * 0.325, 0.68, Math.sin(a) * 0.325, 0.07, 0.3, 0.07, -a); } });
    const mk = (r, h, c, k) => { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); f.position.set(p.x, y + 1.05 + h / 2, p.z); w.add(f); return f; };
    const fs = [mk(0.3, 0.9, 0xff5a1a, 1.4), mk(0.2, 0.65, 0xffa040, 1.8), mk(0.1, 0.42, 0xfff0b0, 2)]; w.circle(p.x, p.z, 0.5); const L = pointLight(w, p.x, y + 1.8, p.z, 0xff7a2a, 18, 11);
    w.updaters.push((dt, t) => { fs.forEach((f, i) => { f.scale.set(1 + Math.sin(t * (13 + i * 4)) * 0.12, 1 + Math.sin(t * (17 - i * 3)) * 0.2, 1 + Math.cos(t * 11 + i) * 0.12); f.rotation.y = t * (2 + i); }); L.intensity = 16 + Math.sin(t * 19) * 3.5; });
  },
  pedestal(w, p) { // anchor beacon slot
    const g = group(q => { q.cyl('stone', STONE, 0, 0.1, 0, 0.55, 0.2, { seg: 8 }); q.cyl('plate', DARK, 0, 0.5, 0, 0.34, 0.7, { seg: 8, top: 0.75 }); for (const y of [0.24, 0.82]) q.cyl('brass', BRASS, 0, y, 0, 0.38, 0.08, { seg: 16 }); q.ring('brass', BRASS, 0, 1.05, 0, 0.28, 0.04, { rx: PI / 2 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2; q.box('brass', BRASS, Math.cos(a) * 0.29, 0.96, Math.sin(a) * 0.29, 0.05, 0.26, 0.05); } gearDraw(q.at(0, 0.92, 0, 0, PI / 2), 0.26, 16); });
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), glowMat(0x6ff3ff, 2.6)); beacon.position.y = 1.35; beacon.visible = false; g.add(beacon);
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.circle(p.x, p.z, 0.5); w.anchorsVis.push({ id: p.id, beacon, zone: p.zone }); w.updaters.push((dt, t) => { beacon.rotation.y = t; beacon.position.y = 1.35 + Math.sin(t * 2) * 0.05; });
  },
  safe(w, p) {
    w.kit.prop(p, inZone, q => { q.box('plate', 0x6a8a78, 0, 0.75, 0, 1.2, 1.4, 1.0); q.box('plate', DARK, 0, 0.06, 0, 1.26, 0.12, 1.06); q.box('plate', 0x86a894, 0, 0.76, 0.51, 0.98, 1.16, 0.07); q.box('brass', BRASS, 0, 0.76, 0.52, 0.82, 1.0, 0.065); q.box('plate', 0x6a8a78, 0, 0.76, 0.53, 0.78, 0.96, 0.07); for (const x of [-0.2, 0.2]) { q.cyl('brass', BRASS, x, 0.95, 0.59, 0.13, 0.06, { rx: PI / 2, seg: 20 }); q.cyl('plate', DARK, x, 0.95, 0.63, 0.05, 0.05, { rx: PI / 2 }); } q.ring('brass', BRASS, 0, 0.55, 0.62, 0.15, 0.022, { seg: 18 }); for (let i = 0; i < 3; i++) q.box('brass', BRASS, 0, 0.55, 0.62, 0.36, 0.025, 0.025, 0, 0, i * PI / 3); for (const y of [0.35, 1.15]) q.cyl('plate', DARK, -0.55, y, 0.54, 0.05, 0.2, { seg: 8 }); }); w.circle(p.x, p.z, 0.7);
  },
  lift(w, p) { // brass cage lift with a counterweight
    const H = p.hgt || 6; const g = group(q => { for (const x of [-1.35, 1.35]) { q.box('plate', IRON, x, (H + 3) / 2, -1.3, 0.24, H + 3, 0.2); q.rivets(x, 0.4, -1.18, x, H + 2.6, -1.18, 16); } for (let y = 1; y < H + 3; y += 2) q.bar('plate', DARK, V(-1.3, y - 1, -1.32), V(1.3, y + 0.9, -1.32), 0.08); q.box('plate', IRON, 0, H + 3, -1.0, 3, 0.4, 1.0); gearDraw(q.at(0, H + 3.4, -0.9), 0.7, 22); });
    const cage = group(q => { q.box('plate', DARK, 0, 0.05, 0, 2.4, 0.1, 2.4); q.box('brass', BRASS, 0, 2.6, 0, 2.5, 0.12, 2.5); q.cyl('brass', BRASS, 0, 2.82, 0, 1.2, 0.35, { seg: 8, top: 0.4 }); for (const s of [-1, 1]) for (const t of [-1, 1]) q.box('brass', BRASS, s * 1.15, 1.3, t * 1.15, 0.09, 2.6, 0.09); for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) { q.box('brass', BRASS, s * 1.17, 1.3, i * 0.24, 0.025, 2.5, 0.025); if (s < 0) q.box('brass', BRASS, i * 0.24, 1.3, -1.17, 0.025, 2.5, 0.025); } for (const y of [0.9, 1.8]) for (const s of [-1, 1]) q.box('brass', BRASS, s * 1.17, y, 0, 0.05, 0.06, 2.3); q.ball('lit', new THREE.Color(WARM).multiplyScalar(2), 0, 2.4, 0, 0.1); });
    cage.position.y = 0; g.add(cage); g.userData.cage = cage;
    const cw = group(q => { q.box('plate', DARK, 0, 0, 0, 0.6, 1.2, 0.4); for (const y of [-0.4, 0, 0.4]) q.box('plate', RUST, 0, y, 0, 0.64, 0.1, 0.44); }); cw.position.set(1.0, p.counterweight === 'down' ? 0.7 : H + 1.5, -1.0); g.add(cw); g.userData.cw = cw;
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.lift = { g, cage, H, x: p.x, z: p.z }; w.wallAbs(p.x, p.z, 2.6, 2.6, (p.y || 0) - 0.1, (p.y || 0) + 2.9);
  },

  // ---------- market, library and wood ----------
  stall(w, p) { // market stall: patched canvas awning, stocked counter, back shelf, hanging lantern
    const W = p.w || 3, D = p.d || 1.6, y = p.y || 0, R = rng(p.x + 3, p.z), col = new THREE.Color(p.color ?? 0x7a3a2a).lerp(new THREE.Color(0x9a7048), 0.35), F = D / 2;
    w.kit.prop(p, inZone, q => {
      q.box('wood', 0xc0a080, 0, 0.94, F - 0.35, W, 0.08, 0.82); q.box('wood', WOOD, 0, 0.46, F - 0.32, W * 0.96, 0.9, 0.62); for (let i = 0; i <= 4; i++) q.box('wood', 0x907058, (i / 4 - 0.5) * W * 0.94, 0.46, F + 0.01, 0.09, 0.9, 0.06);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.cyl('wood', 0x907058, sx * W / 2, 1.3, sz * F, 0.06, 2.6, { seg: 6 });
      const n = Math.round(W * 2.2); for (let i = 0; i < n; i++) { const x = (i + 0.5 - n / 2) * (W + 0.5) / n, c = col.clone().multiplyScalar(i % 2 ? 1 : 0.62); q.box('flat', c, x, 2.78, 0, (W + 0.5) / n, 0.035, D + 0.9, 0, 0.26); q.box('flat', c, x, 2.42 - (i % 2) * 0.05, F + 0.42, (W + 0.5) / n, 0.26 + (i % 2) * 0.1, 0.025); }
      q.rod('plate', DARK, V(-W / 2 - 0.2, 2.52, F + 0.4), V(W / 2 + 0.2, 2.52, F + 0.4), 0.025, 6); q.box('wood', 0x80604a, 0, 1.55, -F + 0.05, W * 0.94, 1.5, 0.05); for (const h of [1.1, 1.6, 2.05]) { q.box('wood', WOOD, 0, h, -F + 0.2, W * 0.92, 0.04, 0.3); for (let x = -W * 0.42; x < W * 0.42; x += 0.17 + R() * 0.16) { const k = R(), c = [0x8a6a3e, 0x5a7a88, 0x8a4a34, 0xb8a880, 0x5a7a58][R() * 5 | 0]; k < 0.5 ? q.cyl('flat', c, x, h + 0.12, -F + 0.2, 0.05, 0.2, { seg: 7, top: 0.7 }) : k < 0.8 ? q.box('flat', c, x, h + 0.1, -F + 0.2, 0.1, 0.18, 0.16) : q.cyl('plasma', p.glow ?? CYAN, x, h + 0.11, -F + 0.2, 0.045, 0.18, { seg: 7 }); } }
      for (let x = -W / 2 + 0.3; x < W / 2 - 0.2; x += 0.42 + R() * 0.2) { const k = R(); if (k < 0.3) suitcase(q.at(x, 0.98, F - 0.38, R() - 0.5), 0.34, 0.2, 0.24, CASES[R() * 5 | 0]); else if (k < 0.55) { q.box('wood', 0xb09070, x, 1.05, F - 0.35, 0.34, 0.14, 0.42); for (let i = 0; i < 5; i++) q.ball('flat', [0xb86a3a, 0x7a8a4a][i % 2], x - 0.1 + (i % 3) * 0.1, 1.15, F - 0.45 + (i > 2 ? 0.16 : 0), 0.06); } else if (k < 0.8) { q.cyl('brass', BRASS, x, 1.08, F - 0.35, 0.09, 0.2, { seg: 10, top: 0.6 }); } else gearDraw(q.at(x, 1.12, F - 0.3, 0, -0.3), 0.14, 14); }
      if (p.glow) { q.ball('lit', new THREE.Color(p.glow).multiplyScalar(1.8), 0, 1.16, F - 0.35, 0.12); q.halo(p.glow, 0, 1.2, F - 0.18, 1.5, 0.5); }
      for (let i = 0; i < 3; i++) q.box('flat', [0xcdbb90, 0xb49a68, 0xd8ccae][i], (i - 1) * W * 0.24 + R() * 0.2, 1.5 + R() * 0.2, -F - 0.0, 0.42, 0.58, 0.02, 0, 0, (R() - .5) * 0.12); crateBox(q.at(-W * 0.28, 0, -F - 0.42, R()), 0.7, 0.6, 0.6); barrel(q.at(W * 0.34, 0, -F - 0.4)); q.ball('lit', new THREE.Color(WARM).multiplyScalar(2.2), W / 2, 2.05, -F - 0.16, 0.08); q.halo(WARM, W / 2 - 0.3, 1.8, -F - 0.05, 3, 0.4, { ry: PI });
      cagedLamp(q.at(W * 0.3, 2.5, F * 0.4), WARM, 0.55); q.ball('lit', new THREE.Color(WARM).multiplyScalar(2.6), W * 0.3, 2.3, F * 0.4, 0.07); q.halo(WARM, W * 0.3, 2.25, F * 0.4 + 0.1, 2.6, 0.45); q.halo(WARM, 0, 1.6, -F + 0.4, W * 1.3, 0.2, { sy: 2.4 });
    });
    if (p.text) { const t = textSprite(p.text, '#f1dcaa', 44, true); t.position.set(p.x + Math.sin(p.rot || 0) * (F + 0.5), y + 3.3, p.z + Math.cos(p.rot || 0) * (F + 0.5)); t.scale.multiplyScalar(0.5); w.add(t); }
    pointLight(w, p.x + Math.sin(p.rot || 0) * F, y + 2.2, p.z + Math.cos(p.rot || 0) * F, WARM, 9, 7);
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), dd = D + 0.75, cz = -0.375; w.wallAbs(p.x + s * cz, p.z + c * cz, Math.abs(c) > 0.5 ? W : dd, Math.abs(c) > 0.5 ? dd : W, y - 0.1, y + 1.0);
  },
  chains(w, p) { // the chains the market hangs on, with great wheels turning in the dark above
    const R = rng(p.x, p.z + 9); for (let i = 0; i < (p.n || 6); i++) { const x = p.x + (R() - .5) * (p.spread || 20), z = p.z + (R() - .5) * (p.spread || 20), h = 16 + R() * 10, turn = R() * 3; if (p.clear?.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue; const q = w.kit.pen(x, p.y || 0, z, turn); const step = 0.62; for (let y = 0.3; y < h; y += step) q.ring('plate', RUST, 0, y, 0, 0.26, 0.07, { ry: Math.round(y / step) % 2 ? PI / 2 : 0, seg: 8, ts: 4 }); q.box('plate', DARK, 0, 0.1, 0, 0.9, 0.2, 0.9); if (i % 2 === 0) { const g = group(k => gearDraw(k, 1.8 + R() * 1.6, 28)); g.position.set(x, 11 + R() * 4, z); g.rotation.y = R() * 3; w.add(g); const s = i % 4 ? 1 : -1; w.updaters.push((dt, t) => { g.rotation.z = t * 0.15 * s; }); } }
  },
  lanterns(w, p) { // paper lanterns on a sagging line
    const a = V(p.x1, p.y ?? 4, p.z1), b = V(p.x2, p.y ?? 4, p.z2), n = p.n || 6, col = new THREE.Color(p.color ?? 0xffa040), at = t => { const v = a.clone().lerp(b, t); v.y -= Math.sin(t * PI) * 0.9; return v; };
    for (let i = 0; i < 16; i++) { const u = at(i / 16), v = at((i + 1) / 16); w.kit.pen(u.x, u.y, u.z).rod('plate', DARK, V(0, 0, 0), v.sub(u), 0.02, 4); }
    for (let i = 1; i < n; i++) { const v = at(i / n), q = w.kit.pen(v.x, v.y, v.z, i); q.cyl('plate', DARK, 0, -0.14, 0, 0.09, 0.05, { seg: 8 }); q.cyl('lit', col.clone().multiplyScalar(1.5), 0, -0.24, 0, 0.18, 0.16, { seg: 10, top: 0.6 }); q.cyl('lit', col.clone().multiplyScalar(1.1), 0, -0.4, 0, 0.12, 0.16, { seg: 10, top: 1.5 }); q.cyl('plate', DARK, 0, -0.5, 0, 0.07, 0.04, { seg: 8 }); for (const r of [0, PI / 2, PI, -PI / 2]) q.halo(col, Math.sin(r) * 0.2, -0.32, Math.cos(r) * 0.2, 1.5, 0.25, { ry: r }); if (!E.lowfx && i % 2 === 0) pointLight(w, v.x, v.y - 0.4, v.z, p.color ?? 0xffa040, (p.i ?? 5) * 1.8, 9); }
  },
  jars(w, p) { // shelves of bottled light
    const n = p.n || 12, cols = [0xd8c8ff, 0xffe0a0, 0x9fe8ff]; w.kit.prop(p, inZone, q => { q.box('wood', 0x80604a, 0, 0.9, -0.28, 2.7, 1.9, 0.05); for (const s of [-1.33, 1.33]) q.box('wood', WOOD, s, 0.9, -0.08, 0.07, 1.9, 0.44); for (let r = 0; r <= n / 6; r++) q.box('wood', WOOD, 0, 0.4 + r * 0.6, -0.08, 2.7, 0.06, 0.44); for (let i = 0; i < n; i++) { const x = (i % 6) * 0.42 - 1.05, y = 0.44 + Math.floor(i / 6) * 0.6; q.cyl('plasma', cols[i % 3], x, y + 0.16, 0, 0.12, 0.3, { seg: 10 }); q.cyl('brass', BRASS, x, y + 0.34, 0, 0.1, 0.06, { seg: 10 }); q.cyl('brass', BRASS, x, y + 0.015, 0, 0.135, 0.03, { seg: 10 }); } q.halo(0xe8e0ff, 0, 0.95, 0.25, 4, 0.3, { sy: 2.6 }); });
    w.circle(p.x, p.z, 1.1, (p.y || 0) - 1, (p.y || 0) + 2);
  },
  tree(w, p) { // an ancient Coalsack tree: buttress roots, heavy boughs, starlight winding up the bark
    const h = p.h || 7, s = (p.s || 1) * 1.15, R = rng(p.x * 3, p.z * 7), bark = p.dead ? 0x9c9a94 : 0xc8a888, y = p.y || 0, leaf = new THREE.Color(p.leaf ?? 0x9fd8ff); const lean = (R() - .5) * 0.5, seg = E.quality === 'high' ? 10 : 7;
    const limb = (q, a, b, r0, r1, big) => { const m = a.clone().lerp(b, 0.5).add(V((R() - .5) * 0.5, 0.15, (R() - .5) * 0.5)); const c = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 5, 1, big ? 14 : seg > 8 ? 6 : 5); const P = c.attributes.position, cv = new THREE.CatmullRomCurve3([a, m, b]); const nr = big ? 15 : seg > 8 ? 7 : 6; for (let i = 0; i < P.count; i++) { const k = Math.floor(i / nr) / 5, o = cv.getPointAt(k), r = (r0 + (r1 - r0) * k) * (big ? 1 + 0.13 * Math.sin((i % nr) / 14 * PI * 10 + k * 3) + 0.5 * Math.max(0, 0.3 - k) : 1); P.setXYZ(i, o.x + (P.getX(i) - o.x) * r, o.y + (P.getY(i) - o.y) * r, o.z + (P.getZ(i) - o.z) * r); } q.geo('bark', c, bark); };
    w.kit.prop({ ...p, rot: p.rot ?? R() * 6 }, inZone, q => {
      limb(q, V(0, 0, 0), V(lean, h * 0.62, 0), 0.62 * s, 0.4 * s, true); for (let i = 0; i < 9; i++) { const a = i * 0.7 + R() * 0.4, d = (1.0 + R() * 1.1) * s; limb(q, V(Math.cos(a) * 0.42 * s, (0.4 + R() * 0.6) * s, Math.sin(a) * 0.42 * s), V(Math.cos(a) * d, -0.1, Math.sin(a) * d), 0.2 * s, 0.06 * s); }
      const top = V(lean, h * 0.6, 0); for (let i = 0; i < 6; i++) { const a = i * 1.05 + R(), l = (1.6 + R() * 1.6) * s, e = top.clone().add(V(Math.cos(a) * l, h * (0.16 + R() * 0.3), Math.sin(a) * l)); limb(q, top.clone().add(V(0, -R() * h * 0.16, 0)), e, 0.24 * s, 0.05 * s); limb(q, e.clone().lerp(top, 0.35), e.clone().add(V((R() - .5) * 2, 0.4 + R() * 0.8, (R() - .5) * 2)), 0.1 * s, 0.025); if (!p.dead) for (let k = 0; k < (seg > 8 ? 9 : 5); k++) q.geo('leaf', new THREE.OctahedronGeometry(1, 0), leaf.clone().multiplyScalar(0.25 + R() * 0.55), e.x + (R() - .5) * 2.4 * s, e.y + (R() - .3) * 1.4 * s, e.z + (R() - .5) * 2.4 * s, R() * 3, R() * 3, 0, 0.5 * s * (0.5 + R()), 0.12, 0.34 * s * (0.5 + R())); }
      if (!p.dead && (p.plaque || R() < 0.4)) { const pts = []; for (let i = 0; i <= 26; i++) { const k = i / 26, a = k * 9 + p.x, r = (1.5 - k * 0.75 + Math.sin(k * 14) * 0.1) * s * 0.75; pts.push(V(Math.cos(a) * r + lean * k, 0.12 + k * h * 0.72, Math.sin(a) * r)); } const cv = new THREE.CatmullRomCurve3(pts); q.geo('plasma', new THREE.TubeGeometry(cv, 60, 0.028, 4), CYAN); q.geo('plasma', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v, i) => v.clone().add(V(Math.sin(i) * 0.12, 0.12, Math.cos(i) * 0.12)))), 60, 0.014, 3), CYAN); }
      if (p.plaque) { q.box('brass', BRASS, 0, 1.45, 0.66 * s, 0.56, 0.34, 0.05); gearDraw(q.at(0.1, 2.3, 0.56 * s), 0.3, 16); }
    });
    w.circle(p.x, p.z, 0.92 * s, y - 1, y + h);
  },
  bookshelf(w, p) { // library stack with cornice, ladder rail and reading lights
    const W = p.w || 4, H = p.h || 5, R = rng(p.x, p.z), cols = [0x8a4034, 0x40587c, 0x54704a, 0xa07c40, 0x6c4a66, 0xc8b88c, 0x5c4030];
    w.kit.prop(p, inZone, q => {
      q.box('wood', 0x7a5c48, 0, H / 2, -0.32, W, H, 0.16); const n = Math.max(1, Math.round(W / 2)); for (let i = 0; i <= n; i++) { q.box('wood', 0xa88464, -W / 2 + i * W / n, H / 2, 0, 0.12, H, 0.84); q.box('brass', BRASS, -W / 2 + i * W / n, H - 0.3, 0.44, 0.16, 0.3, 0.05); }
      q.box('wood', 0xa88464, 0, H, 0, W + 0.2, 0.2, 1.0); q.box('wood', 0xa88464, 0, 0.12, 0, W + 0.1, 0.24, 0.92); q.rod('brass', BRASS, V(-W / 2, H * 0.72, 0.5), V(W / 2, H * 0.72, 0.5), 0.025, 6);
      for (let r = 0; r < Math.floor(H / 0.9); r++) { const y = 0.3 + r * 0.9; q.box('wood', 0x98765a, 0, y, 0, W, 0.05, 0.8); let x = -W / 2 + 0.12; while (x < W / 2 - 0.2) { if (R() < (p.gaps || 0.12)) { x += 0.2 + R() * 0.3; continue; } const bw = (E.quality === 'high' ? 0.09 : 0.14) + R() * 0.09, bh = 0.5 + R() * 0.24, c = new THREE.Color(cols[R() * 7 | 0]).multiplyScalar((0.7 + R() * 0.5) * (p.dim || 1)); q.box('flat', c, x + bw / 2, y + 0.025 + bh / 2, 0.08, bw, bh, 0.5, 0, 0, R() < 0.06 ? 0.14 : 0); if (R() < 0.5) q.box('brass', BRASS, x + bw / 2, y + bh * 0.8, 0.332, bw * 0.94, 0.03, 0.006); x += bw + 0.008; } }
      if (p.bare) return;
      for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * W / n; q.rod('brass', BRASS, V(x, H + 0.1, 0.4), V(x, H + 0.05, 0.85), 0.02, 5); q.cyl('lit', new THREE.Color(WARM).multiplyScalar(2), x, H, 0.85, 0.05, 0.1, { seg: 8 }); q.halo(WARM, x, H - 0.8, 0.47, 2.2, 0.4, { sy: 3 }); }
      const lx = (R() - .5) * (W - 1.4); for (const s of [-0.24, 0.24]) q.rod('wood', 0xc0a080, V(lx + s, 0, 1.15), V(lx + s, H * 0.74, 0.52), 0.035, 6); for (let k = 0.08; k < 0.96; k += 0.35 / (H * 0.74)) q.box('wood', 0xc0a080, lx, k * H * 0.74, 1.15 - 0.63 * k, 0.48, 0.03, 0.06);
    });
    const horiz = !turned(p); w.wallAbs(p.x, p.z, horiz ? W : 0.8, horiz ? 0.8 : W, (p.y || 0) - 0.1, (p.y || 0) + H);
  },
  clerkdesk(w, p) { // the endless desks of the Still City
    const W = p.w || 2.0, y = p.y || 0, R = rng(p.x, p.z);
    w.kit.prop(p, inZone, q => {
      q.box('wood', 0xd0a884, 0, 0.94, 0, W, 0.08, 1.1); q.box('flat', 0x2c4034, 0, 0.984, 0.08, W * 0.6, 0.01, 0.7); q.box('brass', BRASS, 0, 0.89, 0, W * 1.005, 0.02, 1.108); for (const s of [-1, 1]) { q.box('wood', 0xa07c60, s * (W / 2 - 0.3), 0.45, 0, 0.5, 0.88, 1.0); for (const e of [-1, 1]) for (const h of [0.2, 0.46, 0.72]) { q.box('wood', 0xc49c78, s * (W / 2 - 0.3), h, e * 0.51, 0.42, 0.22, 0.03); q.ball('brass', BRASS, s * (W / 2 - 0.3), h, e * 0.54, 0.022); } } q.box('wood', 0x907058, 0, 0.55, -0.4, W - 1, 0.6, 0.04);
      const n = 5 + (R() * 8 | 0); for (let i = 0; i < n; i++) q.box('flat', [0xd2c4a0, 0xc4b490, 0xe0d4b4][i % 3], -W * 0.3 + (R() - .5) * 0.06, 1.01 + i * 0.045, -0.2, 0.42, 0.04, 0.3, (R() - .5) * 0.4); q.box('flat', 0xe6dcc0, 0.04, 0.995, 0.12, 0.3, 0.006, 0.42, 0.1); if (p.stamp !== false) { q.cyl('brass', BRASS, 0.3, 1.03, 0.16, 0.06, 0.08); q.ball('wood', 0xc08060, 0.3, 1.12, 0.16, 0.045, 0.06); }
      const l = q.at(W * 0.34, 0.98, -0.28); l.cyl('brass', BRASS, 0, 0.02, 0, 0.1, 0.04); l.cyl('brass', BRASS, 0, 0.2, 0, 0.018, 0.36, { seg: 6 }); l.geo('flat', new THREE.CylinderGeometry(0.1, 0.1, 0.34, 12, 1, true, 0, PI), 0x2c7a54, 0, 0.36, 0, 0, 0, PI / 2); l.cyl('lit', new THREE.Color(0xffd890).multiplyScalar(1.8), 0, 0.34, 0, 0.03, 0.28, { rz: PI / 2, seg: 6 }); l.halo(0xffd890, 0, 0.012, 0.1, 1.2, 0.5, { rx: -PI / 2 }); l.halo(0xffd890, 0, 0.28, 0.13, 0.9, 0.3); l.halo(0xffd890, 0, 0.28, -0.13, 0.9, 0.3, { ry: PI });
    });
    if (p.solid !== false) w.circle(p.x, p.z, W * 0.45, y - 1, y + 1.2);
  },
});
