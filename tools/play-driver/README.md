# The play driver

Plays the built game in a browser that stays open, with a pretend AI, and compares every page and the save before and after a time skip, an Undo or a reopening. No real AI is ever called. How it is used for testing: [docs/integration/final-testing/README.md](../../docs/integration/final-testing/README.md).

## Start it
```bash
npm run build                                        # about 3 minutes
tools/play-driver/start.sh . /tmp/pl/data            # an empty folder starts with no games
```
That copies the scripts to `/tmp/pl` (their paths are written for it) and starts the pretend AI on 4555, the game on 5210 and the browser's own listener on 4600. It needs Playwright and Chromium; `drive.mjs` says where it looks for them. Stay on port 5210: the browser keeps its AI connection by address. After changing a save by hand, or anything in `server/`, run it again.

## Use it
Write a few lines of JavaScript to `/tmp/pl/n`. `page`, `sleep`, `shot`, `fs` and `S` are there; what you return is printed, with any error the page logged.
```bash
/tmp/pl/n <<'JS'
const o = [];
o.push(await S.fresh());                       // open the game played last (Resume)
o.push(await S.pages("before", S.ALL, 200));   // read every page of every window
o.push(await S.skip(" 1 month$", 30000));      // press that skip and wait for the new date
o.push(await S.back());                        // "Undo last turn"
o.push(await S.pages("after", S.ALL, 200));
await shot("now");                             // /tmp/pl/shots/now.png
return o.join("\n");
JS
python3 /tmp/pl/pdiff.py before after          # which pages differ, and in what
python3 /tmp/pl/dif.py old-world.json new-world.json   # which records of two saves differ
```

| | |
|---|---|
| `S.dock("Power")` | opens a window from the bar at the bottom (pressing the bar's button of an open window shuts it) |
| `S.ek(name, ms)` | presses a button by its name; it falls back to a name that begins the same, so read what it says it pressed |
| `S.c(regex)`, `S.d(n)` | presses in, and reads, the window on top |
| `S.btn()`, `S.txt(n)`, `S.fields()` | what is on the screen |
| `S.ask(said, reply)` | says something to the Advisor, and sets what the pretend AI answers |
| `S.act(said)` | adds an Action |
| `S.phone(name)` | reads every app of the phone, as `S.pages` does the windows |
| `S.card(n)`, `S.near()`, `S.cc(regex)` | on the Space screen: reads the card, lists its buttons, and presses one of them only (`S.ek("Go")` would hit the date bar's) |
| `S.date()` | the date the game shows |
| `S.undo()` | the newest Undo in the history of changes (not the turn's: that is `S.back()`) |

**The pretend AI** answers a chat with `/tmp/pl/reply.txt` and a skip with `/tmp/pl/jump.json`, each once; otherwise with something harmless. Write `viral`, `liked` or another outcome to `/tmp/pl/went.txt`, and it answers for Rostra that every post of the player's went that way. What it was sent last is in `lastchat.json` and `lastjump.json`: compare those to prove that the AI is sent nothing new. `mkjump.py date stop title description lines <the game's folder>` writes the answer to a skip in which the Action planned last comes true.

**`check.sh <checkout> <folder for logs>`** builds and runs the whole suite in batches on four cores, and lists only the failures that aren't among the 23 known.

**`space/`** plays made-up space programmes without a browser: the same play skipped whole and cut up must come out the same, and Undo must give back what was there. They print only what differs, what was slow, and at the end what was used. 60 plays each take about 4 minutes when all four run at once.
```bash
node tools/play-driver/space/skip-fuzz.mjs 9000 60    # first seed, how many; also undo-fuzz, stopped-earth-fuzz, stopped-in-the-middle-fuzz
node tools/play-driver/space/port-day.mjs             # one prepared game; also trade-days, yard-joins-trade, quiet-countries
```

**`age-gate-tries.mjs`** tries to get a child past the age check by lines, by hand and by other records. Read it after any change to ages, cards or scenes.

**`child-ratings.mjs`** takes a game's `world.json` and tries to rate a child, or to give them a band or the black card, by a line, a gift and by hand. Run it after any change to ages or to the household's records.
