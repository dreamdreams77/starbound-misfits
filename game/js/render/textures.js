// PBR textures. Most are drawn in code; six surfaces start from a picture in assets/surfaces. Each kind has a colour map,
// a roughness map (puddles and polish read as wet or worn) and a normal map derived from a height field.
import * as THREE from 'three';

let RES = 512, NORMALS = true;
export function setTextureQuality(q) { RES = q === 'low' ? 256 : 512; NORMALS = q !== 'low'; }

// ---------- noise ----------
const P = new Uint8Array(512); { const p = [...Array(256).keys()]; let s = 1337; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const fade = t => t * t * (3 - 2 * t);
function vnoise(x, y, per = 256) { // tileable value noise
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a, b) => P[(P[((a % per) + per) % per & 255] + (((b % per) + per) % per)) & 511] / 255;
  const u = fade(xf), v = fade(yf);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, oct = 4, per = 8) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f, per * f); n += a; a *= 0.5; f *= 2; } return s / n; }
let SEED = 0; const rnd = () => { SEED = (SEED * 16807 + 11) % 2147483647; return (SEED % 10000) / 10000; };

// A texture "kind" fills three float arrays per pixel: colour (r,g,b 0..1), height (0..1), roughness (0..1).
function build(kind, fn, opts = {}) {
  const N = opts.res || RES; SEED = kind.length * 977 + 3;
  const col = new Float32Array(N * N * 3), hgt = new Float32Array(N * N), rough = new Float32Array(N * N);
  fn({ N, col, hgt, rough, set(i, r, g, b, h, ro) { col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; hgt[i] = h; rough[i] = ro; } });
  const toCanvas = (getter) => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const img = g.createImageData(N, N); const d = img.data; for (let i = 0; i < N * N; i++) { const [r, gg, b] = getter(i); d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; } g.putImageData(img, 0, 0); return c; };
  const cMap = toCanvas(i => [col[i * 3] * 255, col[i * 3 + 1] * 255, col[i * 3 + 2] * 255]);
  const rMap = toCanvas(i => { const v = rough[i] * 255; return [v, v, v]; }); // three reads roughness from G
  let nMap = null;
  if (NORMALS) {
    const s = opts.bump ?? 2.5;
    nMap = toCanvas(i => {
      const x = i % N, y = (i / N) | 0; const at = (xx, yy) => hgt[((yy + N) % N) * N + ((xx + N) % N)];
      const dx = (at(x + 1, y) - at(x - 1, y)) * s, dy = (at(x, y + 1) - at(x, y - 1)) * s;
      const l = Math.hypot(dx, dy, 1); return [(-dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255];
    });
  }
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: mk(cMap, true), roughnessMap: mk(rMap), normalMap: nMap ? mk(nMap) : null, canvas: cMap };
}
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const hex = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// ---------- kinds ----------
const KINDS = {
  concrete: ({ N, set }) => { // worn paving slabs in staggered courses: dark joints, chipped corners, cracks, oil stains
    const rows = 4;
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const row = (y * rows) | 0, cols = 2 + (row % 2);
      const fx = x * cols + (row % 2) * 0.5, sx = fx % 1, sy = (y * rows) % 1, id = ((fx | 0) % cols) * 17 + row * 5;
      const n = fbm(x * 8, y * 8, 5, 8), grit = vnoise(x * 180, y * 180, 180), stain = fbm(x * 3 + 7, y * 3, 4, 3);
      const wob = (vnoise(x * 24, y * 24, 24) - 0.5) * 0.02; const ex = Math.min(sx, 1 - sx) / cols + wob * 0.4, ey = Math.min(sy, 1 - sy) / rows + wob * 0.4; const edge = Math.min(ex, ey), chip = Math.hypot(Math.max(0, 0.03 - ex), Math.max(0, 0.03 - ey)) > 0.034;
      const joint = edge < 0.006 || chip ? 1 : 0, bevel = clamp01((edge - 0.006) / 0.014);
      const ck = Math.abs(fbm(x * 4 + 11, y * 4 + 3, 4, 4) - 0.5), crack = !joint && ck < 0.0045 && vnoise(id * 3.1, 2.2) > 0.45 ? 1 : 0;
      let c = mix3(hex(0x74716a), hex(0x4c4a46), n); c = mix3(c, hex(0x5e4f3c), vnoise(id * 1.7, 4.4) * 0.6); c = mix3(c, hex(0x2c2418), clamp01((stain - 0.52) * 2.4));
      const g = (0.9 + (grit - 0.5) * 0.2) * (0.86 + vnoise(id * 2.3, 9.1) * 0.28) * lerp(0.72, 1, bevel); c = c.map(v => v * g * (joint ? 0.3 : crack ? 0.45 : 1));
      set(i, c[0], c[1], c[2], joint ? 0.05 : 0.45 + bevel * 0.3 + n * 0.2 + grit * 0.1 - crack * 0.3, joint ? 0.95 : clamp01(lerp(0.42, 0.78, n) + (vnoise(id * 5.3, 6.6) - 0.5) * 0.36)); // some slabs are worn smooth and catch the light; their neighbours don't
    }
  },
  plate: ({ N, set }) => { // painted structural iron: pale so it can be tinted, with rust blooms, chips and streaks
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const r = fbm(x * 5, y * 5, 5, 5), st = fbm(x * 26, y * 3, 3, 26), gr = vnoise(x * 150, y * 150, 150);
      const rust = clamp01((r - 0.5) * 5), streak = clamp01((st - 0.52) * 3) * 0.55; let c = mix3([0.62, 0.63, 0.6], [0.4, 0.4, 0.38], fbm(x * 9, y * 9 + 3, 4, 9));
      c = mix3(c, [0.36, 0.19, 0.09], Math.max(rust * 0.85, streak)); const g = 0.88 + gr * 0.2; c = c.map(v => v * g);
      set(i, c[0], c[1], c[2], 0.5 - rust * 0.25 + gr * 0.12, lerp(0.42, 0.85, Math.max(rust, streak)));
    }
  },
  ashlar: ({ N, set }) => { // soot-stained stone blocks for facades, pale so it can be tinted
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const row = (y * 6) | 0, fx = x * 3 + (row % 2) * 0.5, sx = fx % 1, sy = (y * 6) % 1, id = ((fx | 0) % 3) * 13 + row * 7;
      const e = Math.min(Math.min(sx, 1 - sx) * 2, Math.min(sy, 1 - sy)); const joint = e < 0.045, bev = clamp01((e - 0.045) * 9); const n = fbm(x * 10, y * 10, 4, 10), soot = fbm(x * 14, y * 2 + 1, 4, 14), gr = vnoise(x * 160, y * 160, 160);
      let c = mix3([0.64, 0.6, 0.52], [0.42, 0.4, 0.36], n); c = c.map(v => v * (0.84 + vnoise(id * 1.9, 3.3) * 0.3) * (0.92 + gr * 0.14) * (joint ? 0.35 : lerp(0.75, 1, bev)) * (1 - clamp01((soot - 0.45) * 1.8) * 0.5));
      set(i, c[0], c[1], c[2], joint ? 0 : 0.4 + bev * 0.35 + n * 0.2, 0.82 + gr * 0.12);
    }
  },
  flagstone: ({ N, set }) => { // worn pale slabs, four to a side
    for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N, gx = (x * 4) % 1, gy = (y * 4) % 1, id = (x * 4 | 0) * 5 + (y * 4 | 0) * 11, e = Math.min(gx, 1 - gx, gy, 1 - gy), joint = e < 0.014, n = fbm(x * 9, y * 9, 4, 9), wear = fbm(x * 3 + 2, y * 3, 3, 3), gr = vnoise(x * 150, y * 150, 150);
      const v = (0.42 + vnoise(id * 1.7, 2.1) * 0.1) * (0.78 + n * 0.36) * (0.94 + gr * 0.1) * (joint ? 0.4 : 1); set(i, v, v * 0.965, v * 0.89, joint ? 0 : 0.6 + n * 0.15 + clamp01((e - 0.014) * 30) * 0.2, joint ? 0.9 : 0.34 + wear * 0.4); }
  },
  wet: ({ N, set }) => KINDS.concrete({ N, set: (i, r, g, b, h, ro) => set(i, r * 0.8, g * 0.82, b * 0.86, h, ro * 0.45) }),
  marble: ({ N, set }) => { // Art Deco slate tiles with brass chevron inlay, polished
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N;
      const tile = ((x * 2 | 0) + (y * 2 | 0)) % 2, vein = Math.abs(fbm(x * 6, y * 6, 5, 6) - 0.5) < 0.012 ? 1 : 0;
      const lx = (x * 2) % 1, ly = (y * 2) % 1; const dia = Math.abs(Math.abs(lx - 0.5) + Math.abs(ly - 0.5) - 0.5) < 0.012 || Math.abs(Math.abs(lx - 0.5) + Math.abs(ly - 0.5) - 0.25) < 0.008;
      const edge = lx < 0.008 || ly < 0.008;
      let c = tile ? hex(0x4a5050) : hex(0x363c3e); c = c.map(v => v * (0.9 + fbm(x * 10, y * 10, 3, 10) * 0.2));
      if (vein) c = mix3(c, [0.6, 0.6, 0.58], 0.35);
      if (dia || edge) c = hex(0x9a7434);
      set(i, c[0], c[1], c[2], (dia || edge) ? 0.8 : 0.5 - vein * 0.1, (dia || edge) ? 0.3 : 0.24 + fbm(x * 5, y * 5, 3, 5) * 0.3); // worn unevenly, so a lamp overhead is a sheen and not a second lamp
    }
  },
  bark: ({ N, set }) => { for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const w = fbm(x * 4, y * 3, 3, 4) * 1.6; const r = Math.abs(Math.sin((x * 9 + w) * Math.PI)); const k = Math.pow(r, 0.55) * (0.7 + 0.3 * fbm(x * 24, y * 8, 3, 24)); const moss = Math.max(0, fbm(x * 5 + 3, y * 5, 3, 5) - 0.5) * 2.2; const c = mix3(mix3(hex(0x2c241e), hex(0xa08a72), k), hex(0x6c7a4c), Math.min(0.7, moss)); set(i, c[0], c[1], c[2], k, 0.95); } },
  planks: ({ N, set }) => {
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const row = (y * 8) | 0, ry = (y * 8) % 1;
      const off = (row * 0.37) % 1, seam = ((x + off) * 2) % 1 < 0.006;
      const grain = fbm(x * 5 + row * 1.7, y * 64, 3, 64) * 0.75 + vnoise(x * 9, y * 120, 120) * 0.25;
      const nail = (Math.abs(((x + off) * 2) % 1 - 0.03) < 0.006 && Math.abs(ry - 0.5) < 0.05);
      const gap = ry < 0.04 || seam;
      let c = mix3(hex(0x74502f), hex(0x4a3220), grain * 0.6 + vnoise(row * 3, 0.5) * 0.4);
      if (nail) c = [0.18, 0.17, 0.16];
      c = c.map(v => v * (gap ? 0.25 : 1));
      set(i, c[0], c[1], c[2], gap ? 0 : 0.6 + grain * 0.15, nail ? 0.3 : 0.75 + grain * 0.15);
    }
  },
  grate: ({ N, set }) => {
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const gx = (x * 16) % 1, gy = (y * 16) % 1;
      const bar = gx < 0.22 || gy < 0.14; const rust = fbm(x * 6, y * 6, 4, 6);
      let c = bar ? mix3(hex(0x5e5750), hex(0x7a4a2a), clamp01((rust - 0.45) * 3)) : hex(0x060606);
      set(i, c[0], c[1], c[2], bar ? 1 : 0, bar ? 0.45 + rust * 0.4 : 1);
    }
  },
  brick: ({ N, set }) => {
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const row = (y * 16) | 0; const bx = (x * 8 + (row % 2) * 0.5) % 1, by = (y * 16) % 1;
      const mortar = bx < 0.05 || by < 0.1; const id = ((x * 8 + (row % 2) * 0.5) | 0) * 31 + row * 7;
      const n = fbm(x * 20, y * 20, 3, 20), soot = fbm(x * 2, y * 2 + 5, 4, 2);
      let c = mortar ? hex(0x2a2622) : mix3(hex(0x7a5240), hex(0x523c30), vnoise(id, 0.3));
      c = c.map(v => v * (0.85 + n * 0.3) * (1 - clamp01((soot - 0.5) * 1.5) * 0.5));
      set(i, c[0], c[1], c[2], mortar ? 0.1 : 0.7 + n * 0.2, mortar ? 0.95 : 0.8);
    }
  },
  deco: ({ N, set }) => { // slate wall panel with fluting, brass bands, grime running down
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const flute = Math.sin(x * Math.PI * 32) * 0.5 + 0.5;
      const band = (y > 0.08 && y < 0.1) || (y > 0.9 && y < 0.92); const grime = fbm(x * 12, y * 2, 4, 12) * (0.6 + y * 0.6);
      const rivet = band && ((x * 16) % 1) < 0.05;
      let c = band ? hex(0x8a6a2e) : mix3(hex(0x5c6058), hex(0x3a3c38), flute * 0.5 + grime * 0.5);
      if (!band) c = mix3(c, hex(0x2e2216), clamp01((grime - 0.55) * 2));
      set(i, c[0], c[1], c[2], band ? 0.9 + rivet * 0.1 : flute * 0.5, band ? 0.3 : 0.6 + grime * 0.2);
    }
  },
  rust: ({ N, set }) => { // corroded steel plate with rivets and streaks
    for (let i = 0; i < N * N; i++) {
      const x = i % N / N, y = ((i / N) | 0) / N; const r = fbm(x * 6, y * 6, 5, 6), streak = fbm(x * 30, y * 2, 3, 30);
      const px = (x * 2) % 1, py = (y * 2) % 1; const seam = px < 0.01 || py < 0.01; const rivet = (Math.hypot((px * 16) % 1 - 0.5, py - 0.05) < 0.25 && py < 0.08) || (Math.hypot(px - 0.05, (py * 16) % 1 - 0.5) < 0.25 && px < 0.08);
      let c = mix3(hex(0x3c3a38), hex(0x7a3a1a), clamp01((r - 0.35) * 2.2)); c = mix3(c, hex(0x5a2a14), clamp01((streak - 0.5) * 2) * 0.6);
      if (seam) c = c.map(v => v * 0.4);
      set(i, c[0], c[1], c[2], r * 0.4 + (rivet ? 0.6 : 0) - (seam ? 0.3 : 0), 0.55 + r * 0.4);
    }
  },
  brass: ({ N, set }) => {
    for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const n = fbm(x * 8, y * 8, 4, 8), tarn = clamp01((fbm(x * 3, y * 3 + 2, 4, 3) - 0.5) * 2.5);
      const c = mix3(hex(0xb08a44), hex(0x4a5a3a), tarn * 0.6); set(i, c[0], c[1], c[2], n * 0.3, 0.25 + n * 0.2 + tarn * 0.3); }
  },
  iron: ({ N, set }) => {
    for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const n = fbm(x * 10, y * 10, 4, 10); const c = mix3(hex(0x4a4844), hex(0x5e4632), clamp01((n - 0.5) * 2)); set(i, c[0], c[1], c[2], n * 0.4, 0.45 + n * 0.35); }
  },
  cloth: ({ N, set }) => { // neutral wool weave, tinted per material colour
    for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const w = (Math.sin(x * N * 0.9) * Math.sin(y * N * 0.9)) * 0.5 + 0.5; const n = fbm(x * 6, y * 6, 4, 6), wear = fbm(x * 2 + 4, y * 2, 3, 2);
      const v = 0.78 + w * 0.12 + (n - 0.5) * 0.25 + clamp01((wear - 0.6) * 2) * 0.15; set(i, v, v, v * 0.97, w * 0.6 + n * 0.4, 0.88); }
  },
  snow: ({ N, set }) => { for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const n = fbm(x * 8, y * 8, 4, 8); const v = 0.78 + n * 0.15; set(i, v * 0.95, v, v * 1.02, n, 0.7); } },
  moss: ({ N, set }) => { for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const n = fbm(x * 8, y * 8, 5, 8), sp = vnoise(x * 120, y * 120, 120); let c = mix3(hex(0x16241e), hex(0x2c3a2e), n); if (sp > 0.93) c = [0.45, 0.75, 0.9]; set(i, c[0], c[1], c[2], n, 0.95); } },
  cobble: ({ N, set }) => {
    for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const row = (y * 12) | 0; const cx = (x * 8 + (row % 2) * 0.5) % 1, cy = (y * 12) % 1;
      const d = Math.min(cx, 1 - cx, cy * 1.5, (1 - cy) * 1.5); const stone = clamp01(d * 6); const n = fbm(x * 16, y * 16, 3, 16); const wet = clamp01((fbm(x * 3, y * 3, 3, 3) - 0.5) * 4);
      const c = mix3(hex(0x1a1c1e), mix3(hex(0x55595e), hex(0x3a3e42), n), stone); set(i, c[0], c[1], c[2], stone * 0.8 + n * 0.2, lerp(0.75, 0.15, wet * stone)); }
  },
  tile: ({ N, set }) => { for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const gx = (x * 4) % 1, gy = (y * 4) % 1; const gr = gx < 0.03 || gy < 0.03; const c = gr ? hex(0x7c6a68) : mix3(((x * 4 | 0) + (y * 4 | 0)) % 2 ? hex(0xb89c94) : hex(0xccbcb0), hex(0xa89088), fbm(x * 8, y * 8, 3, 8)); set(i, c[0], c[1], c[2], gr ? 0 : 0.6, gr ? 0.8 : 0.12); } },
  paper: ({ N, set }) => { for (let i = 0; i < N * N; i++) { const x = i % N / N, y = ((i / N) | 0) / N; const line = ((y * 16) % 1) < 0.04 && x > 0.05 && x < 0.95; const n = fbm(x * 8, y * 8, 3, 8); const c = line ? hex(0x8a7a5a) : mix3(hex(0xdccfb2), hex(0xb8a682), n); set(i, c[0], c[1], c[2], n * 0.3, 0.9); } },
};

