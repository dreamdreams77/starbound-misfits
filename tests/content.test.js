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
import { SHELF, VERDICTS, shelf, conduct, lines, verdict, report } from '../game/js/data/report.js';
import { BANTER, remark, speaks } from '../game/js/data/banter.js';
import { DLG_S, ITEMS_S, PLACES_S, ODD_CRATES } from '../game/js/data/strangers.js';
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
      if (typeof v === 'string') { if (v.includes('~') && !(/^DLG\w*\..*\.t$/.test(at) && !at.includes('choices') || /^BANTER\..*\.say\.\d+\.1$/.test(at) || /^PLACES\d*\..*items\.\d+\.text$/.test(at))) bad.push(`${file} ${at}`); }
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

// Read a scene the way the game does, taking every road through it, and see what comes out.
test('every stranger can be met, helped, charged and refused, and what they lost can be found', () => {
  const bad = [], got = new Set(), said = new Set();
  const read = (id, flags, inv, picks) => {
    const test1 = t => { t = t.trim(); if (t[0] === '!') return !test1(t.slice(1)); const [k, v] = t.split(':'); return k === 'flag' ? !!flags[v] : k === 'item' ? inv[v] > 0 : false; };
    const cond = s => !s || s.split('&').every(p => p.split('|').some(test1)), nodes = DLG[id], out = []; let i = 0, n = 0;
    const fx = l => { for (const [k, a, b = 1] of l || []) { if (k === 'flag') flags[a] = true; if (k === 'give') { inv[a] = (inv[a] || 0) + b; got.add(a); } if (k === 'take') { if (!(inv[a] > 0)) bad.push(`${id} takes ${a} from somebody without one`); inv[a] -= b; } } };
    while (i < nodes.length) { if (++n > 200) { bad.push(`${id} goes round for ever`); break; } const x = nodes[i]; if (!cond(x.if)) { i++; continue; } if (x.t) { out.push(x.t); said.add(x); } fx(x.fx); if (x.choices) { const c = x.choices[picks.shift() ?? 0]; fx(c.fx); if (c.go) { i = nodes.findIndex(y => y.label === c.go.slice(1)); continue; } } if (x.end) break; if (x.go) { i = nodes.findIndex(y => y.label === x.go.slice(1)); continue; } i++; }
    if (!out.length) bad.push(`${id} says nothing`); return out;
  };
  for (const id of Object.keys(DLG_S)) for (const p of [0, 1, 2]) { const f = {}, inv = {}; for (let k = 0; k < 3; k++) if (DLG[id].every(n => !n.choices || n.choices[p])) read(id, f, inv, [p, p]); }
  const things = Object.keys(ITEMS_S).map(k => k.slice(4)), owners = Object.entries(DLG_S).filter(([, n]) => n.some(x => x.label === 'fee'));
  assert.equal(owners.length, things.length);
  for (const [id, nodes] of owners) {
    const item = nodes.find(n => n.label === 'give').fx[0][1], k = item.slice(4);
    for (const [p, flag] of [[0, 'ret_' + k], [1, 'fee_' + k], [2, null]]) for (const early of [true, false]) { const f = {}, inv = early ? { [item]: 1 } : {}; if (!early) { read(id, f, inv, []); read(id, f, inv, []); inv[item] = 1; } read(id, f, inv, [p]); if (flag ? !f[flag] || inv[item] : inv[item] !== 1) bad.push(`${id}: choice ${p} goes wrong`); read(id, f, inv, [2]); }
  }
  for (const [id] of Object.values(ODD_CRATES)) got.add(id); for (const p of Object.values(PLACES_S)) for (const it of p.items || []) got.add(it.give);
  for (const k of Object.keys(ITEMS_S)) if (!got.has(k)) bad.push(`${k} is nowhere to be found`);
  const half = ['boot', 'medal', 'queue', 'tuesday', 'map', 'teeth', 'clock'], all = Object.fromEntries(half.flatMap(k => [['ret_' + k, true], ['done_' + k, true]])); assert.ok(read('st_nihal_w', all, {}, []).some(t => t.startsWith('All seven')));
  assert.ok(!read('st_nihal_c', { ...all }, {}, []).some(t => t.startsWith('All of them'))); for (const k of things) all['ret_' + k] = all['done_' + k] = true; assert.ok(read('st_nihal_c', all, {}, []).some(t => t.startsWith('All of them')));
  assert.ok(!read('st_nihal_w', { ret_boot: true, done_boot: true }, {}, []).some(t => t.startsWith('All seven')));
  none(bad);
});

