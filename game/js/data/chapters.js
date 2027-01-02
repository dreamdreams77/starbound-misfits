// Merges Chapters 2 and 3 into the shared data tables. Imported once, before anything reads them.
import { AREAS, PLACES } from './areas.js';
import { DLG, SPEAKERS, DUELS, RADIO, DEFEAT } from './dialogue.js';
import { ENEMIES, ENCOUNTERS } from './enemies.js';
import { ITEMS, EVIDENCE, CONTRADICTIONS, GEMS } from './items.js';
import { AREAS2, PLACES2, DLG2, ENEMIES2, ENCOUNTERS2, ITEMS2, EVIDENCE2, CONTRADICTIONS2, DUELS2, RADIO2 } from './ch2.js';
import { AREAS3, PLACES3, DLG3, ENEMIES3, ENCOUNTERS3, ITEMS3, EVIDENCE3, GEMS3, RADIO3, SPEAKERS23 } from './ch3.js';
import { AREAS4, PLACES4, DLG4, ENEMIES4, ENCOUNTERS4, EVIDENCE4, CONTRADICTIONS4, RADIO4 } from './ch4.js';
import { AREAS5, PLACES5, DLG5, ENEMIES5, ENCOUNTERS5, ITEMS5, EVIDENCE5, RADIO5 } from './ch5.js';
import { AREAS6, PLACES6, DLG6, ENEMIES6, ENCOUNTERS6, EVIDENCE6, CONTRADICTIONS6, RADIO6 } from './ch6.js';
import { AREAS7, PLACES7, DLG7, ENEMIES7, ENCOUNTERS7, EVIDENCE7, RADIO7 } from './ch7.js';
import { AREAS8, PLACES8, DLG8, ENEMIES8, ENCOUNTERS8, RADIO8 } from './ch8.js';
import { AREAS9, PLACES9, DLG9, ENEMIES9, ENCOUNTERS9, EVIDENCE9 } from './ch9.js';
import { AREAS10, PLACES10, DLG10, ENEMIES10, ENCOUNTERS10, DUELS10 } from './ch10.js';
import { DLG_R } from './returns.js';
import { PLACES_S, PROPS_S, DLG_S, ITEMS_S, SPEAKERS_S } from './strangers.js';

