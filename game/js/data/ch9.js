// Chapter 9: The Still City. Inside Cygnus X-1, where time has nearly stopped, the First Clerks are still
// at their desks in a single afternoon that began nine billion years ago. The Index of every correction
// ever made to the timeline is kept here. Boss: First Clerk Achernar, who has been finishing one afternoon
// since before there were stars to file.

export const AREAS9 = {
  still_city: {
    name: 'Cygnus X-1: The Still City', chapter: 9, district: 'The Still City', music: 'still', fog: { color: 0x141614, density: 0.012 }, dress: false, stars: false, wet: 0.75, ambient: 0.5, key: 0.6, keyColor: 0xffc890,
    sky: { top: 0x6a7470, bottom: 0x2c241a }, hole: null, weather: 'motes',
    spawns: { start: { x: 0, z: 24, rot: Math.PI }, bench: { x: -6, z: 20, rot: Math.PI }, court: { x: 0, z: -12, rot: Math.PI }, chute: { x: -22, z: 18, rot: Math.PI * 0.75 } },
    props: [
      { t: 'crate', x: 7, z: 17, s: 1.1 }, { t: 'crate', x: -26.5, z: -8.5, s: 0.95 }, { t: 'crate', x: 26.5, z: -10.5, s: 1.2 }, { t: 'crate', x: -24, z: 22.5, s: 1.1 }, { t: 'crate', x: 26.5, z: 8.5, s: 0.95 }, { t: 'crate', x: -7.5, z: -46, s: 1.2 },
      { t: 'stillcity' }, { t: 'indexgate', z: -20.4, door: 'court_door', text: 'THE INDEX OF CORRECTIONS · ALL ENQUIRIES IN WRITING' }, { t: 'inlay', z0: 19, z1: -15 },
      { t: 'floor', x: 0, z: 4, w: 56, d: 48, mat: 'marble', tile: 6 },
      { t: 'wall', x: 0, z: 28.3, w: 56, d: 0.6, hgt: 9, mat: 'deco' }, { t: 'floor', x: 0, z: -20.5, w: 8, d: 1.6, mat: 'marble', tile: 5 },
      { t: 'bench', x: -6, z: 21, rot: Math.PI, save: true },
      { t: 'rails', x1: -28, z1: 25, x2: 28, z2: 25, y: 0 }, { t: 'train', x: -16, z: 25, cars: 1, color: 0x2a2a2a, engine: true },
      // the hall of desks
      ...[-12, -6, 6, 12].flatMap(x => [10, 4, -2].map(z => ({ t: 'inkdesk', x, z, rot: 0, light: true, chair: (x === -12 && z === 4) || (x === 6 && z === -2) ? 0 : 0.01 + (x + z) % 5 * 0.12 }))),
      ...[[-12, -8], [-6, -8], [6, -8], [-12, 16], [12, 16], [18, 16], [18, 10], [18, 4]].map(([x, z]) => ({ t: 'inkdesk', x, z, rot: 0, light: true, chair: 0.01 + (x + z) % 3 * 0.15 })),
      { t: 'stopped', kind: 'tea', x: 11.6, y: 1.75, z: 10.9 }, { t: 'stopped', kind: 'pigeon', x: 5.9, y: 2.2, z: 10.2, turn: 0.9 },
      { t: 'inkdesk', x: -20, z: 8, rot: Math.PI / 2, w: 2.2, light: true }, { t: 'inkdesk', x: -20, z: 0, rot: Math.PI / 2, w: 2.2, light: true }, { t: 'inkdesk', x: -20, z: -8, rot: Math.PI / 2, w: 2.2, light: true },
      { t: 'sign', text: 'FIRE DRILL', x: 27.8, z: 12, y: 2.6, s: 0.5, rot: -Math.PI / 2 }, { t: 'sign', text: 'CLERK OF THE MONTH', x: -27.8, z: 14, y: 2.6, s: 0.5, rot: Math.PI / 2 }, { t: 'stone', x: 12, z: 22, w: 0.6, hgt: 1.1, d: 0.6, mat: 'marble' },
      { t: 'floatpaper', x: 0, z: 3.4, w: 40, d: 24, h: 7, n: 90 },
      { t: 'lamp', x: -8, z: 16, h: 4.6, i: 10 }, { t: 'lamp', x: 8, z: 16, h: 4.6, i: 10 }, { t: 'lamp', x: -16, z: -12, h: 4.6, i: 8 }, { t: 'lamp', x: 10, z: -14, h: 4.6, i: 8, color: 'cyan' },
      { t: 'sign', text: 'ORDER OF BUSINESS: RECEIPT · COUNTERSIGNATURE · STAMP', x: -20, z: 13.5, y: 3.6, s: 0.6, rot: Math.PI / 2 },
      // the Afternoon Court, beyond the arch
      { t: 'floor', x: 0, z: -34, w: 30, d: 26, mat: 'marble', tile: 5 },
      { t: 'wall', x: 0, z: -47.3, w: 30, d: 0.6, hgt: 10, mat: 'deco' }, { t: 'wall', x: -15.3, z: -34, w: 0.6, d: 26, hgt: 10, mat: 'deco' }, { t: 'wall', x: 15.3, z: -34, w: 0.6, d: 26, hgt: 10, mat: 'deco' },
      { t: 'hourglass', id: 'hg_1', x: -9, z: -27, label: 'A stopped hourglass' }, { t: 'hourglass', id: 'hg_2', x: 9, z: -27, label: 'A stopped hourglass' },
      { t: 'hourglass', id: 'hg_3', x: -9, z: -41, label: 'A stopped hourglass' }, { t: 'hourglass', id: 'hg_4', x: 9, z: -41, label: 'A stopped hourglass' },
      { t: 'clerkdesk', x: 0, z: -44, w: 4, rot: 0, light: true, stamp: true },
      { t: 'floatpaper', x: 0, z: -34, w: 24, d: 18, h: 8, n: 60 },
      { t: 'light', x: 0, y: 7, z: -34, color: 0xffd890, i: 20, dist: 26 },
      { t: 'deskclock', id: 'dc_r', x: -19.2, z: 8.6, label: 'The Receipts desk clock' }, { t: 'deskclock', id: 'dc_c', x: -19.2, z: 0.6, label: 'The Countersignatures desk clock' }, { t: 'deskclock', id: 'dc_s', x: -19.2, z: -7.4, label: 'The Stamps desk clock' },
    ],
    sectors: [{ id: 'court_door', x: 0, z: -20.6, w: 8, d: 1.4, h: 9 }],
  },
};

