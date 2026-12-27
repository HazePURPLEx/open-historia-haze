# Factions: people up there who want something of their own

**27 December 2026 · Claude, "Build factions in space".** For whoever works on this next; nothing else has to be read first. It is in the game (new games only), joined on `space/one-map`. "He" is the player.

## For the owner
Colonies, companies and countries up there come to want something of their own. You give it, trade it or say no, and each answer says what it does before you press it. Happy ones bring you more. Unhappy ones stop work for a season, and at the worst say a year ahead that they will leave. They never attack, and those who left can be won back. The Factions tab in Space is there from the first day of a new game and says who will come and why.

## What must stay so (the owner's decisions)
- They refuse, strike or leave. **They never attack,** sink, take what is his or hurt anybody.
- Nobody is made up to speak for them: they are called by a place, a post or a trade.
- What he orders still happens. A mood changes what they do, never what he can do.
- What they are told of to the AI is the owner's to agree, word for word (below).

## How they come
Looked at once a month, on the 20th. At most one begins in two years, twelve at once. Of several that could, the kind there are fewest of goes first.

| Kind (`kind`) | Comes when | Called | At most |
| --- | --- | --- | --- |
| `company` | His rockets have carried for others for a year; the next once he has had people at another place for three years | The High Orbit Carriers | 3 |
| `countries` | Two countries have a base on the Moon; up to four go together | The Shackleton League | 3 |
| `city` | A colony has 50,000 people, or a town has gone hungry for a year | The people of (the colony) | 4 |
| `stars` | Sixty years after his first people came to a star or a region of the galaxy; later ones near by join them | The people of (the place) | 4 |
| `governor` | Somebody he knows (not an AI) governs a region of the galaxy, has heard nothing from him for 8 years, and is down to 25 loyalty | The followers of (the governor) | 2 |

A visit, a yes or a present counts as hearing from him. The Sun's own worlds never have a `governor` faction, and Nova Prime is never part of any.

## What they want
- **One thing at a time,** a year at the least after they began, then every two and a half years. One asks in a month, two wait at once.
- **Goods first:** loads of food, metal or fuel. They come out of the store of their star, and the Earth sells the rest at its price. Wanted again after five years. Everything else is asked for once: a council, a dock, taxes of their own, a journey to the Earth, and so on.
- **Three answers.** Give: it costs a share of what they bring, or a building. Trade: they pay him, or he pays less. No: held against him for ten years.
- **Mood, 0 to 100.** It begins at 60 and goes one point a month towards what they think of him. Their card lists every reason with its number: what they have had, what he refused, how far away they are, how many factions he has, hunger, his last visit, a leader he knows.
- **70 and over:** they bring a quarter more, and their colony grows faster. **Under 30:** a strike of 90 days, their goods with it, and not again for two years.

## How they leave, and come back
- **Under 20,** after a strike and at the earliest five years after they began (a `governor` faction after two), they say they will go, 366 days ahead. Never in the same skip they say it in. It is a choice that ends a skip of space early (`stops: true`).
- His answers then: let them rule themselves (they stay for good, happy, and keep half of what they bring), pay them to stay (24 months of what they bring), or say no. If their mood is 35 or more on the day, they stay anyway.
- **Gone:** what is theirs stands where it stood, sea green on the maps, with their flag. He can't build or choose who governs there; it costs him nothing and trades with him for a fifth of what it brought.
- **Back:** after a year he can win them back for 36 months of what they brought, or for nothing once their mood is 55. They come back as they were.

## The files
All in `src/runtime/space/age/` unless it says otherwise. All but the screens are pure: the same in one long skip or many short ones.

