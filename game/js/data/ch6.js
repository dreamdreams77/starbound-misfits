// Chapter 6: The Deleted Library. The archive of everything removed. The party hops between eras to
// find who drafted the Unremembering Act and finds Polaris's handwriting, back-dated. Antares joins.
// Capella finds Mirfak's reports to Polaris, and the party fractures.
// Boss: Commissioner Polaris, phase one, built to be survived.

export const AREAS6 = {
  deleted_library: {
    name: 'The Deleted Library', chapter: 6, district: 'The Deleted Library', music: 'library', fog: { color: 0x2c2d28, density: 0.013 }, ambient: 1.05, key: 0.4, keyColor: 0xe8e0c8,
    sky: { top: 0x12120e, bottom: 0x080806 }, stars: false, hole: null, dress: false,
    spawns: { start: { x: 0, z: 22, rot: Math.PI }, bench: { x: -8, z: 18, rot: Math.PI }, fromPast: { x: -18, z: 0, rot: Math.PI / 2 }, reading: { x: 0, z: -4, rot: Math.PI } },
    props: [
      { t: 'floor', x: 0, z: 0, w: 56, d: 54, mat: 'flagstone', tile: 6.4 },
      ...[[0, -27.3, 56, 0.6], [-28.3, 0, 0.6, 54], [28.3, 0, 0.6, 54], [-16, 27.3, 24, 0.6], [16, 27.3, 24, 0.6]].map(([x, z, w, d]) => ({ t: 'wall', x, z, w, d, hgt: 19, mat: 'ashlar', plain: true, tile: 5 })),
      { t: 'wall', x: 0, z: 27.3, w: 8, d: 0.6, y: 8, hgt: 11, mat: 'ashlar', plain: true, tile: 5, solid: false },
      // the nave: vaults on paired columns, galleries either side, three tall windows at the far end
      { t: 'stonevault', x: 0, z: 1, w: 23, y: 10.5, rise: 7.4, n: 6, bay: 8 }, { t: 'aisleceiling', x: -19.8, z: 0, y: 18.4, w: 16.6, d: 54 }, { t: 'aisleceiling', x: 19.8, z: 0, y: 18.4, w: 16.6, d: 54 },
      ...[-23, -15, -7, 1, 9, 17, 25].flatMap(z => [-11.5, 11.5].map(x => ({ t: 'paircolumn', x, z, h: 10.5 }))),
      { t: 'gallery', x: -12.6, z: 1, y: 7.5, n: 6, d: 4.6, side: 1 }, { t: 'gallery', x: 12.6, z: 1, y: 7.5, n: 6, d: 4.6, side: -1, gaps: 0.2 },
      { t: 'tallwindow', x: 0, z: -26.9, y: 8.6, w: 3.6, h: 8 }, { t: 'tallwindow', x: -5.4, z: -26.9, y: 8.6, w: 2.4, h: 6 }, { t: 'tallwindow', x: 5.4, z: -26.9, y: 8.6, w: 2.4, h: 6 },
      ...[-19, -11, -3, 5, 13, 21].flatMap(z => [{ t: 'tallwindow', x: -27.9, z, y: 11, w: 2.6, h: 5.6, rot: Math.PI / 2, glow: 0.5 }, { t: 'tallwindow', x: 27.9, z, y: 11, w: 2.6, h: 5.6, rot: -Math.PI / 2, glow: 0.5 }]),
      { t: 'halldoor', x: 0, z: -26.8 },
      // stacks
      { t: 'bookshelf', x: -20, z: 14, w: 10, h: 6.6, rot: 0 }, { t: 'bookshelf', x: 20, z: 14, w: 10, h: 6.6, rot: 0 },
      { t: 'bookshelf', x: -20, z: 8, w: 10, h: 6.6, rot: 0, gaps: 0.4 }, { t: 'bookshelf', x: 20, z: 8, w: 10, h: 6.6, rot: 0, gaps: 0.4 },
      { t: 'bookshelf', x: -24, z: -12, w: 8, h: 8, rot: Math.PI / 2 }, { t: 'bookshelf', x: 24, z: -12, w: 8, h: 8, rot: -Math.PI / 2 },
      { t: 'bookshelf', x: -6.6, z: -26.4, w: 8, h: 6, rot: 0, gaps: 0.5 }, { t: 'bookshelf', x: 6.6, z: -26.4, w: 8, h: 6, rot: 0, gaps: 0.5 },
      ...[-19, -11].flatMap(z => [{ t: 'bookshelf', x: -14.8, z, w: 5.6, h: 6.4, rot: Math.PI / 2 }, { t: 'bookshelf', x: 14.8, z, w: 5.6, h: 6.4, rot: -Math.PI / 2, gaps: 0.3 }]),
      // rows of readers' desks, with nobody at them
      ...[8.2, 11.8, 15.4, -17.6, -21.2].flatMap((z, i) => [-4.3, 4.3, -8.5, 8.5].map((x, k) => ({ t: 'readingdesk', x, z, w: 2.9, light: k < 2 && i < 4, dark: (i * 4 + k) % 7 === 5 }))),
      { t: 'forms', x: 0, z: 0, n: 30, spread: 40 },
      { t: 'desk', x: -8, z: 4, w: 3, d: 1.4, lamp: true }, { t: 'desk', x: 8, z: 4, w: 3, d: 1.4, lamp: true },
      { t: 'shelf', x: -14, z: 21.2, rot: Math.PI }, { t: 'crate', x: 12, z: 22, s: 0.8 }, { t: 'crate', x: 12.9, z: 22.2, s: 0.5 }, { t: 'stone', x: 15.2, z: 1, w: 0.7, hgt: 1.1, d: 0.7, mat: 'deco' },
      { t: 'sign', text: 'NIGHT RETURNS', x: 17, z: 26.8, y: 2.4, s: 0.45, rot: Math.PI },
      { t: 'bench', x: -8, z: 19, rot: Math.PI, save: true },
      // the Reading Room: three Fixed Point seals
      { t: 'floor', x: 0, z: -8, w: 20, d: 14, mat: 'marble', tile: 5, th: 0.2 },
      { t: 'seal', x: -6, z: -10 }, { t: 'seal', x: 6, z: -10 }, { t: 'seal', x: 0, z: -3 },
      { t: 'sign', text: 'READING ROOM · SILENCE · NOTHING HERE MAY BE REWOUND', x: 0, z: -15, y: 6, s: 0.7 },
      { t: 'sign', text: 'THE DELETED LIBRARY · EVERYTHING REMOVED · NOTHING RETURNED', x: 0, z: 26.6, y: 7, s: 0.8 },
      { t: 'desk', x: -18, z: -4, w: 2.4, d: 1.2, lamp: true }, { t: 'oldlight', x: -20, z: 0, color: 0xffd8a0 },
      { t: 'light', x: 0, z: -9, y: 8, color: 0xc8d4cc, i: 70, dist: 26 }, { t: 'light', x: 0, z: 7, y: 9, color: 0xd8d4c0, i: 80, dist: 26 }, { t: 'light', x: 0, z: 20, y: 8, color: 0xe4dcc4, i: 60, dist: 22 }, { t: 'light', x: 0, z: -22, y: 11, color: 0xb8ccc8, i: 90, dist: 24 }, { t: 'light', x: -20, z: 11, y: 5, color: 0xffc890, i: 14, dist: 12 }, { t: 'light', x: 20, z: 11, y: 5, color: 0xffc890, i: 14, dist: 12 },
      { t: 'rails', x1: -10, z1: 30, x2: 10, z2: 30, y: 0 },
    ],
  },
  library_drafting: {
    name: 'The Deleted Library: the Drafting Room, 339 years ago', chapter: 6, district: 'The Deleted Library', past: true, music: 'library', fog: { color: 0x1a1008, density: 0.03 }, ambient: 0.55, key: 0.35, keyColor: 0xffc890,
    sky: { top: 0x1a120a, bottom: 0x0a0604 }, stars: false, hole: null,
    spawns: { start: { x: -6, z: 4, rot: Math.PI / 2 }, oldlight: { x: -6, z: 4, rot: Math.PI / 2 } },
    props: [
      { t: 'floor', x: 0, z: 0, w: 24, d: 18, mat: 'planks', tile: 4 },
      { t: 'wall', x: 0, z: -9.3, w: 24, d: 0.6, hgt: 8, mat: 'brick' }, { t: 'wall', x: 0, z: 9.3, w: 24, d: 0.6, hgt: 8, mat: 'brick' }, { t: 'wall', x: -12.3, z: 0, w: 0.6, d: 18, hgt: 8, mat: 'brick' }, { t: 'wall', x: 12.3, z: 0, w: 0.6, d: 18, hgt: 8, mat: 'brick' },
      { t: 'bookshelf', x: 0, z: -8.6, w: 14, h: 6 }, { t: 'desk', x: 4, z: -2, w: 3, d: 1.4, lamp: true },
      { t: 'oldlight', x: -8, z: 4, color: 0xffd8a0 },
      { t: 'sign', text: 'DRAFTING ROOM · THE PEERAGE OF THE FIXED STARS', x: 0, z: -8.8, y: 6.4, s: 0.6 },
      { t: 'crate', x: 7, z: -2.4, s: 0.45 },
      { t: 'lamp', x: 6, z: 4, h: 3, i: 5 },
    ],
  },
};

