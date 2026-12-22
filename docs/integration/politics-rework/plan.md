# Politics: power, not paperwork

**22 December 2026 · Claude B · `plan/politics`. A proposal, on hold at the owner's word (20:23) until there is one full plan with stats, war, robots and what people want in it.** Nothing is built, and nothing here is agreed until he says so.

**In one line:** throw out the political career forms and replace them with a grip on a country that you build through people, votes and fear, until you're running it.

- [What's wrong today](#whats-wrong-today)
- [The idea](#the-idea)
- [How it plays](#how-it-plays): your grip, politicians, votes, laws
- [Any country, not just Britain](#any-country-not-just-britain)
- [Four ways to the top](#four-ways-to-the-top)
- [Running the country](#running-the-country)
- [What you see and what you say](#what-you-see-and-what-you-say)
- [Decisions for you](#decisions-for-you)
- [How it connects to the other plans](#how-it-connects-to-the-other-plans)
- [Build steps](#build-steps)
- [For whoever reviews this](#for-whoever-reviews-this)

## What's wrong today

All of this was tested on 6.6's own code with `repro/politics-today.mjs` on the board, not guessed. No AI was called.

| You try to | What happens |
| --- | --- |
| Stand for the council | Works only while your home is the starting Hackney room |
| The same, from a penthouse, a warehouse or another flat in Hackney | "Which district do they live in?" Nothing in the game can take the answer |
| Stand after May 2018 | There is one election, on 3 May 2018, and no other. After it, the game asks you to confirm you're eligible, and when you do, it asks again, for ever |
| Join a party, become an MP, ask a friend to stand | Refused every time. The game waits for approvals that nothing ever gives |
| Use your fame | Full fame and influence scores 41 of the 50 needed. So does a nobody |
| Win | You can table a motion. It stays "tabled" for good |
| Write an Action that makes you Prime Minister | The country's record says you are. The game gives you no powers, shows no office, and won't let you resign |
| Look at Parliament | Blank. None of the 202 countries has seat numbers, and only 26 have party leaders |
| Change Brexit, or who wins in America | They are written into the scenario to happen as they really did, unless your AI decides you've changed things. There is no vote to push |

**Why it's like this.** It was built as a set of checks on what you may do. Each check waits for proof, and most of the proof was never connected. Your character is a genius with powers, money and fame, and none of that reaches it.

**What does work and stays:** the record of who runs each country, the law book, election dates, and time skips saving a change of leader.

## The idea

Politics becomes three things: **your grip** on a country, the **politicians** in it, and the **votes** coming up. Everything you're good at counts: money, fame, looks, powers, robots, companies, secrets.

Three promises:

1. **It never says you can't.** If it's unlikely, people say no to you in the story, and you find another way.
2. **Your Actions still happen exactly as written.** Write "I become Prime Minister" and you are, with the powers.
3. **It leaves you alone if you're not interested.** Politics stays in the news, and nothing asks you for anything until you get involved.

## How it plays

### Your grip, 0 to 100

One number for each country, starting at 0 in all of them. The game adds it up from what's really on your records, and tapping it shows you why it's what it is.

| Where it comes from | At most |
| --- | --- |
| **You're known:** your Public profile, or the Emperor's fame for what you do as him | 20 |
| **You pay for things:** jobs, donations, what your companies do there | 15 |
| **Your people in power:** each politician who's yours, by how big their job is | 40 |
| **What you hold over them:** secrets, favours owed, fear | 25 |
| **An office you hold yourself** | Counts on top. Running the country is 100 |

What it gets you, in how people treat you:

| Grip | What it's like |
| --- | --- |
| 0 | They've never heard of you |
| 20 | Local politicians meet you. Your letters get answered |
| 40 | Ministers take your calls. You can get a law quietly dropped |
| 60 | The government puts your law forward and gives your people jobs |
| 80 | You choose who leads it |
| 100 | It's yours, whoever's name is on the door |

These are not locks. They tell your AI how a minister reacts when you ring. It never drains away by itself. It replaces the Political influence stat, which today does nothing in the game's own sums.

### Politicians as people

Every country has a cast: whoever runs it, the people round them, whoever wants their place, and a few lower down with something to gain. Britain, where you start, has about 20 written in from the first day, with the people running for Mayor of London and the faces of Leave and Remain among them. Each has a short card:

- **Their job and party**
- **What they want:** a promotion, money for their town, to be rid of someone
- **What they think of you:** from "hates you" to "yours"
- **What you have on them:** a favour owed, a secret, a deal

You get at them the way you get at anyone. Message them, meet them, fund them, do them a favour, threaten them, let Magnetism do its work, or let the Emperor visit. When one becomes **yours**, they vote how you say, tell you things and count towards your grip.

They have their own page, so the People screen doesn't fill up. One moves onto it once you've really met. Imogen Thursfield, already in 6.6, is the obvious first: she wants a seat.

**Real and invented.** Real politicians are there for politics: meet them, persuade them, fund them, oppose them. The ones with dirty secrets, and the ones you can get close to, are invented. That's how your rules already treat real people.

### Votes you can swing

A vote has a name, a date, two or more sides, and the numbers as they stand. Elections, referendums, by-elections, party leaderships and laws all work the same way.

**It starts from what really happened.** Do nothing and history goes the way it did. Brexit starts at Leave 51.9, Remain 48.1, so you need to move two points.

**Everything you do for a side moves it.** Your AI judges how much one thing counted, and the game does the sum:

| How big it was | Moves it by |
| --- | --- |
| Small: a post, a donation, a day knocking on doors | half a point |
| Medium: a rally, a front page, a well-known name coming over | 1 point |
| Large: you win the TV debate, a minister switches sides | 2 points |
| Huge: a scandal breaks, the Emperor speaks to the country | 4 points |

The more famous you are, the more it's worth, from half to double. On the day, whoever is ahead wins. No dice, so you always know where you stand.

**2016 has these from the start.** 27 countries have their next election date in the game already, America's included:

| Vote | Date | As it really went |
| --- | --- | --- |
| Mayor of London | 5 May | Sadiq Khan |
| Britain and the EU | 23 June | Leave, 51.9 to 48.1 |
| Next Prime Minister | July | Theresa May |
| President of the United States | 8 November | Donald Trump |

**What you change stays changed.** If Remain wins, Cameron doesn't resign and there's no July leadership contest. The scripted events after it are dropped or rewritten to fit.

### Laws

You say the law you want, in your own words. What happens next depends on your grip:

- **Low:** you need someone inside to carry it. In Britain that's an MP and a vote in Parliament, with seats for and against, and you push it like any other vote.
- **60 and up:** the government brings it, so you start ahead.
- **100:** you say it and it's law.

A law that passes goes in the law book and **does something**. Time skips are told it's in force and what it's changing, so a robot workers' law shows up in the news, in your companies and in how people talk to you.

## Any country, not just Britain

Nothing here is built for Britain alone. Your grip, the politicians and the votes are the same everywhere. What changes is **who really decides**, and the game knows that for all 202 countries: what kind of government each has, who leads it, how popular they are and how steady it is.

| Kind of country | For example | Who you need | How power changes hands |
| --- | --- | --- | --- |
| **Parliament decides** | Britain, Germany, India, Japan | The party leaders and their MPs | Elections, leadership contests, a government losing its majority |
| **A president decides** | America, Brazil, Mexico | The president, the people paying for the campaign, and Congress for laws | The presidential election |
| **Both share it** | France | The president and the prime minister, who may not agree | Either one falling |
| **One party decides** | China, North Korea | The inner circle at the top of the party | A party congress, a purge, a chosen successor |
| **A royal family decides** | Saudi Arabia, Bahrain | The king, the princes and whoever has his ear | Who's named heir |
| **The army or one strongman decides** | Thailand, Belarus | The generals and the guard | A coup, or the strongman's death |

A few don't fit neatly. Iran has elections with a supreme leader above them, and Yemen and Libya are at war with themselves. There your AI is told what's on the country's record and goes by that.

**Every one of those is a vote you can push,** even where nobody votes. In Britain the sides are Leave and Remain and the numbers are the public. In Saudi Arabia the sides are two princes and the numbers are how much of the court is behind each. You push it the same way, and on the day whoever is ahead wins.

**The same grip feels different:**

- **At 60 in America,** a senator puts your bill to Congress.
- **At 60 in China,** someone in the inner circle has a quiet word and it becomes policy.
- **At 60 in Saudi Arabia,** a prince takes it to the king and it's done by Friday.
- **At 100 anywhere,** you say it and it happens.

**Standing yourself** works where there are elections. Where there aren't, you rise another way: marry in, get adviser to the king, become the general's right hand, or just take it.

**When a country fills in.** You don't get 202 casts at once. A country gets six to eight people the first time you matter there: you move in, open a business, make a friend high up, or ask JAX about it. They stay, and more turn up as you meet them. JAX does it in the message he's already writing, so it costs no extra call.

**You can have a grip on lots at once.** The Power page shows a card for each country you've a grip on, biggest first. They help each other: owning the American president makes London listen.

## Four ways to the top

All four use the same grip, people and votes, so you can mix them.

| Way | What it's like | Suits |
| --- | --- | --- |
| **Pull the strings** | Fund them, own them, put them in office. Nobody knows it's you | The Architect |
| **Stand yourself** | Pick a seat or an office, campaign, win it, climb, all the way to the top job | The Paragon |
| **Start a movement** | Your own party, with your name and your cause. It grows, takes seats and eats the old parties | The Paragon or the Architect |
| **Take it** | The Emperor gives a country a choice. It kneels, stalls or fights | The Warlord |

**Standing yourself** needs no forms. "I want to be MP for Coventry" or "I'm running for Senate in Texas" starts it. If there's no election due, a by-election can be found or made, which is a job for your friends.

**A movement** only ever starts because you start it.

**Taking it** uses what's there already: your powers, robots and strikes if they fight. A country that kneels goes to 100, and you choose who fronts it.

**I'd build "pull the strings" first.** It works from day one, it's the most fun with money and secrets, and the other three need the people and votes it brings.

## Running the country

When you or someone of yours is in charge:

- **Pick who does the top jobs,** whatever that country calls them. Anyone you like.
- **Set three promises.** People judge you by them, and they show up in the news.
- **Decisions come to you,** about one a month: a strike, a spy scandal, a phone call from Washington. You answer in your own words and it happens. JAX or a minister can handle them all if you'd rather.
- **Approval** goes up and down with what you do. It changes how people talk to you.

## What you see and what you say

**Three pages instead of eight:** **Power** (your grip, why, and what's coming up), **People** (the politicians) and **Votes and Laws**.

| You say to JAX | What happens |
| --- | --- |
| How's Brexit looking? | The numbers, what's moved them, and the days left |
| Put £200,000 into Remain, quietly | Paid, Remain moves up, and nobody knows |
| Who can I get to in the cabinet? | Who wants something you can give |
| Who really runs Saudi Arabia, and who's next? | The people who count there, and where they stand |
| Get me something on the Home Secretary's aide | An order for your people. What they find goes on the card |
| I want to be an MP | He finds you a seat and you're standing |
| Make Imogen the candidate in Coventry | It becomes a vote you can push |
| Robots should be allowed to own property. Make it law | Becomes a law to push, or is law at once if you run the place |

## What your AI is sent

These are estimates. The real size gets measured and shown to you before anything goes in.

- **Not involved in politics:** less than today. The career forms cost 1,375 characters in every message to JAX, and they go.
- **Involved:** about 1,000 more than today in a message to JAX, and about 900 more in a time skip. That's under 1% of each.
- Only open votes, politicians you've dealt with and countries you've a grip on are sent.
- No extra AI calls.

## Decisions for you

| Question | My pick |
| --- | --- |
| Which way to the top comes first? | Pull the strings |
| If you do nothing, does history happen as it did? | Yes |
| Is there luck on the day? | No. Whoever's ahead wins |
| Can you lose power once you have it? | Only by losing a vote, and you're told a month before. An Action settles it however you write it |
| Can you be caught pulling strings? | It can be a story, never a punishment. Your grip doesn't drop for it |
| Do real politicians stay politics only? | Yes, as your rules have it now |
| Which countries are written in by hand? | Britain and America, for the 2016 votes. The rest fill in as you go |
| Fix "an Action makes me Prime Minister" now, before the rest? | Yes. It's small, and it breaks your rule that Actions happen as written |
| Anything here you don't want? | Movements could wait or go. The other three matter more |

## How it connects to the other plans

Politics sits in the middle, so these need agreeing before anything is built.

| Plan | Politics needs from it | Politics gives it |
| --- | --- | --- |
| **Stats** (Claude A) | Two numbers for each country: **Support** and **Stability** | Laws, votes and your decisions move them |
| **War** (Claude C) | Who's at war, who's winning, who has taken what | Who decides on war and peace, and how to get to them |
| **What people want** (Claude C) | What each politician is after | People worth having one: ministers, princes, generals |
| **Robots** (Claude B) | Jobs and factories in a country, and squads if you take it by force | Laws about robots, and how people feel about the ones they see |
| **Storylines** (in the game now) | A vote you're part of carries on from skip to skip | Reasons for new ones to start |

**With stats.** When a government's Support is low, its side starts behind and its people are easier to win over. When Stability is low, a vote can come early: an election, or a coup. A law or a decision moves both, and you see why. That needs one Support and one Stability for each country, not two of each as now, and it needs them in your one-person game, which has no country stats at all today.

**With war.** Wars are started and stopped by people, so they're people you can get to:

- With enough grip you can talk a president out of a war, or into one.
- Losing a war costs a government Support, so its enemies at home get braver. Winning does the opposite.
- Take a country by force and it goes to grip 100. Then you choose who fronts it, and how the people there feel about it is its Support.
- A new leader may want peace. Changing who's in charge becomes a way to end a war.

**With robots.** Your robot factories are jobs, and jobs are grip. A country that's scared of robots may bring a law against them, which is a vote you can push. If the Emperor makes his demand, a squad at the gates is a good reason to say yes.

**With what people want.** A minister wants to be leader and you can make it happen. That's most of "pull the strings", so his plan should be built first.

**One way of working for all five:**

1. **The same words for how big something was:** small, medium, large, huge. Your AI picks the word, and the game does the sum.
2. **One number for each thing,** kept in one place and read by everything.
3. **You can always see why** a number moved.
4. **Actions come first,** and happen as written.

**The order I'd build in:** agree the stats, then what people want, then politics step 1, then war, then politics step 3, which needs both. Robots step 1 depends on none of them, so it can go in at any point.

## Build steps

You play each one before the next starts.

1. **Pull the strings, in any country.** The old career forms go. Grip, politicians and votes for all six kinds of country, with Britain and America written in for 2016, and the three new pages. *You can play:* stop Brexit with a minister in your pocket, choose the next American president, or back a Saudi prince.
2. **Take office.** Standing anywhere, laws that pass and do something, ministers, promises and decisions. *You can play:* go from nobody to Prime Minister and change the country.
3. **Take it.** The Emperor's ultimatum, and movements that can spread from one country to the next. *You can play:* rule several countries at once, from the front or from behind.

Britain's politicians and the 2016 votes go in the 6.7 scenario. A game you're already playing gets them the first time you ask JAX about politics.

## What could go wrong

- **Your AI might be too generous,** and call everything huge. The card shows what each thing was judged as, and you or JAX can change it.
- **History might not follow a change.** Stop Brexit and an event months later may still mention it. The changed result is told to every skip, and it's the first thing to look for when you play.
- **A small country's cast might be thin or wrong.** Your AI knows Washington better than it knows Tuvalu. You can correct anyone by telling JAX.
- **It could take over.** Unless you're involved, no more than one political event a month concerns you.

## What it won't do

- No eligibility checks, districts, deadlines, spending limits or confirmations.
- No rivals plotting against you, and no movement or cult starting by itself.
- No change to the tools for playing as a whole country. They're a separate system and stay as they are.

---

## For whoever reviews this

How Claude B would build step 1. Say what's wrong, simpler or missing.

**What goes.** `domesticPolitics.js`, `domesticFacts.js`, `domesticPoliticsChat.js`, `domesticPoliticsIntegration.js` and the eight pages in `GameUI/politics` (about 1,200 lines with `domesticPoliticsContext.js`, whose public facts stay in a shorter form). `POLITICS_RULE` and `[POLITICS]` with them. The Political World of nation play (`politicalActors*.js`, `AI/politicalWorld*`) is not touched: this reads its records and changes them only by its own operations.

**The record.** `world.power`, kept by rewind, record changes and undo:

```
{ countries: [{ name, set?: 0-100 (his Action said so), jobs, given }],
  people:    [{ id, country, name, job, rank: top|inner|middle|local, party, wants, stands, has: [{ what, date }], yours, real }],
  votes:     [{ id, country, kind: election|referendum|leadership|byelection|law|congress|succession|coup, name, date,
                sides: [{ name, who?, share }], pushes: [{ date, side, size, what, by }], result?, after: [event ids] }] }
```

- **Grip is never stored,** only worked out (`gripOf(world, country)`), but for `set`. `politicalInfluence` shows the home country's.
- **The kind of country** is read from its own record, `politicalSystem.representation` and `.type`, by their exact values, and only changes the words the AI is given and which kinds of vote come up. The sums are the same everywhere. Your people count by `rank`, so no title is written into the code. (The 203rd record in 6.6 is JAX, not a country: leave him out.)
- **A share** is the start, plus each push at `size × reach`, taken from the other sides in proportion. Pure, no AI, no chance.
- `real: true` people are never given `has` by the AI, and never a love interest: the rule 6.6 has already, put in the record.

**The lines,** from the chief Advisor and, for his Actions, a skip: `[POWER] push | vote | side | size | what`, `person | name | …`, `has | name | what`, `yours | name`, `vote | name | date | sides`, `law | title | text`. Sizes are the four words, exactly, and the same four as the stats and war plans use. Nothing is read from his own words.

**On the day.** The game settles a vote and tells the skip the result as a fact to report. The leader changes by `officeChanges`' own operations, so nothing is recorded twice.

**Scripted events.** The calendar's `cal-2016-…` events have empty `conditions` and fixed words. Each vote names its own (`after`). When the result differs, the game takes those out and tells the skip what is true now.

**Old saves.** A sitting councillor's term becomes `job: Councillor` on him; a candidacy becomes a vote. Laws and leaders are where they were. `domesticPolitics` and `domesticEligibility` are dropped once moved.

**The Prime Minister fault (B-47), on its own and first.** `domesticPermission` reads only `terms`, so a head of government set by an Action is nobody. Until step 1, the country's record should count: he holds the office it names him in.

**Questions**

1. An Action queued today can push a vote that falls in the same skip. Its size isn't judged until the skip is written, and by then the result has been told. Judge it when it's queued, split the skip at the vote, or give the skip the sums?
2. Is `world.power.people` right, or should politicians be circle cards with a flag? The owner does not want the People screen filled.
3. Only 27 countries have a next election, and none has seats. Is it enough to write in the seats of Britain and the American Congress, and let a law elsewhere go by who is for and against it?
4. What else reads `domesticPolitics` or `politicalInfluence`? (Native events' July card, `recordChanges.js`, `politicsQaFixes.test.js`.)
5. Does it lean on Claude C's wants too much, or too little? And is `government.approval` and `.stability` the right home for the one Support and one Stability, with the stat sheet reading them?
6. As a player: what's dull, fiddly or missing?
