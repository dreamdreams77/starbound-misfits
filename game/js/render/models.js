// Procedural, cel-shaded characters and creatures. Every model is built from code:
// a jointed rig (hips, torso, head, arms, legs, coat skirt) with toon materials and an
// inverted-hull outline, animated procedurally (walk, run, swing, guard, dodge, hit, sit, down).
import * as THREE from 'three';
import { clothMaps } from './textures.js';
import { humanoid, outlineMat } from './figure.js';
export { humanoid };

let gradTex = null;
function grad() {
  if (gradTex) return gradTex;
  const c = document.createElement('canvas'); c.width = 4; c.height = 1;
  const g = c.getContext('2d');
  [60, 120, 190, 255].forEach((v, i) => { g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i, 0, 1, 1); });
  gradTex = new THREE.CanvasTexture(c); gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter; gradTex.colorSpace = THREE.NoColorSpace;
  return gradTex;
}
const matCache = new Map();
let cloth = null;
export function toon(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (matCache.has(key) && !opts.unique) return matCache.get(key);
  if (!cloth) { cloth = clothMaps(); for (const t of [cloth.map, cloth.normalMap]) if (t) { t.repeat.set(3, 3); } }
  const metal = opts.metal ?? 0;
  const m = new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? (metal ? 0.35 : 0.8), metalness: metal, ...opts.mat });
  if (!opts.plain && !metal && !opts.emissive) { m.map = cloth.map; if (cloth.normalMap) { m.normalMap = cloth.normalMap; m.normalScale.set(0.7, 0.7); } }
  m.envMapIntensity = metal ? 1 : 0.35;
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.ei ?? 1; }
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? .6; m.depthWrite = false; }
  if (!opts.unique) matCache.set(key, m);
  return m;
}
const brassMat = () => toon(0xb08a44, { metal: 1, rough: 0.3 });
export function glowMat(color, i = 2.2) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i), toneMapped: false }); }

function mesh(geo, mat, outline = 0.025, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow; m.receiveShadow = false;
  if (outline > 0) {
    const o = new THREE.Mesh(geo, outlineMat);
    o.castShadow = false;
    m.add(o);
  }
  return m;
}
const capsule = (r, l, mat, o) => mesh(new THREE.CapsuleGeometry(r, l, 4, 10), mat, o);
const box = (w, h, d, mat, o = 0.02) => mesh(new THREE.BoxGeometry(w, h, d), mat, o);
const sph = (r, mat, o = 0.02, ws = 16, hs = 12) => mesh(new THREE.SphereGeometry(r, ws, hs), mat, o);
const cyl = (r1, r2, h, mat, o = 0.02, s = 14) => mesh(new THREE.CylinderGeometry(r1, r2, h, s), mat, o);

// ---------- props held ----------
export function weaponModel(kind) {
  const g = new THREE.Group();
  if (kind === 'hook' || kind === 'hook_jolt') {
    const wood = toon(0x4a3524), iron = toon(0x55504a, { metal: 0.7, rough: 0.45 }), br = brassMat();
    const pole = cyl(0.017, 0.02, 1.95, wood, 0.015, 9); pole.position.y = -0.03; g.add(pole);
    for (const y of [-0.98, -0.12, 0.12, 0.86]) { const f = cyl(0.023, 0.023, y < -0.9 ? 0.08 : 0.03, br, 0, 10); f.position.y = y; g.add(f); }
    const hk = mesh(new THREE.TorusGeometry(0.085, 0.014, 7, 18, Math.PI * 1.25), iron, 0.015); hk.position.set(0, 0.96, 0.085); hk.rotation.set(0, Math.PI / 2, -0.5); g.add(hk);
    const sp = mesh(new THREE.ConeGeometry(0.02, 0.15, 8), iron, 0.01); sp.position.y = 1.02; g.add(sp);
    const lan = new THREE.Group(); lan.position.set(0, 0.7, 0.13); g.add(lan); const arm = cyl(0.007, 0.007, 0.14, iron, 0, 6); arm.rotation.x = Math.PI / 2; arm.position.set(0, 0.84, 0.07); g.add(arm);
    for (const [y, r1, r2, h] of [[0.105, 0.012, 0.055, 0.045], [0.075, 0.058, 0.058, 0.014], [-0.075, 0.058, 0.062, 0.022]]) { const c = cyl(r1, r2, h, br, 0.01, 12); c.position.y = y; lan.add(c); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.78; const b = cyl(0.005, 0.005, 0.15, br, 0, 5); b.position.set(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05); lan.add(b); }
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.12, 12), glowMat(kind === 'hook_jolt' ? 0xa0c8ff : 0x6ff3ff, 1.7)); lan.add(glass);
    g.userData.glass = glass;
  } else if (kind === 'persuader' || kind === 'frostpunch') {
    // the Persuader: an oversized adjustable wrench with a gem-slotted shaft
    const steel = toon(0x8a8880, { metal: 0.75, rough: 0.42 }), dk = toon(0x3a3632, { metal: 0.5, rough: 0.6 }), br = brassMat();
    const shaft = box(0.075, 0.78, 0.034, steel); shaft.position.y = 0.12; g.add(shaft); const web = box(0.04, 0.6, 0.044, dk, 0); web.position.y = 0.12; g.add(web);
    const eye = mesh(new THREE.TorusGeometry(0.042, 0.018, 7, 16), steel); eye.position.y = -0.31; g.add(eye);
    const jaw = new THREE.Shape(); [[-0.1, 0], [0.1, 0], [0.15, 0.1], [0.14, 0.24], [0.085, 0.27], [0.06, 0.14], [-0.02, 0.12], [-0.05, 0.15], [-0.1, 0.13], [-0.13, 0.06]].forEach(([x, y], i) => i ? jaw.lineTo(x, y) : jaw.moveTo(x, y));
    const jw = mesh(new THREE.ExtrudeGeometry(jaw, { depth: 0.05, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }), steel); jw.position.set(0, 0.5, -0.025); g.add(jw);
    const low = box(0.06, 0.16, 0.05, steel); low.position.set(-0.1, 0.66, 0); low.rotation.z = 0.12; g.add(low);
    const worm = cyl(0.024, 0.024, 0.075, br, 0, 10); worm.rotation.z = Math.PI / 2; worm.position.set(-0.035, 0.575, 0.012); g.add(worm);
    const gemCol = kind === 'frostpunch' ? 0x8ad8ff : 0x6ff3ff;
    for (let i = 0; i < 3; i++) { const rg = mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 14), br, 0); rg.position.set(0, i * 0.12, 0.026); g.add(rg); const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.02), glowMat(i === 1 ? 0xff8040 : gemCol, 1.8)); gm.position.set(0, i * 0.12, 0.028); g.add(gm); }
    g.userData.gems = true;
  } else if (kind === 'ledger') {
    const bk = box(0.22, 0.3, 0.06, toon(0x5a1e1a), 0.015); bk.position.set(0, 0.05, 0); g.add(bk);
    const pg = box(0.2, 0.28, 0.04, toon(0xe8dcc0), 0); pg.position.set(0, 0.05, 0.015); g.add(pg);
  } else if (kind === 'clipboard') {
    const bd = box(0.22, 0.3, 0.02, toon(0x6a4a2a), 0.01); g.add(bd); const pp = box(0.18, 0.24, 0.01, toon(0xe8dcc0), 0); pp.position.z = 0.012; g.add(pp);
  } else if (kind === 'cane') {
    const c = cyl(0.018, 0.018, 1.0, toon(0xd0d0d8, { emissive: 0x202030 }), 0.01, 6); c.position.y = -0.3; g.add(c);
  } else if (kind === 'baton') {
    const c = cyl(0.025, 0.025, 0.6, toon(0x111111), 0.01, 6); c.position.y = -0.15; g.add(c);
  } else if (kind === 'wrench') {
    const h = cyl(0.035, 0.035, 1.1, toon(0x3a3632), 0.015, 8); h.position.y = -0.2; g.add(h);
    const jaw = box(0.28, 0.16, 0.08, toon(0x6a6a6a), 0.015); jaw.position.y = 0.38; g.add(jaw);
    const gap = box(0.1, 0.1, 0.1, toon(0x111111), 0); gap.position.set(0.06, 0.43, 0); g.add(gap);
  } else if (kind === 'censer') {
    const ch = cyl(0.006, 0.006, 0.5, toon(0x8a6a2e), 0, 4); ch.position.y = -0.25; g.add(ch);
    const c = sph(0.09, toon(0x8a6a2e, { emissive: 0x2a1a05 }), 0.01); c.position.y = -0.52; g.add(c);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowMat(0xd8c8ff, 2.2)); l.position.y = -0.52; g.add(l);
  } else if (kind === 'orrery') {
    const st = cyl(0.025, 0.025, 1.2, toon(0x5a3a22), 0.01, 6); st.position.y = -0.2; g.add(st);
    const hub = mesh(new THREE.SphereGeometry(0.08, 10, 8), glowMat(0xffd36b, 2.2), 0); hub.position.y = 0.45; g.add(hub);
    for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(0.16 + i * 0.07, 0.008, 4, 24), toon(0xb08a3e), 0); r.position.y = 0.45; r.rotation.x = Math.PI / 2 + i * 0.5; g.add(r); const pl = mesh(new THREE.SphereGeometry(0.025, 6, 5), glowMat(i === 1 ? 0x6ff3ff : 0xffb070, 1.8), 0); pl.position.set(0.16 + i * 0.07, 0.45, 0); g.add(pl); }
  } else if (kind === 'shears') {
    for (const sx of [-1, 1]) { const b = box(0.04, 0.9, 0.02, toon(0x9aa0a8, { emissive: 0x111111 }), 0.01); b.position.set(sx * 0.05, 0.3, 0); b.rotation.z = sx * 0.12; g.add(b); }
  } else if (kind === 'fan') {
    const f = mesh(new THREE.CircleGeometry(0.4, 16, 0, Math.PI), toon(0xf0d8e8, { emissive: 0x302030, ei: .6 }), 0); f.material.side = THREE.DoubleSide; f.position.y = 0.2; g.add(f);
  } else if (kind === 'maptube') {
    const t = cyl(0.05, 0.05, 0.6, toon(0x5a3a22), 0.01, 8); t.rotation.z = 0.3; g.add(t);
  } else if (kind === 'quill') {
    const q = mesh(new THREE.ConeGeometry(0.05, 0.9, 6), toon(0x111111), 0.01); q.position.y = 0.1; g.add(q);
  }
  return g;
}

