// The shelf (what became of every odd item) and the Conduct Report. Words and arithmetic only: the menu and game/report.js draw them.
import { ITEMS_S, LOOKS_S } from './strangers.js';

// key: { ch, how, tag (the label on the shelf), ret (gave it back), fee (charged for it) }
export const SHELF = {
  boot: { ch: 1, how: 'crate', tag: 'BOOT, LEFT. Leather. Would suit half of anybody.', ret: 'Mr Thabit has two warm feet. He says it feels like showing off.', fee: 'Mr Thabit bought back his own boot. He walks a bit louder now, near you.' },
  queue: { ch: 1, how: 'person', tag: 'QUEUE TICKET, NO. 2. Never called.', ret: 'It was called. Somebody cried, and it was the clerk.', fee: 'Sold, for more than the queue was worth.' },
  medal: { ch: 1, how: 'floor', tag: 'MEDAL, FOR TURNING UP. Tin.', ret: 'Mr Arneb wears it. He took a morning off to have it polished, and felt terrible.', fee: 'Mr Arneb paid you for his own attendance.' },
  map: { ch: 2, how: 'person', tag: 'MAP, BLANK. Scale: one to one.', ret: 'Mrs Zosma has it on her wall. She can point to the house.', fee: 'Fifteen scrip for a blank piece of paper. You ought to be in government.' },
  tuesday: { ch: 2, how: 'crate', tag: 'TUESDAY, ONE. Partly used.', ret: 'Miss Muscida has a full week again. She says it was mostly drizzle.', fee: 'You sold somebody their own Tuesday.' },
  teeth: { ch: 3, how: 'crate', tag: 'TEETH, FULL SET. Please do not touch. Please.', ret: 'Mr Rasalas can be understood. It hasn\'t helped.', fee: 'He said something about you as he paid. You couldn\'t make it out.' },
  clock: { ch: 4, how: 'crate', tag: 'ALARM CLOCK. Set. Do not wake.', ret: 'Mr Gianfar was woken in five minutes. It had been rather longer.', fee: 'Mr Gianfar was woken with an invoice.' },
  umbrella: { ch: 6, how: 'crate', tag: 'UMBRELLA. Has seen weather.', ret: 'Mr Chertan has it back. He is putting a brave face on it.', fee: 'He was taken advantage of. He tells everybody. He\'s never been happier.' },
  page: { ch: 6, how: 'person', tag: 'PAGE, LAST. Do not read. You read it.', ret: 'Mrs Sulafat knows who did it. They\'re not speaking.', fee: 'Charged for an ending. The rest of us get ours free.' },
  sorry: { ch: 6, how: 'person', tag: 'APOLOGY. Unused. Some fading.', ret: 'Mrs Keid has it in her glove. She says it\'s a start.', fee: 'You charged for an apology. She\'s now owed two.' },
  echo: { ch: 7, how: 'person', tag: 'ECHO, TINNED. Echo, tinned.', ret: 'Loose in the Compiling Hall. It still says thank you now and then.', fee: 'The hall says "fifteen" at every trial. It means you.' },
  key: { ch: 7, how: 'crate', tag: 'KEY, SUITE 40. Damp.', ret: 'Mr Baten got back in. He then popped out.', fee: 'You charged a man in a dressing gown.' },
  minute: { ch: 8, how: 'crate', tag: 'MINUTE, SPARE. Best before: then.', ret: 'It went five. Mr Homam has been to the corner, and seen a tree.', fee: 'He had to stay late to account for it.' },
  name: { ch: 9, how: 'crate', tag: 'SIGNATURE. Do not leave near cheques.', ret: 'Miss Azha has it back. She only uses it for things she agrees with. It\'s hardly been out.', fee: 'She signed for it with it. Nobody is sure that counts.' },
};
const HOW = { crate: 'It was in a crate.', person: 'Somebody was holding it for you.', floor: 'It was on the floor. You stepped over it.' };

export function shelf(S) {
  return Object.entries(SHELF).map(([k, d]) => {
    const f = p => !!S.flag(`${p}_${k}`), state = f('ret') ? 'ret' : f('fee') ? 'fee' : S.item('odd_' + k) > 0 ? 'have' : 'gap', it = ITEMS_S['odd_' + k];
    const text = state === 'gap' ? `Chapter ${d.ch}. ${HOW[d.how]}` : state === 'have' ? (f('lied') ? 'You told the owner you hadn\'t seen it. It heard you.' : it.hint) : d[state];
    return { k, state, name: state === 'gap' ? 'A gap' : it.name, tag: state === 'gap' ? 'Dust, in the shape of something.' : d.tag, text, lied: f('lied') };
  });
}

