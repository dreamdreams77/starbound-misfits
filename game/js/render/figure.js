// The people of Starbound Misfits. Each figure is a jointed rig (hips, torso, head, arms, legs, coat tails)
// modelled in code to match the concept art: trench coats with lapels and epaulettes, boiler suits,
// double-breasted Registry suits, real hands and boots, inked cloth, and a contour line drawn round
// everything. Faces are the painted concept faces wrapped onto a sculpted head.
import * as THREE from 'three';
import { loft, sheet, xf, Bag, gearGeo } from './sculpt.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let SEG = 1; export function setFigureDetail(q) { SEG = q === 'high' ? 1 : q === 'medium' ? 0.75 : 0.5; }
const seg = n => Math.max(5, Math.round(n * SEG));

// ---------- ink and cloth ----------
// Contour: the back faces pushed out along the normal by an amount that keeps the line a steady width on screen.
export const outlineMat = new THREE.MeshBasicMaterial({ color: 0x080605, side: THREE.BackSide });
outlineMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 inkP = modelViewMatrix * vec4(position, 1.0); transformed += normalize(normal) * clamp(-inkP.z * 0.0021, 0.0025, 0.03);'); };

// Wool drawn the way the concept art draws it: weave, stains, crease strokes and patches of hatching.
let inkTex = null;
function inkCloth() {
  if (inkTex) return inkTex;
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#d6d2ca'; g.fillRect(0, 0, N, N);
  const wrap = (x, y, r, f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) if (x + ox > -r && x + ox < N + r && y + oy > -r && y + oy < N + r) { g.save(); g.translate(x + ox, y + oy); f(); g.restore(); } };
  for (let i = 0; i < 60; i++) { const r = 30 + R() * 90, d = R() < 0.55, a = 0.05 + R() * 0.1; wrap(R() * N, R() * N, r, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); const k = d ? '40,34,28' : '255,250,238'; gr.addColorStop(0, `rgba(${k},${a})`); gr.addColorStop(1, `rgba(${k},0)`); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); }); }
  g.globalAlpha = 0.06; for (let y = 0; y < N; y += 3) { g.fillStyle = y % 6 ? '#000' : '#fff'; g.fillRect(0, y, N, 1); } for (let x = 0; x < N; x += 3) { g.fillStyle = x % 6 ? '#000' : '#fff'; g.fillRect(x, 0, 1, N); } g.globalAlpha = 1;
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { // creases: tapering strokes with a light edge beside them
    const len = 40 + R() * 120, bend = (R() - .5) * 60, a = Math.PI / 2 + (R() - .5) * 1.1, w = 1 + R() * 2.2, hatch = R() < 0.45; const n = 5 + R() * 8 | 0;
    wrap(R() * N, R() * N, 190, () => { g.rotate(a);
      for (let k = 0; k < 14; k++) { const t0 = k / 14, t1 = (k + 1) / 14, px = t => (t - .5) * len, py = t => bend * Math.sin(t * Math.PI); g.lineWidth = Math.max(.4, w * Math.sin((t0 + .04) * Math.PI)); g.strokeStyle = 'rgba(22,16,12,.62)'; g.beginPath(); g.moveTo(px(t0), py(t0)); g.lineTo(px(t1), py(t1)); g.stroke(); g.strokeStyle = 'rgba(255,248,232,.16)'; g.beginPath(); g.moveTo(px(t0), py(t0) - 3); g.lineTo(px(t1), py(t1) - 3); g.stroke(); }
      if (hatch) for (let k = 0; k < n; k++) { const x = (k / n - .4) * len * .7; g.lineWidth = .9; g.strokeStyle = 'rgba(22,16,12,.38)'; g.beginPath(); g.moveTo(x, bend * .8); g.lineTo(x + 7, bend * .8 + 11 + 9 * Math.sin(k)); g.stroke(); } });
  }
  inkTex = new THREE.CanvasTexture(c); inkTex.wrapS = inkTex.wrapT = THREE.RepeatWrapping; inkTex.colorSpace = THREE.SRGBColorSpace; inkTex.anisotropy = 4; return inkTex;
}
// A soft lift towards the edge so figures separate from the dark behind them. It is mostly the cloth's own colour, and it
// lets go where the surface turns away faster than the pixels can follow: a bright line thinner than a pixel, right up
// against the ink, breaks into white specks.
// Everybody also has a lit side and a shaded side: warm from the nearest lamp, window or furnace, cool from the other way.
// One direction does for the whole crowd (it is worked out where you are standing), so it costs nothing to speak of.
const figDir = { value: new THREE.Vector3(0, 1, 0) }, figWarm = { value: new THREE.Color() }, figCool = { value: new THREE.Color() }, aim = new THREE.Vector3(0, 1, 0), want = new THREE.Vector3(), tone = new THREE.Color(), warmed = new THREE.Color(0.2, 0.15, 0.1);
export function lightFigures(w, dt, at, cam) {
  const key = w.key, bright = w.def.day || w.haze.r > 0.4; want.copy(key.position).normalize().multiplyScalar(0.12); let sum = 0.12; tone.copy(key.color).multiplyScalar(0.12);
  for (const g of w.glows) { const x = g.x - at.x, y = g.y - at.y - 1, z = g.z - at.z, d2 = x * x + y * y + z * z, k = g.k * (g.lamp ? 1.6 : g.s * 0.5) / (d2 + 6), d = Math.sqrt(d2) + 0.01; want.x += x / d * k; want.y += y / d * k * 0.5; want.z += z / d * k; sum += k; tone.r += g.col.r * k; tone.g += g.col.g * k; tone.b += g.col.b * k; }
  const e = 1 - Math.exp(-3 * dt), amount = Math.min(1, 0.45 + sum * 0.8) * (bright ? 0.35 : 1); want.y += 0.25 * want.length(); aim.lerp(want.normalize(), e).normalize(); warmed.lerp(tone.multiplyScalar(amount / sum), e);
  figDir.value.copy(aim).transformDirection(cam.matrixWorldInverse); figWarm.value.copy(warmed); figCool.value.setRGB(0.1, 0.15, 0.21).multiplyScalar(bright ? 0.4 : 1);
}
// It fades out at the very edge of a figure, against the ink line, for the same reason the rim does.
const SIDES = `float side = dot(normal, figDir); outgoingLight *= mix(0.72, 1.12, smoothstep(-0.7, 0.6, side)); outgoingLight += (diffuseColor.rgb + 0.012) * (figWarm * 0.85 * smoothstep(-0.05, 0.95, side) + figCool * 0.9 * smoothstep(0.0, 0.9, -side)) * smoothstep(0.12, 0.5, facing) * (1.0 - smoothstep(0.08, 0.3, fwidth(facing)));`;
function rimmed(m, k = 1) {
  m.userData.rim = k;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { figDir, figWarm, figCool }); s.fragmentShader = 'uniform vec3 figDir, figWarm, figCool;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float facing = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), rimF = pow(1.0 - facing, 2.6) * (1.0 - smoothstep(0.06, 0.26, fwidth(facing))) * smoothstep(0.0, 0.3, facing); outgoingLight += (vec3(0.02, 0.032, 0.036) + diffuseColor.rgb * 0.22) * rimF * ${k.toFixed(2)} + diffuseColor.rgb * 0.07; ${SIDES}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'rim' + k; return m;
}
export function cloneMat(m) { const c = m.clone(); if (m.userData.rim) rimmed(c, m.userData.rim); return c; }
const MATS = {};
function matOf(cls) {
  if (MATS[cls]) return MATS[cls];
  const b = { vertexColors: true }; let m;
  if (cls === 'cloth') m = rimmed(new THREE.MeshStandardMaterial({ ...b, map: inkCloth(), roughness: 0.82 }), 1);
  else if (cls === 'skin') m = rimmed(new THREE.MeshStandardMaterial({ ...b, roughness: 0.6 }), 0.7);
  else if (cls === 'leather') m = rimmed(new THREE.MeshStandardMaterial({ ...b, map: inkCloth(), roughness: 0.42 }), 0.9);
  else if (cls === 'metal') m = new THREE.MeshStandardMaterial({ ...b, roughness: 0.34, metalness: 0.85 });
  else m = new THREE.MeshBasicMaterial({ ...b, toneMapped: false });
  if (cls === 'cloth' || cls === 'skin') m.envMapIntensity = 0.45;
  return MATS[cls] = m;
}
const glowCol = (c, i) => new THREE.Color(c).multiplyScalar(i);
function put(bag, parent, s, ink = true) {
  const out = [];
  for (const [cls, g] of bag.bake(s)) { const m = new THREE.Mesh(g, matOf(cls)); m.castShadow = cls !== 'glow'; m.receiveShadow = cls === 'cloth'; parent.add(m); out.push(m); if (ink && cls !== 'glow') { const o = new THREE.Mesh(g, outlineMat); o.castShadow = false; parent.add(o); } }
  return out;
}

