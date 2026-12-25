// Atmosphere and set dressing added on top of every area's hand-placed props:
// volumetric lamp cones and light pools, drifting steam, low ground fog, and a dressing pass that
// runs pipes, flanges and sconces along walls and stacks clutter against them.
import * as THREE from 'three';
import { E } from './engine.js';
import { sconce, crateBox, barrel, suitcase, pipe, DARK, RUST, BRASS } from './scenery.js';

const coneMat = new Map();
function volumeMaterial(color, strength) {
  const k = color + ':' + strength; if (coneMat.has(k)) return coneMat.get(k);
  const m = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, strength: { value: strength } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 color; uniform float strength; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float along=pow(vUv.y,1.7); float edge=pow(abs(dot(vN,vV)),2.2); gl_FragColor=vec4(color*along*edge*strength,1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
  coneMat.set(k, m); return m;
}
let poolTex = null;
function radial() {
  if (poolTex) return poolTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); poolTex = new THREE.CanvasTexture(c); return poolTex;
}
export function lampVolume(w, x, y, z, color, { h = 4, r = 1.8, strength = 0.22, pool = true } = {}) {
  if (E.lowfx) return;
  const geo = new THREE.ConeGeometry(r, h, 24, 1, true); geo.translate(0, -h / 2, 0);
  const cone = new THREE.Mesh(geo, volumeMaterial(color, strength)); cone.position.set(x, y, z); cone.renderOrder = 5; w.add(cone);
  if (pool) {
    const m = new THREE.MeshBasicMaterial({ map: radial(), color: new THREE.Color(color).multiplyScalar(0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(r * 3, r * 3), m); d.rotation.x = -Math.PI / 2; d.position.set(x, Math.max(0, y - h) + 0.03, z); d.renderOrder = 4; w.add(d);
  }
  return cone;
}

// ---------- steam ----------
let puffTex = null;
function puff() {
  if (puffTex) return puffTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) { const x = 64 + (Math.random() - .5) * 40, y = 64 + (Math.random() - .5) * 40, r = 20 + Math.random() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  puffTex = new THREE.CanvasTexture(c); return puffTex;
}
export function steam(w, x, y, z, { n = 10, rise = 1.2, spread = 0.5, size = 1.6, life = 4, color = 0xb8c4c8, opacity = 0.32, wind = [0.15, 0] } = {}) {
  if (E.lowfx) n = Math.ceil(n / 3);
  const parts = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: puff(), color, transparent: true, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(m); s.renderOrder = 6; w.add(s); parts.push({ s, t: (i / n) * life, sx: (Math.random() - .5) * spread, sz: (Math.random() - .5) * spread, rot: Math.random() * 6 });
  }
  w.updaters.push(dt => {
    for (const p of parts) {
      p.t += dt; if (p.t > life) { p.t -= life; p.sx = (Math.random() - .5) * spread; p.sz = (Math.random() - .5) * spread; }
      const k = p.t / life;
      p.s.position.set(x + p.sx + wind[0] * p.t, y + rise * p.t, z + p.sz + wind[1] * p.t);
      const sc = size * (0.4 + k * 1.4); p.s.scale.set(sc, sc, 1);
      p.s.material.opacity = opacity * Math.sin(Math.PI * k) * (k < 0.15 ? k / 0.15 : 1);
      p.s.material.rotation = p.rot + k;
    }
  });
}

// ---------- low ground fog ----------
let fogTex = null;
function fogNoise() {
  if (fogTex) return fogTex;
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const img = g.createImageData(N, N); const d = img.data;
  const rnd = new Float32Array(32 * 32).map(() => Math.random());
  const at = (x, y) => rnd[(y & 31) * 32 + (x & 31)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0, a = 0.5, f = 1 / 16; for (let o = 0; o < 4; o++) { const fx = x * f, fy = y * f, xi = Math.floor(fx), yi = Math.floor(fy), tx = fx - xi, ty = fy - yi; const s = t => t * t * (3 - 2 * t); const n = at(xi, yi) * (1 - s(tx)) * (1 - s(ty)) + at(xi + 1, yi) * s(tx) * (1 - s(ty)) + at(xi, yi + 1) * (1 - s(tx)) * s(ty) + at(xi + 1, yi + 1) * s(tx) * s(ty); v += n * a; a *= 0.5; f *= 2; }
    const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.max(0, Math.min(255, (v - 0.35) * 2.2 * 255));
  }
  g.putImageData(img, 0, 0); fogTex = new THREE.CanvasTexture(c); fogTex.wrapS = fogTex.wrapT = THREE.RepeatWrapping; return fogTex;
}
export function groundFog(w, def) {
  if (E.lowfx || def.groundFog === false) return;
  const floors = (def.props || []).filter(p => p.t === 'floor' && p.w * p.d > 60);
  if (!floors.length) return;
  const minX = Math.min(...floors.map(f => f.x - f.w / 2)), maxX = Math.max(...floors.map(f => f.x + f.w / 2)), minZ = Math.min(...floors.map(f => f.z - f.d / 2)), maxZ = Math.max(...floors.map(f => f.z + f.d / 2));
  const base = (def.props.find(p => p.t === 'floor')?.h) || 0;
  const col = new THREE.Color(def.fogTint ?? def.fog?.color ?? 0x0b1418).lerp(new THREE.Color(0x8aa0a8), 0.55);
  for (const [hy, op, sp] of [[0.12, 0.2, 0.012], [0.45, 0.12, -0.008]]) {
    const t = fogNoise().clone(); t.needsUpdate = true; t.repeat.set((maxX - minX) / 18, (maxZ - minZ) / 18);
    const m = new THREE.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: op * (def.groundFog ?? 1), depthWrite: false });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX, maxZ - minZ), m); pl.rotation.x = -Math.PI / 2; pl.position.set((minX + maxX) / 2, base + hy, (minZ + maxZ) / 2); pl.renderOrder = 3; w.add(pl);
    w.updaters.push((dt, tt) => { t.offset.set(tt * sp, tt * sp * 0.6); });
  }
}

