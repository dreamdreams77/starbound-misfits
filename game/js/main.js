// Starbound Misfits: Chapter 1. Boot, the game loop, the third-person controller, areas, epochs,
// interaction, triggers and the chapter's scripted beats. Systems live in js/game/*, content in js/data/*.
import * as THREE from 'three';
import { CHAPTERS } from './data/chapters.js';
import { heading } from './data/guide.js';
import './render/props1.js';
import './render/props2.js';
import './render/props3.js';
import './render/props4.js';
import './render/props5.js';
import './render/props6.js';
import './render/props7.js';
import './render/props8.js';
import './render/props9.js';
import './render/props10.js';
import './render/props11.js';
import './render/props12.js';
import './render/props13.js';
import './render/props14.js';
import './render/props15.js';
import './render/props16.js';
import './render/props17.js';
import './render/props18.js';
import './render/props19.js';
import './render/props20.js';
import './render/props21.js';
import './render/props22.js';
import './render/props23.js';
import './render/props24.js';
import './render/props25.js';
import './render/props26.js';
import './render/props27.js';
import './render/props28.js';
import { icon } from './game/icons.js';
import { pickGround, findPath } from './game/path.js';
import { toScreen, E, initEngine, updateCamera, render, shake, qualityFor, watchSpeed } from './render/engine.js';
import { preloadFaces } from './render/figure.js';
import { World, PROPS } from './render/world.js';
import { Actor, NPC, portraitFor } from './game/actors.js';
import { S } from './core/state.js';
import { I, initInput, pollInput } from './core/input.js';
import { initAudio, resumeAudio, setVolumes, sfx, music, speak, stopSpeech } from './core/audio.js';
import { $, bus, clamp, dist, angTo, sleep } from './core/util.js';
import { AREAS, PLACES } from './data/areas.js';
import { CHARS } from './data/characters.js';
import { ITEMS, EVIDENCE } from './data/items.js';
import { DEFEAT, RADIO, DUELS, DLG } from './data/dialogue.js';
import { ENCOUNTERS, ENEMIES } from './data/enemies.js';
import { EVIDENCE as EV } from './data/items.js';
import * as CB from './game/combat.js';
import { UI } from './game/ui.js';
import { runScene, cond, applyFx } from './game/scenes.js';
import { rollDie } from './game/die.js';
import { TANNOY, QUIPS, STRAIGHT, HUSHED, CERTIFICATE, ALL_ABOARD, CRATES } from './data/wit.js';
import { report } from './data/report.js';
import { showReport } from './game/report.js';
import { ODD_CRATES, CRATE_POST } from './data/strangers.js';

const G = {
  mode: 'title', world: null, areaId: null, party: {}, leader: null, npcs: [], temps: [], paused: false, busy: false, t: 0,
  exitCooldown: 0, lockedMsgT: 0, radio: -1,
  partyActors() { return S.d.party.map(id => this.party[id]).filter(Boolean); },
  // when all four seats are taken the dog still walks at heel; he just sits out the fights
  heel() { return (S.d.reserve || []).includes('gomeisa') ? this.party.gomeisa : null; },
  camYaw() { return E.cam.mode === 'arena' ? E.cam.arenaYaw : E.cam.yaw; },
};
window.__G = G; window.__S = S; window.__C = CB.C;

const AFTER = { pro_train: 'pro_after', depot_yard: 'cap_after', gienah: 'gienah_after', reconciler: 'zuben_after' };
const ARENA = { depot_yard: { x: 6, z: 2 }, gienah: { x: 20, z: 5 }, reconciler: { x: 2, z: 3 }, pro_train: { x: 0, z: 0 }, depot_heat: { x: 0, z: 0 } };
const ROOMS = ['hall', 'moths', 'office'];

// ---------------------------------------------------------------- boot
async function boot() {
  for (const b of document.querySelectorAll('[data-icon]')) b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon));
  initEngine($('view'), qualityFor(S.options));
  initInput($('view'));
  UI.bind(G, CB.C, { statsFor: CB.statsFor, synergyOf: CB.synergyOf, currentTarget: CB.currentTarget, skillFx: CB.skillFx, nearCover: CB.nearCover, endLesson: CB.endLesson, portrait: id => portraitFor(id, E.renderer) });
  try { await document.fonts?.ready; } catch {}
  await preloadFaces();
  $('load-progress').textContent = 'The Terminal is open. Mind the gap.';
  $('btn-ng').classList.toggle('hidden', !S.ngReceipt()); $('btn-report').classList.toggle('hidden', !S.lastReport()); $('btn-report').onclick = () => { first(); showReport(S.lastReport()); };
  const anySave = Object.keys(S.slots()).length > 0; $('btn-continue').disabled = !anySave; $('btn-continue').classList.toggle('hidden', !anySave);
  const first = () => { initAudio(S.options); setVolumes(S.options.music, S.options.sfx); resumeAudio(); music('title'); };
  G.wake = first;
  $('btn-new').onclick = () => { first(); newGame(0); };
  $('btn-ng').onclick = () => { first(); newGame(1); };
  $('btn-continue').onclick = () => { first(); UI.show('ledger'); $('ledger-title').textContent = 'Open a ledger'; UI.renderLedger($('ledger-slots'), 'load'); };
  $('ledger-close').onclick = () => UI.show('ledger', false);
  $('btn-options').onclick = () => { UI.show('options'); syncOptForm(); };
  $('opt-close').onclick = () => { readOptForm(); UI.show('options', false); };
  $('menu-btn').onclick = () => { if (G.mode === 'explore' && !G.busy) UI.openMenu(S.options.way && heading(G.areaId, PLACES, cond, G.leader.pos, [])?.board ? 'clue' : 'items'); };
  $('radio-btn').onclick = () => bus.emit('radio');
  bus.on('switchTo', id => switchTo(id));
  bus.on('save', slot => saveTo(slot));
  bus.on('load', slot => loadFrom(slot));
  bus.on('radio', i => tuneRadio(i));
  bus.on('state', d => { if (d.t === 'party' && G.leader && G.world) syncParty(); });
  bus.on('chronoUsed', ({ o, mode }) => {
    if (o.id === 'lamp_lift' && mode === 'rewind' && !S.flag('lift_lit')) return ACTIONS.liftLamp();
    if (o.type === 'deskclock' && mode === 'age' && !S.flag('st_pass')) {
      const order = ['dc_r', 'dc_c', 'dc_s'], i = order.indexOf(o.id), done = order.filter(k => S.flag('st_' + k.slice(3)));
      if (i === done.length) { S.setFlag('st_' + o.id.slice(3), true, 'clerk'); UI.toast(['The Clerk of Receipts writes one line and slides a receipt along the desk.', 'The Clerk of Countersignatures signs, blots, and passes it on.', 'The Clerk of Stamps brings her stamp down with nine billion years behind it.'][i], 'cyan'); if (i === 2) play('st_pass'); }
      else play('st_wrong');
      return;
    }
    if (o.id !== 'refractor_p') return;
    if (!S.flag('mp_fight_done')) { CB.applyChrono(o, 'rewind', false); S.era(G.areaId, 'o:' + o.id, o.state, 'chrono'); UI.toast('A Redactor glances up, tuts, and winds the refractor straight back. Deal with the Registry first.', 'red'); return; }
    if (mode === 'age' && o.state === 'aged' && !S.flag('scope_aimed')) { S.setFlag('scope_aimed', true, 'chrono'); UI.toast('The refractor seizes, aimed straight through the Issuing Office window. Its light will still be arriving in three hundred years.', 'cyan'); }
  });
  bus.on('state', d => { if (d.t !== 'contradiction') return; const obj = { c_relief: 'Find out who the next clerk on duty was. Zaurak at Arrivals keeps the register.', c_relief2: 'You are the relief. Challenge Inspector Zubeneschamali at the Platform Omega gate.', c_predated: 'Gienah\'s invoice was invented. Use it against him.' }[d.id]; if (obj && !(d.id === 'c_predated' && S.flag('gienah_done'))) { UI.objective(obj); S.meta.objective = obj; } });
  bus.on('options', () => setVolumes(S.options.music, S.options.sfx));
  bus.on('quit', () => location.reload());
  addEventListener('pointerdown', () => resumeAudio());
  // a quiet scene behind the title
  loadArea('concourse', 'start', true); E.cam.yaw = 2.6; E.cam.pitch = 0.18; E.cam.dist = 11;
  window.claude?.hot?.snapshot?.(() => ({ area: S.meta.area, party: S.d.party, heat: S.d.heat, mode: G.mode }));
  requestAnimationFrame(loop);
}
function syncOptForm() { const o = S.options; $('opt-diff').value = o.diff; $('opt-autoparry').checked = o.autoparry; $('opt-quality').value = o.quality || (o.lowfx ? 'low' : 'auto'); $('opt-music').value = o.music; $('opt-sfx').value = o.sfx; $('opt-voice').checked = o.voice; $('opt-way').checked = o.way; $('opt-follow').checked = o.follow !== false; }
function readOptForm() { const o = S.options; const low = o.quality; o.diff = $('opt-diff').value; o.autoparry = $('opt-autoparry').checked; o.quality = $('opt-quality').value; o.lowfx = o.quality === 'low'; o.music = +$('opt-music').value; o.sfx = +$('opt-sfx').value; o.voice = $('opt-voice').checked; o.follow = $('opt-follow').checked; o.way = $('opt-way').checked; S.saveOptions(); setVolumes(o.music, o.sfx); if (low !== o.quality) UI.toast('The new graphics setting applies the next time the page loads.'); }

async function newGame(ng) {
  S.reset(ng);
  if (ng) { S.give('receipt', 1, 'ng'); const r = S.ngReceipt(); if (r?.kept) S.setFlag('ng_kept_' + r.kept, true, 'ng'); }
  G.mode = 'intro'; G.busy = true;
  await UI.fade(true);
  UI.show('title', false); UI.show('hud');
  loadArea('freight_prologue', 'start'); G.mode = 'explore';
  UI.letterbox(true, 'Starbound Misfits', ng ? 'The Second Audit' : 'Chapter 1: The Redacted Briefcase');
  await UI.fade(false); await sleep(2600); UI.letterbox(false); G.busy = false;
  await play('pro_intro');
  await startEncounter('pro_train');
}

