// Dialogue runner: walks a scene's nodes, checks conditions, applies effects. Effects that change
// what the player is doing (fights, duels, the die, moving area, shops, benches, scripted calls)
// are queued and run after the dialogue box closes, in order.
import { S, xpFor } from '../core/state.js';
import { DLG, SPEAKERS } from '../data/dialogue.js';
import { EVIDENCE, ITEMS, GEMS } from '../data/items.js';
import { CHARS } from '../data/characters.js';
import { remark } from '../data/banter.js';
import { UI } from './ui.js';
import { sfx } from '../core/audio.js';

// 'flag:x & !ev:y', with '|' for or inside a term group: 'ev:a|ev:b & !flag:c'
export function cond(str) {
  if (!str) return true;
  return str.split('&').every(part => part.trim().split('|').some(t => test(t.trim())));
}
function test(t) {
  if (!t) return true;
  if (t[0] === '!') return !test(t.slice(1));
  if (t === 'ng') return S.d.ng > 0;
  const m = t.match(/^heat>=(\d+)$/); if (m) return S.d.heat >= +m[1];
  const [k, v] = t.split(':');
  switch (k) {
    case 'flag': return !!S.flag(v);
    case 'item': return S.item(v) > 0;
    case 'ev': return S.d.evidence.includes(v);
    case 'c': return S.d.contradictions.includes(v);
    case 'party': return S.d.party.includes(v) || (S.d.reserve || []).includes(v); // still aboard: seats only matter in fights
    case 'reserve': return (S.d.reserve || []).includes(v);
    case 'era': { const [a, key] = v.split('.'); return !!S.eraGet(a, key); }
  }
  console.warn('bad condition', t); return false;
}

const DEFERRED = new Set(['combat', 'duel', 'die', 'area', 'shop', 'bench', 'call']);
export function applyFx(list, queue, cause = 'scene') {
  for (const f of list || []) {
    const [k, ...a] = f;
    if (DEFERRED.has(k)) { queue.push(f); continue; }
    switch (k) {
      case 'flag': S.setFlag(a[0], a[1] ?? true, cause); break;
      case 'give': S.give(a[0], a[1] ?? 1, cause); UI.toast(`Received: ${ITEMS[a[0]]?.name || a[0]}${(a[1] ?? 1) > 1 ? ' ×' + a[1] : ''}`, 'good'); sfx('pickup'); break;
      case 'take': S.take(a[0], a[1] ?? 1, cause); UI.toast(`Handed over: ${ITEMS[a[0]]?.name || a[0]}`); break;
      case 'evidence': if (!S.d.evidence.includes(a[0])) { S.addEvidence(a[0], cause); UI.toast(`Evidence: ${EVIDENCE[a[0]].name}`, 'cyan'); sfx('evidence'); } break;
      case 'quest': S.quest(a[0], a[1], cause); break;
      case 'grudge': S.grudge(a[0], a[1], a[2], a[3], a[4]); UI.toast(`${CHARS[a[0]].name} & ${CHARS[a[1]].name}: ${a[3] > 0 ? 'alibi' : 'grudge'} noted`, a[3] > 0 ? 'good' : 'red'); break;
      case 'party': { S.do({ t: 'party', add: a[0] }, cause);
        const others = S.d.party.filter(id => id !== a[0]), avg = Math.max(1, Math.round(others.reduce((t, id) => t + S.d.chars[id].lvl, 0) / (others.length || 1)) - 1), c = S.d.chars[a[0]];
        if (c.lvl < avg) S.do({ t: 'xp', char: a[0], n: xpFor(avg) - c.xp }, 'catch-up'); }
        if ((S.d.reserve || []).includes(a[0])) { UI.toast(a[0] === 'gomeisa' ? 'Gomeisa is coming with you. To have him in fights, swap him in on the Party tab of the menu.' : `${CHARS[a[0]].name} joins, and waits on the Long Exposure. Four can travel at once: swap people in the Party tab of the menu.`, 'good'); sfx('level'); break; }
        UI.toast(`${CHARS[a[0]].name} joins the party.`, 'good'); sfx('level'); break;
      case 'heat': S.heat(a[0], cause); UI.toast(`Bureaucracy Heat ${a[0] > 0 ? '+' : ''}${a[0]}`, 'red'); break;
      case 'money': S.earn(a[0], a[1], cause); UI.toast(`+${a[1]} ${{ scrip: 'Transit Scrip', dust: 'Redacted Dust', favor: 'Notarized Favor' }[a[0]]}`, 'good'); break;
      case 'obj': UI.objective(a[0]); S.meta.objective = a[0]; break;
      case 'era': S.era(a[0], a[1], a[2], cause); break;
      case 'gem': S.do({ t: 'gem', id: a[0], n: 1 }, cause); UI.toast(`Found: ${GEMS[a[0]]?.name || a[0]}`, 'cyan'); sfx('evidence'); break;
      case 'residue': S.residue(a[0], a[1]); UI.toast('Something in the present has changed.', 'cyan'); break;
      default: console.warn('fx?', f);
    }
  }
}

// When a stranger has said their piece, somebody who's walking with you says theirs.
async function chipIn(id, hooks) {
  const here = S.d.party.concat((S.d.reserve || []).filter(p => p === 'gomeisa')), last = S.meta.chips ||= {}; // the dog is always at heel
  const x = remark(id, { party: here, cond, said: k => S.flag(k), last }); if (!x) return;
  for (const w of x.who) last[w] = Math.max(0, ...Object.values(last)) + 1;
  S.setFlag(x.key, true, 'banter');
  for (const [s, t] of x.r.say) { hooks.onLine?.(s); await UI.say(s === 'n' ? '' : (SPEAKERS[s] ?? s), t, s); }
}

// Runs a scene. Returns the queue of deferred effects.
export async function runScene(id, hooks = {}) {
  const nodes = DLG[id]; if (!nodes) { console.warn('no scene', id); return []; }
  const queue = [];
  let i = 0, guard = 0;
  hooks.onStart?.(id);
  while (i < nodes.length && guard++ < 400) {
    const n = nodes[i];
    if (n.if && !cond(n.if)) { i++; continue; }
    if (n.t) { hooks.onLine?.(n.s); await UI.say(n.s === 'n' ? '' : (SPEAKERS[n.s] ?? n.s), n.t, n.s); }
    if (n.fx) applyFx(n.fx, queue);
    if (n.choices) {
      const opts = n.choices.filter(c => cond(c.if));
      if (opts.length) {
        const pick = opts[await UI.choose(opts, null)];
        if (pick.fx) applyFx(pick.fx, queue);
        if (pick.end) break;
        if (pick.go) { const j = jump(nodes, pick.go); if (j === -2) { UI.closeDialogue(); queue.push(...await runScene(pick.go, hooks)); return queue; } i = j; continue; }
      }
    }
    if (n.end) break;
    if (n.go) { const j = jump(nodes, n.go); if (j >= 0) { i = j; continue; } }
    i++;
  }
  if (!UI.skipping) await chipIn(id, hooks);
  UI.closeDialogue();
  hooks.onEnd?.(id);
  return queue;
}
function jump(nodes, go) { if (go[0] === '@') return nodes.findIndex(x => x.label === go.slice(1)); return -2; }
