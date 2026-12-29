// Fixed-step fight simulator with scripted players, for playtesting boss balance.
// Loaded only by the test harness and the Auditor's view (js/dev/auditor.js), never by ordinary play.
import { S, xpFor } from '../core/state.js';
import { CHARS } from '../data/characters.js';
import { I } from '../core/input.js';
import { C, T, statsFor, TALLY } from '../game/combat.js';

const G = window.__G;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
let rng = 1;
const R = () => { rng = (rng * 16807) % 2147483647; return (rng - 1) / 2147483646; };

export function prep({ party, level, items, levels = {}, xp }) {
  for (const id of [...S.d.party]) if (!party.includes(id)) S.do({ t: 'party', bench: id }, 'sim');
  for (const id of party) if ((S.d.reserve || []).includes(id)) S.do({ t: 'party', field: id }, 'sim');
  for (const id of party) {
    if (!S.d.party.includes(id)) S.do({ t: 'party', add: id, force: true }, 'sim');
    const c = S.d.chars[id], lv = levels[id] ?? (level - (id === 'mirfak' ? 1 : 0));
    if (xp !== undefined && levels[id] === undefined && id !== 'mirfak') { if (c.xp < xp) S.do({ t: 'xp', char: id, n: xp - c.xp }, 'sim'); }
    else if (c.lvl < lv) S.do({ t: 'xp', char: id, n: xpFor(lv) - c.xp }, 'sim');
    // spend star points the way a player who reads tooltips would: unlock along links, cheapest first
    const tree = CHARS[id].tree;
    let guard = 0;
    while (S.d.chars[id].sp > 0 && guard++ < 30) {
      const have = S.d.chars[id].skills;
      const pick = tree.find(n => !have.includes(n.id) && (n.links.length === 0 || n.links.some(l => have.includes(l))));
      if (!pick) break; S.do({ t: 'skill', char: id, id: pick.id }, 'sim');
    }
  }
  for (const [k, n] of Object.entries(items || {})) { const d = n - S.item(k); if (d > 0) S.give(k, d, 'sim'); else if (d < 0) S.take(k, -d, 'sim'); }
  for (const id of S.d.party) S.d.chars[id].hp = statsFor(id).maxHp;
}