// ---------- dressing ----------
function clutter(w, x, y, z, rot, kind) {
  const q = w.kit.pen(x, y, z, rot);
  if (kind === 0) { crateBox(q.at(0, 0, 0, 0.1), 0.9); crateBox(q.at(0.12, 0.9, 0.05, -0.3), 0.68); }
  else if (kind === 1) { barrel(q); barrel(q.at(0.75, 0, 0.15), 0x7c8a78); }
  else if (kind === 2) { for (let i = 0; i < 4; i++) q.box('flat', 0xb8a888, (i % 2) * 0.55 - 0.2, 0.09 + ((i / 2) | 0) * 0.19, 0, 0.5, 0.17, 0.35, i * 0.3); suitcase(q.at(0.9, 0, 0.1, 0.2), 0.7, 0.42, 0.4, 0x5a3a22); }
  else if (kind === 3) { for (const px of [-0.2, 0.2]) { q.cyl('plate', px < 0 ? 0x7a8a7a : RUST, px, 0.65, 0, 0.16, 1.3, { seg: 14 }); q.ball('plate', px < 0 ? 0x7a8a7a : RUST, px, 1.3, 0, 0.16); q.cyl('brass', BRASS, px, 1.5, 0, 0.045, 0.14, { seg: 8 }); q.ring('brass', BRASS, px, 1.58, 0, 0.07, 0.014, { rx: Math.PI / 2, seg: 10, ts: 4 }); } q.box('plate', DARK, 0, 0.85, 0.02, 0.76, 0.06, 0.36); }
  else for (let i = 0; i < 3; i++) { q.ball('flat', 0x6a5a42, i * 0.5 - 0.5, 0.24 + (i === 1 ? 0.3 : 0), 0, 0.36, 0.24); q.ball('flat', 0x7a6a50, i * 0.5 - 0.5, 0.42 + (i === 1 ? 0.3 : 0), 0.08, 0.09, 0.12); }
}
const NO_DRESS = new Set(['pleiades_resort', 'coalsack_wood', 'freight_prologue']);
export function dress(w, def, ctx = {}) {
  if (def.dress === false || NO_DRESS.has(ctx.id)) return;
  const avoid = ctx.avoid || [];
  const clear = (x, z, r) => !avoid.some(a => Math.hypot(a[0] - x, a[1] - z) < r);
  let seed = (ctx.id || 'x').split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const warm = def.sconce ?? 0xffb060, polished = def.past || def.epoch === 'winter';
  const run = (a, b, r, every) => { const m = a.clone().lerp(b, 0.5), q = w.kit.pen(m.x, m.y, m.z); pipe(q, a.sub(m), b.sub(m), r, polished ? BRASS : RUST, polished ? 'brass' : 'plate', every); };
  let pipes = 0;
  for (const p of def.props || []) {
    if (p.t !== 'wall' || p.fade || p.sector || p.solid === false) continue;
    const H = p.hgt || 6, L = Math.max(p.w, p.d); if (L < 4 || H < 2.4) continue;
    const alongX = p.w >= p.d, y0 = p.y || 0;
    for (const side of [-1, 1]) {
      const off = (alongX ? p.d : p.w) / 2;
      const nx = alongX ? 0 : side, nz = alongX ? side : 0;
      const tx = p.x + nx * (off + 1.2), tz = p.z + nz * (off + 1.2);
      const g = w.groundAt(tx, tz, y0 + 2); if (g === -Infinity || Math.abs(g - y0) > 0.8) continue;
      const fx = p.x + nx * (off + 0.02), fz = p.z + nz * (off + 0.02); const rot = Math.atan2(nx, nz);
      const at = s => alongX ? [p.x - L / 2 + s, fz] : [fx, p.z - L / 2 + s];
      // a pipe run (or two) along the wall
      if (H >= 3 && pipes < 18 && R() < 0.75) {
        const py = y0 + Math.min(H - 0.5, 3.1 + R() * 0.6), r = 0.07 + R() * 0.06; const [ax, az] = at(0.3), [bx, bz] = at(L - 0.3);
        run(new THREE.Vector3(ax + nx * (r + 0.3), py, az + nz * (r + 0.3)), new THREE.Vector3(bx + nx * (r + 0.3), py, bz + nz * (r + 0.3)), r); pipes++;
        if (R() < 0.45) { const py2 = py - 0.35; run(new THREE.Vector3(ax + nx * 0.34, py2, az + nz * 0.34), new THREE.Vector3(bx + nx * 0.34, py2, bz + nz * 0.34), 0.05, 1.8); }
      }
      // sconces and clutter
      for (let s = 2 + R() * 2; s < L - 1.5; s += 3.2 + R() * 2.4) {
        const [cx, cz] = at(s);
        if (H >= 3 && R() < 0.34) sconce(w.kit.pen(cx + nx * 0.25, y0 + 2.4, cz + nz * 0.25, rot), warm);
        const px = cx + nx * 0.6, pz = cz + nz * 0.6;
        const open = w.groundAt(cx + nx * 2.4, cz + nz * 2.4, y0 + 2);
        if (R() < 0.42 && open !== -Infinity && clear(px, pz, 2.6)) { clutter(w, px, y0, pz, rot + (R() - .5) * 0.4, (R() * 5) | 0); w.circle(px, pz, 0.55, y0 - 1, y0 + 1.6); }
        if (R() < 0.08 && !E.lowfx && clear(px, pz, 1.5)) steam(w, cx + nx * 0.3, y0 + 0.1, cz + nz * 0.3, { n: 7, rise: 0.8, size: 1.3, opacity: 0.22 });
      }
    }
  }
}
