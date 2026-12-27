// Renders party models side by side (full body and heads) into an overlay canvas for comparison shots.
import * as THREE from 'three';
import { buildModel, animate, LOOKS } from '/js/render/models.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export async function lineup(ids, mode = 'full', W = 1280, H = 720) {
  for (const id of ids) buildModel(id); await new Promise(r => setTimeout(r, 2500)); // let painted faces load
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x1a1612);
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.35;
  sc.add(new THREE.HemisphereLight(0x8aa8c0, 0x2a1a10, 0.7));
  const key = new THREE.DirectionalLight(0xffe0c0, 1.8); key.position.set(3, 6, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 6; key.shadow.camera.bottom = -2; sc.add(key);
  const rim = new THREE.DirectionalLight(0x6ff3ff, 1.6); rim.position.set(-4, 3, -4); sc.add(rim);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x1e1a16, roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  if (mode === 'heads') {
    r.setScissorTest(true); const w = W / ids.length;
    ids.forEach((id, i) => {
      const s2 = new THREE.Scene(); s2.background = new THREE.Color(0x1a1612); s2.environment = sc.environment; s2.environmentIntensity = 0.35;
      s2.add(new THREE.HemisphereLight(0x8aa8c0, 0x2a1a10, 0.7)); const k = new THREE.DirectionalLight(0xffe0c0, 2.2); k.position.set(1.4, 2.2, 1.6); s2.add(k); const rr = new THREE.DirectionalLight(0x6ff3ff, 1.4); rr.position.set(-1.6, 1.4, -1.2); s2.add(rr);
      const rig = buildModel(id); animate(rig, 0.016, 'idle'); s2.add(rig.root); const h = LOOKS[id]?.height || rig.height || 1.8;
      const vh = w * 1.25, vy = (H - vh) / 2; const c2 = new THREE.PerspectiveCamera(24, w / vh, 0.05, 20); c2.position.set(0.25 * h / 1.8, h * 0.95, 0.95 * h / 1.8); c2.lookAt(0, h * 0.93, 0);
      r.setViewport(i * w, vy, w, vh); r.setScissor(i * w, vy, w, vh); r.render(s2, c2);
    });
    const c = r.domElement; c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99999'; c.id = 'lineup'; document.body.appendChild(c); return true;
  }
  if (mode === 'close') {
    r.setScissorTest(true); const w = W / ids.length;
    ids.forEach((id, i) => {
      const s2 = new THREE.Scene(); s2.background = new THREE.Color(0x1a1612); s2.environment = sc.environment; s2.environmentIntensity = 0.35;
      s2.add(new THREE.HemisphereLight(0x8aa8c0, 0x2a1a10, 0.7)); const k = new THREE.DirectionalLight(0xffe0c0, 2.2); k.position.set(1.4, 2.2, 1.6); s2.add(k); const rr = new THREE.DirectionalLight(0x6ff3ff, 1.4); rr.position.set(-1.6, 1.4, -1.2); s2.add(rr);
      const rig = buildModel(id); animate(rig, 0.016, 'idle'); s2.add(rig.root); const h = LOOKS[id]?.height || rig.height || 1.8;
      const c2 = new THREE.PerspectiveCamera(30, w / H, 0.05, 20); if (h < 1.2) { c2.position.set(0.9, 0.75, 2.2); c2.lookAt(0, 0.42, 0); } else { c2.position.set(1.3 * h / 1.8, h * 0.88, 2.6 * h / 1.8); c2.lookAt(0, h * 0.74, 0); }
      r.setViewport(i * w, 0, w, H); r.setScissor(i * w, 0, w, H); r.render(s2, c2);
    });
    const c = r.domElement; c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99999'; c.id = 'lineup'; document.body.appendChild(c); return true;
  }
  const gap = mode === 'full' ? 1.25 : 0.62, x0 = -gap * (ids.length - 1) / 2;
  ids.forEach((id, i) => { const rig = buildModel(id); rig.root.position.x = x0 + i * gap; rig.root.traverse(m => { if (m.isMesh) m.castShadow = true; }); animate(rig, 0.016, 'idle'); sc.add(rig.root); });
  const cam = new THREE.PerspectiveCamera(mode === 'full' ? 30 : 22, W / H, 0.1, 50);
  if (mode === 'full') { cam.position.set(0, 1.5, 9.2); cam.lookAt(0, 1.1, 0); }
  else { const hy = 1.75; cam.position.set(0, hy + 0.15, 3.4); cam.lookAt(0, hy, 0); }
  r.render(sc, cam);
  const c = r.domElement; c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99999'; c.id = 'lineup'; document.body.appendChild(c);
  return true;
}
