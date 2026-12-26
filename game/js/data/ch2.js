// Chapter 2: Penumbra. The black market on chains under a permanent eclipse, the Choir of Last
// Light's hospice, and the Clearing House. Pure data, merged into the shared tables by chapters.js.

const stallRow = (x0, x1, step, z, rot, extra = {}) => { const a = []; for (let x = x0; x <= x1; x += step) a.push({ t: 'stall', x, z, rot, ...extra }); return a; };

export const AREAS2 = {
  penumbra_market: {
    name: 'Penumbra: the Market on Chains', chapter: 2, district: 'Penumbra', music: 'penumbra', fog: { color: 0x0b0a16, density: 0.022 }, ambient: 0.42, key: 0.18, keyColor: 0x9a8ad8,
    sky: { top: 0x2a2048, bottom: 0x0a0808 }, hole: [0.3, 0.7, -0.5],
    spawns: { start: { x: -12, z: 19.5, rot: Math.PI * 0.8 }, bench: { x: -4, z: 12, rot: Math.PI }, fromHospice: { x: 24, z: -18, rot: -Math.PI / 2, y: -4 }, fromClearing: { x: -17, z: -17, rot: Math.PI / 2, y: 4 } },
    props: [
      { t: 'eclipse', dir: [-0.25, 0.5, -1], r: 28, i: 0.8 },
      // arrival deck and the night freight
      { t: 'floor', x: -10, z: 21, w: 40, d: 8, mat: 'planks', tile: 3, th: 0.6 },
      { t: 'rails', x1: -40, z1: 24, x2: 20, z2: 24, y: 0 },
      { t: 'train', x: -28, z: 24, cars: 2, color: 0x22201e, engine: true, dark: true },
      { t: 'block', x: -10, z: 25.6, w: 44, d: 0.4 },
      // the market deck
      { t: 'floor', x: 0, z: 3, w: 48, d: 22, mat: 'planks', tile: 3, th: 0.6 },
      { t: 'floor', x: -4, z: 15.5, w: 8, d: 3.2, mat: 'planks', tile: 2, th: 0.4 },
      ...stallRow(-18, 6, 8, -4, 0, { color: 0x5a1a22 }), ...stallRow(-14, 2, 8, 8, Math.PI, { color: 0x2a2a5a }),
      { t: 'stall', x: 14, z: 6, rot: -Math.PI / 2, color: 0x6a5a1a, glow: 0x9fe8ff, text: 'VELA · MAPS OF NOWHERE', w: 4 },
      { t: 'stall', x: 16, z: -4, rot: -Math.PI / 2, color: 0x3a1a3a, text: 'TEA & TONICS' },
      { t: 'bench', x: -4, z: 13, rot: Math.PI, save: true },
      { t: 'crate', x: -16, z: -2.4, s: 0.9 },
      { t: 'sign', text: 'PENUMBRA · ALL SALES FINAL · ALL SALES FORGOTTEN', x: 0, z: -7.4, y: 5.4, s: 0.9 },
      { t: 'lanterns', x1: -24, z1: -6, x2: 24, z2: -6, y: 5, n: 10 }, { t: 'lanterns', x1: -24, z1: 10, x2: 24, z2: 10, y: 5, n: 10, color: 0xff7a5a },
      { t: 'lanterns', x1: -24, z1: -6, x2: -24, z2: 14, y: 5, n: 6 }, { t: 'lanterns', x1: 24, z1: -6, x2: 24, z2: 14, y: 5, n: 6, color: 0xc8a8ff },
      { t: 'chains', x: 0, z: 0, n: 22, spread: 60 },
      { t: 'conduit', x1: -24, z1: 13.6, x2: 24, z2: 13.6, y: 0.25 },
      // up: the Lantern Gallery (4 m)
      { t: 'ramp', x: -18, z: -10, w: 3, d: 4, h0: 4, h1: 0, axis: 'z', mat: 'planks' },
      { t: 'floor', x: -18, z: -17, w: 16, d: 10, h: 4, mat: 'planks', tile: 3, th: 0.5 },
      { t: 'railing', x1: -26, z1: -12, x2: -19.6, z2: -12, y: 4 }, { t: 'railing', x1: -16.4, z1: -12, x2: -10, z2: -12, y: 4 },
      { t: 'lanterns', x1: -26, z1: -22, x2: -10, z2: -22, y: 8.5, n: 6 },
      { t: 'wall', x: -26.4, z: -17, w: 0.5, d: 10, hgt: 7, y: 4, mat: 'brick' },
      { t: 'sign', text: 'CLEARING HOUSE', x: -26, z: -17, y: 9, s: 0.9, rot: Math.PI / 2 },
      // down: the Under-Deck (-4 m)
      { t: 'ramp', x: 17, z: -10, w: 3, d: 4, h0: -4, h1: 0, axis: 'z', mat: 'planks' },
      { t: 'floor', x: 17, z: -18, w: 22, d: 12, h: -4, mat: 'grate', tile: 2, th: 0.4 },
      { t: 'crate', x: 10, z: -21, s: 1.3, y: -4 }, { t: 'crate', x: 13, z: -15, s: 1.1, y: -4 }, { t: 'crate', x: 21, z: -22, s: 1.4, y: -4 },
      { t: 'buckets', x1: 6, z1: -24, x2: 28, z2: -24, y: 1, n: 8, color: 0xd8c8ff, speed: 0.03 },
      { t: 'light', x: 17, z: -18, y: -1, color: 0xff7a5a, i: 12, dist: 16 },
      { t: 'lamp', id: 'lamp_lift', x: 12, z: -13, y: -4, h: 3.6, i: 14, off: true, label: 'Dead bucket-lift lamp' },
      { t: 'sign', text: 'BUCKET LIFT · CHOIR HOSPICE', x: 28, z: -18, y: 0, s: 0.8, rot: -Math.PI / 2 },
    ],
    sectors: [{ id: 'lift', x: 24.5, z: -18, w: 6, d: 12, h: 6, y: -4 }],
  },

  penumbra_hospice: {
    name: 'Penumbra: the Hospice of Last Light', chapter: 2, district: 'Penumbra', music: 'hospice', fog: { color: 0x0d0c14, density: 0.03 }, ambient: 0.45, key: 0.12, stars: false, hole: null,
    spawns: { start: { x: -16, z: 8, rot: Math.PI / 2 }, fromMarket: { x: -16, z: 8, rot: Math.PI / 2 }, chapel: { x: 0, z: 2, rot: Math.PI }, bench: { x: 14, z: 14.6, rot: Math.PI } },
    props: [
      { t: 'bench', x: 14, z: 16.4, rot: Math.PI, save: true }, { t: 'floor', x: 0, z: 0, w: 40, d: 36, mat: 'marble', tile: 5 },
      { t: 'wall', x: 0, z: -18.3, w: 40, d: 0.6, hgt: 10, mat: 'deco' }, { t: 'wall', x: 0, z: 18.3, w: 40, d: 0.6, hgt: 10, mat: 'deco' },
      { t: 'wall', x: -20.3, z: 0, w: 0.6, d: 36, hgt: 10, mat: 'deco' }, { t: 'wall', x: 20.3, z: 0, w: 0.6, d: 36, hgt: 10, mat: 'deco' },
      // ward: beds of quiet patients, the signing desk, memory jars
      { t: 'wall', x: -8, z: 5, w: 12, d: 0.4, hgt: 2.2, mat: 'deco' }, { t: 'wall', x: 12, z: 5, w: 16, d: 0.4, hgt: 2.2, mat: 'deco' },
      { t: 'desk', x: -10, z: 12, w: 3, d: 1.2, lamp: true }, { t: 'jars', x: 10, z: 16.8, n: 12, rot: Math.PI }, { t: 'jars', x: 15, z: 16.8, n: 12, rot: Math.PI },
      { t: 'jars', x: 19.6, z: 10, n: 12, rot: -Math.PI / 2 }, { t: 'sign', text: 'TODAY WAS A LOVELY DAY', x: 13, z: 5.4, y: 2.7, s: 0.7 },
      { t: 'pew', x: 4, z: 11, w: 3.5, rot: Math.PI }, { t: 'pew', x: 4, z: 14, w: 3.5, rot: Math.PI },
      { t: 'light', x: -10, z: 12, y: 3, color: 0xffd8a8, i: 8, dist: 10 }, { t: 'light', x: 12, z: 12, y: 4, color: 0xc8b8ff, i: 10, dist: 14 },
      { t: 'sign', text: 'HOSPICE OF LAST LIGHT · REST IS A FORM YOU SIGN', x: 0, z: 17.9, y: 6, s: 0.9 },
      // the chapel and the Quiet Engine
      { t: 'pew', x: -6, z: -2, w: 4 }, { t: 'pew', x: 6, z: -2, w: 4 },
      { t: 'bell', id: 'bell_w', x: -12, z: -9, label: 'West bell (cracked)' }, { t: 'bell', id: 'bell_e', x: 12, z: -9, label: 'East bell (cracked)' }, { t: 'bell', id: 'bell_s', x: 0, z: 1.5, label: 'Door bell (cracked)' },
      { t: 'spot', x: 0, z: -14, y: 9.5, tx: 0, tz: -14, color: 0xc8b8ff, i: 120, angle: 0.5 },
      { t: 'light', x: -12, z: -9, y: 4, color: 0xffb070, i: 7, dist: 8 }, { t: 'light', x: 12, z: -9, y: 4, color: 0xffb070, i: 7, dist: 8 },
      { t: 'sign', text: 'CHAPEL · PLEASE BE QUIET · IT IS LISTENING', x: 0, z: -17.6, y: 8.2, s: 0.8 },
    ],
  },

  clearing_house: {
    name: 'Penumbra: the Clearing House', chapter: 2, district: 'Penumbra', music: 'undercroft', fog: { color: 0x0a0c0a, density: 0.024 }, ambient: 0.85, key: 0.35, stars: false, hole: null,
    spawns: { start: { x: -6, z: 0, rot: Math.PI / 2 }, fromMarket: { x: -6, z: 0, rot: Math.PI / 2 } },
    props: [
      { t: 'floor', x: 0, z: 0, w: 30, d: 20, mat: 'marble', tile: 4 },
      { t: 'wall', x: 0, z: -10.3, w: 30, d: 0.6, hgt: 8 }, { t: 'wall', x: 0, z: 10.3, w: 30, d: 0.6, hgt: 8 }, { t: 'wall', x: -15.3, z: 0, w: 0.6, d: 20, hgt: 8 }, { t: 'wall', x: 15.3, z: 0, w: 0.6, d: 20, hgt: 8 },
      { t: 'desk', x: 2, z: -4, w: 10, d: 1.2, lamp: true }, { t: 'desk', x: 2, z: 4, w: 10, d: 1.2, lamp: true },
      { t: 'shelf', x: 14.6, z: 0, w: 14, hgt: 5, rot: Math.PI / 2 }, { t: 'safe', x: 13, z: -8, rot: Math.PI },
      { t: 'jars', x: 8, z: 9.6, n: 12, rot: Math.PI },
      { t: 'light', x: 2, z: 0, y: 5, color: 0x9fe8a8, i: 14, dist: 18 },
      { t: 'sign', text: 'CLEARING HOUSE · REMITTANCES · COLLATERAL · CLEAN POWER', x: 0, z: 9.9, y: 6, s: 0.8 },
    ],
  },
};

