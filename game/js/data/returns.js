// Going back to Deneb, Penumbra and Kiln on the Long Exposure: word has got round. Each person says their piece once for each
// stretch of the story, then goes back to whatever they usually say. Same rules as ever: nobody knows they are funny, and
// nobody is funny about Saltmarch.
const STAGE = { act2: 'flag:act2 & !flag:r_chosen', after: 'flag:r_chosen & !flag:act3', last: 'flag:act3 & !flag:cm_polaris_done' };
const HOME = 'flag:saltmarch_restored', SHUT = 'flag:saltmarch_sealed';
// A line is [who, what] or [who, what, only if]. The same person can have two versions of a stage, with a condition on the stage.
const said = (id, who, stages) => stages.flatMap(([stage, lines, only]) => {
  const seen = `back_${id}_${stage}`, now = `${STAGE[stage]}${only ? ' & ' + only : ''} & !flag:${seen}`;
  return [...lines.map(l => Array.isArray(l) ? { if: now + (l[2] ? ' & ' + l[2] : ''), s: l[0], t: l[1] } : { if: now, s: who, t: l }), { if: now, fx: [['flag', seen]], end: true }];
});

export const DLG_R = {
  // ---------------- Deneb ----------------
  menkar_talk: said('menkar', 'menkar', [
    ['act2', ['You left on the night freight and have come back on something else. It isn\'t on the board. I have written it down as weather.', 'There has been an enquiry about a missing locomotive. I said that nothing arrives at this station without my knowing. ~It is the best lie I have ever told, and I can\'t put it in the log.']],
    ['after', ['Somebody asked me for the Saltmarch timetable. I have it. I was told to burn it, three hundred and thirty-nine years ago.', '~I put it in a drawer and said it was pending.']],
    ['last', ['They say the year ends at midnight, and everything with it. The 11:52 is due eight minutes before.', 'It will be late. ~I have never looked forward to it so much.']],
  ]),
  gacrux_talk: said('gacrux', 'gacrux', [
    ['act2', ['You\'ve trodden ash all the way in from Platform 2. I\'m not complaining. ~I just like to know who I\'m sweeping up.']],
    ['after', ['Two gentlemen from the Registry came asking after you. Lovely shoes. I\'d just done the stairs.', '~They\'re in the mortuary. ~It\'s only bruises. It was the nearest bed.']],
    ['last', ['If it all stops tonight, I\'m not doing the floors.', '~I\'ve done them.']],
  ]),
  zaurak_talk: said('zaurak', 'zaurak', [
    ['act2', ['Name.', ['sirius', 'Sirius. I\'ve been away.'], 'I know. I have your form here. I fill one in every time you leave.', '~It saves a rush.']],
    ['after', ['I\'ve had to open a new book. People keep coming to the desk and giving their address as Saltmarch.', 'I asked the first one how to spell it. He spelled it. ~I hadn\'t heard anybody do that in a long time.']],
    ['last', ['Next of kin. I do have to ask.', ['sirius', 'A brother. Put him down.'], ['n', 'Zaurak writes it over the hole in the page, slowly, in his best hand. It fits. He doesn\'t say "next".']]],
  ]),
  fom_talk: said('fom', 'fomalhaut', [
    ['act2', ['Goes all right, this engine. Pinched, they tell me.', 'Mate, I\'m a conductor. I don\'t ask where a train\'s been. ~I ask if it\'s got a ticket.']],
    ['after', ['Strewth. You\'ve got a face like a dropped pie. Sit down before you fall down.', 'I\'ll make you a cuppa and not ask about it. ~That\'s two services.']],
    ['last', ['End of everything at midnight, they reckon. I knock off at eleven.', ['algol', 'You did say you wouldn\'t do a double shift.'], 'Put it in your receipts, did you?', ['algol', '~Twice.']]],
  ]),
  hamal_talk: said('hamal', 'hamal', [
    ['act2', ['You look thin. Well, you look dead. ~But you look thin with it.']],
    ['last', ['I\'ve had a lot of people today wanting their last cup of tea. I said, you had that already, love. ~That\'s how you got in.']],
  ]),
  passenger2: said('queue', 'passenger', [
    ['act2', ['You\'re back! You\'ve missed a lot. We moved up.', '~Two. We\'re trying not to let it change us.']],
    ['after', ['A man tried to push in front. He said he had a train to catch. I said, sir, ~look at the rest of us.']],
    ['last', ['They say it all shuts at midnight. I said that\'s all right, we\'re nearly at the front.', '~I did ask what it\'s a queue for. Nobody near me knows. They\'re asking further up.']],
  ]),
  mira_lp: said('mira', 'mira', [
    ['after', ['I had the one with the lighthouse again. The light was going round the right way.', 'Mum was in it. She said my tea was getting cold. ~It was ever so nice to be told off.'], HOME],
    ['after', ['I tried to draw my house and I couldn\'t do the windows. Mr Zaurak did them for me. He said he was only guessing.', ['n', 'They are very good windows.']], SHUT],
    ['last', ['Mr Zaurak has crossed out the bit about three hundred years. He says he can\'t read his own writing.', ['n', 'Across the hall, Zaurak is looking very hard at a stapler.']]],
  ]),
  // ---------------- Penumbra ----------------
  p_vela: said('vela', 'vela', [
    ['act2', ['I had a man in, wanting a map of a wood that was never planted. I said, which one.', '~He sat down for a bit.']],
    ['after', ['I can\'t sell my Saltmarch things any more. They\'ve stopped being maps of nowhere.', 'I\'ve never been so pleased to lose stock.'], HOME],
    ['after', ['People come and ask for Saltmarch. I tell them it isn\'t for sale. ~I keep it at the front, though. Where it gets the light.'], SHUT],
    ['last', ['I\'m doing a map of here.', ['algol', 'We are here.'], 'I know. ~I want to be ready if it\'s stock by the morning.']],
  ]),
  p_canopus: said('canopus', 'canopus', [
    ['act2', ['You\'ve come back. That\'s there and back. ~That\'s a two.', ['n', 'He gets out his receipt book, finds the page, and stands looking at it.'], '~How do you spell it?'], 'flag:met_canopus'],
    ['after', ['The compass has gone off me. Eleven years, and this morning it swung round. I feel marvellous. I\'ve taken on a lad.', ['n', 'The needle is pointing at the lad.'], '~He\'s very keen.'], 'flag:met_canopus'],
    ['last', ['Everybody wants to know where they should be at midnight. I\'ve been sending them here.', ['capella', 'Is it safe here?', 'party:capella'], 'It\'s a Scrip a head. ~I don\'t expect complaints.'], 'flag:met_canopus'],
  ]),
  p_tonic: said('tonic', 'tonic', [
    ['act2', ['Had a lady bring a bottle back. She said it made her remember everything. I said, madam, that\'s a fault.', '~She wouldn\'t take the refund. She wanted another one.']],
    ['after', ['Trade\'s shocking. People have started remembering things for nothing.', 'I remembered my own name this morning. ~It isn\'t Ankaa. ~I\'ve got four hundred labels.']],
    ['last', ['All Wednesdays half price. ~As there won\'t be one.']],
  ]),
  p_hawker1: said('hawker', 'hawker', [
    ['act2', ['Genuine engine parts! Fell off the back of a locomotive! ~So did the driver!']],
    ['after', ['Wreaths! Nearly new! Family changed their mind! ~So did he!']],
    ['last', ['Forgetting! Last few jars! The Pleiades has stopped making it! ~I can\'t tell you what I paid for these! ~I\'ve had one!']],
  ]),
  p_fom: said('fom_p', 'fomalhaut', [
    ['act2', ['Same pie stall. Same bloke. Same pies.', '~New partner.']],
    ['last', ['Pie bloke\'s shut. Sign says BACK IN FIVE MINUTES. ~It\'s on the oven.']],
  ]),
  p_mira: said('mira_p', 'mira', [
    ['after', ['Vela let me hold the map again. My dot\'s still wet.', '~There\'s another one next to it now. Somebody\'s come home.'], HOME],
    ['after', ['Vela let me hold the map again. My dot\'s still wet. ~I blow on the others, in case it helps.'], SHUT],
  ]),
  // ---------------- Kiln ----------------
  k_nashira: said('nashira', 'nashira', [
    ['act2', ['Thirty years of letters you owe me, Capella Tyl. I\'ll settle for the spanner.', ['capella', 'I\'ve still got it.'], 'I can see that. ~There\'s hair on it.'], 'party:capella'],
    ['after', ['You\'ve brought her back in one piece. She\'s not said a word since she got off the train. I\'ve known her thirty years.', '~I\'ve put the kettle on and hidden the hammers.'], 'party:capella'],
    ['after', ['I heard about Capella. She\'ll be on a picket somewhere, telling them they\'re holding the banner wrong.', 'They will be, and all.'], '!party:capella'],
    ['last', ['The books close at midnight, so we\'ve put our claim in. Three hundred years of overtime, with interest.', 'If there\'s no tomorrow, they don\'t have to pay it. ~I said to the lads, that\'s the first time they\'ve ever come up with a proper plan.']],
  ]),
  k_striker1: said('striker1', 'striker', [
    ['act2', ['They gave us a day off. First one there\'s been. I didn\'t know what you do with it.', '~So I came and stood here.']],
    ['last', ['If everything stops at midnight, I\'m on time and a half. ~I checked.']],
  ]),
  k_striker2: said('striker2', 'striker', [
    ['after', ['There\'s a new verse. It\'s about you lot. It isn\'t accurate, but it scans.', ['algol', 'What does it say about me?'], '~"And another man."']],
    ['last', ['We\'re singing it straight through tonight. Every verse. We started at ten so they\'ll all be in by midnight.', 'Nobody\'s going to be halfway through a name when it stops.']],
  ]),
  k_widow: said('widow', 'widow', [
    ['after', ['I stand by the stop lever most mornings. It\'s been off for a good while now.', 'I like to check.']],
  ]),
  k_fom: said('fom_k', 'fomalhaut', [
    ['act2', ['They\'ve let me sit inside the picket. I\'m honorary. I had to drink a cup of the tea.', '~That\'s not an honour, mate. That\'s an inquest.']],
    ['last', ['I\'m absolutely cactus. Nine stops, three centuries and a wave that wouldn\'t go back in.', 'Lie down, they said, you\'ve earned it. ~Mate, I know what happens to people who lie down round here.']],
  ]),
};
