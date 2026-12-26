// The Auditor's view: the game with its books open. Read the ledger as it is written, wind it back, see the
// collision and the triggers, or let the automated player take over. Loaded on demand; ordinary play never fetches it.
import * as THREE from 'three';
import { S, replay } from '../core/state.js';
import { esc, sleep } from '../core/util.js';
import { AREAS, PLACES } from '../data/areas.js';
import { STRETCHES, begin } from './chapters.js';
import { autoplay, flood } from './autoplay.js';

let G, root, on = false, tab = 'ledger', layer = null;
const show = { walls: false, triggers: false, reach: false };
const q = s => root.querySelector(s);

export function toggle(game) {
  G = game; if (!root) build();
  on = !on; root.classList.toggle('hidden', !on); document.body.classList.toggle('auditing', on);
  G.dbg.E.renderer.info.autoReset = !on; // so the counts cover every pass of a frame, not just the last
  if (on) { draw(); requestAnimationFrame(tick); }
}

// ------------------------------------------------------------ the panel
const TABS = { ledger: 'Ledger', world: 'World', play: 'Self-play' };
function build() {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./auditor.css', import.meta.url); document.head.append(css);
  root = document.createElement('aside'); root.id = 'audit'; root.className = 'hidden'; root.setAttribute('aria-label', 'The Auditor\'s view');
  root.innerHTML = `<header><b>The Auditor's view</b><small id="au-stats"></small><button id="au-close" aria-label="Close">×</button></header>
    <nav>${Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}">${v}</button>`).join('')}</nav><div id="au-body"></div><footer id="au-foot"></footer>`;
  document.getElementById('app').append(root);
  const back = document.createElement('button'); back.id = 'audit-open'; back.textContent = 'Audit'; back.onclick = () => toggle(G); document.getElementById('app').append(back);
  for (const ev of ['keydown', 'touchstart', 'mousedown', 'wheel']) root.addEventListener(ev, e => { if (e.code !== 'Backquote') e.stopPropagation(); }, { passive: true });
  q('#au-close').onclick = () => toggle(G);
  for (const b of root.querySelectorAll('[data-tab]')) b.onclick = () => { tab = b.dataset.tab; draw(); };
}
function draw() {
  for (const b of root.querySelectorAll('[data-tab]')) b.classList.toggle('on', b.dataset.tab === tab);
  ({ ledger: drawLedger, world: drawWorld, play: drawPlay })[tab](); foot();
}
function foot() {
  document.getElementById('audit-open').textContent = S.sandbox ? 'Audit: not saving' : 'Audit';
  q('#au-foot').innerHTML = S.sandbox ? 'Under audit: nothing is being saved. <button id="au-leave">Leave the audit</button>' : 'Looking is free. Anything more starts an audit, which cannot touch your saves.';
  const b = q('#au-leave'); if (b) b.onclick = () => location.assign(location.pathname);
}
// From here on, writes to the save slots are refused. The player's own place is written down first.
function sandbox() { if (S.sandbox) return; if (G.mode !== 'title' && G.dbg.canKeep()) G.dbg.keep(true); S.sandbox = true; foot(); }
const engaged = () => G.mode !== 'title' && (G.busy || G.mode !== 'explore');
const note = t => { const n = q('#au-note'); if (n) n.textContent = t; };

// ------------------------------------------------------------ ledger: the diff log, live, and the way back
let past = null; // { base, log, meta, at }: the whole history while it is wound back
const same = (a, b) => { // health lives beside the log, not in it
  const bare = d => JSON.stringify(d, (k, v) => k === 'hp' ? undefined : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
  return bare(a) === bare(b);
};
export const balanced = () => same(replay(S.base, S.log), S.d);
const clock = s => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, '0')}`;
function entry(x, i) {
  const { t, cause, at, ...rest } = x;
  const what = Object.values(rest).map(v => typeof v === 'object' ? JSON.stringify(v) : String(v)).join(' ');
  return `<li><i>${i + 1}</i><b>${esc(t)}</b> ${esc(what)}<small>${cause ? 'because: ' + esc(cause) + ' · ' : ''}${clock(at)}</small></li>`;
}
function history() { if (past && S.log.length !== past.at) past = null; return past || { base: S.base, log: S.log, meta: S.meta, at: S.log.length }; }
function drawLedger() {
  q('#au-body').innerHTML = `<p>The game never edits its state. It writes down each change and why; a save is that list, and loading reads it back.</p>
    <p id="au-balance"></p><label>Wind back<input type="range" id="au-wind" min="0" step="1"></label><p id="au-then"></p>
    <div class="row"><button id="au-go">Play from this entry</button><button id="au-check">Audit the books</button></div><p id="au-note"></p><ol id="au-log"></ol>`;
  const w = q('#au-wind'); w.oninput = () => preview(+w.value); w.onchange = () => preview(+w.value);
  q('#au-go').onclick = () => windTo(+w.value); q('#au-check').onclick = check; listed = -1; fillLedger();
}
let listed = -1;
function fillLedger() { // newest first; only redrawn when something was written
  if (S.log.length === listed) return; listed = S.log.length;
  const h = history(), w = q('#au-wind'); w.max = h.log.length; w.value = h.at; preview(h.at);
}
function preview(n) {
  const h = history(), d = replay(h.base, h.log.slice(0, n)), log = h.log.slice(0, n), from = Math.max(0, n - 60);
  q('#au-then').textContent = `Entry ${n} of ${h.log.length}: ${d.party.length} travelling, ${d.evidence.length} evidence, ${d.money.scrip} scrip, heat ${d.heat}, last seen in ${AREAS[placeAt(log)]?.name || 'transit'}.`;
  q('#au-log').innerHTML = log.slice(from).map((x, i) => entry(x, from + i)).reverse().join('') || '<li>Nothing has happened yet. Enjoy it.</li>';
  q('#au-go').disabled = n === S.log.length;
}
const placeAt = log => { for (let i = log.length - 1; i >= 0; i--) if (log[i].t === 'flag' && log[i].k.startsWith('visited_')) return log[i].k.slice(8); return null; };
function check() {
  const t0 = performance.now(), ok = balanced(), ms = performance.now() - t0;
  q('#au-balance').textContent = ok ? `Books balance: ${S.log.length} entries replayed in ${ms.toFixed(1)} ms and matched the game exactly.` : 'Books do not balance. Something changed without being written down. Please tell the management.';
}
function windTo(n) {
  if (engaged()) return note('Not in the middle of a conversation. Finish it, or lose it, first.');
  const h = history(), log = h.log.slice(0, n), area = placeAt(log) || 'concourse'; stop(); sandbox();
  S.restore({ v: 3, base: h.base, log, meta: { ...h.meta, area, pos: null, hp: null, objective: '' } });
  for (const id of Object.keys(S.d.chars)) S.d.chars[id].hp = G.dbg.CB.statsFor(id).maxHp;
  G.dbg.enter(area, 'start'); past = { ...h, at: S.log.length }; listed = -1; drawLedger(); foot();
  note(`Wound back to entry ${n}. Everything after it has not happened.`);
}

