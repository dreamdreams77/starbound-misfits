// Chapter 4: The Meridian Observatory. Old light is strongest here. The party learns to move
// between epochs properly, Eta Carinae can be recruited, and the question of Act II is set:
// Form 9-B is issued under the Unremembering Act, and no record shows who wrote it.

export const AREAS4 = {
  meridian_observatory: {
    name: 'The Meridian Observatory', chapter: 4, district: 'The Meridian Observatory', music: 'observatory', fog: { color: 0x0a1020, density: 0.016 }, ambient: 0.55, key: 0.45, keyColor: 0xbfd0ff,
    sky: { top: 0x101a3a, bottom: 0x05060c }, stars: true, hole: null, weather: 'motes',
    spawns: { start: { x: -4, z: 18, rot: Math.PI }, bench: { x: -10, z: 12, rot: Math.PI }, fromPast: { x: 0, z: 10.5, rot: Math.PI }, office: { x: 15, z: 0, rot: -Math.PI / 2 } },
    props: [
      { t: 'floor', x: 0, z: 0, w: 64, d: 52, mat: 'concrete', tile: 6, wet: false },
      // the halt and the Long Exposure
      { t: 'floor', x: -6, z: 21, w: 30, d: 5, mat: 'planks', tile: 3, th: 0.5 },
      { t: 'rails', x1: -40, z1: 24.5, x2: 30, z2: 24.5, y: 0 },
      { t: 'train', x: -20, z: 24.5, cars: 2, color: 0x2a3a4a, engine: true },
      { t: 'sign', text: 'MERIDIAN OBSERVATORY · HALT · ALL OBSERVATIONS FINAL', x: -6, z: 23.4, y: 3.6, s: 0.7 },
      { t: 'bench', x: -10, z: 13, rot: Math.PI, save: true },
      // the ruined dome: two thirds standing
      { t: 'floor', x: 0, z: -6, w: 26, d: 22, mat: 'marble', tile: 5, th: 0.3 },
      { t: 'wall', x: 0, z: -17.2, w: 26, d: 0.6, hgt: 9, mat: 'deco' },
      { t: 'wall', x: -13.2, z: -8, w: 0.6, d: 18, hgt: 9, mat: 'deco' },
      { t: 'wall', x: 13.2, z: -12, w: 0.6, d: 10, hgt: 9, mat: 'deco' },
      { t: 'stone', x: 10, z: 2, w: 2.2, hgt: 1.3, d: 1.8, mat: 'deco' }, { t: 'stone', x: 12, z: -3, w: 2.9, hgt: 1.7, d: 2.3, mat: 'deco' }, { t: 'stone', x: 6, z: 4.5, w: 1.7, hgt: 1.0, d: 1.3, mat: 'deco' }, { t: 'stone', x: 14, z: 5, w: 2.0, hgt: 1.1, d: 1.5, mat: 'deco' },
      { t: 'telescope', id: 'refractor', x: 0, z: -6, aimYaw: 1.35, aimPitch: -0.05, label: 'The great refractor' },
      { t: 'oldlight', x: 0, z: 8.5 },
      { t: 'sign', text: 'OLD LIGHT · MIND THE CENTURIES', x: 0, z: 8.5, y: 5.5, s: 0.6 },
      // the Issuing Office, east
      { t: 'floor', x: 22, z: 0, w: 12, d: 12, mat: 'planks', tile: 3, th: 0.3 },
      { t: 'wall', x: 22, z: -6.2, w: 12, d: 0.4, hgt: 5 }, { t: 'wall', x: 22, z: 6.2, w: 12, d: 0.4, hgt: 5 }, { t: 'wall', x: 28.2, z: 0, w: 0.4, d: 12, hgt: 5 },
      { t: 'wall', x: 15.8, z: -4, w: 0.4, d: 4.4, hgt: 5 }, { t: 'wall', x: 15.8, z: 4, w: 0.4, d: 4.4, hgt: 5 },
      { t: 'desk', x: 24, z: 0, w: 2.4, d: 1.2, lamp: true }, { t: 'shelf', x: 27.5, z: -3, rot: -Math.PI / 2 },
      { t: 'sign', text: 'ISSUING OFFICE · FORMS OF CONSENT', x: 22, z: 6.6, y: 5.4, s: 0.6 },
      { t: 'forms', x: 22, z: 0, n: 14, spread: 9 },
      // Eta's caravan, west
      { t: 'stone', x: -22, z: -2, w: 5, hgt: 2.8, d: 3, mat: 'planks' },
      { t: 'lamp', x: -19, z: 0.2, y: 2.2, h: 0.5, i: 6 },
      { t: 'sign', text: 'E. CARINAE · NO VISITORS · NO PRESS · NO', x: -22, z: -0.4, y: 3.6, s: 0.5 },
      { t: 'desk', x: -11, z: 6.6, w: 1.4, d: 0.8, lamp: true }, { t: 'stone', x: 7, z: 19.4, w: 0.5, hgt: 1.3, d: 0.5, mat: 'deco' }, { t: 'crate', x: -18.6, z: -3, s: 0.6 },
      { t: 'lamp', x: -8, z: 4, h: 4, color: 'cyan', i: 8 }, { t: 'lamp', x: 8, z: 12, h: 4, color: 'cyan', i: 8 }, { t: 'lamp', x: 18, z: 8, h: 4, i: 8 },
    ],
    onLoad({ G, S }) { const o = G.world.objects.get('refractor'); if (o && S.flag('scope_aimed')) { o.state = 'aged'; o.lit = true; o.paint(); } },
  },
  meridian_past: {
    name: 'The Meridian Observatory: the night of the Great Eruption', chapter: 4, district: 'The Meridian Observatory', past: true, music: 'observatory', fog: { color: 0x1a1810, density: 0.014 }, ambient: 0.7, key: 0.55, keyColor: 0xffe0b0,
    sky: { top: 0x1a2040, bottom: 0x0a0806 }, stars: true, hole: null,
    spawns: { start: { x: 0, z: 10.5, rot: Math.PI }, oldlight: { x: 0, z: 10.5, rot: Math.PI } },
    props: [
      { t: 'floor', x: 0, z: 0, w: 64, d: 52, mat: 'concrete', tile: 6, wet: false },
      { t: 'floor', x: 0, z: -6, w: 26, d: 22, mat: 'marble', tile: 5, th: 0.3 },
      { t: 'wall', x: 0, z: -17.2, w: 26, d: 0.6, hgt: 9, mat: 'deco' },
      { t: 'wall', x: -13.2, z: -8, w: 0.6, d: 18, hgt: 9, mat: 'deco' },
      { t: 'wall', x: 13.2, z: -12, w: 0.6, d: 10, hgt: 9, mat: 'deco' }, { t: 'wall', x: 13.2, z: 0.5, w: 0.6, d: 7, hgt: 9, mat: 'deco' },
      { t: 'telescope', id: 'refractor_p', x: 0, z: -6, aimYaw: 1.35, aimPitch: -0.05, lit: true, label: 'The great refractor' },
      { t: 'oldlight', x: 0, z: 8.5, color: 0xffe0b0 },
      { t: 'desk', x: -6, z: -12, w: 3, d: 1.2, lamp: true }, { t: 'desk', x: 6, z: -12, w: 3, d: 1.2, lamp: true },
      { t: 'forms', x: 0, z: -10, n: 24, spread: 14 },
      { t: 'crate', x: -9, z: -2, s: 1 }, { t: 'crate', x: -9.4, z: -3.4, s: 0.8 },
      { t: 'sign', text: 'REGISTRY WORKS IN PROGRESS · THE EASTERN SKY IS CLOSED', x: 0, z: -16.8, y: 6.4, s: 0.7 },
      { t: 'floor', x: 22, z: 0, w: 12, d: 12, mat: 'planks', tile: 3, th: 0.3 },
      { t: 'wall', x: 22, z: -6.2, w: 12, d: 0.4, hgt: 5 }, { t: 'wall', x: 22, z: 6.2, w: 12, d: 0.4, hgt: 5 }, { t: 'wall', x: 28.2, z: 0, w: 0.4, d: 12, hgt: 5 },
      { t: 'wall', x: 15.8, z: -4, w: 0.4, d: 4.4, hgt: 5 }, { t: 'wall', x: 15.8, z: 4, w: 0.4, d: 4.4, hgt: 5 },
      { t: 'desk', x: 24, z: 0, w: 2.4, d: 1.2, lamp: true },
      { t: 'desk', x: -11, z: 6.6, w: 1.4, d: 0.8, lamp: true }, { t: 'lamp', x: -8, z: 4, h: 4, i: 10 }, { t: 'lamp', x: 8, z: 4, h: 4, i: 10 }, { t: 'lamp', x: 18, z: 8, h: 4, i: 8 },
    ],
  },
};

