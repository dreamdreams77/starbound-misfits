// Chapter 3: Kiln. The furnace city round Betelgeuse, the strike, the furnace floor where redacted
// stars are burned, and Head Auditor Rigel's depot. Act I ends here. Pure data.

export const AREAS3 = {
  kiln_yard: {
    name: 'Kiln: the Freight Yard', chapter: 3, district: 'Kiln', music: 'kiln', fog: { color: 0x1a0a06, density: 0.018 }, ambient: 0.5, key: 0.55, keyColor: 0xff8a5a, weather: 'ash',
    sky: { top: 0x5a1e10, bottom: 0x140806 }, hole: null, stars: true,
    spawns: { start: { x: -16, z: 14, rot: Math.PI * 0.75 }, bench: { x: -14, z: 10, rot: Math.PI }, fromFurnace: { x: 0, z: -22, rot: 0 }, fromDepot: { x: -28, z: 0, rot: Math.PI / 2 } },
    props: [
      { t: 'sun', dir: [0.15, 0.32, -1], r: 46, color: 0xff3a14 },
      { t: 'floor', x: 0, z: 0, w: 66, d: 54, mat: 'concrete', tile: 4, wet: false },
      { t: 'rails', x1: -34, z1: 22, x2: 34, z2: 22, y: 0 }, { t: 'train', x: -30, z: 22, cars: 2, color: 0x22201e, engine: true, dark: true },
      { t: 'block', x: 0, z: 26.6, w: 70, d: 0.6 }, { t: 'block', x: 33.3, z: 0, w: 0.6, d: 56 }, { t: 'block', x: -33.3, z: -14, w: 0.6, d: 24 }, { t: 'block', x: -33.3, z: 15, w: 0.6, d: 22 },
      { t: 'wall', x: -14, z: -26.4, w: 26, d: 0.8, hgt: 12, mat: 'brick' }, { t: 'wall', x: 14, z: -26.4, w: 26, d: 0.8, hgt: 12, mat: 'brick' },
      { t: 'arch', x: 0, z: -26, w: 6, h: 10, solid: false }, { t: 'sign', text: 'FURNACE FLOOR · LUMEN COMBINE · NO UNION BUSINESS', x: 0, z: -25.4, y: 10.6, s: 0.9 },
      // the gantry (5 m) along the north wall
      { t: 'floor', x: -12, z: -21, w: 36, d: 5, h: 5, mat: 'grate', th: 0.3 }, { t: 'ramp', x: 9, z: -21, w: 6, d: 5, h0: 5, h1: 0, axis: 'x', mat: 'grate' },
      { t: 'railing', x1: -30, z1: -18.6, x2: 6, z2: -18.6, y: 5 },
      { t: 'buckets', x1: -32, z1: -20, x2: 32, z2: -20, y: 11, n: 14, speed: 0.025 },
      { t: 'buckets', x1: 30, z1: 24, x2: 30, z2: -24, y: 9, n: 10, speed: 0.03 },
      // the picket line
      { t: 'banner', x: 2, z: 17.5, y: 3.5, w: 2.2, text: 'LIGHTERMEN\'S\nUNION\n·\nSTARS ARE\nNOT COAL' },
      { t: 'banner', x: 10, z: 17.5, y: 3.5, w: 2.2, bg: '#2a2a2a', text: 'KILN\nFURNACE\nCREWS\n·\nON STRIKE' },
      { t: 'brazier', x: 6, z: 13 }, { t: 'bench', x: -14, z: 11, rot: Math.PI, save: true },
      { t: 'crate', x: -6, z: 4, s: 1.4 }, { t: 'crate', x: -2, z: -8, s: 1.2 }, { t: 'crate', x: 12, z: -10, s: 1.6 },
      // Lumen Combine office (east)
      { t: 'wall', x: 26, z: -6.4, w: 14, d: 0.5, hgt: 5 }, { t: 'wall', x: 26, z: 6.4, w: 14, d: 0.5, hgt: 5 }, { t: 'wall', x: 32.8, z: 0, w: 0.5, d: 13, hgt: 5 },
      { t: 'wall', x: 19.2, z: -4.2, w: 0.5, d: 4, hgt: 5 }, { t: 'wall', x: 19.2, z: 4.2, w: 0.5, d: 4, hgt: 5 },
      { t: 'roof', x: 26, z: 0, w: 14, d: 13, h: 5.2 }, { t: 'desk', x: 28, z: 0, w: 1.4, d: 3, lamp: true }, { t: 'sign', text: 'LUMEN COMBINE · SITE OFFICE', x: 19, z: 0, y: 5.8, s: 0.7, rot: -Math.PI / 2 },
      { t: 'light', x: 26, z: 0, y: 4, color: 0xffd08a, i: 10, dist: 12 },
      { t: 'lamp', x: -20, z: 6, h: 4.4, i: 18 }, { t: 'lamp', x: 16, z: 12, h: 4.4, i: 18, rot: Math.PI }, { t: 'lamp', x: -10, z: -14, h: 4.4, i: 18 },
      { t: 'sign', text: 'DEPOT ←', x: -32.6, z: 0, y: 4, s: 0.9, rot: Math.PI / 2 },
    ],
  },

  kiln_furnace: {
    name: 'Kiln: the Furnace Floor', chapter: 3, district: 'Kiln', music: 'kiln', fog: { color: 0x200a04, density: 0.024 }, ambient: 0.4, key: 0.25, keyColor: 0xff7040, stars: false, hole: null,
    spawns: { start: { x: 0, z: 13, rot: Math.PI }, fromYard: { x: 0, z: 13, rot: Math.PI } },
    props: [
      { t: 'floor', x: 0, z: -4, w: 50, d: 40, mat: 'grate', tile: 2 },
      { t: 'wall', x: 0, z: -24.3, w: 50, d: 0.6, hgt: 16, mat: 'brick' }, { t: 'wall', x: -25.3, z: -4, w: 0.6, d: 40, hgt: 16, mat: 'brick' }, { t: 'wall', x: 25.3, z: -4, w: 0.6, d: 40, hgt: 16, mat: 'brick' },
      { t: 'wall', x: -14, z: 16.3, w: 22, d: 0.6, hgt: 16, mat: 'brick' }, { t: 'wall', x: 14, z: 16.3, w: 22, d: 0.6, hgt: 16, mat: 'brick' },
      { t: 'furnace', x: 0, z: -23.6, r: 5, i: 70 },
      { t: 'block', x: 0, z: -21, w: 12, d: 3 },
      { t: 'buckets', x1: -24, z1: -18, x2: 0, z2: -20, y: 10, y2: 8, n: 9, speed: 0.04 }, { t: 'buckets', x1: 24, z1: -18, x2: 0, z2: -20, y: 10, y2: 8, n: 9, speed: 0.035 },
      { t: 'valve', id: 'valve1', x: -10, z: -8, text: 'VALVE 1', label: 'Valve 1' }, { t: 'valve', id: 'valve2', x: 0, z: -6, text: 'VALVE 2', label: 'Valve 2', open: true }, { t: 'valve', id: 'valve3', x: 10, z: -8, text: 'VALVE 3', label: 'Valve 3' },
      { t: 'pipe', id: 'pipe_k1', x: -18, z: 2, len: 6, fluid: 'oil', spill: 3.2, sz: -3 }, { t: 'pipe', id: 'pipe_k2', x: 18, z: 2, len: 6, fluid: 'water', spill: 3.2, sz: -3 },
      { t: 'crate', id: 'crate_k1', x: -6, z: 4, s: 1.4 }, { t: 'crate', id: 'crate_k2', x: 7, z: 5, s: 1.4 },
      { t: 'desk', x: -16, z: 6, w: 3, d: 1, lamp: true }, { t: 'desk', x: 15, z: 8, w: 1.4, d: 1.4 },
      { t: 'sign', text: 'DIVERSION TO SIDING', x: 15, z: 8.8, y: 3, s: 0.6 },
      { t: 'light', x: 0, z: -6, y: 9, color: 0xffa060, i: 16, dist: 26 },
    ],
  },

  kiln_depot: {
    name: 'Kiln: Rigel\'s Depot', chapter: 3, district: 'Kiln', music: 'depot', fog: { color: 0x160a08, density: 0.016 }, ambient: 0.5, key: 0.6, keyColor: 0xffa070, weather: 'ash',
    sky: { top: 0x5a1e10, bottom: 0x140806 }, hole: null,
    spawns: { start: { x: -22, z: 0, rot: Math.PI / 2 }, fromYard: { x: -22, z: 0, rot: Math.PI / 2 } },
    props: [
      { t: 'sun', dir: [0.5, 0.3, -1], r: 40, color: 0xff3a14 },
      { t: 'floor', x: 0, z: 0, w: 56, d: 40, mat: 'concrete', tile: 4 },
      { t: 'block', x: 0, z: -20.3, w: 58, d: 0.6 }, { t: 'block', x: 0, z: 20.3, w: 58, d: 0.6 }, { t: 'block', x: 28.3, z: 0, w: 0.6, d: 42 },
      { t: 'wall', x: 0, z: -21, w: 56, d: 1, hgt: 8, mat: 'brick' }, { t: 'wall', x: 0, z: 21, w: 56, d: 1, hgt: 8, mat: 'brick' }, { t: 'wall', x: 28.6, z: 0, w: 1, d: 42, hgt: 8, mat: 'brick' },
      { t: 'rails', x1: -28, z1: -6, x2: 28, z2: -6, y: 0 }, { t: 'rails', x1: -28, z1: 6, x2: 28, z2: 6, y: 0 },
      { t: 'hazard', x: 0, z: -6, w: 56, d: 2.6 }, { t: 'hazard', x: 0, z: 6, w: 56, d: 2.6 },
      { t: 'crate', id: 'crate_d1', x: -8, z: 0, s: 1.4 }, { t: 'crate', id: 'crate_d2', x: 8, z: 1, s: 1.4 }, { t: 'crate', x: -14, z: 13, s: 1.6 }, { t: 'crate', x: 14, z: -13, s: 1.6 },
      { t: 'crane', id: 'crane', x: 0, z: 12, ox: 0, hgt: 9 },
      { t: 'banner', x: 26, z: -18, y: 4, w: 2.4, bg: '#d8a020', text: 'SAFETY\nFIRST\n·\nNO ONE\nON THE\nTRACKS' },
      { t: 'banner', x: 26, z: 18, y: 4, w: 2.4, bg: '#d8a020', text: '0 DAYS\nSINCE\nLAST\nINCIDENT' },
      { t: 'lamp', x: -20, z: -14, h: 4.6, i: 22 }, { t: 'lamp', x: 20, z: 14, h: 4.6, i: 22, rot: Math.PI }, { t: 'lamp', x: 0, z: -16, h: 4.6, i: 22 },
      { t: 'sign', text: 'HEAD AUDITOR RIGEL · DEPOT · PLEASE REPORT ALL INCIDENTS', x: 27.8, z: 0, y: 6, s: 0.8, rot: -Math.PI / 2 },
    ],
  },
};