// ---------------------------------------------------------------- areas
function clearArea() {
  for (const a of Object.values(G.party)) a.dispose();
  for (const n of G.npcs) n.actor.dispose();
  for (const t of G.temps) t.dispose();
  G.party = {}; G.npcs = []; G.temps = []; G.leader = null;
  if (G.world) G.world.dispose();
}
function loadArea(id, spawnKey = 'start', titleOnly = false) {
  clearArea(); UI.hush();
  const def = AREAS[id];
  const pl = PLACES[id] || {}; G.world = new World(def, { id, avoid: [...(pl.triggers || []), ...(pl.items || []), ...(pl.npcs || []), ...Object.values(def.spawns || {})].map(o => [o.x, o.z]) }); G.areaId = id; CB.C.world = G.world;
  S.meta.area = id; S.meta.epoch = def.epoch || 'now';
  E.grade.uniforms.past.value = def.epoch === 'winter' || def.past ? def.sepia ?? 1 : 0; E.grade.uniforms.tone.value = def.tone ?? 1;
  const sp = def.spawns[spawnKey] || def.spawns.start;
  // party
  const ids = titleOnly ? ['sirius'] : S.d.party;
  [...ids, ...(!titleOnly && (S.d.reserve || []).includes('gomeisa') ? ['gomeisa'] : [])].forEach((pid, i) => {
    const a = new Actor({ id: pid, kind: 'party', model: pid, x: sp.x - Math.sin(sp.rot) * i * 1.4 + (i ? 0.8 : 0), z: sp.z - Math.cos(sp.rot) * i * 1.4, rot: sp.rot });
    a.pos.y = sp.y ?? Math.max(0, G.world.groundAt(a.pos.x, a.pos.z, 20)); if (a.pos.y === -Infinity) a.pos.y = 0;
    G.party[pid] = a; a.wasOn = true;
  });
  const active = ids.includes(S.meta.active) ? S.meta.active : ids[0];
  G.leader = G.party[active]; CB.C.leader = G.leader;
  if (titleOnly) { G.leader.root.visible = false; G.leader.blob.visible = false; }
  // a soft lantern that follows the active character so faces read in the dark
  G.lantern = new THREE.PointLight(0xffd9a8, def.epoch === 'winter' || def.past ? 3 : 5, 8, 1.6); G.world.add(G.lantern);
  E.cam.yaw = (sp.rot ?? 0) + Math.PI; E.cam.target.copy(G.leader.pos); E.cam.mode = 'follow';
  // persistent map state
  for (const s of def.sectors || []) if (S.flag(`sector_${id}_${s.id}`)) G.world.revealSector(s.id, true);
  for (const [k, v] of Object.entries(S.d.era[id] || {})) if (k.startsWith('o:')) { const o = G.world.objects.get(k.slice(2)); if (o && o.state !== v) CB.applyChrono(o, v === 'aged' ? 'age' : 'rewind', false); }
  for (const c of G.world.smash) if (S.flag(`crate_${id}_${c.key}`)) { if (def.hush) c.gone = true; else clearCrate(c); } // whacked on an earlier visit
  AREAS[id].onLoad?.({ G, S, CB, UI });
  if (id === 'undercroft') for (const r of ROOMS) { G.world.applyFade(r, S.d.anchors[r] ? 0 : (S.d.fade[r] || 0)); }
  for (const av of G.world.anchorsVis) if (av.beacon) av.beacon.visible = !!S.d.anchors[av.zone];
  refreshNpcs();
  if (!titleOnly) {
    UI.hudArea(def.name, def.chapter || 1); music(def.music || 'concourse'); if (!S.flag('visited_' + id)) S.setFlag('visited_' + id, true, 'visit'); UI.objective(S.meta.objective || '');
    if (id !== 'freight_prologue') { S.meta.pos = null; S.autosave(); savedLog = S.log.length; savedAt = G.t; settled = 0; }
  }
  G.exitCooldown = 1;
}
function refreshNpcs() {
  const place = PLACES[G.areaId]; if (!place) return;
  const want = place.npcs.filter(n => cond(n.if) && !(n.fade && (S.d.fade[n.fade] || 0) >= 1 && !S.d.anchors[n.fade]));
  for (let i = G.npcs.length - 1; i >= 0; i--) if (!want.includes(G.npcs[i].def)) { G.npcs[i].actor.dispose(); G.npcs.splice(i, 1); }
  for (const d of want) if (!G.npcs.find(n => n.def === d)) {
    const a = new NPC({ ...d, id: d.id, model: d.model }); a.pos.y = d.sit ? 0 : Math.max(0, G.world.groundAt(d.x, d.z, 20)); a.sync();
    G.npcs.push({ def: d, actor: a });
  }
}
function syncParty() {
  const here = [...S.d.party, ...((S.d.reserve || []).includes('gomeisa') ? ['gomeisa'] : [])];
  for (const pid of here) if (!G.party[pid]) {
    const near = G.temps.find(t => t.key === pid);
    const x = near ? near.pos.x : G.leader.pos.x + 1.2, z = near ? near.pos.z : G.leader.pos.z + 1.2;
    const a = new Actor({ id: pid, kind: 'party', model: pid, x, z, rot: G.leader.rot }); a.pos.y = G.leader.pos.y; G.party[pid] = a;
  }
  for (const [pid, a] of Object.entries(G.party)) { const on = here.includes(pid); a.root.visible = on; if (a.blob) a.blob.visible = on; if (on && !a.wasOn) { a.pos.x = G.leader.pos.x + 1.2; a.pos.z = G.leader.pos.z + 1.2; a.pos.y = G.leader.pos.y; } a.wasOn = on; }
}
function spawnTemp(s) { const a = new NPC({ id: 'tmp' + G.temps.length, model: s.model, x: s.x, z: s.z, rot: angTo(s.x, s.z, G.leader.pos.x, G.leader.pos.z) }); a.pos.y = Math.max(0, G.world.groundAt(s.x, s.z, 20)); a.sync(); G.temps.push(a); return a; }
function clearTemps() { for (const t of G.temps) t.dispose(); G.temps = []; }

// ---------------------------------------------------------------- scenes and the deferred queue
async function play(sceneId) {
  G.busy = true; UI.prompt(null); UI.hush();
  const speakers = new Set();
  const q = await runScene(sceneId, { onLine: s => { const n = G.npcs.find(n => n.def.dlg === sceneId || n.def.model === s), a = n?.actor || G.party[s]; if (a) a.talking = 3; } });
  clearTemps(); syncParty(); refreshNpcs();
  G.busy = false;
  await runQueue(q);
}
async function runQueue(q) {
  for (const [k, ...a] of q) {
    switch (k) {
      case 'combat': await startEncounter(a[0]); break;
      case 'duel': await doDuel(a[0]); break;
      case 'area': await travel(a[0], a[1]); break;
      case 'shop': await shopUntilClosed(a[0]); break;
      case 'bench': await openBench(G.areaId === 'depot'); break;
      case 'call': await CALLS[a[0]]?.(...a.slice(1)); break;
      case 'die': break;
    }
  }
}
function onceClosed() { return new Promise(r => { const off = bus.on('menu-closed', () => { off(); r(); }); }); }
function shopUntilClosed(kind) { UI.shop(kind); return onceClosed(); }
async function travel(area, spawn) { G.busy = true; await UI.fade(true); loadArea(area, spawn); await UI.fade(false); G.busy = false; }

const CALLS = {
  async starOut() {
    G.busy = true; UI.letterbox(true); sfx('warp'); shake(0.6);
    E.cam.mode = 'cine'; E.cam.cine = { pos: new THREE.Vector3(G.leader.pos.x + 4, 3, G.leader.pos.z + 6), look: new THREE.Vector3(G.leader.pos.x, 9, G.leader.pos.z - 30) };
    await sleep(1200); UI.flash(0.8); UI.letterbox(true, 'Somewhere above the roof, a star goes out.', 'Every lamp in the Terminal dims, and then remembers itself.');
    for (const b of G.world.boards) b.flip?.();
    await sleep(3400); UI.letterbox(false); E.cam.mode = 'follow'; G.busy = false;
  },
  async breakroom() { await play('breakroom'); },
  async saltmarch() { G.busy = true; await UI.fade(true); await sleep(400); await UI.fade(false); G.busy = false; await play('k_saltmarch'); },
  async actEnd() { await actEnd(); },
  async act2End() { await act2End(); },
  stillReset() { for (const k of ['r', 'c', 's']) S.setFlag('st_' + k, false, 'reset'); for (const id of ['dc_r', 'dc_c', 'dc_s']) { const o = G.world.objects.get(id); if (o && o.state === 'aged') { CB.applyChrono(o, 'rewind', false); S.era(G.areaId, 'o:' + id, 'now', 'reset'); } } },
  revealCourt() { G.world.revealSector('court_door'); },
  antaresGoes() {
    if (S.d.party.includes('antares') || (S.d.reserve || []).includes('antares')) { S.do({ t: 'party', remove: 'antares' }, 'compile'); const fill = (S.d.reserve || [])[0]; if (fill && S.d.party.length < 4) S.do({ t: 'party', field: fill }, 'compile'); syncParty(); }
    S.setFlag('antares_gone', true, 'compile'); UI.toast('Antares has gone into the light.', 'cyan');
  },
  async finale() { await finale(); },
  fracture(who) {
    if (!S.d.party.includes(who) && !(S.d.reserve || []).includes(who)) return;
    S.do({ t: 'party', remove: who }, 'fracture'); S.setFlag('left_' + who, true, 'fracture');
    if (G.leader?.id === who) { G.leader = G.party.sirius; CB.C.leader = G.leader; }
    const fill = (S.d.reserve || []).find(id => id === 'antares') || (S.d.reserve || [])[0];
    if (fill && S.d.party.length < 4) S.do({ t: 'party', field: fill }, 'fracture');
    syncParty(); UI.toast(`${CHARS[who].name} has left the party.${fill ? ` ${CHARS[fill].name} comes off the Long Exposure to take the place.` : ''}`, 'red');
  },
  async audit(key) {
    const MEM = { ch2: [['sirius', 'the_laugh', 'Sirius: the boy laughing in the jar'], ['capella', 'strike_song', 'Capella: her dad\'s strike song'], ['algol', 'lost_hour', 'Algol: the hour he lost in the hospice']] }[key] || [];
    const kept = [];
    while (S.item('star_shard') > 0 && kept.length < MEM.length) {
      const opts = MEM.filter(m => !kept.includes(m[1])).map(m => ({ t: `Spend a Star-Shard on ${m[2]}.`, k: m[1] })).concat([{ t: `Keep the ${S.item('star_shard')} Star-Shard${S.item('star_shard') > 1 ? 's' : ''} for later.`, k: null }]);
      const i = await UI.choose(opts, `Breakroom Audit: ${S.item('star_shard')} Star-Shard${S.item('star_shard') > 1 ? 's' : ''}`); const k = opts[i].k; if (!k) break;
      S.take('star_shard', 1, 'audit'); kept.push(k); sfx('level');
    }
    UI.closeDialogue();
    for (const [who, k, label] of MEM) if (!kept.includes(k)) { S.setFlag('lost_' + k, true, 'audit'); UI.toast(`Forgotten: ${label.split(': ')[1]}.`, 'red'); }
    if (!kept.includes('strike_song') && MEM.length) S.grudge('capella', 'sirius', 'song', -1, 'Capella lost her dad\'s strike song in the Breakroom Audit. She hums something else now and hates it.');
    if (kept.includes('lost_hour')) S.grudge('algol', 'sirius', 'hour', 1, 'Sirius spent a Star-Shard on Algol\'s missing hour. Algol has a receipt and, for once, no complaint.');
  },
  async breakroomChoice() {
    const opts = [
      { t: 'Keep Capella\'s mum\'s address and Algol\'s receipt. Sirius lets the itch go.', k: 'itch' },
      { t: 'Keep the itch and Capella\'s mum\'s address. Algol loses his receipt.', k: 'receipt' },
      { t: 'Keep the itch and Algol\'s receipt. Capella loses the address.', k: 'address' },
    ];
    const i = await UI.choose(opts, 'Two Star-Shards'); const lost = opts[i].k; UI.closeDialogue();
    S.setFlag('lost_' + lost, true, 'breakroom');
    if (lost === 'itch') { S.grudge('sirius', 'capella', 'shards', 2, 'Sirius gave up his own memory so Capella could keep her mum\'s address.'); S.grudge('sirius', 'algol', 'shards', 1, 'Sirius gave up the itch. Algol made a note of exactly what it cost.'); }
    if (lost === 'receipt') { S.grudge('sirius', 'algol', 'shards', -2, 'Algol lost his receipt so Sirius could keep a feeling. Algol is keeping a receipt for that instead.'); }
    if (lost === 'address') { S.grudge('capella', 'sirius', 'shards', -2, 'Capella lost her mum\'s address. She agreed to it. She hasn\'t forgiven it.'); S.grudge('capella', 'algol', 'shards', -1, 'Algol kept his receipt over her mum. She knows it isn\'t fair. She doesn\'t care.'); }
    await chapterEnd(lost);
  },
};

async function chapterEnd(lost) {
  G.busy = true; G.mode = 'end';
  S.meta.objective = 'Chapter 1 complete.'; S.writeSlot('s3', 'End of Chapter 1');
  await UI.fade(true); UI.show('hud', false);
  const lines = [
    ['End of Chapter 1', 'The Redacted Briefcase'],
    ['Dossier: Sirius', lost === 'itch' ? 'Has forgotten someone called Pup. Does not know that he has. Keeps scratching his hand anyway.' : 'Still has the itch. Still doesn\'t know who Pup is. It is starting to feel like a name.'],
    ['Dossier: Capella', lost === 'address' ? 'Has forgotten her mum\'s address in the Margins. Has written "ask Sirius" on her wrist in grease pencil.' : 'Knows exactly where her mum lives. Hasn\'t been round in thirty years. Intends to, after this.'],
    ['Dossier: Algol', lost === 'receipt' ? 'Has signed a form he can no longer remember signing. Has started a receipt for the receipt.' : 'Still has the receipt for Form 9-B. Hasn\'t read it. Keeps it in his inside pocket, over his heart, where it itches.'],
    S.eraGet('concourse', 'tarazed') ? ['Audit residue', 'Tarazed lived through the Cold Winter. Mrs Gacrux has the tea trolley. Somewhere in the Registry, a clerk has noticed.'] : ['Audit residue', 'The Cold Winter took who it took. Mr Hamal still does the tea.'],
    ['Next: Chapter 2', 'Penumbra, a city in permanent dusk, built on a star nobody will admit is still burning.'],
  ];
  for (const [a, b] of lines) { UI.letterbox(true, a, b); await sleep(readTime(b)); }
  UI.letterbox(true, CHAPTERS[2], 'The night freight runs on through the dark to a market hung on chains.'); await sleep(3600);
  for (const id of S.d.party) S.d.chars[id].hp = CB.statsFor(id).maxHp;
  S.meta.objective = ''; UI.letterbox(false); UI.show('hud');
  loadArea('penumbra_market', 'start'); G.mode = 'explore'; G.busy = false; await UI.fade(false);
}