// Pictured surfaces: colour comes from the picture, height from its light and dark, and roughness from how wet it should look.
// If a picture can't be had in time, the drawn kind of the same name stands in for it.
const PHOTOS = {
  brick: { tint: [0.8, 0.74, 0.72], rough: 0.86, scale: 2 }, planks: { tint: [0.92, 0.76, 0.6], rough: 0.8, scale: 1.2 }, cobble: { tint: [0.95, 0.98, 1.02], rough: 0.72, wet: 0.55, scale: 4 },
  moss: { tint: [0.62, 0.82, 1.05], rough: 0.95, scale: 2.4 }, rust: { tint: [0.86, 0.84, 0.84], rough: 0.8, scale: 1 }, whitetile: { tint: [0.74, 0.8, 0.8], rough: 0.3, scale: 1 },
};
KINDS.whitetile = KINDS.tile;
if (typeof Image !== 'undefined') await Promise.race([new Promise(r => setTimeout(r, 6000)), Promise.all(Object.entries(PHOTOS).map(async ([kind, p]) => {
  const img = new Image(); img.src = `assets/surfaces/${kind}.jpg`; try { await img.decode(); } catch { return; }
  KINDS[kind] = ({ N, set }) => {
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data;
    for (let i = 0; i < N * N; i++) { const r = d[i * 4] / 255, gg = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255, l = r * 0.35 + gg * 0.5 + b * 0.15; set(i, r * p.tint[0], gg * p.tint[1], b * p.tint[2], l, clamp01(p.rough - (p.wet || 0) * clamp01((l - 0.2) * 2.2))); }
  };
}))]);