export const PLACES3 = {
  kiln_yard: {
    npcs: [
      { id: 'nashira', model: 'steward', x: 6, z: 15, rot: Math.PI, dlg: 'k_nashira', label: 'Shop steward Nashira' },
      { id: 'st1', model: 'striker', x: 3, z: 15.5, rot: Math.PI, dlg: 'k_striker1', label: 'Striker' },
      { id: 'st2', model: 'striker', x: 9, z: 15.4, rot: Math.PI + 0.3, dlg: 'k_striker2', label: 'Striker' },
      { id: 'st3', model: 'union', x: 5, z: 11, rot: 0.4, dlg: 'k_striker3', label: 'Striker', sit: true },
      { id: 'fom_k', model: 'fomalhaut', x: -26, z: 19, rot: 0, dlg: 'k_fom', label: 'Fomalhaut' },
      { id: 'lumen_gate', model: 'lumen', x: 3, z: -24, rot: 0, label: 'Lumen guard', dlg: 'k_gateguard', if: '!flag:k_gate_open' },
    ],
    items: [
      { id: 'chits', x: 30, z: 2, r: 1.8, label: 'A drawer of overtime chits', if: '!flag:got_chits', give: 'chits', flag: 'got_chits' },
      { id: 'bench', x: -14, z: 12.4, r: 1.8, label: 'Waiting Bench (save)', action: 'bench' },
      { id: 'roster_k', x: 28, z: -2, r: 1.8, label: 'Shift ledger', if: '!ev:ev_shift', evidence: 'ev_shift' },
    ],
    exits: [
      { x: 0, z: -25.4, w: 6, d: 1.5, to: 'kiln_furnace', spawn: 'fromYard', label: 'Furnace floor', if: 'flag:k_gate_open', locked: 'A Lumen guard stands in the arch. The strikers might know a way past.' },
      { x: -32.5, z: 0, w: 1.5, d: 6, to: 'kiln_depot', spawn: 'fromYard', label: 'Depot', if: 'flag:alcyone_done', locked: 'The depot gate is chained. Rigel opens it when a delivery is due.' },
    ],
    triggers: [
      { id: 'k_arrive_t', x: -24, z: 18, r: 30, once: true, if: '!flag:k_arrived', scene: 'k_arrive', fx: [['flag', 'k_arrived']] },
      { id: 'k_mirfak_t', x: -4, z: 2, r: 7, once: true, if: 'flag:k_arrived & !flag:mirfak_joined', scene: 'k_mirfak', spawnNpc: { model: 'mirfak', x: 0, z: -2 } },
      { id: 'k_office_t', x: 17, z: 0, r: 5, once: true, if: '!flag:e_office', encounter: 'k_office', fx: [['flag', 'e_office']] },
    ],
  },
  kiln_furnace: {
    npcs: [],
    items: [
      { id: 'gauge', x: -16, z: 6.8, r: 2, label: 'Pressure board', text: 'DIVERSION TO SIDING: VALVE 1 OPEN · VALVE 2 SHUT · VALVE 3 OPEN. Scrawled underneath in grease pencil: "Rusted ones count as open. Nobody\'s turned a wheel in this place since the Cold Winter. Get the old man\'s lamp to it."' },
      { id: 'lever', x: 15, z: 7.6, r: 2, label: 'Diversion lever', action: 'divert', if: '!flag:alcyone_done' },
    ],
    exits: [{ x: 0, z: 15.8, w: 6, d: 1.5, to: 'kiln_yard', spawn: 'fromFurnace', label: 'Freight yard' }],
    triggers: [
      { id: 'k_furnace_t', x: 0, z: 12, r: 5, once: true, if: '!flag:furnace_seen', scene: 'k_furnace', fx: [['flag', 'furnace_seen']] },
      { id: 'k_floor_fight', x: 0, z: 2, r: 6, once: true, if: '!flag:e_floor', encounter: 'k_floor', fx: [['flag', 'e_floor']] },
    ],
  },
  kiln_depot: {
    npcs: [{ id: 'rigel_npc', model: 'rigel', x: 14, z: 0, rot: -Math.PI / 2, label: 'Head Auditor Rigel', if: '!flag:rigel_done' }],
    items: [],
    exits: [{ x: -27.5, z: 0, w: 1.5, d: 6, to: 'kiln_yard', spawn: 'fromDepot', label: 'Freight yard', if: '!flag:rigel_fight_on' }],
    triggers: [{ id: 'k_rigel_t', x: -14, z: 0, r: 8, once: true, if: '!flag:rigel_done', scene: 'k_rigel_pre' }],
  },
};