async function actEnd() {
  G.busy = true; G.mode = 'end';
  S.meta.objective = 'Act I complete. Saltmarch is next.'; S.quest('main3', 2, 'act'); S.writeSlot('s3', 'End of Act I');
  await UI.fade(true); UI.show('hud', false);
  const lines = [
    ['End of Act I', 'The Misfiled Corpse'],
    ['Dossier: Sirius', S.flag('signed_9b') ? 'Signed Form 9-B in Penumbra. His knee no longer hurts. He can no longer name the street he grew up on, and has started asking people.' : S.flag('lost_the_laugh') ? 'Heard a boy laughing in a jar in Penumbra and then lost it again. The itch on his hand has not gone away.' : 'Kept the boy\'s laugh from the jar. He plays it back in his head on the night freight. It is starting to have a face.'],
    ['Dossier: Capella', S.flag('lost_strike_song') ? 'Lost her dad\'s strike song. The Kiln crews taught it back to her by the brazier. It isn\'t the same, and she sings it anyway.' : 'Sang her dad\'s strike song on the Kiln picket line. Owes Nashira a spanner. Does not intend to pay.'],
    ['Dossier: Algol', S.flag('lost_lost_hour') ? 'Has two missing hours now. Keeps a receipt for each, with nothing written on either.' : 'Got his hour back. It contained a cup of tea and a man in a white hat asking him to sign something. He did not sign.'],
    ['Dossier: Mirfak', 'Written off by Fixed Points. Taken on by the party. Has started a file on himself, to save Algol the trouble. It is very thorough.'],
    ['Dossier: Officer Zubenelgenubi', 'A single line in a ledger on the floor of Rigel\'s depot. Balanced, at last. Mirfak keeps the ledger in his coat.'],
    [S.flag('alcyone_done') ? 'Audit residue' : 'Audit residue', 'Alcyone sits on the Kiln siding under a burnt blanket. The Hospice of Last Light is noisy. Somewhere in the Registry, a clerk has noticed that the books balance, and is frightened.'],
  ];
  for (const [a, b] of lines) { UI.letterbox(true, a, b); await sleep(readTime(b)); }
  UI.letterbox(true, 'Act II: The Redacted Borough', 'Capella steals Head Auditor Rigel\'s locomotive. Nobody is surprised. They name her the Long Exposure.'); await sleep(4200);
  UI.letterbox(true, CHAPTERS[4], 'Old light is strongest here.'); await sleep(3400);
  for (const id of S.d.party) S.d.chars[id].hp = CB.statsFor(id).maxHp;
  S.setFlag('act2', true, 'act'); S.meta.objective = ''; UI.letterbox(false); UI.show('hud');
  loadArea('meridian_observatory', 'start'); G.mode = 'explore'; G.busy = false; await UI.fade(false);
}

// ---------------------------------------------------------------- combat
let combatDone = null, sceneTrig = null; // sceneTrig: the trigger whose scene is playing, so a fight it starts can be lost and met again
function startEncounter(encId, src = null) {
  return new Promise(res => {
    combatDone = { res, encId, src, retry: src || sceneTrig, win: false };
    const c = ENCOUNTERS[encId]?.center || ARENA[encId] || (src ? { x: src.x, z: src.z } : { x: G.leader.pos.x, z: G.leader.pos.z });
    for (const p of G.partyActors()) { p.pos.x = clamp(p.pos.x, c.x - 14, c.x + 14); }
    CB.C.leader = G.leader; const dog = G.heel(); if (dog) { dog.root.visible = false; if (dog.blob) dog.blob.visible = false; dog.wasOn = false; }
    CB.startCombat(encId, G.world, G.leader, G.partyActors().filter(p => p !== G.leader), c);
    G.mode = 'combat';
  });
}
async function finishCombat(win) {
  const done = combatDone; combatDone = null; G.mode = 'explore';
  const lv0 = Object.fromEntries(S.d.party.map(id => [id, S.d.chars[id].lvl]));
  // persist the arena's map state (what you rotted stays rotted)
  for (const o of G.world.objects.values()) S.era(G.areaId, 'o:' + o.id, o.state, 'chrono');
  CB.endCombat(win); if (G.leader) syncParty();
  if (win) {
    for (const id of S.d.party) if (S.d.chars[id].lvl > lv0[id]) { UI.toast(`${CHARS[id].name} reached level ${S.d.chars[id].lvl}. A star point to spend.`, 'good'); sfx('level'); }
    if (done.encId === 'gienah') S.setFlag('gienah_done', true, 'combat');
    if (done.encId === 'reconciler') S.setFlag('zuben_done', true, 'combat');
    S.do({ t: 'defeated', id: done.encId }, 'combat');
    await sleep(500);
    const after = ENCOUNTERS[done.encId]?.after || AFTER[done.encId]; if (after) await play(after);
    if (done.encId === 'pro_train') { await travel('concourse', 'start'); UI.letterbox(true, 'Deneb Terminal', 'Ten to twelve. It has been ten to twelve for some time.'); await sleep(2600); UI.letterbox(false); }
  } else await defeat(done);
  refreshNpcs();
  done.res(win); return win;
}
async function defeat(done) {
  const d = DEFEAT[G.areaId] || DEFEAT.concourse;
  G.busy = true; await UI.fade(true);
  const straight = CB.C.wasStraight, cert = CERTIFICATE[Math.floor(Math.random() * CERTIFICATE.length)];
  UI.letterbox(true, d.title, straight ? d.text : `${d.text} ${cert}`);
  if (d.scrip) S.pay('scrip', Math.min(d.scrip, S.d.money.scrip), 'defeat'); if (d.heat) S.heat(d.heat, 'defeat');
  for (const id of S.d.party) S.d.chars[id].hp = Math.round(CB.statsFor(id).maxHp * 0.6);
  // let the fight happen again
  if (done.retry?.id) S.setFlag('trig_' + done.retry.id, false, 'defeat');
  for (const f of done.retry?.fx || []) if (f[0] === 'flag') S.setFlag(f[1], false, 'defeat');
  if (done.encId === 'gienah') S.setFlag('trig_t_gienah', false, 'defeat');
  if (done.encId === 'reconciler') S.setFlag('trig_t_zuben', false, 'defeat');
  if (done.encId === 'depot_yard') S.setFlag('met_capella', false, 'defeat');
  if (done.encId === 'rigel') { S.setFlag('trig_k_rigel_t', false, 'defeat'); S.setFlag('rigel_fight_on', false, 'defeat'); }
  await sleep(straight ? 3800 : 6200); UI.letterbox(false);
  if (done.encId === 'pro_train') { loadArea('freight_prologue', 'start'); await UI.fade(false); G.busy = false; return startEncounter('pro_train'); }
  const spawn = AREAS[G.areaId].spawns.bench ? 'bench' : AREAS[G.areaId].spawns.fromConcourse ? 'fromConcourse' : 'start';
  // second loss to the same boss: mention, once, that there is an easier setting
  const lost = S.meta.lost ||= {}; lost[done.encId] = (lost[done.encId] || 0) + 1;
  const offer = ENCOUNTERS[done.encId]?.boss && lost[done.encId] === 2 && S.options.diff !== 'story';
  loadArea(G.areaId, spawn); await UI.fade(false); G.busy = true;
  if (offer) {
    await UI.say('', 'That\'s twice now. There is a Story difficulty: slower attacks, softer hits, the same story. Nobody will write it down.');
    const i = await UI.choose([{ t: 'Switch to Story difficulty.' }, { t: 'Leave it as it is.' }], 'Difficulty'); UI.closeDialogue();
    if (i === 0) { S.options.diff = 'story'; S.saveOptions(); UI.toast('Story difficulty is on. You can change it in the menu, under Options.', 'good'); }
  }
  G.busy = false;
}

async function doDuel(id) {
  const r = await UI.duel(id, rollDie); const D = DUELS[id];
  if (r === 'win') { UI.toast('Duel won.', 'good'); if (id === 'd_gienah') { S.setFlag('gienah_collateral_broken', true, 'duel'); UI.toast('Gienah\'s Collateral rule is struck out before the fight.', 'cyan'); } else if (D.win) await play(D.win); }
  else if (r === 'lose') UI.toast(`${D.name} holds firm. Find more on him and try again.`, 'red');
  if (D.after && r !== 'quit') await play(D.after);
  if (D.fight) await startEncounter(D.fight);
}

// ---------------------------------------------------------------- the loop
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop); // booked first, so one bad frame can never freeze the game
  if (G.simulating) { last = now; return; }
  if (G.mode !== 'title') watchSpeed(now - last);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; G.t += dt;
  pollInput();
  if (G.mode !== 'title' && !G.paused) S.meta.playtime += dt;
  if (I.pressed('menu') && (G.mode === 'explore') && !G.busy) { if (!$('menu').classList.contains('hidden')) UI.closeMenu(); else if (!G.paused) UI.openMenu('items'); }
  if (ring && (G.busy || G.mode !== 'explore')) { trip = null; ring.visible = false; }
  if (!G.paused && G.world) {
    if (G.mode === 'explore') { explore(dt); autoKeep(dt); tannoy(dt); }
    else if (G.mode === 'combat') combat(dt);
    else if (G.mode === 'title') { E.cam.yaw += dt * 0.04; }
    for (const n of G.npcs) n.actor.update(dt, G.world, G.leader?.pos);
    for (const t of G.temps) t.update(dt, G.world, G.leader?.pos);
    G.world.update(dt, G.t);
    if (G.leader && G.lantern) G.lantern.position.set(G.leader.pos.x + Math.sin(E.cam.yaw) * 2.2, G.leader.pos.y + 3.2, G.leader.pos.z + Math.cos(E.cam.yaw) * 2.2);
    if (G.leader) updateCamera(dt, G.leader.pos, (o, d, m) => Math.max(1.6, G.world.rayDist(o, d, m) - 0.3));
  }
  if (G.world && !G.blind && $('die').classList.contains('hidden')) render(G.t); // blind: the automated tests have nobody watching
  if (G.mode !== 'title' && G.leader) { UI.update(dt); showWay(); }
  I.endFrame();
}

// a small brass pointer for people who have only just died: over the place if you can see it, at the edge of the screen if you can't
function showWay() {
  for (const p of G.partyActors()) p.root.visible = p === G.leader || G.mode !== 'explore' || E.camera.position.distanceToSquared(p.pos) > 7; // nobody stands in front of the camera
  const el = $('way'), L = G.leader, to = S.options.way && G.mode === 'explore' && !G.busy && !G.paused && !G.simulating && heading(G.areaId, PLACES, cond, L.pos, AREAS[G.areaId].props), d = to?.board ? 99 : to ? dist(L.pos.x, L.pos.z, to.x, to.z) : 0;
  const crowded = (UI.low || 0) > innerHeight * 0.6 - 30, off0 = !to || d < 5 || crowded; el.classList.toggle('hidden', off0); if (off0) return;
  if (to.board) { // up at the menu button, which opens on the right page
    const b = $('menu-btn').getBoundingClientRect(), q = $('radio-btn').getBoundingClientRect(), side = q.width > 0 && q.top > b.top + 20, x = side ? b.left - 13 : b.left + b.width / 2, edge = side ? b.left - 2 : innerWidth, s = el.lastElementChild; // beside it if the wireless is underneath
    el.style.transform = `translate(${x}px,${side ? b.top + b.height / 2 - 7 : b.bottom + 14}px)`; el.firstElementChild.style.transform = `rotate(${side ? -1.5708 : 3.1416}rad)`;
    if (s.textContent !== to.name) { s.textContent = to.name; el.half = s.offsetWidth / 2 + 8; } s.style.transform = `translateX(${Math.min(0, edge - el.half - x)}px) translateX(-50%)`; return;
  }
  const p = toScreen(to.x, (to.y || 0) + 2.6, to.z), W = innerWidth, H = innerHeight, x0 = 46, x1 = W - 46, y1 = H - (I.touch ? Math.min(H * 0.4, 260) : 130), y0 = Math.min(Math.max(Math.min(H * 0.34, 210), (UI.low || 0) + 14), y1 - 40), cx = W / 2, cy = (y0 + y1) / 2;
  let dx = p.x - cx, dy = p.y - cy; if (!p.vis) { dx = -dx; dy = Math.abs(dy) + H; } // behind you
  const k = Math.max(1, Math.abs(dx) / (cx - x0), dy > 0 ? dy / (y1 - cy) : -dy / (cy - y0)), off = k > 1.02 || !p.vis;
  el.style.transform = `translate(${cx + dx / k}px,${cy + dy / k}px)`; el.firstElementChild.style.transform = `rotate(${off ? Math.atan2(dy, dx) - Math.PI / 2 : 0}rad)`;
  const t = `${to.name} · ${Math.round(d)} paces`; if (el.lastElementChild.textContent !== t) { el.lastElementChild.textContent = t; el.half = el.lastElementChild.offsetWidth / 2 + 8; }
  el.lastElementChild.style.transform = `translateX(${clamp(0, el.half - cx - dx / k, W - el.half - cx - dx / k)}px) translateX(-50%)`;
}