export const PLACES4 = {
  meridian_observatory: {
    npcs: [
      { id: 'eta', model: 'eta', x: -19.5, z: 1.2, rot: Math.PI / 2, dlg: 'o_eta', label: 'Eta Carinae', if: '!flag:eta_joined' },
      { id: 'fom_o', model: 'fomalhaut', x: -12, z: 21, rot: Math.PI, dlg: 'o_fom', label: 'Fomalhaut' },
      { id: 'clerk_o', model: 'librarian', x: 20, z: 3.5, rot: -Math.PI / 2, dlg: 'o_clerk', label: 'Night clerk Achird', if: 'flag:o_office_cleared' },
    ],
    items: [
      { id: 'long_exposure', x: -14, z: 23, r: 2.4, label: 'The Long Exposure', action: 'longExposure' },
      { id: 'bench', x: -10, z: 13, r: 1.8, label: 'Write in the Ledger', action: 'bench' },
      { id: 'oldlight', x: 0, z: 8.5, r: 2.2, label: 'Step into the old light', action: 'oldLight', to: ['meridian_past', 'oldlight'] },
      { id: 'issuing_ledger', x: 24, z: 0.8, r: 2, label: 'The Issuing Ledger', scene: 'o_ledger' },
      { id: 'o_book', x: -11, z: 7.6, r: 1.8, label: 'Visitors\' book', scene: 'o_book' },
      { id: 'o_penny', x: 7, z: 18.6, r: 1.8, label: 'Penny telescope', scene: 'o_penny' },
      { id: 'o_post', x: -17.8, z: -3, r: 1.5, label: 'Letterbox', scene: 'o_post' },
      { id: 'plaque_o', x: -2, z: 1, r: 1.8, label: 'Brass plaque', text: 'THE GREAT REFRACTOR. "From this lens the eastern sky was charted, and the eastern sky charted us." The rest of the plaque has been redacted with a very small, very neat chisel.' },
      { id: 'eta_notes', x: -24.2, z: 0.4, r: 1.6, label: 'Pinned notes', text: 'Pages of sums pinned to the caravan, all in the same furious hand. One line is underlined four times: "NOT AN ACCIDENT. NOT A THIRD. ASK THE CHARTS."' },
      { id: 'star_cache_o', x: 30, z: -20, r: 1.6, label: 'A loose flagstone', if: 'party:gomeisa & !flag:cache_o', give: 'star_shard', n: 1, flag: 'cache_o', also: [['salts', 1]] },
    ],
    exits: [],
    triggers: [
      { id: 'o_arrive_t', x: -4, z: 18, r: 30, once: true, if: '!flag:o_arrived', scene: 'o_arrive', fx: [['flag', 'o_arrived']] },
      { id: 'o_office_t', x: 15, z: 0, r: 5, once: true, if: '!flag:o_office_cleared', encounter: 'o_office', fx: [['flag', 'o_office_cleared']] },
      { id: 'o_back_t', x: 0, z: 10.5, r: 4, once: true, if: 'flag:scope_aimed & !flag:o_back', scene: 'o_back', fx: [['flag', 'o_back']] },
    ],
  },
  meridian_past: {
    npcs: [
      { id: 'eta_y', model: 'eta', x: -9, z: -1, rot: Math.PI / 2, dlg: 'mp_eta', label: 'Eta Carinae (three hundred years younger)', if: '!flag:mp_erupted' },
      { id: 'sadachbia', model: 'redactor', x: 6, z: -10.5, rot: Math.PI, dlg: 'mp_sadachbia', label: 'Clerk of Works Sadachbia', if: '!flag:mp_fight_done' },
      { id: 'achird_y', model: 'librarian', x: 22, z: 3.5, rot: -Math.PI / 2, dlg: 'mp_achird', label: 'Night clerk Achird (young)' },
    ],
    items: [
      { id: 'oldlight_p', x: 0, z: 8.5, r: 2.2, label: 'Step back into the old light', action: 'oldLight', to: ['meridian_observatory', 'fromPast'] },
      { id: 'mp_book', x: -11, z: 7.6, r: 1.8, label: 'Visitors\' book', scene: 'mp_book' },
      { id: 'redaction_order', x: 6, z: -12, r: 1.8, label: 'Works order on the desk', if: 'flag:mp_fight_done & !ev:ev_redaction', evidence: 'ev_redaction' },
      { id: 'preamble_p', x: 24, z: 0.8, r: 2, label: 'The Unremembering Act (pinned up)', scene: 'mp_preamble' },
      { id: 'charts', x: -6, z: -12, r: 1.8, label: 'Star charts of the eastern sky', text: 'Charts of the eastern sky, as it was. Low on the horizon, a small bright star is marked with a lighthouse and the word SALTMARCH. Every copy is stamped TO BE REDACTED.' },
    ],
    exits: [],
    triggers: [
      { id: 'mp_arrive_t', x: 0, z: 10.5, r: 6, once: true, if: '!flag:mp_arrived', scene: 'mp_arrive', fx: [['flag', 'mp_arrived']] },
    ],
  },
};

