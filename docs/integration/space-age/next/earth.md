# What the Earth's maps give space

As built, 27 December 2026. Test version only. Nothing of it is told to the AI.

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

## What each map is for, at once
- A line at the top of each map, "For space: ...", from the first day: the next step there for space, or what he has of it. A press takes him to it. On Political it goes while a country is open, as its card says the same.
- The same words stand in "What you need next": the steps `designs` and `port` are new, and `backer` and `satellite` say more.
- Code: `age/forEarth.js` (all the words, one function a map), `PoliticalMap/ForSpace.jsx`, `Space/earthMaps.js` (where a press goes).

## What the AI is told
Nothing new, and no more characters. The Net's line to it already gave the days into an ordinary country: with a satellite up that number is half. A test holds that the port isn't in the line about space. What it is told of backers is off until the owner has seen the words and their size.

## For whoever joins it: strings for the catalogue
Run `node scripts/i18n/build-catalog.mjs`. `i18nCatalog.test.js` fails until then, by design: the strings are left out of this branch.

## For whoever joins it: lines for the update notice
- Every map of the Earth now says what it can do for you in space.
- Build a port on the Atlas: your Freighters land there, and that country's trade grows and it comes to need you.
- Put a satellite up, and every break-in on the Net takes half the days.
- Your launch site and your port have their own marks on the map.
- See in one place which countries back you in space, and which are nearest to it.

## Played, 27 December 2026, in Chromium with the pretend AI
From a new game of Rise to Power, with £3m and with £150m: all three lines, the port placed and refused, the satellite and the United States going from 7 days to 4. Then a later game made by hand (leading the United Kingdom, five Freighters on the Moon run): its people asked for, a launch site at Kourou, four months skipped, the port working, and the turn undone.

## How far each puts him ahead in ten years
`scripts/space-age/play-money.mjs --with=people|works|port|best|north --shake=N`, 27 December 2026, no AI. Four games each, begun with a little more or less money, against the same games without. "Ahead" is how much sooner he has the same people in his colonies (30 to 3,000), or has made the same money (£100m to £10bn), over the steps he reaches.

| Steady player | Before: people, money | Now: people, money | Made more by year 5, year 10 |
| --- | --- | --- | --- |
| One country sends its people | 3.0, 0 months | 7.2, 0.3 months | £22m, £5.1bn |
| One country's factories | 0.6, 0.7 | 1.5, 2.4 | £0.4bn, £7.7bn |
| The port | 3.2, 2.9 | 1.7, 0.8 | £34m, £6.4bn (for £100m) |
| The best launch site | 0.8, 0.5 | 1.7, 1.1 | £0.2bn, £1.8bn |
| People, port and site together | not played | 9.9, 2.3 | £0.3bn, £11.1bn |

- Sizes now: a country's people 3,000 a month and 60 in a hundred more to each colony (were 2,000 and 25); factories 20 in a hundred off (was 5); half off a launch at the equator (was a quarter), which also takes two fifths and not a fifth off the rides hired from Florida; the port £100m and 2 days (was £10m and 1, which was a must: thousands of times its price back).
- Who goes all in gains about as much (people, port and site: 8.5 months), but his games differ by a month or two either way, by when an Ark leaves. Somebody who begins with £3m has no colony in ten years, with help or without: only money moves, by up to £0.13bn.

## Open
- The sizes of break-ins from above and of what the port does for its country are first guesses.
- Not tried in Firefox or on a phone.
- A game played as a country has no backers and no port, as Space there is for looking only.
- "Undo" of one single press was tested in code, not pressed in the browser.