// ------------------------------------------------------------ world: what the engine sees
const LAYERS = { walls: ['Collision', 'walls, stairs and round things you bump into'], triggers: ['Triggers', 'scenes, fights, people, things and exits, with their reach'], reach: ['Reachable floor', 'everywhere on foot from here'] };
function drawWorld() {
  q('#au-body').innerHTML = `<p>Every place is a list of props in a data file. Shapes, textures, music and sound are made in code when it loads.</p>
    ${Object.entries(LAYERS).map(([k, [n, d]]) => `<label class="tick"><input type="checkbox" data-layer="${k}" ${show[k] ? 'checked' : ''}><span class="${k}">${n}</span><small>${d}</small></label>`).join('')}<dl id="au-world"></dl>`;
  for (const c of root.querySelectorAll('[data-layer]')) c.onchange = () => { show[c.dataset.layer] = c.checked; overlay(); };
}
function overlay() {
  if (layer) { layer.parent?.remove(layer); layer.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); layer = null; }
  const w = G.world; if (!w || !Object.values(show).some(Boolean)) return;
  layer = new THREE.Group(); layer.userData.world = w; layer.userData.at = performance.now(); G.dbg.E.scene.add(layer);
  const lines = (pts, color) => { if (!pts.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85, depthTest: false, fog: false, toneMapped: false })); l.renderOrder = 999; l.frustumCulled = false; layer.add(l); };
  const ring = (out, x, y, z, r, n = 24) => { for (let i = 0; i < n; i++) for (const a of [i, i + 1]) { const t = a / n * Math.PI * 2; out.push(x + Math.cos(t) * r, y, z + Math.sin(t) * r); } };
  const box = (out, b, y0, y1) => { const c = [[b.minX, b.minZ], [b.maxX, b.minZ], [b.maxX, b.maxZ], [b.minX, b.maxZ]]; c.forEach(([x, z], i) => { const [X, Z] = c[(i + 1) % 4]; out.push(x, y0, z, X, y0, Z, x, y1, z, X, y1, Z, x, y0, z, x, y1, z); }); };
  const floorAt = (x, z) => { const y = w.groundAt(x, z, 20); return y === -Infinity ? 0 : y; };
  if (show.walls) {
    const p = [];
    for (const b of w.walls) { const y0 = Math.max(b.y0, -1.5); box(p, b, y0, Math.min(b.y1, y0 + 3)); }
    for (const c of w.circles) { const y = Math.max(c.y0, floorAt(c.x, c.z)); ring(p, c.x, y + 0.05, c.z, c.r); ring(p, c.x, Math.min(c.y1, y + 2), c.z, c.r); }
    lines(p, 0xff5a4d);
  }
  if (show.triggers) {
    const P = PLACES[G.areaId], scene = [], fight = [], use = [], out = [], done = [];
    for (const t of P.triggers) if (t.r < 30) ring(!G.dbg.cond(t.if) || t.once && S.flag('trig_' + t.id) ? done : t.encounter ? fight : scene, t.x, floorAt(t.x, t.z) + 0.1, t.z, t.r, 40);
    for (const i of P.items) if (G.dbg.cond(i.if)) ring(use, i.x, (i.y ?? floorAt(i.x, i.z)) + 0.1, i.z, i.r || 1.8);
    for (const n of G.npcs) ring(use, n.actor.pos.x, n.actor.pos.y + 0.1, n.actor.pos.z, 2.4);
    for (const e of P.exits) box(out, { minX: e.x - e.w / 2, maxX: e.x + e.w / 2, minZ: e.z - e.d / 2, maxZ: e.z + e.d / 2 }, 0, 2.5);
    lines(scene, 0xffb04a); lines(fight, 0xff3df0); lines(use, 0x6ff3ff); lines(out, 0x8df59a); lines(done, 0x666666);
  }
  if (show.reach && G.leader) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(flood(G).flatMap(c => [c.x, c.y + 0.06, c.z]), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8df59a, size: 3, sizeAttenuation: false, transparent: true, opacity: 0.7, fog: false, toneMapped: false, depthWrite: false })); p.frustumCulled = false; layer.add(p);
  }
}

