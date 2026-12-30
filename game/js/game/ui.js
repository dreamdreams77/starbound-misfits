// HUD, menus, the Ledger (save screen), duels and shops. Plain DOM; all of it readable at a glance.
import { ERRANDS } from '../data/strangers.js';
import { shelf, report } from '../data/report.js';
import { showReport } from './report.js';
import { $, esc, bus, clamp } from '../core/util.js';
import { S, xpFor } from '../core/state.js';
import { toScreen, E } from '../render/engine.js';
import { CHARS, ARTS, DOUBLE } from '../data/characters.js';
import { ITEMS, WEAPONS, GEMS, SYNERGY, EVIDENCE, CONTRADICTIONS, RECIPES } from '../data/items.js';
import { DUELS, RADIO } from '../data/dialogue.js';
import { AREAS, PLACES } from '../data/areas.js';
import { cond } from './scenes.js';
import { sfx } from '../core/audio.js';
import { SHOPS, CHAPTERS } from '../data/chapters.js';
import { I } from '../core/input.js';
import { LOOKS } from '../render/models.js';
import { icon } from './icons.js';

let G = null, C = null, combatApi = null;
const floats = [];
const portraits = {};
// Painted portraits from the concept art; everyone else gets a lit render of their model.
const PAINTED = new Set(['sirius', 'capella', 'algol', 'procyon', 'mirfak', 'antares', 'eta', 'eta_y', 'gomeisa', 'polaris', 'zuben', 'fomalhaut', 'mira', 'adhara', 'vela', 'gienah', 'rigel', 'keeper', 'maia', 'achernar', 'vindemia', 'diphda', 'kochab', 'canopus']);
// Speaker keys that are the same person as a painted portrait. eta_y has her own sepia "old light" file;
// polaris_y keeps no portrait on purpose, because the speaker name hides who he is.
const PORTRAIT_ALIAS = { antares_l: 'antares', keeper_npc: 'keeper' };
let CHAPTER_ART = {};
queueMicrotask(() => { CHAPTER_ART = { [CHAPTERS[1]]: 'platform', [CHAPTERS[2]]: 'penumbra_eclipse', [CHAPTERS[3]]: 'arena', [CHAPTERS[4]]: 'meridian', [CHAPTERS[7]]: 'retrograde', [CHAPTERS[8]]: 'pleiades', [CHAPTERS[5]]: 'forest', [CHAPTERS[6]]: 'library', 'Act II: The Redacted Borough': 'library', [CHAPTERS[9]]: 'stillcity', [CHAPTERS[10]]: 'consolidation', 'Act III: The Back-Dated Verdict': 'desk', 'The Back-Dated Verdict': 'desk', 'Starbound Misfits': 'platform', 'Deneb Terminal': 'terminal' }; });

export const QUESTS = {
  main: { name: 'The Redacted Briefcase', stages: [
    'Meet the 11:52 at Platform 4 and collect a briefcase from the luggage van.',
    'You have the briefcase. It holds the tax return of a star that went out three hundred years ago.',
    'The Terminal is sealed. Get out of sight: Capella\'s workshop is in the Freight Depot.',
    'Capella is with you. Head back to the Concourse and find a way past the lockdown.',
    'Algol is with you. Find out how long Inspector Zubeneschamali has been on shift.',
    '',
    'Platform Omega is open. Officer Zuben is waiting.',
    'Chapter complete. The night freight leaves for Penumbra.',
  ] },
  mira: { name: 'Lost Property: one child', stages: ['Mira ran into the Undercroft with Repossessor Gienah after her. Follow her.', 'Mira is safe in Lost Property.'] },
  tea: { name: 'The Tea Concession', stages: ['You gave Tarazed your coat in the Cold Winter. Something in the present has changed.', 'Mr Hamal has lost the tea concession to history. Find him a job: try the Stationmaster.'] },
  main2: { name: 'Follow the Money', stages: ['Find a way into the Clearing House. Vela the map-seller hears everything.', 'Find out what the Choir does with what it takes.', 'Use the remittance key on the Clearing House door.', 'Alcyone is to be burned in Kiln. Board the night freight.'] },
  main3: { name: 'Stars Are Not Coal', stages: ['Get onto the Kiln furnace floor and stop Alcyone being burned.', 'Alcyone is safe. Chairwoman Alnitak has sent you to Head Auditor Rigel.', 'Act I is over. Saltmarch is on the return, and Thuban is still paying for it.'] },
  vela: { name: 'Maps of Nowhere', stages: ['Vela lost three map pages: one on the Lantern Gallery, one in the Under-Deck bucket grease, one under the tonic stall.', 'Vela gave you a map of a borough that isn\'t anywhere: Saltmarch.'] },
  strike: { name: 'Three Centuries of Tuesdays', stages: ['Nashira wants the overtime chits from the Lumen Combine site office.', 'The strike has its chits. Nashira gave you Section 4 of the depot safety manual.'] },
  place: { name: 'The Second Place Setting', stages: ['', 'Antares sets a place for someone he can\'t remember.', 'Antares has the ring back. He still can\'t remember who it was for.', 'Antares has left the waiting room and joined you. He brought the second cup.'] },
  main4: { name: 'The Author', stages: ['Find out who wrote the Unremembering Act. Start at the Issuing Office.', 'Go back to the night of the Great Eruption through the old light.', 'The Act names no author, on purpose. Vela\'s map points to the Coalsack Wood.'] },
  eta: { name: 'A Third of an Observatory', stages: ['Eta Carinae wants proof the Registry was there the night of the Great Eruption.', 'Eta Carinae\'s name is cleared.'] },
  main5: { name: 'The Boy\'s Tree', stages: ['Find the boy\'s tree in the Coalsack Wood.', 'The Pruners take their orders from the Deleted Library.'] },
  main6: { name: 'Back-Dated', stages: ['Find the draft of the Unremembering Act in the Deleted Library.', 'Polaris wrote the Act the night after Saltmarch and dated it a year earlier.', 'Polaris let you go. Antares knows where Saltmarch is: Retrograde.'] },
  main7: { name: 'Goodbye, Hello', stages: ['Reach Saltmarch\'s Ledger at the lighthouse.', 'Decide what happens to Saltmarch.', 'Saltmarch is decided. The families are at the Pleiades Resort.'] },
  main8: { name: 'Clean Alibi', stages: ['Find whoever runs the Pleiades Resort.', 'Maia is beaten. You have a case against the Peerage.'] },
  main9: { name: 'The Still City', stages: ['Get a pass to the Afternoon Court: receipt, countersignature, stamp.', 'The Afternoon Court is open. First Clerk Achernar is waiting.', 'Achernar let time move. Take the Index lift down to the Compiling Hall.'] },
  main10: { name: 'The Consolidation', stages: ['Take the dock and put the case to the Peerage.', 'The year has compiled as far as it can. Polaris is at the engine.', 'Write the last entry.'] },
};
const ROOMS = { hall: 'Lost Luggage Hall', moths: 'Moth Archive', office: 'Old Ticket Office' };