export const PLACES9 = {
  still_city: {
    npcs: [
      { id: 'clerk_r', model: 'first_clerk', x: -20, z: 8.9, rot: -Math.PI / 2, dlg: 'st_clerk_r', label: 'First Clerk (Receipts)', sit: true },
      { id: 'clerk_c', model: 'first_clerk', x: -20, z: 0.9, rot: -Math.PI / 2, dlg: 'st_clerk_c', label: 'First Clerk (Countersignatures)', sit: true },
      { id: 'clerk_s', model: 'first_clerk', x: -20, z: -7.1, rot: -Math.PI / 2, dlg: 'st_clerk_s', label: 'First Clerk (Stamps)', sit: true },
      { id: 'mizar_s', model: 'mizar', x: 22, z: -4, rot: -Math.PI / 2, dlg: 'st_mizar', label: 'Archivist Mizar' },
      { id: 'clerk_a', model: 'first_clerk', x: -12, z: 4.9, rot: Math.PI, dlg: 'st_clerk_ambient', label: 'First Clerk', sit: true },
      { id: 'clerk_b', model: 'first_clerk', x: 6, z: -1.1, rot: Math.PI, dlg: 'st_clerk_ambient2', label: 'First Clerk', sit: true },
      { id: 'albireo', model: 'guest', x: 5, z: 19, rot: Math.PI, dlg: 'st_albireo', label: 'Man in a hospital gown', tint: 0xc8d8d0 },
      { id: 'achernar_npc', model: 'achernar', x: 0, z: -42.5, rot: 0, dlg: 'st_achernar_pre', label: 'First Clerk Achernar', if: '!flag:st_achernar_done' },
    ],
    items: [
      { id: 'long_exposure', x: -16, z: 23, r: 2.4, label: 'The Long Exposure', action: 'longExposure' },
      { id: 'bench', x: -6, z: 21, r: 1.8, label: 'Write in the Ledger', action: 'bench' },
      { id: 'tea_s', x: 12, z: 10, r: 1.8, label: 'A cup of tea, still hot after nine billion years', give: 'tea', n: 2, flag: 'tea_s' },
      { id: 'memo_s', x: -6, z: -2, r: 1.8, label: 'A memo, mid-air', text: '"To all First Clerks: the afternoon will be extended until the work is finished. The work will be finished when the afternoon is over. Please do not query this." Signed with a star nobody has seen for eight billion years.' },
      { id: 'st_avenue', x: -26.6, z: 6, r: 1.8, label: 'The rest of the desks', text: 'They go back eleven miles. ~The far end has not been told about the near end.' },
      { id: 'st_pigeon', x: 6, z: 11.9, r: 1.5, label: 'A pigeon, mid-air', text: 'It has already let go. ~Whoever sits here is still at lunch, and has it to look forward to.' },
      { id: 'st_page', x: 0, z: -17.4, r: 2.2, label: 'The page on the door', if: '!flag:st_pass', text: 'The Index, opened at the first entry. Everything has been struck out except "the", "regret", "biscuits" and "of course".' },
      { id: 'st_card', x: 12, z: 5.6, r: 1.6, label: 'A leaving card', scene: 'st_card' },
      { id: 'st_phone', x: -12, z: 11.6, r: 1.6, label: 'A message', scene: 'st_phone' },
      { id: 'st_fire', x: 26.4, z: 12, r: 1.8, label: 'Fire notice', scene: 'st_fire' },
      { id: 'st_month', x: -26.4, z: 14, r: 1.8, label: 'Trophy cabinet', text: 'CLERK OF THE MONTH. One photograph. ~It is still the first month.' },
      { id: 'st_suggest', x: 12, z: 21, r: 1.6, label: 'Suggestions box', text: 'SUGGESTIONS. There is one slip in it, nine billion years old. "Could we have a clock that works?" ~Underneath, in red: "In due course."' },
      { id: 'shard_s', x: 24, z: 24, r: 1.8, label: 'A drawer marked LOST TIME', if: '!flag:shard_s', give: 'star_shard', n: 1, flag: 'shard_s', also: [['salts', 1]] },
      { id: 'compile_door', x: 0, z: -46, r: 2.4, label: 'The Index lift, down to the Compiling Hall', if: 'flag:st_achernar_done', action: 'toCompiling' },
    ],
    exits: [],
    triggers: [
      { id: 'st_arrive_t', x: 0, z: 24, r: 40, once: true, if: '!flag:st_arrived', scene: 'st_arrive', fx: [['flag', 'st_arrived']] },
      { id: 'st_square_t', x: 0, z: 8, r: 6, once: true, if: '!flag:e_st_square', encounter: 'st_square', fx: [['flag', 'e_st_square']] },
      { id: 'st_index_t', x: 18, z: -6, r: 5, once: true, if: '!flag:e_st_index', encounter: 'st_index', fx: [['flag', 'e_st_index']] },
      { id: 'st_court_t', x: 0, z: -30, r: 6, once: true, if: 'flag:st_pass & !flag:st_achernar_done', scene: 'st_achernar_pre' },
    ],
  },
};

