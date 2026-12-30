# The space age: he goes there himself

**2026-12-27 · helper One · `claude/project-thread-dikidj` · board job 148 (job 9 of `jobs.md`).** Built on `space/age` `ff1acf79e`.

## For the owner
You can go up there yourself. Open Space, press a world, then **Go there yourself**: choose where, who comes with you, and how long you stay. You can also go aboard your flagship and live on it, and you are wherever it is. Your work, plans, dates and calls go on where you are, and everybody who texts you or meets you knows the place. When somebody on Earth is waiting for you, the game says you're away and offers to bring you home.

![Going, where you are, and a plan on Earth](he-goes.webp)
![The notice's page](notice-you.webp)

## What changed
- **`src/runtime/space/age/him.js`** (new): going, turning round, coming home, who is with him, how long. All of it is `age.him`, one place in the record.
- **`src/runtime/space/age/whereHe.js`** (new, reads only): `heIsOn(world, date)` gives the world he stands on that day. The Vault uses it. `age.been` keeps the first day he was at each world, and `age.stood` the first day he stood on it: he went there himself, or got out of his own ship. One he has only flown to is "reached" in his legend.
- **His days** are written into his schedule as he sets off (`schedule.there`, `src/runtime/schedule.js`, `src/runtime/upThere.js`). So the calendar, the map, the diary, the skip and the texts read them as they read any other day. They are not days away: work, training and plans go on.
- **What waits:** a public appearance on Earth, and a night with somebody who didn't come. Where he lives there for good, nights are there too, with everybody.
- **The place in lines the AI has already:** texts, group texts, calls, dating, somebody new, and a scene with no place of its own (`src/Game/AI/gameplay.js`). No scene file was touched.
- **`HeIsAway.jsx`**: on the question before a skip past a meeting, on a plan in the week, and before a fight for streets. It says where he is and the day he would be back, with a button to come home. It stops nothing.
- **Nobody on Earth can arrest him** while he is up there: they put out a warrant instead, as they do when he is abroad.
- The first time he stands on a world counts for his name as much as a crew landing there.
- Undo puts everybody back where they were, his days with it.

## Who can come
Anybody on his cards who is grown up, alive and not held by somebody. A child of his can come once grown. The check on ages is the one the game has.

## Tests
- `him.test.js`: 12 tests: a date on Mars and home again, a call and a week over the Earth, who can come, the flagship on its way, one skip against many, turning round, staying longer, Undo, the map, the diary.
- The tests near it: 366 pass, 0 fail (the space age's own, wars, hold, standoffs, records, schedule). Notice, gradients and strings: 23 pass. The full suite was not run.
- **What the AI is sent**, measured on a real skip with the mock AI, with him on the way to Mars and without:

| | At home | Up there |
|---|---|---|
| A game with a schedule | 87,105 characters | 87,065 |
| A game with none | 86,448 characters | 86,447 |

Only the place changes. With a schedule it is the line "Where he is". With none it is the line "He lives in…", which says where he is in its place. In a text it is "who is at Ares, on Mars" where it said "who lives in…". A scene with no place given gets the line "Where: …" that one with a place has, about 30 characters.

## Players see
A page of the notice `2026-12-space-age`: "Go yourself".

## Open
- **Only by a ship of his own.** With no fleet yet, the page says he needs a ship. Going on a hired rocket would let him go earlier in a game; I left it out as asked.
- The game has no court day to be at. Its places that want him in person are plans with somebody and his fights, and those say it.
- Aboard a flagship that goes back and forth by itself, the diary of one long skip has where it was going when the skip began. After the skip he is where it is.
- A country can't stop him leaving it by his own ship, and he isn't let out of a cell by one: not built, and not in the job's list.
- Not tried on a real AI.