// ---------- faces ----------
const FACES = { sirius: '#b08b6e', algol: '#ae886d', capella: '#a36e52', skull: '#8a7b65',
  // painted from the owner's portraits of each character; loaded the first time that character is built
  eta: '#ae876f', polaris: '#c29a84', zuben: '#c49a82', fomalhaut: '#c79e89', mira: '#caa990', adhara: '#c7a289', maia: '#c48c80', vela: '#a8784f', antares: '#b8705a', rigel: '#bd8058', achernar: '#b98d6c', keeper: '#a3755f', canopus: '#c99d7f', kochab: '#876454', diphda: '#bd896a', mirfak: '#c99f86', vindemia: '#d8aa8a' };
const CORE_FACES = ['sirius', 'algol', 'capella', 'skull'];
const faceTex = {};
function face(k) { if (!faceTex[k]) { faceTex[k] = new THREE.TextureLoader().load(`assets/faces/${k}.jpg`, () => { faceTex[k].ok = true; for (const f of faceTex[k].wait || []) f(); faceTex[k].wait = null; }); faceTex[k].colorSpace = THREE.SRGBColorSpace; faceTex[k].anisotropy = 8; } return faceTex[k]; }
export function preloadFaces() { return Promise.all(CORE_FACES.map(k => new Promise(r => { const t = face(k); const t0 = performance.now(); const w = () => t.image?.complete || performance.now() - t0 > 6000 ? r() : setTimeout(w, 40); w(); }))); }
const WOMEN = new Set(['Capella', 'Mrs Gacrux', 'Mira', 'Junior archivist', 'Vela', 'Mother Adhara', 'Chairwoman Alnitak', 'Eta Carinae', 'Maia of the Seven', 'Unfiled Librarian', 'Shop steward Nashira', 'Vindemiatrix', 'Merope', 'Professor Porrima']);

const HW = 0.079, HH = 0.124;
// The sculpted head: skull, brow, sockets, nose, cheekbones, lips and chin pushed out of an ellipsoid.
const headCache = new Map();
function headGeo(skull, fem) {
  const key = `${skull}${fem}${SEG}`; if (headCache.has(key)) return headCache.get(key);
  const nu = seg(44), nv = seg(38), pos = [], uv = [], idx = [];
  const G = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2) / (sx * sx) - ((y - cy) ** 2) / (sy * sy));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const th = j / nv * Math.PI, a = (i / nu) * Math.PI * 2 + Math.PI; // the seam runs down the back
    const x0 = Math.sin(th) * Math.sin(a), y0 = Math.cos(th), z0 = Math.sin(th) * Math.cos(a); const f = smooth(0.05, 0.55, z0), low = smooth(0, 1, -y0);
    let x = x0 * HW * (1 - (fem ? 0.4 : 0.3) * low), y = y0 * HH, z = z0 * (z0 > 0 ? 0.09 : 0.105);
    if (z0 < 0 && y0 < -0.2) z *= 1 - 0.55 * smooth(0.2, 0.9, -y0);
    if (z0 > 0) z += low * 0.012;
    if (z0 > 0) z -= 0.012 * smooth(0.45, 1, y0);
    const nx = x / HW, ny = y / HH, ax = Math.abs(nx);
    const ridge = ny < 0.22 && ny > -0.3 ? smooth(0.22, -0.14, ny) * smooth(-0.3, -0.17, ny) : 0;
    if (skull) z += f * (-0.012 * G(ax, ny, 0.4, 0.1, 0.22, 0.17) - 0.008 * G(nx, ny, 0, -0.14, 0.13, 0.14) + 0.006 * G(ax, ny, 0.6, -0.14, 0.2, 0.1) - 0.012 * G(ax, ny, 0.58, -0.5, 0.2, 0.22) + 0.005 * G(nx, ny, 0, -0.47, 0.35, 0.12) + 0.008 * G(nx, ny, 0, -0.86, 0.26, 0.12) + 0.005 * G(ax, ny, 0.4, 0.29, 0.3, 0.07));
    else z += f * ((fem ? 0.022 : 0.028) * ridge * Math.exp(-((nx / (0.13 + 0.1 * smooth(0.1, -0.16, ny))) ** 2)) - 0.008 * G(ax, ny, 0.38, 0.1, 0.2, 0.12) + 0.004 * G(ax, ny, 0.36, 0.29, 0.3, 0.07) + 0.005 * G(ax, ny, 0.6, -0.12, 0.22, 0.12) - (fem ? 0.002 : 0.006) * G(ax, ny, 0.55, -0.45, 0.2, 0.2) + 0.005 * G(nx, ny, 0, -0.41, 0.24, 0.045) + 0.006 * G(nx, ny, 0, -0.53, 0.2, 0.05) + 0.009 * G(nx, ny, 0, -0.86, 0.24, 0.12));
    pos.push(x, y, z); uv.push(0.5 + x / 0.2, 0.5 + y / 0.28);
  }
  const W = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, d = a + W, c = d + 1; idx.push(a, d, c, a, c, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.keep = true;
  headCache.set(key, g); return g;
}
const faceMats = new Map();
function faceMat(kind, tint) {
  const k = kind + tint; if (faceMats.has(k)) return faceMats.get(k);
  const t = face(kind), m = rimmed(new THREE.MeshStandardMaterial({ map: t.ok || CORE_FACES.includes(kind) ? t : null, color: t.ok || CORE_FACES.includes(kind) ? tint : new THREE.Color(FACES[kind]), roughness: 0.62 }), 0.7); m.envMapIntensity = 0.45;
  if (!m.map) (t.wait ||= []).push(() => { m.map = t; m.color.set(tint); m.needsUpdate = true; }); // plain skin until the painted face arrives
  faceMats.set(k, m); return m;
}
// Capella's face thins to bone when her star fades.
export function setSkullFace(rig, on) { const m = rig.parts.face; if (!m) return; if (!m.userData.own) m.userData.own = m.material; m.material = on ? faceMat('skull', 0xffffff) : m.userData.own; m.geometry = headGeo(on, rig.fem); }

// Hair: the head shape again, raised where hair grows and tucked inside the skull where it doesn't.
function hairGeo(front, side, back, vol, streak = 1) { // hairline heights in head units (-1 chin .. 1 crown)
  const nu = seg(48), nv = seg(28);
  return loftSphere(nu, nv, (x, y, z, a) => {
    const line = z > 0.25 ? front + 0.12 * Math.abs(x) : z > -0.25 ? side : back; const on = smooth(line - 0.06, line + 0.1, y);
    const r = (on * (1.05 + vol) + (1 - on) * 0.88) + on * streak * 0.018 * Math.sin(a * 21 + y * 7);
    const low = smooth(0, 1, -y); return V(x * HW * (1 - 0.25 * low) * r * 1.02, y * HH * (0.3 + 0.7 * r), z * (z > 0 ? 0.088 : 0.108) * (1 - (z < 0 ? 0.35 * low : 0)) * r);
  });
}
function loftSphere(nu, nv, fn) {
  const pos = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const th = j / nv * Math.PI, a = i / nu * Math.PI * 2 + Math.PI; const p = fn(Math.sin(th) * Math.sin(a), Math.cos(th), Math.sin(th) * Math.cos(a), a); pos.push(p.x, p.y, p.z); uv.push(i / nu * 2, j / nv); }
  const W = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, d = a + W, c = d + 1; idx.push(a, d, c, a, c, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const BRASS = 0xc09448, INK = 0x14100d;
const sphere = (r, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h);
const tube = (r1, r2, h, n = 10) => new THREE.CylinderGeometry(r1, r2, h, n);
const slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);

