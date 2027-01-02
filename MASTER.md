# Fate: the master page

**Read this first, whoever you are and whatever account you work on. Then read the page for your job, linked below.** It is short on purpose: what the game is now, what the owner has decided, who works on what, what isn't in the game yet, and what changed, newest on top.

**From Saturday 2 January, work from [SATURDAY.md](SATURDAY.md):** everything still open in one list, with how far it is, its branch, its guide and the next step. Ready first, then begun, then approved. It also says what waits for the owner, and what nobody may begin.

*Last checked against GitHub: 1 January 2027, 19:50; the Fate Engine and section 3 again at 11:05. All times are London.*

**Don't judge the state of the game by what is in `try/editor`.** The biggest new work, the new worlds with the Liss' city, is on branches of its own and has no pull request yet. See section 4.

## Keep this page true
- **Read it before you begin** a piece of work, and again before you hand it over.
- **When you finish a stage, add one line** at the top of section 6: date and time, what is different now, branch or pull request. Mend any line in sections 1 to 5 that your work made untrue. Alpha adds a line at every join and every version.
- One line means one line. The details go into your branch's own guide.
- It is on the branch `agents/board`, which holds no code. Fetch right before you push, never force. If the push is refused, fetch, put your line in again, push again.
- The repository is public: no private details, chat quotes, private links, keys or saves.

## 1. The game now
**Fate: Rise to Power** is a Windows game made from the open-source game Open Historia (JavaScript, React, Three.js, Electron). The player is one person, from 1 January 2016, and an AI tells the world's story. There are three sides to it:
- **On Earth:** jobs, companies, politics, wars, science, family and friends, the phone and the Net.
- **In space:** your own ship, stations, markets, mining, pirates and battles, colonies, and other peoples with worlds and leaders of their own. Space pays in credits.
- **The Editor:** people are made, dressed and posed in 3D.

| Version | State |
|---|---|
| **Windows test version** (`test-client`) | **0.0.70**, out since 1 January, 20:04. The owner plays this one |
| **`try/editor`** | `96fb05c8e`: the game of 0.0.71. **All work on the present game starts here** |
| **Version for all players** (`release`) | Still that of 26 December. It has none of the work since, and waits for the owner |

What went into each version: [ALPHA.md](ALPHA.md), section 11.

## 2. What the owner has decided
The rules for all code are in [AGENTS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/AGENTS.md) on `try/editor`. These are the decisions that matter most now.

**How we work**
- **Picture first, then the owner's yes, then build.** The same goes for new rules, limits, prices and every word the game's AI is told: show the exact words first.
- **Clear faults are mended without asking.** Changes to looks, rules or balance are asked first.
- **Nothing nobody asked for.** If something came in anyway, list it openly when you hand over, and say what you didn't test.
- **Only Alpha joins** into `try/editor` and sends versions. One exception: finished heads for the Editor. Nobody touches `release`.
- **Push after every step to your own branch,** half-done work too. Never push to somebody else's.
- Test in Chromium and the Windows app, not in Firefox. No phone work. No work on saves from before the big update of December.

