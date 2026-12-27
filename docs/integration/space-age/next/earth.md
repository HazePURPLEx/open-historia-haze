# What the Earth's maps give space

As built, 27 December 2026. Test version only. Nothing of it is told to the AI.

## Start here
What it is for: each map of the Earth has a use for space, and space gives something back. Political gives countries that back him, the Atlas gives ground (a launch site, one port), the Net gives know-how (stolen designs) and gets quicker break-ins from his satellites. Power, metal and medicine come down again and win countries over. The owner agreed to four things: the Earth helps and is never needed; its help puts colonies about a year ahead in the first ten years; a backer stops when the grip on that country is lost and comes back with it; the world knows who backs him.

- **Files.** The sums are in `src/runtime/space/` (`age/` for most), named without the folder below. The pages are in `src/Game/Space/`, `src/Game/PoliticalMap/`, `src/Game/Map/` and `src/Game/Net/`. A new way to send, sell or say something is one entry in a list, named in its section.
- **Numbers.** All in `src/runtime/space/age/dials.js`: `BACKER_DIALS`, `EARTH_DIALS`, `HOME_DIALS`, `NEXT_DIALS`. The two that are not: `FROM_ABOVE` in `src/runtime/net/numbers.js`, and the prices of launches and bases in `src/runtime/space/program.js` (`priceOf`, `WAYS_UP`).
- **What he needs next** (`age/nextUp.js`, on the card as `Space/NextUp.jsx`) ties it together: `TROUBLES` first, then `STEPS`, each a list. `age/priced.js` says what a thing costs and what he has. A row's `go` says where it is done; with `form` it opens at that part of the card (`data-form` there), with `map` or `screen` it leaves Space (`Space/earthMaps.js`).
- **To check it.** `node --test src/runtime/space/age/*.test.js src/runtime/net/*.test.js src/Game/Space/*.test.js src/Game/PoliticalMap/*.test.js`, then `npx vite build`: no test reads `PoliticalMap.jsx`, only the build does. Tests of its own: `backers`, `port`, `home`, `onEarth`, `nextUp` and `shipWait` in `age/`. What each helps: `node scripts/space-age/play-money.mjs --with=people|works|port|best|north --shake=5` against `--with=none`.
- **Traps.** Files in `age/` ask for each other in rings, so nothing may be worked out while a file is read, and `aloft.js` can't ask `economy.js`. The rows of the ways to sell and of the steps are held by tests: put a new one in, never rename one. Restart the server after a change in `server/`.
- **What is left** is at the end, under Open.

## Backers (Political)
- A country where his grip is 40 or more backs him if he asks. It sends its people (more settlers a month, and each colony fills quicker) or puts its factories to work (ships, buildings and power stations cost less). Each one after the first adds a little less.
- His grip is read once, as a skip begins. Below 40 it stops the next day, he keeps all that came, and it begins again by itself.
- Where: the country's card on Political ("Backing you in space", there from the first day, saying what it takes, with a way to win the grip), the front of the Countries page in Space (who backs him, who would, whom he is nearest to), the colour "Space" at the top of Political, the country's card on the Space page, and "What you need next".
- Code: `age/backing.js` (the record and what it comes to), `age/backers.js` (who may be asked, the part), `Space/Backing.jsx`. Sizes: `BACKER_DIALS`. Another thing to send is one entry in `SENDS`.

## The launch site (Atlas)
- The nearer the equator, the less each launch costs: half off at the equator, nothing north of 69 degrees. Land of his is a launch site.
- The list of sites says what each saves, the best first. While he chooses a spot on the map for something he buys, the map says what a rocket saves from there (`PoliticalMap/LaunchHere.jsx`).
- Code: `space/launchSite.js`. Sizes: `EARTH_DIALS`.

## The port (Atlas)
- One place on land that he picks with a press on the Atlas, for £100m, from the first day. Moving it costs the same. A press at sea, or without the money, says why and waits for another.
- Freighters that trade with the Earth land there once they have been round. The country it is in trades more (up to 12, half of it at 5 Freighters) and comes to need him (up to 14 of a grip of 100), so it helps that country to back him. His fleets are away again after 2 days at the Earth, not 4.
- The country is whoever holds that province today. A country he only has a port in counts for nothing until Freighters land.
- It and his own launch site have marks on Political and the Atlas, and a row on the province's card. A press on either opens the Earth in Space.
- Code: `age/port.js` (the record), `age/portBuilt.js` (building, moving, the line in the history), `age/aloft.js` (what it does), `Map/placingPort.js` (the press). Record: `hisSpace.age.port`. Sizes: `EARTH_DIALS`.

