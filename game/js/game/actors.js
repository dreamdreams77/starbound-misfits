// Actors: party members, NPCs and enemies share one movement model (acceleration, gravity,
// stepping between layers, collision). The player controller drives whichever party member is active.
import * as THREE from 'three';
import { E } from '../render/engine.js';
import { buildModel, animate, updateFlash, glowMat, LOOKS } from '../render/models.js';
import { S } from '../core/state.js';
import { damp, dampAng, angTo, dist } from '../core/util.js';

export class Actor {
  constructor(o) {
    this.id = o.id; this.kind = o.kind; this.key = o.model;
    this.rig = buildModel(o.model);
    this.root = this.rig.root;
    this.pos = new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0);
    this.vel = new THREE.Vector3();
    this.rot = o.rot || 0; this.wantRot = this.rot;
    this.radius = o.radius ?? 0.42; this.speed = o.speed ?? 4.2;
    this.state = 'idle'; this.lock = 0; this.air = false; this.vy = 0;
    this.scale = o.scale || 1; this.rig.baseScale = this.scale; this.root.scale.setScalar(this.scale);
    if (this.rig.opts && o.flicker) this.rig.opts = { ...this.rig.opts, flicker: true };
    if (o.tint) this.root.traverse(m => { if (m.isMesh && m.material?.color && m.material.type === 'MeshToonMaterial' && !m.material.map) { m.material = m.material.clone(); m.material.color.lerp(new THREE.Color(o.tint), 0.5); } });
    E.scene.add(this.root);
    this.shadowBlob();
    this.sync();
  }
  shadowBlob() {
    const m = new THREE.Mesh(new THREE.CircleGeometry(this.radius * 1.4, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; E.scene.add(m); this.blob = m;
  }
  sync() {
    this.root.position.copy(this.pos); this.root.rotation.y = this.rot;
    if (this.blob) { this.blob.position.set(this.pos.x, (this.groundY ?? this.pos.y) + 0.03, this.pos.z); }
  }
  dispose() { E.scene.remove(this.root); if (this.blob) E.scene.remove(this.blob); }
  face(x, z, k = 12, dt = 1) { this.wantRot = angTo(this.pos.x, this.pos.z, x, z); }
  // Move with acceleration towards a desired planar velocity; handles layers and gravity.
  // slip: a walking player who clips a corner or a post is eased round it instead of stopping dead.
  step(dt, world, want, accel = 26, slip = false) {
    this.vel.x = damp(this.vel.x, want.x, accel * 0.25, dt);
    this.vel.z = damp(this.vel.z, want.z, accel * 0.25, dt);
    // short steps, so a dash on a slow phone can't jump clean over a wall
    const mx = this.vel.x * dt, mz = this.vel.z * dt, hops = world ? Math.max(1, Math.ceil(Math.hypot(mx, mz) / 0.2)) : 1;
    let nx = this.pos.x, nz = this.pos.z;
    if (!world) { nx += mx; nz += mz; }
    else {
      for (let i = 0; i < hops; i++) {
        // straight on if there is floor there; otherwise along the edge, one way or the other
        const r = [[mx, mz], [mx, 0], [0, mz]].map(([x, z]) => (x || z) && world.resolve(nx + x / hops, nz + z / hops, this.radius, this.pos.y)).find(q => q && world.groundAt(q.x, q.z, this.pos.y + 0.05, this.air ? 0.15 : 0.7) !== -Infinity);
        if (!r) break; nx = r.x; nz = r.z;
      }
      if (slip) { const s = this.wayRound(world, want, nx, nz, dt); if (s) { nx = s.x; nz = s.z; } }
      const ground = world.groundAt(nx, nz, this.pos.y + 0.05, this.air ? 0.15 : 0.7);
      this.groundY = ground;
      if (this.air || ground < this.pos.y - 0.08) {
        this.air = true; this.vy -= 18 * dt; this.pos.y += this.vy * dt;
        if (this.pos.y <= ground) { this.pos.y = ground; this.air = false; this.vy = 0; this.landed = true; }
      } else { this.pos.y = damp(this.pos.y, ground, 18, dt); }
    }
    this.pos.x = nx; this.pos.z = nz;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (sp > 0.3 && this.lock <= 0) this.wantRot = Math.atan2(this.vel.x, this.vel.z);
    this.rot = dampAng(this.rot, this.wantRot, 14, dt);
    return sp;
  }
  wayRound(world, want, nx, nz, dt) {
    const sp = Math.hypot(want.x, want.z); if (sp < 1) return null;
    const ux = want.x / sp, uz = want.z / sp, y = this.pos.y, r = this.radius;
    if ((nx - this.pos.x) * ux + (nz - this.pos.z) * uz > Math.hypot(this.vel.x, this.vel.z) * dt * 0.35) return null; // getting along fine
    const clear = (x, z) => { const q = world.resolve(x, z, r, y); return Math.hypot(q.x - x, q.z - z) < 0.02 && Math.abs(world.groundAt(x, z, y + 0.05) - y) < 0.7; };
    for (let off = 0.15; off <= 0.75; off += 0.15) for (const s of [1, -1]) { // only for things you could lean round; a wall is still a wall
      const sx = -uz * s, sz = ux * s, x = nx + sx * off, z = nz + sz * off;
      if (!clear(x, z) || !clear(x + ux * 0.35, z + uz * 0.35) || !clear(x + ux * 0.7, z + uz * 0.7)) continue;
      const k = Math.min(off, sp * 0.6 * dt), q = world.resolve(nx + sx * k, nz + sz * k, r, y);
      return world.groundAt(q.x, q.z, y + 0.05) === -Infinity ? null : q;
    }
    return null;
  }
  jump() { if (!this.air) { this.air = true; this.vy = 6.0; } }
  animate(dt, sp) {
    let st = this.state;
    if (this.lock <= 0 && !['down', 'sit', 'talk', 'guard'].includes(st)) st = sp > 4.4 ? 'run' : sp > 0.4 ? 'walk' : 'idle';
    if (this.air && !['dodge'].includes(st)) st = 'walk';
    if (this.rig.parts.case) this.rig.parts.case.visible = !!S.flag('got_return') && !['attack', 'heavy', 'cast', 'guard'].includes(st);
    animate(this.rig, dt, st, sp); updateFlash(this.rig, dt);
    this.sync();
  }
}

// NPC with an optional patrol route [[x,z,wait],...]
export class NPC extends Actor {
  constructor(o) {
    super({ ...o, kind: 'npc' });
    this.def = o; this.route = o.route; this.ri = 0; this.wait = 0; this.sitting = !!o.sit;
    if (this.sitting) { this.state = 'sit'; this.pos.y = 0; }
    this.talking = 0;
  }
  update(dt, world, playerPos) {
    let want = { x: 0, z: 0 };
    if (this.talking > 0) { this.talking -= dt; if (playerPos) this.face(playerPos.x, playerPos.z); this.state = this.sitting ? 'sit' : 'talk'; }
    else if (this.route && !this.sitting) {
      const [tx, tz, w] = this.route[this.ri];
      const d = dist(this.pos.x, this.pos.z, tx, tz);
      if (d < 0.4) { this.wait += dt; if (this.wait > (w || 2)) { this.wait = 0; this.ri = (this.ri + 1) % this.route.length; } }
      else { const s = 1.3; want = { x: (tx - this.pos.x) / d * s, z: (tz - this.pos.z) / d * s }; }
      this.state = 'idle';
    } else this.state = this.sitting ? 'sit' : 'idle';
    const sp = this.step(dt, this.sitting ? null : world, want);
    if (this.sitting) { this.rot = dampAng(this.rot, this.wantRot, 6, dt); }
    this.animate(dt, sp);
  }
}

// A ghostly cyan copy of an actor: Time-Echoes and the trail of a rewind.
export function echoMesh(actor) {
  const g = actor.root.clone(true);
  const m = new THREE.MeshBasicMaterial({ color: 0x6ff3ff, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  g.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false; } });
  E.scene.add(g); return { group: g, mat: m };
}

