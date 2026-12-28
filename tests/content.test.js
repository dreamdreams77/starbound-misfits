// Checks on the written content and the save ledger. No browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { DLG, SPEAKERS } from '../game/js/data/dialogue.js';
import '../game/js/data/chapters.js';
import { AREAS, PLACES } from '../game/js/data/areas.js';
import { ENCOUNTERS, ENEMIES } from '../game/js/data/enemies.js';
import { ITEMS, EVIDENCE } from '../game/js/data/items.js';
import { CRATES } from '../game/js/data/wit.js';
import { STRETCHES } from '../game/js/dev/chapters.js';
import { S, replay } from '../game/js/core/state.js';

const none = (list, what) => assert.deepEqual(list, [], what);

test('every line has a speaker and every jump lands somewhere', () => {
  const bad = [];
  for (const [id, nodes] of Object.entries(DLG)) {
    const labels = new Set(nodes.map(n => n.label));
    for (const n of nodes) {
      if (n.s && !(n.s in SPEAKERS)) bad.push(`${id}: nobody called ${n.s}`);
      for (const go of [n.go, ...(n.choices || []).map(c => c.go)]) if (go?.startsWith('@') && !labels.has(go.slice(1))) bad.push(`${id}: no label ${go}`);
    }
  }
  none(bad);
});

test('scenes only hand out things that exist', () => {
  const bad = [], fx = Object.entries(DLG).flatMap(([id, nodes]) => nodes.flatMap(n => [...(n.fx || []), ...(n.choices || []).flatMap(c => c.fx || [])].map(f => [id, f])));
  for (const [id, [k, a, b]] of fx) {
    if (k === 'evidence' && !EVIDENCE[a] || k === 'combat' && !ENCOUNTERS[a] || k === 'give' && !ITEMS[a] || k === 'area' && !AREAS[a]?.spawns[b || 'start']) bad.push(`${id}: ${k} ${a} ${b ?? ''}`);
  }
  none(bad);
});

test('places lead to real scenes, fights, evidence and doors', () => {
  const bad = [];
  for (const [area, p] of Object.entries(PLACES)) {
    for (const x of [...p.npcs.map(n => ({ id: n.id, scene: n.dlg })), ...p.items, ...p.triggers]) {
      if (x.scene && !DLG[x.scene]) bad.push(`${area}/${x.id}: no scene ${x.scene}`);
      if (x.encounter && !ENCOUNTERS[x.encounter]) bad.push(`${area}/${x.id}: no fight ${x.encounter}`);
      if (x.evidence && !EVIDENCE[x.evidence]) bad.push(`${area}/${x.id}: no evidence ${x.evidence}`);
    }
    for (const e of p.exits) if (!AREAS[e.to]?.spawns[e.spawn || 'start']) bad.push(`${area}: exit to ${e.to}/${e.spawn}`);
    for (const t of p.triggers) if (t.action) bad.push(`${area}/${t.id}: triggers cannot run actions, so this does nothing`);
  }
  for (const [id, e] of Object.entries(ENCOUNTERS)) for (const [type] of e.enemies) if (!ENEMIES[type]) bad.push(`${id}: no enemy ${type}`);
  none(bad);
});

test('the comic pause mark (~) is only used where it is a pause and not printed', async () => {
  const bad = [], dir = new URL('../game/js/data/', import.meta.url);
  for (const file of readdirSync(dir)) {
    const seen = new Set();
    const walk = (v, at) => {
      if (typeof v === 'string') { if (v.includes('~') && !(/^DLG\d*\..*\.t$/.test(at) && !at.includes('choices') || /^PLACES\d*\..*items\.\d+\.text$/.test(at))) bad.push(`${file} ${at}`); }
      else if (v && typeof v === 'object' && !seen.has(v)) { seen.add(v); for (const k in v) walk(v[k], at + '.' + k); }
    };
    for (const [k, v] of Object.entries(await import(new URL(file, dir)))) walk(v, k);
  }
  none(bad);
});

test('chapter starts name real places, flags and evidence', () => {
  for (const s of STRETCHES) { assert.ok(AREAS[s.area], s.area); for (const e of s.evidence || []) assert.ok(EVIDENCE[e], e); }
});

test('a save is a list of changes: replaying it gives the same game, health included', () => {
  S.reset(0);
  S.setFlag('met_vela'); S.give('tea', 2); S.take('tea', 1); S.addEvidence('ev_tag'); S.heat(9); S.heat(-1); S.pay('scrip', 5);
  S.do({ t: 'party', add: 'capella' }); S.do({ t: 'xp', char: 'sirius', n: 900 }); S.era('depot', 'o:crane', 'aged'); S.d.chars.sirius.hp = 77;
  const before = structuredClone(S.d), save = JSON.parse(JSON.stringify(S.snapshotSave('test')));
  assert.deepEqual(before.heat, 4); assert.ok(before.chars.sirius.lvl > 1);
  S.reset(0); S.restore(save);
  assert.deepEqual(S.d, before);
  assert.equal(replay(save.base, save.log.slice(0, 1)).flags.met_vela, true);
  assert.deepEqual(replay(save.base, []), save.base);
});

test('every chapter has crates to whack, and no two have the same thing said about them', () => {
  const bad = [], count = {}, said = new Set();
  for (const [area, d] of Object.entries(AREAS)) { const k = CRATES[area] ? area : d.chapter || 1, n = (d.props || []).filter(p => p.t === 'crate' && !p.id).length; count[k] = (count[k] || 0) + n; }
  for (let c = 1; c <= 10; c++) if (!count[c]) bad.push(`chapter ${c} has no crates`);
  for (const [k, list] of Object.entries(CRATES)) {
    if ((count[k] || 0) > list.length) bad.push(`${k}: ${count[k]} crates but only ${list.length} things to find`);
    for (const [line, [kind, id, n]] of list) { if (said.has(line)) bad.push(`said twice: ${line}`); said.add(line); if (kind === 'give' ? !ITEMS[id] : !['scrip', 'dust'].includes(id)) bad.push(`${k}: no such thing as ${id}`); if (!(n > 0)) bad.push(`${k}: nothing in it`); }
  }
  none(bad);
});
