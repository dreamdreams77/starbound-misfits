// The Chrono-Ledger: real-time combat organised by the Timeline Ribbon.
// Enemies telegraph every action on the Ribbon and on the floor; the party spends AP to act,
// hits land with timing rings, parries happen on the beat, hits in the red zone Audit-Break,
// heavy hits leave Time-Echoes for Double Exposures, and the Pocket Chronometer rewinds or ages
// arena objects. Bosses have rule-based gimmicks. No hit chances, no dice.
import * as THREE from 'three';
import { E, shake } from '../render/engine.js';
import { glowMat, hitFlash } from '../render/models.js';
import { setSkullFace } from '../render/figure.js';
import { Actor, echoMesh } from './actors.js';
import { ENEMIES, ENCOUNTERS } from '../data/enemies.js';
import { CHARS, ARTS, DOUBLE } from '../data/characters.js';
import { WEAPONS, GEMS, SYNERGY } from '../data/items.js';
import { S, pairKey } from '../core/state.js';
import { sfx, music, intensity } from '../core/audio.js';
import { I } from '../core/input.js';
import { clamp, dist, angTo, wrapAng, rng, bus } from '../core/util.js';
import { UI } from './ui.js';
import { QUIPS, STRAIGHT } from '../data/wit.js';
import { sparks, tickSparks, clearSparks } from '../render/sparks.js';

export const BOSS = { hp: 4.2, dmg: 1.55 };
// ordinary fights: tuned with the same simulator (see the design document's playtest section)
export const ORD = { hp: 4.0, hpLv: 0.1, dmg: 1.7, dmgLv: 0.07, stag: 0.6, stagElite: 0.45 }; // tuned with the fight simulator
const TEAS = 6;             // how many teas do their full good in one fight; the bosses are tuned for about this many
const RED = 0.6;            // seconds before Now that count as the red zone
const RIBBON = 6;           // seconds shown on the Ribbon
const DIFF = { story: { wind: 1.35, dmg: 0.7, win: 0.12, ap: 1.2 }, standard: { wind: 1, dmg: 1, win: 0.085, ap: 1.5 }, unfiled: { wind: 0.85, dmg: 1.3, win: 0.055, ap: 1.7 } };
const R = rng(7);
const gY = v => (v === -Infinity || v === undefined ? 0 : v);

// ---------- party stats from level, skills, weapon, gems ----------
export function skillFx(cid) { const c = S.d.chars[cid], fx = {}; for (const id of c.skills) { const n = CHARS[cid].tree.find(t => t.id === id); if (n) for (const [k, v] of Object.entries(n.fx)) fx[k] = (fx[k] || 0) + v; } return fx; }
export function statsFor(cid) {
  const base = CHARS[cid].base, gr = CHARS[cid].growth, c = S.d.chars[cid], lv = c.lvl - 1, fx = skillFx(cid);
  const w = WEAPONS[c.weapon];
  return { maxHp: Math.round(base.hp + gr.hp * lv + (fx.hp || 0)), atk: Math.round(base.atk + gr.atk * lv + (w?.atk || 0)), def: Math.round(base.def + gr.def * lv), speed: base.speed, reach: (w?.reach || 2.2) + (fx.reach || 0), fx, weapon: w };
}
export function weaponElem(cid) { const c = S.d.chars[cid]; const g = c.gems.find(Boolean); return g ? GEMS[g].elem : (WEAPONS[c.weapon]?.elem || 'kinetic'); }
export function synergyOf(cid) {
  const c = S.d.chars[cid], w = WEAPONS[c.weapon]; if (!w) return null;
  for (const [a, b] of w.links || []) { const ga = c.gems[a], gb = c.gems[b]; if (ga && gb) { const key = [ga, gb].sort().join('|'); if (SYNERGY[key]) return { key, ...SYNERGY[key] }; } }
  return null;
}

class Fighter extends Actor {
  constructor(o) { super(o); this.status = {}; this.stagger = 0; this.staggered = 0; this.invuln = 0; this.guardT = -9; this.guarding = false; this.hitTimer = 0; this.dead = false; }
}

// game-time timers, so effects keep pace with pauses, Focus and fixed-step simulation
const timers = []; let clock = 0;
export const TALLY = {}; const tally = k => { TALLY[k] = (TALLY[k] || 0) + 1; };
function later(fn, ms = 0) { timers.push({ at: clock + ms / 1000, fn }); }
function runTimers(dt) { clock += dt; for (let i = 0; i < timers.length; i++) if (timers[i].at <= clock) { const t = timers.splice(i--, 1)[0]; try { t.fn(); } catch (err) { console.error(err); } } }
export const C = {
  active: false, world: null, party: [], enemies: [], projectiles: [], zones: [], echoes: [], teles: [], covers: [],
  arena: null, timeScale: 1, focus: 1, charges: 2, chargesMax: 2, combo: null, log: [], dmgWindow: [], tookWindow: [], enc: null,
  invoice: 0, pickTarget: null, chronoSel: null, t: 0,
};

let ringMesh = null, parryRing = null, selMarker = null, gridMesh = null;
function ensureFx() {
  if (ringMesh) return;
  ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0x6ff3ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false, toneMapped: false }));
  ringMesh.rotation.x = -Math.PI / 2; ringMesh.renderOrder = 10; ringMesh.visible = false; E.scene.add(ringMesh);
  const inner = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 40), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthTest: false, toneMapped: false }));
  inner.rotation.x = -Math.PI / 2; inner.renderOrder = 10; inner.visible = false; E.scene.add(inner); ringMesh.userData.inner = inner;
  parryRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false, toneMapped: false }));
  parryRing.rotation.x = -Math.PI / 2; parryRing.renderOrder = 10; parryRing.visible = false; E.scene.add(parryRing);
  const pin = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.52, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false, toneMapped: false }));
  pin.rotation.x = -Math.PI / 2; pin.renderOrder = 10; pin.visible = false; E.scene.add(pin); parryRing.userData.inner = pin;
  selMarker = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 6, 30), glowMat(0x6ff3ff, 2.5)); selMarker.rotation.x = Math.PI / 2; selMarker.visible = false; E.scene.add(selMarker);
}

// ---------- start / end ----------
export function startCombat(encId, world, leader, followers, center) {
  ensureFx();
  const enc = ENCOUNTERS[encId]; C.enc = { id: encId, ...enc };
  C.active = true; C.forgotten = new Set(); clearMemory(); C.world = world; C.t = 0; C.teas = 0; C.invoice = 0; C.combo = null; C.dmgWindow = []; C.tookWindow = [];
  const fx = skillFx('sirius'); C.chargesMax = 2 + (fx.charges || 0); C.charges = C.chargesMax; C.focus = 1;
  const cx = center?.x ?? leader.pos.x, cz = center?.z ?? leader.pos.z;
  const toward = angTo(cx, cz, leader.pos.x, leader.pos.z);
  C.arena = { x: cx, z: cz, size: enc.boss ? 26 : 20 };
  C.party = [leader, ...followers].filter(Boolean);
  for (const p of C.party) prepFighter(p);
  C.enemies = [];
  const yaw = toward + Math.PI;
  C.encScale = enc.scale || null; C.bossFight = !!enc.boss;
  enc.enemies.forEach(([type, ox, oz], idx) => {
    const def = ENEMIES[type];
    if (enc.fixed?.[idx]) { spawnEnemy(type, enc.fixed[idx][0], enc.fixed[idx][1]); return; }
    const c = Math.cos(yaw), s = Math.sin(yaw);
    let ex = cx + ox * c + oz * s, ez = cz - ox * s + oz * c;
    const g = world.groundAt(ex, ez, 20); if (g === -Infinity) { ex = cx + ox * 0.5; ez = cz + oz * 0.5; }
    spawnEnemy(type, ex, ez);
  });
  if (S.d.heat >= 3 && !enc.boss) spawnEnemy('enforcer', cx + 4, cz - 6);
  C.arena.tall = () => Math.max(0, ...C.enemies.filter(e => !e.dead).map(e => (e.rig?.height || 2) - 2.2));
  C.arena.actors = () => [...C.party, ...C.enemies].filter(a => !a.dead).map(a => a.pos);
  E.cam.mode = 'arena'; E.cam.arena = C.arena; E.cam.arenaYaw = toward;
  music(enc.music || 'combat'); intensity(1);
  UI.combatOn(true); UI.banner(enc.banner, enc.boss ? 'Boss' : 'Timeline Ribbon engaged');
  showGrid(true);
  if (!C.light) { C.light = new THREE.PointLight(0xe8e0c8, 0, 46, 1.2); E.scene.add(C.light); }
  C.light.position.set(cx, (C.party[0]?.pos.y || 0) + 11, cz); C.light.intensity = 22; if (C.light.parent !== E.scene) E.scene.add(C.light);
  C.result = null; // the last fight's verdict must not settle this one
  C.stopT = 0; C.lesson = null; if (enc.tutorial && !S.flag('tut_combat')) setLesson('move');
  bus.emit('combat-start', encId);
}

function prepFighter(p) {
  const st = statsFor(p.id); p.stats = st; p.maxHp = st.maxHp;
  const saved = S.d.chars[p.id];
  p.hp = saved.hp > 0 ? Math.min(saved.hp, st.maxHp) : Math.round(st.maxHp * 0.4);
  p.ap = 3; p.status = {}; p.stagger = 0; p.invuln = 0; p.dead = p.hp <= 0; p.hpHist = []; p.shield = 0;
  p.cdHeavy = 0; p.cdDodge = 0; p.isParty = true; p.speed = p.id === 'gomeisa' ? 5.4 : 4.4; p.ember = 0; p.pressure = 0; p.usedPlace = false; p.freeDodgeCd = 0;
}

// ---------- the guided first fight: one move at a time, and it waits for the player ----------
const LESSON = ['move', 'attack', 'guard', 'art1'];
function setLesson(step) {
  C.lesson = { step, t: C.t, walked: 0 };
  for (const e of C.enemies) { e.stagger = 0; if (step !== 'guard' && e.next) { e.next = null; removeTele(e); } }
  UI.lesson(step);
}
function learned(step) {
  const l = C.lesson; if (l?.step !== step || l.done) return;
  l.done = true; sfx('perfect'); UI.lessonDone();
  later(() => { if (!C.active || C.lesson !== l) return; const next = LESSON[LESSON.indexOf(step) + 1]; if (next) setLesson(next); else endLesson(); }, 900);
}
export function endLesson() { if (!C.lesson) return; C.lesson = null; S.setFlag('tut_combat'); UI.lesson('finish'); }
function lessonTick(dt) {
  const l = C.lesson, L = C.leader; if (!l || !L) return;
  if (l.step === 'move') { l.walked += Math.hypot(L.vel.x, L.vel.z) * dt; if (l.walked > 3) learned('move'); }
  else L.ap = Math.max(L.ap, l.step === 'art1' ? 4 : 2);
  // the parry lesson slows down as the baton comes in, and lights the button while the window is open
  if (l.step === 'guard' && !l.done) {
    const n = C.enemies.find(e => !e.dead && e.next && e.next.target === L)?.next; l.slow = !!n && n.left < 0.5;
    UI.lessonNow(!!n && n.left < diff().win + 0.12);
  } else l.slow = false;
}
// what an enemy may do during the lesson: only one of them, only the baton, only in the parry step
function lessonAction(e) {
  if (C.lesson.step !== 'guard' || C.lesson.done) return null;
  const L = C.leader, first = alive(C.enemies).sort((a, b) => dist(a.pos.x, a.pos.z, L.pos.x, L.pos.z) - dist(b.pos.x, b.pos.z, L.pos.x, L.pos.z))[0];
  return e === first ? e.def.actions.find(a => a.melee) : null;
}

export function spawnEnemy(type, x, z) {
  const def = ENEMIES[type];
  const e = new Fighter({ id: type + '_' + Math.floor(R() * 1e6), kind: 'enemy', model: def.model, x, z, radius: def.radius, speed: def.speed });
  const lvl1 = S.d.chars.sirius.lvl - 1;
  e.def = def; e.type = type; e.maxHp = Math.round(def.hp * (def.boss ? (1 + lvl1 * 0.06) * BOSS.hp * (def.tune?.hp || 1) * (0.55 + 0.15 * S.d.party.length) : C.bossFight ? 1 + lvl1 * 0.06 : (1 + lvl1 * ORD.hpLv) * ORD.hp * (def.tune?.hp || 1) * (C.encScale?.hp || 1) * (0.7 + 0.1 * S.d.party.length))); e.hp = e.maxHp; // a boss's adds keep the numbers the bosses were tuned with
  e.atk = def.atk * (def.boss ? BOSS.dmg * (def.tune?.dmg || 1) : C.bossFight ? 1 : (1 + lvl1 * ORD.dmgLv) * ORD.dmg * (def.tune?.dmg || 1) * (C.encScale?.dmg || 1)); e.def0 = def.def; e.next = null; e.cd = {}; e.disguised = !!def.disguise; e.revealed = {}; e.armor = 0; e.ruleActive = !!def.rule && !(def.ruleUnless && S.flag(def.ruleUnless));
  if (def.boss && type === 'gienah' && S.flag('gienah_collateral_broken')) e.ruleActive = false;
  if (def.startHp) e.hp = Math.round(e.maxHp * def.startHp);
  e.pos.y = C.world.groundAt(x, z, 20); if (e.pos.y === -Infinity) e.pos.y = 0;
  e.think = 0.4 + R() * 0.8; e.phase = 1;
  if (def.flying) e.root.position.y += 0;
  C.enemies.push(e); return e;
}

