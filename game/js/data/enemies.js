// Enemy definitions and their telegraphed actions. Pure data read by combat.js.
// kind: cone (arc in front), circle (around self or target), line (charge), shot (projectile), summon, self
// windup in seconds = how long the card sits on the Timeline Ribbon before it lands.

export const ENEMIES = {
  enforcer: {
    name: 'Audit Enforcer', model: 'enforcer', hp: 70, atk: 11, def: 3, speed: 3.0, radius: 0.45, xp: 14, scrip: 3,
    weak: ['kinetic'], resist: ['frost'], keep: 4.5,
    actions: [
      { id: 'notice', name: 'Eviction Notice', kind: 'shot', windup: 1.7, range: 11, dmg: 1.0, speed: 9, homing: 1.4, weight: 3, parryReflect: true },
      { id: 'baton', name: 'Baton', kind: 'cone', windup: 1.0, range: 1.9, angle: 1.4, dmg: 0.9, stagger: 10, weight: 2, melee: true },
    ],
    drops: [['paper', .5], ['tea', .12]],
  },
  procyon: {
    name: 'Auditor Procyon', model: 'procyon', hp: 260, atk: 14, def: 5, speed: 2.8, radius: 0.5, xp: 60, scrip: 15, elite: true,
    weak: ['kinetic'], resist: ['frost'], keep: 5,
    rule: { name: 'Warrant Shield', desc: 'Takes half damage while his warrant stands.', counter: 'ev_warrant', dr: .5 },
    actions: [
      { id: 'burst', name: 'Eviction Burst', kind: 'circle', at: 'target', windup: 2.4, radius: 2.8, dmg: 1.5, stagger: 25, weight: 2 },
      { id: 'notice', name: 'Eviction Notice', kind: 'shot', windup: 1.5, range: 12, dmg: 1.0, speed: 10, homing: 1.6, weight: 2, parryReflect: true },
      { id: 'cane', name: 'Silver Cane', kind: 'cone', windup: 1.1, range: 2.2, angle: 1.6, dmg: 1.1, weight: 1, melee: true },
    ],
    drops: [['g_rigel', 1]],
  },
  unclaimed: {
    name: 'Unclaimed', model: 'unclaimed', hp: 46, atk: 10, def: 6, speed: 3.6, radius: 0.45, xp: 10, scrip: 2, tune: { hp: 1.8, dmg: 1.5 },
    weak: ['ember'], resist: ['kinetic'], disguise: 4.5,
    actions: [
      { id: 'lunge', name: 'Lunge', kind: 'line', windup: 0.9, range: 4.2, width: 1.0, dmg: 1.0, stagger: 15, weight: 3, melee: true },
      { id: 'snap', name: 'Snap', kind: 'cone', windup: 0.7, range: 1.4, angle: 1.2, dmg: 0.8, weight: 2, melee: true },
    ],
    drops: [['brass', .25], ['lost_any', .2]],
  },
  moth: {
    name: 'Ledger Moth', model: 'moth', hp: 30, atk: 8, def: 1, speed: 3.4, radius: 0.4, xp: 8, scrip: 1, flying: true, tune: { hp: 2.6, dmg: 1.5 },
    weak: ['ember'], resist: ['gravity'], keep: 6,
    actions: [
      { id: 'ink', name: 'Ink Spit', kind: 'shot', windup: 1.3, range: 9, dmg: 0.8, speed: 8, homing: 0.6, status: 'forgotten', weight: 3, parryReflect: true },
    ],
    drops: [['silk', .6], ['paper', .3]],
  },
  automaton: {
    name: 'Clerical Automaton', model: 'automaton', hp: 150, atk: 15, def: 9, speed: 1.7, radius: 0.8, xp: 30, scrip: 6,
    weak: ['shock'], resist: ['ember'], frontShield: .75,
    actions: [
      { id: 'stamp', name: 'Overhead Stamp', kind: 'circle', at: 'self', windup: 2.2, radius: 3.4, dmg: 1.4, stagger: 30, weight: 3 },
      { id: 'file', name: 'Filing Swipe', kind: 'cone', windup: 1.2, range: 2.4, angle: 1.8, dmg: 1.0, weight: 2, melee: true },
    ],
    drops: [['brass', 1], ['brass', .5]],
  },
  gienah: {
    name: 'Repossessor Gienah', model: 'gienah', hp: 1100, atk: 17, def: 7, speed: 3.0, radius: 0.8, xp: 160, scrip: 40, boss: true, tune: { hp: 0.85, dmg: 0.85 },
    weak: ['kinetic', 'shock'], resist: ['frost'],
    rule: { name: 'Collateral', desc: 'Every rewind, gem swap or item adds a line to his Invoice. At five lines: Final Demand. Takes 40% less damage while the Invoice stands.', counter: 'c_predated', alt: 'ev_fare', dr: .4 },
    actions: [
      { id: 'swipe', name: 'Itemised Swipe', kind: 'cone', windup: 1.2, range: 2.8, angle: 2.0, dmg: 1.1, stagger: 10, weight: 3, melee: true },
      { id: 'dash', name: 'Quill Dash', kind: 'line', windup: 1.6, range: 10, width: 1.4, dmg: 1.4, stagger: 20, weight: 2 },
      { id: 'summon', name: 'Unclaimed Goods', kind: 'summon', windup: 2.0, spawn: 'unclaimed', count: 2, weight: 1, cd: 14 },
      { id: 'demand', name: 'Final Demand', kind: 'circle', at: 'self', windup: 3.2, radius: 7.5, dmg: 2.6, stagger: 60, weight: 0, special: true },
    ],
    drops: [['star_shard', 1], ['anchor', 1]],
  },
  reconciler: {
    name: 'Officer Zuben in the Reconciler', model: 'reconciler', hp: 1500, atk: 18, def: 8, speed: 1.4, radius: 2.4, xp: 400, scrip: 90, boss: true, tune: { hp: 0.82, dmg: 0.9 }, big: true,
    weak: ['shock', 'kinetic'], resist: ['ember'],
    rule: { name: 'Balanced Books', desc: 'If you deal far more damage than you take, Zuben reconciles and gains armour. Drop something heavy on the other scale-pan to undo it.' },
    actions: [
      { id: 'piston', name: 'Piston Stamp', kind: 'circle', at: 'target', windup: 1.9, radius: 2.6, dmg: 1.2, stagger: 25, weight: 3 },
      { id: 'vent', name: 'Steam Vent', kind: 'cone', windup: 2.1, range: 8, angle: 1.0, dmg: 1.0, status: 'burn', weight: 2 },
      { id: 'ledger', name: 'Ledger Shot', kind: 'shot', windup: 1.4, range: 16, dmg: 0.9, speed: 11, homing: 1.0, count: 3, weight: 2, parryReflect: true },
      { id: 'quake', name: 'Turntable Quake', kind: 'circle', at: 'self', windup: 2.8, radius: 6.5, dmg: 1.6, stagger: 40, weight: 1, phase: 2 },
      { id: 'audit', name: 'Balance the Books', kind: 'self', windup: 3.0, weight: 0, special: true },
    ],
    drops: [['star_shard', 1]],
  },
};

