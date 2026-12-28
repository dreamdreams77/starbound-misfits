// Chapter 10: The Consolidation. The financial year ends at midnight and the timeline compiles: whatever is
// on the record then is true forever. The party brings its case to the Peerage of the Fixed Stars, Antares's
// star finally goes, and Polaris makes his last stand at the compiling engine. Then the ending.

export const AREAS10 = {
  compiling_hall: {
    name: 'The Compiling Hall', chapter: 10, district: 'The Still City', music: 'tribunal', fog: { color: 0x08080c, density: 0.014 }, ambient: 0.5, key: 0.6, keyColor: 0xbfe8ff,
    sky: { top: 0x1a2a3a, bottom: 0x0a0806 }, stars: false, hole: null, weather: 'motes', dress: false,
    spawns: { start: { x: 0, z: 26, rot: Math.PI }, bench: { x: -8, z: 22, rot: Math.PI }, dock: { x: 0, z: 2, rot: Math.PI } },
    onLoad({ G, S }) { G.world.flag = f => S.flag(f); }, // the engine's speed and the gallery follow the story
    props: [
      { t: 'crate', x: -10, z: 25, s: 1.1 }, { t: 'crate', x: 22.5, z: -5.5, s: 0.95 }, { t: 'crate', x: 12.5, z: 24, s: 1.2 }, { t: 'crate', x: -21.5, z: 13, s: 1.1 }, { t: 'crate', x: 22, z: 11.5, s: 0.95 },
      { t: 'floor', x: 0, z: 2, w: 52, d: 56, mat: 'marble', tile: 6 },
      { t: 'yearhall', x: 0, z: 2, a: 25.4, b: 27.4, n: 24, eye: -15, hum: 6, text: 'THE RECORD COMPILES AT MIDNIGHT' },
      { t: 'bench', x: -8, z: 23, rot: Math.PI, save: true },
      { t: 'peerbench', x: 0, z: 14, r: 10, n: 7, rot: Math.PI, text: 'THE PEERAGE OF THE FIXED STARS · IN SESSION' }, { t: 'witnessdock', x: 0, z: 11.4, rot: Math.PI }, { t: 'clerkdesk', x: -6.4, z: 13.6, w: 2.2, rot: 2.4, light: true },
      { t: 'compengine', id: 'engine', x: 0, z: -15, r: 6, i: 40 },
      { t: 'compass', x: 0, z: -15, rings: [[8.6, 0.08], [9.9, 0.05], [10.1, 0.03]], ticks: [8.75, 9.75] }, { t: 'compass', x: 0, z: 17, rings: [[4.4, 0.05], [4.6, 0.03]], ticks: [4.7, 5.2] },
      ...[[-9, -21.6], [9, -21.6], [-15.4, -17.4], [15.4, -17.4]].map(([x, z]) => ({ t: 'banner', x, z, h: 10 })),
      { t: 'lamp', x: -10, z: 24, h: 4.8, i: 10 }, { t: 'lamp', x: 10, z: 24, h: 4.8, i: 10 }, { t: 'lamp', x: -15, z: 0, h: 4.8, i: 8 }, { t: 'lamp', x: 15, z: 0, h: 4.8, i: 8 },
    ],
  },
};