export function endCombat(victory) {
  C.wasStraight = C.enemies.some(e => STRAIGHT.has(e.type));
  C.lesson = null; UI.lesson(null); clearSparks();
  clearMemory(); C.forgotten = new Set();
  C.active = false; C.result = null; C.lastResult = victory ? 'win' : 'lose'; while (timers.length) { const t = timers.shift(); try { t.fn(); } catch {} }
  for (const e of C.enemies) e.dispose();
  for (const p of C.projectiles) E.scene.remove(p.mesh);
  for (const z of C.zones) if (z.mesh) E.scene.remove(z.mesh);
  for (const t of C.teles) E.scene.remove(t.mesh);
  for (const e of C.echoes) E.scene.remove(e.group);
  for (const c of C.covers) { E.scene.remove(c.mesh); const i = C.world.walls.indexOf(c.col); if (i >= 0) C.world.walls.splice(i, 1); }
  C.enemies = []; C.projectiles = []; C.zones = []; C.teles = []; C.echoes = []; C.covers = [];
  ringMesh.visible = false; ringMesh.userData.inner.visible = false; parryRing.visible = false; parryRing.userData.inner.visible = false; selMarker.visible = false;
  showGrid(false); if (C.light) C.light.intensity = 0;
  for (const p of C.party) { S.d.chars[p.id].hp = Math.max(victory ? Math.round(p.maxHp * 0.25) : 0, p.hp); p.state = 'idle'; p.lock = 0; p.status = {}; }
  E.cam.mode = 'follow'; C.timeScale = 1; intensity(0);
  UI.combatOn(false);
}

let covTex = null;
function coverTex() {
  if (covTex) return covTex; const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.strokeStyle = k.fillStyle = '#fff'; k.lineWidth = 5; k.globalAlpha = 0.18; k.beginPath(); k.roundRect(8, 8, 112, 112, 14); k.fill(); k.globalAlpha = 1;
  for (const [x, y, sx, sy] of [[10, 10, 1, 1], [118, 10, -1, 1], [10, 118, 1, -1], [118, 118, -1, -1]]) { k.beginPath(); k.moveTo(x + sx * 26, y); k.lineTo(x, y); k.lineTo(x, y + sy * 26); k.stroke(); }
  k.beginPath(); k.moveTo(64, 34); k.lineTo(88, 43); k.lineTo(88, 62); k.quadraticCurveTo(86, 84, 64, 95); k.quadraticCurveTo(42, 84, 40, 62); k.lineTo(40, 43); k.closePath(); k.stroke(); covTex = new THREE.CanvasTexture(c); return covTex;
}
function showGrid(on) {
  if (gridMesh) { E.scene.remove(gridMesh); gridMesh = null; }
  if (!on) return;
  const a = C.arena, g = new THREE.Group(), y = gY(C.world.groundAt(a.x, a.z, 20)), R0 = a.size * 0.62;
  // tactical tiles: chalk-thin rounded squares that fade out towards the edge of the fight
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(R0 * 2, R0 * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { r: { value: R0 } },
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float r; varying vec2 p; void main(){ vec2 c=abs(fract(p/2.)-.5)*2.; vec2 q=max(c-.80,0.); float d=length(q)-.12+min(max(c.x,c.y)-.80,0.); float w=fwidth(d)*1.3+.008; float l=smoothstep(w,0.,abs(d)); float in_=smoothstep(0.,-.02,d); float f=smoothstep(r,r*.45,length(p)); gl_FragColor=vec4(mix(vec3(.55,.8,.8),vec3(.95,.8,.5),step(.9,fract(sin(dot(floor(p/2.),vec2(12.9,78.2)))*43758.5))),(l*.2+in_*.03)*f); }' }));
  tiles.rotation.x = -Math.PI / 2; tiles.position.set(a.x, y + 0.03, a.z); tiles.renderOrder = 3; g.add(tiles);
  // shields painted beside anything that gives cover
  const coverM = new THREE.MeshBasicMaterial({ map: coverTex(), color: 0xbfe6f0, transparent: true, opacity: 0.38, depthWrite: false });
  for (const o of C.world.objects.values()) if (o.cover && o.state !== 'aged') {
    for (const [dx, dz] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), coverM); t.rotation.set(-Math.PI / 2, 0, E.cam.arenaYaw || 0); t.position.set(o.x + dx, gY(C.world.groundAt(o.x + dx, o.z + dz, 20)) + 0.05, o.z + dz); t.renderOrder = 4; g.add(t); }
  }
  E.scene.add(g); gridMesh = g;
}

// ---------- helpers ----------
const alive = list => list.filter(a => !a.dead);
const diff = () => DIFF[S.options.diff] || DIFF.standard;
function nearestEnemy(from, maxD = 99, coneDot = -2) {
  let best = null, bd = maxD;
  for (const e of alive(C.enemies)) {
    const d = dist(from.pos.x, from.pos.z, e.pos.x, e.pos.z) - e.radius;
    if (d > bd) continue;
    if (coneDot > -2) { const a = Math.abs(wrapAng(angTo(from.pos.x, from.pos.z, e.pos.x, e.pos.z) - from.rot)); if (Math.cos(a) < coneDot) continue; }
    best = e; bd = d;
  }
  return best;
}
export function currentTarget(p) { if (C.pickTarget && !C.pickTarget.dead) return C.pickTarget; return nearestEnemy(p, 99); }
function inZone(x, z, type) { return C.zones.find(zn => zn.type === type && dist(x, z, zn.x, zn.z) < zn.r); }
function standingIn(a) { return C.zones.find(zn => ['oil', 'water', 'sludge', 'ice'].includes(zn.type) && dist(a.pos.x, a.pos.z, zn.x, zn.z) < zn.r); }

function float(a, text, cls = '') { UI.float(a.pos.x, a.pos.y + (a.rig.height || 1.8) * (a.scale || 1) + 0.3, a.pos.z, text, cls); }

// ---------- damage ----------
export function hurtEnemy(e, base, o = {}) {
  if (e.dead) return 0;
  const def = e.def; let mult = 1; const tags = [];
  const el = o.elem || 'kinetic';
  if (def.weak.includes(el)) { mult *= 1.5; tags.push('WEAK'); e.revealed[el] = 'weak'; }
  if (def.resist.includes(el)) { mult *= 0.5; tags.push('RESIST'); e.revealed[el] = 'resist'; }
  if (o.from) {
    const ang = Math.abs(wrapAng(angTo(e.pos.x, e.pos.z, o.from.pos.x, o.from.pos.z) - e.rot));
    if (ang > 2.1) { mult *= 1.3; tags.push('BEHIND'); }
    if (def.frontShield && ang < 1.0 && !o.ignoreShield) { mult *= 1 - def.frontShield; tags.push('SHIELD'); }
  }
  if (e.staggered > 0) mult *= 1.6;
  if (o.from?.isParty) { const pf = o.from.stats?.fx || {}; if (o.from.ember > 0) mult *= 1 + (1 - o.from.hp / o.from.maxHp) * 0.9 + 0.15; if (pf.lowDmg && o.from.hp < o.from.maxHp / 2) mult *= 1 + pf.lowDmg; }
  if (e.type === 'keeper' && e.unlit > 0) mult *= 1.25;
  if (e.ruleActive && def.rule?.dr && !(def.rule.racket && !C.enemies.some(o => o !== e && !o.dead && o.type === e.type))) mult *= 1 - def.rule.dr;
  if (e.type === 'quiet_engine' && e.hushOff > 0) { mult *= 1.25; }
  if (e.status.marked) mult *= 1.3;
  if (e.armor) mult *= Math.pow(0.75, e.armor);
  if (e.shred > 0) mult *= 1.35;
  let dmg = Math.max(1, Math.round(base * mult * (1 - e.def0 / (e.def0 + 40)) * (0.95 + R() * 0.1)));
  if (e.disguised) e.disguised = false;
  e.hp -= dmg; if (C.lesson) e.hp = Math.max(e.hp, Math.ceil(e.maxHp * 0.45)); hitFlash(e.rig); e.hitTimer = 0.2; if (e.def.boss) { const k = 'dmg_' + (o.from ? (o.from === C.leader ? 'leader' : o.from.id || 'x') : 'other'); TALLY[k] = (TALLY[k] || 0) + dmg; }
  C.dmgWindow.push([C.t, dmg]);
  // Audit-Break: a hit while the enemy's card is in the red zone
  let broke = false;
  const strong = o.perfect || (o.stagger || 10) >= 30;
  const canBreak = e.def.boss || e.def.elite ? (o.from === C.leader && strong) : (o.from === C.leader || strong);
  if (canBreak && e.next && e.next.left <= RED && e.next.left > 0 && !o.noBreak && !e.next.def.special) {
    const fx = o.from?.stats?.fx || {};
    e.next = null; e.stagger += 35 * (1 + (fx.breakStagger || 0)); broke = true; tally(o.from === C.leader ? 'breakLeader' : 'breakAlly');
    sfx('break'); UI.flash(); float(e, 'AUDIT-BREAK', 'tag'); shake(0.4);
    if (o.from?.isParty) o.from.ap = Math.min(6, o.from.ap + 1);
  }
  if (!(e.staggerImmune > 0)) e.stagger += (o.stagger || 10) * (e.def.boss ? 0.32 : e.def.elite ? ORD.stagElite : ORD.stag);
  if (e.stagger >= 100 && e.staggered <= 0) { e.staggered = e.def.boss ? 4 : 4; e.staggerImmune = (e.def.boss ? 8 : 3) + e.staggered; e.stagger = 0; e.next = null; float(e, 'AUDITED', 'tag'); sfx('break'); }
  float(e, String(dmg), o.perfect ? 'perfect' : (tags.includes('WEAK') ? 'crit' : ''));
  if (tags.length && !broke) float(e, tags.join(' · '), 'tag');
  sfx(o.heavy ? 'heavy' : 'hit');
  if (o.status) applyStatus(e, o.status, o.statusT || 4);
  impact(e, o, el, broke);
  if (o.from === C.leader && !o.from.dead && !o.art) learned('attack');
  if (e.hp <= 0) killEnemy(e);
  return dmg;
}
// the weight of a blow: a beat of stillness, sparks off the far side, and a shove
const SPARK = { frost: 0x9fe8ff, ember: 0xff8a3a, shock: 0xa8c8ff, kinetic: 0xffd9a0 };
function impact(e, o, el, broke) {
  if (!o.from || o.noBreak) return; // burns and puddles tick quietly
  const big = o.perfect || o.heavy || broke || e.hp <= 0, dx = e.pos.x - o.from.pos.x, dz = e.pos.z - o.from.pos.z, d = Math.hypot(dx, dz) || 1;
  sparks(e.pos.x - dx / d * e.radius, e.pos.y + (e.rig.height || 1.8) * (e.scale || 1) * 0.6, e.pos.z - dz / d * e.radius, SPARK[el] || 0xffffff, big ? 20 : 9, dx / d, dz / d, big ? 1.35 : 1);
  if (o.from !== C.leader) return;
  hold(big ? 0.085 : 0.035); shake(big ? 0.22 : 0.08);
  if (!e.def.boss) { const k = big ? 3.2 : 1.4; e.vel.x += dx / d * k; e.vel.z += dz / d * k; }
}
const downLine = id => { const d = QUIPS[id]?.down; return d && !C.enemies.some(e => STRAIGHT.has(e.type)) ? d[Math.floor(Math.random() * d.length)] : null; };
function hold(t) { C.stopT = Math.max(C.stopT || 0, t); }
function killEnemy(e) {
  e.dead = true; e.state = 'down'; e.next = null; removeTele(e);
  later(() => { e.root.visible = false; if (e.blob) e.blob.visible = false; }, 900);
  const def = e.def;
  for (const p of C.party) S.do({ t: 'xp', char: p.id, n: def.xp }, 'combat');
  for (const id of S.d.reserve || []) S.do({ t: 'xp', char: id, n: def.xp }, 'combat');
  if (def.scrip) S.earn('scrip', def.scrip, 'combat');
  for (const [id, ch] of def.drops || []) if (R() < ch) dropLoot(id);
  bus.emit('enemy-down', e.type); bus.emit('quip', { kind: 'kill', who: C.leader?.id, foe: e.type });
}
function dropLoot(id) {
  if (id === 'lost_any') { const pool = ['lost_glove', 'lost_photo'].filter(i => !S.item(i) && !S.flag('got_' + i.slice(5))); if (!pool.length) return; id = pool[0]; S.setFlag('got_' + id.slice(5)); }
  if (id.startsWith('g_')) { S.do({ t: 'gem', id, n: 1 }, 'loot'); UI.toast(`Found: ${GEMS[id].name}`, 'cyan'); return; }
  S.give(id, 1, 'loot');
}
export function hurtParty(p, base, o = {}) {
  if (p.dead) return;
  let dmg = base * diff().dmg * (1 + (p.stats.fx.heatImmune ? 0 : S.d.heat * 0.05));
  if (p.guarding) dmg *= 0.5 * (1 - (p.stats.fx.guardDef || 0));
  const fx = p.stats.fx;
  if (fx.coverDef && nearCover(p)) dmg *= 1 - fx.coverDef;
  dmg = Math.max(1, Math.round(dmg * (1 - p.stats.def / (p.stats.def + 40))));
  if (p.shield > 0) { const a = Math.min(p.shield, dmg); p.shield -= a; dmg -= a; if (a) float(p, 'SHIELD', 'tag'); }
  if (fx.loyal) { const sr = C.party.find(x => x.id === 'sirius' && !x.dead); if (sr && sr !== p && dist(sr.pos.x, sr.pos.z, p.pos.x, p.pos.z) < 3) dmg = Math.round(dmg * (1 - fx.loyal)); }
  if (fx.secondPlace && !p.usedPlace && p.hp - dmg <= 0) { p.usedPlace = true; dmg = p.hp - 1; float(p, 'NOT YET', 'crit'); }
  if (C.lesson) { dmg = Math.max(0, Math.min(dmg, Math.floor(p.hp - p.maxHp * 0.6))); if (p === C.leader && C.lesson.step === 'guard') UI.lesson('guard', 'Nearly. Wait for the button to light up, then press it.'); }
  sparks(p.pos.x, p.pos.y + 1.2, p.pos.z, 0xff5a3a, 8); if (p === C.leader && !o.quiet) hold(0.05);
  p.hp -= dmg; tally('partyHit'); C.tookWindow.push([C.t, dmg]); hitFlash(p.rig); sfx('hurt'); float(p, String(dmg), 'ally');
  if (o.stagger && !p.guarding) { p.lock = Math.max(p.lock, 0.35); p.state = 'hit'; }
  if (o.status) applyStatus(p, o.status, 6);
  if (p === C.leader) { shake(0.35); if (p.hp > 0) bus.emit('quip', { kind: 'hurt', who: p.id }); }
  if (p.hp <= 0) { p.hp = 0; p.dead = true; p.state = 'down'; p.lock = 99; UI.toast(downLine(p.id) || `${CHARS[p.id].name} is down.`, 'red'); if (p.id === 'capella') swapFade(p, true); }
  else if (p.id === 'capella' && p.hp < p.maxHp * 0.3) swapFade(p, true);
}
function swapFade(p, on) { /* Capella's face thins to bone when her star fades */ if (p._faded === on) return; p._faded = on; setSkullFace(p.rig, on); }
export function nearCover(p) { for (const o of C.world.objects.values()) if (o.cover && o.state !== 'aged' && dist(p.pos.x, p.pos.z, o.x, o.z) < 2.4) return true; for (const c of C.covers) if (dist(p.pos.x, p.pos.z, c.x, c.z) < 2.4) return true; return false; }
function applyStatus(a, s, t) {
  if (a.isParty && s === 'forgotten' && a.stats?.fx?.remembers) return;
  a.status[s] = Math.max(a.status[s] || 0, t);
  if (s === 'jolt' && a.next) { a.next = null; removeTele(a); }
  if (s === 'frozen') { a.next = null; removeTele(a); }
  if (s === 'forgotten' && a.isParty) { const arts = CHARS[a.id].arts; a.forgot = arts[Math.floor(R() * arts.length)]; UI.toast(`${CHARS[a.id].name} has forgotten ${ARTS[a.forgot].name}.`, 'red'); }
  float(a, s.toUpperCase(), 'tag');
}

