// The Star-Die: a brass-framed icosahedron rolled with real rigid-body physics on the survey table.
// Used only for Audit Checks, Contradiction Gambits, Timeline Bleed and Hazard Collisions.
// Scout (read the outcomes), Rig (a Notarized Favor weights one glyph), Execute (throw; press Stop
// to make it settle where it is, Nudge once with the Chronometer). The top face is read, not rolled for.
import * as THREE from 'three';
import { $, esc, clamp } from '../core/util.js';
import { S } from '../core/state.js';
import { sfx } from '../core/audio.js';
import { I } from '../core/input.js';
import { TEX } from '../render/textures.js';

export const GLYPHS = {
  conjunction: { name: 'Conjunction', sym: '☌', n: 3, col: '#ffd36b' },
  eclipse: { name: 'Eclipse', sym: '◐', n: 3, col: '#c8c8d8' },
  parallax: { name: 'Parallax', sym: '⋈', n: 4, col: '#8ff' },
  redaction: { name: 'Redaction', sym: '▇', n: 3, col: '#ff6a5a' },
  drift: { name: 'Drift', sym: '≈', n: 4, col: '#9fd8ff' },
  quorum: { name: 'Quorum', sym: '⁂', n: 3, col: '#bfffb0' },
};
const FACE_GLYPH = []; for (const [k, g] of Object.entries(GLYPHS)) for (let i = 0; i < g.n; i++) FACE_GLYPH.push(k);
// shuffle deterministically so same glyphs aren't adjacent
for (let i = FACE_GLYPH.length - 1; i > 0; i--) { const j = (i * 7 + 3) % (i + 1); [FACE_GLYPH[i], FACE_GLYPH[j]] = [FACE_GLYPH[j], FACE_GLYPH[i]]; }