| File | What it holds |
| --- | --- |
| `theirs.js` | The record `age.factions`, field by field at its top; the wishes (`WANTS`) and what each does to money and growth; whose a colony or region is (`factionAt`, `leftWith`). Colonies and regions ask this file, so it may ask none of them back |
| `factions.js` | How they begin (`comingUp`), ask, are answered (`withFactionAnswer`), get a present, strike, go, and are won back; `reasonsOf` for the mood; `factionPart`, their place in the days of the space age (`parts.js`) |
| `factionsTold.js` | What the AI is told |
| `governors.js` | The forgotten governor: `feelsForgotten`, `presentFor`, `withPresent` |
| `economy.js` | Strikes and those who left in the flow of goods (`flowOf`); goods out of store (`goodsFor`, `withGoods`) |
| `waits.js`, `choices.js` | A wish is a choice of the kind `faction` |
| `orders.js`, `galaxyAdvisor.js` | The order `[SPACE] faction` from the galaxy Advisor's chat |
| `src/Game/Space/Factions.jsx`, `FactionFlag.jsx`, `flagShapes.js`, `factions.css` | The tab, a faction's card, the wish with its answers, the flags |
| `groundSigns.js`, `LandCard.jsx`, `galaxy/` in `src/Game/Space` | Their signs, flags and colour on the ground, a world and the galaxy |

**The numbers** are all in `FACTION_DIALS` in `dials.js`, each with a line on what it is. Those on this page come from there: where they differ, `dials.js` is right.

## What the AI is told
Switched on by the owner's yes on 27 December 2026, 18:08, after seeing the words and the sizes: `TOLD.factions` in `dials.js`. With `false` nothing the AI gets has factions in it, letter for letter as before.
- **The line of facts,** with each skip and each message to the Advisor: each faction's name, how it feels, what it asks or when it goes. At most 440 characters more, so the line is 897 at the longest, against 457 before.
- **The galaxy Advisor's chat:** a line with their money and what each answer costs, at most 480 more, and one order more, so that he can answer them there. The whole message is held to 4,500.
- With no faction, nothing is added. The exact words, and sizes for a small, a middle and a large game: [told.md](told.md). To change a word or make it longer, ask the owner first. Never tried on a real AI.

## Adding a kind
1. `theirs.js`: its name in `FACTION_KINDS` and its wishes in `WANTS`, in the order they are asked, with `goods` first and `go` last. If it is people who live somewhere, its name in `PEOPLE` too: only then do colonies and regions count as theirs.
2. `dials.js`: how many of it in `mostOf`, and what brings it about.
3. `factions.js`: when it begins or grows, in `comingUp`; its name in `factionName`; what it brings, in `ownMonth`, if that isn't colonies or regions; when it is no longer there, in `stands`.
4. `Factions.jsx`: a line in `whoSaid` and one in `TO_COME`. `flagShapes.js`: a cut for its flag in `CUTS`.
5. New words go into `public/lang/catalog-en.json`, and a line into the update notice. The AI hears of it by itself, in the same room as the others.

A new wish for a kind there is needs only its row in `WANTS`. Its key is kept in the save: don't rename one later.

## How to check
- `node --test src/runtime/space/age/factions.test.js`: a year in one skip, in months, weeks and days comes to the same; each wish given, traded and refused; Undo. Then all of `src/runtime/space/age/*.test.js`.
- `node --test src/Game/Space/*.test.js src/Game/Space/*/*.test.js src/runtime/i18nCatalog.test.js`: the screens and the words.
- In the game they take years to come. Set a game's `world.json` forward and write a few into `hisSpace.age.factions` (the record is at the top of `theirs.js`), with a colony each and a `faction` row in `choices.open`. Then open Space, press Factions, answer one, and skip a year.
- Done so far: 366 tests of the space age pass. In the game, in Chromium and Firefox 162: a year's skip with a strike, a warning and a town leaving, answers, a present.

## What is left
- Nobody has played from a new game to the first faction by hand. The long play (`scripts/space-age/long-game.mjs`) runs with factions in it, but its tables have no line for them.
- Winning a faction back has been tested, and not pressed in the game.
- The AI's answers with factions in its facts have only been tried with the mock AI.
- For the owner to change if they like: how rarely they ask, 8 years for a governor, half of the money for those who rule themselves.
- Smaller things about Space in general: [small-faults.md](small-faults.md), at the end.