// ---------- creatures ----------
function unclaimed() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: Math.random() * 10, anim: 'idle', creature: 'unclaimed', animT: 0, flash: 0 };
  const caseM = toon(0x5a3a22), trim = toon(0x2a1a10);
  const base = box(0.9, 0.38, 0.55, caseM, 0.03); base.position.y = 0.25; root.add(base);
  const lid = new THREE.Group(); lid.position.set(0, 0.44, -0.27); root.add(lid);
  const lidM = box(0.9, 0.12, 0.55, caseM, 0.03); lidM.position.set(0, 0.06, 0.27); lid.add(lidM);
  const teethM = toon(0xe8e0c8);
  for (let i = -3; i <= 3; i++) { const t = mesh(new THREE.ConeGeometry(0.035, 0.1, 5), teethM, 0); t.position.set(i * 0.11, -0.03, 0.5); t.rotation.x = Math.PI; lid.add(t); const t2 = mesh(new THREE.ConeGeometry(0.035, 0.1, 5), teethM, 0); t2.position.set(i * 0.11 + 0.05, 0.47, 0.25); root.add(t2); }
  const strap = box(0.08, 0.52, 0.6, trim, 0.01); strap.position.set(0.25, 0.3, 0); root.add(strap);
  const handle = mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 10, Math.PI), trim, 0.01); handle.position.set(0, 0.5, 0); root.add(handle);
  const em = glowMat(0xffa040, 2); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), em); e.position.set(sx * 0.18, 0.4, 0.29); root.add(e); }
  const tag = box(0.12, 0.08, 0.01, toon(0xe8dcc0), 0); tag.position.set(-0.3, 0.2, 0.29); root.add(tag);
  rig.parts.lid = lid; rig.height = 0.6;
  return rig;
}
function moth() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: Math.random() * 10, anim: 'idle', creature: 'moth', animT: 0, flash: 0 };
  const body = capsule(0.11, 0.35, toon(0x4a3a2e), 0.03); body.rotation.x = Math.PI / 2; body.position.y = 1.4; root.add(body);
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#d8cdb2'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#7a6a52'; for (let y = 6; y < 64; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
  g.fillStyle = '#2a1e18'; g.beginPath(); g.arc(40, 30, 9, 0, 7); g.fill(); g.fillStyle = '#ff9a40'; g.beginPath(); g.arc(40, 30, 3, 0, 7); g.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const wm = new THREE.MeshToonMaterial({ map: tex, gradientMap: grad(), side: THREE.DoubleSide });
  const wings = [];
  for (const sx of [-1, 1]) for (const fz of [0, 1]) {
    const piv = new THREE.Group(); piv.position.set(0, 1.42, fz ? -0.1 : 0.08); root.add(piv);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.6, fz ? 0.35 : 0.45), wm); w.position.x = sx * 0.32; w.rotation.x = -Math.PI / 2; piv.add(w); w.castShadow = true;
    wings.push({ piv, sx });
  }
  const ey = glowMat(0x9fffd0, 2); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), ey); e.position.set(sx * 0.06, 1.44, 0.24); root.add(e); }
  rig.parts.wings = wings; rig.parts.body = body; rig.height = 1.6;
  return rig;
}
function automaton() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: 0, anim: 'idle', creature: 'automaton', animT: 0, flash: 0 };
  const brass = toon(0xb08a3e, { emissive: 0x2a1a05, ei: .4 }), dark = toon(0x3a3028);
  const body = box(1.1, 1.2, 0.9, brass, 0.03); body.position.y = 1.4; root.add(body);
  const grille = box(0.7, 0.3, 0.05, dark, 0); grille.position.set(0, 1.6, 0.46); root.add(grille);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), glowMat(0x6ff3ff, 2.5)); eye.position.set(0, 1.62, 0.48); root.add(eye);
  const shield = box(1.3, 1.1, 0.12, toon(0x8a6a2e, { emissive: 0x1a1005 }), 0.03); shield.position.set(0, 1.2, 0.68); root.add(shield);
  const seal = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), toon(0x7a1a10), 0); seal.rotation.x = Math.PI / 2; seal.position.set(0, 1.25, 0.75); root.add(seal);
  const armP = new THREE.Group(); armP.position.set(0, 2.0, 0); root.add(armP);
  const arm = box(0.25, 0.25, 1.1, dark, 0.02); arm.position.z = 0.4; armP.add(arm);
  const stamp = cyl(0.42, 0.42, 0.35, toon(0x5a1a10), 0.03); stamp.position.set(0, -0.15, 0.95); armP.add(stamp);
  const legs = [];
  for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.35, 0.8, 0); root.add(l); const lm = box(0.25, 0.85, 0.3, dark, 0.02); lm.position.y = -0.4; l.add(lm); legs.push(l); }
  rig.parts = { armP, legs, body }; rig.height = 2.4;
  return rig;
}
function reconciler() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: 0, anim: 'idle', creature: 'reconciler', animT: 0, flash: 0 };
  const iron = toon(0x3c3530), brass = toon(0xa07a36, { emissive: 0x2a1a05, ei: .5 }), rust = toon(0x6a3a22);
  const hull = new THREE.Group(); hull.position.y = 3.2; root.add(hull); rig.parts.hull = hull;
  const boiler = cyl(1.3, 1.3, 4.2, rust, 0.02, 18); boiler.rotation.x = Math.PI / 2; hull.add(boiler);
  for (let i = -2; i <= 2; i++) { const r = cyl(1.34, 1.34, 0.12, brass, 0.0, 18); r.rotation.x = Math.PI / 2; r.position.z = i * 0.9; hull.add(r); }
  const front = cyl(1.15, 1.15, 0.2, iron, 0.02, 18); front.rotation.x = Math.PI / 2; front.position.z = 2.15; hull.add(front);
  const grate = new THREE.Mesh(new THREE.CircleGeometry(0.6, 18), glowMat(0xff6a20, 2.4)); grate.position.z = 2.27; hull.add(grate); rig.parts.grate = grate;
  const chim = cyl(0.3, 0.38, 1.8, iron, 0.02); chim.position.set(0, 1.8, 1.2); hull.add(chim);
  const chim2 = cyl(0.22, 0.28, 1.3, iron, 0.02); chim2.position.set(0.6, 1.5, -0.8); hull.add(chim2);
  // cab with Zuben
  const cab = box(1.6, 1.3, 1.4, iron, 0.02); cab.position.set(0, 1.4, -1.2); hull.add(cab);
  const win = box(1.2, 0.5, 0.05, glowMat(0xffd28a, 1.3), 0); win.position.set(0, 1.55, -0.48); hull.add(win);
  const zuben = humanoid({ height: 1.7, coat: 0x1f4a36, coat2: 0x163426, skin: 0xd9c8b0, face: { specs: true, brow: '#222', browTilt: -2 }, specs: true, tie: 0x111111, hat: null, hair: 0x2a2420 });
  zuben.root.position.set(0, 0.75, -0.6); zuben.root.scale.setScalar(0.8); hull.add(zuben.root); rig.parts.zuben = zuben;
  // scale pans on the front
  const beam = box(3.6, 0.08, 0.08, brass, 0.01); beam.position.set(0, 1.0, 2.4); hull.add(beam); rig.parts.beam = beam;
  const pans = [];
  for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 1.7, 1.0, 2.4); hull.add(p); const ch = cyl(0.01, 0.01, 1.0, iron, 0, 4); ch.position.y = -0.5; p.add(ch); const pan = cyl(0.55, 0.35, 0.12, brass, 0.02, 16); pan.position.y = -1.0; p.add(pan); pans.push(p); }
  rig.parts.pans = pans;
  // four legs
  const legs = [];
  const legPos = [[-1.5, 1.5], [1.5, 1.5], [-1.5, -1.5], [1.5, -1.5]];
  for (const [lx, lz] of legPos) {
    const hip = new THREE.Group(); hip.position.set(lx, 2.6, lz); root.add(hip);
    const th = box(0.45, 1.6, 0.45, iron, 0.02); th.position.y = -0.7; hip.add(th);
    const gear = mesh(new THREE.TorusGeometry(0.35, 0.09, 6, 12), brass, 0.01); gear.rotation.y = Math.PI / 2; hip.add(gear);
    const knee = new THREE.Group(); knee.position.y = -1.5; hip.add(knee);
    const sh = box(0.35, 1.4, 0.35, rust, 0.02); sh.position.y = -0.6; knee.add(sh);
    const foot = cyl(0.45, 0.55, 0.25, iron, 0.02); foot.position.y = -1.25; knee.add(foot);
    const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 5), glowMat(0x6ff3ff, 2.8)); arc.position.set(0.25, -0.6, 0); knee.add(arc);
    legs.push({ hip, knee, phase: (lx > 0) !== (lz > 0) ? Math.PI : 0 });
  }
  rig.parts.legs = legs; rig.height = 6.5;
  return rig;
}

