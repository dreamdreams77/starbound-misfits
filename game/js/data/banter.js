// What the party says once you've finished talking to a stranger. One remark a conversation, from whoever's there and has said least lately;
// talk to the stranger again and somebody else has a go. A remark is { if, hot, say: [[who, line], ...] }; 'n' is narration, and needs `who` for whose it is.
const COMPANIONS = new Set(['capella', 'algol', 'mirfak', 'antares', 'eta', 'gomeisa']);
const say = (...say) => ({ say }), when = (cond, ...say) => ({ if: cond, say }), dog = (t, more = {}) => ({ who: 'gomeisa', say: [['n', t]], ...more });
// for somebody who wants a thing back: what's said before, and after each way it can go
const over = (thing, { first = [], ret = [], fee = [], lied = [] }) => [
  ...ret.map(r => ({ ...r, if: `flag:ret_${thing}`, hot: true })), ...fee.map(r => ({ ...r, if: `flag:fee_${thing}`, hot: true })),
  ...lied.map(r => ({ ...r, if: `flag:lied_${thing} & !flag:done_${thing}`, hot: true })), ...first.map(r => ({ ...r, if: `!flag:done_${thing} & !flag:lied_${thing}` })),
];

export const BANTER = {
  // ---------------- 1 ----------------
  st_nihal: [
    say(['capella', 'I left a spanner on a tram once. ~I still think about that spanner.'], ['sirius', 'You could ask her.'], ['capella', 'What if it\'s happy?']),
    say(['algol', 'I handed in an hour, once. I have the receipt.'], ['sirius', 'Did you get it back?'], ['algol', 'I got the receipt back.']),
  ],
  st_sheratan: [
    when('flag:st_sheratan_done', ['algol', 'He gave up his ticket and kept his place. ~There isn\'t a form for that. I\'ve looked.']),
    when('flag:st_sheratan_done', ['capella', 'I\'d have gone to the front and asked.'], ['sirius', 'Asked what?'], ['capella', '...Yeah. All right.']),
    when('!flag:st_sheratan_done', ['capella', 'You could\'ve held his place. It\'s only standing. ~You\'re good at standing.']),
  ],
  st_furud: [
    say(['algol', 'His inspection reports are immaculate. ~They are all in the past tense.']),
    say(['capella', 'He signed off my forklift.'], ['sirius', 'You haven\'t got a forklift.'], ['capella', 'No. ~Not now.']),
  ],
  // ---------------- 2 ----------------
  st_cursa: [
    when('flag:st_cursa_done', ['capella', 'You\'ve bought a bit of paper.'], ['sirius', 'It\'s a map.'], ['capella', 'Go on, then. Where are we?'], ['n', 'You look. ~You both look for quite a long time.']),
    when('flag:st_cursa_done', ['algol', 'I checked it against the Registry\'s own survey. Theirs has a coffee ring on it. ~His is the more reliable.']),
    when('!flag:st_cursa_done', ['capella', 'I liked the small war.']),
  ],
  st_algieba: [
    say(['capella', 'What did she put on the card?'], ['sirius', 'My name. And "beloved", with a question mark.']),
    say(['algol', 'Twelve scrip to throw herself on something. ~I asked if there was a rate for leaning.']),
  ],
  st_chertan: [
    when('!flag:st_chertan2', ['capella', 'He can have my knee.']),
    when('!flag:st_chertan2', ['algol', 'I offered him a form for loss of earnings. He\'s never had a job. ~He was thrilled.']),
    when('flag:st_chertan2', ['capella', 'I found his glove.'], ['sirius', 'Did you give it back?'], ['capella', 'I\'m not a monster. ~I kicked it down a drain.']),
  ],
  // ---------------- 3 ----------------
  st_thabit: over('boot', {
    first: [say(['capella', 'I\'ve got a left boot.'], ['sirius', 'You\'re wearing it.'], ['capella', 'I said I\'d got one. I didn\'t say he could have it.']), say(['algol', 'The crate was marked PAIR. The crate has perjured itself.']), say(['mirfak', 'I gave him one of my socks. He\'s put it on the wrong foot. ~I didn\'t like to say.'])],
    ret: [say(['capella', 'That was nice of you.'], ['sirius', 'It was only a boot.'], ['capella', 'I know. ~Don\'t make a thing of it.']), say(['algol', 'For the file: one boot, returned, no charge. ~They\'ll think I\'ve made it up.'])],
    fee: [say(['capella', 'You made him hop.'], ['sirius', 'He offered.'], ['capella', 'He did not offer.']), say(['mirfak', 'We used to do that. At work. ~We had a target for it.'])],
    lied: [say(['algol', 'You said "What boot?" It\'s sticking out of your bag. ~He could read the size.']), say(['capella', 'He\'s got one foot in a puddle, Sirius.'])],
  }),
  st_arneb: over('medal', {
    first: [say(['capella', 'My dad worked with a man like that. They retired him on the Friday. ~He was in on the Monday. Nobody could face telling him twice.']), say(['mirfak', 'I had a certificate for attendance. It was for somebody else. ~I\'ve still got it up.'])],
    ret: [say(['capella', 'He\'s got his coat on.'], ['sirius', 'He\'s not going anywhere.'], ['capella', 'No. ~But he\'s got it on.']), say(['algol', 'Never missed a day. I went back and checked. ~It\'s true. It\'s a horrible thing to read.'])],
    fee: [say(['capella', 'You charged a man for turning up.'], ['n', 'She doesn\'t say anything else until the next corner. ~Then she says it again.']), say(['mirfak', 'He gave me the receipt to look after. ~He wants it with him. At the end.'])],
    lied: [say(['capella', 'A button.'], ['sirius', 'It\'s round.'], ['capella', 'It\'s got his NAME on it.']), say(['algol', 'I have written "button" in the file. ~I\'ve written it very faintly.'])],
  }),
  cr_inspector: [
    say(['capella', 'I MAKE crates. ~I\'ve never once been asked how they feel.']),
    say(['algol', 'There is no Crate Department. I know every department. ~I\'ll have to ask him who he thinks he works for. Gently.']),
    say(['mirfak', 'He said I had kind corners. ~I don\'t know what to do with that.']),
  ],
  // ---------------- 4 ----------------
  st_alkes: over('queue', {
    first: [say(['algol', 'I admire her.'], ['sirius', 'She\'s served one person.'], ['algol', 'Correctly.']), say(['mirfak', 'I said I was number two. Just to be nice. She asked to see my ticket. ~I had to run.']), say(['capella', 'I could shout "three" from round the corner.'], ['sirius', 'It\'d kill her.'], ['capella', 'I could shout it softly.'])],
    ret: [say(['algol', 'Did you see that? She stamped it square. ~Excuse me. I\'ve something in my eye. It\'s a procedure.']), say(['mirfak', 'She smiled! I think it was at me. ~It might have been at the queue.'])],
    fee: [say(['algol', 'You have corrupted the only honest counter in the building. ~It took you under a minute. I timed it.']), say(['capella', 'She wrote it on her hand.'], ['sirius', 'It\'ll wash off.'], ['capella', 'She\'s not going to wash it, is she?'])],
    lied: [say(['algol', 'It was a two, Sirius.'], ['sirius', 'It looked like a six.'], ['algol', 'I\'ve seen you read a timetable in the dark.']), say(['mirfak', 'I nearly told her. I had to bite my sleeve.'])],
  }),
  st_praecipua: [
    say(['capella', 'He\'d be good on a roof. ~For pigeons.']),
    say(['mirfak', 'I was an understudy once. For a door. ~It was a small office.']),
    say(['algol', 'Regret I am quite well.'], ['n', 'He says it again, trying it with a different word underlined. ~It gets worse each time.']),
  ],
  st_muscida: over('tuesday', {
    first: [say(['algol', 'I lose a few hours every three days. I\'ve never thought of putting up a notice. ~I\'d only see it and wonder who wrote it.']), say(['capella', 'If somebody fed the cat, she was there.'], ['sirius', 'I wasn\'t going to say.']), say(['mirfak', 'I\'ve got a spare Sunday. I didn\'t use it. ~I just sort of stood in it.'])],
    ret: [say(['algol', 'She had an egg.'], ['sirius', 'It was a nice egg.'], ['algol', '~I\'d settle for an egg.']), say(['capella', 'I hope I\'m singing in mine.'])],
    fee: [say(['algol', 'You sold a woman her own Tuesday. I had to look up what that is. ~It\'s Tuesday. There\'s nothing worse listed.']), say(['mirfak', 'We\'d have done it by the hour. ~I\'m not helping, am I?'])],
    lied: [say(['algol', 'Jam.'], ['sirius', 'It could be jam.'], ['algol', 'She asked you what day it was, and you\'d got it in your bag.']), say(['capella', 'It\'s started singing in there. ~You\'re going to have to cough.'])],
  }),
  // ---------------- 5 ----------------
  st_nihal_w: [
    say(['algol', 'She underlines with a ruler. ~I\'ve asked what she\'s doing after the end of the universe.']),
    say(['capella', 'I asked her about a spanner I left on a tram.'], ['sirius', 'And?'], ['capella', 'She said, "Describe it," and I couldn\'t. ~I went all hot.']),
    say(['mirfak', 'She looked at me and wrote "unclaimed". ~It isn\'t rude. I checked. It\'s just a column.']),
    say(['eta', 'I lost a third of an observatory. She asked me which third.']),
  ],
  st_zosma: over('map', {
    first: [say(['eta', 'She\'s navigating by a church that never existed. I\'ve known astronomers do worse. ~I\'ve known them get a chair for it.']), say(['capella', 'Twelve of them. All looking for each other. ~That\'s not lost, that\'s a dance.']), say(['algol', 'I asked where they were heading. She said "back". ~I said, "To where?" She\'s had to sit down.'])],
    ret: [say(['eta', 'She\'s right, you know. I checked the bearing. ~We are in the middle of nothing.']), say(['capella', 'You did a nice thing with a blank bit of paper.'], ['sirius', 'It wasn\'t much.'], ['capella', 'It was literally nothing. ~It\'s the best present I\'ve ever seen.'])],
    fee: [say(['algol', 'You acquired it for less than nothing, and sold it for fifteen. ~The Peerage would like to meet you.']), say(['eta', 'Fifteen scrip for no information. ~That\'s about what I was paid.'])],
    lied: [say(['capella', 'A napkin.'], ['sirius', 'It\'s absorbent.'], ['capella', 'So\'s she. She believed you.']), say(['mirfak', 'I\'ve wiped my mouth on it. So it isn\'t a lie. ~I was trying to help.'])],
  }),
  st_rasalas: over('teeth', {
    first: [say(['capella', 'Mmf.'], ['sirius', 'Don\'t.'], ['capella', 'I wasn\'t. I\'ve got a biscuit.']), say(['eta', 'He pointed at a tree and then at you and then fell over. ~It\'s clearer than most papers.']), say(['mirfak', 'I nodded. I always nod. ~I\'ve agreed to something, haven\'t I?'])],
    ret: [say(['eta', 'Nine years with one warning, and it was about last time. ~Welcome to science.']), say(['capella', 'He\'s got a lovely speaking voice.'], ['sirius', 'He has.'], ['capella', 'Shame about all of it.'])],
    fee: [say(['mirfak', 'He called you a horrible man.'], ['sirius', 'I heard.'], ['mirfak', 'I think he\'d been saving that for the tree.']), say(['algol', 'You charged him to speak, and he used it to complain. ~That is the most honest transaction I have ever witnessed.'])],
    lied: [say(['capella', 'You\'ve got your own teeth, Sirius.'], ['sirius', 'I like to have spares.'], ['capella', 'They\'re still smiling at him.']), say(['eta', 'You\'ve a second set of teeth in your coat. ~I\'ve decided not to be curious.'])],
  }),
  st_gianfar: over('clock', {
    first: [say(['capella', 'He looks so peaceful.'], ['sirius', 'We could wake him.'], ['capella', 'You do it. ~I don\'t want to be the first thing he sees.']), say(['algol', 'Five minutes from when? ~It doesn\'t say. It\'s a very badly drafted note. It may be binding.']), say(['eta', 'There\'s moss on him. It\'s on the north side. ~He\'s the most useful man in this wood.'])],
    ret: [say(['eta', 'He asked if it was any good.'], ['sirius', 'I said bits.'], ['eta', 'Aye. ~That\'s about what the data shows.']), say(['mirfak', 'He thanked me. I didn\'t do anything. ~I said, "Any time." I shouldn\'t have said that to him.']), say(['capella', 'He asked if he\'d missed it. ~I said, "Missed what?" and he said, "That\'s what I said."'])],
    fee: [say(['algol', 'An invoice, on waking. ~I\'ve had that dream.']), say(['capella', 'He slept through his whole life and you gave him a bill for it.'], ['sirius', 'It was only fifteen.'], ['capella', 'It was only five minutes!'])],
    lied: [say(['algol', 'You have put "let him sleep" as a reason. ~I\'ve nothing against it. I\'d just like it kept away from my file.']), say(['mirfak', 'I think you were right to leave him. ~I think. Can we go a bit faster?']), say(['eta', 'You\'ll be back to wake him, though.'], ['sirius', 'In five minutes.'], ['eta', '...I see how it happens.'])],
  }),
  cr_inspector2: [
    say(['capella', 'He\'s put himself in the wrong way up. ~I wasn\'t going to be the one to tell him.']),
    say(['algol', 'I looked for his department again. I found a memo. It says the Crate Department was closed, and everything in it was put in a crate. ~I haven\'t shown him.']),
    say(['mirfak', 'I asked if there was room for one more. ~I was joking. He moved over.']),
    say(['eta', 'Until you lift the lid, he\'s both delivered and not. ~There\'s no lid. He\'s just a man in a box.']),
  ],
  // ---------------- 6 ----------------
  st_errai: [
    say(['algol', 'I\'ve read four of these. I thought they were experimental.']),
    say(['mirfak', 'I\'ve got one of his. I\'ve been telling everybody the vicar gets away with it. ~He doesn\'t, does he?']),
    say(['capella', 'I always read the last page first.'], ['sirius', 'Why?'], ['capella', 'So I know who not to get fond of.']),
    say(['antares', 'I had always assumed they got home. ~I would like to go on assuming it.']),
    say(['eta', 'He\'s taken the conclusions out of the journals as well. ~Nobody\'s written in.']),
    dog('Gomeisa has the corner of a page in his mouth. ~He looks like somebody who knows who did it.'),
  ],
  st_kuma: [
    say(['antares', 'I asked if there was one from me.'], ['sirius', 'Was there?'], ['antares', 'A drawer. ~She said I\'d never put who they were to.']),
    say(['algol', 'There\'s one to me. It\'s from me. ~I\'ve asked her to hold on to it.']),
    say(['capella', 'I\'ve never not sent one. ~I\'ve had some very short replies.']),
    say(['mirfak', 'Mine are all apologies. She\'s got a trolley for them. ~I said sorry about the trolley.']),
    dog('Gomeisa sits down in front of one of the shelves, quite low down, and won\'t be moved. ~Mrs Kuma puts a cushion there.'),
  ],
  // ---------------- 7 ----------------
  st_chertan_s: over('umbrella', {
    first: [say(['capella', 'He\'s told me about that umbrella four times. There was a duck. ~I\'m starting to miss it.']), say(['eta', 'The rain\'s going up. An umbrella would only fill. ~He\'s better off, and I\'ll not be the one to tell him.']), say(['antares', 'Let him have it, Sirius. It\'s a small sorrow. ~There\'s room for one of those here.'])],
    ret: [say(['capella', 'You\'ve ruined his week.'], ['sirius', 'I gave him his umbrella.'], ['capella', 'He\'d got sandwiches out of that umbrella.']), say(['algol', 'The first man I have ever seen receive his own property as a blow.'])],
    fee: [say(['capella', 'He\'s so happy. You robbed him, and he\'s so happy.'], ['sirius', 'I don\'t know how I feel about it.'], ['capella', 'Fifteen scrip better off, is how.']), say(['algol', 'He has asked me for a crime number. ~He\'d like a long one.'])],
    lied: [say(['eta', 'You kept his umbrella and told him to keep his grief. ~I can\'t find the hole in that.']), say(['capella', 'It keeps trying to go up. In your bag. ~People think you\'re excited.'])],
  }),
  st_tureis: [
    say(['capella', 'He gave you a tenner.'], ['sirius', 'I know.'], ['capella', 'So when do you give it him?'], ['n', 'You put your hand in your pocket, and take it out again.']),
    say(['eta', 'The causality\'s sound. It\'s his marriage I\'m worried about.']),
    say(['algol', 'I\'m in the back of that photograph. I\'m looking at my watch. ~I haven\'t got a watch.']),
    say(['mirfak', 'He said goodbye to me, so I said goodbye, and then he said, "Who are you?" ~I\'ve had whole friendships like that.']),
    dog('Gomeisa wags at him, stops, and starts again from the other end.'),
  ],
  st_alya: [
    say(['eta', 'Sound doesn\'t keep in a tin.'], ['n', '"In a tin," says the tin.'], ['eta', '...I\'ll not be writing that one up.']),
    say(['capella', 'I said something rude to it. ~It said it back. It was better.']),
    say(['antares', 'She puts the names back. ~That\'s a kind thing to do, and she does it as if it were nothing.']),
  ],
  // ---------------- 8 ----------------
  st_sulafat: over('page', {
    first: [say(['algol', 'It is the butler.'], ['sirius', 'He was shot.'], ['algol', 'That is exactly what he\'d want you to think.']), say(['capella', 'Forty years on one book. ~I\'ve been halfway through a sandwich that long.']), say(['eta', 'She\'s a suspect list with nine columns. She\'s ruled out gravity. ~I\'d work with her.'])],
    ret: [say(['algol', 'The narrator.'], ['sirius', 'Yes.'], ['algol', 'So everything we\'ve been told is only what he... ~I need to go through my notes.']), say(['capella', 'She\'s started it again. Now she\'s on his case. ~He doesn\'t stand a chance.'])],
    fee: [say(['eta', 'You put the conclusion behind a paywall. ~I\'ve blown up buildings for less.']), say(['capella', 'Chapter nine.'], ['sirius', 'What about it?'], ['capella', 'It doesn\'t end well for you in chapter nine.'])],
    lied: [say(['algol', 'You told her it was the butler.'], ['sirius', 'It\'s probably the butler.'], ['algol', 'You\'ve READ it.']), say(['antares', 'You might let her have it. ~One does like to know. I\'m told.'])],
  }),
  st_baten: over('key', {
    first: [say(['capella', 'I could have that door off in ten seconds.'], ['sirius', 'He\'d have to pay for the door.'], ['capella', 'He\'d have a room, though.'], ['sirius', 'He\'d have a hole.']), say(['algol', 'He can\'t prove who he is without his papers, and he can\'t reach his papers without proving who he is. ~It\'s beautiful. I\'m sorry. I know he\'s cold.']), dog('Gomeisa has brought him a slipper. ~It isn\'t his. He\'s put it on.')],
    ret: [say(['capella', 'Did you hear a door just then?'], ['sirius', 'No.'], ['capella', '...No. ~Nor did I.']), say(['eta', 'Same man, same door, same bottles. If he expects a different result, that\'s not hope. ~That\'s hospitality.'])],
    fee: [say(['algol', 'Where was he keeping it?'], ['sirius', 'I didn\'t ask.'], ['algol', 'I have to put something.']), say(['capella', 'He\'d got one thing on, Sirius. ~One.'])],
    lied: [say(['capella', 'He\'s asked everybody here for his key, and he asked YOU, and you\'ve got it.'], ['sirius', 'It\'s a nice tassel.'], ['capella', '~...It is a nice tassel.']), say(['eta', 'Your knee jingles.'], ['sirius', 'It\'s an old injury.'], ['eta', 'It\'s got a tassel.']), dog('Gomeisa looks at your pocket, and at the man, and at your pocket. ~He\'s a very bad liar, for a dog.')],
  }),
  st_zibal: [
    say(['capella', 'I had a complaint when we came in.'], ['sirius', 'What about?'], ['capella', '~...It\'s ever so nice here, isn\'t it?'], ['sirius', 'Capella.'], ['capella', 'I\'m KIDDING. Your face.']),
    say(['algol', 'Eleven pages, and then "Super! Thanks!" ~I\'ve read confessions with more fight in them.']),
    say(['eta', 'NEVER AGAIN, in his own hand, up his own arm. ~And he booked for two weeks.']),
    say(['antares', 'Somebody ought to write it on the other side of the gate. ~Where one could read it going in.']),
  ],
  // ---------------- 9 ----------------
  st_keid: over('sorry', {
    first: [say(['antares', 'I said sorry to her. I thought it might help. ~She said, "Not you, dear," and patted my hand.']), say(['capella', 'I asked what he did.'], ['sirius', 'What did she say?'], ['capella', 'She said, "He knows." I felt guilty for about an hour. ~I\'ve never met him.']), say(['algol', 'One apology, outstanding, nine billion years. ~The interest alone would finish him.'])],
    ret: [say(['antares', 'It wasn\'t from him.'], ['sirius', 'She knew that.'], ['antares', 'Yes. ~It still worked. I shall have to think about that.']), say(['capella', 'She\'s not moved the chair.'], ['sirius', 'No.'], ['capella', 'She\'s turned it round, though.'])],
    fee: [say(['capella', 'You charged for a sorry.'], ['sirius', 'It was a good one.'], ['capella', 'You owe her one NOW, you muppet!']), say(['algol', 'She has added you to the list. ~It was a list of one. I think she\'s enjoying it.'])],
    lied: [say(['algol', 'It says SORRY on the back, and you told her it was a gas bill. ~I\'ve never had a gas bill that sorry.']), say(['eta', 'A gas bill, Sirius. In a city with no gas. ~And no Wednesday to pay it on.']), say(['antares', 'I don\'t think she believed you.'], ['sirius', 'No.'], ['antares', 'She\'s used to waiting. ~That isn\'t the same as minding.'])],
  }),
  st_homam: over('minute', {
    first: [say(['algol', 'He could simply leave.'], ['sirius', 'Would you?'], ['algol', 'With a minute on the clock? ~I\'m not an animal.']), say(['eta', 'At this distance from the hole, his minute takes longer than my career did. ~It\'s ending better, too.']), say(['capella', 'I moved his clock on when he wasn\'t looking.'], ['sirius', 'What did he do?'], ['capella', 'Moved it back. ~He said he\'d know.'])],
    ret: [say(['capella', 'He\'s found a tree. ~I thought he was going to cry. I thought I was.']), say(['antares', 'I asked if there was somebody expecting him. He said there had been a cat.'], ['n', 'Nobody does the sum out loud.'])],
    fee: [say(['algol', 'He is now doing overtime to account for the cost of finishing. ~I could weep. It\'s perfectly correct.']), say(['eta', 'Time is money, you said. To him. In here. ~You\'ve no shame at all, have you?'])],
    lied: [say(['capella', 'You\'ve got a whole minute in there and you said you couldn\'t stop.'], ['n', 'It takes her about four seconds to say it. ~You both notice.']), say(['algol', 'It is glowing through your bag. ~He thinks it\'s the sunset. He\'s pleased for it.'])],
  }),
  cr_inspector3: [
    say(['algol', 'I\'ve founded a Crate Department. It took one form. He\'s head of it. ~Don\'t tell him it was me.']),
    say(['capella', 'I put him a cushion in.'], ['sirius', 'That\'s nice.'], ['capella', 'I nailed it down. ~I\'m not daft. It\'s going by freight.']),
    say(['eta', 'He\'s been dropped twice and sat on, and he says he\'s contents. ~I\'ve had appraisals like that.']),
    dog('Gomeisa has climbed in with him. ~Neither of them seems to think it needs explaining.'),
  ],
  // ---------------- 10 ----------------
  st_marfik: over('echo', {
    first: [say(['capella', 'I had a go. ORDER!'], ['n', 'Nothing. ~"Oh, that IS horrible," she says, much more quietly.']), say(['eta', 'A hall this size should ring for nine seconds. ~It\'s heard so many verdicts it\'s stopped listening.'])],
    ret: [say(['algol', 'It read back the whole of the last trial. ~There\'s a dog in it.'], ['sirius', 'That\'s ours.'], ['algol', 'It\'s the most sensible thing anybody said.']), say(['capella', 'It\'s still saying thank you.'], ['sirius', 'It\'ll wear off.'], ['capella', 'Leave it. ~This place could do with one.'])],
    fee: [say(['eta', 'Your price is now a permanent acoustic feature of the seat of justice. ~I\'ve only got a nebula.']), say(['algol', '"Fifteen." Every sentence they pass in here is going to be fifteen. ~Fifteen what? They\'ll have to guess.'])],
    lied: [say(['capella', 'He asked if that was your voice, and you said "I said that", and it said "I said that". ~And you BOTH looked at your shoes.']), say(['eta', 'You\'ve a tin in your bag that repeats evidence, and you\'ve walked it into a courtroom. ~I\'m not even cross. I want to see.'])],
  }),
  st_azha: over('name', {
    first: [say(['algol', 'I practised mine for a year. I wanted it to look like I didn\'t care. ~It takes me eleven minutes.']), say(['capella', 'I just put a C.'], ['sirius', 'What if there\'s another C?'], ['capella', 'I put it harder.']), say(['antares', 'I signed a list, once, and ought not to have been able to. ~I envy her pen.'])],
    ret: [say(['algol', 'Did you see the tail on that Z?'], ['sirius', 'I did.'], ['algol', 'I\'m going outside for a minute.']), say(['antares', 'Only the things she agrees with. ~It would have saved a great deal of trouble, that.'])],
    fee: [say(['algol', 'She signed for the signature with the signature. I\'ve been over it nine times. ~It holds. God help us, it holds.']), say(['capella', 'I got lost after "With what?"'])],
    lied: [say(['capella', 'It\'s doing joined-up in there.'], ['sirius', 'It\'s string.'], ['capella', 'It\'s just done "help".']), say(['algol', 'Withholding a notary\'s name is an offence. ~The form needs a notary\'s name. You\'ve got away with it.'])],
  }),
  st_sheratan_c: [
    say(['capella', 'He\'s second at the end of the world.'], ['sirius', 'He\'s very pleased.'], ['capella', 'I hope I\'m that pleased about something. ~Once.']),
    say(['algol', 'If you step out of line, he\'s first.'], ['sirius', 'He\'d hate it.'], ['algol', 'He would have nobody to look at.']),
    say(['eta', 'Eleven years in one queue and he\'s joined another. ~That\'s not patience. That\'s a religion.']),
  ],
  st_praecipua_c: [
    say(['algol', 'I told him to stand up straight and say nothing. ~He said it was the best note he\'d ever had.']),
    say(['eta', 'He\'s a degree and a half off true.'], ['sirius', 'Did you tell him?'], ['eta', 'I did not. ~I moved the chart.']),
    say(['capella', 'Nine hundred years learning to stand still, and he\'s shaking like a leaf. ~I held his hat.']),
  ],
  st_nihal_c: [
    say(['capella', 'She\'s got my spanner. The one I left on the tram.'], ['sirius', 'Is it all right?'], ['capella', 'A man handed it in. He said it looked like somebody would be sad. ~He\'d cleaned it.']),
    say(['algol', 'I asked if anybody had handed in my hours. She said there\'s a jar. ~I said to keep it a bit longer. I wasn\'t ready.']),
    say(['antares', 'She has me down as "waiting to be collected". ~I\'ve been called worse. I\'ve been called it by worse people.']),
    when('flag:st_nihal', ['eta', 'She wrote "handed in". ~I went out for some air. There isn\'t any. I went out anyway.']),
    dog('Gomeisa has been given a tag with his name on it. ~He\'d like everybody to come and read it.'),
  ],
};

export const speaks = r => [...new Set([...(r.who ? [r.who] : []), ...r.say.map(([w]) => w).filter(w => COMPANIONS.has(w))])];

// which remark, if any, follows this conversation. `last` is { who: turn they last spoke at }
export function remark(id, { party, cond, said, last = {} }) {
  const all = (BANTER[id] || []).map((r, i) => ({ r, key: `chip_${id}_${i}`, who: speaks(r) }))
    .filter(x => !said(x.key) && x.who.every(w => party.includes(w)) && (!x.r.if || cond(x.r.if)));
  const turn = x => last[x.who[0]] || 0;
  return all.sort((a, b) => !!b.r.hot - !!a.r.hot || turn(a) - turn(b))[0] || null;
}