function moveVector(yaw) {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw); // camera forward on the ground
  const mx = I.move.x, my = -I.move.y;
  return { x: fx * my + (-fz) * mx, z: fz * my + fx * mx, m: Math.min(1, Math.hypot(I.move.x, I.move.y)) };
}
let lookedAt = -9, walkT = 0;
function cameraFollow(dt, moved) { // one thumb should be enough: the camera comes round as you walk, unless you are steering it yourself
  if (Math.abs(I.look.x) + Math.abs(I.look.y) > 0 || I.looking) lookedAt = G.t;
  if (!(I.touch || I.padActive) || S.options.follow === false || G.simMove || moved < 0.5) return;
  const x = I.move.x; E.cam.yaw -= Math.sign(x) * x * x * 1.7 * Math.min(1, moved / 5) * clamp((G.t - lookedAt - 0.6) * 2, 0, 1) * dt;
}
// ---------------------------------------------------------------- tap to walk
let trip = null, ring = null, tapHint = 0;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function reach(t, close) { // near enough to use it? `close`: near enough to stop walking
  const L = G.leader, p = t.kind === 'npc' ? t.n.actor.pos : t.it || t.c, d = dist(L.pos.x, L.pos.z, p.x, p.z);
  if (Math.abs((p.y || 0) - L.pos.y) > (t.kind === 'crate' ? 1.2 : 1.5)) return false;
  return t.kind === 'npc' ? d < (close ? 1.7 : 2.4) : t.kind === 'item' ? d < (close ? Math.min(1.2, (t.it.r || 1.8) * 0.7) : t.it.r || 1.8) : d < t.c.s / 2 + (close ? 0.8 : 1.5);
}
function tapped(tap) { // the person or thing under the finger, if there is one
  const r = E.renderer.domElement.getBoundingClientRect(), cam = E.camera, near = I.touch ? 34 : 24; let best = null, bd = 1;
  const at = (x, y, z) => { const v = V3(x, y, z).project(cam); return v.z > 1 ? null : { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; };
  const consider = (t, x, y, z, h, wide) => {
    const a = at(x, y, z), b = at(x, y + h, z); if (!a || !b) return; const D = V3(x, y + h / 2, z).sub(cam.position), len = D.length(); if (len > 34) return;
    if (G.world.rayDist(cam.position, D.normalize(), len) < len - 1.3 && len > 5) return; // the other side of a wall
    const k = Math.max(0, Math.min(1, ((tap.x - a.x) * (b.x - a.x) + (tap.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1)));
    const px = Math.hypot(tap.x - a.x - (b.x - a.x) * k, tap.y - a.y - (b.y - a.y) * k), d = px / Math.max(near * 0.7, Math.min(near * 1.6, Math.abs(b.y - a.y) * wide)); if (d < bd) { bd = d; best = t; }
  };
  for (const n of G.npcs) if (n.def.dlg || n.def.shop) { const p = n.actor.pos; consider({ kind: 'npc', n }, p.x, p.y, p.z, 1.7, 0.35); }
  for (const it of PLACES[G.areaId]?.items || []) if (cond(it.if) && !(it.fade && (S.d.fade[it.fade] || 0) >= 1 && !S.d.anchors[it.fade])) consider({ kind: 'item', it }, it.x, it.y || 0, it.z, 1.2, 0.5);
  for (const c of G.world.smash) if (!c.gone && c.mesh.visible) consider({ kind: 'crate', c }, c.x, c.y, c.z, c.s, 0.6);
  return best;
}
function setOff(to, target, again = 0) {
  const L = G.leader, exits = PLACES[G.areaId]?.exits || [], inExit = (e, x, z, m) => Math.abs(x - e.x) < e.w / 2 + m && Math.abs(z - e.z) < e.d / 2 + m;
  const door = !target && exits.find(e => inExit(e, to.x, to.z, 1)); if (door) to = { x: door.x, z: door.z, y: door.y ?? to.y };
  const avoid = (x, z) => { for (const e of exits) if (e !== door && inExit(e, x, z, 0.55) && !inExit(e, L.pos.x, L.pos.z, 0.6)) return Infinity; for (const n of G.npcs) if (n !== target?.n && dist(n.actor.pos.x, n.actor.pos.z, x, z) < 0.8) return 2; return 0; };
  const { path } = findPath(G.world, L.pos, to, avoid, !!target || !!door);
  if (!path.length && !(target && reach(target))) { trip = null; return false; }
  const end = path[path.length - 1] || L.pos; trip = { path, i: 0, target, to, again, w: G.world, still: 0, last: 1e9, x: to.x, z: to.z, mx: target ? to.x : end.x, mz: target ? to.z : end.z, my: target ? to.y : end.y, t: 0 }; return true;
}
function startTrip(tap) {
  const L = G.leader, r = E.renderer.domElement.getBoundingClientRect(), t = tapped(tap), o = E.camera.position; let to;
  if (t) { const p = t.kind === 'npc' ? t.n.actor.pos : t.it || t.c; to = { x: p.x, y: p.y || 0, z: p.z }; }
  else { const d = V3((tap.x - r.left) / r.width * 2 - 1, 1 - (tap.y - r.top) / r.height * 2, 0.5).unproject(E.camera).sub(o).normalize(); to = pickGround(G.world, o, d, Math.max(0.5, o.distanceTo(L.pos) * 0.8), L.pos.y); }
  if (setOff(to, t)) sfx('ui', 0.6);
}
function tripStep(dt) { // which way to walk this frame, or null when there is nowhere to be
  const L = G.leader;
  if (I.tap) startTrip(I.tap);
  if (trip && (trip.w !== G.world || Math.hypot(I.move.x, I.move.y) > 0.2 || G.simMove)) trip = null; // the stick always wins
  if (!ring) { ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 28), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, depthWrite: false, fog: false })); ring.rotation.x = -Math.PI / 2; }
  ring.visible = !!trip; if (!trip) return null; const T = trip; T.t += dt;
  if (ring.parent !== E.scene) E.scene.add(ring); ring.position.set(T.mx, T.my + 0.05, T.mz); ring.scale.setScalar((T.target ? 1.5 : 1) * (1 + 0.12 * Math.sin(T.t * 6) + Math.max(0, 0.3 - T.t) * 3)); ring.material.opacity = 0.75;
  if (T.target?.kind === 'npc') { const p = T.target.n.actor.pos; T.mx = p.x; T.mz = p.z; if (dist(p.x, p.z, T.x, T.z) > 1.2) { setOff({ x: p.x, y: p.y, z: p.z }, T.target, T.again); return null; } } // they have wandered off
  const arrive = () => { const t = T.target; trip = null; if (t && reach(t)) { const p = t.kind === 'npc' ? t.n.actor.pos : t.it || t.c; if (!t.c?.gone) { L.wantRot = Math.atan2(p.x - L.pos.x, p.z - L.pos.z); act(t); } } return null; };
  if (T.target && reach(T.target, true)) return arrive();
  while (T.i < T.path.length && dist(L.pos.x, L.pos.z, T.path[T.i].x, T.path[T.i].z) < (T.i === T.path.length - 1 ? 0.15 : 0.3)) { T.i++; T.last = 1e9; }
  if (T.i >= T.path.length) return arrive();
  const p = T.path[T.i], d = dist(L.pos.x, L.pos.z, p.x, p.z); if (d < T.last - 0.02) { T.last = d; T.still = 0; } else T.still += dt;
  if (T.still > 0.5) { if (T.again < 2 && setOff(T.to, T.target, T.again + 1)) return null; return arrive(); }
  let left = d; for (let i = T.i + 1; i < T.path.length; i++) left += dist(T.path[i - 1].x, T.path[i - 1].z, T.path[i].x, T.path[i].z); T.left = left;
  return { x: (p.x - L.pos.x) / d, z: (p.z - L.pos.z) / d, m: 1, sp: Math.min(6.4, 1.6 + left * 2.2, 1.6 + d * 5) };
}
function cameraTrip(dt) { // swing round behind on a long walk, unless somebody is looking at something
  if (!trip || S.options.follow === false || trip.left < 2.5) return; const L = G.leader, a = L.rot + Math.PI - E.cam.yaw, d = Math.atan2(Math.sin(a), Math.cos(a));
  E.cam.yaw += clamp(d, -1, 1) * 1.1 * clamp((G.t - lookedAt - 0.8) * 2, 0, 1) * dt;
}
function cameraInput() {
  E.cam.yaw -= I.look.x * 0.0055; E.cam.pitch = clamp(E.cam.pitch + I.look.y * 0.004, 0.02, 1.15);
  if (I.look.wheel) { E.cam.dist = clamp(E.cam.dist + I.look.wheel * 0.8, 3.2, 13); I.look.wheel = 0; }
}

function explore(dt) {
  const L = G.leader; if (!L) return;
  if (!G.busy) {
    cameraInput();
    const go = tripStep(dt); if (G.busy || G.mode !== 'explore') return; const mv = go || G.simMove || moveVector(E.cam.yaw);
    walkT = mv.m > 0.3 ? walkT + dt : 0; const stick = I.touch || I.padActive, px = L.pos.x, pz = L.pos.z; // a stick goes as fast as you push it; keys break into a run by themselves
    const sp = go ? go.sp : stick ? 7 * Math.min(1, mv.m * 1.25) : (I.held('run') ? 7 : 3.6 + 3.4 * clamp((walkT - 0.35) * 2.5, 0, 1)) * mv.m, run = sp > 4.4;
    const want = mv.m > 0.05 ? { x: mv.x / (Math.hypot(mv.x, mv.z) || 1) * sp, z: mv.z / (Math.hypot(mv.x, mv.z) || 1) * sp } : { x: 0, z: 0 };
    if (I.pressed('dodge')) { if (run && mv.m > 0.3) { L.vel.x = want.x * 1.9; L.vel.z = want.z * 1.9; L.state = 'dodge'; L.lock = 0.35; sfx('dodge'); } else { L.jump(); sfx('step'); } }
    L.lock -= dt; if (L.lock <= 0 && L.state === 'dodge') L.state = 'idle';
    const s = L.step(dt, G.world, L.lock > 0 ? { x: L.vel.x, z: L.vel.z } : want, run ? 34 : 30, L.lock <= 0);
    for (const n of G.npcs) { // people are solid too
      const a = n.actor.pos, d = dist(L.pos.x, L.pos.z, a.x, a.z); if (d > 0.7 || d < 0.01 || Math.abs(a.y - L.pos.y) > 1.2) continue;
      const r = G.world.resolve(a.x + (L.pos.x - a.x) / d * 0.7, a.z + (L.pos.z - a.z) / d * 0.7, L.radius, L.pos.y); if (G.world.groundAt(r.x, r.z, L.pos.y + 0.05) !== -Infinity) { L.pos.x = r.x; L.pos.z = r.z; }
      if (mv.m > 0.3 && !L.air) { const ex = (L.pos.x - a.x) / d, ez = (L.pos.z - a.z) / d, w = Math.hypot(want.x, want.z) || 1; if ((ex * want.x + ez * want.z) / w < -0.5) { const k = (ez * want.x - ex * want.z >= 0 ? 1 : -1) * 2.6 * dt, q = G.world.resolve(L.pos.x + ez * k, L.pos.z - ex * k, L.radius, L.pos.y); if (G.world.groundAt(q.x, q.z, L.pos.y + 0.05) !== -Infinity) { L.pos.x = q.x; L.pos.z = q.z; } } } // excuse me
    }
    cameraFollow(dt, dist(px, pz, L.pos.x, L.pos.z) / dt); cameraTrip(dt);
    if (I.touch && !S.options.tapHint && !G.simMove && (tapHint += dt) > 0.8) { S.options.tapHint = true; S.saveOptions(); UI.toast('Tap where you want to go and Sirius will walk there. Tap a person to talk to them.'); }
    if (L.landed) { L.landed = false; sfx('step', 0.5); }
    L.animate(dt, s);
    if (s > 1 && Math.floor(G.t * (run ? 3.4 : 2.2)) !== Math.floor((G.t - dt) * (run ? 3.4 : 2.2))) sfx('step', 0.25);
    if (I.pressed('switch')) cycleLeader();
    if (I.pressed('radio')) tuneRadio();
    interactions();
    triggers();
    exits(dt);
  } else { L.state = 'idle'; L.step(dt, G.world, { x: 0, z: 0 }); L.animate(dt, 0); }
  followers(dt);
  if (G.lift) liftAnim(dt);
}
function followers(dt) {
  const L = G.leader; let i = 0;
  for (const p of [...G.partyActors(), G.heel()]) {
    if (!p || p === L) continue; i++;
    const dog = p.id === 'gomeisa', back = dog ? 0.2 : 1.5 * i, side = dog ? 1.15 : i % 2 ? 0.9 : -0.9; // Sirius's left heel, exactly
    const tx = L.pos.x - Math.sin(L.rot) * back + Math.cos(L.rot) * side, tz = L.pos.z - Math.cos(L.rot) * back - Math.sin(L.rot) * side;
    const d = dist(p.pos.x, p.pos.z, tx, tz);
    if (d > 14 || Math.abs(p.pos.y - L.pos.y) > 2.5 && d > 4) { p.pos.set(tx, L.pos.y, tz); }
    const sp = d > 4 ? 7.8 : d > 2.2 ? 6 : d > 0.9 ? 3.4 : 0;
    const want = sp ? { x: (tx - p.pos.x) / d * sp, z: (tz - p.pos.z) / d * sp } : { x: 0, z: 0 };
    const s = p.step(dt, G.world, want); p.animate(dt, s);
  }
}
function cycleLeader() {
  const ps = G.partyActors().filter(p => !(G.mode === 'combat' && p.dead)); if (ps.length < 2) return;
  const i = ps.indexOf(G.leader); switchTo(ps[(i + 1) % ps.length].id);
}
function switchTo(id) {
  const a = G.party[id]; if (!a || (G.mode === 'combat' && a.dead)) return;
  G.leader = a; CB.C.leader = a; S.meta.active = id; sfx('ui');
}

