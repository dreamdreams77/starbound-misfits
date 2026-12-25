// Props for Act II: the Meridian Observatory, the Coalsack Wood, the Deleted Library,
// Retrograde and Saltmarch, and the Pleiades Resort. Registered into the shared PROPS table.
import * as THREE from 'three';
import { PROPS, textSprite } from './world.js';
import { matFor } from './textures.js';
import { glowMat } from './models.js';

const iron = () => new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.6, metalness: 0.7 });
const brass = () => new THREE.MeshStandardMaterial({ color: 0xb08a3e, roughness: 0.35, metalness: 0.9 });
const plain = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };

Object.assign(PROPS, {
  // The great refractor. A Chronometer object: in the past it can be aged (swung) to point elsewhere.
  telescope(w, p) {
    const g = new THREE.Group();
    const base = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 1.2, 16), iron())); base.position.y = 0.6; g.add(base);
    const yoke = new THREE.Group(); yoke.position.y = 1.4; g.add(yoke);
    for (const sx of [-1, 1]) { const arm = sh(new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 0.5), brass())); arm.position.set(sx * 0.9, 1.1, 0); yoke.add(arm); }
    const tube = new THREE.Group(); tube.position.y = 2.0; yoke.add(tube);
    const t = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 7.5, 20), brass())); t.rotation.x = Math.PI / 2; t.position.z = 1.2; tube.add(t);
    const lensM = new THREE.Mesh(new THREE.CircleGeometry(0.53, 24), glowMat(0xbfe8ff, 1.6)); lensM.position.z = 4.96; tube.add(lensM);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 40, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    beam.rotation.x = Math.PI / 2; beam.position.z = 25; tube.add(beam);
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.circle(p.x, p.z, 1.8, (p.y || 0) - 1, (p.y || 0) + 4);
    const o = { id: p.id, type: 'telescope', x: p.x, z: p.z, group: g, yoke, tube, beam, state: p.aimed ? 'aged' : 'now', label: p.label || 'Great refractor' };
    o.lit = !!p.lit; o.paint = () => { yoke.rotation.y = o.state === 'aged' ? (p.aimYaw ?? 1.2) : (p.restYaw ?? 0); tube.rotation.x = o.state === 'aged' ? (p.aimPitch ?? -0.1) : -0.7; beam.visible = o.lit; };
    o.paint(); w.objects.set(p.id, o);
  },
  // A tree in the Coalsack Wood: a life that never happened, with a brass plaque.
  tree(w, p) {
    const g = new THREE.Group(); const h = p.h || 7;
    const bark = plain(p.dead ? 0x2a2a2e : 0x3a2e28);
    const trunk = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.25 * (p.s || 1), 0.45 * (p.s || 1), h, 8), bark)); trunk.position.y = h / 2; g.add(trunk);
    const leafC = p.leaf ?? 0x9fd8ff;
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 + Math.random() * 1.2, 0), new THREE.MeshStandardMaterial({ color: leafC, roughness: 0.6, emissive: leafC, emissiveIntensity: p.dead ? 0.05 : 0.35, transparent: true, opacity: p.dead ? 0.5 : 0.85, flatShading: true }));
      c.position.set((Math.random() - .5) * 2.4, h - 0.6 + Math.random() * 1.6, (Math.random() - .5) * 2.4); g.add(c); }
    if (p.plaque) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.04), brass()); pl.position.set(0, 1.4, 0.42 * (p.s || 1)); g.add(pl); }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); w.circle(p.x, p.z, 0.5 * (p.s || 1), (p.y || 0) - 1, (p.y || 0) + h);
  },
  // Rows of trees for a forest floor (scenery only).
  grove(w, p) {
    for (let i = 0; i < (p.n || 20); i++) {
      const x = p.x + (Math.random() - .5) * (p.w || 30), z = p.z + (Math.random() - .5) * (p.d || 30);
      if (p.clear && Math.hypot(x - p.clear[0], z - p.clear[1]) < p.clear[2]) continue;
      PROPS.tree(w, { x, z, h: 5 + Math.random() * 5, s: 0.7 + Math.random() * 0.6, leaf: p.leaf, dead: Math.random() < (p.deadRatio || 0.2) });
    }
  },
  // Library shelves: tall, full, solid.
  bookshelf(w, p) {
    const g = new THREE.Group(); const W = p.w || 4, H = p.h || 5;
    const frame = sh(new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.8), matFor('planks', W / 2, H / 2))); frame.position.y = H / 2; g.add(frame);
    const cols = [0x6a2a22, 0x2a3a5a, 0x3a5a2a, 0x8a6a2e, 0x4a2a4a, 0xd8c8a0];
    for (let r = 0; r < Math.floor(H / 0.9); r++) for (let i = 0; i < Math.floor(W / 0.18); i++) {
      if (Math.random() < (p.gaps || 0.12)) continue;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55 + Math.random() * 0.2, 0.5), plain(cols[(i * 7 + r * 3) % cols.length], 0.9));
      b.position.set(-W / 2 + 0.12 + i * 0.18, 0.4 + r * 0.9 + 0.3, 0.2); g.add(b);
    }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
    const horiz = Math.abs(Math.cos(p.rot || 0)) > 0.5; w.wallAbs(p.x, p.z, horiz ? W : 0.8, horiz ? 0.8 : W, (p.y || 0) - 0.1, (p.y || 0) + H);
  },
  // A warm resort pool. Walkable around, not into.
  pool(w, p) {
    const W = p.w || 8, D = p.d || 5;
    const water = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: 0x7ad8e8, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85, emissive: 0x1a5a6a, emissiveIntensity: 0.4 }));
    water.rotation.x = -Math.PI / 2; water.position.set(p.x, (p.y || 0) + 0.06, p.z); w.add(water);
    const rim = plain(0xf0e8e0, 0.5);
    for (const [x, z, ww, dd] of [[0, -D / 2, W + 0.4, 0.2], [0, D / 2, W + 0.4, 0.2], [-W / 2, 0, 0.2, D], [W / 2, 0, 0.2, D]]) { const r = sh(new THREE.Mesh(new THREE.BoxGeometry(ww, 0.25, dd), rim)); r.position.set(p.x + x, (p.y || 0) + 0.12, p.z + z); w.add(r); }
    w.wallAbs(p.x, p.z, W, D, (p.y || 0) - 0.1, (p.y || 0) + 0.6);
    w.updaters.push((dt, t) => { water.material.emissiveIntensity = 0.35 + Math.sin(t * 1.5) * 0.08; });
  },
  // The Saltmarch lighthouse. Its lamp is a Chronometer object: age it to put the light out.
  lighthouse(w, p) {
    const g = new THREE.Group(); const H = p.h || 16;
    const tower = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, H, 16), new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.8 }))); tower.position.y = H / 2; g.add(tower);
    for (let i = 1; i < 4; i++) { const band = new THREE.Mesh(new THREE.CylinderGeometry(2.42 - i * 0.2, 2.42 - i * 0.2 + 0.02, 1.2, 16), plain(0x8a2a22)); band.position.y = i * H / 4; g.add(band); }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), glowMat(0xfff0b0, 3)); lamp.position.y = H + 1; g.add(lamp);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.2, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2622, wireframe: true })); cage.position.y = H + 1; g.add(cage);
    const beamPiv = new THREE.Group(); beamPiv.position.y = H + 1; g.add(beamPiv);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 50, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    beam.rotation.z = Math.PI / 2; beam.position.x = 25; beamPiv.add(beam);
    const light = new THREE.PointLight(0xfff0b0, 30, 40, 1.6); light.position.y = H + 1; g.add(light);
    g.position.set(p.x, p.y || 0, p.z); w.add(g); w.circle(p.x, p.z, 2.4, (p.y || 0) - 1, (p.y || 0) + H);
    const o = { id: p.id, type: 'beacon', x: p.x, z: p.z, group: g, lamp, beam, light, state: 'now', label: p.label || 'Lighthouse lamp', dark: 0, reach: 30 };
    o.paint = () => { const on = o.state === 'now'; lamp.material.color.setScalar(on ? 3 : 0.2).multiply(new THREE.Color(0xfff0b0)); beam.visible = on; light.intensity = on ? 30 : 0; };
    w.objects.set(p.id, o);
    // the beam sweeps the wrong way round
    w.updaters.push((dt, t) => { beamPiv.rotation.y = -t * 0.6 * (p.dir || -1); if (o.dark > 0) { o.dark -= dt; if (o.dark <= 0 && o.state === 'aged') { o.state = 'now'; o.paint(); } } });
  },
  // A Fixed Point seal: a disc of white light where nothing can be rewound.
  seal(w, p) {
    const m = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: THREE.DoubleSide, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, (p.y || 0) + 0.05, p.z); w.add(m);
    const pin = new THREE.Mesh(new THREE.CircleGeometry(0.25, 20), glowMat(0xffffff, 3)); pin.rotation.x = -Math.PI / 2; pin.position.set(p.x, (p.y || 0) + 0.06, p.z); w.add(pin);
    (w.seals || (w.seals = [])).push({ x: p.x, z: p.z, ring: m });
    w.updaters.push((dt, t) => { m.material.opacity = 0.55 + Math.sin(t * 2 + p.x) * 0.15; });
  },
  // Terraced houses that rebuild themselves brick by brick (Saltmarch).
  terrace(w, p) {
    const g = new THREE.Group(); const n = p.n || 5, W = 3.2;
    for (let i = 0; i < n; i++) {
      const h = 5 + (i % 2) * 0.6; const hm = sh(new THREE.Mesh(new THREE.BoxGeometry(W, h, 4), matFor('brick', 2, 3))); hm.position.set(i * W, h / 2, 0); g.add(hm);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), plain(0x2a1a14)); door.position.set(i * W - 0.6, 0.95, 2.01); g.add(door);
      for (const wx of [0.7, -0.6]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), glowMat(p.lit ? 0xffd890 : 0x1a2028, p.lit ? 1.2 : 0.2)); win.position.set(i * W + wx * (wx > 0 ? 1 : 0), 3.4, 2.01); g.add(win); }
      // floating bricks re-assembling
      if (p.rebuilding) for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.2), matFor('brick', 0.2, 0.1)); b.position.set(i * W + (Math.random() - .5) * 3, h + 0.5 + Math.random() * 4, 2 + Math.random()); b.userData.home = b.position.clone(); g.add(b); w.updaters.push((dt, t) => { b.position.y = b.userData.home.y - ((t * 0.4 + k) % 4); }); }
    }
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g);
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), len = (n - 1) * W;
    w.wallAbs(p.x + c * len / 2, p.z - s * len / 2, Math.abs(c) > 0.5 ? len + W : 4, Math.abs(c) > 0.5 ? 4 : len + W, (p.y || 0) - 0.1, (p.y || 0) + 6);
  },
  // Deck chairs and parasols (the Pleiades Resort).
  lounger(w, p) {
    const g = new THREE.Group();
    const seat = sh(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 1.8), plain(p.color ?? 0xf0e0c8))); seat.position.y = 0.4; seat.rotation.x = -0.15; g.add(seat);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6), plain(0xe8e0d8)); pole.position.set(0.7, 1.3, 0); g.add(pole);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.5, 10, 1, true), new THREE.MeshStandardMaterial({ color: p.shade ?? 0xf0a8c0, side: THREE.DoubleSide, roughness: 0.9 })); shade.position.set(0.7, 2.6, 0); g.add(shade);
    g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.rot || 0; w.add(g); w.circle(p.x, p.z, 0.6, -1, 1);
  },
  // A blank form drifting on its own. Set dressing.
  forms(w, p) {
    for (let i = 0; i < (p.n || 12); i++) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), new THREE.MeshStandardMaterial({ color: 0xf0ead8, side: THREE.DoubleSide, roughness: 1 }));
      const x0 = p.x + (Math.random() - .5) * (p.spread || 10), z0 = p.z + (Math.random() - .5) * (p.spread || 10), y0 = 1 + Math.random() * 6, ph = Math.random() * 6;
      f.position.set(x0, y0, z0); w.add(f);
      w.updaters.push((dt, t) => { f.position.y = y0 + Math.sin(t * 0.4 + ph) * 0.6; f.rotation.set(t * 0.3 + ph, t * 0.2, 0); f.position.x = x0 + Math.sin(t * 0.2 + ph) * 0.8; });
    }
  },
  // A column of old light: step in to travel to another epoch of the same place.
  oldlight(w, p) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: p.color ?? 0xfff0c0, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    col.position.set(p.x, (p.y || 0) + 7, p.z); w.add(col);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.4, 30), glowMat(p.color ?? 0xfff0c0, 1.6)); pool.rotation.x = -Math.PI / 2; pool.position.set(p.x, (p.y || 0) + 0.04, p.z); w.add(pool);
    w.updaters.push((dt, t) => { col.material.opacity = 0.13 + Math.sin(t * 1.7) * 0.04; });
  },
  // A text label floating over something that matters (dates and epochs in the Library).
  epochSign(w, p) { const t = textSprite(p.text, p.color || '#bff8ff', 44); t.position.set(p.x, p.y ?? 4, p.z); t.scale.multiplyScalar(p.s || 0.7); w.add(t); },
});
