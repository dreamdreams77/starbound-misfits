// Items, weapons, gems, evidence, recipes. Pure data.

export const WEAPONS = {
  w_hook: { name: 'Signal Lamp on a Hook', who: 'sirius', elem: 'kinetic', atk: 0, reach: 2.6, sockets: 2, links: [[0, 1]], desc: 'A transit signal lamp on a hooked iron pole. Holds Thuban\'s light.' },
  w_lamp_jolt: { name: 'Live-Rail Lamp', who: 'sirius', elem: 'shock', atk: 3, reach: 2.6, sockets: 2, links: [[0, 1]], desc: 'Capella wired a Rigel gem into the lamp housing. Every third hit Jolts.', every3: 'jolt' },
  w_persuader: { name: 'The Persuader', who: 'capella', elem: 'kinetic', atk: 0, reach: 2.2, sockets: 3, links: [[0, 1]], desc: 'A heavy rivet-driver. Slow, enormous hits, rivets at range. Has never lost an argument.' },
  w_frostpunch: { name: 'Pneumatic Ticket Puncher', who: 'capella', elem: 'frost', atk: 2, reach: 2.0, sockets: 2, links: [[0, 1]], desc: 'A ticket puncher with a Vega gem welded on. Every melee hit freezes the target\'s next action for a beat.', freezeHit: 1 },
  w_gauntlet: { name: 'Dented Bureau Gauntlet', who: 'antares', elem: 'kinetic', atk: 3, reach: 2.0, sockets: 2, links: [[0, 1]], desc: 'Issued to Erasers. His has a dent the shape of a door he did not go through.' },
  w_orrery: { name: 'Pocket Orrery', who: 'eta', elem: 'shock', atk: 1, reach: 2.2, sockets: 2, links: [[0, 1]], desc: 'A brass orrery on a walking stick. Two of the planets are wrong on purpose.', ranged: true },
  w_teeth: { name: 'Teeth', who: 'gomeisa', elem: 'kinetic', atk: 0, reach: 1.8, sockets: 1, links: [], desc: 'Small, white, extremely committed.' },
  w_clipboard: { name: 'Clipboard of Office', who: 'mirfak', elem: 'kinetic', atk: 2, reach: 2.4, sockets: 2, links: [[0, 1]], desc: 'Oak, brass clip, Fixed Points crest. He apologises before every swing.' },
  w_ledger: { name: 'Audit Ledger', who: 'algol', elem: 'kinetic', atk: 0, reach: 6.5, ranged: true, sockets: 1, links: [], desc: 'A ledger to block with and a fountain pen flicked from range.' },
};

export const GEMS = {
  g_vega: { name: 'Vega gem', elem: 'frost', desc: 'Frost. Chills: AP refills slower. Freezes water.', burst: 'Frost Burst' },
  g_antares: { name: 'Antares gem', elem: 'ember', desc: 'Ember. Burns. Ignites oil.', burst: 'Ember Burst' },
  g_rigel: { name: 'Rigel gem', elem: 'shock', desc: 'Shock. Jolts. Arcs through water and sludge.', burst: 'Arc Burst' },
  g_mira: { name: 'Mira gem', elem: 'variable', desc: 'Variable. Changes element every few seconds.', burst: 'Flicker Burst' },
};

// Linked-socket synergies (order-independent).
export const SYNERGY = {
  'g_antares|g_vega': { name: 'Thermal Shock', desc: 'Burst explodes harder on targets standing in water, oil or sludge.' },
  'g_rigel|g_vega': { name: 'Cold Circuit', desc: 'Shock on a Chilled target freezes it solid for 2 s.' },
  'g_antares|g_rigel': { name: 'Arc Flash', desc: 'Burst ignites and Jolts everything near the target.' },
};