// ---------- enemy AI and the Ribbon ----------
function chooseAction(e) {
  const def = e.def; const acts = def.actions.filter(a => a.weight > 0 && !(e.cd[a.id] > 0) && (!a.phase || e.phase >= a.phase));
  if (e.type === 'gienah' && C.invoice >= 5) { C.invoice = 0; return def.actions.find(a => a.id === 'demand'); }
  if (e.type === 'gienah') { const living = alive(C.enemies).filter(x => x.type === 'unclaimed').length; for (let i = acts.length - 1; i >= 0; i--) if (acts[i].kind === 'summon' && living >= 2) acts.splice(i, 1); }
  if (e.type === 'reconciler' && e.wantAudit) { e.wantAudit = false; return def.actions.find(a => a.id === 'audit'); }
  let total = acts.reduce((s, a) => s + a.weight, 0), r = R() * total;
  for (const a of acts) { r -= a.weight; if (r <= 0) return a; }
  return acts[0];
}
function pickVictim(e) {
  const ps = alive(C.party); if (!ps.length) return null;
  if (R() < 0.6 && !C.leader.dead) return C.leader;
  ps.sort((a, b) => dist(e.pos.x, e.pos.z, a.pos.x, a.pos.z) - dist(e.pos.x, e.pos.z, b.pos.x, b.pos.z));
  return ps[0];
}
function updateEnemy(e, dt) {
  const def = e.def;
  for (const k of Object.keys(e.status)) { e.status[k] -= dt; if (e.status[k] <= 0) delete e.status[k]; }
  for (const k of Object.keys(e.cd)) e.cd[k] -= dt;
  if (e.shred > 0) e.shred -= dt;
  if (e.staggerImmune > 0) e.staggerImmune -= dt;
  if (e.tapeN > 0) e.tapeN = Math.max(0, e.tapeN - dt * 0.12);
  if (e.status.burn) { e.burnTick = (e.burnTick || 0) + dt; if (e.burnTick > 1) { e.burnTick = 0; hurtEnemy(e, 6, { elem: 'ember', noBreak: true, stagger: 2 }); } }
  if (e.hitTimer > 0) e.hitTimer -= dt;
  if (e.dead) { e.state = 'down'; e.animate(dt, 0); return; }
  if (e.staggered > 0) { e.staggered -= dt; e.state = e.rig.creature ? 'idle' : 'hit'; e.step(dt, C.world, { x: 0, z: 0 }); e.animate(dt, 0); return; }
  if (e.status.frozen) { e.animate(dt, 0); return; }
  if (e.held > 0) { e.held -= dt; e.state = e.rig.creature ? 'idle' : 'hit'; e.step(dt, C.world, { x: 0, z: 0 }); e.animate(dt, 0); return; }
  if (e.worry > 0) { e.worry -= dt; e.worryTick = (e.worryTick || 0) + dt; if (e.worryTick > 0.5) { e.worryTick = 0; hurtEnemy(e, 5 + (e.worryAtk || 0) * 0.25, { elem: 'kinetic', noBreak: true, stagger: 3 }); } if (e.next) e.next.left += dt * 0.3; }
  // boss phases
  if (def.boss) {
    const f = e.hp / e.maxHp;
    if (e.phase === 1 && f < 0.5) { e.phase = 2; UI.banner(def.name, 'Phase two'); sfx('break'); }
    if (e.phase === 2 && f < 0.2) { e.phase = 3; UI.banner(def.name, 'Final phase'); }
    if (e.type === 'reconciler') reconcilerRule(e, dt);
  }
  const ps = alive(C.party); if (!ps.length) { e.animate(dt, 0); return; }
  if (e.disguised && !C.enemies.some(o => o !== e && !o.dead && !o.disguised)) e.disguised = false;
  if (e.disguised) { const near = ps.some(p => dist(p.pos.x, p.pos.z, e.pos.x, e.pos.z) < def.disguise); if (!near) { e.state = 'idle'; e.animate(dt, 0); return; } e.disguised = false; float(e, '!', 'tag'); }
  // choose an action
  if (!e.next) {
    e.think -= dt;
    if (e.think <= 0) {
      const a = C.lesson ? lessonAction(e) : chooseAction(e); const target = C.lesson ? C.leader : pickVictim(e);
      if (a && target) {
        const fx = skillFx('algol'); const fore = S.d.party.includes('algol') && fx.foresight ? 0 : 0;
        let wind = a.windup * diff().wind * (e.phase >= 2 ? 0.85 : 1);
        if (C.lesson) wind = 2;
        if (e.status.dazzle) wind += 1.0;
        if (e.status.chill) wind *= 1.3;
        e.next = { def: a, left: wind, total: wind, target, locked: null };
        if (def.reverse && a.kind !== 'self' && a.kind !== 'summon') reverseStrike(e, e.next);
        if (a.cd) e.cd[a.id] = a.cd;
      }
      e.think = (0.3 + R() * 0.5) * (def.boss && e.phase >= 2 ? 0.6 : 1);
    }
  }
  let want = { x: 0, z: 0 };
  const n = e.next;
  if (n) {
    const tgt = n.target.dead ? pickVictim(e) : n.target; if (!tgt) { e.next = null; return; } n.target = tgt;
    n.left -= dt * (e.status.chill ? 0.75 : 1);
    const a = n.def; const d = dist(e.pos.x, e.pos.z, tgt.pos.x, tgt.pos.z);
    // lock aim in the red zone
    if (n.left <= RED && !n.locked) n.locked = { x: tgt.pos.x, z: tgt.pos.z, rot: angTo(e.pos.x, e.pos.z, tgt.pos.x, tgt.pos.z) };
    if (!n.locked) {
      e.face(tgt.pos.x, tgt.pos.z);
      if (a.melee || a.kind === 'cone' || a.kind === 'line') { const reach = (a.range || 2) * 0.8 + tgt.radius; if (d > reach) want = { x: (tgt.pos.x - e.pos.x) / d * e.speed, z: (tgt.pos.z - e.pos.z) / d * e.speed }; }
      else if (def.keep && d < def.keep - 1) want = { x: -(tgt.pos.x - e.pos.x) / d * e.speed * 0.7, z: -(tgt.pos.z - e.pos.z) / d * e.speed * 0.7 };
      else if (a.kind === 'circle' && a.at === 'self' && d > a.radius * 0.7) want = { x: (tgt.pos.x - e.pos.x) / d * e.speed, z: (tgt.pos.z - e.pos.z) / d * e.speed };
    } else e.wantRot = n.locked.rot;
    if (e.status.heavy) { want.x *= 0.5; want.z *= 0.5; }
    updateTele(e, n);
    e.state = n.left < 0.5 ? (e.type === 'automaton' || e.type === 'reconciler' ? 'stamp' : e.type === 'unclaimed' ? 'lunge' : 'attack') : (Math.hypot(want.x, want.z) > 0.2 ? 'walk' : 'idle');
    if (n.left <= 0) { resolveAction(e, n); e.next = null; removeTele(e); }
  } else {
    // drift to a comfortable range
    const tgt = ps[0]; const d = dist(e.pos.x, e.pos.z, tgt.pos.x, tgt.pos.z); e.face(tgt.pos.x, tgt.pos.z);
    const keep = def.keep || 2.2; if (d > keep + 1) want = { x: (tgt.pos.x - e.pos.x) / d * e.speed * 0.6, z: (tgt.pos.z - e.pos.z) / d * e.speed * 0.6 };
    e.state = 'idle';
  }
  // separation from other enemies
  for (const o of C.enemies) if (o !== e && !o.dead) { const d = dist(e.pos.x, e.pos.z, o.pos.x, o.pos.z), m = e.radius + o.radius + 0.2; if (d < m && d > 0.01) { want.x += (e.pos.x - o.pos.x) / d * 2; want.z += (e.pos.z - o.pos.z) / d * 2; } }
  // unstick: if it wants to move but can't, sidestep around whatever is in the way
  const wantSp = Math.hypot(want.x, want.z);
  if (e.side > 0) { e.side -= dt; want = { x: want.x * 0.3 + e.sideV.x, z: want.z * 0.3 + e.sideV.z }; }
  const ox = e.pos.x, oz = e.pos.z;
  const sp = e.step(dt, C.world, want, 18);
  if (wantSp > 1 && Math.hypot(e.pos.x - ox, e.pos.z - oz) < wantSp * dt * 0.25) { e.stuckT = (e.stuckT || 0) + dt; if (e.stuckT > 0.5) { e.stuckT = 0; e.side = 0.9; const s = R() < 0.5 ? 1 : -1; e.sideV = { x: -want.z / wantSp * e.speed * s, z: want.x / wantSp * e.speed * s }; } } else e.stuckT = 0;
  if (def.flying) { e.root.position.y = e.pos.y; }
  if (e.hitTimer > 0 && !def.boss && !e.rig.creature) e.state = 'hit'; // reel from the blow
  e.animate(dt, sp);
}

function teleMat() { return new THREE.MeshBasicMaterial({ color: 0xff3b2b, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }); }
function updateTele(e, n) {
  const a = n.def; if (a.kind === 'shot' || a.kind === 'summon' || a.kind === 'self') { if (!n.tele && a.kind === 'self') makeTele(e, n); return; }
  if (!n.tele) makeTele(e, n);
  const t = n.tele; const k = 1 - n.left / n.total;
  t.mesh.material.opacity = 0.12 + k * 0.38 + (n.left < RED ? Math.sin(C.t * 30) * 0.1 : 0);
  const gy = gY(C.world.groundAt(e.pos.x, e.pos.z, e.pos.y + 1)) + 0.06;
  if (a.kind === 'circle') { const p = a.at === 'self' ? e.pos : (n.locked || n.target.pos), r = a.radius * 0.7; let y = gy; for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const h = gY(C.world.groundAt(p.x + dx, p.z + dz, e.pos.y + 0.3)) + 0.06; if (h > y && h - gy < 0.8) y = h; } t.mesh.position.set(p.x, y, p.z); /* never hidden under a kerb */ t.inner.scale.setScalar(Math.max(0.01, k)); }
  else { t.mesh.position.set(e.pos.x, gy, e.pos.z); t.mesh.rotation.z = -(n.locked ? n.locked.rot : e.rot); t.inner.scale.set(1, Math.max(0.01, k), 1); }
}
function makeTele(e, n) {
  const a = n.def; let geo, inner;
  if (a.kind === 'circle') { geo = new THREE.CircleGeometry(a.radius, 40); inner = new THREE.Mesh(new THREE.RingGeometry(a.radius * 0.96, a.radius, 40), new THREE.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false })); }
  else if (a.kind === 'cone') { geo = new THREE.CircleGeometry(a.range, 24, Math.PI / 2 - a.angle / 2, a.angle); inner = new THREE.Mesh(new THREE.CircleGeometry(a.range, 24, Math.PI / 2 - a.angle / 2, a.angle), new THREE.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false })); }
  else if (a.kind === 'line') { geo = new THREE.PlaneGeometry(a.width, a.range); geo.translate(0, a.range / 2, 0); const ig = new THREE.PlaneGeometry(a.width, a.range); ig.translate(0, a.range / 2, 0); inner = new THREE.Mesh(ig, new THREE.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false })); }
  else if (a.kind === 'self') { geo = new THREE.RingGeometry(e.radius + 0.6, e.radius + 0.9, 40); inner = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.2, 8), new THREE.MeshBasicMaterial({ visible: false })); }
  const m = new THREE.Mesh(geo, teleMat()); m.rotation.x = -Math.PI / 2; m.renderOrder = 5; m.add(inner); inner.position.z = 0.01;
  E.scene.add(m); n.tele = { mesh: m, inner, owner: e }; C.teles.push(n.tele);
  if (a.kind === 'self') m.position.set(e.pos.x, 0.1, e.pos.z);
}
function removeTele(e) { const i = C.teles.findIndex(t => t.owner === e); if (i >= 0) { E.scene.remove(C.teles[i].mesh); C.teles.splice(i, 1); } }