## Break-ins from above (the Net)
- With any satellite of his up, every break-in takes half the days: the United States 4 and not 7, France 2 and not 3. Notice and servers are as before. It adds up with having a country next door.
- Both of the Net's cards say so from the first day, and lead to putting a satellite up.
- Code: `FROM_ABOVE` in `net/numbers.js`, `seesFromAbove` in `net/program.js`, `Net/Above.jsx`.

## The way back: what space gives the Earth
- Three things come down, all on the card "What countries buy from you" (Space, round the Sun): power from his stations, metal, and medicine, which is new.
- Metal is what his Freighters bring from the asteroids and, new, what his colonies round the Sun dig beyond their own use. Medicine is what the laboratories in those colonies make: it opens with Orbital Works, and grows with how many live there. Either comes only while a Freighter trades with the Earth, and is shared among all who buy it.
- While it comes, power gives a country growth (up to 16) and lower prices (up to 8), metal trade (12) and lower prices (6), medicine better hospitals and schools (14). Each makes it need him (up to 14, 12 and 12 of a grip of 100), so it helps that country to back him. It stops the day he stops selling.
- Where it shows: a row "From you in space" on the country's card, on Political and the Atlas, that opens to what each brings; the "For space" line on Political counts the countries helped, once one backs him; and "What you need next" leads to a first laboratory, then a first country.
- Metal from colonies is counted by districts and people alone, not by how rich the ground is or by finds: the exact sum (`economy.js`) can't be asked from there without the files asking for each other in a ring. So it is a little less than the Building bar says is left over.
- Code: `age/aloft.js` (`fromColonies`, `comes`, `fromSpaceSaid`), `age/salesKinds.js` (the list of what can be sold), `age/sales.js`, `Space/Sales.jsx`. Sizes: `HOME_DIALS`. Tests: `age/home.test.js`.

## What each map is for, at once
- A line at the top of each map, "For space: ...", from the first day: the next step there for space, or what he has of it. A press takes him to it. On Political it goes while a country is open, as its card says the same.
- The same words stand in "What you need next": the steps `designs` and `port` are new, and `backer` and `satellite` say more.
- Code: `age/forEarth.js` (all the words, one function a map), `PoliticalMap/ForSpace.jsx`, `Space/earthMaps.js` (where a press goes).

## What the AI is told
Nothing new, and no more characters. The Net's line to it already gave the days into an ordinary country: with a satellite up that number is half. A test holds that the port isn't in the line about space. Medicine is left out of the line about space, by a test and by looking at what a skip sent. What it is told of backers is off until the owner has seen the words and their size.

## Why a farm on Mars takes two years
- Until 100 people live in a colony, all it builds comes from the Earth on the next ship. A rocket or a Nuclear Engine leaves for Mars only when the two planets stand right for it, once in 26 months. So a base that lands there can have nothing new for about 800 days (Venus about 610), unless he has the Fusion Engine (60 to 100 days). It never waited for metal, as an earlier note here had it.
- No rule was changed. Before he pays, the colony's card says how long it takes, why, when the ship leaves, and where the same thing stands sooner, with a press that goes there. Only for what all his colonies share: food, water, metal, fuel. "What you need next" leads to the place that doesn't wait, and to Mars's better soil once nothing waits.
- Whatever is sent before a base has left always went on its own ship. Nothing said so, and there was no button for it. The form says it now, and a base that has not left yet has the list of what to send with it.
- Code: `age/shipWait.js`, `Space/ColonyCard.jsx`, `Space/Bases.jsx` (`Leaving`). Tests: `age/shipWait.test.js`. Looked at in Firefox 162: a farm on Mars said 622 days and Moon Base 33, and a farm sent before the ship left is there on the day its people are.

## The poor start: from £2,940
Played in code with the game's own time skips, 14 days at a time, from 1 January 2016, with a pretend AI that brings no money. A real story will add some. One game each, so a month or two either way means little. He buys the satellite the day he can pay for it, then research, a launch site, the launch business, and more satellites where they pay themselves back within 14 months. Days from the start:

| What he does for money | Satellite (£1.1m) | Launch site | Launch business | Moon base (£69m) |
| --- | --- | --- | --- | --- |
| London's streets, and rackets in them | 153 | 272 | 412 | 1,028 |
| The streets alone | 125 | 496 | 636 | not by day 1,126 |
| Eight businesses run by JAX | 342 | 580 | 650 | 1,042 |
| The same, two of them sold in June 2016 | 167 | 622 | 664 | not by day 818 |
| Both, streets and eight businesses | 153 | 244 | 398 | 888 |
| Three businesses run by JAX (shop, book, one of no special kind) | 440 | 594 | 720 | 1,056 |
| One online shop run by JAX | 566 | 706 | 832 | 1,224 |
| One online shop run by JAX, sold in September 2016 | 258 | not by day 818 | not by day 818 | not by day 818 |
| One app run by JAX | 832 | not by day 958 | not by day 958 | not by day 958 |
| Eight businesses he runs himself | 762 | not by day 1,378 | not by day 1,378 | not by day 1,378 |
| One consultancy he runs himself | not by day 958 (£106,000 by then) | | | |