let portraitR = null;
export function portraitFor(key, renderer) {
  // Renders a lit head-and-shoulders portrait of a model into a data URL (party cards, dialogue).
  // A small dedicated renderer is used so the portrait gets the same tone mapping as the game.
  if (!portraitR) { portraitR = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false }); portraitR.setSize(256, 256, false); portraitR.toneMapping = THREE.ACESFilmicToneMapping; portraitR.toneMappingExposure = 1.15; portraitR.outputColorSpace = THREE.SRGBColorSpace; }
  const scene = new THREE.Scene();
  const bg = document.createElement('canvas'); bg.width = bg.height = 64; const bgc = bg.getContext('2d'); const gr = bgc.createRadialGradient(40, 22, 2, 32, 32, 46); gr.addColorStop(0, '#4a3a28'); gr.addColorStop(0.55, '#1e1a16'); gr.addColorStop(1, '#0a0b0c'); bgc.fillStyle = gr; bgc.fillRect(0, 0, 64, 64);
  const bt = new THREE.CanvasTexture(bg); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  const rig = buildModel(key); scene.add(rig.root);
  animate(rig, 0.016, 'idle');
  const h = (LOOKS[key]?.height || 1.8);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60); if (rig.creature) { // machines and beasts: frame the whole body
    rig.root.updateMatrixWorld(true); const b = new THREE.Box3(), q = new THREE.Box3(); rig.root.traverse(o => { if (o.isMesh && !o.material.transparent) { o.geometry.computeBoundingBox(); b.union(q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); const c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() * 0.42; cam.position.set(c.x + r * 1.7, c.y + r * 0.9, c.z + r * 3.4); cam.lookAt(c);
  } else { rig.root.updateMatrixWorld(true); const hp = rig.parts.head?.getWorldPosition(new THREE.Vector3()) || new THREE.Vector3(0, h * 0.95, 0); const k = h / 1.8; cam.position.set(0.3 * k, hp.y + 0.05 * k, hp.z + 1.12 * k); cam.lookAt(0, hp.y - 0.035 * k, hp.z); }
  scene.add(new THREE.HemisphereLight(0x8aa8c0, 0x2a1a10, 0.8));
  const key1 = new THREE.DirectionalLight(0xffe0c0, 2.1); key1.position.set(1.4, 2.2, 1.6); scene.add(key1);
  const rim = new THREE.DirectionalLight(0x6ff3ff, 1.8); rim.position.set(-1.6, 1.4, -1.2); scene.add(rim);
  portraitR.render(scene, cam);
  return portraitR.domElement.toDataURL('image/jpeg', 0.88);
}