export const ENEMIES4 = {
  redactor: {
    name: 'Registry Redactor', model: 'redactor', hp: 230, atk: 21, def: 9, speed: 2.9, radius: 0.5, xp: 52, scrip: 9, keep: 3,
    weak: ['ember', 'shock'], resist: ['kinetic'],
    actions: [
      { id: 'strike', name: 'Strike-Through', kind: 'cone', windup: 1.1, range: 2.4, angle: 1.4, dmg: 1.0, weight: 3, melee: true, stagger: 12 },
      { id: 'redact', name: 'Redaction', kind: 'shot', windup: 1.5, range: 12, dmg: 0.8, speed: 10, homing: 1.0, weight: 2, parryReflect: true, status: 'forgotten' },
      { id: 'erase', name: 'Erase the Area', kind: 'circle', at: 'target', windup: 2.0, radius: 2.4, dmg: 1.2, weight: 1 },
    ],
  },
  refractor: {
    name: 'Refractor Drone', model: 'refractor', hp: 150, atk: 19, def: 5, speed: 3.2, radius: 0.5, xp: 40, scrip: 6, flying: true, keep: 7,
    weak: ['kinetic'], resist: ['shock'],
    actions: [
      { id: 'focus', name: 'Focused Light', kind: 'line', windup: 1.7, range: 11, width: 1.0, dmg: 1.2, weight: 3, stagger: 14 },
      { id: 'glare', name: 'Glare', kind: 'circle', at: 'self', windup: 1.4, radius: 2.8, dmg: 0.9, weight: 1, status: 'chill' },
    ],
  },
};

export const ENCOUNTERS4 = {
  o_office: { enemies: [['redactor', -2, 3], ['redactor', 2, 3], ['refractor', 0, 7]], banner: 'The Issuing Office', center: { x: 12, z: 0 } },
  mp_redactors: { enemies: [['redactor', -3, -4], ['redactor', 3, -4], ['refractor', -5, -8], ['refractor', 5, -8]], banner: 'Registry Works', center: { x: 0, z: -2 }, after: 'mp_after' },
};

