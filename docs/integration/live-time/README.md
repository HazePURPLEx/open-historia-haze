# Live time: one clock for the Earth and space

**28 December 2026 · Claude · branch `claude/project-thread-rl5q50`.** Built on the joined game `7d87668fa` (`claude/project-thread-smw9wf`).

## For the owner
Time runs by itself, on the Earth and in space, with Pause, Play and Fast beside the skips. While you fly, an hour of the day takes a minute. Flying to another world lets the days of the way go by on the Earth as well: it no longer stops as you leave. It asks the AI nothing. It works in any scenario, in any year, as a person or a country.

### Limits and picks nobody asked for
- Time stops by itself on the day of a vote of yours, when something needs your answer and when you are caught on the Net; also in the middle of a flight, which then goes on with Fly on. On foot or flying about it doesn't stop for a vote.
- It waits while the AI answers and while the window is hidden.
- The day is fixed at: 24 minutes flying or walking, 1 second in Play, a month a second in Fast.
- A game opens at 11 in the morning; the hour is not saved.
- Undo goes to where you pressed Play, then to points a month apart in Play, half a year in Fast. A flight is one Undo, its order with it.
- Written Actions wait for a skip. Letters from the household's keeper and what reporters find are written by the skip only.
- Three things stop it, with a line that says so, because only a skip can settle them yet: a war fought by hand (scenarios whose wars don't play out by themselves), a country that keeps a treasury, and an event of the scenario's that changes the map.
- Not in shared games, and not on phones.
- In a game about a country nothing new happens by itself: the numbers move, but there are no events without a skip or a calendar in the scenario.

## What changed
- `src/Game/Live/clock.js`: what every screen uses. `timeNow()` (date, hour, minute, runs), `useTime()`, `useDay(saved)`, `slowTime()` (gives back what ends it), `passTime(date)` (or an order that says how long it takes), `holdTime()` and `goOn()` (counted), `pauseTime()`, `letTimeGo()`.
- `src/Game/Live/LiveTime.jsx` `TimeHere`: day, hour and pause for a screen with no date bar.
- `src/runtime/live/`: the days themselves, in a worker. A step added to a skip that needs no AI is added in `liveDays.js` too.
- `src/Game/AI/liveTime.js`: runs, saves and pauses them.
- `src/Game/Space/fly/Flight.jsx`: slow time while he flies, held while the map or the menus are open (`seat/useSeat.js`), `passTime` for the way there and home. An Earth he stopped himself still catches up in one skip.
- `pilot.js withOwnTrip` no longer stops the Earth; `flyToWorld` is gone.
- The space map moves by the clock; its cards and orders stay on the save's day.

## How it meets the others
- **Walking:** `slowTime()` as the walk opens, what it gives back as it closes; the hour from `timeNow()`; `<TimeHere />` on the screen.
- **A menu, a map or a talk over a flight or a walk:** `holdTime()` as it opens, `goOn()` as it closes, once each.
- **A scenario's events** go by its own rules in live time too: conditions, chance and which way one goes (`scriptedEventResolution.js`). They are read from the scenario's calendar (`scriptedEvents`). Those after 2016 are still made in code (`laterYears.js`) for games that keep to one life: to move into the scenario's own data.

## Tests
- `tools/live-time/same-as-a-skip.mjs`: live days against quiet skips, every value of the save. The same but for the turn's own bookkeeping: a new Rise to Power game (to 20 February 2017), a long one (August to September 2022), one with a colony and fleets (December 2022), and the Modern Day scenario as a country in 2016, as a person in 2016 and as a person in 1900 (January to July).
- AI requests: none are added.

## Players see
Notice `2026-12-live-time`.
