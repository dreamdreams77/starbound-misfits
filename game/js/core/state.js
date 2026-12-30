// Game state. Every persistent change goes through S.do(diff, cause), which applies it
// and appends it to the diff log. A save stores the base snapshot, the diff log and a
// little transient metadata (position, playtime, health). Loading replays the log on the base,
// so era changes, grudges, fading and New Game+ all come from one reliable path.
import { bus } from './util.js';
import { CHARS } from '../data/characters.js';
import { ITEMS } from '../data/items.js';

const SAVE_KEY = 'starbound-misfits-ledger-v1';
export const SAVE_VERSION = 3;

function baseState(ng = 0) {
  const chars = {};
  for (const [id, c] of Object.entries(CHARS)) {
    chars[id] = { lvl: 1, xp: 0, hp: c.base.hp, sp: 0, skills: [...(c.startSkills || [])], weapon: c.startWeapon, charm: null, gems: [...(c.startGems || [])], down: false };
  }
  return {
    v: SAVE_VERSION, ng, seed: (Date.now() % 100000) | 0,
    flags: {}, quests: {}, party: ['sirius'], reserve: [], chars,
    inv: { tea: 2, coat: 1 }, weaponsOwned: ['w_hook', 'w_clipboard', 'w_gauntlet', 'w_orrery', 'w_teeth'], gemsOwned: [],
    evidence: [], contradictions: [],
    money: { scrip: 12, dust: 0, favor: 1 },
    heat: 0, grudge: {}, fade: {}, anchors: {}, jumps: 0, banked: [],
    opened: {}, defeated: {}, residue: [], era: {}, recipes: ['r_tea'],
    lastBench: { area: 'concourse', spawn: 'bench' },
  };
}

class State {
  constructor() { this.reset(0); this.options = loadOptions(); }
  reset(ng = 0) {
    this.base = baseState(ng);
    this.d = structuredClone(this.base);
    this.log = [];
    this.sandbox ??= false; // set by the Auditor's view: nothing reaches a save slot until the page is reloaded, not even after a new game
    this.meta = { area: 'freight_prologue', epoch: 'now', spawn: 'start', pos: null, playtime: 0, active: 'sirius' };
  }
  // ---- the one way to change persistent state ----
  do(diff, cause = '') {
    applyDiff(this.d, diff);
    this.log.push({ ...diff, cause, at: Math.round(this.meta.playtime) });
    bus.emit('state', diff);
    return diff;
  }
  // convenience wrappers
  flag(k) { return this.d.flags[k]; }
  setFlag(k, v = true, cause) { if (this.d.flags[k] !== v) this.do({ t: 'flag', k, v }, cause); }
  item(id) { return this.d.inv[id] || 0; }
  give(id, n = 1, cause) { this.do({ t: 'item', id, n }, cause); bus.emit('gained', { id, n }); }
  take(id, n = 1, cause) { if (this.item(id) < n) return false; this.do({ t: 'item', id, n: -n }, cause); return true; }
  money(k) { return this.d.money[k]; }
  pay(k, n, cause) { if (this.d.money[k] < n) return false; this.do({ t: 'money', k, n: -n }, cause); return true; }
  earn(k, n, cause) { this.do({ t: 'money', k, n }, cause); }
  heat(n, cause) { this.do({ t: 'heat', n }, cause); }
  quest(id, stage, cause) { this.do({ t: 'quest', id, stage }, cause); }
  questStage(id) { return this.d.quests[id]?.stage ?? -1; }
  addEvidence(id, cause) { if (!this.d.evidence.includes(id)) { this.do({ t: 'evidence', id }, cause); bus.emit('evidence', id); } }
  grudge(a, b, id, v, text) { this.do({ t: 'grudge', pair: pairKey(a, b), id, v, text }, 'grudge'); }
  grudgeScore(a, b) { return (this.d.grudge[pairKey(a, b)] || []).reduce((s, e) => s + e.v, 0); }
  era(area, k, v, cause) { this.do({ t: 'era', area, k, v }, cause); }
  eraGet(area, k) { return this.d.era[area]?.[k]; }
  residue(id, text) { if (!this.d.residue.find(r => r.id === id)) this.do({ t: 'residue', id, text }, 'residue'); }