// ---------------------------------------------------------------- interaction
let curTarget = null;
function nearby() {
  const L = G.leader; let best = null, bd = 99;
  const place = PLACES[G.areaId] || { items: [], npcs: [] };
  for (const n of G.npcs) {
    if (!n.def.dlg && !n.def.shop) continue;
    const d = dist(L.pos.x, L.pos.z, n.actor.pos.x, n.actor.pos.z); if (d < 2.4 && d < bd && Math.abs(n.actor.pos.y - L.pos.y) < 1.5) { bd = d; best = { kind: 'npc', n, label: `Talk to ${n.def.label}` }; }
  }
  for (const it of place.items) {
    if (!cond(it.if)) continue;
    if (it.fade && (S.d.fade[it.fade] || 0) >= 1 && !S.d.anchors[it.fade]) continue;
    if (Math.abs((it.y || 0) - L.pos.y) > 1.6) continue;
    const d = dist(L.pos.x, L.pos.z, it.x, it.z); if (d < (it.r || 1.8) && d < bd) { bd = d; best = { kind: 'item', it, label: it.label }; }
  }
  if (!best) for (const c of G.world.smash) { // people and evidence first, vandalism second
    if (c.gone || !c.mesh.visible || Math.abs(c.y - L.pos.y) > 1.2) continue;
    const d = dist(L.pos.x, L.pos.z, c.x, c.z) - c.s / 2; if (d < 1.5 && d < bd) { bd = d; best = { kind: 'crate', c, label: AREAS[G.areaId].hush ? 'Lift the lid, quietly' : 'Whack the crate' }; }
  }
  return best;
}
function interactions() {
  const t = nearby(); curTarget = t;
  let chrono = null; // with somebody or something to use beside you, only what you are right on top of, and never the furniture
  for (const o of G.world.objects.values()) { const d = dist(G.leader.pos.x, G.leader.pos.z, o.x, o.z); if (d < (t ? 3 : 4.5) && Math.abs((o.y || 0) - G.leader.pos.y) < 2.5 && !(t && (['crate', 'pipe'].includes(o.type) || t.it && dist(t.it.x, t.it.z, o.x, o.z) < 1)) && (!chrono || d < chrono.d)) chrono = { o, d }; }
  UI.prompt(t?.label); UI.chrono(chrono?.o);
  if (chrono && (I.pressed('rewind') || I.pressed('age'))) {
    const mode = I.pressed('rewind') ? 'rewind' : 'age';
    if (CB.applyChrono(chrono.o, mode, false)) { S.era(G.areaId, 'o:' + chrono.o.id, chrono.o.state, 'chrono'); bus.emit('chronoUsed', { o: chrono.o, mode, area: G.areaId }); UI.flash(0.2); if (chrono.o.id === 'lamp_under' && mode === 'rewind') lightUnder(); }
    else UI.toast(mode === 'rewind' ? `${chrono.o.label} is already as it was.` : `${chrono.o.label} can't get any older.`);
  }
  if (t && I.pressed('interact')) act(t);
}
function clearCrate(c) { c.gone = true; c.mesh.visible = false; const i = G.world.walls.indexOf(c.col); if (i >= 0) G.world.walls.splice(i, 1); }
function inCrate(area) { // what the next one here has in it
  const ch = AREAS[area].chapter || 1, seen = S.flag('crates_ch' + ch) || 0, odd = ODD_CRATES[ch]; S.setFlag('crates_ch' + ch, seen + 1, 'whack');
  if (odd && seen >= 1 && !S.flag('got_' + odd[0])) { S.setFlag('got_' + odd[0], true, 'whack'); S.setFlag('crates_whacked', (S.flag('crates_whacked') || 0) + 1, 'whack'); UI.toast(odd[1]); applyFx([['give', odd[0], 1]], []); return; }
  const k = CRATES[area] ? area : AREAS[area].chapter || 1, f = `crates_in_${k}`, n = S.flag(f) || (k === 1 && S.flag('crates_whacked')) || 0;
  S.setFlag(f, n + 1, 'whack'); S.setFlag('crates_whacked', (S.flag('crates_whacked') || 0) + 1, 'whack'); const [line, fx] = CRATES[k][n % CRATES[k].length]; UI.toast(line); applyFx([fx], []);
}
async function whack(c) { // one swing, and whatever was in it is yours
  const L = G.leader, W = G.world, area = G.areaId, dx = c.x - L.pos.x, dz = c.z - L.pos.z, d = Math.hypot(dx, dz) || 1; if (c.gone || c.hit) return; c.hit = true;
  if (AREAS[area].hush) { c.gone = true; L.wantRot = Math.atan2(dx, dz); S.setFlag(`crate_${area}_${c.key}`, true, 'whack'); inCrate(area); cratePost(W); return; } // people are asleep
  L.vel.set(0, 0, 0); L.wantRot = Math.atan2(dx, dz); L.state = 'attack'; L.rig.animT = 0; L.lock = 0.5; sfx('whiff'); await sleep(170); if (G.world !== W || G.mode !== 'explore') { c.hit = false; L.lock = 0; return; }
  clearCrate(c); S.setFlag(`crate_${area}_${c.key}`, true, 'whack'); PROPS.cratebits(W, { x: c.x, y: c.y, z: c.z, s: c.s, tint: c.tint, dx: dx / d, dz: dz / d }); sfx('heavy'); sfx('crack'); shake(0.18);
  inCrate(area); await sleep(330); if (L.state === 'attack' && G.mode === 'explore') { L.lock = 0; L.state = 'idle'; }
  cratePost(W);
}
async function cratePost(W) { // the Crate Department has noticed
  const n = S.flag('crates_whacked') || 0, id = Object.keys(CRATE_POST).filter(k => n >= +k).map(k => CRATE_POST[k]).find(f => !S.flag(f)); if (!id) return;
  await sleep(900); if (G.world === W && G.mode === 'explore' && !G.busy && !S.flag(id)) play(id);
}
async function act(t) {
  if (t.kind === 'crate') return whack(t.c);
  if (t.kind === 'npc') {
    const n = t.n; n.actor.talking = 3;
    if (n.def.shop) return shopUntilClosed(n.def.shop);
    return play(n.def.dlg);
  }
  const it = t.it;
  if (it.scene) return play(it.scene);
  if (it.evidence) { applyFx([['evidence', it.evidence]], []); return; }
  if (it.give) { applyFx([['give', it.give, it.n || 1]], []); if (it.flag) S.setFlag(it.flag, true, 'pickup'); for (const [k, n] of it.also || []) applyFx([['give', k, n]], []); return; }
  if (it.money) { applyFx([['money', it.money[0], it.money[1]]], []); if (it.flag) S.setFlag(it.flag, true, 'pickup'); return; }
  if (it.text) { if (it.flag) S.setFlag(it.flag, true, 'read'); G.busy = true; await UI.say('', it.text); UI.closeDialogue(); G.busy = false; return; }
  if (it.action) return ACTIONS[it.action]?.(it);
}
function nextStop(a) {
  return (a === 'coalsack_wood' && S.d.evidence.includes('ev_preamble')) || (a === 'deleted_library' && S.flag('w_pruners_done')) ||
    (a === 'retrograde_saltmarch' && S.flag('l_polaris_done')) || (a === 'pleiades_resort' && S.flag('r_chosen')) ||
    (a === 'still_city' && S.flag('pl_maia_done')) || (a === 'compiling_hall' && S.flag('st_achernar_done'));
}
async function rideTo(area, spawn, caption = '') {
  G.busy = true; const ch = AREAS[area].chapter || 1; const first = ch > (S.meta.chapterSeen || 0) && !S.flag('visited_' + area);
  if (G.areaId === 'meridian_observatory' && area === 'coalsack_wood') await play('o_depart');
  await UI.fade(true);
  if (first) { S.meta.chapterSeen = ch; UI.letterbox(true, CHAPTERS[ch], caption || ''); await sleep(3200); UI.letterbox(false); }
  loadArea(area, spawn); await UI.fade(false); G.busy = false;
}
// long enough to read an ending card on a phone
const readTime = t => Math.max(4000, 1500 + t.length * 38);
async function act2End() {
  G.busy = true; G.mode = 'end';
  S.writeNgReceipt({ kept: S.flag('lost_itch') ? 'none' : 'itch', heat: S.d.heat, tarazed: !!S.eraGet('concourse', 'tarazed'), signed: !!S.flag('signed_9b'), saltmarch: S.flag('saltmarch_restored') ? 'restored' : 'sealed', when: Date.now() });
  S.meta.objective = 'Act II complete. Act III, The Back-Dated Verdict, is next.'; S.writeSlot('s3', 'End of Act II');
  await UI.fade(true); UI.show('hud', false);
  const restored = S.flag('saltmarch_restored');
  const lines = [
    ['End of Act II', 'The Redacted Borough'],
    ['Dossier: Sirius', S.flag('gomeisa_joined') ? 'Had a brother. Says it out loud sometimes, to get used to it. Has a dog who sleeps across his feet and growls at anyone in a Fixed Points coat. The itch has stopped.' : 'Had a brother. Says it out loud sometimes, to get used to it. Goes back to the Coalsack now and then, to see a white dog under a gold tree.'],
    ['Dossier: Capella', S.flag('left_capella') && !S.flag('back_capella') ? 'Walked off the pier at Saltmarch. Is on a picket line somewhere, singing her dad\'s songs to people who don\'t know the words yet.' : S.flag('back_capella') ? 'Came back at the Pleiades. Still angry. Fixed the Long Exposure\'s brakes anyway, out of spite.' : 'Has not forgiven Mirfak. Has started teaching the Saltmarch families her dad\'s strike songs. They know some of the words already. That frightens her.'],
    ['Dossier: Algol', 'Has a case. An actual case, with exhibits. Has started typing it up in triplicate and is happier than anyone has ever seen him.'],
    ['Dossier: Mirfak', S.flag('left_mirfak') && !S.flag('back_mirfak') ? 'Got off the train at Saltmarch. Somewhere on the slow line he is writing a report about himself, addressed to nobody.' : 'Has stopped writing reports. Every Sunday night he sits up until midnight with his pen in his hand, and doesn\'t.'],
    ['Dossier: Antares', restored ? 'Heard somebody call his initial across the water at Saltmarch. Lays the second place at every meal, and now he waits a moment before he sits down.' : 'Lays a second place at every meal. Has stopped apologising for it.'],
    ['Dossier: Eta Carinae', S.flag('eta_joined') ? 'Vindicated. Insufferable about it. Has recalculated the eastern sky and put Saltmarch\'s star back on the chart, in red ink.' : 'Vindicated, in a caravan, at a ruined observatory, to anyone who will listen. Nobody does. She is fine with that.'],
    ['Audit residue', restored ? 'Saltmarch is coming back, a night at a time, forwards. At the Pleiades, two thousand people are remembering. In the Office of the Commissioner, Polaris has cancelled his holiday.' : 'Saltmarch goes on un-erasing, slowly, towards before. At the Pleiades, the forgetting is fading. Polaris has sent a note of thanks. Nobody opens it.'],
  ];
  for (const [a, b] of lines) { UI.letterbox(true, a, b); await sleep(readTime(b)); }
  UI.letterbox(true, 'Act III: The Back-Dated Verdict', 'The financial year ends at midnight, and the timeline compiles.'); await sleep(4200);
  for (const id of S.d.party) S.d.chars[id].hp = CB.statsFor(id).maxHp;
  S.setFlag('act3', true, 'act'); S.meta.objective = ''; UI.letterbox(false); UI.show('hud');
  G.mode = 'explore'; await rideTo('still_city', 'start');
}

