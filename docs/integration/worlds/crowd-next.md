# NEXT: people of the made cities

For whoever takes this over. How it works: [crowd.md](crowd.md). Branch `claude/project-thread-ih0guh`. A trial: no pull request, nothing in the game opens it. State of 31 December 2026, 00:20 UTC. Nothing is half done here.

## Done

People who walk, sit, talk, dance, sell, queue and ride trams by the hour of the day; ten walks; 24 sets of clothes; whole models within 5 m; weapons, wounds and guards (`alarm.js`); people are solid, step aside, look at him, smile and greet; what they carry lies in their hands.

## Open

1. **Joining.** `crowd.clear(to, r, y)` has to be called in `made/doings/cityWalk.js`, before the walls, which have the last word. The branch of the playable page, `claude/project-thread-qezx2r`, does that and has to take `public/space-age/made/crowd-liss.bin` along. After it: walk through the city with the new solid walls and look whether a doorway or a narrow place holds him.
2. **Spots that can't be reached.** After every change to the city read `place.wrong`; it should be empty. Known: the bar of the club, some seats, talks and tram stops near (35, -204), (34, -235), (29, -255), (26, -92 to -128).
3. **Not tested:** the owner's graphics card with this version (never under 90 pictures a second at maximum; to turn down: `whole`, `kept`, `fine`, `many`), a phone, Windows' shader compiler, the built game.
4. **Small faults seen:** somebody who sits and talks can have a fingertip come through the thigh; dancers' arms can pass through each other; the city's own things in the middle of a square are only avoided where `clear` knows of them.
5. **The people of the other nations.** None is made yet. See below.

What stays as it is: faces, hair and bodies; only the owner puts an outfit on somebody; new spoken lines are shown to the owner first.

## The people of another nation

1. **Describe them:** copy `made/crowd/peoples/liss.js` to `peoples/<people>.js`. Each entry is explained there. To change: `name`, `pack`, `who` (how often each look is seen), `once`, `day` (what they do until which hour), `walks`, `carries`, `doing`, `says` (leave it empty until the owner has seen the lines), `guard` and `arm`. What a place offers (`seat`, `view`, `stall` ...) comes from the city's `places`; words that no place has are passed over. Read the people's page in the design documents first, and put none of its secrets here.
2. **Their bodies.** Only the Liss have bodies of the scene maker's own (`races/looks.js`: `liss`). All the others are finished models in `public/space-age/races/`: they are baked with `found`, bring a walk, a stand and a talk, and get the other movements from `scripts/space-age/crowd/foundMoves.js` (no sitting, dancing or drinking: `needs` keeps them from such places). For them `body` gives null, and there is no whole model near by.
   - With few models a street shows the same figure in rows, which the owner has refused before. Use every ordinary model of that people, `once` for the special ones, and ask for more models rather than fill up with copies.
   - Never copy somebody who exists once in the story.
3. **Bake and pack:**

   ```bash
   npm install --prefix /tmp/mesh meshoptimizer@1.3.0
   export MESHOPT=/tmp/mesh/node_modules NODE_PATH=$(npm root -g)
   node scripts/space-age/crowd/bake.mjs /tmp/bake liss 24            # the scene maker's bodies
   node scripts/space-age/crowd/bake.mjs /tmp/bake liss moves         # their movements; again after each change to moves.js
   node scripts/space-age/crowd/bake.mjs /tmp/bake liss found <names> # finished models, by file name
   node scripts/space-age/crowd/pack.mjs /tmp/bake public/space-age/made/crowd-<people>.bin <kind> <names>
   ```

   `pack.mjs` still expects bodies of the scene maker's: it reads `<kind>-moves-her.json` and `-him.json` and every `<kind>-<n>.json`. For a people of finished models only, that part has to be made optional first. That isn't done.
4. **Clothes** of the scene maker's bodies: `peoples/lissClothes.js`; `bake.js` uses it for `liss` only.
5. **Look at them** in their city with `film.mjs` (its page, `page.js`, names the Liss and their city at the top: change both). Look from 1 m, from 5 m where the whole model takes over, and at 40 m; by day and by night; walking, standing, carrying. Then `node --test src/Game/Space/made/crowd/crowd.test.js`.