function wisp() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: Math.random() * 10, anim: 'idle', creature: 'wisp', animT: 0, flash: 0 };
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), glowMat(0x9fd8ff, 2.6)); core.position.y = 1.5; root.add(core);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), new THREE.MeshBasicMaterial({ color: 0x6ff3ff, wireframe: true, transparent: true, opacity: 0.55 })); core.add(shell);
  const rings = [];
  for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62 + i * 0.16, 0.018, 6, 30), glowMat(i ? 0xffffff : 0x6ff3ff, 1.6)); r.rotation.x = Math.PI / 2 + i * 0.7; core.add(r); rings.push(r); }
  rig.parts = { core, shell, rings }; rig.height = 1.9; return rig;
}
function dog() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: Math.random() * 10, anim: 'idle', creature: 'dog', animT: 0, flash: 0 };
  const fur = toon(0xf4f0e8, { emissive: 0x201c18, ei: .3 }), dark = toon(0x2a2422);
  const body = mesh(new THREE.CapsuleGeometry(0.17, 0.42, 4, 10), fur, 0.02); body.rotation.z = Math.PI / 2; body.position.y = 0.36; root.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.52, 0.32); root.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.14, 12, 10), fur, 0.02); head.add(skull);
  const snout = mesh(new THREE.CapsuleGeometry(0.06, 0.1, 3, 8), fur, 0.015); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.03, 0.14); head.add(snout);
  const nose = mesh(new THREE.SphereGeometry(0.03, 6, 5), dark, 0); nose.position.set(0, -0.02, 0.24); head.add(nose);
  for (const sx of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(0.05, 0.12, 5), fur, 0.01); ear.position.set(sx * 0.08, 0.12, -0.02); ear.rotation.z = sx * -0.5; head.add(ear); const eye = mesh(new THREE.SphereGeometry(0.018, 6, 5), dark, 0); eye.position.set(sx * 0.055, 0.03, 0.12); head.add(eye); }
  const legs = []; for (const [x, z] of [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]]) { const l = new THREE.Group(); l.position.set(x, 0.3, z); const m = mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.3, 6), fur, 0.01); m.position.y = -0.15; l.add(m); root.add(l); legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, 0.45, -0.3); const tm = mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 5), fur, 0.01); tm.position.y = 0.1; tail.add(tm); tail.rotation.x = -0.7; root.add(tail);
  const collar = mesh(new THREE.TorusGeometry(0.1, 0.02, 5, 16), toon(0x8a2a2a), 0); collar.position.set(0, 0.47, 0.24); collar.rotation.x = 1.2; root.add(collar);
  rig.parts = { head, legs, tail, body }; rig.height = 0.7; return rig;
}
function refractor() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: Math.random() * 10, anim: 'idle', creature: 'wisp', animT: 0, flash: 0 };
  const core = new THREE.Group(); core.position.y = 1.6; root.add(core);
  const lens = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 20), new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, transmission: 0.6, roughness: 0.05, transparent: true, opacity: 0.7 }), 0); lens.rotation.x = Math.PI / 2; core.add(lens);
  const rim = mesh(new THREE.TorusGeometry(0.36, 0.04, 6, 24), toon(0xb08a3e, { emissive: 0x2a1a05, ei: .5 }), 0); core.add(rim);
  const shell = mesh(new THREE.SphereGeometry(0.08, 8, 6), glowMat(0xfff0b0, 2.4), 0); core.add(shell);
  const rings = [rim, mesh(new THREE.TorusGeometry(0.5, 0.012, 4, 30), glowMat(0xfff0b0, 1.4), 0)]; core.add(rings[1]);
  rig.parts = { core, shell, rings }; rig.height = 2; return rig;
}
function quietEngine() {
  const root = new THREE.Group(); const rig = { root, parts: {}, t: 0, anim: 'idle', creature: 'quietEngine', animT: 0, flash: 0 };
  const wood = toon(0x3a2418), brass = toon(0xb08a3e, { emissive: 0x2a1a05, ei: .5 }), pale = toon(0xd8d0e8, { emissive: 0x302840, ei: .6 });
  const base = box(4.4, 1.6, 2.6, wood, 0.02); base.position.y = 0.8; root.add(base);
  const console_ = box(3.6, 0.5, 1.2, brass, 0.02); console_.position.set(0, 1.85, 0.9); console_.rotation.x = -0.3; root.add(console_);
  const pipes = [];
  for (let i = 0; i < 11; i++) { const h = 2.2 + Math.sin(i / 10 * Math.PI) * 2.6; const p = cyl(0.13, 0.15, h, brass, 0.015, 10); p.position.set(-2 + i * 0.4, 1.6 + h / 2, -0.5); root.add(p); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10), glowMat(0xd8c8ff, 2)); m.position.y = -h / 2 + 0.5; p.add(m); pipes.push({ p, h }); }
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), glowMat(0xb8a8ff, 2.2)); mouth.position.set(0, 1.1, 1.31); root.add(mouth);
  const veil = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xb8a8ff, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
  veil.position.y = 1.6; root.add(veil);
  const jars = []; for (let i = 0; i < 6; i++) { const j = cyl(0.14, 0.14, 0.34, pale, 0.01, 10); j.position.set(-1.8 + i * 0.72, 1.75, 1.15); root.add(j); jars.push(j); }
  rig.parts = { pipes, mouth, veil, jars }; rig.height = 6; return rig;
}

