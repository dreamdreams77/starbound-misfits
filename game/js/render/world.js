// Builds an area (district + epoch) from its data definition: geometry, lights, sky, weather,
// collision (walls, circles, walkable floors and ramps across three layers), Unverified sectors,
// fading rooms and the arena objects the Pocket Chronometer can rewind or age.
import * as THREE from 'three';
import { E } from './engine.js';
import { matFor } from './textures.js';
import { lampVolume, steam, groundFog, dress } from './atmos.js';
import { toon, glowMat, buildModel } from './models.js';

const brassM = () => new THREE.MeshStandardMaterial({ color: 0xa07a36, roughness: 0.35, metalness: 0.8 });
const ironM = () => new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.6, metalness: 0.6 });
const rustM = () => matFor('rust', 1, 1);
const darkM = () => new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.9 });

export class World {
  constructor(def, ctx) {
    this.def = def; this.ctx = ctx;
    this.group = new THREE.Group();
    this.walls = []; this.circles = []; this.floors = []; this.ramps = [];
    this.updaters = []; this.objects = new Map(); this.sectors = []; this.fadeZones = [];
    this.lights = []; this.boards = []; this.anchorsVis = [];
    E.scene.add(this.group);
    this.build();
  }
  add(o) { this.group.add(o); return o; }
  // ---------- collision ----------
  wall(x, z, w, d, h = 4, y0 = -10) { this.walls.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, y0, y1: y0 + h + 10 }); }
  wallAbs(x, z, w, d, y0, y1) { this.walls.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, y0, y1 }); }
  circle(x, z, r, y0 = -10, y1 = 50) { this.circles.push({ x, z, r, y0, y1 }); }
  floor(x, z, w, d, h) { this.floors.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, h }); }
  groundAt(x, z, y = 99, step = 0.7) {
    let best = -Infinity;
    for (const f of this.floors) if (x >= f.minX && x <= f.maxX && z >= f.minZ && z <= f.maxZ && f.h <= y + step && f.h > best) best = f.h;
    for (const r of this.ramps) if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      const t = r.axis === 'x' ? (x - r.minX) / (r.maxX - r.minX) : (z - r.minZ) / (r.maxZ - r.minZ);
      const h = r.h0 + (r.h1 - r.h0) * t; if (h <= y + step && h > best) best = h;
    }
    return best;
  }
  // Push a circle (x,z,r) at height y out of walls/circles. Returns corrected {x,z}.
  resolve(x, z, r, y) {
    const lo = y + 0.25, hi = y + 1.6;
    for (let it = 0; it < 3; it++) {
      for (const b of this.walls) {
        if (hi < b.y0 || lo > b.y1) continue;
        const cx = Math.max(b.minX, Math.min(x, b.maxX)), cz = Math.max(b.minZ, Math.min(z, b.maxZ));
        const dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if (d2 < r * r) {
          if (d2 > 1e-6) { const d = Math.sqrt(d2), p = (r - d); x += dx / d * p; z += dz / d * p; }
          else { // inside: push along smallest axis
            const px = Math.min(x - b.minX, b.maxX - x), pz = Math.min(z - b.minZ, b.maxZ - z);
            if (px < pz) x = (x - b.minX < b.maxX - x) ? b.minX - r : b.maxX + r; else z = (z - b.minZ < b.maxZ - z) ? b.minZ - r : b.maxZ + r;
          }
        }
      }
      for (const c of this.circles) {
        if (hi < c.y0 || lo > c.y1) continue;
        const dx = x - c.x, dz = z - c.z, d2 = dx * dx + dz * dz, rr = r + c.r;
        if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2); x += dx / d * (rr - d); z += dz / d * (rr - d); }
      }
      for (const s of this.sectors) if (!s.revealed) {
        if (x > s.minX - r && x < s.maxX + r && z > s.minZ - r && z < s.maxZ + r) {
          const dl = x - (s.minX - r), dr = (s.maxX + r) - x, dn = z - (s.minZ - r), df = (s.maxZ + r) - z; const m = Math.min(dl, dr, dn, df);
          if (m === dl) x = s.minX - r; else if (m === dr) x = s.maxX + r; else if (m === dn) z = s.minZ - r; else z = s.maxZ + r;
        }
      }
    }
    return { x, z };
  }
  // Line-of-sight / camera ray against wall boxes (2D slab test in XZ with height check).
  rayDist(origin, dir, maxD) {
    let best = maxD;
    for (const b of this.walls) {
      if (b.y1 - b.y0 < 1.5) continue;
      const t = rayBox(origin, dir, b);
      if (t !== null && t > 0.3 && t < best) best = t;
    }
    return best;
  }
  // ---------- build ----------
  build() {
    const d = this.def;
    E.scene.fog = new THREE.FogExp2(d.fog?.color ?? 0x0b1418, d.fog?.density ?? 0.022);
    E.scene.background = new THREE.Color(d.fog?.color ?? 0x0b1418);
    // hemisphere + moon/key light
    const hemi = new THREE.HemisphereLight(d.sky?.top ?? 0x3a5a6a, d.sky?.bottom ?? 0x1a1410, (d.ambient ?? 0.55) * (E.lowfx ? 1.6 : 1)); this.add(hemi); // Low has no reflections, so it gets more fill light
    const key = new THREE.DirectionalLight(d.keyColor ?? 0x9fc8ff, d.key ?? 0.55);
    key.position.set(-18, 40, 14); key.castShadow = !E.lowfx;
    key.shadow.mapSize.set(E.quality === 'high' ? 2048 : 1024, E.quality === 'high' ? 2048 : 1024); const sc = key.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.far = 120; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
    this.add(key); this.add(key.target); this.key = key;
    if (d.stars !== false) this.buildSky(d);
    if (d.weather === 'rain') this.buildRain(0x9ab8c8, 1100, 22);
    if (d.weather === 'snow') this.buildRain(0xe8f0ff, 1200, 3, true);
    if (d.weather === 'ash') this.buildRain(0xff9a6a, 900, 1.6, true);
    if (d.weather === 'uprain') this.buildRain(0xb8c8d8, 1100, -9);
    if (d.weather === 'motes') this.buildRain(0xfff0c0, 500, -0.6, true);
    if (d.weather === 'petals') this.buildRain(0xffc8e0, 500, 1.1, true);
    for (const p of d.props || []) { const fn = PROPS[p.t]; if (fn) fn(this, p); else console.warn('no prop', p.t); }
    for (const s of d.sectors || []) this.addSector(s);
    for (const f of d.fade || []) this.addFade(f);
    groundFog(this, d);
    try { dress(this, d, this.ctx); } catch (e) { console.warn('dressing', e); }
  }
  buildSky(d) {
    const n = 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const hole = new THREE.Vector3(...(d.hole || [0.35, 0.75, -0.55])).normalize();
    let k = 0;
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 0.9 + 0.1, Math.random() * 2 - 1).normalize();
      if (d.hole !== null && v.dot(hole) > 0.965) continue;
      v.multiplyScalar(180); pos.set([v.x, v.y, v.z], k * 3);
      const c = new THREE.Color().setHSL(0.55 + Math.random() * 0.12, 0.4, 0.6 + Math.random() * 0.4).multiplyScalar(0.6 + Math.random() * 1.6);
      col.set([c.r, c.g, c.b], k * 3); k++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, k * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col.slice(0, k * 3), 3));
    const m = new THREE.PointsMaterial({ size: 1.4, vertexColors: true, sizeAttenuation: false, fog: false, toneMapped: false, transparent: true, opacity: 0.95 });
    const stars = new THREE.Points(g, m); this.add(stars); this.stars = stars;
    if (d.hole !== null) { // a faint ring where a star used to be
      const ring = new THREE.Mesh(new THREE.RingGeometry(9, 9.6, 48), new THREE.MeshBasicMaterial({ color: 0x6ff3ff, transparent: true, opacity: 0.18, fog: false, side: THREE.DoubleSide }));
      ring.position.copy(hole.clone().multiplyScalar(170)); ring.lookAt(0, 0, 0); this.add(ring); this.holeRing = ring;
    }
    this.updaters.push((dt, t) => { stars.rotation.y = t * 0.002; if (this.holeRing) this.holeRing.material.opacity = 0.12 + Math.sin(t * 0.8) * 0.06; });
  }
  buildRain(color, count, speed, snow = false) {
    const pos = new Float32Array(count * 6), vel = new Float32Array(count);
    for (let i = 0; i < count; i++) { const x = (Math.random() - .5) * 50, y = Math.random() * 30, z = (Math.random() - .5) * 50; const l = snow ? 0.05 : 0.5; pos.set([x, y, z, x + 0.05, y - l, z], i * 6); vel[i] = speed * (0.7 + Math.random() * 0.6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: snow ? 0.9 : 0.2 });
    const rain = new THREE.LineSegments(g, m); rain.frustumCulled = false; this.add(rain);
    const covered = this.def.roofed || [];
    this.updaters.push((dt, t) => {
      const cp = E.camera.position; const a = g.attributes.position.array;
      for (let i = 0; i < count; i++) {
        const o = i * 6; let y = a[o + 1] - vel[i] * dt; let x = a[o], z = a[o + 2];
        if (snow) { x += Math.sin(t + i) * dt * 0.5; }
        if (y < -1 || y > cp.y + 28 || Math.abs(x - cp.x) > 25 || Math.abs(z - cp.z) > 25) { x = cp.x + (Math.random() - .5) * 50; z = cp.z + (Math.random() - .5) * 50; y = vel[i] < 0 ? -0.5 + Math.random() * 4 : cp.y + 10 + Math.random() * 16; }
        let inside = false; for (const r of covered) if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) { inside = true; break; }
        const l = snow ? 0.06 : 0.55;
        a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = x + (snow ? 0.04 : 0.05); a[o + 4] = inside ? y : y - l; a[o + 5] = z;
      }
      g.attributes.position.needsUpdate = true;
    });
  }
  // Fog of Redaction: an unrevealed sector is a block of static that hides geometry and blocks movement.
  addSector(s) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 } },
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float t,a; varying vec3 vP; float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.7)))*43758.5453);} void main(){ float n=h(floor(vP*6.)+floor(t*14.)); float band=step(.85,fract(vP.y*1.5-t*.7)); vec3 c=mix(vec3(.05,.08,.09),vec3(.55,.85,.9),n*.35+band*.25); gl_FragColor=vec4(c,(.82+n*.15)*a); }',
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h || 6, s.d), mat); box.position.set(s.x, (s.y || 0) + (s.h || 6) / 2, s.z); this.add(box);
    const label = textSprite('UNVERIFIED', '#bff8ff', 64); label.position.set(s.x, (s.y || 0) + (s.h || 6) + 0.6, s.z); label.scale.set(4, 1, 1); this.add(label);
    const sec = { ...s, minX: s.x - s.w / 2, maxX: s.x + s.w / 2, minZ: s.z - s.d / 2, maxZ: s.z + s.d / 2, revealed: false, box, label, hidden: [] };
    this.sectors.push(sec);
    this.updaters.push((dt, t) => { mat.uniforms.t.value = t; if (sec.revealing) { sec.revealing -= dt; mat.uniforms.a.value = Math.max(0, sec.revealing); if (sec.revealing <= 0) { box.visible = false; label.visible = false; sec.revealing = 0; } } });
  }
  revealSector(id, instant = false) {
    const s = this.sectors.find(x => x.id === id); if (!s || s.revealed) return;
    s.revealed = true; s.revealing = instant ? 0.0001 : 1.2;
    for (const o of s.hidden) o.visible = true;
  }
  // Star-Fade room: a translucent outline once faded; a pedestal for an Anchor Beacon.
  addFade(f) {
    const zone = { ...f, minX: f.x - f.w / 2, maxX: f.x + f.w / 2, minZ: f.z - f.d / 2, maxZ: f.z + f.d / 2, members: [] };
    this.fadeZones.push(zone);
  }
  applyFade(zoneId, level) {
    const z = this.fadeZones.find(f => f.id === zoneId); if (!z) return;
    z.level = level;
    for (const m of z.members) {
      m.traverse(o => { if (o.isMesh && o.material) {
        if (!o.userData.origMat) o.userData.origMat = o.material;
        if (level >= 1) { o.material = new THREE.MeshBasicMaterial({ color: 0x6ff3ff, wireframe: true, transparent: true, opacity: 0.12 }); }
        else if (level > 0) { const m2 = o.userData.origMat.clone(); m2.transparent = true; m2.opacity = 1 - level * 0.6; if (m2.color) m2.color.lerp(new THREE.Color(0x888888), level); o.material = m2; }
        else o.material = o.userData.origMat;
      } });
    }
  }
  update(dt, t) { for (const u of this.updaters) u(dt, t); }
  dispose() {
    E.scene.remove(this.group);
    this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }
}