export const ENEMIES3 = {
  lumen: {
    name: 'Lumen Combine Guard', model: 'lumen', hp: 210, atk: 19, def: 11, speed: 2.8, radius: 0.5, xp: 44, scrip: 10, frontShield: 0.6,
    weak: ['frost'], resist: ['ember'],
    actions: [
      { id: 'baton', name: 'Shock Baton', kind: 'cone', windup: 1.1, range: 2.3, angle: 1.4, dmg: 1.1, stagger: 15, weight: 3, melee: true, status: 'jolt' },
      { id: 'flood', name: 'Floodlight', kind: 'cone', windup: 1.8, range: 8, angle: 0.7, dmg: 0.9, weight: 2, status: 'burn' },
      { id: 'rivet', name: 'Rivet Gun', kind: 'shot', windup: 1.4, range: 13, dmg: 0.8, speed: 13, homing: 0.6, count: 2, weight: 2, parryReflect: true },
    ],
    drops: [['brass', .4], ['tea', .15]],
  },
  rigel: {
    name: 'Head Auditor Rigel', model: 'rigel', hp: 2300, atk: 24, def: 12, speed: 2.6, radius: 0.9, xp: 480, scrip: 200, boss: true, tune: { hp: 1.3, dmg: 1.2 },
    weak: ['frost', 'kinetic'], resist: ['shock'],
    rule: { name: 'Spotless Safety Record', desc: 'Takes 60% less damage. Stand on the tracks for more than a second and he logs a Safety Reset. Lure his Inspection charge onto the tracks, then present the Safety Manual (C) for a Compliance Fine.', counter: 'ev_safety', dr: .6 },
    actions: [
      { id: 'wrench', name: 'Torque Wrench', kind: 'cone', windup: 1.3, range: 3.2, angle: 1.8, dmg: 1.2, stagger: 20, weight: 3, melee: true },
      { id: 'inspection', name: 'Inspection', kind: 'line', windup: 1.7, range: 11, width: 1.8, dmg: 1.5, stagger: 30, weight: 3 },
      { id: 'notice', name: 'Improvement Notice', kind: 'shot', windup: 1.5, range: 16, dmg: 0.9, speed: 12, homing: 1.0, count: 2, weight: 2, parryReflect: true },
      { id: 'lockout', name: 'Lock-out Tag-out', kind: 'circle', at: 'target', windup: 2.2, radius: 3.4, dmg: 1.5, stagger: 35, weight: 2, phase: 2, status: 'jolt' },
      { id: 'evac', name: 'Evacuation Drill', kind: 'circle', at: 'self', windup: 2.8, radius: 7, dmg: 1.8, stagger: 40, weight: 1, phase: 3 },
    ],
    drops: [['star_shard', 1]],
  },
};