// ------------------------------------------------------------ self-play
let run = null; const lines = [];
function drawPlay() {
  q('#au-body').innerHTML = `<p>The same automated player that tests every update. It walks, reads, argues and fights by the rules, and has no idea it is a game.</p>
    <label>Start from <select id="au-from"><option value="">where I am now</option>${STRETCHES.map(s => `<option value="${s.id}">${esc(s.label)}</option>`).join('')}</select></label>
    <div class="row"><button id="au-jump">Go there</button><button id="au-run">${run ? 'Take back control' : 'Let it play'}</button></div><p id="au-note"></p><ol id="au-says"></ol>`;
  const from = q('#au-from'); if (G.mode === 'title') { from.value = 'ch1'; from.options[0].disabled = true; }
  q('#au-jump').onclick = () => jump(from.value); q('#au-run').onclick = () => run ? stop() : start(from.value); says();
}
const says = () => { const o = q('#au-says'); if (o) o.innerHTML = lines.slice(-40).reverse().map(l => `<li>${esc(l)}</li>`).join(''); };
async function jump(id) {
  if (!id) { note('You are already here.'); return true; }
  if (engaged()) { note('Not in the middle of a conversation. Finish it first.'); return false; }
  stop(); G.wake?.(); sandbox(); past = null; await begin(G, id); overlay(); return true;
}
async function start(id) {
  if (id && !await jump(id)) return; sandbox(); lines.length = 0;
  lines.push('Playing by itself from here.'); const me = run = { off: false }; draw();
  const r = await autoplay(G, { mode: 'watch', say: t => { lines.push(t); says(); }, stopped: () => me.off || !G.world }).catch(e => { console.error(e); lines.push('It has fallen over: ' + e.message); });
  if (run === me) run = null; if (r) lines.push(`Stopped after ${r.changes} ledger entries.`); if (tab === 'play') draw();
}
function stop() { if (run) { run.off = true; run = null; G.simMove = null; if (tab === 'play' && on) draw(); } }

// ------------------------------------------------------------ once a frame while open
let frames = 0, since = 0, slow = 0;
function tick(now) {
  if (!on) { show.walls = show.triggers = show.reach = false; overlay(); return; }
  requestAnimationFrame(tick); frames++;
  const { renderer } = G.dbg.E, { render, memory, programs } = renderer.info;
  if (now - since > 500) {
    q('#au-stats').textContent = `${Math.round(frames * 1000 / (now - since))} fps · ${Math.round(render.calls / frames)} draws · ${(render.triangles / frames / 1000).toFixed(0)}k triangles`;
    renderer.info.reset(); frames = 0; since = now;
    if (tab === 'ledger') fillLedger();
    const w = G.world, dl = q('#au-world');
    if (dl && w) dl.innerHTML = Object.entries({ Place: G.areaId, Mode: G.mode + (G.busy ? ', occupied' : ''), Standing: G.leader ? [G.leader.pos.x, G.leader.pos.y, G.leader.pos.z].map(v => v.toFixed(1)).join(', ') : '', Collision: `${w.walls.length} boxes, ${w.circles.length} circles`, 'On the GPU': `${memory.geometries} shapes, ${memory.textures} textures, ${programs?.length} shaders` }).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  }
  if (layer && layer.userData.world !== G.world || show.triggers && now - slow > 1000) { slow = now; overlay(); }
}