export const ENEMIES9 = {
  stilled: {
    name: 'Stilled Bailiff', model: 'stilled', hp: 260, atk: 24, def: 11, speed: 2.2, radius: 0.55, xp: 66, scrip: 12,
    weak: ['ember', 'kinetic'], resist: ['frost'],
    actions: [
      { id: 'gavel', name: 'Slow Gavel', kind: 'circle', at: 'target', windup: 2.3, radius: 2.4, dmg: 1.4, stagger: 30, weight: 3 },
      { id: 'sweep', name: 'Overdue Sweep', kind: 'cone', windup: 1.5, range: 2.8, angle: 1.8, dmg: 1.0, weight: 2, melee: true, stagger: 14 },
      { id: 'still', name: 'Stand Still', kind: 'circle', at: 'self', windup: 1.8, radius: 3.2, dmg: 0.6, weight: 1, status: 'chill' },
    ],
  },
  errata: {
    name: 'Errata Moth', model: 'moth', hp: 70, atk: 16, def: 2, speed: 4.2, radius: 0.4, xp: 22, scrip: 2, flying: true, keep: 4, tint: 0xffd890,
    weak: ['ember'], resist: ['kinetic'],
    actions: [
      { id: 'nibble', name: 'Strike-Out', kind: 'cone', windup: 0.9, range: 2.0, angle: 1.4, dmg: 0.9, weight: 3, melee: true },
      { id: 'blot', name: 'Blot', kind: 'shot', windup: 1.2, range: 9, dmg: 0.7, speed: 9, weight: 1, status: 'forgotten', parryReflect: true },
    ],
  },
  achernar: {
    name: 'First Clerk Achernar', model: 'achernar', hp: 3200, atk: 27, def: 13, speed: 2.3, radius: 0.9, xp: 800, scrip: 250, boss: true, tune: { hp: 0.6, dmg: 1.35 },
    weak: ['shock', 'ember'], resist: ['frost'],
    rule: { name: 'One Afternoon', desc: 'In his court the afternoon has not moved for nine billion years: he takes 65% less damage. Fast-forward one of the four hourglasses and its sand runs for twelve seconds. While it runs, time moves, he takes full damage and he staggers. The afternoon gives back a Chronometer charge every eighteen seconds.', dr: 0.65, hourglass: true },
    actions: [
      { id: 'stamp', name: 'Approved', kind: 'circle', at: 'target', windup: 1.7, radius: 2.6, dmg: 1.3, stagger: 25, weight: 3 },
      { id: 'ruler', name: 'Ruled Line', kind: 'line', windup: 1.4, range: 13, width: 1.3, dmg: 1.1, weight: 3, stagger: 16 },
      { id: 'tea', name: 'Cold Tea', kind: 'shot', windup: 1.2, range: 14, dmg: 0.8, speed: 10, homing: 1.0, count: 2, weight: 2, parryReflect: true, status: 'chill' },
      { id: 'close', name: 'Close of Business', kind: 'circle', at: 'self', windup: 3.0, radius: 7.5, dmg: 1.7, stagger: 50, weight: 1, phase: 2, special: true },
    ],
  },
};

