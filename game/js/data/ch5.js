// Chapter 5: The Coalsack Wood. A forest of lives that never happened. Sirius finds the tree of a
// boy he doesn't remember, and a small white dog, Gomeisa, waiting under it.

// people, plaques, the camp and the doors out: no scattered tree may stand on these
const KEEP = [[17, 9, 9], [9, 9, 7], [-12, 4], [13, 6], [18, -12], [20, -14, 4], [22, 15, 7], [-30, -25.8, 4], [21, 15], [24, 15], [-7, -4], [7, -3], [-14, 6], [15, 8], [20, -14], [-22, -8], [10, -20], [28, -22], [-30, -24], [-20, 14], [-28, 23], [-24, 20]];

// where feet have worn the moss: in from the line, across the clearing, to the camp, to the old light, and one small dog wide
const TRAILS = [[[-26, 22], [-19, 12.5], [-10.5, 3], [-3.5, -2.5], [0, -5]], [[0, -4.5], [6, 2], [11, 8.6], [17, 13], [21, 14]], [[1, -5.5], [7, -8], [14, -14], [21, -18], [28, -22]], [...Array(13)].map((_, i) => [Math.sin(i / 6 * Math.PI) * 2.3, -10 + Math.cos(i / 6 * Math.PI) * 2.3])];

export const AREAS5 = {
  coalsack_wood: {
    name: 'The Coalsack Wood', chapter: 5, district: 'The Coalsack Wood', music: 'wood', fog: { color: 0x14221a, density: 0.024 }, wet: 0.12, ambient: 1.0, key: 0.9, keyColor: 0xd8e8c8,
    sky: { top: 0x8a9c80, bottom: 0x3a3424 }, stars: false, hole: null, weather: 'motes',
    spawns: { start: { x: -24, z: 20, rot: Math.PI * 0.8 }, bench: { x: -20, z: 14, rot: Math.PI } },
    props: [
      { t: 'crate', x: 5.5, z: -12.5, s: 1.1 }, { t: 'crate', x: -32.5, z: -26, s: 0.95 }, { t: 'crate', x: -20, z: 2, s: 1.2 }, { t: 'crate', x: -16.5, z: 22.5, s: 1.1 }, { t: 'crate', x: 27.5, z: -14, s: 0.95 },
      { t: 'floor', x: 0, z: 0, w: 70, d: 60, mat: 'moss', tile: 8, wet: false, color: 0xd8d0a0 }, { t: 'floor', x: 0, z: 0, w: 110, d: 100, h: -0.03, mat: 'moss', tile: 8, color: 0xb0a880, walk: false },
      { t: 'rails', x1: -46, z1: 25, x2: 0, z2: 25, y: 0 },
      { t: 'train', x: -30, z: 25, cars: 1, color: 0x2a3a4a, engine: true },
      { t: 'bench', x: -20, z: 15, rot: Math.PI, save: true },
      ...TRAILS.map((pts, i) => ({ t: 'trail', pts, w: i > 2 ? 1.2 : 1.9 })),
      { t: 'woodland', x: 0, z: -1, w: 66, d: 54, n: 84, keep: KEEP, trails: TRAILS }, { t: 'treeline', w: 70, d: 60, gap: [-50, 2, 20, 32] },
      // the clearing and Pup's tree; the trees with plaques you can read
      { t: 'woodtree', x: 0, z: -10, h: 13, r: 0.85, leaf: 0xf0c860, vein: 0xffd070, halo: 0xffc860, plaque: 2 }, { t: 'light', x: 0, z: -7, y: 4.5, color: 0xffd080, i: 34, dist: 17 }, { t: 'woodtree', x: 4.2, z: -11.5, h: 3.6, r: 0.18, s: 0.62, leaf: 0xf0c860, vein: 0xffd070, plaque: 2 },
      { t: 'woodtree', x: -7, z: -4, plaque: 2, leaf: 0x7a9a50 }, { t: 'woodtree', x: 7, z: -3, h: 15, plaque: 2, leaf: 0x628a58 }, { t: 'woodtree', x: -14, z: 6, h: 14, r: 0.7, plaque: 2, leaf: 0x7a9a50 }, { t: 'woodtree', x: 15, z: 8, plaque: 2, leaf: 0x628a58 },
      { t: 'woodtree', x: -22, z: -8, h: 14, r: 0.65, plaque: 2, leaf: 0x86985a }, { t: 'woodtree', x: 10, z: -20, h: 15, plaque: 2, kind: 'fir', leaf: 0x567f46 }, { t: 'stump', x: 20, z: -14, plaque: true, warm: true, r: 0.7 }, { t: 'woodtree', x: -30, z: -25.8, h: 15, r: 0.95, leaf: 0x7a9a50 },
      ...[[-10, -2, -6], [6, 2, -10], [-3, 3, 4], [-16, 4, 9]].map(([x, y, z]) => ({ t: 'light', x, y: y + 3, z, color: 0x7ac8e8, i: 14, dist: 13 })),
      // what the Pruners have done so far
      ...[[17.4, 18.6], [24.8, 11.2], [18.2, 11], [27.4, 18], [14.6, 14.8], [28.4, 13.4], [23, 20.6]].map(([x, z], i) => ({ t: 'stump', x, z, r: 0.4 + (i % 3) * 0.12, rot: i, plaque: i % 2 === 0 })),
      // the Pruners' camp
      { t: 'crate', x: 22, z: 16.6, s: 1 }, { t: 'crate', x: 23.5, z: 16.6, s: 0.8 }, { t: 'brazier', x: 20, z: 18 },
      { t: 'sign', text: 'BUREAU OF PRUNING · LIVES NOT LIVED · CLEARANCE IN PROGRESS', x: 27, z: 5, y: 3.4, s: 0.6 },
      { t: 'sign', text: 'COALSACK WOOD · PLEASE DO NOT READ THE TREES', x: -24, z: 22.6, y: 3.6, s: 0.6 },
      { t: 'lamp', x: -18, z: 18, h: 4, color: 'cyan', i: 6 },
      { t: 'oldlight', x: 28, z: -22, color: 0x9fd8ff },
    ],
  },
};