function hat(bag, o) {
  const c = new THREE.Color(o.hatColor ?? 0x4a3d30), dark = c.clone().multiplyScalar(0.6), k = o.hat;
  const brim = (w, l, y, tilt, z0 = 0.062, col = c, cls = 'cloth') => bag.add(cls, sheet((u, v) => { const a = (u - .5) * 2.3; return V(Math.sin(a) * (w + v * 0.012), y - v * tilt - Math.abs(Math.sin(a)) ** 2 * 0.012, z0 + Math.cos(a) * (0.03 + v * l) - 0.012); }, seg(12), 4, 0.008).scale(1, 1, 1), col);
  if (k === 'flatcap') { // an eight-panel newsboy cap, slumped forward over the peak
    bag.add('cloth', loftSphere(seg(40), seg(18), (x, y, z, a) => { const p = 1 + 0.018 * Math.cos(a * 8), low = y < 0 ? 0.42 : 1; return V(x * 0.108 * p, (y * (y > 0 ? 0.052 : 0.03)) + 0.092 + z * -0.012 + (y > 0 ? 0.004 * Math.cos(a * 8) : 0), z * 0.122 * p * (low === 1 ? 1 : 0.94) + 0.006); }), c, null, (x, y) => 0.72 + 0.4 * smooth(0.075, 0.13, y));
    bag.add('cloth', sphere(0.009), dark, xf(0, 0.146, 0)); bag.add('cloth', loft([[0.05, 0.083, 0.102], [0.088, 0.09, 0.108]], { nu: seg(24), nv: 2, caps: false }), dark); brim(0.086, 0.062, 0.078, 0.024, 0.066);
  } else if (k === 'fedora') {
    const cr = loft([[0.045, 0.087, 0.107], [0.07, 0.088, 0.108], [0.115, 0.083, 0.102], [0.155, 0.074, 0.092], [0.172, 0.055, 0.074], [0.172, 0.02, 0.03]], { nu: seg(28), nv: 12, warp: (p, u, v) => { const t = smooth(0.35, 1, v), fr = Math.max(0, Math.cos(u * Math.PI * 2)); p.y -= t * 0.022 * Math.exp(-((p.x / 0.02) ** 2)); if (fr > 0) p.x *= 1 - 0.3 * t * fr; p.y += t * fr * 0.006; } });
    bag.add('cloth', cr, c, xf(0, 0, -0.004), (x, y) => 0.75 + 0.35 * smooth(0.06, 0.17, y));
    bag.add('cloth', loft([[0.05, 0.0895, 0.1095], [0.082, 0.0885, 0.1085]], { nu: seg(28), nv: 2, caps: false }), INK, xf(0, 0, -0.004)); bag.add('cloth', slab(0.008, 0.026, 0.03), INK, xf(0.091, 0.066, 0.0));
    bag.add('cloth', sheet((u, v) => { const a = -u * Math.PI * 2, r = v; return V(Math.sin(a) * (0.082 + r * 0.074), 0.05 + r * (0.018 * Math.abs(Math.sin(a)) - 0.02 * Math.max(0, Math.cos(a)) + 0.004), Math.cos(a) * (0.1 + r * 0.076) - 0.004); }, seg(32), 4, 0.006), c);
  } else if (k === 'peaked' || k === 'conductor') {
    const w = o.capScale || 1; bag.add('cloth', loft([[0.05, 0.086, 0.106], [0.085, 0.088, 0.108], [0.115, 0.108 * w, 0.126 * w, 0, 0.004], [0.132, 0.106 * w, 0.122 * w, 0, 0.002], [0.142, 0.06, 0.07]], { nu: seg(28), nv: 12 }), c, null, (x, y) => 0.7 + 0.45 * smooth(0.06, 0.14, y));
    bag.add('leather', loft([[0.05, 0.089, 0.109], [0.066, 0.089, 0.109]], { nu: seg(28), nv: 2, caps: false }), INK); brim(0.086, 0.05, 0.062, 0.022, 0.068, new THREE.Color(INK), 'leather');
    bag.add('metal', gearGeo(0.018, 8, 0.2, 4), BRASS, xf(0, 0.096, 0.118 + 0.006 * (w - 1), -0.25)); bag.add('metal', tube(0.0915, 0.0915, 0.005, 24), BRASS, xf(0, 0.072, 0, 0, 0, 0, 1, 1, 1.22));
  } else if (k === 'goggles') {
    if (o.goggleCap !== false) { bag.add('cloth', loftSphere(seg(34), seg(16), (x, y, z, a) => V(x * 0.094 * (1 + 0.012 * Math.cos(a * 6)), y * (y > 0 ? 0.066 : 0.03) + 0.074, z * 0.114)), c, null, (x, y) => 0.72 + 0.4 * smooth(0.06, 0.13, y)); brim(0.084, 0.052, 0.074, 0.018, 0.068); }
    bag.add('leather', loft([[0.083, 0.0945, 0.115], [0.106, 0.09, 0.109]], { nu: seg(26), nv: 2, caps: false }), 0x4a2c18);
    for (const sx of [-1, 1]) { const m = xf(sx * 0.037, 0.108, 0.104, -0.3, sx * 0.3); bag.add('metal', new THREE.TorusGeometry(0.026, 0.0065, 7, 18), BRASS, m); bag.add('metal', tube(0.027, 0.03, 0.024, 16).rotateX(Math.PI / 2).translate(0, 0, -0.012), 0x8a6430, m); bag.add('glow', new THREE.CircleGeometry(0.024, 16), glowCol(0x7a9a9a, 0.75), m.clone().multiply(xf(0, 0, 0.002))); bag.add('glow', new THREE.CircleGeometry(0.008, 8), glowCol(0xe8f4f0, 1.0), m.clone().multiply(xf(-0.008, 0.009, 0.004, 0, 0, 0.6, 1.6, 0.6))); }
    bag.add('metal', slab(0.022, 0.008, 0.008), BRASS, xf(0, 0.11, 0.117));
  } else if (k === 'visor') { brim(0.084, 0.06, 0.066, 0.02, 0.068, new THREE.Color(0x2f6a48), 'leather'); bag.add('leather', loft([[0.05, 0.086, 0.106], [0.068, 0.087, 0.107]], { nu: seg(26), nv: 2, caps: false }), 0x1e3a2a);
  } else if (k === 'hardhat') {
    bag.add('leather', loftSphere(seg(34), seg(16), (x, y, z) => { const rib = Math.abs(x) < 0.16 ? 1.035 : 1; return V(x * 0.1 * rib, Math.max(0, y) * 0.098 * rib + 0.05, z * 0.122 * rib); }), c); bag.add('leather', sheet((u, v) => { const a = -u * Math.PI * 2; return V(Math.sin(a) * (0.096 + v * 0.026), 0.054 - v * 0.006, Math.cos(a) * (0.118 + v * 0.03)); }, seg(28), 2, 0.006), c);
    bag.add('metal', tube(0.02, 0.024, 0.03, 14), BRASS, xf(0, 0.098, 0.12, Math.PI / 2 - 0.2)); bag.add('glow', new THREE.CircleGeometry(0.018, 14), glowCol(0xffd28a, 2), xf(0, 0.1, 0.1365, -0.2));
  } else if (k === 'hood') {
    bag.add('cloth', sheet((u, v) => { const a = (u - .5) * Math.PI * (1.42 + 0.22 * v) + Math.PI, t = v; const r = 1 + 0.02 * Math.sin(a * 9 + t * 6) * t; const y = 0.158 - t * 0.31, w = 0.012 + 0.098 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) + 0.035 * smooth(0.6, 1, t); return V(Math.sin(a) * w * r, y, Math.cos(a) * (w * 1.16) * r + 0.014 + 0.05 * (1 - t) * Math.max(0, 1 - Math.abs(Math.abs(u - .5) * 2 - 1) * 1.2)); }, seg(30), seg(14), 0.012), c, null, (x, y, z) => 0.62 + 0.45 * smooth(-0.04, 0.1, y) - 0.2 * smooth(0.03, 0.09, z));
  }
}