export const ITEMS = {
  // consumables
  tea: { name: 'Healing tea', kind: 'use', price: 6, desc: 'Mrs Gacrux\'s. Restores 45% health. After six in one fight, a good deal less. Tastes of the urn. Not the tea urn.' },
  salts: { name: 'Smelling salts', kind: 'use', price: 10, desc: 'Gets someone back on their feet with 40% health and a list of complaints.' },
  firebomb: { name: 'Lamp-oil firebomb', kind: 'use', desc: 'Thrown. Ember damage and spills burning oil. Strictly forbidden on trains, which is where everyone needs one.' },
  skeleton_key: { name: 'Skeleton key (temporary)', kind: 'key', desc: 'Forged from Redacted Dust. Opens one lock, then forgets how.' },
  star_shard: { name: 'Star-Shard', kind: 'rare', desc: 'A splinter of a real star. Keeps a memory intact, or pays for rewriting a record.' },
  anchor: { name: 'Anchor Beacon', kind: 'key', desc: 'Holds a fading room in place. You have fewer than you need.' },
  // materials
  brass: { name: 'Brass fittings', kind: 'mat', desc: 'Off a dead Automaton. It had been promised a chair.' },
  paper: { name: 'Ledger paper', kind: 'mat', desc: 'Good for forging. Moths like it.' },
  silk: { name: 'Moth silk', kind: 'mat', desc: 'Flammable. Very. Nobody has told the moths.' },
  oil: { name: 'Lamp oil', kind: 'mat', desc: 'From the depot. The last man to smoke near it is also in the depot, broadly speaking.' },
  // junk for jury-rigging
  j_puncher: { name: 'Pneumatic ticket puncher', kind: 'junk', desc: 'Jammed. Nobody has asked with what. Capella says it has potential.' },
  j_lamp: { name: 'Spare lamp housing', kind: 'junk', desc: 'Fits Sirius\'s pole.' },
  // lost property (side quest)
  lost_glove: { name: 'One kid glove', kind: 'lost', owner: 'gacrux', desc: 'Left hand. Embroidered "G".' },
  lost_photo: { name: 'Water-stained photograph', kind: 'lost', owner: 'zaurak', desc: 'A young clerk at a desk. The same desk.' },
  lost_ticket: { name: 'Return ticket, never used', kind: 'lost', owner: 'fomalhaut', desc: 'Melbourne, Flinders Street. Return.' },
  lost_ring: { name: 'Cellist\'s ring', kind: 'lost', owner: 'antares', desc: 'Engraved inside: "R. to A., for the second place."' },
  // key items
  briefcase: { name: 'Locked briefcase', kind: 'key', desc: 'Chained to your wrist. Warm.' },
  receipt: { name: 'A folded receipt', kind: 'key', desc: 'Sirius has no idea where it came from. It lists, in his own handwriting, everything that happens next.' },
  coat: { name: 'Sirius\'s spare coat', kind: 'key', desc: 'Old, warm, full of other people\'s things.' },
};