let R = null; // renderer bundle
function setup() {
  if (R) return R;
  const canvas = $('die-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.shadowMap.enabled = true; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0c0e);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100); cam.position.set(0, 11, 8.5); cam.lookAt(0, 0, 0.6);
  scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x302010, 0.7));
  const lamp = new THREE.SpotLight(0xffd8a0, 260, 30, 0.7, 0.5); lamp.position.set(-4, 12, 4); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); scene.add(lamp);
  const cyan = new THREE.PointLight(0x6ff3ff, 12, 12); cyan.position.set(3, 3, -2); scene.add(cyan);
  // table: survey papers on dark wood
  const wood = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: TEX.planks?.() || null, color: 0x3a2a1c, roughness: 0.8 })); wood.rotation.x = -Math.PI / 2; wood.receiveShadow = true; scene.add(wood);
  for (const [x, z, r, s] of [[-1.5, 0.5, 0.2, 7], [2.2, -0.8, -0.15, 6], [0.3, 2.6, 0.05, 5]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.72), new THREE.MeshStandardMaterial({ map: surveyTex(), roughness: 0.95 })); p.rotation.x = -Math.PI / 2; p.rotation.z = r; p.position.set(x, 0.005 + Math.random() * 0.004, z); p.receiveShadow = true; scene.add(p);
  }
  // pocket chronometer beside the papers
  const chrono = new THREE.Group();
  const caseM = new THREE.MeshStandardMaterial({ color: 0xb8893a, metalness: 0.9, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.25, 32), caseM); body.castShadow = true; chrono.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.78, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.4 })); face.rotation.x = -Math.PI / 2; face.position.y = 0.13; chrono.add(face);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20), caseM); ring.position.set(0, 0, -1.05); chrono.add(ring);
  chrono.position.set(4.2, 0.13, 1.6); chrono.rotation.y = -0.4; scene.add(chrono);
  // the die
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const pos = geo.attributes.position; const faces = [];
  for (let f = 0; f < 20; f++) {
    const a = new THREE.Vector3().fromBufferAttribute(pos, f * 3), b = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 1), c = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 2);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize(); const ctr = a.clone().add(b).add(c).divideScalar(3);
    faces.push({ n, c: ctr, glyph: FACE_GLYPH[f] });
  }
  const verts = []; for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i); if (!verts.some(u => u.distanceToSquared(v) < 1e-6)) verts.push(v); }
  const die = new THREE.Group();
  const glass = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x0d1a22, metalness: 0.1, roughness: 0.08, transmission: 0, clearcoat: 1, transparent: true, opacity: 0.94 })); glass.castShadow = true; die.add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xd8a84a })); die.add(edges);
  const frame = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 0), new THREE.MeshStandardMaterial({ color: 0xc9953a, metalness: 0.95, roughness: 0.3, wireframe: true })); die.add(frame);
  const glyphTex = {}; for (const k of Object.keys(GLYPHS)) glyphTex[k] = glyphCanvas(k);
  for (const f of faces) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: glyphTex[f.glyph], transparent: true, depthWrite: false, toneMapped: false }));
    p.position.copy(f.c).addScaledVector(f.n, 0.012); p.lookAt(f.c.clone().add(f.n)); die.add(p); f.mesh = p;
  }
  scene.add(die);
  R = { renderer, scene, cam, die, faces, verts, canvas };
  addEventListener('resize', resize); resize();
  return R;
}
function resize() { if (!R) return; const w = innerWidth, h = innerHeight; R.renderer.setSize(w, h, false); R.cam.aspect = w / h; R.cam.fov = w < h ? 60 : 42; R.cam.updateProjectionMatrix(); }
function glyphCanvas(k) {
  const g = GLYPHS[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = g.col; x.shadowColor = '#6ff3ff'; x.shadowBlur = 14; x.font = '72px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(g.sym, 64, 60);
  x.shadowBlur = 0; x.font = '600 17px sans-serif'; x.fillStyle = '#9fe8ff'; x.fillText(g.name.toUpperCase(), 64, 108);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function surveyTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 368; const x = c.getContext('2d');
  x.fillStyle = '#d9ccaa'; x.fillRect(0, 0, 512, 368); x.strokeStyle = '#8a7a5a55';
  for (let i = 0; i < 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 368); x.stroke(); } for (let i = 0; i < 368; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
  x.strokeStyle = '#2a6a7a'; x.fillStyle = '#2a6a7a'; x.lineWidth = 2;
  const pts = []; for (let i = 0; i < 9; i++) pts.push([40 + Math.random() * 430, 30 + Math.random() * 300]);
  x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); for (const [a, b] of pts) { x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); }
  x.fillStyle = '#4a3a22'; x.font = '18px serif'; x.fillText('REGISTRY OF REMAINING LIGHT · SURVEY ' + Math.floor(Math.random() * 900 + 100), 20, 350);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function clockTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#efe4c8'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.fillStyle = '#2a2116'; x.font = '22px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1], 128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); }
  x.strokeStyle = '#2a2116'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.stroke(); x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 128 - 80); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- rigid body ----------