// ---------- catalogue of character looks ----------
export const LOOKS = {
  sirius: { name: 'Sirius', height: 1.8, coat: 0x6b5236, coat2: 0x4a3a28, skin: 0xd8bfa4, long: true, flare: 1.1, hat: 'flatcap', hatColor: 0x5a4a38, badge: true, glow: 0x6ff3ff, trousers: 0x3a3028, shirt: 0xd8cfbe, face: { tired: true, stubble: true, brow: '#4a3a2a', browTilt: 2, thin: true }, weapon: 'hook' },
  capella: { name: 'Capella', height: 1.7, coat: 0x5e5a3e, coat2: 0x47432e, skin: 0xd6b096, overalls: true, belt: true, hat: 'goggles', hatColor: 0x5c5536, hair: 0x6a4a2a, bun: true, shirtV: true, shirt: 0x8a8670, gloves: 0x8a7a62, face: { brow: '#4a3020', lip: '#8a4a40' }, weapon: 'persuader', broad: 1.08 },
  capella_fade: { name: 'Capella', height: 1.7, coat: 0x5e5a3e, skin: 0xe9e1cc, overalls: true, belt: true, hat: 'goggles', hatColor: 0x5c5536, skull: true, weapon: 'persuader', broad: 1.08 },
  algol: { name: 'Algol', height: 1.82, coat: 0x3a3836, coat2: 0x2a2826, skin: 0xdcc8b4, long: 'short', hair: 0x2c2a28, specs: true, tie: 0x2a2420, shirt: 0xe6e0d2, face: { specs: true, brow: '#2a2420', browTilt: -1 }, weapon: 'ledger' },
  enforcer: { name: 'Audit Enforcer', height: 1.85, coat: 0x232b3a, coat2: 0x1a202c, skull: true, hat: 'fedora', hatColor: 0x1a1a1e, specs: true, tie: 0x0c0c0c, badge: true, gloves: 0x3a2a20, face: { eyeGlow: '#ff6a5a' }, weapon: 'baton', long: 'short' },
  procyon: { name: 'Auditor Procyon', height: 2.0, coat: 0x2a2f3e, coat2: 0x1c2030, skull: true, hat: 'fedora', hatColor: 0x2a2a30, specs: true, tie: 0x5a1010, badge: true, long: true, gloves: 0x111111, face: { eyeGlow: '#ff8a40' }, weapon: 'cane' },
  gienah: { name: 'Repossessor Gienah', height: 2.8, coat: 0x141416, coat2: 0x0c0c0e, beak: true, long: true, flare: 1.3, hat: 'hood', hatColor: 0x0c0c0e, gloves: 0x111111, weapon: 'quill', broad: 1.2 },
  fomalhaut: { name: 'Fomalhaut', height: 1.78, coat: 0x2b3542, coat2: 0x1f2832, skin: 0xd4b49a, hat: 'conductor', hatColor: 0x1f2832, badge: true, long: 'short', face: { tired: true, stubble: true, brow: '#8a8a8a' }, tie: 0x1a1a1a },
  menkar: { name: 'Stationmaster Menkar', height: 1.92, broad: 1.3, coat: 0x2a2018, coat2: 0x1a140e, skin: 0xd0b29a, hat: 'peaked', hatColor: 0x2a2018, badge: true, long: true, face: { brow: '#555', browTilt: -3 }, tie: 0x7a1a10 },
  gacrux: { name: 'Mrs Gacrux', height: 1.62, broad: 1.15, coat: 0x8a2e28, coat2: 0x6a2420, skin: 0xd8b8a0, long: true, flare: 1.4, hair: 0xb8b0a8, bun: true, shirt: 0xe8e0d0, face: { smile: true, lip: '#9a4a4a' } },
  mira: { name: 'Mira', height: 1.25, coat: 0xc9a43a, coat2: 0xa8862a, skin: 0xe0c4ac, long: 'short', hat: 'hood', hatColor: 0xc9a43a, face: { brow: '#5a3a24' }, trousers: 0x3a4a5a },
  zaurak: { name: 'Zaurak', height: 1.7, coat: 0x4a4a3a, skin: 0xd8c4b0, hat: 'visor', hair: 0x9a9a9a, specs: true, face: { specs: true, tired: true }, tie: 0x3a2a20 },
  antares: { name: 'Antares', height: 2.35, broad: 1.45, coat: 0x4a1c16, coat2: 0x34120e, skin: 0xc07a60, long: true, hair: 0x2a1a14, face: { brow: '#2a1410', smile: false }, tie: 0x111111, glow: 0xff5a30 },
  schamali: { name: 'Inspector Zubeneschamali', height: 1.75, coat: 0x1f4a36, coat2: 0x163426, skin: 0xd9c8b0, hat: 'peaked', hatColor: 0x163426, specs: true, face: { specs: true, brow: '#222' }, long: true, badge: true, tie: 0x111111 },
  mirfak: { name: 'Mirfak', height: 1.86, coat: 0x1e2a4a, coat2: 0x141e36, skin: 0xe0ccb8, hat: 'peaked', capScale: 1.35, hatColor: 0x141e36, badge: true, face: { brow: '#5a4030', browTilt: 3 }, tie: 0x2a3a6a, weapon: 'clipboard', glow: 0x8ab0ff },
  lighterman: { name: 'Lighterman', height: 1.76, coat: 0x3a3a3e, skin: 0xc8b0a0, hat: 'flatcap', hatColor: 0x2a2a2e, scarf: 0x7a2a20, face: { tired: true, stubble: true } },
  mizar: { name: 'Junior archivist', height: 1.68, coat: 0x3a3a52, coat2: 0x2a2a3e, skin: 0xe0ccbc, hair: 0x1a1414, bun: true, long: 'short', specs: true, face: { specs: true, brow: '#1a1414' }, scarf: 0x6a6a8a },
  commuter: { name: 'Passenger', height: 1.75, coat: 0x4a4a52, skin: 0xd0c0b0, hat: 'fedora', hatColor: 0x2a2a30, translucent: true, long: 'short' },
  commuter2: { name: 'Passenger', height: 1.65, coat: 0x5a4a52, skin: 0xd0c0b0, hair: 0x6a5a4a, bun: true, translucent: true, long: true },
  sadalsuud: { name: 'Sadalsuud', height: 1.8, coat: 0x2a2a3a, skull: true, hat: null, tie: 0x5a1010, long: true },
  vela: { name: 'Vela', height: 1.72, coat: 0x4a2a3e, coat2: 0x361e2c, skin: 0xc89a80, long: true, flare: 1.3, hat: 'goggles', hatColor: 0x2a1a24, hair: 0x1a1010, scarf: 0xc9a35a, face: { smile: true, brow: '#1a1010', lip: '#7a2a3a' }, weapon: 'maptube', gloves: 0x2a1a1a },
  adhara: { name: 'Mother Adhara', height: 1.8, coat: 0xd8d4e0, coat2: 0xbcb6cc, skin: 0xd8c4b8, long: true, flare: 1.5, hat: 'hood', hatColor: 0xe8e4f0, glow: 0xb8a8ff, face: { smile: true, brow: '#8a8090', tired: true }, weapon: 'censer' },
  acolyte: { name: 'Choir Acolyte', height: 1.78, coat: 0xa8a0bc, coat2: 0x8a829e, skull: true, long: true, flare: 1.4, hat: 'hood', hatColor: 0xc8c0d8, glow: 0xb8a8ff, face: { eyeGlow: '#c8b8ff' }, weapon: 'censer' },
  fence: { name: 'Penumbra fence', height: 1.95, broad: 1.35, coat: 0x3a1e1a, coat2: 0x2a1410, skin: 0xb88a70, hat: 'flatcap', hatColor: 0x1a1010, scarf: 0x6a1a1a, face: { stubble: true, brow: '#1a1010', browTilt: -3 }, weapon: 'wrench', gloves: 0x1a1414 },
  lumen: { name: 'Lumen Combine guard', height: 1.9, broad: 1.2, coat: 0x6a5a2a, coat2: 0x4a3e1c, skull: true, hat: 'hardhat', hatColor: 0xd8a030, badge: true, face: { eyeGlow: '#ffb040' }, weapon: 'baton', gloves: 0x2a2a2a },
  striker: { name: 'Striker', height: 1.78, coat: 0x4a3e32, skin: 0xc49a80, hat: 'hardhat', hatColor: 0x8a2a20, overalls: true, scarf: 0x8a2a20, face: { stubble: true, tired: true } },
  rigel: { name: 'Head Auditor Rigel', height: 2.7, broad: 1.6, coat: 0xd89a28, coat2: 0xa87418, skin: 0xd0b8a0, hat: 'hardhat', hatColor: 0xe8e0d0, long: 'short', badge: true, glow: 0xa0c8ff, tie: 0x111111, face: { brow: '#444', browTilt: -4 }, weapon: 'wrench', gloves: 0x3a3a3a },
  alnitak: { name: 'Chairwoman Alnitak', height: 1.85, coat: 0x1a1a22, coat2: 0x0e0e14, skin: 0xe0ccc0, long: true, flare: 1.2, hat: 'fedora', hatColor: 0x0e0e14, hair: 0xc8c8c8, scarf: 0xb03020, face: { brow: '#888', browTilt: -2, lip: '#8a2a2a' }, glow: 0xff5a30 },
  eta: { name: 'Eta Carinae', height: 1.64, coat: 0x2e3a5a, coat2: 0x222c46, skin: 0xe8d0c0, long: true, flare: 1.2, hair: 0xb8441e, bun: false, scarf: 0x8a2a2a, specs: true, face: { specs: true, brow: '#8a3010', lip: '#9a4a4a', smile: true }, weapon: 'orrery', gloves: 0x3a2a20, glow: 0xffd36b },
  polaris: { name: 'Commissioner Polaris', height: 2.25, coat: 0x1a2440, coat2: 0x121a30, skin: 0xe8e4ee, long: true, flare: 1.0, hat: 'peaked', hatColor: 0x0e1424, badge: true, tie: 0xd8dce8, gloves: 0xe8e8f0, glow: 0xffffff, face: { brow: '#bbb', browTilt: -2 }, broad: 1.15 },
  keeper: { name: 'The Lighthouse Keeper', height: 2.45, broad: 1.4, coat: 0x2a3a46, coat2: 0x1e2a34, skin: 0xb8b0a0, long: true, hat: 'hood', hatColor: 0x1e2a34, scarf: 0xe8e0d0, weapon: 'hook', glow: 0xfff0b0, gloves: 0x2a2a2a, face: { tired: true, stubble: true, brow: '#888' } },
  first_clerk: { name: 'First Clerk', height: 1.75, coat: 0x4a4436, coat2: 0x3a3428, skin: 0xd8c8a0, long: 'short', specs: true, hat: 'visor', hair: 0xd8d0c0, tie: 0x2a2418, shirt: 0xe8dcc0, glow: 0xffd890, face: { specs: true, tired: true, brow: '#ccc' }, translucent: true },
  achernar: { name: 'First Clerk Achernar', height: 2.4, coat: 0x3a3226, coat2: 0x2a2418, skin: 0xe0d0a8, long: true, flare: 1.5, hat: 'peaked', capScale: 1.2, hatColor: 0x1a1610, specs: true, badge: true, tie: 0x8a6a2e, gloves: 0xd8c8a0, glow: 0xffd890, face: { specs: true, tired: true, brow: '#ddd', browTilt: 2 }, broad: 1.2, weapon: 'clipboard' },
  stilled: { name: 'Stilled Bailiff', height: 1.95, coat: 0x5a6a7a, coat2: 0x3a4a5a, skull: true, hat: 'fedora', hatColor: 0x2a3440, specs: true, tie: 0x1a2a3a, badge: true, gloves: 0x2a3440, face: { eyeGlow: '#6ff3ff' }, weapon: 'baton', long: true },
  peer: { name: 'Peer of the Fixed Stars', height: 2.05, coat: 0x2a1a2a, coat2: 0x1a101a, skin: 0xe8dcd8, long: true, flare: 1.2, hat: 'fedora', hatColor: 0x1a101a, gloves: 0xe8e8f0, tie: 0x8a1a1a, glow: 0xffe8c0, face: { brow: '#aaa', browTilt: -2 }, broad: 1.1 },
  compiled: { name: 'Compiled Auditor', height: 1.9, coat: 0x1a2a3a, coat2: 0x102030, skull: true, hat: 'peaked', hatColor: 0x0a1420, specs: true, tie: 0x6ff3ff, badge: true, gloves: 0x0a0a0a, face: { eyeGlow: '#6ff3ff' }, weapon: 'cane', long: 'short', glow: 0x6ff3ff },
  maia: { name: 'Maia of the Seven', height: 2.1, coat: 0xe8d0e0, coat2: 0xc8a8c0, skin: 0xf0e0e4, long: true, flare: 1.6, hair: 0xf0f0f8, bun: true, glow: 0xffc8f0, weapon: 'fan', face: { smile: true, lip: '#c86a8a', brow: '#ccc' } },
  redactor: { name: 'Registry Redactor', height: 1.88, coat: 0x2a2a30, coat2: 0x1a1a20, skull: true, hat: 'visor', hatColor: 0x111111, tie: 0x3a0a0a, badge: true, weapon: 'quill', gloves: 0x111111 },
  pruner: { name: 'Bureau Pruner', height: 1.95, coat: 0x2a3a22, coat2: 0x1e2a18, skull: true, hat: 'hardhat', hatColor: 0x3a4a2a, overalls: true, weapon: 'shears', gloves: 0x222222 },
  guest: { name: 'Resort Guest', height: 1.74, coat: 0xe8e0c8, coat2: 0xd8d0b8, skin: 0xe8c8b0, hat: 'fedora', hatColor: 0xf0e8d8, shirt: 0xf8f0e8, face: { smile: true } },
  lighterman: { name: 'Lighterman', height: 1.82, coat: 0x3a4652, coat2: 0x2a343e, skin: 0xc0a088, hat: 'flatcap', hatColor: 0x2a2a2a, scarf: 0x8a6a3a, face: { stubble: true, tired: true } },
  librarian: { name: 'Unfiled Librarian', height: 1.7, coat: 0x4a3a2a, coat2: 0x3a2a1a, skin: 0xe0d0c0, specs: true, hair: 0x8a8a8a, bun: true, face: { specs: true }, weapon: 'ledger' },
  shade: { name: 'A life that didn\'t happen', height: 1.5, coat: 0x8aa8c8, coat2: 0x6a88a8, skin: 0xc8d8f0, long: 'short', hat: 'hood', hatColor: 0x8aa8c8, glow: 0x9fd8ff, face: { smile: false } },
  steward: { name: 'Shop steward Nashira', height: 1.66, coat: 0x5a4a32, skin: 0x9a6a50, hat: 'hardhat', hatColor: 0x8a2a20, overalls: true, hair: 0x1a1010, bun: true, face: { brow: '#1a1010', smile: true }, weapon: 'clipboard' },
  union: { name: 'Union man', height: 1.8, coat: 0x4a3e32, skin: 0xc8a890, hat: 'flatcap', hatColor: 0x3a2e24, overalls: true, face: { stubble: true } },
};

