// The old baths under the Pleiades: round stone columns, a sunken pool with stars in the floor of it,
// a great star chart over a lion's-head spout, and an oil lamp in every niche.
import * as THREE from 'three';
import { E } from './engine.js';
import { PROPS } from './world.js';
import { BRASS, WARM } from './scenery.js';

const PI = Math.PI, TAU = PI * 2, PALE = 0xfffaea, SHADE = 0xcfcaba, WORN = 0xe8e2d2;
const LP = new THREE.Color(PALE).multiplyScalar(2), LS = new THREE.Color(SHADE).multiplyScalar(1.7), LW = new THREE.Color(WORN).multiplyScalar(1.9); // the slab texture is dark, so it is lifted
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const star = (g, x, y, r, col, spin = 0, inner = 0.16) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + spin, q = i % 2 ? r * inner : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); };
const sheet = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// The floor of the pool: rings of small tiles, and the Seven Sisters among the other stars.
const SEVEN = [[0.02, -0.02, 30], [-0.3, -0.12, 25], [0.34, 0.1, 27], [-0.12, 0.34, 23], [0.2, -0.42, 24], [-0.46, 0.3, 22], [0.44, 0.44, 13]];
let mosaicTex; const mosaic = () => mosaicTex ||= sheet(1024, 1024, g => {
  const R = rng(4211), C = 512; g.fillStyle = '#16292e'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 25; i++) { const r = 500 - i * 20, n = Math.max(6, Math.round(TAU * r / 25)); for (let k = 0; k < n; k++) { const a = k / n * TAU + i * 0.37, b = a + TAU / n * 0.9, v = R(); g.fillStyle = i < 2 ? `hsl(45,${10 + v * 8 | 0}%,${58 + v * 14 | 0}%)` : `hsl(${186 + v * 16 | 0},${18 + v * 14 | 0}%,${26 + v * 15 | 0}%)`; g.beginPath(); g.arc(C, C, r, a, b); g.arc(C, C, r - 17, b, a, true); g.closePath(); g.fill(); } }
  const at = ([x, y]) => [C + x * 440, C + y * 440]; g.strokeStyle = 'rgba(236,226,190,.65)'; g.lineWidth = 4; g.setLineDash([8, 10]); g.beginPath(); for (const i of [5, 1, 0, 2, 6]) g.lineTo(...at(SEVEN[i])); g.moveTo(...at(SEVEN[4])); g.lineTo(...at(SEVEN[0])); g.lineTo(...at(SEVEN[3])); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 16; i++) { const a = R() * TAU, d = 0.25 + R() * 0.7; star(g, C + Math.cos(a) * d * 440, C + Math.sin(a) * d * 440, 9 + R() * 9, '#b9c9c4', 0, 0.3); }
  SEVEN.forEach((s, i) => star(g, ...at(s), s[2] * 1.7, i === 6 ? '#8f8a70' : '#fff2c4', 0, 0.24)); // the seventh has not been polished
});
// The chart over the spout: one enormous star, its rings, and clouds along the bottom.
let chartTex; const chart = () => chartTex ||= sheet(512, 768, g => {
  const R = rng(977); const bg = g.createRadialGradient(256, 250, 10, 256, 300, 560); bg.addColorStop(0, '#5c7076'); bg.addColorStop(0.35, '#33454c'); bg.addColorStop(1, '#1b272d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 768);
  g.strokeStyle = 'rgba(8,14,16,.5)'; g.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const x = R() * 512, y = R() * 768; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y + 34); g.stroke(); }
  g.strokeStyle = 'rgba(214,214,196,.55)'; g.lineWidth = 2.5; for (const r of [70, 128, 188, 244]) { g.beginPath(); g.arc(256, 250, r, 0, TAU); g.stroke(); } for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.beginPath(); g.moveTo(256 + Math.cos(a) * 40, 250 + Math.sin(a) * 40); g.lineTo(256 + Math.cos(a) * 244, 250 + Math.sin(a) * 244); g.stroke(); }
  for (let i = 0; i < 80; i++) { g.fillStyle = '#d8dccc'; g.globalAlpha = 0.4 + R() * 0.6; g.beginPath(); g.arc(R() * 512, R() * 620, 1 + R() * 2.4, 0, TAU); g.fill(); } g.globalAlpha = 1;
  const p = [[84, 470], [150, 520], [214, 498], [300, 540], [372, 486], [430, 520]]; g.beginPath(); for (const q of p) g.lineTo(...q); g.stroke(); for (const q of p) star(g, ...q, 17, '#f4eccc', 0, 0.3); for (const q of [[90, 120], [424, 150], [396, 330], [110, 350], [200, 90], [330, 420]]) star(g, ...q, 13, '#e6e2cc', 0, 0.3);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#5d6a68' : '#75817c'; g.strokeStyle = '#11191c'; g.lineWidth = 4; g.beginPath(); g.arc(256 + s * (250 - i * 21), 700 + i * 9, 58 - i * 3, 0, TAU); g.fill(); g.stroke(); }
  star(g, 256, 250, 74, '#d8cc98', PI / 4, 0.2); star(g, 256, 250, 128, '#fff6d4', 0, 0.13);
});

