// Cheap light that every setting can afford: warm pools and broken reflections on the stones under lamps and windows,
// soft glows round the lamps on Low, drifting ash and dust moved entirely by the graphics chip, and the soft dark
// patch under everybody's feet. Each is a single draw for the whole area.
import * as THREE from 'three';
import { E } from './engine.js';

const NOISE = `float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float nn(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }`;

// ---------- light on the floor ----------
// Each glow is { x, y, z, nx, nz, s, k, col, lamp }: where it is, which way it faces, how wide and how strong.
const POOL = {
  vertexShader: `attribute vec3 src; attribute vec3 tint; varying vec3 vW, vS, vC; varying vec2 vQ; void main(){ vQ=uv; vS=src; vC=tint; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  // SHINE is for Low; the other settings have real reflections from the picture itself.
  // What is already there gets brighter (so the stones keep their joints and grime), then a little of the lamp is added on top.
  fragmentShader: `uniform float fog, wet; varying vec3 vW, vS, vC; varying vec2 vQ; ${NOISE}
    void main(){ float d=length(vQ); if(d>=1.) discard; float f=1.-d; f*=f; vec3 V=vW-cameraPosition; float far=length(V), shine=0.; V/=far;
      #ifdef SHINE
      float worn=nn(vW.xz*1.1)*.65+nn(vW.xz*4.3)*.35, gloss=smoothstep(.3,.72,worn);
      vec3 R=normalize(vec3(V.x+(nn(vW.xz*11.)-.5)*.34,-V.y,V.z+(nn(vW.zx*11.+9.)-.5)*.34)); float s=pow(max(0.,dot(R,normalize(vS-vW))),30.);
      shine=s*(.25+.75*pow(1.-abs(V.y),2.))*(.05+gloss)*(.35+wet)*smoothstep(1.5,7.,far)*min(1.,(1.-d)*2.5);
      #endif
      float air=exp(-fog*fog*far*far);
      gl_FragColor=vec4(vC*(f*.045+shine*.34)*air, 1.+f*1.25*dot(vC,vec3(.5,.35,.15))*air); }`,
};
export function floorGlow(w, wet = 0.5) {
  const all = [];
  for (const g of w.glows.sort((a, b) => b.k * b.s - a.k * a.s)) {
    if (all.length >= 64) break;
    const fx = g.lamp ? 0 : g.nx, fz = g.lamp ? 0 : g.nz; let half = g.lamp ? g.s : Math.min(4.2, 1.6 + g.s * 0.55), deep = g.lamp ? g.s : half * 1.15;
    const near = w.groundAt(g.x + fx * 0.8, g.z + fz * 0.8, g.y); if (near === -Infinity || g.y - near > 6) continue;
    if (all.some(o => Math.hypot(o.g.x - g.x, o.g.z - g.z) < 1.6 && Math.abs(o.g.y - g.y) < 3)) continue;
    let ok = false; for (let i = 0; i < 3 && !ok; i++) { // only where the floor is flat all the way across
      const cx = g.x + fx * deep, cz = g.z + fz * deep; ok = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => Math.abs(w.groundAt(cx + (-fz * a + fx * b) * half * 0.8 + (g.lamp ? a * half * 0.8 : 0), cz + (fx * a + fz * b) * deep * 0.8 + (g.lamp ? b * half * 0.8 : 0), near + 0.6) - near) < 0.06);
      if (!ok) { half *= 0.66; deep *= 0.66; }
    }
    if (ok) all.push({ g, half, deep, fx, fz, y: near + 0.025 });
  }
  if (!all.length) return;
  const pos = [], uv = [], src = [], tint = [], idx = [];
  all.forEach(({ g, half, deep, fx, fz, y }, i) => {
    const ax = g.lamp ? 1 : -fz, az = g.lamp ? 0 : fx, bx = g.lamp ? 0 : fx, bz = g.lamp ? 1 : fz, cx = g.x + fx * deep, cz = g.z + fz * deep;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(cx + ax * a * half + bx * b * deep, y, cz + az * a * half + bz * b * deep); uv.push(a, b); src.push(g.x, g.y, g.z); tint.push(g.col.r * g.k, g.col.g * g.k, g.col.b * g.k); }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const geo = new THREE.BufferGeometry(), put = (n, a, k) => geo.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); put('position', pos, 3); put('uv', uv, 2); put('src', src, 3); put('tint', tint, 3); geo.setIndex(idx);
  const m = new THREE.ShaderMaterial({ ...POOL, defines: E.lowfx ? { SHINE: 1 } : {}, uniforms: { fog: { value: E.scene.fog.density }, wet: { value: wet } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 1; mesh.name = 'floor glow'; w.add(mesh); return mesh;
}

// ---------- soft round points: glows on Low, and everything that drifts ----------
const px = { value: 600 }; // how many pixels a metre covers, a metre away
const perMetre = () => { px.value = E.renderer.domElement.height * 0.5 * E.camera.projectionMatrix.elements[5]; };
export function lampGlows(w) { // the other settings have these already, and real bloom
  if (!E.lowfx || !w.halos.length) return;
  const g = new THREE.BufferGeometry(), H = w.halos; g.setAttribute('position', new THREE.Float32BufferAttribute(H.flatMap(h => [h.x, h.y, h.z]), 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(H.flatMap(h => [h.col.r * h.k, h.col.g * h.k, h.col.b * h.k]), 3)); g.setAttribute('size', new THREE.Float32BufferAttribute(H.map(h => h.s), 1));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { px, fog: { value: E.scene.fog.density } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float px, fog; attribute vec3 tint; attribute float size; varying vec3 vC; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); float d=-v.z; v.xyz*=1.-.35/max(d,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(220.,size*px/max(d,.5)); vC=tint*exp(-fog*fog*d*d*.5)*smoothstep(1.,4.,d); }`,
    fragmentShader: `varying vec3 vC; void main(){ float f=max(0.,1.-length(gl_PointCoord*2.-1.)); gl_FragColor=vec4(vC*(f*f*.55+f*f*f*f*.35),1.); }` }));
  p.renderOrder = 4; p.name = 'lamp glows'; w.add(p); w.updaters.push(perMetre); return p;
}
// [how many glow, colour of a glowing one, colour and thickness of a dull one, sizes in metres, fall per second, sway, flat like a petal]
const DRIFT = {
  ash: { lit: 0.38, hot: [1.9, 0.62, 0.16], dull: [0.34, 0.27, 0.24, 0.5], size: [0.03, 0.12], fall: 0.55, sway: 0.9, flat: 0.55 },
  motes: { lit: 0.3, hot: [0.95, 0.68, 0.34], dull: [0.66, 0.56, 0.4, 0.3], size: [0.02, 0.07], fall: -0.12, sway: 0.5, flat: 0.2 },
  snow: { lit: 0, hot: [1, 1, 1], dull: [0.82, 0.87, 0.95, 0.8], size: [0.025, 0.08], fall: 1.5, sway: 0.7, flat: 0.1 },
  petals: { lit: 0, hot: [1, 1, 1], dull: [1, 0.66, 0.78, 0.85], size: [0.04, 0.1], fall: 0.6, sway: 1.1, flat: 0.6 },
};
export function drift(w, kind) {
  const D = DRIFT[kind], n = E.lowfx ? 420 : E.quality === 'high' ? 1100 : 700, seed = new Float32Array(n * 4), v3 = a => new THREE.Vector3(...a);
  for (let i = 0; i < n * 4; i++) seed[i] = Math.random();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  const roofs = (w.def.roofed || []).slice(0, 4).map(r => new THREE.Vector4(...r)); while (roofs.length < 4) roofs.push(new THREE.Vector4(1, 1, 0, 0));
  const u = { t: { value: 0 }, px, fog: { value: E.scene.fog.density }, lit: { value: D.lit }, hot: { value: v3(D.hot) }, dull: { value: new THREE.Vector4(...D.dull) }, size: { value: new THREE.Vector2(...D.size) }, fall: { value: D.fall }, sway: { value: D.sway }, flatness: { value: D.flat }, roofs: { value: roofs } };
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `uniform float t, px, fog, lit, fall, sway; uniform vec2 size; uniform vec3 hot; uniform vec4 dull, roofs[4]; attribute vec4 seed; varying vec4 vC; varying vec2 vR;
      void main(){ vec3 B=vec3(30.,15.,30.); float a=seed.w*6.283, sp=.6+seed.y*.8; vec3 q=seed.xyz*B; q.y-=fall*sp*t; q.x+=(sin(t*.5*sp+a)+.35*sin(t*1.7+a*3.))*sway+t*.25; q.z+=cos(t*.4*sp+a*2.)*sway;
        vec3 W=mod(q-cameraPosition,B)-B*.5+cameraPosition; vec3 away=abs(W-cameraPosition)/(B*.5); vec4 v=viewMatrix*vec4(W,1.); float d=max(.1,-v.z); gl_Position=projectionMatrix*v;
        float on=step(seed.w,lit), m=mix(size.x,size.y,pow(fract(seed.x*7.+seed.z*13.),2.5)), dot_=m*mix(1.,2.6,on)*px/d; gl_PointSize=clamp(dot_,2.,px*.026);
        float k=min(1.,dot_*dot_/4.+.15)*smoothstep(.6,2.2,d)*exp(-fog*fog*d*d)*(1.-smoothstep(.8,1.,max(away.x,max(away.y,away.z))));
        for(int i=0;i<4;i++){ vec4 r=roofs[i]; if(W.x>r.x&&W.z>r.y&&W.x<r.z&&W.z<r.w) k=0.; } if(k<=.003) gl_Position=vec4(2.,2.,2.,1.);
        float ember=.55+.45*sin(t*(2.+seed.y*4.)+a*5.); vC=mix(vec4(dull.rgb*dull.a,dull.a),vec4(hot*ember,.0),on)*k; vR=vec2(cos(a+t*sp),sin(a+t*sp)); }`,
    fragmentShader: `uniform float flatness; varying vec4 vC; varying vec2 vR; void main(){ vec2 q=gl_PointCoord*2.-1.; q=vec2(q.x*vR.x-q.y*vR.y,q.x*vR.y+q.y*vR.x); q.y*=1.+(vC.a>0.?flatness:0.); float d=length(q); if(d>=1.) discard; float f=1.-d; gl_FragColor=vC*(f*f*.6+smoothstep(.0,.55,f)*.4*f); }` }));
  p.frustumCulled = false; p.renderOrder = 6; p.name = 'drift'; w.add(p); w.updaters.push((dt, t) => { u.t.value = t; perMetre(); }); return p;
}

// ---------- the dark patch under everybody ----------
let blobGeo = null, blobMat = null;
export function footShadow(r) { // tight and dark at the shoes, trailing off to nothing
  if (!blobMat) {
    const N = 64, D = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const d = Math.min(1, Math.hypot((i % N + 0.5) / N * 2 - 1, ((i / N | 0) + 0.5) / N * 2 - 1)), f = 1 - d; D[i * 4 + 3] = 255 * Math.min(1, 0.8 * f * f * (3 - 2 * f) + 0.45 * Math.max(0, 1 - d / 0.5)); }
    const t = new THREE.DataTexture(D, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    blobGeo = new THREE.PlaneGeometry(2, 2); blobGeo.rotateX(-Math.PI / 2); blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  }
  const m = new THREE.Mesh(blobGeo, blobMat); m.scale.setScalar(r); m.renderOrder = 2; return m;
}
