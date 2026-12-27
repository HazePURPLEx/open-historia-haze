# The space economy and the governors: start here

For somebody who has seen none of the talks it came out of. As it is on 27 December 2026. The two older pages keep the measuring: [economy.md](economy.md) (the design and its trial)
and [governors.md](governors.md) (tables of a hundred years, and of what asks for a press). Where they differ from this page, this page holds. All of space: [START-HERE.md](../START-HERE.md).

## The idea

**Every place makes something, needs something, and is linked to others.** He runs short, zooms out to find who has it, opens a route or settles there, and that place grows until it needs something new.
There is no cap on anything a world holds, nothing runs out, and nothing he does is refused or made weaker for his having too much. What holds him back is growing people, distance, and that no world is good at everything.

- **Four lines:** People (food), Building (metal), Ships (fuel), Energy (power). Each has **four stages**, a better good at each:

  | Stage | People | Building | Ships | Energy |
  | --- | --- | --- | --- | --- |
  | 1 Earth | Crops | Steel | Rocket fuel | Solar power |
  | 2 Solar system | Hydroponics | Titanium | Fusion fuel | Fusion power |
  | 3 First stars | Cultured food | Starsteel | Antimatter | Star power |
  | 4 Galaxy | Replicated food | Neutronium | Exotic matter | Black hole power |

  A stage takes a find of the space tree, and for some he must have come there (`opens` and `where` in `lines.js`). Each stage makes 1.5 times the one before it.
- **Colonies** have plots, and a district on each. Districts make the lines. A colony needs some of each line by its size: camp, outpost, town (1,000 people), city (50,000), world (10 million), homeworld (a billion).
- **Ground** decides how good a place is: rich 3, fair 1, poor a third. Soil and cloud worlds are rich in food, rock in metal, gas and ice in fuel; power goes by the light of the star.
- **Stores.** All colonies round one star share one store of food, metal and fuel. Power is each colony's own. Stars that are joined by a road that takes no time share a store as well (`storeKey`).
- **Routes** carry one line from one star to another, and only what is over there. Pirates can stop a load on a long one ([pirates.md](pirates.md)).
- **The Earth** sells stage 1 goods round the Sun by itself, for at most 1% of what he holds a month; the price climbs steeply. Money buys nothing of stage 2 or better.
- **People** are born, more on green worlds, and move: from the Earth, from countries that back him, from his own cities and worlds. Nobody comes from nowhere. Without food they leave after 3 months and die only after 24.
- **Green worlds** (soil and cloud only) take all four lines, are green for good, and then make twice the food and a third of the metal.
- **One rule at every zoom.** A world is the sum of its colonies, a star of its worlds, a region of its stars: always `{ made, need }` for each line, drawn as four small bars.

## The sum

For each colony and line, in loads a month (`flowOf`, economy.js):

- made = districts of that line x size x how good the ground is x 1.5 for each stage past the first x green x what a governor adds
- need = districts needed at its size x size

On the first of each month, in this order (`parts.js`): ships land, goods are made and used and routes go (`goodsMonth`), pirates and surprises, colonies grow and build (`colony.js`), governors look round (`governors.js`), and last of all what he is asked (`choices.js`).
A colony grows by the worst of its food and power, and half as fast with no metal at all. It never shrinks for want of power or metal.

## Governors and posts

Every world with people of his, every star and every region of the galaxy has a **post**: the key is the world's, `s:<star>` or `r<region>`. Somebody he knows, a local or an AI holds it, or nobody.
**The nearest post counts** (`ruleAt`): what is not set on a world is taken from its star, and then from its region.

| Switch | What they do by themselves |
| --- | --- |
| By hand | Nothing. |
| Help me (a first post begins so) | Build what costs up to 1% of what he holds. Ask before a new colony or route. |
| Automatic | Build up to 10% of it at once, begin colonies on free land, open routes, choose which find is dug first, and send one Cruiser of their own against pirates. A new post begins so once three others stand and all are on Automatic. |

- Only within his limits: so much a month, so many new colonies. Without enough left, the row in "What you need next" says that the limit is what stops them.
- They build what runs shortest. Nothing there is plenty of (a fifth more than is needed) unless the place is for it. With every plot taken they give up a district there is too much of.
- Never by themselves: a world made green, or a new star, until he has answered that for good. They never use his own warships.
- A person makes 15% more of one thing, is paid, has loyalty, grows old. An AI costs 5% more power and has 5% fewer children. After a year somebody can be promoted to the star, then the region.
- One region's governor who hears nothing for years can lead a faction away: [factions.md](factions.md).