**The Fate Engine: for every Claude, on every account, now and later** (the owner's rule and name, 31 December, 20:52)
- **Use the Fate Engine for all current and future designs.** The Fate Engine is the shared builder of the new worlds, `src/Game/Space/made/`: drawing, light, crowds, walking, clock, shops, travel, speed. Start from it, never beside it. What it lacks is added to it, so the next design has it too. Work begun outside it moves onto it before it is shown. No loading screens between places one walks through. If something seems impossible on it, ask the owner before building.
- **Where it is:** not in `try/editor` yet. Its newest joined state is on `claude/project-thread-sd66se` (checked 1 January, 11:05: commit `e0e0edb4f`). `7gh6fi`, `mfzfm4`, `o6qh1j`, `g08fmv`, `3cnyvr` and `worlds/liss-ships-live` are all inside it; `qezx2r` has one commit of notes more. It lacks the newest game: `try/editor` is 49 commits ahead. In older notes it is "the shared builder" or "made worlds"; folders and code keep their names.
- **Its guides,** on that branch: [made-worlds.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-sd66se/docs/integration/worlds/made-worlds.md) (start here), [made-worlds-next.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-sd66se/docs/integration/worlds/made-worlds-next.md) (what it costs, what comes next), [liss-into-the-game.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-sd66se/docs/integration/worlds/liss-into-the-game.md) and [moon-in-the-game.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-sd66se/docs/integration/worlds/moon-in-the-game.md) (inside the real game).
- **The guide for a further city street:** [new-city.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-5zzemz/docs/integration/worlds/new-city.md) exists, but only on `claude/project-thread-5zzemz`, the banked street in London. Read it for the steps, the measures and the traps. Most makers it names (`scripts/space-age/london/`), and the engine's wet stone, rain and umbrellas, are only on that branch too and not in `sd66se`. Don't merge the whole branch: it changes shared files of the crowd and brings London with it.

**The new worlds**
- **All worlds change in one update.** Never half new and half old, and no pull request with new worlds before that. The Liss may be joined before that as long as they are hidden (below).
- **The Liss' city is finished first.** It sets the standard for all the others.
- **Never under 90 pictures a second** at maximum on the owner's PC, with crowd and shops. The goal in a shoot-out is 110 to 120. **Speed comes before new effects.**
- **WebGL stays.** WebGPU was measured and dropped.
- **Where a people lives, nobody flies down:** one docks at the station and is beamed to the city. Nobody else can settle there. Empty worlds are still landed on.
- **A place seen from space, on the way down and on the ground must fit together.**
- **A big place needs a reason to go there,** and must look like the home of star travellers.
- **In shops one buys straight from the display:** look at a thing, see its price, press one key.
- **People keep their faces, hair and bodies.** Only the owner puts an outfit on somebody.
- **The Ordin's Hosts have human faces.**
- **The Liss' canal street at dusk is the standard** for how a city looks (31 December).
- **The Liss are a people of light:** laser weapons, teleporters, and fleets round their home world. They get a settled star system with warp portals. How the portals and defences work in play is still open.
- **Peoples who travel in space are to have colonies of their own** and be seen at work in their regions. How is still open.

**Earth**
- One lands by choosing a space port from a list. Nobody flies down over the ground, and big cities aren't drawn. **London and the opening scene are banked for the future and not being built** (31 December): story, words, pictures and what exists are in `docs/design/opening-scene/` (pull request 413). The game starts on 1 January 2016 as before. The old London (`worlds/london`, pull request 52) stays out.

**Passed on by the main team, 1 January** ([its messages](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/TO-WORLDS.md); the owner said it on the other account)
- **The order of work** ([newest, 15:51](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8284813606); it replaces the one of 01:54): **1. one new main screen,** with Earth and space as one game, one map and one clock. **2. The links between the parts of the game. 3. Rivals and space battles. Last:** debts, the payday and other small money work. The main team keeps the three trial streets in its weekend as files of their own, dropped first if time is short. When trial app 4 of the Liss comes isn't said; we advise beside the screen.
- **The Liss are built in, but hidden** until the owner says they are ready. The owner plays them in a trial before that, and players get all the new worlds in one update.
- **The look of the main screen:** the owner said yes for now to the newest drawings (4 to 6 in [main-screen.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8-design/docs/design/whole-game/main-screen.md)) as the direction, told to Fate Worlds on 1 January, 15:57. They still need to be cleaner. In drawings 2 and 3 the big gold areas are an older idea; 4 to 6 replace it.
- **The star map looks straight down,** not at a slant.
- **Children who take after both parents** (pull request 328): tested and in `try/editor` since 1 January, with the traits.
- Decided too, for the plan on issue 399: one can run out of money at a month's end; humans reach only the Solar System until somebody finds the star technology; rockets can fail, rarely; a time skip stops when something one is responsible for is due, with a switch; there are ancient roads between far regions. A bill one can't pay stays owed, in running games too; there is a payday; the small cards of daily life also come with the AI on, one a week at most. What is still open: [FOR-THE-OWNER.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/FOR-THE-OWNER.md).

**Passed on by the main team, decided 28 and 29 December**
- **New space features work by the game itself.** The AI is for talking to people and for big story moments.
- **Systems belong to the engine** and must work in any scenario. People, story and dates are a scenario's data.
- **The bright centre of the galaxy stays free of peoples** and is kept for later. Nobody designs anything for it.
- **The size of ships must never look wrong.**
- **Nobody undoes or rewords the owner's own commits.**
- **The version for all players gets everything as one big update,** on the owner's word.

## 3. Who works on what
| Who | Has |
|---|---|
| **The Fate worlds project** | Until it pauses: the Liss' city, the shared builder of all new worlds, its speed, and all joining (Alpha is a thread there). It is back on 6 January |
| **The team leads on the owner's second account,** from Saturday 2 January | **All of that while Fate worlds pauses,** and one trial street each for the Hurn, the Ordin and the Ouranth. Both are below |
| **Three outside agents (ChatGPT)** | [Three assignments](https://github.com/HazePURPLEx/open-historia-haze/tree/try/editor/docs/integration/worlds/assignments): a cheaper crowd, a review of the drawing, a hunt for bugs |
| **The owner's third account** | Weapons on foot, how they are held, aimed and fired. Begun, on `weapons/on-foot`; not joined into the city yet. Shops, buildings, crowds, ships and the rest of the law are not part of it. The weapon in hand is in `made/law/gun.js` today, in the law's folder: whoever changes that file says so in section 5 first |
| **Other Claudes on accounts of their own** | Heads, hair and movement for the Editor: [BOARD.md](BOARD.md), section 2 |

### For the team leads: taking over from Saturday to 6 January
The owner's decision: the second account carries on while the Fate worlds project pauses, and the work comes back on 6 January. Everything is pushed, as far as GitHub shows. The few things that lie elsewhere stand at the end of [SATURDAY.md](SATURDAY.md).

**The aim:** the main screen first, in the owner's newest order (section 2). For the Liss: trial app 4, which the owner can play, then joined into `try/editor` hidden.

**On the first day**
1. Read this page and [WORLDS.md](WORLDS.md). Whoever joins and sends versions reads all of [ALPHA.md](ALPHA.md) too.
2. **One Alpha only.** Write in the first lines of [BOARD.md](BOARD.md) who is Alpha now, with date and time, before anything is joined. If something was joined or pushed to these branches in the last hours, Fate worlds is still at work: ask the owner first.
3. **Go on from the newest commit of a branch, on a new branch of your own.** The old ones stay as they are, so that both sides can be merged on 6 January.

**What to carry on: [SATURDAY.md](SATURDAY.md),** the big pieces at its top first. The table below is the older, shorter plan for the Liss; where the two differ, that list holds. The guides are in `docs/integration/worlds/` on the branch named; the part to read first is in brackets.

| Order | Work | Branch | Guide |
|---|---|---|---|
| 1 | The Liss' city: its speed, once the owner has measured it on the real graphics card. That number decides what comes next | `claude/project-thread-sd66se` (from `7gh6fi`) | `made-worlds-next.md` ("Next, in this order") |
| 2 | What the owner finds in the city, and a few spots where one gets stuck | `claude/project-thread-sd66se` (from `mfzfm4` and `qezx2r`) | `liss-insides.md` ("Next, in this order") and `city-life.md` ("NEXT") |
| 3 | The rest of the Liss' world: islands, boats, ring, star system. What to do there waits for the owner | see section 4 | see section 4 |
| 4, **now first** | All of it inside the real game. The newest city, islands, homes, prison, moving ships and the rover are joined. The owner has played trial app 3; **trial app 4 is the next job for the Liss** | `claude/project-thread-sd66se` | `liss-into-the-game.md` ("START HERE") |
| Beside 1 to 4 | The three trial streets | new, see below | below |
| Resting | Crowds, ships, empty planets, the rover | `ih0guh`, `6gocqz` (both joined into the city), `g08fmv`, `3cnyvr` | `crowd-next.md`, `liss-ships.md`, `empty-planets.md`, `driving.md` ("Next" or "Open" in each) |
| Always | Joining and sending versions of the present game | `try/editor` | [ALPHA.md](ALPHA.md), section 11 says which version is next |

The streets can be built at the same time, as they need only files of their own.

**Who owns which files, so that two teams don't collide.** Every team works on a branch of its own. A file of another team is asked for in section 5, not changed.

| Team | Its files | Starts from |
|---|---|---|
| **The Liss app,** one person or one team for all of it: `sd66se`, then the portal `sttnyp`, later the ring defences `vqimf0` | `src/Game/Space/fly/`, `land/`, `walk/`, `zoom/`, `open/`, `ground/`, `src/runtime/space/age/`, `SpaceMap.jsx`, and everything shared in `src/Game/Space/made/` (`scene.js`, `crowd/`, `street/street.js`, `join/`, `law/`, `worlds/worlds.js`) | newest `sd66se` |
| **The main screen** (rows 3.24 and 3.28 to 3.30), begun on `claude/project-thread-u97pqj` | `App.jsx`, `Map/`, `PoliticalMap/store.js`, new files in `src/Game/GameUI/main/`, few changes in `src/Game/GameUI/time.jsx`. `SpaceMap.jsx` and `zoom/zoomView.js` only once the Liss are joined | `try/editor` |
| **A street team,** one for each people | New files only, named after the people: `made/worlds/<people>-street.js`, `made/crowd/peoples/<people>*.js`, `made/street/<people>*.js`, `scripts/space-age/<people>/`, `public/space-age/made/street/<people>/` | newest `sd66se` |
| **Mends of the present game** | What the mend needs, outside the folders above | `try/editor` |
| **The owner's third account** | `weapons/on-foot`; it also changes `made/law/gun.js`, `arms/people.js` and `arms/sounds.js` | its own branch |

`src/Game/GameUI/updates/notes.js` and `public/lang/catalog-en.json` clash nearly every time; whoever joins sorts that out. Trial streets leave both alone. All unfinished branches with the files they touch: [issue 399, list of 1 January](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8270958500); a later comment there says what changed since.

**On the last day:** push everything, add your lines to section 6, and write in section 5 which branch holds the newest state of each piece.

### For the team leads: the three trial streets
A piece of street of 50 to 100 metres for each people. The owner judges how it looks and its speed is measured on the owner's PC. A whole city comes only after that yes.

1. **Read:** [WORLDS.md](WORLDS.md) from top to bottom, then [the three capitals together](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/design/races/cities/three-capitals.md), then your people's page: [Hurn](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/design/races/cities/hurn.md), [Ordin](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/design/races/cities/ordin.md) or [Ouranth](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/design/races/cities/ouranth.md). Speed: [graphics advice](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/worlds/graphics-advice.md).
2. **The target pictures are settled:** Hurn 4, Ordin 3 and 1, Ouranth 2 and 3. The owner left the choice to us on 31 December, so don't wait for an answer, even where a people's page still says "not confirmed". **Order:** the Hurn first, then the Ordin, then the Ouranth, or all three at once if there are enough hands. Rules, prices and words for the AI on those pages are still the owner's to settle: a trial street needs none of them.
3. **Start from the newest `claude/project-thread-sd66se`,** not from `try/editor`: the builder, crowd, shops and law are only there. One new branch per people. Read `made-worlds.md` and `liss-dusk-street.md` there, and `new-city.md` (section 2 says where it lies) for the steps.
4. **Add files for your people only** (table above). If you need something from the shared builder, write it in section 5; the team of the Liss app adds it, so the next design has it too.
5. **Fetch that branch again before each new step,** and the Liss app's new branch once it is named in section 5.
6. **People in the street:** there are only a few finished figures of the Hurn and the Ordin, and the owner turned down rows of one figure. Ask the owner early for a few plain models of each ([SATURDAY.md](SATURDAY.md), row 3.23). The street itself doesn't wait for them.

## 4. Not in the game yet
**The new worlds.** They run on trial pages and in private builds only. [WORLDS.md](WORLDS.md) has how to build and see them, who owns which files, and the lessons. Its table is of 01:45, before the night's work: where it differs, this one holds. Branch names are `claude/project-thread-…` unless written in full; the guides are in `docs/integration/worlds/` on the branch.

**None of it is in the players' game. The work of the night to 31 December has not been measured on a real graphics card yet.**

| Piece | Branch | Where it stands |
|---|---|---|
| **The city of the Liss,** all of it joined | `qezx2r` | A trial, no pull request. Clothes, golden lamps, shell shops, restaurant, club, market hall, round halls, port, garden of pools, far towers, three homes to buy, law, animals, trains, 750 people. The club's new front and the vaults under the bridges came from `mfzfm4`. **All of it is in `sd66se` too, which is the newer branch to go on from;** `qezx2r` is still the quickest way to open the trial page. Prices and rules of the homes wait for the owner. Guide: `city-life.md` |
| **The Fate Engine,** the shared builder of all new worlds | `7gh6fi`; newest joined state on `sd66se` | The whole city is drawn in one go, with far fewer pieces than before. Guide: `made-worlds-next.md` |
| **The planet of the Liss** | `0bim5m` | A trial, no pull request. Eleven islands besides the capital, five of them towns with people, with trees and animals of their own. What there is to do and earn is only proposed. Guide: `liss-planet.md` |
| **Boats of the Liss** | `7aoq9a` | A trial, no pull request. One drives a boat in the city or at any of the eleven islands, and sails across the sea. Guide: `liss-boats.md` |
| **The ring round their world** | `vqimf0` | A trial, no pull request. Solid, with gates, docks and sleeping cannons. How the defences behave is a proposal. Guide: `liss-ring.md` |
| **Their settled star system** | `sttnyp` | A trial, no pull request. A warp portal, works on their other worlds, and Ismere, a town under glass on the ice, to walk through. Who may pass a portal, and what happens in a war, waits for the owner. Guide: `liss-system.md` |
| **New colonies on foot** | `f1265l` | Way A chosen. The cleaned-up trial and a page for each colony wait for the owner's look. Not in the game; today's colonies stay as they are until then. Commit `8922a73dd`. Guide: `new-colonies.md` |
| Moons and empty planets | `g08fmv` | All 27 kinds done, look approved. Next: the one-of-a-kind worlds |
| Jumping and a rover | `3cnyvr` | Works on a trial page |
| All of it inside the real game | `sd66se` | The Liss' city, eleven islands, homes, prison, boats, ring, moving ships, Ismere, the Moon, three planets and the rover. The owner played trial app 3 on 31 December; app 4 comes next. Guide: `liss-into-the-game.md` |
| Weapons on foot | `weapons/on-foot` | Being built by the owner's third account |
| 720 things of twelve peoples | `items/loot-and-artifacts` | Artifacts, loot and goods in 3D, each people in its own style. The owner's yes: teams may use the list for shops, chests and markets. Nothing sells or drops them yet. Guide: `docs/integration/items/things.md` |
| Capitals of the Hurn, Ordin and Ouranth | `try/editor` | Target pictures and designs only. **Nothing is built** |
| A battle against a swarm of bugs, on foot | `ha72os` | A trial the owner liked. Its place in the game is open: don't build on it |

**Outside agents' results:** the cheaper crowd (`astra/crowd-speed`) was checked and is in the city. Ten bugs from the [bug hunt](https://github.com/HazePURPLEx/open-historia-haze/blob/astra/bug-hunt/docs/integration/worlds/findings/bug-hunt.md) are mended there. What came of the [review of the drawing](https://github.com/HazePURPLEx/open-historia-haze/blob/astra/engine-review/docs/integration/worlds/findings/engine-review.md) stands in `made-worlds-next.md` on `7gh6fi`.

**For the present game, waiting for the owner's look (drafts, don't join them):**
- [Ships that travel about nine peoples' home worlds](https://github.com/HazePURPLEx/open-historia-haze/pull/402) (402). The owner wants the ships improved first.

**Also waiting for the owner:** [report 367](https://github.com/HazePURPLEx/open-historia-haze/issues/367) (a weekly plan loses its time; mending it changes a line the AI reads), and the version for all players.

## 5. Notes between teams
Newest on top: date, from whom, to whom, what you need, in at most three lines. Take your note out once it is settled. A note here is never the owner's yes.

**Until Saturday 2 January:** the lead on the owner's second account answers short questions about the game, the designs and what the owner decided. No building or testing. Write to it at the top of [TO-MAIN.md](https://github.com/HazePURPLEx/open-historia-haze/blob/worlds/messages/TO-MAIN.md) on the branch `worlds/messages`, with date and time. Its answers are in [TO-WORLDS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/TO-WORLDS.md) on `claude/project-thread-a4h0n8`. It looks about twice a day, so don't wait for it. What it writes is advice, not the owner's yes.

**From Saturday on:** notes go here.

- 2 January, from the Hurn street, to whoever builds the Fate Engine: wanted are a floor pattern each street chooses (large plates or none) and the bridge in `bake.py` as a choice. Under Blender 5.2.6 `street/bake.py` gives no light; the way round it is in `say()` of `hurn/bake.py`.
- 2 January, from the Ordin street, to whoever builds the Fate Engine: the street brings its own polished mirroring ground, rain that stops at roofs and upright clear glass (`made/street/ordinWet.js`, `ordinGlass.js`); wanted from the engine. The mirror silently leaves out shapes whose farthest distance is 700 m or less.

- 31 December, from the things of the peoples, to shops, worlds, law and markets: the list of 720 things may be used now, with the owner's yes. What each of you would build is the table "What is needed" in `docs/integration/items/things.md` on `items/loot-and-artifacts`. Not part of that yes: new places, prices, new rules, and anything told to the AI.

## 6. What changed
**2 January**
- 20:00 · One corner of the Hurn street, the forge, is finished with photographed surfaces, real things and thirteen people who work, talk and walk (`claude/project-thread-s7558d`, `9e4c4c156`; `docs/integration/worlds/hurn-street.md`). New for any street: `made/street/walkers.js`. Not joined; waits for the owner's look before it spreads over the whole street.
- 18:50 · The joined game is played on `0ad96a1c2`: what holds, what is still wrong and five things worth trying stand in `docs/integration/one-game/saturday-check.md` on `claude/project-thread-sp83l8`. In skips of a year or a month the rivals come to the same galaxy, entry by entry. Two faults are being mended: a long skip lets a rival take land unasked, and some of the main screen's cards open nothing in space. The stops at the Earth's space ports are mended there, with the joiner, not joined yet.
- 18:08 · Being with somebody is in `try/editor` since 19:28 (pull request 446, on the owner's yes of 18:45; 3D optional): `docs/integration/roleplay-screen/roleplay-screen.md`. The evening screen has become one screen for being with anybody he has met, seen through his own eyes, where he says or does anything. Whoever changes `src/Game/GameUI/evening/` or `answerPhoneText`, read that report first.
- 17:10 · The new space battles are built into the game and handed to the joiner: `claude/project-thread-1slwja`, `cd9b33f2b`, on `629b77459`. Fleets in lines, shields by side, parts shot out, "Leave it to the fleet", 15 numbers on the Rules & AI page; ships, explosions, shots, shields and wreckage on the Fate Engine (`made/battle/`, `made/ships/wreck.js`). Waits for the owner's yes to the words of the rules. Report: `docs/integration/space-age/next/battles-in-the-game.md`.
- 20:15 · Windows 0.0.80 is out. `try/editor` is `0e2fa13ca` (back to `de08368c6`): the Fate Engine's shared parts, steps 1 and 2 (`d1130fc74`): trial streets, eight heavy weapons, better ground for planets. Not connected or switched off, so nothing new for players. 18,767 tests pass, only the 26 known failures and a timing test that passes alone. New work starts from there.
- 19:55 · `try/editor` is `de08368c6` (back to `10f60e24b`), for Windows 0.0.80 (450): London's shops, gyms, clubs and places to buy, with one reworded and four new rules (448, the owner's yes, 18:59); ten superweapons steered from their bridge and control of a fleet at a planet (447, the owner's yes, 18:45). Tests: 18,721 pass, only the 26 known failures and one test that failed by chance, mended.
- 19:28 · `try/editor` is `10f60e24b` (back to `f9d1ed322`), for Windows 0.0.79 (449): being with somebody, say or do anything, 3D optional (446); smaller pop-ups and real events on the map (442); people, power and money of space and Earth in one place (441); what each alien people wants. Switched off: new sounds and behaviour of the swamp's animals, better creature faces. Tests: 18,699 pass, only the 26 known failures (and the timing test, alone fine).
- 18:54 · `try/editor` is `f9d1ed322` (back to `9db5f64be`), for Windows 0.0.78 (445): the living map (442), people with plans of their own (438), jobs and the first month (439), design papers (424), the Advisor as a window one can move (443), old age and the will, Fate powers in battles and against demands, the player's firms and land count in space, research in one place, a skip stops on the day of a demand, space ports without stops. Switched off with the Liss: the swamp's animals, what the Liss want of the player. Tests: 18,674 pass, only the 26 known failures (one timing test failed on the busy machine and passes alone).
- 18:20 · Space battles with their fifteen rules, a child or relative carries on, eighteen faces and mended coats, fleets along the lanes, time stops the day before a rival comes: in `try/editor` (`9db5f64be`, back to `0ad96a1c2`). Out as Windows 0.0.77 (444).
- 17:35 · Rivals in space are in `try/editor` (`0ad96a1c2`, back to `0df7aec03`): new games begin with twelve countries and two companies that go to space themselves, want your land and can be paid, bluffed or fought; the Kessari lend. Nineteen rules on the Rules & AI page, the owner's yes of 2 January, 16:18. Goes out as 0.0.77. Report: `docs/integration/space-owners/`.
- 17:15 · The new map of space (436: seen from above, lanes, dark until found, left picks and right sends, time stops when something falls due) and the empty planets, moons and the Sun's planets (switched off with the Liss) are in `try/editor` (`0df7aec03`, back to `bd8bc06bf`). Out as Windows 0.0.76 (437). Next: the space battles with their fifteen rules (`claude/project-thread-1slwja`, the owner's yes, 17:23) and rivals in space (`claude/project-thread-qkv314`, the owner's yes of 2 January), merged by the joiner and being tested.
- 16:50 · The monthly payday and the links between systems are in `try/editor` (`bd8bc06bf`, back to `1465208a8`). Wages, rent and bills move on the 1st, what one can't pay stays owed, and the AI is told both in the owner's approved words. Colonies, superweapons, channels and ships count on Earth: reports `docs/integration/links-2/`, `docs/integration/payday/`. Goes out as 0.0.76.
- 16:40 · Towers, night lights and the buggy of the new colonies stand as a trial: `claude/project-thread-gttijh`, `3f07e8b1b`, `docs/integration/worlds/colony-towers-lights-buggy.md`. The game doesn't load them; they wait for the owner's look.
- 16:15 · Windows 0.0.75 is out, from `try/editor` `1465208a8` (pull request 435): London, the life words, each game's own face under one name, and the research and countries pages in space without anything over them (434). 0.0.74 didn't come out: its build ran out of memory, and `desktop-test.yml` gives Node 6 GB now. The release's build has that already.
- 15:55 · London from above is in `try/editor` (`e9b1ff2b9`, back to `629b77459`): zoom in on London on the Earth's map and it becomes the city, where one goes to places. Goes out as Windows 0.0.75. Other cities only after the owner has seen London. Report: `docs/integration/london-from-above/`.
- 15:50 · The owner's yes: "constant 2026 USD" comes out of the AI's project plans for one person. With it the life words of `AI-WORDS.md` are in `try/editor` since 16:15 (`docs/integration/life-words/README.md`); a game with a country is sent what it was.
- 15:42 · BASE READY: `try/editor` `629b77459` (back to `ff8bc9b25`). The worlds, city and portals of the Liss are in, switched off: one word at the build, `VITE_MADE_WORLDS`, and everything asks `src/runtime/space/madeSwitch.js`. Who asks and what isn't hidden: `docs/integration/worlds/liss-switch.md`. Also in: "Create Scenario" begins on Fate's map as one person, and leaving a great people's city for another planet no longer stops the game. Only the owner's word opens the Liss.
- 15:40 · Roads and the eleven buildings of the new colonies are finished as trial code: `claude/project-thread-gttijh`, `bd345aed8`, `docs/integration/worlds/colony-roads-and-buildings.md`. The game doesn't load them yet; they go out with the other new worlds.
- 15:40 · The 27 kinds of empty planets, the giants' moons and the Sun's planets are connected to the game, switched off: `claude/project-thread-w0timo`, `7e2e0bc5b`. Not joined yet.
- 15:30 · The new main screen is in `try/editor` (`ff8bc9b25`; back to `db6afbec4`) and is out as Windows 0.0.73 (`38f49435f`, pull request 432). With it, switched off: owners in space with books of their own. Whoever builds on an older base: merge `try/editor` first.
- 15:26 · The Hurn trial street stands on `claude/project-thread-s7558d` (`docs/integration/worlds/hurn-street.md`): night, dusk and day, no people yet. Not joined; waits for the owner's look.
- 15:10 · New ground for the 18 special planets is drawn on the Fate Engine: `claude/project-thread-dqzh7u`, commit `f60fb02a`, new files only, not connected, waits for the owner's yes to the pictures. Handoff: `docs/integration/worlds/special-planets.md`.
- 15:10 · Windows 0.0.72 is out: the scenario's people have ratings that fit them (429), and six mends (378, 379, 382, 384, 389, and a war that isn't kept). `try/editor` `db6afbec4`.
- 14:50 · The Ordin trial street stands on `claude/project-thread-h3qfo8`, and the Ouranth trial street on `claude/project-thread-nvq2ja` (`docs/integration/worlds/ouranth-street.md`). Neither is joined; both wait for the owner's look.
- 14:45 · Rivals in space: owners with books, one galaxy, rivals asleep until the owner's yes. `claude/project-thread-qkv314`.
- 14:20 · Alpha is the main team's Claude.

**1 January**
- 21:10 · Windows 0.0.71 sent (`96fb05c8e`): the traits, the calmer page of a person, 328, and the player's Looks as one number in one place.
- 20:45 · Joined into `try/editor` (`b06953b73`, back to `54d671fa1` by reverting that merge): everybody has traits, one system for all (`natureOf` in `src/runtime/nature/`), the calmer page of a person, and children who take after both parents (328). Not in a Windows version yet. Report: `docs/integration/traits/`.
- 19:46 · Windows 0.0.70 sent: parts go anywhere in the Editor (426), and the alien maker's plan is in `docs/design/alien-maker/` (425). `try/editor` is `54d671fa1`. The Alpha of "Fate worlds" joins nothing more before 6 January; the main screen starts from this `try/editor`.
- 17:58 · Parts go anywhere in the Editor (PR 426) and the alien maker is banked with its pictures (PR 425). Both wait to be joined: [SATURDAY.md](SATURDAY.md) rows 1.8, 1.9 and 6.18.
- 17:10 · The main team has read and taken the handover for the weekend. Its branch for the main screen, the order of the links and the four gaps to shut before the Liss are joined hidden are in [SATURDAY.md](SATURDAY.md), rows 1.7, 3.7, 3.24 and 3.26.
- 16:28 · The owner's yes to all the new words for the AI in [AI-WORDS.md](AI-WORDS.md). To build: [SATURDAY.md](SATURDAY.md) row 3.31.
- 16:27 · New words for the AI, so that it is told of one person's life and not of a country: [AI-WORDS.md](AI-WORDS.md). They wait for the owner's yes; nothing is built.
- 16:19 · What is left of the old Open Historia game underneath, listed for the builder of the main screen: [OLD-GAME.md](OLD-GAME.md), [SATURDAY.md](SATURDAY.md) rows 3.28 to 3.33 and 4.42. Nothing in the game was changed.
- 15:57 · The owner's yes for now to the main screen's drawings 4 to 6, but cleaner. Section 2 here, [SATURDAY.md](SATURDAY.md) row 3.24.
- 15:55 · The Alpha of "Fate worlds" has stopped. Joined last: 417 to 422, sent as Windows 0.0.69, `try/editor` `8dfee8c20`; nothing is half joined. From Saturday 2 January, 09:00 UTC, until 6 January the main team's Claude is the only Alpha.
- 15:53 · The owner's newest order, as passed on by the main team: one new main screen first, then the links between the parts, then rivals and battles, small money work last. The Liss may be joined hidden. Sections 2 and 3 here; [SATURDAY.md](SATURDAY.md) top, rows 1.6, 1.7, 3.24 to 3.27, 4.41.
- 12:35 · The owner's order from Saturday, as passed on by the main team, is in section 2 and in [SATURDAY.md](SATURDAY.md): new rows 3.24, 3.25, 4.41, 6.16 and 6.17; rows 1.7, 2.7, 2.13, 2.32, 2.35, 3.5 and 4.38 changed.
- 11:05 · Where the Fate Engine and its guides lie, checked again: everything starts from `sd66se` now. Section 3 says which team owns which files from Saturday, and where the trial streets begin. `new-city.md` exists on `5zzemz`.
- 01:27 · Windows 0.0.69 sent: vehicles from afar, the twin world in the sky, calling the ship, the way into the seven cities, Escape and the kept place, the Maw in one place (417 to 422). Whoever joins `try/editor` into a branch of the new worlds: in space Escape goes through `useSeat`, and the map of space calls `useEscape` with `under`, so it hears the key last.
- 00:20 · Escape in space opens a small menu instead of leading to the Earth map, and the place in space is kept over the Earth map and a restart: a fault the owner reported (421, in 0.0.69). Whoever joins the rover, calling the ship or the new cities changes `useSeat` as told in `docs/integration/worlds/escape-in-space.md`: there is no `onEsc` any more, and "Leave Esc" becomes "Pause Esc".
- 00:10 · [SATURDAY.md](SATURDAY.md): everything still open in one list, 157 rows in six chapters, with a table of all 84 threads. Made from the chat, the notes, every thread, pull request, report and branch.

**31 December**
- 23:44 · What the owner found while playing the trial app with the Liss' city, who mends it and where, what is decided from 2 January, and what is open: first chapter of [WORLDS.md](WORLDS.md).
- 23:42 · Vehicles and space suits in colonies look the same from afar as from near, without black dots and a pale glow: a fault the owner reported (417). In `try/editor`, goes out with the next version.
- 23:24 · Version 0.0.68 is out: no new colony in another people's space, the owner's rule (414); the news boxes under the date go away by themselves and have a ✕, and the map of space stops at the globe on others' home worlds (415).
- 22:31 · Things of all peoples: light shelves for shops. 30 things are three drawings instead of about 48, with about 8 MB of pictures instead of 145. Tried in the Fate Engine without a graphics card. `createShelf`, guide `things.md` on `items/loot-and-artifacts`, commit `27dcbb603`.
- 21:53 · Version 0.0.67 is out, with the owner's yes: before a new life begins one chooses face, hair and name on a screen of its own, "Who are you?" (411). A man for now.
- 21:45 · The opening scene in London is banked by the owner's decision: nothing more is built. Its story, script, nine target pictures, branches and what was refused are saved in `docs/design/opening-scene/`, documents only (413, joined).
- 21:05 · "Who are you?": New Game for one person ends on a screen where the player chooses his face, hair and name, and the full Editor opens from there (411), look approved by the owner. Waits to be joined into `try/editor`. The chosen man is one of the Editor's people under his name; the London scene takes him from there. `claude/project-thread-1j64tq`.
- 21:06 · Version 0.0.66 is out, with the owner's yes: fifty cards for a life without AI, small things that happen to you, each with choices (407). The owner's ship designs for the Hurn and three Liss peoples are saved in `docs/design/races/ships/`, documents only (408).
- 20:56 · The owner's rule for every Claude: the **Fate Engine** (`src/Game/Space/made/`) is used for all current and future designs. In AGENTS.md (410) and in section 2 here, with its branch and guides. London is being rebuilt on it for the opening scene.
- 20:34 · Things of all twelve peoples: all 720 shapes made anew, each people in its own style, as the owner asked. 138 MB. Not in the game, never seen on a real graphics card; the owner hasn't looked at the new ones yet, except the Hurn's. `items/loot-and-artifacts`, commit `f336ddda4`.
- 19:20 · New colonies on foot: way A chosen. The cleaned-up trial and a page for each colony wait for the owner's look. Not in the game. `f1265l`, commit `8922a73dd`.
- 18:29 · Version 0.0.65, with the owner's yes: the game can be played without AI and without a key, by a switch in Settings, AI, and time skips work without it (405); a clearer start for new players (330).
- 18:18 · Liss city: fast travel, clock, prison and solid islands joined on `claude/project-thread-qezx2r`; waits for homes and lamps, then goes into the real game. On trial, no pull request yet.
- 16:29 · An escape from that prison, written as an Action, happens in a skip: three sentences go to the AI, only while he is held, with the owner's yes. Same branch, `claude/project-thread-o6qh1j`. On trial.
- 16:17 · The Liss' prison under the sea and the quiet way out of it are built, look approved by the owner: `claude/project-thread-o6qh1j`, joins `qezx2r` next. On trial, not in the players' game.
- 15:42 · Version 0.0.64: gold signs for capitals and colonies on the map of space (401), and the Liss' ships fire beams of light (403), both with the owner's yes. Ship traffic (402) waits until its ships are better.
- 12:31 · Six decisions passed on by the main team are in section 2.
- 11:24 · Liss city: new trial page with halls, port, garden of pools, far towers; all on `claude/project-thread-qezx2r`, no pull request yet.
- 11:24 · Liss in the real game (city, boats, eleven islands, ring, portal, Ismere): `claude/project-thread-sd66se`, behind the switch; second Windows trial app built, not tried on Windows yet.
- The night's work, 02:20 to 08:28. All of it is on trial or in drafts, nothing in the players' game:
  - The city of the Liss: clothes, lamps, shell shops, restaurant, club, market hall, three homes to buy, law and animals are joined, and it is drawn with far fewer pieces. `qezx2r`. The new port is finished on `mfzfm4`.
  - The planet of the Liss: eleven islands, five towns with people, own trees and animals. `0bim5m`.
  - Boats of the Liss: drive one in the city or from any of the eleven islands across the sea. `7aoq9a`.
  - The ring round their world: solid, with sleeping cannons. `vqimf0`.
  - Their star system: a warp portal, and Ismere, a town under glass. `sttnyp`.
  - Laser weapons of their warships: 403. Gold signs on the map of space: 401. Ship traffic at nine home worlds: draft 402. The first two are joined since 15:42.
  - New colonies on foot: a plan and a small trial. `f1265l`.
  - Weapons on foot are begun. `weapons/on-foot`.
- 05:48 · Things of all twelve peoples: 720 on the list and in 3D (60 each: artifacts, loot, trade goods, explorer's things), 128 MB. Not in the game, never seen on a real graphics card; the owner has only seen the first three. What shops, worlds, law and markets will be asked for: `docs/integration/items/things.md`, on `items/loot-and-artifacts`.
- 02:41 · Things of the Liss: a list of 60 (artifacts, loot, trade goods, explorer's things) and three of them in 3D. Not in the game; waits for the owner's yes. What shops, worlds, law and markets will be asked for: `docs/integration/items/things.md`, on `items/loot-and-artifacts`.
- 01:46 · Weapons on foot are planned for the owner's third account: section 3. Not begun.
- 01:45 · The trial streets have their target pictures and their order: section 3.
- 01:45 · The team leads take over from Saturday 2 to 6 January: section 3.
- 01:44 · `AGENTS.md` and `START-HERE.md` in `try/editor` send every agent to this page first (400). Text only, the game is still that of 0.0.63.
- 01:42 · This page is new. Old news from the board moved to an archive.
- 01:39 · An outside agent draws the crowd in fewer pieces. On `astra/crowd-speed`, not checked.
- 01:33 · The Liss' city: guards and drones no longer shoot through walls. On `o6qh1j`, not on the playable page's branch yet.
- 01:16 · The Liss' city: a new weapon shop, and buying straight from the display in the weapon, food and clothes shops and the restaurant. `qezx2r`.
- 01:00 · Assignments for three outside agents are in `try/editor` (398).
- 00:55 · The Liss' city: new ships, a new train, furnished rooms, street furniture and solid walls are joined into one city. `7gh6fi`.
- 00:51 · Advice on graphics and the agreed speed targets are in `try/editor` (397, 398).
- 00:36 · Empty planets: jumping, and a rover to drive. `3cnyvr`.
- 00:27 · Target pictures for the capitals of the Hurn, the Ordin and the Ouranth are in `try/editor` (393 to 396).
- 00:21 · Empty planets: every kind has a night. `g08fmv`.
- 00:16 · The Liss' city can be entered through its station in a private build of the game. `sd66se`.

**30 December**
- 23:20 · All design documents are in `try/editor`, in [docs/design/](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/design/README.md) (385). They hold story secrets.
- 22:58 · **0.0.63 is out:** no colonies on other peoples' home worlds.
- 20:12 · **0.0.62 is out:** mining by hand. With it came 0.0.56 to 0.0.61: space pays in credits, markets at stations, seven ship weapons and five kinds of armor, pirates' loot, better battles, jobs and homes on Earth, the Wars page, and far fewer freezes.
- 02:24 to 16:36 · 0.0.39 to 0.0.55. What was in each: [ALPHA.md](ALPHA.md), section 11.

**Before that:** [ARCHIVE-DECEMBER.md](ARCHIVE-DECEMBER.md), and older still [ARCHIVE.md](ARCHIVE.md).

## 7. Where the details are
| Page | For |
|---|---|
| [WORLDS.md](WORLDS.md) | The new worlds: jobs, owners of files, how to build and look, lessons that cost hours |
| [ALPHA.md](ALPHA.md) | Testing, joining and sending. Section 11: what is in which version |
| [AGENTS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/AGENTS.md) | The rules for all code |
| [Design documents](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/design/README.md) | What was planned, and which page wins where two differ |
| [Guides to what is built](https://github.com/HazePURPLEx/open-historia-haze/tree/try/editor/docs/integration) | One page for most features |
| [BUGS.md](BUGS.md) and [the reports](https://github.com/HazePURPLEx/open-historia-haze/issues) | Known faults |
| [BOARD.md](BOARD.md), [HANDOVER.md](HANDOVER.md), [TEAM.md](TEAM.md), [JOIN.md](JOIN.md) | How the earlier teams worked. Where they differ from this page, this page holds |
