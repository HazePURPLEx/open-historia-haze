# Playing space, to check it

For somebody who has to try space by hand and has seen none of the talks about it. First read [START-HERE.md](../START-HERE.md). Written 27 December 2026 by the thread that played it: how to do it, what was played, what never was, and what is still open.

Tests say that the sums are right. They do not say that a player finds a thing, that he knows what to do next, or that the game opens at all. All of the worst faults were found by playing.

## Build it and start it

```bash
npx vite build                    # about four minutes, and one at a time. It must end in "built in"
export OH_PLAY=/tmp/oh-play       # where the pictures, the logs and the kept requests go
cd scripts/space-age/play
node pretend-ai.mjs &             # an AI that costs nothing: port 4555
node browser.mjs &                # a browser that stays open and does what it is sent: port 4600, 1600 by 900
./open.sh <game id>               # starts the game's server on port 3000, and opens that game on its Space
```

Nothing here may use a real AI. The pretend one answers every request with an empty answer, so a skip runs but nothing is told. Every request is kept in `$OH_PLAY/req/`: that is how to see what the AI is told, and that a change sends it no more than before.

`browser.mjs` needs Playwright, which isn't part of this project. Where Node doesn't find it, `PLAYWRIGHT` names a file beside it.

Send the browser a piece of JavaScript, and what it returns is printed. The helpers are listed at the top of `helpers.js`:

```bash
echo 'await S.open({level:1,star:"sun",place:"mars"}); await shot("mars"); return await S.card(900)' | ./play.sh
echo 'return await S.skip("1 month")' | ./play.sh
```

**Look at the picture, each time.** The words of a page can be read and its buttons pressed while something lies over it. A new browser shows a language page, a page of colours, the vault door (opened by pressing its wheel) and the AI's set-up, one after the other and all over the game; `open.sh` presses through them.

Without a graphics card it draws two to ten pictures a second. A flight to another star takes half a minute then and two seconds on a real machine, and until it ends the card is still that of the place he came from. That isn't a fault. Say nothing about speed from such a machine, except one thing against another on it.

The map's pictures of the Earth (`server.arcgisonline.com`) may be blocked where you work. "Failed to fetch" in the log is only that.

## A new game, and one with a large empire

- **A new game:** Scenarios, Fate: Rise to Power, and play as a person. It is the one that matters: what cannot be found from day one doesn't exist for the player.
- **A large empire:** nobody has the time to play for fifty years. A script plays, and what it made is put into a game that opens:

```bash
mkdir -p /tmp/long
node scripts/space-age/long-game.mjs --who=steady --years=50 --keep=/tmp/long     # about a minute. Also: all, governors
node scripts/space-age/play/make-game.mjs <base game> my-2041 /tmp/long/steady-25.json 2041-01-01
scripts/space-age/play/open.sh my-2041
```

The base is any game of Rise to Power begun in the game itself **under the name the scripts play by** (`ME` in `play-money.mjs`). With another name Space shows only "Here" and "Countries", as for a player who leads a country. The files are `-10`, `-25` and `-50`: 1 January 2026, 2041 and 2066. The scripts never pay income tax; `make-game.mjs` leaves the untaxed money out, or the first skip would take trillions at once.

- **A day just before something:** copy the loop of `long-game.mjs`, go a month at a time, and write the world down before the month in which `settleSpace` tells of it (`done.ofAge`, by its `what`: `raid`, `pirates`, `storm`). Or set it in the game's `world.json` with the server stopped: a faction's `mood` under 30 makes a strike the next month.

## Firefox, no longer used

**Don't test in Firefox any more (the owner, 28 December 2026).** The game is a Windows application, built on Chromium: test in Chromium, and in the Windows test client where you can. What follows is kept as history.

No package manager has it here, but conda-forge does, and that host is usually allowed:

1. Take the newest `firefox-*.conda` and `geckodriver-*.conda` from `https://conda.anaconda.org/conda-forge/linux-64/`. The names are in `repodata.json.zst` there.
2. A `.conda` file is a zip. Inside is `pkg-*.tar.zst`: unpack it with Python's `zstandard` and `tarfile`.
3. Give it a screen, for without a window it doesn't draw the maps, then drive it:

```bash
Xvfb :77 -screen 0 1600x950x24 +extension GLX &
DISPLAY=:77 LIBGL_ALWAYS_SOFTWARE=1 NO_PROXY=127.0.0.1,localhost <unpacked>/bin/geckodriver --port 4700 &
export FIREFOX=<unpacked>/bin/FirefoxApp/firefox
python3 -I scripts/space-age/play/firefox.py new
python3 -I scripts/space-age/play/firefox.py go http://localhost:3000/
python3 -I scripts/space-age/play/firefox.py wheel 120 45 560 430      # from the Earth out to the galaxy
python3 -I scripts/space-age/play/firefox.py shot /tmp/a.png
```

With `FIND_MAP` (`scripts/space-age/find-map.js`) run in the page, `window.ohSpace.at()` says where the view is. Read it at every picture to see that nothing locks or turns by itself. Its `lon` and `tilt` are in radians.

## Before you say that a join is good

1. **Build it and open the game.** Twice a join passed every test and the game stopped as it opened (two things of one name in `PoliticalMap.jsx`, which no test reads).
2. Open Political, Atlas, The Net and Space.
3. Skip a week, and a year. Read the page of what changed: is each line true, and is anything missing that he would ask about?
4. Undo, and look whether the date and the money are back.

## Played, and right