**What they ask** comes with all else he is asked, in one list, "For you to decide": at most two new things a month and three open. Each says what it brings, and leaving one costs nothing.
**"Answer the same every time you are asked this"** answers its kind for good (`always.js`). It is then done the day it is asked and asks nothing. Where he hasn't the money it waits for him after all. "What you always answer" lists them, each with "Ask me again".
**"What they did for you"** on the governor's card says in three to six lines what they built, what it cost and what is better since he last looked (`did.js`).

## Which file does what

All in `src/runtime/space/age/`. Each takes the world and a date and gives a new world, and its first lines say what it keeps.

| File | What |
| --- | --- |
| `lines.js` | The list of lines, stages and goods; how good each ground is; `barsAt` for the bars of anything. |
| `districts.js` | The list of districts: name, what it says of itself, what it likes beside it. |
| `economy.js` | The sums: made and needed, stores, routes, the Earth's price, who is born and moves, metal, what is short (`lacksMost`), what is spare (`spareIn`). |
| `standing.js` | What is only read off a colony: its size, what its districts do. |
| `colony.js` | Founding, plots, prices, growth, money, and what whoever runs it builds (`building`). |
| `green.js` | Worlds turning green. `spread.js`: which land is taken next. |
| `governed.js` | The record of posts, and whose rule holds (`ruleAt`). Switches and goals are lists here. |
| `governors.js` | Who can govern, promotion, loyalty, and their month: colonies, routes, pirates. |
| `choices.js`, `waits.js`, `waiting.js` (in `src/runtime`) | What he is asked; the record of it; how many may come in a month. |
| `always.js`, `did.js` | What he answers for good; what they did. |
| `nextUp.js` | "What you need next": troubles first, then steps. Two lists. |
| `kept.js` | Sums kept while nothing they go by has changed. **Whatever changes a sum must be named in its key.** |
| `parts.js`, `settle.js`, `record.js` | The order of a day, the days of a skip, what a save keeps. |