  // ---- saving ----
  snapshotSave(label) {
    return { v: SAVE_VERSION, label, when: Date.now(), base: this.base, log: this.log, meta: { ...structuredClone(this.meta), hp: Object.fromEntries(Object.entries(this.d.chars).map(([id, c]) => [id, c.hp])) }, summary: this.summary() };
  }
  summary() {
    const c = this.d.chars.sirius;
    const faded = Object.entries(this.d.fade).filter(([, v]) => v >= 1).map(([k]) => k);
    return { area: this.meta.area, epoch: this.meta.epoch, lvl: c.lvl, party: [...this.d.party], heat: this.d.heat, faded, playtime: this.meta.playtime, stage: this.questStage('main') };
  }
  restore(save) {
    const migrated = migrate(save);
    this.base = migrated.base;
    this.d = replay(this.base, migrated.log);
    for (const [id, hp] of Object.entries(migrated.meta.hp || {})) if (this.d.chars[id]) this.d.chars[id].hp = hp;
    this.log = migrated.log;
    this.meta = migrated.meta;
    bus.emit('loaded');
  }
  slots() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch { return {}; } }
  writeSlot(slot, label) {
    if (this.sandbox) return false;
    try {
      const all = this.slots(); all[slot] = this.snapshotSave(label);
      localStorage.setItem(SAVE_KEY, JSON.stringify(all)); return true;
    } catch (e) { console.warn('save failed', e); return false; }
  }
  readSlot(slot) { const s = this.slots()[slot]; if (!s) return false; this.restore(s); return true; }
  deleteSlot(slot) { if (this.sandbox) return; try { const all = this.slots(); delete all[slot]; localStorage.setItem(SAVE_KEY, JSON.stringify(all)); } catch {} }
  autosave() { return this.writeSlot('auto', 'Autosave'); }
  ngReceipt() { try { return JSON.parse(localStorage.getItem(SAVE_KEY + '-ng') || 'null'); } catch { return null; } }
  lastReport() { try { return JSON.parse(localStorage.getItem(SAVE_KEY + '-report') || 'null'); } catch { return null; } }
  writeReport(r) { if (this.sandbox) return; try { localStorage.setItem(SAVE_KEY + '-report', JSON.stringify(r)); } catch {} }
  writeNgReceipt(r) { if (this.sandbox) return; try { localStorage.setItem(SAVE_KEY + '-ng', JSON.stringify(r)); } catch {} }
  saveOptions() { try { localStorage.setItem(SAVE_KEY + '-opt', JSON.stringify(this.options)); } catch {} }
}

export const pairKey = (a, b) => [a, b].sort().join('|');

// The state after a list of changes, from nothing but the base and the list.
export function replay(base, log) { const d = structuredClone(base); for (const diff of log) applyDiff(d, diff); return d; }

