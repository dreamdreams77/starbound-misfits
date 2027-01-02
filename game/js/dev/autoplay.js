// Plays the story. The automated tests run it flat out ("fast": it hops along the path and strikes enemies down);
// the Auditor's view runs the same thing at a human pace ("watch": it walks, reads, and fights with simbot's skilled player).
// ("thumbs": it plays on the touch screen and nowhere else, see thumbs.js).
// It only does what a player can: it goes where the floor lets it, uses what is in reach, and picks from the choices shown.
import { AREAS, PLACES } from '../data/areas.js';
import { DUELS } from '../data/dialogue.js';
import { CONTRADICTIONS } from '../data/items.js';
import { ROUTE, SETTINGS } from './chapters.js';
import { heading } from '../data/guide.js';
import { $ } from '../core/util.js';

const STEP = 0.5, seenNow = id => $(id) && !$(id).classList.contains('hidden');
const frame = () => new Promise(r => requestAnimationFrame(r));

// Every spot reachable on foot from where the leader stands, using the same collision the player gets.
export function flood(G, from = G.leader.pos) {
  const w = G.world, key = (x, z, y) => x + ',' + z + ',' + Math.round(y);
  const first = { ix: Math.round(from.x / STEP), iz: Math.round(from.z / STEP), y: from.y, prev: null };
  const seen = new Set([key(first.ix, first.iz, first.y)]), q = [first];
  for (let i = 0; i < q.length && i < 60000; i++) {
    const c = q[i]; c.x = c.ix * STEP; c.z = c.iz * STEP;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ix = c.ix + dx, iz = c.iz + dz, x = ix * STEP, z = iz * STEP, y = w.groundAt(x, z, c.y, 0.7);
      if (y === -Infinity || y < c.y - 1.2) continue;
      const k = key(ix, iz, y); if (seen.has(k)) continue;
      const r = w.resolve(x, z, 0.35, y); if (Math.hypot(r.x - x, r.z - z) > 0.28) continue;
      seen.add(k); q.push({ ix, iz, y, prev: c });
    }
  }
  return q;
}

