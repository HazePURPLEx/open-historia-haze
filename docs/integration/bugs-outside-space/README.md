# Bugs outside space: start here

Written 27 December 2026 for whoever takes this over and has seen none of our chats. It covers faults in the game itself: You, People, Business, Power, Science, the phone, the Net, Actions and time skips. Space, the scene screen and people's looks were other people's work.

**Where it stands.** Groups 1 to 7 are finished: 60 faults, on `claude/project-thread-n5ytme` at `a433b97c1`. When this was written groups 1 to 5 were in the test version (`try/editor`), and 6 and 7 were on their way there. None of it is in the client. Group 8 was planned and not begun: no code was written for it, so there is no half-done branch. The next free number is B-585, and it has a meaning already: see [Known, not mended](#known-not-mended).

## Rules that decide what is a fault
All of them are in [AGENTS.md](../../../AGENTS.md). These came up every time:
- An Action happens exactly as written, figures included. That beats every limit in the code.
- No list of words, ever. A line's named parts are read, never what the player wrote around them.
- Nothing more is sent to the AI without the owner's yes. To add words, take others out.
- No penalties to balance things. A strange number is often a rule of play: ask before you "mend" it.
- No work on old saves. Undo and saves of the version you are on must be exact.

What the owner answered along the way, so nobody asks again:
- Putting more money into a company or an identity than he has moves the full sum he said, and his Fortune stops at 0. That is meant.
- A firm bought or started while he is The Emperor is paid by The Emperor and is The Emperor's.

## What was mended
| Group | In one line | Faults |
|---|---|---|
| [1](group-1-as-said.md) | Sums and days told to the Advisor are saved as they were said. | B-535 to B-540 |
| [2](group-2-not-saved-says-so.md) | What can't be saved says "Not saved:" and why, and Actions with money in them pay once. | B-559 to B-567 |
| [3](group-3-a-new-game.md) | A new game shows its start form, and what you plan yourself counts. | B-541 to B-549 |
| [4](group-4-small-things.md) | Plain words when the AI fails, and small things on You, Business and the Underworld. | B-550 to B-555 |
| [5](group-5-what-was-left.md) | What was left of B-549 to B-555. | the same numbers |
| [6](group-6-firms-children-emperor.md) | Buying a firm, a child at home, and The Emperor's own bank and firms. | B-568 to B-578 |
| [7](group-7-war-rostra-shared.md) | Sending an army, Rostra with posts in it, and Undo in a shared game. | B-579 to B-584 |

Each report says what was wrong, where it was mended, how it was tested and what was not tried.

## Playing with a pretend AI
No real AI is ever called and nothing costs money. The tools are in [tools/](tools), each with its use at its top. Run them from the top of the repository, after `npm ci`.

### Without a browser (seconds)
Good for skips, money, wars, Actions and anything that is saved.

```bash
T=docs/integration/bugs-outside-space/tools; E="--import ./docs/integration/phase-1b/env.mjs"
export OH_DATA_DIR=/tmp/game                       # the game's folder; each game its own
node $E $T/play.mjs seed $T/seed-war.mjs           # a Rise to Power game with money, guards, a unit, a café and an app
node $E $T/say.mjs "[ARMY] do: march | country: Namibia | name: all"   # what the Advisor would write down
node $E $T/play.mjs jump 7,30,60x2                 # skips of 7, 30, 60 and 60 days
node $E $T/show.mjs                                # his bank, army, wars, "What changed for you", last events
```

`action.sh` carries out one Action, with the lines the AI would write for it, on a copy of a game. Its use is at its top. For what a page would show, call the function that makes it (`warCards`, `powerView`, `recap.js`) on the saved world, as `show.mjs` does.

### In the built game (for how it looks)
```bash
npx vite build --outDir dist                                    # 3 to 6 minutes
OH_DATA_DIR=/tmp/game PORT=4112 node server/server.js           # the game made above
node $T/pretend-ai.mjs /tmp/pretend                             # listens on 4556
node $T/browser.mjs 4600 /tmp/browser                           # a browser that stays open
curl -s --noproxy '*' --data-binary 'await S.open("http://localhost:4112"); await S.skip("1 week"); await shot("week"); return S.text()' http://localhost:4600/
```

Each of the three stays running, so give each a terminal of its own or put `&` after it. The first time, press "English" and then "Continue" (`S.press`), and open again. To make the pretend AI say something, put `skip.json`, `rostra.json` or `reply.txt` in its folder: the top of `pretend-ai.mjs` says how.

### Traps
- **Build in a second worktree** (`git worktree add ../build`). Changing a source while Vite builds in the same folder breaks the build.
- **Change `world.json` only while no page has that game open,** and reload after. The page writes its own copy back.
- **A skip stops at each vote,** so 365 days can take four or five skips.
- **The pretend AI's answer must fit the form.** A post's `how` is one of ignored, quiet, liked, big, viral or backlash. Anything else is asked again and then left out, and looks like a fault of the game.
- **"Region tiles could not be read"** without a browser is normal: there is no map there. `arcgis` errors in the browser are the picture tiles, where the network has no way out to them.
- **Use `S.press`, not Playwright's own click.** That waits for the map to stand still, and it never does. Rostra's accounts are `role="radio"`, not buttons.
- **After "Exit Game" the vault door may stand closed.** `S.open` presses "Open" and then Escape for the notice.
- **`nativeEvents` is off** in the game `play.mjs` makes, so the event cards need a game of their own.
- **A game's records name the game they belong to** (`campaignId`). Whatever copies or moves a game must go through `server/campaignMove.js`, or Undo is refused.

## Proving a skip sends the AI the same
Every request is kept before and after, on the same game, and compared to the character.

```bash
git worktree add ../before a433b97c1 && ln -s "$PWD/node_modules" ../before/node_modules     # the code before your change
cp -r /tmp/game /tmp/a && cp -r /tmp/game /tmp/b
OH_DATA_DIR=/tmp/a CAP=/tmp/a.txt OH_REPO=../before node --import ../before/docs/integration/phase-1b/env.mjs $T/play.mjs jump 7,30,60
OH_DATA_DIR=/tmp/b CAP=/tmp/b.txt node $E $T/play.mjs jump 7,30,60
node $T/same.mjs /tmp/a.txt /tmp/b.txt
```

It says "The same", or shows each line that differs from where it begins to. Three things to know:
- Use a game that has the thing you changed in it, or the proof says nothing.
- This is the skip's own request. The Advisor's is built by `warsForAdvisor` and its like: compare what those return. Rostra's is seen only in the built game, where `pretend-ai.mjs` keeps every request.
- `CAP` adds to a file that is there already: start with a new one.

## Tests
- `node --test "src/runtime/**/*.test.js"` takes about 5 minutes. **23 fail and are known:** 22 language packs and the institution translations. Then `"src/Game/GameUI/**/*.test.js"`, `"src/*.test.js"` and `"server/**/*.test.js"`, a minute or two each, where nothing fails.
- `i18nCatalog.test.js` fails on every new piece of English until it is in `public/lang/catalog-en.json`, by hand and in order. Its own builder reorders the whole file.
- Make the fault happen first, then mend it, then a test that fails without the mend.

## Known, not mended
**Mended since, in the night of 28 December:** B-585, B-587, B-588, B-591, B-592, B-593, B-595 and B-598: [night-28-dec.md](night-28-dec.md). What is said of them below is how it was.

**Our reading of what each should become (Claude F, 27 December). Not built, and the owner has not been asked about 2, 3 and 4.** They are B-585 to B-588 on the bug list.

1. **B-585 · An Action that sends more than he has.** *The owner's rule:* the Action's figure wins. *Now:* with 4,000 guards, "send 10,000" sends 4,000, and one that sends a unit still being made is refused. *To see it:*
   ```bash
   $T/action.sh /tmp/game /tmp/more "I send 10,000 guards into Namibia" '["army | do: march | country: Namibia | name: Marsh Guard | count: 10000 | as: The Vanguard | action: a1"]' 2016-01-04 7
   OH_DATA_DIR=/tmp/more node $E $T/show.mjs       # "4,000 guards of Marsh Guard"
   ```
   With `name: Ironclads | count: 1000` nobody goes: they are ready later. *How it should be:* as many go as he said, and a unit still being made goes at once. Those beyond what he had are his from then on, at no cost he didn't name. On the page and through the Advisor it stays as it is. Undo stays exact.
   *Where:* `whoGoes` and `freeOnes` in `src/runtime/hisPart.js` (the smaller of the two is taken), called for an Action by `splitArmyLines` in `warsTold.js`. What an Action makes is kept in `units` there and saved by `settleUnits` (`unitsMade.js`), which today also charges him where he can pay.
   *Two more things found while reading, not tried:* the line the AI is taught for going into a country (`MARCH_RULE`, `HIS_RULE`) has no `count`, so "3,000 of my guards" may send them all; and with `name: all` a count is not looked at. Teaching it the count means taking as many letters out elsewhere.
2. **Units made while he is The Emperor** are paid from the player's own bank. They should be paid as a firm is: from The Emperor's, with the player's own money offered on the page where The Emperor is short. *To see it:* be The Emperor, then Power, Wars, "Design a unit", and look at both banks. *Where:* `withUnitsMade` in `unitsMade.js`; `businessOwner` in `character.js` is how firms do it.
3. **"The war between United States and United Kingdom"** lacks its "the". To be put right on his pages only: the AI reads the same title, and that must stay. *To see it:* have an Action begin that war and open Power, Wars. *Where:* the title is made in `splitArmyLines`; `withThe.js` has the rule.
4. **The warning when a game is exported.** "Isn't a scenario the other machine can download" is said of the Fate scenarios, which every copy of the game brings along. It should go for those. *To see it:* Games, the three dots on a Fate game, Export. *Where:* `exportGameBundle` in `server/libraryStore.js` and its twin in `src/runtime/web/libraryStore.js` (`builtIn`), read by `src/runtime/gameZip.js`.

**Left as it is, on purpose:**
- An election goes on in a capital that is occupied (the Mayor of London). It is the story's to say otherwise.
- "He" in the words of a scenario's powers, as that text goes to the AI (B-552).
- A child born by the story to a player who was under 18 then shows no card. That is the age check, and it stays.
- Meeting somebody new by a plan counts twice for Charm, for the evening and for the new face.

**Small, and never mended:**
- "Lives in Flat in Camden" on You, where a home has that name.
- A regular payment "every day" is not understood. The reply says so.
- A game exported before group 7 can be undone on the other side only where it keeps its name.

**Couldn't be made to happen:** a skip answered in the wrong shape passing as a quiet week (B-551).

The open faults of everybody are in `BUGS.md` on the branch `agents/board`.

## What nobody has played yet
- A long political life: MP, minister, Prime Minister, laws passed and repealed, an election lost, over two or three years of skips.
- The Workshop, with robots and AIs of his own that work for him.
- His movement or a cult, from its first member to a big one.
- A shared game sent to the website or brought from it. The code is tested; nobody has pressed the buttons.
- "Recover Projects" and Clone after group 7, on the screen.
- Everything here in Firefox, at phone width, and with a real AI.