test('the shelf has a place for every odd item, and the Conduct Report always has something to say', () => {
  assert.deepEqual(Object.keys(SHELF).map(k => 'odd_' + k).sort(), Object.keys(ITEMS_S).sort());
  const fake = (flags = {}, inv = {}, meta = {}) => ({ flag: k => flags[k], item: k => inv[k] || 0, d: { flags, heat: 0 }, meta });
  const empty = fake(); assert.ok(shelf(empty).every(x => x.state === 'gap')); assert.equal(report(empty).title, 'Not present');
  const s = fake({ ret_boot: true, fee_map: true, lied_teeth: true, st_thabit: true, cr_met: true, crates_whacked: 5 }, { odd_teeth: 1 }, { teas: 3, lost: { rigel: 2, gienah: 1 }, playtime: 7500 }), c = conduct(s);
  assert.deepEqual([c.returned, c.charged, c.kept, c.lies, c.people, c.teas, c.losses, c.crates], [1, 1, 1, 1, 2, 3, 3, 5]);
  assert.equal(report(s, 'settle').time, '2 h 5 min'); assert.ok(report(s, 'settle').final && !report(s).final);
  for (const x of [...shelf(s), ...shelf(empty)]) assert.ok(x.name && x.tag && x.text, x.k);
  // every verdict can be reached, and no number falls through a gap
  const base = { crates: 1, returned: 1, charged: 0, kept: 0, total: 14, lies: 0, people: 1, everybody: 26, teas: 0, losses: 0, heat: 0 }, got = new Set();
  for (const extra of [{}, { returned: 14 }, { charged: 6 }, { lies: 5 }, { crates: 50 }, { teas: 60 }, { losses: 9 }, { crates: 0, returned: 0, people: 0 }, { returned: 8 }, { charged: 2 }, { crates: 15 }]) got.add(verdict({ ...base, ...extra }).id);
  assert.equal(got.size, VERDICTS.length);
  for (let n = 0; n <= 120; n++) for (const [what, v, says] of lines({ ...base, crates: n, returned: Math.min(n, 14), charged: Math.min(n, 14), lies: Math.min(n, 14), people: Math.min(n, 26), teas: n, losses: n, heat: n })) assert.ok(what && String(v) && says, what);
});