- **The first satellite is less than a year away for a good player**, by the streets, by selling a business, or by several businesses at once. So there is no need of a smaller satellite or a share in one.
- The streets: all 33 boroughs bring £385,000 a month, a fight is always won, and he had them all by March 2016. A studio run by JAX sold for £1.3m after five and a half months.
- **The pages don't lead him there.** The first row says only "A business of your own can earn that". "Start a business" opens, for somebody with £2,940, on a YouTube channel run by himself, which its own sums put at £69 a month after a year. A software studio run by JAX costs as little to begin and is put at £95,000.
- What the streets pay is cash, and everything in space is paid for from the bank. With a million in his pocket the rows still say that he has £2,940. He pays it in on his phone, in the Bank.
- The long wait is the Moon: £94m, or £69m with Reusable Rockets, two and a half to three and a half years in.

### Proposal, nothing of it in the game
1. Under the first row he can't pay for, the two quickest ways to the money, with their sums: cash to pay in, an offer for a business, a business that would sell, more satellites once they pay themselves back, the streets, a business to begin. A first draft in code is kept as [earth-money-rows.diff](earth-money-rows.diff). **It has never been run or tested**, and the tests of the first day's rows would need its new rows.
2. "Start a business" opens, for somebody who can't pay for the café, on the kind that makes the most of those he can pay for, run by JAX (`startsOn` in `src/runtime/companyDesk.js`; a test holds it to the first in the list). It takes about 0.3 s to work out, against 0.02 now.
3. Leave the price of the Moon alone. By then space and the Earth bring him £3m to £14m a month, so £10m less would be worth one to three months.

The script: `/mnt/project-files/tools/poor-start/` (`run2.sh <name> '<what he does>' 14x100`; `pol2.mjs` has the choices; the paths at the top need setting).

## For whoever joins it: strings for the catalogue
Run `node scripts/i18n/build-catalog.mjs`. `i18nCatalog.test.js` fails until then, by design: the strings are left out of this branch.

## For whoever joins it: lines for the update notice
- Every map of the Earth now says what it can do for you in space.
- Build a port on the Atlas: your Freighters land there, and that country's trade grows and it comes to need you.
- Put a satellite up, and every break-in on the Net takes half the days.
- Your launch site and your port have their own marks on the map.
- See in one place which countries back you in space, and which are nearest to it.
- Laboratories in your colonies make medicine you can sell to a country: its hospitals get better, and it comes to need you.
- Power and metal from space now lower prices where you sell them, and your colonies' own metal counts too.
- A country's card says what it gets from you in space, and what that does there.
- What you need next in Space says what you can't pay for yet and what earns it, and takes you to the very place it is done.
- A country's card is shorter: what your satellites see and its backing open with a press.
- A colony says how long it waits for the next ship before you pay, and where the same thing would be ready sooner.
- A base that hasn't left yet can take a farm, homes and more with it.

## Played, 27 December 2026, in Chromium with the pretend AI
From a new game of Rise to Power, with £3m and with £150m: all three lines, the port placed and refused, the satellite and the United States going from 7 days to 4. Then a later game made by hand (leading the United Kingdom, five Freighters on the Moon run): its people asked for, a launch site at Kourou, four months skipped, the port working, and the turn undone.

Then, in Firefox 162 with the pretend AI: a hand-made game with a colony of 62,000 on the Moon. Medicine sold to Portugal, its card on Political and the Atlas, three months skipped, its hospitals and schools moved by 13 in the save.

## A new game played by the rows alone
27 December 2026, Firefox 162, the pretend AI, 1366x768. Rise to Power, Medium, begun 1 January 2016. He begins with £2,940 and the pretend AI can't earn any, so £300m was put into the save by hand on the first day. Everything after it was pressed on the pages, and paid for.

| First | Date | Game day |
| --- | --- | --- |
| Satellite | 1 January 2016 | 0 |
| Base on the Moon | 3 April 2016 | 93 |
| Colony (Domes found, the base becomes one by itself) | 26 June 2017 | 542 |
| Laboratory | 13 February 2018 | 774 |
| Freighter | 25 July 2019 | 1,301 |
| Country buying medicine (Portugal) | 3 September 2019 | 1,341 |
| Port (Covilha, Portugal) | 9 June 2020 | 1,621 |
| Backer | not reached | see Open |

From the laboratory to the first sale took 19 months, nearly all of it saving £109m for a Freighter. That was on the old rows, which never named the launch business or the price: he found it on the Earth's card in April 2018. With the row there it can be opened from September 2016.