export const PLACES2 = {
  penumbra_market: {
    npcs: [
      { id: 'vela', model: 'vela', x: 14.4, z: 6, rot: -Math.PI / 2, dlg: 'p_vela', label: 'Vela (maps)' },
      { id: 'wezen', model: 'acolyte', x: -8, z: 2, rot: Math.PI / 2, dlg: 'p_wezen', label: 'Brother Wezen (Choir)', route: [[-8, 2, 6], [-2, 2, 6]] },
      { id: 'tonic', model: 'gacrux', x: 16.4, z: -4, rot: -Math.PI / 2, dlg: 'p_tonic', label: 'Tonic seller Mrs Ankaa', shopStall: true },
      { id: 'mira_pn', model: 'mira', x: 12.5, z: 7.5, rot: -Math.PI / 2, label: 'Mira', sit: true, flicker: true, dlg: 'p_mira', if: 'flag:mira_safe' },
      { id: 'fom_pn', model: 'fomalhaut', x: -22, z: 21, rot: 0, dlg: 'p_fom', label: 'Fomalhaut' },
      { id: 'h1', model: 'commuter', x: -10, z: -3, rot: 0, dlg: 'p_hawker1', label: 'Hawker' },
      { id: 'h2', model: 'commuter2', x: -2, z: 7, rot: Math.PI, dlg: 'p_hawker2', label: 'Customer' },
      { id: 'h3', model: 'fence', x: 4, z: -2, rot: 0, dlg: 'p_hawker3', label: 'Off-duty fence' },
    ],
    items: [
      { id: 'pricelist', x: 2, z: -6.5, r: 2, label: 'Notice board: today\'s prices', if: '!ev:ev_pricelist', evidence: 'ev_pricelist' },
      { id: 'scrap1', x: -24, z: -20, r: 1.6, y: 4, label: 'A torn map corner', if: '!flag:got_scrap1', give: 'map_scrap', flag: 'got_scrap1' },
      { id: 'scrap2', x: 22, z: -23, r: 1.6, y: -4, label: 'A map page in the bucket grease', if: '!flag:got_scrap2', give: 'map_scrap', flag: 'got_scrap2' },
      { id: 'scrap3', x: 21, z: 12, r: 1.6, label: 'A map page pinned under a stall leg', if: '!flag:got_scrap3', give: 'map_scrap', flag: 'got_scrap3' },
      { id: 'manifest', x: 26, z: -14, r: 1.8, y: -4, label: 'Bucket-lift manifest', if: '!ev:ev_remit', evidence: 'ev_remit' },
      { id: 'liftlamp', x: 12, z: -13, r: 2, y: -4, label: 'Rewind the dead lamp', action: 'liftLamp', if: '!flag:lift_lit' },
      { id: 'bin', x: -17, z: -1.6, r: 1.7, label: 'Bargain jars', scene: 'p_bin' },
      { id: 'bench', x: -4, z: 14.5, r: 1.8, label: 'Waiting Bench (save)', action: 'bench' },
      { id: 'clearing_door', x: -25, z: -17, r: 2.2, y: 4, label: 'Clearing House door', action: 'clearingDoor' },
      { id: 'freight', x: -14, z: 23, r: 2.6, label: 'Board the night freight to Kiln', action: 'toKiln', if: 'flag:clearing_done' },
    ],
    exits: [
      { x: 27.5, z: -18, w: 1.5, d: 6, to: 'penumbra_hospice', spawn: 'fromMarket', label: 'Choir hospice', if: 'flag:sector_penumbra_market_lift', locked: 'The bucket lift is dark.' },
    ],
    triggers: [
      { id: 'p_arrive_t', x: -18, z: 21, r: 30, once: true, if: '!flag:p_arrived', scene: 'p_arrive', fx: [['flag', 'p_arrived']] },
      { id: 'p_gallery', x: -18, z: -17, r: 6, once: true, if: '!flag:e_gallery', encounter: 'pn_wisps', fx: [['flag', 'e_gallery']] },
      { id: 'p_under', x: 15, z: -17, r: 6, once: true, if: '!flag:e_under', encounter: 'pn_fences', fx: [['flag', 'e_under']] },
    ],
  },
  penumbra_hospice: {
    npcs: [
      { id: 'adhara', model: 'adhara', x: 0, z: 9, rot: Math.PI, dlg: 'p_adhara', label: 'Mother Adhara', if: '!flag:engine_done' },
      { id: 'visitor', model: 'commuter2', x: 9.8, z: 11, rot: -Math.PI / 2, dlg: 'p_visitor', label: 'Visitor' },
      { id: 'adhara2', model: 'adhara', x: -6, z: 12, rot: Math.PI / 2, dlg: 'p_adhara_after', label: 'Mother Adhara', if: 'flag:engine_done' },
      { id: 'patient1', model: 'commuter', x: 8, z: 12, rot: Math.PI, dlg: 'p_patient1', label: 'Patient', sit: true },
      { id: 'patient2', model: 'commuter2', x: 2, z: 14, rot: Math.PI, dlg: 'p_patient2', label: 'Patient', sit: true },
      { id: 'acol_h', model: 'acolyte', x: -14, z: 14, rot: 0, dlg: 'p_acolyte', label: 'Acolyte at the desk' },
    ],
    items: [
      { id: 'signatures', x: -10, z: 12.8, r: 1.8, label: 'Signing ledger', if: '!ev:ev_signatures', evidence: 'ev_signatures' },
      { id: 'bench', x: 14, z: 15.6, r: 1.8, label: 'Waiting Bench (save)', action: 'bench' },
      { id: 'terms', x: -12, z: 11, r: 1.8, label: 'A stack of blank Form 9-B', if: '!ev:ev_9b', evidence: 'ev_9b' },
      { id: 'h_board', x: 13, z: 6.4, r: 1.8, label: 'Activities board', scene: 'p_board' },
      { id: 'h_jars', x: 18, z: 10, r: 1.8, label: 'Shelf of jars', scene: 'p_jars' },
      { id: 'chapel_door', x: 0, z: 4.5, r: 2.2, label: 'Chapel door', action: 'chapelDoor', if: '!flag:engine_done' },
    ],
    exits: [{ x: -19.5, z: 8, w: 1.5, d: 4, to: 'penumbra_market', spawn: 'fromHospice', label: 'Bucket lift' }],
    triggers: [{ id: 'p_hosp_t', x: -16, z: 8, r: 6, once: true, if: '!flag:hosp_seen', scene: 'p_hospice', fx: [['flag', 'hosp_seen']] }],
  },
  clearing_house: {
    npcs: [{ id: 'mintaka', model: 'sadalsuud', x: 2, z: -2.4, rot: 0, dlg: 'p_mintaka', label: 'Teller Mintaka' }],
    items: [
      { id: 'orders', x: 2, z: 4.8, r: 1.8, label: 'Purchase orders, Lumen Combine', if: '!ev:ev_purchase', evidence: 'ev_purchase' },
      { id: 'collateral', x: 13, z: -7, r: 2, label: 'The collateral safe', scene: 'p_collateral', if: '!flag:clearing_done' },
    ],
    exits: [{ x: -14.5, z: 0, w: 1.5, d: 4, to: 'penumbra_market', spawn: 'fromClearing', label: 'Lantern Gallery' }],
    triggers: [{ id: 'p_clear_t', x: -6, z: 0, r: 6, once: true, if: '!flag:clear_seen', scene: 'p_clearing', fx: [['flag', 'clear_seen']] }],
  },
};