export const ENCOUNTERS3 = {
  k_office: { enemies: [['lumen', -3, 3], ['lumen', 3, 3]], banner: 'Lumen Combine Site Office', center: { x: 14, z: 0 } },
  k_floor: { enemies: [['lumen', -3, 3], ['lumen', 3, 3], ['wisp', 0, 6]], banner: 'The Furnace Floor' },
  k_steam: { enemies: [['lumen', -3, 3], ['lumen', 3, 3]], banner: 'Steam alarm' },
  rigel: { enemies: [['rigel', 0, 0]], banner: 'Head Auditor Rigel', boss: true, music: 'boss', center: { x: 0, z: 0 }, fixed: [[12, 0]], after: 'k_rigel_after' },
};

export const ITEMS3 = {
  chits: { name: 'Overtime chits', kind: 'key', desc: 'Three centuries of furnace overtime, signed for and never paid. The Combine kept them in a drawer marked "pending".' },
};

export const GEMS3 = {
  g_alcyone: { name: 'Alcyone gem', elem: 'gravity', desc: 'Gravity. Cut from the star you pulled out of the furnace queue. Heavy hits drag enemies inward.', burst: 'Gravity Burst' },
};

export const EVIDENCE3 = {
  ev_safety: { name: 'Depot Safety Manual, Section 4', text: 'No person, including the Head Auditor, shall stand on a live track. Breach by any person incurs a Compliance Fine, payable on the spot.' },
  ev_shift: { name: 'Lumen shift ledger', text: 'Furnace floor, every shift since the Cold Winter: "fuel: coal". Delivery dockets for the same shifts: "fuel: redacted star".' },
};

