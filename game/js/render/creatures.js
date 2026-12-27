// The things that aren't people: hungry luggage, ledger moths, the Clerical Automaton, Officer Zuben's
// Reconciler and the Quiet Engine. Built with the same pen as the city, so they share its iron and brass.
// Each jointed part is one small group; models.js animates them through rig.parts.
import * as THREE from 'three';
import { group, gearDraw, suitcase, cagedLamp, IRON, DARK, RUST, BRASS, WOOD, WARM, CYAN } from './scenery.js';
import { humanoid } from './figure.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const glow = (color, i = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i), toneMapped: false });
const lit = (c, k) => new THREE.Color(c).multiplyScalar(k);
const RED = 0x9a3a2a, BONE = 0xd8caa4;
const start = (creature, t = Math.random() * 10) => { const root = new THREE.Group(); return { root, parts: {}, t, anim: 'idle', creature, animT: 0, flash: 0 }; };
const add = (parent, fn, x = 0, y = 0, z = 0) => { const g = group(fn); g.position.set(x, y, z); g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); parent.add(g); return g; };
const boltRing = (p, r, z, n, s = 0.04) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; p.ball('plate', IRON, Math.cos(a) * r, Math.sin(a) * r, z, s); } };

// A suitcase nobody claimed, which has started claiming people.
export function unclaimed() {
  const rig = start('unclaimed'), root = rig.root;
  add(root, p => {
    p.box('flat', 0x7a4c2c, 0, 0.26, 0, 0.92, 0.36, 0.56); p.box('flat', 0x5a1812, 0, 0.445, 0, 0.84, 0.01, 0.48);
    for (const s of [-1, 1]) { p.box('flat', 0x3c2416, s * 0.27, 0.26, 0, 0.07, 0.375, 0.585); p.box('brass', BRASS, s * 0.27, 0.36, 0.3, 0.09, 0.07, 0.02); for (const e of [-1, 1]) for (const y of [0.09, 0.43]) p.box('brass', BRASS, s * 0.435, y, e * 0.255, 0.075, 0.05, 0.075); }
    for (let i = 0; i < 9; i++) p.cyl('flat', BONE, -0.38 + i * 0.095, 0.49, 0.245, 0.028, 0.1 + (i % 3) * 0.02, { seg: 5, top: 0.05 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.cyl('flat', BONE, s * 0.43, 0.48, 0.15 - i * 0.11, 0.024, 0.08, { seg: 5, top: 0.05 });
    p.box('flat', 0xd8c89c, -0.08, 0.2, 0.284, 0.17, 0.11, 0.006, 0, 0, 0.08); p.box('flat', 0x9a3a2a, 0.08, 0.28, 0.284, 0.12, 0.08, 0.006, 0, 0, -0.15); p.rod('flat', 0x3c2416, V(0.4, 0.4, 0.28), V(0.44, 0.2, 0.34), 0.008, 4); p.box('flat', 0xe0d4b0, 0.45, 0.15, 0.35, 0.09, 0.13, 0.008, 0, 0, 0.2);
    for (const [x, z] of [[-0.34, 0.2], [0.34, 0.2], [-0.34, -0.2], [0.34, -0.2]]) { p.rod('flat', 0x2c1c12, V(x, 0.12, z), V(x * 1.35, 0.1, z * 1.5), 0.035, 6); p.rod('flat', 0x2c1c12, V(x * 1.35, 0.1, z * 1.5), V(x * 1.45, 0, z * 1.8), 0.025, 6); }
  });
  const lid = add(root, p => {
    p.box('flat', 0x865634, 0, 0.065, 0.28, 0.93, 0.13, 0.57); p.box('flat', 0x5a1812, 0, -0.004, 0.28, 0.84, 0.01, 0.48); for (const s of [-1, 1]) { p.box('flat', 0x3c2416, s * 0.27, 0.066, 0.28, 0.07, 0.145, 0.59); for (const z of [0.02, 0.54]) p.box('brass', BRASS, s * 0.435, 0.105, z, 0.075, 0.06, 0.075); p.ball('lit', lit(0xffa040, 2.4), s * 0.17, 0.06, 0.57, 0.04); p.halo(0xffa040, s * 0.17, 0.06, 0.61, 0.3, 0.6); p.box('flat', 0x4a2c1a, s * 0.17, 0.112, 0.585, 0.13, 0.03, 0.05, 0, 0, s * 0.35); }
    p.ring('flat', 0x2c1c12, 0, 0.13, 0.28, 0.1, 0.022, { arc: PI, seg: 12 }); for (let i = 0; i < 8; i++) p.cyl('flat', BONE, -0.335 + i * 0.095, -0.045, 0.53, 0.028, 0.1 + (i % 2) * 0.04, { seg: 5, top: 0.05, rx: PI });
  }, 0, 0.45, -0.28);
  rig.parts.lid = lid; rig.height = 0.6; return rig;
}

// Ledger moth: wings of ruled paper with burning eye-spots.
let wingTex = null;
function wingMap() {
  if (wingTex) return wingTex; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const edge = () => { g.beginPath(); g.moveTo(4, 150); g.bezierCurveTo(60, 60, 150, 8, 246, 14); g.bezierCurveTo(238, 70, 232, 110, 206, 140); g.bezierCurveTo(196, 190, 150, 232, 96, 236); g.bezierCurveTo(50, 226, 16, 190, 4, 150); g.closePath(); };
  edge(); g.save(); g.clip(); const r = g.createRadialGradient(20, 150, 10, 60, 130, 230); r.addColorStop(0, '#8a6a48'); r.addColorStop(0.35, '#dccba2'); r.addColorStop(0.8, '#c4a878'); r.addColorStop(1, '#5a4028'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#4a5a6a88'; g.lineWidth = 1.5; for (let y = 10; y < 256; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.fillStyle = '#2a2018bb'; for (let y = 22; y < 240; y += 24) for (let x = 50; x < 210; x += 30) if ((x * 7 + y * 3) % 5) g.fillRect(x, y - 6, 8 + (x * y) % 16, 3);
  g.strokeStyle = '#4a3220'; g.lineWidth = 3; for (const [x, y] of [[240, 20], [210, 120], [160, 215], [90, 234], [180, 40]]) { g.beginPath(); g.moveTo(6, 150); g.quadraticCurveTo(x * 0.5, y * 0.5 + 60, x, y); g.stroke(); }
  for (const [x, y, k] of [[165, 82, 24], [112, 186, 16]]) for (const [f, col] of [[1, '#20140e'], [0.72, '#b8742c'], [0.45, '#ffe0a0'], [0.2, '#20140e']]) { g.fillStyle = col; g.beginPath(); g.arc(x, y, k * f, 0, 7); g.fill(); } g.restore(); edge(); g.lineWidth = 6; g.strokeStyle = '#2a1a10'; g.stroke();
  wingTex = new THREE.CanvasTexture(c); wingTex.colorSpace = THREE.SRGBColorSpace; return wingTex;
}
export function moth() {
  const rig = start('moth'), root = rig.root;
  const body = add(root, p => { for (let i = 0; i < 7; i++) p.ball('flat', i % 2 ? 0x6a4c34 : 0x9a7a54, 0, -i * 0.012, 0.12 - i * 0.075, 0.115 - i * 0.011); p.ball('flat', 0xc8b088, 0, 0.03, 0.1, 0.13); p.ball('flat', 0x5a4030, 0, 0.0, 0.24, 0.085);
    for (const s of [-1, 1]) { p.ball('lit', lit(0x9fffd0, 1.8), s * 0.06, 0.02, 0.3, 0.036); p.halo(0x9fffd0, s * 0.06, 0.02, 0.35, 0.26, 0.5); p.rod('flat', 0x8a6a48, V(s * 0.03, 0.06, 0.28), V(s * 0.16, 0.24, 0.42), 0.009, 4); for (let i = 1; i < 6; i++) p.box('flat', 0xb89868, s * (0.03 + i * 0.024), 0.06 + i * 0.035, 0.28 + i * 0.026, 0.07, 0.006, 0.008, 0, 0, s * 0.3); for (let i = 0; i < 3; i++) p.rod('flat', 0x3a281c, V(s * 0.06, -0.06, 0.12 - i * 0.08), V(s * 0.16, -0.26, 0.16 - i * 0.1), 0.01, 4); } }, 0, 1.4, 0);
  const mat = new THREE.MeshStandardMaterial({ map: wingMap(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: wingMap(), emissiveIntensity: 0.12 }); const wings = [];
  for (const sx of [-1, 1]) for (const back of [0, 1]) { const piv = new THREE.Group(); piv.position.set(0, 1.43 - back * 0.015, back ? -0.08 : 0.1); const s = back ? 0.62 : 0.86, g = new THREE.PlaneGeometry(s, s * 0.82, 4, 1); g.translate(s / 2, -s * 0.06, 0); g.rotateX(-PI / 2); if (back) g.rotateY(-0.55); if (sx < 0) g.scale(-1, 1, 1); const m = new THREE.Mesh(g, mat); m.castShadow = true; piv.add(m); root.add(piv); wings.push({ piv, sx }); }
  rig.parts.wings = wings; rig.parts.body = body; rig.height = 1.6; return rig;
}

// Clerical Automaton: a ticket office that got up, with a rubber stamp the size of a barrel.
export function automaton() {
  const rig = start('automaton', 0), root = rig.root;
  const body = add(root, p => {
    p.box('plate', 0xb08858, 0, 0, 0, 1.12, 1.1, 0.86); for (const s of [-1, 1]) for (const e of [-1, 1]) p.box('brass', BRASS, s * 0.55, 0, e * 0.42, 0.1, 1.16, 0.1); for (const y of [-0.55, 0.55]) p.box('brass', BRASS, 0, y, 0, 1.24, 0.1, 0.98); for (const s of [-1, 1]) p.rivets(s * 0.44, -0.45, 0.44, s * 0.44, 0.45, 0.44, 8, 0.022);
    p.cyl('plate', 0x8a7050, 0, 0.76, 0, 0.5, 0.36, { seg: 20, top: 0.8 }); p.cyl('brass', BRASS, 0, 0.62, 0, 0.55, 0.06, { seg: 24 }); p.ball('brass', BRASS, 0, 0.94, 0, 0.4, 0.2); p.cyl('brass', BRASS, 0, 1.18, 0, 0.05, 0.14); p.box('plate', DARK, 0, 0.78, 0.4, 0.62, 0.17, 0.12); p.box('lit', lit(CYAN, 1.6), 0, 0.78, 0.465, 0.5, 0.05, 0.02); p.halo(CYAN, 0, 0.78, 0.5, 1.1, 0.5, { sy: 0.5 });
    for (const s of [-1, 1]) { p.cyl('plate', RUST, s * 0.36, 0.86, -0.5, 0.09, 1.0, { seg: 10 }); p.cyl('plate', DARK, s * 0.36, 1.37, -0.5, 0.12, 0.1, { seg: 10 }); p.ball('plate', DARK, s * 0.62, 0.42, 0, 0.2); }
    gearDraw(p.at(0.59, -0.1, 0, PI / 2), 0.34, 18); gearDraw(p.at(-0.59, -0.1, 0, PI / 2), 0.34, 18); p.cyl('plate', DARK, 0, 0, -0.55, 0.36, 0.9, { seg: 18 }); for (const y of [-0.3, 0.3]) p.ring('brass', BRASS, 0, y, -0.55, 0.37, 0.025, { rx: PI / 2 }); p.cyl('brass', BRASS, 0, 0.3, 0.45, 0.15, 0.06, { rx: PI / 2, seg: 20 }); p.cyl('flat', 0xe6dcc0, 0, 0.3, 0.485, 0.12, 0.01, { rx: PI / 2, seg: 20 }); p.box('flat', 0x7a1a10, 0.03, 0.33, 0.495, 0.012, 0.09, 0.008, 0, 0, -0.6);
  }, 0, 1.4, 0);
  add(root, p => { // the service counter, carried as a shield
    p.box('wood', 0xa07450, 0, 0, 0, 1.3, 0.92, 0.1); p.box('wood', 0xc09468, 0, 0.5, 0.06, 1.42, 0.09, 0.28); for (const s of [-1, 1]) { p.box('brass', BRASS, s * 0.62, 0, 0.05, 0.09, 0.96, 0.06); p.box('brass', BRASS, 0, s * 0.42, 0.055, 1.3, 0.07, 0.05); p.box('wood', 0x7a5236, s * 0.34, 0, 0.055, 0.36, 0.6, 0.03); } p.cyl('flat', 0xa82a1c, 0, 0.02, 0.08, 0.2, 0.05, { rx: PI / 2, seg: 22 }); p.ring('flat', 0xc84030, 0, 0.02, 0.11, 0.15, 0.018); gearDraw(p.at(0, 0.02, 0.1), 0.1, 10); p.box('flat', 0xe0d4b0, -0.05, -0.23, 0.085, 0.07, 0.24, 0.008, 0, 0, 0.15); p.box('flat', 0xe0d4b0, 0.06, -0.23, 0.08, 0.07, 0.22, 0.008, 0, 0, -0.2);
  }, 0, 1.12, 0.72);
  const armP = add(root, p => {
    p.cyl('plate', DARK, 0, 0, 0, 0.16, 1.3, { rz: PI / 2 }); for (const s of [-1, 1]) { p.box('plate', 0x9a8468, s * 0.2, 0, 0.45, 0.09, 0.2, 1.05); p.cyl('brass', BRASS, s * 0.2, 0.02, 0, 0.15, 0.12, { rz: PI / 2 }); } p.rod('brass', BRASS, V(0, 0.1, 0.1), V(0, 0.16, 0.8), 0.06, 10); p.cyl('plate', DARK, 0, 0.12, 0.95, 0.24, 0.22, { seg: 18 }); p.cyl('wood', 0xd07858, 0, 0.0, 0.95, 0.3, 0.12, { seg: 20 }); p.cyl('brass', BRASS, 0, -0.08, 0.95, 0.42, 0.06, { seg: 24 }); p.cyl('plate', RED, 0, -0.22, 0.95, 0.41, 0.24, { seg: 24 }); p.cyl('flat', 0xc83020, 0, -0.35, 0.95, 0.4, 0.04, { seg: 24 }); boltRing(p.at(0, -0.04, 0.95, 0, PI / 2), 0.36, 0, 10, 0.025);
  }, 0, 2.12, 0);
  const legs = []; for (const sx of [-1, 1]) legs.push(add(root, p => { p.ball('brass', BRASS, 0, -0.04, 0, 0.17); p.box('plate', 0x9a8468, 0, -0.26, 0, 0.24, 0.34, 0.28); p.cyl('brass', BRASS, 0, -0.44, 0, 0.12, 0.3, { rz: PI / 2 }); p.box('plate', DARK, 0, -0.6, 0.02, 0.2, 0.3, 0.24); p.rod('brass', BRASS, V(0, -0.2, -0.17), V(0, -0.68, -0.14), 0.035, 6); p.box('plate', 0x8a7458, 0, -0.75, 0.08, 0.34, 0.12, 0.52); p.rivets(-0.12, -0.69, 0.28, 0.12, -0.69, 0.28, 3, 0.02); }, sx * 0.35, 0.82, 0));
  rig.parts = { armP, legs, body }; rig.height = 2.4; return rig;
}

// The Reconciler: a freight engine on four hydraulic legs, geared like a clock, with Zuben in the pulpit.
export function reconciler() {
  const rig = start('reconciler', 0), root = rig.root, HULL = 0xa88c6c;
  const hull = new THREE.Group(); hull.position.y = 3.2; root.add(hull);
  add(hull, p => {
    const b = p.at(0, 0.55, -0.9); b.cyl('plate', HULL, 0, 0, 0, 1.28, 3.7, { rx: PI / 2, seg: 32 }); for (const z of [-1.8, -0.9, 0, 0.9, 1.75]) { b.cyl('plate', DARK, 0, 0, z, 1.35, 0.16, { rx: PI / 2, seg: 32 }); boltRing(b, 1.36, z, 20); }
    b.ball('plate', HULL, 0, 0, -1.85, 1.2, 1.2); b.cyl('brass', BRASS, 0, 0, 1.86, 1.0, 0.1, { rx: PI / 2, seg: 32 });
    for (const [x, z, h, r] of [[-0.4, 0.7, 1.5, 0.24], [0.45, -0.2, 1.1, 0.19], [-0.3, -1.1, 1.3, 0.22]]) { b.cyl('plate', 0x8a7860, x, 1.15 + h / 2, z, r, h, { seg: 16 }); b.cyl('plate', DARK, x, 1.2 + h, z, r * 1.4, 0.2, { seg: 16, top: 1.15 }); b.cyl('brass', BRASS, x, 1.5, z, r * 1.2, 0.1, { seg: 16 }); }
    for (const z of [0.2, -0.7]) { b.cyl('brass', BRASS, 0.05, 1.32, z, 0.34, 0.2, { seg: 20 }); b.ball('brass', BRASS, 0.05, 1.42, z, 0.3, 0.22); }
    p.box('plate', DARK, 0, -0.85, -0.7, 2.3, 0.5, 4.4); for (const s of [-1, 1]) { p.box('plate', HULL, s * 1.15, -0.8, -0.7, 0.16, 0.7, 4.5); p.rivets(s * 1.24, -0.6, -2.8, s * 1.24, -0.6, 1.4, 16, 0.04); p.rod('brass', BRASS, V(s * 1.22, 1.25, -2.6), V(s * 1.22, 1.25, 0.7), 0.07); p.rod('plasma', CYAN, V(s * 1.36, 0.1, -2.6), V(s * 1.36, 0.1, -1.6), 0.07); }
    // furnace throat under the pulpit
    p.cyl('plate', DARK, 0, -0.35, 1.45, 0.85, 1.5, { seg: 20 }); p.cyl('brass', BRASS, 0, -1.1, 1.45, 0.98, 0.14, { seg: 24 }); p.ring('brass', BRASS, 0, -0.3, 2.28, 0.56, 0.08); boltRing(p, 0.56, 2.36, 12); p.halo(0xff7a30, 0, -0.3, 2.45, 3, 0.55); for (let i = -2; i <= 2; i++) p.box('plate', DARK, i * 0.2, -0.3, 2.33, 0.045, 1.0 - Math.abs(i) * 0.12, 0.04);
    // the pulpit
    p.cyl('plate', DARK, 0, 0.5, 1.8, 0.98, 0.24, { seg: 8, ry: PI / 8, top: 1.12 }); for (let i = 0; i < 8; i++) { if (i === 4) continue; const q = p.at(Math.sin(i * PI / 4) * 1.04, 1.02, 1.8 + Math.cos(i * PI / 4) * 1.04, i * PI / 4); q.box('plate', HULL, 0, 0, 0, 0.88, 0.86, 0.09); q.box('brass', BRASS, 0, 0.46, 0, 0.94, 0.09, 0.18); q.box('plate', DARK, 0, 0, 0.05, 0.56, 0.52, 0.04); q.rivets(-0.36, -0.34, 0.06, 0.36, -0.34, 0.06, 5); if (i === 0) { gearDraw(q.at(0, 0, 0.1), 0.24, 14); q.ball('lit', lit(CYAN, 1.5), 0, 0, 0.16, 0.07); } }
    for (const s of [-1, 1]) { cagedLamp(p.at(s * 0.95, 1.85, 2.4), WARM, 0.7); p.halo(WARM, s * 0.95, 1.7, 2.6, 1.5, 0.45); }
  });
  const gears = []; for (const s of [-1, 1]) for (const [y, z, r, n, dir] of [[0.55, -0.35, 1.05, 34, 1], [0.0, -1.95, 0.72, 24, -1.46], [1.45, -1.55, 0.5, 16, -2.1]]) { const g = add(hull, p => { gearDraw(p, r, n, 0xe0c090); p.cyl('plate', DARK, 0, 0, 0.05, r * 0.2, 0.3, { rx: PI / 2, seg: 14 }); for (let i = 0; i < 6; i++) p.box('plate', RUST, Math.cos(i * PI / 3) * r * 0.45, Math.sin(i * PI / 3) * r * 0.45, 0.02, r * 0.6, 0.1, 0.12, 0, 0, i * PI / 3); }, s * 1.5, y, z); g.rotation.order = 'YXZ'; g.rotation.y = s * PI / 2; gears.push({ g, s: dir * s }); }
  const grate = new THREE.Mesh(new THREE.CircleGeometry(0.54, 24), glow(0xff6a20, 2.4)); grate.position.set(0, -0.3, 2.3); hull.add(grate);
  const zuben = humanoid({ name: 'Zuben', faceKey: 'zuben', height: 1.8, coat: 0x1f4a36, coat2: 0x163426, skin: 0xd9c8b0, long: true, specs: true, badge: true, face: { specs: true }, tie: 0x111111, hat: 'peaked', hatColor: 0x163426, hair: 0x2a2420 }); zuben.root.position.set(0, 0.6, 1.75); hull.add(zuben.root);
  const beam = add(hull, p => { p.rod('brass', BRASS, V(-1.8, 0, 0), V(1.8, 0, 0), 0.055); p.ball('brass', BRASS, 0, 0, 0, 0.14); p.cyl('brass', BRASS, 0, 0.14, 0, 0.05, 0.4, { top: 0.2 }); for (const s of [-1, 1]) p.ball('brass', BRASS, s * 1.8, 0, 0, 0.09); }, 0, 1.0, 3.05);
  const pans = [-1, 1].map(s => add(hull, p => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; p.rod('plate', IRON, V(0, 0, 0), V(Math.cos(a) * 0.48, -1, Math.sin(a) * 0.48), 0.014, 4); } p.cyl('brass', BRASS, 0, -1.05, 0, 0.32, 0.14, { seg: 22, top: 1.7 }); if (s < 0) { for (let i = 0; i < 4; i++) p.box('flat', 0xd8c8a0, 0, -0.94 + i * 0.06, 0, 0.42, 0.05, 0.3, i * 0.3); } else { p.ball('lit', lit(CYAN, 1.4), 0, -0.84, 0, 0.13); p.halo(CYAN, 0, -0.84, 0.1, 1.1, 0.6); } }, s * 1.8, 1.0, 3.05));
  const legs = [];
  for (const [lx, lz] of [[-1.65, 1.5], [1.65, 1.5], [-1.65, -1.9], [1.65, -1.9]]) {
    const o = Math.sign(lx), hip = add(root, p => { p.cyl('brass', BRASS, 0, 0, 0, 0.42, 0.5, { rz: PI / 2, seg: 24 }); gearDraw(p.at(o * 0.28, 0, 0, PI / 2), 0.36, 18, 0xe0c090); p.box('plate', HULL, 0, -0.75, 0, 0.42, 1.4, 0.5); p.box('plate', DARK, 0, -0.75, 0.26, 0.2, 1.1, 0.06); p.rivets(-0.16, -0.25, 0.27, -0.16, -1.25, 0.27, 6); p.rivets(0.16, -0.25, 0.27, 0.16, -1.25, 0.27, 6); for (const s of [-1, 1]) { p.cyl('brass', BRASS, s * 0.3, -0.55, 0.1, 0.1, 0.8, { seg: 12 }); p.cyl('flat', 0xd0d0c8, s * 0.3, -1.1, 0.1, 0.055, 0.7, { seg: 10 }); } }, lx, 2.6, lz);
    const knee = add(hip, p => { p.cyl('plate', DARK, 0, 0, 0, 0.3, 0.7, { rz: PI / 2, seg: 20 }); p.cyl('brass', BRASS, 0, 0, 0, 0.17, 0.78, { rz: PI / 2, seg: 16 }); p.cyl('plate', RUST, 0, -0.5, 0, 0.24, 0.9, { seg: 16, top: 1.15 }); for (const y of [-0.3, -0.75]) p.cyl('brass', BRASS, 0, y, 0, 0.3, 0.08, { seg: 16 }); p.cyl('plasma', CYAN, o * 0.3, -0.5, 0.06, 0.05, 0.9, { seg: 8 }); p.cyl('plate', DARK, 0, -1.03, 0, 0.4, 0.2, { seg: 16, top: 0.75 }); for (let i = 0; i < 4; i++) { const q = p.at(0, -1.1, 0, i * PI / 2 + PI / 4); q.box('plate', 0x8a7860, 0, 0.0, 0.42, 0.2, 0.2, 0.55, 0, 0.3); q.cyl('plate', IRON, 0, -0.07, 0.72, 0.1, 0.32, { seg: 8, top: 0.1, rx: PI * 0.8 }); } p.halo(CYAN, 0, -1.12, 0.6, 1.6, 0.35); }, 0, -1.5, 0);
    legs.push({ hip, knee, phase: (lx > 0) !== (lz > 0) ? PI : 0 });
  }
  rig.parts = { hull, grate, zuben, beam, pans, legs, gears }; rig.height = 6.5; return rig;
}

// The Quiet Engine: a carved organ that plays people's silences.
export function quietEngine() {
  const rig = start('quietEngine', 0), root = rig.root;
  add(root, p => {
    p.box('wood', 0xb08468, 0, 0.8, 0, 4.4, 1.6, 2.4); p.box('wood', 0x8a6048, 0, 0.12, 0, 4.7, 0.24, 2.7); p.box('wood', 0xc89c78, 0, 1.62, 0, 4.7, 0.12, 2.7); for (let i = 0; i <= 6; i++) if (i !== 3) p.box('brass', BRASS, -2.1 + i * 0.7, 0.86, 1.22, 0.07, 1.4, 0.06);
    p.box('wood', 0x9a7054, 0, 1.85, 0.9, 3.6, 0.4, 1.0, 0, 0.3); for (let r = 0; r < 2; r++) for (let i = 0; i < 28; i++) p.box('flat', i % 7 % 3 === 1 ? 0x2a2024 : 0xe4dcc8, -1.55 + i * 0.115, 2.02 + r * 0.14, 1.2 - r * 0.36, 0.1, 0.05, 0.32, 0, 0.3);
    for (const s of [-1, 1]) { p.box('wood', 0x9a7054, s * 2.3, 2.6, -0.5, 0.34, 3.6, 0.9); p.cyl('brass', BRASS, s * 2.3, 4.5, -0.5, 0.26, 0.3, { top: 0.3 }); p.ball('lit', lit(0xd8c8ff, 1.6), s * 2.3, 4.8, -0.5, 0.15); p.halo(0xb8a8ff, s * 2.3, 4.8, -0.35, 1.6, 0.6); gearDraw(p.at(s * 2.3, 3, 0), 0.4, 20); }
    p.ring('brass', BRASS, 0, 1.0, 1.28, 0.74, 0.1, { seg: 32 }); boltRing(p.at(0, 1.0, 0), 0.74, 1.38, 14); p.halo(0xb8a8ff, 0, 1.0, 1.5, 4, 0.5);
  });
  const pipes = []; for (let i = 0; i < 13; i++) { const h = 2.2 + Math.sin(i / 12 * PI) * 2.6, k = add(root, p => { p.cyl('brass', BRASS, 0, 0, 0, 0.14, h, { seg: 14 }); p.cyl('brass', BRASS, 0, h / 2, 0, 0.17, 0.08, { seg: 14 }); p.cyl('plate', DARK, 0, h / 2 + 0.03, 0, 0.12, 0.05, { seg: 14 }); p.box('plate', DARK, 0, -h / 2 + 0.55, 0.13, 0.14, 0.12, 0.05); p.box('lit', lit(0xd8c8ff, 1.6), 0, -h / 2 + 0.5, 0.15, 0.12, 0.035, 0.03); }, -1.92 + i * 0.32, 1.6 + h / 2, -0.5); pipes.push({ p: k, h }); }
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.68, 28), glow(0xb8a8ff, 1.8)); mouth.position.set(0, 1.0, 1.29); root.add(mouth);
  const veil = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xb8a8ff, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); veil.position.y = 1.6; root.add(veil);
  const jars = []; for (let i = 0; i < 6; i++) jars.push(add(root, p => { p.cyl('plasma', 0xc8b8ff, 0, 0, 0, 0.12, 0.3, { seg: 12 }); p.cyl('brass', BRASS, 0, 0.17, 0, 0.11, 0.06, { seg: 12 }); p.cyl('brass', BRASS, 0, -0.16, 0, 0.14, 0.03, { seg: 12 }); }, -1.8 + i * 0.72, 2.45, 0.3));
  rig.parts = { pipes, mouth, veil, jars }; rig.height = 6; return rig;
}
