// Chapter 7: Retrograde. A planet where time runs backwards, and where Saltmarch's Ledger was dumped.
// The borough is un-erasing itself, back towards the night of the massacre. The party can restore it.
// Whoever disagrees with the choice leaves for a chapter. Boss: the Lighthouse Keeper, fought in reverse.

export const AREAS7 = {
  retrograde_saltmarch: {
    name: 'Retrograde: Saltmarch, un-erasing', chapter: 7, district: 'Retrograde', music: 'retro', fog: { color: 0x1a2028, density: 0.022 }, ambient: 0.6, key: 0.4, keyColor: 0xc8d8e8,
    sky: { top: 0x2a3440, bottom: 0x0e1014 }, stars: false, hole: null, weather: 'uprain',
    spawns: { start: { x: -26, z: 14, rot: Math.PI / 2 }, bench: { x: -20, z: 10, rot: Math.PI / 2 }, pier: { x: 14, z: -6, rot: Math.PI / 2 } },
    props: [
      { t: 'floor', x: 0, z: 0, w: 70, d: 40, mat: 'cobble', tile: 10, wet: true },
      { t: 'rails', x1: -40, z1: 18, x2: -10, z2: 18, y: 0 },
      { t: 'train', x: -30, z: 18, cars: 1, color: 0x2a3a4a, engine: true },
      { t: 'bench', x: -20, z: 11, rot: Math.PI / 2, save: true },
      { t: 'terrace', x: -22, z: -10, n: 6, rebuilding: true, lit: true },
      { t: 'terrace', x: -22, z: 4, n: 5, rot: Math.PI, rebuilding: true },
      // the dock and the pier
      { t: 'floor', x: 24, z: -4, w: 26, d: 6, mat: 'planks', tile: 4, th: 0.5 },
      { t: 'floor', x: 30, z: -4, w: 14, d: 22, mat: 'planks', tile: 4, th: 0.5 },
      { t: 'lighthouse', id: 'lamp_s', x: 32, z: -10, h: 16, dir: -1, label: 'The Saltmarch lighthouse lamp' },
      { t: 'crate', x: 20, z: -7, s: 1 }, { t: 'crate', x: 21.4, z: -7.2, s: 0.8 }, { t: 'crate', x: 26, z: 5, s: 1 },
      { t: 'banner', x: -4, z: -6.8, y: 4, w: 2, text: 'SALTMARCH\nLIGHTERMEN\nOUT', bg: '#2a3a4a' },
      { t: 'banner', x: 4, z: -6.8, y: 4, w: 2, text: 'ONE PER\nCENT IS\nTOO MUCH', bg: '#7a1e18' },
      { t: 'sign', text: 'SALTMARCH · THE DOCKS · GOODBYE AND WELCOME', x: -10, z: 16.6, y: 3.6, s: 0.7 },
      { t: 'lamp', x: -8, z: 8, h: 4, i: 8 }, { t: 'lamp', x: 8, z: 8, h: 4, i: 8 }, { t: 'lamp', x: 12, z: -8, h: 4, color: 'cyan', i: 8 },
    ],
  },
};

export const PLACES7 = {
  retrograde_saltmarch: {
    npcs: [
      { id: 'lt1', model: 'lighterman', x: -10, z: 6, rot: -Math.PI / 2, dlg: 'r_lt1', label: 'Lighterman' },
      { id: 'lt2', model: 'lighterman', x: 2, z: 10, rot: Math.PI, dlg: 'r_lt2', label: 'Lighterman' },
      { id: 'sweeper', model: 'gacrux', x: -16, z: -6.4, rot: 0, dlg: 'r_sweeper', label: 'Woman with a broom' },
      { id: 'striker_s', model: 'striker', x: 0, z: -5, rot: 0, dlg: 'r_striker', label: 'Picket' },
      { id: 'keeper_npc', model: 'keeper', x: 28, z: -6, rot: -Math.PI / 2, dlg: 'r_keeper_talk', label: 'The Lighthouse Keeper', if: '!flag:r_keeper_done' },
    ],
    items: [
      { id: 'long_exposure', x: -28, z: 16, r: 2.4, label: 'The Long Exposure', action: 'longExposure' },
      { id: 'bench', x: -20, z: 11, r: 1.8, label: 'Write in the Ledger', action: 'bench' },
      { id: 'ledger_s', x: 30, z: -14, r: 2, label: 'Saltmarch\'s Ledger', if: 'flag:r_keeper_done & !flag:r_chosen', scene: 'r_choice' },
      { id: 'noticeboard', x: -4, z: 6, r: 1.8, label: 'Strike noticeboard', text: 'STRIKE NOTICE. The lightermen of Saltmarch will not move a single barge until the skim is returned to ninety-nine per cent. "We are not asking for more. We are asking for all of it." The date is three hundred and thirty-nine years ago, and tomorrow.' },
      { id: 'window', x: -14, z: -7.6, r: 1.8, label: 'A lit window', text: 'Inside, a family are un-eating their supper. The plates fill slowly from the edges. A boy at the table laughs backwards, which sounds exactly like crying until you listen properly.' },
      { id: 'star_cache_r', x: -30, z: -2, r: 1.8, label: 'A coal hole', if: 'party:gomeisa & !flag:cache_r', give: 'star_shard', n: 1, flag: 'cache_r', also: [['tea', 2]] },
    ],
    exits: [],
    triggers: [
      { id: 'r_arrive_t', x: -26, z: 14, r: 30, once: true, if: '!flag:r_arrived', scene: 'r_arrive', fx: [['flag', 'r_arrived']] },
      { id: 'r_pier_t', x: 20, z: -4, r: 5, once: true, if: 'flag:r_arrived & !flag:r_keeper_done', scene: 'r_keeper_pre' },
    ],
  },
};

