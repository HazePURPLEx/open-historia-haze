# Job 2: the space skip. PAUSED on 27 December 2026

The owner chose to pause building space until there is one plan for all of it. This is saved as it stood that afternoon, on `space/next-2`. **It is not finished, not checked by Claude G and not joined anywhere.** It sits on `space/age` `6c7703069`, before job 1 was joined.

## What works

- **Stop the Earth**, on the Timeline and in Space, once he is up there himself. From then on: a month, a year or ten years of space at a press, with no request to the AI.
- **Go home**, or start the Earth from up there. Earth is caught up in one skip, with one request, and the page "While you were away" says what was missed: votes, who leads now, who was born, what happened as in real life, and his own.
- **Back to the day you left** takes back everything since, coming home as well. An ordinary Undo takes back the coming home alone.
- **What waits says so in one line:** ordinary skips, the Advisor, dates and plans, texts, calls and scenes with anybody who isn't with him, and presses on Business, Power, Science, the Net and the like. Whoever is with him hears him. Actions can still be written: they are kept for the first skip after.
- Children are born on their day, whoever carries them. Nothing goes against him on Earth while he is away.

## Measured, on the pretend AI and one big game

| Away | Coming home takes | Added to the request |
|---|---|---|
| 1 year | 8 s | 1,154 characters |
| 10 years | 15 to 18 s | 1,171 |
| 100 years | 25 to 28 s in all, of which the years 17 s | 1,964 |

- After ten years away the whole request was 85,864 characters, beside 86,818 for an ordinary one-year skip on the same game.
- **An ordinary skip is sent the same request, byte for byte,** as on `6c7703069` (a 30-day skip, run again on the last code). The saved world was compared earlier in the day, and was the same but for random ids and times.
- Undo, and the day he left: back to the byte.
- Space adds about 3 KB to the save for ten years.

## Picks made

- The story is asked to tell only the last twelve months. The game itself tells the years before.
- What he planned on Earth, and what his Advisor holds for him, moves on by as long as he was gone.
- The first ten years go by the day. Then a look every three months and on every day something is due, and by the day again for the last three years.
- Somebody in office whose age isn't known is taken to be 60 on the day he left. Past 85 they are followed by somebody new: at most 24 offices are put to the AI, as many as fit in its 2,000 characters. The rest say "Nobody is named yet".
- All turns of space in a row are one entry in the history.
- The Game Master, People and his own page stay open while the Earth is stopped.

## Left, whoever takes it up

1. **Not played since the last two changes:** how a skip of space is written to the save (only what it changed, onto the game as it stands), and "While you were away" showing first when the Events panel opens. Tests pass, but nobody has pressed them.
2. Not looked at: 1920x1080, a call or a scene with somebody who is with him, the chat window's line. A text to somebody with him got through to the AI, but the pretend AI's answer for it was no good, so no reply was seen.
3. A few old country screens (projects, unit orders on the map) don't wait. What is done there simply stands when he comes home.
4. **Join with job 1:** both made `src/runtime/space/age/dials.js`. Keep both groups. Its quicker long skips may touch the same day-by-day code as this (`program.js`, `settle.js`).
5. The stopping choice of job 4 (`stops: true`) is read and tested with a stand-in, not with a real faction.
6. No production build was made since the screens were added, and the full suite was not run. Of 4,098 near tests 9 failed, all on how the code reads; those nine were mended and pass. No pictures were made for the owner.

## Where it is

`src/runtime/space/age/`: `stopped.js` (the rules), `earthWaits.js` (what waits), `awayYears.js` (the years on Earth), `homecoming.js` (the request's block and the page), `dials.js` (the numbers). `src/Game/AI/spaceSkip.js` runs it. `src/Game/Space/SpaceTime.jsx` and `EarthWaits.jsx` are what he sees. Tests: `stopped.test.js`.
