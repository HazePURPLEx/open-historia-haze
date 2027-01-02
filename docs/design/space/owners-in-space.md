# Owners in space: the working brief

1 January 2027, read from `try/editor` at `8dfee8c20`. **Nothing here is built.**

Give each owner a book of their own, and leave the player's exactly as it is. A book holds one owner's colonies, fleets, research and money. The game's own sums then work out each book in turn. That takes ten small pieces, and the first puts one country and one company beside the player.

It is for new games only. The owner has said yes to having it built. It belongs to stage 3 of the owner's order of work: after the week already planned (stage 1) and [the new interface](../whole-game/main-screen.md) (stage 2), and within stage 3 after space combat, whose plan is still being written. How it is done, below, is our proposal.

## Why a book each

Today there is one record of space, and it is the player's. 128 files read it, 102 in the game's sums and 26 on the screens. Writing an owner on every colony and fleet would mean changing most of them. With a book each, most stay as they are, because they are simply handed another owner's book.

This was tried outside the game, with the game's own sums. The player, China and a made-up mining company each had a colony on Mars, for ten years.

| What was looked at | What happened |
| --- | --- |
| The player's space record and money | The same to the last figure, with or without the other two |
| Paying for a building | China paid out of its own money. **The company paid nothing**, because the game asks no money of somebody it has no account for |
| Growing without the player | With one of the game's governors, China's colony grew from 66 to 49,999 people in ten years. There it stopped, as it needed titanium |
| The same ground | **China didn't see that the player was there already** |
| What else landed in China's book | Finds of life, choices and great days that are meant for the player |
| Time for ten years, a month at a time | 0.09 seconds for China with only the 6 parts a country needs, 0.54 with all 45 |

The bold lines are what pieces 1 and 2 mend. The times are from a test machine, for one colony.

## Everything that is taken as the player's

A file can stand in several rows. "Places" are uses in the code, without the tests.

| What | How many | Where it is decided | What changes |
| --- | --- | --- | --- |
| The whole space record | 462 places in 128 files | `space/age/record.js` (`ageOf`, `withAge`), `space/atWork.js` | Nothing in them. They are handed a book |
| Colonies | 295 places in 100 files | `age/standing.js`, `age/colony.js`, `age/settled.js` | Ground is shared by all owners (piece 2) |
| Fleets | 249 places in 80 files | `age/aloft.js`, `age/fleets.js` | The map shows those of others too (piece 5) |
| Regions | 20 files | `age/galaxy.js`, `age/theirSpace.js`, `age/powers.js` | One list of who holds which (piece 7) |
| Money in space | 84 places in 41 files | `age/credits.js`, `age/money.js`, `space/purse.js` | An account for companies (piece 1) |
| Money at home | 83 places in 51 files | `character.js`, `space/purse.js` | The player's stays; the player's company gets its own (piece 8) |
| Research | 147 places in 46 files | `age/knows.js`, `age/tree.js`, `science.js` | Each book has its own finds (pieces 1 and 6) |
| Countries' steps | 1 file, with its rows beside it | `age/programmes.js` | The line "never before the player" goes (piece 6) |

All of these are under `src/runtime/`, and `age/` stands for `src/runtime/space/age/`.

## How a book is kept

A new part of the save, `world.spaceOwners`, has one entry for each owner:

```
"country:China":        { space, finds }
"company:<id>":         { name, home, credits, space, finds }
```

- `space` has the same shape as `world.hisSpace` has today.
- `finds` are the technologies that owner knows.
- The names follow `age/parties.js`, which has "country:" already. "company:" is new there.
- The owner is written on the book, never on a colony or a fleet.
- The player's book stays where it is, in `world.hisSpace`.

Not all of today's record belongs in a book:

| Kind | Parts of the record |
| --- | --- |
| One owner's own | `colonies`, `fleets`, `yards`, `design`, `tree`, `credits`, `goods`, `routes`, `posts`, `wares`, `crystals`, `sells`, `port`, `weapons`, `works` |
| The same for everybody | `gone`, `were`, `craters`, `holes`, `swept`, `eaten`, how green each world is (`worlds`), `powers`, `others`, `stations`, `battles`, `markets` |
| One person's: the player's | `him`, `pilot`, `been`, `stood`, `legend`, `names`, `jobs`, `vault`, `stopped`, `told`, `signs`, `relics`, `charts`, `life` |
| Mixed, to be split | `regions` and `stars`: who holds them is for everybody, who has seen them is each owner's own. Later the Vault is split the same way |

## The pieces, in order

Each is one branch and one pull request, tested before the next begins. Pieces 1 to 4 change nothing one can see in the test version.