function rayBox(o, d, b) {
  let tmin = 0, tmax = Infinity;
  for (const [oa, da, mn, mx] of [[o.x, d.x, b.minX, b.maxX], [o.z, d.z, b.minZ, b.maxZ], [o.y, d.y, b.y0, b.y1]]) {
    if (Math.abs(da) < 1e-6) { if (oa < mn || oa > mx) return null; }
    else { let t1 = (mn - oa) / da, t2 = (mx - oa) / da; if (t1 > t2) [t1, t2] = [t2, t1]; tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return null; }
  }
  return tmin;
}

export function textSprite(text, color = '#fff', size = 48, bg = null) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `${size}px 'Barlow Condensed', sans-serif`; const w = Math.ceil(g.measureText(text).width) + 20;
  c.width = w; c.height = size + 16; g.font = `${size}px 'Barlow Condensed', sans-serif`;
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 10, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(w / c.height, 1, 1); return s;
}

function shadowy(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }
function inZone(w, p, obj) { if (p.fade) { const z = w.fadeZones.find(f => f.id === p.fade); if (z) z.members.push(obj); } if (p.sector) { const s = w.sectors.find(x => x.id === p.sector); if (s) { s.hidden.push(obj); obj.visible = false; } } }

// ---------- prop builders ----------
export const PROPS = {
  floor(w, p) {
    const th = p.th ?? 1.0;
    const m = matFor(p.mat || 'concrete', p.w / (p.tile || 4), p.d / (p.tile || 4));
    const mesh = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w, th, p.d), m), false, true);
    mesh.position.set(p.x, (p.h || 0) - th / 2, p.z); w.add(mesh); inZone(w, p, mesh);
    if (p.walk !== false) w.floor(p.x, p.z, p.w, p.d, p.h || 0);
    if (p.wet) { mesh.material.roughness = 0.18; mesh.material.metalness = 0.25; }
  },
  wall(w, p) {
    const m = matFor(p.mat || 'deco', Math.max(1, p.w / 6), Math.max(1, (p.hgt || 6) / 6));
    const mesh = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w, p.hgt || 6, p.d), m));
    mesh.position.set(p.x, (p.y || 0) + (p.hgt || 6) / 2, p.z); w.add(mesh); inZone(w, p, mesh);
    if (p.solid !== false) w.wallAbs(p.x, p.z, p.w, p.d, (p.y || 0) - 0.1, (p.y || 0) + (p.hgt || 6));
  },
  block(w, p) { // invisible collider
    w.wallAbs(p.x, p.z, p.w, p.d, p.y0 ?? -10, p.y1 ?? 50);
  },
  ramp(w, p) {
    const r = { minX: p.x - p.w / 2, maxX: p.x + p.w / 2, minZ: p.z - p.d / 2, maxZ: p.z + p.d / 2, h0: p.h0, h1: p.h1, axis: p.axis || 'z' };
    w.ramps.push(r);
    const len = p.axis === 'x' ? p.w : p.d, rise = p.h1 - p.h0;
    const steps = Math.max(2, Math.round(Math.abs(rise) / 0.22));
    const m = matFor(p.mat || 'concrete', 1, 1);
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps, h = p.h0 + rise * ((i + 1) / steps);
      const sw = p.axis === 'x' ? len / steps : p.w, sd = p.axis === 'x' ? p.d : len / steps;
      const s = shadowy(new THREE.Mesh(new THREE.BoxGeometry(sw, Math.max(0.1, h - Math.min(p.h0, p.h1) + 0.1), sd), m), false, true);
      const along = -len / 2 + len * (t0 + 0.5 / steps);
      s.position.set(p.x + (p.axis === 'x' ? along : 0), (h + Math.min(p.h0, p.h1) - 0.1) / 2, p.z + (p.axis === 'x' ? 0 : along));
      w.add(s); inZone(w, p, s);
    }
  },
  column(w, p) {
    const h = p.h || 9, r = p.r || 0.55;
    const g = new THREE.Group();
    const shaft = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, h, 16), matFor('deco', 2, 2))); shaft.position.y = h / 2; g.add(shaft);
    const base = shadowy(new THREE.Mesh(new THREE.BoxGeometry(r * 2.6, 0.6, r * 2.6), matFor('concrete', 1, 1))); base.position.y = 0.3; g.add(base);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.6, r * 0.95, 0.8, 8), brassM()); cap.position.y = h - 0.3; g.add(cap);
    for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95, 0.05, 6, 20), brassM()); ring.rotation.x = Math.PI / 2; ring.position.y = 2.2 + i * 0.25; g.add(ring); }
    if (p.conduit !== false) { const cd = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.7, 0.08), glowMat(0x6ff3ff, 1.8)); cd.position.set(0, h * 0.45, r * 0.92); g.add(cd); }
    g.position.set(p.x, p.y || 0, p.z); w.add(g); inZone(w, p, g);
    w.circle(p.x, p.z, r * 1.15, (p.y || 0) - 1, (p.y || 0) + h);
  },
  arch(w, p) { // stepped Art Deco arch, decorative
    const g = new THREE.Group(); const W = p.w || 10, H = p.h || 12;
    const m = matFor('deco', 2, 3);
    for (let i = 0; i < 3; i++) {
      const inset = i * 0.6;
      const l = shadowy(new THREE.Mesh(new THREE.BoxGeometry(1.2, H - inset * 2, 1.0 - i * 0.2), m)); l.position.set(-W / 2 - 0.6 + inset, (H - inset * 2) / 2, i * 0.3); g.add(l);
      const r = l.clone(); r.position.x = W / 2 + 0.6 - inset; g.add(r);
      const top = shadowy(new THREE.Mesh(new THREE.BoxGeometry(W + 2.4 - inset * 2, 1.0, 1.0 - i * 0.2), m)); top.position.set(0, H - inset * 2 - 0.5, i * 0.3); g.add(top);
    }
    const sun = new THREE.Group();
    for (let i = 0; i < 11; i++) { const ray = new THREE.Mesh(new THREE.BoxGeometry(0.12, W * 0.32, 0.1), brassM()); const a = -Math.PI / 2 + i * Math.PI / 10; ray.position.set(Math.cos(a + Math.PI / 2) * W * 0.16, Math.sin(a + Math.PI / 2) * W * 0.16, 0); ray.rotation.z = a; sun.add(ray); }
    sun.position.set(0, H - 2.2, 0.5); g.add(sun);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    if (p.solid !== false) {
      const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0);
      for (const sx of [-1, 1]) { const lx = sx * (W / 2 + 0.6); w.circle(p.x + lx * c, p.z - lx * s, 0.7); }
    }
  },
  lamp(w, p) { // sodium street lamp with a real light
    const g = new THREE.Group(); const h = p.h || 4.2;
    const post = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, h, 8), ironM())); post.position.y = h / 2; g.add(post);
    const arm = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 6, 12, Math.PI / 1.5), ironM()); arm.position.set(0.35, h, 0); g.add(arm);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.3, 10, 1, true), ironM()); shade.position.set(0.72, h - 0.12, 0); g.add(shade);
    const col = p.color === 'cyan' ? 0x6ff3ff : 0xffa64a;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), glowMat(col, p.off ? 0.2 : 2)); bulb.position.set(0.72, h - 0.25, 0); g.add(bulb);
    { const wp0 = new THREE.Vector3(0.72, h - 0.3, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.rot || 0); const cone = lampVolume(w, p.x + wp0.x, (p.y || 0) + wp0.y, p.z + wp0.z, col, { h: h - 0.3, r: 1.5 + h * 0.18, strength: p.color === 'cyan' ? 0.16 : 0.2 }); if (cone) { g.userData.cone = cone; cone.visible = !p.off; } }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    w.circle(p.x, p.z, 0.25, (p.y || 0) - 1, (p.y || 0) + h);
    if (!E.lowfx || p.important) {
      const L = new THREE.PointLight(col, p.off ? 0 : (p.i ?? 18), p.dist ?? 14, 1.6);
      const wp = new THREE.Vector3(0.72, h - 0.4, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.rot || 0);
      L.position.set(p.x + wp.x, (p.y || 0) + wp.y, p.z + wp.z); w.add(L); w.lights.push(L);
      g.userData.light = L; g.userData.bulb = bulb; g.userData.baseI = p.i ?? 18;
      if (p.flicker) w.updaters.push((dt, t) => { if (L.intensity > 0) L.intensity = g.userData.baseI * (0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.1)); });
    }
    if (p.id) w.objects.set(p.id, { id: p.id, type: 'lamp', x: p.x, z: p.z, group: g, state: p.off ? 'aged' : 'now', label: p.label || 'Lamp' });
  },
  light(w, p) { const L = new THREE.PointLight(p.color ?? 0xffa64a, p.i ?? 10, p.dist ?? 12, 1.6); L.position.set(p.x, p.y ?? 4, p.z); w.add(L); w.lights.push(L); },
  spot(w, p) { const L = new THREE.SpotLight(p.color ?? 0xbfe8ff, p.i ?? 60, p.dist ?? 30, p.angle ?? 0.5, 0.6, 1.4); L.position.set(p.x, p.y ?? 14, p.z); L.target.position.set(p.tx ?? p.x, 0, p.tz ?? p.z); L.castShadow = false; w.add(L); w.add(L.target); },
  conduit(w, p) { // glowing cyan star-conduit pipe
    const a = new THREE.Vector3(p.x1, p.y ?? 0.3, p.z1), b = new THREE.Vector3(p.x2, p.y2 ?? p.y ?? 0.3, p.z2);
    const len = a.distanceTo(b); const mid = a.clone().add(b).multiplyScalar(0.5);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, len, 10), new THREE.MeshStandardMaterial({ color: 0x3a4a48, roughness: 0.4, metalness: 0.7 }));
    pipe.position.copy(mid); pipe.lookAt(b); pipe.rotateX(Math.PI / 2); w.add(pipe);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, len * 0.98, 8), glowMat(0x6ff3ff, 2.0));
    glow.position.copy(mid); glow.lookAt(b); glow.rotateX(Math.PI / 2); glow.scale.set(1.25, 1, 1.25); w.add(glow);
    const mat = glow.material; w.updaters.push((dt, t) => { mat.color.setRGB(0.43 * (1.6 + Math.sin(t * 2 + p.x1) * 0.4), 0.95 * (1.6 + Math.sin(t * 2 + p.x1) * 0.4), 1.6 + Math.sin(t * 2 + p.x1) * 0.4); });
    inZone(w, p, pipe); inZone(w, p, glow);
  },
  crate(w, p) {
    const s = p.s || 1.2;
    const m = new THREE.MeshStandardMaterial({ map: matFor('planks', 1, 1).map, roughness: 0.85 });
    const c = shadowy(new THREE.Mesh(new THREE.BoxGeometry(s, s, s), m)); c.position.set(p.x, (p.y || 0) + s / 2, p.z); c.rotation.y = p.rot || 0;
    const band = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 0.12, s * 1.02), ironM()); c.add(band);
    w.add(c); inZone(w, p, c);
    const col = { minX: p.x - s / 2, maxX: p.x + s / 2, minZ: p.z - s / 2, maxZ: p.z + s / 2, y0: (p.y || 0) - 0.1, y1: (p.y || 0) + s };
    w.walls.push(col);
    if (p.id) w.objects.set(p.id, { id: p.id, type: 'crate', x: p.x, z: p.z, mesh: c, col, state: 'now', cover: true, label: p.label || 'Crate' });
  },
  rails(w, p) {
    const a = new THREE.Vector3(p.x1, p.y ?? 0, p.z1), b = new THREE.Vector3(p.x2, p.y ?? 0, p.z2);
    const len = a.distanceTo(b), dir = b.clone().sub(a).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x);
    const railM = new THREE.MeshStandardMaterial({ color: 0x8a8580, roughness: 0.3, metalness: 0.9 });
    for (const s of [-0.72, 0.72]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, len), railM);
      r.position.copy(a.clone().add(b).multiplyScalar(0.5)).addScaledVector(side, s); r.position.y += 0.07; r.lookAt(r.position.clone().add(dir)); r.receiveShadow = true; w.add(r);
    }
    const sleeperM = new THREE.MeshStandardMaterial({ color: 0x2a201a, roughness: 0.9 });
    const n = Math.floor(len / 0.8); const geo = new THREE.BoxGeometry(2.2, 0.1, 0.25);
    const inst = new THREE.InstancedMesh(geo, sleeperM, n); const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    for (let i = 0; i < n; i++) { const pt = a.clone().addScaledVector(dir, (i + 0.5) * 0.8); pt.y += 0.03; m4.compose(pt, q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(i, m4); }
    inst.receiveShadow = true; w.add(inst);
  },
  train(w, p) { // a line of carriages along x
    const cars = p.cars || 3, L = 14, gap = 1.0;
    const bodyM = new THREE.MeshStandardMaterial({ color: p.color ?? 0x3a2a1e, roughness: 0.5, metalness: 0.4 });
    const winM = glowMat(0xffc87a, p.dark ? 0.15 : 1.0);
    const g = new THREE.Group();
    for (let i = 0; i < cars; i++) {
      const cx = i * (L + gap);
      const body = shadowy(new THREE.Mesh(new THREE.BoxGeometry(L, 3.2, 3.0), bodyM)); body.position.set(cx, 2.4, 0); g.add(body);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, L, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x222, roughness: 0.7 })); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.set(cx, 4.0, 0); roof.scale.set(1, 0.35, 1); g.add(roof);
      for (let k = 0; k < 6; k++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), winM); wn.position.set(cx - L / 2 + 1.6 + k * 2.1, 2.9, 1.51); g.add(wn); const wn2 = wn.clone(); wn2.position.z = -1.51; wn2.rotation.y = Math.PI; g.add(wn2); }
      for (const wx of [-L / 2 + 2, L / 2 - 2]) { const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 2.4), ironM()); bogie.position.set(cx + wx, 0.55, 0); g.add(bogie); }
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(L, 0.12, 3.05), brassM()); stripe.position.set(cx, 1.6, 0); g.add(stripe);
    }
    if (p.engine) {
      const ex = -L / 2 - 6;
      const boiler = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 8, 18), new THREE.MeshStandardMaterial({ color: 0x1e1e20, roughness: 0.4, metalness: 0.7 }))); boiler.rotation.z = Math.PI / 2; boiler.position.set(ex, 2.4, 0); g.add(boiler);
      const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), glowMat(0xffe0a0, 3)); lamp.position.set(ex - 4.05, 2.6, 0); lamp.rotation.y = -Math.PI / 2; g.add(lamp);
      const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.6, 10), ironM()); chim.position.set(ex - 2.5, 4.2, 0); g.add(chim);
      const cab = shadowy(new THREE.Mesh(new THREE.BoxGeometry(3, 3.6, 3), bodyM)); cab.position.set(ex + 5, 2.6, 0); g.add(cab);
    }
    g.position.set(p.x, p.y ?? 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
    if (p.solid !== false) { const total = cars * (L + gap) - gap; w.wallAbs(p.x + total / 2 - L / 2, p.z, total + (p.engine ? 14 : 0), 3.2, (p.y ?? 0) - 1, (p.y ?? 0) + 5); }
    w.train = g;
  },
  board(w, p) { // departures board with split-flap lines
    const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const frame = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w || 12, (p.w || 12) * 0.375 + 0.6, 0.5), brassM())); frame.position.set(p.x, p.y ?? 8, p.z); frame.rotation.y = p.rot || 0; w.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry((p.w || 12) * 0.96, (p.w || 12) * 0.36), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = 0.26; frame.add(face);
    const lines = p.lines || [['11:52', 'FROM THE LIVING', 'PLAT 4', 'DELAYED'], ['00:00', 'PLATFORM OMEGA', 'Ω', 'SUSPENDED'], ['--:--', 'SALTMARCH', '—', 'NOT IN SERVICE']];
    let shown = lines.map(l => l.map(s => s.replace(/./g, ' ')));
    const draw = () => {
      g.fillStyle = '#0c0d0e'; g.fillRect(0, 0, 1024, 384);
      g.font = "bold 40px 'Barlow Condensed', monospace"; g.textBaseline = 'middle';
      g.fillStyle = '#c9a35a'; g.fillText('DEPARTURES  ·  DENEB TERMINAL', 24, 34);
      shown.forEach((l, i) => { const y = 100 + i * 82; const xs = [24, 170, 680, 800];
        l.forEach((s, k) => { for (let ch = 0; ch < s.length; ch++) { g.fillStyle = '#1b1d1f'; g.fillRect(xs[k] + ch * 25, y - 28, 23, 56); g.fillStyle = k === 3 ? (s.includes('DELAY') || s.includes('SUSP') ? '#ff8a5a' : '#8df59a') : '#f1e6c8'; g.fillText(s[ch], xs[k] + ch * 25 + 3, y + 2); } });
      });
      tex.needsUpdate = true;
    };
    draw();
    const bd = { lines, set(newLines) { this.lines = newLines; }, };
    let acc = 0;
    w.updaters.push((dt) => { acc += dt; if (acc < 0.05) return; acc = 0; let changed = false;
      shown = shown.map((l, i) => l.map((s, k) => { const target = (bd.lines[i]?.[k] || '').padEnd(s.length > 0 ? Math.max(s.length, (bd.lines[i]?.[k] || '').length) : 0); let out = ''; for (let ch = 0; ch < target.length; ch++) { const cur = s[ch] || ' ', tc = target[ch]; if (cur !== tc && Math.random() < 0.5) { out += String.fromCharCode(65 + Math.floor(Math.random() * 26)); changed = true; } else out += (Math.random() < 0.65 ? tc : cur); if (out[ch] !== tc) changed = true; } return out; }));
      if (changed) draw(); });
    w.boards.push(bd);
  },
  bench(w, p) {
    const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.7 });
    const seat = shadowy(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.6), wood)); seat.position.y = 0.5; g.add(seat);
    const back = shadowy(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 0.1), wood)); back.position.set(0, 0.85, -0.3); g.add(back);
    for (const sx of [-1.1, 1.1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.6), ironM()); leg.position.set(sx, 0.25, 0); g.add(leg); }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    w.circle(p.x, p.z, 0.6); w.circle(p.x + Math.cos(p.rot || 0) * 0.9, p.z - Math.sin(p.rot || 0) * 0.9, 0.5); w.circle(p.x - Math.cos(p.rot || 0) * 0.9, p.z + Math.sin(p.rot || 0) * 0.9, 0.5);
    if (p.save) { const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), glowMat(0x6ff3ff, 2.5)); lampG.position.set(1.4, 1.2, 0); g.add(lampG); const L = new THREE.PointLight(0x6ff3ff, 6, 6); L.position.set(p.x, 1.5, p.z); w.add(L); }
  },
  clock(w, p) {
    const g = new THREE.Group(); const R = p.r || 2.4;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.18, 8, 40), brassM()); g.add(rim);
    const face = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: 0xefe2c0, toneMapped: true })); g.add(face);
    for (let i = 0; i < 12; i++) { const tk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.02), new THREE.MeshBasicMaterial({ color: 0x222222 })); const a = i / 12 * Math.PI * 2; tk.position.set(Math.sin(a) * R * 0.85, Math.cos(a) * R * 0.85, 0.02); tk.rotation.z = -a; g.add(tk); }
    const hh = new THREE.Mesh(new THREE.BoxGeometry(0.12, R * 0.5, 0.03), new THREE.MeshBasicMaterial({ color: 0x111111 })); hh.geometry.translate(0, R * 0.25, 0); hh.position.z = 0.04; g.add(hh);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(0.08, R * 0.8, 0.03), new THREE.MeshBasicMaterial({ color: 0x111111 })); mh.geometry.translate(0, R * 0.4, 0); mh.position.z = 0.05; g.add(mh);
    g.position.set(p.x, p.y ?? 10, p.z); g.rotation.y = p.rot || 0; w.add(g);
    w.updaters.push((dt, t) => { const m = p.stopped ? 0 : t * 0.02; mh.rotation.z = -m * Math.PI * 2 - 1.2; hh.rotation.z = -m / 12 * Math.PI * 2 - 2.9 + (w.ctx?.clockSkip?.() || 0); });
  },
  roof(w, p) { // glass roof with iron ribs (decorative, high)
    const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), new THREE.MeshStandardMaterial({ color: 0x5a7a88, transparent: true, opacity: p.broken ? 0.06 : 0.16, roughness: 0.1, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false }));
    glass.rotation.x = -Math.PI / 2; g.add(glass);
    for (let x = -p.w / 2; x <= p.w / 2; x += 5) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.5, p.d), ironM()); rib.position.x = x; g.add(rib); }
    for (let z = -p.d / 2; z <= p.d / 2; z += 6) { const rib = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.3, 0.2), ironM()); rib.position.z = z; g.add(rib); }
    g.position.set(p.x, p.h || 16, p.z); w.add(g);
  },
  railing(w, p) {
    const a = new THREE.Vector3(p.x1, p.y || 0, p.z1), b = new THREE.Vector3(p.x2, p.y || 0, p.z2), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
    const g = new THREE.Group(); const m = ironM();
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), m); top.position.y = 1.05; g.add(top);
    const mid2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, len), m); mid2.position.y = 0.55; g.add(mid2);
    const n = Math.max(2, Math.floor(len / 1.2)); for (let i = 0; i <= n; i++) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), m); post.position.set(0, 0.52, -len / 2 + i * len / n); g.add(post); }
    g.position.copy(mid); g.lookAt(b.x, mid.y, b.z); w.add(g); inZone(w, p, g);
    if (p.solid !== false) { const minX = Math.min(a.x, b.x), maxX = Math.max(a.x, b.x), minZ = Math.min(a.z, b.z), maxZ = Math.max(a.z, b.z); w.walls.push({ minX: minX - 0.12, maxX: maxX + 0.12, minZ: minZ - 0.12, maxZ: maxZ + 0.12, y0: (p.y || 0) - 0.3, y1: (p.y || 0) + 1.1 }); }
  },
  desk(w, p) {
    const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.6 });
    const top = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w || 2.4, 0.1, p.d || 1.1), wood)); top.position.y = 0.95; g.add(top);
    const body = shadowy(new THREE.Mesh(new THREE.BoxGeometry((p.w || 2.4) * 0.95, 0.9, (p.d || 1.1) * 0.9), wood)); body.position.y = 0.45; g.add(body);
    if (p.lamp !== false) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0x1e5a3a })); l.position.set((p.w || 2.4) * 0.3, 1.3, 0); g.add(l); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), glowMat(0xffe0a0, 2)); b.position.set((p.w || 2.4) * 0.3, 1.2, 0); g.add(b); }
    for (let i = 0; i < 3; i++) { const pp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02 + i * 0.03, 0.4), new THREE.MeshStandardMaterial({ color: 0xd8ccb0 })); pp.position.set(-0.5 + i * 0.35, 1.01 + i * 0.015, 0.1); pp.rotation.y = i * 0.3; g.add(pp); }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    w.wallAbs(p.x, p.z, (Math.abs(Math.sin(p.rot || 0)) > 0.5 ? (p.d || 1.1) : (p.w || 2.4)), (Math.abs(Math.sin(p.rot || 0)) > 0.5 ? (p.w || 2.4) : (p.d || 1.1)), (p.y || 0) - 0.2, (p.y || 0) + 1.0);
  },
  shelf(w, p) { // tall shelving of ledgers/luggage
    const g = new THREE.Group(); const L = p.w || 6, H = p.hgt || 4;
    const frame = ironM();
    for (const sx of [-L / 2, L / 2]) { const up = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.12, H, 0.9), frame)); up.position.set(sx, H / 2, 0); g.add(up); }
    const colors = p.luggage ? [0x5a3a22, 0x3a2a1a, 0x6a4a2a, 0x2a3a3a, 0x7a2a1a] : [0x5a1e1a, 0x2a3a5a, 0x3a4a2a, 0x6a5a3a, 0x2a2a2a];
    for (let s = 0; s < Math.floor(H / 1.1); s++) {
      const y = 0.15 + s * 1.1; const pl = new THREE.Mesh(new THREE.BoxGeometry(L, 0.06, 0.9), frame); pl.position.y = y; g.add(pl);
      let x = -L / 2 + 0.2; while (x < L / 2 - 0.4) { const bw = p.luggage ? 0.6 + Math.random() * 0.5 : 0.12 + Math.random() * 0.1; const bh = p.luggage ? 0.4 + Math.random() * 0.4 : 0.6 + Math.random() * 0.35; const bk = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, p.luggage ? 0.7 : 0.6), toon(colors[Math.floor(Math.random() * colors.length)])); bk.position.set(x + bw / 2, y + bh / 2 + 0.03, 0); g.add(bk); x += bw + 0.03; }
    }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    const rotd = Math.abs(Math.sin(p.rot || 0)) > 0.5;
    w.wallAbs(p.x, p.z, rotd ? 1 : L, rotd ? L : 1, (p.y || 0) - 0.2, (p.y || 0) + H);
  },
  luggage(w, p) { // a heap of cases
    const g = new THREE.Group(); const n = p.n || 6;
    for (let i = 0; i < n; i++) { const c = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.7 + Math.random() * 0.4, 0.4 + Math.random() * 0.3, 0.5), toon([0x5a3a22, 0x3a2a1a, 0x6a4a2a, 0x7a2a1a][i % 4]))); c.position.set((Math.random() - .5) * 1.6, 0.25 + Math.floor(i / 3) * 0.45, (Math.random() - .5) * 1.2); c.rotation.y = Math.random() * 3; g.add(c); }
    g.position.set(p.x, p.y || 0, p.z); w.add(g); inZone(w, p, g); w.circle(p.x, p.z, 1.0);
  },
  conveyor(w, p) {
    const g = new THREE.Group();
    const belt = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.2, p.d), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 }))); belt.position.y = 0.8; g.add(belt);
    const sideM = ironM(); for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.BoxGeometry(p.axis === 'x' ? p.w : 0.15, 0.4, p.axis === 'x' ? 0.15 : p.d), sideM); sd.position.set(p.axis === 'x' ? 0 : s * p.w / 2, 0.8, p.axis === 'x' ? s * p.d / 2 : 0); g.add(sd); }
    const bags = []; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), toon([0x5a3a22, 0x6a4a2a, 0x2a3a3a][i % 3])); b.position.y = 1.08; g.add(b); bags.push(b); }
    g.position.set(p.x, p.y || 0, p.z); w.add(g); inZone(w, p, g);
    w.wallAbs(p.x, p.z, p.w, p.d, (p.y || 0) - 0.1, (p.y || 0) + 1.0);
    const L = p.axis === 'x' ? p.w : p.d;
    w.updaters.push((dt, t) => bags.forEach((b, i) => { const u = ((t * 0.6 + i / 5) % 1) * L - L / 2; if (p.axis === 'x') b.position.x = u; else b.position.z = u; }));
  },
  crane(w, p) { // gantry crane with a hanging load over a drop point; Chronometer can age the chain
    const g = new THREE.Group(); const H = p.hgt || 9;
    const beamM = new THREE.MeshStandardMaterial({ color: 0x8a5a22, roughness: 0.6, metalness: 0.5 });
    for (const sx of [-1, 1]) { const leg = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.5, H, 0.5), beamM)); leg.position.set(sx * 5, H / 2, 0); g.add(leg); }
    const top = shadowy(new THREE.Mesh(new THREE.BoxGeometry(11, 0.6, 0.7), beamM)); top.position.y = H; g.add(top);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, H - 3.2, 6), ironM()); chain.position.set(p.ox || 0, H - (H - 3.2) / 2, 0); g.add(chain);
    const load = shadowy(new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.6, 2.0), new THREE.MeshStandardMaterial({ color: 0x3a3a3e, roughness: 0.5, metalness: 0.6 }))); load.position.set(p.ox || 0, 2.4, 0); g.add(load);
    const mark = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.6 })); mark.rotation.x = -Math.PI / 2; mark.position.set(p.ox || 0, 0.03, 0); g.add(mark);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
    for (const sx of [-1, 1]) w.circle(p.x + sx * 5 * Math.cos(p.rot || 0), p.z - sx * 5 * Math.sin(p.rot || 0), 0.4);
    const dropX = p.x + (p.ox || 0) * Math.cos(p.rot || 0), dropZ = p.z - (p.ox || 0) * Math.sin(p.rot || 0);
    w.objects.set(p.id || 'crane', { id: p.id || 'crane', type: 'crane', x: dropX, z: dropZ, chain, load, mark, state: 'now', label: 'Crane chain', dropY: (p.y || 0) + 0.8 });
  },
  pipe(w, p) { // arena pipe: rewind seals it, fast-forward bursts it into a spill of oil or sludge
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.5, metalness: 0.6 });
    const run = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, p.len || 5, 12), m)); run.rotation.z = Math.PI / 2; run.position.y = 0.45; g.add(run);
    const valve = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 6, 14), new THREE.MeshStandardMaterial({ color: 0x7a1a10 })); valve.position.set(0, 0.95, 0); valve.rotation.x = Math.PI / 2; g.add(valve);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5), ironM()); stem.position.y = 0.72; g.add(stem);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    const spillCol = p.fluid === 'oil' ? 0x1a1408 : p.fluid === 'water' ? 0x2a4a5a : 0x2a4a3a;
    const spill = new THREE.Mesh(new THREE.CircleGeometry(p.spill || 3, 28), new THREE.MeshStandardMaterial({ color: spillCol, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.85 }));
    spill.rotation.x = -Math.PI / 2; spill.position.set(p.x + (p.sx || 0), (p.y || 0) + 0.025, p.z + (p.sz || 1.8)); spill.visible = false; w.add(spill);
    w.wallAbs(p.x, p.z, Math.abs(Math.cos(p.rot || 0)) > 0.5 ? (p.len || 5) : 0.6, Math.abs(Math.cos(p.rot || 0)) > 0.5 ? 0.6 : (p.len || 5), (p.y || 0) - 0.1, (p.y || 0) + 0.8);
    w.objects.set(p.id, { id: p.id, type: 'pipe', fluid: p.fluid || 'oil', x: p.x, z: p.z, spill, spillR: p.spill || 3, sx: p.x + (p.sx || 0), sz: p.z + (p.sz || 1.8), state: 'now', label: (p.fluid === 'water' ? 'Water main' : p.fluid === 'sludge' ? 'Sludge line' : 'Oil pipe') });
  },
  turntable(w, p) {
    const R = p.r || 14;
    const disc = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.6, 64), matFor('grate', R / 2, R / 2)), false, true); disc.position.set(p.x, (p.h || 0) - 0.3, p.z); w.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.25, 8, 64), brassM()); rim.rotation.x = Math.PI / 2; rim.position.set(p.x, (p.h || 0) + 0.02, p.z); w.add(rim);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(R * 0.35, 0.12, 6, 40), glowMat(0x6ff3ff, 1.6)); inner.rotation.x = Math.PI / 2; inner.position.set(p.x, (p.h || 0) + 0.04, p.z); w.add(inner);
    w.floor(p.x, p.z, R * 2, R * 2, p.h || 0);
    w.updaters.push((dt, t) => { disc.rotation.y = t * 0.03; });
  },
  boiler(w, p) {
    const g = new THREE.Group();
    const b = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(p.r || 1.6, p.r || 1.6, p.len || 5, 18), rustM())); b.rotation.z = Math.PI / 2; b.position.y = (p.r || 1.6); g.add(b);
    const door = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), glowMat(0xff6a20, 2)); door.position.set((p.len || 5) / 2 + 0.01, p.r || 1.6, 0); door.rotation.y = Math.PI / 2; g.add(door);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    const L = new THREE.PointLight(0xff6a20, 8, 8); L.position.set(p.x, (p.y || 0) + 1.5, p.z); w.add(L);
    const rotd = Math.abs(Math.sin(p.rot || 0)) > 0.5; w.wallAbs(p.x, p.z, rotd ? (p.r || 1.6) * 2 : (p.len || 5), rotd ? (p.len || 5) : (p.r || 1.6) * 2, (p.y || 0) - 0.1, (p.y || 0) + 3.4);
  },
  gear(w, p) {
    const g = new THREE.Mesh(new THREE.TorusGeometry(p.r || 2, (p.r || 2) * 0.18, 6, 18), brassM()); g.position.set(p.x, p.y ?? (p.r || 2), p.z); g.rotation.y = p.rot || 0; w.add(g);
    for (let i = 0; i < 12; i++) { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 0.35), brassM()); const a = i / 12 * Math.PI * 2; tooth.position.set(Math.cos(a) * (p.r || 2) * 1.2, Math.sin(a) * (p.r || 2) * 1.2, 0); tooth.rotation.z = a; g.add(tooth); }
    w.updaters.push((dt, t) => g.rotation.z = t * (p.spin ?? 0.2));
  },
  scaffold(w, p) {
    const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x6a5a4a, roughness: 0.8, metalness: 0.3 });
    const W = p.w || 4, H = p.hgt || 6;
    for (const sx of [-W / 2, W / 2]) for (const sz of [-0.8, 0.8]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, H, 6), m); pole.position.set(sx, H / 2, sz); g.add(pole); }
    for (let y = 1.5; y < H; y += 1.5) { const plank = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, 1.7), new THREE.MeshStandardMaterial({ map: matFor('planks', 1, 1).map })); plank.position.y = y; g.add(plank); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(W, 1.5), 4), m); br.position.set(0, y - 0.75, 0.8); br.rotation.z = Math.atan2(1.5, W); g.add(br); }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); inZone(w, p, g);
    if (p.solid !== false) w.wallAbs(p.x, p.z, W, 1.8, -1, H);
  },
  brazier(w, p) {
    const g = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.5, 10), ironM()); bowl.position.y = 0.9; g.add(bowl);
    for (let i = 0; i < 3; i++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9), ironM()); lg.position.set(Math.cos(i * 2.1) * 0.3, 0.45, Math.sin(i * 2.1) * 0.3); g.add(lg); }
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 8), glowMat(0xff7a2a, 3)); fire.position.y = 1.35; g.add(fire);
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.circle(p.x, p.z, 0.5);
    const L = new THREE.PointLight(0xff7a2a, 12, 10); L.position.set(p.x, (p.y || 0) + 1.8, p.z); w.add(L);
    w.updaters.push((dt, t) => { fire.scale.set(1 + Math.sin(t * 13) * 0.1, 1 + Math.sin(t * 17) * 0.2, 1); L.intensity = 10 + Math.sin(t * 19) * 2.5; });
  },
  sign(w, p) {
    const s = textSprite(p.text, p.color || '#f1dcaa', 64, p.bg || 'rgba(20,16,10,.85)');
    s.position.set(p.x, p.y ?? 4, p.z); s.scale.multiplyScalar(p.s || 1); w.add(s); inZone(w, p, s);
  },
  mural(w, p) { // constellation painted on a ceiling/wall: the Plough for the safe puzzle
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#16222e'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#c9a35a'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 492);
    const st = p.stars || [[90, 300], [170, 280], [240, 300], [300, 330], [330, 410], [430, 400], [440, 320]];
    g.strokeStyle = '#c9a35a99'; g.lineWidth = 3; g.beginPath(); st.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineTo(st[3][0], st[3][1]); g.stroke();
    st.forEach(([x, y], i) => { g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#c9a35a'; g.font = "bold 28px 'Barlow Condensed'"; g.fillText(String(i + 1), x + 12, y - 10); });
    g.fillStyle = '#c9a35a'; g.font = "40px 'Limelight', serif"; g.fillText(p.title || 'THE PLOUGH POINTS HOME', 40, 80);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.s || 10, p.s || 10), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    m.position.set(p.x, p.y ?? 14, p.z); m.rotation.set(p.rx ?? -Math.PI / 2, 0, 0); if (p.ry) m.rotation.y = p.ry; w.add(m);
  },
  pedestal(w, p) { // anchor beacon slot
    const g = new THREE.Group();
    const base = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.0, 10), brassM())); base.position.y = 0.5; g.add(base);
    const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 6, 16), brassM()); cradle.rotation.x = Math.PI / 2; cradle.position.y = 1.05; g.add(cradle);
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), glowMat(0x6ff3ff, 2.6)); beacon.position.y = 1.35; beacon.visible = false; g.add(beacon);
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.circle(p.x, p.z, 0.5);
    w.anchorsVis.push({ id: p.id, beacon, zone: p.zone });
    w.updaters.push((dt, t) => { beacon.rotation.y = t; beacon.position.y = 1.35 + Math.sin(t * 2) * 0.05; });
  },
  model(w, p) { // static character prop, e.g. a body
    const rig = buildModel(p.model); rig.root.position.set(p.x, p.y || 0, p.z); rig.root.rotation.y = p.rot || 0;
    if (p.pose === 'down') { rig.root.rotation.z = Math.PI / 2; rig.root.position.y = (p.y || 0) + 0.3; }
    w.add(rig.root);
  },
  stone(w, p) { const m = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w, p.hgt, p.d), matFor(p.mat || 'concrete', 1, 1))); m.position.set(p.x, (p.y || 0) + p.hgt / 2, p.z); w.add(m); inZone(w, p, m); },
  snowdrift(w, p) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), matFor('snow', 1, 1)); m.scale.set(p.w || 3, p.hgt || 0.6, p.d || 2); m.position.set(p.x, p.y || 0, p.z); m.receiveShadow = true; w.add(m); },
  safe(w, p) {
    const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x2a3a34, roughness: 0.4, metalness: 0.8 });
    const b = shadowy(new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.0), m)); b.position.y = 0.7; g.add(b);
    for (let i = 0; i < 2; i++) { const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), brassM()); dial.rotation.x = Math.PI / 2; dial.position.set(-0.22 + i * 0.44, 0.85, 0.52); g.add(dial); }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); w.circle(p.x, p.z, 0.7);
  },
  lift(w, p) {
    const g = new THREE.Group(); const H = p.hgt || 6;
    const cage = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x8a6a2e, wireframe: true }));
    cage.position.y = 1.3; g.add(cage); g.userData.cage = cage;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.8, H + 3, 0.2), ironM()); shaft.position.set(0, (H + 3) / 2, -1.3); g.add(shaft);
    const cw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 0.4), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: .7 })); cw.position.set(1.0, p.counterweight === 'down' ? 0.7 : H + 1.5, -1.0); g.add(cw); g.userData.cw = cw;
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.lift = { g, cage, H, x: p.x, z: p.z };
  },
};
