# Space: jobs and bounties

**28 December 2026 · thread "Add jobs and bounties" · `claude/project-thread-3pm0nc`.** Built on the joined branch `claude/project-thread-smw9wf` (`7d87668fa`) with the seat, M and Tab of `claude/project-thread-0jqvrg` (`61a169315`).

## For the owner
Places in space have a job board now. You take a delivery, a rescue, a bounty or a smuggling run, fly there in your own ship, do it yourself and are paid. Every job comes from something that is really so in your game, and no AI takes part.

You said yes to the page with its eleven limits on 28 December, 19:48. Seven things you were not told of, found while putting it into the game:

1. A job that needs no loads (a rescue or a bounty) can be taken from any lawful board near that star. Loads can only be taken where they lie, with your ship there.
2. You need a ship of your own to take any job.
3. A delivery that comes too late, or a bounty that gets away, can be flown again until its last day. Loads you lost on the first try stay lost.
4. While you fly a job you can't land. Leaving the ship, or going to another world, ends that try, and the job is still yours.
5. Whoever you hunt turns on you once you find it, and shoots back (battles.md).
6. Loose rocks and the practice machines round your ship make room while a job is flown.
7. A finished job can be taken back like any other order, and the money goes back with it.

### Police, and a price on your head
In limit 6 of the design you said yes to on 28 December, 19:42. The numbers are ours, and on the Rules & AI page:

1. Where something is banned, police look through 1 ship in 3 that docks. They take what is banned there and what you stole from that owner. A job those loads were for is lost.
2. Being caught, by them or by a patrol in flight, puts a price of 5% of a ship on your head (£2.5m).
3. Bringing down a ship for pirates puts 15% of a ship on it (£7.5m). Two crimes against the same owner add up.
4. While there is a price, that owner's stations don't let you in. Free stations, pirates and everybody else do.
5. It goes when you pay it, from anywhere, or after 5 years.

The owner said yes to these numbers on 28 December, 21:13, and to a button that throws loads out of the ship: on the card, under "Loads in your ship". It pays nothing, and what is carried for a job goes by giving the job back.

Never your ship, never prison, and no money is taken by itself. Before you dock, and on the station's card, you read what they would take and how many ships they look through. Smuggling past everybody has no price. Police never look through your ship at your own places. A price that comes while you are docked lets you stay until you leave.

Asked for by nobody, looks only: on the day police took something from your ship at a station, two of them are in its harbour, one going through a crate beside your ship, the other standing by. They say nothing, do nothing to you and change nothing. A station that is only a card has no harbour, so none there.

## What changed
- The two officers: `src/Game/Space/stations/officers.js`, called by `aboard.js` for the harbour when `searchedOn` (`police.js`) says so; bodies in `public/space-age/police/`, with `CREDITS.txt`. To take them out: that file, that folder, and the `police` option of `aboard.js` and `StationWalk.jsx`. If the files don't load, the harbour opens without them.
- Police and prices: `src/runtime/space/age/police.js` (docking, `withDocked`, which `fly/Flight.jsx` uses in place of `withLanding`; whoever arrives by a trip is looked through on the day they are there), `wanted.js` (the price: a job row about "you"), `law.js` `priceBy`, `stations.js` `letsIn`. Shown by `PricesOnYou` in `JobBoard.jsx`, `StationsHere.jsx` and `Flight.jsx`.
- The boards of a world stand on the world's card, and no longer on the card of each of its lands.
- The rules of it: `src/runtime/space/age/jobs.js` (offers, taking, giving back, being paid), `hold.js` (what is in the ship), `law.js` (what is banned where; a scenario's data).
- The board: `src/Game/Space/JobBoard.jsx`, on the cards of worlds, colonies and the Earth (`SpaceMap.jsx`). A station can show the same one: `<JobBoard at={place id} world player when said />`.
- The flying: `src/Game/Space/fly/jobs/` and nine small places in `fly/Flight.jsx`. `rockAt` in `fly/flight.js` is exported.
- Twenty-four numbers under "Jobs and bounties in space" on the Rules & AI page (`SPACE_JOBS` in `rules/numbers.js`).

## Tests
- `police.test.js` 9 pass: what they take, whom they never search, one ship in so many, the prices, paying, five years, and a trip in one skip or day by day.
- Police played in Chromium in the same saved game, with two stations put into it by hand and every ship searched: docked with six banned loads, all six went, the price was £2.5m, paying it from the card took £2.5m and opened the station again.
- The officers seen in the built game in Chromium at a station of the Wheel's size, in a save where police had just taken two loads; on the test page in the Twin wheel as well. With their files away the harbour opened without them. Drawn without a graphics card, so how much they cost on a real one isn't measured: 115,000 triangles, 10 MB, loaded only then.
- With the joined game `e4ec496d2` merged in: 960 tests of space, the notice, the catalog and colours pass, none fail. The build was made before that merge, not again after it; the harbour was drawn once more on the test page after it.
- `jobs.test.js` 13 and `fly/jobs/play.test.js` 5 pass.
- Full suite at `168325d16` (on the joined game `287e6917f` with the stations `626985717`): 17,363 tests, 17,336 pass, 24 fail, 1 skipped. 23 are the known ones (22 language packs, institution translations); the last is "no secret rules" in `rules.test.js`, which the joined branch has as well (the list wants rebuilding). The history line for loads and one line of the notice came after it; the jobs, police, pilot, stations, notice and catalog tests were run again and pass.
- Played there by script in Chromium, with a pirates' base at the same world: threw stolen loads out (![the loads](loads.jpg)), took a rescue, flew it, was paid, and it is in the save. Three things mended on the way: no fight is offered while a job is flown, the job's box stood on the clock, and Begin showed on the ground.
- After merging the joined game `1a65dea16`: the space, rules, notice and catalog tests pass but for "no secret rules", which wants `build.mjs` run after the owner's own change to `scripts/rules/fixed.mjs` (left alone). Nothing of this work is in its list. In Chromium a bounty against the law was taken, found, and the fight with the Ring Company's ship began. Won, it puts the price on his head (`hunted.test.js`). Mended in `battles.js`: beaten with a job's loads aboard, that job is lost with them; it had stayed on his list with nothing to bring.
- Not done: played by hand, on a real graphics card, or in a Windows build. The box that warns of police before docking was measured, not looked at, in its new place.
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
![Police at the dock](police-dock.jpg)
![A price on your head](police-price.jpg)
![Two officers in the harbour of a station that has just searched the ship, in the game](police-in-the-harbour.jpg)

## Open
- In a game where nobody else has places in space there are few jobs: your own colonies' breakdowns and shortages, and pirates once they rob you. "Other people in space" brings the rest.
- Smuggling and police need a law, and only a scenario's data gives one (`age.laws`). Rise to Power has none, so there is neither in it yet.
- Nobody comes after you for the price on your head yet: that needs other people's ships in space. The row for it is there (`goal.target: "you"`).
- Prices that fall while you sell a lot belong to the stations' `priceAt`.
- Hunts end when `age.battles[].downed` names the ship (`vessel`), or by `withJobFlown`. The battles can use either.