export const ENEMIES2 = {
  acolyte: {
    name: 'Choir Acolyte', model: 'acolyte', hp: 120, atk: 14, def: 5, speed: 2.6, radius: 0.45, xp: 30, scrip: 5, keep: 6, tune: { hp: 1.2, dmg: 1.2 },
    weak: ['ember'], resist: ['shock'],
    actions: [
      { id: 'hymn', name: 'Hymn of Forgetting', kind: 'shot', windup: 1.6, range: 12, dmg: 0.8, speed: 8, homing: 1.2, weight: 3, parryReflect: true, status: 'forgotten' },
      { id: 'censer', name: 'Censer Swing', kind: 'cone', windup: 1.0, range: 2.2, angle: 1.6, dmg: 1.0, weight: 2, melee: true },
      { id: 'mend', name: 'Last Rites', kind: 'self', windup: 2.0, weight: 1, cd: 10 },
    ],
    drops: [['paper', .4], ['salts', .15]],
  },
  fence: {
    name: 'Penumbra Fence', model: 'fence', hp: 200, atk: 18, def: 8, speed: 2.9, radius: 0.55, xp: 34, scrip: 9, tune: { hp: 0.7, dmg: 0.7 },
    weak: ['shock'], resist: ['kinetic'],
    rule: { name: 'Protection Racket', desc: 'Takes 35% less damage while another fence is still standing.', dr: .35, racket: true },
    actions: [
      { id: 'wrench', name: 'Wrench', kind: 'cone', windup: 1.2, range: 2.4, angle: 1.4, dmg: 1.3, stagger: 20, weight: 3, melee: true },
      { id: 'shake', name: 'Shakedown', kind: 'line', windup: 1.5, range: 7, width: 1.2, dmg: 1.1, stagger: 20, weight: 2 },
    ],
    drops: [['oil', .4], ['brass', .3]],
  },
  wisp: {
    name: 'Static Wisp', model: 'wisp', hp: 80, atk: 12, def: 3, speed: 3.4, radius: 0.5, xp: 22, scrip: 3, flying: true, keep: 5, tune: { hp: 1, dmg: 0.85 },
    weak: ['kinetic'], resist: ['shock', 'frost'],
    actions: [
      { id: 'arc', name: 'Arc', kind: 'shot', windup: 1.3, range: 10, dmg: 0.9, speed: 12, homing: 0.8, weight: 3, parryReflect: true, status: 'jolt' },
      { id: 'flare', name: 'Flare', kind: 'circle', at: 'self', windup: 1.4, radius: 2.4, dmg: 1.0, weight: 2 },
    ],
    drops: [['brass', .2]],
  },
  quiet_engine: {
    name: 'The Quiet Engine', model: 'quietEngine', hp: 1700, atk: 20, def: 9, speed: 0, radius: 2.6, xp: 320, scrip: 120, boss: true, tune: { hp: 0.8, dmg: 0.8 }, big: true, hushR: 7.5,
    weak: ['kinetic', 'ember'], resist: ['frost'],
    rule: { name: 'The Hush', desc: 'Inside the hush nobody can remember an art or a Stellar Burst, and the Engine takes 70% less damage. Rewind a cracked bell (R) to the moment it rang: the hush breaks for eight seconds.', dr: .7 },
    actions: [
      { id: 'unremember', name: 'Unremembering', kind: 'shot', windup: 1.6, range: 18, dmg: 0.8, speed: 9, homing: 1.1, count: 3, weight: 3, parryReflect: true, status: 'forgotten' },
      { id: 'lullaby', name: 'Lullaby', kind: 'circle', at: 'target', windup: 2.0, radius: 3.2, dmg: 1.3, stagger: 25, weight: 3 },
      { id: 'requiem', name: 'Requiem', kind: 'circle', at: 'self', windup: 3.0, radius: 9.5, dmg: 1.9, stagger: 40, weight: 1, phase: 2 },
      { id: 'choir', name: 'Call the Choir', kind: 'summon', windup: 2.2, spawn: 'acolyte', count: 1, weight: 1, cd: 20 },
    ],
    drops: [['star_shard', 1], ['anchor', 1]],
  },
};