// Encounter groups referenced by areas.
export const ENCOUNTERS = {
  pro_train: { enemies: [['enforcer', 3, 0], ['enforcer', -3, 2]], banner: 'Night freight, eleven hours later', tutorial: true },
  depot_yard: { enemies: [['enforcer', -4, 3], ['enforcer', 4, 3], ['enforcer', 0, 6], ['procyon', 0, 9]], banner: 'Freight Yard', scale: { hp: 0.7, dmg: 0.65 } },
  under_hall: { enemies: [['unclaimed', -3, 0], ['unclaimed', 3, 1], ['unclaimed', 0, 4]], banner: 'Lost Luggage Hall' },
  under_moths: { enemies: [['moth', -3, 2], ['moth', 3, 2], ['moth', 0, 5]], banner: 'Moth Archive' },
  under_auto: { enemies: [['automaton', 0, 4], ['unclaimed', -4, 1]], banner: 'Old Ticket Office' },
  gienah: { enemies: [['gienah', 0, 5]], banner: 'Repossessor Gienah', boss: true, music: 'boss' },
  reconciler: { enemies: [['reconciler', 0, 6]], banner: 'Officer Zuben, Reconciliation', boss: true, music: 'boss' },
  depot_heat: { enemies: [['enforcer', -3, 3], ['enforcer', 3, 3], ['enforcer', 0, 6]], banner: 'Patrol', scale: { hp: 1.3, dmg: 1.3 } },
};