// The last entry: Publish, Settle or Back-date, then the case dossiers and the credits.
async function finale() {
  G.busy = true;
  const opts = [{ t: 'Publish. Release the whole Index. Everything comes back, and the Margins go cold for a while.', k: 'publish' }];
  if (S.flag('met_mizar_still')) opts.push({ t: 'Settle. Restore what can be restored with Mizar, keep the heating on, and keep a list of what was left out.', k: 'settle' });
  opts.push({ t: 'Back-date. Write a verdict against the Peerage into the past, the same way they wrote the Act.', k: 'backdate' });
  await UI.say('', 'The last entry. Sirius holds the pen.'); const i = await UI.choose(opts, 'The last entry'); UI.closeDialogue();
  const end = opts[i].k; S.setFlag('ending_' + end, true, 'finale');
  const lines = {
    publish: [['Algol', 'Typed it all up and sent it everywhere. Every alibi undone, every correction reversed. It took the Margins three winters to warm up again. Nobody who lived through them complains. Several people complain constantly.'], ['Sirius', 'It\'s all theirs now. The good bits and the night. They get to decide what to carry.']],
    settle: [['Mizar', 'Restored what could be restored without bringing the roof in. Two thousand and six names came back. The list of what we left out is four pages long. I read it every year, on the last night of the financial year. Somebody has to.'], ['Sirius', 'It isn\'t justice. It\'s the bit of justice we could afford. Somebody keep a receipt.']],
    backdate: [['Algol', 'We wrote the verdict a year before the crime. It\'s airtight. It\'s legal. It\'s exactly what they did. I have never been so ashamed of a piece of paperwork in my life.'], ['Sirius', 'They\'ll never get out of it. Neither will we.']],
  }[end];
  for (const [a, b] of lines) await UI.say(a, b);
  UI.closeDialogue();
  S.writeNgReceipt({ ...(S.ngReceipt() || {}), kept: S.flag('lost_itch') ? 'none' : 'itch', heat: S.d.heat, saltmarch: S.flag('saltmarch_restored') ? 'restored' : 'sealed', ending: end, when: Date.now() });
  const verdict = report(S, end); S.writeReport(verdict);
  S.meta.objective = 'The end. The Second Audit (New Game+) is open on the title screen.'; S.writeSlot('s3', 'The End');
  G.mode = 'end'; await UI.fade(true); UI.show('hud', false);
  const left = w => S.flag('left_' + w) && !S.flag('back_' + w);
  const dossiers = [
    ['The Back-Dated Verdict', { publish: 'Published.', settle: 'Settled.', backdate: 'Back-dated.' }[end]],
    ['Dossier: Mira', S.flag('saltmarch_restored') && end !== 'backdate' ? 'Was on the platform at Deneb when the Saltmarch train came in. A woman got off it with a broom and no ticket, three hundred and thirty-nine years right behind her.' : { publish: 'Got her fare back, with three hundred and forty years of interest. Spent it on a train set. Runs it backwards, to annoy Sirius.', settle: 'Is on the list of what was left out, at her own request. "I like being the one nobody can find," she says, and leaves a stamped ticket on Sirius\'s bench every Thursday.', backdate: 'Was never on that train at all, according to the record. She is in a dossier in the Still City, between two minutes. Sirius visits. It is always 3:48.' }[end]],
    ['Dossier: Capella', left('capella') ? 'Never came back from the picket line. The strike at Kiln won. There\'s a song about it now, and it\'s her dad\'s tune.' : 'Fixed the Long Exposure for good and drives it on the slow line through the Margins, picking up anyone who missed the last train.'],
    ['Dossier: Algol', end === 'backdate' ? 'Resigned from the Audit Division. Keeps the verdict in a drawer and takes it out on bad nights to read the date.' : 'Promoted, against his will, to Head of Audit. His first act was to audit himself. He found three discrepancies and a receipt for an hour he had forgotten losing.'],
    ['Dossier: Mirfak', left('mirfak') ? 'Still on the slow line. Writes a report every Sunday, addressed to nobody, and posts it anyway.' : 'Writes no reports. Has taken up the cello, badly, and keeps a target for nothing at all.'],
    ['Dossier: Mr Albireo', 'Was seen at last. Got his saw back. His relatives have been told, and are coming to terms with it.'],
    S.flag('ret_ticket') ? ['Dossier: Fomalhaut', 'Used the return half. Got off at Flinders Street on a Tuesday, had a pie, looked both ways, and was back by ten to twelve. Says it was all right.'] : ['Dossier: Fomalhaut', 'The world ended, and he did not do a double shift. He has put in for the overtime anyway.'],
    ['The glossary', 'Forty pages, indexed, in Algol\'s handwriting. The Registry has adopted it as the standard work. It has been filed under Botany.'],
    ['Lost property', 'One trombone, returned to its owner. ' + (end === 'publish' ? 'The neighbours have asked for a correction.' : 'The neighbours have asked about Form 9-B.')],
    ['Dossier: Polaris', { publish: 'Moved. For the first time in the history of the sky, sailors cannot find north. They are managing.', settle: 'Moved, slightly. Sailors have to allow a degree. Mizar keeps a note of it on the list.', backdate: 'Has always been guilty, according to the record. He reads the verdict every morning, dated the year before he did it, and says it is a very good pen.' }[end]],
    ...(S.flag('st_praecipua_c') ? [['Dossier: Mr Praecipua', 'Went on. Stood completely still for the whole of the first night while everything went round him. The notices said he was "a little stiff". He has had them framed.']] : []),
    ...(S.flag('st_nihal_c') ? [['Dossier: Miss Nihal', S.flag('st_nihal_star2') ? 'Has nothing on her shelf. Has kept the shelf. Says it\'s in case anybody hands in a shelf.' : 'Still dusts the shelf. Still leaves the light on. People keep handing in the light.']] : []),
    ['Audit residue', S.flag('saltmarch_restored') ? 'Saltmarch is running forwards. The barges are back on the water, and the lighthouse turns the right way round.' : 'Saltmarch is still asleep under its lighthouse. One day somebody will wake it, and it will be theirs to do.'],
    ['Dossier: Antares', S.flag('antares_gone') && S.flag('saltmarch_restored') ? 'His star went out in the compiling engine. Every table on the Long Exposure lays a place for him. On Sundays a lighterman comes up from Brine Street and sits in the other chair. He was told he needn\'t wait. He waits.' : S.flag('antares_gone') ? 'His star went out in the compiling engine. The record shows one unfired shot, and then a second, which slowed the year by eleven minutes. Every table on the Long Exposure lays a place for him.' : 'Lays a second place at every meal.'],
    ['Dossier: Sirius', S.flag('saltmarch_restored') && end !== 'backdate' ? 'Retired again. Goes home on Sundays. There is a boy on the lighthouse steps who always sees the train first, and who can whistle now, a bit.' : S.flag('lost_itch') ? 'Retired again. Properly, this time. Sits on the Waiting Bench at Deneb Terminal and tells the newly dead which queue is shortest. He is usually wrong. They like him anyway.' : S.flag('r_knows') ? 'Retired again. Still has the itch, and knows who it is now. He goes and finds other people\'s. On Sundays he gets off at Saltmarch and sits on the lighthouse steps until it\'s dark.' : 'Retired again. Still has the itch, the one that says someone is missing. These days it\'s usually right, and he goes and finds them.'],
    ['Starbound Misfits', 'Thank you for travelling with us. Mind the gap. The Second Audit (New Game+) is open on the title screen.'],
  ];
  for (const [a, b] of dossiers) { UI.letterbox(true, a, b); await sleep(readTime(b)); }
  UI.letterbox(false); await showReport(verdict); await UI.fade(false); location.reload();
}
async function chooseLine(text, opts) { G.busy = true; await UI.say('', text); const c = await UI.choose(opts, ''); UI.closeDialogue(); G.busy = false; return c; }
async function say(lines) { G.busy = true; for (const [s, t] of lines) await UI.say(s, t); UI.closeDialogue(); G.busy = false; }

