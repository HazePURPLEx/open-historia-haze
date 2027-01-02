/*! Open Historia — the words of the cards that come to him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each card says, and what it says once he has chosen. When it comes and what a choice does are cards.js's, by the same keys. Every word is the
// game's own: no AI writes or reads any of it. These constants are collected into the interface catalog (scripts/i18n/extractStrings.mjs: *_TEXTS).
//
// {{name}} is somebody of his, by first name; {{money90}} is that sum in his own money ("£90"). An option: its label, then what came of it.
export const LIFE_CARD_TEXTS = Object.freeze({
  boiler: { title: "The boiler", body: "The boiler is dead and you can see your breath. Your landlord, by text: “Man can come Thursday. Or get it done and I’ll knock it off the rent.”", options: {
    wait: { label: "Wait for Thursday", outcome: "Four cold nights. Nothing else." },
    pay: { label: "Pay {{money90}} now", outcome: "Warm tonight. The {{money90}} comes off the next rent." },
    mend: { label: "Mend it yourself", outcome: "It runs again, and your landlord owes you a favour." },
  } },
  bench: { title: "Bench four", body: "The arm on bench four drops everything it lifts. The demo is on Friday. Everybody has noticed, and nobody has said it.", options: {
    mend: { label: "Stay late and mend it", outcome: "It’s past ten when the arm puts a full glass down without a sound." },
    boss: { label: "Tell your boss", outcome: "The demo is moved a week." },
    nothing: { label: "Say nothing", outcome: "On Friday the arm drops a glass of water into a client’s lap." },
  } },
  mended: { title: "Who mended bench four?", body: "The demo went perfectly. Your boss is shaking hands with the man from the next bench, who looks at you and doesn’t say a word.", options: {
    me: { label: "“That was me, actually.”", outcome: "Your boss lets go of his hand and shakes yours." },
    him: { label: "Let him have it", outcome: "He owes you a favour." },
    hard: { label: "Shake his hand too, a little too hard", outcome: "He holds his coffee in the other one all afternoon." },
  } },
  courier: { title: "The courier", body: "Two men have a courier up against the shutters of a closed shop. They want the moped. The courier is holding on to the keys with both hands.", options: {
    over: { label: "Walk over", outcome: "It’s over quickly. They run, and the courier still has the keys." },
    police: { label: "Ring the police and stay with him", outcome: "They’re gone before the police come. He’s glad that you aren’t." },
    walk: { label: "Keep walking", outcome: "Behind you, a moped starts." },
  } },
  remote: { title: "The remote control", body: "The woman next door is at your door with a remote control in one hand and a pot of soup in the other. “It’s all in Spanish now,” she says. “I pressed something in November.”", options: {
    soup: { label: "Fix it and stay for the soup", outcome: "She tells you about her grandson. The soup is very good." },
    fix: { label: "Fix it and go", outcome: "It takes nine seconds. She’s delighted." },
    out: { label: "Pretend you’re out", outcome: "She leaves the soup on the mat." },
  } },
  yearToday: { title: "A year today", body: "It’s a year since Mum died. The cemetery in Coventry closes at five. There’s a train at 11:03.", options: {
    go: { label: "Go", outcome: "You tell them both about the ring." },
    work: { label: "Work through it", outcome: "You get a lot done. You couldn’t say what." },
    candle: { label: "Put her photo by the window and light a candle", outcome: "Next door turns the television down, for once." },
  } },
  chemist: { title: "The name over the door", body: "You step into a chemist’s in Croydon to get out of the rain. The sign says G. Marchbank. The man at the counter has Sir Julian’s chin, and he’s telling an old man to pay when he can.", options: {
    ask: { label: "Ask about his brother", outcome: "He turns the sign to Closed." },
    look: { label: "Buy plasters and look around", outcome: "The shop goes on Sir Julian’s page." },
    bill: { label: "Pay the old man’s bill", outcome: "Graham Marchbank will remember you." },
  } },
  brother: { title: "Two teas", body: "Graham Marchbank has made two teas in the back of the shop. “He used to do my homework,” he says. “Then he sent me a bill for it.”", options: {
    fear: { label: "Ask what Sir Julian is afraid of", outcome: "“Being asked the same thing twice,” he says. It goes on Sir Julian’s page." },
    last: { label: "Ask when they last spoke", outcome: "“The day I put my name over the door.” He washes both cups." },
    tea: { label: "Drink your tea", outcome: "It’s good tea." },
  } },
  rowing: { title: "Two thousand metres", body: "The woman on the next rowing machine finishes two thousand metres before you’ve found the strap. She looks at your feet, then at you. “Other way round,” she says.", options: {
    race: { label: "“Race you.”", outcome: "You lose. She laughs." },
    raceWon: { label: "“Race you.”", outcome: "You win. She laughs anyway." },
    show: { label: "“Show me.”", outcome: "She does, and she’s strict about it. Your next session counts double." },
    nod: { label: "Nod and row", outcome: "She’s gone when you look up." },
  } },
  genius: { title: "Where are they now?", body: "An evening paper is running “Child geniuses: where are they now?” They have a photo of you at seventeen, with the robot that climbed stairs. They’re offering {{money300}}.", options: {
    robots: { label: "Take it and talk about robots", outcome: "They print the stairs over two pages." },
    mum: { label: "Take it and talk about Mum", outcome: "Haverstock Pryce sends the paper a letter from its lawyers." },
    no: { label: "Turn it down", outcome: "They print the photo anyway. It’s a good photo." },
  } },
  dark: { title: "The street goes dark", body: "You only meant to charge your phone. Every light in the street goes out, one house after another. In the window opposite, a small girl is pointing at you.", options: {
    lips: { label: "Finger to your lips", outcome: "She puts hers to her lips too." },
    back: { label: "Bring the lights back, one by one", outcome: "She claps." },
    curtain: { label: "Close the curtain", outcome: "By morning, Rostra says it was a substation." },
  } },
  reference: { title: "The reference", body: "A woman from your old job has put you down as a reference. She was late every day for a year. She was also the only one who ever asked how you were.", options: {
    truth: { label: "Tell the truth", outcome: "“Often late,” you write, “and worth waiting for.” She gets the job." },
    perfect: { label: "Say she was perfect", outcome: "She gets the job, and she owes you a favour." },
    silent: { label: "Don’t answer", outcome: "She never finds out it was you." },
  } },
  envelope: { title: "The wrong envelope", body: "The envelope in your tray has your name on it and somebody else’s payslip in it. He does the same job as you. He gets {{money200}} a month more.", options: {
    same: { label: "Ask for the same", outcome: "They promise to look at it." },
    sameWon: { label: "Ask for the same", outcome: "They meet you halfway: {{money100}} a month more from now on." },
    seal: { label: "Seal it again and give it to him", outcome: "He looks at the glue, and then at you, and nods." },
    coffee: { label: "Leave it by the coffee machine", outcome: "By noon everybody knows. By three, so does the boss." },
  } },
  robot: { title: "Does it know it is?", body: "A boy from downstairs has been watching you solder through the open door for ten minutes. “Is it a robot?” he says. Then: “Does it know it is?”", options: {
    torch: { label: "Let him hold the torch", outcome: "He asks forty questions. One of them is good." },
    yet: { label: "“Not yet.”", outcome: "He thinks about that all the way down the stairs." },
    door: { label: "Close the door", outcome: "You get an hour’s work done." },
  } },
  stapler: { title: "The good stapler", body: "Your best worker is standing at your desk in a coat. The firm across the road has offered more. The drawer is already empty.", options: {
    match: { label: "Match it: {{money150}} a month more", outcome: "The drawer fills up again." },
    ask: { label: "Ask what’s wrong", outcome: "It was never the money. It was the chair." },
    shake: { label: "Shake hands", outcome: "They leave you the good stapler." },
  } },
  drill: { title: "The drill", body: "Upstairs has bought a drill. It’s Sunday, ten past seven.", options: {
    nine: { label: "Go up and ask for nine o’clock", outcome: "“Nine’s fair,” he says, and goes back to bed." },
    help: { label: "Go up and help him", outcome: "The shelf is straight now. He owes you a favour." },
    music: { label: "Turn your music up", outcome: "It’s a draw." },
  } },
  parcel: { title: "The parcel", body: "You’ve signed for a parcel for number nine. It’s heavy, and it’s ticking.", options: {
    round: { label: "Take it round", outcome: "It’s a metronome. She teaches the piano, and she makes you listen to a very bad pupil." },
    open: { label: "Open it", outcome: "It’s a metronome. Now you have to explain the tape." },
    mat: { label: "Leave it on her mat", outcome: "It ticks until she comes home on Thursday." },
  } },
  tie: { title: "The tie", body: "Your neighbour’s grandson is at her table, twenty-two and out of work. She’s made him wear a tie. “He’s good with his hands,” she says. He looks at them.", options: {
    job: { label: "Give him a job: {{money1300}} a month", outcome: "He starts on Monday and takes the tie off." },
    ring: { label: "Ring somebody who’s hiring", outcome: "He starts on Monday, and he owes you a favour." },
    soup: { label: "Eat your soup and wish him luck", outcome: "It’s leek." },
  } },
  cat: { title: "The clean washing", body: "A grey cat has come in through the window and gone to sleep on your clean washing.", options: {
    feed: { label: "Feed it", outcome: "It lives here now. Nobody asked you." },
    notice: { label: "Put up a notice", outcome: "Three people ring. None of them knows it has one white foot." },
    out: { label: "Put it out", outcome: "It’s back on the washing by six." },
  } },
  twoYears: { title: "Two years", body: "Your landlord, by text: “Never had anyone pay on the day before. Want to sign for two years? I’d leave the rent where it is.”", options: {
    sign: { label: "Sign", outcome: "The rent can’t go up for two years." },
    less: { label: "Ask for {{money20}} a month off", outcome: "He says “ha”." },
    lessWon: { label: "Ask for {{money20}} a month off", outcome: "He says yes." },
    leave: { label: "Leave it as it is", outcome: "He sends a thumb." },
  } },
  first: { title: "Until the first", body: "Somebody you sat next to at school wants to borrow {{money100}} until the first. You’ve heard about the first before.", options: {
    lend: { label: "Lend it", outcome: "“The first,” they write. “I mean it.”" },
    present: { label: "Give them {{money30}} and call it a present", outcome: "“That’s worse,” they say, and take it." },
    no: { label: "Say you haven’t got it", outcome: "“No worries,” they write, at once. They’d had it ready." },
  } },
  firstCame: { title: "The first", body: "It’s the first. Your phone buzzes: {{money100}}, and a photo of a very large sandwich.", options: {
    quick: { label: "“That was quick.”", outcome: "“I know,” they write. “I’m as surprised as you are.”" },
    sandwich: { label: "Ask about the sandwich", outcome: "It has two kinds of cheese in it. You hear about both." },
  } },
  firstWent: { title: "The first", body: "It’s the first. The message is long. There’s a cousin in it, and a boiler.", options: {
    keep: { label: "“Keep it.”", outcome: "They send you a heart and, by mistake, a photo of the boiler." },
    when: { label: "“When you can.”", outcome: "“The first,” they write." },
    silent: { label: "Don’t answer", outcome: "On the second, they wish you a happy birthday. It isn’t your birthday." },
  } },
  printerMum: { title: "Two missed calls", body: "Your mum has rung twice and left no message.", options: {
    now: { label: "Ring back now", outcome: "It’s the printer. You talk for an hour, eight minutes of it about the printer. You’ve grown closer." },
    tonight: { label: "Ring tonight", outcome: "“Oh, it can wait,” she says. It’s the printer." },
    text: { label: "Text “everything ok?”", outcome: "She sends you a photo of the printer." },
  } },
  printerDad: { title: "Two missed calls", body: "Your dad has rung twice and left no message.", options: {
    now: { label: "Ring back now", outcome: "It’s the printer. You talk for an hour, eight minutes of it about the printer. You’ve grown closer." },
    tonight: { label: "Ring tonight", outcome: "“Oh, it can wait,” he says. It’s the printer." },
    text: { label: "Text “everything ok?”", outcome: "He sends you a photo of the printer." },
  } },
  yearEight: { title: "Year eight", body: "A man is holding a door open for you. He put your bag on the roof every week of year eight. He hasn’t recognised you yet.", options: {
    thanks: { label: "“Thanks.”", outcome: "Halfway down the street, he stops walking." },
    roof: { label: "“How’s the roof?”", outcome: "He goes red. Then he says sorry, badly, and means it." },
    bag: { label: "Put his bag on the roof", outcome: "He has to ask for a ladder." },
  } },
  piano: { title: "The piano", body: "Your friend is moving house on Saturday. There’s a piano. Everybody else has been told about the piano.", options: {
    carry: { label: "Go and carry it", outcome: "It’s in. {{name}} owes you a favour." },
    movers: { label: "Pay for movers", outcome: "Nobody had told the movers about the piano." },
    busy: { label: "Say you’re busy", outcome: "“Everyone’s busy,” your friend says. “It’s strange.”" },
  } },
  wallet: { title: "The wallet", body: "There’s a wallet on the seat of the bus: {{money140}}, a driving licence, and a strip of photos of two people laughing in a booth.", options: {
    address: { label: "Take it to the address", outcome: "He doesn’t count the money. He looks for the photos." },
    driver: { label: "Give it to the driver", outcome: "She has a drawer for them." },
    keep: { label: "Keep the money and post the rest", outcome: "The photos get home." },
  } },
  rowC: { title: "Row C", body: "A man in a hurry pushes a theatre ticket into your hand. Row C. “My wife’s having a baby,” he says. “I mean now.”", options: {
    in: { label: "Go in", outcome: "It’s good. The seat beside you stays empty all night." },
    sell: { label: "Sell it outside", outcome: "{{money35}}, from a man who asks twice if it’s real." },
    give: { label: "Give it to the woman counting coins at the box office", outcome: "She doesn’t say thank you. She runs." },
  } },
  cheese: { title: "CHEESE", body: "Somebody has paid {{money600}} into your account by mistake. The reference says CHEESE.", options: {
    bank: { label: "Ring the bank", outcome: "They’re very sorry about the cheese. The {{money600}} goes back." },
    wait: { label: "Wait and see", outcome: "It goes back by itself after nine days." },
    spend: { label: "Spend it", outcome: "You have a good week. Then they want it back, at {{money50}} a month." },
  } },
  volvo: { title: "The blue Volvo", body: "A parking fine: {{money60}}, or {{money30}} if you pay this week. It’s for a blue Volvo. You don’t have a blue Volvo.", options: {
    write: { label: "Write to them", outcome: "They thank you for your letter about your Volvo." },
    pay: { label: "Pay the {{money30}}", outcome: "You never hear about the Volvo again." },
    look: { label: "Look for the Volvo", outcome: "It’s outside number eleven. He’s had your post since March." },
  } },
  volvoEnds: { title: "About your Volvo", body: "A letter about the blue Volvo. They have looked into it, and you were right. The fine is cancelled. They’ve put in a form for you to say how they did.", options: {
    form: { label: "Fill in the form", outcome: "Question one asks for the number plate of your Volvo." },
    wall: { label: "Hang the letter in the hall", outcome: "Visitors ask about the Volvo." },
    bin: { label: "Put it in the bin", outcome: "The next letter asks why you haven’t filled in the form." },
  } },
  terry: { title: "Terry", body: "Two men at the bus stop are sure that you’re Terry. Terry owes them {{money200}}.", options: {
    not: { label: "“I’m not Terry.”", outcome: "They don’t believe you. It’s over quickly, and it’s the two of them who miss the bus." },
    notCharm: { label: "“I’m not Terry.”", outcome: "They look at your shoes. Terry, it turns out, would never." },
    hit: { label: "Hit the bigger one", outcome: "The smaller one says that you’re nothing like Terry, and helps him up." },
    some: { label: "Give them {{money20}} from Terry", outcome: "“Tell him that’s a start,” they say." },
  } },
  oneStar: { title: "One star", body: "“One star. Works perfectly. I just don’t like it.” Four hundred people have found this helpful.", options: {
    answer: { label: "Answer it", outcome: "“Fair,” you write. Nine hundred people find that helpful." },
    ring: { label: "Ring him", outcome: "He’s right about the handle." },
    down: { label: "Get it taken down", outcome: "By evening there are eleven like it." },
  } },
  jumper: { title: "The jumper", body: "There’s a jumper on your chair that isn’t yours. It was cold in here, {{name}} says. That was Tuesday. There’s a toothbrush now.", options: {
    drawer: { label: "Clear a drawer", outcome: "{{name}} says it’s only a drawer, and fills it in four minutes. You’ve grown closer." },
    milk: { label: "Say nothing and buy more milk", outcome: "By Sunday there’s a plant." },
    back: { label: "Give the jumper back, washed", outcome: "{{name}} takes a long time to fold it." },
  } },
  chapter: { title: "Chapter nine", body: "The café is full. Somebody asks if the chair is free, sits down and opens the same book as yours, four chapters ahead. They see you look. “Don’t ask,” they say.", options: {
    die: { label: "“Does he die?”", outcome: "“Which one?”" },
    wait: { label: "Ask them to wait for you at chapter nine", outcome: "They write a number in the margin." },
    read: { label: "Read faster", outcome: "You’re up till three. He dies." },
  } },
  busy: { title: "Busy", body: "“You’ve been busy,” {{name}} says, and carries on peeling a potato.", options: {
    stay: { label: "Stay in tonight", outcome: "Whatever else was planned tonight is off. You peel the rest together." },
    off: { label: "“Go on, tell me off properly.”", outcome: "{{name}} does. It takes six minutes. Then you order food, and you’re all right again." },
    have: { label: "“I have, yes.”", outcome: "The potato gets very small." },
  } },
  rye: { title: "Rye", body: "Your ex is two people ahead of you in the bakery, with somebody tall.", options: {
    hello: { label: "Say hello", outcome: "He’s called Colin. He’s really nice, which is annoying." },
    bread: { label: "Study the bread", outcome: "You now know a lot about rye." },
    leave: { label: "Leave", outcome: "Outside, you remember you came for milk." },
  } },
  radios: { title: "Dead radios", body: "A man at the market wants {{money25}} for a box of dead radios. One of them isn’t a radio.", options: {
    buy: { label: "Buy the box", outcome: "You don’t know what it is either. But they’re good parts for your next project." },
    buyKnown: { label: "Buy the box", outcome: "You know what it is, and a collector pays {{money90}} for it." },
    offer: { label: "Offer {{money10}}", outcome: "“Fifteen,” he says, “and you carry it.” They’re good parts for your next project." },
    offerKnown: { label: "Offer {{money10}}", outcome: "“Fifteen,” he says, “and you carry it.” You know what it is, and a collector pays {{money90}} for it." },
    walk: { label: "Walk on", outcome: "Behind you, somebody says, “Twenty-five? Really?”" },
  } },
  pauline: { title: "Pauline", body: "An envelope is going round at work for Pauline. Nobody can tell you who Pauline is.", options: {
    five: { label: "Put in {{money5}}", outcome: "A week later there’s a thank-you card with a horse on it." },
    twenty: { label: "Put in {{money20}}", outcome: "Everybody sees." },
    sign: { label: "Only sign the card", outcome: "“Good luck, Pauline!” Everybody else has written that too." },
  } },
  profit: { title: "What’s left", body: "Everything’s paid and there’s money left over. You check it three times. Nobody gave it to you.", options: {
    back: { label: "Put it back into the firm", outcome: "It’s gone by Friday, on things you’d been putting off." },
    chips: { label: "Take everybody out for chips", outcome: "Somebody makes a speech about vinegar." },
    frame: { label: "Frame a pound", outcome: "It costs {{money8}} to frame a pound." },
  } },
  polling: { title: "Polling day", body: "They’ve put the polling station in a primary school. The booths are made for people of six.", options: {
    vote: { label: "Vote", outcome: "You do it on your knees, like everybody else." },
    count: { label: "Vote, then help with the count", outcome: "You stack chairs until four and hear the result before the country does." },
    home: { label: "Stay at home", outcome: "They manage." },
  } },
  birdcage: { title: "The birdcage", body: "A family has come to the community centre round the corner, out of the war on television. They have two bags and a birdcage. The bird is fine.", options: {
    help: { label: "Bring blankets and stay to help", outcome: "By midnight everybody has a bed. The bird has the windowsill." },
    box: { label: "Leave {{money50}} in the box", outcome: "It’s mostly coins in there. Yours makes no sound." },
    bird: { label: "Ask what the bird is called", outcome: "“President,” says the father. “He talks too much.”" },
  } },
  photo: { title: "A bad photo", body: "The man opposite you on the train is reading about you. He turns the page, sees you, and turns it back.", options: {
    bad: { label: "“It’s a bad photo.”", outcome: "He holds it up beside your face. “It is,” he says." },
    sign: { label: "“Shall I sign it?”", outcome: "“No,” he says. Then: “Go on.”" },
    window: { label: "Look out of the window", outcome: "So does he, politely, for nineteen minutes." },
  } },
  watch: { title: "Ten to four", body: "It’s a year since Dad died. His watch has stopped at ten to four.", options: {
    wind: { label: "Wind it", outcome: "That’s all it was." },
    man: { label: "Take it to the man on Mare Street", outcome: "He opens it, cleans it and won’t take your money. “Your dad came in every spring,” he says." },
    leave: { label: "Leave it", outcome: "It’s right twice a day. He used to say that." },
  } },
  fridge: { title: "The fridge", body: "The robot takes its first step. Then it takes eleven more and walks into the fridge.", options: {
    turn: { label: "Teach it to turn", outcome: "It turns. It looks as if it had thought of it by itself." },
    film: { label: "Put the film on Rostra", outcome: "Forty thousand people watch it meet the fridge." },
    move: { label: "Move the fridge", outcome: "It finds the fridge." },
  } },
  onTime: { title: "On time", body: "Your old professor at Imperial has written to you. It’s four lines. The last one is: “The students ask about you. I tell them you were always on time.”", options: {
    speak: { label: "Go and speak to them", outcome: "You’re early." },
    write: { label: "Write back", outcome: "Four lines. It takes you an hour." },
    drawings: { label: "Send him the drawings", outcome: "He finds a mistake on page three." },
  } },
  jar: { title: "The jar", body: "You only meant to open a jar. The lid is in the ceiling.", options: {
    others: { label: "Practise on the other jars", outcome: "You go through nine. One survives." },
    down: { label: "Get it down", outcome: "Now there’s a hole." },
    calendar: { label: "Hang the calendar over it", outcome: "It’s the only calendar in Hackney on a ceiling." },
  } },
  shareholder: { title: "Dear shareholder", body: "A glossy booklet has come through the door. “Dear shareholder.” On page two Sir Julian is smiling beside a hospital bed. There’s a meeting in May, with lunch.", options: {
    come: { label: "Say you’re coming", outcome: "They send you a badge with your name on it." },
    numbers: { label: "Read the numbers at the back", outcome: "Page 94 says what a year of that treatment costs to make: £1,140." },
    bin: { label: "Put it in the bin", outcome: "The lid won’t shut on his face. You push." },
  } },
  meeting: { title: "The meeting, with lunch", body: "Two hundred people in a hotel ballroom, and Sir Julian behind a long table with water jugs. “Any questions?” he says, and looks at the clock. Somebody is walking along the rows with a microphone.", options: {
    ask: { label: "“What does a year of it cost to make?”", outcome: "The room goes quiet. “I don’t have that number here,” he says. It’s on page 94." },
    listen: { label: "Stay for lunch and listen", outcome: "Two of his directors complain about him over the salmon. It goes on his page." },
    eat: { label: "Eat the lunch and leave", outcome: "It’s the best thing that firm has ever given you." },
  } },
  outside: { title: "Outside the shop", body: "A woman stops you outside the shop. She remembers your family from the papers. Her son has what your mum had. She doesn’t ask you for anything. She only wants to know if it hurt.", options: {
    truth: { label: "Tell her the truth", outcome: "“At the end, no.” She holds on to your sleeve for a moment." },
    name: { label: "Ask for her name", outcome: "She writes it down for you. The ring can make what her son needs. Whether it does is up to you." },
    go: { label: "Say you have to go", outcome: "“Of course,” she says. “You’ve been very kind.”" },
  } },
  breakfast: { title: "Breakfast television", body: "Sir Julian is on the sofa of a breakfast show. They ask what keeps him awake at night. “Patients,” he says. You hear it again through the wall, half a second late.", options: {
    end: { label: "Watch to the end", outcome: "He has a bad knee, a driver called Stephen and a table he always books. It goes on his page." },
    ring: { label: "Ring the show", outcome: "You’re caller nine. They take eight." },
    off: { label: "Turn it off", outcome: "Next door, he goes on for another eight minutes." },
  } },
  barber: { title: "The barber", body: "The barber on the corner won’t take your money any more. You never told him that.", options: {
    pay: { label: "Pay him anyway", outcome: "His hands are steadier the next time." },
    thanks: { label: "Say thank you", outcome: "It’s a very careful haircut." },
    who: { label: "Ask who he used to pay", outcome: "He tells you, into the mirror." },
  } },
  colander: { title: "The colander", body: "A small boy on the bus is wearing a bedsheet and a colander. “I’m him,” he tells you. “The one from the news.”", options: {
    good: { label: "“Is he good or bad?”", outcome: "“He hasn’t decided,” says the boy." },
    elbows: { label: "“He’d keep his elbows in.”", outcome: "The boy keeps his elbows in." },
    saw: { label: "Say you saw him once, close up", outcome: "The whole top deck knows before the next stop." },
  } },
  virus: { title: "Your computer has a virus", body: "A man rings to say that your computer has a virus and he’ll need your card number. Behind him you can hear fifty other people saying the same thing.", options: {
    jax: { label: "Give JAX the line", outcome: "Fifty phones go quiet. £3,100 goes back to eleven pensioners." },
    talk: { label: "Keep him talking", outcome: "Forty minutes. He tells you about his sister’s wedding." },
    hang: { label: "Hang up", outcome: "You hear it ring next door." },
  } },
  rupert: { title: "Rupert", body: "They’ve let you into the wrong party. The champagne is good, and everybody thinks you’re called Rupert.", options: {
    be: { label: "Be Rupert", outcome: "By midnight Rupert has been offered a vineyard and a seat on a committee." },
    not: { label: "“I’m not Rupert.”", outcome: "“Nobody is,” says the woman with the list, and gives you a drink." },
    coat: { label: "Leave in a better coat", outcome: "It’s Rupert’s." },
  } },
  firstFloor: { title: "The first shift", body: "The scanner they’ve given you beeps at everything except parcels. Two bays down, somebody has been watching you fight it for ten minutes, eating an apple.", options: {
    ask: { label: "Ask them how it works", outcome: "There’s a knack to it, and a name for the scanner that you can’t repeat. You have lunch together." },
    alone: { label: "Work it out yourself", outcome: "By two o’clock it beeps when you want it to." },
    carry: { label: "Leave it and carry twice as much", outcome: "Nobody asks about the scanner. Your arms do." },
  } },
  firstCounter: { title: "The kettle", body: "A man puts a kettle on the counter and wants his money back. You’ve worked here for an hour. You don’t sell kettles.", options: {
    kind: { label: "Explain, kindly", outcome: "He thanks you and takes the kettle home again." },
    ask: { label: "Ask whoever’s on with you", outcome: "“He comes every week,” they say. “It’s always a kettle.” You have an ally." },
    buy: { label: "Give him {{money8}} for it", outcome: "You own a kettle. It works." },
  } },
  firstDesk: { title: "No login", body: "Nobody has a login for you. You’ve sat at an empty desk since nine, and every few minutes somebody asks whether you’re being looked after.", options: {
    round: { label: "Go round and introduce yourself", outcome: "Fourteen names. You keep nine of them." },
    tea: { label: "Make tea for the whole row", outcome: "The one without sugar shows you where everything is, and who to avoid." },
    read: { label: "Read every file on the shelf", outcome: "By five you know what the firm does. Not everybody here does." },
  } },
  firstBench: { title: "The wrong side of the glass", body: "Your badge opens every door but the one to your own bench. Through the glass somebody waves, and goes on working.", options: {
    knock: { label: "Knock until they let you in", outcome: "They show you the bench, and which machine lies." },
    badge: { label: "Get the badge put right", outcome: "It takes an hour. Security knows your name now." },
    follow: { label: "Walk in behind the next one", outcome: "Nobody asks." },
  } },
  firstSpace: { title: "The thing behind the glass", body: "Past the second door, under white light, stands a satellite the size of a fridge. Soon it’ll go round the Earth every ninety minutes. Your new boss is waiting for you to say something.", options: {
    how: { label: "“How does it get up there?”", outcome: "Somebody who works with rockets spends their whole lunch telling you." },
    breaks: { label: "“What breaks first?”", outcome: "“The wheels that turn it,” says your boss, and looks at you twice." },
    nice: { label: "“Nice.”", outcome: "It is nice." },
  } },
  double: { title: "Who can stay till ten?", body: "Two people are off and the lorry is early. Your supervisor goes from bay to bay, asking who can stay till ten.", options: {
    stay: { label: "Stay for {{money70}}", outcome: "It’s dark when you leave, and the {{money70}} is yours tonight." },
    train: { label: "Stay without the extra, if they show you how the shift is run", outcome: "You learn who decides what, and how little of it is written down." },
    home: { label: "Go home", outcome: "They manage." },
  } },
  till: { title: "Short in the till", body: "The till is {{money20}} short. There were two of you on tonight, and the manager is counting it a third time.", options: {
    pay: { label: "Put in {{money20}} of your own", outcome: "The manager saw you do it. From next week you close up." },
    count: { label: "Count it with the manager", outcome: "It’s one note stuck to another. You’re shown how the books are done." },
    me: { label: "“It wasn’t me.”", outcome: "It wasn’t." },
  } },
  nought: { title: "A nought too many", body: "A price went out this morning with a nought too many. Your name isn’t on the letter. The one whose name it is has gone to lunch.", options: {
    ring: { label: "Ring the customer yourself", outcome: "They laugh, and ask for you by name from then on." },
    tell: { label: "Tell whoever wrote it, and nobody else", outcome: "It’s put right by two. They owe you a favour." },
    boss: { label: "Tell the boss", outcome: "The boss is grateful. Nobody else is." },
  } },
  oneDrink: { title: "One drink", body: "{{name}} from work is waiting by the door with a coat on. “One drink,” they say, and then, not looking at you, that the rent is {{money60}} short this month.", options: {
    go: { label: "Go, and buy the first round for {{money15}}", outcome: "It’s four drinks. You know a lot more about {{name}} now." },
    lend: { label: "Lend them the {{money60}}", outcome: "{{name}} writes it on a beer mat and signs it. They owe you one." },
    home: { label: "Go home", outcome: "“Next week, then,” says {{name}}." },
  } },
  opening: { title: "There’s a job going", body: "It’s on the board by the kettle: {{role}}, {{at}}. Two people have already told you it should be you, and the pay is better.", options: {
    take: { label: "Take it", outcome: "You start today. What you had learned was enough." },
    raise: { label: "Stay, and show your boss the note", outcome: "“Good luck with it,” says your boss." },
    raiseWon: { label: "Stay, and show your boss the note", outcome: "Your boss reads it twice. You’re paid {{money100}} a month more." },
    pass: { label: "Tell somebody who needs it more", outcome: "They get it. They owe you a favour." },
  } },
  crate: { title: "It has to catch a rocket", body: "A wheel the size of a cake tin, without which the satellite can’t turn. It has to be at the launch site by {{closes}}, and the rocket goes on {{leaves}}. The ordinary van gets there on {{slow}}.", options: {
    drive: { label: "Drive it there tonight, for {{money20}}", outcome: "Four hours there and four back. Somebody signs for it at the gate." },
    extra: { label: "Take tonight’s extra shift for {{money60}}, and let the van have it", outcome: "The {{money60}} is yours. The crate goes with the van." },
    ring: { label: "Ring the launch site and ask for one more day", outcome: "“One day,” they say. “Because you asked.” The van will do." },
  } },
  flew: { title: "It’s up", body: "On the canteen television a rocket goes up, very slowly and then very fast, and the satellite with your wheel in it is on top. They need somebody on Saturday to set up the dish that will listen to it.", options: {
    dish: { label: "Go, for {{money120}}", outcome: "At 14:06 it comes over the hill and says its own name. You’re the first to hear it." },
    watch: { label: "Stay and watch the first pass with the others", outcome: "Everybody claps at a green line. You now know everybody." },
  } },
  stayed: { title: "Still behind the glass", body: "The rocket went without it. The crate came a day too late, and the satellite is still behind the glass. The next flight is on {{again}}, and the Saturday’s work at the dish waits with it.", options: {
    see: { label: "See to it that it’s on the next one", outcome: "You put your own name on the list." },
    bench: { label: "Ask to help test it while it waits", outcome: "You learn what every wire on it is for." },
  } },
  window: { title: "The card in the window", body: "HANDS WANTED, says a card in the newsagent’s window. TODAY. CASH. Outside stands a van with its engine running.", options: {
    in: { label: "Get in", outcome: "A whole restaurant, down four flights of stairs. {{money55}} and a sandwich." },
    ask: { label: "Go in and ask who else is hiring", outcome: "The newsagent knows everybody. Now you know the newsagent." },
    walk: { label: "Walk on", outcome: "The van leaves without you." },
  } },
});

// Around a card's own words.
export const LIFE_CARD_NOTE_TEXTS = Object.freeze({
  costs: "Costs {{sum}}",
  needs: "You need {{bar}} {{value}}.",
  short: "You haven’t got {{sum}}.",
  firm: "You need a firm of your own with people in it.",
  gains: "{{bar}} +{{by}}",
  money: "+{{sum}}",
  joins: "{{who}} is one of your people now",
});