function inShape(a, e, n, tx, tz) {
  const p = n.locked || n.target.pos;
  if (a.kind === 'circle') { const c = a.at === 'self' ? e.pos : p; return dist(tx, tz, c.x, c.z) < a.radius + 0.3; }
  const rot = n.locked ? n.locked.rot : e.rot;
  const dx = tx - e.pos.x, dz = tz - e.pos.z; const d = Math.hypot(dx, dz);
  if (a.kind === 'cone') { if (d > a.range + 0.4) return false; const ang = Math.abs(wrapAng(Math.atan2(dx, dz) - rot)); return ang < a.angle / 2 + 0.15; }
  if (a.kind === 'line') { const fx = Math.sin(rot), fz = Math.cos(rot); const along = dx * fx + dz * fz, side = Math.abs(-dx * fz + dz * fx); return along > -0.5 && along < a.range && side < a.width / 2 + 0.35; }
  return false;
}

function resolveAction(e, n) {
  const a = n.def; if (n.rev) return reverseResolve(e, n); if (e.def.boss) tally('bossResolved');
  if (a.kind === 'summon') { for (let i = 0; i < (a.count || 1); i++) spawnEnemy(a.spawn, e.pos.x + (i ? 2 : -2), e.pos.z + 1.5); float(e, a.name, 'tag'); return; }
  if (a.kind === 'self' && a.id === 'mend') { const hurt = alive(C.enemies).filter(o => o.hp < o.maxHp).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (hurt) { const h = Math.round(hurt.maxHp * 0.22); hurt.hp = Math.min(hurt.maxHp, hurt.hp + h); float(hurt, '+' + h, 'heal'); sfx('rewind'); } return; }
  if (a.kind === 'self' && a.id === 'rehush') { e.hushOff = 0; float(e, 'THE HUSH RETURNS', 'tag'); sfx('warp'); return; }
  if (a.kind === 'self') { if (a.id === 'audit') { e.armor = Math.min(3, (e.armor || 0) + 1); e.rig.balance = clamp((e.rig.balance || 0) + 0.6, -1, 1); UI.banner('Reconciled', `Officer Zuben balanced the books. Armour ${e.armor}/3`); sfx('stamp'); C.dmgWindow = []; } return; }
  if (a.kind === 'shot') { const count = a.count || 1; for (let i = 0; i < count; i++) later(() => !e.dead && C.active && fireShot(e, n.target, a), i * 220); return; }
  if (a.kind === 'line') { const rot = n.locked ? n.locked.rot : e.rot; e.vel.x = Math.sin(rot) * a.range * 3; e.vel.z = Math.cos(rot) * a.range * 3; if (e.type === 'rigel') e.lineT = 0.8; }
  if (e.type === 'automaton' || e.type === 'reconciler') { shake(0.5); sfx('stamp'); }
  if (a.id === 'demand') { shake(1); sfx('crash'); }
  for (const p of alive(C.party)) {
    if (!inShape(a, e, n, p.pos.x, p.pos.z)) continue;
    defendOrHit(p, e, a);
  }
}
function defendOrHit(p, e, a) {
  if (e.def.boss) tally(p.invuln > 0 ? 'dodged' : 'bossHitAttempt');
  if (p.invuln > 0) { float(p, p.slipT > 0 ? 'SLIP' : 'DODGED', 'tag'); if (p.slipT > 0) { p.ap = Math.min(6, p.ap + 1); sfx('perfect'); } return; }
  const win = diff().win + (e.def.boss ? 0.04 : 0.1);
  const parried = (C.t - p.guardT) < win + 0.06 || (S.options.autoparry && p === C.leader && R() < 0.75);
  if (parried && a.kind !== 'circle') {
    const fx = p.stats.fx; p.ap = Math.min(6, p.ap + 1 + (fx.parryAp || 0)); sfx('parry'); float(p, 'PARRY', 'perfect'); UI.flash(0.35);
    sparks((p.pos.x + e.pos.x) / 2, p.pos.y + 1.3, (p.pos.z + e.pos.z) / 2, 0xfff0c0, 26, 0, 0, 1.4); if (p === C.leader) { hold(0.1); shake(0.25); learned('guard'); bus.emit('quip', { kind: 'parry', who: p.id }); }
    e.stagger += 22; const d = dist(e.pos.x, e.pos.z, p.pos.x, p.pos.z) || 1;
    e.vel.x += (e.pos.x - p.pos.x) / d * 9; e.vel.z += (e.pos.z - p.pos.z) / d * 9;
    checkShoveHazard(e); return;
  }
  if (parried && a.kind === 'circle') { float(p, 'TOO BIG TO PARRY', 'tag'); }
  hurtParty(p, e.atk * (a.dmg || 1), { stagger: a.stagger, status: a.status });
}
function checkShoveHazard(e) {
  later(() => { if (!C.active) return; const z = C.zones.find(zn => ['fire'].includes(zn.type) && dist(e.pos.x, e.pos.z, zn.x, zn.z) < zn.r); if (z) { hurtEnemy(e, 30, { elem: 'ember', status: 'burn', noBreak: true }); float(e, 'SHOVED INTO FIRE', 'tag'); } }, 300);
}

function fireShot(e, target, a) {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), glowMat(a.status === 'forgotten' ? 0x9fffd0 : 0xff8a5a, 2.6));
  const y = e.pos.y + (e.def.flying ? 1.4 : 1.2);
  m.position.set(e.pos.x, y, e.pos.z); E.scene.add(m);
  const d = dist(e.pos.x, e.pos.z, target.pos.x, target.pos.z) || 1;
  C.projectiles.push({ mesh: m, owner: e, target, a, vx: (target.pos.x - e.pos.x) / d * a.speed, vz: (target.pos.z - e.pos.z) / d * a.speed, life: 3.5, y, hostile: true });
  sfx('whiff');
}
export function fireAllyShot(p, target, dmg, elem, color = 0xffd36b, opts = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), glowMat(color, 2.4));
  const y = p.pos.y + 1.3; m.position.set(p.pos.x, y, p.pos.z); E.scene.add(m);
  const d = dist(p.pos.x, p.pos.z, target.pos.x, target.pos.z) || 1;
  C.projectiles.push({ mesh: m, owner: p, target, vx: (target.pos.x - p.pos.x) / d * 16, vz: (target.pos.z - p.pos.z) / d * 16, life: 2, y, hostile: false, dmg, elem, opts });
}
function updateProjectiles(dt) {
  for (let i = C.projectiles.length - 1; i >= 0; i--) {
    const pr = C.projectiles[i]; pr.life -= dt;
    const tg = pr.target;
    if (tg && !tg.dead && pr.hostile && pr.a.homing) { const d = dist(pr.mesh.position.x, pr.mesh.position.z, tg.pos.x, tg.pos.z) || 1; const sp = Math.hypot(pr.vx, pr.vz); pr.vx += ((tg.pos.x - pr.mesh.position.x) / d * sp - pr.vx) * pr.a.homing * dt; pr.vz += ((tg.pos.z - pr.mesh.position.z) / d * sp - pr.vz) * pr.a.homing * dt; }
    pr.mesh.position.x += pr.vx * dt; pr.mesh.position.z += pr.vz * dt; pr.mesh.rotation.y += dt * 8;
    // blocked by cover
    let blocked = false;
    for (const b of C.world.walls) if (b.y1 - b.y0 >= 0.9 && b.y1 > pr.y - 0.5 && pr.mesh.position.x > b.minX && pr.mesh.position.x < b.maxX && pr.mesh.position.z > b.minZ && pr.mesh.position.z < b.maxZ && b.y0 < pr.y) { blocked = true; break; }
    let done = blocked || pr.life <= 0;
    if (!done) {
      if (pr.hostile) {
        for (const p of alive(C.party)) if (dist(pr.mesh.position.x, pr.mesh.position.z, p.pos.x, p.pos.z) < p.radius + 0.35) {
          // parry reflects
          const win = diff().win + 0.12;
          if (pr.a.parryReflect && (C.t - p.guardT) < win + 0.08) {
            pr.hostile = false; pr.vx *= -1.4; pr.vz *= -1.4; pr.target = pr.owner; pr.dmg = pr.owner.atk * 2.5; pr.elem = 'kinetic'; pr.reflected = true; pr.life = 2;
            sfx('parry'); float(p, 'RETURNED TO SENDER', 'perfect'); p.ap = Math.min(6, p.ap + 1); UI.flash(0.3); break;
          }
          if (p.invuln > 0) { float(p, 'DODGED', 'tag'); done = true; break; }
          hurtParty(p, pr.owner.atk * pr.a.dmg, { status: pr.a.status }); done = true; break;
        }
      } else {
        for (const e of alive(C.enemies)) if (dist(pr.mesh.position.x, pr.mesh.position.z, e.pos.x, e.pos.z) < e.radius + 0.35) { hurtEnemy(e, pr.dmg, { elem: pr.elem, from: pr.owner, stagger: pr.reflected ? 35 : 8, ...(pr.opts || {}) }); if (pr.reflected) float(e, 'RETURNED', 'tag'); done = true; break; }
      }
    }
    if (done) { E.scene.remove(pr.mesh); C.projectiles.splice(i, 1); if (blocked) sfx('hit', 0.4); }
  }
}

// ---------- the Reconciler's rule: balanced books ----------
function reconcilerRule(e, dt) {
  const now = C.t; C.dmgWindow = C.dmgWindow.filter(([t]) => now - t < 10); C.tookWindow = C.tookWindow.filter(([t]) => now - t < 10);
  const dealt = C.dmgWindow.reduce((s, [, d]) => s + d, 0), took = C.tookWindow.reduce((s, [, d]) => s + d, 0);
  e.rig.balance = clamp((dealt - took) / 300, -1, 1);
  if (!e.next && (e.armor || 0) < 3 && dealt > took * 3 + 140) e.wantAudit = true;
}

// ---------- party actions ----------
export function partyAct(p, act, opts = {}) {
  if (!C.active || p.dead || p.lock > 0.05 && !['guard', 'dodge'].includes(act)) return false;
  if (C.forgotten?.has(act) && !p.stats.fx.remembers) return fail(p, `${CHARS[p.id].name} can't remember how that goes. Find the memory before Maia does.`);
  const cost = { attack: 1, heavy: 2, dodge: 1, burst: 3, rewind: 2, age: 2, item: 1, art1: 0, art2: 0 }[act] ?? 0;
  if (act === 'guard') { p.guardT = C.t; p.state = 'guard'; p.guarding = true; p.guardHold = 0.35; sfx('whiff', 0.3); return true; }
  if (act === 'dodge') {
    const free = p.stats.fx.freeDodge && !(p.freeDodgeCd > 0);
    if (p.cdDodge > 0 || (p.ap < 1 && !free)) return fail(p, 'No AP');
    if (free) p.freeDodgeCd = 4; else p.ap -= 1; p.cdDodge = 0.45; p.invuln = 0.28; p.slipT = 0; p.lock = 0.25; p.state = 'dodge';
    const mv = opts.dir || { x: Math.sin(p.rot), z: Math.cos(p.rot) }; p.vel.x = mv.x * 13; p.vel.z = mv.z * 13; sfx('dodge');
    // Slip: dodging just before an incoming hit
    for (const e of alive(C.enemies)) if (e.next && e.next.left < 0.18 && inShape(e.next.def, e, e.next, p.pos.x, p.pos.z)) p.slipT = 0.3;
    return true;
  }
  if (act === 'attack') return doAttack(p);
  if (act === 'heavy') return doHeavy(p);
  if (act === 'art1' || act === 'art2') return doArt(p, CHARS[p.id].arts[act === 'art1' ? 0 : 1], opts);
  if (act === 'burst') return doBurst(p);
  if (act === 'rewind' || act === 'age') return doChrono(p, act);
  if (act === 'item') return doItem(p);
  if (act === 'contradict') return doContradict(p);
  return false;
}
function fail(p, msg) { if (p === C.leader) { UI.toast(msg, 'red'); sfx('wrong'); } return false; }