export const ITEMS4 = {};

export const EVIDENCE4 = {
  ev_redaction: { name: 'Registry works order', text: 'Signed by Clerk of Works Sadachbia on the night of the Great Eruption: "Redact the eastern sky, charts and all. Authority: the Unremembering Act."' },
  ev_preamble: { name: 'Preamble of the Unremembering Act', text: 'Read by three-hundred-year-old starlight in the Issuing Office: "Drafted for the Peerage of the Fixed Stars by" and then nothing. Not scratched out. Never written.' },
};
export const CONTRADICTIONS4 = {
  c_noauthor: { a: 'ev_preamble', b: 'ev_9b', name: 'An Act nobody wrote', text: 'Every Form 9-B cites the Unremembering Act. The Act names no author. Somebody wrote it and made sure there is no record of who.' },
  c_eta: { a: 'ev_redaction', b: 'ev_preamble', name: 'The Eruption was a rescue', text: 'The Registry was redacting the eastern sky under the Act on the night of the Eruption. Eta Carinae blew up the dome to stop it.' },
};

export const DLG4 = {
  o_arrive: [
    { s: 'n', t: 'The Long Exposure comes in under a sky so full of stars it looks overdrawn. Capella brings her up to the halt with a hiss and a look that dares anyone to mention the brakes.' },
    { s: 'capella', t: 'Rigel\'s engine. Rigel\'s coal. Rigel\'s very nice seat cushion. I\'ve decided we were always meant to have her.' },
    { s: 'algol', t: 'Rigel has written to ask for the cushion back.' },
    { s: 'capella', t: 'Has he asked for the train?' },
    { s: 'algol', t: '~Only the cushion.' },
    { s: 'mirfak', t: 'I\'ve written us a requisition form for the locomotive. Retrospectively. I\'ve put "borrowed indefinitely". ~It\'s technically a category.' },
    { s: 'algol', t: 'Thuban\'s return lists a borough called Saltmarch. Every page that mentions it was certified by the Issuing Office here. Under the same Act that issues Form 9-B.' },
    { s: 'sirius', t: 'So we find out who wrote the Act, and we find out who decided Saltmarch never happened.' },
    { s: 'algol', t: 'And then we find out why you\'ve been scratching your hand for three hundred and thirty-nine years.' },
    { s: 'sirius', t: 'It\'s the knee.' },
    { s: 'algol', t: '~The knee is on your leg, Sirius.' },
    { fx: [['quest', 'main4', 0], ['obj', 'Find out who wrote the Unremembering Act. The Issuing Office is east of the dome.']] },
  ],
  o_fom: [
    { s: 'fomalhaut', t: 'They\'ve given me this route as well now. I said I don\'t drive locomotives, I conduct. They said the Long Exposure doesn\'t need driving, it needs someone to look disappointed in it.' },
    { s: 'fomalhaut', t: 'Passenger complained there was no trolley service. I said, there\'s no trolley. ~He said, that\'s the complaint. We were at it for an hour. Best conversation I\'ve had since I died.' },
    { s: 'fomalhaut', t: 'Bloke waves at me from the dark end of that platform every night. It\'s only old light. He\'s been gone three hundred years. ~Every night he\'s a bit closer.' },
    { s: 'fomalhaut', t: 'She\'ll take you anywhere you\'ve already been, mind. She won\'t go anywhere new without a timetable. Neither will I. We\'re very alike.' },
    { if: 'party:mirfak & !flag:fom_apples', s: 'mirfak', t: 'Mr Fomalhaut, I\'ve been practising. She\'ll be... oranges.' },
    { if: 'party:mirfak & !flag:fom_apples', s: 'fomalhaut', t: 'Apples.' },
    { if: 'party:mirfak & !flag:fom_apples', s: 'mirfak', t: 'She\'ll be apples! ~Will she?' },
    { if: 'party:mirfak & !flag:fom_apples', s: 'fomalhaut', t: 'Nah.', fx: [['flag', 'fom_apples']] },
  ],
  // Fomalhaut's send-offs, said once each as the train leaves for somewhere new. Leaving Saltmarch he doesn't joke.
  dep_coalsack_wood: [
    { s: 'fomalhaut', t: 'The Coalsack. Bring a jumper. It\'s full of people who never happened.' },
    { s: 'sirius', t: 'What are they like?' },
    { s: 'fomalhaut', t: 'Good company. ~None of them\'s ever borrowed money off me.' },
  ],
  dep_retrograde_saltmarch: [
    { s: 'fomalhaut', t: 'Retrograde. Runs backwards out there. You get off, then you arrive, then you buy the ticket.' },
    { s: 'algol', t: 'And the fare?' },
    { s: 'fomalhaut', t: 'By my sums I owe you. ~Don\'t get used to it.' },
    { s: 'fomalhaut', t: 'I\'ll keep the engine warm, mate. Take as long as you like.' },
  ],
  dep_pleiades_resort: [
    { s: 'fomalhaut', t: 'No rush. ~She\'ll go when you\'re ready.' },
  ],
  dep_still_city: [
    { s: 'fomalhaut', t: 'Glad to see the back of that place. At home, everything in the water wanted you dead, and you knew where you stood. ~That lot kept offering me a robe.' },
    { s: 'fomalhaut', t: 'Next stop, the Still City. Nobody\'s moved a finger in nine billion years. Flat out like a lizard drinking, the lot of them.' },
    { s: 'algol', t: 'Does that mean they are busy, or that they are lying down?' },
    { s: 'fomalhaut', t: 'Busy.' },
    { s: 'algol', t: '~The lizard is lying down.' },
    { s: 'fomalhaut', t: 'Mate. I didn\'t write it.' },
  ],
  o_clerk: [
    { if: '!flag:scope_aimed', s: 'clerk_o', t: 'Night clerk Achird. I issue forms. I\'ve issued them since the Eruption. Before that I issued them by daylight, but there wasn\'t enough of it afterwards.' },
    { if: '!flag:scope_aimed', s: 'clerk_o', t: 'A lady came in that night for a form, to forget the noise. Lovely manners. ~She\'s been in every night since.' },
    { if: '!flag:scope_aimed', s: 'clerk_o', t: 'Mind the sandwich, please. I\'m saving it.' },
    { if: '!flag:scope_aimed', s: 'clerk_o', t: 'The Act? It\'s pinned up there. You can\'t read it. Nobody can read it. The top of it burned off in the Eruption, the bit with the name on. Nobody\'s been able to read it since, and nobody\'s asked why.' },
    { if: '!flag:scope_aimed', s: 'algol', t: 'Then it was readable on the night itself.' },
    { if: '!flag:scope_aimed', s: 'clerk_o', t: 'I expect so. Everything was, once.' },
    { if: 'flag:scope_aimed', s: 'clerk_o', t: 'The great refractor\'s pointing straight through my window. It\'s been dark for three hundred years and now it\'s throwing light on the Act like a stage. I\'ve had to put my sandwich somewhere else.' },
    { if: 'flag:scope_aimed', s: 'sirius', t: 'That isn\'t the same sandwich.' },
    { if: 'flag:scope_aimed', s: 'clerk_o', t: 'It is. The Peerage gave it to me on the night. I was going to have it in a minute, and then there was the explosion, and then it never seemed like the moment.' },
    { if: 'flag:scope_aimed', s: 'capella', t: 'What\'s in it?' },
    { if: 'flag:scope_aimed', s: 'clerk_o', t: '~Opinion is divided.' },
    { if: 'flag:scope_aimed', s: 'algol', t: 'I should like to enter it into evidence. ~From here.' },
  ],
  o_ledger: [
    { if: '!flag:scope_aimed', s: 'n', t: 'Thousands of Form 9-Bs, every one stamped and certified. Each cites "the Unremembering Act". Pinned above the desk is the Act itself, blackened across the top where the author\'s name would be.' },
    { if: '!flag:scope_aimed', s: 'algol', t: 'Burnt in the Eruption. Convenient, for a fire.' },
    { if: '!flag:scope_aimed', s: 'n', t: 'The people who couldn\'t write have used a thumb. ~Some of the thumbs are very small.' },
    { if: '!flag:scope_aimed', fx: [['obj', 'The Act\'s preamble burned in the Great Eruption. Old light is strongest here: go back to the night it happened.']] },
    { if: 'flag:scope_aimed & !ev:ev_preamble', s: 'n', t: 'A beam of starlight three hundred years old comes through the window from the great refractor and lands on the Act. Where the page is burnt, the light shows what was there on the night.' },
    { if: 'flag:scope_aimed & !ev:ev_preamble', s: 'n', t: '"Drafted for the Peerage of the Fixed Stars by" and then a space. Not a scorch mark. Not a scratch. Just a space where a name should be, written that way on purpose.', fx: [['evidence', 'ev_preamble']] },
    { if: 'flag:scope_aimed & ev:ev_preamble', s: 'mirfak', t: 'In Fixed Points, a document with no author is called "self-originating". It\'s the highest grade there is. I only ever saw one, and I wasn\'t allowed to look at it.' },
    { if: 'flag:scope_aimed & ev:ev_preamble', s: 'capella', t: 'Somebody wrote a law, put it in charge of everyone\'s memories, and left their name off so nobody could complain to them. That\'s not a law. That\'s a note through the door.' },
    { if: 'flag:scope_aimed & ev:ev_preamble', fx: [['quest', 'main4', 2], ['obj', 'Show Eta Carinae the works order, or take the Long Exposure on to the Coalsack Wood.']] },
  ],
  o_eta: [
    { if: 'flag:met_eta & !ev:ev_redaction', s: 'eta', t: 'Proof. A works order, a signature, a Registry bootprint. Old light comes up through the floor out there and nobody\'s brave enough to use it. ~I\'d go myself, but I\'m already there.', end: true },
    { if: '!flag:met_eta', s: 'eta', t: 'No. Whatever it is, no. If you\'re from the papers, no. If you\'re from the Registry, double no, and mind the step, it\'s rigged.' },
    { if: '!flag:met_eta', s: 'capella', t: 'Rigged how?' },
    { if: '!flag:met_eta', s: 'eta', t: 'It plays a note. A horrible note. I\'ve had to start climbing in through the window.' },
    { if: '!flag:met_eta', s: 'sirius', t: 'We\'re not from anywhere. That\'s rather our problem.' },
    { if: '!flag:met_eta', s: 'eta', t: 'Eta Carinae. You\'ll have heard of me. Disgraced astronomer, responsible for the Great Eruption. I did not blow up an observatory. I blew up a third of an observatory. ~The rest fell down out of sympathy.' },
    { if: '!flag:met_eta', s: 'sirius', t: 'Was anybody hurt?' },
    { if: '!flag:met_eta', s: 'eta', t: 'A trombonist. ~Emotionally.' },
    { if: '!flag:met_eta', s: 'algol', t: 'Why a third?' },
    { if: '!flag:met_eta', s: 'eta', t: 'Because that was the third with the Registry in it. They were wiping the eastern sky. The charts, the plates, the lot. I stopped them the only way I could, and then nobody believed me because ~the evidence was in the third I blew up.' },
    { if: '!flag:met_eta', s: 'eta', t: 'There were people out there. They used to write to me about the weather. The last letter just said, "Can you still see us?"' },
    { if: '!flag:met_eta', s: 'sirius', t: 'What did you write back?' },
    { if: '!flag:met_eta', s: 'eta', t: '~I said it was cloudy.' },
    { if: '!flag:met_eta', s: 'eta', t: 'Bring me proof the Registry was there that night and I\'ll come and help you with whatever stupid errand has you wandering round a ruin at this hour.', fx: [['flag', 'met_eta'], ['quest', 'eta', 0]] },
    { if: '!ev:ev_redaction', end: true },
    { if: 'flag:met_eta & ev:ev_redaction & !flag:eta_joined', s: 'sirius', t: 'Clerk of Works Sadachbia. Redact the eastern sky, charts and all. Signed, on the night.' },
    { if: 'flag:met_eta & ev:ev_redaction & !flag:eta_joined', s: 'n', t: 'Eta reads it twice. Then she sits down on the caravan step quite suddenly, as if somebody had taken three hundred years off her shoulders and she hadn\'t been ready for the weight to change.' },
    { if: 'flag:met_eta & ev:ev_redaction & !flag:eta_joined', s: 'eta', t: 'I\'d stopped expecting anyone to look. You get used to being the villain of a story. It\'s steady work.' },
    { if: 'flag:met_eta & ev:ev_redaction & !flag:eta_joined', choices: [
      { t: 'Come with us. We\'re going after whoever wrote the Act.', go: '@join' },
      { t: 'Keep it. Clear your name. We\'ll manage.', go: '@stay' },
    ] },
    { label: 'stay', s: 'eta', t: 'Kind of you. Daft, but kind. If you change your mind, I\'ll be here being vindicated at people.', fx: [['quest', 'eta', 1]], end: true },
    { label: 'join', s: 'eta', t: 'Give me two minutes to pack. One for the equipment ~and one to be sick about the train.' },
    { s: 'capella', t: 'You get train sick?' },
    { s: 'eta', t: 'I get everything sick. I\'m a very sensitive instrument.', fx: [['party', 'eta'], ['flag', 'eta_joined'], ['quest', 'eta', 1], ['grudge', 'eta', 'sirius', 'cleared', 2, 'Sirius brought Eta the proof that cleared her name.'], ['grudge', 'eta', 'algol', 'sums', 1, 'Algol checked Eta\'s sums and found nothing wrong. She has never been happier.']] },
  ],
  o_back: [
    { s: 'n', t: 'The old light lets you go. Behind you, three hundred years of night close like a book.' },
    { s: 'n', t: 'Across the ruined dome, the great refractor is lit, and pointing exactly where you left it. A thin beam of very old starlight runs from its lens straight through the Issuing Office window.' },
    { s: 'eta', if: 'party:eta', t: 'That\'s my refractor. That\'s my light. I\'d say you\'ve no business touching it but it seems to have done some good, so I\'ll allow it once.' },
    { fx: [['obj', 'Read the Act by the refractor\'s light in the Issuing Office.']] },
  ],
  mp_arrive: [
    { s: 'n', t: 'Warm lamps, a whole dome, and the smell of fresh varnish and lens oil. The Meridian Observatory, as it was on the night it blew up. Nobody here knows that yet.' },
    { s: 'mirfak', t: 'Should we tell them?' },
    { s: 'algol', t: '~They would want it in writing.' },
    { s: 'n', t: 'Men in grey with skull faces are lifting star charts off the walls and feeding them into a machine that hums like a closed mouth.' },
    { s: 'algol', t: 'Registry Redactors. Wiping the eastern sky, chart by chart.' },
    { s: 'n', t: 'Another chart goes into the machine. In the front row a woman stops talking in the middle of a word. She looks at the empty seat next to her. ~Then she puts her coat on it.' },
    { s: 'sirius', t: 'Look at the Issuing Office. The Act\'s pinned up and it isn\'t burnt yet.' },
    { s: 'capella', t: 'And in three hundred years the refractor\'s pointing nowhere and the office is dark. If that lens was aimed at the window tonight, would the light still be travelling when we get back?' },
    { s: 'algol', t: 'Light doesn\'t care when it arrives. It\'s the most patient thing in the universe. Point the lens at the window and age it where it stands, and it\'ll be shining in there for three centuries.' },
    { fx: [['quest', 'main4', 1], ['obj', 'In the past: age the great refractor (F) so it seizes pointing at the Issuing Office. And find out who signed for tonight\'s works.']] },
  ],
  mp_eta: [
    { s: 'eta_y', t: 'Who are you? No, don\'t tell me. Don\'t tell anyone anything tonight. Things are about to get very loud.' },
    { s: 'sirius', t: 'You\'re going to blow up the dome.' },
    { s: 'eta_y', t: 'A third of it. I\'ve done the sums. The Registry\'s in that third, and so are the charts of the eastern sky, and if they wipe those charts there\'s a whole borough out there that stops having happened. I can\'t let a machine eat a horizon.' },
    { s: 'eta_y', t: 'They\'ll blame me. I\'ve accepted that. I\'ve accepted most things. It\'s a lot less tiring than arguing.' },
    { s: 'capella', t: 'She\'s exactly the same.' },
    { s: 'eta_y', t: 'As what?' },
    { s: 'capella', t: 'Nothing. Good luck with the third. ~Wear a hat.' },
  ],
  mp_sadachbia: [
    { s: 'sadachbia', t: 'Clerk of Works Sadachbia. These works are authorised under the Unremembering Act. The eastern sky is closed for redaction. Please use the western sky.' },
    { s: 'capella', t: 'What\'s wrong with the western sky?' },
    { s: 'sadachbia', t: 'Nothing at all. It\'s very popular. ~There\'s a queue.' },
    { s: 'algol', t: 'Authorised by whom?' },
    { s: 'sadachbia', t: 'By the Act. The Act authorises itself. It\'s very efficient. It saves everyone a great deal of embarrassment.' },
    { s: 'mirfak', t: 'Oh, that\'s beautiful drafting. Sorry. It is, though.' },
    { s: 'sirius', t: 'There\'s a borough on those charts.' },
    { s: 'sadachbia', t: 'There was. In a moment there won\'t have been. Please stand clear of the horizon.' },
    { s: 'sirius', t: 'There are two thousand people living there.' },
    { s: 'sadachbia', t: 'They won\'t feel a thing, sir. ~They won\'t have had anything to feel it with.' },
    { choices: [
      { t: 'Stop the redaction. (Fight)', fx: [['combat', 'mp_redactors']], end: true },
      { t: 'Not yet.', end: true },
    ] },
  ],
  mp_after: [
    { s: 'n', t: 'The last Redactor goes down in a flutter of blank paper. Sadachbia\'s works order is lying on the desk where he signed it.' },
    { s: 'n', t: 'One sheet isn\'t blank. It has been folded small and kept in a breast pocket. "If found, please return me to", and then a clean white space.' },
    { s: 'n', t: 'Somewhere under the floor, a fuse starts to fizz. Young Eta runs past with her fingers in her ears.' },
    { s: 'eta_y', t: 'Whoever you are, you\'ve got about a minute and a half, and I\'m rounding down.' },
    { s: 'sirius', t: '...Down?' },
    { s: 'capella', t: 'Legs, love. Use them.' },
    { fx: [['flag', 'mp_fight_done'], ['obj', 'Take the works order, age the refractor towards the Issuing Office, then get back to the old light before the Eruption.']] },
  ],
  mp_eruption: [
    { s: 'n', t: 'You are halfway into the old light when the floor jumps. Behind you, a third of the Meridian Observatory goes up in a column of white fire, precisely, as if somebody had drawn it with a ruler.' },
    { s: 'n', t: 'Some time later, ~a trombone comes down.' },
    { s: 'n', t: 'The star charts of the eastern sky go up with it, out of the Registry\'s reach for ever. So does the top of the Unremembering Act, pinned in the Issuing Office, and the empty space where a name should have been.' },
    { s: 'capella', t: 'She did the sums right.' },
    { s: 'algol', t: 'She always does. It\'s very annoying.', fx: [['flag', 'mp_erupted']] },
  ],
  mp_achird: [
    { s: 'achird_y', t: 'Forms of consent, sir? We\'ve a new one in tonight. Form 9-B. Lovely thing. It lets people put down what they can\'t carry. Very popular already and it hasn\'t been issued yet.' },
    { s: 'achird_y', t: 'Who wrote the Act behind it? Oh, the Peerage, sir, obviously. Which one of them? It doesn\'t say. I asked ~and they gave me a sandwich.' },
    { s: 'achird_y', t: 'I\'m going to have it in a minute.' },
    { s: 'n', t: 'Nobody has the heart.' },

  ],
  mp_preamble: [
    { s: 'n', t: 'The Unremembering Act, pinned up and whole. The preamble reads: "Drafted for the Peerage of the Fixed Stars by" and then a clean space, a careful, deliberate space, and then the date.' },
    { s: 'algol', t: 'It isn\'t burnt off. There was never a name. The Eruption only burnt the space.' },
    { s: 'algol', t: 'And the date. Look at the date. That\'s before Saltmarch. The Act that let them redact Saltmarch was in force before there was anything to redact.' },
    { s: 'sirius', t: 'Somebody knew they\'d need it.' },
    { s: 'n', t: 'Capella puts her hand flat on the space where the name should be. ~She takes it away again quite quickly. ~It was warm.' },
  ],
  mp_book: [
    { if: 'flag:vb_done', s: 'n', t: 'The ink is still wet. It has all the time in the world.', end: true },
    { s: 'n', t: 'The VISITORS\' BOOK, brand new, with a ribbon. The last entry reads: "Lovely evening. Very solid building."' },
    { choices: [
      { t: 'Write: "Nice dome. Enjoy it."', go: '@nice' },
      { t: 'Write: "Sit on the left."', go: '@left' },
      { t: 'Give Capella the pen.', go: '@cap' },
      { t: 'Leave it.', go: '@no' },
    ] },
    { label: 'nice', s: 'algol', t: 'That\'s in very poor taste.', fx: [['flag', 'vb_nice'], ['flag', 'vb_done']] },
    { s: 'sirius', t: 'It\'s a nice dome.', end: true },
    { label: 'left', s: 'n', t: 'Sirius writes it, thinks for a moment, and underlines "left".', fx: [['flag', 'vb_left'], ['flag', 'vb_done'], ['residue', 'vb_left', 'Forty-one people sat on the left at the Meridian Observatory one evening, and could never afterwards say why.']] },
    { s: 'algol', t: 'That is interfering with history.' },
    { s: 'sirius', t: '~It\'s seating.', end: true },
    { label: 'cap', s: 'n', t: 'Capella writes for some time. There is a diagram.', fx: [['flag', 'vb_cap'], ['flag', 'vb_done']] },
    { s: 'capella', t: '~I\'ve been fair.', end: true },
    { label: 'no', s: 'n', t: 'He puts the pen back. It rolls off the desk. In three hundred years it will still be under there.' },
  ],
  o_book: [
    { if: '!flag:vb_done', s: 'n', t: 'The VISITORS\' BOOK, badly singed. The last entry reads: "Lovely evening. Very solid building." The rest of the page is blank. It looks as though it\'s waiting for something.', end: true },
    { s: 'n', t: 'The VISITORS\' BOOK, badly singed. "Lovely evening. Very solid building." Underneath, in ink three hundred years old:' },
    { if: 'flag:vb_nice', s: 'n', t: '"Nice dome. Enjoy it." And below that, dated the next morning, in a hand that has gone through the paper: ~"IS THIS SUPPOSED TO BE FUNNY."' },
    { if: 'flag:vb_nice', s: 'sirius', t: 'Bit.', end: true },
    { if: 'flag:vb_left', s: 'n', t: '"Sit on the left." And below that, all dated the next morning, forty-one signatures. Most of them say thank you. The last one has drawn a small, sad trombone.' },
    { if: 'flag:vb_left', s: 'algol', t: '...I will allow the seating.', end: true },
    { if: 'flag:vb_cap', s: 'n', t: '"Who signed off these bolts?" And a diagram. Below it, the next morning: "What bolts?" A century later, in another hand: ~"Found one." A century after that: "Found another. She\'s right, you know."' },
    { if: 'flag:vb_cap', s: 'capella', t: 'Thank you.' },
  ],
  o_penny: [
    { s: 'n', t: 'A coin telescope, bolted to the halt. ONE PENNY. ONE MINUTE. ONE STAR. CHOICE OF STAR AT THE DISCRETION OF THE TELESCOPE.' },
    { s: 'sirius', t: 'It\'s pointing at another telescope.' },
    { s: 'algol', t: 'There\'s a man on the other end of it. ~He\'s looking at us.' },
    { s: 'n', t: 'The man waves. Everybody waves back. It will reach him in eleven hundred years, and he\'ll have run out of pennies by then, but it\'s the thought.' },
    { s: 'n', t: 'Sirius puts a penny in. For one minute it shows him a small bright star above a lighthouse. A card under the eyepiece says AS IT WAS. ~Then the shutter drops, and the machine keeps the penny.' },
  ],
  o_post: [
    { if: 'ev:ev_redaction', s: 'n', t: 'The letterbox has one letter in it. "Dear Madam. Following a review, the Registry regrets any inconvenience caused by your having been right. This letter does not constitute an apology and ~has not been sent."', end: true },
    { s: 'n', t: 'A letterbox nailed to a crate. The label says APOLOGIES. It is very clean inside. ~Somebody dusts it.' },
    { s: 'n', t: 'Pinned underneath is an envelope addressed to the eastern sky. It has been stamped RETURN TO SENDER. ~NO SUCH DIRECTION.' },
  ],
  o_depart: [
    { s: 'n', t: 'Vela\'s map of nowhere has a pencil line from the Observatory to a place marked COALSACK, and beside it, in Vela\'s hand: "lives that didn\'t happen, ask for the boy\'s tree".' },
    { s: 'sirius', t: 'The boy\'s tree.' },
    { s: 'n', t: 'His hand itches. He lets it.' },
    { s: 'algol', t: 'The lines in my notebook. There were two thousand and six of them, and they were empty. Something has started writing on them.' },
    { s: 'sirius', t: 'Names?' },
    { s: 'algol', t: '~Ticks.' },
  ],
};

export const RADIO4 = {
  union: 'Found: one trombone, in a field, some distance from any band. It has been there three hundred years and still sounds disappointed. Apply to the depot.',
  polaris: 'Seven. Four. Four. Nine. The eastern sky is closed. The eastern sky is closed. Please use the western sky. Seven.',
};