export const ENCOUNTERS9 = {
  st_square: { enemies: [['stilled', -3, 4], ['stilled', 3, 4], ['errata', -5, 8], ['errata', 5, 8]], banner: 'The Hall of Desks', scale: { hp: 1.15, dmg: 1.4 } },
  st_index: { enemies: [['stilled', -3, 3], ['stilled', 3, 3], ['stilled', 0, 7]], banner: 'The Index door', scale: { hp: 1.1, dmg: 1.35 } },
  st_reset: { enemies: [['errata', -3, 3], ['errata', 3, 3], ['errata', 0, 6], ['stilled', 0, 9]], banner: 'The afternoon starts again', scale: { hp: 1.15, dmg: 1.4 } },
  achernar: { enemies: [['achernar', 0, 0]], banner: 'First Clerk Achernar', boss: true, music: 'boss', center: { x: 0, z: -34 }, fixed: [[0, -40]], after: 'st_achernar_after' },
};

export const EVIDENCE9 = {
  ev_index: { name: 'The Index of Corrections', text: 'Every change ever made to the timeline, in order, with the name of the clerk who requested it. Entry 1,204: "Saltmarch, Brine Borough. Correction requested by P., Commissioner, Fixed Points. Dated one year before the event, entered one day after it."' },
  ev_minutes: { name: 'Minutes of the Peerage', text: 'Minutes of the Peerage of the Fixed Stars, the night after Saltmarch. Present: all seven. Item one: "the regrettable incident". Item two: "a suitable Act". Item three: biscuits. Motion carried, seven to none.' },
};