function doAttack(p) {
  const st = p.stats; const fx = st.fx;
  // timing ring: a press inside the window chains a Perfect hit and refunds AP
  let perfect = false, comboN = 1;
  if (C.combo && C.combo.owner === p) {
    const t = C.t - C.combo.t0, perfectAt = 0.48, w = diff().win + (fx.perfect || 0);
    if (t < 1.0) { comboN = C.combo.n + 1; if (Math.abs(t - perfectAt) <= w) perfect = true; }
  }
  if (comboN > 3) comboN = 1;
  if (!perfect && p.ap < 1) return fail(p, 'No AP');
  if (!perfect) p.ap -= 1;
  const tgt = nearestEnemy(p, st.reach + 2.5, 0.2) || nearestEnemy(p, st.reach + 1.2);
  if (fx.firstPerfect && tgt && !tgt.hitOnce) perfect = true;
  p.lock = 0.32; p.state = 'attack'; p.rig.animT = 0; sfx('whiff');
  if (tgt) { p.face(tgt.pos.x, tgt.pos.z); p.rot = angTo(p.pos.x, p.pos.z, tgt.pos.x, tgt.pos.z); }
  const w = st.weapon;
  later(() => {
    if (!C.active || p.dead) return;
    let target = tgt && !tgt.dead && dist(p.pos.x, p.pos.z, tgt.pos.x, tgt.pos.z) - tgt.radius <= st.reach + 0.6 ? tgt : null;
    if (w?.ranged && tgt && !tgt.dead && dist(p.pos.x, p.pos.z, tgt.pos.x, tgt.pos.z) < 14) { fireAllyShot(p, tgt, st.atk * (perfect ? 1.5 : 1) * (1 + (fx.penDmg || 0)), weaponElem(p.id), 0x1a1a1a, { perfect }); target = null; }
    if (target) {
      target.hitOnce = true;
      let mult = (perfect ? 1.5 : 1) * (comboN === 3 ? 1.25 : 1);
      if (S.d.chars[p.id].weapon === 'w_lamp_jolt') { p.hitCount = (p.hitCount || 0) + 1; }
      const opts = { elem: weaponElem(p.id), from: p, perfect, stagger: comboN === 3 ? 22 : 12 };
      if (w?.freezeHit && target.next) { target.next.left += 0.6; float(target, 'FROZEN AP', 'tag'); }
      if (w?.every3 && p.hitCount % 3 === 0) opts.status = 'jolt';
      hurtEnemy(target, st.atk * mult, opts);
      if (perfect) { sfx('perfect'); p.ap = Math.min(6, p.ap + 1); C.focus = Math.min(1, C.focus + 0.15); }
      terrainReact(target, opts.elem);
    } else if (!w?.ranged) float(p, 'MISS: OUT OF REACH', 'tag');
  }, 150);
  C.combo = { owner: p, t0: C.t + 0.0, n: comboN, target: tgt };
  if (comboN === 3) C.combo = null;
  return true;
}
function doHeavy(p) {
  if (p.ap < 2) return fail(p, 'Heavy needs 2 AP');
  p.ap -= 2; p.lock = 0.6; p.state = 'heavy'; p.rig.animT = 0; C.combo = null;
  const st = p.stats, tgt = nearestEnemy(p, st.reach + 2.5, 0.1) || nearestEnemy(p, st.reach + 1);
  if (tgt) p.rot = angTo(p.pos.x, p.pos.z, tgt.pos.x, tgt.pos.z);
  later(() => {
    if (!C.active || p.dead) return;
    const fx = st.fx;
    const hitPos = { x: p.pos.x + Math.sin(p.rot) * 1.4, z: p.pos.z + Math.cos(p.rot) * 1.4 };
    for (const e of alive(C.enemies)) if (dist(hitPos.x, hitPos.z, e.pos.x, e.pos.z) < 1.4 + e.radius + (p.id === 'sirius' ? 0.8 : 0)) { hurtEnemy(e, st.atk * 2.2 * (1 + (fx.heavyDmg || 0)), { elem: weaponElem(p.id), from: p, heavy: true, stagger: 30 }); terrainReact(e, weaponElem(p.id)); }
    shake(0.3); makeEcho(p);
  }, 420);
  return true;
}
function makeEcho(p) {
  const e = echoMesh(p); e.group.position.copy(p.pos); e.group.rotation.y = p.rot;
  C.echoes = C.echoes.filter(x => { if (x.owner === p) { E.scene.remove(x.group); return false; } return true; });
  C.echoes.push({ owner: p, x: p.pos.x, z: p.pos.z, t: 6, group: e.group, mat: e.mat });
  float(p, 'TIME-ECHO', 'tag');
}
function echoFor(p, tx, tz) { return C.echoes.find(ec => ec.owner !== p && !ec.owner.dead && (dist(p.pos.x, p.pos.z, ec.x, ec.z) < 2.6 || (tx !== undefined && dist(tx, tz, ec.x, ec.z) < 2.6))); }

function doArt(p, artId, opts = {}) {
  const art = ARTS[artId]; if (!art) return false;
  if (p.forgot === artId && p.status.forgotten) return fail(p, `${CHARS[p.id].name} can't remember how.`);
  if (p.ap < art.ap) return fail(p, `${art.name} needs ${art.ap} AP`);
  if (inHush(p)) return fail(p, `The hush: ${CHARS[p.id].name} can't remember how ${art.name} goes.`);
  const tgt = opts.target || currentTarget(p);
  p.ap -= art.ap; p.lock = 0.45; p.state = 'cast'; p.rig.animT = 0;
  if (tgt) p.rot = angTo(p.pos.x, p.pos.z, tgt.pos.x, tgt.pos.z);
  const echo = echoFor(p, tgt?.pos.x, tgt?.pos.z);
  float(p, art.name.toUpperCase(), 'tag');
  later(() => {
    if (!C.active || p.dead) return;
    runArt(p, artId, tgt, 1); if (p === C.leader && artId === CHARS[p.id].arts[0]) learned('art1');
    if (echo) doubleExposure(p, echo, artId, tgt);
  }, 260);
  return true;
}
function runArt(p, artId, tgt, mult, from = p) {
  const st = p.stats, fx = st.fx;
  switch (artId) {
    case 'hook_haul': {
      if (!tgt || tgt.dead) return;
      const d = dist(from.pos.x, from.pos.z, tgt.pos.x, tgt.pos.z); if (d > 8.5) { float(p, 'TOO FAR', 'tag'); return; }
      if (!tgt.def.big) { const k = Math.max(0, d - 1.6); tgt.vel.x += (from.pos.x - tgt.pos.x) / d * k * 4.5; tgt.vel.z += (from.pos.z - tgt.pos.z) / d * k * 4.5; }
      hurtEnemy(tgt, st.atk * 0.8 * mult, { elem: 'kinetic', from, stagger: (35 + (fx.haulStagger || 0)) * mult });
      sfx('heavy'); break;
    }
    case 'signal_flash': {
      const wide = fx.flashWide ? 1.6 : 1.1; sfx(fx.flashShock ? 'shock' : 'burst'); UI.flash(0.2);
      for (const e of alive(C.enemies)) { const dx = e.pos.x - from.pos.x, dz = e.pos.z - from.pos.z, d = Math.hypot(dx, dz); const ang = Math.abs(wrapAng(Math.atan2(dx, dz) - from.rot)); if (d < 7 && ang < wide / 2 + 0.3) { const el = fx.flashShock ? 'shock' : 'kinetic'; hurtEnemy(e, st.atk * 1.2 * mult, { elem: el, from, stagger: 15, status: 'dazzle', statusT: fx.flashWide ? 6 : 4 }); for (const k of [...e.def.weak, ...e.def.resist]) e.revealed[k] = e.def.weak.includes(k) ? 'weak' : 'resist'; if (fx.flashShock) terrainReact(e, 'shock'); } }
      break;
    }
    case 'rivet_volley': {
      if (!tgt) return; const n = 3 + (fx.rivets || 0);
      for (let i = 0; i < n; i++) later(() => C.active && !tgt.dead && fireAllyShot(from, tgt, st.atk * 0.6 * mult, fx.rivets && i % 2 ? 'ember' : 'kinetic', 0xffb04a, fx.rivets && i % 2 ? { status: 'burn' } : {}), i * 90);
      sfx('hit'); break;
    }
    case 'scaffold': {
      const x = from.pos.x + Math.sin(from.rot) * 1.6, z = from.pos.z + Math.cos(from.rot) * 1.6;
      const m = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 0.4), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.7, metalness: 0.4, wireframe: false }));
      m.position.set(x, from.pos.y + 1, z); m.rotation.y = from.rot; E.scene.add(m);
      const horiz = Math.abs(Math.cos(from.rot)) > 0.7;
      const col = { minX: x - (horiz ? 1.5 : 0.25), maxX: x + (horiz ? 1.5 : 0.25), minZ: z - (horiz ? 0.25 : 1.5), maxZ: z + (horiz ? 0.25 : 1.5), y0: from.pos.y - 0.1, y1: from.pos.y + 2 };
      C.world.walls.push(col); C.covers.push({ mesh: m, col, x, z, t: fx.scaffold ? 24 : 12 }); sfx('stamp'); break;
    }
    case 'red_tape': {
      if (!tgt || tgt.dead) return;
      const add = +((fx.tape ? 3 : 2) * mult * Math.pow(tgt.def.boss ? 0.5 : 0.7, tgt.tapeN || 0)).toFixed(1); tgt.tapeN = (tgt.tapeN || 0) + 1;
      if (add < 0.3) { float(tgt, 'TAPE IGNORED', 'tag'); break; }
      if (tgt.next) { tgt.next.left += add; tgt.next.total += add; float(tgt, `RED TAPE +${add}s`, 'tag'); } else { tgt.think += add; float(tgt, 'RED TAPE', 'tag'); }
      if (fx.tapeStagger && tgt.staggered > 0) tgt.staggered += 2;
      sfx('stamp'); break;
    }
    case 'seize': {
      if (!tgt || tgt.dead) return; const d = dist(from.pos.x, from.pos.z, tgt.pos.x, tgt.pos.z); if (d > 4.5 + tgt.radius) { float(p, 'TOO FAR TO SERVE', 'tag'); return; }
      if (tgt.next && !tgt.next.def.special) { tgt.next = null; removeTele(tgt); }
      hurtEnemy(tgt, st.atk * 0.7 * mult, { elem: 'kinetic', from, stagger: 45 * mult, noBreak: true });
      if (fx.seizeShred) tgt.shred = 6; float(tgt, 'SEIZED', 'tag'); sfx('stamp'); break;
    }
    case 'kpi': {
      if (!tgt || tgt.dead) return; applyStatus(tgt, 'marked', 8 + (fx.kpiLong || 0)); float(tgt, 'QUARTERLY TARGET', 'crit'); sfx('level');
      if (fx.kpiAp) for (const a of alive(C.party)) a.ap = Math.min(6, a.ap + 1); break;
    }
    case 'grapple': {
      if (!tgt || tgt.dead) return; const d = dist(from.pos.x, from.pos.z, tgt.pos.x, tgt.pos.z); if (d > 3 + tgt.radius) { float(p, 'OUT OF REACH', 'tag'); return; }
      if (tgt.next && !tgt.next.def.special) { tgt.next = null; removeTele(tgt); }
      tgt.held = (tgt.def.boss ? 0.9 : 1.6) + (fx.grappleLong || 0); float(p, 'I DO BEG YOUR PARDON', 'tag');
      hurtEnemy(tgt, st.atk * 0.9 * mult, { elem: 'kinetic', from, stagger: 40 * mult, noBreak: true });
      if (fx.grappleThrow && !tgt.def.big) later(() => { if (!C.active || tgt.dead) return; tgt.vel.x += Math.sin(from.rot) * 9; tgt.vel.z += Math.cos(from.rot) * 9; for (const o of alive(C.enemies)) if (o !== tgt && dist(o.pos.x, o.pos.z, tgt.pos.x, tgt.pos.z) < 2.2) hurtEnemy(o, st.atk * 1.2, { elem: 'kinetic', from, stagger: 30 }); }, 500);
      sfx('heavy'); break;
    }
    case 'last_ember': {
      p.ember = 8 + (fx.emberLong || 0); float(p, 'EMBERS', 'crit'); sfx('burst');
      if (fx.emberHeal) later(() => { if (!C.active) return; for (const a of alive(C.party)) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * fx.emberHeal); }, p.ember * 1000);
      break;
    }
    case 'pressure_bolt': {
      if (!tgt) return; p.pressure = (p.pressure || 0) + 1;
      fireAllyShot(from, tgt, st.atk * 1.05 * (1 + (fx.boltDmg || 0)) * mult, 'shock', 0xffe28a, {});
      float(p, `PRESSURE ${p.pressure}`, 'tag'); sfx('shock');
      if (p.pressure >= 5) later(() => overload(p), 300);
      break;
    }
    case 'vent': {
      const pr = p.pressure || 0, r = 3.4 + (fx.ventWide || 0); p.pressure = 0; sfx('burst'); UI.flash(0.15);
      ringFx(from.pos.x, from.pos.z, r, 0xffe28a);
      for (const e of alive(C.enemies)) if (dist(e.pos.x, e.pos.z, from.pos.x, from.pos.z) < r + e.radius) hurtEnemy(e, st.atk * (0.6 + 0.45 * pr) * (fx.eruption && pr >= 5 ? 2 : 1) * mult, { elem: 'shock', from, stagger: 12 + 14 * pr, status: fx.ventChill && pr >= 3 ? 'chill' : null });
      break;
    }
    case 'worry': {
      if (!tgt || tgt.dead) return; const d = dist(from.pos.x, from.pos.z, tgt.pos.x, tgt.pos.z); if (d > 3 + tgt.radius) { float(p, 'TOO FAR (HE TRIED)', 'tag'); return; }
      tgt.worry = 4 + (fx.worryShred ? 1 : 0); tgt.worryAtk = st.atk; if (fx.worryShred) tgt.shred = 5;
      hurtEnemy(tgt, st.atk * 0.7 * mult, { elem: 'kinetic', from, stagger: 30 * mult }); float(tgt, 'WORRIED', 'tag'); sfx('hit'); break;
    }
    case 'fetch': {
      const L = C.leader && !C.leader.dead ? C.leader : p; L.ap = Math.min(6, L.ap + 2); float(L, '+2 AP', 'heal'); sfx('pickup');
      if (fx.fetchDazzle && tgt) for (const e of alive(C.enemies)) if (dist(e.pos.x, e.pos.z, tgt.pos.x, tgt.pos.z) < 4) applyStatus(e, 'dazzle', 3);
      if (fx.fetchTea && R() < 0.33) { S.give('tea', 1, 'fetch'); float(p, 'FOUND A TEA', 'heal'); }
      break;
    }
    case 'receipt': {
      const ally = alive(C.party).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (!ally) return;
      const past = ally.hpHist.length ? Math.max(...ally.hpHist.map(h => h[1])) : ally.hp;
      const to = Math.min(ally.maxHp, Math.max(ally.hp + ally.maxHp * 0.15 * mult, past));
      float(ally, `+${Math.round(to - ally.hp)}`, 'heal'); ally.hp = to; if (fx.receiptCleanse) ally.status = {}; sfx('rewind'); break;
    }
  }
}
function overload(p) {
  if (!C.active || p.dead) return; const fx = p.stats.fx; p.pressure = 0;
  UI.banner('Overload', `${CHARS[p.id].name} lets the pressure go all at once.`); sfx('crash'); shake(0.7); ringFx(p.pos.x, p.pos.z, 4.5, 0xff8a4a);
  for (const e of alive(C.enemies)) if (dist(e.pos.x, e.pos.z, p.pos.x, p.pos.z) < 4.5 + e.radius) hurtEnemy(e, p.stats.atk * 2.6, { elem: 'shock', from: p, stagger: 60 });
  if (!fx.safeOverload) hurtParty(p, p.maxHp * 0.12 / diff().dmg, {});
}
function ringFx(x, z, r, color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.92, r, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthTest: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.12, z); E.scene.add(m);
  let t = 0; const fade = () => { t += 0.05; m.material.opacity = 0.8 * (1 - t / 0.6); if (t >= 0.6) E.scene.remove(m); else later(fade, 50); }; later(fade, 50);
}
function doubleExposure(p, echo, artId, tgt) {
  const key = pairKey(p.id, echo.owner.id), combo = DOUBLE[key];
  const score = S.grudgeScore(p.id, echo.owner.id);
  const variant = score < 0 ? 'hostile' : 'friendly';
  const name = combo ? combo[variant].name : 'Double Exposure';
  UI.banner('Double Exposure', name); sfx('break'); UI.flash(0.4);
  runArt(p, artId, tgt, variant === 'hostile' ? 1.5 : 1, { ...echo.owner, pos: new THREE.Vector3(echo.x, echo.owner.pos.y, echo.z), rot: echo.owner.rot, stats: p.stats });
  if (tgt && !tgt.dead) {
    if (variant === 'hostile') { tgt.shred = 8; float(tgt, 'ARMOUR SHRED', 'tag'); if (key === 'capella|sirius') { const s = C.party.find(x => x.id === 'sirius'); if (s) { s.lock = 1; s.state = 'hit'; float(s, 'KNOCKED DOWN', 'tag'); } } if (key === 'algol|capella') { const c = C.party.find(x => x.id === 'capella'); if (c) c.ap = Math.max(0, c.ap - 1); } }
    else { for (const a of [p, echo.owner]) { a.shield = 30; a.ap = Math.min(6, a.ap + (key === 'capella|sirius' ? 2 : 1)); } if (key === 'algol|capella') runArt(p, 'red_tape', tgt, 1); }
  }
  E.scene.remove(echo.group); C.echoes.splice(C.echoes.indexOf(echo), 1);
  bus.emit('double', { key, variant });
}
function doBurst(p) {
  if (p.ap < 3) return fail(p, 'Stellar Burst needs 3 AP');
  const tgt = currentTarget(p); if (!tgt) return false;
  if (inHush(p)) return fail(p, 'The hush swallows the Stellar Burst.');
  p.ap -= 3; p.lock = 0.5; p.state = 'cast'; p.rig.animT = 0;
  const syn = synergyOf(p.id), el = weaponElem(p.id), fx = p.stats.fx;
  const name = syn ? syn.name : (S.d.chars[p.id].gems.find(Boolean) ? GEMS[S.d.chars[p.id].gems.find(Boolean)].burst : 'Kinetic Burst');
  float(p, name.toUpperCase(), 'tag');
  later(() => {
    if (!C.active) return; const c = tgt.pos.clone(); UI.flash(0.25); sfx('burst');
    burstFx(c, el);
    for (const e of alive(C.enemies)) if (dist(c.x, c.z, e.pos.x, e.pos.z) < 3.5 + e.radius) {
      let mult = 2.0, stag = 30;
      if (syn?.key === 'g_antares|g_vega' && standingIn(e)) { mult *= 2 * (1 + (fx.synergy || 0)); stag = 70; float(e, 'THERMAL SHOCK', 'crit'); }
      if (syn?.key === 'g_rigel|g_vega' && e.status.chill) applyStatus(e, 'frozen', 2);
      if (syn?.key === 'g_antares|g_rigel') { applyStatus(e, 'burn', 4); applyStatus(e, 'jolt', 0.2); }
      hurtEnemy(e, p.stats.atk * mult, { elem: el, from: p, stagger: stag, status: el === 'frost' ? 'chill' : el === 'ember' ? 'burn' : el === 'shock' ? 'jolt' : null });
      terrainReact(e, el);
    }
  }, 380);
  return true;
}
function burstFx(c, el) {
  const col = { frost: 0x9fe8ff, ember: 0xff7a2a, shock: 0xa0c8ff, kinetic: 0xffe0a0 }[el] || 0xffffff;
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false }));
  m.position.copy(c); m.position.y += 0.8; E.scene.add(m);
  let t = 0; const iv = setInterval(() => { t += 0.03; m.scale.setScalar(1 + t * 10); m.material.opacity = 0.6 * (1 - t / 0.35); if (t > 0.35) { clearInterval(iv); E.scene.remove(m); } }, 30);
}
// elemental terrain reactions
function terrainReact(e, el) {
  const z = standingIn(e); if (!z) return;
  if (el === 'ember' && z.type === 'oil') { z.type = 'fire'; z.t = 7; z.mesh.material.color.set(0xff5a1a); z.mesh.material.emissive = new THREE.Color(0xff3a00); sfx('fire'); float(e, 'IGNITED', 'crit'); }
  else if (el === 'shock' && (z.type === 'water' || z.type === 'sludge')) { sfx('shock'); for (const o of alive(C.enemies)) if (dist(o.pos.x, o.pos.z, z.x, z.z) < z.r) { hurtEnemy(o, 26, { elem: 'shock', noBreak: true, status: z.type === 'sludge' ? 'heavy' : 'jolt' }); } float(e, 'ARC', 'crit'); for (const p of alive(C.party)) if (dist(p.pos.x, p.pos.z, z.x, z.z) < z.r && !p.stats.fx.hazardImmune) hurtParty(p, 12, {}); }
  else if (el === 'frost' && z.type === 'water') { z.type = 'ice'; z.t = 8; z.mesh.material.color.set(0xcfefff); sfx('freeze'); for (const o of alive(C.enemies)) if (dist(o.pos.x, o.pos.z, z.x, z.z) < z.r) applyStatus(o, 'frozen', 2.5); }
}

