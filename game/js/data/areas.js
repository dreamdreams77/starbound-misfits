// Chapter 1 districts and epochs. Pure data (plus small helpers that generate repeated props).
// Coordinates: metres, y up, z towards the south. Three layers: trackbed (negative h), concourse/platform (0), gantry (positive h).

const lampRow = (x0, x1, step, z, extra = {}) => { const a = []; for (let x = x0; x <= x1; x += step) a.push({ t: 'lamp', x, z, ...extra }); return a; };
const colGrid = (xs, zs, extra = {}) => xs.flatMap(x => zs.map(z => ({ t: 'column', x, z, ...extra })));
const box = (x0, z0, x1, z1, hgt = 7, mat = 'deco', y = 0) => ({ t: 'wall', x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: Math.max(0.6, Math.abs(x1 - x0)), d: Math.max(0.6, Math.abs(z1 - z0)), hgt, mat, y });

export const AREAS = {
  // ---------------------------------------------------------------- PROLOGUE: the night freight
  freight_prologue: {
    name: 'The Night Freight', music: 'train', fog: { color: 0x141b24, density: 0.0085 }, ambient: 1.25, key: 0.75, keyColor: 0xb8c4d8, weather: 'rain', dress: false, skyline: false, night: 0.75, groundFog: false,
    hole: [0.94, 0.3, 0.24], ring: 4,
    spawns: { start: { x: -8, z: 0, rot: Math.PI / 2 - 0.16 } },
    props: [
      { t: 'nightline', half: 7, other: 18, oy: 2.4 }, { t: 'flatwagon', x0: -17, x1: 14, half: 4, y: 1.4 }, { t: 'flatwagon', x0: 15.6, x1: 25.2, half: 2.9, y: 1.3, side: 0.55, solid: false },
      { t: 'locomotive', x: 33.6, z: 0 }, { t: 'enginesmoke', x: 38.8, y: 4.1, z: 0, fx: 26.6 },
      { t: 'goodswagons', x: 36, z: 17.4, y: 2.4, n: 5 }, { t: 'locomotive', x: 84, z: 17.4, y: 2.4 },
      { t: 'crate', x: -2, z: -2.2, s: 1.4, y: 1.4 }, { t: 'crate', x: 6, z: 2.4, s: 1.2, y: 1.4 }, { t: 'crate', x: 11.6, z: 2.7, s: 1.6, y: 1.4 },
      { t: 'freightstack', x: 9.6, z: -2.9, y: 1.4 }, { t: 'freightstack', x: 19, z: -1.6, y: 1.3 }, { t: 'freightstack', x: 23, z: 1.4, y: 1.3, kind: 2 },
      { t: 'roofgear', y: 1.4, coils: [[3.4, -2.9, 0.42], [-11.6, 2.7, 0.4]], chains: [[-6.4, 2.9, 0.2], [2, 3, -0.1]], ropes: [[9.6, -2.9, 2.62]], pools: [[-4, 0.9, 0.9], [2.4, -0.6, 0.8], [-11, -1.8, 1], [8, 0.8, 0.9]] },
      { t: 'stormlamps', y: 1.4, at: [[-0.4, -4.06], [-0.4, 4.06], [13.4, -4.06], [13.4, 4.06], [-16.4, -4.06], [-16.4, 4.06]] },
    ],
  },

  // ---------------------------------------------------------------- DENEB TERMINAL: the Concourse, now
  concourse: {
    name: 'Deneb Terminal: the Concourse', music: 'concourse', fog: { color: 0x0d151a, density: 0.016 }, ambient: 0.62, key: 0.42, weather: 'rain',
    roofed: [[-40, -48, 40, 30]], hole: [0.25, 0.8, -0.5], fade: [],
    spawns: {
      start: { x: -3, z: 15, rot: Math.PI }, bench: { x: -8, z: 11, rot: Math.PI }, fromDepot: { x: 29, z: 5, rot: -Math.PI / 2 },
      fromUnder: { x: -28, z: 1, rot: Math.PI / 2 }, fromOmega: { x: 27, z: -17, rot: -Math.PI / 2 }, lightwell: { x: 0, z: 8.5, rot: Math.PI }, liftTop: { x: 6, z: 22, rot: Math.PI / 2, y: 5 }, liftBottom: { x: 2, z: 18.5, rot: Math.PI },
    },
    props: [
      // floors: concourse (0), platform (0), trackbed (-1.3), office mezzanine (5)
      { t: 'floor', x: 0, z: 1, w: 66, d: 50, mat: 'marble', tile: 6, wet: false },
      { t: 'floor', x: 0, z: -30, w: 82, d: 12, mat: 'concrete', tile: 4, wet: true },
      { t: 'floor', x: 0, z: -42, w: 120, d: 12, h: -1.3, mat: 'concrete', tile: 3, th: 1.2 },
      { t: 'floor', x: 12, z: 22, w: 16, d: 8, h: 5, mat: 'planks', th: 0.4 },
      { t: 'block', x: 0, z: -36.2, w: 84, d: 0.4, y0: -2, y1: 1.2 },
      { t: 'railing', x1: 4, z1: 18, x2: 20, z2: 18, y: 5 }, { t: 'railing', x1: 20, z1: 18, x2: 20, z2: 26, y: 5 },
      { t: 'block', x: 12, z: 22.6, w: 16, d: 6.8, y0: -1, y1: 4.4 }, // boarded in under the office
      { t: 'block', x: 3.2, z: 22, w: 0.4, d: 8, y0: 4.6, y1: 7 },
      // outer walls
      box(-33, -24, -32, 26, 16, 'brick'), box(32, -24, 33, -21, 16, 'brick'), box(32, -13, 33, 2, 16, 'brick'), box(32, 8, 33, 26, 16, 'brick'), box(-33, 26, 33, 27, 16, 'brick'),
      box(-42, -48, 42, -47, 18, 'brick'), box(-41, -36, -40, -24, 10, 'brick'), box(40, -36, 41, -24, 10, 'brick'),
      box(-33, -2, -32, 4, 0.1, 'concrete'),
      // first-class waiting room (NW)
      box(-32, -8.4, -20, -7.8, 4.5), box(-20.3, -22, -19.7, -17, 4.5), box(-20.3, -13, -19.7, -8, 4.5),
      { t: 'bench', x: -27, z: -18, rot: 0 }, { t: 'bench', x: -27, z: -11, rot: Math.PI }, { t: 'desk', x: -24, z: -14.5, w: 2, d: 1.2, lamp: true },
      { t: 'sign', text: 'FIRST CLASS WAITING', x: -20, z: -15, y: 5.2, s: 1 },
      // lost property (SW)
      box(-32, 13.7, -26, 14.3, 4.5), box(-22, 13.7, -18, 14.3, 4.5), box(-18.3, 14, -17.7, 26, 4.5),
      { t: 'shelf', x: -30.5, z: 19, w: 8, hgt: 4, rot: Math.PI / 2, luggage: true }, { t: 'shelf', x: -23, z: 25, w: 8, hgt: 3.5, luggage: true },
      { t: 'desk', x: -22, z: 18, w: 2.6, d: 1.1 }, { t: 'safe', x: -29.5, z: 24, rot: Math.PI / 2 },
      { t: 'sign', text: 'LOST PROPERTY', x: -24, z: 13.6, y: 5.2, s: 1 },
      // arrivals desk + queue rope
      { t: 'desk', x: -12, z: -18, w: 3.4, d: 1.2 }, { t: 'sign', text: 'ARRIVALS', x: -12, z: -19, y: 3.6, s: 0.8 },
      // undercroft stair, depot arch, omega gate
      { t: 'sign', text: 'UNDERCROFT ↓', x: -31, z: 1, y: 3.4, s: 0.8 }, { t: 'ramp', x: -30, z: 1, w: 4, d: 5, h0: 0, h1: -0.6, axis: 'x', mat: 'concrete' },
      { t: 'arch', x: 32.4, z: 5, w: 6, h: 9, rot: -Math.PI / 2 }, { t: 'sign', text: 'FREIGHT DEPOT →', x: 31, z: 5, y: 7.5, s: 0.9 },
      { t: 'arch', x: 32.4, z: -17, w: 6, h: 9, rot: -Math.PI / 2 }, { t: 'sign', text: 'PLATFORM Ω', x: 31, z: -17, y: 7.5, s: 1 },
      // big arches and columns
      { t: 'arch', x: 0, z: -24, w: 26, h: 11.4 }, { t: 'lunette', x: 0, y: 11.5, z: -24, w: 23, h: 7.2 },
      ...colGrid([-24, -12, 12, 24], [-18, -4, 10]).filter(c => !(c.x === -24 && c.z === -18) && !(c.x === -24 && c.z === 10)),
      { t: 'board', x: 0, z: -23.4, y: 9.8, w: 13 },
      { t: 'hangclock', x: 0, z: -9, y: 12.7, r: 1.7, top: 18.6 },
      // the train shed: a nave and two aisles over the hall, and a broken vault over Platform 4 and its track
      { t: 'vault', x: 0, z: 1, w: 24, d: 50, y: 9.4, rise: 9.4 }, { t: 'vault', x: -22, z: 1, w: 20, d: 50, y: 9.4, rise: 5 }, { t: 'vault', x: 22, z: 1, w: 20, d: 50, y: 9.4, rise: 5 },
      { t: 'vault', x: 0, z: -36, w: 23, d: 82, y: 9.4, rise: 7.5, axis: 'x', bay: 10, broken: true },
      { t: 'arcade', x: -12, zs: [-24, -18, -4, 10, 26] }, { t: 'arcade', x: 12, zs: [-24, -18, -4, 10, 26] },
      { t: 'tactile', x: 0, z: -34.9, w: 80 },
      // lightwell pool under the clock light
      { t: 'spot', x: 0, z: 6, y: 17, tx: 0, tz: 6, color: 0x9ff8ff, i: 70, angle: 0.22 },
      // platform 4 and the 11:52
      { t: 'rails', x1: -60, z1: -41, x2: 60, z2: -41, y: -1.3 },
      { t: 'train', x: -30, z: -41, y: -1.3, cars: 4, color: 0x3a2418, engine: true },
      { t: 'sign', text: 'PLATFORM 4', x: -10, z: -28, y: 4.6, s: 0.9 },
      { t: 'sign', text: 'LUGGAGE', x: 18, z: -37.4, y: 3.8, s: 0.6 },
      ...lampRow(-30, 30, 12, -26.5, { h: 4.4, i: 20, rot: -Math.PI / 2 }),
      { t: 'lamp', x: -20, z: 22, h: 4.2, i: 14, rot: Math.PI / 2 }, { t: 'twinlamp', x: 0, z: -2.6 }, { t: 'twinlamp', x: 0, z: -14.4 },
      { t: 'lamp', x: -14, z: 2, h: 4.2, i: 14, rot: 0 }, { t: 'lamp', x: 16, z: -12, h: 4.2, i: 14, rot: Math.PI },
      { t: 'light', x: -26, z: -15, y: 3.5, color: 0xffc070, i: 9, dist: 10 }, { t: 'light', x: -24, z: 20, y: 3.5, color: 0xffc070, i: 9, dist: 10 },
      { t: 'light', x: -12, z: -17, y: 3.0, color: 0xffc070, i: 7, dist: 8 },
      // conduits along the floor edges
      { t: 'conduit', x1: -31.6, z1: -23, x2: -31.6, z2: 25, y: 0.3 }, { t: 'conduit', x1: 31.6, z1: 9, x2: 31.6, z2: 25, y: 0.3 }, { t: 'conduit', x1: -30, z1: 25.6, x2: 30, z2: 25.6, y: 0.3 },
      // benches + save bench
      { t: 'bench', x: -8, z: 14, rot: Math.PI, save: true }, { t: 'bench', x: 6, z: 12, rot: Math.PI }, { t: 'bench', x: 10, z: -10, rot: 0 },
      ...[-11.8, 0].flatMap(z => [{ t: 'bench', x: 0.42, z, rot: Math.PI / 2 }, { t: 'bench', x: -0.42, z, rot: -Math.PI / 2 }]),
      // mezzanine office + lift
      { t: 'lift', x: 2, z: 22, hgt: 5, counterweight: 'up' },
      { t: 'desk', x: 14, z: 23, w: 3, d: 1.2, y: 5 }, { t: 'shelf', x: 16, z: 25.5, w: 6, hgt: 3, y: 5 },
      { t: 'light', x: 14, z: 22, y: 8, color: 0xffd08a, i: 10, dist: 10 },
      { t: 'wall', x: 12, z: 19.6, w: 16, d: 0.3, hgt: 5, mat: 'deco', solid: false },
      { t: 'sign', text: 'STATIONMASTER', x: 12, z: 18.2, y: 8.2, s: 0.7 },
      // plaque
      { t: 'sign', text: '— LIGHTERMEN\'S UNION · FOUNDERS —', x: -2, z: 25.8, y: 3, s: 0.6 },
    ],
  },

  // ---------------------------------------------------------------- DENEB TERMINAL: the Cold Winter, 340 years ago
  concourse_winter: {
    name: 'Deneb Terminal: the Cold Winter', epoch: 'winter', music: 'winter', fog: { color: 0x5c6c7c, density: 0.011 }, ambient: 0.95, key: 0.7, keyColor: 0xd4e4ff, wet: 0.08, dress: false, skyline: false, day: true, night: 1.7, sepia: 0, tone: -0.3,
    sky: { top: 0xa0b4cc, bottom: 0xb4c0d0 }, weather: 'snow', hole: null, past: true,
    spawns: { lightwell: { x: 0, z: 8.5, rot: Math.PI }, start: { x: 0, z: 8.5, rot: Math.PI } },
    props: [
      { t: 'floor', x: 0, z: 1, w: 66, d: 50, mat: 'snow', tile: 9, color: 0xa6b2be }, { t: 'floor', x: 0, z: -30, w: 82, d: 12, mat: 'snow', tile: 9, color: 0xa6b2be }, { t: 'floor', x: 0, z: -62, w: 150, d: 52, mat: 'snow', tile: 9, color: 0xa6b2be, walk: false },
      { t: 'block', x: 0, z: -36.2, w: 84, d: 0.4 },
      ...[[-32.5, 1, 1, 50, 7], [32.5, -22.5, 1, 3, 7], [32.5, 6.5, 1, 39, 7], [0, 26.5, 66, 1, 15], [-24.5, -24, 16, 0.8, 7], [24.5, -24, 16, 0.8, 7]].map(([x, z, w, d, hgt]) => ({ t: 'wall', x, z, w, d, hgt, mat: 'brick', plain: true, tile: 3, tint: 0xe0c4b4 })),
      { t: 'wall', x: 32.6, z: -17, w: 0.4, d: 8, hgt: 3.4, mat: 'planks', plain: true, tile: 3 },
      { t: 'stationshell', X: 16, z0: -24, z1: 26, bays: 8, spring: 7, rise: 8.6, eye: 10.6 },
      { t: 'woodscaffold', x: -9.6, z: -22, w: 7.4, h: 10.8 }, { t: 'woodscaffold', x: 10, z: -22, w: 7, h: 8.1 }, { t: 'woodscaffold', x: -13.6, z: -8.4, w: 9, h: 8.1, rot: Math.PI / 2 }, { t: 'woodscaffold', x: 21, z: 23.6, w: 6, h: 5.4, rot: Math.PI },
      { t: 'jibcranewood', x: -7, z: -8, rot: -0.35 }, { t: 'foremanhut', x: 6, z: -14 },
      { t: 'firebaskets', at: [[-4, -1.6, 1], [5.4, -7.4, 1], [-1.8, -15, 1], [-10.4, 6, 1], [11.6, 3.2, 0]] },
      { t: 'sitestuff', bricks: [[-7.2, 0.6, 1.9, 1.5, 1.3], [-7.6, -1.6, 1.8, 2, 1.4], [-5, -13.2, 2.2, 1.4, 1.2], [-6.8, -14.6, 1.6, 1.9, 1.3], [12.6, -15, 2, 1.6, 1.4], [-20, -10, 2, 1.6, 1.4], [22, 6, 2, 1.8, 1.4]], timber: [[10, -5.6, 3.6], [24, -4, 4]], girders: [[7, 0.6, 4.2, 0.3], [-3.6, -5.6, 4, 0.12]], walls: [[-4, 3.4, 3.4], [4.4, 3.6, 3.6]], heap: [3.6, -3.2], hills: [[-16, -66, 46, 30, 11], [20, -74, 60, 34, 15], [54, -62, 40, 26, 9], [-54, -72, 50, 34, 13]], planks: [[14, -5.6, 1]],
        drifts: [[-14, 14, 4, 9, 0.7], [14, 12, 4, 10, 0.6], [13.6, -12, 3, 6, 0.5], [-20, 18, 8, 5, 0.75], [25, 20, 6, 4, 0.7], [18, -28, 10, 4, 0.7], [-14, -30, 14, 4, 0.75], [-28, -4, 6, 16, 0.7], [27, 4, 6, 14, 0.7], [0, 24, 20, 2, 0.4], [-2.4, 1.2, 2.6, 1.6, 0.25]] },
      { t: 'footprints', path: [[0.7, 12], [0.3, 6], [-0.2, 2], [0.7, -2], [1.4, -6], [1, -9]], mud: [[-1, 7.4, 1.3, 1.6], [0.5, 1.6, 1.2, 1.5], [-4, -1.6, 1.4, 1.3], [2.4, -9.6, 1.6, 1.8], [-10.4, 6.4, 1.8, 1.3], [-6, 12.4, 1.8, 1.4], [2, 19.6, 1.8, 1.6]] },
      { t: 'mural', x: 0, z: 25.6, y: 8, s: 9, rx: 0, ry: Math.PI, title: 'THE PLOUGH POINTS HOME' },
      { t: 'spot', x: 0, z: 6, y: 17, tx: 0, tz: 6, color: 0xfff0d0, i: 60, angle: 0.22 },
      // Lightwell and lift shaft with seized counterweight
      { t: 'lift', x: 2, z: 22, hgt: 5, counterweight: 'up' },
      { t: 'desk', x: -6, z: 12, w: 3, d: 1.2, lamp: true },
      { t: 'light', x: -6, z: 12, y: 3, color: 0xffd08a, i: 8, dist: 8 },
      { t: 'stone', x: 29, z: -12, w: 1, hgt: 3, d: 1 }, { t: 'stone', x: 29, z: -22, w: 1, hgt: 3, d: 1 },
      { t: 'sign', text: 'PLATFORM Ω (UNDER CONSTRUCTION)', x: 30, z: -17, y: 4.2, s: 0.7 },
      { t: 'light', x: 26, z: -17, y: 3.4, color: 0xffd8a0, i: 14, dist: 10 },
    ],
  },

  // ---------------------------------------------------------------- THE FREIGHT DEPOT
  depot: {
    name: 'Deneb Terminal: Freight Depot', music: 'depot', fog: { color: 0x0e1218, density: 0.0075 }, ambient: 1.35, key: 0.7, keyColor: 0xc8ccd8, wet: 0.8, dress: false,
    hole: [0.3, 0.7, -0.5],
    spawns: { fromConcourse: { x: -31, z: 0, rot: Math.PI / 2 }, bench: { x: 28, z: 4.6, rot: Math.PI }, start: { x: -31, z: 0, rot: Math.PI / 2 } },
    props: [
      // layers: platform island (0), trackbed lanes (-1.0), gantry (4.5)
      { t: 'floor', x: 0, z: 0, w: 70, d: 28, mat: 'cobble', tile: 4, wet: true },
      { t: 'floor', x: 0, z: -18, w: 70, d: 8, h: -1.0, mat: 'cobble', tile: 3, color: 0x8a8078 },
      { t: 'floor', x: 0, z: 18, w: 70, d: 8, h: -1.0, mat: 'cobble', tile: 3, color: 0x8a8078 },
      { t: 'floor', x: 0, z: -26, w: 70, d: 8, mat: 'flagstone', tile: 4 },
      { t: 'floor', x: 0, z: 26, w: 70, d: 8, mat: 'flagstone', tile: 4 },
      { t: 'floor', x: 0, z: -28, w: 40, d: 4, h: 4.5, mat: 'grate', th: 0.3 },
      { t: 'ramp', x: -24, z: -28, w: 8, d: 4, h0: 0, h1: 4.5, axis: 'x', mat: 'grate' },
      { t: 'block', x: 0, z: -29.5, w: 40, d: 1, y0: 4.3, y1: 7 },
      { t: 'railing', x1: -20, z1: -26, x2: 20, z2: -26, y: 4.5 },
      // the platforms' faces, seen from the trackbed: solid except at the ramps
      { t: 'block', x: -23.25, z: -13.85, w: 23.5, d: 0.3, y0: -3, y1: -0.35 }, { t: 'block', x: 13.25, z: -13.85, w: 43.5, d: 0.3, y0: -3, y1: -0.35 },
      { t: 'block', x: -13.25, z: 13.85, w: 43.5, d: 0.3, y0: -3, y1: -0.35 }, { t: 'block', x: 23.25, z: 13.85, w: 23.5, d: 0.3, y0: -3, y1: -0.35 },
      { t: 'block', x: -9.25, z: -22.15, w: 51.5, d: 0.3, y0: -3, y1: -0.35 }, { t: 'block', x: 27.25, z: -22.15, w: 15.5, d: 0.3, y0: -3, y1: -0.35 },
      { t: 'block', x: -27.25, z: 22.15, w: 15.5, d: 0.3, y0: -3, y1: -0.35 }, { t: 'block', x: 9.25, z: 22.15, w: 51.5, d: 0.3, y0: -3, y1: -0.35 },
      { t: 'ramp', x: -10, z: -13, w: 3, d: 2, h0: -1.0, h1: 0, axis: 'z', mat: 'concrete' },
      { t: 'ramp', x: 10, z: 13, w: 3, d: 2, h0: 0, h1: -1.0, axis: 'z', mat: 'concrete' },
      { t: 'ramp', x: 18, z: -22.5, w: 3, d: 1, h0: 0, h1: -1.0, axis: 'z' },
      { t: 'ramp', x: -18, z: 22.5, w: 3, d: 1, h0: -1.0, h1: 0, axis: 'z' },
      // edges
      ...[[-35.5, -17.5, 1, 27, 13], [-35.5, 17.5, 1, 27, 13], [0, -30.5, 70, 1, 13], [0, 30.5, 70, 1, 13], [35.5, 0, 1, 62, 13]].map(([x, z, w, d, hgt]) => ({ t: 'wall', x, z, w, d, hgt, mat: 'brick', plain: true, tile: 3, tint: 0xa89084 })),
      { t: 'warehouse', x: 0, z: -29.9, len: 70, h: 13, gables: [[-18, 17, 5], [12, 17, 5]] }, { t: 'warehouse', x: 0, z: 29.9, rot: Math.PI, len: 70, h: 13, gables: [[-12, 17, 5], [18, 17, 5]] },
      { t: 'warehouse', x: 34.9, z: 0, rot: -Math.PI / 2, len: 60, h: 13, gables: [[-20, 17, 5], [20, 17, 5]] }, ...[-17.4, 17.4].map(z => ({ t: 'warehouse', x: -34.9, z, rot: Math.PI / 2, len: 26, h: 13, gables: [[0, 17, 5]] })),
      { t: 'floor', x: -42, z: 0, w: 14, d: 14, mat: 'cobble', tile: 4, walk: false }, { t: 'wall', x: -47, z: 0, w: 0.6, d: 16, hgt: 13, mat: 'brick', plain: true, solid: false, tile: 3, tint: 0x4a4440 }, { t: 'rails', x1: -47, z1: 0, x2: -35, z2: 0, y: 0 },
      { t: 'arch', x: -35, z: 0, w: 7, h: 9, rot: Math.PI / 2 }, { t: 'sign', text: 'CONCOURSE', x: -34, z: 0, y: 7, s: 0.6 },
      { t: 'rails', x1: -35, z1: -18, x2: 35, z2: -18, y: -1.0 }, { t: 'rails', x1: -35, z1: 18, x2: 35, z2: 18, y: -1.0 },
      { t: 'goodswagons', x: -29, z: -18, y: -1.0, n: 3 }, { t: 'goodswagons', x: 9, z: 18, y: -1.0, n: 3, sector: 'east' },
      // the yard you walk through: one line straight to the shed door, one for the locomotive, one for whatever is in the vans
      { t: 'rails', x1: -35, z1: 0, x2: 25, z2: 0, y: 0 }, { t: 'rails', x1: -35, z1: 8.6, x2: -4, z2: 8.6, y: 0 }, { t: 'rails', x1: -4, z1: 8.6, x2: 10, z2: 0, y: 0 }, { t: 'rails', x1: -35, z1: -9.6, x2: -12.6, z2: -9.6, y: 0 },
      { t: 'locomotive', x: -19.6, z: 8.6, rot: Math.PI, side: 1.4, cold: true }, { t: 'goodswagons', x: -28.4, z: -9.6, n: 2 }, { t: 'yardgantry', id: 'crane', x: 2, z: 0, lz: -2.6, span: 18, hgt: 8.6, hang: 4.6 },
      { t: 'signalhut', x: 17.4, z: 8.8 }, { t: 'freightstack', x: -14.6, z: -6.2 }, { t: 'freightstack', x: -18.6, z: -5.6, rot: 0.3, kind: 1 }, { t: 'freightstack', x: -26.6, z: -6, rot: 0.4, kind: 2, lying: true }, { t: 'freightstack', x: -24.6, z: -5.2, kind: 3 }, { t: 'freightstack', x: 14.4, z: 11.6, rot: 2.6, kind: 2 }, { t: 'freightstack', x: 20.6, z: -11.6 }, { t: 'freightstack', x: 17, z: -12.4, kind: 1 },
      { t: 'yardbits', posts: [[-24, -3.4]], stops: [[-12.4, -9.6, -Math.PI / 2]], pools: [[-27, 3.2, 1.7], [-20.5, 2.6, 1.5], [-13, 3.6, 2], [-8.4, -3.6, 1.6], [7.6, 5.6, 1.8], [12.6, -4.4, 1.6], [19.6, 3.4, 1.5], [-29, -4, 1.3]] },
      // Capella's shed
      { t: 'salvageshed', x: 24, z: 0, len: 10, half: 10, door: 6 }, { t: 'toolrack', x: 31, z: -9 }, { t: 'floor', x: 29, z: 0, w: 9.4, d: 18.8, h: 0.02, mat: 'planks', tile: 3, walk: false, th: 0.1 },
      ...[[29, -9.7, 10, 0.6], [29, 9.7, 10, 0.6], [24, -6.5, 0.6, 7], [24, 6.5, 0.6, 7]].map(([x, z, w, d]) => ({ t: 'wall', x, z, w, d, hgt: 5, mat: 'brick', plain: true, fight: true, tile: 3, tint: 0xb89484 })),
      { t: 'desk', x: 31, z: 0, w: 1.4, d: 3.4, lamp: true }, { t: 'boiler', x: 29, z: -6.5, len: 4, r: 1.2 }, { t: 'sign', text: 'CAPELLA · SALVAGE & REDACTED PARTS', x: 23.2, z: 0, y: 6, s: 0.6 },
      { t: 'light', x: 29, z: 0, y: 4, color: 0xffd08a, i: 12, dist: 12 }, { t: 'bench', x: 28, z: 6, rot: Math.PI, save: true },
      { t: 'block', x: 33.5, z: -3, w: 0.5, d: 2.8 }, { t: 'gear', x: 33.5, z: -3, y: 2.5, r: 1.4, rot: Math.PI / 2, spin: 0.3 },
      // the fight in the yard: cover, pipes, crane, lamp
      { t: 'crate', id: 'crate_a', x: -4, z: 4, s: 1.4, label: 'Crate' }, { t: 'crate', id: 'crate_b', x: 5, z: -4, s: 1.4, label: 'Crate' },
      { t: 'crate', x: -11.6, z: -5.8, s: 1.2 }, { t: 'crate', x: 14.6, z: 9.4, s: 1.2 }, { t: 'crate', x: -29.6, z: -5.8, s: 1.6 },
      { t: 'pipe', id: 'pipe_oil', x: -8, z: 11, len: 6, fluid: 'oil', spill: 3.2, sz: -3 },
      { t: 'pipe', id: 'pipe_water', x: 9, z: -11, len: 6, fluid: 'water', spill: 3.2, sz: 3 },
      { t: 'lamp', id: 'lamp_yard', x: 13.4, z: 4.4, h: 4.4, i: 22, off: true, label: 'Dead yard lamp' },
      ...lampRow(-30, 30, 15, -13.5, { h: 4.4, i: 16, rot: -Math.PI / 2, color: 'cyan' }), ...lampRow(-30, 0, 15, 13.5, { h: 4.4, i: 16, rot: Math.PI / 2, color: 'cyan' }),
      { t: 'conduit', x1: -20, z1: -29, x2: 20, z2: -29, y: 5.3 },
      // the east yard: Unverified until the gantry switch routes power
      { t: 'crate', x: 22, z: 24, s: 1.4, sector: 'east' }, { t: 'crate', x: 27, z: 26, s: 1.2, sector: 'east' }, { t: 'lamp', x: 25, z: 21, h: 4.4, i: 16, sector: 'east' },
    ],
    sectors: [{ id: 'east', x: 22, z: 22, w: 26, d: 16, h: 7, y: -1 }],
  },

  // ---------------------------------------------------------------- THE UNDERCROFT
  undercroft: {
    name: 'Deneb Terminal: the Undercroft', music: 'undercroft', dress: false, fog: { color: 0x10171a, density: 0.026 }, ambient: 1.25, key: 0.2, stars: false, hole: null,
    spawns: { fromConcourse: { x: -27, z: 0, rot: Math.PI / 2 }, start: { x: -27, z: 0, rot: Math.PI / 2 }, bench: { x: 11, z: 7.4, rot: Math.PI / 2 }, reclaim: { x: 20, z: 6, rot: Math.PI / 2 }, lp: { x: -27, z: 0, rot: Math.PI / 2 }, fromMortuary: { x: -24.5, z: 0.2, rot: Math.PI / 2 } },
    props: [
      { t: 'bench', x: 11, z: 9.2, rot: Math.PI, save: true }, { t: 'floor', x: -1, z: 2, w: 68, d: 38, mat: 'concrete', tile: 3.6 },
      { t: 'floorgrates', x: -17, z: -1.2, w: 32, d: 3.2, steam: 5 }, { t: 'floorgrates', x: 8, z: 6, w: 16, d: 3.2, steam: 3 }, { t: 'floorgrates', x: -9, z: 1.9, w: 3.2, d: 3.2 },
      // the brick: way in; the shell; what divides the rooms
      ...[[-33.2, -4.6, -18, -4], [-33.2, 3, -18, 3.6], [-33.8, -4.6, -33.2, 3.6], [-18.3, -15, -17.7, -4], [-18.3, 1.7, -17.7, 19], [-18, -15.3, 30, -14.7], [-18, 18.7, 30, 19.3], [29.7, -15, 30.3, 19],
        [-18, 1.7, -11, 2.3], [-7, 1.7, 0, 2.3], [-0.3, -15, 0.3, -9], [-0.3, -3, 0.3, 2], [0, 1.7, 16, 2.3], [0, 9.7, 16, 10.3], [-0.3, 10, 0.3, 19], [15.7, -15, 16.3, 2], [15.7, 10, 16.3, 19]].map(([a, b, c, d]) => ({ t: 'wall', x: (a + c) / 2, z: (b + d) / 2, w: c - a, d: d - b, hgt: 5, mat: 'brick', plain: true, tile: 3, tint: 0xa2aca4, fight: true })),
      // the vaults, and the arches from one to the next
      { t: 'bagvault', x: -25.6, z: -0.5, len: 15.2, w: 7, y: 2.9, rise: 3.1, ends: [[], [{ c: -0.65, w: 5.1, y: 2.4, rise: 2.1 }]], lamps: [[-4.6], [0.2, 0, 3.3, 0], [5, 0, 3.3]] },
      { t: 'bagvault', x: -9, z: -6.5, len: 17.4, w: 16.4, y: 4.6, rise: 3.6, lampY: 4, ends: [[{ c: 5.35, w: 5.1, y: 2.4, rise: 2.1 }], [{ c: 0.5, w: 5.6, y: 2.6, rise: 2.1 }]], lamps: [[-4.5, 4.8], [4, 4.8, 4, 0], [2, -3.4]] },
      { t: 'bagvault', x: -9, z: 10.5, len: 17.4, w: 16.4, y: 4.6, rise: 3.6, lampY: 3.8, ends: [[], [{ c: -4.5, w: 6.4, y: 2.6, rise: 2.1 }]], lamps: [[0, 0, 3.6], [0, 6, 4, 0]] },
      { t: 'bagvault', x: 8, z: -6.5, len: 15.4, w: 16.4, y: 4.6, rise: 3.6, lampY: 4, ends: [[{ c: 0.5, w: 5.6, y: 2.6, rise: 2.1 }], []], lamps: [[-1, -2], [4, 4, 4, 0]] },
      { t: 'bagvault', x: 8, z: 6, len: 15.4, w: 7.4, y: 2.9, rise: 3.2, ends: [[{ c: 0, w: 6.4, y: 2.6, rise: 2.1 }], [{ c: 0, w: 6.4, y: 2.6, rise: 2.1 }]], lamps: [[-5], [0], [4.6, 0, 3.3, 0]] },
      { t: 'bagvault', x: 23, z: 2, len: 33.4, w: 13.4, axis: 'z', y: 4.6, rise: 3.8, lampY: 4.2, lamps: [[-9], [0, 3], [9]] },
      { t: 'brickarch', x: -18, z: -1.15, w: 5.7, rot: Math.PI / 2, open: { w: 5.1, y: 2.4, rise: 2.1 } }, { t: 'brickarch', x: 0, z: -6, w: 6, rot: Math.PI / 2, open: { w: 5.6, y: 2.6, rise: 2.1 } }, { t: 'brickarch', x: 0, z: 6, w: 8, rot: Math.PI / 2, open: { w: 6.4, y: 2.6, rise: 2.1 } }, { t: 'brickarch', x: 16, z: 6, w: 8, rot: Math.PI / 2, open: { w: 6.4, y: 2.6, rise: 2.1 } }, { t: 'brickarch', x: -9, z: 2, w: 4, open: { w: 3.5, y: 2.2, rise: 1.7 } },
      // the way in
      { t: 'stacks', list: [[-30.2, -3.5, 0, 4.6, 4], [-28.4, 2.5, Math.PI, 5, 4], [-19.7, -3.5, 0, 2.2, 3.9, 'ghost'], [-20.4, 2.5, Math.PI, 4, 3.9, 'ghost']], brollies: [[-27.6, -3.4, 3], [-25.75, 2.6, 2]] },
      { t: 'claims', x: -25.2, z: -3.56 }, { t: 'coathooks', x: -21.9, z: -3.98 }, { t: 'bigvalve', x: -27.3, z: -3.98, y: 2.4 },
      { t: 'steeldoor', x: -24.5, z: 2.92, rot: Math.PI }, { t: 'sign', text: 'LEFT LUGGAGE (PERSONAL)', x: -24.5, z: 2.5, y: 3.3, s: 0.42 },
      // Lost Luggage Hall (fade: hall)
      { t: 'conveyor', x: -9, z: -6, w: 12, d: 1.4, axis: 'x', fade: 'hall' }, { t: 'luggage', x: -14, z: -10, n: 7, fade: 'hall' }, { t: 'luggage', x: -4, z: -11, n: 5, fade: 'hall' },
      { t: 'pedestal', id: 'ped_hall', x: -9, z: -12, zone: 'hall' }, { t: 'sign', text: 'LOST LUGGAGE HALL', x: -9, z: -14.5, y: 4.9, s: 0.7, fade: 'hall' },
      { t: 'stacks', fade: 'hall', list: [[-13.2, -14.15, 0, 5, 4.3], [-4, -14.15, 0, 6, 4.3], [-9, -14.15, 0, 3, 3.3], [-17.1, -8, Math.PI / 2, 5, 4.2], [-0.85, -0.7, -Math.PI / 2, 4, 4], [-14.8, 1.15, Math.PI, 5, 4], [-4, 1.15, Math.PI, 5, 4], [-0.85, -11.8, -Math.PI / 2, 4, 4]], brollies: [[-17, -4.9, 3]] },
      // Moth Archive (fade: moths)
      { t: 'stacks', fade: 'moths', list: [[-13.6, 8, Math.PI / 2, 6, 3.9, 'files'], [-4.4, 8, -Math.PI / 2, 6, 3.9, 'files'], [-9, 14, Math.PI, 7, 3.9, 'files'], [-17.1, 13.5, Math.PI / 2, 7, 4.2, 'files'], [-0.85, 14.4, -Math.PI / 2, 6, 4.2, 'files'], [-14, 18.15, Math.PI, 3.6, 4.2, 'files'], [-5, 18.15, Math.PI, 4, 4.2, 'files']] },
      { t: 'mothsilk', x: -9, y: 3.4, z: 10, fade: 'moths', drapes: [[-13.1, 3, 6.6, 2.4, 2.6, Math.PI / 2], [-4.9, 2.9, 9.4, 2.6, 2.8, -Math.PI / 2], [-10.6, 2.9, 13.5, 2.6, 2.6, 0], [-16.6, 3.2, 15, 2.6, 2.6, Math.PI / 2], [-9, 4.4, 17.9, 4, 2.4, 0]], cocoons: [[-12.4, 3.6, 10.6], [-11.9, 3.2, 11.2], [-6, 3.9, 6.4], [-5.8, 3.3, 11.6], [-16.4, 3.2, 6.2], [-15.9, 2.9, 5.7]] },
      { t: 'pedestal', id: 'ped_moths', x: -9, z: 17, zone: 'moths' }, { t: 'sign', text: 'MOTH ARCHIVE', x: -9, z: 13.3, y: 4.5, s: 0.6, fade: 'moths' },
      { t: 'light', x: -9, z: 15.6, y: 3.6, color: 0x6ff3ff, i: 7, dist: 10 },
      // Old Ticket Office (fade: office) behind a dark sector until the lamp is lit
      { t: 'desk', x: 6, z: -12, w: 4, d: 1.2, fade: 'office' }, { t: 'desk', x: 12, z: -12, w: 4, d: 1.2, fade: 'office' }, { t: 'ticketwall', x: 8, z: -14.62, w: 14, fade: 'office' }, { t: 'stacks', fade: 'office', list: [[15.1, -6, -Math.PI / 2, 5, 3.9, 'files'], [6, 1.15, Math.PI, 5, 4], [12.4, 1.15, Math.PI, 5, 4, 'files']] },
      { t: 'pedestal', id: 'ped_office', x: 8, z: -7, zone: 'office' }, { t: 'sign', text: 'OLD TICKET OFFICE', x: 8, z: -14.3, y: 4.7, s: 0.7, fade: 'office' },
      { t: 'lamp', id: 'lamp_under', x: -3, z: -6, h: 3.6, i: 12, off: true, label: 'Dead service lamp' },
      // the long tunnel + Baggage Reclaim (Gienah's arena)
      { t: 'stacks', own: true, list: [[3.6, 2.8, 0, 5.4, 4], [9, 2.8, 0, 4.4, 4], [12.9, 2.8, 0, 2.6, 3.9, 'ghost'], [3.6, 9.2, Math.PI, 5.4, 4], [7.7, 9.2, Math.PI, 2.2, 3.9, 'ghost'], [14.1, 9.2, Math.PI, 2, 4]], brollies: [[6.5, 2.75, 2], [12.6, 9.4, 3]] },
      { t: 'conduit', x1: 1, z1: 9.62, x2: 15, z2: 9.62, y: 4.05 },
      { t: 'turntable', x: 23, z: 5, r: 4.2, h: 0.05 }, { t: 'luggage', x: 25, z: 15, n: 8 }, { t: 'luggage', x: 26, z: -9, n: 6 },
      { t: 'stacks', own: true, list: [[23, -14.15, 0, 9, 4.3], [21, 18.15, Math.PI, 8, 4.3], [16.85, -6, Math.PI / 2, 7, 4.2]] }, { t: 'stacks', own: true, list: [[29.15, 9.5, -Math.PI / 2, 8, 4.2], [16.85, 14.6, Math.PI / 2, 7, 4.2], [29.15, -8.6, -Math.PI / 2, 7, 4.2]] },
      ...[[-22.95, 2.5, 0.9], [-2.3, -12.4, 1.2], [-16.2, 3.4, 1.2], [1.6, -13.4, 1.2], [14.3, -1, 1.1], [18.4, -12.4, 1.3], [28.2, 16.6, 1.3], [27.9, -13, 1.1]].map(([x, z, s]) => ({ t: 'crate', x, z, s })),
      { t: 'crate', id: 'crate_rc', x: 19, z: 12, s: 1.3 }, { t: 'pipe', id: 'pipe_sludge', x: 26, z: 0, len: 5, fluid: 'sludge', spill: 3, sz: 2.5, rot: Math.PI / 2 },
      { t: 'sign', text: 'BAGGAGE RECLAIM', x: 23, z: -14.5, y: 5.5, s: 0.8 },
    ],
    sectors: [{ id: 'office_dark', x: 2, z: -6, w: 3.8, d: 6, h: 5 }, { id: 'reclaim_dark', x: 16, z: 6, w: 3, d: 7.4, h: 5 }],
    fade: [{ id: 'hall', x: -9, z: -6.5, w: 18, d: 17 }, { id: 'moths', x: -9, z: 10.5, w: 18, d: 17 }, { id: 'office', x: 8, z: -6.5, w: 16, d: 17 }],
  },

  // ---------------------------------------------------------------- LEFT LUGGAGE (PERSONAL): where the passengers leave what they arrived in
  mortuary: {
    name: 'Deneb Terminal: Left Luggage (Personal)', music: 'hospice', fog: { color: 0x26322e, density: 0.02 }, ambient: 0.75, key: 0.12, stars: false, hole: null, wet: 0.35, dress: false,
    spawns: { start: { x: 0, z: 5.6, rot: Math.PI } },
    props: [
      { t: 'floor', x: 0, z: 1.5, w: 14, d: 19, mat: 'whitetile', tile: 2.4 },
      ...[box(-7.6, -8.6, 7.6, -8, 5, 'whitetile'), box(-7.6, 11, 7.6, 11.6, 5, 'whitetile'), box(-7.6, -8, -7, 11, 5, 'whitetile'), box(7, -8, 7.6, 11, 5, 'whitetile')].map(b => ({ ...b, plain: true, tile: 1.7 })),
      { t: 'tileceiling', x: 0, y: 4.96, z: 1.5, w: 14, d: 19, panels: [[-3.5, -4.2], [3.5, -4.2], [-3.5, 2.8, 2], [3.5, 2.8], [0, 8.4, 0]] },
      { t: 'drawers', x: 0, z: -7, n: 4 }, { t: 'slab', x: 0, z: -2.4 }, { t: 'surgical', x: 0, z: -2.4, y: 4.96 },
      { t: 'washbench', x: -6.5, z: -2.4, w: 6, rot: Math.PI / 2, cupboards: true, sink: -1.4 }, { t: 'washbench', x: 6.5, z: -1.6, w: 5, rot: -Math.PI / 2, mirror: true },
      { t: 'trolley', x: 5.2, z: -5.6, rot: 0.2 }, { t: 'bench', x: -4.4, z: 9.6, rot: Math.PI }, { t: 'desk', x: 4.6, z: 6.4, w: 2.4, d: 1.1, rot: -Math.PI / 2 },
      { t: 'sign', text: 'PLEASE TAKE A TICKET', x: 5.7, z: -7.8, y: 3.1, s: 0.36 },
    ],
  },

  // ---------------------------------------------------------------- PLATFORM OMEGA
  omega: {
    name: 'Platform Omega', music: 'omega', fog: { color: 0x1c2324, density: 0.0095 }, ambient: 1.6, key: 0.2, keyColor: 0xaec8ff, dress: false, stars: false, hole: null,
    onLoad({ G, S }) { G.world.flag = f => S.flag(f); },
    spawns: { fromConcourse: { x: -27.6, z: -8.6, rot: Math.PI / 2 }, start: { x: -27.6, z: -8.6, rot: Math.PI / 2 } },
    props: [
      { t: 'omegashed', len: 63, w: 32, y: 5.4, rise: 8.2, bay: 7, h: 0.6, tunnel: { z: 5.4, r: 5.4, y: 1.8 }, door: { z: -9.4, r: 1.9, y: 3 } },
      { t: 'omegaplatform', len: 63, z0: -16, z1: -5, z2: 16, h: 0.6 }, { t: 'omegatable', x: 0, z: 4, r: 8.6 },
      { t: 'rails', x1: -28, z1: 4, x2: -8.6, z2: 4, y: 0 }, { t: 'rails', x1: 8.6, z1: 4, x2: 46, z2: 4, y: 0 }, { t: 'rails', x1: -28, z1: 13.8, x2: 13, z2: 13.8, y: 0 }, { t: 'rails', x1: 13, z1: 13.8, x2: 32, z2: 8, y: 0 }, { t: 'rails', x1: 32, z1: 8, x2: 46, z2: 8, y: 0 },
      { t: 'jibcrane', id: 'crane', x: 11, z: -7.6, y: 0.6, hgt: 9, reach: 13.6, dx: -4 },
      { t: 'pipe', id: 'pipe_oil', x: -11, z: 11, len: 6, fluid: 'oil', spill: 3.6, sz: -3.2 }, { t: 'pipe', id: 'pipe_water', x: 16, z: -3.4, len: 6, fluid: 'water', spill: 3.6, sz: 3.2 },
      { t: 'crate', id: 'crate_a', x: -7.4, z: -2.6, s: 1.4 }, { t: 'crate', id: 'crate_b', x: 12.4, z: 9.6, s: 1.4 }, { t: 'crate', x: 17.6, z: -13.8, y: 0.6, s: 1.2 }, { t: 'crate', x: 19.4, z: -13.7, y: 0.6, s: 1.2 },
      { t: 'lamp', id: 'lamp_omega', x: -5.6, z: -6.2, y: 0.6, h: 4.2, i: 22, off: true, rot: -Math.PI / 2, label: 'Dead platform lamp' },
      { t: 'postclock', x: -17.8, z: -13.4, y: 0.6, rot: -0.9 }, { t: 'ticketkiosk', x: -4.4, z: -13.6, y: 0.6, rot: -0.5 }, { t: 'bench', x: -21, z: -14, y: 0.6 }, { t: 'bench', x: -13.8, z: -14, y: 0.6 }, { t: 'bench', x: 3.6, z: -14, y: 0.6 },
      { t: 'leftcases', y: 0.6, at: [[-23.6, -12.4, 0.5, 2], [-19.2, -12.6, 0.2, 1], [-11.4, -13.6, -0.2, 1], [-8, -13.4, 0.1, 3], [6.2, -13.4, 0.3, 2]] },
      { t: 'omegabits', h: 0.6, sig: [28.6, -7], buffers: [[-28.4, 4], [-28.4, 13.8]], barrels: [[21.2, -14], [22, -13.3], [23, -14.1]], hose: [0.4, -12.4] },
      { t: 'notices', at: [[-24.5, 3, -15.9, 0, 2, 1.1], [-10.4, 2.9, -15.9, 0, 5, 1], [0.6, 3, -15.9, 0, 7, 1.1], [10.6, 2.9, -15.9, 0, 9, 1]] },
      { t: 'sign', text: 'PLATFORM Ω', x: 31, z: -10.6, y: 5.6, s: 0.9 }, { t: 'sign', text: 'CONCOURSE', x: -31, z: -9.4, y: 5.7, s: 0.5 },
    ],
  },
};