export const PLACES6 = {
  deleted_library: {
    npcs: [
      { id: 'zaniah', model: 'librarian', x: 8, z: 5.2, rot: Math.PI, dlg: 'l_zaniah', label: 'Unfiled Librarian Zaniah' },
      { id: 'vindemia', model: 'vindemia', x: 4.4, z: 19.4, rot: -0.7, dlg: 'l_vindemia', label: 'Vindemiatrix (returns)' },
      { id: 'antares_l', model: 'antares', x: 8, z: 3.4, rot: Math.PI, dlg: 'l_antares', label: 'Antares', sit: true, if: 'flag:l_back & !flag:antares_joined' },
    ],
    items: [
      { id: 'long_exposure', x: 0, z: 29, r: 2.4, label: 'The Long Exposure', action: 'longExposure' },
      { id: 'bench', x: -8, z: 19, r: 1.8, label: 'Write in the Ledger', action: 'bench' },
      { id: 'catalogue', x: -8, z: 4.8, r: 1.8, label: 'Card catalogue', scene: 'l_catalogue' },
      { id: 'oldlight_l', x: -20, z: 0, r: 2.2, label: 'Step into the old light (339 years ago)', if: 'flag:l_catalogued', action: 'oldLight', to: ['library_drafting', 'oldlight'] },
      { id: 'pending', x: -18, z: -4.6, r: 1.8, label: 'A drawer marked PENDING', if: 'flag:antares_joined & !flag:l_fracture', scene: 'l_fracture' },
      { id: 'l_files', x: -14, z: 20, r: 1.8, label: 'Persons, deleted, parts of', scene: 'l_files' },
      { id: 'l_trolley', x: 12, z: 21, r: 1.8, label: 'Books to be shelved', scene: 'l_trolley' },
      { id: 'l_dictionary', x: 14.4, z: 1, r: 1.7, label: 'A dictionary', scene: 'l_dictionary' },
      { id: 'l_slot', x: 17, z: 25.8, r: 1.8, label: 'Night returns', scene: 'l_slot' },
      { id: 'shelf_salt', x: 20, z: 7.4, r: 2, label: 'Shelf: SALTMARCH (empty)', text: 'A shelf labelled SALTMARCH, A to Z. Every book has been taken out. The dust shows where they stood: a whole borough, about two thousand spines.' },
      { id: 'shelf_star', x: -20, z: 13.4, r: 2, label: 'Shelf: STARS, RETIRED', text: 'Thuban is here, three shelves of him. Most of it is tax. Somebody has written in the margin of the last page, in pencil: "he paid".' },
      { id: 'star_cache_l', x: 26, z: -24, r: 1.8, label: 'A book that isn\'t a book', if: 'party:gomeisa & !flag:cache_l', give: 'star_shard', n: 1, flag: 'cache_l', also: [['anchor', 1]] },
    ],
    exits: [],
    triggers: [
      { id: 'l_arrive_t', x: 0, z: 22, r: 30, once: true, if: '!flag:l_arrived', scene: 'l_arrive', fx: [['flag', 'l_arrived']] },
      { id: 'l_back_t', x: -18, z: 0, r: 4, once: true, if: 'ev:ev_draft & !flag:l_back', scene: 'l_back', fx: [['flag', 'l_back']] },
      { id: 'l_polaris_t', x: 0, z: -2, r: 6, once: true, if: 'flag:l_fracture & !flag:l_polaris_done', scene: 'l_polaris_pre' },
    ],
  },
  library_drafting: {
    npcs: [
      { id: 'polaris_y', model: 'polaris', x: 4, z: -3.4, rot: 0, dlg: 'ld_polaris', label: 'A man in a naval greatcoat', if: '!flag:ld_polaris_left' },
    ],
    items: [
      { id: 'ld_basket', x: 7, z: -1.6, r: 1.6, label: 'Wastepaper basket', if: 'flag:ld_polaris_left', scene: 'ld_basket' },
      { id: 'oldlight_d', x: -8, z: 4, r: 2.2, label: 'Step back into the old light', action: 'oldLight', to: ['deleted_library', 'fromPast'] },
      { id: 'blotter', x: 4, z: -1.4, r: 1.8, label: 'The blotter on the desk', if: 'flag:ld_polaris_left & !ev:ev_draft', scene: 'ld_blotter' },
    ],
    exits: [],
    triggers: [],
  },
};

