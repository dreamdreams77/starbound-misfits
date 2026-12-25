// Props for Act III: the Still City inside Cygnus X-1 and the Compiling Hall.
// Registered into the shared PROPS table.
import * as THREE from 'three';
import { PROPS, textSprite } from './world.js';
import { matFor } from './textures.js';
import { glowMat } from './models.js';
import { lampVolume } from './atmos.js';

const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
const brass = () => matFor('brass', 1, 1);
const iron = () => matFor('iron', 1, 1);
const wood = () => matFor('planks', 0.6, 0.6);

Object.assign(PROPS, {
  // The accretion disc of Cygnus X-1, filling the sky: a hot ring, a black core and light bent round it.
  accretion(w, p) {
    const g = new THREE.Group(); const R = p.r || 120;
    const ringMat = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float t; varying vec2 vUv;
        float h(float x){ return fract(sin(x*91.7)*43758.5); }
        void main(){ float r=vUv.y; float a=vUv.x*6.2832;
          float bands=0.55+0.45*sin(r*60.+t*0.4+sin(a*3.+t*0.2)*2.); float streak=0.6+0.4*sin(a*40.+r*9.-t*1.5);
          float edge=smoothstep(0.,0.18,r)*smoothstep(1.,0.55,r);
          vec3 hot=mix(vec3(1.,.55,.18),vec3(.55,.95,1.),smoothstep(.2,.9,r));
          gl_FragColor=vec4(hot*bands*streak*edge*1.6, 1.); }`,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(R * 0.38, R, 128, 8), ringMat);
    // RingGeometry UVs are planar; remap to (angle, radius) for the shader
    const pos = ring.geometry.attributes.position, uv = ring.geometry.attributes.uv;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); uv.setXY(i, (Math.atan2(y, x) / 6.2832 + 1) % 1, (Math.hypot(x, y) - R * 0.38) / (R * 0.62)); }
    ring.rotation.x = -Math.PI / 2 + (p.tilt ?? 0.32); g.add(ring);
    const core = new THREE.Mesh(new THREE.SphereGeometry(R * 0.36, 48, 24), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })); g.add(core);
    const halo = new THREE.Mesh(new THREE.RingGeometry(R * 0.36, R * 0.42, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd8a0).multiplyScalar(2.2), transparent: true, opacity: 0.85, side: THREE.DoubleSide, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    g.add(halo); w.updaters.push((dt, t) => { ringMat.uniforms.t.value = t; });
    g.position.set(p.x ?? 0, p.y ?? 60, p.z ?? -220); w.add(g);
  },
  // A clerk's desk in the Still City: green lamp, ledgers, a stamp held over a page that never lands.
  clerkdesk(w, p) {
    const g = new THREE.Group(); const W = p.w || 2.0;
    const top = sh(new THREE.Mesh(new THREE.BoxGeometry(W, 0.1, 1.1), wood())); top.position.y = 0.95; g.add(top);
    for (const sx of [-1, 1]) { const ped = sh(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 1.0), wood())); ped.position.set(sx * (W / 2 - 0.3), 0.45, 0); g.add(ped); }
    const lampB = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.4, 8), brass()); lampB.position.set(W * 0.32, 1.2, -0.3); g.add(lampB);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.14, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0x1e5a3a, roughness: 0.3, side: THREE.DoubleSide, emissive: 0x0a3a1e, emissiveIntensity: 0.6 })); shade.position.set(W * 0.32, 1.42, -0.2); shade.rotation.x = 0.3; g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowMat(0xffe0a0, 2)); bulb.position.set(W * 0.32, 1.36, -0.18); g.add(bulb);
    for (let i = 0; i < 4; i++) { const b = sh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06 + i * 0.01, 0.3), matFor('paper', 1, 1))); b.position.set(-W * 0.3 + (i % 2) * 0.1, 1.03 + i * 0.065, -0.2 + (i % 2) * 0.05); b.rotation.y = i * 0.2; g.add(b); }
    const page = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), matFor('paper', 1, 1)); page.rotation.x = -Math.PI / 2; page.position.set(0, 1.01, 0.1); g.add(page);
    if (p.stamp !== false) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 10), brass()); st.position.set(0.05, 1.35, 0.1); g.add(st); const hdl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), wood()); hdl.position.set(0.05, 1.45, 0.1); g.add(hdl); }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
    if (p.solid !== false) w.circle(p.x, p.z, W * 0.45, (p.y || 0) - 1, (p.y || 0) + 1.2);
    if (p.light) lampVolume(w, p.x, (p.y || 0) + 1.4, p.z, 0xffe0a0, { h: 1.4, r: 0.9, strength: 0.25 });
  },
  // Paper held in the air by stopped time.
  floatpaper(w, p) {
    const n = p.n || 30; const m = matFor('paper', 1, 1); m.side = THREE.DoubleSide;
    const geo = new THREE.PlaneGeometry(0.3, 0.42); const inst = new THREE.InstancedMesh(geo, m, n); const d = new THREE.Object3D();
    let s = (p.x * 13 + p.z * 7) | 0; const R = () => { s = (s * 16807 + 1) % 2147483647; return (s % 10000) / 10000; };
    for (let i = 0; i < n; i++) { d.position.set(p.x + (R() - .5) * (p.w || 10), 0.8 + R() * (p.h || 6), p.z + (R() - .5) * (p.d || 10)); d.rotation.set(R() * 6, R() * 6, R() * 6); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); }
    w.add(inst);
  },
  // An hourglass the size of a man. Age it and its sand runs for a while: time moves near it.
  hourglass(w, p) {
    const g = new THREE.Group();
    const cap = (y) => { const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.18, 16), brass())); c.position.y = y; g.add(c); };
    cap(0.09); cap(2.6);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 8), brass()); post.position.set(Math.cos(a) * 0.62, 1.35, Math.sin(a) * 0.62); g.add(post); }
    const glassM = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false });
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.08 + 0.42 * Math.pow(Math.abs(t * 2 - 1), 0.8), 0.2 + t * 2.3)); }
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), glassM));
    const sandM = new THREE.MeshStandardMaterial({ color: 0xd8a860, emissive: 0x6ff3ff, emissiveIntensity: 0.0, roughness: 0.9 });
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.7, 16), sandM); top.position.y = 1.85; top.rotation.x = Math.PI; g.add(top);
    const bot = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.3, 16), sandM); bot.position.y = 0.4; g.add(bot);
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), glowMat(0x6ff3ff, 2.2)); stream.position.y = 1.0; stream.visible = false; g.add(stream);
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.circle(p.x, p.z, 0.8, (p.y || 0) - 1, (p.y || 0) + 3);
    const o = { id: p.id, type: 'hourglass', x: p.x, z: p.z, group: g, state: 'now', label: p.label || 'A stopped hourglass', run: 0, reach: 9 };
    o.paint = () => { const on = o.state === 'aged'; stream.visible = on; sandM.emissiveIntensity = on ? 0.6 : 0; };
    w.objects.set(p.id, o);
    w.updaters.push((dt, t) => { if (o.run > 0) { o.run -= dt; top.scale.setScalar(0.4 + 0.6 * (o.run / 12)); bot.scale.setScalar(1.6 - 0.6 * (o.run / 12)); if (o.run <= 0 && o.state === 'aged') { o.state = 'now'; o.paint(); top.scale.setScalar(1); bot.scale.setScalar(1); } } });
  },
  // A brass desk clock, stopped at 3:47. Age it and its clerk's afternoon moves on a minute.
  deskclock(w, p) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 20), brass()); body.rotation.x = Math.PI / 2; body.position.y = 0.2; g.add(body);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), new THREE.MeshStandardMaterial({ color: 0xf0e4c8, emissive: 0x3a3020, emissiveIntensity: 0.6 })); face.position.set(0, 0.2, 0.045); g.add(face);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.1, 0.005), new THREE.MeshStandardMaterial({ color: 0x111111 })); hand.geometry.translate(0, 0.05, 0); hand.position.set(0, 0.2, 0.05); hand.rotation.z = -4.92; g.add(hand);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), new THREE.MeshBasicMaterial({ color: 0x6ff3ff, transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false })); glow.position.y = 0.2; g.add(glow);
    g.position.set(p.x, (p.y ?? 0.98), p.z); g.rotation.y = p.rot ?? Math.PI / 2; w.add(g);
    const o = { id: p.id, type: 'deskclock', x: p.x, z: p.z, group: g, state: 'now', label: p.label || 'A desk clock', reach: 4 };
    o.paint = () => { const on = o.state === 'aged'; hand.rotation.z = on ? -5.03 : -4.92; glow.material.opacity = on ? 0.35 : 0; };
    w.objects.set(p.id, o);
  },
  // A clock tower with hands stopped at 3:47.
  clocktower(w, p) {
    const g = new THREE.Group(); const H = p.h || 14;
    const shaft = sh(new THREE.Mesh(new THREE.BoxGeometry(3, H, 3), matFor('deco', 1, 3))); shaft.position.y = H / 2; g.add(shaft);
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), new THREE.MeshStandardMaterial({ color: 0xf0e4c8, emissive: 0x6a5a3a, emissiveIntensity: 0.5, roughness: 0.6 })); face.position.set(0, H - 2, 1.52); g.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.08, 8, 40), brass()); rim.position.copy(face.position); g.add(rim);
    const hand = (len, ang, wdt) => { const m = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 0.03), new THREE.MeshStandardMaterial({ color: 0x111111 })); m.geometry.translate(0, len / 2, 0); m.position.set(0, H - 2, 1.55); m.rotation.z = -ang; g.add(m); };
    hand(0.75, (3 + 47 / 60) / 12 * 6.2832, 0.08); hand(1.1, 47 / 60 * 6.2832, 0.05);
    const top = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3, 4), iron()); top.position.y = H + 1.5; top.rotation.y = Math.PI / 4; g.add(top);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); w.wallAbs(p.x, p.z, 3, 3, -1, H);
    const L = new THREE.PointLight(0xffe0a0, 8, 14, 1.6); L.position.set(p.x, H - 2, p.z + 2.5); w.add(L);
  },
  // The compiling engine: rings of brass turning round a column of light, text streaming up it.
  compengine(w, p) {
    const g = new THREE.Group(); const R = p.r || 6;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 30, 20, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6ff3ff).multiplyScalar(1.6), transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    col.position.y = 12; g.add(col);
    const rings = [];
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(R - i * 1.1, 0.16 + i * 0.02, 10, 64), brass()); r.position.y = 3 + i * 2.6; r.rotation.x = Math.PI / 2; g.add(r); rings.push(r);
      for (let k = 0; k < 12; k++) { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.5), brass()); const a = k / 12 * 6.2832; tooth.position.set(Math.cos(a) * (R - i * 1.1), 0, Math.sin(a) * (R - i * 1.1)); r.add(tooth); tooth.lookAt(0, 0, 0); } }
    const base = sh(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.8, R + 1.4, 1.2, 32), iron())); base.position.y = 0.6; g.add(base);
    const L = new THREE.PointLight(0x6ff3ff, p.i ?? 40, 30, 1.4); L.position.y = 6; g.add(L);
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.circle(p.x, p.z, R + 1.2, (p.y || 0) - 1, (p.y || 0) + 30);
    w.updaters.push((dt, t) => { rings.forEach((r, i) => { r.rotation.z = t * (0.15 + i * 0.07) * (i % 2 ? -1 : 1); }); col.material.opacity = 0.35 + Math.sin(t * 3) * 0.1; });
    if (p.id) w.objects.set(p.id, { id: p.id, type: 'engine', x: p.x, z: p.z, group: g, state: 'now', label: 'The compiling engine', reach: 0 });
  },
  // The Peerage's bench: a raised curve of seven high-backed seats.
  peerbench(w, p) {
    const g = new THREE.Group(); const n = p.n || 7, R = p.r || 9;
    const dais = sh(new THREE.Mesh(new THREE.CylinderGeometry(R + 1.5, R + 2, 1.4, 40, 1, false, Math.PI * 0.15, Math.PI * 0.7), matFor('marble', 3, 1))); dais.position.y = 0.7; g.add(dais);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 0.2 + (i + 0.5) / n * Math.PI * 0.6; const x = Math.cos(a) * R, z = Math.sin(a) * R;
      const seat = new THREE.Group(); const back = sh(new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.4, 0.3), matFor('planks', 0.5, 1))); back.position.set(0, 3.1, -0.35); seat.add(back);
      const cushion = sh(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 1.0), new THREE.MeshStandardMaterial({ color: 0x5a1a1a, roughness: 0.8 }))); cushion.position.y = 1.9; seat.add(cushion);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), glowMat(i === 0 && !p.polarisAway ? 0xffffff : 0xffd890, i < (p.lit ?? n) ? 2 : 0.2)); star.position.set(0, 5.1, -0.35); seat.add(star);
      seat.position.set(x, 0, z); seat.lookAt(0, 0, 0); seat.position.y = 0; g.add(seat);
    }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
  },
  // Tall red banners with the seven-star crest.
  banner(w, p) {
    const g = new THREE.Group(); const H = p.h || 8;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), brass()); pole.rotation.z = Math.PI / 2; pole.position.y = H; g.add(pole);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.8, H - 1, 1, 8), new THREE.MeshStandardMaterial({ color: p.color ?? 0x6a1a1a, roughness: 0.9, side: THREE.DoubleSide })); cloth.position.y = H - (H - 1) / 2; g.add(cloth);
    const crest = textSprite('✶ ✶ ✶ ✶ ✶ ✶ ✶', '#e8c070', 32); crest.position.set(0, H - 1.2, 0.05); crest.scale.multiplyScalar(0.5); g.add(crest);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
  },
});
