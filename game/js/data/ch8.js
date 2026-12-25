// Chapter 8: The Pleiades Resort. The Peerage's retreat and the test site for clean alibis: a
// beautiful resort where the families of Saltmarch were relocated and made happy by forgetting.
// Boss: Maia, eldest of the Seven. End of Act II.

export const AREAS8 = {
  pleiades_resort: {
    name: 'The Pleiades Resort', chapter: 8, district: 'The Pleiades Resort', music: 'resort', fog: { color: 0xc8b0c0, density: 0.007 }, ambient: 0.62, key: 0.55, keyColor: 0xfff0f0,
    sky: { top: 0x9ac8f0, bottom: 0xf8e0e8 }, stars: false, hole: null, weather: 'petals',
    spawns: { start: { x: -24, z: 16, rot: Math.PI * 0.75 }, bench: { x: -18, z: 12, rot: Math.PI }, spa: { x: 14, z: -6, rot: Math.PI } },
    onLoad({ S }) { for (const who of ['mirfak', 'capella']) if (S.flag('left_' + who) && S.grudgeScore(who, 'sirius') >= 0 && !S.flag('can_return_' + who)) S.setFlag('can_return_' + who, true, 'grudge'); },
    props: [
      { t: 'floor', x: 0, z: 0, w: 66, d: 50, mat: 'tile', tile: 10 },
      { t: 'rails', x1: -40, z1: 21, x2: -8, z2: 21, y: 0 },
      { t: 'train', x: -30, z: 21, cars: 1, color: 0x2a3a4a, engine: true },
      { t: 'bench', x: -18, z: 13, rot: Math.PI, save: true },
      { t: 'pool', x: -6, z: 2, w: 12, d: 7 }, { t: 'pool', x: 10, z: 10, w: 8, d: 5 },
      { t: 'lounger', x: -14, z: 6, rot: 0.3 }, { t: 'lounger', x: -12, z: -3, rot: -0.2, shade: 0xa8d8f0 }, { t: 'lounger', x: 2, z: -4, rot: 0.1 }, { t: 'lounger', x: 4, z: 7, rot: 2.8, shade: 0xf8e0a0 }, { t: 'lounger', x: 18, z: 12, rot: 3.1 },
      { t: 'terrace', x: -26, z: -16, n: 6, lit: true },
      // the Spa Pavilion
      { t: 'floor', x: 16, z: -12, w: 22, d: 14, mat: 'marble', tile: 4, th: 0.3 },
      { t: 'column', x: 6, z: -6 }, { t: 'column', x: 26, z: -6 }, { t: 'column', x: 6, z: -18 }, { t: 'column', x: 26, z: -18 },
      { t: 'wall', x: 16, z: -19.4, w: 22, d: 0.5, hgt: 7, mat: 'marble' },
      { t: 'sign', text: 'THE PLEIADES · SPA PAVILION · LEAVE YOUR TROUBLES AT THE DESK', x: 16, z: -19, y: 5.8, s: 0.7 },
      { t: 'sign', text: 'WELCOME TO THE PLEIADES · YOU HAVE ALWAYS BEEN HAPPY HERE', x: -18, z: 19.6, y: 3.8, s: 0.7 },
      { t: 'lamp', x: -4, z: 12, h: 4, i: 6 }, { t: 'lamp', x: 12, z: 2, h: 4, i: 6 },
    ],
  },
};

export const PLACES8 = {
  pleiades_resort: {
    npcs: [
      { id: 'electra', model: 'guest', x: -16, z: 16, rot: Math.PI * 0.75, dlg: 'pl_electra', label: 'Concierge Electra', tint: 0xf8d8e8 },
      { id: 'guest1', model: 'guest', x: -12, z: 4, rot: 0.6, dlg: 'pl_guest1', label: 'Guest', sit: true },
      { id: 'guest2', model: 'lighterman', x: 2, z: -2, rot: -0.4, dlg: 'pl_guest2', label: 'Guest', tint: 0xf0e8e0 },
      { id: 'guest3', model: 'gacrux', x: 6, z: 8, rot: 2.6, dlg: 'pl_guest3', label: 'Guest' },
      { id: 'mirfak_ret', model: 'mirfak', x: 10, z: 4, rot: Math.PI, dlg: 'pl_return_mirfak', label: 'Mirfak', if: 'flag:left_mirfak & !flag:back_mirfak & flag:can_return_mirfak' },
      { id: 'capella_ret', model: 'capella', x: 10, z: 4, rot: Math.PI, dlg: 'pl_return_capella', label: 'Capella', if: 'flag:left_capella & !flag:back_capella & flag:can_return_capella' },
    ],
    items: [
      { id: 'long_exposure', x: -28, z: 19, r: 2.4, label: 'The Long Exposure', action: 'longExposure' },
      { id: 'bench', x: -18, z: 13, r: 1.8, label: 'Write in the Ledger', action: 'bench' },
      { id: 'register', x: -14, z: 17, r: 1.8, label: 'Guest register', text: 'Guests are listed by suite, not by name. Suite 9, Brine Wing. Suite 14, Brine Wing. The whole of the Brine Wing was booked on the same day, three hundred and thirty-nine years ago, and nobody has ever checked out.' },
      { id: 'brochure', x: 0, z: 12, r: 1.8, label: 'Resort brochure', text: '"The Pleiades: where yesterday is somebody else\'s problem." Under the gloss, in very small type: "A Peerage of the Fixed Stars clean-alibi facility. Residents relocated under the Unremembering Act."' },
      { id: 'star_cache_p', x: 28, z: 20, r: 1.8, label: 'A towel cupboard with a false back', if: 'party:gomeisa & !flag:cache_p', give: 'star_shard', n: 1, flag: 'cache_p', also: [['salts', 1]] },
    ],
    exits: [],
    triggers: [
      { id: 'pl_arrive_t', x: -24, z: 16, r: 30, once: true, if: '!flag:pl_arrived', scene: 'pl_arrive', fx: [['flag', 'pl_arrived']] },
      { id: 'pl_maia_t', x: 14, z: -6, r: 5, once: true, if: 'flag:pl_arrived & !flag:pl_maia_done', scene: 'pl_maia_pre' },
    ],
  },
};