const ACTIONS = {
  async oldLight(it) {
    G.busy = true;
    const g = await rollDie({ kind: 'Timeline Bleed', desc: 'Old light never carries you cleanly. Read the glyphs, then throw.', outcomes: {
      conjunction: 'A clean crossing. Nothing follows you.', quorum: 'You arrive together and steady. Algol notarises it: +1 Favor.', parallax: 'You arrive a little to one side of where you meant to.',
      eclipse: 'Somebody\'s star eclipses in transit and arrives bruised: the party loses some health.', drift: 'The light drags. Everyone arrives tired: -10% health.', redaction: 'A Registry clerk logs the crossing. Heat +1.' } });
    if (g === 'quorum') S.earn('favor', 1, 'bleed'); if (g === 'redaction') S.heat(1, 'bleed');
    if (g === 'eclipse' || g === 'drift') for (const id of S.d.party) S.d.chars[id].hp = Math.max(1, Math.round(S.d.chars[id].hp - CB.statsFor(id).maxHp * (g === 'eclipse' ? 0.2 : 0.1)));
    S.do({ t: 'jump' }, 'oldlight');
    const [to, spawn] = it.to; const leavingPast = AREAS[G.areaId].past;
    if (leavingPast && G.areaId === 'meridian_past' && S.flag('mp_fight_done') && !S.flag('mp_erupted')) { await play('mp_eruption'); }
    sfx('warp'); UI.flash(0.9); await UI.fade(true); loadArea(to, spawn);
    if (g === 'parallax') { G.leader.pos.x += 3; G.leader.pos.z -= 2; }
    await UI.fade(false); G.busy = false;
  },
  async longExposure() {
    const D = [['concourse', 'start', 'Deneb Terminal'], ['penumbra_market', 'start', 'Penumbra'], ['kiln_yard', 'start', 'Kiln'], ['meridian_observatory', 'start', 'The Meridian Observatory'],
      ['coalsack_wood', 'start', 'The Coalsack Wood'], ['deleted_library', 'start', 'The Deleted Library'], ['retrograde_saltmarch', 'start', 'Retrograde: Saltmarch'], ['pleiades_resort', 'start', 'The Pleiades Resort'],
      ['still_city', 'start', 'Cygnus X-1: The Still City'], ['compiling_hall', 'start', 'The Compiling Hall']];
    const opts = D.filter(([a]) => a !== G.areaId && (S.flag('visited_' + a) || nextStop(a))).map(([a, sp, name]) => ({ t: nextStop(a) && !S.flag('visited_' + a) ? `${name} (new: Fomalhaut has a timetable)` : name, a, sp }));
    if (!opts.length) return say([['fomalhaut', 'She won\'t go anywhere new without a timetable, and I haven\'t got one yet. Neither of us is happy about it.']]);
    G.busy = true; await UI.say('', 'The Long Exposure. Where to?');
    const i = await UI.choose(opts.concat([{ t: 'Stay here.' }]), 'The Long Exposure'); UI.closeDialogue();
    const o = opts[i]; if (!o) { G.busy = false; return; }
    if (!S.flag('visited_' + o.a)) { if (DLG['dep_' + o.a]) await play('dep_' + o.a); }
    else if (G.areaId !== 'retrograde_saltmarch') { const t = fresh(ALL_ABOARD); if (t) await say([['Fomalhaut', t]]); }
    await rideTo(o.a, o.sp);
  },
  async toCompiling() { await rideTo('compiling_hall', 'start', 'The financial year ends at midnight.'); },
  async toLibrary() { await rideTo('deleted_library', 'start', 'You follow the path of old light out of the wood, and the trees thin into shelves.'); },

  async lightwell() {
    if (!S.flag('lightwell_known')) await play('lightwell_first');
    G.busy = true;
    const g = await rollDie({ kind: 'Timeline Bleed', desc: 'Old light never carries you cleanly. Read the glyphs, then throw.', outcomes: {
      conjunction: 'A clean jump. Nothing follows you.', quorum: 'You arrive together and steady. Algol notarises it: +1 Favor.', parallax: 'You arrive a little to one side of where you meant to.',
      eclipse: 'Algol\'s star eclipses in transit. He arrives an hour behind himself.', drift: 'The Unremembering Clock ticks twice. Unanchored rooms fade faster.', redaction: 'A Registry clerk logs the jump. Heat +1.' } });
    if (g === 'quorum') S.earn('favor', 1, 'bleed'); if (g === 'redaction') S.heat(1, 'bleed');
    if (g === 'eclipse' && S.d.party.includes('algol')) UI.toast('Algol: "What did I miss?" You don\'t tell him.', 'cyan');
    S.do({ t: 'jump' }, 'lightwell');
    for (const r of ROOMS) if (!S.d.anchors[r]) { const v = Math.min(1, (S.d.fade[r] || 0) + (g === 'drift' ? 0.75 : 0.5)); S.do({ t: 'fade', region: r, v }, 'clock'); if (v >= 1) S.residue('fade_' + r, `The Undercroft's ${{ hall: 'Lost Luggage Hall', moths: 'Moth Archive', office: 'Old Ticket Office' }[r]} has faded off the books. What was in it is gone.`); }
    sfx('warp'); UI.flash(0.9); await UI.fade(true); loadArea('concourse_winter', 'lightwell');
    if (g === 'parallax') { G.leader.pos.x += 6; G.leader.pos.z -= 3; }
    await UI.fade(false); G.busy = false;
  },
  async lightwellBack() { sfx('warp'); UI.flash(0.9); G.busy = true; await UI.fade(true); loadArea('concourse', 'lightwell'); await UI.fade(false); G.busy = false; },
  async lift() {
    if (!S.eraGet('concourse', 'counterweight')) return say([['', 'The lift is seized. The counterweight hasn\'t moved since the Cold Winter. A brass plate says: SERVICE DUE.']]);
    sfx('whistle'); G.busy = true; await UI.fade(true); moveParty(AREAS.concourse.spawns.liftTop); await UI.fade(false); G.busy = false;
    if (!S.flag('office_seen')) { S.setFlag('office_seen'); await play('office'); }
  },
  async liftDown() { G.busy = true; await UI.fade(true); moveParty(AREAS.concourse.spawns.liftBottom); await UI.fade(false); G.busy = false; },
  async safe() {
    G.busy = true; await UI.say('', 'A Lost Property safe with two brass dials, each numbered one to seven. Someone has scratched a small plough above the handle.');
    const c = await UI.choose([{ t: 'Set the dials.' }, { t: 'Force it (Audit Check with the Star-Die).' }, { t: 'Leave it.' }], ''); UI.closeDialogue();
    let open = false;
    if (c === 0) {
      const nums = [1, 2, 3, 4, 5, 6, 7].map(n => ({ t: String(n) }));
      await UI.say('', 'First dial.'); const a = await UI.choose(nums, ''); await UI.say('', 'Second dial.'); const b = await UI.choose(nums, ''); UI.closeDialogue();
      if (a === 6 && b === 5) open = true; else { sfx('wrong'); await UI.say('', `${a + 1}, ${b + 1}. Nothing. The safe seems disappointed in you.`); UI.closeDialogue(); }
    } else if (c === 1) {
      const g = await rollDie({ kind: 'Audit Check', desc: 'Lean on the handle and hope the Registry isn\'t watching.', outcomes: { conjunction: 'It opens.', quorum: 'It opens, and a porter holds the door for you.', parallax: 'You hear the tumblers. The code is two numbers, one to seven.', eclipse: 'Nothing.', drift: 'The handle comes off in your hand.', redaction: 'An alarm bell. Heat +1.' } });
      if (g === 'conjunction' || g === 'quorum') open = true; if (g === 'redaction') S.heat(1, 'safe'); if (g === 'parallax') UI.toast('The safe takes two numbers. Someone painted a plough somewhere old.', 'cyan');
    }
    if (open) { sfx('stamp'); S.setFlag('safe_open', true, 'safe'); await UI.say('', 'The safe opens with a sigh, as if it had been holding its breath for sixty years. Inside: a ring, a Star-Shard, and a sachet of Redacted Dust.'); UI.closeDialogue(); applyFx([['give', 'lost_ring', 1], ['give', 'star_shard', 1], ['money', 'dust', 3]], []); }
    G.busy = false;
  },
  async bench() { await openBench(); },
  async liftLamp() { const o = G.world.objects.get('lamp_lift'); if (o && o.state === 'aged') { CB.applyChrono(o, 'rewind', false); S.era(G.areaId, 'o:lamp_lift', 'now'); } S.setFlag('lift_lit', true, 'lamp'); S.setFlag('sector_penumbra_market_lift', true, 'lamp'); G.world.revealSector('lift'); if (S.flag('met_vela') && !S.flag('hosp_seen')) { S.meta.objective = 'Ride the bucket lift to the Choir hospice.'; UI.objective(S.meta.objective); } UI.toast('The lamp burns as it did the night it was hung. The bucket lift wakes up and the far end of the Under-Deck is no longer Unverified.', 'cyan'); },
  async clearingDoor() {
    if (S.flag('engine_done') || S.item('clearing_key')) { await travel('clearing_house', 'fromMarket'); return; }
    return say([['', 'A brass door with a slot marked REMITTANCES. A notice: "This House opens for remittances only. Remittances arrive by bucket lift from the Hospice of Last Light."']]);
  },
  async chapelDoor() {
    if (!S.flag('adhara_won')) { const c = await chooseLine('The chapel door is shut, and an acolyte stands in front of it.', [{ t: 'Push past (the acolytes will object).' }, { t: 'Leave it. Talk to Mother Adhara first.' }]); if (c !== 0) return; S.heat(1, 'chapel'); if (!await startEncounter('pn_acolytes')) return; S.setFlag('adhara_won', true, 'forced'); }
    await travel('penumbra_hospice', 'chapel'); await play('p_engine_pre');
  },
  async toKiln() { await play('breakroom2'); G.busy = true; await UI.fade(true); UI.letterbox(true, CHAPTERS[3], 'Ash instead of rain, and a red sun nobody can look at.'); await sleep(3400); UI.letterbox(false); loadArea('kiln_yard', 'start'); await UI.fade(false); G.busy = false; },
  async divert() {
    const st = ['valve1', 'valve2', 'valve3'].map(id => G.world.objects.get(id)?.state);
    if (st[0] === 'aged' && st[1] === 'now' && st[2] === 'aged') { sfx('crash'); shake(0.6); await play('k_divert_ok'); return; }
    G.busy = true; await say([['', `The lever drops. The line shudders the wrong way: valve 1 ${st[0] === 'aged' ? 'open' : 'shut'}, valve 2 ${st[1] === 'aged' ? 'open' : 'shut'}, valve 3 ${st[2] === 'aged' ? 'open' : 'shut'}. Steam everywhere.`]]); G.busy = true;
    const g = await rollDie({ kind: 'Hazard Collision', desc: 'The wrong valves are open and the line is full of steam. Throw to see what the steam does.', outcomes: { conjunction: 'The steam vents harmlessly. Try again.', quorum: 'The strikers on the gantry shout which valve is wrong: valve 2 wants shutting.', parallax: 'You see the board from a new angle: rusted wheels count as open.', eclipse: 'A scald. Everyone takes 20 damage.', drift: 'The alarm brings the Lumen guards.', redaction: 'The Combine logs the incident. Heat +1.' } });
    G.busy = false;
    if (g === 'eclipse') for (const id of S.d.party) S.d.chars[id].hp = Math.max(1, S.d.chars[id].hp - 20);
    if (g === 'redaction') S.heat(1, 'steam'); if (g === 'quorum') UI.toast('"Valve two! Shut valve two!"', 'cyan');
    if (g === 'drift') await startEncounter('k_steam');
  },
  async workbench() { if (!S.flag('bench_tut')) await play('cap_bench'); else await openBench(true); },
  async plaque() {
    if (S.eraGet('concourse', 'tarazed')) return say([['', 'FOUNDERS OF THE LIGHTERMEN\'S UNION. Eight names. The seventh is TARAZED. Beside it, a name has been scratched out so hard the brass has gone bright.']]);
    return say([['', 'FOUNDERS OF THE LIGHTERMEN\'S UNION. Seven names, and an eighth line left blank, as if someone was expected and didn\'t come.']]);
  },
  async routePower() {
    G.busy = true;
    const g = await rollDie({ kind: 'Hazard Collision', desc: 'The gantry switch hasn\'t been thrown since the Cold Winter. The gantry is two bolts and a prayer.', outcomes: {
      conjunction: 'The switch throws cleanly.', quorum: 'It throws, and Capella says "nice". +1 Favor.', parallax: 'It sticks halfway, then goes.', eclipse: 'Nothing for a second. Then it catches.',
      drift: 'The gantry lurches and drops you onto the trackbed. It still throws.', redaction: 'The whole yard lights up, including the Audit Division\'s interest. Heat +1.' } });
    if (g === 'quorum') S.earn('favor', 1, 'switch'); if (g === 'redaction') S.heat(1, 'switch');
    if (g === 'drift') { shake(0.8); sfx('crash'); moveParty({ x: 16, z: -20, rot: 0, y: -1 }); for (const id of S.d.party) S.d.chars[id].hp = Math.max(1, S.d.chars[id].hp - 20); UI.toast('Everyone takes 20 damage. Capella has a name for whoever signed off that gantry.', 'red'); }
    S.setFlag('east_power', true, 'switch'); S.setFlag('sector_depot_east', true, 'switch'); G.world.revealSector('east');
    const lamp = G.world.objects.get('lamp_yard'); if (lamp && lamp.state === 'aged') { CB.applyChrono(lamp, 'rewind', false); S.era('depot', 'o:lamp_yard', 'now'); }
    UI.toast('Power routed. The east yard is no longer Unverified.', 'cyan'); G.busy = false;
  },
  async lightLamp() {
    const o = G.world.objects.get('lamp_under');
    if (o && o.state === 'aged') { CB.applyChrono(o, 'rewind', false); S.era('undercroft', 'o:lamp_under', 'now'); }
    lightUnder();
  },
  async routeReclaim() { S.setFlag('reclaim_power', true, 'power'); S.setFlag('sector_undercroft_reclaim_dark', true, 'power'); G.world.revealSector('reclaim_dark'); sfx('stamp'); UI.toast('Power runs down the corridor to Baggage Reclaim. Something up there starts going round.', 'cyan'); },
  async anchor(it) {
    const z = it.zone, name = { hall: 'Lost Luggage Hall', moths: 'Moth Archive', office: 'Old Ticket Office' }[z];
    if (S.d.anchors[z]) return say([['', `An Anchor Beacon hums on the pedestal. The ${name} is staying on the books.`]]);
    if ((S.d.fade[z] || 0) >= 1) return say([['', `The ${name} has already faded off the books. A beacon would only anchor the outline.`]]);
    if (!S.item('anchor')) return say([['', `An empty pedestal. An Anchor Beacon here would hold the ${name} in place through the next jump. You haven't got one.`]]);
    G.busy = true; const c = await UI.choose([{ t: `Anchor the ${name}. (${S.item('anchor')} beacon${S.item('anchor') > 1 ? 's' : ''} left.)` }, { t: 'Not this one.' }], ''); UI.closeDialogue(); G.busy = false;
    if (c) return;
    S.take('anchor', 1, 'anchor'); S.do({ t: 'anchor', region: z }, 'anchor'); S.do({ t: 'fade', region: z, v: 0 }, 'anchor');
    G.world.applyFade(z, 0); for (const av of G.world.anchorsVis) if (av.zone === z && av.beacon) av.beacon.visible = true;
    sfx('level'); UI.toast(`The ${name} is anchored. It will survive the jump.`, 'good');
  },
  async brake() {
    if (!S.flag('brake_hint')) { S.setFlag('brake_hint'); await play('brake_hint'); }
    G.busy = true; const c = await UI.choose([{ t: 'Fast-forward the bolt with the Chronometer.' }, { t: 'Leave it.' }], ''); UI.closeDialogue(); G.busy = false;
    if (c) return;
    sfx('age'); UI.flash(0.4); S.era('concourse', 'counterweight', true, 'chrono');
    S.residue('lift', 'The Concourse lift has worked since the Cold Winter. Stationmaster Menkar finds this suspicious.');
    UI.toast('Three hundred years of rust in a second. Somewhere in the present, a lift settles and starts working.', 'cyan');
  },
};
function lightUnder() { if (S.flag('office_lit')) return; S.setFlag('office_lit', true, 'lamp'); S.setFlag('sector_undercroft_office_dark', true, 'lamp'); G.world.revealSector('office_dark'); UI.toast('The lamp burns the way it did the day it was fitted. The doorway behind it is no longer Unverified.', 'cyan'); }
function moveParty(sp) { let i = 0; const r = sp.rot ?? G.leader.rot; if (sp.rot !== undefined) E.cam.yaw = r + Math.PI; for (const p of G.partyActors()) { const side = i ? (i % 2 ? 1.3 : -1.3) : 0; p.pos.set(sp.x + Math.cos(r) * side, sp.y ?? 0, sp.z - Math.sin(r) * side); p.vel.set(0, 0, 0); p.rot = sp.rot ?? p.rot; p.sync(); i++; } E.cam.target.copy(G.leader.pos); }

