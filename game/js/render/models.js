// Procedural, cel-shaded characters and creatures. Every model is built from code:
// a jointed rig (hips, torso, head, arms, legs, coat skirt) with toon materials and an
// inverted-hull outline, animated procedurally (walk, run, swing, guard, dodge, hit, sit, down).
import * as THREE from 'three';
import { clothMaps } from './textures.js';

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
const skinMat = c => toon(c, { plain: true, rough: 0.62 });
const leather = c => toon(c, { plain: true, rough: 0.45 });
const brassMat = () => toon(0xb08a44, { metal: 1, rough: 0.3 });
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x0a0806, side: THREE.BackSide });
export function glowMat(color, i = 2.2) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i), toneMapped: false }); }

function mesh(geo, mat, outline = 0.025, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow; m.receiveShadow = false;
  if (outline > 0) {
    const o = new THREE.Mesh(geo, outlineMat);
    o.scale.setScalar(1 + outline * 1.1);
    o.castShadow = false;
    m.add(o);
  }
  return m;
}
const capsule = (r, l, mat, o) => mesh(new THREE.CapsuleGeometry(r, l, 4, 10), mat, o);
const box = (w, h, d, mat, o = 0.02) => mesh(new THREE.BoxGeometry(w, h, d), mat, o);
const sph = (r, mat, o = 0.02, ws = 16, hs = 12) => mesh(new THREE.SphereGeometry(r, ws, hs), mat, o);
const cyl = (r1, r2, h, mat, o = 0.02, s = 14) => mesh(new THREE.CylinderGeometry(r1, r2, h, s), mat, o);

