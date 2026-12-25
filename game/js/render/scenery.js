// The city itself: riveted ironwork, stone facades with lit arched windows, trusses, glass plasma tubes,
// great gears and the skyline beyond. Everything is collected into per-material bags and baked into a
// handful of meshes per 26 m block, so a dense street costs about as many draw calls as a bare one.
import * as THREE from 'three';
import { E } from './engine.js';
import { matFor } from './textures.js';
import { Bag, gearGeo } from './sculpt.js';

export const IRON = 0x8a8070, DARK = 0x5c564c, RUST = 0xa8764c, BRASS = 0xffffff, WOOD = 0xffffff, STONE = 0xb8ae9c, WARM = 0xffb45c, CYAN = 0x6ff3ff;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

// ---------- shared materials ----------
const clock = { value: 0 };
export function tickScenery(t) { clock.value = t; }
const mats = new Map();
function paneTexture() { // warm glass seen from the street: glow, grime, glazing shadows
  const c = document.createElement('canvas'); c.width = 128; c.height = 192; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 70, 5, 64, 90, 120); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(0.35, '#ffc56c'); gr.addColorStop(1, '#8a4a18'); g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
  g.globalAlpha = 0.3; g.fillStyle = '#3a200c'; for (let i = 0; i < 26; i++) g.fillRect(Math.random() * 128, Math.random() * 90, 1 + Math.random() * 5, 60 + Math.random() * 100);
  g.globalAlpha = 0.5; g.fillRect(0, 150, 128, 42); g.fillRect(18, 118, 26, 60); g.fillRect(84, 132, 30, 50); g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function haloTexture() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, '#777'); gr.addColorStop(0.6, '#1c1c1c'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
const PLASMA = { // starlight running through a glass main
  vertexShader: `varying vec3 vW, vN, vV; varying vec3 vC; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); vC=color; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float t; varying vec3 vW, vN, vV, vC; float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float n(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  void main(){ vec3 q=vW*2.4+vec3(t*1.1,t*.3,t*.9); float a=n(q)*.6+n(q*2.3+5.)*.4; float wisp=smoothstep(.42,.75,a); float f=1.-abs(dot(normalize(vN),vV)); vec3 c=mix(vec3(.05,.2,.21),vC,.25+wisp*.75)*(.45+1.5*wisp); c+=vC*pow(f,3.)*.5+vec3(1.)*pow(max(0.,dot(normalize(vN),normalize(vV+vec3(.1,.9,.2)))),24.)*.5; gl_FragColor=vec4(c,1.); }`,
};
const KEEP_UV = new Set(['pane', 'halo']);
const UVS = { plate: 0.42, wood: 0.5, brass: 0.8, stone: 0.3, brick: 0.34, slab: 0.25 };
export function sceneMat(cls) {
  if (mats.has(cls)) return mats.get(cls); let m;
  if (cls === 'pane') m = new THREE.MeshBasicMaterial({ map: paneTexture(), vertexColors: true });
  else if (cls === 'lit') m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  else if (cls === 'flat') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  else if (cls === 'halo') m = new THREE.MeshBasicMaterial({ map: haloTexture(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  else if (cls === 'plasma') m = new THREE.ShaderMaterial({ ...PLASMA, uniforms: { t: clock }, vertexColors: true, toneMapped: false });
  else m = matFor({ plate: 'plate', wood: 'planks', brass: 'brass', stone: 'ashlar', brick: 'brick', slab: 'concrete' }[cls], 1, 1, { vertexColors: true });
  m.userData.shared = true; mats.set(cls, m); return m;
}
// Texture coordinates by the way each face points, in metres, so nothing is ever stretched.
function boxUV(g, k) {
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i)); if (ny > nx && ny > nz) U.setXY(i, P.getX(i) * k, P.getZ(i) * k); else if (nx > nz) U.setXY(i, P.getZ(i) * k, P.getY(i) * k); else U.setXY(i, P.getX(i) * k, P.getY(i) * k); }
}
function meshes(bag, parent) {
  for (const [cls, g] of bag.bake()) {
    if (!KEEP_UV.has(cls)) boxUV(g, UVS[cls] || 0.5);
    const m = new THREE.Mesh(g, sceneMat(cls)); const solid = cls !== 'halo' && cls !== 'lit' && cls !== 'pane' && cls !== 'plasma'; m.castShadow = m.receiveShadow = solid; if (cls === 'halo') m.renderOrder = 4; parent.add(m);
  }
}

// ---------- the modelling pen ----------
// A Pen draws into a bag through a placement matrix; every builder below takes one.
const unitBox = new THREE.BoxGeometry(1, 1, 1), cyls = new Map(), RIV = new THREE.OctahedronGeometry(1, 0), up = V(0, 1, 0);
const cyl = (seg, top = 1, open = false) => { const k = seg + ':' + top + open; if (!cyls.has(k)) cyls.set(k, new THREE.CylinderGeometry(top, 1, 1, seg, 1, open)); return cyls.get(k); };
const m4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
export class Pen {
  constructor(bag, m = new THREE.Matrix4()) { this.b = bag; this.m = m; }
  at(x, y, z, ry = 0, rx = 0, rz = 0) { return new Pen(this.b, this.m.clone().multiply(m4(x, y, z, rx, ry, rz, 1, 1, 1))); }
  geo(cls, g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { this.b.add(cls, g, col, this.m.clone().multiply(m4(x, y, z, rx, ry, rz, sx, sy, sz))); return this; }
  box(cls, col, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.geo(cls, unitBox, col, x, y, z, rx, ry, rz, w, h, d); }
  cyl(cls, col, x, y, z, r, h, { seg = 12, top = 1, rx = 0, ry = 0, rz = 0, open = false } = {}) { return this.geo(cls, cyl(seg, top, open), col, x, y, z, rx, ry, rz, r, h, r); }
  ball(cls, col, x, y, z, r, sy = r) { return this.geo(cls, new THREE.SphereGeometry(1, 12, 8), col, x, y, z, 0, 0, 0, r, sy, r); }
  ring(cls, col, x, y, z, r, th, { rx = 0, ry = 0, rz = 0, arc = TAU, seg = 24, ts = 6 } = {}) { return this.geo(cls, new THREE.TorusGeometry(r, th, ts, seg, arc), col, x, y, z, rx, ry, rz); }
  rod(cls, col, a, b, r, seg = 8) { const d = b.clone().sub(a), L = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(up, d.divideScalar(L || 1)); this.b.add(cls, cyl(seg), col, this.m.clone().multiply(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(r, L, r)))); return this; }
  bar(cls, col, a, b, w, h = w) { const d = b.clone().sub(a), L = d.length(); const o = new THREE.Object3D(); o.position.copy(a).add(b).multiplyScalar(0.5); o.up.set(0, 1, 0); if (Math.abs(d.y) > L * 0.99) o.up.set(1, 0, 0); o.lookAt(b); o.scale.set(w, h, L); o.updateMatrix(); this.b.add(cls, unitBox, col, this.m.clone().multiply(o.matrix)); return this; }
  rivets(x0, y0, z0, x1, y1, z1, n, r = 0.035, col = IRON) { if (E.quality !== 'high') { if (E.lowfx) return this; n = Math.ceil(n / 2); r *= 1.25; } for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5; this.geo('plate', RIV, col, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 0, 0, 0, r); } return this; }
  halo(col, x, y, z, s, k = 0.5, o = {}) { if (E.lowfx) return this; return this.geo('halo', new THREE.PlaneGeometry(1, 1), new THREE.Color(col).multiplyScalar(k), x, y, z, o.rx || 0, o.ry || 0, 0, s, o.sy || s, 1); }
}