export const RADIO3 = {
  forecast: 'Kiln: ash, heavy at times. Betelgeuse: red, large, and in the Registry\'s opinion stable, which it has been saying for six hundred years.',
};

export const DLG3 = {
  k_arrive: [
    { s: 'n', t: 'Kiln. The furnace city, built in rings round Betelgeuse, which hangs over the yard like a coal somebody forgot to put out. Ash comes down instead of rain.' },
    { s: 'capella', t: 'Kiln. I learnt to weld here. I learnt to swear here, mostly from the welding.' },
    { s: 'algol', t: 'The purchase order said the furnace floor. Alcyone is in the queue to be burned before the end of the quarter.' },
    { s: 'n', t: 'Across the yard, a picket line round a brazier. Banners. A woman in a red hard hat waves at Capella with a spanner.' },
    { s: 'capella', t: 'Nashira. She\'s going to ask for that spanner back.' },
    { fx: [['quest', 'main3', 0], ['obj', 'Get onto the furnace floor and stop Alcyone being burned. The strikers by the brazier know Kiln.']] },
  ],
  k_fom: [{ s: 'fomalhaut', t: 'I\'m not crossing a picket line. I\'m not crossing anything. I\'m sitting here till someone tells me where we\'re going, and then I\'m going to complain about it.' }],
  k_mirfak: [
    { s: 'mirfak', t: 'Oh. Hello. Hello again. I, er. I\'ve been looking for you. Not officially. Officially I don\'t exist any more.' },
    { s: 'sirius', t: 'That\'s going round.' },
    { s: 'mirfak', t: 'Officer Zuben has written me off. As a loss. I have the letter. It\'s very well laid out.' },
    { s: 'n', t: 'He holds it out. It says, in its entirety: "Mirfak. Written off. Z."' },
    { s: 'algol', t: 'He used a full stop after your name. That\'s cold.' },
    { s: 'mirfak', t: 'I\'ve nowhere to go. My badge doesn\'t open anything. I tried it on a vending machine and it was rude to me.' },
    { s: 'capella', t: 'Can you lift things?' },
    { s: 'mirfak', t: 'I can lift things. I can serve notices. I can apologise in four languages, one of which is a form.' },
    { choices: [
      { t: 'Welcome aboard, Mirfak.', fx: [['grudge', 'mirfak', 'sirius', 'welcome', 2, 'Sirius took Mirfak in when Fixed Points threw him out.']], go: '@join' },
      { t: 'You tried to seize my knee.', fx: [['grudge', 'mirfak', 'sirius', 'knee', -1, 'Sirius has not forgotten the knee. Mirfak has apologised for it nine times.']], go: '@knee' },
    ] },
    { label: 'knee', s: 'mirfak', t: 'I know. I\'m so sorry. It was in the targets. I can serve you a written apology if you like, in triplicate. The third copy is for the knee.' },
    { label: 'join', s: 'algol', t: 'I\'ll start a file on you.' },
    { s: 'mirfak', t: 'Oh, thank you. Nobody\'s started a file on me in ages.', fx: [['party', 'mirfak'], ['flag', 'mirfak_joined'], ['grudge', 'algol', 'mirfak', 'file', 1, 'Algol started a file on Mirfak. Mirfak was touched.'], ['grudge', 'capella', 'mirfak', 'lift', 1, 'Mirfak can lift things. Capella approves of that in a person.']] },
  ],
  k_nashira: [
    { if: '!flag:met_nashira', s: 'nashira', t: 'Capella Tyl. You owe me a spanner and thirty years of letters.' },
    { if: '!flag:met_nashira', s: 'capella', t: 'I sent a postcard.' },
    { if: '!flag:met_nashira', s: 'nashira', t: 'It said "Kiln is a dump". You sent it from Kiln.' },
    { if: '!flag:met_nashira', s: 'nashira', t: 'We\'re out because the Combine is burning stars with people still on them and calling it coal. They\'ve got a guard on the furnace arch and a Head Auditor on the depot who\'d sell his mum for a clean safety record.' },
    { if: '!flag:met_nashira', s: 'nashira', t: 'Do me a favour. The Combine\'s site office has a drawer of overtime chits, three hundred years of unpaid shifts. Get them for me and I\'ll get you past the arch. I\'ll throw in something for Rigel, too: he\'s got a rulebook, and he\'s never read Section 4.', fx: [['flag', 'met_nashira'], ['quest', 'strike', 0], ['obj', 'Get the overtime chits from the Lumen Combine site office, east side of the yard, for Nashira.']] },
    { if: 'flag:met_nashira & item:chits', s: 'sirius', t: 'Your chits.' },
    { if: 'flag:met_nashira & item:chits', s: 'nashira', t: 'Three centuries of Tuesdays. The Combine owes every crew in Kiln for every one.' },
    { if: 'flag:met_nashira & item:chits', s: 'nashira', t: 'Gate\'s yours. And here: Section 4 of the depot manual. No person, including the Head Auditor, stands on a live track. Get him on the rails and read it to him. He\'ll fine himself. He can\'t not.', fx: [['take', 'chits', 1], ['evidence', 'ev_safety'], ['flag', 'k_gate_open'], ['money', 'favor', 2], ['quest', 'strike', 1], ['grudge', 'capella', 'sirius', 'strike', 1, 'Sirius did the strike a good turn. Capella\'s old crew will remember.'], ['residue', 'strike', 'The Kiln picket line is singing. Nashira has paid the night shift out of the Combine\'s petty cash, with receipts.'], ['obj', 'The furnace arch is open. Find Alcyone in the furnace queue.']] },
    { if: 'flag:k_gate_open & !item:chits', s: 'nashira', t: 'Go on, then. And Capella: the spanner.' },
  ],
  k_striker1: [{ s: 'striker', t: 'They told us it was coal. Coal doesn\'t hum. Coal doesn\'t say your name at three in the morning.' }],
  k_striker2: [{ s: 'striker', t: 'Strike pay\'s a cup of tea and a song. The tea\'s bad. The song\'s good. We\'ll last.' }],
  k_striker3: [{ s: 'striker', t: 'My granddad was a lighterman at Deneb. Died in the Cold Winter. Or didn\'t, depending who you ask this week.', if: 'era:concourse.tarazed' }, { s: 'striker', t: 'Sit down if you like. Picket\'s more of a sit than a line these days.' }],
  k_gateguard: [{ s: 'lumen', t: 'Furnace floor is Combine property. Union members, journalists and people with opinions are not permitted. You look like all three.' }],
  k_furnace: [
    { s: 'n', t: 'The furnace floor. A mouth of white fire at the far end, and over it two lines of buckets, each carrying a little captured star towards it.' },
    { s: 'n', t: 'One bucket glows brighter than the rest and is the only one that doesn\'t sway. ALCYONE, says the tag.' },
    { s: 'capella', t: 'Diversion valves. There\'s a siding. If we route the line, the bucket goes round the furnace instead of in.' },
    { s: 'sirius', t: 'And then?' },
    { s: 'capella', t: 'And then it\'s a star in a bucket on a siding, and we work out the rest. I never said I had a plan. I said I had valves.' },
    { fx: [['obj', 'Read the pressure board, set the three valves with the Chronometer (R shuts, F rusts open), then pull the diversion lever.']] },
  ],
  k_divert_ok: [
    { s: 'n', t: 'The lever drops. The line shudders. The bucket marked ALCYONE swings off the main line at the last junction and runs down the siding, away from the fire, humming.' },
    { s: 'n', t: 'It stops at the buffer. The star inside is small and furious and very bright.' },
    { s: 'capella', t: 'She\'s alive. They were going to burn her and she\'s alive.' },
    { s: 'n', t: 'Alcyone does what stars do when they are grateful: she sheds a little of herself. A splinter, hard as a gem, rolls to Sirius\'s feet.' },
    { fx: [['flag', 'alcyone_done'], ['gem', 'g_alcyone'], ['quest', 'main3', 1], ['residue', 'alcyone', 'A small star sits in a bucket on the Kiln siding. The strikers have put a blanket over her, which she has set on fire.']] },
    { s: 'n', t: 'Footsteps on the gantry. A woman in black, with a red scarf and a face like a closing balance.' },
    { s: 'alnitak', t: 'That was a fuel delivery. You have diverted three quarters of the furnace floor\'s output into a siding.' },
    { s: 'sirius', t: 'She was going to be burned.' },
    { s: 'alnitak', t: 'She was going to be accounted for. Somebody has to pay for the light, Mr Sirius. It used to be the stars. It can be you.' },
    { s: 'alnitak', t: 'Rigel will see you at the depot. He has a form for this.' },
    { fx: [['obj', 'Chairwoman Alnitak has sent you to Head Auditor Rigel. The depot is west of the yard. Stay off the tracks.']] },
  ],
  k_rigel_pre: [
    { s: 'n', t: 'The depot. Two live tracks, painted lines, and a man the size of a wardrobe in a white hard hat, holding a clipboard and a torque wrench as if they were the same thing.' },
    { s: 'rigel', t: 'Visitors are to remain behind the yellow line at all times. You are not behind the yellow line. That is the first thing I am writing down.' },
    { s: 'rigel', t: 'Zero days since last incident. I would like to keep it that way. So please stand very still while I inspect you.' },
    { s: 'capella', t: 'Who signed you off?' },
    { s: 'rigel', t: 'I signed myself off. Spotless record. Six hundred years.' },
    { if: 'ev:ev_safety', s: 'sirius', t: 'Section 4. Have you read it?' },
    { if: 'ev:ev_safety', s: 'rigel', t: 'I wrote it.' },
    { if: 'ev:ev_safety', s: 'algol', t: 'Writing it and reading it are different skills.' },
    { s: 'mirfak', t: 'Sir, for the record, I\'m terribly sorry about this.' },
    { s: 'rigel', t: 'Noted. Commencing inspection.' },
    { fx: [['flag', 'rigel_fight_on'], ['combat', 'rigel']] },
  ],
  k_rigel_after: [
    { s: 'n', t: 'Rigel sits down on an upturned crate and writes, carefully, in the box marked INCIDENT. It takes him a long time. He has never filled it in before.' },
    { s: 'rigel', t: 'One incident. Mine.' },
    { s: 'rigel', t: 'Six hundred years without a mark on it.' },
    { s: 'mirfak', t: 'It\'s only one mark, sir. Most of us have several. I have a whole drawer.' },
    { s: 'n', t: 'A train whistle. The night freight is not the train that pulls in. It is a single dark carriage, and Officer Zuben steps down from it with his ledger under his arm.' },
    { fx: [['flag', 'rigel_done'], ['flag', 'rigel_fight_on', false]] },
    { s: 'zuben', t: 'Mr Sirius. You have saved a star the Combine paid for, emptied a hospice the Choir depended on, and turned my enforcement liaison into a member of your staff.' },
    { s: 'mirfak', t: 'Hello, sir.' },
    { s: 'zuben', t: 'Mirfak. You were written off.' },
    { s: 'mirfak', t: 'Yes, sir. It\'s been very freeing, sir.' },
    { s: 'zuben', t: 'I have spent three days on the books since Deneb. They will not close. There is always a difference, and the difference always comes back to the same name.' },
    { s: 'algol', t: 'Yours.' },
    { s: 'zuben', t: 'Mine. I signed the lunch. I signed the Reconciler. I signed off my brother\'s shift as overtime and left him at the gate for three hundred and forty years.' },
    { s: 'zuben', t: 'The books must balance, Mr Sirius. That is not a rule. It is the only thing I have ever believed.' },
    { s: 'n', t: 'He opens the ledger, writes a single line, and signs it. The ink is cyan. So, for a moment, is he.' },
    { s: 'zuben', t: 'Item. One reconciliation officer. Entered as the missing amount.' },
    { s: 'n', t: 'He goes thin, the way the Undercroft went thin, and then he is a line in a ledger lying open on the depot floor. The books, for the first time in three hundred years, balance.' },
    { s: 'mirfak', t: '...Sir?' },
    { s: 'capella', t: 'He did it himself. Nobody made him.' },
    { s: 'sirius', t: 'That\'s the worst kind.' },
    { fx: [['residue', 'zuben', 'Officer Zubenelgenubi is a line in a ledger. Somewhere at Deneb, his brother has started to feel lighter and doesn\'t know why.'], ['call', 'saltmarch']] },
  ],
  k_saltmarch: [
    { s: 'n', t: 'Later. The guard\'s van. Algol has Thuban\'s return spread across the crate, and Zuben\'s ledger beside it, and he has been doing sums for an hour.' },
    { s: 'algol', t: 'With Zuben entered, it reconciles. Every line. Except one.' },
    { s: 'algol', t: 'Schedule of dependants. Mira, ten. Pup, nine. And a borough. Saltmarch. Population four thousand and six.' },
    { s: 'capella', t: 'There\'s no Saltmarch. I\'ve hauled freight to every borough on the line.' },
    { s: 'algol', t: 'There\'s no Saltmarch on the line. There is a Saltmarch on the return. Thuban is still paying for it. Somebody is still paying for four thousand people who never existed.' },
    { if: 'item:saltmarch_map', s: 'n', t: 'Sirius unfolds Vela\'s map. A borough by the sea. A lighthouse, drawn turning the wrong way.' },
    { if: 'flag:mira_safe', s: 'mira', t: 'That\'s my house.' },
    { s: 'sirius', t: 'Then we\'re going to Saltmarch.' },
    { s: 'algol', t: 'It isn\'t anywhere.' },
    { s: 'sirius', t: 'Nor are we, half the time.' },
    { fx: [['call', 'actEnd']] },
  ],
};

export const SPEAKERS23 = {
  vela: 'Vela', wezen: 'Brother Wezen', tonic: 'Mrs Ankaa', hawker: 'Hawker', customer: 'Customer', fence: 'Fence', patient: 'Patient', acolyte: 'Acolyte',
  adhara: 'Mother Adhara', mintaka: 'Teller Mintaka', nashira: 'Nashira', striker: 'Striker', lumen: 'Lumen guard', alnitak: 'Chairwoman Alnitak', rigel: 'Head Auditor Rigel',
};