export const PLACES10 = {
  compiling_hall: {
    npcs: [
      { id: 'peer_dubhe', model: 'peer', x: 0, z: 23.5, rot: 0, dlg: 'cm_dubhe', label: 'Dubhe, Speaker of the Peerage', if: '!flag:cm_tribunal_done' },
      { id: 'peer_2', model: 'peer', x: -6, z: 22.6, rot: 0.3, dlg: 'cm_peer', label: 'A Peer', if: '!flag:cm_tribunal_done' },
      { id: 'peer_3', model: 'peer', x: 6, z: 22.6, rot: -0.3, dlg: 'cm_peer2', label: 'A Peer', if: '!flag:cm_tribunal_done' },
      { id: 'mizar_c', model: 'mizar', x: 18, z: 18, rot: -Math.PI / 2, dlg: 'cm_mizar', label: 'Archivist Mizar', if: 'flag:met_mizar_still' },
      { id: 'polaris_c', model: 'polaris', x: 0, z: -8, rot: Math.PI, dlg: 'cm_polaris_pre', label: 'Commissioner Polaris', if: 'flag:cm_compiled & !flag:cm_polaris_done' },
    ],
    items: [
      { id: 'bench', x: -8, z: 23, r: 1.8, label: 'Write in the Ledger', action: 'bench' },
      { id: 'long_exposure', x: 0, z: 28, r: 2.4, label: 'The lift back up to the Still City', action: 'longExposure' },
      { id: 'dock', x: 0, z: 12.8, r: 2.4, label: 'The dock', if: '!flag:cm_tribunal_done & flag:e_cm_guard', scene: 'cm_tribunal' },
      { id: 'roll', x: 14, z: 21, r: 1.8, label: 'The roll of the Peerage', text: 'Seven seats. Dubhe, Speaker. Merak. Phecda. Megrez. Alioth. Mizar (abstaining, in absentia, for nine billion years). And a seat with no name on it, kept warm by a white star that points the way home.' },
      { id: 'cm_tin', x: -16.6, z: 18, r: 1.6, label: 'A biscuit tin', text: 'PROPERTY OF THE PEERAGE. BEST BISCUITS. FOR REGRETTABLE INCIDENTS ONLY. ~It is nearly empty.' },
      { id: 'cm_years', x: 22.6, z: 2, r: 1.8, label: 'The compiled years', text: 'Every year there has ever been, bound in black. Each one has a red ribbon in it, ~to mark the place where it stopped being up for discussion.' },
      { id: 'cm_clock', x: 3.4, z: 26, r: 1.5, label: 'The clock over the lift', text: 'A minute to midnight. It said that when you came in. ~It has been asked to wait for the minutes.' },
      { id: 'tea_c', x: -13.4, z: 21.4, r: 1.8, label: 'The tea urn the Peerage brought with them', give: 'tea', n: 3, flag: 'tea_c' },
    ],
    exits: [],
    triggers: [
      { id: 'cm_arrive_t', x: 0, z: 26, r: 40, once: true, if: '!flag:cm_arrived', scene: 'cm_arrive', fx: [['flag', 'cm_arrived']] },
      { id: 'cm_guard_t', x: 0, z: 14, r: 7, once: true, if: 'flag:cm_arrived & !flag:e_cm_guard', encounter: 'cm_guard', fx: [['flag', 'e_cm_guard']] },
      { id: 'cm_engine_t', x: 0, z: -6, r: 5, once: true, if: 'flag:cm_compiled & !flag:cm_polaris_done', scene: 'cm_polaris_pre' },
    ],
  },
};

export const ENEMIES10 = {
  compiled: {
    name: 'Compiled Auditor', model: 'compiled', hp: 240, atk: 24, def: 10, speed: 3.0, radius: 0.5, xp: 70, scrip: 14, keep: 5,
    weak: ['ember', 'kinetic'], resist: ['shock'],
    actions: [
      { id: 'cite', name: 'Citation', kind: 'shot', windup: 1.3, range: 13, dmg: 0.9, speed: 11, homing: 1.0, count: 2, weight: 3, parryReflect: true },
      { id: 'clause', name: 'Binding Clause', kind: 'line', windup: 1.6, range: 10, width: 1.2, dmg: 1.2, weight: 2, stagger: 18 },
      { id: 'strike', name: 'Strike From the Record', kind: 'cone', windup: 1.1, range: 2.6, angle: 1.5, dmg: 1.0, weight: 2, melee: true, status: 'forgotten' },
    ],
  },
  polaris_final: {
    name: 'Commissioner Polaris, Compiled', model: 'polaris', hp: 3400, atk: 28, def: 14, speed: 2.6, radius: 0.85, xp: 1000, scrip: 0, boss: true, tune: { hp: 1.25, dmg: 1.5 },
    weak: ['ember', 'kinetic'], resist: ['frost'],
    ruleUnless: 'case_broken',
    rule: { name: 'The Record Stands', desc: 'The Peerage did not break, so their record shields him: 70% less damage. Present a contradiction (C) that shows the record was back-dated to strike it out.', dr: 0.7, counter: 'c_backdated', alt: 'ev_index' },
    actions: [
      { id: 'correction', name: 'Final Correction', kind: 'line', windup: 1.4, range: 14, width: 1.5, dmg: 1.25, stagger: 22, weight: 3 },
      { id: 'gaze', name: 'Fixed Gaze', kind: 'circle', at: 'target', windup: 1.7, radius: 2.8, dmg: 1.2, weight: 3 },
      { id: 'erase', name: 'Erasure', kind: 'shot', windup: 1.2, range: 15, dmg: 0.9, speed: 12, homing: 1.2, count: 3, weight: 2, parryReflect: true, status: 'forgotten' },
      { id: 'compile', name: 'Compile', kind: 'circle', at: 'self', windup: 2.8, radius: 7.5, dmg: 1.8, stagger: 50, weight: 1, phase: 2, special: true },
    ],
  },
};

export const ENCOUNTERS10 = {
  cm_guard: { enemies: [['compiled', -3, 3], ['compiled', 3, 3], ['stilled', 0, 7]], banner: 'The Peerage\'s bailiffs' },
  polaris_final: { enemies: [['polaris_final', 0, 0]], banner: 'Commissioner Polaris', boss: true, music: 'boss', center: { x: 0, z: -4 }, fixed: [[0, -8]], after: 'cm_polaris_after' },
};

