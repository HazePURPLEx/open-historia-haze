# Exotic planets, and stars like no other

**28 December 2026, thread "Add exotic planets to space", branch `claude/project-thread-3d7i1j`: on `try/editor` `f104b4f3c`, with the seven goods (`claude/project-thread-sr32pp`) joined in, because living light gives living seeds.** The owner, 16:25: "PLANETS are really boring too we need to add exotic PLANETS". 16:51, to the pictures and to what each would do: "yes to all look fantastic. also add some unique stars, like smaller ones, really super massive ones, they should look smooth".

![The eight, near and from far](exotic-planets.jpg)

| | Kind | Near the Sun at | What it gives him | Rules & AI page |
| --- | --- | --- | --- | --- |
| 1 | Eye world | Teegarden's Star b | Farms make 3 times the food; 100% more people want to move there | `x-eye-food`, `x-eye-come` |
| 2 | Diamond world | Van Maanen's Star II | Every Mine also brings £100 million a month of diamonds | `x-diamond-each` |
| 3 | Living light | Eta Cassiopeiae IV | A load of living seeds a month, from the first colony | `x-living-seeds` |
| 4 | Broken world | Sirius III | Mines dig twice the metal; building costs half the money and metal | `x-broken-metal`, `x-broken-build` |
| 5 | Aurora world | Ross 248 IV | Everything round its star gets all the power it is short of | `x-aurora-power` |
| 6 | Twin worlds | 61 Cygni II and II B | Two worlds, each with its own lands, to settle | no number |
| 7 | Boiling giant | 51 Pegasi b | Fleets that call at its star get all their fuel for nothing | `x-tail-fuel` |
| 8 | Giant with vast rings | Epsilon Eridani b | Docks without a Shipyard, and ships in a third of the time | `x-vast-ships` |

5, 7 and 8 need people of his there. Nothing here is a limit. A deleted rule is that nothing of it happens. **The numbers are our picks: the owner has said yes to what each does, and hasn't seen the numbers.** The AI is told nothing new: the space Advisor's list of a star's worlds leaves the second of the twins out.

## Where it is
- `src/runtime/space/age/exotic.js`: which world is which. One of each picked by hand near the Sun, and one world in nine farther out. From the world's key; nothing in a save.
- `src/runtime/space/age/exoticGifts.js`: what each gives, and the words on its card. Asked from `economy.js`, `colony.js`, `fleets.js` and `wares.js`. What is kept goes by it too (`kept.js`, `goesBy` in `economy.js`).
- `src/runtime/space/age/stars.js`: the second of the twins is a world of its own, put after all others of its star (`twinOf`), so that no other world has another number for it. `stars.test.js` and `galaxy.test.js` check that every world there was is the same.
- `src/Game/Space/world/exotic.js`, `exoticGl.js`: how each looks. A program for each kind, made when it is first looked at.
- `src/Game/Space/zoom/exoticOn.js`: the tail and the air between the twins, worked out as solid things, and the small signs that tell a kind from far off.
- Dragged round, a boiling giant's star and tail go round with it. The twins circle each other, and the nearer one stands before the other (`before` in `globeGl.js`).

## Unique stars: in the game, all eight
The owner's yes to all eight: 28 December 2026, 17:47. Pictures: `/mnt/project-files/space-age/unique-stars/`. Drawn by `src/Game/Space/zoom/oddSuns.js`; which are which, and the eight real ones at their real places, `src/runtime/space/age/oddStars.js`.

- **Where they are found:** the real ones on the map, first in the list on their region's card (`realOddIn` in `farStars.js`), and by name in an order to the space Advisor. Five are in the Sun's own region. `starsIn` still gives the twelve of each region that it always gave, since saves, works and pirates count on those.
- **Made ones:** a few of the made stars are of a kind too (`few` in `oddStars.js`: about one in twenty of all), never one with a green world and never one of a pair. Where a star stands, its worlds, its light and its weight are as they were.
- **Looks only.** What is said of a real one is `says` and not `wonder`: a star with a `wonder` makes all space research a tenth faster, and nobody asked for that here.
- The words for their kinds ("pulsar") stand where the words for every star's kind stand. Nothing else about them is told to anybody.
- The facts were looked up on 28 December 2026: each star's page on Wikipedia, and for SGR 1806-20 the 28,000 light years of arXiv 0802.0815 (Wikipedia has 42,000). How bright and heavy the pulsar and the magnetar are is a round figure.