const GRAV = -26, BOUND = 4.6, E_REST = 0.42, MU = 0.35, MASS = 1, INERTIA = 0.4;
function topFace(q) { let best = null, bd = -2; for (const f of R.faces) { const n = f.n.clone().applyQuaternion(q); if (n.y > bd) { bd = n.y; best = f; } } return best; }
function stepBody(b, dt, opts) {
  b.vel.y += GRAV * dt;
  if (opts.rig && b.pos.y < 2.2) { // a weighted die: a gentle torque turns the rigged glyph upward as it rolls
    let best = null, bd = -2; for (const f of R.faces) if (f.glyph === opts.rig) { const n = f.n.clone().applyQuaternion(b.q); if (n.y > bd) { bd = n.y; best = n; } }
    if (best) b.w.addScaledVector(new THREE.Vector3().crossVectors(best, new THREE.Vector3(0, 1, 0)), 9 * dt);
  }
  if (opts.brake) { b.vel.multiplyScalar(Math.pow(0.02, dt)); b.w.multiplyScalar(Math.pow(0.01, dt)); }
  b.pos.addScaledVector(b.vel, dt);
  const wq = new THREE.Quaternion(b.w.x * dt * 0.5, b.w.y * dt * 0.5, b.w.z * dt * 0.5, 0).multiply(b.q);
  b.q.x += wq.x; b.q.y += wq.y; b.q.z += wq.z; b.q.w += wq.w; b.q.normalize();
  let hit = 0;
  const planes = [[new THREE.Vector3(0, 1, 0), 0], [new THREE.Vector3(1, 0, 0), -BOUND], [new THREE.Vector3(-1, 0, 0), -BOUND], [new THREE.Vector3(0, 0, 1), -BOUND], [new THREE.Vector3(0, 0, -1), -BOUND]];
  for (const v of R.verts) {
    const r = v.clone().applyQuaternion(b.q); const p = r.clone().add(b.pos);
    for (const [n, d] of planes) {
      const pen = d - p.dot(n); if (pen <= 0) continue;
      b.pos.addScaledVector(n, pen * 0.8);
      const vp = b.vel.clone().add(new THREE.Vector3().crossVectors(b.w, r));
      const vn = vp.dot(n); if (vn >= 0) continue;
      const rxn = new THREE.Vector3().crossVectors(r, n);
      const j = -(1 + E_REST) * vn / (1 / MASS + rxn.lengthSq() / INERTIA);
      b.vel.addScaledVector(n, j / MASS); b.w.addScaledVector(rxn, j / INERTIA);
      const vt = vp.clone().addScaledVector(n, -vn); const vtl = vt.length();
      if (vtl > 1e-4) { const t = vt.divideScalar(vtl); const rxt = new THREE.Vector3().crossVectors(r, t); const jt = Math.min(MU * j, vtl / (1 / MASS + rxt.lengthSq() / INERTIA)); b.vel.addScaledVector(t, -jt / MASS); b.w.addScaledVector(rxt, -jt / INERTIA); }
      if (Math.abs(vn) > 1.5) hit = Math.max(hit, Math.abs(vn));
    }
  }
  b.w.multiplyScalar(Math.pow(0.6, dt));
  return hit;
}