// Face texture drawn on a canvas and wrapped on the head (sphere front = u 0.25).
function faceTex(f) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = f.skin; g.fillRect(0, 0, 256, 128);
  const cx = 64, cy = 64;
  if (f.skull) {
    g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#1a1210';
    g.beginPath(); g.ellipse(cx - 13, cy - 4, 9, 11, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx + 13, cy - 4, 9, 11, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx - 4, cy + 14); g.lineTo(cx + 4, cy + 14); g.fill();
    g.fillStyle = '#d7ceb6'; g.fillRect(cx - 14, cy + 20, 28, 8);
    g.strokeStyle = '#3a2a20'; g.lineWidth = 1.2;
    for (let i = -12; i <= 12; i += 4) { g.beginPath(); g.moveTo(cx + i, cy + 20); g.lineTo(cx + i, cy + 28); g.stroke(); }
    if (f.eyeGlow) { g.fillStyle = f.eyeGlow; g.beginPath(); g.arc(cx - 13, cy - 3, 2.5, 0, 7); g.arc(cx + 13, cy - 3, 2.5, 0, 7); g.fill(); }
  } else {
    // cheeks / shading
    const grd = g.createRadialGradient(cx, cy + 10, 4, cx, cy + 6, 46); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(60,30,20,.25)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    if (f.stubble) { g.fillStyle = 'rgba(60,50,40,.28)'; g.beginPath(); g.ellipse(cx, cy + 20, 20, 12, 0, 0, 7); g.fill(); }
    // eyes
    g.fillStyle = '#f4efe6';
    g.beginPath(); g.ellipse(cx - 11, cy - 2, 6, f.tired ? 3 : 4, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx + 11, cy - 2, 6, f.tired ? 3 : 4, 0, 0, 7); g.fill();
    g.fillStyle = f.eye || '#3a2a1e';
    g.beginPath(); g.arc(cx - 10, cy - 1.5, 2.8, 0, 7); g.arc(cx + 12, cy - 1.5, 2.8, 0, 7); g.fill();
    if (f.tired) { g.strokeStyle = 'rgba(70,40,40,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(cx - 11, cy + 3, 6, 0.2, 2.9); g.stroke(); g.beginPath(); g.arc(cx + 11, cy + 3, 6, 0.2, 2.9); g.stroke(); }
    // brows
    g.strokeStyle = f.brow || '#3a2a1e'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 17, cy - 9 + (f.browTilt || 0)); g.lineTo(cx - 5, cy - 10); g.stroke();
    g.beginPath(); g.moveTo(cx + 5, cy - 10); g.lineTo(cx + 17, cy - 9 + (f.browTilt || 0)); g.stroke();
    // nose and mouth
    g.strokeStyle = 'rgba(90,50,40,.6)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx + 1, cy + 1); g.lineTo(cx + 3, cy + 11); g.lineTo(cx - 1, cy + 12); g.stroke();
    g.strokeStyle = f.lip || '#7a3e34'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(cx - 8, cy + 20); g.quadraticCurveTo(cx, cy + (f.smile ? 24 : 19), cx + 8, cy + 20); g.stroke();
    if (f.thin) { g.fillStyle = 'rgba(40,20,20,.18)'; g.fillRect(cx - 24, cy + 4, 8, 16); g.fillRect(cx + 16, cy + 4, 8, 16); }
  }
  if (f.specs) { g.strokeStyle = '#2a2418'; g.lineWidth = 2; g.beginPath(); g.arc(cx - 11, cy - 2, 8, 0, 7); g.stroke(); g.beginPath(); g.arc(cx + 11, cy - 2, 8, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 3, cy - 3); g.lineTo(cx + 3, cy - 3); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ---------- humanoid ----------
export function humanoid(o) {
  const H = o.height || 1.8, s = H / 1.8;
  const root = new THREE.Group(); root.name = o.name || 'humanoid';
  const rig = { root, parts: {}, opts: o, t: Math.random() * 10, anim: 'idle', animT: 0, flash: 0 };
  const coatM = toon(o.coat ?? 0x554433), coat2 = toon(o.coat2 ?? 0x3b2f24), skinM = skinMat(o.skin ?? 0xd8c0a8);
  const trouserM = toon(o.trousers ?? 0x2b2622), shoeM = leather(0x1a1512), shirtM = toon(o.shirt ?? 0xd8d0be);

  const hips = new THREE.Group(); hips.position.y = 0.95 * s; root.add(hips); rig.parts.hips = hips;
  const torso = new THREE.Group(); hips.add(torso); rig.parts.torso = torso;
  const chestW = (o.broad || 1) * 0.42 * s;
  const tp = [[0.5, 0], [0.52, 0.08], [0.56, 0.2], [0.62, 0.34], [0.66, 0.46], [0.66, 0.54], [0.6, 0.62], [0.42, 0.68], [0.2, 0.72], [0, 0.73]].map(([r, y]) => new THREE.Vector2(chestW * r * 1.05, y * s));
  const chest = mesh(new THREE.LatheGeometry(tp, 20), coatM, 0.02); chest.scale.z = 0.62; chest.position.y = 0.0; torso.add(chest);
  for (const sx of [-1, 1]) { const sh = sph(chestW * 0.2, coatM, 0.02); sh.position.set(sx * chestW * 0.64, 0.6 * s, 0); sh.scale.set(1.1, 0.8, 1); torso.add(sh); }
  if (!o.overalls && !o.skull && o.lapels !== false) { // collar and lapels
    const col = mesh(new THREE.TorusGeometry(0.085 * s, 0.03 * s, 6, 14, Math.PI * 1.3), coat2, 0.01); col.rotation.set(Math.PI / 2 + 0.25, 0, Math.PI * 0.85); col.position.set(0, 0.69 * s, -0.01); torso.add(col);
    for (const sx of [-1, 1]) { const lp = box(0.07 * s, 0.24 * s, 0.02, coat2, 0.008); lp.position.set(sx * 0.07 * s, 0.53 * s, chestW * 0.37); lp.rotation.set(-0.1, sx * 0.25, sx * 0.28); torso.add(lp); }
  }
  if (o.long || o.buttons) for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.014 * s, 8, 6), brassMat()); b.position.set(chestW * 0.1, (0.42 - i * 0.12) * s, chestW * 0.4); torso.add(b); }
  if (o.long && o.long !== 'short') { const bl = cyl(chestW * 0.6, chestW * 0.6, 0.06 * s, coat2, 0.008); bl.scale.z = 0.64; bl.position.y = 0.1 * s; torso.add(bl); }
  if (o.shirtV !== false) { const v = box(0.12 * s, 0.32 * s, 0.05, shirtM, 0); v.position.set(0, 0.5 * s, chestW * 0.36); v.rotation.x = -0.05; torso.add(v); if (o.tie) { const tie = box(0.05 * s, 0.26 * s, 0.03, toon(o.tie), 0); tie.position.set(0, 0.47 * s, chestW * 0.4); torso.add(tie); } }
  // lapels / badge / constellation glow
  if (o.badge) { const b = box(0.1 * s, 0.06 * s, 0.03, toon(0xc9a35a, { emissive: 0x6a4a10, ei: .6 }), 0); b.position.set(chestW * 0.45, 0.55 * s, chestW * 0.33); torso.add(b); }
  if (o.glow) {
    const gm = glowMat(o.glow, 2.4);
    for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.012 * s, 6, 4), gm); d.position.set((i - 2) * 0.045 * s, 0.68 * s + Math.sin(i * 1.7) * 0.02, chestW * 0.27); torso.add(d); }
  }
  // coat skirt (lathe) for long coats
  if (o.long) {
    const pts = []; const L = (o.long === 'short' ? 0.35 : 0.62) * s;
    for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(chestW * (0.58 + t * 0.32 * (o.flare || 1)), -t * L)); }
    const skirtGeo = new THREE.LatheGeometry(pts, 18, 0, Math.PI * 2);
    const skirt = mesh(skirtGeo, coatM, 0.012); skirt.scale.z = 0.7; skirt.position.y = 0.1 * s; hips.add(skirt); rig.parts.skirt = skirt;
    skirtGeo.computeVertexNormals(); skirt.material = coatM.clone(); skirt.material.side = THREE.DoubleSide;
  } else {
    const belly = capsule(chestW * 0.55, 0.12 * s, o.overalls ? coatM : trouserM); belly.scale.z = 0.65; belly.position.y = 0.05 * s; hips.add(belly);
  }
  if (o.belt) { const bt = cyl(chestW * 0.58, chestW * 0.58, 0.07 * s, toon(0x4a3220), 0.01); bt.scale.z = 0.66; bt.position.y = 0.08 * s; hips.add(bt); const buckle = box(0.07, 0.06, 0.02, glowMat(0x6ff3ff, 1.6), 0); buckle.position.set(0, 0.08 * s, chestW * 0.4); hips.add(buckle); }
  // neck + head
  const neck = cyl(0.06 * s, 0.07 * s, 0.12 * s, o.skull ? skinMat(0xcfc6b0) : skinM, 0.01); neck.position.y = 0.7 * s; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 0.86 * s; torso.add(head); rig.parts.head = head;
  const faceM = new THREE.MeshStandardMaterial({ map: faceTex({ skin: '#' + new THREE.Color(o.skin ?? 0xd8c0a8).getHexString(), ...o.face, skull: o.skull, specs: o.specs }), roughness: o.skull ? 0.7 : 0.6, color: o.skull ? 0xcfc6b0 : 0xffffff }); faceM.envMapIntensity = 0.3;
  const skullR = 0.135 * s * (o.headScale || 1);
  const hm = sph(skullR, faceM, 0.03, 24, 16); hm.scale.set(0.92, 1.1, 1); head.add(hm);
  if (!o.skull && !o.beak) {
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022 * s, 0.06 * s, 8), skinM); nose.rotation.x = Math.PI / 2 + 0.25; nose.position.set(0, -0.012 * s, skullR * 1.0); head.add(nose);
    for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 8, 6), skinM); ear.scale.set(0.45, 1, 0.8); ear.position.set(sx * skullR * 0.9, -0.005, 0); head.add(ear); }
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(skullR * 0.78, 16, 10), faceM); jaw.scale.set(0.95, 0.75, 0.95); jaw.position.set(0, -0.05 * s, 0.015); head.add(jaw);
  }
  if (o.skull) { const jaw = box(0.14 * s, 0.05 * s, 0.1 * s, skinMat(0xc4bba4), 0.01); jaw.position.set(0, -0.12 * s, 0.04); head.add(jaw); }
  if (o.hair) { const hr = sph(skullR * 1.03, toon(o.hair), 0.01); hr.scale.set(0.95, 0.75, 1.02); hr.position.set(0, 0.04 * s, -0.02); head.add(hr); }
  if (o.bun) { const bn = sph(0.06 * s, toon(o.hair || 0x5a3a24), 0.01); bn.position.set(0, 0.02, -0.14 * s); head.add(bn); }
  // hats
  const hatM = toon(o.hatColor ?? 0x4a3d30);
  if (o.hat === 'flatcap') {
    const cap = sph(skullR * 1.08, hatM, 0.02); cap.scale.set(1, 0.45, 1.08); cap.position.set(0, 0.09 * s, -0.005); head.add(cap);
    const brim = box(0.22 * s, 0.02, 0.1 * s, hatM, 0.01); brim.position.set(0, 0.07 * s, 0.14 * s); brim.rotation.x = 0.25; head.add(brim);
  } else if (o.hat === 'fedora') {
    const prof = [[0, 0.17], [0.06, 0.175], [0.1, 0.16], [0.125, 0.13], [0.135, 0.08], [0.14, 0.06], [0.19, 0.055], [0.25, 0.07], [0.262, 0.078]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
    const fh = mesh(new THREE.LatheGeometry(prof, 22), hatM, 0.015); fh.material = hatM.clone(); fh.material.side = THREE.DoubleSide; fh.scale.z = 1.08; fh.position.y = 0.035 * s; head.add(fh);
    const band = cyl(0.141 * s, 0.137 * s, 0.03 * s, toon(0x111111), 0); band.position.y = 0.11 * s; head.add(band);
  } else if (o.hat === 'peaked' || o.hat === 'conductor') {
    const crown = cyl(0.15 * s * (o.capScale || 1), 0.13 * s, 0.1 * s, hatM, 0.02); crown.position.y = 0.14 * s; head.add(crown);
    const peak = box(0.2 * s, 0.015, 0.11 * s, toon(0x111111), 0.01); peak.position.set(0, 0.1 * s, 0.14 * s); peak.rotation.x = 0.3; head.add(peak);
    const bd = box(0.06, 0.04, 0.01, toon(0xc9a35a, { emissive: 0x5a3a10, ei: .5 }), 0); bd.position.set(0, 0.15 * s, 0.145 * s * (o.capScale || 1)); head.add(bd);
  } else if (o.hat === 'goggles') {
    const cap = sph(skullR * 1.07, hatM, 0.02); cap.scale.set(1, 0.5, 1.05); cap.position.y = 0.08 * s; head.add(cap);
    const brim = box(0.2 * s, 0.02, 0.09 * s, hatM, 0.01); brim.position.set(0, 0.07 * s, 0.14 * s); brim.rotation.x = 0.2; head.add(brim);
    for (const sx of [-1, 1]) { const g = cyl(0.04 * s, 0.04 * s, 0.04, toon(0x8a6a2e, { emissive: 0x2a1a05 }), 0.01); g.rotation.x = Math.PI / 2; g.position.set(sx * 0.05 * s, 0.13 * s, 0.11 * s); head.add(g); const l = new THREE.Mesh(new THREE.CircleGeometry(0.03 * s, 12), glowMat(0x9ad8e8, 1.2)); l.position.set(sx * 0.05 * s, 0.13 * s, 0.132 * s); head.add(l); }
  } else if (o.hat === 'visor') {
    const v = cyl(0.15 * s, 0.15 * s, 0.03 * s, toon(0x2a5a3a, { transparent: true, opacity: .7 }), 0); v.position.set(0, 0.06 * s, 0.03); v.scale.z = 1.2; head.add(v);
  } else if (o.hat === 'hardhat') {
    const dome = sph(skullR * 1.12, hatM, 0.02); dome.scale.set(1, 0.62, 1.08); dome.position.y = 0.08 * s; head.add(dome);
    const brim = cyl(0.19 * s, 0.19 * s, 0.015, hatM, 0.01, 20); brim.position.y = 0.06 * s; brim.scale.z = 1.15; head.add(brim);
    const lampH = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.03 * s, 0.03, 10), glowMat(0xffd28a, 2.4)); lampH.rotation.x = Math.PI / 2; lampH.position.set(0, 0.12 * s, 0.15 * s); head.add(lampH);
  } else if (o.hat === 'hood') {
    const hd = sph(skullR * 1.18, hatM, 0.02); hd.scale.set(1, 1.05, 1.08); hd.position.set(0, 0.01, -0.02); head.add(hd);
  }
  if (o.beak) {
    const bk = mesh(new THREE.ConeGeometry(0.07 * s, 0.38 * s, 10), toon(0x1a1a1a, { emissive: 0x050505 }), 0.02); bk.rotation.x = Math.PI / 2; bk.position.set(0, -0.02, 0.27 * s); head.add(bk);
    const ey = glowMat(0xff5040, 2.5); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 8, 6), ey); e.position.set(sx * 0.06 * s, 0.03, 0.11 * s); head.add(e); }
    hm.material = toon(0x141414);
  }
  // arms
  function arm(side) {
    const sh = new THREE.Group(); sh.position.set(side * chestW * 0.78, 0.6 * s, 0); torso.add(sh);
    const up = capsule(0.065 * s * (o.broad || 1), 0.24 * s, coatM, 0.025); up.position.y = -0.15 * s; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.3 * s; sh.add(el);
    const lo = capsule(0.058 * s * (o.broad || 1), 0.22 * s, coatM, 0.025); lo.position.y = -0.13 * s; el.add(lo);
    const hm2 = o.gloves ? leather(o.gloves) : (o.skull ? skinMat(0xd8d0ba) : skinM);
    const hand = box(0.075 * s, 0.1 * s, 0.045 * s, hm2, 0.015); hand.position.y = -0.3 * s; el.add(hand);
    const thumb = capsule(0.014 * s, 0.035 * s, hm2, 0); thumb.position.set(-side * 0.035 * s, -0.28 * s, 0.025 * s); thumb.rotation.z = side * 0.6; el.add(thumb);
    const cuff = cyl(0.062 * s, 0.062 * s, 0.05 * s, coat2, 0.01); cuff.position.y = -0.24 * s; el.add(cuff);
    const grip = new THREE.Group(); grip.position.y = -0.3 * s; el.add(grip);
    return { sh, el, grip };
  }
  rig.parts.armL = arm(-1); rig.parts.armR = arm(1);
  // legs
  function leg(side) {
    const hp = new THREE.Group(); hp.position.set(side * 0.11 * s, 0, 0); hips.add(hp);
    const up = capsule(0.075 * s, 0.32 * s, o.overalls ? coatM : trouserM, 0.025); up.position.y = -0.2 * s; hp.add(up);
    const kn = new THREE.Group(); kn.position.y = -0.42 * s; hp.add(kn);
    const lo = capsule(0.065 * s, 0.32 * s, o.overalls ? coatM : trouserM, 0.025); lo.position.y = -0.2 * s; kn.add(lo);
    const ft = box(0.1 * s, 0.09 * s, 0.2 * s, shoeM, 0.015); ft.position.set(0, -0.43 * s, 0.03 * s); kn.add(ft);
    const toe = sph(0.052 * s, shoeM, 0.01); toe.scale.set(1, 0.8, 1); toe.position.set(0, -0.44 * s, 0.12 * s); kn.add(toe);
    const sole = box(0.11 * s, 0.025 * s, 0.25 * s, leather(0x0c0a08), 0); sole.position.set(0, -0.48 * s, 0.05 * s); kn.add(sole);
    return { hp, kn };
  }
  rig.parts.legL = leg(-1); rig.parts.legR = leg(1);
  if (o.scarf) { const sc = mesh(new THREE.TorusGeometry(0.09 * s, 0.035 * s, 6, 12), toon(o.scarf), 0.01); sc.rotation.x = Math.PI / 2; sc.position.y = 0.7 * s; torso.add(sc); }
  if (o.translucent) root.traverse(m => { if (m.isMesh && m.material !== outlineMat) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.55; m.material.depthWrite = false; } else if (m.isMesh) m.visible = false; });
  rig.height = H;
  return rig;
}