export const ENCOUNTERS2 = {
  pn_wisps: { enemies: [['wisp', -3, 2], ['wisp', 3, 2], ['acolyte', 0, 5]], banner: 'Lantern Gallery' },
  pn_fences: { enemies: [['fence', -3, 3], ['fence', 3, 3], ['wisp', 0, 6]], banner: 'The Under-Deck' },
  pn_acolytes: { enemies: [['acolyte', -3, 3], ['acolyte', 3, 3], ['acolyte', 0, 6]], banner: 'The Ward' },
  quiet_engine: { enemies: [['quiet_engine', 0, 0]], banner: 'The Quiet Engine', boss: true, music: 'boss', center: { x: 0, z: -9 }, fixed: [[0, -14]], after: 'p_engine_after' },
};

export const ITEMS2 = {
  map_scrap: { name: 'Map scrap', kind: 'key', desc: 'A page from one of Vela\'s maps of places that no longer exist. Vela wants them back.' },
  saltmarch_map: { name: 'Map of Saltmarch', kind: 'key', desc: 'A borough by the sea that isn\'t on any map but this one. The lighthouse is drawn turning the wrong way.' },
  clearing_key: { name: 'Remittance key', kind: 'key', desc: 'A brass key on a Choir ribbon. Opens the Clearing House to anyone with something to remit.' },
};

export const EVIDENCE2 = {
  ev_pricelist: { name: 'Penumbra price list', text: 'Today\'s prices, Penumbra market. CLEAN POWER (memory-derived): 4 Scrip a lumen. Collateralised starlight: price on application. "Ask about our Choir discount."' },
  ev_remit: { name: 'Bucket-lift manifest', text: 'Nightly remittance, Hospice of Last Light to the Clearing House. 212 jars. Contents: "warmth (surplus)". Breakages: 3. Next of kin not informed, as they no longer know they are kin.' },
  ev_9b: { name: 'Form 9-B (blank)', text: 'Consent to Unremembering. The signatory surrenders "such memories as cause them pain". Small print, page 4: "and such others as the Registry deems of value".' },
  ev_signatures: { name: 'Hospice signing ledger', text: 'Four hundred signatures on Form 9-B. Ninety-one of them are in the same handwriting, and it is Brother Wezen\'s. One patient has signed twice. The second time, under "reason", it says "can\'t remember".' },
  ev_purchase: { name: 'Lumen Combine purchase order', text: 'Lumen Combine, Kiln. One redacted star, ALCYONE, collateralised, for boiler fuel. Delivery: Kiln furnace floor. Authorised: Chairwoman Alnitak.' },
};