Screens, in `src/Game/Space/`: `Lines.jsx` (the bars in words), `Roads.jsx` (routes), `ColonyCard.jsx`, `Governor.jsx`, `Choices.jsx`, `NextUp.jsx`, `OverviewCard.jsx` (the Sun's own card), `looks.js` (when he last looked: kept in the browser, not in the game, so that looking changes nothing).

Kept in a save, in `hisSpace.age`: `goods` by store, `routes`, `colonies`, `posts`, `choices`, `always`, `did`, `worlds` (green bars). `always` and `did` together are about 5 KB of 294 KB in a game with 62 colonies.

## Every number, and what turning it does

All in `dials.js`, each with a line beside it. Nothing else has to be changed: pages and texts read them. The ones that matter most:

| Number | Turn it up, and |
| --- | --- |
| `PEOPLE_DIALS.slower` (city, world, homeworld) | big places grow quicker. **It moves the pace most:** 0.1 less on each of the three puts the first homeworld about three years later (now July 2066 for a careful player). |
| `PEOPLE_DIALS.births`, `green` | families grow quicker everywhere; on green worlds. |
| `PEOPLE_DIALS.earth`, `own` | more people move in from the Earth; from his own worlds. |
| `PEOPLE_DIALS.leaves`, `dies`, `goes` | hunger waits longer before people leave, before they die; more go each month. |
| `ECONOMY_DIALS.needs` | each size needs more districts of that line, so it runs short more often. How it was set: governors.md, "Each line matters". |
| `ECONOMY_DIALS.sizes` | a district makes more at that size, and a colony needs more with it. |
| `ECONOMY_DIALS.stage` | a better good is worth more. |
| `ECONOMY_DIALS.opens` | which line and stage a city or a world waits for. |
| `ECONOMY_DIALS.district`, `shipMetal`, `shipFuel` | building, ships and flying take more metal and fuel. |
| `ECONOMY_DIALS.load`, `climbs`, `spends`, `most` | the Earth's goods cost more; climb slower; more of his money goes on them; more can be had. |
| `ECONOMY_DIALS.spare`, `plenty`, `leaves`, `keeps` | governors build further ahead; stop later; give up less readily; keep more of what a place is for. |
| `LINE_DIALS.rich`, `poor` | where he settles matters more, or less. |
| `PLOT_DIALS.opens` | more plots at so many people. |
| `GREEN_DIALS.takes` | a green world takes more of all four lines. |
| `GOVERNOR_DIALS.small`, `big` | Help me and Automatic may build dearer things by themselves. |
| `GOVERNOR_DIALS.each`, `apart`, `price` | they begin new lands later; less often; for more money. |
| `GOVERNOR_DIALS.routes`, `soon` | more routes a line; opened earlier. |
| `GOVERNOR_DIALS.usual` | more posts have to be on Automatic before a new one starts so. |
| `GOVERNOR_DIALS.good`, `aiPower`, `aiFewer`, `pay`, and the loyalty ones | what a person or an AI is worth and costs, and how they feel. |
| `NEXT_DIALS` | how many rows "What you need next" has, and how early it warns. |

After turning one, run the long game (below) and compare with the tables in governors.md and [long-game.md](long-game.md).
Prices of districts are the one group that isn't there: `PRICE` in `colony.js`.

## Adding to it

**A line.** One entry in `LINES` (`lines.js`): key, name, goods, finds that open its stages, ground, and `from`, the districts that make it. Its bar shows at every zoom by itself. Then `ECONOMY_DIALS.needs` for its six sizes, or nothing needs it; and a plain word for it ("food", "metal") in the three small `WORDS` lists in `nextUp.js`, `runsShort.js` and `did.js` and in `greenSaid.js` (without one they fall back on another name). `lines.test.js` adds a made-up fifth line and plays on with it.

**A stage.** One more in `goods`, `opens` and `where` of each line that has it, and one in `LINE_STAGES`. A line without it stays at the last it has. The find has to be in `techs.js` or `techsMore.js`; its card says what it opens by itself (`goodsOpenedBy`).

**A district.** One in `DISTRICTS`; its price in `PRICE` and how much whoever runs a colony likes it in `LIKES` (both `colony.js`); its building in `src/Game/Space/ground/buildings.js` and its flat picture in `GroundFlat.jsx`; if it makes a line, its key in that line's `from`; if a goal should build it, in `GOALS` (`governed.js`). The galaxy's own Advisor names the districts in words in `galaxyAdvisor.js`: **changing that changes what the AI is sent, so the owner says yes to it first.**

**A goal or a switch for governors.** One in `GOALS` or `MODES` (`governed.js`). A goal says which districts it likes, what the place is called, and which find it digs first.

**A thing he is asked.** A kind in `CHOICE_KINDS` (`waits.js`), what it does in `choices.js`, its answers in `Choices.jsx`, and its key in `always.js`. `always.test.js` fails until every kind but "they will leave you" can be answered for good.

**A row of "What you need next".** One in `TROUBLES` or `STEPS` (`nextUp.js`). If a governor sees to it by themselves, let the row ask `seenTo` first.

## How to check it

```bash
node --test src/runtime/space/age/{lines,economy,governors,always,colony,allAtOnce,nextUp}.test.js   # about a minute
node scripts/space-age/long-game.mjs --who=steady        # also governors, all: a hundred years; "made is less than is needed" says when each line runs short
node scripts/space-age/play-money.mjs --who=governors --years=50 --keep=/tmp/game      # money and lines year by year, and keeps the game
node scripts/space-age/presses.mjs --game=/tmp/game/governors-50.json [--always]       # plays that game on for five years and counts what asked for a press
```

A year in one skip and in 365 has to be the same, to the penny; Undo has to give back the same save to the byte. The AI is sent nothing of all this: compare one request before and after if in doubt (`scripts/demo/nativeEvents.sh`).

## What is left

- **Told to the AI: nothing** of the lines, governors, standing answers or what they did. If it ever should be, the owner sees the exact words and their size first.
- **Spare food and fuel have no use.** Spare metal can be sold to the Earth, and power and medicine too ([earth.md](earth.md)). An economy choice for the owner.
- Three suggestions stand in "What you need next" of a very big game for years, because he has never done them: ask a country to back him, choose a port, make Venus green. They are true, but can't be put away.
- What a player still does by his own choice in a big game: a governor for a new region, bases on new worlds, Arks, funding. About five presses a year at 62 colonies.
- `governedReport` in `governors.js` is only used by a test now: `did.js` and the reports of a skip took its place. It can go.
- Prices of districts belong in `dials.js`.
- Not seen: any of the governors' cards, standing answers or "What they did for you" in Firefox or at phone width; Undo of a standing answer in the browser (it is tested in code).
- Never confirmed one by one by the owner, only with the whole plan: which world is rich in what, all amounts, that the Earth sells stage 1 only, and that money can't buy stage 2.
