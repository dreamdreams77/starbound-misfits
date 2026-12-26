// The dry end of the script: station announcements, things muttered in fights, and the paperwork for losing.
// House rules: nobody notices they are being funny, the joke is on the paperwork and never on the bereaved, and Saltmarch gets silence.
const ST = 'Station announcement', CH = 'The Choir of Last Light', LU = 'Lumen Combine safety notice', RG = 'Registry notice';

export const TANNOY = {
  concourse: [ST, [
    'Would the owner of the unattended soul on Platform 2 please collect it. It has started talking to people.',
    'This is a safety announcement. You are perfectly safe. That part is over.',
    'We apologise for the late running of the late.',
    'Passengers are reminded that running is not permitted on the concourse. There is no longer any reason to.',
    'If you see something that doesn\'t look right, please consider how little that narrows it down.',
    'The 11:52 is delayed due to a body on the train. The other four hundred and eleven are also bodies, but they have tickets.',
    'Mind the gap. Several passengers did not mind the gap. They are now in charge of these announcements.',
    'Would the relatives of Mr Albireo please go to the information desk. There is no information. It is just nicer than standing here.',
    'The quiet carriage is now full. It is always full. Nobody has complained.',
    'First class passengers may now board. Second class passengers may now watch.',
    'Lost property will be destroyed after three hundred years. Would the lady with the husband please hurry.',
    'Smoking is prohibited throughout the station. It is a bit late, but we like to be seen to be doing something.',
    'The complaints desk will reopen on Tuesday. It is Tuesday. We are aware.',
  ]],
  depot: [ST, [
    'It has been zero days since the last accident. The man who changes the number has had an accident.',
    'Staff are reminded that hard hats must be worn. They won\'t help. It is so we can find you.',
    'Would whoever borrowed the depot\'s first aid box please return it. Would whoever is in it please get out first.',
    'The canteen is serving stew. The canteen would like it known that everyone has been accounted for.',
  ]],
  undercroft: [ST, [
    'The Undercroft is closed for your safety. If you can hear this, we would rather not know.',
    'Would the last person to leave the Undercroft please turn out the light. Would the light please stop turning itself back on.',
    'Unclaimed passengers will be filed under their most memorable quality. A number of you are under "damp".',
  ]],
  omega: [ST, [
    'Platform Omega is suspended pending reconciliation. So is the last man who asked about it. Don\'t look up.',
    'Passengers for the end of the universe should stand behind the yellow line. It is a formality.',
  ]],
  penumbra_market: ['Market notice', [
    'All sales are final. All customers were warned. No customer remembers being warned.',
    'If you have bought the same lamp four times today, please see Mrs Ankaa. She will sell you a notebook.',
    'Would the gentleman who sold his wife\'s name please come to the exchange counter. She\'s here. She has it in writing.',
    'Lost: one boy, six, answers to Tom. Found: one memory of a boy, six. Would both parties please come to the counter.',
    'Buyers are reminded to check a jar for screaming before they leave the stall.',
    'The chains are inspected every year. The inspector is replaced every year. We don\'t see a pattern.',
  ]],
  penumbra_hospice: [CH, [
    'Visiting hours are two till four. If you can\'t remember who you came to see, the treatment is working.',
    'If you find a wedding ring, please hand it in. Do not ask around. It only starts them off.',
    'Relatives are asked not to say goodbye. It confuses people who don\'t know you are leaving.',
    'Please do not ask the patients how they feel. Several of them have only just stopped.',
  ]],
  hospice_after: ['Mother Adhara, reading from a card', [
    'Patients collecting their memories should form a queue. It is all right to cry in it. It is mostly crying.',
    'If you were given the wrong jar and are now grieving for a stranger, please carry on. Somebody ought to.',
    'Visiting hours are now all of them.',
  ]],
  clearing_house: ['Clearing House notice', [
    'Your grief is important to us. It is currently worth eleven Scrip a jar.',
    'Unclaimed husbands will be sold at noon.',
    'Penalties apply for early withdrawal. Condolences are available at the counter for a small fee.',
  ]],
  kiln: [LU, [
    'In the event of a fire, continue working. It is a furnace.',
    'Congratulations to Shift Nine, who have gone a full week without a death. The late Shift Eight sends its regards.',
    'Workers who have lost a finger may claim for it at the office. Bring the finger. Last week was a free-for-all.',
    'Heatstroke is a state of mind. The mind in question has been taken off the rota.',
    'The Combine cares about you. The Combine also cares about coal, and coal has never asked for a break.',
    'A collection is being taken for the widow of the foreman. She has asked for the foreman\'s keys and no questions.',
  ]],
  kiln_after: ['Strike committee notice', [
    'The belt has been stopped. The quiet is on purpose. Please stop reporting it as a fault.',
    'If you ever knew a star by name, please come to the brazier. We have sixteen of them and a pencil.',
    'Management has asked for talks. Management has been given a ticket. It is number four thousand and twelve.',
    'You are now on your break. All of you. It is three hundred years long and you have already missed most of it.',
  ]],
  meridian_observatory: ['A notice, in Eta Carinae\'s handwriting', [
    'Do not touch the instruments. The last person who touched the instruments is visible on a clear night.',
    'Visitors are welcome. It was a figure of speech. Go home.',
    'The missing third of the dome is closed because it is missing. Please stop asking to see it.',
    'Evening classes resume on Thursday. Bring a coat, a flask and a low opinion of yourself.',
    'My caravan is not a tourist attraction. I have spoken to the man selling tickets. He says I get in half price.',
    'It is cloudy tonight. That will be my fault as well, I expect.',
  ]],
  meridian_past: ['Observatory notice', [
    'Tonight\'s viewing of the eastern sky is cancelled. So, shortly, is the east.',
    'The management is proud to announce that this dome is guaranteed for a thousand years. Please keep the receipt.',
    'Would whoever is rolling barrels about under the floor kindly use the trolley.',
    'Tonight\'s musical interlude is a trombone solo. We expect it to bring the house down.',
  ]],
  coalsack_wood: ['A small brass plaque', [
    'Here stands the life in which he took the other job. He\'d have been hit by the same tram.',
    'Here stands the life in which she said what she thought at the wedding. It is a short tree.',
    'Here stands the life in which he invented a better umbrella. He left it on a bus.',
    'Here stands the life in which they both rang at the same time, and it was engaged.',
    'Here stands the life in which he learned the cello. The neighbouring trees have asked to be moved.',
  ]],
  deleted_library: ['Library notice', [
    'Silence, please. If you require someone silenced, ask at the desk.',
    'Overdue books carry a fine of one memory a day. You will not recall agreeing to this.',
    'The self-help section has been removed. It did not see it coming.',
    'Story time is at three. Parents may collect whichever children are left.',
    'We do have a lost child at the front desk. He is a hundred and nine. He is still waiting and he is still being good.',
    'If you can hear scratching in the stacks, it is mice. If it is spelling something, please write it down.',
    'The library will close in ten minutes. It will not say which ten.',
  ]],
  pleiades_resort: ['Good morning, campers', [
    'Aqua aerobics begins at ten. It also ended at ten. Wasn\'t it lovely.',
    'Would the owner of the crying in Chalet Six please collect it. It is upsetting the brochure.',
    'Guests are reminded that checking out is not one of the activities.',
    'Tonight\'s film is the same film. You will love it. You always gasp at the same bit.',
    'Bingo at eight. Would the lady who shouted a man\'s name instead of "house" please not do that again.',
    'Congratulations to the couple in Chalet Nine, who fell in love today. They do it every day. We have stopped charging for the cake.',
    'The first aid room is now a second bar.',
    'If you feel sad, please tell a member of staff. If you feel sad twice, a member of staff will come and find you.',
  ]],
  still_city: [RG, [
    'The First Clerks will break for lunch shortly. Lunch has been shortly for nine billion years. The sandwiches have applied for protected status.',
    'Please take a number. The number currently being served is one.',
    'A minute\'s silence will now be held. Please allow four hundred years.',
  ]],
  compiling_hall: [RG, [
    'You have the right to an advocate. Your advocate has been deleted. This will be noted as his absence.',
    'Would the jury please stop asking what happened to the last jury.',
    'Tea will be served after the verdict. The verdict was served at breakfast.',
    'The court will hear both sides. The second side has been scheduled for afterwards.',
  ]],
};

