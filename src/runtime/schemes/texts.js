/*! Open Historia — the words of what people are up to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each card says and what comes of a choice, by the keys of cards.js. Every word is the game's own; no AI writes or reads any of it.
// {{name}}, {{other}} are first names, {{family}} a family's name, {{sum}} money in the player's own currency, {{place}}, {{shop}} words below.
export const SCHEME_CARD_TEXTS = Object.freeze({
  // --- A family -------------------------------------------------------------------------------------------------------------------------------------
  arrives: { title: "The {{family}} family", body: "{{name}} {{family}} runs {{trade}}, and has just bought the building on your corner. “I like to know who’s who around here,” {{name}} says, and doesn’t let go of your hand. “So. Who are you?”", options: {
    warm: { label: "“Somebody worth knowing. Come in.”", outcome: "{{name}} stays for an hour, and leaves knowing your name." },
    ask: { label: "“What are you after?”", outcome: "{{name}} laughs, and then tells you. It is on their page now." },
    cold: { label: "“Somebody who was here first.”", outcome: "{{name}} lets go of your hand. The street hears about it by evening." },
  } },
  arrivesToo: { title: "The {{family}} family", body: "A removal van blocks the street for a whole morning. By noon everybody knows that {{name}} {{family}} runs {{trade}}, and by evening {{name}} is at your door with a cake nobody baked. “They say nothing happens here without you.”", options: {
    warm: { label: "“Then you’d better come in.”", outcome: "The cake is terrible. You both finish it." },
    ask: { label: "“What did they say you wanted?”", outcome: "{{name}} puts the cake down and tells you straight. It is on their page now." },
    cold: { label: "“They’re right. Remember that.”", outcome: "{{name}} takes the cake back home." },
  } },
  offer: { title: "{{name}} {{family}} has an idea", body: "{{name}} puts two glasses on the table. “{{sum}} from you, the same from us. We both know this town. In two months we split what it makes.”", options: {
    in: { label: "Put in {{sum}}", outcome: "You shake on it. The money comes back in two months, and more with it." },
    half: { label: "“Not money. But I’ll put in a word.”", outcome: "{{name}} nods slowly. “That’s worth something too.”" },
    no: { label: "“I work alone.”", outcome: "{{name}} drinks both glasses." },
  } },
  between: { title: "Two families, one street", body: "The {{family}}s and the {{other}}s both want the same building, and they have stopped saying good morning. Both of them have asked people which side you are on.", options: {
    first: { label: "Stand with the {{family}}s", outcome: "They get the building. The {{other}}s saw who stood there." },
    second: { label: "Stand with the {{other}}s", outcome: "They get the building. The {{family}}s saw who stood there." },
    both: { label: "Sit them down at one table", outcome: "It takes until two in the morning. They split it, and both remember whose table it was." },
    out: { label: "Stay out of it", outcome: "They settle it without you." },
  } },
  gone: { title: "The {{family}}s are leaving", body: "There is a van outside the {{family}} house, and {{name}} is carrying a lamp to it. There is nothing left of {{trade}}. {{name}} sees you and puts the lamp down.", options: {
    hand: { label: "Carry the other lamp", outcome: "Nobody says anything. {{name}} will remember it, wherever they go." },
    buy: { label: "Buy what’s left for {{sum}}", outcome: "It is worth twice that, and you both know it." },
    watch: { label: "Watch them go", outcome: "The van turns the corner. The street is yours to walk down." },
  } },
  // --- Somebody is up to something against the player, and it has come out ----------------------------------------------------------------------------
  heardName: { title: "What {{name}} says about you", body: "{{teller}} {{name}} is going round telling people a story about you. It isn’t true, and it is a good story.", options: {
    face: { label: "Go and ask {{name}} to your face", outcome: "{{name}} can’t say it with you standing there. It stops.", lost: "{{name}} says it again, louder, with you standing there." },
    pay: { label: "Give {{name}} {{sum}} to forget it", outcome: "{{name}} has forgotten it already." },
    trap: { label: "Let {{helper}} catch {{name}} at it", outcome: "{{helper}} gets {{name}} to tell it in front of everybody it is about. Nobody believes another word, and you know what {{name}} did.", lost: "{{name}} sees {{helper}} coming, and says nothing at all." },
    hold: { label: "Say quietly what you know about {{name}}", outcome: "{{name}} goes white. It stops that day." },
    leave: { label: "Let people talk", outcome: "They talk." },
  } },
  heardMoney: { title: "A hand in your pocket", body: "{{teller}} {{name}} is after your money. There are papers with your name on them that you never signed, and about {{sum}} at the end of it.", options: {
    face: { label: "Put the papers on {{name}}’s table", outcome: "{{name}} tears them up in front of you.", lost: "“Prove it,” says {{name}}, and pours some tea." },
    pay: { label: "Settle it for {{half}}", outcome: "You lose half, and sleep well." },
    trap: { label: "Have {{helper}} go through the papers", outcome: "{{helper}} finds {{name}}’s own handwriting on the third page. It is over, and you have the page.", lost: "{{helper}} reads all night and finds nothing." },
    hold: { label: "Say quietly what you know about {{name}}", outcome: "{{name}} goes white. The papers are gone by morning." },
    leave: { label: "See how far {{name}} goes", outcome: "{{name}} goes on." },
  } },
  heardFriend: { title: "Dinner without you", body: "{{teller}} {{name}} has had {{other}} over for dinner three times this month, and every time the talk has come round to you.", options: {
    face: { label: "Turn up at the fourth dinner", outcome: "There is a chair for you after all. {{other}} drives home with you.", lost: "There is no chair for you, and {{other}} looks at the table." },
    pay: { label: "Take {{other}} somewhere better, for {{sum}}", outcome: "{{other}} has never had a better evening. {{name}} eats alone." },
    trap: { label: "Ask {{helper}} to sit with them", outcome: "{{helper}} hears all of it, and so does {{other}} afterwards.", lost: "With {{helper}} there, they talk about the weather." },
    hold: { label: "Say quietly what you know about {{name}}", outcome: "{{name}} goes white. There are no more dinners." },
    leave: { label: "{{other}} can eat where {{other}} likes", outcome: "{{other}} goes again on Friday." },
  } },
  heardCrew: { title: "An offer to your crew", body: "{{teller}} {{name}} has offered {{other}}, who works on your ship, twice what you pay.", options: {
    face: { label: "Talk to {{other}} about it", outcome: "“I was never going,” says {{other}}. “But thank you for asking.”", lost: "“I’m still thinking about it,” says {{other}}." },
    pay: { label: "Hand {{other}} {{sum}} on the spot", outcome: "{{other}} counts it, grins and goes back to work." },
    trap: { label: "Send {{helper}} to find out who else was asked", outcome: "{{helper}} comes back with a list in {{name}}’s own hand. The offer is off.", lost: "{{helper}} comes back with nothing." },
    hold: { label: "Say quietly what you know about {{name}}", outcome: "{{name}} goes white. The offer was a misunderstanding." },
    leave: { label: "See whether {{other}} goes", outcome: "{{other}} says nothing about it. Neither do you." },
  } },
  // --- It came off for them ---------------------------------------------------------------------------------------------------------------------------
  endName: { title: "The story is out", body: "You heard {{name}}’s story about you from somebody you’d never met. {{other}} heard it too, and has been short with you since.", options: {
    back: { label: "Find out what {{name}} has to hide", outcome: "You start asking questions of your own." },
    laugh: { label: "Tell it better than {{name}} does", outcome: "By the third time you tell it, people are laughing with you." },
    let: { label: "Let it go", outcome: "It is a small town. There will be another story next week." },
  } },
  endMoney: { title: "{{sum}} gone", body: "The money has left your account, and every paper says you wanted it to. {{name}} sends you a card with a picture of a boat on it.", options: {
    back: { label: "Find out what {{name}} has to hide", outcome: "You keep the card, and start asking questions." },
    visit: { label: "Go and look at the boat", outcome: "{{name}} offers you a seat on it. You say no, and {{name}} doesn’t enjoy it any more." },
    let: { label: "Let it go", outcome: "It was only money." },
  } },
  endFriend: { title: "{{other}} doesn’t ring", body: "{{other}} hasn’t rung for three weeks. You see them through a window, laughing at something {{name}} said.", options: {
    back: { label: "Win {{other}} back", outcome: "You start with a phone call." },
    ask: { label: "Go in and sit down with them", outcome: "It is an odd evening. At the end of it {{other}} walks you to the door." },
    let: { label: "Walk on", outcome: "{{other}} saw you. Neither of you waved." },
  } },
  endCrew: { title: "{{other}} has an answer for {{name}}", body: "{{other}} stands at the hatch with a bag that isn’t quite closed. “{{name}} pays twice as much,” {{other}} says. “I thought I should say it to your face.”", options: {
    stay: { label: "“I need you here.”", outcome: "{{other}} looks at the bag for a while, and unpacks it." },
    match: { label: "Put {{sum}} in the bag", outcome: "“Well,” says {{other}}, and unpacks it." },
    go: { label: "“Then go.”", outcome: "{{other}} goes." },
  } },
  // --- Their own plans ---------------------------------------------------------------------------------------------------------------------------------
  askShop: { title: "{{name}} wants to open {{shop}}", body: "{{name}} has drawn it on the back of an envelope: the door, the sign, where you would sit. “I’m doing it,” says {{name}}. “I’m only asking whether you’re in.”", options: {
    lend: { label: "Lend {{name}} {{sum}}", outcome: "{{name}} holds on to you for a bit longer than the envelope deserves." },
    word: { label: "Tell everybody you know about it", outcome: "{{name}} has customers before there is a door." },
    truth: { label: "“I don’t think it’ll work.”", outcome: "{{name}} folds the envelope, very carefully. “I’m doing it anyway.”" },
  } },
  askJob: { title: "{{name}} wants the job upstairs", body: "{{name}}’s boss is leaving, and {{name}} wants the chair. “There are three of us after it,” says {{name}}. “And one of them plays golf.”", options: {
    word: { label: "Put in a word for {{name}}", outcome: "You ring somebody who knows somebody." },
    learn: { label: "Help {{name}} get ready", outcome: "You ask the hard questions all evening. {{name}} gets better at them." },
    no: { label: "“You’ll have to do that yourself.”", outcome: "“Fine,” says {{name}}, which it isn’t." },
  } },
  askShip: { title: "{{name}} wants to see it from up there", body: "{{name}} has been reading about ships for a month and has stopped pretending not to. “You’ve got one,” {{name}} says. “And there’s an empty seat on it. I’m not asking for a holiday. I’m asking for work.”", options: {
    yes: { label: "“Pack a bag.”", outcome: "{{name}} had packed one already. They are aboard." },
    later: { label: "“Not yet. But yes.”", outcome: "{{name}} can wait. You’ll find them under Plans when you are ready." },
    no: { label: "“It’s no place for you.”", outcome: "{{name}} goes home and puts the books away." },
  } },
  quarrel: { title: "{{name}} and {{other}}", body: "{{name}} and {{other}} have fallen out. It is about {{about}}, or it was. Each of them has told you the whole story, and you would never know it was the same one.", options: {
    first: { label: "Side with {{name}}", outcome: "{{name}} won’t forget it. Nor will {{other}}." },
    second: { label: "Side with {{other}}", outcome: "{{other}} won’t forget it. Nor will {{name}}." },
    peace: { label: "Lock them in a kitchen with a bottle", outcome: "After an hour somebody laughs in there.", lost: "After an hour somebody breaks a plate in there. They both blame you." },
    out: { label: "Stay out of it", outcome: "They don’t talk for a while." },
  } },
  wonShop: { title: "{{name}}’s place", body: "{{name}}’s place, {{shop}}, is full, and has been all week. There is a chair by the window that nobody else may sit in. It has your name on it, spelled wrong.", options: {
    money: { label: "Take your share, {{share}}", outcome: "{{name}} counts it out on the counter, proudly." },
    keep: { label: "“Keep it. Buy a better sign.”", outcome: "{{name}} owes you one, and knows it." },
    sit: { label: "Sit down", outcome: "It is a good chair." },
  } },
  lostShop: { title: "The sign comes down", body: "{{name}}’s place, {{shop}}, lasted eleven weeks. {{name}} is sitting on the step with the sign across both knees.", options: {
    sit: { label: "Sit down beside {{name}}", outcome: "You sit there until it gets dark. {{name}} leans on you a little." },
    again: { label: "“What did we learn?”", outcome: "Quite a lot, it turns out. {{name}} starts writing it down." },
    told: { label: "“I did say.”", outcome: "{{name}} gets up and carries the sign home alone." },
  } },
  gotJob: { title: "{{name}} got the chair", body: "{{name}} rings you from the new office, to say that it has a door and that the door closes.", options: {
    favour: { label: "“Remember who your friends are.”", outcome: "“I’ve got a list,” says {{name}}. “It’s short.” {{name}} owes you a favour." },
    glad: { label: "“I knew you would.”", outcome: "There is a small silence. “Nobody’s said that,” says {{name}}." },
  } },
  missedJob: { title: "The one who plays golf", body: "{{name}} didn’t get it. The one who plays golf did. {{name}} tells you in a very even voice.", options: {
    drink: { label: "Come over", outcome: "You don’t talk about it all evening, which is what {{name}} wanted." },
    next: { label: "“There’ll be another chair.”", outcome: "“Yes,” says {{name}}. “And I’ve been learning golf.”" },
  } },
  forYou: { title: "What {{name}} did", body: "Somebody was running you down in a full room. {{name}} got up, walked across it and said what you are really like. You only hear about it now, from somebody else.", options: {
    thank: { label: "Go round and thank {{name}}", outcome: "“Who told you that?” says {{name}}, and goes red." },
    same: { label: "Do the same for {{name}} one day", outcome: "The day comes sooner than you think." },
    nothing: { label: "Don’t mention it", outcome: "You catch {{name}} looking at you, and both of you know." },
  } },
  // --- What came of the player's own ------------------------------------------------------------------------------------------------------------------
  winDone: { title: "{{name}} has come round", body: "It took some evenings. Today {{name}} rang you first, about nothing at all.", options: {
    friend: { label: "Talk about nothing at all", outcome: "For an hour and ten minutes." },
    favour: { label: "Ask {{name}} for a favour", outcome: "“Of course,” says {{name}}, and means it." },
  } },
  winLost: { title: "{{name}} isn’t having it", body: "“You’ve been very nice to me lately,” says {{name}}. “What do you want?”", options: {
    truth: { label: "“To get on with you.”", outcome: "{{name}} thinks about it. “Ask me again in a year.”" },
    nothing: { label: "“Nothing.”", outcome: "“That’s what I thought,” says {{name}}." },
  } },
  digDone: { title: "{{name}}’s secret", body: "It took a while, and then it was all in one drawer. {{name}} has been telling two different stories to two different people, and you have both of them in writing.", options: {
    keep: { label: "Put it somewhere safe", outcome: "You have something on {{name}} now. Whatever {{name}} tries against you, you can end with one sentence." },
    tell: { label: "Tell everybody", outcome: "By the evening {{name}} has nobody left to tell stories to." },
    back: { label: "Give {{name}} the papers, unread", outcome: "{{name}} looks at you for a long time. Nobody has ever done that before." },
  } },
  digLost: { title: "{{name}} knows you were asking", body: "There is a note under your door. “If you want to know something about me,” it says, “ask me.” It is signed by {{name}}.", options: {
    ask: { label: "Go and ask", outcome: "You get a cup of tea and no answers." },
    burn: { label: "Throw it away", outcome: "{{name}} sees it in your bin on Tuesday." },
  } },
  turnDone: { title: "{{name}} changes sides", body: "“They never asked me what I think,” says {{name}} {{family}}, and sits down at your table. “You did. So I’ll tell you what they’re planning. All of it, every time.”", options: {
    ear: { label: "“Go back, and keep your ears open.”", outcome: "You will hear of whatever the {{family}}s plan, the day they plan it." },
    open: { label: "“Then leave them, and let them see it.”", outcome: "{{name}} walks out of the front door with one bag. The {{family}}s are the weaker for it." },
  } },
  turnLost: { title: "{{name}} told them", body: "{{name}} {{family}} listened to every word you said, and then went home and repeated it at dinner.", options: {
    shrug: { label: "“It was worth asking.”", outcome: "The {{family}}s don’t agree." },
    sorry: { label: "Send flowers", outcome: "They are in the window the next day. Nobody can tell whether it is a joke." },
  } },
  breakDone: { title: "The {{family}}s lose the big one", body: "Their best customer has gone, and everybody knows who took him out to lunch. {{name}} {{family}} closes an office on the same day.", options: {
    take: { label: "Take the customer", outcome: "He pays {{sum}} on the first day." },
    offer: { label: "Offer {{name}} a way out", outcome: "{{name}} would rather lose to you than to anybody else." },
  } },
  breakLost: { title: "He went back to them", body: "You had their best customer at your table, and he ordered the lobster, and then he went back to the {{family}}s and told them about the lobster.", options: {
    laugh: { label: "It was a good lobster", outcome: "You will have to think of something else." },
    bill: { label: "Send {{name}} {{family}} the bill", outcome: "It comes back paid, with a tip." },
  } },
  // --- Aboard the player's ship ------------------------------------------------------------------------------------------------------------------------
  aboardQuarrel: { title: "Trouble aboard", body: "{{name}} and {{other}} haven’t spoken since yesterday, which is hard on a ship this size. {{name}} says {{other}} leaves everything lying about. {{other}} says {{name}} counts things.", options: {
    first: { label: "{{name}} is right", outcome: "{{other}} tidies up, loudly." },
    second: { label: "{{other}} is right", outcome: "{{name}} stops counting, and starts again under the breath." },
    both: { label: "Give them one job to do together", outcome: "It takes them six hours, and by the end they are both angry with the pump." },
    out: { label: "It’s their business", outcome: "It stays quiet aboard. Not the good kind." },
  } },
  aboardWarn: { title: "A word on the bridge", body: "{{name}} waits until the two of you are alone. “I’m telling you this as your friend,” says {{name}}. “{{other}} has had enough of you. And {{other}} has been asking who’d come along.”", options: {
    talk: { label: "Sit down with {{other}} tonight", outcome: "It is not a nice talk, but it is the first one. {{other}} thinks better of you." },
    bonus: { label: "Pay {{other}} {{sum}} on top", outcome: "“What’s that for?” says {{other}}. “For staying,” you say." },
    ashore: { label: "Put {{other}} ashore", outcome: "{{other}} doesn’t look back at the ship." },
    leave: { label: "“{{other}} wouldn’t.”", outcome: "“I hope you’re right,” says {{name}}." },
  } },
});

export const SCHEME_NOTE_TEXTS = Object.freeze({
  short: "You don't have {{sum}}.", nobody: "You need a friend who would do it.", nothing: "You know nothing about them that they want kept quiet.", off: "No ship of yours is there.", costs: "Costs {{sum}}", chance: "{{n}}% likely",
});
// Who told the player (`teller`), what a family lives by, and what somebody wants to open: words put into the sentences above.
export const SCHEME_WORD_TEXTS = Object.freeze({
  friendSaid: "{{helper}} tells you that", earSaid: "{{helper}} {{family}} tells you that", streetSaid: "You hear in the street that",
  builders: "a building firm", haulage: "a haulage firm", pubs: "a string of pubs", paper: "the local paper", garages: "three garages", freight: "a freight firm that flies to the Moon",
  cafe: "a café", bookshop: "a bookshop", bakery: "a bakery", workshop: "a bicycle workshop", bar: "a small bar", flowers: "a flower shop",
  car: "a car", birthday: "a birthday", dog: "a dog", loan: "forty borrowed pounds", song: "a song", chair: "a chair",
});
// What a family is after, and so how it goes about it.
export const SCHEME_WANT_TEXTS = Object.freeze({
  street: "To own everything worth owning around here. They go for money.", seat: "To have everybody who counts at their table. They go for your friends.", name: "To be the first name anybody thinks of. They go for your good name.", peace: "To be left alone. They start things half as often.",
});
// What somebody remembers of the player, by the keys of cards.js.
export const SCHEME_MEMORY_TEXTS = Object.freeze({
  welcomed: "You made them welcome", asked: "You asked them", warned: "You told them whose street it is", deal: "You went into business with them", word: "You put in a word for them", refused: "You turned them down", stood: "You stood by them", against: "You stood against them", table: "You sat them down at one table",
  faced: "You said it to their face", caught: "You caught them at it", pressed: "You used what you know of them", visited: "You came to look at the boat", lent: "You lent them money", doubted: "You didn’t believe in it", taught: "You helped them get ready", aboard: "You took them aboard", promised: "You promised them a seat on your ship",
  peace: "You got them talking again", plate: "You locked them in a kitchen", kept: "You let them keep the money", sat: "You sat in the chair by the window", learnt: "You asked what they had learnt", next: "You said there’d be another chair", same: "You stood up for them too", friends: "You became friends", truth: "You told them the truth",
  told: "You told everybody their secret", unread: "You gave back their papers unread", pried: "You went behind their back", took: "One of them left them for you", flowers: "You sent flowers", broke: "You took their best customer", "way out": "You offered them a way out", tried: "You went after their best customer", bill: "You sent them a bill for lobster", heard: "You listened to them", kind: "You were good to them", hurt: "You hurt them", hold: "You know something about them",
});