export const ENEMIES7 = {
  keeper: {
    name: 'The Lighthouse Keeper', model: 'keeper', hp: 3000, atk: 26, def: 12, speed: 2.5, radius: 0.9, xp: 600, scrip: 0, boss: true, reverse: true, startHp: 0.55, tune: { hp: 1.3, dmg: 0.88 },
    weak: ['ember', 'kinetic'], resist: ['frost'],
    rule: { name: 'The Light Turns Back', desc: 'Everything he does has already happened: the hit lands first, then the wind-up plays backwards. Guard or dodge as the ring closes and the hit un-happens. While the lighthouse burns he un-dies a little every second. Age the lamp (F) near the lighthouse to put it out for fifteen seconds.' },
    actions: [
      { id: 'sweep', name: 'Sweep of the Beam', kind: 'cone', windup: 1.6, range: 4, angle: 1.8, dmg: 1.0, weight: 3 },
      { id: 'goodbye', name: 'Goodbye', kind: 'line', windup: 1.8, range: 10, width: 1.4, dmg: 1.2, stagger: 20, weight: 2 },
      { id: 'tide', name: 'Tide Going Out', kind: 'circle', at: 'self', windup: 2.4, radius: 5, dmg: 1.3, stagger: 30, weight: 1 },
      { id: 'mark', name: 'Mark the Hour', kind: 'circle', at: 'target', windup: 2.0, radius: 2.4, dmg: 1.2, weight: 2 },
    ],
  },
};

export const ENCOUNTERS7 = {
  keeper: { enemies: [['keeper', 0, 0]], banner: 'The Lighthouse Keeper', boss: true, music: 'boss', center: { x: 26, z: -6 }, fixed: [[30, -6]], after: 'r_keeper_after' },
};

export const ITEMS7 = {};
export const EVIDENCE7 = {
  ev_ledger_s: { name: 'Saltmarch\'s Ledger', text: 'Two thousand and six names, in Antares\'s handwriting. A tick by each one. The ticks are the Erasers\' tally. One name has no tick: the Eraser who wrote the list did not fire.' },
};