## The violet giant (the owner's own planet, 28 December 2026)
Belebex V (`p:r165-8:5`), the only giant in the Liss's region, which is why it is this one. Later the violet Liss hide behind it, with a port in orbit; nothing of that is built, and its card doesn't say so. Looks only: it is worth what any giant is.

- **Its picture:** `public/space/giants/violet.webp`, 4096 points wide, 2.1 MB, from the owner's 3D ball by `scripts/space-age/giants/from-ball.py`. The ball and its hard white shine are left out.
- **How it moves:** `src/Game/Space/world/windsGl.js`: nine bands at paces of their own, eight eyes that turn, a slow stir all over. Where two bands meet one is laid over the other, so nothing is pulled out of shape however long he looks. It stands still with Reduce motion on.
- **Where:** `VIOLET` in `world/worldTypes.js`; on the map (`zoom/sky.js`), from a ship (`fly/planet.js`), in the sky over its moon and in a room's window. `globes.js` has its colours for the small ball on a card.

Every giant round another star has, from a ship, the colours and the rings it has on the map (`fly/places.js`, `ringsOver` in `walk/heavens.js`). Before 29 December it had others.

## Whirls for every giant (29 December 2026; built, paused before its check)
One set of whirls (`whirls.webp`: how far north or south each bit of cloud has come; `threads.webp`: its fine threads) is dyed by the graphics card with each giant's own bands (`beltsOf` in `globes.js`). Its bands drift, its storms turn, half of them wear it upside down, and every band begins somewhere else (`windsOf` in `world/windsGl.js`). `world/cloudSkin.js` puts it on the card once for all giants. The small picture for the sky over a moon and for a room's window is `dyedSkin` in `world/worldMaps.js`.

Seen on the test page of the map only: six kinds, no errors. **Still to do:** from a ship with the full-size whirls, over a moon and in a window; a test of its own for `windsOf`, `beltsOf` and `dyedSkin`; the built game; the graphics check. The small dots on cards (`skinOf`) have belts a little unlike the big ball's.

## The owner's new planets (29 December 2026; planned, nothing of it built)
Each keeps to one palette of its own; what one sees from space and what one stands on have the same colours. "Give every world its own theme" makes the skies and the ground one walks on.