// Every world owns one Kit: static scenery goes into the block it stands in; anything that can vanish,
// fade or be aged gets its own group instead.
export class Kit {
  constructor(w) { this.w = w; this.cells = new Map(); }
  cell(x, z) { const k = Math.floor(x / 26) + ',' + Math.floor(z / 26); if (!this.cells.has(k)) this.cells.set(k, new Bag()); return this.cells.get(k); }
  pen(x, y, z, ry = 0) { return new Pen(this.cell(x, z), m4(x, y, z, 0, ry, 0, 1, 1, 1)); }
  // Draw prop p with fn(pen). Returns the group when it stands alone, else null.
  prop(p, zone, fn, own = false) {
    if (!own && !p.fade && !p.sector) { fn(this.pen(p.x, p.y || 0, p.z, p.rot || 0)); return null; }
    const g = group(fn); g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; this.w.add(g); zone(this.w, p, g); return g;
  }
  flush() { for (const b of this.cells.values()) meshes(b, this.w.group); this.cells.clear(); }
}
export function group(fn) { const g = new THREE.Group(), b = new Bag(); fn(new Pen(b)); meshes(b, g); return g; }

// ---------- pieces ----------
// Riveted I-section post standing at z = 0 against a wall, facing +z.
export function pilaster(p, h, w = 0.5, col = IRON) {
  p.box('plate', col, 0, h / 2, 0.04, w, h, 0.08); p.box('plate', DARK, 0, h / 2, 0.13, w * 0.24, h, 0.14); p.box('plate', col, 0, h / 2, 0.22, w * 0.72, h, 0.05);
  p.box('plate', DARK, 0, 0.3, 0.14, w * 1.35, 0.6, 0.32); p.box('plate', col, 0, 0.64, 0.14, w * 1.2, 0.08, 0.28);
  const n = Math.max(3, Math.round(h / 0.55)); for (const s of [-1, 1]) p.rivets(s * w * 0.27, 0.85, 0.25, s * w * 0.27, h - 0.3, 0.25, n);
  for (let y = 3.4; y < h - 1; y += 4) p.box('plate', col, 0, y, 0.15, w * 1.12, 0.3, 0.24);
}
// Curved gusset bracket springing from a post towards +x.
export function bracket(p, r = 1.6, col = IRON) {
  p.geo('plate', new THREE.TorusGeometry(r, 0.055, 4, 12, Math.PI / 2), col, r, -r, 0, 0, 0, Math.PI / 2, 1, 1, 2.4);
  p.box('plate', col, r / 2, 0.02, 0, r, 0.1, 0.2); p.box('plate', col, 0.03, -r / 2, 0, 0.08, r, 0.2);
  p.ring('plate', DARK, r * 0.29, -r * 0.29, 0, r * 0.2, 0.035, { seg: 14, ts: 4 }); for (const [a, b] of [[0.52, 0.12], [0.12, 0.52]]) p.ring('plate', DARK, r * a * 1.05, -r * b * 1.05, 0, r * 0.09, 0.028, { seg: 10, ts: 4 });
}
// Lattice girder between two points.
export function truss(p, a, b, h = 0.9, col = DARK) {
  const L = a.distanceTo(b), n = Math.max(2, Math.round(L / (h * 1.15))), dy = V(0, h, 0); const at = t => a.clone().lerp(b, t);
  p.bar('plate', col, a, b, 0.2, 0.1); p.bar('plate', col, a.clone().add(dy), b.clone().add(dy), 0.2, 0.1);
  for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n; p.bar('plate', IRON, i % 2 ? at(u).add(dy) : at(u), i % 2 ? at(v) : at(v).add(dy), 0.07, 0.07); p.bar('plate', col, at(u), at(u).add(dy), 0.09, 0.09); }
}
// Glass main full of starlight, in brass collars.
export function tube(p, a, b, r = 0.2, every = 2.2) {
  const L = a.distanceTo(b), d = b.clone().sub(a).normalize(); p.rod('plasma', CYAN, a, b, r * 0.86, 12);
  const n = Math.max(1, Math.round(L / every)); for (let i = 0; i <= n; i++) { const c = a.clone().lerp(b, i / n), e = d.clone().multiplyScalar(r * 0.42); p.rod('brass', BRASS, c.clone().sub(e), c.clone().add(e), r * 1.14, 12); if (i === 0 || i === n || i % 3 === 0) p.rod('plate', RUST, c.clone().sub(e.clone().multiplyScalar(0.35)), c.clone().add(e.clone().multiplyScalar(0.35)), r * 1.42, 12); }
}
export function pipe(p, a, b, r, col = RUST, cls = 'plate', every = 2.4) {
  p.rod(cls, col, a, b, r, 10); const L = a.distanceTo(b), d = b.clone().sub(a).normalize(), e = d.multiplyScalar(r * 0.4);
  for (let s = every / 2; s < L; s += every) { const c = a.clone().lerp(b, s / L); p.rod('plate', DARK, c.clone().sub(e), c.clone().add(e), r * 1.55, 10); }
}
const archShape = (w, h) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath(); return s; };
const winCache = new Map();
function winGeo(w, h) { // frame ring and pane for an arched window
  const k = w.toFixed(1) + ':' + h.toFixed(1); if (winCache.has(k)) return winCache.get(k); const seg = E.quality === 'high' ? 8 : 5;
  const o = archShape(w + 0.34, h + 0.17); o.holes.push(archShape(w, h)); const frame = new THREE.ExtrudeGeometry(o, { depth: 0.16, bevelEnabled: false, curveSegments: seg });
  const pane = new THREE.ShapeGeometry(archShape(w, h), seg); const P = pane.attributes.position, U = pane.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + 0.5, P.getY(i) / h);
  const r = { frame, pane }; winCache.set(k, r); return r;
}
export function archWindow(p, w, h, lit = 1, stone = true) {
  const g = winGeo(w, h); p.geo(stone ? 'stone' : 'plate', g.frame, stone ? STONE : IRON, 0, 0, 0);
  p.geo('pane', g.pane, lit > 0 ? new THREE.Color(1, 0.95, 0.85).multiplyScalar(lit) : new THREE.Color(0.05, 0.09, 0.1), 0, 0, 0.03);
  const r = w / 2; p.box('plate', DARK, 0, h / 2, 0.07, 0.06, h - 0.05, 0.05); for (let y = (h - r) / 3; y <= h - r + 0.01; y += (h - r) / 3) p.box('plate', DARK, 0, y, 0.07, w, 0.05, 0.05);
  if (E.quality === 'high') for (const s of [-1, 1]) p.box('plate', DARK, s * w / 4, (h - r * 0.13) / 2, 0.06, 0.04, h - r * 0.2, 0.04);
  p.box(stone ? 'stone' : 'plate', stone ? STONE : IRON, 0, -0.1, 0.14, w + 0.6, 0.18, 0.3); if (stone) p.box('stone', STONE, 0, h + 0.06, 0.12, 0.26, 0.42, 0.24);
  if (lit > 0.4) p.halo(WARM, 0, h * 0.5, 0.36, w * 2.6, 0.13 * lit, { sy: h * 1.9 });
}
export function cagedLamp(p, col = WARM, s = 1, on = 1) { // hanging enamel shade with a caged bulb; origin at the hook
  const c = new THREE.Color(col); p.cyl('plate', DARK, 0, -0.07 * s, 0, 0.05 * s, 0.16 * s, { seg: 8 }); p.cyl('plate', IRON, 0, -0.24 * s, 0, 0.34 * s, 0.24 * s, { seg: 16, top: 0.22, open: true }); p.cyl('lit', c.clone().multiplyScalar(0.5 * on + 0.02), 0, -0.25 * s, 0, 0.325 * s, 0.22 * s, { seg: 16, top: 0.2, open: true, rx: 0 });
  p.ring('plate', DARK, 0, -0.36 * s, 0, 0.34 * s, 0.018 * s, { rx: Math.PI / 2, ts: 4, seg: 16 });
  for (let i = 0; i < 3; i++) p.ring('plate', DARK, 0, -0.36 * s, 0, 0.17 * s, 0.01 * s, { ry: i * Math.PI / 3, ts: 3, seg: 14 });
}
export function sconce(p, col = WARM) { // wall lantern on a scrolled arm
  p.box('brass', BRASS, 0, 0, 0.04, 0.22, 0.5, 0.07); p.ring('plate', DARK, 0, 0.12, 0.2, 0.17, 0.022, { ry: Math.PI / 2, arc: Math.PI, ts: 4, seg: 10 }); p.cyl('plate', DARK, 0, 0.12, 0.37, 0.15, 0.1, { seg: 8, top: 0.3 }); p.cyl('plate', DARK, 0, -0.22, 0.37, 0.09, 0.05, { seg: 8 });
  p.cyl('lit', new THREE.Color(col).multiplyScalar(2.3), 0, -0.06, 0.37, 0.075, 0.25, { seg: 8, top: 1.25 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; p.box('plate', DARK, Math.cos(a) * 0.11, -0.06, 0.37 + Math.sin(a) * 0.11, 0.018, 0.28, 0.018); }
  p.halo(col, 0, -0.1, 0.06, 2.6, 0.42, { sy: 3.4 }); p.halo(col, 0, -0.06, 0.52, 0.9, 0.35);
}
export function crateBox(p, s, h = s, col = WOOD) {
  p.box('wood', col, 0, h / 2, 0, s * 0.94, h * 0.94, s * 0.94); const t = s * 0.11;
  for (const a of [0, 1, 2, 3]) { const q = p.at(0, 0, 0, a * Math.PI / 2); const z = s / 2 - 0.01; q.box('wood', 0xc8b090, 0, t / 2, z, s, t, 0.05); q.box('wood', 0xc8b090, 0, h - t / 2, z, s, t, 0.05); for (const x of [-1, 1]) q.box('wood', 0xc8b090, x * (s - t) / 2, h / 2, z, t, h, 0.05); q.box('wood', 0xb09a7c, 0, h / 2, z - 0.01, t * 0.9, Math.hypot(s, h) * 0.86, 0.04, 0, 0, Math.atan2(s, h) * (a % 2 ? 1 : -1)); for (const x of [-1, 1]) for (const y of [t / 2, h - t / 2]) { q.box('plate', DARK, x * (s - t) / 2, y, z + 0.022, t * 1.1, t * 1.1, 0.02); } }
}
export function barrel(p, col = RUST) { p.cyl('plate', col, 0, 0.26, 0, 0.31, 0.52, { seg: 14, top: 1.12 }); p.cyl('plate', col, 0, 0.78, 0, 0.347, 0.52, { seg: 14, top: 0.893 }); for (const y of [0.1, 0.52, 0.94]) p.ring('plate', DARK, 0, y, 0, y === 0.52 ? 0.35 : 0.325, 0.022, { rx: Math.PI / 2, seg: 16, ts: 4 }); p.cyl('plate', DARK, 0, 1.03, 0, 0.27, 0.02, { seg: 14 }); }
export function suitcase(p, w, h, d, col) { p.box('flat', col, 0, h / 2, 0, w, h, d); for (const s of [-1, 1]) { p.box('flat', 0x3a2616, s * w * 0.28, h / 2, 0, 0.05, h * 1.03, d * 1.03); for (const y of [0, 1]) for (const z of [-1, 1]) p.box('brass', BRASS, s * (w / 2 - 0.03), y * h, z * (d / 2 - 0.02), 0.09, 0.06, 0.07); } p.box('brass', BRASS, 0, h * 0.62, d / 2 + 0.005, 0.09, 0.07, 0.02); p.ring('flat', 0x2a1a10, 0, h, 0, 0.09, 0.016, { arc: Math.PI, seg: 8, ts: 4 }); }
export function gearDraw(p, R, teeth, col = BRASS, cls = 'brass') { p.geo(cls, gearGeo(R, teeth, 0.12, R > 1.2 ? 8 : 6), col); }

// ---------- facades ----------
// Dress both faces of a wall with bays: iron pilasters, cornices, arched windows, blind panels, doors and pipes.
let doorN = 0;
export function facade(w, p, R, { open, lit = 0.6, windows = true, stone = true } = {}) {
  const H = p.hgt || 6, along = p.w >= p.d, L = along ? p.w : p.d, y0 = p.y || 0; if (L < 3 || H < 2.4) return;
  for (const side of [-1, 1]) {
    const nx = along ? 0 : side, nz = along ? side : 0, off = (along ? p.d : p.w) / 2; if (!open(p.x + nx * (off + 1.2), p.z + nz * (off + 1.2), y0)) continue;
    const rot = Math.atan2(nx, nz); const n = Math.max(1, Math.round(L / 4)), bw = L / n;
    const face = s => { const c = s - L / 2; const lx = along ? c * side : 0, lz = along ? 0 : -c * side; const x = p.x + (along ? lx : nx * off), z = p.z + (along ? nz * off : lz); return w.kit.pen(x, y0, z, rot); };
    const mid = q => q; const low = H < 5.5;
    for (let i = 0; i <= n; i++) { const s = Math.min(L - 0.27, Math.max(0.27, i * bw)); pilaster(face(s), H - 0.02, low ? 0.36 : 0.52); if (!low && H > 8 && i < n && windows) { const q = face(s); bracket(q.at(0.27, H - 0.75, 0.2), Math.min(1.5, bw * 0.36)); bracket(face(Math.min(L, (i + 1) * bw) - 0.0).at(-0.27, H - 0.75, 0.2, Math.PI), Math.min(1.5, bw * 0.36)); } }
    for (let i = 0; i < n; i++) {
      const q = mid(face((i + 0.5) * bw)); const c = stone ? 'stone' : 'plate', cc = stone ? STONE : IRON;
      q.box('plate', DARK, 0, 0.16, 0.05, bw, 0.32, 0.14); q.box('plate', IRON, 0, H - 0.18, 0.16, bw, 0.36, 0.34); q.box('plate', DARK, 0, H - 0.42, 0.1, bw, 0.12, 0.2); q.rivets(-bw / 2 + 0.2, H - 0.18, 0.34, bw / 2 - 0.2, H - 0.18, 0.34, Math.round(bw / 0.45), 0.04);
      if (low) { // a dado of riveted panels
        q.box('plate', RUST, 0, 1.18, 0.04, bw - 0.5, 0.08, 0.08); q.box('plate', IRON, 0, 0.75, 0.02, bw - 0.7, 0.75, 0.05); if (H > 3) q.rivets(-bw / 2 + 0.5, 1.05, 0.05, bw / 2 - 0.5, 1.05, 0.05, 6, 0.03);
      } else {
        q.box(c, cc, 0, 4.25, 0.12, bw, 0.3, 0.26); q.box(c, cc, 0, 4.48, 0.18, bw, 0.12, 0.38);
        const kind = R(); const ww = Math.min(1.9, bw - 1.3);
        if (ww > 0.8) {
          if (windows && kind < 0.5) archWindow(q.at(0, 1.15, 0), ww, 2.6, R() < lit ? 0.75 + R() * 0.45 : 0, stone);
          else if (kind < 0.62 && doorN++ >= 0) { archWindow(q.at(0, 2.35, 0), ww * 0.9, 1.2, lit ? 0.9 : 0, stone); q.box('wood', 0x9a8468, 0, 1.12, 0.05, ww * 0.9, 2.2, 0.1); for (const s of [-1, 1]) q.box(c, cc, s * (ww * 0.45 + 0.1), 1.15, 0.1, 0.2, 2.3, 0.2); q.box('plate', DARK, 0, 1.12, 0.11, 0.05, 2.2, 0.03); for (const y of [0.35, 1.0, 1.8]) q.box('plate', DARK, 0, y, 0.11, ww * 0.88, 0.07, 0.03); q.ball('brass', BRASS, 0.12, 1.1, 0.14, 0.045); }
          else { q.box('plate', IRON, 0, 2.3, 0.03, ww + 0.5, 2.9, 0.07); q.box('plate', DARK, 0, 2.3, 0.075, ww + 0.1, 2.5, 0.03); for (const s of [-1, 1]) q.rivets(s * (ww / 2 + 0.14), 1.0, 0.08, s * (ww / 2 + 0.14), 3.6, 0.08, 7); if (kind > 0.84) gearDraw(q.at((R() - .5) * 0.3, 2.4, 0.14, 0, 0, R()), 0.7, 18, 0xd8c8a0); else if (kind > 0.74) { q.cyl('brass', BRASS, 0, 2.6, 0.12, 0.42, 0.12, { rx: Math.PI / 2, seg: 20 }); q.cyl('lit', 0xcfc09a, 0, 2.6, 0.185, 0.35, 0.02, { rx: Math.PI / 2, seg: 20 }); q.box('flat', 0x201008, 0.08, 2.68, 0.2, 0.03, 0.3, 0.02, 0, 0, -0.7); pipe(q, V(0, 0.4, 0.12), V(0, 2.2, 0.12), 0.06); } }
        }
        for (let y = 5.3; y + 2.6 < H - 0.6; y += 4) { if (windows && ww > 0.8) { if (bw > 3.6) for (const s of [-1, 1]) archWindow(q.at(s * bw * 0.2, y, 0), bw * 0.25, 2.3, R() < lit * 0.7 ? 0.45 + R() * 0.4 : 0, stone); else archWindow(q.at(0, y, 0), ww * 0.8, 2.3, R() < lit * 0.7 ? 0.5 + R() * 0.4 : 0, stone); } q.box(c, cc, 0, y + 3.1, 0.12, bw, 0.22, 0.28); }
      }
    }
  }
}

// ---------- the far city ----------
const SKY = {
  uniforms: { hor: { value: new THREE.Color() }, top: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, t: clock, clouds: { value: 1 } },
  vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: `uniform vec3 hor, top, glow; uniform float t, clouds; varying vec3 vD; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.6)); vec2 q=d.xz/(y+.18)*1.3+t*.006; float f=n(q)*.5+n(q*2.1+3.)*.28+n(q*4.3)*.15+n(q*9.1)*.07; float e=n(q+.18)*.5+n((q+.18)*2.1+3.)*.28+n((q+.18)*4.3)*.15; c+=clouds*(smoothstep(.4,.75,f)*mix(hor,glow,.35)*.75*(1.-y*.55)+max(0.,f-e-.02)*glow*1.2*(1.-y*.6)); gl_FragColor=vec4(c,1.);
  }`,
};
export function skyDome(w, hor, top, glow, clouds = 1) { const m = new THREE.ShaderMaterial({ ...SKY, uniforms: { hor: { value: new THREE.Color(hor) }, top: { value: new THREE.Color(top) }, glow: { value: new THREE.Color(glow) }, t: clock, clouds: { value: clouds } }, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }); const s = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; w.add(s); return s; }

let cityTex = null;
function cityTexture() { // R: masonry, G: lit windows
  if (cityTex) return cityTex; const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = 'rgb(120,0,0)'; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgb(165,0,0)'; g.fillRect(x, 0, 6, 512); g.fillStyle = 'rgb(75,0,0)'; g.fillRect(x + 6, 0, 3, 512); }
  for (let y = 0; y < 512; y += 24) { g.fillStyle = 'rgba(60,0,0,.6)'; g.fillRect(0, y, 256, 3); for (let x = 0; x < 256; x += 32) for (const o of [12, 22]) { const l = Math.random() < 0.3 ? 90 + Math.random() * 165 : 0; g.fillStyle = `rgb(${l ? 120 : 45},${l | 0},0)`; g.fillRect(x + o, y + 8, 6, 12); } }
  cityTex = new THREE.CanvasTexture(c); cityTex.wrapS = cityTex.wrapT = THREE.RepeatWrapping; cityTex.anisotropy = 4; return cityTex;
}
export function skyline(w, kind, hor, R, b) {
  const bag = new Bag(), pen = new Pen(bag); const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, rx = (b.x1 - b.x0) / 2, rz = (b.z1 - b.z0) / 2;
  const put = (a, d, fn) => { const x = cx + Math.cos(a) * (rx * 1.15 + d), z = cz + Math.sin(a) * (rz * 1.15 + d); fn(pen.at(x, -8, z, Math.atan2(cx - x, cz - z)), new THREE.Color(Math.max(0, Math.min(1, 1 - Math.exp(-(d + 8) / 46))), R(), 0)); };
  const n = E.quality === 'high' ? 58 : 40;
  for (let i = 0; i < n; i++) { const ring = i % 3, d = [16, 44, 82][ring] + R() * 18, a = (i / n + R() * 0.02) * TAU * 3 % TAU + ring;
    put(a, d, (p, c) => {
      if (kind === 'cliffs') { const h = 12 + ring * 9 + R() * 18; for (let k = 0; k < 3; k++) p.geo('city', new THREE.CylinderGeometry(0.55 + R() * 0.25, 1, 1, 6), c, (R() - .5) * 14, h * 0.35, (R() - .5) * 6, (R() - .5) * 0.12, R() * 3, (R() - .5) * 0.12, 9 + R() * 8, h * (0.6 + R() * 0.6), 7 + R() * 5); return; }
      if (kind === 'works') { const h = 12 + R() * 10; p.box('city', c, 0, h / 2, 0, 18 + R() * 10, h, 10); for (let k = 0; k < 4; k++) p.box('city', c, -9 + k * 6, h, 0, 5.6, 2.6, 9, 0, 0, 0.42); for (let k = 0; k < 2; k++) { const ch = 22 + R() * 26; p.cyl('city', c, (R() - .5) * 18, ch / 2, -4, 1.7, ch, { seg: 10, top: 0.7 }); } return; }
      const W = 11 + R() * 9, h = 24 + ring * 10 + R() * 30; let y = 0, ww = W; const steps = 3 + (R() * 3 | 0);
      for (let s = 0; s < steps; s++) { const sh = h * [0.5, 0.22, 0.14, 0.1, 0.08][s]; p.box('city', c, 0, y + sh / 2, 0, ww, sh, ww); if (s < 2) for (const q of [-1, 1]) p.box('city', c, q * ww * 0.36, y + sh * 0.54, ww * 0.5, ww * 0.16, sh * 1.08, 1.2); y += sh; ww *= 0.74; }
      if (R() < 0.7) { p.cyl('city', c, 0, y + 2, 0, ww * 0.55, 4, { seg: 8, top: 0.35 }); p.cyl('city', c, 0, y + 8, 0, 0.35, 12, { seg: 5, top: 0.15 }); }
    });
  }
  const g = bag.bake().get('city'); if (!g) return; boxUV(g, 1 / 14); const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, U.getY(i) * 0.5);
  const m = new THREE.ShaderMaterial({ uniforms: { map: { value: cityTexture() }, hor: { value: new THREE.Color(hor) }, win: { value: kind === 'cliffs' ? 0 : 1 } }, vertexColors: true, toneMapped: false,
    vertexShader: 'varying vec2 vUv; varying vec3 vC, vN; varying float vY; void main(){ vUv=uv; vC=color; vN=normal; vY=(modelMatrix*vec4(position,1.)).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 hor; uniform float win; varying vec2 vUv; varying vec3 vC, vN; varying float vY; void main(){ vec4 s=texture2D(map,vUv+vC.g*7.); float l=.45+.4*max(0.,dot(vN,normalize(vec3(-.5,.5,.4))))+.12*vN.y; vec3 base=mix(vec3(.030,.028,.024),hor*.5,.45)*mix(.75+.25*s.r,s.r*2.2,win)*l*1.5; float top=step(.6,abs(vN.y)); base+=vec3(1.,.52,.16)*s.g*s.g*win*(1.-top)*.75; float f=clamp(vC.r*mix(1.12,.8,smoothstep(0.,46.,vY)),0.,.96); gl_FragColor=vec4(mix(base,hor*1.05,f),1.);
    }` });
  const o = new THREE.Mesh(g, m); w.add(o);
}

// ---------- light budget ----------
// Areas hold up to twenty lamps, far too many to shade per pixel on a phone. A small fixed pool of real
// lights follows the ones nearest the view, cross-fading as you walk.
export class LightPool {
  constructor(w) {
    this.src = []; w.group.traverse(o => { if (o.isPointLight) this.src.push(o); }); const n = E.lowfx ? 4 : E.quality === 'high' ? 10 : 6;
    this.w = w; if (this.src.length <= n) { this.pool = null; return; }
    for (const s of this.src) s.visible = false; this.pool = Array.from({ length: n }, () => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.6); l.userData.k = 0; w.add(l); return l; });
  }
  update(dt, focus) {
    if (!this.pool) return; const v = this.v || (this.v = V());
    for (const s of this.src) { v.setFromMatrixPosition(s.matrixWorld); let on = s.intensity > 0.01; for (let q = s.parent; q && on; q = q.parent) if (!q.visible) on = false; s.userData.d = on ? v.distanceTo(focus) - s.distance * 0.35 : 1e9; }
    const best = [...this.src].sort((a, b) => a.userData.d - b.userData.d).slice(0, this.pool.length).filter(s => s.userData.d < 1e8);
    for (const l of this.pool) { const s = l.userData.s; if (s && best.includes(s)) l.userData.k = Math.min(1, l.userData.k + dt * 3); else { l.userData.k -= dt * 4; if (!s || l.userData.k <= 0) { l.userData.k = 0; l.userData.s = best.find(x => !this.pool.some(o => o.userData.s === x)) || null; } } const c = l.userData.s; if (!c) { l.intensity = 0; continue; } l.position.setFromMatrixPosition(c.matrixWorld); l.color.copy(c.color); l.distance = c.distance; l.decay = c.decay; l.intensity = c.intensity * l.userData.k; }
  }
}