// kinds: start (a fight begins), kill, parry, hurt (leader takes a hit), down (toast when someone falls)
export const QUIPS = {
  sirius: {
    start: ['I was going to have a quiet Tuesday.', 'I should say, I\'ve got a bad knee. You\'ll want to aim for it. Everyone does.', 'Can we do this sitting down?', 'I retired from this. There was a cake.'],
    kill: ['He\'ll be back on his feet in no time. A century. Two at most.', 'I\'ll send a card.', 'Mind how you go.', 'That\'s him off the rota.', 'Somebody will have to fill in a form about that. Not me.'],
    parry: ['No, thank you.', 'I\'ve been hit by better departments.', 'Try the other hand. I\'ve all night.'],
    hurt: ['That was my good side. I only had the one.', 'Ow. For the record.', 'I felt that in a decade I don\'t even like.'],
    down: ['Sirius is down. The knee was not involved, for once.', 'Sirius is down. He says he was going to have a lie-down anyway.'],
  },
  capella: {
    start: ['Right. Who wants to be spare parts?', 'I haven\'t had my tea. I want you to know that. I want it on your headstone.', 'Hold still. It\'s neater.'],
    kill: ['Shame. That was a good hat.', 'Didn\'t even use the big hammer.', 'I\'ve scrapped kettles with more fight in them.', 'He\'ll be fine. In bits, but fine.'],
    parry: ['Is that it? I\'ve had worse off a door.', 'Lovely. Do it again and I\'ll keep the arm.'],
    hurt: ['I liked that rib.', 'You\'re paying for the coat.'],
    down: ['Capella is down. She is still giving notes.', 'Capella is down. She\'d like the name of whoever signed off that floor.'],
  },
  algol: {
    start: ['For the minutes: they started it.', 'I shall need everyone\'s full name, for the certificates.', 'Do try to fall somewhere tidy.'],
    kill: ['Closed account.', 'I\'ll put natural causes. It was, naturally, caused.', 'One fewer for the pension fund.', 'Struck off. Rather literally.'],
    parry: ['Rejected. You\'ve used the wrong form.', 'I decline service.'],
    hurt: ['I have made a note of that. In blood, as it happens. Mine.', 'That will be itemised.'],
    down: ['Algol is down. He has left a receipt.', 'Algol is down. He asks that it be recorded as a short adjournment.'],
  },
  mirfak: {
    start: ['Hello. Sorry. This is going to be a bit violent, I\'m afraid.', 'I did a course on this. I didn\'t pass.'],
    kill: ['Oh no. Oh, I\'m so sorry. Oh, he had a lanyard.', 'I\'ll write to his mother. I\'ll have to find out if he had a mother.', 'Was that me? I think that was me.'],
    parry: ['Gosh. Sorry. Reflex.', 'I do beg your pardon.'],
    hurt: ['No, no, my fault. I was in the way.', 'That\'s fine. That\'s what it\'s for.'],
    down: ['Mirfak is down. He has apologised to the floor.', 'Mirfak is down. He says not to make a fuss.'],
  },
  antares: {
    start: ['I\'d ask you to reconsider, but you don\'t look like considerers.', 'I am terribly sorry about what happens next.'],
    kill: ['Rest. It\'s very overrated, but do.', 'I used to do that for a living. The hours were dreadful.', 'He won\'t feel it. He won\'t feel anything. It\'s quite thorough.'],
    parry: ['Not today. I\'m expecting someone.', 'I\'m afraid I\'m rather load-bearing.'],
    hurt: ['Don\'t worry. There\'s a good deal of me left.', 'I was on fire already, if it helps.'],
    down: ['Antares is down. It took a while. There\'s a lot of him.'],
  },
  eta: {
    start: ['I blew up a third of an observatory by accident. Imagine me trying.', 'I\'m a scientist. This is going to be measurable.'],
    kill: ['And that\'s one data point.', 'Peer reviewed.', 'I\'d say it was quick, but I timed it.'],
    parry: ['Predicted that. Twice. I had to wait.', 'Reproducible, too.'],
    hurt: ['Fascinating. Horrible, but fascinating.', 'I bruise in colours you can\'t see.'],
    down: ['Eta Carinae is down. She has asked not to be named after anything.'],
  },
  gomeisa: {
    start: ['Gomeisa has decided about these people.', 'Gomeisa wags. It isn\'t friendly.'],
    kill: ['Gomeisa would like it noted that he was provoked.', 'Good boy. Awful, but good.', 'Gomeisa brings back a hat. There is still some of the owner in it.'],
    parry: ['Gomeisa has moved. Gomeisa was never there.'],
    hurt: ['Everyone in the room is suddenly much angrier.'],
    down: ['Gomeisa is lying down. He isn\'t playing. Somebody is going to pay for this.'],
  },
  lumen: {
    start: ['Mind the floor. We\'ve only just got the last lot out of it.', 'You\'ll be going out by the chimney. Everyone does.'],
    kill: ['Tell her it was my heart. She gets more if it\'s my heart.', 'I was only doing it for the overtime.', 'Just put me down as coal.'],
  },
  redactor: {
    start: ['You weren\'t here. Hold still.', 'You are about to be struck from the record. It\'s more of a thump.'],
    kill: ['I\'d like that taken out of the minutes.', 'This never happened. Please.', 'I can\'t feel my footnotes.'],
  },
  pruner: {
    start: ['Hard hats on. Yours will be extra.', 'Mind the roots. They were somebody\'s.'],
    kill: ['Timber. Sorry. Habit.', 'I only ever wanted to do hedges.', 'Put me somewhere with a bit of light.'],
  },
  acolyte: {
    start: ['This won\'t hurt. That is the entire idea.', 'You poor things. You still know each other\'s names.'],
    kill: ['Oh. There it is. I\'d forgotten that one.', 'I had a sister. I had a sister!', 'It\'s so loud. Was it always this loud?'],
  },
  fence: {
    start: ['Everything\'s for sale, love. Let\'s see what you\'ve got in you.', 'Mind the coats. Somebody\'ll want those after.'],
    kill: ['No refunds.', 'Sold as seen.', 'Tell the wife I... no, she\'s in stock.'],
  },
  enforcer: {
    start: ['This will only take a moment. It will feel longer.', 'Please remain calm. It saves on cleaning.', 'You have the right to remain silent. We find it helps with the paperwork.'],
    kill: ['Tell my wife I was... Grade Three.', 'I had eleven days until my pension.', 'I\'d like to speak to... oh.', 'Is there a form for this?'],
  },
};
// fights that are allowed to be sad
export const STRAIGHT = new Set(['keeper', 'polaris', 'polaris_final', 'maia', 'achernar']);

// nobody jokes about beating these
export const HUSHED = new Set(['shade']);

export const CERTIFICATE = [
  'Cause of incident: "Overconfidence". It has been underlined.',
  'Cause of incident: "Gravity, among others".',
  'Under "last words", somebody has written "Watch this".',
  'Under "witnesses", somebody has written "Several. Laughing".',
  'You are thanked for your custom and billed for the floor.',
  'The form has a box for "Again?". It has been ticked in advance.',
];
