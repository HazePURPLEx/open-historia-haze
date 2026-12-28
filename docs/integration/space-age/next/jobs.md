# Space: jobs and bounties

**28 December 2026 · thread "Add jobs and bounties" · `claude/project-thread-3pm0nc`.** Built on the joined branch `claude/project-thread-smw9wf` (`7d87668fa`) with the seat, M and Tab of `claude/project-thread-0jqvrg` (`61a169315`).

## For the owner
Places in space have a job board now. You take a delivery, a rescue, a bounty or a smuggling run, fly there in your own ship, do it yourself and are paid. Every job comes from something that is really so in your game, and no AI takes part.

You said yes to the page with its eleven limits on 28 December, 19:48. Seven things you were not told of, found while putting it into the game:

1. A job that needs no loads (a rescue or a bounty) can be taken from any lawful board near that star. Loads can only be taken where they lie, with your ship there.
2. You need a ship of your own to take any job.
3. A delivery that comes too late, or a bounty that gets away, can be flown again until its last day. Loads you lost on the first try stay lost.
4. While you fly a job you can't land. Leaving the ship, or going to another world, ends that try, and the job is still yours.
5. Whoever you hunt runs, but doesn't shoot back yet. That comes with the battles.
6. Loose rocks and the practice machines round your ship make room while a job is flown.
7. A finished job can be taken back like any other order, and the money goes back with it.

## What changed
- The rules of it: `src/runtime/space/age/jobs.js` (offers, taking, giving back, being paid), `hold.js` (what is in the ship), `law.js` (what is banned where; a scenario's data).
- The board: `src/Game/Space/JobBoard.jsx`, on the cards of worlds, colonies and the Earth (`SpaceMap.jsx`). A station can show the same one: `<JobBoard at={place id} world player when said />`.
- The flying: `src/Game/Space/fly/jobs/` and nine small places in `fly/Flight.jsx`. `rockAt` in `fly/flight.js` is exported.
- Twenty numbers under "Jobs and bounties in space" on the Rules & AI page (`SPACE_JOBS` in `rules/numbers.js`).

## Tests
- `jobs.test.js` 13 and `fly/jobs/play.test.js` 5 pass.
- Full suite: 17,294 tests, 17,261 pass, 30 fail, 3 skipped. 23 are the known ones (22 language packs, institution translations). The other 7 are not from this work:
  - six fail on the joined branch at `7d87668fa` as well: two in `heldRetryGates`, N030 in `olderEventHistory`, `projection` (mended there since), `nativeEvents/host/privacy` (it names `runtime/live/liveChain.js` and `liveDays.js`), and "no secret rules" in `rules.test.js` (the list wants rebuilding);
  - `markdownImages`: the small ship's fixed picture in `Space/zoom/zoomView.js`, which belongs to the flying. Told to that thread.
- Two numbers were renamed while the suite ran (see below). The rules, jobs, "wants your job" and flying tests were run again after it and pass, but for "no secret rules".
- Build: `vite build` finishes without errors.
- Played in Chromium in a saved game with two other owners put into it by hand: a bounty at Mars (£7.6m), a delivery from Mars to Saturn (£2.2m, all ten loads), a rescue at Saturn (£3m), a smuggling run from Mars to Saturn (£6.5m). The money, the hold and the board were right in the save each time. The rescue was taken back: money and job were as before.
- Flown by a simple pilot, not by hand, and drawn without a graphics card: how it feels and how fast it runs on a real PC is not checked.
- AI requests: nothing here asks the AI for anything or tells it anything.

Found by playing, and mended: after a trip there are no loose rocks round the ship, and a delivery begun then froze the flight. Two of the numbers had names that `STAND_NUMBERS` uses already (`j-far`, `j-away`); they are `j-way` and `j-gone` now, and a test keeps every name single. Bands who live by your colony asked you to bring down a ship of your own people.

## Players see
The update notice `2026-12-jobs-in-space`, four pictures.

![The board of a colony on the card of Mars](jobs-board.jpg)
![Smuggling past patrols by Saturn](jobs-smuggling.jpg)
![A rescue by Saturn](jobs-rescue.jpg)
![The notice](jobs-notice.jpg)

## Open
- In a game where nobody else has places in space there are few jobs: your own colonies' breakdowns and shortages, and pirates once they rob you. "Other people in space" brings the rest.
- Smuggling needs a law, and only a scenario's data gives one (`age.laws`). Rise to Power has none, so there is no smuggling in it yet.
- Said yes to and not built: police who search you when you dock, and a price on your own head. Both need places of others to dock at.
- Prices that fall while you sell a lot belong to the stations' `priceAt`.
- Hunts end when `age.battles[].downed` names the ship (`vessel`), or by `withJobFlown`. The battles can use either.

## Joined to the checked space work (`check/jobs`, on `check/27`)

- Only the jobs' own parts were taken. Left out: the seat (M and Tab), "Fly there", the Liss and the young peoples, stations. `others.js` and `parties.js` are here without those peoples; where both meet, the fuller ones of the joined game win.
- "Fly to ..." on a taken job opens the ship and sets off at once (`Flight.jsx`, `wish`).
- Mended: a job never has less time than the way there takes from where he is (a rescue by Mars had 31 days, the flight 14 months); the ships of jobs long over are cleared away with them; the flight gives `things.js` its ship and its light.
- Played in Chromium: a delivery done and paid, a rescue too late, a rescue done and paid, a bounty hit, lost and tried again, a job taken back (its pay goes back to the pound), a month, Undo with no difference.
- Known: loads brought too late stay in the ship and there is no way yet to sell or drop them. After two of them (20 loads) there is no room for another delivery. Trade at the stations is the way out.