### The proof, which the owner plays first

Nothing after it is built, and nothing joins the test version, before the owner has played it and said yes. It is a trial build from its own branch:

- **In it:** pieces 1 and 2, the short list of parts from piece 4, and the owner's name and money on the card of a world.
- **The owner starts** a new game in which China and one made-up company each have a colony on Mars already. That is set up for the trial only, and the start says so.
- **To try:** go up in person (Dev mode is the quick way), found a colony beside theirs, and skip ten years.
- **To be seen:** three owners on one world, each with their own people and money, and none of theirs in the player's account. Ground that is taken is refused.

### 1. The first two books

- **Changes:** a new file `space/owners.js` that keeps the books, hands one to the game's sums and works them out after the player's. `purse.js` gets an account for companies. The books go into Undo (`rewind.js`, `recordChanges.js`) and into `multiplayer/host/projection.js`. They are called where the player's days are worked out: `live/liveDays.js`, `age/stopped.js`, `AI/spaceSkip.js`.
- **Proves:** China and one company each own a colony beside the player's, with money of their own.
- **Check:** ten years with and without them leave the player's record and money identical. One skip, by the month and by the day come to the same. Each pays to the penny, and the company is refused what it can't afford. Saving, loading and Undo are exact.
- **In the game:** only in the proof. In the test version no game has the two owners yet.

### 2. One ground for all

- **Changes:** `age/settled.js` looks in every book when it is asked who stands where. Everything that founds a colony already asks it or must: `space/program.js`, `age/fleets.js`, `age/governors.js`, `age/works.js`, `age/weapons.js`, `age/orders.js`, `age/spread.js`.
- **Check:** each way of founding a colony is refused on taken ground, for every owner, and says who is there.

### 3. What is the same for everybody

- **Changes:** the second row of the table above is read from one place, whichever book is open. Regions and stars are split.
- **Check:** China destroys or greens a world, and the player's book shows it. Nothing of the player's is otherwise different.

### 4. What runs for whom

- **Changes:** `age/parts.js` and `age/settle.js` get a list of the parts that run for a country or a company. The trial used research, ships, design, goods, colonies and governors. Green worlds are added if countries are to make them.
- **Check:** none of the player's news, choices, jobs or finds in another book. Twenty owners for ten years, timed by the month and by the day.

### 5. Show it on the map

- **Changes:** colour and name of the owner on colonies, fleets and regions, and on their cards. Gold is only the player's. `SpaceMap.jsx`, `WorldCard.jsx`, `LandCard.jsx`, `Bases.jsx`, `galaxy/RegionCard.jsx`, `near/FleetNear.jsx`, `zoom/shipsOn.js`, and `spotsSeen` in `age/settled.js`, which colours other owners' ground already.
- **Check:** one can look at a fleet of China's, but not command it. Every button on a card that isn't the player's is tried.
- **First:** the new interface is there by then and asks in one place whose something is, so this piece changes that answer. A picture for the owner's yes and an update notice go with it.

### 6. Nations settle by themselves

- **Changes:** countries with a space programme get a book on the first day, with what they really had. Their governors build and they settle on. In `age/programmes.js` the line that holds each country back until the player has found what it needs goes, and one test that guards it.
- **Needs:** ground in more than one place for each country, or trade. In the trial one colony stopped growing for want of titanium.
- **Check:** the test below.

### 7. Regions and stars

- **Changes:** who holds a region is one list for the player, the nations, the companies and the peoples of space. `age/galaxy.js`, `age/theirSpace.js`, `age/powers.js` and the 17 other files that read the player's regions.
- **Check:** no region ever has two holders, and a people never takes one that a nation has.

### 8. The player and the player's company

- **Changes:** the player begins with a company. What is built up there is the company's, with its own account, and the player takes money out or puts it in. The Bank, taxes and the player's yearly income read it: `character.js`, `phoneLife.js`, `GameUI/character.jsx`.
- **Check:** every pound that leaves one account arrives in the other. Actions the player writes still happen exactly as written, whichever account is short.

### 9. Jobs give control

- **Changes:** as president or head of a company the player opens its book and commands what is in it. When the player leaves, it stays behind. The steps of `grip.js` decide when. Every screen that gives an order says whose book is open.
- **Check:** become president, send a fleet, lose the job. The fleet is still on its way, and it is no longer the player's to command.

### 10. The long test

Start a new game, never touch space, and run it to 2080. Humanity has to be out there without the player, with several nations and companies in several places. Then play the same years while going up too, and try to be beaten to Mars.

Deals, buying each other out and wars between owners come after this. They are not planned in this brief.

