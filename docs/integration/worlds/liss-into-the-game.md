# The Liss go into the game: what is ready, what is missing

**31 December 2026 · the thread that joins the new worlds into the game · branch `claude/project-thread-sd66se`.** Built on `try/editor` `17f723cf2`. No pull request yet: the owner plays the trial app first.

## For the owner
You can fly down to the city of the Liss without a loading screen, walk it, shop, buy a home, take trains and boats, go to eleven islands at once by the map, land in Ismere, and end up in their prison. The Moon has its new ground, and there is a rover for empty worlds. All of it works in the game itself, with old saves. It was never seen on a real graphics card or on Windows: only the trial app can show that.

## The switch
`VITE_MADE_WORLDS` when the game is built:

| | nothing (players today) | `liss` | `1` (the trial app) |
|---|---|---|---|
| City, islands, prison, way down, Ismere, Calal IV as ice | no | yes | yes |
| New ground of the Moon, TRAPPIST-1 b and d, Groombridge 34 II; the rover | no | no | yes |
| Ring, portal, mirrors, yard, the towns' lights on the ice, as seen in flight and on the map | yes | yes | yes |

With `liss` every other people's home and every ordinary planet stays exactly as it is today: their cities open with their bar, their ground is the old one.

## Tried in the built game (Chromium, no graphics card, pretend AI)
- An old save opens; flown to the Moon, landed, got out, half a minute standing with a low sun (the light moves evenly, no jump), rover set down.
- From space down to the city by night, landed beside the ship. A rifle bought (2 credits). Two homes bought (one at the old price, one at 350,000). Fast travel in the city and to Emberheart. Back to the map. Saved, loaded again: money, rifle and both homes are there, and his own door opens.
- Prison: opens for whoever is held, waiting a month and a year, with the Earth stopped too.
- Boats, Ismere, trains, club, food, law in the city: in earlier rounds of the same day (`moon-in-the-game.md`, `city-life.md`).

## Tests
- `src/Game`: 7,613 tests, none failed (one is skipped). The rest of `src` without the models: 9,440, only the 26 failures known on `try/editor` (22 language packs, institution translations, three that look for replaced sentences). `src/SceneMaker`: 1,457, none failed; its six slowest face files were stopped before their end, none had failed, and nothing they read is changed here. `server`: none failed.
- What the AI is sent, a new game and two skips of 7 days (`scripts/demo/nativeEvents.sh`): the same as on `try/editor`, to the letter.

## Missing before it can go into `try/editor`
1. The owner's word after the trial app, above all: does the page stop on a real graphics card, and for how long do the clouds last.
2. The switch: the build has to be set to `liss` or `1`, or it does nothing for players.
3. The update notice is written (`2027-01-the-liss`, with a look of its own). It speaks of the Liss only: with `1` the Moon and the rover need lines too.
4. The download grows by about 160 MB (1,352 to 1,514 MB, unpacked).
5. A picture of each changed screen in the pull request, and a line on the agents' master page.

## Tells the AI
- While he sits in a prison, and in no other skip: "He is held in the prison of the Liss for killing 2 people, with 11 months still to serve. If one of his Actions gets him out, it happens exactly as he wrote it: give the day he is out as prisonEscape (YYYY-MM-DD). Otherwise leave prisonEscape out." (The owner chose this and saw the words.)
- A price on his head for a crime in the city is told as every price on his head is today. The crimes themselves are not told.
- Nothing else: in a game where he isn't held, two skips send exactly what they send today.

## Blocks or limits
- Whoever is held can't leave the prison by the map: he waits, escapes, or writes an Action. No fast travel while guards are after him.
- A price for an escape can't be paid off; it ends when they have him again.
- With `liss` or `1` nobody lands on the old sea of Calal IV any more, but whoever has people of his own there.

## Not tried
A real graphics card, Windows, a phone, sound by ear, escaping from the prison and serving all of it in the built game, ships of one's own design on the way down.