// ---------- the Pocket Chronometer ----------
export function chronoTarget(p, range = 11) {
  let best = null, bd = range;
  for (const o of C.world.objects.values()) { const d = dist(p.pos.x, p.pos.z, o.x, o.z); if (d < bd) { bd = d; best = o; } }
  return best;
}
function doChrono(p, mode) {
  const near = chronoTarget(p);
  if (near?.type === 'bell') { if (p.ap < 2) return fail(p, 'Ringing a bell needs 2 AP'); if (mode !== 'rewind') return fail(p, 'Rewind the bell (R) to the moment it last rang.'); if (!applyChrono(near, 'rewind', true)) return fail(p, 'The crack is still re-forming. Give it a moment.'); p.ap -= 2; p.lock = 0.35; p.state = 'cast'; return true; }
  if (C.charges <= 0) return fail(p, 'No Chronometer charges left');
  if (p.ap < 2) return fail(p, 'Chronometer needs 2 AP');
  const o = chronoTarget(p); if (!o) return fail(p, 'Nothing in reach to rewind or age');
  const ok = applyChrono(o, mode, true); if (!ok) return fail(p, mode === 'rewind' ? `${o.label} is already as it was.` : `${o.label} can't get any older.`);
  p.ap -= 2; C.charges -= 1; p.lock = 0.35; p.state = 'cast';
  if (C.enemies.some(e => e.type === 'gienah' && !e.dead)) bumpInvoice('Chronometer use');
  return true;
}
export function applyChrono(o, mode, inCombat) {
  sfx(mode === 'rewind' ? 'rewind' : 'age');
  const W = C.world || o.world;
  switch (o.type) {
    case 'pipe':
      if (mode === 'age') { if (o.state === 'aged') return false; o.state = 'aged'; o.spill.visible = true; const r = o.spillR * (skillFx('capella').spill && S.d.party.includes('capella') ? 1.4 : 1); o.spill.scale.setScalar(r / o.spillR); if (inCombat) C.zones.push({ type: o.fluid, x: o.sx, z: o.sz, r, t: 999, mesh: o.spill, src: o }); UI.toast(`${o.label} rusts through. ${o.fluid === 'oil' ? 'Lamp oil' : o.fluid === 'water' ? 'Water' : 'Sludge'} floods the floor.`, 'cyan'); return true; }
      if (o.state !== 'aged') return false; o.state = 'now'; o.spill.visible = false; C.zones = C.zones.filter(z => z.src !== o); UI.toast(`${o.label} seals itself, as it was the day it was fitted.`, 'cyan'); return true;
    case 'crate':
      if (mode === 'age') { if (o.state === 'aged') return false; o.state = 'aged'; o.mesh.scale.set(1, 0.15, 1); o.mesh.position.y -= 0.5; o.mesh.material = o.mesh.material.clone(); o.mesh.material.color.set(0x3a2a1a); const i = W.walls.indexOf(o.col); if (i >= 0) W.walls.splice(i, 1); UI.toast('The crate rots to nothing. Whoever was behind it is not any more.', 'cyan'); return true; }
      if (o.state !== 'aged') return false; o.state = 'now'; o.mesh.scale.set(1, 1, 1); o.mesh.position.y += 0.5; o.mesh.material.color.set(0xffffff); W.walls.push(o.col); UI.toast('The crate is new again. Good cover.', 'cyan'); return true;
    case 'lamp': {
      const L = o.group.userData.light, b = o.group.userData.bulb;
      if (mode === 'rewind') { if (o.state === 'now') return false; o.state = 'now'; if (L) L.intensity = o.group.userData.baseI; if (o.group.userData.cone) o.group.userData.cone.visible = true; if (b) b.material.color.setRGB(3, 1.95, 0.9); if (inCombat) for (const e of alive(C.enemies)) if (dist(e.pos.x, e.pos.z, o.x, o.z) < 6) applyStatus(e, 'dazzle', 5); UI.toast('The lamp burns as bright as the day it was lit. Everyone near it is dazzled.', 'cyan'); return true; }
      if (o.state === 'aged') return false; o.state = 'aged'; if (L) L.intensity = 0; if (o.group.userData.cone) o.group.userData.cone.visible = false; if (b) b.material.color.setRGB(0.2, 0.15, 0.1); return true;
    }
    case 'crane':
      if (mode === 'age') {
        if (o.state === 'aged') return false; o.state = 'aged'; o.chain.visible = false; UI.toast('The crane chain rusts through.', 'cyan');
        if (!inCombat) { o.load.position.y = -0.6; return true; } // the fall is timed by the fight's own clock
        let t = 0; const y0 = o.load.position.y; const fall = () => { t += 0.03; o.load.position.y = Math.max(-0.6, y0 - t * t * 30); if (o.load.position.y <= -0.6) craneImpact(o); else later(fall, 30); }; later(fall, 30);
        return true;
      }
      if (o.state !== 'aged') return false; o.state = 'now'; o.chain.visible = true; o.load.position.y = o.hangY ?? 2.4; UI.toast('The chain re-forges itself link by link. The load rises back into place.', 'cyan'); return true;
    case 'bell':
      if (mode !== 'rewind' || o.ring > -4) return false;
      o.ring = 8; sfx('whistle'); sfx('perfect'); UI.flash(0.3);
      if (inCombat) for (const e of alive(C.enemies)) if (e.type === 'quiet_engine') { e.hushOff = 8; e.stagger += 25; float(e, 'THE BELL RINGS: HUSH BROKEN', 'crit'); }
      UI.toast(`${o.label} rings out, exactly as it did the last time anyone rang it.`, 'cyan'); return true;
    case 'valve':
      if (mode === 'rewind') { if (o.state === 'now') return false; o.state = 'now'; } else { if (o.state === 'aged') return false; o.state = 'aged'; }
      o.paint(); bus.emit('valve', o); UI.toast(`${o.label}: ${o.state === 'aged' ? 'rusted open' : 'shut tight, like the day it was fitted'}.`, 'cyan'); return true;
    case 'telescope':
      if (mode === 'age') { if (o.state === 'aged') return false; o.state = 'aged'; o.paint(); UI.toast(`${o.label}: the gears seize where somebody left it pointing. It will stay that way for three hundred years.`, 'cyan'); return true; }
      if (o.state === 'now') return false; o.state = 'now'; o.paint(); UI.toast(`${o.label} swings back to its rest, the way it was on its first night.`, 'cyan'); return true;
    case 'beacon':
      if (mode === 'age') { if (o.state === 'aged') return false; o.state = 'aged'; o.dark = 15; o.paint(); UI.toast('The lamp gutters out, the way it will in a few hundred years. It will remember itself in fifteen seconds.', 'cyan'); if (inCombat) for (const e of alive(C.enemies)) if (e.type === 'keeper') { e.unlit = 15; float(e, 'THE LIGHT GOES OUT', 'crit'); } return true; }
      if (o.state === 'now') return false; o.state = 'now'; o.dark = 0; o.paint(); return true;
    case 'brake':
      if (mode !== 'age' || o.state === 'aged') return false; o.state = 'aged'; return true;
    case 'deskclock':
      if (mode === 'age') { if (o.state === 'aged') return false; o.state = 'aged'; o.paint?.(); return true; }
      if (o.state === 'now') return false; o.state = 'now'; o.paint?.(); return true;
    case 'hourglass':
      if (mode === 'age') {
        if (o.state === 'aged') return false; o.state = 'aged'; o.run = 12; o.paint?.();
        if (inCombat) { for (const e of alive(C.enemies)) if (e.def.rule?.hourglass) { e.ruleOff = 12; e.stagger += 35; float(e, 'IT IS 3:48', 'tag'); } UI.toast('Sand runs. For twelve seconds, time moves.', 'cyan'); }
        return true;
      }
      if (o.state === 'now') return false; o.state = 'now'; o.run = 0; o.paint?.(); return true;
  }
  return false;
}
function craneImpact(o) {
  sfx('crash'); shake(1.1);
  if (!C.active) return;
  for (const e of alive(C.enemies)) if (dist(e.pos.x, e.pos.z, o.x, o.z) < 2.8 + e.radius) {
    if (e.type === 'reconciler') { e.armor = 0; e.stagger = 0; e.staggered = 6; e.next = null; removeTele(e); e.rig.balance = -1; UI.banner('The other scale-pan', 'Armour gone. The Reconciler is down on its knees.'); hurtEnemy(e, 220, { noBreak: true, stagger: 0, elem: 'kinetic' }); }
    else hurtEnemy(e, 140, { noBreak: true, stagger: 100, elem: 'kinetic' });
  }
  for (const p of alive(C.party)) if (dist(p.pos.x, p.pos.z, o.x, o.z) < 2.6) hurtParty(p, 40, { stagger: 40 });
}
function doItem(p) {
  if (p.ap < 1) return fail(p, 'No AP');
  const down = C.party.find(x => x.dead);
  if (down && S.item('salts')) { S.take('salts', 1, 'combat'); down.dead = false; down.hp = Math.round(down.maxHp * 0.4); down.lock = 0; down.state = 'idle'; float(down, 'REVIVED', 'heal'); p.ap -= 1; bumpInvoiceIf(); return true; }
  if (S.item('tea')) { if (C.teas === TEAS) UI.toast('Everybody is full of tea. It still helps, a bit.'); S.take('tea', 1, 'combat'); S.meta.teas = (S.meta.teas || 0) + 1; const target = alive(C.party).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; const full = C.teas++ >= TEAS, h = Math.round(target.maxHp * (full ? 0.18 : 0.45) * (target.id === 'capella' && target.stats.fx.hp ? 1.2 : 1)); target.hp = Math.min(target.maxHp, target.hp + h); float(target, '+' + h, 'heal'); sfx('pickup'); p.ap -= 1; if (target.id === 'capella' && target.hp > target.maxHp * 0.3) swapFade(target, false); bumpInvoiceIf(); return true; }
  if (S.item('firebomb')) { const t = currentTarget(p); if (!t) return false; S.take('firebomb', 1, 'combat'); p.ap -= 1; hurtEnemy(t, 40, { elem: 'ember', status: 'burn', from: p }); const m = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), new THREE.MeshStandardMaterial({ color: 0xff5a1a, emissive: 0xff3a00, transparent: true, opacity: 0.7 })); m.rotation.x = -Math.PI / 2; m.position.set(t.pos.x, t.pos.y + 0.03, t.pos.z); E.scene.add(m); C.zones.push({ type: 'fire', x: t.pos.x, z: t.pos.z, r: 2.2, t: 6, mesh: m }); bumpInvoiceIf(); return true; }
  return fail(p, 'No usable items');
}
function bumpInvoiceIf() { if (C.enemies.some(e => e.type === 'gienah' && !e.dead)) bumpInvoice('Item used'); }
export function bumpInvoice(why) { C.invoice++; const g = C.enemies.find(e => e.type === 'gienah'); if (g) float(g, `INVOICE LINE ${C.invoice}: ${why.toUpperCase()}`, 'tag'); if (C.invoice >= 5) UI.toast('Five lines on the Invoice. Final Demand is coming.', 'red'); }
function doContradict(p) {
  const t = alive(C.enemies).find(e => e.ruleActive && e.def.rule?.counter) || currentTarget(p);
  if (!t || !t.def.rule || !t.ruleActive) return fail(p, 'Nobody here is hiding behind a rule.');
  const r = t.def.rule; const has = S.d.contradictions.includes(r.counter) || S.d.evidence.includes(r.counter) || (r.alt && S.d.evidence.includes(r.alt));
  if (!has) return fail(p, `You have nothing that contradicts ${r.name}.`);
  if (t.type === 'rigel') { if (!(t.breach > 0)) return fail(p, 'Rigel is following his own rules right now. Catch him on the tracks first.'); t.ruleActive = false; t.armor = 0; t.staggered = 5; t.staggerImmune = 9; t.next = null; removeTele(t); hurtEnemy(t, 260, { noBreak: true, stagger: 0 }); UI.banner('Compliance Fine', 'Head Auditor Rigel is fined under his own Section 4. His safety record is no longer spotless.'); sfx('crack'); UI.flash(0.5); return true; }
  t.ruleActive = false; t.stagger += 50; if (t.type === 'gienah') C.invoice = 0;
  UI.banner('Contradiction', `${r.name}: struck out`); sfx('crack'); UI.flash(0.4);
  return true;
}

