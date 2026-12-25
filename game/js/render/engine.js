// Renderer, post-processing and the camera rig (third-person exploring, high isometric in fights).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { setTextureQuality } from './textures.js';
import { damp, dampAng, clamp } from '../core/util.js';

export const E = {
  renderer: null, scene: null, camera: null, composer: null, bloom: null, grade: null,
  cam: { yaw: Math.PI, pitch: 0.32, dist: 7.5, mode: 'follow', target: new THREE.Vector3(), look: new THREE.Vector3(), shake: 0, arena: null, cine: null },
  lowfx: false, quality: 'high', ao: null,
};

// Final colour grade: split toning (teal shadows, sodium highlights), gentle filmic contrast, vignette,
// a touch of edge chromatic fringing and grain; optional "old light" sepia for the past, and the redaction fade.
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, past: { value: 0 }, fade: { value: 0 }, sat: { value: 0.9 }, vig: { value: 0.55 }, tone: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, past, fade, sat, vig, tone; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 d=vUv-.5; float r2=dot(d,d);
    vec4 c=texture2D(tDiffuse,vUv);
    c.r=mix(c.r, texture2D(tDiffuse,vUv-d*0.006).r, smoothstep(.05,.35,r2));
    c.b=mix(c.b, texture2D(tDiffuse,vUv+d*0.006).b, smoothstep(.05,.35,r2));
    float l=dot(c.rgb,vec3(.299,.587,.114));
    c.rgb=mix(vec3(l),c.rgb,sat);
    // split tone: cool teal in the shadows, warm sodium in the highlights
    vec3 sh=vec3(.86,1.02,1.08), hi=vec3(1.07,1.0,.88);
    c.rgb*=mix(vec3(1.), mix(sh,hi,smoothstep(.15,.65,l)), tone);
    c.rgb=c.rgb*c.rgb*(3.-2.*c.rgb)*.35+c.rgb*.65; // soft S-curve
    c.rgb=mix(c.rgb, vec3(l*1.15,l*0.98,l*0.78)+vec3(.05,.03,0.), past*0.75);
    if(fade>0.){ float n=h(vUv*vec2(320.,180.)+time*3.); float band=step(.5,fract(vUv.y*90.+time*6.)); c.rgb=mix(c.rgb, vec3(n*.6+band*.1)*vec3(.7,.95,1.), fade); }
    c.rgb*=1.-vig*smoothstep(.12,.62,r2*1.6);
    c.rgb+= (h(vUv*1000.+time)-.5)*0.03;
    gl_FragColor=c; }`,
};

// A small dark "room" with sodium and cyan light panels, prefiltered into an environment map so
// brass, iron, glass and wet floors pick up warm and cold reflections instead of looking flat.
function makeEnv(r) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 20), new THREE.MeshBasicMaterial({ color: 0x0b0d10, side: THREE.BackSide })); env.add(room);
  const panel = (col, i, x, y, z, w, hh, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; env.add(m); };
  panel(0xffa64a, 6, -6, 3.5, -9.8, 4, 1.2); panel(0xffb060, 4, 7, 4, -9.8, 2.5, 1);
  panel(0x6ff3ff, 5, 9.8, 2.5, 2, 3, 0.6, -Math.PI / 2); panel(0x6ff3ff, 3, -9.8, 1.5, 4, 5, 0.4, Math.PI / 2);
  panel(0x9ab8d8, 1.6, 0, 4.9, 0, 12, 12); env.children.at(-1).rotation.x = Math.PI / 2;
  panel(0x3a2a1a, 1, 0, -4.9, 0, 20, 20); env.children.at(-1).rotation.x = -Math.PI / 2;
  const pm = new THREE.PMREMGenerator(r); const rt = pm.fromScene(env, 0.03); pm.dispose();
  return rt.texture;
}

export function qualityFor(opt) {
  if (opt.quality && opt.quality !== 'auto') return opt.quality;
  if (opt.lowfx) return 'low';
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
  return phone ? 'medium' : 'high';
}

export function initEngine(canvas, quality) {
  E.quality = quality; const lowfx = E.lowfx = quality === 'low'; const high = quality === 'high';
  setTextureQuality(quality);
  const r = new THREE.WebGLRenderer({ canvas, antialias: !lowfx, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 1.75 : lowfx ? 1 : 1.25));
  r.shadowMap.enabled = !lowfx;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.1;
  r.outputColorSpace = THREE.SRGBColorSpace;
  E.renderer = r;
  E.scene = new THREE.Scene();
  if (!lowfx) E.scene.environment = makeEnv(r);
  E.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  E.composer = new EffectComposer(r);
  E.composer.addPass(new RenderPass(E.scene, E.camera));
  if (high) { E.ao = new GTAOPass(E.scene, E.camera, 512, 512); E.ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.1 }); E.ao.blendIntensity = 0.85; E.composer.addPass(E.ao); }
  E.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.7, 0.55, 0.78);
  if (!lowfx) E.composer.addPass(E.bloom);
  E.composer.addPass(new OutputPass());
  E.grade = new ShaderPass(GradeShader);
  if (lowfx) { E.grade.uniforms.vig.value = 0.35; }
  E.composer.addPass(E.grade);
  resize();
  window.addEventListener('resize', resize);
}

export function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  E.renderer.setSize(w, h, false);
  E.composer.setSize(w, h);
  E.camera.aspect = w / h;
  E.camera.fov = w < h ? 62 : 50;
  E.camera.updateProjectionMatrix();
}

// Camera: follow (third person, orbitable), arena (high isometric over the fight), cine (scripted shot).
const tmp = new THREE.Vector3();
export function updateCamera(dt, focus, collide) {
  const c = E.cam;
  if (c.mode === 'cine' && c.cine) {
    E.camera.position.lerp(c.cine.pos, 1 - Math.exp(-2.2 * dt));
    c.look.lerp(c.cine.look, 1 - Math.exp(-2.5 * dt));
    E.camera.lookAt(c.look);
  } else if (c.mode === 'arena' && c.arena) {
    // high-angle isometric framing: centre between the arena centre and the active character
    const a = c.arena;
    tmp.set((a.x * 0.55 + focus.x * 0.45), 0, (a.z * 0.55 + focus.z * 0.45));
    const span = a.size;
    const d = clamp(span * 0.66, 9, 18);
    const yaw = c.arenaYaw;
    const want = new THREE.Vector3(tmp.x + Math.sin(yaw) * d * 0.84, focus.y + d * 0.8, tmp.z + Math.cos(yaw) * d * 0.84);
    E.camera.position.lerp(want, 1 - Math.exp(-3 * dt));
    c.look.lerp(tmp.setY(focus.y), 1 - Math.exp(-4 * dt));
    E.camera.lookAt(c.look);
  } else {
    c.target.lerp(focus, 1 - Math.exp(-10 * dt));
    const yaw = c.yaw, pitch = c.pitch;
    let d = c.dist;
    const head = tmp.copy(c.target).add(new THREE.Vector3(0, 1.5, 0));
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    if (collide) d = collide(head, dir, d);
    const want = head.clone().addScaledVector(dir, d);
    E.camera.position.lerp(want, 1 - Math.exp(-12 * dt));
    c.look.lerp(head, 1 - Math.exp(-14 * dt));
    E.camera.lookAt(c.look);
  }
  if (c.shake > 0) {
    c.shake = Math.max(0, c.shake - dt * 2.5);
    const s = c.shake * c.shake * 0.35;
    E.camera.position.x += (Math.random() - .5) * s; E.camera.position.y += (Math.random() - .5) * s;
  }
}

export function render(t) {
  E.grade.uniforms.time.value = t;
  E.composer.render();
}

export function shake(n = 0.6) { E.cam.shake = Math.min(1.2, E.cam.shake + n); }

// Project a world point to screen pixels (for floating numbers and prompts).
const pv = new THREE.Vector3();
export function toScreen(x, y, z) {
  pv.set(x, y, z).project(E.camera);
  return { x: (pv.x * 0.5 + 0.5) * window.innerWidth, y: (-pv.y * 0.5 + 0.5) * window.innerHeight, vis: pv.z < 1 };
}