const ODD = { // the odd items, drawn small
  boot: '<path d="M16 6h12v22l12 6q4 2 4 8H16z"/><path d="M16 38h28M20 12h8M20 18h8"/>', queue: '<path d="M8 16h32v5a4 4 0 0 0 0 8v5H8v-5a4 4 0 0 0 0-8z"/><path d="M20 21q4-4 7 0 1 3-7 9h8"/>',
  medal: '<path d="M16 6l6 16M32 6l-6 16M16 6h16"/><circle cx="24" cy="32" r="10"/><path d="M24 26v12M18 32h12"/>', map: '<path d="M6 12l12-4 12 4 12-4v28l-12 4-12-4-12 4zM18 8v28M30 12v28"/>',
  tuesday: '<path d="M15 6h18v6H15zM13 12h22q4 4 4 10v16q0 4-4 4H13q-4 0-4-4V22q0-6 4-10z"/><circle cx="24" cy="28" r="7"/><path d="M24 24v4l4 2"/>', teeth: '<path d="M8 18q16-12 32 0v5H8zM8 29h32v2q-16 14-32 0zM14 14v9M20 12v11M28 12v11M34 14v9M16 29v7M24 29v9M32 29v7"/>',
  clock: '<circle cx="24" cy="27" r="13"/><path d="M24 19v8l6 4M12 10l-5 5M36 10l5 5M15 38l-4 5M33 38l4 5"/>', umbrella: '<path d="M6 8q4 16 18 16T42 8M15 13l9 11 9-11M24 24v14q0 5-5 5t-5-4"/>',
  page: '<path d="M12 5h24v34l-4-3-4 4-4-4-4 4-4-4-4 3zM17 13h14M17 19h14M17 25h8"/>', sorry: '<path d="M6 12h36v25H6zM6 12l18 15 18-15"/>', echo: '<path d="M10 16v20q0 4 14 4t14-4V16"/><ellipse cx="24" cy="16" rx="14" ry="5"/><path d="M18 9q6-5 12 0M14 5q10-7 20 0"/>',
  key: '<circle cx="15" cy="16" r="8"/><path d="M21 22l18 18M33 34l4-4M28 29l4-4M9 22l-3 12M12 24l-1 12"/>', minute: '<path d="M14 6h20M14 42h20M16 6q0 12 8 18-8 6-8 18M32 6q0 12-8 18 8 6 8 18M20 38h8"/>', name: '<path d="M5 32q8-26 12-20t-7 22q8-14 12-12t0 10q6-12 8-8t1 7q5-6 12-4M8 41h32"/>',
};
export const UI = {
  bind(g, c, api) { G = g; C = c; combatApi = api; },
  show(id, on = true) { $(id).classList.toggle('hidden', !on); },
  toast(msg, cls = '') {
    const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = msg; $('toasts').prepend(d);
    while ($('toasts').children.length > (innerWidth < 640 ? 3 : 4)) $('toasts').lastChild.remove();
    setTimeout(() => { d.remove(); this.stack(); }, Math.max(4200, 1800 + msg.length * 55)); this.stack();
  },
  flash(a = 0.5) { const f = $('fx-flash'); f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; }); },
  banner(title, sub = '') {
    const b = $('combat-banner'); b.innerHTML = `${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}`; b.classList.remove('hidden');
    clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.add('hidden'), 1900);
  },
  float(x, y, z, text, cls = '') {
    const d = document.createElement('div'); d.className = 'fnum ' + cls; d.textContent = text; $('hud').appendChild(d);
    floats.push({ d, x, y, z, t: 0, dx: (Math.random() - .5) * 30, stack: floats.filter(f => f.t < 0.3).length });
  },
  objective(t) { $('objective').textContent = t || ''; this.stack(); },
  // the objective, the tannoy and the notices queue down the screen instead of standing on each other
  stack() {
    const a = $('aside'), t = $('toasts'), free = G?.mode === 'combat' || document.body.classList.contains('in-combat'); if (free) { a.style.top = t.style.top = ''; return; }
    const end = id => { const el = $(id), r = el.getBoundingClientRect(); return r.height && r.top < innerHeight / 2 ? r.bottom : 0; };
    let y = Math.max(end('objective'), end('radio-btn'), end('chapter-tag')) + 8; a.style.top = y + 'px';
    if (!a.classList.contains('hidden')) y = Math.max(y, end('aside') + 8); t.style.top = y + 'px'; this.low = Math.max(y, t.children.length ? t.getBoundingClientRect().bottom : 0);
  },
  combatOn(on) {
    this.show('ribbon', on); this.show('actionbar', on); this.show('target', false);
    document.body.classList.toggle('in-combat', on); this.stack();
    if (on) this.buildActionBar();
  },
  // the guided first fight: one card at a time, worded for the controls in use
  lesson(step, note) {
    const el = $('lesson'); clearTimeout(this._lt); this.lessonNow(false);
    for (const b of document.querySelectorAll('.teach')) b.classList.remove('teach');
    document.body.classList.toggle('lesson-on', !!step); if (!step) { el.classList.add('hidden'); return; }
    const t = I.touch, p = I.padActive && !t, art = ARTS[CHARS[G.leader?.id || 'sirius'].arts[0]].name;
    const T = {
      move: ['Move', t ? 'Put your left thumb on the lower left of the screen and drag.' : p ? 'Walk with the left stick.' : 'Walk with W, A, S and D.'],
      attack: ['Hit', `Walk up to an enforcer and ${t ? 'tap <b>Hit</b>' : p ? 'press <b>X</b>' : 'press <b>J</b> or click'}.`],
      guard: ['Parry', `A red ring closes around you before a blow lands. ${t ? 'Tap <b>Parry</b>' : p ? 'Press <b>RB</b>' : 'Press <b>L</b> or right-click'} as it reaches the white one.`],
      art1: ['Ability', `Abilities cost action points, the pips by your name. ${t ? `Tap <b>${esc(art)}</b> in the bottom row` : p ? `Press <b>LB</b> for <b>${esc(art)}</b>` : `Press <b>1</b> for <b>${esc(art)}</b>`}.`],
      finish: ['Now finish them', `The strip at the top shows each enemy move before it lands. Hit an enemy while its card is in the red to cancel the move.`],
    }[step];
    const i = ['move', 'attack', 'guard', 'art1'].indexOf(step);
    el.className = ''; el.innerHTML = `<h4>${T[0]}${i >= 0 ? `<i>${i + 1} of 4</i><button id="lesson-skip">Skip lesson</button>` : ''}</h4><p>${note ? esc(note) : T[1]}</p>`;
    if (i >= 0) $('lesson-skip').onclick = () => combatApi.endLesson(); else this._lt = setTimeout(() => this.lesson(null), 7000);
    const sel = step === 'move' ? '#stick' : `.tb[data-act=${step}],.ab[data-a=${step}]`;
    if (i >= 0) for (const b of document.querySelectorAll(sel)) b.classList.add('teach');
  },
  lessonDone() { this.lessonNow(false); $('lesson').classList.add('done'); },
  lessonNow(on) { if (this._now !== on) { this._now = on; document.body.classList.toggle('teach-now', on); } },
  // a caption nobody asked for: the tannoy, or somebody muttering mid-fight
  aside(name, text) {
    const el = $('aside'); el.innerHTML = `<b>${esc(name)}</b> ${esc(text)}`; el.classList.remove('hidden'); clearTimeout(this._at); this.stack();
    this._at = setTimeout(() => this.hush(), 2200 + text.length * 55);
  },
  hush() { clearTimeout(this._at); $('aside').classList.add('hidden'); this.stack(); },
  saved() { const el = $('saved'); el.classList.remove('hidden', 'go'); void el.offsetWidth; el.classList.add('go'); },
  hudArea(name, ch = 1) { $('area-name').textContent = name; $('chap-name').textContent = CHAPTERS[ch] || CHAPTERS[1]; },

  // ---------------- per-frame HUD ----------------
  update(dt) {
    // floating numbers
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i]; f.t += dt;
      const p = toScreen(f.x, f.y + f.t * 1.1, f.z);
      f.w ||= f.d.offsetWidth; f.d.style.transform = `translate(${clamp(p.x + f.dx - 30, 4, Math.max(4, innerWidth - f.w - 4))}px,${p.y - f.stack * 22}px)`; f.d.style.opacity = clamp(1.6 - f.t * 1.3, 0, 1);
      if (!p.vis) f.d.style.opacity = 0;
      if (f.t > 1.3) { f.d.remove(); floats.splice(i, 1); }
    }
    document.body.classList.toggle('no-heat', !S.d.heat); document.body.classList.toggle('alone', G.partyActors().length < 2);
    $('heat-val').textContent = S.d.heat; $('heat').title = `Bureaucracy Heat ${S.d.heat}/5: ${['quiet', 'noticed', 'patrols in the depot', 'extra enforcers in every fight', 'enemies hit 20% harder', 'they know your shoe size'][S.d.heat]}`;
    $('cur-scrip').textContent = S.d.money.scrip; $('cur-dust').textContent = S.d.money.dust; $('cur-favor').textContent = S.d.money.favor;
    this.partyCards();
    if (C?.active) { this.ribbon(); this.actionState(); this.targetPanel(); }
    this.gearline();
  },
  partyCards() {
    const host = $('party'); const members = G.partyActors();
    const key = members.map(m => m.id).join(',');
    if (host.dataset.k !== key) {
      host.innerHTML = members.map(m => `<div class="pcard" data-id="${m.id}"><div class="port" style="background-image:url(${this.portrait(m.id)})"></div><b>${CHARS[m.id].name}</b><div class="bar hp"><i></i></div><small class="hpn"></small><div class="pips">${'<u></u>'.repeat(6)}</div><small class="apn"></small></div>`).join('');
      host.dataset.k = key;
      for (const el of host.children) { el.style.pointerEvents = 'auto'; el.onclick = () => bus.emit('switchTo', el.dataset.id); }
    }
    for (const el of host.children) {
      const a = members.find(m => m.id === el.dataset.id); if (!a) continue;
      const inC = C?.active && a.maxHp;
      const hp = inC ? a.hp : S.d.chars[a.id].hp, max = inC ? a.maxHp : combatApi.statsFor(a.id).maxHp;
      el.querySelector('.bar i').style.width = (100 * clamp(hp / max, 0, 1)) + '%';
      el.querySelector('.hpn').textContent = `HP ${Math.ceil(hp)}/${max}`;
      const ap = inC ? a.ap : 6; const us = el.querySelectorAll('u'); us.forEach((u, i) => u.classList.toggle('on', i < Math.floor(ap)));
      el.querySelector('.apn').textContent = inC ? `AP ${Math.floor(ap)}/6` : `Lv ${S.d.chars[a.id].lvl}`;
      el.classList.toggle('active', a === G.leader); el.classList.toggle('down', inC ? a.dead : hp <= 0);
    }
  },
  portrait(id, kind = 'face') {
    id = PORTRAIT_ALIAS[id] || id;
    if (PAINTED.has(id)) return `assets/portraits/${id}_${kind}.jpg`;
    if (!portraits[id]) { try { portraits[id] = combatApi.portrait(id); } catch { portraits[id] = ''; } }
    return portraits[id];
  },
  ribbon() {
    const track = $('ribbon-track'); const want = [];
    for (const e of C.enemies) if (!e.dead && e.next) want.push({ k: e.id, label: e.next.def.name, x: e.next.left / 6, red: e.next.left <= 0.6, cls: 'enemy', icon: e.def.boss ? 'skull' : 'warn' });
    for (const e of C.enemies) if (!e.dead && e.staggered > 0) want.push({ k: e.id + 's', label: 'AUDITED', x: e.staggered / 6, cls: 'ally', icon: 'stamp' });
    for (const ec of C.echoes) want.push({ k: 'echo' + ec.owner.id, label: 'Echo: ' + CHARS[ec.owner.id].name, x: ec.t / 6, cls: 'ally', icon: 'echo' });
    const have = new Map([...track.querySelectorAll('.rcard')].map(n => [n.dataset.k, n]));
    for (const w of want) {
      let n = have.get(w.k); if (!n) { n = document.createElement('div'); n.dataset.k = w.k; n.innerHTML = `<i>${icon(w.icon)}</i><span></span>`; track.appendChild(n); }
      have.delete(w.k);
      n.className = `rcard ${w.cls}${w.red ? ' red' : ''}`; n.style.left = (clamp(w.x, 0, 1) * 100) + '%';
      n.querySelector('span').textContent = w.label;
    }
    for (const n of have.values()) n.remove();
  },
  buildActionBar() {
    const L = G.leader; if (!L) return;
    const arts = CHARS[L.id].arts;
    const acts = [
      ['attack', 'Attack', 1, 'J', 'attack'], ['heavy', 'Heavy', 2, 'K', 'heavy'], ['art1', ARTS[arts[0]].name, ARTS[arts[0]].ap, '1', arts[0]], ['art2', ARTS[arts[1]].name, ARTS[arts[1]].ap, '2', arts[1]],
      ['burst', 'Stellar Burst', 3, '3', 'burst'], ['rewind', 'Chrono-Rewind', 2, 'R', 'rewind'], ['age', 'Fast-Forward', 2, 'F', 'age'], ['contradict', 'Contradiction', 0, 'C', 'contradict'], ['item', 'Item', 1, '4', 'item'], ['dodge', 'Dodge', 1, 'Space', 'dodge'],
    ];
    const bar = $('actionbar'); bar.dataset.leader = L.id;
    bar.innerHTML = acts.map(([a, n, c, k, g]) => `<button class="ab" data-a="${a}" data-c="${c}"><span class="g">${icon(g, ARTS[g]?.icon || '')}</span><span class="n">${esc(n)}</span><span class="c">${c ? c + ' AP' : 'evidence'}</span><span class="k">${k}</span></button>`).join('');
    for (const b of bar.querySelectorAll('.ab')) { b.style.pointerEvents = 'auto'; b.onclick = () => I.fire(b.dataset.a); }
  },
  actionState() {
    const L = G.leader; const bar = $('actionbar'); if (!L) return;
    if (bar.dataset.leader !== L.id) this.buildActionBar();
    for (const b of bar.querySelectorAll('.ab')) {
      const a = b.dataset.a, c = +b.dataset.c; let ok = L.ap >= c && !L.dead;
      if (a === 'rewind' || a === 'age') { ok = ok && C.charges > 0 && !!C.chronoSel; b.querySelector('.c').textContent = `2 AP · ${C.charges}/${C.chargesMax}`; }
      if (a === 'contradict') { const t = C.enemies.find(e => !e.dead && e.ruleActive && e.def.rule); ok = !!t; b.querySelector('.c').textContent = t ? t.def.rule.name : 'no rule'; }
      if (a === 'item') { const n = (S.d.inv.tea || 0) + (S.d.inv.salts || 0) + (S.d.inv.firebomb || 0); b.querySelector('.c').textContent = `1 AP · ${n} left`; ok = ok && n > 0; }
      if (a === 'burst') { const syn = combatApi.synergyOf(L.id); b.querySelector('.c').textContent = syn ? `3 AP · ${syn.name}` : '3 AP'; }
      const forgot = C.forgotten?.has(a) && !L.stats?.fx?.remembers; if (forgot) { ok = false; b.querySelector('.c').textContent = 'forgotten'; }
      b.classList.toggle('hidden', a === 'contradict' && !C.enemies.some(e => e.def.rule) || (a === 'rewind' || a === 'age') && !!C.enc?.tutorial); // nothing to use it on yet
      b.classList.toggle('na', !ok); b.classList.toggle('forgot', !!forgot);
    }
  },
  targetPanel() {
    const t = combatApi.currentTarget(G.leader); const el = $('target'); if (!el.onclick) el.onclick = () => el.classList.toggle('open'); // tap for the full card on a phone
    if (!t) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    const rev = (k) => t.revealed[k] ? k : null;
    const weak = t.def.weak.map(k => t.revealed[k] ? cap(k) : '?').join(', '), res = t.def.resist.map(k => t.revealed[k] ? cap(k) : '?').join(', ');
    const nx = t.next ? `${t.next.def.name} in ${Math.max(0, t.next.left).toFixed(1)} s` : (t.staggered > 0 ? 'Audited' : '—');
    const face = this.portrait(t.def.model); const html = `<div class="tface"></div><b>${esc(t.def.name)}</b><div class="bar"><i style="width:${100 * clamp(t.hp / t.maxHp, 0, 1)}%"></i></div>
      <div class="rw">HP ${Math.max(0, Math.ceil(t.hp))}/${t.maxHp}</div>
      <div class="rw">Weak: ${weak || 'none'} · Resist: ${res || 'none'}</div>
      <div class="rw">Stagger <span class="st">${Math.round(t.staggered > 0 ? 100 : t.stagger)}%</span>${t.armor ? ` · Armour ${t.armor}/3` : ''}</div>
      <div class="rw">Next: ${esc(nx)}</div>
      ${t.def.rule ? `<div class="rw" style="color:${t.ruleActive ? '#ffd36b' : '#7a9'}">${t.ruleActive ? 'Rule' : 'Struck out'}: ${esc(t.def.rule.name)}. ${esc(t.def.rule.desc)}</div>` : ''}
      ${t.type === 'gienah' ? `<div class="rw" style="color:#ff8a70">Invoice: ${C.invoice}/5 lines</div>` : ''}
      ${t.type === 'reconciler' ? `<div class="rw">The books: ${t.rig.balance > 0.3 ? 'in your favour. He will Reconcile.' : t.rig.balance < -0.3 ? 'in his favour.' : 'balanced.'}</div>` : ''}`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; el.firstChild.style.backgroundImage = face ? `url(${face})` : 'none'; }
  },
  gearline() {
    const L = G?.leader; const el = $('gearline'); if (!L) { el.textContent = ''; return; }
    const c = S.d.chars[L.id]; const g = c.gems.filter(Boolean).map(id => `${GEMS[id].name.replace(' gem', '')} (${cap(GEMS[id].elem)})`);
    const syn = combatApi.synergyOf(L.id);
    let s = '<i>Star-slot gear</i>'; s += g.length ? `${g.join(' + ')}${syn ? ` <b>Linked: ${esc(syn.name)} unlocked</b>` : ''}` : 'No gems socketed';
    if (C?.active) { s += ` · Rewinds ${C.charges}/${C.chargesMax} · Focus ${Math.round(C.focus * 100)}%`; if (combatApi.nearCover(L)) s += ' · <b>Cover 40%</b>'; }
    if (el._h !== s) { el.innerHTML = s; el._h = s; }
  },
  prompt(text, key = 'E') {
    const p = $('prompt'); if (!text) { p.classList.add('hidden'); return; }
    p.innerHTML = `<kbd>${I.touch ? 'Use' : key}</kbd>${esc(text)}`; p.classList.remove('hidden');
  },

  // the Chronometer, out of a fight: a phone has no R and no F
  chrono(o) {
    const el = $('chrono'), k = o ? o.id + o.label + I.touch : ''; if (el.dataset.k === k) return; el.dataset.k = k; el.classList.toggle('hidden', !o); if (!o) return;
    el.innerHTML = `<b>${esc(o.label)}</b>` + [['rewind', 'Rewind', 'R'], ['age', 'Fast-forward', 'F']].map(([a, n, key]) => `<button data-c="${a}"><span class="g">${icon(a)}</span>${n}${I.touch ? '' : ` <kbd>${key}</kbd>`}</button>`).join('');
    for (const b of el.querySelectorAll('button')) b.onclick = () => { I.fire(b.dataset.c); b.blur(); };
  },

  // ---------------- dialogue box ----------------
  say(name, text, spk) {
    if (this.skipping) return Promise.resolve();
    const port = $('dlg-port'); const key = spk && (PAINTED.has(PORTRAIT_ALIAS[spk] || spk) || LOOKS[spk]) ? spk : null;
    if (port) { if (key && name) { port.style.backgroundImage = `url(${this.portrait(key, PAINTED.has(PORTRAIT_ALIAS[key] || key) ? 'bust' : 'face')})`; port.classList.remove('hidden'); $('dialogue').classList.add('has-port'); } else { port.classList.add('hidden'); $('dialogue').classList.remove('has-port'); } }
    $('dialogue').classList.remove('hidden'); $('dlg-name').textContent = name; $('dlg-choices').innerHTML = ''; $('dlg-next').classList.remove('hidden');
    const el = $('dlg-text'); el.innerHTML = '';
    // timing: "~" is a beat before a punchline, and every sentence takes a breath
    const beats = new Map(); let full = ''; for (const ch of text) { if (ch === '~') beats.set(full.length, 620); else full += ch; }
    for (const m of full.matchAll(/[.?!]["”']? (?=\S)/g)) { const at = m.index + m[0].length; if (!beats.has(at)) beats.set(at, 170); }
    return new Promise(res => {
      let i = 0, done = false; const narr = !name;
      const tick = () => { if (done) return; let wait = 16; for (let k = 0; k < 2; k++) { i++; if (beats.has(i)) { wait = beats.get(i); break; } } el.innerHTML = narr ? `<em>${esc(full.slice(0, i))}</em>` : esc(full.slice(0, i)); if (i < full.length) this._tw = setTimeout(tick, wait); else done = true; };
      if (beats.has(0)) this._tw = setTimeout(tick, beats.get(0)); else tick(); // a silence before the reply
      const adv = () => { if (!done) { done = true; clearTimeout(this._tw); el.innerHTML = narr ? `<em>${esc(full)}</em>` : esc(full); return; } cleanup(); sfx('ui', 0.3); res(); };
      const key = () => { if (I.pressed('interact') || I.pressed('confirm') || I.pressed('attack') || I.pressed('click')) adv(); };
      $('dlg-skip').onclick = e => { e.stopPropagation(); this.skipping = true; done = true; clearTimeout(this._tw); cleanup(); sfx('ui', 0.3); res(); }; // on to the next choice, or the end
      const box = $('dialogue'); box.onclick = adv; box.style.pointerEvents = 'auto';
      const iv = setInterval(key, 16);
      const cleanup = () => { clearInterval(iv); box.onclick = null; };
    });
  },
  choose(opts, name = '') {
    this.skipping = false;
    $('dialogue').classList.remove('hidden'); if (name !== null) $('dlg-name').textContent = name; $('dlg-next').classList.add('hidden');
    const host = $('dlg-choices');
    host.innerHTML = opts.map((o, i) => `<button data-i="${i}">${o.tag ? `<span class="tagc">${esc(o.tag)}</span>` : ''}${i + 1}. ${esc(o.t)}</button>`).join('');
    return new Promise(res => {
      let sel = 0; const btns = [...host.querySelectorAll('button')]; btns[0]?.focus(); const t0 = performance.now();
      const pick = i => { clearInterval(iv); removeEventListener('keydown', onKey); host.innerHTML = ''; sfx('ui'); res(i); };
      btns.forEach(b => b.onclick = e => { e.stopPropagation(); if (e.detail === 0 && performance.now() - t0 < 600) return; pick(+b.dataset.i); });
      const onKey = e => { const n = parseInt(e.key); if (n >= 1 && n <= opts.length) { removeEventListener('keydown', onKey); pick(n - 1); } };
      addEventListener('keydown', onKey);
      const iv = setInterval(() => {
        if (I.pressed('up')) { sel = (sel + btns.length - 1) % btns.length; btns[sel].focus(); }
        if (I.pressed('down')) { sel = (sel + 1) % btns.length; btns[sel].focus(); }
        if (performance.now() - t0 <= 600) { I.edge.delete('confirm'); I.edge.delete('interact'); }
        else if (I.pressed('confirm') || I.pressed('interact')) { removeEventListener('keydown', onKey); const f = btns.indexOf(document.activeElement); pick(f >= 0 ? f : sel); }
      }, 16);
    });
  },
  closeDialogue() { this.skipping = false; $('dialogue').classList.add('hidden'); $('dlg-choices').innerHTML = ''; },
  letterbox(on, caption = '', sub = '') { if (on) this.hush(); this.show('letterbox', on); const art = on && (CHAPTER_ART[caption] || (/^Dossier/.test(caption) ? 'desk' : null)); $('letterbox').classList.toggle('art', !!art); $('letterbox').style.backgroundImage = art ? `${art === 'pleiades' ? 'linear-gradient(180deg,#000c 0%,#0009 30%,#000b 50%,#0009 70%,#000d 100%)' : 'linear-gradient(180deg,#0009 0%,#0002 30%,#0006 50%,#0003 70%,#000b 100%)'},url(assets/art/${art}.jpg)` : ''; $('caption').innerHTML = caption ? `${esc(caption)}${sub ? `<small>${esc(sub)}</small>` : ''}` : ''; },
  fade(on) { $('fade').classList.toggle('on', on); return new Promise(r => setTimeout(r, 520)); },

  // ---------------- menus ----------------
  openMenu(tab = 'items', atBench = false) {
    this._bench = atBench; G.paused = true; this.show('menu');
    const tabs = [['map', 'Surveyor\'s Table'], ...((S.d.reserve || []).length ? [['party', 'Party']] : []), ['items', 'Inventory'], ['shelf', 'The Shelf'], ['gear', 'Gear & gems'], ['skills', 'Constellations'], ['clue', 'Clue Board'], ['journal', 'Journal'], ['grudge', 'Grudges & Alibis'], ['craft', 'Workbench'], ['radio', 'Wireless'], ['ledger', 'Ledger'], ['opts', 'Options'], ['help', 'Controls']];
    $('menu-tabs').innerHTML = tabs.map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('');
    for (const b of $('menu-tabs').children) b.onclick = () => this.openMenu(b.dataset.t, this._bench);
    $('menu-close').onclick = () => this.closeMenu(); $('menu-tabs').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    this['tab_' + tab](); $('menu-body').scrollTop = 0;
  },
  closeMenu() { this.show('menu', false); G.paused = false; bus.emit('menu-closed'); },
  tab_map(view = 'here') {
    const host = $('menu-body');
    const btns = `<div class="menu-buttons row" style="justify-content:flex-start;margin:0 0 8px"><button id="mv-here" ${view === 'here' ? 'disabled' : ''}>This district</button><button id="mv-line" ${view === 'line' ? 'disabled' : ''}>The line</button></div>`;
    host.innerHTML = btns + (view === 'here' ? mapHere() : mapLine());
    $('mv-here').onclick = () => this.tab_map('here'); $('mv-line').onclick = () => this.tab_map('line');
  },
  tab_party() {
    const card = (id, where) => { const c = S.d.chars[id]; return `<div class="item"><div><b>${esc(CHARS[id].name)}</b> <small>${esc(CHARS[id].title)}. Level ${c.lvl}.</small></div>${id === 'sirius' ? '<span class="muted">Always in</span>' : `<button data-sw="${where}:${id}">${where === 'party' ? 'Rest on the Long Exposure' : 'Bring along'}</button>`}</div>`; };
    $('menu-body').innerHTML = `<p class="muted">Four can travel together. The rest wait on the Long Exposure and keep up with the experience: they level with the party.</p><h3>Travelling</h3>${S.d.party.map(id => card(id, 'party')).join('')}<h3>On the Long Exposure</h3>${(S.d.reserve || []).map(id => card(id, 'reserve')).join('') || '<p class="muted">Nobody.</p>'}`;
    for (const b of $('menu-body').querySelectorAll('[data-sw]')) b.onclick = () => {
      const [where, id] = b.dataset.sw.split(':');
      if (where === 'party') S.do({ t: 'party', bench: id }, 'party');
      else { if (S.d.party.length >= 4) { UI.toast('Four is the most that fit in a compartment. Rest someone first.', 'red'); return; } S.do({ t: 'party', field: id }, 'party'); }
      sfx('ui'); this.tab_party();
    };
  },
  tab_items() {
    const inv = Object.entries(S.d.inv).filter(([, n]) => n > 0);
    const groups = { use: 'Consumables', key: 'Key items', mat: 'Materials', junk: 'Junk (Capella can use this)', lost: 'Lost Property', rare: 'Rare' };
    let h = '<div class="cols">';
    for (const [g, gn] of Object.entries(groups)) {
      const its = inv.filter(([id]) => ITEMS[id]?.kind === g); if (!its.length) continue;
      h += `<div class="card"><h4>${gn}</h4>${its.map(([id, n]) => `<div class="item"><div>${esc(ITEMS[id].name)} ×${n}<small>${esc(ITEMS[id].desc)}${ITEMS[id].owner ? ' Someone in the Terminal is missing this.' : ITEMS[id].hint ? ' ' + esc(ITEMS[id].hint) : ''}</small></div>${id === 'tea' ? `<button data-use="tea">Drink</button>` : ''}</div>`).join('')}</div>`;
    }
    h += `<div class="card"><h4>Purse</h4><div class="kv"><span>Transit Scrip</span><span>${S.d.money.scrip}: shops and the workbench</span><span>Redacted Dust</span><span>${S.d.money.dust}: forging keys and documents</span><span>Notarized Favors</span><span>${S.d.money.favor}: rigging the Star-Die and leaning on witnesses</span><span>Anchor Beacons</span><span>${S.item('anchor')}</span></div></div></div>`;
    $('menu-body').innerHTML = h;
    for (const b of $('menu-body').querySelectorAll('[data-use]')) b.onclick = () => { if (S.take('tea', 1, 'menu')) { for (const id of S.d.party) { const max = combatApi.statsFor(id).maxHp; S.d.chars[id].hp = Math.min(max, S.d.chars[id].hp + max * 0.45); } sfx('pickup'); this.toast('Everyone has a cup. Health restored.', 'good'); this.tab_items(); } };
  },
  tab_shelf(pick) {
    const all = shelf(S), found = all.filter(x => x.state !== 'gap').length, at = all.find(x => x.k === pick) || all.find(x => x.state !== 'gap') || all[0], was = { ret: 'Returned', fee: 'Returned, for money', have: at.lied ? 'In your bag. Denied.' : 'In your bag', gap: 'Not found' };
    $('menu-body').innerHTML = `<div class="shelf-wrap"><div class="card shelf-card" aria-live="polite"><h4>${esc(at.name)} <small class="st-${at.state}">${was[at.state]}</small></h4><p class="typed">${esc(at.tag)}</p><p>${esc(at.text)}</p></div>
      <div class="shelf">${all.map(x => `<button class="odd st-${x.state}${x.k === at.k ? ' on' : ''}" data-k="${x.k}" aria-label="${esc(x.name)}: ${{ ret: 'returned', fee: 'returned, for money', have: 'in your bag', gap: 'not found' }[x.state]}"><svg viewBox="0 0 48 48" aria-hidden="true">${ODD[x.k]}</svg></button>`).join('')}</div></div>
      <p class="muted">Odd things you've come across: ${found} of ${all.length}.</p><div class="menu-buttons row"><button id="interim">What they've written about you so far</button></div>`;
    for (const b of $('menu-body').querySelectorAll('.odd')) b.onclick = () => { const y = $('menu-body').scrollTop; sfx('ui'); this.tab_shelf(b.dataset.k); $('menu-body').scrollTop = y; $('menu-body').querySelector('.odd.on').focus(); };
    $('interim').onclick = () => { sfx('stamp'); showReport(report(S)); };
  },
  tab_gear() {
    let h = '<div class="cols">';
    for (const id of S.d.party) {
      const c = S.d.chars[id], w = WEAPONS[c.weapon], st = combatApi.statsFor(id), syn = combatApi.synergyOf(id);
      const owned = S.d.weaponsOwned.filter(x => WEAPONS[x].who === id);
      h += `<div class="card"><h4>${CHARS[id].name}: Lv ${c.lvl}</h4><div class="kv"><span>HP</span><span>${st.maxHp}</span><span>Attack</span><span>${st.atk}</span><span>Defence</span><span>${st.def}</span><span>XP</span><span>${c.xp}/${xpFor(c.lvl + 1)}</span></div>
      <p><b>${esc(w.name)}</b><br><small class="muted">${esc(w.desc)}</small></p>
      ${owned.length > 1 ? `<p>${owned.map(x => `<button data-w="${id}:${x}" ${x === c.weapon ? 'disabled' : ''}>${esc(WEAPONS[x].name)}</button>`).join(' ')}</p>` : ''}
      <div class="sockets">${c.gems.map((g, i) => `<div class="sock ${g ? 'filled' : ''}" data-s="${id}:${i}" title="${g ? esc(GEMS[g].desc) : 'Empty socket'}">${g ? esc(GEMS[g].name.replace(' gem', '')) : 'empty'}</div>${(w.links || []).some(([a]) => a === i) ? `<div class="link ${syn ? 'on' : ''}"></div>` : ''}`).join('')}</div>
      <small>${syn ? `Linked: <b>${esc(syn.name)}</b>. ${esc(syn.desc)}` : 'Link two gems for a synergy.'}</small></div>`;
    }
    h += `<div class="card"><h4>Loose gems</h4>${S.d.gemsOwned.length ? S.d.gemsOwned.map(g => `<div class="item"><div>${esc(GEMS[g].name)}<small>${esc(GEMS[g].desc)}</small></div></div>`).join('') : '<small class="muted">None. Click a socket to take a gem out; click an empty one to put a loose gem in. Changing gems in a fight costs 2 AP; here it\'s free.</small>'}</div></div>`;
    $('menu-body').innerHTML = h;
    for (const s of $('menu-body').querySelectorAll('.sock')) s.onclick = () => {
      const [id, i] = s.dataset.s.split(':'); const gems = [...S.d.chars[id].gems];
      if (gems[i]) { S.do({ t: 'gem', id: gems[i], n: 1 }, 'unsocket'); gems[i] = null; }
      else if (S.d.gemsOwned.length) { const g = S.d.gemsOwned[0]; S.do({ t: 'gem', id: g, n: -1 }, 'socket'); gems[i] = g; }
      S.do({ t: 'gems', char: id, gems }, 'socket'); sfx('ui'); this.tab_gear();
    };
    for (const b of $('menu-body').querySelectorAll('[data-w]')) b.onclick = () => { const [id, w] = b.dataset.w.split(':'); S.do({ t: 'equip', char: id, slot: 'weapon', id: w }, 'equip'); this.tab_gear(); };
  },
  tab_skills() {
    let h = '';
    for (const id of S.d.party) {
      const c = S.d.chars[id], tree = CHARS[id].tree;
      h += `<div class="card"><h4>${CHARS[id].name}: ${c.sp} star point${c.sp === 1 ? '' : 's'}</h4><div class="skillmap" data-c="${id}"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${tree.flatMap(n => n.links.map(l => { const m = tree.find(t => t.id === l); return `<line x1="${m.x * 100}" y1="${m.y * 100}" x2="${n.x * 100}" y2="${n.y * 100}" stroke="${c.skills.includes(n.id) && c.skills.includes(l) ? '#6ff3ff' : '#335'}" stroke-width=".6"/>`; })).join('')}</svg>
      ${tree.map(n => { const lit = c.skills.includes(n.id), avail = !lit && n.links.some(l => c.skills.includes(l)); return `<button class="snode ${lit ? 'lit' : ''} ${avail ? 'avail' : ''}" style="left:${n.x * 100}%;top:${n.y * 100}%" data-n="${id}:${n.id}" title="${esc(n.name)}">${esc(n.name)}</button>`; }).join('')}</div><div class="sinfo" id="si-${id}">Pick a star to read it. Lit stars are learnt; gold-ringed ones are next.</div></div>`;
    }
    $('menu-body').innerHTML = h;
    for (const b of $('menu-body').querySelectorAll('.snode')) b.onclick = () => {
      const [id, nid] = b.dataset.n.split(':'); const n = CHARS[id].tree.find(t => t.id === nid), c = S.d.chars[id];
      const lit = c.skills.includes(nid), avail = !lit && n.links.some(l => c.skills.includes(l));
      $('si-' + id).innerHTML = `<b>${esc(n.name)}</b>: ${esc(n.desc)} ${avail ? (c.sp > 0 ? `<button id="learn">Learn (1 star point)</button>` : '<span class="muted">Needs a star point. You get one each level.</span>') : lit ? '<span class="muted">Learnt.</span>' : '<span class="muted">Not connected yet.</span>'}`;
      const l = $('learn'); if (l) l.onclick = () => { S.do({ t: 'skill', char: id, id: nid }, 'learn'); sfx('level'); this.tab_skills(); };
    };
  },
  tab_clue() {
    const docs = [...S.d.evidence.map(id => ({ id, ...EVIDENCE[id] })), ...S.d.contradictions.map(id => ({ id, name: CONTRADICTIONS[id].name, text: CONTRADICTIONS[id].text, contra: true }))];
    let h = `<p class="muted">Pick two documents to set them against each other. If they contradict, you get a Contradiction to use in Duels and against enemies who hide behind a rule. A wrong pairing costs 1 Heat.</p><div class="evidence-grid">`;
    h += docs.map(d => `<button class="ev" data-id="${d.id}"><b>${d.contra ? '§ ' : ''}${esc(d.name)}</b>${esc(d.text)}</button>`).join('') + '</div><p id="clue-res" class="typed"></p>';
    $('menu-body').innerHTML = docs.length ? h : '<p class="muted">No documents yet.</p>';
    let first = null;
    for (const b of $('menu-body').querySelectorAll('.ev')) b.onclick = () => {
      if (!first) { first = b.dataset.id; b.classList.add('used'); $('clue-res').textContent = 'And set it against…'; return; }
      const a = first, c = b.dataset.id; first = null;
      for (const x of $('menu-body').querySelectorAll('.ev')) x.classList.remove('used');
      if (a === c) { $('clue-res').textContent = 'A document agrees with itself. Most of them do.'; return; }
      const hit = Object.entries(CONTRADICTIONS).find(([, k]) => (k.a === a && k.b === c) || (k.a === c && k.b === a));
      if (hit && !S.d.contradictions.includes(hit[0])) { S.do({ t: 'contradiction', id: hit[0] }, 'clue'); sfx('crack'); this.toast(`Contradiction: ${hit[1].name}`, 'cyan'); this.tab_clue(); }
      else if (hit) $('clue-res').textContent = 'You already have that one pinned.';
      else { S.heat(1, 'clue'); sfx('wrong'); $('clue-res').textContent = 'They don\'t contradict each other. A clerk notices you trying. Heat +1.'; }
    };
  },
  tab_journal() {
    let h = '<div class="cols"><div class="card"><h4>Cases</h4>';
    for (const [id, q] of Object.entries(QUESTS)) { const st = S.questStage(id); if (st < 0) continue; h += `<p class="qline"><b>${esc(q.name)}</b><br>${esc(q.stages[st] || q.stages.filter(Boolean).slice(-1)[0])}</p>`; }
    const owed = ERRANDS.filter(e => S.flag(e.met)); if (owed.length) h += '</div><div class="card"><h4>People who want something</h4>' + owed.map(e => `<p class="qline${S.flag(e.done) ? ' muted' : ''}"><b>${esc(e.who)}</b>${S.flag(e.done) ? '. Settled.' : '<br>' + esc(e.text)}</p>`).join('');
    h += '</div><div class="card"><h4>Audit residue</h4>';
    h += S.d.residue.length ? S.d.residue.map(r => `<p class="qline">${esc(r.text)}</p>`).join('') : '<p class="muted">Nothing in the record has changed. Yet.</p>';
    h += '</div><div class="card"><h4>The Unremembering Clock</h4>';
    h += `<p class="qline">Jumps through old light: ${S.d.jumps}</p>` + Object.entries(ROOMS).map(([k, n]) => `<p class="qline">${n}: ${S.d.anchors[k] ? 'anchored' : (S.d.fade[k] || 0) >= 1 ? '<b style="color:#ff8a7a">faded off the books</b>' : (S.d.fade[k] || 0) > 0 ? 'fading' : 'intact'}</p>`).join('');
    h += '</div><div class="card"><h4>Who\'s who</h4>' + S.d.party.map(id => `<p class="qline"><b>${CHARS[id].name}</b>, ${esc(CHARS[id].title)}. ${esc(CHARS[id].bio)}</p>`).join('') + '</div></div>';
    $('menu-body').innerHTML = h;
  },
  tab_grudge() {
    let h = '<p class="muted">Old arguments and favours between the party. The balance decides which Double Exposure combo a pair performs: hostile combos hit harder and cost you; friendly ones protect.</p><div class="cols">';
    const pairs = Object.keys(DOUBLE).filter(k => k.split('|').every(id => S.d.party.includes(id)));
    if (!pairs.length) h += '<p class="muted">You need at least two people for a grudge. That\'s the only good thing about working alone.</p>';
    for (const k of pairs) {
      const [a, b] = k.split('|'); const sc = S.grudgeScore(a, b); const v = sc < 0 ? 'hostile' : 'friendly';
      h += `<div class="card"><h4>${CHARS[a].name} & ${CHARS[b].name}: ${sc > 0 ? '+' : ''}${sc}</h4><p>Double Exposure: <b>${esc(DOUBLE[k][v].name)}</b>. ${esc(DOUBLE[k][v].desc)}</p>${(S.d.grudge[k] || []).map(e => `<p class="grudge"><span class="${e.v < 0 ? 'neg' : 'pos'}">${e.v > 0 ? '+' : ''}${e.v}</span> ${esc(e.text)}</p>`).join('')}</div>`;
    }
    $('menu-body').innerHTML = h + '</div>';
  },
  tab_craft() {
    if (!this._bench) { $('menu-body').innerHTML = '<p class="muted">You need a Waiting Bench or Capella\'s workbench to make anything.</p>'; return; }
    let h = '<div class="cols">';
    for (const id of S.d.recipes.concat(Object.keys(RECIPES).filter(r => !S.d.recipes.includes(r) && (RECIPES[r].weapon ? S.d.party.includes('capella') : r !== 'r_key' || S.d.money.dust > 0)))) {
      const r = RECIPES[id]; if (!r) continue; const ok = canCraft(r);
      const needs = Object.entries(r.needs).filter(([, n]) => n > 0).map(([k, n]) => `${ITEMS[k].name} ×${n} (have ${S.item(k)})`);
      if (r.scrip) needs.push(`${r.scrip} Scrip`); if (r.dust) needs.push(`${r.dust} Redacted Dust`); if (r.gem) needs.push(`${GEMS[r.gem].name} (loose or socketed)`);
      h += `<div class="card"><h4>${esc(r.name)}</h4><small>${esc(r.desc)}</small><p>${needs.join(', ') || 'Nothing'}</p><button data-r="${id}" ${ok ? '' : 'disabled'}>Make</button></div>`;
    }
    $('menu-body').innerHTML = h + '</div>';
    for (const b of $('menu-body').querySelectorAll('[data-r]')) b.onclick = () => { craft(b.dataset.r); this.tab_craft(); };
  },
  tab_radio() {
    $('menu-body').innerHTML = '<p class="muted">The Pocket Wireless. Press V anywhere to tune to the next station.</p>' + RADIO.map((r, i) => `<div class="card"><h4>${esc(r.name)}</h4><button data-r="${i}">Tune in</button></div>`).join('');
    for (const b of $('menu-body').querySelectorAll('[data-r]')) b.onclick = () => { this.closeMenu(); bus.emit('radio', +b.dataset.r); };
  },
  tab_ledger() { this.renderLedger($('menu-body'), this._bench ? 'save' : 'view'); },
  tab_opts() {
    const o = S.options;
    $('menu-body').innerHTML = `<div class="card"><label>Difficulty <select id="m-diff"><option value="story">Story</option><option value="standard">Standard</option><option value="unfiled">Unfiled</option></select></label>
      <label><input type="checkbox" id="m-ap" ${o.autoparry ? 'checked' : ''}> Automatic parry</label><label>Music <input type="range" id="m-mu" min="0" max="1" step=".05" value="${o.music}"></label><label>Effects <input type="range" id="m-sf" min="0" max="1" step=".05" value="${o.sfx}"></label><label><input type="checkbox" id="m-vo" ${o.voice ? 'checked' : ''}> Radio voices</label><label><input type="checkbox" id="m-fo" ${o.follow !== false ? 'checked' : ''}> Camera follows you (not keyboard)</label>
      <p class="muted">Low graphics is on the title screen's Options, because it needs a restart.</p><button id="m-title">Quit to title</button></div>`;
    $('m-diff').value = o.diff;
    const sync = () => { o.diff = $('m-diff').value; o.autoparry = $('m-ap').checked; o.music = +$('m-mu').value; o.sfx = +$('m-sf').value; o.voice = $('m-vo').checked; o.follow = $('m-fo').checked; S.saveOptions(); bus.emit('options'); };
    for (const id of ['m-diff', 'm-ap', 'm-mu', 'm-sf', 'm-vo', 'm-fo']) $(id).onchange = sync;
    $('m-title').onclick = () => { this.closeMenu(); bus.emit('quit'); };
  },
  tab_help() {
    $('menu-body').innerHTML = `<div class="cols"><div class="card"><h4>Exploring</h4><div class="kv"><span>Move</span><span>Tap or click where you want to go, or WASD / left stick. Tap a person or a thing to walk over and use it</span><span>Run</span><span>Keep walking, or hold Shift to start at a run. On a stick, push further to go faster</span><span>Jump</span><span>Space</span><span>Camera</span><span>Left and right arrows, drag the mouse, two fingers sideways on a trackpad, or right stick. Scroll to zoom</span><span>Use / talk</span><span>E</span><span>Chronometer</span><span>Rewind (R) or fast-forward (F) what you are standing by. The buttons appear when there is something it works on</span><span>Wireless</span><span>V</span><span>Menu</span><span>Esc or M</span></div></div>
    <div class="card"><h4>Fighting</h4><div class="kv"><span>Attack</span><span>J or click (1 AP). Press again on the ring for a Perfect.</span><span>Heavy</span><span>K (2 AP). Leaves a Time-Echo.</span><span>Arts</span><span>1 and 2. Next to a partner's Echo they become a Double Exposure.</span><span>Stellar Burst</span><span>3 (3 AP)</span><span>Parry</span><span>L or right mouse as the red ring closes</span><span>Dodge</span><span>Space (1 AP)</span><span>Focus</span><span>Hold Q to slow time</span><span>Contradiction</span><span>C</span><span>Item</span><span>4</span><span>Switch character</span><span>Tab</span></div></div></div>`;
  },

  // ---------------- the Ledger ----------------
  renderLedger(host, mode) {
    const slots = S.slots(); const order = ['auto', 's1', 's2', 's3'];
    host.innerHTML = order.map(k => {
      const s = slots[k]; const label = k === 'auto' ? 'Autosave' : 'Entry ' + k.slice(1);
      if (!s) return `<div class="slot"><div class="thumb">—</div><div class="meta"><b>${label}</b><span class="stamp">Blank page.</span></div><div class="btns">${mode === 'save' && k !== 'auto' ? `<button data-save="${k}">Write here</button>` : ''}</div></div>`;
      const sm = s.summary || {}; const faded = sm.faded || [];
      const when = new Date(s.when).toLocaleString();
      const lost = faded.length > 0;
      const notes = [];
      for (const f of faded) notes.push(`Clerk's note: entry concerns ${ROOMS[f] || f}, which is no longer on file.`);
      if ((sm.heat || 0) >= 3) notes.push('Flagged for review by the Audit Division.');
      if (s.meta?.epoch === 'winter') notes.push('Date given is 340 years ago. Clerk has queried this.');
      return `<div class="slot"><div class="thumb ${lost ? 'missing' : ''}" style="${!lost && s.meta?.thumb ? `background:url(${s.meta.thumb}) center/cover` : ''}">${lost ? 'IMAGE REDACTED' : s.meta?.thumb ? '' : '◆'}</div>
        <div class="meta"><b>${label}: ${esc(AREAS[sm.area]?.name || sm.area || '?')}</b><span class="stamp">${lost ? `<s>${esc(when)}</s> (date disputed)` : esc(when)} · Sirius Lv ${sm.lvl} · ${(sm.party || []).length} in party · Heat ${sm.heat || 0} · ${fmtTime(sm.playtime)}</span>${notes.map(n => `<div class="note">${esc(n)}</div>`).join('')}</div>
        <div class="btns">${mode !== 'save-only' ? `<button data-load="${k}">Open</button>` : ''}${mode === 'save' && k !== 'auto' ? `<button data-save="${k}">Overwrite</button>` : ''}${k !== 'auto' ? `<button data-del="${k}">Strike out</button>` : ''}</div></div>`;
    }).join('');
    for (const b of host.querySelectorAll('[data-save]')) b.onclick = () => { bus.emit('save', b.dataset.save); this.renderLedger(host, mode); };
    for (const b of host.querySelectorAll('[data-load]')) b.onclick = () => bus.emit('load', b.dataset.load);
    for (const b of host.querySelectorAll('[data-del]')) b.onclick = () => { S.deleteSlot(b.dataset.del); this.renderLedger(host, mode); };
  },

  // ---------------- shops ----------------
  shop(kind) {
    const sh = SHOPS[kind] || { name: 'Shop', blurb: '', stock: [] }; const stock = sh.stock;
    G.paused = true; this.show('menu');
    $('menu-tabs').innerHTML = `<button class="on">${esc(sh.name)}</button>`;
    const cur = { scrip: 'Scrip', dust: 'Dust', favor: 'Favor' };
    const render = () => {
      $('menu-body').innerHTML = `<p class="muted">${esc(sh.blurb)}</p>` + stock.map(([id, c, p], i) => `<div class="item"><div>${esc(ITEMS[id].name)} <small>${esc(ITEMS[id].desc)} You have ${S.item(id)}.</small></div><button data-b="${i}" ${S.d.money[c] < p ? 'disabled' : ''}>${p} ${cur[c]}</button></div>`).join('');
      for (const b of $('menu-body').querySelectorAll('[data-b]')) b.onclick = () => { const [id, c, p] = stock[+b.dataset.b]; if (S.pay(c, p, 'shop')) { S.give(id, 1, 'shop'); sfx('pickup'); } render(); };
    };
    render(); $('menu-close').onclick = () => this.closeMenu();
  },

  // ---------------- Receipt and Redaction Duel ----------------
  duel(id, rollDie) {
    const D = DUELS[id]; G.paused = true; this.show('duel');
    let comp = D.composure, wrong = 0, sel = null; const cracked = {}; let shield = combatApi.skillFx('algol').duelShield && S.d.party.includes('algol') ? 1 : 0;
    $('duel-who').textContent = D.name;
    return new Promise(res => {
      const say = t => { $('duel-line').textContent = t; };
      const render = () => {
        $('duel-comp').style.width = Math.max(0, comp) + '%';
        $('duel-statements').innerHTML = D.statements.map(s => `<div class="stmt ${cracked[s.id] ? 'cracked' : ''} ${sel === s.id ? 'sel' : ''}" data-s="${s.id}">${esc(s.text)}${cracked[s.id] ? '' : '<span class="seal">PROTECTED</span>'}</div>`).join('');
        const docs = [...S.d.evidence.map(e => [e, EVIDENCE[e].name]), ...S.d.contradictions.map(c => [c, '§ ' + CONTRADICTIONS[c].name])];
        $('duel-evidence').innerHTML = docs.map(([k, n]) => `<button class="ev" data-e="${k}"><b>${esc(n)}</b></button>`).join('') +
          `<button class="ev" data-e="__favor" ${S.d.money.favor ? '' : 'disabled'}><b>Lean on them (1 Favor)</b>Reveals the weak point of the selected statement.</button><button class="ev" data-e="__gambit"><b>Contradiction Gambit</b>Bluff it with the Star-Die.</button>`;
        for (const s of $('duel-statements').children) s.onclick = () => { if (cracked[s.dataset.s]) return; sel = s.dataset.s; sfx('ui'); render(); };
        for (const b of $('duel-evidence').querySelectorAll('.ev')) b.onclick = () => present(b.dataset.e);
      };
      const finish = r => { this.show('duel', false); G.paused = false; res(r); };
      const present = async e => {
        if (!sel) { say('Pick a statement first.'); return; }
        const st = D.statements.find(s => s.id === sel);
        if (e === '__favor') { if (!S.pay('favor', 1, 'duel')) return; const best = Object.entries(st.crack).sort((a, b) => b[1] - a[1])[0]; const nm = EVIDENCE[best[0]]?.name || CONTRADICTIONS[best[0]]?.name; say(`A word in the right ear: "${nm}" would hurt. ${S.d.evidence.includes(best[0]) || S.d.contradictions.includes(best[0]) ? 'You have it.' : 'You don\'t have it yet.'}`); render(); return; }
        if (e === '__gambit') {
          this.show('duel', false);
          const g = await rollDie({ kind: 'Contradiction Gambit', desc: `Bluff "${st.text}"`, outcomes: { conjunction: 'He believes you. The statement cracks.', quorum: 'Everyone in earshot agrees with you. Cracks it.', parallax: 'He sees it from your angle. Composure -15.', eclipse: 'Nothing. He doesn\'t blink.', drift: 'You lose the thread. He steadies: Composure +10.', redaction: 'He calls the Audit Division. Heat +1.' } });
          this.show('duel');
          if (g === 'conjunction' || g === 'quorum') crack(st, 30); else if (g === 'parallax') { comp -= 15; say('He shifts his weight.'); } else if (g === 'drift') { comp = Math.min(100, comp + 10); say('He steadies himself.'); } else if (g === 'redaction') { S.heat(1, 'gambit'); say('"I\'ll be making a note of this."'); } else say('He waits you out.');
          check(); render(); return;
        }
        const v = st.crack[e];
        if (v) crack(st, v);
        else { wrong++; sfx('wrong'); if (shield) { shield = 0; say('Algol coughs, and the room forgets you said it.'); } else { S.heat(1, 'duel'); comp = Math.min(100, comp + 10); say('That doesn\'t touch it. He steadies, and somebody writes your name down. Heat +1.'); } if (wrong >= 3) { render(); setTimeout(() => finish('lose'), 900); return; } }
        check(); render();
      };
      const crack = (st, v) => { cracked[st.id] = true; comp -= v; sfx('crack'); this.flash(0.3); say(`"${st.reply}" ... ${st.after}`); sel = null; };
      const check = () => { if (comp <= 0) { setTimeout(() => finish('win'), 1100); say(D.statements.map(s => s.after).slice(-1)[0] + ' He has nothing left to stand on.'); } };
      $('duel-leave').onclick = () => finish(comp <= 0 ? 'win' : 'leave'); // walking off having already won is still winning
      say(D.intro); render();
    });
  },
};

// ---------------- the Surveyor's Table ----------------
function mapHere() {
  const id = G.areaId, def = AREAS[id], place = PLACES[id] || { items: [], exits: [], npcs: [] };
  const fl = (def.props || []).filter(p => p.t === 'floor'), walls = (def.props || []).filter(p => p.t === 'wall' && p.solid !== false), ramps = (def.props || []).filter(p => p.t === 'ramp');
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const f of fl) { x0 = Math.min(x0, f.x - f.w / 2); x1 = Math.max(x1, f.x + f.w / 2); z0 = Math.min(z0, f.z - f.d / 2); z1 = Math.max(z1, f.z + f.d / 2); }
  x0 -= 2; z0 -= 2; x1 += 2; z1 += 2; const W = x1 - x0, H = z1 - z0;
  const col = h => h < -0.5 ? '#1b2a33' : h > 0.5 ? '#4a3c22' : '#2c3236';
  let svg = `<svg viewBox="${x0} ${z0} ${W} ${H}" style="width:100%;max-height:40vh;background:#0a0d10;border:1px solid #3a3020;border-radius:4px">`;
  svg += `<defs><pattern id="hatch" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="0.5" height="1.2" fill="#6ff3ff55"/></pattern></defs>`;
  for (const f of [...fl].sort((a, b) => (a.h || 0) - (b.h || 0))) svg += `<rect x="${f.x - f.w / 2}" y="${f.z - f.d / 2}" width="${f.w}" height="${f.d}" fill="${col(f.h || 0)}" stroke="#55606a" stroke-width="0.12"/>`;
  for (const r of ramps) svg += `<rect x="${r.x - r.w / 2}" y="${r.z - r.d / 2}" width="${r.w}" height="${r.d}" fill="#6a5a3a" opacity=".8"/>`;
  for (const wl of walls) svg += `<rect x="${wl.x - wl.w / 2}" y="${wl.z - wl.d / 2}" width="${wl.w}" height="${wl.d}" fill="#8a7a5a"/>`;
  for (const sc of def.sectors || []) { const open = S.flag(`sector_${id}_${sc.id}`); if (!open) svg += `<rect x="${sc.x - sc.w / 2}" y="${sc.z - sc.d / 2}" width="${sc.w}" height="${sc.d}" fill="url(#hatch)" stroke="#6ff3ff" stroke-width="0.15"/><text x="${sc.x}" y="${sc.z}" font-size="1.3" fill="#bff8ff" text-anchor="middle">UNVERIFIED</text>`; }
  for (const fz of def.fade || []) { const lv = S.d.anchors[fz.id] ? 0 : (S.d.fade[fz.id] || 0); const tag = S.d.anchors[fz.id] ? 'ANCHORED' : lv >= 1 ? 'OFF THE BOOKS' : lv > 0 ? 'FADING' : 'INTACT'; svg += `<rect x="${fz.x - fz.w / 2}" y="${fz.z - fz.d / 2}" width="${fz.w}" height="${fz.d}" fill="none" stroke="${lv >= 1 ? '#ff8a7a' : lv > 0 ? '#ffd36b' : '#7a9'}" stroke-width="0.2" stroke-dasharray="1 .6"/><text x="${fz.x}" y="${fz.z + fz.d / 2 - 0.8}" font-size="1.1" fill="${lv >= 1 ? '#ff8a7a' : '#d8c8a0'}" text-anchor="middle">${tag}</text>`; }
  for (const e of place.exits || []) { const ok = cond(e.if); svg += `<rect x="${e.x - e.w / 2}" y="${e.z - e.d / 2}" width="${e.w}" height="${e.d}" fill="${ok ? '#6ff3ff' : '#7a3b22'}" opacity=".8"/><text x="${e.x}" y="${e.z - e.d / 2 - 0.6}" font-size="1.4" fill="${ok ? '#bff8ff' : '#ff9a7a'}" text-anchor="middle">${esc(e.label)}${ok ? '' : ' (shut)'}</text>`; }
  for (const it of place.items || []) if (cond(it.if) && !(it.fade && (S.d.fade[it.fade] || 0) >= 1 && !S.d.anchors[it.fade])) svg += `<circle cx="${it.x}" cy="${it.z}" r="0.55" fill="#ffd36b"/>`;
  for (const o of G.world.objects.values()) { const ox = o.x ?? o.mesh?.position.x, oz = o.z ?? o.mesh?.position.z; if (ox === undefined || !(o.label || o.def?.label)) continue; svg += `<rect x="${ox - 0.5}" y="${oz - 0.5}" width="1" height="1" transform="rotate(45 ${ox} ${oz})" fill="#6ff3ff"/><text x="${ox}" y="${oz + 1.9}" font-size="1.1" fill="#bff8ff" text-anchor="middle">${esc(o.label || o.def.label)}</text>`; }
  for (const n of G.npcs) if (n.def.dlg || n.def.shop) svg += `<circle cx="${n.actor.pos.x}" cy="${n.actor.pos.z}" r="0.6" fill="#c8b8ff"/>`;
  if (G.leader) { const L = G.leader; const a = L.rot; svg += `<g transform="translate(${L.pos.x} ${L.pos.z}) rotate(${-a * 180 / Math.PI})"><polygon points="0,1.6 -1,-1 1,-1" fill="#6ff3ff" stroke="#fff" stroke-width="0.15"/></g>`; }
  svg += '</svg>';
  const layers = [...new Set(fl.map(f => f.h || 0))].sort((a, b) => a - b).map(h => h < -0.5 ? 'Trackbed and drainage' : h > 0.5 ? 'Gantry and catwalk' : 'Concourse and platform');
  return `<h3>${esc(def.name)}${def.epoch === 'winter' ? ' (340 years ago)' : ''}</h3>${svg}<p class="muted" style="font-size:14px">Layers here: ${[...new Set(layers)].join(', ')}. Cyan: open ways out. Gold dots: something to look at. Lilac dots: someone to talk to. Cyan diamonds: things the Chronometer can rewind or age. Hatched: Unverified until you light or power it.</p>`;
}
function mapLine() {
  const seen = id => S.flag('visited_' + id);
  const D = [
    ['Deneb Terminal', ['concourse', 'depot', 'undercroft', 'mortuary', 'omega'], ['concourse_winter'], 'The Cold Winter, 340 years ago'],
    ['Penumbra', ['penumbra_market', 'penumbra_hospice', 'clearing_house'], [], ''],
    ['Kiln', ['kiln_yard', 'kiln_furnace', 'kiln_depot'], [], ''],
    ['The Meridian Observatory', ['meridian_observatory', 'meridian_college'], ['meridian_past'], 'The night of the Great Eruption'], ['The Coalsack Wood', ['coalsack_wood'], [], ''], ['The Deleted Library', ['deleted_library'], ['library_drafting'], 'The Drafting Room, 339 years ago'],
    [S.flag('visited_retrograde_saltmarch') ? 'Retrograde: Saltmarch' : S.item('saltmarch_map') ? 'Saltmarch (not in service)' : '???', ['retrograde_saltmarch'], [], S.item('saltmarch_map') ? 'On Vela\'s map, and on Thuban\'s return' : 'Act II'],
    ['The Pleiades Resort', ['pleiades_resort', 'pleiades_baths'], [], 'Act II'], ['The Still City', [], [], 'Act III'],
  ];
  let h = '<div style="position:relative;padding-left:26px;border-left:3px solid #6ff3ff55;margin-left:10px">';
  for (const [name, areas, past, note] of D) {
    const reached = areas.some(seen); const here = areas.includes(G.areaId) || past.includes(G.areaId);
    h += `<div style="margin:0 0 14px;position:relative"><span style="position:absolute;left:-36px;top:2px;width:16px;height:16px;border-radius:50%;background:${here ? '#6ff3ff' : reached ? '#c9a35a' : '#222'};border:2px solid ${reached ? '#c9a35a' : '#444'}"></span>
      <b style="font-size:18px;color:${reached ? '#f1dcaa' : '#666'}">${esc(name)}</b>${here ? ' <span class="muted">(you are here)</span>' : ''}<br>
      <small class="muted">${reached ? areas.filter(seen).map(a => esc(AREAS[a].name.split(': ')[1] || AREAS[a].name)).join(' · ') : esc(note || 'Not reached')}${past.some(seen) ? ' · Old light: ' + esc(note) : ''}</small></div>`;
  }
  return h + '</div><p class="muted" style="font-size:14px">The Bureau\'s line. Every district has three layers and more than one era. Districts you haven\'t reached are on the line but not on the books.</p>';
}

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }
function fmtTime(t = 0) { const m = Math.floor(t / 60); return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`; }
function hasGem(g) { return S.d.gemsOwned.includes(g) || Object.values(S.d.chars).some(c => c.gems.includes(g)); }
function canCraft(r) {
  for (const [k, n] of Object.entries(r.needs)) if (S.item(k) < n) return false;
  if (r.scrip && S.d.money.scrip < r.scrip) return false; if (r.dust && S.d.money.dust < r.dust) return false;
  if (r.gem && !hasGem(r.gem)) return false; if (r.weapon && S.d.weaponsOwned.includes(r.weapon)) return false;
  return true;
}
function craft(id) {
  const r = RECIPES[id]; if (!canCraft(r)) return;
  for (const [k, n] of Object.entries(r.needs)) if (n > 0) S.take(k, n, 'craft');
  if (r.scrip) S.pay('scrip', r.scrip, 'craft'); if (r.dust) S.pay('dust', r.dust, 'craft');
  if (r.gem) { if (S.d.gemsOwned.includes(r.gem)) S.do({ t: 'gem', id: r.gem, n: -1 }, 'craft'); else for (const [cid, c] of Object.entries(S.d.chars)) if (c.gems.includes(r.gem)) { S.do({ t: 'gems', char: cid, gems: c.gems.map(g => g === r.gem ? null : g) }, 'craft'); break; } }
  for (const [k, n] of Object.entries(r.makes || {})) S.give(k, n, 'craft');
  if (r.weapon) { S.do({ t: 'weapon', id: r.weapon }, 'craft'); const who = WEAPONS[r.weapon].who; S.do({ t: 'equip', char: who, slot: 'weapon', id: r.weapon }, 'craft'); const slots = WEAPONS[r.weapon].sockets; const all = S.d.chars[who].gems; for (const g of all.slice(slots)) if (g) S.do({ t: 'gem', id: g, n: 1 }, 'craft'); const gems = all.slice(0, slots); while (gems.length < slots) gems.push(null); S.do({ t: 'gems', char: who, gems }, 'craft'); UI.toast(`${WEAPONS[r.weapon].name} made and equipped.`, 'good'); }
  S.do({ t: 'recipe', id }, 'craft'); sfx('stamp');
}