export function buildModel(key) {
  if (key === 'unclaimed') return unclaimed();
  if (key === 'moth') return moth();
  if (key === 'automaton') return automaton();
  if (key === 'reconciler') return reconciler();
  if (key === 'wisp') return wisp();
  if (key === 'quietEngine') return quietEngine();
  if (key === 'gomeisa' || key === 'dog') return dog();
  if (key === 'refractor') return refractor();
  const look = LOOKS[key] || LOOKS.commuter;
  const rig = humanoid(look);
  if (look.weapon) {
    const w = weaponModel(look.weapon);
    rig.parts.armR.grip.add(w); rig.weapon = w;
    if (look.weapon === 'hook') { rig.staff = true; }
    if (look.weapon === 'persuader') { rig.weaponRest = 2.0; w.position.y = -0.02; }
    if (look.weapon === 'ledger') { const pen = cyl(0.012, 0.012, 0.18, toon(0x111111), 0, 6); rig.parts.armL.grip.add(pen); w.position.set(0.05, -0.1, 0.03); w.rotation.y = Math.PI / 2; }
  }
  return rig;
}

// ---------- procedural animation ----------
// state: idle|walk|run|attack|heavy|guard|dodge|hit|sit|down|talk|cast|lunge|stamp|fly
export function animate(rig, dt, state, speed = 0) {
  rig.t += dt;
  if (rig.anim !== state) { rig.anim = state; rig.animT = 0; } else rig.animT += dt;
  const t = rig.t, a = rig.animT, P = rig.parts;
  if (rig.creature === 'unclaimed') {
    const open = state === 'attack' || state === 'lunge' ? Math.abs(Math.sin(a * 14)) * 0.9 : state === 'idle' ? 0.02 : 0.15 + Math.abs(Math.sin(t * 9)) * 0.25;
    P.lid.rotation.x = -open;
    rig.root.children[0].position.y = 0.25 + (state === 'walk' || state === 'run' ? Math.abs(Math.sin(t * 12)) * 0.12 : 0);
    return;
  }
  if (rig.creature === 'moth') {
    for (const w of P.wings) w.piv.rotation.z = w.sx * (Math.sin(t * 18) * 0.7 + 0.2);
    P.body.position.y = 1.4 + Math.sin(t * 3) * 0.15;
    return;
  }
  if (rig.creature === 'automaton') {
    const lift = state === 'stamp' ? (a < 1.6 ? -Math.min(1, a / 1.2) * 1.2 : 0.6) : Math.sin(t * 2) * 0.05;
    P.armP.rotation.x = lift;
    P.legs.forEach((l, i) => l.rotation.x = (state === 'walk' ? Math.sin(t * 5 + i * Math.PI) * 0.35 : 0));
    return;
  }
  if (rig.creature === 'reconciler') {
    const walking = state === 'walk' || state === 'run';
    P.legs.forEach(l => { const ph = t * 3 + l.phase; l.hip.rotation.x = walking ? Math.sin(ph) * 0.35 : Math.sin(t * 0.8 + l.phase) * 0.04; l.knee.rotation.x = walking ? Math.max(0, Math.sin(ph + 1)) * 0.5 : 0.05; });
    P.hull.position.y = 3.2 + (walking ? Math.abs(Math.sin(t * 3)) * 0.18 : Math.sin(t * 1.4) * 0.06) + (state === 'stamp' ? -Math.sin(Math.min(a, 1) * Math.PI) * 0.6 : 0);
    const tilt = rig.balance || 0;
    P.beam.rotation.z = tilt * 0.25; P.pans[0].position.y = 1.0 - tilt * 0.4; P.pans[1].position.y = 1.0 + tilt * 0.4;
    P.grate.material.color.setScalar(1.6 + Math.sin(t * 6) * 0.5).multiply(new THREE.Color(0xff6a20));
    animate(P.zuben, dt, state === 'idle' ? 'talk' : 'idle');
    return;
  }
  if (rig.creature === 'dog') {
    const moving = state === 'walk' || state === 'run'; const f = state === 'run' ? 16 : 11;
    P.legs.forEach((l, i) => l.rotation.x = moving ? Math.sin(t * f + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.6 : 0);
    P.tail.rotation.z = Math.sin(t * (state === 'attack' ? 22 : 9)) * 0.6; P.head.rotation.x = state === 'attack' || state === 'cast' ? -Math.sin(a * 14) * 0.3 : Math.sin(t * 1.3) * 0.05;
    P.body.position.y = 0.36 + (moving ? Math.abs(Math.sin(t * f)) * 0.04 : 0); return;
  }
  if (rig.creature === 'wisp') {
    P.core.position.y = 1.5 + Math.sin(t * 2.4) * 0.25; P.core.rotation.y = t * 1.5; P.rings[0].rotation.z = t * 2; P.rings[1].rotation.y = t * 2.6;
    const s = state === 'attack' || state === 'lunge' ? 1 + Math.sin(a * 30) * 0.15 : 1; P.shell.scale.setScalar(s);
    return;
  }
  if (rig.creature === 'quietEngine') {
    P.pipes.forEach((q, i) => { q.p.scale.set(1, 1 + Math.sin(t * 2 + i * 0.7) * 0.03 + (state === 'stamp' || state === 'attack' ? Math.sin(a * 12 + i) * 0.06 : 0), 1); });
    P.mouth.scale.setScalar(1 + Math.sin(t * 3) * 0.06 + (state === 'attack' ? 0.3 : 0));
    const hush = rig.hush ?? 1; P.veil.visible = hush > 0.05; P.veil.scale.setScalar(rig.hushR || 7); P.veil.material.opacity = 0.07 * hush + Math.sin(t * 2) * 0.01;
    return;
  }
  // humanoid
  const L = P.legL, R = P.legR, AL = P.armL, AR = P.armR;
  let hipY = 0, lean = 0, armSwing = 0, legSwing = 0, kneeBend = 0, torsoTwist = 0;
  const base = (rig.height || 1.8) / 1.8 * 0.95;
  if (state === 'walk' || state === 'run') {
    const f = state === 'run' ? 11 : 7.5; const amp = state === 'run' ? 0.75 : 0.45;
    const ph = t * f;
    legSwing = Math.sin(ph) * amp; armSwing = -Math.sin(ph) * amp * 0.8; kneeBend = Math.max(0, -Math.cos(ph)) * amp;
    hipY = Math.abs(Math.cos(ph)) * 0.05; lean = state === 'run' ? 0.18 : 0.06; torsoTwist = Math.sin(ph) * 0.1;
    if (rig.opts?.limp) { hipY += Math.max(0, Math.sin(ph)) * 0.04; }
  } else if (state === 'idle' || state === 'talk') {
    armSwing = Math.sin(t * 1.3) * 0.03; hipY = Math.sin(t * 1.6) * 0.008;
  }
  // remember where every joint was, so changes of state flow instead of snapping
  const J = rig.joints || (rig.joints = [P.hips, P.torso, P.head, L.hp, L.kn, R.hp, R.kn, AL.sh, AL.el, AR.sh, AR.el]);
  if (!rig.was) rig.was = J.map(() => null); const wasY = rig.wasY ?? base; if (rig.weapon) { rig.weapon.rotation.x = rig.weaponRest ?? 0; rig.weapon.rotation.z = 0; }
  P.hips.position.y = base + hipY; P.hips.rotation.set(0, 0, 0);
  P.torso.rotation.set(lean + (state === 'idle' ? Math.sin(t * 1.6) * 0.012 : 0), torsoTwist, 0);
  L.hp.rotation.x = legSwing; R.hp.rotation.x = -legSwing;
  { const ph = t * (state === 'run' ? 11 : 7.5), mv = state === 'walk' || state === 'run', am = state === 'run' ? 1.25 : 0.75; L.kn.rotation.x = mv ? 0.08 + Math.max(0, Math.sin(ph + 0.2 - Math.PI * 0.5) * 0.4 + Math.cos(ph + 0.2 - Math.PI) * 0.5 + 0.1) * am : 0.04; R.kn.rotation.x = mv ? 0.08 + Math.max(0, -Math.sin(ph + 0.2 - Math.PI * 0.5) * 0.4 - Math.cos(ph + 0.2 - Math.PI) * 0.5 + 0.1) * am : 0.04; if (!mv) { L.hp.rotation.set(-0.05, -0.12, -0.05); R.hp.rotation.set(0.04, 0.16, 0.05); } else { L.hp.rotation.y = L.hp.rotation.z = R.hp.rotation.y = R.hp.rotation.z = 0; } }
  AL.sh.rotation.set(armSwing, 0, -0.17); AR.sh.rotation.set(-armSwing, 0, 0.17);
  AL.el.rotation.x = P.case?.visible ? -0.06 : -0.25; AR.el.rotation.x = -0.25;
  if (rig.staff && !['attack', 'heavy', 'cast', 'guard', 'dodge', 'hit', 'down', 'sit'].includes(state)) { AR.sh.rotation.set(-0.38 - armSwing * 0.3, 0, 0.2); AR.el.rotation.x = -0.75; rig.weapon.rotation.set(1.13 - lean + armSwing * 0.3, 0, -0.17); }
  P.head.rotation.set(0, 0, 0);
  // overlays
  if (state === 'attack' || state === 'heavy' || state === 'cast') {
    const dur = state === 'heavy' ? 0.6 : 0.35, k = Math.min(1, a / dur);
    const wind = k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65;
    AR.sh.rotation.set(-1.9 * wind - (k > 0.35 ? -0.6 + (1 - k) : 0), 0, 0.2 + (state === 'heavy' ? 0.5 * wind : 0));
    AR.el.rotation.x = -0.6 * wind;
    P.torso.rotation.y = (k < 0.35 ? -0.5 * wind : 0.6 * (1 - k));
    if (state === 'cast') { AL.sh.rotation.set(-1.4, 0, -0.3); AR.sh.rotation.set(-1.4, 0, 0.3); }
  } else if (state === 'guard') {
    AR.sh.rotation.set(-1.2, 0, -0.5); AL.sh.rotation.set(-1.2, 0, 0.5); AR.el.rotation.x = -1.2; AL.el.rotation.x = -1.2; P.torso.rotation.x = 0.12;
  } else if (state === 'dodge') {
    P.torso.rotation.x = 0.6; P.hips.position.y = base * 0.75; L.hp.rotation.x = -0.8; R.hp.rotation.x = 0.6; L.kn.rotation.x = 1.2; R.kn.rotation.x = 1.0;
  } else if (state === 'hit') {
    P.torso.rotation.x = -0.35 * Math.max(0, 1 - a * 3); P.head.rotation.x = -0.3 * Math.max(0, 1 - a * 3);
  } else if (state === 'sit') {
    P.hips.position.y = base * 0.54; L.hp.rotation.x = -1.5; R.hp.rotation.x = -1.5; L.kn.rotation.x = 1.5; R.kn.rotation.x = 1.5; AL.sh.rotation.x = -0.4; AR.sh.rotation.x = -0.4;
  } else if (state === 'down') {
    P.hips.position.y = 0.17; P.hips.rotation.x = -1.5; L.hp.rotation.set(0.05, 0, -0.12); R.hp.rotation.set(-0.35, 0, 0.16); R.kn.rotation.x = 0.6; AL.sh.rotation.set(0.1, 0, -0.9); AR.sh.rotation.set(-0.3, 0, 0.7);
  } else if (state === 'talk') {
    AR.sh.rotation.x = -0.4 + Math.sin(t * 3) * 0.15; AR.el.rotation.x = -0.9; P.head.rotation.y = Math.sin(t * 0.7) * 0.15;
  }
  const k = Math.min(1, dt * (state === 'attack' || state === 'heavy' || state === 'hit' || state === 'dodge' ? 30 : 14));
  J.forEach((j, i) => { const w = rig.was[i], q = j.rotation; if (w) q.set(w[0] + (q.x - w[0]) * k, w[1] + (q.y - w[1]) * k, w[2] + (q.z - w[2]) * k); rig.was[i] = [q.x, q.y, q.z]; });
  P.hips.position.y = rig.wasY = wasY + (P.hips.position.y - wasY) * k;
  // each coat tail follows the leg beneath it, trailing a little when it runs
  for (const c of P.tails || []) { const leg = c.side < 0 ? L.hp : R.hp; const x = leg.rotation.x; c.piv.rotation.x = (x < 0 ? x * 0.72 : x * 0.6) + lean * 0.5 + Math.sin(t * 2.1 + c.side) * 0.012; c.piv.rotation.z = c.side * (0.02 + Math.abs(x) * 0.05); }
  if (rig.opts?.flicker) { rig.root.visible = Math.sin(t * 7) + Math.sin(t * 2.3) > -1.6; }
}

// Flash white when hit (cheap: scale pulse + emissive on first mesh materials).
export function hitFlash(rig) { rig.flash = 0.18; }
export function updateFlash(rig, dt) {
  if (rig.flash > 0) { rig.flash -= dt; const s = 1 + Math.max(0, rig.flash) * 0.4; rig.root.scale.set(s * (rig.baseScale || 1), (rig.baseScale || 1) / s * 1.0 + 0.0, s * (rig.baseScale || 1)); if (rig.flash <= 0) rig.root.scale.setScalar(rig.baseScale || 1); }
}