// rollDie({kind, desc, outcomes: {glyph: text}}) -> Promise<glyph>
export function rollDie(o) {
  setup(); const el = $('die'); el.classList.remove('hidden'); resize();
  const bankMax = 1 + (S.d.party.includes('algol') ? (S.d.chars.algol.skills.includes('a_bank') ? 1 : 0) : 0);
  let rig = null, phase = 'scout', nudges = 1, brake = false, settleT = 0, result = null, banked = false;
  const b = { pos: new THREE.Vector3(-3.6, 3.2, 3.2), vel: new THREE.Vector3(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 0.8, 0.2)), w: new THREE.Vector3() };
  $('die-title').textContent = o.kind || 'Audit Check'; $('die-desc').textContent = o.desc || '';
  const faces = () => { $('die-faces').innerHTML = Object.entries(GLYPHS).map(([k, g]) => `<span class="${rig === k ? 'rig' : ''}" title="${esc(o.outcomes[k] || '')}"><b style="color:${g.col}">${g.sym}</b> ${g.name} ×${g.n}: ${esc(o.outcomes[k] || 'nothing')}</span>`).join(''); };
  faces(); $('die-result').textContent = '';
  return new Promise(res => {
    const ctl = $('die-controls');
    const controls = () => {
      if (phase === 'scout') {
        ctl.innerHTML = `<button id="dz-throw">Throw the die</button>${S.d.money.favor && !rig ? '<button id="dz-rig">Rig a glyph (1 Favor)</button>' : ''}${S.d.banked.length ? S.d.banked.map((g, i) => `<button data-bk="${i}">Spend banked ${GLYPHS[g].name}</button>`).join('') : ''}`;
        $('dz-throw').onclick = throwIt;
        const rg = $('dz-rig'); if (rg) rg.onclick = () => { ctl.innerHTML = Object.entries(GLYPHS).map(([k, g]) => `<button data-rg="${k}">${g.sym} ${g.name}</button>`).join(''); for (const x of ctl.querySelectorAll('[data-rg]')) x.onclick = () => { if (S.pay('favor', 1, 'rig')) { rig = x.dataset.rg; sfx('stamp'); faces(); } controls(); }; };
        for (const x of ctl.querySelectorAll('[data-bk]')) x.onclick = () => { const g = S.d.banked[+x.dataset.bk]; S.do({ t: 'bank', use: g }, 'bank'); result = g; phase = 'done'; showResult(); };
      } else if (phase === 'rolling') {
        ctl.innerHTML = `<button id="dz-stop">Stop</button>${nudges ? '<button id="dz-nudge">Nudge (Chronometer)</button>' : ''}`;
        $('dz-stop').onclick = () => { brake = true; sfx('ui'); };
        const nb = $('dz-nudge'); if (nb) nb.onclick = () => { nudges--; b.vel.y += 7; b.w.add(new THREE.Vector3((Math.random() - .5) * 14, (Math.random() - .5) * 6, (Math.random() - .5) * 14)); sfx('rewind'); controls(); };
      } else if (phase === 'done') {
        const good = ['conjunction', 'quorum'].includes(result);
        ctl.innerHTML = `<button id="dz-ok">Accept</button>${good && !banked && S.d.banked.length < bankMax ? '<button id="dz-bank">Bank it for later (this check gets nothing)</button>' : ''}`;
        $('dz-ok').onclick = close;
        const bk = $('dz-bank'); if (bk) bk.onclick = () => { S.do({ t: 'bank', add: result }, 'bank'); banked = true; sfx('stamp'); $('die-result').textContent = `${GLYPHS[result].name} banked. This check passes as an Eclipse.`; result = 'eclipse'; controls(); };
      }
    };
    const throwIt = () => {
      phase = 'rolling'; sfx('dice');
      b.pos.set(-3.4, 3.4, 3.0); b.vel.set(9 + Math.random() * 4, 2 + Math.random() * 2, -6 - Math.random() * 3);
      b.w.set((Math.random() - .5) * 30, (Math.random() - .5) * 20, (Math.random() - .5) * 30); controls();
    };
    const showResult = () => { const g = GLYPHS[result]; $('die-result').innerHTML = `${g.sym} ${g.name}: ${esc(o.outcomes[result] || 'Nothing happens.')}`; sfx(['conjunction', 'quorum'].includes(result) ? 'level' : result === 'redaction' ? 'wrong' : 'settle'); controls(); };
    const close = () => { cancelAnimationFrame(raf); el.classList.add('hidden'); clearInterval(kiv); res(result); };
    const kiv = setInterval(() => { if (I.pressed('confirm') || I.pressed('interact')) { if (phase === 'scout') throwIt(); else if (phase === 'rolling') brake = true; else if (phase === 'done') close(); } }, 16);
    let last = performance.now(), raf = 0;
    const loop = now => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (phase === 'rolling') {
        let hit = 0; for (let i = 0; i < 6; i++) hit = Math.max(hit, stepBody(b, dt / 6, { rig, brake }));
        if (hit > 2) sfx('dice', clamp(hit / 12, 0.15, 0.8));
        const slow = b.vel.length() < 0.25 && b.w.length() < 0.4 && b.pos.y < 1.2;
        settleT = slow ? settleT + dt : 0;
        if (settleT > 0.35) { phase = 'done'; result = topFace(b.q).glyph; showResult(); }
      }
      if (phase === 'scout') { b.q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(dt * 0.6, dt * 0.9, 0))); }
      R.die.position.copy(b.pos); R.die.quaternion.copy(b.q);
      if (phase === 'done' && result) { const f = R.faces.find(f => f.glyph === result); }
      if (!window.__G?.blind) R.renderer.render(R.scene, R.cam);
      raf = requestAnimationFrame(loop);
    };
    controls(); raf = requestAnimationFrame(loop);
  });
}