const met = (S, id) => id === 'muphrid' ? S.flag('cr_met') : Object.keys(S.d.flags).some(k => S.flag(k) && k.startsWith('st_' + id));
export function conduct(S) {
  const all = shelf(S), n = s => all.filter(x => x.state === s).length;
  return { crates: S.flag('crates_whacked') || 0, returned: n('ret'), charged: n('fee'), kept: n('have'), total: all.length, lies: all.filter(x => x.lied).length,
    people: Object.keys(LOOKS_S).filter(id => met(S, id)).length, everybody: Object.keys(LOOKS_S).length,
    teas: S.meta.teas || 0, losses: Object.values(S.meta.lost || {}).reduce((a, b) => a + b, 0), heat: S.d.heat || 0 };
}

const upTo = (n, ...steps) => steps.find(([max]) => n <= max)[1];
// each line of the form: what, how much, and what the office thinks of it
export function lines(c) {
  return [
    ['Crates destroyed', c.crates, upTo(c.crates, [0, 'The crates have asked to thank you.'], [9, 'The limit is none.'], [39, 'They have your photograph up.'], [Infinity, 'They have sent a card.'])],
    ['Items returned', `${c.returned} of ${c.total}`, upTo(c.returned, [0, 'Nobody has said thank you, or why.'], [6, 'It was noticed. Don\'t let it spread.'], [c.total - 1, 'We checked for a motive.'], [Infinity, 'We are still checking for a motive.'])],
    ['Owners charged', c.charged, upTo(c.charged, [0, 'You must have forgotten.'], [3, 'Fifteen scrip each. Tidy.'], [Infinity, 'We\'d like a word about tax.'])],
    ['Owners lied to', c.lies, upTo(c.lies, [0, 'That we know of. You\'d say that.'], [2, 'To their faces.'], [Infinity, 'You\'re very good. Have you considered us?'])],
    ['Strangers heard out', `${c.people} of ${c.everybody}`, upTo(c.people, [0, 'You walked past all of them.'], [12, 'You nodded in the right places.'], [c.everybody - 1, 'You must be very tired.'], [Infinity, 'There\'s nobody left. Well done.'])],
    ['Tea drunk in fights', c.teas, upTo(c.teas, [0, 'On principle, or by accident.'], [14, 'A normal amount, for a siege.'], [39, 'We can hear you from here.'], [Infinity, 'You are now mostly tea.'])],
    ['Fights lost', c.losses, upTo(c.losses, [0, 'Were they told they could win?'], [4, 'You were already dead. It\'s fine.'], [Infinity, 'You kept getting up. It put them off.'])],
    ['Attention attracted', c.heat, upTo(c.heat, [0, 'We\'d forgotten you were coming.'], [3, 'Your file has a second page.'], [Infinity, 'Your file has its own room.'])],
  ];
}

// the first one that fits, so the rarest come first
export const VERDICTS = [
  { id: 'saint', if: c => c.returned === c.total, title: 'Suspiciously kind', text: 'Gave everything back. Asked for nothing. We have opened an investigation.' },
  { id: 'business', if: c => c.charged >= 5 && c.charged > c.returned, title: 'A going concern', text: 'Found the lost, and sold it to the losers. The Peerage has asked if you are free.' },
  { id: 'liar', if: c => c.lies >= 4, title: 'Fluent', text: 'Has never seen it. Has never seen any of them. Has a bulging coat.' },
  { id: 'joiner', if: c => c.crates >= 40, title: 'A danger to joinery', text: 'Entered every room as if the furniture had started it.' },
  { id: 'tea', if: c => c.teas >= 40, title: 'Mostly tea', text: 'Should not be tilted.' },
  { id: 'loser', if: c => c.losses >= 6, title: 'Persistent', text: 'Beaten repeatedly. Did not appear to take it in.' },
  { id: 'nobody', if: c => c.crates + c.people + c.returned + c.charged === 0, title: 'Not present', text: 'Nobody remembers you. Nothing was touched. It was the perfect crime, but there wasn\'t a crime.' },
  { id: 'kind', if: c => c.returned >= 7, title: 'Better than expected', text: 'We had expected very little. Please don\'t frame this.' },
  { id: 'shop', if: c => c.charged > 0 && c.charged >= c.returned, title: 'Reasonably priced', text: 'Has a heart. Has put a figure on it.' },
  { id: 'crates', if: c => c.crates >= 12, title: 'Handy with a stick', text: 'Not dangerous, if you aren\'t square.' },
  { id: 'fine', if: () => true, title: 'Adequate', text: 'Turned up. Was dead. Did not make it anybody else\'s problem.' },
];
export const verdict = c => VERDICTS.find(v => v.if(c));
const ENDS = { publish: 'Told everybody everything.', settle: 'Settled. Kept the heating on.', backdate: 'Won, in advance.' };
export function report(S, ending = null) {
  const c = conduct(S), v = verdict(c), h = Math.floor((S.meta.playtime || 0) / 3600), m = Math.round((S.meta.playtime || 0) / 60) % 60;
  return { final: !!ending, lines: lines(c), title: v.title, text: v.text, verdict: v.id, outcome: ending ? ENDS[ending] : 'Still at large.', time: `${h ? h + ' h ' : ''}${m} min` };
}
