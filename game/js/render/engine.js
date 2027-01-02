// Renderer, post-processing and the camera rig (third-person exploring, high isometric in fights).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { setTextureQuality } from './textures.js';
import { setFigureDetail } from './figure.js';
import { damp, dampAng, clamp } from '../core/util.js';

export const E = {
  renderer: null, scene: null, camera: null, composer: null, bloom: null, grade: null,
  cam: { yaw: Math.PI, pitch: 0.32, dist: 7.5, mode: 'follow', target: new THREE.Vector3(), look: new THREE.Vector3(), shake: 0, arena: null, cine: null },
  lowfx: false, quality: 'high', ao: null,
};

// Final colour grade: split toning (teal shadows, sodium highlights), gentle filmic contrast, vignette,
// a touch of edge chromatic fringing and grain; optional "old light" sepia for the past, and the redaction fade.
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, past: { value: 0 }, fade: { value: 0 }, sat: { value: 0.9 }, vig: { value: 0.42 }, tone: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, past, fade, sat, vig, tone; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 d=vUv-.5; float r2=dot(d,d);
    vec4 c=texture2D(tDiffuse,vUv);
    float l=dot(c.rgb,vec3(.299,.587,.114));
    c.rgb=mix(vec3(l),c.rgb,sat);
    // split tone: cool teal in the shadows, warm sodium in the highlights
    vec3 sh=vec3(.99,1.02,.95), hi=vec3(1.07,1.0,.87);
    c.rgb*=mix(vec3(1.), mix(sh,hi,smoothstep(.15,.65,l)), tone);
    c.rgb=c.rgb*c.rgb*(3.-2.*c.rgb)*.3+c.rgb*.7; // soft S-curve
    c.rgb=max(c.rgb, vec3(0.))*.965+vec3(.016,.021,.022)*tone; // the paper never goes fully black
    c.rgb=mix(c.rgb, vec3(l*1.15,l*0.98,l*0.78)+vec3(.05,.03,0.), past*0.75);
    if(fade>0.){ float n=h(vUv*vec2(320.,180.)+time*3.); float band=step(.5,fract(vUv.y*90.+time*6.)); c.rgb=mix(c.rgb, vec3(n*.6+band*.1)*vec3(.7,.95,1.), fade); }
    c.rgb*=1.-vig*smoothstep(.12,.62,r2*1.6);
    c.rgb+= (h(vUv*1000.+time)-.5)*0.022;
    gl_FragColor=c; }`,
};

// The noir pass runs on the lit HDR frame with its depth buffer: rain-wet floors that mirror the scene
// (screen-space reflections broken up by puddles and ripples), low mist that thickens towards the ground,
// and an ink line along silhouettes and creases, so the scenery is drawn the way the characters are.
const NoirShader = {
  defines: { STEPS: 22 },
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, res: { value: new THREE.Vector2(1, 1) }, proj: { value: new THREE.Matrix4() }, projInv: { value: new THREE.Matrix4() }, view: { value: new THREE.Matrix4() }, viewInv: { value: new THREE.Matrix4() }, time: { value: 0 }, wet: { value: 0.5 }, rain: { value: 0 }, ink: { value: 0.75 }, mist: { value: 0.3 }, mistCol: { value: new THREE.Color(0x3a5058) }, mistY: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `#include <packing>
  uniform sampler2D tDiffuse, tDepth; uniform vec2 res; uniform mat4 proj, projInv, view, viewInv; uniform float time, wet, rain, ink, mist, mistY; uniform vec3 mistCol; varying vec2 vUv;
  float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17; }
  vec3 vp(vec2 uv){ vec4 q=projInv*vec4(uv*2.-1., texture2D(tDepth,uv).x*2.-1., 1.); return q.xyz/q.w; }
  void main(){
    vec4 c=texture2D(tDiffuse,vUv); float dep=texture2D(tDepth,vUv).x;
    vec2 px=1./res; vec3 P=vp(vUv);
    if(dep<.99999){
      vec3 r=vp(vUv+vec2(px.x,0.)), l=vp(vUv-vec2(px.x,0.)), u=vp(vUv+vec2(0.,px.y)), d=vp(vUv-vec2(0.,px.y));
      vec3 dx=abs(r.z-P.z)<abs(l.z-P.z)? r-P : P-l, dy=abs(u.z-P.z)<abs(d.z-P.z)? u-P : P-d;
      vec3 N=normalize(cross(dx,dy)); float dist=-P.z; vec3 W=(viewInv*vec4(P,1.)).xyz; vec3 Nw=normalize(mat3(viewInv)*N);
      #ifdef REFLECT
      float up=smoothstep(.93,.985,Nw.y);
      if(up>.01 && wet>.02 && dist<60.){
        float pud=smoothstep(.47,.62,fb(W.xz*.33)+.10*ns(W.xz*2.7)); float k=wet*up*mix(.34,1.,pud);
        vec3 V=normalize(P); vec2 rp=vec2(ns(W.xz*9.+time*.7)-.5, ns(W.xz*9.+31.-time*.6)-.5)*mix(.055,.012+.03*rain,pud);
        vec3 Nr=normalize(mat3(view)*normalize(vec3(rp.x,1.,rp.y))); vec3 R=reflect(V,Nr);
        float fr=mix(.2,1.,pow(1.-max(0.,-dot(V,Nr)),3.));
        float t=.12+.1*h2(vUv*res), dt=.16; vec3 col=vec3(0.); float hit=0.;
        for(int i=0;i<STEPS;i++){
          t+=dt; dt*=1.24; vec3 q=P+R*t; if(q.z>-.1) break; vec4 s=proj*vec4(q,1.); vec2 suv=s.xy/s.w*.5+.5; if(suv.x<0.||suv.x>1.||suv.y<0.||suv.y>1.) break;
          float sz=vp(suv).z; float dz=sz-q.z;
          if(dz>.0 && dz<.35+dt*1.6){ vec2 e=smoothstep(vec2(0.),vec2(.12),suv)*smoothstep(vec2(0.),vec2(.12),1.-suv); hit=e.x*e.y; float b=mix(3.2,1.,pud)*(1.+t*.25); col=(texture2D(tDiffuse,suv).rgb*2.+texture2D(tDiffuse,suv+vec2(0.,px.y*b*2.)).rgb+texture2D(tDiffuse,suv-vec2(0.,px.y*b*2.)).rgb+texture2D(tDiffuse,suv+vec2(px.x*b,0.)).rgb)*.2; break; }
        }
        col=min(col,vec3(6.)); c.rgb=mix(c.rgb, c.rgb*.72, k*pud*.8); c.rgb+=col*hit*k*fr*1.05*smoothstep(60.,34.,dist);
      }
      #endif
      // ink: silhouettes from depth, creases from normals
      float w=1.; vec2 o=px*w; float zl=-vp(vUv-vec2(o.x,0.)).z, zr=-vp(vUv+vec2(o.x,0.)).z, zu=-vp(vUv+vec2(0.,o.y)).z, zd=-vp(vUv-vec2(0.,o.y)).z;
      float graze=max(.12,abs(dot(N,normalize(P)))); float lap=max(abs(zl+zr-2.*dist),abs(zu+zd-2.*dist))/dist*graze; float e=smoothstep(.012,.05,lap);
      float crease=smoothstep(.0016,.0085,max(abs(zl+zr-2.*dist),abs(zu+zd-2.*dist))/dist)*graze*.55;
      float line=max(e,crease)*ink*smoothstep(48.,9.,dist); c.rgb*=1.-line*.82;
      // mist hugging the ground, drifting
      vec3 C=(viewInv*vec4(0.,0.,0.,1.)).xyz; float hy=max(0.,W.y-mistY); float run=min(length(W-C),70.);
      float m=1.-exp(-run*.028*mist*(.38+.62*exp(-hy*.6))*(.65+.7*fb(W.xz*.09+time*.02))); c.rgb=mix(c.rgb, mistCol, clamp(m,0.,.85));
    }
    gl_FragColor=c; }`,
};
// Draws the scene into its own multisampled target with a depth texture, then inks it into the composer chain.
class NoirPass extends ShaderPass {
  constructor(samples) {
    super(NoirShader);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
    this.rt.depthTexture = new THREE.DepthTexture(4, 4); this.rt.depthTexture.type = THREE.UnsignedIntType;
  }
  setSize(w, h) { this.rt.setSize(w, h); this.uniforms.res.value.set(w, h); }
  render(r, write, read, dt, mask) {
    const u = this.uniforms, cam = E.camera;
    r.setRenderTarget(this.rt); r.clear(); r.render(E.scene, cam);
    u.tDepth.value = this.rt.depthTexture;
    u.proj.value.copy(cam.projectionMatrix); u.projInv.value.copy(cam.projectionMatrixInverse); u.view.value.copy(cam.matrixWorldInverse); u.viewInv.value.copy(cam.matrixWorld);
    super.render(r, write, this.rt, dt, mask);
  }
}
// How wet, misty and inked an area looks; called when an area loads.
export function setMood({ wet = 0.5, rain = 0, mist = 0.3, mistCol = 0x3a5058, mistY = 0, ink = 0.75 } = {}) {
  const u = E.noir?.uniforms; if (!u) return; u.wet.value = wet; u.rain.value = rain; u.mist.value = mist; u.mistCol.value.set(mistCol); u.mistY.value = mistY; u.ink.value = ink;
}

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
  setTextureQuality(quality); setFigureDetail(quality);
  const r = new THREE.WebGLRenderer({ canvas, antialias: lowfx, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 1.75 : lowfx ? 1 : 1.5));
  r.shadowMap.enabled = !lowfx;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.25;
  r.outputColorSpace = THREE.SRGBColorSpace;
  E.renderer = r;
  E.scene = new THREE.Scene();
  if (!lowfx) E.scene.environment = makeEnv(r);
  E.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  E.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })); E.composer.setPixelRatio(r.getPixelRatio());
  if (lowfx) { E.composer.renderTarget2.samples = 2; E.composer.addPass(new RenderPass(E.scene, E.camera)); } // the buffer the scene is drawn into: nothing else smooths edges on this setting
  else { E.noir = new NoirPass(high ? 4 : 2); E.noir.material.defines = { STEPS: high ? 24 : 14, REFLECT: 1 }; E.composer.addPass(E.noir); }
  if (high) { E.ao = new GTAOPass(E.scene, E.camera, 512, 512); E.ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.1 }); E.ao.blendIntensity = 0.85; const cache = E.ao._visibilityCache; E.ao.overrideVisibility = () => E.scene.traverse(o => { cache.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.material?.transparent || o.material?.depthWrite === false || o.material?.alphaTest > 0) o.visible = false; }); // smoke, signs and glows cast no contact shadow
  E.composer.addPass(E.ao); }
  E.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.42, 0.7, 0.92);
  if (!lowfx) E.composer.addPass(E.bloom);
  E.composer.addPass(new OutputPass());
  if (!lowfx) { E.fxaa = new ShaderPass(FXAAShader); E.composer.addPass(E.fxaa); }
  E.grade = new ShaderPass(GradeShader);
  if (lowfx) { E.grade.uniforms.vig.value = 0.35; }
  E.composer.addPass(E.grade);
  resize();
  window.addEventListener('resize', resize);
  // Phones change the size of the page without always saying so (toolbars sliding away, turning round, split screen), and the picture was left stretched or short.
  const hud = document.getElementById('hud'), fit = () => { if (canvas.clientWidth !== E.w || canvas.clientHeight !== E.h || (hud?.clientWidth && (hud.offsetLeft !== E.left || hud.offsetTop !== E.top || hud.clientWidth !== E.hudW || hud.clientHeight !== E.hudH))) resize(); };
  if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(canvas); if (hud) ro.observe(hud); }
}

export function resize() {
  const c = E.renderer.domElement, w = E.w = c.clientWidth || window.innerWidth, h = E.h = c.clientHeight || window.innerHeight, hud = document.getElementById('hud');
  E.left = hud?.offsetLeft || 0; E.top = hud?.offsetTop || 0; E.hudW = hud?.clientWidth || w; E.hudH = hud?.clientHeight || h; // the buttons keep clear of the notch; the picture does not
  E.renderer.setSize(w, h, false);
  E.composer.setSize(w, h);
  if (E.fxaa) { const k = E.renderer.getPixelRatio(); E.fxaa.uniforms.resolution.value.set(1 / (w * k), 1 / (h * k)); }
  E.camera.aspect = w / h;
  E.camera.fov = w < h ? 62 : 50;
  E.camera.updateProjectionMatrix();
}

// Keep the game moving on slower phones: when frames run long, stop smoothing edges (on Low), then draw fewer pixels, then drop the bloom.
let slow = 0, seen = 0, level = 0, skip = 0;
export function watchSpeed(ms) {
  if (document.hidden || ms > 1000 || level >= 4) return; if (skip > 0) { skip--; return; }
  slow += ms; if (++seen < 40) return; const avg = slow / seen; slow = seen = 0;
  if (avg < 34) return; skip = 20; const rt = E.composer.renderTarget2;
  if (E.lowfx && rt.samples) { rt.samples = 0; rt.dispose(); return; } // smooth edges are the first thing a struggling machine can do without
  level++;
  if (level === 4) { E.bloom.enabled = false; return; }
  const k = Math.max(0.6, E.renderer.getPixelRatio() * 0.8); E.renderer.setPixelRatio(k); E.composer.setPixelRatio(k); resize();
}

// Camera: follow (third person, orbitable), arena (high isometric over the fight), cine (scripted shot).
const tmp = new THREE.Vector3();
// Tree bark thins out where it stands between the camera and your character.
const seeAt = { value: new THREE.Vector3() }, seeFight = { value: 0 }; // in a fight, nothing above head height stays in the way
export function seeThrough(m) {
  m.onBeforeCompile = s => {
    s.uniforms.seeAt = seeAt; s.uniforms.seeFight = seeFight;
    s.fragmentShader = 'uniform vec3 seeAt; uniform float seeFight;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    { vec3 h = (viewMatrix * vec4(seeAt, 1.0)).xyz, q = -vViewPosition; float k = dot(q, h) / dot(h, h), gone = 0.0;
      if (k < 0.88) { vec3 off = q / max(k, 0.02) - h; gone = 1.0 - smoothstep(1.5, 3.4, length(off * vec3(1.0, 0.75, 1.0)));
        gone = max(gone, 1.0 - smoothstep(1.2, 3.0, length(q))) * (1.0 - smoothstep(0.72, 0.88, k)); }
      float up = dot(viewMatrix[1].xyz, q) + cameraPosition.y - seeAt.y, near = 1.0 - smoothstep(9.0, 13.0, -q.z + h.z);
      gone = max(gone, seeFight * near * smoothstep(0.1, 1.3, up));
      if (gone > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 0.96 + 0.02) discard; }`);
  };
  m.customProgramCacheKey = () => 'see'; return m;
}
export function updateCamera(dt, focus, collide) {
  const c = E.cam; seeAt.value.set(focus.x, focus.y + 1.1, focus.z); seeFight.value += ((c.mode === 'arena' ? 1 : 0) - seeFight.value) * Math.min(1, dt * 3);
  if (c.mode === 'cine' && c.cine) {
    E.camera.position.lerp(c.cine.pos, 1 - Math.exp(-2.2 * dt));
    c.look.lerp(c.cine.look, 1 - Math.exp(-2.5 * dt));
    E.camera.lookAt(c.look);
  } else if (c.mode === 'arena' && c.arena) {
    // high-angle isometric framing: centre between the arena centre and the active character
    const a = c.arena;
    const cs = Math.cos(c.arenaYaw), sn = Math.sin(c.arenaYaw); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const p of a.actors ? a.actors() : [focus]) { const u = p.x * cs - p.z * sn, v = p.x * sn + p.z * cs; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const fu = focus.x * cs - focus.z * sn, fv = focus.x * sn + focus.z * cs, U = ((u0 + u1) / 2) * 0.6 + fu * 0.4, short = innerHeight < 560 ? 1 : 0, k = E.camera.aspect < 1 ? 0.35 : 0.6, W = ((v0 + v1) / 2) * k + fv * (1 - k) + 0.8 + short * 0.9; // keep every fighter in frame, leaning towards yours
    tmp.set(U * cs + W * sn, 0, -U * sn + W * cs);
    const tall = a.tall ? a.tall() : 0; // step back and look up for the big ones
    const asp = E.camera.aspect, d = clamp(Math.max((u1 - u0 + 5) * 0.95 / Math.min(asp, 1.7), (v1 - v0 + 4.5) * 0.95), 10, a.size * 0.8) * (asp < 1 ? 1.12 : 1) * (1 + short * 0.16) + tall * 1.75;
    const yaw = c.arenaYaw;
    const want = new THREE.Vector3(tmp.x + Math.sin(yaw) * d * 0.9, focus.y + d * 0.7 - tall * 0.3, tmp.z + Math.cos(yaw) * d * 0.9);
    E.camera.position.lerp(want, 1 - Math.exp(-3 * dt));
    c.look.lerp(tmp.setY(focus.y + tall * 0.5), 1 - Math.exp(-4 * dt));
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
  E.grade.uniforms.time.value = t; if (E.noir) E.noir.uniforms.time.value = t;
  E.composer.render();
}

export function shake(n = 0.6) { E.cam.shake = Math.min(1.2, E.cam.shake + n); }

// Project a world point to screen pixels (for floating numbers and prompts).
const pv = new THREE.Vector3();
export function toScreen(x, y, z) {
  pv.set(x, y, z).project(E.camera);
  return { x: (pv.x * 0.5 + 0.5) * E.w - E.left, y: (-pv.y * 0.5 + 0.5) * E.h - E.top, vis: pv.z < 1 };
}