// ---------------- the players ----------------
export function makeBot(profile) {
  const skilled = profile === 'skilled', novice = profile === 'novice'; // a novice rarely blocks, and reaches for the tea early
  const memo = new Map(); // per attack instance: decided reaction
  let atkWait = 0, itemCd = 0, mechWait = 0, wanderT = 0, wander = null, lastArt = 0;
  return function think(dt) {
    const L = G.leader; if (!L || L.dead || !L.stats) { G.simMove = { x: 0, z: 0, m: 0 }; return; }
    atkWait -= dt; itemCd -= dt; mechWait -= dt; wanderT -= dt;
    const en = T.alive(C.enemies); if (!en.length) return;
    const boss = en.find(e => e.def.boss) || en[0];
    const near = en.slice().sort((a, b) => dist(a.pos.x, a.pos.z, L.pos.x, L.pos.z) - dist(b.pos.x, b.pos.z, L.pos.x, L.pos.z))[0];
    let goal = null, press = [];
    const st = L.stats, reach = st.reach || 2;

    // ---- defence ----
    let danger = null;
    for (const e of en) {
      const n = e.next; if (!n) continue;
      if (n.rev) { if (n.rev.some(([p]) => p === L)) { if (!memo.has(n)) memo.set(n, skilled ? { notice: R() < 0.85, early: 0.03 + R() * 0.2 } : { notice: R() < (novice ? 0.1 : 0.35), early: R() * 0.5 }); const m = memo.get(n); if (m.notice && n.left < m.early + 0.1) press.push('guard'); } continue; }
      const hits = T.inShape(n.def, e, n, L.pos.x, L.pos.z) || n.target === L && n.def.kind !== 'circle' && n.def.kind !== 'line' && n.def.kind !== 'cone';
      if (!hits) continue;
      if (!memo.has(n)) memo.set(n, skilled ? { notice: R() < 0.9, early: 0.02 + R() * 0.24 } : { notice: R() < (novice ? 0.15 : 0.45), early: R() * 0.5 });
      const m = memo.get(n); if (!m.notice) continue;
      if (!danger || n.left < danger.n.left) danger = { e, n, m };
    }
    if (danger) {
      const { e, n, m } = danger; const unparryable = n.def.kind === 'circle';
      if (unparryable) {
        // walk out early, dodge late
        const cx = n.def.at === 'target' && n.locked ? n.locked.x : e.pos.x, cz = n.def.at === 'target' && n.locked ? n.locked.z : e.pos.z;
        const away = { x: L.pos.x - cx, z: L.pos.z - cz }; const d = Math.hypot(away.x, away.z) || 1;
        goal = { x: L.pos.x + away.x / d * 6, z: L.pos.z + away.z / d * 6, run: true };
        if (n.left < (skilled ? 0.2 : 0.12) && L.ap >= 1 && !(L.cdDodge > 0)) I.edge.add('dodge'), G.simDodge = { x: away.x / d, z: away.z / d };
      } else if (n.left < m.early + 0.12) { press.push('guard'); }
    }
    for (const pr of C.projectiles) {
      if (!pr.hostile || pr.target !== L) continue;
      const d = dist(pr.mesh.position.x, pr.mesh.position.z, L.pos.x, L.pos.z), sp = Math.hypot(pr.vx, pr.vz) || 1;
      if (!memo.has(pr)) memo.set(pr, skilled ? { notice: R() < 0.85, t: 0.12 + R() * 0.06 } : { notice: R() < (novice ? 0.1 : 0.3), t: R() * 0.5 });
      const m = memo.get(pr); if (m.notice && d / sp < m.t) press.push('guard');
    }

    // ---- items ----
    const low = T.alive(C.party).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    const downed = C.party.some(p => p.dead);
    const gienahUp = en.some(e => e.type === 'gienah' && e.ruleActive);
    const itemAt = skilled ? (gienahUp ? 0.25 : 0.38) : novice ? 0.6 : 0.25;
    if (itemCd <= 0 && L.ap >= 1 && ((low && low.hp / low.maxHp < itemAt && S.item('tea')) || (downed && S.item('salts')))) { press.push('item'); itemCd = skilled ? 3 : novice ? 2 : 5; }

    // ---- boss mechanics ----
    if (!danger || danger.n.left > 0.8) {
      if (boss.type === 'rigel') {
        if (boss.breach > 0 && (skilled || R() < 0.08)) press.push('contradict');
        if (boss.ruleActive && skilled) {
          // stand beyond a track so his Inspection charge ends on it
          const side = L.pos.z >= 0 ? 1 : -1;
          if (boss.next?.def.kind === 'line' || boss.ruleActive && C.t % 14 < 7) goal = { x: boss.pos.x - 2, z: side * 10.5 };
        }
      }
      if (boss.type === 'quiet_engine' && !(boss.hushOff > 0) && C.t > 2) {
        const bells = [...C.world.objects.values()].filter(o => o.type === 'bell' && o.ring <= -4);
        const want = skilled || C.t % 24 > 12;
        if (want && bells.length && L.ap >= 2) {
          const b = bells.sort((a, c) => dist(a.x, a.z, L.pos.x, L.pos.z) - dist(c.x, c.z, L.pos.x, L.pos.z))[0];
          goal = { x: b.x, z: b.z + 1.2, run: true };
          if (dist(b.x, b.z, L.pos.x, L.pos.z) < 2.5 && T.chronoTarget(L) === b) press.push('rewind');
        }
      }
      if (boss.type === 'reconciler') {
        const crane = C.world.objects.get('crane');
        if (crane) {
          const armoured = (boss.armor || 0) > 0;
          const nearCrane = dist(boss.pos.x, boss.pos.z, crane.x, crane.z) < 2.8 + boss.radius - 0.4;
          if (crane.state === 'aged' && C.charges > 0 && skilled && !armoured && L.ap >= 2) { goal = { x: crane.x + 2, z: crane.z }; if (T.chronoTarget(L) === crane) press.push('rewind'); }
          else if (crane.state !== 'aged' && C.charges > 0 && L.ap >= 2 && (skilled ? armoured || boss.hp / boss.maxHp < 0.75 : armoured && R() < 0.03)) {
            if (nearCrane) { if (dist(crane.x, crane.z, L.pos.x, L.pos.z) < 9) press.push('age'); else goal = { x: crane.x + 4, z: crane.z }; }
            else if (skilled) goal = { x: crane.x + (crane.x - boss.pos.x) * 0.6, z: crane.z + (crane.z - boss.pos.z) * 0.6 }; // lure him under it
          }
        }
      }
      if (boss.type === 'gienah' && boss.ruleActive && (skilled || R() < 0.01)) press.push('contradict');
      if (boss.type === 'polaris' && boss.ruleActive && L.ap >= 2) {
        const d = dist(boss.pos.x, boss.pos.z, L.pos.x, L.pos.z);
        if (skilled || R() < 0.004) { if (d < 7.5) press.push(L.id === 'antares' ? 'art1' : 'art1'); else goal = { x: boss.pos.x, z: boss.pos.z }; }
      }
      if (boss.type === 'keeper') {
        const b = [...C.world.objects.values()].find(o => o.type === 'beacon');
        if (b && b.state === 'now' && C.charges > 0 && L.ap >= 2 && (skilled ? boss.hp / boss.maxHp > 0.15 : R() < 0.004)) { if (dist(b.x, b.z, L.pos.x, L.pos.z) < 9 && T.chronoTarget(L) === b) press.push('age'); else goal = { x: b.x - 6, z: b.z + 3 }; }
      }
    }
    if (boss.type === 'achernar' && boss.ruleActive && C.charges > 0 && L.ap >= 2 && (skilled || C.t % 30 > 18)) {
      const hgs = [...C.world.objects.values()].filter(o => o.type === 'hourglass' && o.state === 'now').sort((a, b) => dist(a.x, a.z, L.pos.x, L.pos.z) - dist(b.x, b.z, L.pos.x, L.pos.z));
      if (hgs.length && (!danger || danger.n.left > 0.8)) { const hg = hgs[0]; if (dist(hg.x, hg.z, L.pos.x, L.pos.z) < 6 && T.chronoTarget(L) === hg) press.push('age'); else goal = { x: hg.x + 1.5, z: hg.z + 1.5, run: true }; }
    }
    if (boss.ruleActive && boss.def.rule?.counter && boss.type !== 'rigel' && boss.type !== 'gienah' && (skilled || R() < 0.01)) press.push('contradict');
    if (boss.type === 'maia') { const mm = T.memory(); if (mm && (skilled || C.t % 20 > 12)) goal = { x: mm.x, z: mm.z, run: true }; }
    // stay off live tracks
    if (C.world.hazards && T.onHazard(L) && (skilled || R() < 0.5)) { goal = { x: L.pos.x, z: L.pos.z + (L.pos.z > 0 ? (L.pos.z < 6 ? -3 : 3) : (L.pos.z > -6 ? 3 : -3)) }; }

    // ---- offence ----
    const tgt = boss.type === 'gienah' && en.some(e => e.type === 'unclaimed') && !skilled ? near : (en.some(e => !e.def.boss) && skilled && boss.type !== 'rigel' ? near : boss);
    C.pickTarget = tgt;
    const dT = dist(tgt.pos.x, tgt.pos.z, L.pos.x, L.pos.z) - tgt.radius;
    if (!goal) {
      if (!skilled && wanderT <= 0) { wanderT = 2 + R() * 3; wander = R() < 0.15 ? { x: L.pos.x + (R() - .5) * 8, z: L.pos.z + (R() - .5) * 8 } : null; }
      if (wander && !skilled) goal = wander;
      else if (dT > reach - 0.2) goal = { x: tgt.pos.x, z: tgt.pos.z };
    }
    if (dT <= reach + 0.4 && !(danger && danger.n.left < 0.5)) {
      const hushed = T.inHush(L);
      if (skilled && L.ap >= 5 && !hushed && C.t - lastArt > 2) { press.push(R() < 0.5 ? 'art1' : 'art2'); lastArt = C.t; }
      else if (L.ap >= 3 && !hushed && (tgt.staggered > 0 || (!skilled && R() < 0.01))) press.push('burst');
      else if (C.combo && C.combo.owner === L) { const t = C.t - C.combo.t0; if (skilled ? Math.abs(t - 0.48) < 0.03 : atkWait <= 0 && L.ap >= 1) { press.push('attack'); atkWait = 0.25 + R() * 0.5; } }
      else if (L.ap >= 1 && atkWait <= 0) { press.push('attack'); atkWait = skilled ? 0.1 : 0.3 + R() * 0.6; }
    }
    for (const p of press) I.edge.add(p);
    if (press.includes('guard')) I.down.add('guard'); else I.down.delete('guard');
    if (goal) { const dx = goal.x - L.pos.x, dz = goal.z - L.pos.z, d = Math.hypot(dx, dz); G.simMove = d > 0.4 ? { x: dx / d, z: dz / d, m: 1 } : { x: 0, z: 0, m: 0 }; }
    else G.simMove = { x: 0, z: 0, m: 0 };
  };
}