export const ENEMIES8 = {
  maia: {
    name: 'Maia, eldest of the Seven', model: 'maia', hp: 2900, atk: 26, def: 12, speed: 2.8, radius: 0.85, xp: 700, scrip: 300, boss: true, tune: { hp: 1.2, dmg: 1.75 },
    weak: ['shock', 'kinetic'], resist: ['ember'],
    rule: { name: 'A Lovely Rest', desc: 'Every so often she makes the whole party forget one ability, and heals while you cannot remember it. A memory glows somewhere in the arena: walk the leader into it to get the ability back.' },
    actions: [
      { id: 'lullaby', name: 'Lullaby', kind: 'circle', at: 'target', windup: 1.9, radius: 2.8, dmg: 1.1, weight: 3, status: 'forgotten' },
      { id: 'wave', name: 'Pastel Wave', kind: 'cone', windup: 1.4, range: 5, angle: 1.6, dmg: 1.1, weight: 3 },
      { id: 'postcard', name: 'Wish You Were Here', kind: 'shot', windup: 1.3, range: 14, dmg: 0.8, speed: 11, homing: 1.1, count: 3, weight: 2, parryReflect: true },
      { id: 'turndown', name: 'Turndown Service', kind: 'circle', at: 'self', windup: 2.8, radius: 6, dmg: 1.6, stagger: 40, weight: 1, phase: 2, special: true },
    ],
  },
};

export const ENCOUNTERS8 = {
  maia: { enemies: [['maia', 0, 0]], banner: 'Maia, eldest of the Seven', boss: true, music: 'boss', center: { x: 14, z: -10 }, fixed: [[16, -14]], after: 'pl_maia_after' },
};