// ---------- humanoid ----------
export function humanoid(o) {
  const H = o.height || 1.8, s = H / 1.8, b = o.broad || 1;
  const root = new THREE.Group(); root.name = o.name || 'humanoid';
  const rig = { root, parts: {}, opts: o, t: Math.random() * 10, anim: 'idle', animT: 0, flash: 0, fem: WOMEN.has(o.name) }; const fem = rig.fem;
  const coat = new THREE.Color(o.coat ?? 0x554433), coat2 = new THREE.Color(o.coat2 ?? coat.clone().multiplyScalar(0.72)), lining = coat.clone().multiplyScalar(0.45);
  const trouser = new THREE.Color(o.overalls ? (o.coat ?? 0x554433) : (o.trousers ?? 0x2b2622)), shirt = new THREE.Color(o.shirt ?? 0xcfc6b2), shoe = 0x3a261a;
  const kind = o.faceKey && FACES[o.faceKey] ? o.faceKey : o.skull ? 'skull' : fem ? 'capella' : (o.specs || o.name === 'Algol') ? 'algol' : 'sirius';
  const base = new THREE.Color(FACES[kind]); let tint = new THREE.Color(0xffffff);
  if (!['Sirius', 'Capella', 'Algol'].includes(o.name) && !o.faceKey && !o.skull && o.skin !== undefined) { const k = new THREE.Color(o.skin); const cl = v => Math.max(0.55, Math.min(1.5, v)); tint = new THREE.Color(cl(k.r / base.r * 0.72), cl(k.g / base.g * 0.72), cl(k.b / base.b * 0.72)); }
  if (o.skull) tint = new THREE.Color(1.25, 1.25, 1.2);
  const skin = base.clone().multiply(tint); const long = o.long && o.long !== 'short', jacket = o.long === 'short' || (!o.long && !o.overalls);

  const hips = new THREE.Group(); hips.position.y = 0.95 * s; root.add(hips); rig.parts.hips = hips;
  const torso = new THREE.Group(); hips.add(torso); rig.parts.torso = torso;
  // ---- torso: the coat body, lofted hip to neck ----
  const T = new Bag(); const wx = (fem ? 0.93 : 1) * b, wst = fem ? 0.88 : 1;
  const TR = [[-0.05, 0.168, 0.118], [0.03, 0.163, 0.114], [0.11, 0.156 * wst, 0.108 * wst], [0.22, 0.17, 0.116], [0.33, 0.192, 0.13], [0.42, 0.2, 0.13], [0.485, 0.186, 0.116], [0.53, 0.148, 0.098], [0.572, 0.092, 0.08], [0.605, 0.062, 0.064]].map(([y, x, z]) => [y, x * wx * 1.04, z * (0.5 + 0.5 * b) * 1.04, 0, y > 0.46 ? -(y - 0.46) * 0.12 : 0]);
  const ringAt = y => { let i = 0; while (i < TR.length - 2 && TR[i + 1][0] < y) i++; const a = TR[i], c = TR[i + 1], t = clamp01((y - a[0]) / (c[0] - a[0])); return a.map((v, k) => v + (c[k] - v) * t); };
  const front = (x, y, d = 0) => { const r = ringAt(y), q = Math.min(0.98, Math.abs(x) / r[1]); return V(x, y, r[4] + r[2] * Math.sqrt(1 - q * q) + d); };
  const wrinkle = (p, u, v) => { const a = u * Math.PI * 2, k = Math.exp(-(((v - 0.28) / 0.13) ** 2)); const f = 1 + k * 0.022 * Math.sin(v * 95 + Math.sin(a * 2) * 2.4) + 0.01 * Math.sin(a * 5 + v * 9); p.x *= f; p.z *= f; };
  T.add('cloth', loft(TR, { nu: seg(30), nv: seg(26), warp: wrinkle, uv: [2, 1] }), coat, null, (x, y, z) => 0.66 + 0.4 * smooth(-0.05, 0.45, y) - 0.12 * smooth(0.02, -0.12, z) - 0.2 * smooth(0.13, 0.19, Math.abs(x)) * smooth(0.45, 0.3, y));
  const patch = (x0, x1, y0, y1, d, col, cls = 'cloth', th = 0.01, nu = 6, nv = 8, m = null) => T.add(cls, sheet((u, v) => { const y = y1 + (y0 - y1) * (1 - v), t = 1 - v; const a = typeof x0 === 'function' ? x0(1 - t) : x0, c = typeof x1 === 'function' ? x1(1 - t) : x1; return front(a + (c - a) * u, y0 + (y1 - y0) * v, d); }, nu, nv, th), col, m);
  const button = (x, y, d = 0.012, r = 0.0095, col = BRASS) => T.add('metal', sphere(r, 8, 5), col, xf(x, y, front(x, y, d).z, 0, 0, 0, 1, 1, 0.55));
  const open = o.lapels !== false && !o.overalls;
  if (open) {
    const vb = long ? 0.2 : 0.24, half = y => 0.012 + 0.07 * wx * smooth(vb, 0.56, y);
    patch(v => -half(vb + (0.585 - vb) * v) + 0.03 * smooth(0.85, 1, v), v => half(vb + (0.585 - vb) * v) - 0.03 * smooth(0.85, 1, v), vb, 0.585, 0.0085, shirt, 'cloth', 0.004, 8, 14);
    if (!o.tie && !o.scarf) for (let i = 0; i < 3; i++) button(0, 0.5 - i * 0.05, 0.008, 0.005, 0xb8ae98);
    if (o.tie) { T.add('cloth', sheet((u, v) => front((u - .5) * (0.026 + 0.022 * (1 - v)) * (v < 0.06 ? v / 0.06 : 1), vb - 0.0 + (0.535 - vb) * v, 0.014 + 0.004 * Math.sin(u * Math.PI)), 4, 8, 0.004), o.tie); T.add('cloth', slab(0.032, 0.03, 0.02), o.tie, xf(0, 0.535, front(0, 0.535, 0.012).z, -0.3)); T.add('metal', slab(0.04, 0.006, 0.006), BRASS, xf(0, 0.38, front(0, 0.38, 0.02).z)); }
    // waistcoat closing over the shirt, with its own row of buttons
    const wc = long ? new THREE.Color(o.vest ?? 0x43352a) : coat2; for (const sx of [-1, 1]) { const top = 0.43; patch(v => { const y = vb + (top - vb) * v; const i = 0.002 + 0.05 * wx * v * v, e = half(y); return sx < 0 ? -e : i; }, v => { const y = vb + (top - vb) * v; const i = 0.002 + 0.05 * wx * v * v, e = half(y); return sx < 0 ? -i : e; }, vb, top, 0.0125, wc, 'cloth', 0.005, 4, 6); }
    for (let i = 0; i < 4; i++) button(0, vb + 0.02 + i * 0.034, 0.017, 0.0055);
    // lapels with a notch, and a turned-up collar behind the neck
    for (const sx of [-1, 1]) T.add('cloth', sheet((u, v) => { const y = vb - 0.015 + (0.555 - vb) * v; const wd = (long ? 0.082 : 0.066) * wx * Math.sin(Math.min(1, v * 1.25) * Math.PI / 2) * (v > 0.8 ? 0.72 : v > 0.74 ? 0.5 : 1); const e = half(Math.max(vb, y)) - 0.004; const uu = sx > 0 ? u : 1 - u; return front(sx * (e + wd * uu), y, 0.016 + 0.012 * uu * (1 - uu) * 4 - 0.004 * uu); }, 6, seg(18), 0.008), coat.clone().multiplyScalar(long ? 1.12 : 0.9), null, (x, y) => 0.8 + 0.3 * smooth(0.2, 0.55, y));
    T.add('cloth', sheet((u, v) => { const a = Math.PI + (u - .5) * Math.PI * 1.45, h = v, ex = long ? 1 : 0.5, fr = Math.abs(u - .5) * 2; const r = 0.08 + 0.03 * h * ex + 0.014 * fr; return V(Math.sin(a) * r * 1.12, 0.556 - 0.03 * fr + h * 0.088 * ex * (1 - 0.3 * fr), Math.cos(a) * r - 0.008 + fr * 0.016); }, seg(20), 4, 0.01), coat, null, (x, y) => 0.75 + 0.35 * smooth(0.55, 0.6, y));
    for (const sx of [-1, 1]) T.add('cloth', sheet((u, v) => { const uu = sx > 0 ? u : 1 - u; const x = 0.006 + uu * 0.062, top = 0.59 - uu * 0.004, drop = 0.066 - uu * 0.03; const y = top - (1 - v) * drop; return V(sx * x, y, Math.sqrt(Math.max(0, 1 - (x / 0.082) ** 2)) * 0.064 + 0.01 + (1 - v) * (0.034 - uu * 0.004)); }, 6, 4, 0.005), shirt.clone().multiplyScalar(1.08));
  }
  if (long) { // trench coat: epaulettes, storm flap, double row of buttons, belt with a buckle
    for (const sx of [-1, 1]) { T.add('cloth', slab(0.085, 0.012, 0.042), coat2, xf(sx * 0.142 * wx, 0.532, -0.012, 0, 0, sx * -0.52)); T.add('metal', sphere(0.007), BRASS, xf(sx * 0.115 * wx, 0.555, -0.012)); for (let i = 0; i < 3; i++) button(sx * 0.085 * wx, 0.3 - i * 0.085, 0.012, 0.0115, 0x6a4c2c); }
    T.add('leather', loft([[0.075, 0.176 * wx, 0.126 * (0.5 + 0.5 * b)], [0.12, 0.172 * wx, 0.123 * (0.5 + 0.5 * b)]], { nu: seg(28), nv: 2, caps: false }), coat2); T.add('metal', new THREE.TorusGeometry(0.02, 0.004, 5, 4).rotateZ(Math.PI / 4), 0x8a7048, xf(0.05, 0.097, front(0.05, 0.1, 0.016).z, 0, 0, 0, 1.2, 1, 1));
  }
  if (jacket) { const db = o.badge ? [-0.055, 0.055] : [0.004]; for (const x of db) for (let i = 0; i < 3; i++) button(x * wx, 0.215 - i * 0.075, 0.012, 0.0105); patch(0.06 * wx, 0.13 * wx, 0.385, 0.4, 0.008, coat2, 'cloth', 0.006, 4, 2); if (!o.badge) T.add('cloth', slab(0.04, 0.03, 0.006), shirt, xf(0.09 * wx, 0.41, front(0.09 * wx, 0.4, 0.004).z, 0, 0, 0.2)); }
  if (o.badge) { const m = xf(0.108 * wx, long ? 0.4 : 0.36, front(0.108 * wx, 0.38, 0.03).z, -0.04, 0.42, -0.04); if (o.name === 'Sirius') { T.add('metal', slab(0.07, 0.036, 0.007), BRASS, m); T.add('metal', slab(0.058, 0.024, 0.009), 0xe0b868, m); for (let i = 0; i < 2; i++) T.add('cloth', slab(i ? 0.04 : 0.03, 0.003, 0.01), 0x2a1a0a, m.clone().multiply(xf(0, 0.005 - i * 0.009, 0.0005))); } else { T.add('metal', gearGeo(0.034, 10, 0.18, 5), BRASS, m); T.add('metal', new THREE.OctahedronGeometry(0.018), 0xe8c070, m.clone().multiply(xf(0, 0, 0.004, 0, 0, 0, 1, 1, 0.5))); T.add('metal', slab(0.046, 0.012, 0.012), BRASS, m.clone().multiply(xf(0, 0.032, 0))); } }
  if (o.overalls) { // boiler suit: collar, zip, chest pockets
    patch(v => -0.004 - 0.05 * smooth(0.55, 1, v), v => 0.004 + 0.05 * smooth(0.55, 1, v), 0.3, 0.57, 0.003, fem ? o.shirt ?? shirt : shirt, 'cloth', 0.003); T.add('metal', sheet((u, v) => front((u - .5) * 0.01, 0.02 + v * 0.36, 0.006), 1, 14, 0.004), 0x9a8458); T.add('metal', slab(0.008, 0.026, 0.006), 0xb09a68, xf(0, 0.37, front(0, 0.38, 0.012).z));
    for (const sx of [-1, 1]) { T.add('cloth', sheet((u, v) => { const uu = sx > 0 ? u : 1 - u; return front(sx * (0.012 + 0.05 * v + (0.05) * uu), 0.455 + v * 0.105 - uu * 0.02, 0.012 + 0.008 * uu); }, 4, 6, 0.008), coat.clone().multiplyScalar(1.12)); const px = sx * 0.095 * wx; patch(px - 0.04, px + 0.04, 0.275, 0.365, 0.007, coat.clone().multiplyScalar(0.94), 'cloth', 0.007, 4, 4); patch(px - 0.043, px + 0.043, 0.345, 0.373, 0.013, coat2, 'cloth', 0.006, 4, 2); button(px, 0.353, 0.018, 0.006); }
    T.add('cloth', sheet((u, v) => { const a = Math.PI + (u - .5) * Math.PI * 1.3; const r = 0.08 + v * 0.012; return V(Math.sin(a) * r * 1.08, 0.545 + v * 0.045, Math.cos(a) * r - 0.01); }, seg(16), 3, 0.009), coat);
  }
  if (o.belt || o.overalls) {
    T.add('leather', loft([[0.005, 0.18 * wx, 0.13], [0.05, 0.176 * wx * wst ** 0.5, 0.127]], { nu: seg(28), nv: 2, caps: false }), 0x5a3a20); T.add('metal', slab(0.05, 0.042, 0.008), BRASS, xf(0.07, 0.028, front(0.07, 0.03, 0.016).z, 0, 0.35));
    if (o.belt) { const m = xf(0, 0.028, front(0, 0.03, 0.02).z); T.add('metal', tube(0.026, 0.026, 0.01, 16).rotateX(Math.PI / 2), BRASS, m); T.add('glow', new THREE.OctahedronGeometry(0.018), glowCol(0x6ff3ff, 1.5), m.clone().multiply(xf(0, 0, 0.004, 0, 0, 0, 1, 1.5, 0.5)));
      const pm = xf(-0.165 * wx, -0.075, 0.05, 0, -0.9, 0.04); T.add('leather', slab(0.12, 0.17, 0.045), 0x6a3e22, pm); T.add('leather', slab(0.125, 0.03, 0.055), 0x4a2a16, pm.clone().multiply(xf(0, 0.0, 0.0))); for (let i = 0; i < 3; i++) { const w = pm.clone().multiply(xf((i - 1) * 0.036, 0.09 + i * 0.012, 0.004)); T.add('metal', slab(0.011, 0.12, 0.007), 0x8a8a84, w); T.add('metal', new THREE.TorusGeometry(0.013, 0.005, 5, 10, 4.6), 0x9a9a92, w.clone().multiply(xf(0, 0.066, 0, 0, 0, 2.4))); } T.add('glow', new THREE.OctahedronGeometry(0.012), glowCol(0x6ff3ff, 1.6), pm.clone().multiply(xf(0.036, 0.075, 0.03))); }
  }
  if (o.glow && !['Sirius'].includes(o.name)) for (let i = 0; i < 5; i++) T.add('glow', new THREE.OctahedronGeometry(0.0065 + (i % 2) * 0.003), glowCol(o.glow, 1.7), xf((-0.11 + (i % 3) * 0.018) * wx, 0.3 + i * 0.034, front(0.1 * wx, 0.32 + i * 0.03, 0.022).z));
  if (o.braces) for (const sx of [-1, 1]) { // leather braces over the coat, buckled, down to the belt
    T.add('leather', sheet((u, v) => front(sx * 0.118 * wx + (u - .5) * 0.032, 0.09 + v * 0.42, 0.02), 3, 14, 0.006), o.braces); T.add('metal', slab(0.045, 0.034, 0.008), BRASS, xf(sx * 0.118 * wx, 0.3, front(sx * 0.118 * wx, 0.3, 0.03).z)); T.add('leather', sheet((u, v) => { const p = front(sx * (0.118 - 0.06 * (1 - v)) * wx + (u - .5) * 0.032, 0.09 + v * 0.42, 0.02); return V(sx > 0 ? p.x : p.x, p.y, -p.z - 0.012); }, 3, 14, 0.006), o.braces); }
  if (o.compass) { // a brass compass the size of a saucer, on a strap from the belt
    const at = xf(0.13 * wx, -0.055, front(0.13 * wx, 0.05, 0.06).z + 0.012, 0, 0.35); T.add('leather', slab(0.018, 0.09, 0.008), 0x5c3c24, at.clone().multiply(xf(0, 0.075, -0.006))); T.add('metal', new THREE.TorusGeometry(0.014, 0.004, 5, 12), BRASS, at.clone().multiply(xf(0, 0.056, 0)));
    T.add('metal', new THREE.CylinderGeometry(0.04, 0.04, 0.012, 22), 0x7a5c2c, at.clone().multiply(xf(0, 0, 0, Math.PI / 2))); T.add('metal', new THREE.TorusGeometry(0.043, 0.006, 6, 24), BRASS, at); for (let i = 0; i < 4; i++) T.add('metal', slab(0.082, i % 2 ? 0.004 : 0.007, 0.005), 0xe0b860, at.clone().multiply(xf(0, 0, 0.009, 0, 0, i * Math.PI / 4))); T.add('metal', sphere(0.009, 8, 6), BRASS, at.clone().multiply(xf(0, 0, 0.012)));
    T.add('metal', new THREE.CylinderGeometry(0.009, 0.009, 0.1, 8), BRASS, xf(-0.12 * wx, -0.06, front(-0.12 * wx, 0.05, 0.05).z + 0.008, 0, 0, 0.12));
  }
  if (o.keys) { const at = xf(0.12 * wx, 0.02, front(0.12 * wx, 0.05, 0.035).z); T.add('metal', new THREE.TorusGeometry(0.03, 0.005, 6, 18), BRASS, at); for (let i = 0; i < 3; i++) { const k = at.clone().multiply(xf((i - 1) * 0.02, -0.03, 0.004 * i, 0, 0, (i - 1) * 0.22)); T.add('metal', slab(0.009, 0.1, 0.007), BRASS, k.clone().multiply(xf(0, -0.05, 0))); T.add('metal', slab(0.026, 0.018, 0.007), BRASS, k.clone().multiply(xf(0.011, -0.09, 0))); T.add('metal', new THREE.TorusGeometry(0.013, 0.005, 5, 12), BRASS, k); } }
  if (o.pouches) for (const [x, z, a, book] of [[-0.15, 0.085, -0.7, 0], [0.15, 0.085, 0.7, 1], [-0.13, -0.1, -2.5, 0], [0.13, -0.1, 2.5, 0]]) { // satchels on the belt, one with a book in it
    const m = xf(x * wx, 0.01, z, 0, a); T.add('leather', slab(0.085, 0.105, 0.045), 0x6a4024, m); T.add('leather', slab(0.09, 0.05, 0.052), 0x7c4e2e, m.clone().multiply(xf(0, 0.032, 0))); T.add('leather', slab(0.014, 0.07, 0.056), 0x4a2a16, m.clone().multiply(xf(0, 0.012, 0))); T.add('metal', slab(0.018, 0.014, 0.06), BRASS, m.clone().multiply(xf(0, -0.012, 0))); if (book) { T.add('cloth', slab(0.07, 0.08, 0.03), 0xd8ccac, m.clone().multiply(xf(0.004, 0.06, 0))); T.add('leather', slab(0.074, 0.084, 0.006), 0x5a3626, m.clone().multiply(xf(0.004, 0.06, 0.017))); }
  }
  if (o.backTube) { // Vela's map tube, slung across the back on a strap
    T.add('leather', tube(0.05, 0.05, 0.64, 14), o.backTube, xf(0.02, 0.33, -0.15, 0, 0, 0.62)); for (const e of [-1, 1]) T.add('metal', tube(0.056, 0.056, 0.04, 14), BRASS, xf(0.02 - e * Math.sin(0.62) * 0.3, 0.33 + e * Math.cos(0.62) * 0.3, -0.15, 0, 0, 0.62));
    T.add('leather', slab(0.034, 0.62, 0.01), 0x4a2e1c, xf(0, 0.32, front(0, 0.32, 0.026).z, 0, 0, -0.62));
  }
  if (o.scarf) { T.add('cloth', loft([[0.535, 0.095, 0.092], [0.56, 0.108, 0.106], [0.59, 0.1, 0.098], [0.612, 0.082, 0.08]], { nu: seg(24), nv: 10, caps: false, warp: (p, u, v) => { const f = 1 + 0.05 * Math.sin(v * 20 + u * 12); p.x *= f; p.z *= f; p.y += 0.008 * Math.sin(u * 6.28 * 2); } }), o.scarf); T.add('cloth', sheet((u, v) => front(0.03 + (u - .5) * 0.06 + (1 - v) * 0.02, 0.27 + v * 0.29, 0.028 + 0.006 * Math.sin(u * 9)), 5, 8, 0.012), o.scarf); }
  // neck
  T.add('skin', loft([[0.52, 0.075, 0.07, 0, -0.006], [0.58, 0.057, 0.058, 0, 0.0], [0.67, 0.056, 0.06, 0, 0.006]].map(r => fem ? [r[0], r[1] * 0.85, r[2] * 0.87, 0, r[4]] : r), { nu: seg(16), nv: 6 }), skin, null, (x, y) => 0.55 + 0.35 * smooth(0.64, 0.55, y));
  put(T, torso, s);

  // ---- head ----
  const head = new THREE.Group(); head.position.y = 0.708 * s; torso.add(head); rig.parts.head = head;
  const hs = s * 1.06 * (o.headScale || 1) * (H < 1.4 ? 1.22 : H > 2.2 ? 0.94 : 1);
  const hb = new Bag();
  if (!o.beak) {
    const fm = new THREE.Mesh(headGeo(!!o.skull, fem), faceMat(kind, tint.getHex())); fm.scale.setScalar(hs); fm.castShadow = true; head.add(fm); rig.parts.face = fm; const fo = new THREE.Mesh(fm.geometry, outlineMat); fo.scale.setScalar(hs); head.add(fo);
    if (o.hat !== 'hood') for (const sx of [-1, 1]) { const m = xf(sx * 0.0765, 0.0, -0.008, 0, sx * -0.35, sx * -0.1); hb.add('skin', loftSphere(12, 10, (x, y, z) => V(x * 0.009, y * 0.031 * (y < 0 ? 0.9 : 1), z * 0.018 * (y < 0 ? 0.7 : 1))), skin, m); hb.add('skin', loftSphere(10, 8, (x, y, z) => V(x * 0.006, y * 0.02, z * 0.01)), skin.clone().multiplyScalar(0.55), m.clone().multiply(xf(sx * 0.0055, 0.002, 0.002))); }
    if (o.face?.eyeGlow) for (const sx of [-1, 1]) hb.add('glow', sphere(0.0065), glowCol(o.face.eyeGlow, 1.7), xf(sx * 0.031, 0.013, 0.079));
    if (o.specs && fem) { for (const sx of [-1, 1]) { hb.add('metal', new THREE.TorusGeometry(0.022, 0.0022, 5, 20), BRASS, xf(sx * 0.031, 0.011, 0.094, 0, sx * 0.12)); hb.add('metal', slab(0.0022, 0.0022, 0.09), BRASS, xf(sx * 0.066, 0.015, 0.045, 0, sx * -0.3)); } hb.add('metal', slab(0.018, 0.0025, 0.0025), BRASS, xf(0, 0.015, 0.1)); }
  }
  const hairCol = new THREE.Color(o.hair ?? (o.skull ? 0x2a2622 : 0x241b15));
  if (o.hat === 'hood' && !o.beak && !o.skull) hb.add('cloth', hairGeo(0.6, -0.1, -0.6, 0.01), hairCol);
  if (o.hat !== 'hood' && !o.beak && (o.hair || !o.skull)) {
    const under = o.hat && o.hat !== 'visor' && !(o.hat === 'goggles' && o.goggleCap === false); hb.add('cloth', o.bob ? hairGeo(0.6, -0.5, -0.62, 0.09) : hairGeo(under ? 0.95 : fem ? 0.62 : 0.78, fem ? -0.25 : -0.14, fem ? -0.75 : -0.6, under ? -0.005 : 0.05), hairCol, null, (x, y, z) => (0.8 + 0.5 * Math.max(0, Math.sin(x * 330 + z * 90)) * smooth(0.02, 0.1, y)) * (o.braid ? 1 + 0.9 * smooth(0.035, 0.075, z) * smooth(0.006, 0.02, Math.abs(x)) : 1));
    if (!fem && !under) hb.add('cloth', sheet((u, v) => { const q = (u - .5) * 2, x = q * 0.071, c = Math.sqrt(1 - q * q * 0.72); return V(x * (1 - v * 0.1), 0.079 + 0.057 * c * Math.sin(Math.min(1, v * 1.7 + 0.12) * Math.PI / 2) - 0.03 * v * v + 0.0018 * Math.sin(u * 44), (0.083 * c) - v * 0.11 + 0.004 * Math.sin(u * 5)); }, seg(30), 8, 0.02), hairCol, null, (x, y, z) => 0.75 + 0.9 * Math.max(0, Math.sin(x * 420 + z * 30)) ** 3);
    if (fem && !o.bob) for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) hb.add('cloth', sheet((u, v) => { const w = 0.012 * (1 - v * 0.8), z = 0.05 - i * 0.03; const uu = (u - .5) * w; return V(sx * (0.074 + 0.006 * Math.sin(v * 5 + i)) , 0.055 - v * (0.13 + i * 0.03), z + (sx > 0 ? -uu : uu) + 0.008 * Math.sin(v * 6 + i)); }, 2, 7, 0.005), hairCol);
    if (o.braid) { // one long plait down the back, tied off at the end, with pale strands swept back from the brow
      const hang = i => V(0, -0.045 - i * 0.031, -0.112 - 0.05 * Math.sin(Math.min(1, i / 5) * Math.PI / 2)); for (let i = 0; i < 10; i++) { const q = hang(i), k = 1 - i * 0.045; for (const sx of [-1, 1]) hb.add('cloth', sphere(1, 10, 7), hairCol.clone().multiplyScalar(i % 2 === (sx > 0 ? 1 : 0) ? 1.15 : 0.8), xf(q.x + sx * 0.015 * k, q.y - (sx > 0 ? 0.012 : 0), q.z, 0, 0, sx * 0.6, 0.024 * k, 0.026 * k, 0.022 * k)); }
      const e = hang(10); hb.add('leather', tube(0.012, 0.012, 0.02, 10), 0x5a3a22, xf(0, e.y + 0.012, e.z)); hb.add('cloth', tube(0.012, 0.002, 0.07, 8), hairCol, xf(0, e.y - 0.03, e.z));
    }
    else if (o.bun) { hb.add('cloth', loftSphere(16, 12, (x, y, z, a) => V(x * 0.05 * (1 + .05 * Math.sin(a * 7 + y * 6)), y * 0.045, z * 0.042)), hairCol, xf(0, -0.03, -0.125)); }
    else if (fem && o.bob) { /* the bob is all in the cap above, so nothing stands away from the head */ }
    else if (fem) hb.add('cloth', sheet((u, v) => { const a = Math.PI + (u - .5) * 2.7, r = 0.088 + 0.02 * v; return V(Math.sin(a) * r, 0.04 - v * 0.19, Math.cos(a) * r * 1.1 + 0.005 * Math.sin(u * 22)); }, seg(18), 7, 0.02), hairCol, null, x => 0.8 + 0.4 * Math.max(0, Math.sin(x * 300)));
  }
  if (o.beak) { // Gienah: a crow-black plague mask
    hb.add('leather', headGeo(false, false).clone(), 0x17161a); hb.add('leather', loft([[0, 0.046, 0.05], [0.09, 0.036, 0.036, 0, -0.004], [0.2, 0.02, 0.018, 0, -0.022], [0.29, 0.004, 0.004, 0, -0.052]], { nu: 16, nv: 14 }).rotateX(Math.PI / 2), 0x201d1c, xf(0, -0.03, 0.065)); for (let i = 0; i < 5; i++) hb.add('metal', sphere(0.003), BRASS, xf(0.03 - i * 0.003, -0.012 - i * 0.003, 0.1 + i * 0.026));
    for (const sx of [-1, 1]) { const m = xf(sx * 0.034, 0.02, 0.084, 0, sx * 0.45); hb.add('metal', new THREE.TorusGeometry(0.02, 0.005, 6, 16), BRASS, m); hb.add('glow', new THREE.CircleGeometry(0.017, 14), glowCol(0xff5040, 1.9), m); }
  }
  if (o.beard) { // full beard: a curved sheet from ear to ear, lowest and thickest at the chin
    hb.add('cloth', sheet((u, v) => { const a = (u - .5) * 2.9, c = Math.cos(a), k = Math.max(0, c), mid = Math.exp(-((a / 0.42) ** 2)); const y0 = 0.012 - 0.052 * smooth(0.1, 0.75, k) - 0.03 * mid, y1 = -0.075 - 0.072 * smooth(0.1, 1, k), y = y0 + (y1 - y0) * (1 - v), t = 1 - v, low = smooth(0, 1, -y / HH); const r = 1.05 + 0.13 * Math.sin(t * Math.PI * 0.8) + 0.03 * Math.sin(a * 24 + t * 5) * t; return V(Math.sin(a) * HW * (1 - 0.3 * low) * r, y, Math.cos(a) * (0.088 + 0.024 * k * k) * (1 - 0.1 * t * t) * r); }, seg(34), 10, 0.012), o.beard, null, (x, y) => 0.72 + 0.45 * Math.max(0, Math.sin(x * 420 + y * 60)));
  }
  hat(hb, o); put(hb, head, hs);

  // ---- arms ----
  const rolled = o.name === 'Capella';
  function arm(side) {
    const sh = new THREE.Group(); sh.position.set(side * 0.186 * wx * s, 0.49 * s, -0.005 * s); torso.add(sh); const f = 0.86 + 0.14 * b, U = new Bag(), w = long ? 1.1 : o.overalls ? 1.06 : 1;
    const crease = (p, u, v) => { const k = Math.sin(v * 34 + Math.sin(u * 6.28) * 1.6) * 0.0032 * (0.4 + smooth(0.45, 1, v)); const l = Math.hypot(p.x, p.z) || 1; p.x += p.x / l * k; p.z += p.z / l * k; };
    U.add('cloth', loft([[0.052, 0.018, 0.02, -side * 0.04], [0.034, 0.046, 0.052, -side * 0.022], [-0.02, 0.058, 0.066, -side * 0.004], [-0.1, 0.057, 0.063], [-0.2, 0.052, 0.056], [-0.285, 0.05, 0.054], [-0.31, 0.03, 0.033]].map(r => [r[0], r[1] * f * w, r[2] * f * w, r[3] || 0, 0]), { nu: seg(16), nv: seg(18), warp: crease, uv: [1, 1] }), coat, null, (x, y) => 0.98 - 0.22 * smooth(0, -0.3, y) - 0.12 * (x * side < 0 ? 1 : 0));
    if (o.quilt) { // padded leather over the shoulder, stitched in diamonds
      const pad = (y, a, k = 1.16) => { const t = (0.036 - y) / 0.17, r = y > 0 ? 0.046 + (0.034 - y) * 0.2 : 0.058; return V(Math.sin(a) * r * f * w * k - side * 0.022 * clamp01(1 - t * 3), y, Math.cos(a) * r * 1.13 * f * w * k); };
      U.add('leather', sheet((u, v) => pad(0.036 - (1 - v) * 0.17, -u * Math.PI * 2), seg(20), 8, 0.006), o.quilt); for (let i = 0; i < 9; i++) for (const d of [-1, 1]) U.add('cloth', sheet((u, v) => pad(0.03 - v * 0.155, i / 9 * Math.PI * 2 + d * v * 1.5 + (u - .5) * 0.07, 1.2), 1, 6, 0.003), new THREE.Color(o.quilt).multiplyScalar(0.45));
    }
    put(U, sh, s);
    const el = new THREE.Group(); el.position.y = -0.285 * s; sh.add(el); const F = new Bag();
    const hand = o.gloves ? new THREE.Color(o.gloves) : skin, hc = o.gloves ? 'leather' : 'skin';
    if (rolled) { F.add('cloth', loft([[0.03, 0.03, 0.03], [0.01, 0.055, 0.058], [-0.05, 0.057, 0.06], [-0.085, 0.056, 0.058], [-0.09, 0.04, 0.042]], { nu: seg(16), nv: 10, warp: crease }), coat2); F.add('skin', loft([[-0.07, 0.042, 0.044], [-0.13, 0.04, 0.041], [-0.23, 0.028, 0.03]], { nu: seg(14), nv: 8 }), skin); if (side < 0) F.add('cloth', loft([[-0.15, 0.04, 0.041], [-0.19, 0.037, 0.038], [-0.245, 0.031, 0.034]], { nu: seg(14), nv: 10, warp: (p, u, v) => { const k = 1 + 0.06 * Math.sin(v * 30 + u * 4); p.x *= k; p.z *= k; } }), 0xa89878); }
    else {
      F.add('cloth', loft([[0.03, 0.03, 0.033], [0.005, 0.05, 0.054], [-0.08, 0.05, 0.053], [-0.17, 0.045, 0.047], [-0.235, 0.047, 0.05], [-0.24, 0.036, 0.038]].map(r => [r[0], r[1] * f * w, r[2] * f * w]), { nu: seg(16), nv: seg(16), warp: crease }), coat, null, (x, y) => 0.8 + 0.12 * smooth(-0.05, -0.2, y));
      F.add(long ? 'cloth' : 'cloth', loft([[-0.185, 0.049, 0.052], [-0.232, 0.051, 0.054]].map(r => [r[0], r[1] * f * w, r[2] * f * w]), { nu: seg(16), nv: 2, caps: false }), coat2); if (long) F.add('metal', slab(0.006, 0.026, 0.024), BRASS, xf(side * 0.055 * f * w, -0.208, 0)); else { F.add('cloth', tube(0.038, 0.037, 0.014, 14), shirt, xf(0, -0.246, 0)); for (let i = 0; i < 3; i++) F.add('metal', sphere(0.0055), BRASS, xf(side * 0.05 * f, -0.19 - i * 0.017, -0.012)); }
    }
    // hand: palm, four half-curled fingers, a thumb across them
    F.add(hc, loft([[-0.225, 0.024, 0.027], [-0.26, 0.021, 0.036], [-0.31, 0.018, 0.041], [-0.325, 0.012, 0.036]], { nu: 12, nv: 6, power: 2.6 }), hand);
    for (let i = 0; i < 4; i++) { const z = 0.03 - i * 0.0195, l = [0.036, 0.042, 0.04, 0.032][i]; const m = xf(side * 0.002, -0.316, z, 0, 0, side * -0.35); F.add(hc, new THREE.CapsuleGeometry(0.0092, l, 2, 7), hand, m.clone().multiply(xf(0, -l / 2, 0))); F.add(hc, new THREE.CapsuleGeometry(0.0085, l * 0.72, 2, 7), hand, m.clone().multiply(xf(-side * 0.0, -l, 0, 0, 0, side * -1.05)).multiply(xf(0, -l * 0.42, 0)), () => 0.86); }
    F.add(hc, new THREE.CapsuleGeometry(0.0105, 0.045, 2, 8), hand, xf(-side * 0.02, -0.285, 0.036, 0.35, 0, side * -0.45));
    if (o.gauntlet && side === 1) { // Antares: a riveted iron gauntlet over the left forearm and fist, cracked with ember light
      const iron = 0x3a3634; F.add('metal', loft([[-0.055, 0.06, 0.062], [-0.12, 0.064, 0.066], [-0.2, 0.058, 0.06], [-0.25, 0.05, 0.053]], { nu: seg(16), nv: 8 }), iron);
      F.add('metal', tube(0.069, 0.064, 0.026, 16), 0x4a4440, xf(0, -0.058, 0)); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; F.add('metal', sphere(0.0058), 0x8a8078, xf(Math.sin(a) * 0.069, -0.058, Math.cos(a) * 0.069)); }
      F.add('metal', slab(0.062, 0.075, 0.07), iron, xf(0, -0.292, 0.012)); for (let i = 0; i < 4; i++) F.add('metal', sphere(0.012, 8, 6), iron, xf(0, -0.325, 0.042 - i * 0.026));
      for (let i = 0; i < 5; i++) F.add('glow', slab(0.004, 0.045 + 0.02 * (i % 2), 0.004), glowCol(0xff6a30, 1.9), xf(Math.sin(i * 1.3) * 0.064, -0.11 - i * 0.025, Math.cos(i * 1.3) * 0.064, 0, i * 1.3, (i % 2 ? 0.4 : -0.4)));
    }
    put(F, el, s);
    const grip = new THREE.Group(); grip.position.set(-side * 0.02 * s, -0.335 * s, 0.004 * s); el.add(grip);
    return { sh, el, grip };
  }
  rig.parts.armL = arm(-1); rig.parts.armR = arm(1);

  // ---- legs and boots ----
  function leg(side) {
    const hp = new THREE.Group(); hp.position.set(side * 0.088 * wx * s, 0, 0); hips.add(hp); const w = o.overalls ? 1.14 : 1, f = 0.88 + 0.12 * b, L = new Bag();
    const crease = (p, u, v) => { const k = Math.sin(v * 30 + Math.cos(u * 6.28) * 2) * 0.004 * smooth(0.3, 1, v); const l = Math.hypot(p.x, p.z) || 1; p.x += p.x / l * k; p.z += p.z / l * k; };
    L.add('cloth', loft([[0.04, 0.075, 0.09], [-0.05, 0.088, 0.1], [-0.2, 0.078, 0.086], [-0.36, 0.064, 0.069], [-0.45, 0.06, 0.066], [-0.47, 0.035, 0.04]].map(r => [r[0], r[1] * w * f, r[2] * w * f]), { nu: seg(16), nv: seg(16), warp: crease, uv: [1, 1] }), trouser, null, (x, y) => 0.6 + 0.35 * smooth(0, -0.35, y)); put(L, hp, s);
    const kn = new THREE.Group(); kn.position.y = -0.44 * s; hp.add(kn); const K = new Bag();
    K.add('cloth', loft([[0.03, 0.04, 0.045], [0, 0.058, 0.064], [-0.13, 0.057, 0.067, 0, -0.008], [-0.28, 0.048, 0.055], [-0.385, 0.054, 0.066], [-0.405, 0.055, 0.069], [-0.408, 0.04, 0.05]].map(r => [r[0], r[1] * w * f, r[2] * w * f, 0, r[4] || 0]), { nu: seg(16), nv: seg(20), warp: crease, uv: [1, 1] }), trouser, null, (x, y) => 0.92 - 0.2 * smooth(-0.25, -0.42, y));
    K.add('leather', loft([[-0.36, 0.05, 0.056], [-0.43, 0.043, 0.05], [-0.47, 0.04, 0.052]], { nu: 14, nv: 5 }), shoe);
    const boot = loft([[-0.072, 0.024, 0.03, 0, 0.012], [-0.05, 0.039, 0.048, 0, 0.008], [0.02, 0.041, 0.052, 0, 0.004], [0.09, 0.047, 0.036, 0, 0.018], [0.145, 0.045, 0.03, 0, 0.022], [0.18, 0.03, 0.022, 0, 0.026], [0.187, 0.01, 0.01, 0, 0.028]], { nu: 16, nv: 16, warp: p => { p.z = Math.min(p.z, 0.044); } }).rotateX(Math.PI / 2); // built along +z, soles down
    K.add('leather', boot, shoe, xf(0, -0.46, 0), (x, y, z) => 0.8 + 0.5 * smooth(0.06, 0.15, z)); K.add('leather', loft([[-0.075, 0.026, 0.008], [-0.04, 0.042, 0.008], [0.03, 0.038, 0.007], [0.1, 0.05, 0.007], [0.16, 0.044, 0.007], [0.192, 0.016, 0.007]], { nu: 14, nv: 12, power: 4 }).rotateX(Math.PI / 2), INK, xf(0, -0.505, 0));
    for (let i = 0; i < 4; i++) K.add('cloth', slab(0.036, 0.004, 0.005), INK, xf(0, -0.425 - i * 0.012, 0.052 + i * 0.012, -0.8));
    if (o.cuffs) { K.add('leather', loft([[-0.07, 0.066, 0.076], [-0.1, 0.07, 0.08], [-0.17, 0.066, 0.076], [-0.175, 0.052, 0.06]].map(r => [r[0], r[1] * f, r[2] * f, 0, -0.006]), { nu: seg(16), nv: 6 }), o.cuffs); K.add('leather', loft([[-0.16, 0.056, 0.066], [-0.28, 0.054, 0.063], [-0.4, 0.05, 0.062]].map(r => [r[0], r[1] * f, r[2] * f, 0, -0.004]), { nu: seg(16), nv: 6 }), new THREE.Color(o.cuffs).multiplyScalar(0.8)); }
    put(K, kn, s); return { hp, kn };
  }
  rig.parts.legL = leg(-1); rig.parts.legR = leg(1);

  // ---- coat tails: two hanging panels, each hinged so it follows its own leg ----
  const len = long ? o.coatLen || 0.66 : jacket ? 0.17 : 0; rig.parts.tails = [];
  if (len) for (const side of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.y = 0.04 * s; hips.add(piv); const B = new Bag(), flare = (o.flare || 1), gap = long ? 0.2 : 0.1;
    B.add('cloth', sheet((u, v) => { const uu = side > 0 ? u : 1 - u; const a = gap * (1 + v * 0.9) + uu * (Math.PI + 0.1 - gap); const fl = 1 + v * (long ? 0.5 : 0.16) * flare, fold = 1 + v * 0.05 * Math.sin(uu * 19 + side) + v * v * 0.03 * Math.sin(uu * 43); const hem = v > 0.98 && long ? 0.012 * Math.sin(uu * 31) + 0.008 * Math.sin(uu * 67) : 0;
      return V(side * Math.sin(a) * 0.176 * wx * fl * fold, 0.02 - v * (len + 0.02) + hem, Math.cos(a) * 0.124 * (0.5 + 0.5 * b) * fl * fold); }, seg(26), seg(16), 0.011, [1.6, 1.4]), coat, null, (x, y) => 0.72 + 0.32 * smooth(0, -0.15, y) - 0.38 * smooth(-len * 0.55, -len, y));
    if (long) { B.add('cloth', slab(0.012, 0.13, 0.045), coat2, xf(side * 0.187 * wx * (1 + 0.1 * flare), -0.14, 0.045, 0, side * -0.35, side * 0.12)); for (let i = 0; i < 2; i++) { const y = -0.07 - i * 0.12, fl = 1 + (0.02 - y) / (len + 0.02) * 0.5 * flare; B.add('metal', sphere(0.011, 8, 5), 0x6a4c2c, xf(side * 0.09 * wx, y, 0.124 * fl * 0.93 * (0.5 + 0.5 * b) + 0.004, 0, 0, 0, 1, 1, 0.55)); } }
    else B.add('cloth', slab(0.085, 0.028, 0.012), coat2, xf(side * 0.112 * wx, -0.03, 0.108 * (0.5 + 0.5 * b), 0, side * 0.6));
    put(B, piv, s); rig.parts.tails.push({ piv, side });
  }
  if (o.name === 'Sirius') { const c = briefcase(); c.scale.setScalar(s); c.position.set(0, -0.02 * s, 0); rig.parts.armL.grip.add(c); c.visible = false; rig.parts.case = c; }

  if (o.translucent) root.traverse(m => { if (!m.isMesh) return; if (m.material === outlineMat) { m.visible = false; return; } m.material = cloneMat(m.material); m.material.transparent = true; m.material.opacity = 0.5; m.material.emissive?.set(0x123038); m.castShadow = false; });
  rig.height = H;
  return rig;
}