function onHazard(a) { const hz = C.world?.hazards; if (!hz) return false; return hz.some(h => a.pos.x > h.minX && a.pos.x < h.maxX && a.pos.z > h.minZ && a.pos.z < h.maxZ); }
function inHush(p) { return C.enemies.some(e => e.type === 'quiet_engine' && !e.dead && !(e.hushOff > 0) && dist(p.pos.x, p.pos.z, e.pos.x, e.pos.z) < (e.def.hushR || 7.5)); }
// ---------- Act II boss rules ----------
// The Lighthouse Keeper, fought in reverse: the hit lands first, then the wind-up plays backwards.
// Guard or dodge as the ring closes and the hit un-happens.
function reverseStrike(e, n) {
  n.rev = []; const a = n.def; const tgt = n.target;
  n.locked = { x: tgt.pos.x, z: tgt.pos.z, rot: angTo(e.pos.x, e.pos.z, tgt.pos.x, tgt.pos.z) };
  for (const p of alive(C.party)) {
    const hit = a.kind === 'shot' ? p === tgt : inShape(a, e, n, p.pos.x, p.pos.z); if (!hit) continue;
    const before = p.hp; hurtParty(p, e.atk * (a.dmg || 1), { stagger: a.stagger, status: a.status }); n.rev.push([p, Math.max(0, before - Math.max(0, p.hp))]);
  }
  if (n.rev.length) float(e, 'IT ALREADY HAPPENED', 'tag');
}
function reverseResolve(e, n) {
  const win = diff().win + 0.16;
  for (const [p, dmg] of n.rev) {
    if (!dmg) continue;
    if ((C.t - p.guardT) < win || p.invuln > 0) {
      if (p.dead) { p.dead = false; p.state = 'idle'; } p.hp = Math.min(p.maxHp, p.hp + dmg); float(p, `UN-HAPPENED +${Math.round(dmg)}`, 'heal'); sfx('rewind'); e.stagger += 18; p.ap = Math.min(6, p.ap + 1);
    }
  }
}
// Maia: makes the party forget an ability, and heals while they cannot remember it. Reach the memory to get it back.
let memoryMark = null;
function clearMemory() { if (memoryMark) { E.scene.remove(memoryMark.g); memoryMark = null; } }
function maiaForget(e) {
  if (memoryMark) C.forgotten.delete(memoryMark.act);
  const pool = ['art1', 'art2', 'burst', 'rewind', 'heavy'].filter(a => !C.forgotten.has(a)); if (!pool.length) return;
  const a = pool[Math.floor(R() * pool.length)]; C.forgotten.add(a);
  const names = { art1: 'the first art', art2: 'the second art', burst: 'the Stellar Burst', rewind: 'how the Chronometer works', heavy: 'how to swing properly' };
  UI.banner('Maia smiles', `Everyone has forgotten ${names[a]}.`); sfx('warp'); UI.flash(0.3);
  clearMemory(); const ang = R() * Math.PI * 2, rr = 6 + R() * 4;
  const x = C.arena.x + Math.cos(ang) * rr, z = C.arena.z + Math.sin(ang) * rr;
  const g = new THREE.Group(); const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc8f0, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  col.position.y = 3; g.add(col); const orb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), glowMat(0xffc8f0, 3)); orb.position.y = 1.4; g.add(orb);
  g.position.set(x, C.world.groundAt(x, z, 20) > -Infinity ? C.world.groundAt(x, z, 20) : 0, z); E.scene.add(g);
  memoryMark = { g, x, z, act: a, t: 25 };
  UI.toast('A memory glows somewhere in the arena. Walk the leader into it to remember.', 'cyan');
}
function bossRules(dt) {
  if (memoryMark) {
    memoryMark.g.children[1].position.y = 1.4 + Math.sin(C.t * 3) * 0.2; memoryMark.t -= dt;
    if (memoryMark.t <= 0) { C.forgotten.delete(memoryMark.act); UI.toast('It comes back on its own, slowly, the way names do in the bath.', 'cyan'); clearMemory(); }
    const L = C.leader;
    if (memoryMark && L && !L.dead && dist(L.pos.x, L.pos.z, memoryMark.x, memoryMark.z) < 1.6) { C.forgotten.delete(memoryMark.act); UI.banner('Remembered', 'It comes back, all at once, like a name.'); sfx('level'); clearMemory(); const m = C.enemies.find(x => x.type === 'maia' && !x.dead); if (m) { m.stagger += 30; } }
  }
  for (const e of alive(C.enemies)) {
    if (e.def.rule?.hourglass) { if (e.ruleOff > 0) e.ruleOff -= dt; e.ruleActive = !(e.ruleOff > 0); C.chargeT = (C.chargeT || 0) + dt; if (C.chargeT >= 18) { C.chargeT = 0; if (C.charges < C.chargesMax) { C.charges++; UI.toast('The afternoon gives back a minute: +1 Chronometer charge.', 'cyan'); } } }
    if (e.type === 'keeper') {
      if (e.unlit > 0) e.unlit -= dt;
      const beacon = [...C.world.objects.values()].find(o => o.type === 'beacon');
      e.ruleActive = !(e.unlit > 0) && (!beacon || beacon.state === 'now');
      if (e.ruleActive && !(e.staggered > 0)) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.003 * dt);
    }
    if (e.type === 'polaris') {
      const seals = C.world.seals || []; const on = seals.find(s => dist(s.x, s.z, e.pos.x, e.pos.z) < 1.7);
      e.ruleActive = !!on && !(e.held > 0);
      e.moveT = (e.moveT ?? 12) - dt;
      if (e.moveT <= 0 && seals.length && !(e.staggered > 0)) { e.moveT = 12; const others = seals.filter(s => s !== on); const s2 = others[Math.floor(R() * others.length)] || seals[0]; e.pos.x = s2.x; e.pos.z = s2.z; e.vel.set(0, 0, 0); float(e, 'FIXED POINT', 'tag'); sfx('warp'); }
      e.surviveT = (e.surviveT || 0) + dt;
      if (!e.yielded && (e.surviveT >= (e.def.surviveFor || 100) || e.hp <= e.maxHp * 0.5)) {
        e.yielded = true; S.setFlag(e.hp <= e.maxHp * 0.5 ? 'polaris_pressed' : 'polaris_survived', true, 'combat');
        UI.banner('Commissioner Polaris', e.hp <= e.maxHp * 0.5 ? 'He straightens his cuffs and stops.' : 'He looks at his watch and stops.');
        for (const x of C.enemies) { x.dead = true; x.state = 'down'; x.next = null; removeTele(x); }
        for (const id of [...S.d.party, ...(S.d.reserve || [])]) S.do({ t: 'xp', char: id, n: e.def.xp }, 'combat');
        C.result = 'win'; return;
      }
    }
    if (e.type === 'maia') {
      e.forgetT = (e.forgetT ?? 9) - dt;
      if (e.forgetT <= 0 && !(e.staggered > 0)) { e.forgetT = e.phase >= 2 ? 13 : 18; maiaForget(e); }
      if (C.forgotten.size && !(e.staggered > 0) && !alive(C.party).every(p => p.stats.fx.remembers)) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.003 * Math.min(2, C.forgotten.size) * dt);
      e.ruleActive = C.forgotten.size > 0;
    }
    if (e.type === 'quiet_engine') {
      e.hushOff = Math.max(0, (e.hushOff || 0) - dt); e.ruleActive = !(e.hushOff > 0);
      e.rig.hush = e.hushOff > 0 ? 0 : 1; e.rig.hushR = e.def.hushR || 7.5;
    }
    if (e.type === 'rigel') {
      if (e.lineT > 0) { e.lineT -= dt; if (onHazard(e) && !(e.breach > 0) && e.ruleActive) { e.breach = 5; e.lineT = 0; e.vel.x *= 0.2; e.vel.z *= 0.2; float(e, 'IN BREACH OF HIS OWN RULES', 'crit'); UI.toast('Rigel is standing on the tracks. Present the Safety Manual now (C).', 'cyan'); } }
      if (e.breach > 0) e.breach -= dt;
      e.resetCd = (e.resetCd || 0) - dt;
      for (const p of alive(C.party)) {
        if (onHazard(p)) { p.breachT = (p.breachT || 0) + dt; if (p.breachT > 0.4 && !p.warned) { p.warned = true; float(p, 'ON THE TRACKS', 'tag'); } } else { p.breachT = 0; p.warned = false; }
        if (p.breachT > 1.3 && e.resetCd <= 0 && e.ruleActive) {
          e.resetCd = 7; p.breachT = 0; const heal = Math.round(e.maxHp * 0.1); e.hp = Math.min(e.maxHp, e.hp + heal);
          UI.banner('Safety Reset', `${CHARS[p.id].name} stood on the tracks. The incident is logged and the fight starts over from the last safe point.`); sfx('stamp'); float(e, '+' + heal, 'heal');
          for (const q of alive(C.party)) { const dx = q.pos.x - C.arena.x, dz = q.pos.z - C.arena.z, d = Math.hypot(dx, dz) || 1; q.vel.x += dx / d * 10; q.vel.z += dz / d * 10; q.ap = Math.max(0, q.ap - 2); }
          break;
        }
      }
    }
  }
}