### Where he wouldn't have known what to do, and what says it now
1. With £2,940 no row said that he can't pay, or where money comes from. The first row says what he has, and a press opens Business.
2. "Grip 40" was not explained. It says "an Insider there, with a grip of 40", the step's name on the Power screen, and what counts towards it.
3. The Earth's card left out the launch site and showed two rows with no way to the rest. It has the site, opened, and "Show all".
4. "Build a base" led to the top of a world's card, where the first button sends a craft with nobody aboard. It opens at the base.
5. Nothing named the launch business (£2m, then £1.5m a month and rising). New row `business`.
6. The Freighter's row had no price (£109m). It has.
7. A Freighter that was ready lay in port and no row said so. New row `trade`.
8. The laboratory and the sale stood behind the port (£100m) and the Net, so they were not among the four shown. They come first.
9. "Sell the medicine" showed before any could come down, and led to the top of a long card. It waits for the first load, and opens at the sale.
10. The laboratory's button spoke only of research. It says medicine too.
11. "Send 60 people, £62m, and you have £56m": it asks for as many as he can pay for.
12. "Food in store for 5 months" read like a famine. Round the Sun it says that the Earth sends it after that, for money. "More mines" where there is none is "a mine".
13. A stray comma ("on the way to Domes,. It costs").
14. While he places the port, what to press covered the map's own buttons. It stands under them, in place of the "For space" line.

### Undo, by hand
A sale of medicine, a port placed and a port moved, each undone from the list of changes and the save compared with a copy from before: every part of `world.json` is the same to the byte but the list of changes itself, which keeps the entry, marked as undone. (For the move £300m was put in by hand.) That list also drops what it kept for its oldest entries as new ones come, as it always has.

### A country's card at 1366x768
Made by hand in a copy of the save: Portugal backing him, with his port, his launch site, medicine and a satellite watching, all at once. It ran to a screen and a half. What his satellites see and the backing are now a row each that opens (`PoliticalMap/Folded.jsx`); backing is open from the start where he can ask. On Political every row is in sight without scrolling, and only the buttons are below. On the Atlas, where the card is shorter while the streets can't load, the backing row is just below too.

## How far each puts him ahead in ten years
`scripts/space-age/play-money.mjs --with=people|works|port|best|north --shake=N`, 27 December 2026, no AI. Four games each, begun with a little more or less money, against the same games without. "Before" is on `e654399fc`; "now" is with the slower growth of big places and plots that open one by one (`a4e982d37`) and the sizes below, with and without the help alike. "Ahead" is how much sooner he has the same people in his colonies (30 to 3,000), or has made the same money (£100m to £10bn), over the steps he reaches.

| Steady player | Before: people, money | Now: people, money | Made more by year 5, year 10 |
| --- | --- | --- | --- |
| One country sends its people | 3.0, 0 months | 4.9, 0.1 months | £23m, £2.0bn |
| One country's factories | 0.6, 0.7 | 0.8, 2.2 | £0.4bn, £9.1bn |
| The port | 3.2, 2.9 | 1.3, 0.9 | £71m, £6.2bn (for £100m) |
| The best launch site | 0.8, 0.5 | 1.7, 1.1 | £0.2bn, £2.3bn |
| People, port and site together | not played | 7.5, 2.1 | £0.3bn, £12.8bn |
| Two countries send their people | not played | 9.3, 0.4 | £57m, £5.0bn |
| Two countries' people, the port and the site | not played | 11.8, 2.3 | £0.4bn, £14.7bn |

- Sizes now: a country's people 3,000 a month and 60 in a hundred more to each colony (were 2,000 and 25); factories 20 in a hundred off (was 5); half off a launch at the equator (was a quarter), which also takes two fifths and not a fifth off the rides hired from Florida; the port £100m and 2 days (was £10m and 1, which was a must: thousands of times its price back).
- So about a year ahead takes two countries behind him, a port and a good site; no one of them is a must. (Two countries were played as one that sends 1.9 times as much.)
- Who goes all in gained about as much before that growth was slowed (people, port and site: 8.5 months), but his games differ by a month or two either way, by when an Ark leaves. Somebody who begins with £3m has no colony in ten years, with help or without: only money moves, by up to £0.13bn.

## Open
- The sizes of break-ins from above and of what the port does for its country are first guesses.
- Not tried on a phone.
- The sizes of what comes down are first guesses.
- A game played as a country has no backers and no port, as Space there is for looking only.
- The poor start: the proposal above waits for a yes.
- A base on Mars, once landed, still has two years with nothing new unless something went with it. The first load could go by itself, at the same price: that is a change of rule in `withBase`, not made.
- What the AI is to be told of backers isn't written. The owner sees the words and their size first.
- Space alone can't make a country back him: what it needs of him counts 20 of the 40 at most, and being known there 15. The rest is firms or people of his in that country, so the first backer comes from the story.