export const PLACES5 = {
  coalsack_wood: {
    npcs: [
      { id: 'gomeisa', model: 'gomeisa', x: 1.2, z: -8.4, rot: Math.PI, dlg: 'w_gomeisa', label: 'A small white dog', if: '!flag:gomeisa_joined' },
      { id: 'shade1', model: 'shade', x: -12, z: 4, rot: 0.5, dlg: 'w_shade1', label: 'A life that didn\'t happen', flicker: true },
      { id: 'shade2', model: 'shade', x: 13, z: 6, rot: -0.6, dlg: 'w_shade2', label: 'A life that didn\'t happen', flicker: true },
      { id: 'shade3', model: 'shade', x: 18, z: -12, rot: 0, dlg: 'w_shade3', label: 'A life that didn\'t happen', flicker: true },
      { id: 'pruner_chief', model: 'pruner', x: 21, z: 15, rot: Math.PI, dlg: 'w_pruner', label: 'Head Pruner Wasat', if: '!flag:w_pruners_done' },
    ],
    items: [
      { id: 'long_exposure', x: -28, z: 23, r: 2.4, label: 'The Long Exposure', action: 'longExposure' },
      { id: 'bench', x: -20, z: 15, r: 1.8, label: 'Write in the Ledger', action: 'bench' },
      { id: 'plaque_pup', x: 0, z: -8.6, r: 1.8, label: 'Plaque on the bright tree', scene: 'w_pup_tree' },
      { id: 'plaque_early', x: 4.2, z: -10, r: 1.7, label: 'Plaque on a very small tree', scene: 'w_early' },
      { id: 'plaque_a', x: -7, z: -3.4, r: 1.8, label: 'Plaque', text: 'HERE GREW: a woman who opened a bakery and was never once on time for it. Sixty-one years of slightly burnt bread and a queue round the corner every morning. Did not happen.' },
      { id: 'plaque_b', x: 7, z: -2.4, r: 1.8, label: 'Plaque', text: 'HERE GREW: a lighterman who learned to read at forty and spent the rest of his life reading the shipping forecast aloud to his cat. ~The cat preferred the weather. Did not happen.' },
      { id: 'plaque_c', x: -14, z: 6.6, r: 1.8, label: 'Plaque', text: 'HERE GREW: two sisters who never spoke again after a quarrel about a teapot, and then did, at eighty, over the same teapot. Did not happen.' },
      { id: 'plaque_d', x: 15, z: 8.6, r: 1.8, label: 'Plaque', text: 'HERE GREW: a girl who wanted to be a stevedore like her mum and was, and was very good at it, and went on strike with everyone else in the borough when they asked. Did not happen.' },
      { id: 'plaque_f', x: -22, z: -7.4, r: 1.8, label: 'Plaque', scene: 'w_florist' },
      { id: 'plaque_g', x: 10, z: -19.4, r: 1.8, label: 'Plaque', text: 'HERE GREW: a couple who were married for fifty years, each of whom had only said yes to be polite. They were very happy. ~It never came up. Did not happen.' },
      { id: 'w_tally', x: 24.6, z: 14.4, r: 1.7, label: 'Pruners\' tally board', scene: 'w_tally' },
      { id: 'plaque_e', x: 20, z: -13.4, r: 1.8, label: 'Plaque (cut)', text: 'HERE GREW: [pruned]. The stump is still warm. If you put your ear to it, somebody is humming. ~They stop halfway through, and start again.' },
      { id: 'hidden_door', x: -30, z: -24, r: 1.8, label: 'A door in a tree that shouldn\'t have one', if: 'party:gomeisa & !flag:w_cache', scene: 'w_cache' },
      { id: 'scent', x: -30, z: -24, r: 3.5, label: 'Gomeisa is staring at a tree', if: 'party:gomeisa & !flag:w_cache', text: 'Gomeisa sits in front of an ordinary tree and looks at you as if you\'re being slow on purpose.' },
      { id: 'library_line', x: 28, z: -22, r: 2.2, label: 'A path of old light, going somewhere', if: 'flag:w_pruners_done', action: 'toLibrary' },
    ],
    exits: [],
    triggers: [
      { id: 'w_arrive_t', x: -24, z: 20, r: 30, once: true, if: '!flag:w_arrived', scene: 'w_arrive', fx: [['flag', 'w_arrived']] },
      { id: 'w_clearing_t', x: 0, z: -4, r: 7, once: true, if: 'flag:w_arrived & !flag:w_clearing', scene: 'w_clearing', fx: [['flag', 'w_clearing']] },
      { id: 'w_ambush_t', x: 10, z: 10, r: 6, once: true, if: '!flag:w_ambush', encounter: 'w_shades', fx: [['flag', 'w_ambush']] },
    ],
  },
};