export const CONTRADICTIONS2 = {
  c_remit: { a: 'ev_remit', b: 'ev_pricelist', name: 'Warmth sold as clean power', text: 'The hospice remits "surplus warmth" every night, and the same night it is on sale in the market as memory-derived clean power. The Choir is selling what people signed away.' },
  c_forged: { a: 'ev_signatures', b: 'ev_9b', name: 'Consent that nobody gave', text: 'Form 9-B needs the signatory\'s own consent. Ninety-one signatures are in Brother Wezen\'s handwriting.' },
};

export const DUELS2 = {
  d_adhara: {
    who: 'adhara', name: 'Mother Adhara', composure: 100,
    intro: 'She believes every word she says. Show her where the Choir\'s kindness goes after the lights are out.',
    statements: [
      { id: 'a1', text: 'Nobody signs who doesn\'t want to.', crack: { c_forged: 45, ev_signatures: 25 }, reply: 'Ninety-one of these signatures are Brother Wezen\'s handwriting.', after: 'He... he helps the ones whose hands shake. They all shake.' },
      { id: 'a2', text: 'We take only what hurts.', crack: { ev_9b: 30 }, reply: 'Page four: "and such others as the Registry deems of value".', after: 'I never read page four. Nobody reads page four. I suppose that\'s why it\'s on page four.' },
      { id: 'a3', text: 'The light we gather goes to the poor.', crack: { c_remit: 50, ev_remit: 20, ev_pricelist: 15 }, reply: 'It goes to the Clearing House at night, and it\'s in the market at four Scrip a lumen by morning.', after: 'Four Scrip. That\'s what they charge for it.' },
    ],
    win: 'p_adhara_won', fight: null,
  },
};

export const RADIO2 = {
  forecast: 'Penumbra: eclipse, permanent. Visibility moderate in the lanterns, poor elsewhere. The Choir of Last Light advises that hush will fall at curfew, and that it is nothing to worry about. Listeners who have lost somebody are advised not to look in the market.',
  union: 'Strike news from Kiln: the furnace crews have downed tools over the Combine burning stars that still have people on them. Capella\'s old mate Nashira is shop steward. She says hello, and that you owe her a spanner.',
};