const WATER = {
  vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  // Looks through to the tiles, and works out what each bit of the surface would be reflecting.
  fragmentShader: `uniform float t; uniform sampler2D map; uniform vec3 lamps[NL]; uniform vec4 disc, hall; varying vec3 vW;
  vec2 rip(vec2 p){ vec2 g=vec2(0.); g+=vec2(1.,.35)*cos(dot(p,vec2(1.9,.7))+t*.8); g+=vec2(-.5,1.)*cos(dot(p,vec2(-1.1,2.3))-t*.95); g+=vec2(.4,1.)*.8*cos(dot(p,vec2(1.3,4.1))+t*1.3+sin(p.x*1.7)); g+=vec2(.9,-.5)*.6*cos(dot(p,vec2(4.7,-2.6))-t*1.1+sin(p.y)); return g; }
  void main(){ vec3 V=normalize(cameraPosition-vW); vec2 r=rip(vW.xz); vec3 N=normalize(vec3(r.x*.011,1.,r.y*.011)), R=reflect(-V,N);
    vec2 q=vW.xz-V.xz/max(V.y,.25)*.55+r*.022; vec2 d=(q-disc.xy)/disc.z; float in1=1.-smoothstep(.985,1.,length(d)); vec3 tile=texture2D(map,vec2(d.x,-d.y)*.49+.5).rgb;
    vec2 sl=abs(fract(q*.8)-.5); float joint=smoothstep(.47,.5,max(sl.x,sl.y)); vec3 bed=mix(vec3(.045,.125,.14),vec3(.024,.07,.08),joint); vec3 c=mix(bed,tile*vec3(1.05,1.45,1.5),in1);
    float ca=pow(max(0.,1.-abs(sin(q.x*2.1+r.x*.5+t*.3)+sin(q.y*2.4+r.y*.5-t*.25))*.9),3.); c+=vec3(.03,.075,.075)*ca;
    float f=.04+.7*pow(1.-max(V.y,0.),3.6); // the hall, upside down
    float tx=(sign(R.x)*hall.x-vW.x+hall.w)/(abs(R.x)<1e-4?1e-4:R.x), tz=(hall.y-vW.z)/min(R.z,-1e-4); vec3 h=vec3(.13,.17,.17);
    if(R.z<0.&&tz<tx){ vec3 P=vW+R*tz; h=mix(vec3(.17,.19,.18),vec3(.09,.12,.13),smoothstep(6.,11.,P.y)); float ax=abs(P.x-hall.w); if(ax<1.75&&P.y<6.2)h=vec3(.08,.12,.14)+vec3(.9,.85,.6)*exp(-length(vec2(ax,P.y-4.6))*2.6); else if(ax<2.3)h*=1.5; }
    else { vec3 P=vW+R*tx; float b=abs(fract((P.z-hall.z)/8.+.5)-.5)*8.; if(P.y<7.)h=mix(vec3(.34,.35,.32),vec3(.06,.085,.09),smoothstep(.5,.62,b)); }
    c=mix(c,h,f); for(int i=0;i<NL;i++){ vec3 L=lamps[i]-vW; float l=length(L); vec3 e=L/l-R; e.y*=.3; c+=vec3(1.5,.72,.24)*exp(-dot(e,e)*l*l*3.2)*(.35+f)*1.5; }
    float gl=smoothstep(2.25,2.9,r.x*.7+r.y); c+=vec3(.16,.22,.22)*gl; gl_FragColor=vec4(c*vec3(.5,.42,.42),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
};
function flame(w, q, x, y, z, k = 1) { // a clay lamp with its wick lit
  q.geo('stone', new THREE.SphereGeometry(0.2, 12, 6, 0, TAU, PI / 2, PI / 2), 0xb08a68, x, y + 0.16, z, 0, 0, 0, k, k * 0.8, k); q.cyl('flat', 0x2a1c14, x, y + 0.155, z, 0.17 * k, 0.02, { seg: 12 });
  q.geo('lit', new THREE.SphereGeometry(1, 8, 8), new THREE.Color(2.4, 1.15, 0.36), x, y + 0.31, z, 0, 0, 0, 0.05 * k, 0.14 * k, 0.05 * k); q.halo(WARM, x, y + 0.3, z + 0.12, 1.5 * k, 0.5, { sy: 1.9 * k });
}
const glow = (w, x, y, z, i, d) => { const L = new THREE.PointLight(0xffa650, i, d, 1.5); L.position.set(x, y, z); w.add(L); w.lights.push(L); const s = x * 7 + z; w.updaters.push((dt, t) => { L.color.setRGB(1, 0.62 + Math.sin(t * 9 + s) * 0.02 + Math.sin(t * 5.3 + s * 2) * 0.02, 0.3); }); };
const out = (p, x, z) => { const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0); return [p.x + x * c + z * s, p.z - x * s + z * c]; };

Object.assign(PROPS, {
  bathcolumn(w, p) { // one stout round column on a square block, with a leafy capital
    const h = p.h || 7, seg = E.lowfx ? 12 : 22; w.kit.prop(p, () => {}, q => {
      q.box('slab', LS, 0, 0.42, 0, 1.36, 0.84, 1.36); q.box('slab', LP, 0, 0.88, 0, 1.24, 0.12, 1.24);
      for (const [y, r, t] of [[1.02, 0.56, 0.1], [1.24, 0.5, 0.075]]) q.ring('slab', LP, 0, y, 0, r - t * 0.4, t, { rx: PI / 2, seg, ts: 8 }); q.cyl('slab', LW, 0, 1.12, 0, 0.5, 0.24, { seg });
      q.cyl('slab', LP, 0, (h - 1.25 + 1.2) / 2, 0, 0.45, h - 2.45, { seg, top: 0.9 }); q.ring('slab', LS, 0, h - 1.22, 0, 0.42, 0.06, { rx: PI / 2, seg, ts: 6 });
      q.cyl('slab', LW, 0, h - 0.75, 0, 0.4, 0.9, { seg, top: 1.45 });
      if (!E.lowfx) for (const [n, y, r, s, tw] of [[8, h - 0.98, 0.44, 0.17, 0], [8, h - 0.64, 0.53, 0.16, PI / 8]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + tw, c = q.at(Math.sin(a) * r, y, Math.cos(a) * r, a); c.geo('slab', new THREE.SphereGeometry(1, 7, 6), LP, 0, 0, 0, -0.25, 0, 0, s * 0.85, s * 1.25, 0.07); c.ring('slab', LP, 0, s * 1.05, 0.05, 0.05, 0.035, { ry: PI / 2, seg: 8, ts: 5 }); }
      for (const a of [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4]) { const c = q.at(Math.sin(a) * 0.68, h - 0.36, Math.cos(a) * 0.68, a); c.ring('slab', LP, 0, 0, 0, 0.1, 0.05, { ry: PI / 2, seg: 12, ts: 6 }); }
      q.box('slab', LP, 0, h - 0.12, 0, 1.3, 0.24, 1.3);
    });
    w.wallAbs(p.x, p.z, 1.36, 1.36, -1, h);
  },
  starpool(w, p) { // square at the far end and round at the near one. w across, d long, z is the middle of the straight part
    const W = p.w / 2, z0 = p.z - p.d / 2, z1 = p.z + p.d / 2, S = new THREE.Shape(), lamps = p.lamps.map(l => new THREE.Vector3(...l));
    S.moveTo(-W, z0); S.lineTo(W, z0); S.lineTo(W, z1); S.absarc(0, z1, W, 0, PI, false); S.closePath();
    const g = new THREE.ShapeGeometry(S, 28); g.rotateX(PI / 2); const ix = g.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } g.computeVertexNormals();
    const u = { t: { value: 0 }, map: { value: mosaic() }, lamps: { value: lamps }, disc: { value: new THREE.Vector4(p.x, p.z + 2.4, W * 0.74, 0) }, hall: { value: new THREE.Vector4(p.hall[0], p.hall[1], p.hall[2], p.x) } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...WATER, uniforms: u, defines: { NL: lamps.length } })); m.position.set(p.x, 0.13, 0); w.add(m); w.updaters.push((dt, t) => { u.t.value = t; });
    const q = w.kit.pen(p.x, 0, p.z), R = rng(313), cw = 0.95, D = p.d / 2, n = Math.round(p.d / 1.5); const stone = (c, x, y, z, a, b) => { c.box('slab', new THREE.Color(LP).multiplyScalar(0.82 + R() * 0.2), x, y + 0.17, z, a, 0.32 + R() * 0.02, b); c.box('slab', LS, x, y + 0.05, z, a + 0.1, 0.1, b + 0.02); };
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) stone(q, s * (W + cw / 2 - 0.06), 0, -D + (i + 0.5) * p.d / n, cw, p.d / n - 0.03);
    const k = Math.round(p.w / 1.6) + 1; for (let i = 0; i < k; i++) stone(q, (i + 0.5 - k / 2) * (p.w + cw * 2) / k, 0, -D - cw / 2 + 0.06, (p.w + cw * 2) / k - 0.03, cw);
    const N = 13; for (let i = 0; i < N; i++) { const a0 = -PI / 2 + i * PI / N + 0.006, a1 = a0 + PI / N - 0.012, A = W - 0.06, B = W + cw, T = new THREE.Shape(); T.absarc(0, 0, B, a0, a1, false); T.absarc(0, 0, A, a1, a0, true); T.closePath(); q.geo('slab', new THREE.ExtrudeGeometry(T, { depth: 0.33, bevelEnabled: false, curveSegments: 5 }), new THREE.Color(LP).multiplyScalar(0.82 + R() * 0.2), 0, 0, D, -PI / 2, 0, -PI / 2 + 0); }
    w.wallAbs(p.x, p.z - cw / 2, p.w + cw * 2 - 0.1, p.d + cw, -0.1, 0.7); w.circle(p.x, z1, W + cw - 0.05, -0.1, 0.7); const L = new THREE.PointLight(0xb8d4d4, 24, 22, 1.3); L.position.set(p.x, 5.2, z1 + 4); w.add(L); w.lights.push(L); // light off the water
  },
  starchart(w, p) { // the great arched panel, its carved surround, and the lion that fills the trough
    const T = new THREE.Shape(), r = 1.7, h = 4.3; T.moveTo(-r, 0); T.lineTo(r, 0); T.lineTo(r, h); T.absarc(0, h, r, 0, PI, false); T.closePath(); const g = new THREE.ShapeGeometry(T, 20), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / (2 * r) + 0.5, P.getY(i) / (h + r));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: chart(), roughness: 0.7, emissiveMap: chart(), emissive: 0xffffff, emissiveIntensity: 0.42 })); m.position.set(p.x, 1.5, p.z + 0.12); w.add(m);
    const q = w.kit.pen(p.x, 0, p.z), seg = E.lowfx ? 10 : 20; q.halo(0xf2ecc4, 0, 1.5 + 4.1, 0.2, 4.4, 0.34);
    for (let i = 0; i < seg; i++) { const a = (i + 0.5) / seg * PI, L = PI * (r + 0.45) / seg; const c = q.at(Math.cos(a) * (r + 0.42), 1.5 + h + Math.sin(a) * (r + 0.42), 0.24, 0, 0, a - PI / 2); c.box('stone', i % 2 ? PALE : WORN, 0, 0, 0, L * 1.12, 0.74, 0.46); if (!E.lowfx) c.ring('stone', PALE, 0, 0, 0.25, 0.15, 0.03, { seg: 12, ts: 5 }); }
    q.ring('stone', PALE, 0, 1.5 + h, 0.42, r + 0.84, 0.08, { arc: PI, seg: 28 }); q.ring('stone', SHADE, 0, 1.5 + h, 0.42, r + 0.03, 0.07, { arc: PI, seg: 28 });
    for (const s of [-1, 1]) { const c = q.at(s * (r + 0.42), 0, 0.4); c.box('stone', SHADE, 0, 0.75, 0, 0.98, 1.5, 0.98); c.box('stone', PALE, 0, 1.55, 0, 0.9, 0.14, 0.9); c.cyl('stone', PALE, 0, 3.4, 0, 0.31, 3.6, { seg: 14, top: 0.92 }); c.ring('stone', PALE, 0, 1.74, 0, 0.31, 0.07, { rx: PI / 2, seg: 14 }); c.cyl('stone', WORN, 0, 5.38, 0, 0.3, 0.5, { seg: 12, top: 1.5 }); c.box('stone', PALE, 0, 5.72, 0, 0.94, 0.2, 0.9); if (!E.lowfx) for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.ball('stone', PALE, Math.sin(a) * 0.37, 5.4, Math.cos(a) * 0.37, 0.09, 0.17); } }
    // trough, lion, and the water falling out of it
    q.box('stone', PALE, 0, 0.62, 0.72, 3.5, 1.24, 1.3); q.box('stone', SHADE, 0, 0.1, 0.72, 3.7, 0.2, 1.5); q.box('stone', PALE, 0, 1.3, 0.72, 3.75, 0.14, 1.5); q.box('lit', new THREE.Color(0x3a7076), 0, 1.38, 0.78, 3.0, 0.02, 0.9);
    const l = q.at(0, 1.98, 0.36); l.ring('stone', PALE, 0, 0, 0, 0.42, 0.1, { seg: 18 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; l.ball('stone', WORN, Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0.06, 0.12); } l.ball('stone', PALE, 0, 0.04, 0.1, 0.24); l.ball('stone', PALE, 0, -0.05, 0.3, 0.12); for (const s of [-1, 1]) { l.ball('flat', 0x1c1a16, s * 0.09, 0.1, 0.31, 0.03); l.ball('stone', PALE, s * 0.2, 0.22, 0.1, 0.08); } l.ball('flat', 0x14120f, 0, -0.15, 0.33, 0.06, 0.04);
    const mat = new THREE.MeshBasicMaterial({ color: 0x9cc8cc, transparent: true, opacity: 0.6, depthWrite: false }), jet = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.5, 8), mat); jet.position.set(p.x, 1.6, p.z + 0.74); w.add(jet); w.updaters.push((dt, t) => { jet.scale.x = 1 + Math.sin(t * 17) * 0.14; });
    w.wallAbs(p.x, p.z + 0.7, 5.3, 1.6, -0.1, 7); const L = new THREE.PointLight(0xd8e4d0, 14, 11, 1.4); L.position.set(p.x, 5, p.z + 2.4); w.add(L); w.lights.push(L);
  },
  lampniche(w, p) { // an arched hollow in the wall with an oil lamp on a shell-shaped shelf, facing +z
    w.kit.prop(p, () => {}, q => {
      const T = new THREE.Shape(), r = 0.5, h = 1.15; T.moveTo(-r, 0); T.lineTo(r, 0); T.lineTo(r, h); T.absarc(0, h, r, 0, PI, false); T.closePath(); q.geo('lit', new THREE.ShapeGeometry(T, 10), new THREE.Color(0.34, 0.2, 0.1), 0, 2.0, 0.03);
      for (const s of [-1, 1]) q.box('stone', PALE, s * 0.6, 2.58, 0.1, 0.22, 1.2, 0.24); for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * PI; q.at(Math.cos(a) * 0.61, 3.15 + Math.sin(a) * 0.61, 0.1, 0, 0, a - PI / 2).box('stone', i % 2 ? WORN : PALE, 0, 0, 0, 0.3, 0.24, 0.24); }
      q.geo('stone', new THREE.SphereGeometry(0.56, 14, 6, 0, TAU, PI / 2, PI / 2), WORN, 0, 1.92, 0.16, 0, 0, 0, 1, 0.8, 0.75); q.cyl('stone', PALE, 0, 1.96, 0.2, 0.62, 0.1, { seg: 16 }); q.ball('stone', PALE, 0, 1.42, 0.14, 0.09);
      flame(w, q, 0, 2.02, 0.3, 1.25);
    }); const [x, z] = out(p, 0, 0.95); glow(w, x, (p.y || 0) + 2.7, z, p.i ?? 9, 7.5);
  },
  bathshelf(w, p) { // rolled towels, egg boxes, a card
    w.kit.prop(p, () => {}, q => { const R = rng(Math.abs(p.x * 91 | 0) + 5); for (const s of [-1, 1]) q.box('wood', 0x7c6450, s * 1.0, 0.95, 0, 0.09, 1.9, 0.5); q.box('wood', 0x54443a, 0, 0.95, -0.22, 2, 1.9, 0.05); for (const y of [0.12, 0.72, 1.32, 1.88]) q.box('wood', 0x8a705a, 0, y, 0, 2.08, 0.07, 0.52);
      for (const y of p.boxes ? [0.15] : [0.15, 0.75, 1.35]) for (let i = 0; i < 5; i++) q.cyl('flat', new THREE.Color(0xcfc8b8).multiplyScalar(0.75 + R() * 0.25), -0.74 + i * 0.37, y + 0.2, 0.02, 0.16, 0.42, { seg: 10, rx: PI / 2 });
      if (p.boxes) for (const y of [0.75, 1.35]) for (const x of [-0.6, 0.05, 0.68]) { q.box('flat', 0x8d877a, x, y + 0.05, 0.03, 0.52, 0.09, 0.34); for (let i = 0; i < 8; i++) if (R() < 0.85) q.ring('brass', 0xffe0a0, x - 0.18 + (i % 4) * 0.12, y + 0.13, -0.05 + (i > 3) * 0.15, 0.032, 0.011, { rx: 1.1, seg: 8, ts: 4 }); }
    }); const t = Math.abs(Math.sin(p.rot || 0)) > 0.5; w.wallAbs(p.x, p.z, t ? 0.56 : 2.1, t ? 2.1 : 0.56, (p.y || 0) - 0.1, (p.y || 0) + 1.95);
  },
  mopbucket(w, p) { // and, behind it, the seventh lamp
    w.kit.prop(p, () => {}, q => { q.cyl('plate', 0x8a9490, 0, 0.2, 0, 0.18, 0.4, { seg: 14, top: 1.25 }); q.cyl('flat', 0x26383a, 0, 0.36, 0, 0.2, 0.02, { seg: 14 }); q.rod('wood', 0xa08462, new THREE.Vector3(0.02, 0.3, 0), new THREE.Vector3(-0.1, 1.75, -0.36), 0.022, 7); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; q.rod('flat', 0xa8a294, new THREE.Vector3(0.02, 0.42, 0), new THREE.Vector3(Math.sin(a) * 0.13, 0.36, Math.cos(a) * 0.13), 0.02, 5); } flame(w, q, 0.55, 0, -0.12, 1); });
    const [x, z] = out(p, 0.55, 0.3); glow(w, x, (p.y || 0) + 0.7, z, 3.5, 4.5); w.circle(p.x, p.z, 0.26, (p.y || 0) - 0.1, (p.y || 0) + 1.8);
  },
  painttap(w, p) { // a wheel on a pipe, painted shut
    w.kit.prop(p, () => {}, q => { q.cyl('rust', 0xb4a48c, 0, 3.2, 0.2, 0.13, 6.4, { seg: 12 }); for (const y of [0.3, 2.2, 4.4]) q.cyl('plate', 0x6a645a, 0, y, 0.2, 0.2, 0.12, { seg: 12 }); q.cyl('plate', 0x8a3a2c, 0, 1.3, 0.42, 0.06, 0.4, { seg: 8, rx: PI / 2 }); q.ring('plate', 0x8a3a2c, 0, 1.3, 0.62, 0.27, 0.035, { seg: 20 }); for (let i = 0; i < 3; i++) q.box('plate', 0x8a3a2c, 0, 1.3, 0.62, 0.5, 0.04, 0.04, 0, 0, i * PI / 3); q.box('brass', BRASS, 0, 1.85, 0.36, 0.6, 0.28, 0.03); });
    const [x, z] = out(p, 0, 0.3), [lx, lz] = out(p, 0.6, 1.8), L = new THREE.PointLight(0xc8dcd8, 11, 9, 1.4); L.position.set(lx, 3.4, lz); w.add(L); w.lights.push(L); w.circle(x, z, 0.35, (p.y || 0) - 0.1, (p.y || 0) + 6);
  },
  bathdoor(w, p) { // the stair head: a small old stone porch the resort was built round. Facing +z, dark inside
    w.kit.prop(p, () => {}, q => { q.box('stone', 0xd0ccbe, 0, 2.2, -1.6, 4.4, 4.4, 2.4); q.box('stone', 0xf0ecdc, 0, 4.5, -1.4, 4.9, 0.3, 3.1); { const G = new THREE.Shape(); G.moveTo(-2.5, 0); G.lineTo(2.5, 0); G.lineTo(0, 1.25); G.closePath(); q.geo('stone', new THREE.ExtrudeGeometry(G, { depth: 3, bevelEnabled: false }), 0xe0dccc, 0, 4.65, -2.9); q.geo('slab', new THREE.CircleGeometry(0.34, 16), 0xb0ac9c, 0, 5.12, 0.12); } const T = new THREE.Shape(), r = 0.95; T.moveTo(-r, 0); T.lineTo(r, 0); T.lineTo(r, 2.1); T.absarc(0, 2.1, r, 0, PI, false); T.closePath(); q.geo('lit', new THREE.ShapeGeometry(T, 12), new THREE.Color(0.012, 0.022, 0.026), 0, 0.02, -0.37); for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * PI; q.at(Math.cos(a) * 1.15, 2.1 + Math.sin(a) * 1.15, -0.3, 0, 0, a - PI / 2).box('stone', i % 2 ? 0xe6e2d2 : 0xfffaea, 0, 0, 0, 0.44, 0.42, 0.3); }
      for (const s of [-1, 1]) { q.box('stone', 0xe6e2d2, s * 1.15, 1.05, -0.3, 0.42, 2.1, 0.3); q.box('stone', 0xd8d4c6, s * 1.75, 0.25, 0.05, 0.7, 0.5, 0.7); q.cyl('stone', 0xfffaea, s * 1.75, 2.35, 0.05, 0.25, 3.7, { seg: 12, top: 0.9 }); q.box('stone', 0xfffaea, s * 1.75, 4.25, 0.05, 0.7, 0.24, 0.7); } for (let i = 0; i < 3; i++) q.box('stone', new THREE.Color(0x8c8a80).multiplyScalar(0.7 - i * 0.2), 0, 0.03, -0.2 + i * -0.05, 1.9, 0.04, 0.5); });
    w.wallAbs(p.x, p.z - 1.55, 4.5, 2.5, -0.1, 5); for (const s of [-1, 1]) w.wallAbs(p.x + s * 1.75, p.z + 0.05, 0.72, 0.72, -0.1, 5);
  },
});