// opts: mode 'fast' | 'watch', guided (where the pointer points comes first), strict (nowhere else at all), until (flag or area), lose (lose each fight once first), max (ms), say(text), stopped()
export async function autoplay(G, { mode = 'fast', until = '', lose = false, max = Infinity, say = () => {}, stopped = () => false, pick = 0, chatty = mode === 'watch', guided = false, strict = false } = {}) {
  const D = G.dbg, S = D.S, C = D.CB.C, watch = mode === 'watch', phone = mode === 'thumbs', t0 = performance.now();
  const problems = [], used = {}, picked = {}, lost = new Set(), unreachable = new Map(); let goal = null, fights = 0, losses = 0;
  const over = () => stopped() || performance.now() - t0 > max;
  const reached = () => until && (S.flag(until) || G.areaId === until);
  const problem = (kind, what) => { const p = kind + ': ' + what; if (!problems.includes(p)) { problems.push(p); say('! ' + p); } };
  const pause = async ms => { if (!watch) return frame(); const end = performance.now() + ms; while (performance.now() < end && !over()) await frame(); };
  const progress = () => [Object.values(S.d.flags).filter(Boolean).length, S.d.evidence.length, Object.keys(S.d.inv).length, ...[...G.world.objects.values()].filter(o => SETTINGS[o.id]).map(o => o.state)].join();
  const think = watch || phone ? (await import('./simbot.js')).makeBot('skilled') : null, I = phone && (await import('../core/input.js')).I;
  const hands = phone ? (await import('./thumbs.js')).makeThumbs(G, problem) : null;
  const press = (el, what) => hands ? hands.tap(el, what) : (typeof el === 'function' ? el() : el)?.click();
  // Fight it with the buttons. Nobody is allowed to die of it, and after a while they stop putting up much of a fight.
  function thumbFight(dt, t) {
    const own = new Set(I.edge); G.simMove = null; think(dt); C.pickTarget = null;
    const want = [...I.edge].filter(a => !own.has(a)); for (const a of want) I.edge.delete(a); I.down.delete('guard');
    if (G.simMove?.m > 0.1) hands.push(G.simMove.x, G.simMove.z); else hands.letGo(); G.simMove = null;
    for (const a of want) hands.act(a);
    for (const p of C.party) if (!p.dead) p.hp = Math.max(p.hp, p.maxHp * 0.5);
    if (t > 14) for (const e of C.enemies) if (!e.dead && e.hp > e.maxHp * 0.06 && !C.lesson) e.hp = Math.max(e.maxHp * 0.06, e.hp - e.maxHp * dt / 6);
  }

  async function fight() {
    const name = C.enemies.map(e => e.def?.name).join(', '), throwIt = lose && !lost.has(C.enc.id); fights++;
    say(throwIt ? 'Losing to ' + name : 'Fighting ' + name);
    if (throwIt) { lost.add(C.enc.id); losses++; }
    let n = 0, then = performance.now(), began = then;
    if (!watch) { const t = performance.now(); while (performance.now() - t < 200) await frame(); if (G.mode !== 'combat') return problem('fight over before it began', name); }
    while (G.mode === 'combat' && !over()) {
      if (phone && !throwIt) { const now = performance.now(); if (C.active && !C.result && !G.busy) thumbFight(Math.min(0.05, (now - then) / 1000), (now - began) / 1000); then = now; await frame(); if (now - began > 240000) { problem('stuck', `fight with ${name}: ${C.enemies.filter(e => !e.dead).map(e => e.type + ' ' + Math.round(e.hp / e.maxHp * 100) + '%').join(', ')}${C.lesson ? ', lesson ' + C.lesson.step : ''}`); for (const e of C.enemies) if (!e.dead) D.hurt(e); began = now; } continue; }
      if (watch) { const now = performance.now(); if (C.active && !C.result && !G.busy) think(Math.min(0.05, (now - then) / 1000)); then = now; }
      else if (throwIt) for (const p of C.party) { p.hp = 0; p.dead = true; }
      else { for (const e of C.enemies) if (!e.dead && !e.yielded) D.hurt(e); for (const p of C.party) p.hp = p.maxHp; }
      await frame(); if (!watch && ++n > 6000) { problem('stuck', 'fight with ' + name); break; }
    }
    G.simMove = null; hands?.letGo(); if (G.mode !== 'combat' && C.lastResult === 'lose') for (const k in used) delete used[k]; // beaten: everything here is worth another go
  }
  async function duel() {
    const who = $('duel-who').textContent, def = Object.values(DUELS).find(d => d.name === who);
    const open = [...document.querySelectorAll('.stmt:not(.cracked)')];
    await pause(1500);
    for (const s of open) {
      const crack = def?.statements.find(x => x.id === s.dataset.s)?.crack || {};
      const e = Object.entries(crack).sort((a, b) => b[1] - a[1]).map(([k]) => document.querySelector(`#duel-evidence .ev[data-e="${k}"]`)).find(Boolean);
      if (e) { const sid = s.dataset.s, k = e.dataset.e; await press(() => document.querySelector(`.stmt[data-s="${sid}"]`), 'a statement in a duel'); await pause(900); await press(() => document.querySelector(`#duel-evidence .ev[data-e="${k}"]`), 'evidence in a duel'); for (let i = 0; i < 14; i++) await frame(); return; }
    }
    say('Nothing that touches ' + who + ' yet'); await press($('duel-leave'), 'leave the duel'); for (let i = 0; i < 14; i++) await frame();
  }
  let heard = null; // whoever spoke last, so the commentary names each conversation once
  async function talk() {
    const who = $('dlg-name').textContent; if (chatty && who && who !== heard && !heard) say('Listening to ' + who); heard = heard || who;
    const c = [...document.querySelectorAll('#dlg-choices button')];
    if (!c.length) { const t = $('dlg-text').textContent; await pause(700 + t.length * 32); if (seenNow('dialogue') && !document.querySelector('#dlg-choices button')) await press($('dialogue'), 'the dialogue'); return frame(); }
    const k = c.map(b => b.textContent).join('/'), said = c.map(b => b.textContent), stay = said.findIndex(t => t.includes('Stay here.'));
    let i = picked[k] = (picked[k] ?? pick - 1) + 1; await pause(1600);
    if (stay >= 0) { const next = said.findIndex(t => t.includes('(new:')); i = next >= 0 ? next : stay; } // on the train: forwards, or not at all
    if (hands) { const at = i % c.length; await hands.tap(c[at], `choice ${at + 1} of ${c.length} (${said[at].slice(0, 40)})`); return; }
    c[i % c.length].dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true })); return frame();
  }
  // Deal with whatever is on screen until the player would have control again. False if that never comes.
  async function settle() {
    let quiet = 0, waited = 0; heard = null;
    while (quiet < 5 && !over()) {
      if (S.meta.objective && S.meta.objective !== goal) { goal = S.meta.objective; say('Goal: ' + goal); }
      if (reached() && !watch) return true;
      if (seenNow('duel')) { await duel(); quiet = waited = 0; continue; }
      if (seenNow('die')) { await pause(900); { const b = ['dz-ok', 'dz-stop', 'dz-throw'].map($).find(Boolean); if (b) await press(b, 'the Star-Die'); } await frame(); quiet = 0; if (++waited > 1500) { problem('stuck', 'Star-Die'); return false; } continue; }
      if (seenNow('menu')) { await pause(1200); await press($('menu-close'), 'close the menu'); await frame(); quiet = 0; continue; }
      if (seenNow('dialogue')) { await talk(); quiet = waited = 0; continue; }
      if (G.mode === 'combat') { await fight(); quiet = waited = 0; continue; }
      if (G.busy || G.mode !== 'explore') { quiet = 0; if (!watch && ++waited > 9000) { problem('stuck', `waiting in ${G.areaId}, mode ${G.mode}`); return false; } await frame(); continue; }
      quiet++; await frame();
    }
    return !over();
  }
  const free = area => G.mode === 'explore' && !G.busy && !seenNow('dialogue') && G.areaId === area;
  const chapter = area => AREAS[area]?.chapter || 1;
  async function go(cell, there) {
    const area = G.areaId, path = []; for (let c = cell; c; c = c.prev) path.unshift(c);
    const hop = c => { G.leader.pos.set(c.x, c.y, c.z); G.leader.vel?.set(0, 0, 0); };
    if (phone) { const r = await hands.walk({ x: cell.x, y: cell.y, z: cell.z }, () => free(area), over, there); if (r?.stuck) { problem('got stuck walking', r.stuck); return false; } return r; }
    if (!watch) { for (let i = 0; i < path.length; i += 2) { hop(path[i]); await frame(); if (!free(area) || over()) return false; } hop(cell); await frame(); await frame(); return free(area); }
    let stuck = 0, i = 0;
    while (i < path.length && !over()) {
      const L = G.leader, c = path[i], dx = c.x - L.pos.x, dz = c.z - L.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.35) { i++; stuck = 0; continue; }
      G.simMove = { x: dx / d, z: dz / d, m: 1 }; const { cam } = D.E;
      let turn = L.rot + Math.PI - cam.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); cam.yaw += turn * 0.03; // look where we are going
      await frame(); if (!free(area)) { G.simMove = null; return false; }
      if (++stuck > 90) { hop(c); stuck = 0; } // wedged behind somebody: step round them
    }
    G.simMove = null; await pause(250); return free(area);
  }
  // Everything here worth walking to, nearest kind first, and whether it can be walked to at all.
  function targets() {
    const A = G.areaId, P = PLACES[A], out = [], add = (kind, o, x, z, y, r, rank) => out.push({ kind, o, x, z, y, r, rank, key: A + ' ' + kind + ' ' + (o.id || o.to) });
    for (const t of P.triggers) if (D.cond(t.if) && !(t.once && S.flag('trig_' + t.id)) && (t.scene || t.encounter || t.text)) add('trigger', t, t.x, t.z, null, t.r * 0.8, t.r > 20 ? 0 : 1.5);
    for (const n of G.npcs) if (n.def.dlg || n.def.shop) add('person', n.def, n.actor.pos.x, n.actor.pos.z, n.actor.pos.y, 2.1, 1);
    for (const i of P.items) if (D.cond(i.if) && !(i.fade && (S.d.fade[i.fade] || 0) >= 1 && !S.d.anchors[i.fade])) add('thing', i, i.x, i.z, i.y || 0, (i.r || 1.8) * 0.9, /bench|exposure/i.test(i.id) ? 3 : 1);
    for (const o of G.world.objects.values()) add('chrono', o, o.x, o.z, null, 3.5, 2.5);
    for (const e of P.exits) if (D.cond(e.if) && chapter(e.to) >= chapter(A)) add('exit', e, e.x, e.z, null, 0.9, 4);
    const cells = flood(G);
    for (const t of out) {
      t.cells = cells.filter(c => Math.hypot(c.x - t.x, c.z - t.z) < t.r && (t.y == null || Math.abs(c.y - t.y) < 1.4)).sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z));
      unreachable.set(t.key, !t.cells.length); t.n = used[t.key]?.n || 0; t.at = used[t.key]?.at;
    }
    return out.filter(t => t.cells.length);
  }
  // Trouble first, then whatever the story turns on, then new things, a second word with everybody, somewhere new, and going over it all again.
  async function board() { // every pair there is to be had, through the menu like anybody else
    const has = id => S.d.evidence.includes(id) || S.d.contradictions.includes(id), [, k] = Object.entries(CONTRADICTIONS).find(([id, c]) => !has(id) && has(c.a) && has(c.b)) || []; if (!k) return;
    $('menu-btn').click(); await frame(); document.querySelector('#menu-tabs [data-t=clue]').click(); await frame();
    for (const d of [k.a, k.b]) { document.querySelector(`#menu-body .ev[data-id="${d}"]`).click(); await frame(); } $('menu-close').click(); await frame(); await settle();
  }
  let astray = 0, lastLead = '', lastAt = null; // only for strict
  const spotAt = p => { const cells = flood(G).filter(c => Math.abs(c.y - (p.y || 0)) < 1.5).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, 1); return cells.length && Math.hypot(cells[0].x - p.x, cells[0].z - p.z) < 4 ? { kind: 'trigger', o: { id: p.name, label: p.name }, cells, n: 0, key: 'spot ' + p.name } : null; };
  let lead = null; const turn = t => lead && t.n < 3 && t.kind !== 'chrono' && Math.hypot(t.o.x - lead.x, t.o.z - lead.z) < 1.5 ? -1.5 + t.n / 10 : t.kind === 'trigger' && t.n < 2 ? -2 : (ROUTE.has(t.o.id || t.o.to) || SETTINGS[t.o.id]) && t.n < 5 ? -1 + t.n / 10 : t.kind === 'exit' ? S.flag('visited_' + t.o.to) ? 3 + t.n : 2 : t.n === 0 ? 0 : t.kind === 'chrono' ? 1.5 + t.n : t.n === 1 ? 1 : 2 + t.n;
  const inReach = () => { const n = D.nearby(); return n && (n.kind === 'npc' ? n.n.def.id : n.it.id); };

  await settle(); let dry = 0, dryAt = null;
  while (!over() && !reached()) {
    if (hands && await hands.clues()) { if (!await settle()) break; continue; }
    const now = progress(), all = targets(); if (guided || strict) lead = heading(G.areaId, PLACES, D.cond, G.leader.pos, AREAS[G.areaId].props); // go where the pointer points, and see to the rest on the way
    if (strict && !lead) { problem('the pointer has nothing to say', `${G.areaId}, "${S.meta.objective || ''}"`); break; }
    if (strict) { astray = lead.name === lastLead && now === lastAt ? astray + 1 : 0; lastLead = lead.name; lastAt = now; if (astray > 12) { problem('following the pointer gets nowhere', `${lead.name}, from ${G.areaId}`); break; } }
    if (strict && lead.board) { await board(); continue; }
    const follow = strict && (t => Math.hypot(t.o.x - lead.x, t.o.z - lead.z) < 1.5), set = t => t.kind === 'chrono' && SETTINGS[t.o.id] && t.o.state !== SETTINGS[t.o.id];
    const next = strict ? all.filter(t => t.kind === 'chrono' ? set(t) : follow(t)).sort((a, b) => a.n - b.n || (a.kind === 'chrono') - (b.kind === 'chrono'))[0] || spotAt(lead) : all.filter(t => t.kind === 'chrono' && SETTINGS[t.o.id] ? t.o.state !== SETTINGS[t.o.id] && t.at !== now && t.n < 9 : t.n === 0 || t.at !== now && t.n < (t.kind === 'chrono' ? 2 : 7) || t.kind === 'exit' && t.n < 9)
      .sort((a, b) => turn(a) - turn(b) || a.rank - b.rank || a.n - b.n)[0];
    if (!next && hands) { const A = G.areaId; for (let i = 0; i < 150 && free(A); i++) await frame(); if (!free(A) && G.areaId !== A || !free(G.areaId)) { if (!await settle()) break; continue; } } // between scenes, perhaps
    if (!next) { dry = dryAt === now ? dry + 1 : 1; dryAt = now; if (dry > 1) { problem('nothing left to do', [G.areaId, `standing at ${G.leader.pos.toArray().map(v => v.toFixed(2))} with ${flood(G).length} steps of floor in reach`, ...[...G.world.objects.values()].map(o => `${o.id} ${o.state}`)].join(', ')); break; } for (const k in used) if (k.includes(' chrono ')) delete used[k]; continue; }
    const u = used[next.key] = { n: next.n + 1, at: now, held: used[next.key]?.held || 0 };
    if (chatty) say(({ trigger: 'Going to see what happens at ', person: 'Off to talk to ', thing: 'Having a look at ', chrono: 'Trying the Chronometer on ', exit: 'Leaving for ' })[next.kind] + (next.o.label || next.o.to || next.o.id).replace(/_/g, ' '));
    if (!await go(next.cells[Math.min(next.cells.length - 1, next.n)], () => ['person', 'thing'].includes(next.kind) ? inReach() === next.o.id : next.kind === 'chrono' && !!$('chrono').dataset.k?.startsWith(next.o.id))) { if (!await settle()) break; if (++u.held < 5 && !['trigger', 'exit'].includes(next.kind)) u.n--; continue; }
    if (next.kind === 'person' || next.kind === 'thing') {
      if (inReach() !== next.o.id) {
        if (next.kind === 'thing' && !hands && !next.cells.some(c => { G.leader.pos.set(c.x, c.y, c.z); return inReach() === next.o.id; })) problem('cannot be selected', next.key);
        if (inReach() !== next.o.id) continue;
      }
      let answered = false; const ob = new MutationObserver(() => { answered = true; });
      for (const id of ['dialogue', 'toasts', 'menu', 'die', 'duel', 'letterbox', 'fade', 'hud']) ob.observe($(id), { attributes: true, childList: true, subtree: true });
      if (hands) await press($('prompt'), next.key); else D.act(D.nearby()); await frame(); const ok = await settle(); await frame(); ob.disconnect();
      if (!answered) problem('does nothing', next.key); if (!ok) break;
    } else if (next.kind === 'chrono') {
      const o = next.o, how = o.state === 'aged' ? 'rewind' : 'age';
      if (hands) { if (!$('chrono').dataset.k?.startsWith(o.id)) continue; await press(() => document.querySelector(`#chrono button[data-c=${how}]`), `${how} ${next.key}`); }
      else if (D.CB.applyChrono(o, how, false)) { S.era(G.areaId, 'o:' + o.id, o.state, 'chrono'); D.bus.emit('chronoUsed', { o, mode: how, area: G.areaId }); }
      if (!await settle()) break; await pause(700);
    } else {
      if (next.kind === 'exit') { const area = G.areaId, t = performance.now(); while (free(area) && performance.now() - t < 4000) await frame(); } // doors take a moment before they let you back through
      if (!await settle()) break;
    }
  }
  G.simMove = null;
  const onScreen = ['dialogue', 'die', 'duel', 'menu', 'letterbox'].filter(seenNow).map(id => id + ': ' + $(id).innerText.slice(0, 200)).join(' | ');
  return { reached: !!reached(), onScreen: `${G.mode}${G.busy ? ', busy' : ''}; ${onScreen}`, area: G.areaId, problems, fights, losses, unreachable: [...unreachable].filter(([, v]) => v).map(([k]) => k), changes: S.log.length, pressed: hands?.pressed, ms: Math.round(performance.now() - t0) };
}
