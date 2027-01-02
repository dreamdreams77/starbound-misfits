// Props for Penumbra and Kiln (Chapters 2 and 3). Registered into the shared PROPS table.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS, textSprite } from './world.js';
import { matFor } from './textures.js';
import { glowMat } from './models.js';

const iron = () => new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.6, metalness: 0.7 });
const brass = () => new THREE.MeshStandardMaterial({ color: 0xb08a3e, roughness: 0.35, metalness: 0.9 });
const cloth = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: THREE.DoubleSide });
const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };

Object.assign(PROPS, {
  // A market stall: counter, posts and a canvas awning. Blocks movement at the counter.
  // Hanging chains from the dark above: Penumbra hangs on these.
  // Union and Combine banners.
  banner(w, p) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = p.bg || '#7a1e18'; g.fillRect(0, 0, 256, 512); g.strokeStyle = '#d8b060'; g.lineWidth = 8; g.strokeRect(10, 10, 236, 492);
    g.fillStyle = '#f1dcaa'; g.font = 'bold 44px serif'; g.textAlign = 'center';
    for (let z = 44; z > 20 && Math.max(...(p.text || '').split('\n').map(l => g.measureText(l).width)) > 214; z -= 2) g.font = `bold ${z}px serif`;
    (p.text || '').split('\n').forEach((l, i) => g.fillText(l, 128, 120 + i * 60));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w || 2, (p.w || 2) * 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); const back = new THREE.Mesh(m.geometry, m.material); back.rotation.y = Math.PI; m.add(back);
    m.position.set(p.x, (p.y ?? 4) , p.z); m.rotation.y = p.rot || 0; w.add(m);
    w.updaters.push((dt, tt) => { m.rotation.z = Math.sin(tt * 1.3 + p.x) * 0.03; });
  },
  // A huge disc in the sky: Betelgeuse over Kiln.
  sun(w, p) {
    const d = new THREE.Vector3(...(p.dir || [0.2, 0.35, -1])).normalize();
    // No hard rim: seen through smoke it has none, and on a phone the rim ran down the screen like a split in the picture.
    const u = { c: { value: new THREE.Color(p.color ?? 0xff3a1a).multiplyScalar(1.15) }, k: { value: 1 } };
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 q; void main(){ q=position.xy*1.9; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 c; uniform float k; varying vec2 q; void main(){ float d=length(q)/k, a=smoothstep(1.3,.35,d)*.72+.2*pow(max(0.,1.-d/1.9),1.5); gl_FragColor=vec4(c*mix(.75,1.,smoothstep(1.,.2,d)),a); }' }));
    disc.scale.setScalar((p.r || 40) * 1.9); disc.position.copy(d.clone().multiplyScalar(170)); disc.lookAt(0, 0, 0); disc.renderOrder = -1; w.add(disc);
    w.updaters.push((dt, t) => { u.k.value = 1 + Math.sin(t * 0.4) * 0.04; });
  },
  // Penumbra's eclipse: a black disc with a hard rim of white fire.
  eclipse(w, p) {
    const d = new THREE.Vector3(...(p.dir || [-0.3, 0.55, -1])).normalize(); const pos = d.clone().multiplyScalar(170);
    const rim = new THREE.Mesh(new THREE.RingGeometry(p.r || 26, (p.r || 26) * 1.08, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(3), fog: false, toneMapped: false, side: THREE.DoubleSide }));
    rim.position.copy(pos); rim.lookAt(0, 0, 0); w.add(rim);
    const glow = new THREE.Mesh(new THREE.RingGeometry((p.r || 26) * 1.08, (p.r || 26) * 1.9, 64), new THREE.MeshBasicMaterial({ color: 0xffe8c8, transparent: true, opacity: 0.18, fog: false, side: THREE.DoubleSide }));
    glow.position.copy(pos); glow.lookAt(0, 0, 0); w.add(glow);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(p.r || 26, 64), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
    disc.position.copy(pos.clone().multiplyScalar(0.999)); disc.lookAt(0, 0, 0); w.add(disc);
    const L = new THREE.DirectionalLight(0xfff0e0, p.i ?? 0.9); L.position.copy(d.clone().multiplyScalar(60)); w.add(L);
  },
  // Lanterns strung between two points, each one a small amber light.
  // A conveyor line of buckets carrying captured starlight. Decorative motion.
  buckets(w, p) {
    const a = new THREE.Vector3(p.x1, p.y ?? 5, p.z1), b = new THREE.Vector3(p.x2, p.y2 ?? p.y ?? 5, p.z2); const n = p.n || 10;
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, a.distanceTo(b), 6), iron()); rail.position.copy(a.clone().add(b).multiplyScalar(0.5)); rail.lookAt(b); rail.rotateX(Math.PI / 2); w.add(rail);
    const items = [];
    for (let i = 0; i < n; i++) { const g = new THREE.Group(); const bk = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.5, 8), iron())); bk.position.y = -0.6; g.add(bk); const light = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), glowMat(p.color ?? 0xffe0a0, 2.6)); light.position.y = -0.4; g.add(light); w.add(g); items.push(g); }
    w.updaters.push((dt, t) => { items.forEach((g, i) => { const k = ((t * (p.speed || 0.04)) + i / n) % 1; g.position.copy(a.clone().lerp(b, k)); }); });
  },
  // A valve wheel on a pipe. Chronometer: rewind shuts it, fast-forward rusts it open.
  valve(w, p) {
    const g = new THREE.Group();
    const pipe = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.4, 10), iron())); pipe.position.y = 1.2; g.add(pipe);
    const wheel = sh(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 6, 18), new THREE.MeshStandardMaterial({ color: 0x8a1e18, roughness: 0.5, metalness: 0.6 }))); wheel.position.set(0, 1.4, 0.3); g.add(wheel);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), glowMat(0x40ff60, 2)); lamp.position.set(0, 2.5, 0.2); g.add(lamp);
    const tag = textSprite(p.text || p.id, '#f1dcaa', 40); tag.position.set(0, 3.0, 0); tag.scale.multiplyScalar(0.45); g.add(tag);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); w.circle(p.x, p.z, 0.4, (p.y || 0) - 1, (p.y || 0) + 2.5);
    const o = { id: p.id, type: 'valve', x: p.x, z: p.z, group: g, wheel, lamp, state: p.open ? 'aged' : 'now', label: p.label || 'Valve' };
    const paint = () => { lamp.material.color.setRGB(...(o.state === 'aged' ? [3, 1.2, 0.2] : [0.3, 2.6, 0.6])); wheel.rotation.z = o.state === 'aged' ? 1.2 : 0; };
    o.paint = paint; paint(); w.objects.set(p.id, o);
  },
  // Painted safety lines: track zones that count as "on the tracks" for Head Auditor Rigel.
  hazard(w, p) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#d8a020'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#111'; for (let i = -64; i < 64; i += 22) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 11, 64); g.lineTo(i + 75, 0); g.lineTo(i + 64, 0); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(p.w / 1.2, 1); t.colorSpace = THREE.SRGBColorSpace;
    for (const sz of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, 0.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, (p.y || 0) + 0.02, p.z + sz * (p.d / 2 + 0.2)); w.add(m); }
    (w.hazards || (w.hazards = [])).push({ minX: p.x - p.w / 2, maxX: p.x + p.w / 2, minZ: p.z - p.d / 2, maxZ: p.z + p.d / 2, y: p.y || 0 });
  },
  // The furnace mouth where redacted stars are burned.
  furnace(w, p) {
    const g = new THREE.Group(); const R = p.r || 4;
    const ring = sh(new THREE.Mesh(new THREE.TorusGeometry(R, 0.6, 10, 36), iron())); g.add(ring);
    const fire = new THREE.Mesh(new THREE.CircleGeometry(R, 36), glowMat(0xff5a1a, 2.4)); fire.position.z = -0.2; g.add(fire);
    const L = new THREE.PointLight(0xff5a1a, p.i ?? 60, 30, 1.4); L.position.z = 3; g.add(L);
    g.position.set(p.x, p.y ?? R + 0.6, p.z); g.rotation.y = p.rot || 0; w.add(g);
    w.updaters.push((dt, t) => { const k = 2.2 + Math.sin(t * 5) * 0.3 + Math.sin(t * 13) * 0.15; fire.material.color.setRGB(k, k * 0.35, k * 0.08); L.intensity = (p.i ?? 60) * (0.85 + Math.sin(t * 9) * 0.15); });
  },
  // Small pews for the Choir hospice chapel.
  pew(w, p) {
    const g = new THREE.Group(); const L = p.w || 3; const m = matFor('planks', 1, 1);
    const seat = sh(new THREE.Mesh(new THREE.BoxGeometry(L, 0.12, 0.6), m)); seat.position.y = 0.5; g.add(seat);
    const back = sh(new THREE.Mesh(new THREE.BoxGeometry(L, 0.9, 0.1), m)); back.position.set(0, 0.95, -0.28); g.add(back);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
    const c = Math.abs(Math.cos(p.rot || 0)) > 0.5; w.wallAbs(p.x, p.z, c ? L : 0.7, c ? 0.7 : L, (p.y || 0) - 0.1, (p.y || 0) + 1.3);
  },
  // Rows of shelved memory jars glowing faintly.
});