export const ENEMIES6 = {
  polaris: {
    name: 'Commissioner Polaris', model: 'polaris', hp: 2600, atk: 25, def: 14, speed: 2.4, radius: 0.8, xp: 520, scrip: 0, boss: true, tune: { hp: 1, dmg: 1.45 }, surviveFor: 100,
    weak: ['ember'], resist: ['frost', 'shock'],
    rule: { name: 'Fixed Point', desc: 'While he stands on a Fixed Point seal he takes 85% less damage and cannot be moved by time. Haul or grapple him off the seal. He moves to another seal every twelve seconds. Survive a hundred seconds, or bring him to half health.', dr: .85 },
    actions: [
      { id: 'correction', name: 'Correction', kind: 'line', windup: 1.5, range: 12, width: 1.4, dmg: 1.2, stagger: 20, weight: 3 },
      { id: 'gaze', name: 'Fixed Gaze', kind: 'circle', at: 'target', windup: 1.8, radius: 2.6, dmg: 1.2, weight: 2 },
      { id: 'erase', name: 'Erasure', kind: 'shot', windup: 1.3, range: 14, dmg: 0.9, speed: 12, homing: 1.2, count: 2, weight: 2, parryReflect: true, status: 'forgotten' },
      { id: 'precession', name: 'Precession', kind: 'circle', at: 'self', windup: 3.0, radius: 7, dmg: 1.8, stagger: 50, weight: 1, phase: 2, special: true },
    ],
  },
};