// Interactables, NPCs, exits and triggers per area. Conditions use the same strings as dialogue.
export const PLACES = {
  freight_prologue: { npcs: [], items: [], exits: [], triggers: [] },
  concourse: {
    npcs: [
      { id: 'fomalhaut', model: 'fomalhaut', x: 10, z: -33, rot: Math.PI, dlg: 'fom_talk', label: 'Fomalhaut' },
      { id: 'algol_plat', model: 'algol', x: 12.5, z: -32.5, rot: -Math.PI / 2, dlg: null, label: 'Algol', if: '!flag:algol_joined' },
      { id: 'menkar', model: 'menkar', x: -4, z: -20, rot: 0, dlg: 'menkar_talk', label: 'Stationmaster Menkar', route: [[-4, -20, 3], [8, -20, 3]] },
      { id: 'hamal', model: 'union', x: 8, z: 6, dlg: 'hamal_talk', label: 'Mr Hamal (tea)', route: [[8, 6, 4], [-4, 6, 4], [-4, -6, 4], [8, -6, 4]], trolley: true, if: '!era:concourse.tarazed' },
      { id: 'hamal2', model: 'union', x: 1, z: -21, dlg: 'hamal_talk', label: 'Mr Hamal', if: 'era:concourse.tarazed & !flag:hamal_fixed' },
      { id: 'hamal3', model: 'union', x: 2, z: -21.5, dlg: 'hamal_talk', label: 'Mr Hamal (board)', if: 'flag:hamal_fixed' },
      { id: 'gacrux', model: 'gacrux', x: -10, z: 2, dlg: 'gacrux_talk', label: 'Mrs Gacrux', route: [[-10, 2, 5], [-10, -6, 5]], if: '!era:concourse.tarazed' },
      { id: 'gacrux2', model: 'gacrux', x: 8, z: 6, dlg: 'gacrux_talk', label: 'Mrs Gacrux (tea)', route: [[8, 6, 4], [-4, 6, 4], [-4, -6, 4], [8, -6, 4]], trolley: true, if: 'era:concourse.tarazed' },
      { id: 'zaurak', model: 'zaurak', x: -12, z: -19.4, rot: 0, dlg: 'zaurak_talk', label: 'Zaurak (Arrivals)' },
      { id: 'antares', model: 'antares', x: -27, z: -17.4, rot: 0, dlg: 'antares_talk', label: 'Antares', sit: true, if: '!flag:l_back & !flag:antares_joined' },
      { id: 'mira_bench', model: 'mira', x: 6, z: 12.4, rot: Math.PI, dlg: null, label: 'Mira', sit: true, if: '!flag:mira_fled', flicker: true },
      { id: 'mira_lp', model: 'mira', x: -24, z: 20, rot: Math.PI, dlg: 'mira_lp', label: 'Mira', if: 'flag:mira_safe', flicker: true },
      { id: 'schamali', model: 'schamali', x: 29.5, z: -17, rot: -Math.PI / 2, dlg: 'schamali_old', label: 'Inspector Zubeneschamali', if: '!flag:omega_open' },
      { id: 'schamali_sit', model: 'schamali', x: 28, z: -21, rot: -Math.PI / 2, dlg: null, label: 'Inspector Zubeneschamali (relieved)', sit: true, if: 'flag:omega_open' },
      { id: 'mirfak', model: 'mirfak', x: 12, z: -29, rot: Math.PI, dlg: null, label: 'Mirfak', if: 'flag:got_return & !flag:lockdown' },
      { id: 'p1', model: 'commuter', x: -13, z: -15, rot: Math.PI, dlg: 'passenger1', label: 'Passenger' },
      { id: 'p2', model: 'commuter2', x: -12.4, z: -13.4, rot: Math.PI, dlg: 'passenger2', label: 'Passenger' },
      { id: 'p3', model: 'commuter', x: -11.6, z: -11.8, rot: Math.PI, dlg: 'passenger3', label: 'Ventriloquist' },
      { id: 'p4', model: 'commuter2', x: 18, z: 12, rot: -1, dlg: 'passenger4', label: 'Passenger' },
      { id: 'enf1', model: 'enforcer', x: -2, z: -30, rot: Math.PI, label: 'Audit Enforcer', if: 'flag:lockdown & !flag:omega_open' },
      { id: 'enf2', model: 'enforcer', x: 24, z: -8, rot: -Math.PI / 2, label: 'Audit Enforcer', if: 'flag:lockdown & !flag:omega_open' },
    ],
    items: [
      { id: 'long_exposure', x: 4, z: -35.5, r: 2.4, label: 'The Long Exposure', action: 'longExposure', if: 'flag:act2' },
      { id: 'van', x: 18, z: -36.3, r: 2.4, label: 'Luggage van', if: 'flag:van_open & !flag:got_return', scene: 'van_body' },
      { id: 'van_locked', x: 18, z: -36.3, r: 2.4, label: 'Luggage van (locked)', if: '!flag:van_open', text: 'Locked. The conductor has the key and a strong opinion. Something inside is knocking, very slowly, and then it isn\'t.' },
      { id: 'fare', x: 6, z: 13.2, r: 1.6, label: 'Something on the bench', if: 'flag:mira_fled & !ev:ev_fare', evidence: 'ev_fare' },
      { id: 'invoice', x: -29, z: 1.5, r: 1.8, label: 'Torn paper by the stairs', if: 'flag:mira_fled & !ev:ev_invoice', evidence: 'ev_invoice' },
      { id: 'lightwell', x: 0, z: 6, r: 2.4, label: 'Step into the old light', if: 'flag:algol_joined', action: 'lightwell' },
      { id: 'lightwell_dim', x: 0, z: 6, r: 2.4, label: 'Pool of starlight', if: '!flag:algol_joined', text: 'A pool of very old light under the clock. Nobody walks through it. Nobody remembers why. There is one child\'s shoe at the edge.' },
      { id: 'lift', x: 2, z: 19.5, r: 1.8, label: 'Lift to the Stationmaster\'s office', action: 'lift' },
      { id: 'lift_top', x: 5.5, z: 22, r: 1.6, label: 'Lift down', action: 'liftDown', y: 5 },
      { id: 'order12', x: 14, z: 22, r: 1.8, label: 'Binder: Standing Orders', y: 5, if: '!ev:ev_order12', evidence: 'ev_order12' },
      { id: 'lunch', x: 15.5, z: 23, r: 1.8, label: 'Desk drawer', y: 5, if: '!ev:ev_lunch', evidence: 'ev_lunch' },
      { id: 'safe', x: -29, z: 24, r: 1.8, label: 'Lost Property safe', if: '!flag:safe_open', action: 'safe' },
      { id: 'ticket', x: -29.5, z: 17, r: 1.6, label: 'Shelf: unclaimed tickets', if: '!flag:got_ticket', give: 'lost_ticket', flag: 'got_ticket' },
      { id: 'glove', x: 21, z: 21, r: 1.4, label: 'A single glove', if: '!flag:got_glove', give: 'lost_glove', flag: 'got_glove' },
      { id: 'bench', x: -8, z: 13, r: 1.8, label: 'Waiting Bench (save)', action: 'bench' },
      { id: 'board', x: 0, z: -22.5, r: 3, label: 'Departures board', text: '11:52 FROM THE LIVING: DELAYED. PLATFORM OMEGA: SUSPENDED. SALTMARCH: NOT IN SERVICE. Saltmarch isn\'t on any map you\'ve ever seen.' },
      { id: 'plaque', x: -2, z: 25, r: 2, label: 'Founders\' plaque', action: 'plaque' },
      { id: 'second_place', x: -24, z: -14.5, r: 1.6, label: 'Table for two', text: 'Two places laid. One cup used. The second place is set with great care and has never been touched.' },
    ],
    exits: [
      { x: 31.5, z: 5, w: 1.5, d: 6, to: 'depot', spawn: 'fromConcourse', label: 'Freight Depot', if: 'flag:lockdown' , locked: 'Not yet. You\'ve a train to meet.' },
      { x: -31, z: 1, w: 1.5, d: 5, to: 'undercroft', spawn: 'fromConcourse', label: 'Undercroft', if: 'flag:mira_fled', locked: 'Staff only. You haven\'t been staff for a while.' },
      { x: 31.5, z: -17, w: 1.5, d: 6, to: 'omega', spawn: 'fromConcourse', label: 'Platform Omega', if: 'flag:omega_open', locked: 'Inspector Zubeneschamali is in the way. Politely.' },
    ],
    triggers: [
      { id: 't_start', x: 0, z: 18, r: 40, once: true, if: '!flag:con_started', scene: 'con_start', fx: [['flag', 'con_started']] },
      { id: 't_fom', x: 11, z: -32, r: 7, once: true, if: '!flag:van_open', scene: 'fom_algol' },
      { id: 't_algol_note', x: 18, z: -35, r: 5.2, once: true, if: 'flag:van_open & !flag:got_return', scene: 'algol_note' },
      { id: 't_mirfak', x: 12, z: -29, r: 6, once: true, if: 'flag:got_return & !flag:lockdown', scene: 'mirfak_seize', leave: true },
      { id: 't_algol', x: 22, z: 5, r: 14, once: true, if: 'flag:depot_clear & !flag:algol_joined', scene: 'algol_join', spawnNpc: { model: 'algol', x: 24, z: 2 } },
      { id: 't_mira', x: 6, z: 10, r: 9, once: true, if: 'flag:algol_joined & !flag:mira_fled', scene: 'mira_gienah', spawnNpc: { model: 'gienah', x: 6, z: 15.5, temp: true } },
      { id: 't_omega_hint', x: 28, z: -17, r: 6, once: true, if: '!flag:algol_joined & flag:lockdown', text: 'Inspector Zubeneschamali stands at the gate as if he were part of it.' },
    ],
  },
  concourse_winter: {
    npcs: [
      { id: 'schamali_y', model: 'schamali', x: 29.5, z: -17, rot: -Math.PI / 2, dlg: 'schamali_young', label: 'Inspector Zubeneschamali (young)' },
      { id: 'tarazed', model: 'lighterman', x: 10, z: 2, rot: 0, dlg: 'tarazed', label: 'Tarazed, lighterman', sit: true },
      { id: 'mizar', model: 'mizar', x: -6, z: 13.3, rot: Math.PI, dlg: 'mizar_young', label: 'Junior archivist' },
      { id: 'u1', model: 'union', x: -11.6, z: 7.6, rot: 0.6, dlg: 'union_winter', label: 'Union man' },
      { id: 'u2', model: 'union', x: -9.2, z: 7, rot: -0.8, dlg: 'union_winter', label: 'Union man' },
    ],
    items: [
      { id: 'w_prints', x: 1, z: -9.2, r: 1.5, label: 'Footprints', text: 'One set of footprints, going out across the snow. They stop here. ~He has been marked down as leaving early.' },
      { id: 'w_hut', x: 5.2, z: -11.4, r: 1.5, label: 'Foreman\'s hut', text: 'There is a fire on in there. There is a list on the door of who may come in and use it. ~It is the foreman.' },
      { id: 'w_shovels', x: 2.4, z: -0.8, r: 1.5, label: 'Shovels', text: 'Left standing in the drift. Nobody has put them away, because nobody has finished. ~That was in October.' },
      { id: 'lightwell', x: 0, z: 6, r: 2.4, label: 'Step back into the present', action: 'lightwellBack' },
      { id: 'brake', x: 3.2, z: 20.6, r: 2.2, label: 'Counterweight brake (frozen)', action: 'brake', if: '!era:concourse.counterweight' },
      { id: 'mural', x: 0, z: 22, r: 4, label: 'Painted ceiling panel', text: 'The Plough, painted in gold. Seven stars, numbered. Under it: THE PLOUGH POINTS HOME. The two end stars, the pointers, are numbered 6 and 7.' },
    ],
    exits: [],
    triggers: [{ id: 't_winter', x: 0, z: 8, r: 50, once: true, if: '!flag:winter_seen', scene: 'winter_arrive' }],
  },
  depot: {
    npcs: [
      { id: 'capella_npc', model: 'capella', x: 26, z: 3, rot: -Math.PI / 2, dlg: null, label: 'Capella', if: '!flag:met_capella' },
    ],
    items: [
      { id: 'warrant', x: -24, z: -3.2, r: 1.8, label: 'Notice pinned to a post', if: '!ev:ev_warrant', evidence: 'ev_warrant' },
      { id: 'd_hut', x: 17.4, z: 6.7, r: 1.6, label: 'Signal hut', text: 'The light is on and the kettle is warm. The signing-in sheet has nine names on it. ~They are all in the same handwriting.' },
      { id: 'd_van', x: -20, z: -7.6, r: 1.5, label: 'Goods wagon', text: 'The docket says CONTENTS: ASSORTED. ~Somebody has crossed out ASSORTED and put SORRY.' },
      { id: 'workbench', x: 30, z: 0, r: 2.4, label: 'Capella\'s workbench', action: 'workbench', if: 'flag:met_capella' },
      { id: 'bench', x: 28, z: 5, r: 1.8, label: 'Waiting Bench (save)', action: 'bench' },
      { id: 'switch', x: 18, z: -28, r: 2, y: 4.5, label: 'Gantry power switch', action: 'routePower', if: '!flag:east_power' },
      { id: 'cache_east', x: 24, z: 25, r: 2, label: 'Stack of unclaimed freight', if: 'flag:east_power & !flag:cache_east', give: 'j_lamp', flag: 'cache_east', also: [['oil', 2], ['silk', 1]] },
    ],
    exits: [{ x: -34.5, z: 0, w: 1.5, d: 8, to: 'concourse', spawn: 'fromDepot', label: 'Concourse' }],
    triggers: [
      { id: 't_cap', x: 22, z: 2, r: 8, once: true, if: '!flag:met_capella', scene: 'cap_meet' },
      { id: 't_bench', x: 30, z: 0, r: 4, once: true, if: 'flag:depot_clear & !flag:bench_tut', scene: 'cap_bench' },
      { id: 't_patrol', x: 0, z: 0, r: 10, once: false, if: 'flag:depot_clear & heat>=2 & !flag:patrol_done', encounter: 'depot_heat', fx: [['flag', 'patrol_done']] },
    ],
  },
  undercroft: {
    npcs: [
      { id: 'mira_cr', model: 'mira', x: 23, z: 7.5, rot: -Math.PI / 2, label: 'Mira', sit: true, flicker: true, if: '!flag:mira_safe' },
      { id: 'ghost', model: 'commuter', x: -15.4, z: -12.6, rot: 0.8, label: 'Unclaimed Clerk (shop)', dlg: null, shop: 'ghost', fade: 'hall' },
    ],
    items: [
      { id: 'lamp_under', x: -3, z: -6, r: 2.2, label: 'Light the dead lamp', action: 'lightLamp', if: '!flag:office_lit' },
      { id: 'power_office', x: 13, z: -3, r: 2, label: 'Route power to the Reclaim', action: 'routeReclaim', if: 'flag:office_lit & !flag:reclaim_power', fade: 'office' },
      { id: 'claim_bell', x: -25.8, z: -2.7, r: 1.4, label: 'Claims desk: ring for attention', text: 'Ding. ~Attention has been told. It asks if you would mind coming back when there is less of you.' },
      { id: 'claim_tags', x: -23.3, z: -3, r: 1.2, label: 'Board of unclaimed tickets', text: 'One coat, no owner. One owner, no coat. ~They have been told about each other, by second-class post.' },
      { id: 'ghost_shelf', x: -20, z: 1.5, r: 1.4, label: 'The outline of a shelf', text: 'Somebody has already tagged it: ONE SHELF, FORGOTTEN. CONTENTS: AS BEFORE, BUT LESS SO.' },
      { id: 'canary', x: 9, z: 3.7, r: 1.4, label: 'An empty birdcage', text: 'The tag says ONE CANARY. The word ONE has been crossed out, and then, out of respect, the word CANARY.' },
      { id: 'reservation', x: -12, z: 16.5, r: 1.8, label: 'Lectern: an old reservation book', if: '!ev:ev_reservation', evidence: 'ev_reservation', fade: 'moths' },
      { id: 'silk_cache', x: -16, z: 6, r: 1.8, label: 'Nest of moth silk', if: '!flag:silk_cache', give: 'silk', n: 3, flag: 'silk_cache', fade: 'moths' },
      { id: 'photo', x: -3, z: 16, r: 1.6, label: 'A water-stained photograph', if: '!flag:got_photo', give: 'lost_photo', flag: 'got_photo', fade: 'moths' },
      { id: 'puncher', x: 12, z: -12, r: 1.8, label: 'A jammed ticket puncher', if: '!flag:got_puncher', give: 'j_puncher', flag: 'got_puncher', fade: 'office' },
      { id: 'dust_cache', x: 4, z: -13, r: 1.6, label: 'Drawer of Redacted Dust', if: '!flag:dust_cache', money: ['dust', 4], flag: 'dust_cache', fade: 'office' },
      { id: 'ped_hall', x: -9, z: -12, r: 1.8, label: 'Anchor pedestal: Lost Luggage Hall', action: 'anchor', zone: 'hall' },
      { id: 'ped_moths', x: -9, z: 17, r: 1.8, label: 'Anchor pedestal: Moth Archive', action: 'anchor', zone: 'moths' },
      { id: 'bench', x: 11, z: 8.4, r: 1.8, label: 'Waiting Bench (save)', action: 'bench' },
      { id: 'ped_office', x: 8, z: -7, r: 1.8, label: 'Anchor pedestal: Old Ticket Office', action: 'anchor', zone: 'office' },
    ],
    exits: [
      { x: -32.4, z: -0.5, w: 1.5, d: 6, to: 'concourse', spawn: 'fromUnder', label: 'Concourse' },
      { x: -24.5, z: 2.7, w: 1.4, d: 0.8, to: 'mortuary', spawn: 'start', label: 'Left Luggage (Personal)' },
    ],
    triggers: [
      { id: 't_under', x: -24, z: 0, r: 6, once: true, if: '!flag:under_seen', scene: 'under_enter' },
      { id: 'e_hall', x: -9, z: -6, r: 6, once: true, if: '!flag:e_hall', encounter: 'under_hall', fade: 'hall', fx: [['flag', 'e_hall']] },
      { id: 'e_moths', x: -9, z: 9, r: 6, once: true, if: '!flag:e_moths', encounter: 'under_moths', fade: 'moths', fx: [['flag', 'e_moths']] },
      { id: 'e_auto', x: 8, z: -6, r: 5, once: true, if: '!flag:e_auto', encounter: 'under_auto', fade: 'office', fx: [['flag', 'e_auto']] },
      { id: 't_gienah', x: 20, z: 6, r: 5, once: true, if: '!flag:gienah_done', scene: 'gienah_pre', spawnNpc: { model: 'gienah', x: 26, z: 5, temp: true } },
    ],
  },
  mortuary: {
    npcs: [{ id: 'sadr', model: 'sadr', x: 4.2, z: -3.4, rot: -Math.PI / 2, dlg: 'mo_sadr', label: 'Sadr (attendant)' }],
    items: [
      { id: 'mo_twelve', x: 3.2, z: -6, r: 1.3, label: 'Drawer twelve', scene: 'mo_twelve' },
      { id: 'mo_four', x: -3.2, z: -6, r: 1.3, label: 'Drawer four', scene: 'mo_four' },
      { id: 'mo_nine', x: 0, z: -6, r: 1.3, label: 'Drawer nine', scene: 'mo_nine' },
      { id: 'mo_slab', x: 0, z: -0.3, r: 1.3, label: 'Steel table', text: 'A steel table with a drain at one end. There is a card on it. PLEASE DO NOT LIE DOWN ~UNTIL YOU ARE CALLED.' },
      { id: 'mo_mirror', x: 5.6, z: -0.6, r: 1.4, label: 'Mirror', text: 'A mirror over the sink. You are all in it, and behind you is the steel table. ~In the mirror there is somebody on it.' },
      { id: 'mo_sink', x: -5.6, z: -2.6, r: 1.6, label: 'Cupboard', if: '!flag:mo_tea', give: 'tea', n: 2, flag: 'mo_tea' },
      { id: 'mo_ledger', x: 3.6, z: 6.4, r: 1.5, label: 'Collections book', text: 'COLLECTIONS. The book is three hundred years old and the pages are clean. ~On the first one somebody has tried out the pen.' },
    ],
    exits: [{ x: 0, z: 10.7, w: 2.4, d: 0.8, to: 'undercroft', spawn: 'fromMortuary', label: 'Undercroft' }],
    triggers: [{ id: 't_mortuary', x: 0, z: 5, r: 5, once: true, if: '!flag:mo_seen', scene: 'mo_enter', fx: [['flag', 'mo_seen']] }],
  },
  omega: {
    npcs: [
      { id: 'mirfak_o', model: 'mirfak', x: -12.4, z: -6.9, rot: -1.2, label: 'Mirfak', dlg: null },
      { id: 'zuben_o', model: 'zuben', x: -1.4, z: 3, rot: -2, label: 'Officer Zubenelgenubi', dlg: null, if: '!flag:zuben_done', tint: 0x1f4a36 },
    ],
    items: [
      { id: 'o_clock', x: -17.8, z: -12.8, r: 1.3, label: 'Station clock', text: 'Eight minutes past two. A notice says the time has been suspended pending an inquiry. ~The inquiry was due to start at nine minutes past.' },
      { id: 'o_kiosk', x: -4, z: -12.2, r: 1.5, label: 'Ticket window', text: 'The shutter is down. A card says BACK IN FIVE MINUTES. ~Somebody has been in to dust it.' },
      { id: 'o_cases', x: -8, z: -12.6, r: 1.3, label: 'Suitcases', text: 'Every tag says HOLD UNTIL OWNER RETURNS FROM OMEGA. ~They are on their fourth set of tags.' },
    ],
    exits: [{ x: -30.6, z: -9.4, w: 1.4, d: 3.6, to: 'concourse', spawn: 'fromOmega', label: 'Concourse' }],
    triggers: [{ id: 't_zuben', x: -12, z: -4, r: 8.5, once: true, if: '!flag:zuben_done', scene: 'zuben_pre' }],
  },
};