- **Golden Venus: our Venus.** It is the real surface as radar sees it. Burnt gold #8a5210, lava channels #e0a63c, dark spots #2a1608. Venus hides under its cloud today (`VEILS` in `world/worldLook.js`), so the cloud has to be torn into moving streaks for the gold to show; its channels could glow on the night side.
- **The ultra-real planet: Alpha Centauri IV** (`p:alpha-centauri:4`, a sea world). Bare red-brown land #9c6a4c, sand #c9a284, dark rock #3a241c, seas #0b5f86, shallows #2fb3c4. Take its clouds off the picture and draw seas and clouds with the game's own, which move: maps of its own as Nova Prime has (`FILES` in `world/worldMaps.js`). Its card says "One sea from pole to pole", which won't fit any more.
- **The Silver Moon: the moon of Belebex V**, under the violet giant. Silver #a9b7bf, blue-grey #4a5a66, basalt #18242b. Only one side of the ball has detail, and that is the face of our own Moon: use its colours, and craters of our own.
- **Seven more** (00:33), no places yet: Molten Core and Molten Heart (one lava world: crust #571a08, cracks #f07a1e), Blue Planet (#1f4f86, #5b8fc0, peach clouds #d8b8a8; nearly a gas giant by itself), Thunder Orb (#1c5fa8, #071c3a, lightning #d8f4ff) and Violet Wraith Orb (#3a1a78, #7a3fe0, #9fb0ff) as storm giants, the cosmic glass orb as a small glass world, the stylised Venus mixed into the golden one. The last two and Molten Heart don't come out flat with `from-ball.py`: they are more than a plain ball, so use their colours only.
- A giant has no ground. Our idea: one stands on its moon, with the giant filling half the sky.
- The flat pictures are in the project files, `space-age/new-planets/`.

**A fault, not looked at yet:** from a ship at Calal (`r165-3`) the two touching stars stand before a plain white disc, the ordinary sun (picture: project files, `space-age/races/star-with-white-disc.jpg`). Likely in `fly/scene.js`.

## Homes of the races (the owner's yes, 28 December 2026, 18:45)
Every people has a home with a look of its own on the map: the Liss, the Hurn, the Thrum, the Ouranth, the Ordin (three: city world, forge world, great mind) and each of the thirty young peoples.

- **Whose home a world is:** `src/runtime/space/age/homes.js`. The young live where `peoples.js` puts them, the great powers on seven worlds named there (`GREAT_HOMES`). `homeWorldOf(world, place, date)` gives `{ name, look, says }`, `homesSeen` all he knows of. Nothing is kept in a save, nothing is told to the AI, and a world is worth what it was.
- **When it is seen:** from the day he has met that people (`others.js` `hasMet`; the Hurn: any row `hurn` or `hurn-…`; the Ordin: `ordin`). Before that it is an ordinary world. The Hurn, Thrum, Ouranth and Ordin can't be met yet, so their worlds can't be seen in play until that is built. Where people of the player's live at a great power's star, its world stays an ordinary one.
- **How it looks:** `homesGl.js` and `youngGl.js` for the ball near by; `HOME_LOOKS` in `world/exotic.js` has for each the colours of its small ball and of the ground there. `typeOf({ …, home })` and `homeBars(home)` in `worldTypes.js` hand them to the map, the cards, the window of a room up there and the ground.
- **On its card:** what makes it special in place of the words for its kind, and "Whose home". What is found on a world of its kind isn't shown there.
- **No exotic world besides:** five of the young peoples' worlds had come out exotic by chance; they are left out by name (`LIVED` in `runtime/space/age/exotic.js`), and `homes.test.js` fails if a people is moved onto an exotic one.
- **On the ground it is still ordinary land** in the home's colours: no terraces, no city. Not built.
- **Checked:** 620 tests of space, the notices and the texts, none failed (two in `rules.test.js` fail on `try/editor` too). The built game in Chromium without a graphics card on 1 January 2066, with the Liss, the Ordin and three young peoples written into the save as met: map, star and cards of Calal III, Aronax IV and Aleridor III, a month skipped and undone; none of the three requests to the pretend AI named a people or a home. Not checked: a real graphics card, and coming to meet one of them in a long game.
- **A new great power:** a row in `GREAT_HOMES`, a name in `CALLED`, a look in `HOME_LOOKS`.
## Checked, 28 December 2026
- The whole suite, in parts: the 23 known failures and four about the owner's own rule texts, which fail on `try/editor` `f104b4f3c` as well (`foundPeople`, `skipNights`, two in `rules`). Nothing else.
- The built game in Chromium, without a graphics card, on 1 January 2066 with a colony put on each of the nine by hand: every card, both twins, a skip of a year (the eye world grew fastest, a load of seeds came each month), undo back to the same people and seeds, the notice, the group on the Rules & AI page. No request held a word of it.
- Mended there: the air round the farther twin was drawn too wide, and the giant with vast rings opened the card of its star.
- **For whoever joins:** the seven goods' branch (`sr32pp`) had taken 1,994 texts out of `public/lang/catalog-en.json`, which made `callToArmsInChat.test.js` fail. Here the list is that of `f104b4f3c` with the 97 new texts of the goods and the exotic worlds; take this one.
- Not checked: a real graphics card, and how long it takes to reach one of them in a real game.

## Known, and not done
- Broken world: its regions lie over the hole too.
- A boiling giant is only at 51 Pegasi: the made-up stars have no giant that hot.
- The ground of an exotic world, seen from its own colony, is that of an ordinary one.
