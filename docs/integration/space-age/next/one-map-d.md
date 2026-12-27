# The one map, part D: what is there and what is left

## Done
1. **The four lines** (`src/runtime/space/age/lines.js`, figures in `dials.js` `LINE_DIALS`). `LINE_STAGES` and `LINES` are lists, so one more of either is a row. `richOf(key)` is how good a place, a star or the Sun is at each line, `richSaid(n)` its word. `barsAt(world, key, date)` gives null until a line has a `sum(world, key, date)`: the economy adds that, and the bars show. Nothing is kept in a save.
2. **The flat Moon and Mars are gone**, with their buttons, `mapBody.js`, `MoonLayer.jsx`, `moonFeatures.js` and "See the ground there". The Moon or Mars pressed in the Earth's sky opens Space there. Search, an event's place, the Net and putting a property on the map shut Space first. An event's own camera shuts nothing. `src/Game/Space/oneSpace.test.js` fails if an old way comes back.
3. **A lighter picture** (`src/Game/Space/lighter.js`), in the settings under Reduce motion: by itself, always or never.

## How the zoom uses the lighter picture
- `lookNow()` gives `{ sharp, stars, turns }`: the most dots of the picture to one of the page's, the share of the stars drawn, and whether a world turns by itself. Reduce motion still stops the turning whatever `turns` says.
- `const pace = createPace()` once for each time Space opens, and `pace(gap, busy)` for every picture, `gap` the real ms since the last one and `busy` true while a world is made or the ground is fetched.
- `const stop = onLook((look) => ...)` is told of every change, from the settings or from the pace.
- Slow is a middle gap over 40 ms (25 pictures a second) in two stretches of 2.5 s running, after one that isn't counted. Then it is one step lighter, twice at most, and stays so until the game is opened again.

## Picks
- The Space button shows in games played as a country too. The Moon and Mars buttons were the only way to see bases there.
- The Game Master picks a base's place on the Moon or Mars from the named sites (`spaceSites.js`). The click on the map says where it went up from.
- A phone or a computer with little memory begins with the lighter picture.

## Since then
4. **The notice** has eight pages instead of twelve: the one map with its five levels, worlds, space research, New on Earth, fleets, life up there, the stars and the galaxy, the Vault. The pages' own pictures are `public/space-age/map-*.webp`, taken in the game.
5. **Lines that led to pages that are gone.** The Star Map opened one, and now shows what every near star is good for before a ship has been there (`hintedAt` in `starMap.js`); without it a star shows that once a ship of his has come.
6. **A game run as a country** (`playerIsPerson` says which) has the tabs Here and Countries and a card to look at (`Looking.jsx`): who is out there, whose each land is, and nothing to launch, buy, research or give. In every game a country's base has its name on the globe, before the names of empty lands, and stands on its ground.
7. **The fifty finds** are on the one map (`job-3.md`). Each stage of the four lines is opened by the find in the design's table (`lines.js` `opens`), and that find's card in the space tree has "Better goods": which, in place of what, how much more, what a colony can grow into, and how far he must have come (`goodsOpenedBy`).

## What changed in the fifty by the economy
- "Colonies cost less to keep" is now "Your colonies need so much less of everything": it lowers what each needs of the four lines (`economy.js` `flowOf`), so it counts for a colony that feeds itself too.
- "More people move to your colonies" lets each ask for more, and the Earth send more.
- Days and prices in space are the slower tree's. On Earth they are still job 3's own first guess (`dials.js` `RESEARCH`): with a good mind and a good laboratory No More Ageing is about two and a half years off from nothing.

## Left
- On a phone's width the research page's card runs off the screen. The cards of the map weren't made for it.
- A base with a place of its own outside the Moon's fourteen landing places is in no land, so it can't be gone down to. The Game Master only offers named places.
- Played in Chromium only.