export const ENCOUNTERS6 = {
  polaris: { enemies: [['polaris', 0, 0]], banner: 'Commissioner Polaris', boss: true, music: 'boss', center: { x: 0, z: -7 }, fixed: [[0, -3]], after: 'l_polaris_after' },
};

export const ITEMS6 = {};

export const EVIDENCE6 = {
  ev_draft: { name: 'The Drafting Room blotter', text: 'Read backwards in a mirror: "Drafted for the Peerage of the Fixed Stars by P." The date has been written, blotted, crossed out, and written again a year earlier. The night after Saltmarch.' },
  ev_reports: { name: 'Mirfak\'s reports', text: 'Weekly reports to the Office of the Commissioner, Fixed Points, in Mirfak\'s handwriting, the most recent dated last week. "Subject Capella has mentioned her father twice." "Subject Sirius is sleeping well."' },
};
export const CONTRADICTIONS6 = {
  c_backdated: { a: 'ev_draft', b: 'ev_preamble', name: 'Back-dated', text: 'The Act that authorised the Saltmarch Correction was written the night after it, by Commissioner Polaris, and dated a year earlier. The crime came first. The law came after, and pretended otherwise.' },
};

export const DLG6 = {
  l_arrive: [
    { s: 'n', t: 'The path of old light ends at a pair of library doors three storeys high. Above them, carved in letters nobody has dusted for centuries: EVERYTHING REMOVED. NOTHING RETURNED.' },
    { s: 'n', t: 'Inside, the shelves go up into the dark. Forms drift between them like moths that have read too much.' },
    { s: 'algol', t: 'The Deleted Library. Every redaction ends up here, in triplicate. If anybody wrote the Unremembering Act, the draft came through this building.' },
    { s: 'eta', if: 'party:eta', t: 'There are star plates on those shelves I\'ve not seen since I was a student. They told us they\'d been lost in a flood. ~On the fourth floor.' },
    { s: 'capella', t: 'Smells like my nan\'s flat. ~When they finally got the door open.' },
    { s: 'n', t: 'The visitors\' book is open on the front desk. Today\'s page has already been filled in, with everybody\'s name, in the order they came through the door. ~There is one more line than there are people.' },
    { fx: [['quest', 'main6', 0], ['obj', 'Find the draft of the Unremembering Act. Try the card catalogue.']] },
  ],
  l_zaniah: [
    { if: '!flag:l_met_zan', s: 'zaniah', t: 'Unfiled Librarian Zaniah. I\'m unfiled because nobody could decide what I was. They held a vote. ~I came third.' },
    { if: '!flag:l_met_zan', s: 'zaniah', t: 'You may read anything. You may not take anything out. A gentleman tried it in 1903.' },
    { if: '!flag:l_met_zan', s: 'sirius', t: 'What happened to him?' },
    { if: '!flag:l_met_zan', s: 'zaniah', t: 'He\'s under G. You\'re welcome to request him. ~He comes in four volumes.' },
    { if: '!flag:l_met_zan', s: 'zaniah', t: 'You all have files, of course. Everybody has. Some of them have a last page already. ~I wouldn\'t.' },
    { if: '!flag:l_met_zan', fx: [['flag', 'l_met_zan']], end: true },
    { if: 'flag:l_polaris_done', s: 'zaniah', t: 'You fought in the Reading Room. I had to hold up the SILENCE sign for a hundred seconds. ~My arm has asked to be filed separately.', end: true },
    { if: '!flag:l_polaris_done', s: 'zaniah', t: 'Do shout if you need anything. ~Not out loud.' },
    { if: 'flag:l_catalogued & !ev:ev_draft', s: 'zaniah', t: 'The Drafting Room? It\'s still there, three hundred and thirty-nine years ago. Old light, west wall. Mind the man at the desk. He doesn\'t like to be interrupted, and he never is.' },
    { if: 'flag:l_fracture & !flag:l_polaris_done', s: 'zaniah', t: 'Somebody\'s rung the reading room bell. Nobody rings the reading room bell. I think you may be about to receive a visitor.' },
  ],
  l_vindemia: [
    { if: 'flag:l_polaris_done & flag:l_met_vin', s: 'vindemia', t: 'You want Retrograde. If you see a train timetable there, leave it where it is. ~He might still be using it.', end: true },
    { if: 'flag:l_met_vin', s: 'vindemia', t: 'Still overdue. ~I\'ve stopped adding it up.', end: true },
    { s: 'vindemia', t: 'Vindemiatrix. Returns. When a book\'s late I go round to the house and ask for it.' },
    { s: 'capella', t: 'What if they\'ve died?' },
    { s: 'vindemia', t: 'That\'s usually why it\'s late.' },
    { s: 'capella', t: 'So what do you do?' },
    { s: 'vindemia', t: 'I sit with them until they\'ve finished the chapter. ~Some of them read very slowly.' },
    { s: 'n', t: 'There is one card left on Vindemiatrix\'s list. It has been folded and unfolded so often that it has come apart into four.' },
    { s: 'vindemia', t: 'This one\'s a train timetable. A little lad took it out, three hundred and thirty-nine years ago. He only wanted it until his brother came.' },
    { s: 'sirius', t: 'Did you go round?' },
    { s: 'vindemia', t: 'Every year. I\'ve got the right address. ~There\'s nothing at it.' },
    { s: 'algol', t: 'The fine is one memory a day. He was a child. He would have run out in a fortnight.' },
    { s: 'vindemia', t: 'He did. I\'ve been paying it for him. ~I think I used to have a dog.' },
    { s: 'n', t: 'Sirius has picked up one of the four pieces. He looks at it for a while, and then he puts it back with the others, the right way round.', fx: [['flag', 'l_met_vin']] },
  ],
  l_files: [
    { s: 'n', t: 'A shelf of box files: PERSONS, DELETED, PARTS OF. Everything ever taken out of anybody, in alphabetical order. ~It is a very long shelf.' },
    { label: 'menu', choices: [
      { t: 'A for Algol.', go: '@algol', if: '!flag:lf_algol' },
      { t: 'C for Capella.', go: '@capella', if: '!flag:lf_capella' },
      { t: 'M for Mirfak.', go: '@mirfak', if: '!flag:lf_mirfak' },
      { t: 'S for Sirius.', go: '@sirius' },
      { t: 'Leave them alone.', go: '@shut' },
    ] },
    { label: 'algol', s: 'n', t: 'One photograph, 1866. Algol at a party, in a paper hat, laughing with his whole face.', fx: [['flag', 'lf_algol']] },
    { s: 'algol', t: 'That isn\'t me.' },
    { s: 'capella', t: 'It\'s got your name on the back.' },
    { s: 'algol', t: 'I was told there would be cake. ~There was an audit.', go: '@menu' },
    { label: 'capella', s: 'n', t: 'Forty pages of complaint about a loose bolt, in Capella\'s writing. It is stamped NOT READ. ~The bolt is sellotaped to the front.', fx: [['flag', 'lf_capella']] },
    { s: 'capella', t: 'What happened to the bridge?' },
    { s: 'n', t: 'She turns it over. On the back, in another hand: "What bridge?"', go: '@menu' },
    { label: 'mirfak', s: 'n', t: 'A medal, in a box. FOR KINDNESS. A slip says it was withdrawn the same afternoon. ~"Awarded in error."', fx: [['flag', 'lf_mirfak']] },
    { if: 'party:mirfak', s: 'mirfak', t: 'Oh. I remember that. No. I don\'t. ~I remember having a nice lunch and then not knowing why.' },
    { if: 'party:mirfak', s: 'capella', t: 'Put it in your pocket.' },
    { if: 'party:mirfak', s: 'mirfak', t: 'You can\'t take anything ou...' },
    { if: 'party:mirfak', s: 'capella', t: 'Pocket, Mirfak.', go: '@menu' },
    { if: '!party:mirfak', s: 'algol', t: 'We might keep that for him.', go: '@menu' },
    { label: 'sirius', s: 'n', t: 'One card. "SIRIUS. See: PUP."' },
    { s: 'n', t: 'He goes to P. One card. ~"PUP. See: SIRIUS."' },
    { s: 'n', t: 'He puts it back exactly where it was.', end: true },
    { label: 'shut', s: 'n', t: 'You step back. Something on the shelf sighs. ~It sounds relieved.' },
    { s: 'n', t: 'Further along, somebody has cleared a space and measured it. ~It is exactly as wide as everybody you came in with.' },
  ],
  l_trolley: [
    { s: 'n', t: 'A trolley of books waiting to be shelved. HOW TO DISAPPEAR COMPLETELY. ~There is a gap where it should be.' },
    { s: 'n', t: 'GREAT SURVIVORS OF HISTORY, VOLUME ONE. ~There is no volume two.' },
    { s: 'n', t: 'THE CHILDREN\'S BOOK OF PERFECTLY NORMAL NOISES. Page one: "That is just the pipes." Page two: "That is also the pipes." ~Page three is a photograph of a house with no pipes.' },
    { s: 'capella', t: 'Who\'s this one meant to be for?' },
    { s: 'sirius', t: 'Babysitters.' },
    { s: 'n', t: 'The last one is called WHAT THEY SAY WHEN THEY THINK THEY ARE ALONE. It\'s a series. ~The newest one has a train on the cover.' },
  ],
  l_dictionary: [
    { s: 'n', t: 'A dictionary on a stand, with the withdrawn words cut out. JUSTICE has gone. MERCY has gone. SORRY has been moved to Finance.' },
    { if: 'party:mirfak', s: 'mirfak', t: 'BISCUIT\'s still in.' },
    { s: 'algol', t: 'They are not monsters.' },
    { s: 'n', t: 'Under C, somebody has added one by hand, in very neat fountain pen. "CACTUS, adj. ~Dead. See also: BRAKES; KNEE."' },
    { s: 'sirius', t: 'Is that your handwriting?' },
    { s: 'algol', t: '~The gap was bothering me.' },
  ],
  l_slot: [
    { s: 'n', t: 'A brass flap in the wall. NIGHT RETURNS. ~Somebody has added, from the inside: PLEASE.' },
    { s: 'sirius', t: 'Hello?' },
    { s: 'n', t: 'A long pause. A library card slides out. It is stamped in 1903, and it is still warm.' },
    { s: 'sirius', t: '...I think that\'s volume one.' },
  ],
  ld_basket: [
    { s: 'n', t: 'A wastepaper basket. Three drafts of the same letter.' },
    { s: 'n', t: '"We are sorry." Crossed out. "It is regretted." Crossed out.' },
    { s: 'n', t: '"There is nothing to regret." ~That one has a tick.' },
    { s: 'n', t: 'Underneath is a child\'s drawing of a lighthouse. It came in with the strikers\' petition. Across it, in the same neat hand: NO REPLY NECESSARY.' },
  ],
  l_catalogue: [
    { s: 'n', t: 'The card for the Unremembering Act is in the wrong drawer, between TEAPOTS, CHIPPED and TEDDY BEARS, EVIDENCE. It says: "Drafting papers: Drafting Room. Epoch: three hundred and thirty-nine years ago. Not to be consulted."' },
    { s: 'algol', t: 'Three hundred and thirty-nine years. That\'s Saltmarch.' },
    { s: 'sirius', t: 'That\'s the itch.' },
    { if: '!flag:l_catalogued', fx: [['flag', 'l_catalogued'], ['obj', 'Step into the old light by the west wall: the Drafting Room, 339 years ago.']] },
  ],
  ld_polaris: [
    { s: 'n', t: 'A tall man in a naval greatcoat is writing at the desk by one candle. He doesn\'t look up. The candle flame doesn\'t move. Nothing near him moves.' },
    { s: 'polaris_y', t: 'You\'re early. Or I\'m late. One of us is out of order, and I very much doubt it\'s me.' },
    { s: 'sirius', t: 'What are you writing?' },
    { s: 'polaris_y', t: 'A kindness. A borough on the docks went on strike over a skim of one per cent. Last night I corrected it. Tonight I am making sure the correction was always permitted, so that nobody need ever feel bad about it, including the people who were corrected, who will not remember enough to feel anything at all.' },
    { s: 'polaris_y', t: 'It needs a date. Dates are the only part of a law anybody checks.' },
    { s: 'n', t: 'He blots the page, folds it into his coat and walks out through a door that wasn\'t there a moment ago. He leaves the blotter.' },
    { fx: [['flag', 'ld_polaris_left'], ['obj', 'Look at the blotter he left on the desk.']] },
  ],
  ld_blotter: [
    { s: 'n', t: 'The blotter has taken a perfect backwards print of the last page. Algol holds his spectacle lens up to it as a mirror and reads it aloud.' },
    { s: 'algol', t: '"Drafted for the Peerage of the Fixed Stars by P." And the date. Written, blotted, crossed out, written again. A year earlier.' },
    { s: 'algol', t: 'He wrote the law the night after the massacre and dated it the year before. So it was always legal. So it always would have been.' },
    { s: 'capella', t: 'P.' },
    { s: 'sirius', t: 'Polaris. Head of Fixed Points. Head of the Peerage. The man in charge of what stays put.', fx: [['evidence', 'ev_draft'], ['quest', 'main6', 1], ['obj', 'Go back through the old light to the Library.']] },
  ],
  l_back: [
    { s: 'n', t: 'Back in the Library, somebody is sitting at the reading desk where nobody sat before. A very large man in a red coat, with two cups of tea in front of him and a second chair pulled out.' },
    { fx: [['obj', 'Speak to the man at the reading desk.']] },
  ],
  l_antares: [
    { s: 'antares_l', t: 'I\'m terribly sorry. Is this seat taken?' },
    { s: 'sirius', t: 'Antares. You never leave the waiting room.' },
    { s: 'antares_l', t: 'I didn\'t. And then I did. Somebody said a word on the station tannoy this morning that nobody has said in three hundred and thirty-nine years, and I found I was already on my feet.' },
    { s: 'antares_l', t: 'Saltmarch.' },
    { s: 'n', t: 'Embers lift off his shoulders and go out in the dust.' },
    { s: 'antares_l', t: 'I was there. I was one of the Erasers they sent. I didn\'t fire. It made no difference whatsoever, which I have found, over the years, to be the worst thing that can be said about a man.' },
    { s: 'antares_l', t: 'There was somebody there I was meant to protect. I can\'t remember who. I lay a place for him at every meal. I know exactly where Saltmarch went, because they made me carry it. Retrograde. A planet where time runs the wrong way.' },
    { s: 'algol', if: 'ev:ev_draft', t: 'We know who wrote the Act that let them do it. Polaris.' },
    { s: 'antares_l', t: 'Yes. He signed my orders. He has very good handwriting. I should like, if it\'s no imposition, to come with you and see that handwriting answered for.' },
    { choices: [
      { t: 'You\'re welcome with us, Antares.', go: '@join' },
      { t: 'You were an Eraser. Why should we trust you?', go: '@doubt' },
    ] },
    { label: 'doubt', s: 'antares_l', t: 'You shouldn\'t, particularly. I wouldn\'t. I can only tell you that I have had three hundred years to decide what I am, and I have decided I am sorry.', fx: [['grudge', 'antares', 'sirius', 'doubt', -1, 'Sirius asked Antares why anyone should trust an Eraser. Antares thought it a fair question, which made it worse.']] },
    { label: 'join', s: 'antares_l', t: 'Thank you. I\'ll bring the second cup. One gets attached.', fx: [['party', 'antares'], ['flag', 'antares_joined'], ['quest', 'place', 3], ['grudge', 'antares', 'sirius', 'welcome', 1, 'Sirius let Antares come.'], ['obj', 'Capella has gone quiet by the PENDING drawer near the old light.']] },
  ],
  l_fracture: [
    { s: 'n', t: 'Capella has the PENDING drawer open. She\'s holding a bundle of reports tied with Fixed Points ribbon, and she isn\'t reading them any more. She\'s looking at Mirfak.' },
    { s: 'capella', t: '"Subject Algol smiled on Thursday. ~Believed to be wind."' },
    { s: 'algol', t: 'It was wind.' },
    { s: 'n', t: 'Nobody laughs. She turns the page.' },
    { s: 'capella', t: '"Subject Capella has mentioned her father twice." "Subject Sirius is sleeping well." Dated last week, Mirfak. Last week.' },
    { s: 'mirfak', t: 'I stopped. I told them I\'d stopped. I wrote them a letter saying I\'d stopped.' },
    { s: 'capella', t: 'They\'re in your handwriting.' },
    { s: 'mirfak', t: 'I know. I know they are. I write them on Sunday nights. I don\'t... I can\'t not. It\'s in the targets. When I\'m told to do something I do it, and nobody\'s ever told me to stop who had the authority to make it stick.' },
    { s: 'algol', t: 'Polaris has been reading about us every week since Kiln.' },
    { s: 'antares', if: 'party:antares', t: 'He reads everything. It\'s how he knows which things to remove.' },
    { s: 'n', t: 'There is one more report at the bottom of the bundle. It\'s next week\'s. Nobody has filled it in yet, but somebody has typed the heading. ~"Subjects remaining."' },
    { s: 'n', t: 'Everybody is looking at Sirius.', fx: [['evidence', 'ev_reports'], ['flag', 'l_fracture']] },
    { choices: [
      { t: 'Mirfak, I\'m telling you to stop. That\'s an order. It\'ll stick.', go: '@order' },
      { t: 'Capella\'s right. You lied to us, Mirfak.', go: '@hard' },
      { t: 'Everybody stop. We\'ve no time for this here.', go: '@later' },
    ] },
    { label: 'order', s: 'mirfak', t: '...Yes. Yes, sir. Thank you, sir. I think that\'s the first order I\'ve ever been glad of.' },
    { s: 'capella', t: 'Oh, that\'s it, is it? He spies on us for months and you give him a nice little order like a dog that\'s chewed the post.' },
    { s: 'n', t: 'She drops the reports on the floor and walks off between the shelves.', fx: [['grudge', 'mirfak', 'sirius', 'order', 2, 'Sirius gave Mirfak the order to stop, and he did.'], ['grudge', 'capella', 'sirius', 'reports', -2, 'Sirius forgave Mirfak for the reports too quickly for Capella\'s liking.'], ['grudge', 'capella', 'mirfak', 'reports', -3, 'Mirfak reported on Capella to Polaris for months.']], go: '@end' },
    { label: 'hard', s: 'mirfak', t: 'I did. I lied in writing, every Sunday, which is the worst way. I don\'t expect you to... I\'ll go and stand over there.' },
    { s: 'capella', t: 'Good.', fx: [['grudge', 'mirfak', 'sirius', 'hard', -3, 'Sirius called Mirfak a liar in front of everyone. It was true, which didn\'t help.'], ['grudge', 'capella', 'sirius', 'reports', 1, 'Sirius backed Capella over Mirfak\'s reports.'], ['grudge', 'capella', 'mirfak', 'reports', -3, 'Mirfak reported on Capella to Polaris for months.']], go: '@end' },
    { label: 'later', s: 'algol', t: 'He\'s right. Somebody\'s reading these as we stand here. Fight about it on the train.' },
    { s: 'capella', t: 'Oh, we will.', fx: [['grudge', 'capella', 'mirfak', 'reports', -2, 'Mirfak reported on Capella to Polaris for months.'], ['grudge', 'mirfak', 'sirius', 'later', -1, 'Sirius put off deciding about Mirfak. Mirfak would rather have been shouted at.']], go: '@end' },
    { label: 'end', s: 'n', t: 'Somewhere in the Reading Room, a bell rings. Nobody rings the reading room bell.', fx: [['obj', 'Somebody is waiting in the Reading Room.']] },
  ],
  l_polaris_pre: [
    { s: 'n', t: 'He is standing on a ring of white light in the middle of the Reading Room. The forms in the air around him have stopped drifting. Everything else in the Library moves very slightly, all the time. He doesn\'t.' },
    { s: 'polaris', t: 'Thank you for coming. I have been reading about you for some months, and I find that one learns more about people from their reports than from meeting them. Mr Mirfak writes beautifully. I have kept every one.' },
    { s: 'polaris', t: 'You talk in your sleep, Mr Sirius. It is always the same word. ~I had it taken out of the transcripts.' },
    { s: 'polaris', t: 'You have found my handwriting. I won\'t pretend it isn\'t mine. I wrote the Unremembering Act, I dated it with care, and I have spent three hundred and thirty-nine years making certain that what happened at Saltmarch was always permitted, and therefore, in every sense that matters, never happened at all.' },
    { s: 'sirius', t: 'There were two thousand people.' },
    { s: 'polaris', t: 'There were. And now there are none, and nobody grieves, and the boilers in Kiln are warm, and the Margins do not freeze. I am not asking you to like it. I am asking you to do the arithmetic.' },
    { s: 'algol', t: 'I\'ve done the arithmetic. It doesn\'t balance.' },
    { s: 'polaris', t: 'No. It never does. That is why one needs a Fixed Point.' },
    { fx: [['flag', 'l_polaris_on'], ['combat', 'polaris']] },
  ],
  l_polaris_after: [
    { if: 'flag:polaris_pressed', s: 'n', t: 'Polaris steps off his seal for the first time, very slightly out of breath, and straightens a cuff that did not need it.' },
    { if: 'flag:polaris_pressed', s: 'polaris', t: 'Good. Better than good. I had planned to let you go regardless, but it\'s pleasant to be made to.' },
    { if: '!flag:polaris_pressed', s: 'n', t: 'Polaris takes out a pocket watch, looks at it, and puts it away. The fight goes out of the room as if somebody has closed a window on it.' },
    { if: '!flag:polaris_pressed', s: 'polaris', t: 'That will do. I wanted to see what you were made of. Mostly stubbornness, I think. It is a very common material.' },
    { s: 'polaris', t: 'Go to Retrograde. Antares knows the way; he carried the borough there himself. You will find Saltmarch undoing its own erasure, a little every night, back towards the night I corrected it. You can let it arrive.' },
    { s: 'polaris', t: 'If you do, two thousand people will come back with the memory of being murdered, and they will want somebody to answer for it, and the Peerage will answer with Erasers, as it did before. You will have caused a war in order to win an argument.' },
    { s: 'polaris', t: 'I should like you to think about whose side that is, before you choose. Good evening.' },
    { s: 'n', t: 'He steps off the edge of the seal and isn\'t there any more. The forms start drifting again.' },
    { s: 'n', t: 'Nobody says anything for a while. Capella is standing as far from Mirfak as the Reading Room allows.' },
    { fx: [['flag', 'l_polaris_done'], ['quest', 'main6', 2], ['obj', 'Take the Long Exposure to Retrograde. Antares knows the way.']] },
  ],
};

export const RADIO6 = {
  union: 'The Library reminds readers that the fine for a late book is one finger a week. Pianists may apply for a discount. None have managed to fill in the form.',
  polaris: 'Two. Two. Zero. Zero. Zero. The borough is closed. The borough was always closed. Thank you for your patience. Two.',
};