export const DUELS10 = {
  d_peerage: {
    who: 'dubhe', name: 'Dubhe, Speaker of the Peerage', composure: 100,
    intro: 'The Peerage\'s case is three statements long and has never once been questioned. Break each one with what you found. Whatever you fail to break stays on the record when the timeline compiles.',
    statements: [
      { id: 'p1', text: 'The Unremembering Act was lawfully made, a full year before the regrettable incident at Saltmarch.', crack: { c_backdated: 70, ev_index: 45, ev_draft: 30, ev_preamble: 15 }, reply: 'Your own Index says it was entered the day after, and dated a year before.', after: 'The date is... a matter of record.' },
      { id: 'p2', text: 'No member of this Peerage gave any instruction concerning the Brine Borough.', crack: { ev_minutes: 70, ev_ledger_s: 30, c_noauthor: 25 }, reply: 'Your minutes from that night. Item two: a suitable Act. Item three: biscuits.', after: 'The biscuits were not minuted for publication.' },
      { id: 'p3', text: 'The residents of Saltmarch were relocated with their consent and are entirely content.', crack: { ev_ledger_s: 40, ev_reports: 25, c_eta: 20, ev_redaction: 20 }, reply: 'Two thousand and six names with a tick by each. Ticks are not consent.', after: 'They are... very content. We checked.' },
    ],
    win: 'cm_case_broken', after: 'cm_compile',
  },
};

export const EVIDENCE10 = {};