export const ENEMIES5 = {
  pruner: {
    name: 'Bureau Pruner', model: 'pruner', hp: 300, atk: 23, def: 11, speed: 2.7, radius: 0.55, xp: 62, scrip: 10, keep: 2.6, tune: { hp: 1, dmg: 1.15 },
    weak: ['ember'], resist: ['frost'],
    actions: [
      { id: 'snip', name: 'Snip', kind: 'cone', windup: 1.0, range: 2.6, angle: 1.2, dmg: 1.0, weight: 3, melee: true },
      { id: 'lop', name: 'Lop', kind: 'line', windup: 1.8, range: 7, width: 1.3, dmg: 1.4, stagger: 25, weight: 2 },
      { id: 'clear', name: 'Clearance', kind: 'circle', at: 'self', windup: 2.4, radius: 3.6, dmg: 1.3, weight: 1, stagger: 20 },
    ],
  },
  shade: {
    name: 'Unlived', model: 'shade', hp: 120, atk: 17, def: 3, speed: 3.6, radius: 0.45, xp: 30, scrip: 3, tune: { hp: 2, dmg: 1.6 },
    weak: ['ember', 'kinetic'], resist: ['frost'],
    actions: [
      { id: 'grief', name: 'What Might Have Been', kind: 'cone', windup: 1.2, range: 2.4, angle: 1.4, dmg: 1.0, weight: 3, melee: true, status: 'chill' },
      { id: 'wail', name: 'Wail', kind: 'circle', at: 'self', windup: 1.8, radius: 3.0, dmg: 0.9, weight: 1, status: 'forgotten' },
    ],
  },
};