test('whoever is with you has something to say about every stranger, once, and takes turns', () => {
  const bad = [], since = { capella: 1, algol: 1, mirfak: 3, eta: 5, antares: 6, gomeisa: 6 }, chapter = {};
  for (const [area, p] of Object.entries(PLACES_S)) for (const n of p.npcs || []) chapter[n.dlg] = AREAS[area].chapter || 1;
  assert.deepEqual(Object.keys(BANTER).sort(), Object.keys(chapter).sort());
  const things = Object.keys(ITEMS_S).map(k => k.slice(4)), texts = new Set();
  for (const [id, list] of Object.entries(BANTER)) {
    list.forEach((r, i) => {
      const who = speaks(r); if (!who.length) bad.push(`${id} ${i}: nobody says it`);
      for (const w of who) if (chapter[id] < since[w]) bad.push(`${id} ${i}: ${w} hasn't turned up yet`);
      for (const [s, t] of r.say) { if (s !== 'n' && !SPEAKERS[s]) bad.push(`${id} ${i}: who is ${s}?`); if (!t || (t.match(/~/g) || []).length > 1 || /~\s|[\u2013\u2014]/.test(t)) bad.push(`${id} ${i}: ${t}`); if (t.length > 40 && texts.has(t)) bad.push(`twice: ${t}`); texts.add(t); }
      for (const f of (r.if || '').match(/flag:(\w+)/g) || []) if (!JSON.stringify(DLG_S).includes(`"${f.slice(5)}"`)) bad.push(`${id} ${i}: nothing sets ${f}`);
    });
    // everything gets said in the end, in each way it can go, and nothing twice
    const k = things.find(t => list.some(r => (r.if || '').includes('flag:ret_' + t))), heard = new Set(), party = ['sirius', ...Object.keys(since)];
    for (const how of k ? [['lied'], ['ret', 'done'], ['fee', 'done'], []] : [Object.keys(DLG_S)]) for (const extra of [{}, ...[...JSON.stringify(list).matchAll(/flag:(st_\w+)/g)].map(m => ({ [m[1]]: true }))]) {
      const flags = { ...Object.fromEntries(k ? how.map(h => [`${h}_${k}`, true]) : []), ...extra }, said = new Set(), last = {}; let turn = 0, x, first;
      const cond = str => str.split('&').every(p => p.split('|').some(t => { t = t.trim(); const no = t[0] === '!'; return !!flags[t.slice(no ? 6 : 5)] !== no; }));
      while ((x = remark(id, { party, cond, said: k => said.has(k), last }))) { assert.ok(!said.has(x.key)); first ||= x; said.add(x.key); heard.add(x.key); for (const w of x.who) last[w] = ++turn; }
      if (how.includes('done') || how[0] === 'lied') assert.ok(first?.r.hot, `${id}: nobody minds what you did (${how})`);
      assert.ok(remark(id, { party: ['sirius', 'capella', 'algol'], cond, said: () => false }), `${id}: Capella and Algol say nothing (${how} ${Object.keys(extra)})`);
      assert.equal(remark(id, { party: ['sirius'], cond, said: () => false }), null);
    }
    if (heard.size !== list.length) bad.push(`${id}: ${list.length - heard.size} never said`);
  }
  none(bad);
});

test('people at Deneb, Penumbra and Kiln have news when you come back, say it once, and then carry on as usual', async () => {
  const { DLG_R } = await import('../game/js/data/returns.js'), base = ['met_canopus', 'mira_safe', 'hamal_fixed', 'met_vela', 'vela_done', 'met_nashira', 'alcyone_done'];
  const ways = [['act2'], ['act2', 'r_chosen', 'saltmarch_restored'], ['act2', 'r_chosen', 'saltmarch_sealed'], ['act2', 'r_chosen', 'saltmarch_restored', 'act3'], ['act2', 'r_chosen', 'saltmarch_sealed', 'act3']], bad = [], spoke = {};
  for (const flags of [[], ...ways]) for (const crew of [['capella', 'algol', 'mirfak'], ['algol']]) for (const [id, back] of Object.entries(DLG_R)) {
    const has = new Set([...base, ...flags]), ok = c => !c || c.split('&').every(t => { t = t.trim(); const not = t[0] === '!', [k, v] = t.replace(/^!/, '').split(':'); return (k === 'flag' ? has.has(v) : crew.includes(v)) !== not; });
    const talk = () => { const out = []; for (const n of back) { if (!ok(n.if)) continue; if (n.t) out.push(n.t); for (const f of n.fx || []) has.add(f[1]); if (n.end) return out; } return out.length ? bad.push(`${id} runs on into the usual lines`) : out; };
    const first = talk(), again = talk(); if (first.length) (spoke[flags.join()] ||= new Set()).add(id); if (!flags.length && first.length) bad.push(`${id} has news before there is any`); if (again.length) bad.push(`${id} says it twice (${flags})`);
  }
  assert.deepEqual(bad, []); for (const w of ways) assert.ok(spoke[w.join()]?.size >= 10, `${w}: only ${spoke[w.join()]?.size} people have anything to say`);
});