export const DLG7 = {
  r_arrive: [
    { s: 'n', t: 'The rain on Retrograde falls up. It lifts off the cobbles in fine grey threads and vanishes into a sky the colour of an old bruise.' },
    { s: 'n', t: 'Along the dock, terraced houses are building themselves out of nothing, brick by brick, from the top down. Somebody is sweeping dust onto a doorstep. A man walks past, lifts his cap, and says goodbye.' },
    { s: 'antares', t: 'Saltmarch.' },
    { s: 'n', t: 'Antares has stopped at the edge of the platform. Embers are coming off him like a struck fire.' },
    { s: 'antares', t: 'Every night it gets a little closer to the night itself. I carried the Ledger here and dropped it in the dark and I have tried very hard not to think about it since. Somebody has been winding it backwards.' },
    { s: 'eta', if: 'party:eta', t: 'Look at the lighthouse beam. It\'s sweeping widdershins. That\'s not wrong for Retrograde. That\'s deliberate. Someone\'s turning it by hand.' },
    { s: 'sirius', t: 'The Ledger\'s at the lighthouse.' },
    { s: 'antares', t: 'Yes. I put it there. Under the light, so I wouldn\'t lose it. I am very good at not losing things. It\'s remembering them I can\'t manage.' },
    { fx: [['quest', 'main7', 0], ['obj', 'Get to the Ledger at the foot of the lighthouse, out on the pier.']] },
  ],
  r_lt1: [
    { s: 'lt1', t: 'Goodbye, goodbye. You\'ll be off, then. No, you\'ve only just come. Hard to keep track round here. Everything\'s on its way out the way it came in.' },
    { s: 'lt1', t: 'Strike starts tomorrow. Started yesterday. One of those. We\'re all very determined about it in both directions.' },
  ],
  r_lt2: [
    { s: 'lt2', t: 'Thanks for asking. I\'m fine. No, I\'m not, I just haven\'t got to the bit where I\'m not yet. How are you? I\'ll ask you that in a minute.' },
  ],
  r_sweeper: [
    { s: 'sweeper', t: 'I sweep it on, love, not off. Every night the step gets a bit cleaner going the other way. I\'ll have it lovely by the time we get back to before.' },
    { s: 'sweeper', t: 'Back to before what? I don\'t know. Something on the docks. The men all went quiet about it. Mind the step.' },
  ],
  r_striker: [
    { s: 'striker_s', t: 'We\'re not asking for more. We\'re asking for all of it. One per cent of every lighter\'s wage, skimmed off to the Peerage for the privilege of being fixed in place. My granddad paid it. I\'m not.' },
    { s: 'capella', t: 'My dad said that. Word for word.' },
    { s: 'striker_s', t: 'Then your dad had sense. Where\'s he now?' },
    { s: 'capella', t: 'Kiln, mostly. In the boilers.' },
  ],
  r_keeper_talk: [
    { s: 'keeper_npc', t: 'Go back to your train. It\'s a lovely train. I watched it come in. I watch everything come in.' },
  ],
  r_keeper_pre: [
    { s: 'n', t: 'At the end of the pier, a huge man in an oilskin hood has both hands on a crank that runs up into the lighthouse. Every few turns, the beam overhead stutters backwards another notch.' },
    { s: 'keeper', t: 'Alphard. Keeper of the Saltmarch light. Three hundred and thirty-nine years. You\'re standing on my pier.' },
    { s: 'sirius', t: 'You\'re winding it back.' },
    { s: 'keeper', t: 'Every night, one more night. The borough comes back on its own, you see. It won\'t stay erased. It\'s stubborn, like the people in it. So I turn the light back, a night at a time, and one day it\'ll be before the strike again, before the skim, before any of it, and they\'ll be safe there for ever.' },
    { s: 'antares', t: 'Alphard. I remember you. You kept the light on the night we came. You signalled the barges to stay out.' },
    { s: 'keeper', t: 'And you came anyway. I know you, Eraser. You\'ve got his ring on.' },
    { s: 'n', t: 'Antares looks at the ring on his finger. R. to A., for the second place. He opens his mouth and nothing comes out of it.' },
    { s: 'keeper', t: 'I won\'t let you carry them forward into that night again. Not even to be remembered. Being remembered is no use to the dead. Being safe is.' },
    { fx: [['flag', 'r_keeper_on'], ['combat', 'keeper']] },
  ],
  r_keeper_after: [
    { s: 'n', t: 'Alphard sits down on the edge of the pier with his boots over the water. The water is falling up past them.' },
    { s: 'keeper', t: 'Well. You\'re stubborn too. That\'s no surprise. Everybody worth anything in this borough was.' },
    { s: 'keeper', t: 'The Ledger\'s there at the foot of the light. If you let the borough run forward, it\'ll reach the night, and go through it, and come out the other side with two thousand people who remember what was done to them. And then the Peerage will come again, because they always come again.' },
    { s: 'keeper', t: 'Or you leave it. Let it keep un-erasing, slowly, towards safe. Nobody remembers. Nobody suffers. Nobody\'s anybody at all, but nobody\'s hurt. I\'m too tired to choose any more. It\'s yours.' },
    { fx: [['flag', 'r_keeper_done'], ['quest', 'main7', 1], ['obj', 'The Ledger is at the foot of the lighthouse. Decide what happens to Saltmarch.']] },
  ],
  r_choice: [
    { s: 'n', t: 'Saltmarch\'s Ledger is a fat book in a sealskin cover, swollen with up-falling rain. Two thousand and six names, in Antares\'s handwriting, each one ticked off.' },
    { s: 'n', t: 'One name has no tick. Antares puts his finger on it, very gently, as if it might bruise.', fx: [['evidence', 'ev_ledger_s']] },
    { s: 'antares', t: 'Rasalgethi. Lighterman. Of number nine, Brine Street.' },
    { s: 'antares', t: 'I don\'t... I don\'t know who that is. I know I wrote it without a tick on purpose. I know I lay a place for somebody. I\'m so sorry. I\'m terribly sorry. I don\'t know why I\'m crying.' },
    { s: 'algol', t: 'If we let it run forward, every name in this book comes back, and so does the night. It\'s the only honest set of books I\'ve seen since Thuban\'s. It balances. It\'ll also start a war.' },
    { s: 'mirfak', if: 'party:mirfak', t: 'I\'ve seen the Erasers\' rotas. I know how many there are. If this borough comes back angry, Polaris won\'t send forty. He\'ll send all of them. Please. Please think about that.' },
    { s: 'capella', if: 'party:capella', t: 'They went on strike. They went on strike for one per cent and they got wiped off the map for it, and he wants us to leave them un-happening for ever so nobody\'s upset? My dad sang their songs. Somebody has to remember them properly.' },
    { s: 'antares', t: 'I will abide by what Sirius decides. I owe it that much. I owe it a great deal more than that.' },
    { s: 'n', t: 'Gomeisa, if he is here, has gone very still, his nose pointed at the terraces, his tail not moving at all.' },
    { choices: [
      { t: 'Let Saltmarch run forward. Bring them all back.', go: '@restore' },
      { t: 'Leave it. Let them be safe and forgotten.', go: '@seal' },
    ] },
    { label: 'restore', s: 'n', t: 'Sirius opens the Ledger flat at the first page. Algol takes the lighthouse crank and turns it, slowly, the right way round.' },
    { s: 'n', t: 'The rain stops falling up. It hangs in the air for one long breath, and then it falls, properly, the way rain should, onto every rebuilt roof in Saltmarch at once.' },
    { s: 'n', t: 'Somewhere along the dock, for the first time in three hundred and thirty-nine years, somebody says hello.' },
    { s: 'n', t: 'And somewhere, much nearer, a voice calls a single letter, A, across the water, and Antares turns round so fast he nearly falls, and there is nobody there. Not yet.' },
    { s: 'mirfak', if: 'party:mirfak|reserve:mirfak', t: 'I can\'t. I\'m sorry. I can\'t be here when they come for it. I know exactly how they come. I\'ll... I\'ll be on the next train out, and if you want me back, I\'ll be wherever trains stop.' },
    { s: 'n', if: 'party:mirfak|reserve:mirfak', t: 'He goes. Nobody stops him. Capella watches him all the way to the platform.' },
    { fx: [['flag', 'saltmarch_restored'], ['flag', 'r_chosen'], ['call', 'fracture', 'mirfak'], ['residue', 'saltmarch', 'Saltmarch is coming back, a night at a time, forwards. Two thousand and six people. The Peerage has noticed.'], ['quest', 'main7', 2], ['obj', 'Take the Long Exposure to the Pleiades Resort. The relocated families of Saltmarch are there.']], end: true },
    { label: 'seal', s: 'n', t: 'Sirius closes the Ledger. Alphard nods once and goes back to his crank, and the beam goes on turning the wrong way round, a night at a time, towards safe.' },
    { s: 'capella', if: 'party:capella|reserve:capella', t: 'No. No, I won\'t. I won\'t stand here and help put them back in the cupboard. My dad didn\'t, and he lost his whole life for it, and I am not going to be the one who didn\'t sing.' },
    { s: 'n', if: 'party:capella|reserve:capella', t: 'She walks off down the pier and onto the platform and doesn\'t look back. She takes her spanner. She takes the good brakes.' },
    { s: 'mirfak', if: 'party:mirfak', t: 'Thank you. I know that wasn\'t for me. Thank you anyway.' },
    { fx: [['flag', 'saltmarch_sealed'], ['flag', 'r_chosen'], ['call', 'fracture', 'capella'], ['residue', 'saltmarch', 'Saltmarch goes on un-erasing, slowly, towards before. Nobody there will ever remember why.'], ['quest', 'main7', 2], ['obj', 'Take the Long Exposure to the Pleiades Resort. The relocated families of Saltmarch are there.']] },
  ],
};

export const RADIO7 = {
  union: 'Union Overtime FM, with a request from Saltmarch, three hundred and thirty-nine years late: one per cent is too much, and we\'re not asking for more, we\'re asking for all of it.',
};
