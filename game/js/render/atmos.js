// Atmosphere and set dressing added on top of every area's hand-placed props:
// volumetric lamp cones and light pools, drifting steam, low ground fog, and a dressing pass that
// runs pipes, flanges, sconces and baseboards along walls and stacks clutter against them.
import * as THREE from 'three';
import { E } from './engine.js';
import { matFor } from './textures.js';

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
const M = {};
const mat = (k) => M[k] || (M[k] = k === 'brassP' ? matFor('brass', 1, 1) : k === 'ironP' ? matFor('iron', 1, 1) : k === 'rustP' ? matFor('rust', 1, 1) : k === 'woodP' ? matFor('planks', 0.5, 0.5) : matFor(k, 1, 1));
function pipeRun(w, a, b, r, m, flangeEvery = 2.4) {
  const len = a.distanceTo(b); const g = new THREE.Group();
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), m); pipe.castShadow = true; pipe.receiveShadow = true;
  const mid = a.clone().add(b).multiplyScalar(0.5); pipe.position.copy(mid); pipe.lookAt(b); pipe.rotateX(Math.PI / 2); g.add(pipe);
  const dir = b.clone().sub(a).normalize();
  for (let s = flangeEvery / 2; s < len; s += flangeEvery) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.6, r * 1.6, r * 0.8, 12), mat('ironP')); f.position.copy(a.clone().addScaledVector(dir, s)); f.lookAt(b); f.rotateX(Math.PI / 2); g.add(f);
  }
  w.add(g); return g;
}
function clutter(w, x, y, z, rot, kind) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
  const add = (geo, m, px, py, pz, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  if (kind === 0) { // crate stack
    const cm = mat('woodP'); add(new THREE.BoxGeometry(0.9, 0.9, 0.9), cm, 0, 0.45, 0, 0.1); add(new THREE.BoxGeometry(0.7, 0.7, 0.7), cm, 0.15, 1.25, 0.05, -0.3);
    for (const sy of [0.05, 0.85]) add(new THREE.BoxGeometry(0.94, 0.08, 0.94), mat('ironP'), 0, sy, 0, 0.1);
  } else if (kind === 1) { // barrels
    const bm = mat('rustP'); for (const [px, pz] of [[0, 0], [0.75, 0.15]]) { add(new THREE.CylinderGeometry(0.34, 0.34, 1.0, 14), bm, px, 0.5, pz); for (const hy of [0.15, 0.85]) add(new THREE.TorusGeometry(0.345, 0.03, 6, 16), mat('ironP'), px, hy, pz).rotation.x = Math.PI / 2; }
  } else if (kind === 2) { // paper bundles and a ledger box
    const pm = mat('paper'); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.5, 0.18, 0.35), pm, (i % 2) * 0.55 - 0.2, 0.09 + ((i / 2) | 0) * 0.19, 0, i * 0.3);
    add(new THREE.BoxGeometry(0.6, 0.45, 0.4), mat('woodP'), 0.9, 0.22, 0.1, 0.2);
  } else if (kind === 3) { // gas cylinders chained to the wall
    for (const px of [-0.2, 0.2]) { add(new THREE.CylinderGeometry(0.15, 0.15, 1.3, 12), mat('ironP'), px, 0.65, 0); add(new THREE.SphereGeometry(0.15, 12, 8), mat('ironP'), px, 1.3, 0); add(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 8), mat('brassP'), px, 1.47, 0); }
  } else { // sacks
    const sm = new THREE.MeshStandardMaterial({ color: 0x6a5a42, roughness: 0.95 }); for (let i = 0; i < 3; i++) { const s = add(new THREE.SphereGeometry(0.38, 12, 8), sm, i * 0.5 - 0.5, 0.25 + (i === 1 ? 0.3 : 0), 0); s.scale.set(1, 0.6, 0.75); }
  }
  w.add(g); return g;
}
function sconce(w, x, y, z, rot, color) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, 0.06), mat('brassP')); g.add(back);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6), mat('brassP')); arm.rotation.x = Math.PI / 2; arm.position.set(0, 0, 0.15); g.add(arm);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.6), toneMapped: false })); glass.position.set(0, -0.05, 0.3); g.add(glass);
  w.add(g);
  if (!E.lowfx) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ map: radial(), color: new THREE.Color(color).multiplyScalar(0.35), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); d.position.set(0, -0.1, 0.035); g.add(d); }
}
const NO_DRESS = new Set(['pleiades_resort', 'coalsack_wood', 'freight_prologue']);
export function dress(w, def, ctx = {}) {
  if (def.dress === false || NO_DRESS.has(ctx.id)) return;
  const avoid = ctx.avoid || [];
  const clear = (x, z, r) => !avoid.some(a => Math.hypot(a[0] - x, a[1] - z) < r);
  let seed = (ctx.id || 'x').split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const warm = def.sconce ?? 0xffb060; const pipeMat = def.past || def.epoch === 'winter' ? mat('brassP') : mat('rustP');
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
      // baseboard
      const bb = new THREE.Mesh(new THREE.BoxGeometry(alongX ? L : 0.08, 0.32, alongX ? 0.08 : L), mat('ironP')); bb.position.set(fx + nx * 0.03, y0 + 0.16, fz + nz * 0.03); bb.receiveShadow = true; w.add(bb);
      // a pipe run (or two) along the wall
      if (H >= 3 && pipes < 18 && R() < 0.75) {
        const py = y0 + Math.min(H - 0.5, 3.1 + R() * 0.6), r = 0.07 + R() * 0.06; const [ax, az] = at(0.3), [bx, bz] = at(L - 0.3);
        pipeRun(w, new THREE.Vector3(ax + nx * (r + 0.12), py, az + nz * (r + 0.12)), new THREE.Vector3(bx + nx * (r + 0.12), py, bz + nz * (r + 0.12)), r, pipeMat); pipes++;
        if (R() < 0.45) { const py2 = py - 0.35; pipeRun(w, new THREE.Vector3(ax + nx * 0.16, py2, az + nz * 0.16), new THREE.Vector3(bx + nx * 0.16, py2, bz + nz * 0.16), 0.05, mat('ironP'), 1.8); }
      }
      // sconces and clutter
      for (let s = 2 + R() * 2; s < L - 1.5; s += 3.2 + R() * 2.4) {
        const [cx, cz] = at(s);
        if (H >= 3 && R() < 0.3 && !E.lowfx) sconce(w, cx + nx * 0.06, y0 + 2.3, cz + nz * 0.06, rot, warm);
        const px = cx + nx * 0.6, pz = cz + nz * 0.6;
        const open = w.groundAt(cx + nx * 2.4, cz + nz * 2.4, y0 + 2);
        if (R() < 0.42 && open !== -Infinity && clear(px, pz, 2.6)) { clutter(w, px, y0, pz, rot + (R() - .5) * 0.4, (R() * 5) | 0); w.circle(px, pz, 0.55, y0 - 1, y0 + 1.6); }
        if (R() < 0.08 && !E.lowfx && clear(px, pz, 1.5)) steam(w, cx + nx * 0.3, y0 + 0.1, cz + nz * 0.3, { n: 7, rise: 0.8, size: 1.3, opacity: 0.22 });
      }
    }
  }
}