export const DLG8 = {
  pl_arrive: [
    { s: 'n', t: 'The Pleiades Resort is everything the rest of the universe isn\'t: warm, pastel, gently lit, smelling of sun cream and somebody else\'s money. Petals drift down from nowhere. Every guest is smiling.' },
    { s: 'n', t: 'None of the guests can tell you what they did yesterday. They are very happy about it.' },
    { s: 'algol', t: 'Clean-alibi facility. This is where the Peerage keeps the families of people it erased. Fed, housed, and made to forget. If anyone ever audits Saltmarch, the next of kin are all here, perfectly content and unable to testify.' },
    { s: 'antares', t: 'They gave me a brochure, after. I threw it away. I think I knew.' },
    { if: 'flag:saltmarch_restored', s: 'n', t: 'Here and there, a guest stops halfway through a smile, as if somebody had called their name from a long way off.' },
    { if: 'flag:saltmarch_sealed', s: 'n', t: 'The guests drift from pool to lounger to pool. Nothing troubles them. Nothing ever will.' },
    { fx: [['quest', 'main8', 0], ['obj', 'Whoever runs the Pleiades is in the Spa Pavilion.']] },
  ],
  pl_electra: [
    { s: 'electra', t: 'Welcome to the Pleiades! You have always been happy here. Can I take your troubles? We have a desk for them. They\'re very well looked after.' },
    { s: 'sirius', t: 'Who runs this place?' },
    { s: 'electra', t: 'My eldest sister, Maia. She\'s in the Spa Pavilion. She\'s wonderful. She takes such good care of everyone. I can\'t remember a single bad thing about her, and I\'ve tried.' },
  ],
  pl_guest1: [
    { if: '!flag:saltmarch_restored', s: 'guest1', t: 'Isn\'t it lovely? I think I used to work somewhere wet. I can\'t think where. It doesn\'t matter. Nothing\'s wet here except the pools, and they\'re warm.' },
    { if: 'flag:saltmarch_restored', s: 'guest1', t: 'I keep thinking about barges. Isn\'t that silly? I\'ve never been on a barge. My husband... I haven\'t got a husband. Have I?' },
  ],
  pl_guest2: [
    { if: '!flag:saltmarch_restored', s: 'guest2', t: 'Morning! Or evening. I lose track. They say that\'s the point.' },
    { if: 'flag:saltmarch_restored', s: 'guest2', t: 'One per cent. Why do I keep saying one per cent? One per cent of what?' },
    { if: 'flag:saltmarch_restored', s: 'capella', t: 'Of everything. That\'s what.' },
  ],
  pl_guest3: [
    { s: 'guest3', t: 'Have you met Maia? She sat with me my first night. I was crying about something and she took it away. I can\'t remember what it was. It must have been awful, to make me cry like that.' },
  ],
  pl_return_mirfak: [
    { s: 'mirfak', t: 'Hello. I came on the slow train. Three changes. I kept thinking: they\'ll be at the Pleiades, and I know exactly how the Pleiades works, because I filed the requisitions for the deckchairs.' },
    { s: 'mirfak', t: 'I was frightened. I still am. But I\'d rather be frightened next to you than safe by myself. That\'s not in any target I\'ve ever been set. I set it myself.' },
    { s: 'sirius', t: 'Welcome back, Mirfak.', fx: [['party', 'mirfak'], ['flag', 'back_mirfak'], ['grudge', 'mirfak', 'sirius', 'back', 2, 'Mirfak came back to the party at the Pleiades on his own.']] },
  ],
  pl_return_capella: [
    { s: 'capella', t: 'Don\'t. Don\'t say anything nice. I\'ll throw this spanner in a pool.' },
    { s: 'capella', t: 'I\'m still angry. I\'ll be angry for a long time. But these are their families, Sirius. Lying round a pool, smiling. I can\'t stand on a picket line by myself. That\'s not how picket lines work.' },
    { s: 'sirius', t: 'We\'ve missed the brakes.' },
    { s: 'capella', t: 'Course you have.', fx: [['party', 'capella'], ['flag', 'back_capella'], ['grudge', 'capella', 'sirius', 'back', 2, 'Capella came back to the party at the Pleiades, still angry.']] },
  ],
  pl_maia_pre: [
    { s: 'n', t: 'Maia is sitting by the spa pool with her feet in the water, a tall woman in pale silk with a smile that makes you want to tell her everything. A guest lies beside her, asleep, with an expression of perfect peace.' },
    { s: 'maia', t: 'Oh, you look so tired. All of you. Come and sit down. You\'ve been carrying things for so long. Let me take some of it.' },
    { s: 'sirius', t: 'You took Saltmarch.' },
    { s: 'maia', t: 'I took the night. Only the night. Have you any idea what it\'s like to remember being murdered, every morning, for three hundred years? I do. I\'ve sat with every one of them. I took it away and gave them sun cream and a pool. Tell me which of those is cruel.' },
    { s: 'algol', t: 'You took everything else as well. Their names. Their jobs. Each other.' },
    { s: 'maia', t: 'Those were attached. Grief is terribly good at holding on to the things around it. One has to be thorough.' },
    { if: 'flag:saltmarch_restored', s: 'maia', t: 'And now you\'ve set the borough running forwards, and my guests are starting to frown. I can\'t allow frowning. It spreads.' },
    { if: 'flag:saltmarch_sealed', s: 'maia', t: 'You left Saltmarch sleeping. That was kind. You understand me better than you think. Let me make you happy too.' },
    { s: 'antares', t: 'Madam. I am terribly sorry about this.' },
    { fx: [['flag', 'pl_maia_on'], ['combat', 'maia']] },
  ],
  pl_maia_after: [
    { s: 'n', t: 'Maia sits on the pool steps with her silk ruined and her hair down, and for the first time she looks as tired as everyone she\'s ever sat with.' },
    { s: 'maia', t: 'You\'ll make them remember. All of it. You think that\'s justice. It\'s just more weight.' },
    { s: 'sirius', t: 'It\'s theirs. They get to decide whether to carry it.' },
    { s: 'maia', t: 'Polaris will come for them, you know. And for you. He doesn\'t lose, he simply waits for the record to catch up with him.' },
    { if: 'flag:saltmarch_restored', s: 'n', t: 'Around the pools, the guests are sitting up. Some are crying. Some are holding hands with people they have not recognised for three centuries. One very old man is saying a single word over and over: hello, hello, hello.' },
    { if: 'flag:saltmarch_sealed', s: 'n', t: 'Around the pools, the guests are still smiling. Without Maia the forgetting will fade, slowly. In a year, perhaps, someone will ask what they did yesterday, and the question will hurt, and it will be theirs.' },
    { s: 'algol', t: 'The Act, the handwriting, the back-dated draft, the Ledger, and now the alibi. That\'s a case. That\'s an actual case against the Peerage.' },
    { s: 'sirius', t: 'Then we take it to them.' },
    { fx: [['flag', 'pl_maia_done'], ['quest', 'main8', 1], ['call', 'act2End']] },
  ],
};

export const RADIO8 = {
  forecast: 'And the Pleiades: fine, warm, sunny, as always. Memory poor. Visibility of the past: nil. A lovely day to forget something.',
};