export const DLG2 = {
  p_arrive: [
    { s: 'n', t: 'Penumbra. A market hung on chains under a sun that has been in eclipse for as long as anyone has kept records, which here is not long. ~The last man who kept them forgot why.' },
    { s: 'fomalhaut', t: 'Penumbra. Mind the gap. ~There is a lot of gap.' },
    { s: 'fomalhaut', t: 'Bloke went over the edge in spring. He\'s still going. ~Gives us a wave now and then.' },
    { s: 'capella', t: 'Who hangs a city off chains? Who signed that off? Look at the shackles. I can see daylight through that one, and there isn\'t any daylight.' },
    { s: 'algol', t: 'The return in the briefcase has a remittance stamp. CLEARING HOUSE, PENUMBRA. Whoever bought Thuban\'s light paid for it here.' },
    { s: 'sirius', t: 'Follow the money. ~It\'ll be the only thing down here that\'s still got its memory.' },
    { if: 'flag:mira_safe', s: 'mira', t: 'There\'s a lady selling maps. I\'m going to look at the maps.' },
    { fx: [['quest', 'main2', 0], ['obj', 'Find a way into the Clearing House. Ask around the market: Vela the map-seller hears everything.']] },
  ],
  p_fom: [
    { s: 'fomalhaut', t: 'Freight leaves for Kiln when you\'re done. Or when the coal runs out. Or when I get bored. Two of those are close.' },
    { s: 'fomalhaut', t: 'Woman asked me for a ticket to anywhere she\'d be missed. I looked it up for her. I didn\'t like to say. ~I sold her a return.' },
    { if: '!flag:fom_pies', s: 'fomalhaut', t: 'Oh, and don\'t touch the pies up on the market, mate. Bloke who runs it used to have a business partner.' },
    { if: '!flag:fom_pies', s: 'algol', t: 'What is in them?' },
    { if: '!flag:fom_pies', s: 'fomalhaut', t: '~Equity.', fx: [['flag', 'fom_pies']] },
  ],
  p_mira: [
    { s: 'mira', t: 'Vela has a map of my house. With the lighthouse. She said it\'s not for sale because it isn\'t anywhere.' },
    { s: 'sirius', t: 'That\'s what makes it so hard to pop back.' },
  ],
  p_vela: [
    { if: '!flag:met_vela', s: 'vela', t: 'Maps of Nowhere. Every place in this stall has been redacted, demolished or forgotten. Very reasonable. Nobody ever complains that the directions are wrong.' },
    { if: '!flag:met_vela', s: 'algol', t: 'You sell maps of places that don\'t exist.' },
    { if: '!flag:met_vela', s: 'vela', t: 'I sell maps of places that stopped. There\'s a difference. You can\'t visit either, but one of them sends a postcard.' },
    { if: '!flag:met_vela', s: 'sirius', t: 'We need the Clearing House.' },
    { if: '!flag:met_vela', s: 'vela', t: 'Everyone needs the Clearing House. It only opens for remittances. The Choir sends theirs down the bucket lift every night, from the hospice under the Under-Deck. Their key goes with it.' },
    { if: '!flag:met_vela', s: 'vela', t: 'And if you\'re going down there, three of my pages blew off the stall in the last gale. One on the gallery, one in the bucket grease, one under the tonic stall. Bring them back and I\'ll make it worth your while. I mean that in the ordinary way.', fx: [['quest', 'vela', 0]] },
    { if: '!flag:met_vela & !flag:hosp_seen & !flag:engine_done', fx: [['obj', 'Get to the Choir hospice: the bucket lift is on the Under-Deck. Vela wants three map pages back.']] },
    { if: '!flag:met_vela', fx: [['flag', 'met_vela']], end: true },
    { if: 'flag:met_vela & item:map_scrap & !flag:vela_done', s: 'sirius', t: 'Your pages.' },
    { if: 'flag:met_vela & item:map_scrap & !flag:vela_done', s: 'vela', t: 'Let me count. I\'m not good at counting things that are there.' },
    { label: 'chk', if: 'flag:met_vela & !flag:vela_done', choices: [
      { t: 'Hand over three pages.', go: '@three', if: 'flag:got_scrap1 & flag:got_scrap2 & flag:got_scrap3' },
      { t: 'What else do you sell?', go: '@shop' },
      { t: 'Never mind.', go: '@bye' },
    ] },
    { if: 'flag:vela_done', choices: [{ t: 'What else do you sell?', go: '@shop' }, { t: 'Never mind.', go: '@bye' }] },
    { label: 'three', s: 'vela', t: 'All three. You\'re either very honest or very lost, and in Penumbra those are the same thing.' },
    { s: 'vela', t: 'Here. A map of a borough by the sea. It isn\'t anywhere. The lighthouse is drawn turning the wrong way. I\'ve never known why.' },
    { s: 'n', t: 'Mira, from the next stall, goes very quiet. Sirius scratches the back of his hand.' },
    { s: 'sirius', t: 'Saltmarch.' },
    { s: 'vela', t: 'You\'ve heard of it. Nobody\'s heard of it. Keep the map. I don\'t like it looking at me.', fx: [['take', 'map_scrap', 3], ['give', 'saltmarch_map', 1], ['give', 'anchor', 1], ['flag', 'vela_done'], ['quest', 'vela', 1], ['residue', 'saltmarch', 'Vela\'s stall now lists SALTMARCH (NOT IN SERVICE) on its board. She says she didn\'t write it.']], end: true },
    { label: 'shop', fx: [['shop', 'vela']], end: true },
    { label: 'bye', s: 'vela', t: 'Mind how you go. Mind where, too.' },
  ],
  p_tonic: [
    { s: 'tonic', t: 'Tonics. Teas. A little something for the eclipse. If the brown one tastes of your childhood, spit it out. ~It\'s somebody else\'s.' },
    { s: 'tonic', t: 'Man came in for something to help him remember his wife. I sold him something to help him stop trying. ~It\'s the same bottle.' },
    { fx: [['shop', 'tonic']] },
  ],
  p_hawker1: [{ s: 'hawker', t: 'Genuine starlight! Slightly used! Previous owner no longer needs it, previous owner has forgotten they had it!' }, { s: 'hawker', t: 'Christenings, two for one! Hardly any crying on them! I\'ve had the crying taken off, ~it\'s sold separately!' }],
  p_hawker2: [{ s: 'customer', t: 'I bought a lamp here that shows you how you felt on the best day of your life. Turns out it was a Wednesday. Didn\'t remember it at all.' }, { s: 'customer', t: 'There was a woman in it. She looked ever so fond of me. I\'ve asked around. ~Nobody can think who she was.' }],
  p_hawker3: [{ s: 'fence', t: 'Off duty. Even fences need a day off. I like to visit my mum.' }, { s: 'fence', t: 'Well. I like to visit the lady who bought her. ~She\'s got her on a lovely shelf.' }],
  p_wezen: [
    { if: '!flag:wezen_met', s: 'wezen', t: 'Friends. You look tired. The Choir of Last Light can help. One signature, and the things that hurt simply... stop.' },
    { if: '!flag:wezen_met', s: 'algol', t: 'Form 9-B. Consent to Unremembering.' },
    { if: '!flag:wezen_met', s: 'wezen', t: 'Such an ugly name for such a kind thing. Would any of you like a copy? Or a cup of something warm while you read it?' },
    { if: '!flag:wezen_met', s: 'sirius', t: 'What do people sign away?' },
    { if: '!flag:wezen_met', s: 'wezen', t: 'Oh, names. Faces. The odd funeral. A gentleman gave us his wife on Monday, and on Thursday he proposed to her in the corridor. ~She\'d signed as well. They\'re very happy.' },
    { if: '!flag:wezen_met', s: 'wezen', t: '~They can\'t think who the children are.' },
    { if: '!flag:wezen_met', choices: [
      { t: 'Sign it. The knee hurts.', go: '@sign' },
      { t: 'Take a copy to read later.', go: '@copy' },
      { t: 'No thank you.', go: '@no' },
    ] },
    { if: 'flag:wezen_met', s: 'wezen', t: 'The offer stands. It always stands. That\'s the nice thing about forgetting: you can always do more of it.', end: true },
    { label: 'sign', s: 'n', t: 'Sirius signs. The ache in his knee goes quiet, and something else goes with it, something he can\'t name because he no longer has it.' },
    { s: 'algol', t: 'I\'ve written down that you did that. I\'ll show you later, when you ask why you did it.', fx: [['flag', 'signed_9b'], ['flag', 'wezen_met'], ['evidence', 'ev_9b'], ['give', 'star_shard', 1], ['heat', -2], ['grudge', 'sirius', 'algol', 'signed', -2, 'Sirius signed Form 9-B in the market. Algol has a receipt for it and a face about it.'], ['grudge', 'sirius', 'capella', 'signed', -1, 'Capella watched Sirius sign away a memory for a quieter knee.'], ['residue', 'signed_9b', 'Sirius\'s knee doesn\'t hurt any more. He can\'t remember the name of the street he grew up on.']], end: true },
    { label: 'copy', s: 'wezen', t: 'Of course. Read it at your leisure. All the best things are signed at leisure.', fx: [['flag', 'wezen_met'], ['evidence', 'ev_9b']], end: true },
    { label: 'no', s: 'wezen', t: 'Of course. Pain is a choice too. A very popular one.', fx: [['flag', 'wezen_met']] },
    { s: 'capella', t: 'I\'ve met nicer bailiffs. ~One of them took my nan\'s teeth.' },
  ],
  p_hospice: [
    { s: 'n', t: 'The Hospice of Last Light. Warm, clean and silent. Patients sit very still with peaceful faces and nothing behind them.' },
    { s: 'n', t: 'A card by the door reads DAYS SINCE ANYONE ASKED TO GO HOME. The number is very high. ~They are proud of it.' },
    { s: 'capella', t: 'It\'s nice in here. ~I hate it.' },
    { s: 'algol', t: 'Listen. No: listen. There\'s no echo. Something is eating the sound.' },
    { fx: [['obj', 'Find out what the Choir does with what it takes. Mother Adhara runs the hospice.']] },
  ],
  p_patient1: [
    { if: 'flag:engine_done', s: 'patient', t: 'It was my daughter. What I was angry about. I\'d got as far as the anger and then I\'d signed for the rest.' },
    { if: 'flag:engine_done', s: 'patient', t: 'She was seven. Thank you. I think. Ask me in a year.', end: true },
    { s: 'patient', t: 'I used to be angry about something. I think it was important. It\'s lovely not to be.' },
    { s: 'patient', t: 'They let me keep the shoes. They\'re too small for me. I like to have them by the bed.' },
  ],
  p_patient2: [
    { if: 'flag:engine_done', s: 'patient', t: 'I\'ve got the week back. I\'ve been through it twice. I can see why I signed.', end: true },
    { s: 'patient', t: 'They took my worst day. Then they took the day before it, so the worst day wouldn\'t come back. Then the week. I signed for all of it, I\'m told.' },
    { s: 'patient', t: 'I asked what was left. She said, "Tuesday." ~It\'s quite a nice one. There\'s a bus in it.' },
  ],
  p_visitor: [
    { if: 'flag:engine_done', s: 'visitor', t: 'He knew me today. First thing he said was my name. Second thing was, "Where have you been?"' },
    { if: 'flag:engine_done', s: 'visitor', t: 'I said, here. Every Tuesday. He cried for an hour. So that\'s better. Everyone keeps telling me that\'s better.' },
    { if: 'flag:engine_done', s: 'n', t: 'She is holding his hand as though somebody might come round and collect it.', end: true },
    { s: 'visitor', t: 'I come every Tuesday. Eleven years. That\'s my husband, there. He thinks I\'m the cleaner.' },
    { s: 'sirius', t: 'Have you told him?' },
    { s: 'visitor', t: 'Every Tuesday. It upsets him, and then they come and take it away, and then he feels better.' },
    { s: 'visitor', t: 'He\'s lovely to the cleaner. Asks after her family. ~He never once asked me that.' },
    { s: 'n', t: 'She gets out a cloth and does the windowsill. ~It doesn\'t need doing.' },
  ],
  p_board: [
    { s: 'n', t: 'ACTIVITIES. Monday: sitting. Tuesday: visitors (you will not know them; be polite). Wednesday: sitting. Thursday: birthdays. If it is not your birthday you will not know that either, ~so do have some cake.' },
    { s: 'capella', t: 'I\'d like to break something, please.' },
    { s: 'algol', t: '~There is a slot on Friday.' },
  ],
  p_jars: [
    { if: 'flag:engine_done', s: 'n', t: 'The shelf is mostly empty. Seven jars are left. The labels say who to give them to, and in brackets, the dates those people stopped needing them. All seven dates have passed.', end: true },
    { s: 'n', t: 'Jars, shelved by weight. A FIRST KISS, half an ounce. A BROTHER, four pounds. A GRUDGE (OFFICE), eleven pounds and ~leaking.' },
    { s: 'n', t: 'On the bottom shelf, in the smallest jar in the room: HER NAME. No weight is given. Somebody has written "surely not" and then gone to fetch the other scales.' },
    { s: 'sirius', t: 'Whose name?' },
    { s: 'algol', t: 'It doesn\'t say. I imagine that was the difficulty.' },
  ],
  p_bin: [
    { s: 'n', t: 'A tea chest of dusty jars. END OF LINE. NO RETURNS. PLEASE DO NOT SHAKE THE RELATIVES.' },
    { label: 'pick', choices: [
      { t: 'Read: "Last talk with Dad".', go: '@dad' },
      { t: 'Read: "Wedding (one half)".', go: '@wed' },
      { t: 'Read: "First steps".', go: '@steps' },
      { t: 'Put them back.', go: '@back' },
    ] },
    { label: 'dad', s: 'n', t: '"LAST TALK WITH DAD. Four minutes. Mostly about parking. ~Neither party aware." Two Scrip, reduced from nine.', go: '@pick' },
    { label: 'wed', s: 'n', t: '"WEDDING, bride\'s half. Lightly used. Groom\'s half also in stock. In forty years nobody has asked for both."', go: '@pick' },
    { label: 'steps', s: 'n', t: '"FIRST STEPS. Mother\'s view. Child walks towards you. Good clear picture." Somebody has added in pencil: ~"ends abruptly".', go: '@pick' },
    { label: 'back', s: 'n', t: 'He puts them back the right way up. It doesn\'t make any difference. He does it anyway.' },
  ],
  p_acolyte: [
    { if: 'flag:engine_done', s: 'acolyte', t: 'I\'ve been handing the jars back. You read out the label, and somebody puts their hand up.' },
    { if: 'flag:engine_done', s: 'acolyte', t: 'One of them was mine. Six years I\'ve worked here. ~It turns out I\'d only come to visit.', end: true },
    { s: 'acolyte', t: 'Please keep your voice down. The Engine is listening for anything that hurts, and you sound like you\'re carrying a great deal.' },
  ],
  p_adhara: [
    { s: 'adhara', t: 'Visitors. You\'ve come a long way down. Sit, if you like. Everyone who sits here stops hurting eventually.' },
    { s: 'sirius', t: 'That\'s what worries me.' },
    { s: 'adhara', t: 'I have sat with ten thousand people at the end of their light, Mr Sirius. The Choir takes only what they can\'t carry. You\'re carrying a great deal. I can see it in the way you hold that case.' },
    { s: 'algol', t: 'Where does it go? What you take.' },
    { s: 'adhara', t: 'Grief, mostly. It\'s very heavy, and nobody has ever asked for it back. Well. How could they.' },
    { s: 'adhara', t: 'Into the Engine, and from the Engine to those who need warmth. It\'s very simple. Most kind things are.' },
    { choices: [
      { t: 'Challenge her (Receipt and Redaction Duel).', fx: [['duel', 'd_adhara']], end: true },
      { t: 'Ask to see the Engine.', go: '@see' },
      { t: 'Leave it for now.', end: true },
    ] },
    { label: 'see', s: 'adhara', t: 'The chapel is for the dying. You\'re not dying, Mr Sirius. Not yet, and not here.' },
  ],
  p_adhara_won: [
    { s: 'n', t: 'Mother Adhara looks at the signing ledger for a long time. Then she takes off her hood, which no one in the hospice has seen her do.' },
    { s: 'adhara', t: 'Four Scrip a lumen.' },
    { s: 'adhara', t: 'I sat with them. I held their hands while they forgot their children. And somebody sold it in the morning by weight.' },
    { s: 'adhara', t: 'A woman asked me once whose photograph she was holding. ~I told her it had come with the frame.' },
    { s: 'n', t: 'Nobody says anything. In here, that used to be the point.' },
    { s: 'capella', t: 'Somebody signed that off.' },
    { s: 'adhara', t: 'I did. Every night. I thought I was signing for kindness.' },
    { s: 'adhara', t: 'The Engine is in the chapel. The key to the Clearing House hangs on it, because every remittance goes out through it. Take it. And if it won\'t let you, ring the bells. It never could abide a bell.' },
    { fx: [['flag', 'adhara_won'], ['obj', 'Go into the chapel. If the Quiet Engine hushes you, rewind a cracked bell to the moment it rang.']] },
  ],
  p_chapel_locked: [{ s: 'acolyte', t: 'The chapel is for the dying and the very sure. Mother Adhara decides which you are.' }],
  p_engine_pre: [
    { s: 'n', t: 'The chapel. An organ the size of a tram, its pipes humming a note too low to hear. Jars of pale light line its console. The air presses on the ears like deep water.' },
    { s: 'algol', t: 'I can\'t remember how to... the tape. I know I have tape.' },
    { s: 'capella', t: 'It\'s in my head. It\'s taking the words for things.' },
    { s: 'sirius', t: 'There was somebody I was going to ask you to remember for me. It\'s all right. It\'s gone.' },
    { s: 'sirius', t: 'Bells. She said bells.' },
    { fx: [['combat', 'quiet_engine']] },
  ],
  p_engine_after: [
    { s: 'n', t: 'The Engine runs down like a gramophone. The jars on its console crack one by one, and the hospice fills with sound: weeping, laughing, a man shouting a name, a dog barking somewhere a long way off.' },
    { s: 'n', t: 'In the third bed a woman sits up and asks, quite calmly, what time her son finishes school. The acolytes look at each other. ~It has been sixty years.' },
    { s: 'n', t: 'One jar doesn\'t crack. Its label says SIRIUS, TRANSIT CLERK. Remitted three hundred years ago. Inside, a boy is laughing at something.' },
    { s: 'sirius', t: '...Pup?' },
    { s: 'algol', t: 'You remitted a memory three hundred years ago. Before the Choir existed.' },
    { s: 'sirius', t: 'Then somebody else was running the Engine.' },
    { s: 'n', t: 'The remittance key hangs on a ribbon from the Engine\'s console. It is warm, the way the briefcase is warm.' },
    { fx: [['give', 'clearing_key', 1], ['flag', 'engine_done'], ['quest', 'main2', 2], ['residue', 'engine', 'The Hospice of Last Light is noisy now. Mother Adhara has started a waiting list for people who want their memories back.'], ['obj', 'Use the remittance key on the Clearing House door, up on the Lantern Gallery.']] },
  ],
  p_adhara_after: [
    { s: 'adhara', t: 'They\'re all remembering. It\'s dreadful. It\'s the best day I\'ve had in a century.' },
    { s: 'adhara', t: 'Nine of them have asked me to put it back. I said no. I\'ve never said no to anyone in here before. ~It turns out it\'s most of the job.' },
    { s: 'adhara', t: 'If you find whoever buys it, Mr Sirius, tell them I\'m sorry. Then tell them I\'m coming.' },
  ],
  p_clearing: [
    { s: 'n', t: 'The Clearing House. Marble counters, green lamps, and the quiet of money that never has to touch anyone.' },
    { s: 'mintaka', t: 'Remittance? Deposit? Collateral? Please state your business in a tone of voice that suggests you have funds.' },
    { s: 'mintaka', t: 'We had a gentleman in last week, buying back his wife. He was four Scrip short. We aren\'t monsters. ~We let him keep the label.' },
    { s: 'algol', t: 'Look at the jars. These are the hospice\'s. And these are stars. Redacted stars, pledged as collateral and sold on as clean power.' },
    { s: 'sirius', t: 'Thuban\'s return was paid in here.' },
    { s: 'mintaka', t: 'Thuban is extinct, sir. Extinct stars cannot be paid for. They can only be accounted for, which is much more lucrative.' },
    { fx: [['obj', 'Search the Clearing House. Find out who\'s buying.']] },
  ],
  p_mintaka: [
    { s: 'mintaka', t: 'I\'m afraid I can\'t discuss our clients. I can discuss their money, at length, but not them.' },
    { s: 'algol', t: 'What does a memory fetch?' },
    { s: 'mintaka', t: 'Grief holds its value beautifully. Joy goes off. Love we mostly sell as kindling.' },
    { if: 'ev:ev_purchase', s: 'sirius', t: 'The Lumen Combine. Kiln.' },
    { if: 'ev:ev_purchase', s: 'mintaka', t: 'A valued account. They buy everything that\'s been written off. Stars, mostly. The occasional clerk.' },
    { if: 'ev:ev_purchase', s: 'sirius', t: 'What do they want with clerks?' },
    { if: 'ev:ev_purchase', s: 'mintaka', t: 'Heat, sir. You get about an hour out of one. ~The bitter ones go all night.' },
  ],
  p_collateral: [
    { if: '!ev:ev_purchase', s: 'algol', t: 'The safe is empty. Look at the counter first. Somebody bought what was in here.', end: true },
    { s: 'n', t: 'The collateral safe is empty except for a delivery docket. One star. ALCYONE. To the Kiln furnace floor. Burn by end of quarter.' },
    { s: 'capella', t: 'Kiln. The furnace city. They burn them.' },
    { s: 'capella', t: 'I had mates on those crews. They said the coal had voices. I thought it was the fumes.' },
    { s: 'capella', t: 'I used to sing to it. On nights. For a laugh.' },
    { s: 'sirius', t: 'Did it sing back?' },
    { s: 'capella', t: '~...Harmonies.' },
    { s: 'algol', t: 'End of quarter. The Consolidation is at the end of the financial year. Somebody is cleaning the books before the audit.' },
    { s: 'sirius', t: 'Freight\'s waiting. Fomalhaut will be bored by now.' },
    { fx: [['flag', 'clearing_done'], ['quest', 'main2', 3], ['obj', 'Board the night freight to Kiln at the arrival deck.']] },
  ],
  breakroom2: [
    { s: 'n', t: 'The guard\'s van again, rocking towards Kiln. The Star-Shards are on the upturned crate. There are never enough of them.' },
    { s: 'algol', t: 'The hush took things from all of us. Each shard keeps one memory through the next jump, and Kiln is a long way off.' },
    { s: 'capella', t: 'The strike song. My dad\'s. If I lose it I won\'t know why I\'m going to Kiln.' },
    { s: 'algol', t: 'The hour I lost in the hospice. I don\'t know what\'s in it. That\'s the point.' },
    { s: 'sirius', t: 'The laugh in the jar.' },
    { fx: [['call', 'audit', 'ch2']] },
  ],
};