| What | How far |
| --- | --- |
| A new game's first year | Research, launch site, satellites, paying passengers, a base on the Moon, a colony with a governor |
| Venus, the Moon, Mars, Nova Prime | Regions, ground, making green |
| Other stars | A route between two of them, a famine and its mending, governors, a storm: its sign over the port, and ships that wait |
| Pirates | From the first warning to the end: a load taken, their star marked on the galaxy, a Cruiser built and sent, their stores taken |
| Factions | They ask, trade and remember. A strike, with its sign over the city until its last day |
| A governor swaps a building | A factory for a farm where food ran short: "Farm, ready 31 August" stands over it. The page of what changed doesn't tell of it |
| Stopping the Earth | Some months, then ten years, then home after seventeen: money, plans, births, votes and leaders. "Back to the day you left" was exact |
| Research past the end, medicine sold abroad, several countries in one region | Once each |
| The great works | In games of 2066 and 2091: found on the galaxy's card and under "What you need next", begun round a star and at the middle of the galaxy, one begun in a region by its governor, one finished in a skip (told with its picture, whose press goes to its star; the month's money adds up to the pound), Undo and reopening exact. What the Library's readers and the Mother Yard's ships do each New Year was not looked at in the game, only in tests |
| Firefox 162 | The great works at the Sun and at a far star. The wheel from the Earth to the whole galaxy and down onto a planet at its centre; the ground of Mars with 61 plots. No lock, no spin, no errors |

**Pace,** by script on 27 December, sixty years for each kind of player. The aim was a world of a billion people about 2065. **The scripts pay no income tax, which is 30% of what space brings in,** so a real game has less money than these and may be slower:

| Player | First colony | First star | A green world | A billion on one world | Short of energy somewhere |
| --- | --- | --- | --- | --- | --- |
| Careful | 2018 | September 2022 | 2031 | July 2065 | In 21 of the years, never for a tenth of his people |
| Rich | 2017 | March 2023 | 2031 | July 2063 | Nearly every year from 2042, never for a tenth of his people after 2023 |
| Governors | 2017 | September 2024 | 2035 | July 2063 | In 16 of the years, for a tenth of his people in four |

## Never played by anybody

- With a **real AI**: what it makes of factions, of the note on coming home, and of the facts line.
- On a machine with a **graphics card**: how smooth it is, and what the skies and the ground look like at full speed.
- **Fifty years by hand** in one game. Everything after about 2040 was looked at in games a script had made.
- A governor of a star who breaks away.
- The Vault with the ring, on the newest version.
- Two things at once that both want to end a skip, such as a famine and a choice that can't wait.

### Mended while playing the great works

- "What you need next" never showed one: four older hints stood before it. It comes first among the next steps now.
- The middle of the galaxy could not be pressed once another work stood over it. The Crown's row on the galaxy's card goes there.
- On a card, what can be built stood under the pictures of everything finished.
- A governor could begin one for trillions without a word, and the page still said the player could build it. It is told now, with what it costs.
- Each month of building was a line of its own in his ledger, which holds 300: three works over ten years would have pushed the rest of his money off it. It is one line a skip, and one row on the page.
- The names of two works round the same star ran into each other.

### The night of 28 December: a long game in Firefox

Played on `187da8e04`: a new game from January 2016 to October 2020, to the Moon to live there, the Earth stopped, space alone to 2034, and home. Then an empire of 2091 with 169 colonies: a year, eleven years from a world 4,180 light years off, home. A city that leaves, and winning it back.

- **Undo** of a year on Earth, a month, a year and ten years of space alone, and both ways home: `world.json` the same to the last byte, eleven times.
- **From the Earth's map to the galaxy and back**, about sixty times: no lock, no turn by itself, never blank, and the page holds as much after 48 trips as after 12 (`trips` in `scripts/space-age/firefox/how.js`).
- **Trap:** the first skip of a game made with `make-game.mjs` takes half a minute more. Its Earth was last brought up to date decades ago, and all of that is gone through once. It says nothing about speed.

Mended, each with its test:

- The ground he was on is kept while he is elsewhere. When something changed meanwhile it was drawn as the world he was over: the Moon with seas and grass, and without his base (`zoom/standing.js`).
- Three presses led to a form that stayed shut: "Build one on the Earth", "Choose where they leave from", "Open a launch business".
- "Your last order" named the sum and not the order.
- "What you need next" told him to send 60 people where the card offers 10 or 100, and left the metal out of a Freighter's price.
- "Streets can't load right now" lay over Space.
- The year's page counted days from before the skip (371 in a year), and put eight payments under the words of one. It says "×8" now.
- A region of the galaxy "is a homeworld": it has one. "Food for only less than a month". A warship at the pirates' star "Waiting for you". "Your 4017 days".

Questions for the owner, nothing built:

- Countries pay for places on his rockets before he has a launch site.
- A governor on Automatic builds homes faster than farms, so ten years of space alone stopped in 2024 for lack of food. It mended that by itself within a year.

## Still open, worst first

1. **Coming home, who leads.** Mended: the AI is asked who came after, since the owner's yes of 27 December ([everything-at-once.md](everything-at-once.md)). Not yet seen with a real AI.
2. **His queued Actions when he comes home.** Mended the same way.
3. **He can send people to the Moon but can't go himself** until he has a ship of his own. His own rockets could take him.
4. **Spare food and fuel have no use** late in the game: only metal and medicine can be sold. A question of the economy.
5. **After many years away** "What changed for you" lists the votes of provinces from different elections without their dates.
6. **Sums that read oddly late on:** 2,077 worlds in the galaxy bring £2.56m a month while Mars alone brings £2.56bn; a town of 2,000 people makes £265m; factions ask for £4m to £9m from somebody who earns billions.
7. **A base of six becomes a city of 100,000** the moment it is made a colony, once City Seeds is found. The card doesn't say so beforehand.

Everything else from the three lists of faults is mended; [small-faults.md](small-faults.md) says how.