function applyDiff(d, x) {
  switch (x.t) {
    case 'flag': d.flags[x.k] = x.v; break;
    case 'item': d.inv[x.id] = Math.max(0, (d.inv[x.id] || 0) + x.n); if (!d.inv[x.id]) delete d.inv[x.id]; break;
    case 'money': d.money[x.k] = Math.max(0, d.money[x.k] + x.n); break;
    case 'heat': d.heat = Math.max(0, Math.min(5, d.heat + x.n)); break;
    case 'quest': d.quests[x.id] = { stage: x.stage }; break;
    case 'evidence': if (!d.evidence.includes(x.id)) d.evidence.push(x.id); break;
    case 'contradiction': if (!d.contradictions.includes(x.id)) d.contradictions.push(x.id); break;
    case 'grudge': { const l = d.grudge[x.pair] || (d.grudge[x.pair] = []); const i = l.findIndex(e => e.id === x.id); if (i >= 0) l[i] = { id: x.id, v: x.v, text: x.text }; else l.push({ id: x.id, v: x.v, text: x.text }); break; }
    case 'era': (d.era[x.area] || (d.era[x.area] = {}))[x.k] = x.v; break;
    case 'fade': d.fade[x.region] = x.v; break;
    case 'anchor': d.anchors[x.region] = true; break;
    case 'jump': d.jumps += 1; break;
    case 'residue': d.residue.push({ id: x.id, text: x.text }); break;
    case 'party': d.reserve = d.reserve || [];
      if (x.add && !d.party.includes(x.add) && !d.reserve.includes(x.add)) { if (d.party.length >= 4 && !x.force) d.reserve.push(x.add); else d.party.push(x.add); }
      if (x.remove) { d.party = d.party.filter(p => p !== x.remove); d.reserve = d.reserve.filter(p => p !== x.remove); }
      if (x.bench && d.party.includes(x.bench)) { d.party = d.party.filter(p => p !== x.bench); d.reserve.push(x.bench); }
      if (x.field && d.reserve.includes(x.field)) { d.reserve = d.reserve.filter(p => p !== x.field); d.party.push(x.field); }
      break;
    case 'xp': { const c = d.chars[x.char]; c.xp += x.n; while (c.xp >= xpFor(c.lvl + 1)) { c.lvl++; c.sp++; } break; }
    case 'skill': { const c = d.chars[x.char]; if (!c.skills.includes(x.id)) { c.skills.push(x.id); c.sp -= 1; } break; }
    case 'skillLose': { const c = d.chars[x.char]; c.skills = c.skills.filter(s => s !== x.id); break; }
    case 'equip': d.chars[x.char][x.slot] = x.id; break;
    case 'gems': d.chars[x.char].gems = [...x.gems]; break;
    case 'weapon': if (!d.weaponsOwned.includes(x.id)) d.weaponsOwned.push(x.id); break;
    case 'gem': if (x.n > 0) d.gemsOwned.push(x.id); else { const i = d.gemsOwned.indexOf(x.id); if (i >= 0) d.gemsOwned.splice(i, 1); } break;
    case 'opened': d.opened[x.id] = true; break;
    case 'defeated': d.defeated[x.id] = true; break;
    case 'bank': if (x.add) d.banked.push(x.add); if (x.use) { const i = d.banked.indexOf(x.use); if (i >= 0) d.banked.splice(i, 1); } break;
    case 'recipe': if (!d.recipes.includes(x.id)) d.recipes.push(x.id); break;
    case 'bench': d.lastBench = { area: x.area, spawn: x.spawn }; break;
    default: console.warn('unknown diff', x);
  }
}

export const xpFor = lvl => Math.round(40 * Math.pow(lvl - 1, 1.55));

function migrate(save) {
  const s = structuredClone(save);
  if (!s.v || s.v < 2) { // v1 had no recipes or era maps
    s.base.recipes = s.base.recipes || ['r_tea'];
    s.base.era = s.base.era || {};
    s.v = 2;
  }
  // v3: Chapters 2 and 3 add Mirfak and chapter tracking; old saves get his sheet.
  for (const [id, c] of Object.entries(CHARS)) if (!s.base.chars[id]) s.base.chars[id] = { lvl: 1, xp: 0, hp: c.base.hp, sp: 0, skills: [...(c.startSkills || [])], weapon: c.startWeapon, charm: null, gems: [...(c.startGems || [])], down: false };
  for (const w of ['w_clipboard', 'w_gauntlet', 'w_orrery', 'w_teeth']) if (!s.base.weaponsOwned.includes(w)) s.base.weaponsOwned.push(w);
  s.base.reserve = s.base.reserve || [];
  s.v = 3;
  return s;
}

function loadOptions() {
  const def = { diff: 'standard', autoparry: false, lowfx: false, quality: 'auto', music: 0.6, sfx: 0.8, voice: true, follow: true, way: true };
  try { return { ...def, ...JSON.parse(localStorage.getItem(SAVE_KEY + '-opt') || '{}') }; } catch { return def; }
}

export const S = new State();
export const itemDef = id => ITEMS[id];