async function openBench(work = false) {
  for (const id of S.d.party) S.d.chars[id].hp = CB.statsFor(id).maxHp;
  S.do({ t: 'bench', area: G.areaId, spawn: 'bench' }, 'bench');
  sfx('level'); UI.toast(work ? 'Capella\'s workbench. Everyone has a sit down.' : 'You sit on the Waiting Bench. Everyone gets their breath back.', 'good');
  UI.openMenu(work ? 'craft' : 'ledger', true);
  return onceClosed();
}

// ---------------------------------------------------------------- triggers and exits
function triggers() {
  const place = PLACES[G.areaId]; if (!place) return; const L = G.leader;
  for (const t of place.triggers) {
    if (t.once && S.flag('trig_' + t.id)) continue;
    if (!cond(t.if)) continue;
    if (t.fade && (S.d.fade[t.fade] || 0) >= 1 && !S.d.anchors[t.fade]) continue;
    if (dist(L.pos.x, L.pos.z, t.x, t.z) > t.r) continue;
    if (t.once) S.setFlag('trig_' + t.id, true, 'trigger');
    fireTrigger(t); return;
  }
}
async function fireTrigger(t) {
  G.busy = true;
  if (t.spawnNpc) spawnTemp(t.spawnNpc);
  if (t.text) { UI.toast(t.text); }
  if (t.fx && !t.encounter) applyFx(t.fx, []);
  if (t.scene) { G.busy = false; sceneTrig = t; try { await play(t.scene); } finally { sceneTrig = null; } }
  if (t.encounter) { if (t.fx) applyFx(t.fx, []); G.busy = false; await startEncounter(t.encounter, t); }
  if (t.leave) refreshNpcs();
  G.busy = false;
}
function exits(dt) {
  G.exitCooldown -= dt; G.lockedMsgT -= dt; if (G.exitCooldown > 0) return;
  const place = PLACES[G.areaId]; if (!place) return; const L = G.leader;
  for (const e of place.exits) {
    if (Math.abs(L.pos.x - e.x) > e.w / 2 + 0.4 || Math.abs(L.pos.z - e.z) > e.d / 2 + 0.4) continue;
    if (!cond(e.if)) { if (G.lockedMsgT <= 0) { UI.toast(e.locked || 'Not this way.'); G.lockedMsgT = 3; } L.pos.x += (L.pos.x > e.x ? 1 : -1) * 0.6; continue; }
    S.meta.active = G.leader.id; travel(e.to, e.spawn); return;
  }
}
function liftAnim() {}

// ---------------------------------------------------------------- combat control
function combat(dt) {
  const L = G.leader; const C = CB.C;
  if (C.result && combatDone && !combatDone.ending) { combatDone.ending = true; const win = C.result === 'win'; C.result = null; if (win) { UI.banner('Reconciled', 'The account is settled'); sfx('level'); } setTimeout(() => finishCombat(win), win ? 1300 : 900); }
  CB.updateCombat(dt);
  const sdt = dt * C.timeScale;
  if (L.dead) { const alt = G.partyActors().find(p => !p.dead); if (alt) switchTo(alt.id); }
  // leader: movement relative to the arena camera
  cameraInput();
  const mv = G.simMove || moveVector(E.cam.mode === 'arena' ? E.cam.arenaYaw : E.cam.yaw);
  if (Math.abs(I.look.x) > 0) E.cam.arenaYaw -= I.look.x * 0.004;
  if (!L.dead) {
    const sp = 4.6 * mv.m; const n = Math.hypot(mv.x, mv.z) || 1;
    const want = (L.lock > 0) ? { x: L.vel.x * 0.9, z: L.vel.z * 0.9 } : { x: mv.x / n * sp, z: mv.z / n * sp };
    const acts = ['attack', 'heavy', 'art1', 'art2', 'burst', 'rewind', 'age', 'contradict', 'item'];
    for (const a of acts) if (I.pressed(a)) CB.partyAct(L, a);
    if (I.pressed('click')) CB.partyAct(L, 'attack');
    if (I.pressed('dodge')) CB.partyAct(L, 'dodge', mv.m > 0.2 ? { dir: { x: mv.x / n, z: mv.z / n } } : {});
    if (I.pressed('guard')) CB.partyAct(L, 'guard');
    if (I.held('guard') && L.guarding) L.guardHold = 0.1;
    if (I.pressed('switch')) cycleLeader();
    const s = L.step(sdt, G.world, want, L.lock > 0 ? 6 : 26); L.animate(sdt, s);
  } else { L.animate(sdt, 0); }
  for (const p of G.partyActors()) if (p !== G.leader) CB.updateAlly(p, sdt);
  UI.prompt(null);
}

// ---------------------------------------------------------------- saving
function thumb() {
  try { render(G.t); const c = document.createElement('canvas'); c.width = 160; c.height = 90; c.getContext('2d').drawImage(E.renderer.domElement, 0, 0, 160, 90); return c.toDataURL('image/jpeg', 0.6); } catch { return null; }
}
// ---------------------------------------------------------------- the dry end: announcements and muttering
const said = new Set(); let tannoyT = 14, quipAt = -99;
function fresh(list) { const l = (list || []).filter(t => !said.has(t)); if (!l.length) return null; const t = l[Math.floor(Math.random() * l.length)]; said.add(t); return t; }
function tannoy(dt) { // only while the player is wandering with nothing else on screen, and never the same line twice in a sitting
  const set = (G.areaId === 'penumbra_hospice' && S.flag('engine_done') && TANNOY.hospice_after) || TANNOY[G.areaId] || (G.areaId?.startsWith('kiln') ? S.flag('alcyone_done') ? TANNOY.kiln_after : TANNOY.kiln : null);
  if (!set || G.busy || G.radio < RADIO.length && !$('radio-sub').classList.contains('hidden') || !$('menu').classList.contains('hidden')) return;
  if (G.areaId === 'coalsack_wood' && dist(G.leader.pos.x, G.leader.pos.z, 0, -8) < 15) return; // quiet by the boy's tree
  if ((tannoyT -= dt) > 0) return; tannoyT = 38 + Math.random() * 22;
  const t = fresh(set[1]); if (t) { sfx('static'); UI.aside(set[0], t); }
}
bus.on('quip', ({ kind, who, foe }) => {
  const C = CB.C; if (HUSHED.has(foe) || G.simulating || C.lesson || !$('lesson').classList.contains('hidden') || C.enemies.some(e => STRAIGHT.has(e.type))) return;
  if (kind !== 'start' && (G.t - quipAt < 10 || Math.random() < 0.45)) return;
  const foeTalks = !!QUIPS[foe] && Math.random() < 0.5, id = foeTalks ? foe : who, t = fresh(QUIPS[id]?.[kind]); if (!t) return;
  quipAt = G.t; UI.aside(foeTalks ? ENEMIES[foe].name : id === 'gomeisa' ? '' : CHARS[id].name, t);
});
bus.on('combat-start', () => { UI.hush(); const foe = CB.C.enemies[0]?.type; setTimeout(() => { if (G.mode === 'combat') bus.emit('quip', { kind: 'start', who: G.leader?.id, foe }); }, 2400); });

// Progress inside an area is kept too: once the player has control again after a fight, scene or pick-up, and when the page is put away.
let settled = 0, savedLog = -1, savedAt = 0;
const canKeep = () => G.mode === 'explore' && !G.busy && !G.paused && !combatDone && G.leader && !G.leader.air && G.areaId !== 'freight_prologue' && $('menu').classList.contains('hidden') && $('dialogue').classList.contains('hidden') && $('title').classList.contains('hidden');
function keep(quiet) {
  const L = G.leader; S.meta.pos = { x: L.pos.x, y: L.pos.y, z: L.pos.z, rot: L.rot }; S.meta.active = L.id; if (!quiet) S.meta.thumb = thumb();
  savedLog = S.log.length; savedAt = G.t; if (S.autosave() && !quiet) UI.saved();
}
function autoKeep(dt) {
  if (!canKeep()) { settled = 0; return; }
  settled += dt; if (settled > 1.5 && S.log.length !== savedLog && G.t - savedAt > 15) keep();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && settled > 1 && canKeep()) keep(true); });
function saveTo(slot) {
  S.meta.pos = { x: G.leader.pos.x, y: G.leader.pos.y, z: G.leader.pos.z, rot: G.leader.rot }; S.meta.thumb = thumb(); S.meta.active = G.leader.id;
  if (S.sandbox) { UI.toast('Nothing done under audit is written down.', 'red'); return; }
  if (S.writeSlot(slot, 'Entry')) { UI.toast('Written in the Ledger.', 'good'); sfx('stamp'); } else UI.toast('The Ledger is full. Strike something out.', 'red');
}
async function loadFrom(slot) {
  UI.show('ledger', false); if (!$('menu').classList.contains('hidden')) UI.closeMenu();
  if (!S.readSlot(slot)) return;
  G.mode = 'intro'; G.busy = true;
  await UI.fade(true); UI.show('title', false); UI.show('hud');
  const pos = S.meta.pos; loadArea(S.meta.area, S.meta.spawn || 'bench');
  if (pos) moveParty(pos);
  G.mode = 'explore';
  // a save made while an ending was still being read out: carry on to where that ending was going
  const on = { 'Chapter 1 complete.': ['penumbra_market'], 'Act I complete. Saltmarch is next.': ['meridian_observatory', 'act2'], 'Act II complete. Act III, The Back-Dated Verdict, is next.': ['still_city', 'act3'] }[S.meta.objective];
  if (on) {
    for (const id of S.d.party) S.d.chars[id].hp = CB.statsFor(id).maxHp;
    if (on[1]) S.setFlag(on[1], true, 'act'); S.meta.objective = ''; S.meta.pos = null; return rideTo(on[0], 'start');
  }
  await UI.fade(false); G.busy = false;
  UI.toast('Ledger opened.', 'good');
}

// ---------------------------------------------------------------- the Pocket Wireless
let radioTimer = 0;
async function tuneRadio(i) {
  G.radio = i ?? (G.radio + 1) % (RADIO.length + 1);
  stopSpeech(); clearTimeout(radioTimer); const sub = $('radio-sub');
  if (G.radio >= RADIO.length) { sub.classList.add('hidden'); UI.toast('Wireless off.'); return; }
  const st = RADIO[G.radio]; sfx('static');
  const lines = st.lines; let k = 0; const myTune = G.radio;
  const next = () => {
    if (G.radio !== myTune) return;
    if (k >= lines.length) { sub.classList.add('hidden'); if (st.gives && !S.d.evidence.includes(st.gives)) applyFx([['evidence', st.gives]], []); return; }
    sub.innerHTML = `<b>${st.name}</b><br>${lines[k]}`; sub.classList.remove('hidden');
    if (S.options.voice) speak(lines[k], st.voice, st.rate, st.pitch);
    radioTimer = setTimeout(next, 1400 + lines[k].length * 62 / st.rate); k++;
  };
  next();
}

// fixed-step logic tick for automated playtests: no rendering, no wall clock
function simTick(dt) { G.t += dt; if (G.mode === 'combat') combat(dt); for (const n of G.npcs) n.actor.update(dt, G.world, G.leader?.pos); G.world.update(dt, G.t); I.endFrame(); }
G.dbg = { E, nearby, setOff, trip: () => trip, keep, canKeep, bus, rideTo: (a, s) => rideTo(a, s), simTick, render: () => { render(G.t); UI.update(0.016); }, chrono: (o, m = 'age') => CB.applyChrono(o, m, true), CB, S, enter: (a, sp) => { UI.show('title', false); UI.show('hud'); loadArea(a, sp); G.mode = 'explore'; G.busy = false; }, hurt: e => CB.hurtEnemy(e, 9999, { noBreak: true }), PLACES, UI, cond, loadArea, play, startEncounter, whack, travel, act, ACTIONS, CALLS, moveParty, refreshNpcs, tuneRadio };
// The Auditor's view: ` on a keyboard, seven taps on the title, or ?audit in the address. Fetched only when asked for.
const audit = () => import('./dev/auditor.js').then(m => m.toggle(G)).catch(e => { console.error(e); UI.toast('The auditor is not in today.', 'red'); });
addEventListener('keydown', e => { if (e.code === 'Backquote' && !e.repeat) { e.preventDefault(); audit(); } });
{ let taps = [], h = document.querySelector('.title-inner h1'); h.addEventListener('click', () => { const t = Date.now(); taps = [...taps.filter(x => t - x < 3000), t]; if (taps.length >= 7) { taps = []; audit(); } }); }
boot().then(() => { if (new URLSearchParams(location.search).has('audit')) audit(); });