export const DLG9 = {
  st_arrive: [
    { s: 'n', t: 'The Long Exposure slows, and slows, and keeps slowing, until the wheels turn once a minute and the steam hangs off the funnel like washing. Above you, filling half the sky, a ring of fire goes round a hole so black it hurts to look at.' },
    { s: 'n', t: 'Beneath it is a city of desks. Thousands of clerks sit at them, pens raised, stamps lifted, tea halfway to their mouths. None of them has moved since before your sun was lit.' },
    { s: 'n', t: '~The nearest one is looking at you. You\'re nearly sure he wasn\'t.' },
    { if: 'flag:saltmarch_restored', s: 'antares', t: 'Saltmarch is running forwards now. I can feel it, like a tide. It came in with us.' },
    { if: 'flag:saltmarch_sealed', s: 'antares', t: 'We left Saltmarch sleeping. I keep thinking it will want to know where we went.' },
    { s: 'eta', if: 'party:eta', t: 'Cygnus X-1. Time is so slow here that one afternoon has lasted longer than the universe has had galaxies. I have wanted to see this my entire life. I hate it.' },
    { s: 'algol', t: 'The Index of Corrections is kept here. Every edit to the timeline, who asked for it, and when. If Polaris back-dated Saltmarch, the original entry is in there.' },
    { if: 'party:capella', s: 'capella', t: 'And the people at the desks?' },
    { s: 'algol', t: 'The First Clerks. The original civil service. They\'ve been on the same afternoon shift for nine billion years. ~I\'d unionise, personally.' },
    { if: 'party:capella', s: 'capella', t: 'Finally, a clerk with sense.' },
    { fx: [['quest', 'main9', 0], ['obj', 'Get a pass to the Afternoon Court. The sign by the west desks says: receipt, countersignature, stamp.']] },
  ],
  st_clerk_r: [
    { if: '!flag:st_r', s: 'n', t: 'The Clerk of Receipts holds a pen a hair above a blank receipt. A small brass clock on the desk reads 3:47, as it has done for nine billion years.' },
    { if: '!flag:st_r', s: 'algol', t: 'If we age his desk clock, his afternoon moves on a minute. He\'ll finish whatever he started. Receipt first, that\'s the order of business.' },
    { if: 'flag:st_r', s: 'first_clerk', t: 'Receipt... issued. Next.' },
  ],
  st_clerk_c: [
    { if: '!flag:st_c', s: 'n', t: 'The Clerk of Countersignatures waits with his pen raised, for a receipt that has not reached him in nine billion years.' },
    { if: 'flag:st_c', s: 'first_clerk', t: 'Countersigned. Do not fold.' },
  ],
  st_clerk_s: [
    { if: '!flag:st_s', s: 'n', t: 'The Clerk of Stamps has her stamp lifted, inked, and patient.' },
    { if: 'flag:st_s', s: 'first_clerk', t: 'Stamped. The Court will see you. The Court is always about to see someone.' },
  ],
  st_clerk_ambient: [
    { if: 'flag:st_achernar_done', s: 'n', t: 'The clerk finishes his sip. He puts the cup down. His eyes are shining.' },
    { if: 'flag:st_achernar_done', s: 'first_clerk', t: '~Cold.', end: true },
    { s: 'n', t: 'This clerk\'s tea is halfway to his mouth. You can see the steam, frozen, a little curl of it, older than the Milky Way.' },
    { s: 'sirius', t: 'Somebody should tell him it\'s gone cold.' },
    { s: 'algol', t: 'It hasn\'t. That\'s the horror of it.' },
  ],
  st_clerk_ambient2: [
    { if: 'flag:st_achernar_done', s: 'n', t: 'She reads the fifth word. ~It\'s "overleaf".', end: true },
    { s: 'n', t: 'A clerk with a magnifying glass is bent over a single line of a ledger. In nine billion years she has read four words. Her lips are shaped for the fifth.' },
    { if: 'party:mirfak', s: 'mirfak', t: 'I know exactly how she feels. I once spent a whole quarter on a comma.' },
  ],
  st_albireo: [
    { if: 'flag:st_achernar_done', s: 'albireo', t: 'They called me. They actually called me. ~I haven\'t filled it in.', end: true },
    { if: 'flag:met_albireo', s: 'albireo', t: 'Still number two. ~I can feel it moving, though.', end: true },
    { s: 'n', t: 'A man in a hospital gown is standing at the front of a very long queue. The rest of the queue is a rope. He is holding ticket number two.' },
    { s: 'albireo', t: 'Albireo. I\'ve come about a saw. It\'s got my name on it.' },
    { s: 'sirius', t: 'We\'ve seen it. Two men had it, up at Deneb.' },
    { s: 'albireo', t: 'Oh, good. Are they getting on all right with it?' },
    { s: 'sirius', t: '~They\'ve stopped.' },
    { s: 'albireo', t: 'Shame. I only lent it them for the one leg.' },
    { s: 'n', t: 'Everybody looks down. ~Then everybody looks at something else.' },
    { s: 'albireo', t: 'My relatives will be wondering where I am. ~I expect somebody\'s told them.', fx: [['flag', 'met_albireo'], ['residue', 'albireo', 'Mr Albireo is in the queue at the Still City. He is next.']] },
  ],
  st_card: [
    { if: 'flag:st_achernar_done', s: 'n', t: 'The desk is clear. There\'s a dent in the cushion, and the card has gone with him.', end: true },
    { s: 'n', t: 'A leaving card, signed by the whole floor. SORRY TO SEE YOU GO.' },
    { s: 'n', t: 'He has one arm in his coat. ~He\'s had one arm in his coat for nine billion years.' },
  ],
  st_phone: [
    { if: 'flag:st_achernar_done', s: 'n', t: 'The desk is empty. The chair is still spinning.', end: true },
    { s: 'n', t: 'A message pad, left where a clerk will see it the moment he looks up. WHILE YOU WERE OUT: YOUR WIFE RANG. IT\'S A GIRL.' },
    { s: 'n', t: 'He has started to look up. ~He\'s nearly there.' },
  ],
  st_fire: [
    { if: 'flag:st_achernar_done', s: 'n', t: 'The fire has gone out by itself. Somebody has filled in the form.', end: true },
    { s: 'n', t: 'FIRE DRILL. IN THE EVENT OF FIRE, WALK, DO NOT RUN. A clerk is halfway to the door.' },
    { s: 'n', t: 'There is also a fire. ~It\'s walking.' },
  ],
  st_mizar: [
    { if: '!flag:met_mizar_still', s: 'mizar_s', t: 'Oh. Oh, it\'s you. You came through the Undercroft once, a long time ago for you, and about four minutes ago for me. I\'m the archivist here now. Somebody has to be the one who moves.' },
    { if: '!flag:met_mizar_still', s: 'sirius', t: 'Mizar. The junior archivist from the Cold Winter.' },
    { if: '!flag:met_mizar_still', s: 'mizar_s', t: 'Senior archivist. I was promoted. Everyone else here is too slow to apply.' },
    { if: '!flag:met_mizar_still', s: 'mizar_s', t: 'You want the Index. Everybody wants the Index. Nobody wants what comes with it. If you publish every correction ever made, everything comes back, including the things that were corrected for a reason. The boilers in the Margins run on forgotten time. Restore all of it and the dead freeze.' },
    { if: '!flag:met_mizar_still', s: 'algol', t: 'So the choice is justice or heating.' },
    { if: '!flag:met_mizar_still', s: 'mizar_s', t: 'The choice is always justice or heating. I could help you restore some of it. The bits that won\'t bring the roof in. You\'d have to keep a list of what we left out. Someone would have to read it, every year.' },
    { if: '!flag:met_mizar_still & !flag:st_pass', fx: [['obj', 'Mizar gave you the Index of Corrections. Get a pass to the Afternoon Court: receipt, countersignature, stamp.']] },
    { if: '!flag:met_mizar_still', fx: [['flag', 'met_mizar_still'], ['evidence', 'ev_index']], end: true },
    { if: 'flag:met_mizar_still & !flag:st_achernar_done', s: 'mizar_s', t: 'Achernar runs the Court. He\'s been finishing one afternoon since before there were stars to file. Make time move round him and he\'s just an old man with a stamp.' },
    { if: 'flag:st_achernar_done', s: 'mizar_s', t: 'The lift goes down to the Compiling Hall. The Peerage is sitting. They\'ve been sitting since you landed; it took them that long to find their seats.' },
  ],
  st_pass: [
    { s: 'n', t: 'Three clerks move, one after another, for the first time in nine billion years: a receipt, a countersignature, a stamp, passed down the line like a bucket at a fire. A pass slides off the last desk and lands at Sirius\'s feet.' },
    { s: 'n', t: 'Across the hall, the doors of the Afternoon Court open with the sound of a very old building clearing its throat.' },
    { fx: [['flag', 'st_pass'], ['flag', 'sector_still_city_court_door'], ['call', 'revealCourt'], ['quest', 'main9', 1], ['obj', 'The Afternoon Court is open, beyond the arch to the north.']] },
  ],
  st_wrong: [
    { s: 'n', t: 'A clerk lurches a minute forwards, finds nothing in front of him to sign, and does what clerks do when the paperwork is out of order: starts the afternoon again. Every pen in the hall lifts back to where it was. Something in the rafters rustles.' },
    { s: 'algol', t: 'Order of business. Receipt, countersignature, stamp. We\'ve upset the moths.' },
    { fx: [['call', 'stillReset'], ['combat', 'st_reset']] },
  ],
  st_achernar_pre: [
    { s: 'n', t: 'At the far end of the Court sits a clerk twice the height of a man, in a coat the colour of old tea, with a stamp in one hand and a ruler in the other. On the desk in front of him is a single form, half filled in. It has been half filled in for nine billion years.' },
    { s: 'achernar', t: 'You have a pass. How irregular. Nobody has had a pass since the Index opened. I issued the first one to myself.' },
    { s: 'sirius', t: 'We need entry 1,204. Saltmarch.' },
    { s: 'achernar', t: 'Every entry is needed by somebody. That is why there are so many. The Commissioner was very particular about 1,204. He asked me to keep it at the bottom of the afternoon.' },
    { s: 'algol', t: 'You knew it was back-dated.' },
    { s: 'achernar', t: 'Young man, everything here is back-dated. It is always 3:47. I could not put a date in the future if I tried. That is rather the point of a still city.' },
    { s: 'achernar', t: 'The telephone rang while I was entering that one. It was a boy. He wanted to know if his brother had left work yet. ~I put him on hold.' },
    { s: 'n', t: 'On the wall behind him there is an old telephone, with one small red light. It\'s still blinking.' },
    { if: 'party:antares', s: 'antares', t: 'Sir. I\'m going to have to ask you to let time move.' },
    { s: 'achernar', t: 'And I shall have to decline, in writing.' },
    { fx: [['flag', 'st_achernar_on'], ['combat', 'achernar']] },
  ],
  st_achernar_after: [
    { s: 'n', t: 'Achernar sits down, slowly, the way the very old sit down, and looks at the hourglasses. Sand is running in all four. For the first time in nine billion years, it is 3:48.' },
    { s: 'achernar', t: 'Oh. Oh, that\'s rather nice. I had forgotten what a minute feels like. It goes, doesn\'t it? ~It just goes.' },
    { s: 'n', t: 'He opens the bottom drawer and takes out a small packet in greaseproof paper. It is labelled FOR AFTER.' },
    { s: 'n', t: 'He looks at the clock. ~He looks at the packet.' },
    { s: 'achernar', t: 'Well. ~I suppose it is.' },
    { s: 'n', t: 'He eats the whole thing without a word, and nobody in the room would have dreamed of interrupting him.' },
    { s: 'achernar', t: 'Take your entry. Take the minutes too, the Peerage\'s own, from the night after the borough. They filed them here because nobody comes here. They will be sitting now, in the Compiling Hall below. The financial year ends at midnight and the timeline compiles. Whatever is on the record then is true forever.' },
    { s: 'sirius', t: 'Then we\'d better get it on the record.' },
    { s: 'n', t: 'He gets as far as the door. Then he comes back, and goes round behind the desk, and picks up the telephone with the red light.' },
    { s: 'n', t: 'Somebody at the other end is passing the time by trying to whistle. It is terrible.' },
    { s: 'sirius', t: 'It\'s me. I\'ve left work. I\'m coming home.' },
    { s: 'n', t: 'He listens for a while. Then he puts it down, very gently, and the light goes out.' },
    { s: 'achernar', t: 'Leave the door open on your way out. I should like to hear the clock.' },
    { fx: [['flag', 'st_achernar_done'], ['evidence', 'ev_minutes'], ['quest', 'main9', 2], ['obj', 'Take the Index lift at the back of the Court, down to the Compiling Hall.']] },
  ],
};