for (const a of Object.values(AREAS)) a.chapter = a.chapter || 1, a.district = a.district || (a.name.startsWith('Platform') ? 'Deneb Terminal' : 'Deneb Terminal');
Object.assign(AREAS, AREAS2, AREAS3); Object.assign(PLACES, PLACES2, PLACES3);
Object.assign(DLG, DLG2, DLG3); Object.assign(SPEAKERS, SPEAKERS23); Object.assign(DUELS, DUELS2);
Object.assign(ENEMIES, ENEMIES2, ENEMIES3); Object.assign(ENCOUNTERS, ENCOUNTERS2, ENCOUNTERS3);
Object.assign(ITEMS, ITEMS2, ITEMS3); Object.assign(EVIDENCE, EVIDENCE2, EVIDENCE3); Object.assign(CONTRADICTIONS, CONTRADICTIONS2); Object.assign(GEMS, GEMS3);
Object.assign(AREAS, AREAS4, AREAS5, AREAS6, AREAS7, AREAS8); Object.assign(PLACES, PLACES4, PLACES5, PLACES6, PLACES7, PLACES8);
Object.assign(DLG, DLG4, DLG5, DLG6, DLG7, DLG8); Object.assign(ENEMIES, ENEMIES4, ENEMIES5, ENEMIES6, ENEMIES7, ENEMIES8); Object.assign(ENCOUNTERS, ENCOUNTERS4, ENCOUNTERS5, ENCOUNTERS6, ENCOUNTERS7, ENCOUNTERS8);
Object.assign(AREAS, AREAS9, AREAS10); Object.assign(PLACES, PLACES9, PLACES10); Object.assign(DLG, DLG9, DLG10); Object.assign(ENEMIES, ENEMIES9, ENEMIES10); Object.assign(ENCOUNTERS, ENCOUNTERS9, ENCOUNTERS10); Object.assign(DUELS, DUELS10);
Object.assign(ITEMS, ITEMS5); Object.assign(EVIDENCE, EVIDENCE4, EVIDENCE5, EVIDENCE6, EVIDENCE7, EVIDENCE9); Object.assign(CONTRADICTIONS, CONTRADICTIONS4, CONTRADICTIONS6);
Object.assign(SPEAKERS, {
  visitor: 'Visitor',
  albireo: 'Mr Albireo', first_clerk: 'First Clerk', achernar: 'First Clerk Achernar', mizar_s: 'Archivist Mizar', dubhe: 'Dubhe, Speaker of the Peerage', peer: 'A Peer',
  eta: 'Eta Carinae', eta_y: 'Eta Carinae (younger)', clerk_o: 'Night clerk Achird', achird_y: 'Night clerk Achird (young)', sadachbia: 'Clerk of Works Sadachbia', antares_l: 'Antares',
  shade1: 'A life that didn\'t happen', shade2: 'A life that didn\'t happen', shade3: 'A life that didn\'t happen', pruner_chief: 'Head Pruner Wasat', zaniah: 'Librarian Zaniah', vindemia: 'Vindemiatrix',
  polaris: 'Commissioner Polaris', polaris_y: 'A man in a naval greatcoat', keeper: 'Alphard, the Lighthouse Keeper', keeper_npc: 'The Lighthouse Keeper', diphda: 'Diphda', kochab: 'Kochab', canopus: 'Canopus', lt1: 'Lighterman', lt2: 'Lighterman',
  sweeper: 'Woman with a broom', striker_s: 'Picket', electra: 'Concierge Electra', taygeta: 'Taygeta', merope: 'Merope', porrima: 'Professor Porrima', raker: 'Man with a rake', guest1: 'Guest', guest2: 'Guest', guest3: 'Guest', maia: 'Maia', gomeisa: 'Gomeisa',
});
Object.assign(DLG, DLG_S); for (const [id, lines] of Object.entries(DLG_R)) DLG[id].unshift(...lines); Object.assign(ITEMS, ITEMS_S); Object.assign(SPEAKERS, SPEAKERS_S);
for (const [area, p] of Object.entries(PLACES_S)) { PLACES[area].npcs.push(...p.npcs || []); PLACES[area].items.push(...p.items || []); }
for (const [area, p] of Object.entries(PROPS_S)) AREAS[area].props.push(...p);
for (const st of RADIO) for (const R of [RADIO2, RADIO3, RADIO4, RADIO5, RADIO6, RADIO7, RADIO8]) if (R[st.id]) st.lines.push(R[st.id]);
Object.assign(DEFEAT, {
  penumbra_market: { title: 'Sold as seen', text: 'You wake up on a stall with a price tag on your coat. Vela buys you back for a very reasonable sum and says you were overpriced. Bureaucracy Heat rises.', heat: 1, scrip: 8 },
  penumbra_hospice: { title: 'A gentle quiet', text: 'You come round on a hospice bed with a cup of something warm and the feeling that you\'ve forgotten an appointment. Under "visitors" somebody has written "none expected". Mother Adhara says you can try again. Bureaucracy Heat rises.', heat: 1 },
  clearing_house: { title: 'Account frozen', text: 'Teller Mintaka places a hold on you. It takes a while to clear. Bureaucracy Heat rises.', heat: 1 },
  kiln_yard: { title: 'Carried off the picket', text: 'The strikers carry you back to the brazier and give you strike pay: a cup of tea and a song. Bureaucracy Heat rises.', heat: 1 },
  kiln_furnace: { title: 'Scalded and escorted', text: 'Lumen guards march you out of the arch. Nashira lets you back in through the drains. You smell of them. Bureaucracy Heat rises.', heat: 1 },
  meridian_observatory: { title: 'Observed', text: 'You wake on the floor of the dome with Eta Carinae\'s coat over you and a note pinned to it: "Lie still. You\'re not a third of anything." Bureaucracy Heat rises.', heat: 1 },
  meridian_past: { title: 'Out of order', text: 'Old light spits you back into the present, bruised and three hundred years late for something. Bureaucracy Heat rises.', heat: 1 },
  coalsack_wood: { title: 'Nearly pruned', text: 'You come round under a blue tree. Somebody has screwed a plaque to it with your name on, and then thought better of it. Bureaucracy Heat rises.', heat: 1 },
  deleted_library: { title: 'Returned to the shelf', text: 'Librarian Zaniah finds you face down in the Reading Room and files you under PENDING. It takes a while to get un-filed. Bureaucracy Heat rises.', heat: 1 },
  library_drafting: { title: 'Out of order', text: 'Old light spits you back into the present, bruised and three hundred years late for something. Bureaucracy Heat rises.', heat: 1 },
  retrograde_saltmarch: { title: 'Goodbye, hello', text: 'You wake on the dock before you fall down. A lighterman says goodbye and helps you up. Bureaucracy Heat rises.', heat: 1 },
  still_city: { title: 'Filed for later', text: 'You come round at a desk with a pen in your hand and three minutes missing. A First Clerk has filed you under "pending". Bureaucracy Heat rises.', heat: 1 },
  compiling_hall: { title: 'Held in contempt', text: 'The bailiffs drag you back to the lift and a clerk reads out the charge, slowly, with pauses. Nobody\'s record has changed yet. Try again.', heat: 1 },
  pleiades_resort: { title: 'A lovely rest', text: 'You wake on a sun lounger with a drink you don\'t remember ordering. You fight the urge to stay. Bureaucracy Heat rises.', heat: 1 },
  kiln_depot: { title: 'Incident logged', text: 'Head Auditor Rigel files an incident report about you, in full, aloud, while you lie on the platform. You may try again when he has finished. He has not finished. Bureaucracy Heat rises.', heat: 1 },
});
export const CHAPTERS = { 1: 'Chapter 1: The Redacted Briefcase', 2: 'Chapter 2: Penumbra', 3: 'Chapter 3: Kiln', 4: 'Chapter 4: The Meridian Observatory', 5: 'Chapter 5: The Coalsack Wood', 6: 'Chapter 6: The Deleted Library', 7: 'Chapter 7: Retrograde', 8: 'Chapter 8: The Pleiades Resort', 9: 'Chapter 9: The Still City', 10: 'Chapter 10: The Consolidation' };
export const SHOPS = {
  hamal: { name: 'Mr Hamal\'s trolley', blurb: 'The brown is extra.', stock: [['tea', 'scrip', 6]] },
  gacrux: { name: 'Mrs Gacrux\'s trolley', blurb: 'Mrs Gacrux has stock Mr Hamal never had. Somebody\'s grandad kept the recipes.', stock: [['tea', 'scrip', 4], ['salts', 'scrip', 10], ['oil', 'scrip', 5]] },
  ghost: { name: 'An Unclaimed Clerk\'s drawer', blurb: 'He takes Redacted Dust. He doesn\'t say what for.', stock: [['paper', 'dust', 1], ['salts', 'dust', 2], ['skeleton_key', 'dust', 3], ['anchor', 'dust', 9]] },
  vela: { name: 'Vela\'s Maps of Nowhere', blurb: 'Vela sells what nobody else stocks, at prices nobody else would dare.', stock: [['anchor', 'scrip', 40], ['star_shard', 'favor', 2], ['silk', 'scrip', 6], ['firebomb', 'scrip', 14]] },
  tonic: { name: 'Mrs Ankaa\'s Teas and Tonics', blurb: 'If the brown one tastes of your childhood, that\'s a coincidence and there\'s no refund.', stock: [['tea', 'scrip', 7], ['salts', 'scrip', 12], ['oil', 'scrip', 6]] },
};
