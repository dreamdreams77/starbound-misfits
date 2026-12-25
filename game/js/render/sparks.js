// One pooled batch of glowing slivers for hits and parries. No allocation per hit.
import * as THREE from 'three';
import { E } from './engine.js';

const MAX = 120, pool = [], o = new THREE.Object3D(), up = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3(), col = new THREE.Color();
let mesh = null, head = 0, live = false;
function ensure() {
  if (mesh) return;
  mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.34), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), MAX);
  mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.visible = false;
  o.scale.setScalar(0); o.updateMatrix();
  for (let i = 0; i < MAX; i++) { pool.push({ t: 0, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1 }); mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, col.set(0xffffff)); }
}
// dx, dz: the way the blow travels, so sparks fly off the far side
export function sparks(x, y, z, color = 0xffd9a0, n = 10, dx = 0, dz = 0, power = 1) {
  ensure(); if (mesh.parent !== E.scene) E.scene.add(mesh);
  mesh.visible = live = true;
  for (let i = 0; i < n; i++) {
    const k = head++ % MAX, p = pool[k], a = Math.random() * Math.PI * 2, sp = (2 + Math.random() * 4) * power;
    p.x = x; p.y = y; p.z = z; p.vx = Math.cos(a) * sp + dx * 4 * power; p.vz = Math.sin(a) * sp + dz * 4 * power; p.vy = (0.5 + Math.random() * 4) * power;
    p.t = p.life = 0.2 + Math.random() * 0.25; p.s = (0.7 + Math.random() * 0.8) * power;
    mesh.setColorAt(k, col.set(color).multiplyScalar(2.2));
  }
  mesh.instanceColor.needsUpdate = true;
}
export function tickSparks(dt) {
  if (!live) return; live = false;
  for (let i = 0; i < MAX; i++) {
    const p = pool[i]; if (p.t <= 0) continue;
    p.t -= dt; p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const k = Math.max(0, p.t / p.life); if (p.t > 0) live = true;
    o.position.set(p.x, p.y, p.z); o.quaternion.setFromUnitVectors(up, v.set(p.vx, p.vy, p.vz).normalize()); o.scale.set(k * p.s, k * p.s, k * p.s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true; mesh.visible = live;
}
export function clearSparks() { for (const p of pool) p.t = Math.min(p.t, 0.001); tickSparks(0.01); }