// Evidence: physical documents for the Clue Board and Duels.
export const EVIDENCE = {
  ev_return: { name: 'Thuban\'s tax return', text: 'Annual return of the star THUBAN, declared extinct 300 years ago. Schedule of dependants includes: MIRA (10), PUP (9), and a borough called SALTMARCH.' },
  ev_tag: { name: 'Luggage tag: UNCLAIMED', text: 'Tied to Under-Secretary Sadalsuud\'s wrist. "Unclaimed baggage. Errata. Do not open." Signed in someone else\'s hand.' },
  ev_fare: { name: 'Mira\'s fare stub', text: 'Child single, 11:52. PAID. Stamped by Conductor Fomalhaut, who stamps everything twice.' },
  ev_invoice: { name: 'Repossession invoice', text: 'Gienah\'s invoice. Item: one child, fare unpaid. Dated before the 11:52 had arrived.' },
  ev_roster: { name: 'Duty roster, Cold Winter', text: 'Inspector Zubeneschamali, Platform Omega gate. Shift begins 06:00, Year of the Cold Winter. End of shift: (blank). Relieved by: (blank).' },
  ev_order12: { name: 'Standing Order 12', text: 'Where a gate officer\'s shift has not been formally ended, he shall be relieved by the next clerk on duty in the Terminal register.' },
  ev_register: { name: 'Terminal clerk register', text: 'Last clerk on duty, never formally signed off: SIRIUS, transit clerk. Note in margin: "knee".' },
  ev_lunch: { name: 'Disputed lunch receipt', text: 'Two lunches, one bill. Signed off by Z. ZUBENELGENUBI, Accounts, as "overtime, gate". Never paid.' },
  ev_warrant: { name: 'Eviction warrant', text: 'Audit Division warrant. Authorises the seizure of "all persons not on the Registry". Unsigned by any Registrar.' },
  ev_reservation: { name: 'Restaurant reservation book', text: 'Terminal dining room, 61 years ago: "Table for two, first class. A. and R. Standing booking." Only one cover ever charged.' },
  ev_code: { name: 'Numbers Station Polaris transcript', text: '"Seven. Seven. Bearing north. The Plough points home." Repeated twice.' },
  ev_permit: { name: 'Apocalypse permit (unsigned)', text: 'Form 31-C: Permit for the Ending of All Things. Section 4 (Maintenance Window): blank.' },
};

// Clue Board: combining two documents exposes a contradiction.
export const CONTRADICTIONS = {
  c_relief: { a: 'ev_roster', b: 'ev_order12', name: 'The shift that never ended', text: 'Inspector Zubeneschamali\'s shift began in the Cold Winter and was never ended. Standing Order 12 says he must be relieved by the next clerk on duty.' },
  c_relief2: { a: 'c_relief', b: 'ev_register', name: 'The next clerk on duty is Sirius', text: 'The register shows Sirius as the last clerk never signed off. Under Standing Order 12, Sirius is the relief. The gate is his.' },
  c_misfiled: { a: 'ev_tag', b: 'ev_return', name: 'The misfiled corpse', text: 'Sadalsuud was tagged as unclaimed baggage by someone else, while carrying a return that proves an "extinct" star is alive. He was smuggling it, and someone filed him to hide it.' },
  c_predated: { a: 'ev_invoice', b: 'ev_fare', name: 'An invoice for a paid fare', text: 'Gienah\'s invoice was raised before the train arrived, for a fare that was paid on board. The debt was invented.' },
};

export const RECIPES = {
  r_tea: { name: 'Healing tea', needs: { paper: 0 }, scrip: 6, makes: { tea: 1 }, desc: 'Buy from Mrs Gacrux, or brew at a bench for 6 Scrip.' },
  r_firebomb: { name: 'Lamp-oil firebomb', needs: { oil: 1, silk: 1 }, makes: { firebomb: 1 }, desc: 'Oil and moth silk. Don\'t ask Capella how she knows.' },
  r_key: { name: 'Skeleton key', needs: {}, dust: 3, makes: { skeleton_key: 1 }, desc: 'Forge from 3 Redacted Dust.' },
  r_salts: { name: 'Smelling salts', needs: { paper: 1, oil: 1 }, makes: { salts: 1 }, desc: 'Burnt ledger paper and lamp oil. Revolting. Effective.' },
  r_frostpunch: { name: 'Jury-rig: Pneumatic Ticket Puncher', needs: { j_puncher: 1, brass: 2 }, gem: 'g_vega', weapon: 'w_frostpunch', desc: 'Weld a Vega gem onto the puncher. Uses up a Vega gem.' },
  r_lampjolt: { name: 'Jury-rig: Live-Rail Lamp', needs: { j_lamp: 1, brass: 1 }, gem: 'g_rigel', weapon: 'w_lamp_jolt', desc: 'Wire a Rigel gem into a spare lamp housing. Uses up a Rigel gem.' },
};