export async function fight(encId, profile, { seed = 7, maxT = 600, area, spawn } = {}) {
  rng = seed;
  const think = makeBot(profile);
  G.simulating = true;
  const startItems = { tea: S.item('tea'), salts: S.item('salts') };
  C.result = null; for (const k in TALLY) delete TALLY[k]; G.dbg.startEncounter(encId);
  let acts = 0, lastN = null, stagT = 0, dmgTaken = 0, prevHp = null;
  const dt = 1 / 30; let t = 0, minHp = 1, kos = 0, wasDead = new Set(), log = [];
  const boss = () => C.enemies.find(e => e.def.boss);
  const pct = () => T.alive(C.party).reduce((s, p) => s + p.hp, 0) / C.party.reduce((s, p) => s + p.maxHp, 0);
  let nextLog = 0;
  while (t < maxT && C.active && !C.result) {
    for (let k = 0; k < 60 && C.active && !C.result; k++) {
      think(dt); G.dbg.simTick(dt); t += dt;
      { const b = boss(); if (b) { if (b.next && b.next !== lastN) { acts++; lastN = b.next; } if (b.staggered > 0) stagT += dt; } const hpNow = C.party.reduce((s, p) => s + Math.max(0, p.hp), 0); if (prevHp !== null && hpNow < prevHp) dmgTaken += prevHp - hpNow; prevHp = hpNow; }
      { const b = boss(); if (b?.type === 'rigel') { if (b.breach > 4.9 && !b._bl) { b._bl = 1; log.push(`${t.toFixed(0)}s BREACH`); } if (!(b.breach > 0)) b._bl = 0; if (b.resetCd > 6.9 && !b._rl) { b._rl = 1; log.push(`${t.toFixed(0)}s RESET`); } if (!(b.resetCd > 6.9)) b._rl = 0; if (!b.ruleActive && !b._ru) { b._ru = 1; log.push(`${t.toFixed(0)}s RULE STRUCK`); } } }
      for (const p of C.party) { if (p.dead && !wasDead.has(p)) { wasDead.add(p); kos++; log.push(`${t.toFixed(0)}s ${p.id} down`); } if (!p.dead) wasDead.delete(p); }
      minHp = Math.min(minHp, pct());
      if (t >= nextLog) { const b = boss(); log.push(`${t.toFixed(0)}s boss ${b ? Math.round(b.hp / b.maxHp * 100) : 0}% party ${Math.round(pct() * 100)}%${b?.ruleActive ? ' rule' : ''}`); nextLog += 30; }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  const b = boss();
  const res = { enc: encId, profile, result: C.result || (t >= maxT ? 'timeout' : 'ended'), time: Math.round(t), bossLeft: b ? Math.round(b.hp / b.maxHp * 100) : 0, partyEnd: Math.round(pct() * 100), partyMin: Math.round(minHp * 100), kos,
    bossActs: acts, tally: { ...TALLY }, bossStaggered: Math.round(stagT), dmgTaken: Math.round(dmgTaken), tea: startItems.tea - S.item('tea'), salts: startItems.salts - S.item('salts'), log };
  G.simMove = null; G.simulating = false;
  return res;
}
export function realtime(profile) { const think = makeBot(profile); let last = performance.now(); const step = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (C.active && !C.result) think(dt); else G.simMove = null; requestAnimationFrame(step); }; requestAnimationFrame(step); }
window.SIM = { prep, fight, realtime };