export const DLG10 = {
  cm_arrive: [
    { s: 'n', t: 'The Index lift drops for a long time and stops with a bump. Below the Still City is a hall the size of a cathedral, built round a machine: brass rings, turning slowly round a column of cyan light, with words streaming up it too fast to read. The year is compiling.' },
    { s: 'n', t: 'On a curved bench at the near end sit the Peerage of the Fixed Stars, six old men and women in dark coats, with a white star burning over an empty seventh chair.' },
    { s: 'algol', t: 'That\'s the record compiling. At midnight everything on it is true forever. Including the Act.' },
    { if: 'party:capella', s: 'n', t: 'Along the walls are all the years that have compiled already, bound in black. One of them is humming. ~Capella knows the tune.' },
    { if: 'party:antares', s: 'antares', t: 'My star is very close to going out. I can feel it. Like the last match in a box.' },
    { s: 'sirius', t: 'Then let\'s not waste it.' },
    { fx: [['quest', 'main10', 0], ['obj', 'Get past the Peerage\'s bailiffs and take the dock.']] },
  ],
  cm_dubhe: [
    { s: 'dubhe', t: 'Petitioners. How novel. Do take the dock. We have until midnight, and then nothing you say will have been true.' },
  ],
  cm_peer: [
    { s: 'n', t: 'The Peer looks at you the way a ledger looks at a rounding error.' },
    { s: 'peer', t: 'I want it known that I was against it. I abstained. ~Quite loudly.' },
    { s: 'peer', t: 'I\'ve been dead for some time, you know. Most of the bench has. ~You\'re only seeing the light.' },
  ],
  cm_peer2: [
    { s: 'peer', t: 'We did send flowers, you know.' },
    { s: 'sirius', t: 'Where to?' },
    { s: 'peer', t: '~Well, that was the difficulty.' },
  ],
  cm_mizar: [
    { s: 'mizar_s', t: 'I came down by the stairs. Nine billion of them. ~There\'s a handrail for the first four. If it comes to it, I can settle what can be settled. Some of it comes back, some of it stays forgotten, and the heating stays on. I keep the list of what we left out. Somebody reads it every year.' },
  ],
  cm_tribunal: [
    { s: 'n', t: 'You take the dock. The Peerage looks down at you from their curve of chairs. Dubhe, the Speaker, folds his hands.' },
    { s: 'n', t: 'Up in the public gallery, somebody has put out two thousand and six chairs. ~They have all been turned to face the wall.' },
    { s: 'dubhe', t: 'Do you swear to tell the truth?' },
    { s: 'algol', t: 'Which one?' },
    { s: 'dubhe', t: '~The current one.' },
    { if: 'flag:r_knows', s: 'dubhe', t: 'And the petitioner. Any relation to the deceased?' },
    { if: 'flag:r_knows', s: 'sirius', t: '~Brother.' },
    { if: 'flag:r_knows', s: 'n', t: 'It\'s the first time he has said it to somebody who didn\'t already know. Algol writes it down, and underlines it.' },
    { s: 'dubhe', t: 'You are here to dispute the record. The record is not disputed. It is simply the record. Put your case.' },
    { s: 'algol', t: 'With pleasure. I\'ve been typing it up in triplicate.' },
    { fx: [['duel', 'd_peerage']] },
  ],
  cm_case_broken: [
    { s: 'n', t: 'Dubhe looks along the bench. Nobody looks back. Somewhere in the hall a clerk writes, very quietly, the word "withdrawn".' },
    { s: 'dubhe', t: 'The Peerage... does not contest the petitioners\' evidence. The Peerage notes that it was not asked to contest it before. Nobody ever asked.' },
    { s: 'n', t: 'Up in the dark of the gallery, a chair turns round. Then the one next to it.', fx: [['flag', 'cm_chairs']] },
    { s: 'dubhe', t: 'For the minutes. What, precisely, is now the condition of the record?' },
    { s: 'algol', t: '~Cactus.' },
    { s: 'dubhe', t: 'I beg your pardon?' },
    { s: 'algol', t: 'It is a technical term. I have a glossary.' },
    { s: 'n', t: 'He has. He puts it in front of the Speaker. ~It is forty pages, and it is indexed.' },
    { fx: [['flag', 'case_broken']] },
  ],
  cm_compile: [
    { if: '!flag:case_broken', s: 'dubhe', t: 'The case is noted. The record stands. It is a quarter to midnight. The year will compile as written.' },
    { s: 'n', t: 'The engine roars. The rings speed up, and the column of light brightens until the hall is all hard shadows. Words pour up it: names, dates, Acts, corrections. Somewhere near the top, a borough is being written out for good.' },
    { s: 'n', t: 'Algol has his notebook open. He is reading the names out loud, as fast as he can, so that somebody will have said them. ~He starts with the one that\'s underlined.' },
    { if: 'party:antares | reserve:antares', s: 'antares', t: 'It needs something to slow it down. Something with a little light left in it.' },
    { if: 'party:antares | reserve:antares', s: 'sirius', t: 'Antares, no.' },
    { if: 'party:antares | reserve:antares', s: 'antares', t: 'I fired one shot in my whole career, Sirius, and it was into the sea. I should like the second to count. Lay a place for me. You don\'t have to wait.' },
    { if: 'party:antares | reserve:antares', s: 'n', t: 'Antares walks into the light with his coat buttoned and his hands in his pockets, the way a man walks into weather. His star goes, all at once, and the engine stutters, and slows, and the words stop pouring for long enough to read.' },
    { if: 'party:antares | reserve:antares', fx: [['call', 'antaresGoes']] },
    { s: 'n', t: 'At the foot of the engine, the empty seventh chair is not empty any more.' },
    { fx: [['flag', 'cm_compiled'], ['flag', 'cm_tribunal_done'], ['quest', 'main10', 1], ['obj', 'Polaris is at the compiling engine. End this.']] },
  ],
  cm_polaris_pre: [
    { s: 'n', t: 'Commissioner Polaris stands at the foot of the engine in his naval greatcoat with his gloves in one hand, as if he has been waiting for a train that is exactly on time.' },
    { s: 'polaris', t: 'Everything else in the sky moves. I don\'t. Do you know what that costs? Every other star gets to be wrong sometimes.' },
    { if: 'flag:case_broken', s: 'polaris', t: 'The Peerage folded. Of course they did. They were only ever sitting where I put them.' },
    { if: '!flag:case_broken', s: 'polaris', t: 'The Peerage stood by the record. Good. The record is mine, and it holds.' },
    { s: 'sirius', t: 'You drafted the Act the night after you burned the borough, and dated it a year before.' },
    { s: 'polaris', t: 'I made the past agree with what had to be done. That is all law has ever been. I simply did it with a better pen.' },
    { if: 'flag:r_knows', s: 'sirius', t: 'I was on shift that night. I ran.' },
    { if: 'flag:r_knows', s: 'polaris', t: 'I know. Everybody else on the line ran away from it. You were the only one going the other way. We had to open a file.' },
    { if: 'flag:r_knows', s: 'sirius', t: 'What did it say?' },
    { if: 'flag:r_knows', s: 'polaris', t: '~"No further action."' },
    { if: 'party:capella', s: 'capella', t: 'Two thousand and six people. One per cent.' },
    { s: 'polaris', t: 'Then let us see whose version compiles.' },
    { fx: [['flag', 'cm_polaris_on'], ['combat', 'polaris_final']] },
  ],
  cm_polaris_after: [
    { s: 'n', t: 'Polaris goes down on one knee on the brass. For the first time in the history of the sky, the Pole Star has moved.' },
    { s: 'sirius', t: '~That\'ll ache when it rains.' },
    { s: 'polaris', t: 'Midnight. Well. Write what you like. You have the pen now. Let\'s see if your hand is any steadier than mine.' },
    { s: 'n', t: 'The engine is almost still. The record hangs in the column of light, unfinished, waiting for one last entry. Mizar is at the console. Algol has his ledger open. Everyone is looking at Sirius.' },
    { fx: [['flag', 'cm_polaris_done'], ['quest', 'main10', 2], ['call', 'finale']] },
  ],
};