// The Star-Slotted Briefcase: hide, brass corners, a gear lock and starlight leaking from the seams.
export function briefcase() {
  const g = new THREE.Group(), B = new Bag(), hide = 0x6a3a20, W = 0.09, L = 0.42, H = 0.29, y = -0.2;
  B.add('leather', slab(W, H, L), hide, xf(0, y, 0), (x, yy) => 0.75 + 0.35 * smooth(y - H / 2, y + H / 2, yy)); B.add('leather', slab(W + 0.006, 0.012, L + 0.006), 0x3a1e10, xf(0, y + 0.06, 0));
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) B.add('metal', slab(W + 0.01, 0.046, 0.046), BRASS, xf(0, y + sy * (H / 2 - 0.02), sz * (L / 2 - 0.02)));
  for (const sz of [-1, 1]) { B.add('leather', slab(W + 0.012, H + 0.008, 0.026), 0x4a2814, xf(0, y, sz * 0.12)); for (const sx of [-1, 1]) B.add('metal', new THREE.TorusGeometry(0.016, 0.004, 5, 4), BRASS, xf(sx * (W / 2 + 0.008), y + 0.07, sz * 0.12, 0, Math.PI / 2)); }
  B.add('leather', new THREE.TorusGeometry(0.045, 0.011, 6, 14, Math.PI), 0x3a1e10, xf(0, y + H / 2, 0, 0, Math.PI / 2));
  for (const sx of [-1, 1]) { B.add('metal', gearGeo(0.058, 14, 0.14, 5), BRASS, xf(sx * (W / 2 + 0.004), y - 0.01, 0.0, 0, Math.PI / 2)); B.add('metal', gearGeo(0.03, 10, 0.16, 4), 0x9a7438, xf(sx * (W / 2 + 0.004), y + 0.05, 0.065, 0, Math.PI / 2)); B.add('glow', slab(0.004, 0.11, 0.006), glowCol(0x6ff3ff, 1.7), xf(sx * (W / 2 + 0.002), y - 0.03, 0.165)); B.add('glow', slab(0.004, 0.007, 0.07), glowCol(0x6ff3ff, 1.6), xf(sx * (W / 2 + 0.002), y + 0.06, -0.06)); }
  put(B, g, 1); return g;
}