// ---------- per-frame update ----------
export function updateCombat(rawDt) {
  if (!C.active) return; runTimers(rawDt * (C.timeScale || 1));
  // Focus: slow time while held
  const focusHeld = I.held('focus') && C.focus > 0;
  C.timeScale = focusHeld ? 0.15 : C.lesson?.slow ? 0.35 : 1;
  if (C.stopT > 0) { C.stopT -= rawDt; C.timeScale = Math.min(C.timeScale, 0.06); }
  C.focus = clamp(C.focus + (focusHeld ? -rawDt / 3 : rawDt * 0.08), 0, 1);
  const dt = rawDt * C.timeScale; C.t += dt; tickSparks(rawDt * (focusHeld ? 0.3 : 1)); lessonTick(dt);
  const d = diff();
  for (const p of C.party) {
    if (p.dead) { p.state = 'down'; p.animate(dt, 0); continue; }
    const fx = p.stats.fx;
    let regen = 1 / d.ap; if (fx.eclipseAp && p.hp < p.maxHp / 2) regen *= 1 + fx.eclipseAp; if (fx.apRate) regen *= 1 + fx.apRate;
    if (p.status.jolt) regen = 0; if (p.status.chill) regen *= 0.5;
    if (p.status.burn) { p.burnS = (p.burnS || 0) + dt; if (p.burnS > 1) { p.burnS = 0; hurtParty(p, 5, {}); } }
    p.ap = Math.min(6, p.ap + regen * dt);
    p.invuln -= dt; p.slipT -= dt; p.cdDodge -= dt; p.lock -= dt; if (p.ember > 0) p.ember -= dt; if (p.freeDodgeCd > 0) p.freeDodgeCd -= dt;
    if (p.guardHold !== undefined) { p.guardHold -= dt; if (p.guardHold <= 0 && !(p === C.leader && I.held('guard'))) { p.guarding = false; if (p.state === 'guard') p.state = 'idle'; } }
    for (const k of Object.keys(p.status)) { p.status[k] -= dt; if (p.status[k] <= 0) { delete p.status[k]; if (k === 'forgotten') p.forgot = null; } }
    p.hpHist.push([C.t, p.hp]); while (p.hpHist.length && C.t - p.hpHist[0][0] > 5) p.hpHist.shift();
    for (const z of C.zones) if (z.type === 'fire' && dist(p.pos.x, p.pos.z, z.x, z.z) < z.r && !fx.hazardImmune) { p.burnT = (p.burnT || 0) + dt; if (p.burnT > 1) { p.burnT = 0; hurtParty(p, 6, {}); } }
  }
  bossRules(dt);
  for (const e of C.enemies) updateEnemy(e, dt);
  for (const z of C.zones) if (z.type === 'fire') { z.t -= dt; for (const e of alive(C.enemies)) if (dist(e.pos.x, e.pos.z, z.x, z.z) < z.r) { e.fireT = (e.fireT || 0) + dt; if (e.fireT > 0.8) { e.fireT = 0; hurtEnemy(e, 9, { elem: 'ember', noBreak: true, stagger: 3, status: 'burn', statusT: 2 }); } } }
  C.zones = C.zones.filter(z => { if (z.type === 'fire' && z.t <= 0) { z.type = 'oil_burnt'; if (z.mesh) z.mesh.material.color.set(0x111111); } if (z.type === 'ice') { z.t -= dt; if (z.t <= 0) { z.type = 'water'; z.mesh.material.color.set(0x2a4a5a); } } return true; });
  updateProjectiles(dt);
  for (let i = C.echoes.length - 1; i >= 0; i--) { const ec = C.echoes[i]; ec.t -= dt; ec.mat.opacity = 0.35 * Math.min(1, ec.t / 1.5) * (0.8 + Math.sin(C.t * 8) * 0.2); if (ec.t <= 0) { E.scene.remove(ec.group); C.echoes.splice(i, 1); } }
  for (let i = C.covers.length - 1; i >= 0; i--) { const c = C.covers[i]; c.t -= dt; if (c.t <= 0) { E.scene.remove(c.mesh); const k = C.world.walls.indexOf(c.col); if (k >= 0) C.world.walls.splice(k, 1); C.covers.splice(i, 1); } }
  updateRings();
  // win / lose
  if (alive(C.enemies).length === 0 && C.enemies.length) { C.result = 'win'; }
  else if (alive(C.party).length === 0) { C.result = 'lose'; }
}

function updateRings() {
  const L = C.leader; if (!L) return;
  // timing ring around the target after an attack
  if (C.combo && C.combo.owner === L && C.combo.target && !C.combo.target.dead) {
    const t = C.t - C.combo.t0, k = clamp(1 - t / 0.48, 0, 1);
    if (t < 1.0) { const tg = C.combo.target; ringMesh.visible = true; ringMesh.userData.inner.visible = true; const s = 0.7 + k * 1.6; ringMesh.scale.setScalar(s * tg.radius * 1.6 + 0.3); ringMesh.position.set(tg.pos.x, tg.pos.y + 0.08, tg.pos.z); ringMesh.userData.inner.scale.setScalar(tg.radius * 1.6 + 0.3); ringMesh.userData.inner.position.copy(ringMesh.position); ringMesh.material.color.set(Math.abs(t - 0.48) < diff().win ? 0xffffff : 0x6ff3ff); }
    else { ringMesh.visible = false; ringMesh.userData.inner.visible = false; C.combo = null; }
  } else { ringMesh.visible = false; ringMesh.userData.inner.visible = false; }
  // parry ring around the leader when a hit is about to land on them
  let soonest = null;
  for (const e of alive(C.enemies)) if (e.next && e.next.target === L && e.next.def.kind !== 'circle' && e.next.def.kind !== 'self' && e.next.def.kind !== 'summon' && e.next.left < 0.55 && e.next.def.kind !== 'shot') if (!soonest || e.next.left < soonest) soonest = e.next.left;
  for (const pr of C.projectiles) if (pr.hostile && pr.target === L) { const d = dist(pr.mesh.position.x, pr.mesh.position.z, L.pos.x, L.pos.z) - L.radius; const tt = d / Math.max(1, Math.hypot(pr.vx, pr.vz)); if (tt < 0.55 && (!soonest || tt < soonest)) soonest = tt; }
  if (soonest !== null) { parryRing.visible = true; parryRing.userData.inner.visible = true; parryRing.scale.setScalar(0.6 + soonest * 2.6); parryRing.position.set(L.pos.x, L.pos.y + 0.08, L.pos.z); parryRing.userData.inner.position.copy(parryRing.position); parryRing.material.color.set(soonest < diff().win + 0.05 ? 0xffffff : 0xff5a4a); }
  else { parryRing.visible = false; parryRing.userData.inner.visible = false; }
  // chronometer selection marker
  const o = chronoTarget(L);
  if (o) { selMarker.visible = true; selMarker.position.set(o.x, gY(C.world.groundAt(o.x, o.z, 20)) + 0.1, o.z); selMarker.rotation.z += 0.03; C.chronoSel = o; } else { selMarker.visible = false; C.chronoSel = null; }
}

// ---------- allies ----------
export function updateAlly(p, dt) {
  if (p.dead || p.lock > 0) { const sp = p.step(dt, C.world, { x: 0, z: 0 }); p.animate(dt, sp); return; }
  const tgt = currentTarget(p); let want = { x: 0, z: 0 };
  // step out of telegraphs that are about to land
  for (const e of alive(C.enemies)) if (e.next && e.next.left < 0.9 && e.next.def.kind !== 'shot' && inShape(e.next.def, e, e.next, p.pos.x, p.pos.z)) {
    const ax = p.pos.x - e.pos.x, az = p.pos.z - e.pos.z, d = Math.hypot(ax, az) || 1; want = { x: ax / d * 5 - az / d * 3, z: az / d * 5 + ax / d * 3 };
    if (e.next.left < 0.2 && p.ap >= 1 && R() < 0.5) partyAct(p, 'dodge', { dir: { x: want.x / 6, z: want.z / 6 } });
  }
  p.aiT = (p.aiT || 0) - dt;
  if (tgt && !want.x && !want.z) {
    const d = dist(p.pos.x, p.pos.z, tgt.pos.x, tgt.pos.z), reach = p.stats.reach + tgt.radius;
    const ranged = p.stats.weapon?.ranged;
    if (ranged ? d > 9 : d > reach) want = { x: (tgt.pos.x - p.pos.x) / d * 3.8, z: (tgt.pos.z - p.pos.z) / d * 3.8 };
    else if (ranged && d < 4) want = { x: -(tgt.pos.x - p.pos.x) / d * 3, z: -(tgt.pos.z - p.pos.z) / d * 3 };
    if (p.aiT <= 0) {
      p.aiT = 0.6 + R() * 0.6;
      const echo = echoFor(p);
      const arts = CHARS[p.id].arts;
      if (echo && p.ap >= 3 && R() < 0.5) { partyAct(p, 'art1', { target: tgt }); }
      else if (p.id === 'algol' && p.ap >= 2 && tgt.next && tgt.next.left < 1.5 && tgt.next.target === C.leader && (tgt.tapeN || 0) < 1.2 && R() < 0.6) partyAct(p, 'art1', { target: tgt });
      else if (p.id === 'algol' && p.ap >= 3 && alive(C.party).some(a => a.hp < a.maxHp * 0.45)) partyAct(p, 'art2');
      else if (p.id === 'capella' && p.ap >= 3 && synergyOf('capella') && standingIn(tgt)) partyAct(p, 'burst');
      else if (p.id === 'antares' && p.ap >= 3 && !(p.ember > 0) && p.hp < p.maxHp * 0.6 && R() < 0.5) partyAct(p, 'art2');
      else if (p.id === 'antares' && p.ap >= 2 && tgt.next && tgt.next.left < 1.2 && d < reach + 1 && R() < 0.5) partyAct(p, 'art1', { target: tgt });
      else if (p.id === 'eta' && p.ap >= 2 && (p.pressure || 0) >= 3 && alive(C.enemies).some(e => dist(e.pos.x, e.pos.z, p.pos.x, p.pos.z) < 3.8)) partyAct(p, 'art2');
      else if (p.id === 'eta' && p.ap >= 2 && (p.pressure || 0) < 4 && R() < 0.4) partyAct(p, 'art1', { target: tgt });
      else if (p.id === 'gomeisa' && p.ap >= 2 && !(tgt.worry > 0) && d < reach + 1 && R() < 0.5) partyAct(p, 'art1', { target: tgt });
      else if (p.id === 'gomeisa' && p.ap >= 4 && C.leader && C.leader.ap < 2 && R() < 0.4) partyAct(p, 'art2', { target: tgt });
      else if (p.ap >= 4 && R() < 0.3) partyAct(p, 'art1', { target: tgt });
      else if (p.ap >= 2 && R() < 0.25 && d < reach + 0.5) partyAct(p, 'heavy');
      else if ((ranged ? d < 14 : d < reach + 0.3) && p.ap >= 1.5) partyAct(p, 'attack');
    }
  }
  const sp = p.step(dt, C.world, want); p.animate(dt, sp);
}

// read-only helpers for automated playtests
export const T = { memory: () => memoryMark, inShape: (...a) => inShape(...a), alive, nearestEnemy, onHazard: a => onHazard(a), inHush: p => inHush(p), chronoTarget: p => chronoTarget(p), currentTarget: p => currentTarget(p), diff: () => diff() };