// ---------- props held ----------
export function weaponModel(kind) {
  const g = new THREE.Group();
  if (kind === 'hook' || kind === 'hook_jolt') {
    const pole = cyl(0.025, 0.025, 1.9, toon(0x2a2420), 0.015, 8); pole.position.y = -0.6; g.add(pole);
    const hk = mesh(new THREE.TorusGeometry(0.13, 0.022, 6, 14, Math.PI * 1.3), toon(0x3a3632), 0.015); hk.position.set(0.1, 0.38, 0); hk.rotation.z = -0.4; g.add(hk);
    const lampBody = box(0.16, 0.22, 0.16, toon(0x8a6a2e, { emissive: 0x2a1a05 }), 0.015); lampBody.position.set(0, 0.25, 0); g.add(lampBody);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.17), glowMat(kind === 'hook_jolt' ? 0xa0c8ff : 0x6ff3ff, 2.4)); glass.position.set(0, 0.25, 0); g.add(glass);
    g.userData.glass = glass;
  } else if (kind === 'persuader' || kind === 'frostpunch') {
    const body = cyl(0.07, 0.09, 0.75, toon(0x5a4a3a), 0.02, 10); body.position.y = 0.1; g.add(body);
    const head = cyl(0.13, 0.13, 0.28, toon(0x3a3632), 0.02, 10); head.rotation.z = Math.PI / 2; head.position.y = 0.5; g.add(head);
    const tip = mesh(new THREE.ConeGeometry(0.06, 0.2, 8), toon(0x9a9a9a), 0.01); tip.rotation.z = -Math.PI / 2; tip.position.set(0.24, 0.5, 0); g.add(tip);
    const gemCol = kind === 'frostpunch' ? 0x8ad8ff : 0x6ff3ff;
    for (let i = 0; i < 3; i++) { const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), glowMat(i === 1 ? 0xff8040 : gemCol, 2.6)); gm.position.set(0, 0.0 + i * 0.12, 0.08); g.add(gm); }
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
    if (look.weapon === 'hook') { w.rotation.x = 0.2; }
    if (look.weapon === 'persuader') { w.rotation.x = 0.3; w.position.y = -0.05; }
    if (look.weapon === 'ledger') { const pen = cyl(0.012, 0.012, 0.18, toon(0x111111), 0, 6); rig.parts.armL.grip.add(pen); w.position.set(0, 0, 0.05); }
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
  P.hips.position.y = base + hipY;
  P.torso.rotation.set(lean, torsoTwist, 0);
  L.hp.rotation.x = legSwing; R.hp.rotation.x = -legSwing;
  L.kn.rotation.x = legSwing > 0 ? kneeBend : 0.05; R.kn.rotation.x = legSwing < 0 ? kneeBend : 0.05;
  AL.sh.rotation.set(armSwing, 0, -0.08); AR.sh.rotation.set(-armSwing, 0, 0.08);
  AL.el.rotation.x = -0.25; AR.el.rotation.x = -0.25;
  P.head.rotation.set(0, 0, 0);
  if (P.skirt) { P.skirt.rotation.x = -lean * 0.6; P.skirt.scale.x = 1 + Math.abs(legSwing) * 0.08; }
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
    P.hips.position.y = base * 0.5; L.hp.rotation.x = -1.5; R.hp.rotation.x = -1.5; L.kn.rotation.x = 1.5; R.kn.rotation.x = 1.5; AL.sh.rotation.x = -0.4; AR.sh.rotation.x = -0.4;
  } else if (state === 'down') {
    P.hips.position.y = 0.18; P.torso.rotation.x = -1.45; L.hp.rotation.x = 0.1; R.hp.rotation.x = -0.1;
  } else if (state === 'talk') {
    AR.sh.rotation.x = -0.4 + Math.sin(t * 3) * 0.15; AR.el.rotation.x = -0.9; P.head.rotation.y = Math.sin(t * 0.7) * 0.15;
  }
  if (rig.opts?.flicker) { rig.root.visible = Math.sin(t * 7) + Math.sin(t * 2.3) > -1.6; }
}

// Flash white when hit (cheap: scale pulse + emissive on first mesh materials).
export function hitFlash(rig) { rig.flash = 0.18; }
export function updateFlash(rig, dt) {
  if (rig.flash > 0) { rig.flash -= dt; const s = 1 + Math.max(0, rig.flash) * 0.4; rig.root.scale.set(s * (rig.baseScale || 1), (rig.baseScale || 1) / s * 1.0 + 0.0, s * (rig.baseScale || 1)); if (rig.flash <= 0) rig.root.scale.setScalar(rig.baseScale || 1); }
}