const cache = new Map();
function getKind(kind) {
  const k = KINDS[kind] ? kind : 'concrete';
  if (!cache.has(k)) cache.set(k, build(k, KINDS[k], { bump: { grate: 6, brick: 4, cobble: 5, planks: 3, bark: 5, rust: 3, moss: 2.5, whitetile: 2, deco: 2, cloth: 1.2, marble: 1.5 }[k] }));
  return cache.get(k);
}
// Back-compat: TEX[kind]() returns the colour map.
export const TEX = new Proxy({}, { get: (_, k) => () => getKind(k).map });

const METAL = { grate: 0.5, rust: 0.45, brass: 1, iron: 0.55, marble: 0.1, plate: 0.35 };
export function matFor(kind, rx = 1, ry = 1, extra = {}) {
  const t = getKind(kind), k = PHOTOS[kind]?.scale || 1;
  const c = tex => { if (!tex) return null; const x = tex.clone(); x.needsUpdate = true; x.repeat.set(rx * k, ry * k); return x; };
  const m = new THREE.MeshStandardMaterial({ map: c(t.map), roughnessMap: c(t.roughnessMap), roughness: 1, metalness: METAL[kind] ?? 0.02, ...extra });
  const n = c(t.normalMap); if (n) { m.normalMap = n; m.normalScale.set(1, 1); }
  m.envMapIntensity = kind === 'brass' || kind === 'iron' ? 0.9 : 0.55;
  return m;
}
// A shared tileable cloth detail for characters (tinted by the material's colour).
export function clothMaps() { const t = getKind('cloth'); return { map: t.map, normalMap: t.normalMap }; }
export function canvasFor(kind) { return getKind(kind).canvas; }