export const ENCOUNTERS5 = {
  w_shades: { enemies: [['shade', -3, 3], ['shade', 3, 3], ['shade', 0, 6]], banner: 'Lives that didn\'t happen', after: 'w_shades_after' },
  w_pruners: { enemies: [['pruner', -6, 1], ['pruner', 5, -3], ['pruner', 0, -7], ['shade', 7, 1]], banner: 'Head Pruner Wasat\'s crew', scale: { hp: 0.95, dmg: 0.88 }, center: { x: 17, z: 10 }, after: 'w_pruners_after' },
};

export const ITEMS5 = {
  pup_tag: { name: 'A dog tag', kind: 'key', desc: 'A small brass tag on a frayed collar. It says GOMEISA on one side, and on the other, in a child\'s scratched capitals, IF FOUND PLEASE RETURN TO PUP, SALTMARCH.' },
};

export const EVIDENCE5 = {
  ev_pup: { name: 'The bright tree\'s plaque', text: 'HERE GREW: a boy called Pup, of Saltmarch, who would have grown up to be a lighterman and been very bad at it, and happy. His brother would have taught him to whistle. Did not happen.' },
};

export const DLG5 = {
  w_arrive: [
    { s: 'n', t: 'The Long Exposure stops at the edge of a wood made of light. The trees glow faintly blue from the inside, and every one of them has a small brass plaque screwed to its trunk.' },
    { s: 'algol', t: 'The Coalsack. Where the Registry keeps lives that didn\'t happen. Every redaction leaves a gap where somebody would have been. Somebody has to put the gaps somewhere.' },
    { s: 'capella', t: 'So these are all people.' },
    { s: 'algol', t: 'These are all the people who weren\'t.' },
    { s: 'n', t: 'There isn\'t any wind. All the same, the nearest trees are leaning in a little. ~They are trying to see your faces.' },
    { s: 'mirfak', if: 'party:mirfak', t: 'Fixed Points ran tours here when I was a trainee. To show us the end product. We weren\'t meant to read the plaques. I read one. ~I had to sit down in the minibus.' },
    { s: 'eta', if: 'party:eta', t: 'The light\'s wrong. It\'s coming from inside the wood, not from anything in the sky. That\'s not starlight. That\'s grief, shining.' },
    { s: 'n', t: 'Far off, behind the trees, there is the sound of very sharp shears, and a whistle that tells someone it\'s time for their tea break.' },
    { s: 'sirius', t: 'They stop for tea.' },
    { s: 'algol', t: 'It is the only part of the job anyone has asked to keep.' },
    { fx: [['quest', 'main5', 0], ['obj', 'Find the boy\'s tree, as Vela\'s note says. Somebody is cutting down the wood.']] },
  ],
  w_clearing: [
    { s: 'n', t: 'In a clearing at the centre of the wood, one tree burns brighter than the rest, gold instead of blue. A small white dog is lying underneath it with his chin on his paws.' },
    { s: 'n', t: 'There is a path worn in the moss, right round the tree, exactly one small dog wide.' },
    { s: 'n', t: 'He lifts his head when he sees Sirius. His tail goes once, the way a dog\'s tail goes when it hasn\'t decided yet whether to hope.' },
    { s: 'sirius', t: 'Hello, you.' },
    { s: 'n', t: 'His hand is itching so badly it aches.' },
    { fx: [['obj', 'Read the plaque on the bright tree, and see to the dog.']] },
  ],
  w_pup_tree: [
    { if: '!ev:ev_pup', s: 'n', t: 'HERE GREW: a boy called Pup, of Saltmarch, who would have grown up to be a lighterman and been very bad at it, and happy. His brother would have taught him to whistle. Did not happen.', fx: [['evidence', 'ev_pup']] },
    { if: '!flag:w_read_pup', s: 'n', t: 'Sirius reads it twice. Then he puts two fingers in his mouth, the way he never learned to, and whistles. It comes out perfectly.' },
    { if: '!flag:w_read_pup', s: 'n', t: 'The dog is on his feet before the note has finished.' },
    { if: '!flag:w_read_pup', s: 'capella', t: 'Sirius. You can\'t whistle. You\'ve never been able to whistle. You tried at my wedding and the band stopped.' },
    { if: '!flag:w_read_pup', s: 'sirius', t: 'I know.', fx: [['flag', 'w_read_pup'], ['residue', 'whistle', 'Sirius can whistle now. He doesn\'t know who taught him.']], end: true },
    { if: 'flag:w_read_pup', s: 'n', t: 'The plaque has not changed. Sirius reads it again anyway.' },
  ],
  w_gomeisa: [
    { if: '!flag:w_read_pup', s: 'n', t: 'The dog watches Sirius, very carefully, and does not come closer. He\'s waiting for something. A word, maybe, or a sound.', end: true },
    { if: 'flag:w_read_pup & !flag:lost_itch', s: 'n', t: 'The dog walks up to Sirius and pushes his nose into the hand that itches, the right one, the one Sirius kept the feeling in. He holds it there. The itch stops for the first time in three hundred and thirty-nine years.' },
    { if: 'flag:w_read_pup & flag:lost_itch', s: 'n', t: 'The dog walks round Sirius twice, sniffing, puzzled, as if he\'s looking for something that ought to be there and isn\'t. Then he sits down on Sirius\'s foot anyway. He\'s decided. Dogs can do that.' },
    { if: 'flag:w_read_pup', s: 'n', t: 'Round his neck there\'s a frayed collar with a brass tag. GOMEISA, it says. And on the back, in scratched capitals: IF FOUND PLEASE RETURN TO PUP, SALTMARCH.', fx: [['give', 'pup_tag', 1]] },
    { if: 'flag:w_read_pup', s: 'algol', t: 'He was the boy\'s dog. Everything else about the boy got redacted. Nobody thought to redact the dog.' },
    { if: 'flag:w_read_pup', s: 'capella', t: 'Nobody ever thinks of the dog.' },
    { if: 'flag:w_read_pup', choices: [
      { t: 'Come on, Gomeisa. We\'re going to find him.', go: '@join' },
      { t: 'Stay here, boy. Keep his tree safe.', go: '@stay' },
    ] },
    { label: 'stay', s: 'n', t: 'Gomeisa lies back down under the tree, chin on his paws. He watches you go until the trees close in. He\'ll be here. He\'s good at that.', fx: [['flag', 'gomeisa_waits']] },
    { if: '!flag:w_pruners_done', fx: [['obj', 'Stop the Pruners. Their camp is on the east side of the wood, by the brazier.']], end: true },
    { if: 'flag:w_pruners_done', fx: [['obj', 'Follow the old light in the east of the wood to the Deleted Library.']], end: true },
    { label: 'join', s: 'n', t: 'Gomeisa considers this. Then he trots to Sirius\'s left heel and stays there, exactly there, as if he\'s been there for years and you\'re only now noticing.' },
    { s: 'mirfak', if: 'party:mirfak', t: 'Do we need to fill anything in for him? A dog form? I\'ve got a dog form. I\'ve got all the forms.' },
    { s: 'sirius', t: 'He\'s fine, Mirfak.', fx: [['party', 'gomeisa'], ['flag', 'gomeisa_joined'], ['grudge', 'gomeisa', 'sirius', 'boy', 3, 'Gomeisa decided Sirius belongs to him.']] },
    { if: '!flag:w_pruners_done', fx: [['obj', 'Stop the Pruners. Their camp is on the east side of the wood, by the brazier.']] },
    { if: 'flag:w_pruners_done', fx: [['obj', 'Follow the old light in the east of the wood to the Deleted Library.']] },
  ],
  w_shade1: [
    { if: 'flag:w_pruners_done', s: 'shade1', t: 'It\'s louder in here since you came back. I\'m nearly sure I ticked.', end: true },
    { s: 'shade1', t: 'I would have been a clockmaker. I\'d have been terrible. Every clock in the borough would have been slightly fast and nobody would have minded, because they\'d all have been early for things together.' },
    { s: 'sirius', t: 'What time is it now?' },
    { s: 'shade1', t: 'I don\'t know. ~I never made the clock.' },
    { s: 'shade1', t: 'I can hear one, though. Out past the brazier. It goes snip, snip, snip. ~Then it stops, and there\'s more room.' },
  ],
  w_shade2: [
    { if: 'flag:w_ticket', s: 'shade2', t: 'It\'s for the 43. I\'ve read it eleven times. I\'d have got off at the library. I\'d have been that sort of person.', end: true },
    { s: 'shade2', t: 'Are you real? You look real. You\'ve got that heavy look real people have. Like you\'ve got things in your pockets.' },
    { s: 'sirius', t: 'Just a lamp.' },
    { s: 'shade2', t: 'That\'s more than I\'ve got. I haven\'t even got pockets. ~I\'d have had pockets. I\'d have kept bus tickets in them for years.' },
    { choices: [
      { t: 'Turn out your pockets and find him one.', go: '@give' },
      { t: 'Leave him be.', end: true },
    ] },
    { label: 'give', s: 'n', t: 'String. A peppermint. Somebody else\'s key. And, folded very small, a bus ticket for a street that has been demolished.' },
    { s: 'n', t: 'The man who didn\'t happen holds out his hand. It doesn\'t fall through. All three of them look at it for a while, Sirius, the man and the ticket.', fx: [['flag', 'w_ticket'], ['residue', 'w_ticket', 'In the Coalsack Wood, a man who never happened has a bus ticket.']] },
    { s: 'shade2', t: 'It\'s a return.' },
  ],
  w_shade3: [
    { if: 'flag:w_pruners_done', s: 'shade3', t: 'They were four trees away. I counted. You\'re not supposed to count, it\'s like looking at a clock on a night shift.' },
    { if: 'flag:w_pruners_done', s: 'shade3', t: 'I\'d have been a nurse. I\'ve just worked it out.', end: true },
    { s: 'shade3', t: 'They\'re cutting us down. The men with the shears. They say there\'s no point keeping lives that didn\'t happen. It costs too much to remember what nobody lived.' },
    { s: 'shade3', t: 'It doesn\'t hurt. You\'re talking to the one next to you, the way you do of an evening, and halfway through they just' },
    { s: 'n', t: 'The shade waits, politely, for somebody to finish the sentence. ~That was always somebody else\'s job.' },
    { s: 'shade3', t: 'They\'re working their way towards the gold tree. They always do the bright ones last. They say it\'s more satisfying.' },
    { fx: [['obj', 'Stop the Pruners before they reach the bright tree. Their camp is on the east side of the wood, by the brazier.']] },
  ],
  w_pruner: [
    { s: 'pruner_chief', t: 'Head Pruner Wasat, Bureau of Pruning. You\'re on a live site. Hard hats are mandatory. ~The trees are not falling. ~It\'s what we do to people without hats.' },
    { s: 'sirius', t: 'You\'re cutting them down.' },
    { s: 'pruner_chief', t: 'We\'re clearing a backlog. Do you know how much it costs to keep a forest of lives nobody lived? Neither do I. I asked, and they gave me a bigger pair of shears. Somebody signed for this. I just hold the shears.' },
    { s: 'pruner_chief', t: 'Bright one in the middle\'s next. Gold ones burn longest in the boilers. Kiln pays a premium.' },
    { s: 'capella', t: 'Kiln. Course it does.' },
    { s: 'pruner_chief', t: 'They hum when you start the cut. You get used to it. ~Then you go home, and it\'s quiet, and you find you\'re humming.' },
    { choices: [
      { t: 'Not the bright tree. Not any of them. (Fight)', fx: [['combat', 'w_pruners']], end: true },
      { t: 'Walk away. (For now.)', end: true },
    ] },
  ],
  w_pruners_after: [
    { s: 'n', t: 'The last pair of shears clatters onto the moss. Head Pruner Wasat sits down on a stump that used to be a life and takes his helmet off.' },
    { s: 'pruner_chief', t: 'Fine. I\'ll put in a report. "Site occupied by a man with a lamp, a woman with a spanner, an accountant and an attitude." They\'ll send someone bigger.' },
    { s: 'algol', t: 'Who signs your clearance orders?' },
    { s: 'pruner_chief', t: 'The Library. Everything removed goes through the Deleted Library before it comes to us. You want the person who decided these lives weren\'t worth the shelf space, you want the Library. Follow the old light east. It\'s the only path in the wood that goes anywhere.' },
    { s: 'pruner_chief', t: 'I looked for mine, you know. First week. You\'re told not to, and everybody does.' },
    { s: 'pruner_chief', t: 'There wasn\'t one. ~Turns out this is the one I got.' },
    { s: 'n', t: 'Across the wood, very faintly, every blue tree brightens, just a little, the way people sit up straighter when somebody stands up for them.' },
    { fx: [['flag', 'w_pruners_done'], ['flag', 'w_pruned'], ['quest', 'main5', 1], ['obj', 'Follow the old light in the east of the wood to the Deleted Library.']] },
  ],
  w_shades_after: [
    { s: 'n', t: 'They aren\'t gone. They have sat down on the moss, all three of them, looking embarrassed.' },
    { s: 'shade1', t: 'Sorry. We don\'t get visitors. We got overexcited.' },
    { s: 'capella', t: 'You bit me.' },
    { s: 'shade2', t: 'I\'ve never bitten anyone before. I\'ve never anything-ed anyone before. It was marvellous. ~Sorry. ~Can I do it again?' },
    { s: 'shade3', t: 'We thought you\'d come for one of us. ~Nobody\'s ever walked in here without something sharp.' },
  ],
  w_florist: [
    { s: 'n', t: 'HERE GREW: Mirfak, who sent off for the wrong form by mistake and became a florist. Weddings, mostly. Everyone remembered the flowers. Did not happen.' },
    { if: 'party:mirfak', s: 'mirfak', t: 'Oh.' },
    { if: 'party:mirfak', s: 'mirfak', t: 'I did send off for it. ~It was the box above. I remember thinking, well, it can\'t matter that much.' },
    { if: 'party:mirfak', s: 'capella', t: 'You could still do it.' },
    { if: 'party:mirfak', s: 'mirfak', t: '~I get hay fever.' },
    { if: 'party:mirfak', s: 'n', t: 'He stays a bit longer than the plaque takes to read. When he comes away he has a small blue leaf in his lapel, and nobody mentions it.' },
    { if: '!party:mirfak', s: 'sirius', t: 'We\'ll tell him.' },
    { if: '!party:mirfak', s: 'algol', t: '~Will we?' },
  ],
  w_early: [
    { if: 'flag:r_knows', s: 'n', t: 'Sirius doesn\'t read it this time. He puts his hand on the trunk for as long as it takes a train to go eleven miles.', end: true },
    { if: 'flag:w_early', s: 'n', t: 'It is still a very small tree. It leans towards the gold one.', end: true },
    { s: 'n', t: 'A sapling, planted so close to the gold tree that their roots have grown together. The plaque is very plain.' },
    { s: 'n', t: 'HERE GREW: a clerk who asked to leave an hour early, and was told yes. Did not happen.' },
    { s: 'capella', t: 'That\'s it? That\'s a whole life?' },
    { s: 'n', t: 'Sirius\'s left knee goes from under him. There is nothing there to have tripped on.' },
    { s: 'sirius', t: 'I\'m all right.' },
    { s: 'n', t: '~Nobody had asked yet.', fx: [['flag', 'w_early']] },
  ],
  w_tally: [
    { s: 'n', t: 'A blackboard, in three columns. TREES CLEARED THIS WEEK: 212. SHEARS SHARPENED: 40. MINUTES LOST TO STAFF SITTING DOWN QUIETLY FOR A BIT: 1,140.' },
    { s: 'algol', t: 'Two hundred and twelve. There are two hundred and twelve new ticks in my notebook.' },
    { s: 'n', t: 'Somebody has written under it: "Bring own handkerchief." Somebody else has written: ~"Have run out."' },
    { s: 'n', t: 'There used to be a fourth column. Somebody has rubbed it out with a sleeve, but you can still read the heading. AGE.' },
  ],
  w_cache: [
    { s: 'n', t: 'Gomeisa puts one paw on the tree and pushes. A door that was never there swings open on a little cupboard of a room, full of things a boy would have kept. Marbles. A whistle. A tin of Star-Shards, very carefully saved.' },
    { s: 'sirius', t: 'Good boy.' },
    { s: 'n', t: 'Gomeisa agrees.', fx: [['flag', 'w_cache'], ['give', 'star_shard', 2], ['give', 'tea', 2]] },
  ],
};

export const RADIO5 = {
  forecast: 'And the Coalsack: still, dark, sixty thousand lives and not one of them happened. Visibility good. Moderate grief, becoming poor later.',
};
