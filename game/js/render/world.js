// Builds an area (district + epoch) from its data definition: geometry, lights, sky, weather,
// collision (walls, circles, walkable floors and ramps across three layers), Unverified sectors,
// fading rooms and the arena objects the Pocket Chronometer can rewind or age.
import * as THREE from 'three';
import { E, setMood } from './engine.js';
import { matFor } from './textures.js';
import { groundFog, dress } from './atmos.js';
import { floorGlow, lampGlows, drift } from './glow.js';
import { lightFigures } from './figure.js';
import { buildModel } from './models.js';
import { Kit, LightPool, facade, landmark, skyDome, skyline, tickScenery } from './scenery.js';

export class World {
  constructor(def, ctx) {
    this.def = def; this.ctx = ctx;
    this.group = new THREE.Group();
    this.walls = []; this.circles = []; this.floors = []; this.ramps = [];
    this.updaters = []; this.objects = new Map(); this.sectors = []; this.fadeZones = [];
    this.lights = []; this.boards = []; this.glows = []; this.halos = []; this.anchorsVis = []; this.smash = [];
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
        if (d2 >= rr * rr) continue; if (d2 < 1e-6) { x += rr; continue; } // dead centre is not a way through
        const d = Math.sqrt(d2); x += dx / d * (rr - d); z += dz / d * (rr - d);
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
    const d = this.def; this.kit = new Kit(this);
    // The haze an area's own colour implies, lifted to the slate-green dusk of the concept art.
    const fogC = new THREE.Color(d.fog?.color ?? 0x0b1418), hsl = fogC.getHSL({}); const bright = hsl.l > 0.45, open = d.stars !== false;
    const haze = bright ? fogC.clone() : new THREE.Color().setHSL(hsl.h, Math.min(0.42, hsl.s * 0.62), Math.max(hsl.l, open ? 0.185 : 0.125));
    const smoky = d.weather === 'ash' && fogC.r > fogC.b; // over a furnace the dusk is brown, not green
    if (!bright && !d.past) haze.lerp(new THREE.Color(d.night ? 0x222e40 : smoky ? 0x4c3a30 : open ? 0x3a4844 : 0x26302c), 0.45);
    E.scene.fog = new THREE.FogExp2(haze, (d.fog?.density ?? 0.022) * (open ? 0.9 : 0.75));
    E.scene.background = haze.clone(); this.haze = haze;
    if (open) skyDome(this, haze.clone().multiplyScalar(bright ? 1 : 1.15 * (d.night || 1)), bright ? haze.clone().multiplyScalar(0.8) : haze.clone().multiplyScalar(0.34 * (d.night || 1)), haze.clone().lerp(new THREE.Color(0xb4c4b4), d.night ? 0.12 : 0.35));
    const wet = d.wet ?? (d.weather === 'rain' || d.weather === 'uprain' ? 0.95 : d.weather === 'snow' || d.weather === 'ash' ? 0.3 : 0.5);
    setMood({ wet, rain: d.weather === 'rain' ? 1 : 0, mist: bright ? 0.12 : open ? 0.34 : 0.22, mistCol: haze.clone().multiplyScalar(1.25), mistY: d.spawns?.start?.y || 0, ink: bright ? 0.5 : 0.8 });
    // hemisphere + moon/key light
    const fill = (c, base) => new THREE.Color(c ?? base).lerp(new THREE.Color(base), E.lowfx && !bright ? 0.5 : 0); // and a plainer colour of it, or red skies leave Low in the dark
    const hemi = new THREE.HemisphereLight(fill(d.sky?.top, 0x92a09a), fill(d.sky?.bottom, 0x5c4a34), bright ? (d.ambient ?? 0.55) * 1.4 : ((open ? 0.6 : 1.05) + (d.ambient ?? 0.55) * 0.9) * (E.lowfx ? 2.7 : 1.25)); this.add(hemi); // Low has no reflections, so it gets more fill light
    const key = new THREE.DirectionalLight(d.keyColor ?? 0x9fc8ff, (d.key ?? 0.55) * 1.5);
    key.position.set(-18, 40, 14); key.castShadow = !E.lowfx;
    key.shadow.mapSize.set(E.quality === 'high' ? 2048 : 1024, E.quality === 'high' ? 2048 : 1024); const sc = key.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.far = 120; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
    this.add(key); this.add(key.target); this.key = key;
    if (d.stars !== false && !d.day) this.buildSky(d);
    if (d.weather === 'rain') this.buildRain(0x9ab8c8, 1100, 22);
    if (['ash', 'motes', 'snow', 'petals'].includes(d.weather)) drift(this, d.weather);
    if (d.weather === 'uprain') this.buildRain(0xb8c8d8, 1100, -9);
    for (const f of d.fade || []) this.addFade(f); // before the props, which sign up to them
    for (const p of d.props || []) { const fn = PROPS[p.t]; if (fn) fn(this, p); else console.warn('no prop', p.t); }
    for (const s of d.sectors || []) this.addSector(s);
    groundFog(this, d);
    try { this.scenery(d); dress(this, d, this.ctx); } catch (e) { console.warn('dressing', e); }
    this.kit.flush(); floorGlow(this, wet); lampGlows(this); this.pool = new LightPool(this);
  }
  // Facades on every wall worth looking at, kerbs round the floors, and the city beyond.
  scenery(d) {
    const id = this.ctx.id || ''; let seed = id.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 11) || 1; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; R(); R();
    const bright = /resort/.test(id), wood = /wood/.test(id), F = this.floors; if (!F.length) return;
    const open = (x, z, y) => { const g = this.groundAt(x, z, y + 3, 0.7); return g !== -Infinity && Math.abs(g - y) < 3; };
    if (!bright && !wood) for (const p of d.props || []) if (p.t === 'wall' && !p.fade && !p.sector && !p.plain && (p.hgt || 6) > 2.4) facade(this, p, R, { open, lit: d.epoch === 'winter' ? 0.2 : 0.6, windows: d.stars !== false || (p.hgt || 6) > 8, stone: p.mat !== 'planks' && p.mat !== 'rust' });
    if (d.stars === false || bright || d.skyline === false) return;
    const b = { x0: Math.min(...F.map(f => f.minX)), x1: Math.max(...F.map(f => f.maxX)), z0: Math.min(...F.map(f => f.minZ)), z1: Math.max(...F.map(f => f.maxZ)) };
    landmark(this, id, b);
    skyline(this, /observatory|wood|college|winter|meridian/.test(id) ? 'cliffs' : /kiln|retro|salt|^depot/.test(id) ? 'works' : /penumbra_market/.test(id) ? 'spires' : 'towers', this.haze.clone().multiplyScalar(1.15), R, b);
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
    const m = new THREE.PointsMaterial({ size: 1.4, vertexColors: true, sizeAttenuation: false, depthWrite: false, fog: false, toneMapped: false, transparent: true, opacity: d.weather === 'ash' ? 0.22 : d.weather === 'uprain' ? 0.5 : 0.95 }); // smoke and cloud hide most of them
    const stars = new THREE.Points(g, m); this.add(stars); this.stars = stars;
    if (d.hole !== null) { // a faint ring where a star used to be
      const ring = new THREE.Mesh(new THREE.RingGeometry(9, 9.6, 48), new THREE.MeshBasicMaterial({ color: 0x6ff3ff, transparent: true, opacity: 0.18, fog: false, side: THREE.DoubleSide }));
      ring.position.copy(hole.clone().multiplyScalar(170)); ring.lookAt(0, 0, 0); this.add(ring); this.holeRing = ring;
    }
    this.updaters.push((dt, t) => { stars.rotation.y = t * 0.002; if (this.holeRing) this.holeRing.material.opacity = (0.12 + Math.sin(t * 0.8) * 0.06) * (d.ring || 1); });
  }
  buildRain(color, count, speed) {
    const pos = new Float32Array(count * 6), vel = new Float32Array(count);
    for (let i = 0; i < count; i++) { const x = (Math.random() - .5) * 50, y = Math.random() * 30, z = (Math.random() - .5) * 50; const l = 0.5; pos.set([x, y, z, x + 0.05, y - l, z], i * 6); vel[i] = speed * (0.7 + Math.random() * 0.6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.LineBasicMaterial({ color, depthWrite: false, transparent: true, opacity: 0.2 });
    const rain = new THREE.LineSegments(g, m); rain.frustumCulled = false; this.add(rain);
    const covered = this.def.roofed || [];
    this.updaters.push((dt, t) => {
      const cp = E.camera.position; const a = g.attributes.position.array, mul = this.rainMul ?? 1; // Saltmarch can change its mind about which way is down
      for (let i = 0; i < count; i++) {
        const o = i * 6; let y = a[o + 1] - vel[i] * mul * dt, x = a[o], z = a[o + 2];
        if (y < -1 || y > cp.y + 28 || Math.abs(x - cp.x) > 25 || Math.abs(z - cp.z) > 25) { x = cp.x + (Math.random() - .5) * 50; z = cp.z + (Math.random() - .5) * 50; y = vel[i] * mul < 0 ? -0.5 + Math.random() * 4 : cp.y + 10 + Math.random() * 16; }
        let inside = false; for (const r of covered) if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) { inside = true; break; }
        const l = 0.55;
        a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = x + 0.05; a[o + 4] = inside ? y : y - l; a[o + 5] = z;
      }
      g.attributes.position.needsUpdate = true;
    });
  }
  // Fog of Redaction: an unrevealed sector is a block of static that hides geometry and blocks movement.
  addSector(s) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 } },
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float t,a; varying vec3 vP; float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.7)))*43758.5453);}
        void main(){ float s=vP.x+vP.z; float row=floor(vP.y*2.2); float k=h(vec3(row,floor(s*.22+h(vec3(row,1.,2.))*9.),floor(t*.6+h(vec3(row,3.,1.))))); float bar=step(.34,k)*step(.16,fract(vP.y*2.2))*step(.05,fract(s*.22+h(vec3(row,1.,2.))*9.));
        float n=h(floor(vec3(s*18.,vP.y*26.,floor(t*12.)))); float sweep=smoothstep(.96,1.,fract(vP.y*.16-t*.12)); vec3 c=mix(vec3(.055,.085,.09),vec3(.008,.012,.014),bar); c+=vec3(.25,.75,.8)*(step(.985,n)*.6+sweep*.22+(1.-bar)*n*.07); gl_FragColor=vec4(c,(.9+.06*bar)*a); }`,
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
  update(dt, t) { tickScenery(t); lightFigures(this, dt, E.cam.mode === 'follow' ? E.cam.target : E.cam.look, E.camera); for (const u of this.updaters) u(dt, t); if (this.pool) this.pool.update(dt, E.cam.mode === 'follow' ? E.cam.target : E.cam.look); }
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

export function textSprite(text, color = '#fff', size = 48, bg = null) { // with bg: an enamel plate in a riveted brass frame
  const c = document.createElement('canvas'); const g = c.getContext('2d'); const font = `600 ${size}px 'Barlow Condensed', sans-serif`, pad = bg ? size * 0.62 : 10;
  g.font = font; if ('letterSpacing' in g && bg) g.letterSpacing = '3px'; const w = Math.ceil(g.measureText(text).width + pad * 2);
  c.width = w; c.height = bg ? Math.round(size * 1.75) : size + 16; const h = c.height; g.font = font; if ('letterSpacing' in g && bg) g.letterSpacing = '3px';
  if (bg) {
    const br = g.createLinearGradient(0, 0, 0, h); br.addColorStop(0, '#d9b567'); br.addColorStop(0.5, '#7c5a26'); br.addColorStop(1, '#a88340'); g.fillStyle = br; g.beginPath(); g.roundRect(0, 0, w, h, size * 0.16); g.fill();
    const en = g.createLinearGradient(0, 0, 0, h); en.addColorStop(0, '#2c2a22'); en.addColorStop(1, '#17150f'); g.fillStyle = en; const k = size * 0.11; g.beginPath(); g.roundRect(k, k, w - 2 * k, h - 2 * k, size * 0.1); g.fill();
    g.strokeStyle = 'rgba(217,181,103,.65)'; g.lineWidth = 2; g.beginPath(); g.roundRect(k * 1.9, k * 1.9, w - 3.8 * k, h - 3.8 * k, size * 0.06); g.stroke();
    g.fillStyle = 'rgba(110,60,25,.28)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() < 0.5 ? k * 2 : h - k * 2, 6 + Math.random() * 26, 3 + Math.random() * 8, 0, 0, 7); g.fill(); }
    g.fillStyle = '#e8cb8a'; for (const x of [k * 3.1, w - k * 3.1]) { g.beginPath(); g.arc(x, h / 2, size * 0.05, 0, 7); g.fill(); }
  }
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, pad, h / 2 + size * 0.03);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: bg ? 0xd8d2c4 : 0xffffff, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(w / h, 1, 1); return s;
}

const PL = {}; const sceneMatPlain = k => PL[k] || (PL[k] = matFor(k, 1, 1));
function shadowy(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }
export function inZone(w, p, obj) { if (p.fade) { const z = w.fadeZones.find(f => f.id === p.fade); if (z) z.members.push(obj); } if (p.sector) { const s = w.sectors.find(x => x.id === p.sector); if (s) { s.hidden.push(obj); obj.visible = false; } } }

// ---------- prop builders ----------
export const PROPS = {
  floor(w, p) {
    const th = p.th ?? 1.0;
    const m = matFor(p.mat === 'deco' ? 'marble' : p.mat || 'concrete', p.w / (p.tile || 4), p.d / (p.tile || 4), p.color ? { color: p.color } : undefined);
    const mesh = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w, th, p.d), m), false, true);
    mesh.position.set(p.x, (p.h || 0) - th / 2, p.z); w.add(mesh); inZone(w, p, mesh);
    if (p.walk !== false) w.floor(p.x, p.z, p.w, p.d, p.h || 0);
    if (p.wet) mesh.material.roughness = 0.6;
  },
  wall(w, p) {
    const m = matFor(p.mat || 'deco', Math.max(1, Math.max(p.w, p.plain ? p.d : 0) / (p.tile || 6)), Math.max(1, (p.hgt || 6) / (p.tile || 6)), p.tint ? { color: p.tint } : undefined);
    const mesh = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w, p.hgt || 6, p.d), m));
    mesh.position.set(p.x, (p.y || 0) + (p.hgt || 6) / 2, p.z); w.add(mesh); inZone(w, p, mesh);
    if (p.fight) { const k = p.w > p.d ? 'z' : 'x'; w.updaters.push(() => { mesh.visible = !(E.cam.mode === 'arena' && (E.camera.position[k] - p[k]) * (E.cam.look[k] - p[k]) < 0); }); } // steps aside when it stands between the fight and the camera
    if (p.solid !== false) w.wallAbs(p.x, p.z, p.w, p.d, (p.y || 0) - 0.1, (p.y || 0) + (p.hgt || 6));
  },
  block(w, p) { // invisible collider
    w.wallAbs(p.x, p.z, p.w, p.d, p.y0 ?? -10, p.y1 ?? 50);
  },
  ramp(w, p) {
    const r = { minX: p.x - p.w / 2, maxX: p.x + p.w / 2, minZ: p.z - p.d / 2, maxZ: p.z + p.d / 2, h0: p.h0, h1: p.h1, axis: p.axis || 'z' };
    w.ramps.push(r);
    // solid underneath: you go up a stair, not into the side of it
    const lo = Math.min(p.h0, p.h1), ax = p.axis === 'x', run = ax ? p.w : p.d, n = Math.ceil(run / 0.4), give = Math.max(0.15, Math.abs(p.h1 - p.h0) / run * 0.85 - 0.3); // low enough that somebody running up a steep one never catches a toe
    for (let i = 0; i < n; i++) { const c = (i + 0.5) / n, h = Math.min(p.h0 + (p.h1 - p.h0) * i / n, p.h0 + (p.h1 - p.h0) * (i + 1) / n) - give; if (h - lo > 0.6) w.wallAbs(ax ? r.minX + run * c : p.x, ax ? p.z : r.minZ + run * c, ax ? run / n : p.w, ax ? p.d : run / n, lo - 0.1, h); }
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
  light(w, p) { const L = new THREE.PointLight(p.color ?? 0xffa64a, p.i ?? 10, p.dist ?? 12, 1.6); L.position.set(p.x, p.y ?? 4, p.z); w.add(L); w.lights.push(L); },
  spot(w, p) { const L = new THREE.SpotLight(p.color ?? 0xbfe8ff, p.i ?? 60, p.dist ?? 30, p.angle ?? 0.5, 0.6, 1.4); L.position.set(p.x, p.y ?? 14, p.z); L.target.position.set(p.tx ?? p.x, 0, p.tz ?? p.z); L.castShadow = false; w.add(L); w.add(L.target); },
  board(w, p) { // departures board with split-flap lines
    const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const frame = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w || 12, (p.w || 12) * 0.375 + 0.6, 0.5), sceneMatPlain('brass'))); frame.position.set(p.x, p.y ?? 8, p.z); frame.rotation.y = p.rot || 0; w.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry((p.w || 12) * 0.96, (p.w || 12) * 0.36), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = 0.26; frame.add(face);
    const lines = p.lines || [['11:52', 'FROM THE LIVING', 'PLAT 4', 'DELAYED'], ['00:00', 'PLATFORM OMEGA', 'Ω', 'SUSPENDED'], ['--:--', 'SALTMARCH', '—', 'NOT IN SERVICE']];
    let shown = lines.map(l => l.map(s => s.replace(/./g, ' ')));
    const draw = () => {
      g.fillStyle = '#0c0d0e'; g.fillRect(0, 0, 1024, 384);
      g.font = "bold 40px 'Barlow Condensed', monospace"; g.textBaseline = 'middle';
      g.fillStyle = '#c9a35a'; g.fillText('DEPARTURES  ·  DENEB TERMINAL', 24, 34);
      shown.forEach((l, i) => { const y = 100 + i * 82; const xs = [20, 155, 545, 702];
        l.forEach((s, k) => { for (let ch = 0; ch < s.length; ch++) { g.fillStyle = '#1b1d1f'; g.fillRect(xs[k] + ch * 23, y - 28, 21, 56); g.fillStyle = k === 3 ? (s.includes('DELAY') || s.includes('SUSP') ? '#ff8a5a' : '#8df59a') : '#f1e6c8'; g.fillText(s[ch], xs[k] + ch * 23 + 3, y + 2); } });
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
    g.fillStyle = '#c9a35a'; g.font = "40px 'Limelight', serif"; g.fillText(p.title || 'THE PLOUGH POINTS HOME', 40, 80, 432);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.s || 10, p.s || 10), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    m.position.set(p.x, p.y ?? 14, p.z); m.rotation.set(p.rx ?? -Math.PI / 2, 0, 0); if (p.ry) m.rotation.y = p.ry; w.add(m);
  },
  model(w, p) { // static character prop, e.g. a body
    const rig = buildModel(p.model); rig.root.position.set(p.x, p.y || 0, p.z); rig.root.rotation.y = p.rot || 0;
    if (p.pose === 'down') { rig.root.rotation.z = Math.PI / 2; rig.root.position.y = (p.y || 0) + 0.3; }
    w.add(rig.root);
  },
  stone(w, p) { const m = shadowy(new THREE.Mesh(new THREE.BoxGeometry(p.w, p.hgt, p.d), matFor(p.mat || 'concrete', 1, 1))); m.position.set(p.x, (p.y || 0) + p.hgt / 2, p.z); w.add(m); inZone(w, p, m); if (p.solid !== false && p.hgt > 0.5) w.wallAbs(p.x, p.z, p.w, p.d, (p.y || 0) - 0.1, (p.y || 0) + p.hgt); },
  snowdrift(w, p) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), matFor('snow', 1, 1)); m.scale.set(p.w || 3, p.hgt || 0.6, p.d || 2); m.position.set(p.x, p.y || 0, p.z); m.receiveShadow = true; w.add(m); },
};