### Where the way to the stars touches the books

The owner decided that nations earn the Solar System by their own research, and that the way to the stars is found: in the Vault, which each new game hides somewhere else. Whoever gets there first is ahead, and then the secret spreads. It is built after piece 6, but pieces 1, 3 and 6 should leave room for it:

- **Research is each owner's own.** What somebody learns goes into `finds` in their book, and never into the player's. That is so from piece 1 on.
- **The Vault is one place for everybody.** Where it is, and who opened it on which day, is kept once. The hints are in each owner's book. Today all of it is in the player's record, under `vault`.
- **Anybody can open it.** `age/vault.js` only asks where the player stands. It has to ask the same of every owner's crews and ships.
- **A technology can pass from owner to owner.** Today `age/programmes.js` only knows what the player gave a country, and `science.js` only has thefts that the AI writes.
- **Speed follows the book.** `age/roads.js` reads the best engine from whichever book is open, so a nation with Warp One would fly faster without new sums. That is from reading it, not tried.

## Clashes with other work

| Other work | Same files | What to do |
| --- | --- | --- |
| **The Liss in the real game** (`sd66se`, rows 1.6 and 1.7 of the Saturday list) | `record.js`, `him.js`, `credits.js`, `stations.js`, `whatHappened.js`, `homes.js`, `SpaceMap.jsx`, `WorldCard.jsx`, `rules/numbers.js` | The Liss go in with all the new worlds in one update. If that is out by then, build on the files as they are after it; if not, agree on these files first |
| **New colonies** (`f1265l`, rows 2.7, 2.8, 3.1 to 3.5) | No file of a colony's sums so far, but the same idea: colonies with other owners, and areas in their owners' colours | Agree in writing first: the owner is on the book, never on the colony. Its planet map asks `settled.js` who holds what |
| The Liss' portal and ring (`sttnyp`, `vqimf0`, rows 2.1 and 2.9) | `record.js`, `battles.js`, `races.js`, `whatHappened.js`, `SpaceMap.jsx` | They come after the Liss. Nothing to do before piece 5 |
| Control of resting fleets, superweapons by hand (`7awtm1`, `cjojue`, rows 2.33 and 2.34) | `helm.js`, `weaponHelm.js`, `SpaceMap.jsx` | Both wait for the owner's yes. If they are wanted, before piece 9 |
| Report 382, the Sun's card shows a wrong income (row 2.43) | The Sun's card and its money | Mend it before piece 1, so that the wrong sum isn't copied |
| Ships round home worlds (pull request 402) | `ships/fleetShips.js` | None before piece 5 |
| Winning regions, and how often peoples settle (rows 5.1 and 4.6) | `powers.js`, `theirSpace.js` | They wait for piece 7 |

The other open pull requests (2, 3, 4 and 328) touch none of these files.

Two more things are built before or beside this job:

- **The new interface** comes first and changes `SpaceMap.jsx`, `WorldCard.jsx` and the other cards of piece 5. It shows no human owners yet, and it asks whose something is in one place.
- **The home worlds of the other peoples** are made alongside. Those peoples keep their own records and get no book, so that work should leave `record.js` and `settled.js` alone.

## Rules for whoever builds it

- Branch from the newest `try/editor`, one branch a piece, `owners/<short name>`. Only Alpha joins.
- Put new code in new files, and keep the changes in `record.js` small.
- Tell the AI nothing new. Show with a captured request that it gets the same as before.
- Each new number goes on the Rules & AI page, and the owner sees it first.
- Nothing may use the fixed story. Companies are made by the game, new in every game.
- Before piece 1, go through the newest `try/editor` again. Two stages come first, so the counts and some file names here will be out of date. Then claim the job on the board.

## What the owner still decides

None of these holds up pieces 1 to 4.

| Question | Our pick | Before piece |
| --- | --- | --- |
| Is ground first come, first served? Today countries leave three quarters of a world free for the player | Yes | 6 |
| How fast do nations settle? Today they take a step about every 12 years | A number on the Rules & AI page, tried out in the long test | 6 |
| Do goods that others sell to Earth lower the price the player gets? | Not at first | 6 |
| How many companies, beside the player's? | Five to begin with | 6 |
| Is what the player builds the player's or the company's? | The company's, and the company is the player's | 8 |

## Not checked

- The game and its full tests were not run. 24 tests of colonies and money passed on the newest version.
- The trial had one colony for each owner and no fleets or regions.
- In the trial China got about £12.8 billion a month for space, by the rule for playing as a country, and hardly spent any. Whether that is right has to show in piece 6.
- The counts come from searching the code, so a few places may be missing or counted twice.
