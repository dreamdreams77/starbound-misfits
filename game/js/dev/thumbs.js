// A pair of thumbs for the automated player. They only press what is on the screen, uncovered and big enough to hit,
// and they walk by dragging the stick. If a phone can't do it, neither can they.
import { findPath } from '../game/path.js';
import { CONTRADICTIONS } from '../data/items.js';
import { I } from '../core/input.js';
import { $ } from '../core/util.js';

const frame = () => new Promise(r => requestAnimationFrame(r));
const REACH = 39.5, SMALL = 30;

export function makeThumbs(G, problem) {
  const D = G.dbg, S = D.S, live = new Map(); let ids = 1, stick = null; const pressed = {};
  const fire = (type, el, id, x, y) => {
    const t = new Touch({ identifier: id, target: el, clientX: x, clientY: y }); if (type === 'touchend') live.delete(id); else live.set(id, t);
    const e = new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: [...live.values()] }); el.dispatchEvent(e); return !e.defaultPrevented;
  };
  const name = el => el?.id ? '#' + el.id : el?.className ? '.' + String(el.className.baseVal ?? el.className).split(' ').join('.') : el?.tagName;
  // where a thumb would land on this, or why it can't
  function spot(el, again) {
    if (!el?.isConnected) return { why: 'is not there' };
    let r = el.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'is not shown' };
    if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) { el.scrollIntoView({ block: 'center', inline: 'center' }); r = el.getBoundingClientRect(); }
    if (Math.min(r.width, r.height) < SMALL) return { why: `is too small to hit (${Math.round(r.width)} by ${Math.round(r.height)})` };
    let over = null;
    for (const [u, v] of [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5], [0.5, 0.25], [0.5, 0.75]]) { const x = r.left + r.width * u, y = r.top + r.height * v; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue; const top = document.elementFromPoint(x, y); if (top && (top === el || el.contains(top))) return { x, y, top }; over ||= top; }
    if (over && !again) { el.scrollIntoView({ block: 'center' }); return spot(el, true); } // a thumb would scroll it out from under
    return { why: over ? 'is underneath ' + name(over) : 'is off the screen' };
  }
  function press(el) { const p = spot(el); if (p.why) return p.why; const id = ++ids; const a = fire('touchstart', p.top, id, p.x, p.y), b = fire('touchend', p.top, id, p.x, p.y); if (a && b && p.top.isConnected) p.top.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: p.x, clientY: p.y })); return ''; }
  // press it as soon as it can be pressed; things slide in and fade out
  async function tap(find, what) { let why = ''; for (let i = 0; i < 90; i++) { const el = typeof find === 'function' ? find() : find; why = press(el); if (!why) { pressed[what] = (pressed[what] || 0) + 1; await frame(); return true; } await frame(); } problem('cannot be pressed', `${what} ${why}`); return false; }
  // a direction over the ground, or null to let go
  function push(x, z, m = 1) {
    if (m < 0.05) return letGo();
    if (stick && !live.has(stick.id)) stick = null;
    if (!stick) { const zone = $('stick-zone'), r = zone.getBoundingClientRect(), ox = r.left + r.width * 0.4, oy = r.top + r.height * 0.72, top = document.elementFromPoint(ox, oy); if (!top || !(top === zone || zone.contains(top))) return problem('cannot be pressed', `the stick is underneath ${name(top)}`); stick = { id: ++ids, ox, oy, el: top }; fire('touchstart', top, stick.id, ox, oy); }
    const { cam } = D.E, yaw = cam.mode === 'arena' ? cam.arenaYaw : cam.yaw, n = Math.hypot(x, z) || 1, right = (x * Math.cos(yaw) - z * Math.sin(yaw)) / n, up = (-x * Math.sin(yaw) - z * Math.cos(yaw)) / n;
    fire('touchmove', stick.el, stick.id, stick.ox + right * REACH * m, stick.oy - up * REACH * m);
  }
  function letGo() { if (!stick) return; if (live.has(stick.id)) fire('touchend', stick.el, stick.id, stick.ox, stick.oy); stick = null; }
  // In a fight: the button for something, wherever this screen keeps it.
  const shown = el => el && el.getBoundingClientRect().width > 0;
  const button = a => [document.querySelector(`.tb[data-act=${a}]`), document.querySelector(`.ab[data-a=${a}]`)].find(shown);
  const cant = {};
  function act(a) { const el = button(a), why = el ? press(el) : 'has no button'; if (!why) { pressed['fight: ' + a] = (pressed['fight: ' + a] || 0) + 1; cant[a] = 0; } else if ((cant[a] = (cant[a] || 0) + 1) === 12) problem('cannot be pressed', `${a} ${why}, fighting in ${G.areaId}`); }
  // Walk it with the stick, the way tap-to-walk would go.
  async function walk(to, free, over, there = () => false) {
    const L = G.leader, { path } = findPath(G.world, L.pos, to, () => 0, true); let still = 0, best = 1e9, tries = 0;
    for (let i = 0; i < path.length && !over();) {
      const c = path[i], me = G.leader.pos, dx = c.x - me.x, dz = c.z - me.z, d = Math.hypot(dx, dz), last = i === path.length - 1;
      if (last && d < 1.5 && there()) break; // the button for it has come up: near enough
      if (d < (last ? 0.3 : 0.45)) { i++; still = 0; best = 1e9; continue; }
      push(dx, dz, last ? Math.min(1, 0.35 + d * 0.5) : 1); await frame(); if (!free()) { letGo(); return false; }
      const now = G.leader.pos, left = Math.hypot(c.x - now.x, c.z - now.z); if (left < best - 0.1) { best = left; still = 0; } else if (++still > 60) { if (last && d < 0.9) break; if (++tries > 3) { letGo(); return { stuck: `${G.areaId} at ${now.x.toFixed(1)}, ${now.z.toFixed(1)} on the way to ${to.x.toFixed(1)}, ${to.z.toFixed(1)} (${G.leader.id}, stick ${I.move.x.toFixed(2)} ${I.move.y.toFixed(2)}, ${['lock', 'air', 'dead', 'guarding'].filter(k => G.leader[k] && !(G.leader[k] <= 0)).join(' ') || 'nothing holding them'}${G.paused ? ', paused' : ''}, step ${i + 1} of ${path.length} at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}, height ${now.y.toFixed(1)})` }; } for (let k = 0; k < 40; k++) { push(dz * (tries % 2 ? 1 : -1), -dx * (tries % 2 ? 1 : -1)); await frame(); if (!free()) { letGo(); return false; } } still = 0; best = 1e9; }
    }
    letGo(); await frame(); await frame(); return free();
  }
  // Set two documents against each other on the clue board, by hand, whenever there is a pair to be had.
  async function clues() {
    const has = id => S.d.evidence.includes(id) || S.d.contradictions.includes(id), k = Object.entries(CONTRADICTIONS).find(([id, c]) => !S.d.contradictions.includes(id) && has(c.a) && has(c.b)); if (!k) return false;
    if (!await tap($('menu-btn'), 'the menu')) return false; for (let i = 0; i < 20; i++) await frame();
    if (!await tap(() => document.querySelector('#menu-tabs [data-t=clue]'), 'the Clue Board tab')) return false;
    for (const d of [k[1].a, k[1].b]) await tap(() => document.querySelector(`#menu-body .ev[data-id="${d}"]`), 'a document on the Clue Board');
    if (!S.d.contradictions.includes(k[0])) problem('does nothing', 'the Clue Board: ' + k[0]);
    await tap($('menu-close'), 'close the menu'); return true;
  }
  return { tap, push, letGo, act, walk, clues, spot, pressed };
}
