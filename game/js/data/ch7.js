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
      { id: 'r_nine', x: -18.2, z: -7.4, r: 1.5, label: 'Number nine', scene: 'r_nine' },
      { id: 'r_fourteen', x: -21.8, z: -7.4, r: 1.8, label: 'Number fourteen', scene: 'r_fourteen' },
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
    { s: 'n', t: 'There are children\'s chalk drawings all along the platform. The rain is putting them back.' },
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
    { s: 'lt1', t: 'Strike starts tomorrow. Started yesterday. ~One of those. We\'re all very determined about it in both directions.' },
    { s: 'lt1', t: 'They say the Peerage is sending some people down to talk to us about it. ~That\'s decent of them.' },
  ],
  r_lt2: [
    { if: 'flag:r_lt2', s: 'lt2', t: 'I\'m fine. No, I\'m not, I just haven\'t got to the bit where I\'m not yet.', end: true },
    { s: 'lt2', t: 'Don\'t mention it.' },
    { s: 'sirius', t: '...Thank you?' },
    { s: 'lt2', t: 'End of the pier. Past the crates.' },
    { s: 'sirius', t: 'Which way\'s the lighthouse?' },
    { s: 'lt2', t: 'Hello!' },
    { s: 'capella', t: 'What just happened?' },
    { s: 'algol', t: '~It hasn\'t yet.', fx: [['flag', 'r_lt2']] },
  ],
  r_sweeper: [
    { s: 'sweeper', t: 'I sweep it on, love, not off. Every night the step gets a bit cleaner going the other way. I\'ll have it lovely by the time we get back to before.' },
    { s: 'sweeper', t: 'Back to before what? I don\'t know. Something on the docks. The men all went quiet about it. Mind the step.' },
    { s: 'sweeper', t: 'You\'ve not seen my girl? She\'s ten. I put her on the train this evening. There was only the one ticket.' },
    { s: 'sweeper', t: 'I said I\'d be right behind her.' },
    { if: 'flag:mira_safe', s: 'sirius', t: 'She\'s on our train. She\'s asleep.' },
    { if: 'flag:mira_safe', s: 'sweeper', t: 'Don\'t wake her. ~Not till it\'s after.' },
    { if: '!flag:mira_safe', s: 'sirius', t: 'She got there. She paid her fare.' },
    { if: '!flag:mira_safe', s: 'sweeper', t: 'She would.' },
    { s: 'n', t: 'She sweeps the same bit of step for a while.' },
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
    { s: 'sirius', t: 'Did you know a boy called Pup?' },
    { s: 'keeper', t: 'Number fourteen. He was always on my steps. He was trying to learn to whistle. It was terrible.' },
    { s: 'keeper', t: 'Sundays, mostly. He had a big brother, a clerk up at Deneb, who came home Sundays. He sat on my steps from dinner time so he\'d see the train first.' },
    { s: 'n', t: 'Nobody looks at Sirius.' },
    { s: 'keeper', t: 'The last day, the boy told me his brother was coming home early. He\'d asked at work if he could go an hour before time. ~They\'d told him there was a queue.' },
    { s: 'keeper', t: 'The night it happened, the brother was at work. Somebody must have told him. He walked out in the middle of his shift and came down the line on foot. Eleven miles, in the dark. He went over on the points at the end there, and he got up, and he kept running on it.' },
    { s: 'sirius', t: 'Did he get here?' },
    { s: 'keeper', t: 'He did.' },
    { s: 'keeper', t: '~There wasn\'t a here.' },
    { if: 'ev:ev_register', s: 'algol', t: 'The register at Deneb said you never signed off. It said you just left.' },
    { if: 'party:mirfak', s: 'mirfak', t: 'The knee. It was on my notice, the first day. I thought it was a template.' },
    { if: 'party:capella', s: 'capella', t: 'Sirius. Love. ~Which leg is it?' },
    { if: '!flag:signed_9b', s: 'n', t: 'Sirius looks down at his left knee for a long time, as if it had been trying to tell him something for three hundred and thirty-nine years and he had kept asking it to be quiet.' },
    { if: 'flag:signed_9b', s: 'n', t: 'Sirius looks down at his left knee. It doesn\'t hurt. He signed that away in Penumbra, for some peace and quiet. ~He looks as if he\'d like it back.' },
    { s: 'sirius', t: 'I had a brother.', fx: [['flag', 'r_knows'], ['residue', 'pup', 'Pup was Sirius\'s little brother. Sirius ran eleven miles to reach him. He knows that now.']] },
    { s: 'keeper', t: 'The Ledger\'s there at the foot of the light. If you let the borough run forward, it\'ll reach the night, and go through it, and come out the other side with two thousand people who remember what was done to them. And then the Peerage will come again, because they always come again.' },
    { s: 'keeper', t: 'Or you leave it. Let it keep un-erasing, slowly, towards safe. Nobody remembers. Nobody suffers. Nobody\'s anybody at all, but nobody\'s hurt. I\'m too tired to choose any more. It\'s yours.' },
    { fx: [['flag', 'r_keeper_done'], ['quest', 'main7', 1], ['obj', 'The Ledger is at the foot of the lighthouse. Decide what happens to Saltmarch.']] },
  ],
  r_nine: [
    { s: 'n', t: 'Number nine, Brine Street. A table laid for two. One cup is still warm, or is not warm yet.' },
    { if: 'party:antares', s: 'antares', t: 'I know which chair is mine.' },
    { if: 'party:antares', s: 'n', t: 'He doesn\'t go in.' },
  ],
  r_fourteen: [
    { if: 'flag:r_house & flag:r_knows', s: 'n', t: 'The small bed is turned down. On the pillow there is a timetable for Deneb, with every Sunday underlined.' },
    { if: 'flag:r_house & flag:r_knows & flag:l_met_vin', s: 'n', t: 'There is a library stamp inside the cover. ~Nobody says how late it is.' },
    { if: 'flag:r_house & flag:r_knows', s: 'n', t: 'Sirius sits on the other bed. It creaks where he expects it to.', end: true },
    { if: 'flag:r_house', s: 'n', t: 'Two beds, one small. Nobody has touched anything.', end: true },
    { s: 'n', t: 'Number fourteen, Brine Street. The door is open. Two beds, one small. A window with a lighthouse in it.' },
    { s: 'n', t: 'There are pencil marks up the door frame. PUP, 6. PUP, 7. PUP, 8. PUP, 9. They stop there.' },
    { s: 'n', t: 'A long way above them is one more mark, with just an S. Beside it, in a child\'s writing: CHEATING. HE HAD HIS BOOTS ON.' },
    { s: 'n', t: 'Sirius puts his back against the frame. He doesn\'t seem to decide to. The mark is exactly level with the top of his head.' },
    { s: 'n', t: '~He has his boots on.', fx: [['flag', 'r_house']] },
    { if: 'party:gomeisa', s: 'n', t: 'Gomeisa walks past him, climbs onto the end of the small bed, turns round twice and lies down in a dent that is already his size.' },
    { if: 'flag:signed_9b', s: 'sirius', t: 'What street is this?' },
    { if: 'flag:signed_9b', s: 'algol', t: 'Brine Street. You signed the name of it away in Penumbra, for the knee. ~I said I\'d show you later.' },
  ],
  r_choice: [
    { s: 'n', t: 'Saltmarch\'s Ledger is a fat book in a sealskin cover, swollen with up-falling rain. Two thousand and six names, in Antares\'s handwriting, ticked off one by one.' },
    { s: 'n', t: 'One name has no tick. Antares puts his finger on it, very gently, as if it might bruise.', fx: [['evidence', 'ev_ledger_s']] },
    { s: 'antares', t: 'Rasalgethi. Lighterman. Of number nine, Brine Street.' },
    { s: 'antares', t: 'I don\'t... I don\'t know who that is. I know I wrote it without a tick on purpose. I know I lay a place for somebody. I\'m so sorry. I\'m terribly sorry. I don\'t know why I\'m crying.' },
    { s: 'sirius', t: 'Is he in it?' },
    { s: 'n', t: 'Algol turns the pages. He is very careful with them.' },
    { s: 'algol', t: 'Pup. Aged nine. Number fourteen.' },
    { s: 'n', t: 'There is a tick.' },
    { s: 'n', t: 'Algol takes out his own notebook and finds the page with the gap in it. ~There isn\'t a gap.' },
    { s: 'n', t: '"Boarded at Deneb with us: Pup." It is in his handwriting. The name is underlined twice. He turns the book round, so that Sirius can see.' },
    { s: 'algol', t: 'If we let it run forward, every name in this book comes back, and so does the night. It\'s the only honest set of books I\'ve seen since Thuban\'s. It balances. It\'ll also start a war.' },
    { s: 'mirfak', if: 'party:mirfak', t: 'I\'ve seen the Erasers\' rotas. I know how many there are. If this borough comes back angry, Polaris won\'t send forty. He\'ll send all of them. Please. Please think about that.' },
    { s: 'capella', if: 'party:capella', t: 'They went on strike. They went on strike for one per cent and they got wiped off the map for it, and he wants us to leave them un-happening for ever so nobody\'s upset? My dad sang their songs. Somebody has to remember them properly.' },
    { s: 'antares', t: 'I will abide by what Sirius decides. I owe it that much. I owe it a great deal more than that.' },
    { s: 'n', if: 'party:gomeisa', t: 'Gomeisa has gone very still, his nose pointed at the terraces, his tail not moving at all.' },
    { choices: [
      { t: 'Let Saltmarch run forward. Bring them all back.', go: '@restore' },
      { t: 'Leave it. Let them be safe and forgotten.', go: '@seal' },
    ] },
    { label: 'restore', s: 'n', t: 'Sirius opens the Ledger flat at the first page. Algol takes the lighthouse crank and turns it, slowly, the right way round.' },
    { s: 'n', t: 'The rain stops falling up. It hangs in the air for one long breath, and then it falls, properly, the way rain should, onto every rebuilt roof in Saltmarch at once.' },
    { s: 'n', t: 'Somewhere along the dock, for the first time in three hundred and thirty-nine years, somebody says hello.' },
    { s: 'n', t: 'And from number fourteen, faintly, somebody whistles. It is terrible.' },
    { s: 'sirius', t: 'That\'s him.' },
    { s: 'n', t: 'And somewhere, much nearer still, a voice calls a single letter, A, across the water, and Antares turns round so fast he nearly falls, and there is nobody there. Not yet.' },
    { s: 'mirfak', if: 'party:mirfak|reserve:mirfak', t: 'I can\'t. I\'m sorry. I can\'t be here when they come for it. I know exactly how they come. I\'ll... I\'ll be on the next train out, and if you want me back, I\'ll be wherever trains stop.' },
    { s: 'n', if: 'party:mirfak|reserve:mirfak', t: 'He goes. Nobody stops him. Capella watches him all the way to the platform.' },
    { fx: [['flag', 'saltmarch_restored'], ['flag', 'r_chosen'], ['call', 'fracture', 'mirfak'], ['residue', 'saltmarch', 'Saltmarch is coming back, a night at a time, forwards. Two thousand and six people. The Peerage has noticed.'], ['quest', 'main7', 2], ['obj', 'Take the Long Exposure to the Pleiades Resort. The relocated families of Saltmarch are there.']], end: true },
    { label: 'seal', s: 'n', t: 'Sirius closes the Ledger. Alphard nods once and goes back to his crank, and the beam goes on turning the wrong way round, a night at a time, towards safe.' },
    { s: 'n', t: 'In the window of number fourteen, a small light goes out, the way it would at bedtime.' },
    { s: 'sirius', t: 'Night, Pup.' },
    { s: 'n', t: 'Algol looks in his notebook. The name is still there. He will check it every night from now on.' },
    { s: 'capella', if: 'party:capella|reserve:capella', t: 'No. No, I won\'t. I won\'t stand here and help put them back in the cupboard. My dad didn\'t, and he lost his whole life for it, and I am not going to be the one who didn\'t sing.' },
    { s: 'n', if: 'party:capella|reserve:capella', t: 'She walks off down the pier and onto the platform and doesn\'t look back. She takes her spanner. She takes the good brakes.' },
    { s: 'mirfak', if: 'party:mirfak', t: 'Thank you. I know that wasn\'t for me. Thank you anyway.' },
    { fx: [['flag', 'saltmarch_sealed'], ['flag', 'r_chosen'], ['call', 'fracture', 'capella'], ['residue', 'saltmarch', 'Saltmarch goes on un-erasing, slowly, towards before. Nobody there will ever remember why.'], ['quest', 'main7', 2], ['obj', 'Take the Long Exposure to the Pleiades Resort. The relocated families of Saltmarch are there.']] },
  ],
};

export const RADIO7 = {
  union: 'Union Overtime FM, with a request from Saltmarch, three hundred and thirty-nine years late: one per cent is too much, and we\'re not asking for more, we\'re asking for all of it.',
};
