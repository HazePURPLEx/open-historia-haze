# The space skip: what was measured, what waits, what is left

How the skip works, and in which files: [job-2.md](job-2.md). This page is the state on 27 December 2026. Everything ran on a pretend AI; no real one has been tried.

## Words for the AI: the owner said yes on 27 December, 20:53

Both are built and tested, and **on** in `TOLD` (`src/runtime/space/age/dials.js`). Off, what the AI gets is the same to the letter as before (compared on whole requests, 24 years away). To switch one off: `true` to `false`, nothing else.

### `TOLD.offices`: who leads after a long time

**Why.** The game knows real leaders and votes up to about 2026. Coming home later than that, the presidents and chancellors of 2025 still lead, unless the AI thinks of it.

**What the game can settle by itself:** a President of France or the United States who won twice, and whose next vote is past, is out. That is a fact it knows (`votesDue` in `awayYears.js`). It never makes up a name: if the AI names nobody, the page says that they have left office and nobody is named yet. Of any other vote it knows only the day. Who won is for the AI to say. China and Russia have no vote on their record, so the age of 85 is what ends it there.

**The words,** after 24 years away, only on coming home after more than a year:

> These have had their two terms, so somebody new holds the office. Make up a fitting name for each, in one event dated 2039-05-06 whose officeChanges name them all: France: headOfState (was Emmanuel Macron); United States: headOfState and headOfGovernment (was Donald Trump).
> Voted on since, with nobody told who won: Germany (2029, was Friedrich Merz). Settle each in an event dated 2039-05-06, whose officeChanges name whoever leads there now: the same one only if they would have won again.
> Anybody else in office who would have died or left it by then is followed by somebody new, named in officeChanges.

The last line is there today, without "else".

### `TOLD.waits`: his queued Actions

**Why.** Actions he had queued are kept for the skip after he is back, as the page says. The AI isn't shown them, but the same request says that every queued order happens "this period", and nothing says that his wait.

**The words,** only when some are queued:

> The 2 Actions he has queued are for the skip after this one: tell of none of them here.

### Sizes, of the whole request in characters

| | Now | `waits` on | Both on |
|---|---|---|---|
| A month away, 2 Actions queued | 85,500 | 85,588 | 85,588 |
| 24 years away, 2 Actions queued | 89,574 | 89,662 | 90,160 |

The whole note on coming home can never be longer than 2,000 characters (`AWAY.most`), with these or without.

### Already on

That somebody he texts or calls is up there with him: "and you are there with him", 28 characters (`TOLD.together`; the owner's yes on 27 December).

## The note on coming home as it is sent today

> [Home After 3 years and 1 month] He was away in space from 2016-03-31 to 2019-05-01, out of everybody's reach, and is back on 2019-05-01. The game has worked those days out: every vote, number and price here stands as it is on 2019-05-01.
> Tell only 2018-05-01 to 2019-05-01, as the world is by then; earlier days are done, so give no event an earlier date. Nothing went against him while he was away: his companies, his wars, his votes, his people and his good name stand as he left them. No event of these days has him do, say or meet anything before 2019-05-01, or takes anything of his. One event, dated 2019-04-30, tells that he is on his way home, and how that is met.
> Settled already, and told by the game (don't tell them again): Britain votes to leave the European Union (2016); [five more]; and 1 before them.
> 27 real events of the years before happened as in real life.
> Anybody in office who would have died or left it by then is followed by somebody new, named in officeChanges.

After a very long time it also lists the offices whose holders would be over 85, for the AI to name somebody new.

## How long it takes

All on a slow container with no graphics card, so compare them with each other only.

| Case | Before | Now |
|---|---|---|
| In the game: ten years, a late empire (2019 to 2029), saving included | 9.1 s | 5.2 s |
| The longest the page stands still during it | 0.45 s | 0.2 to 0.3 s |
| Only the sums: 118 colonies, 8 months | 24.1 s | 1.1 s |
| Only the sums: 40 colonies growing to about 80, ten years | 10.4 s | 4.7 s |
| Coming home after 14 years, one request to the pretend AI | not changed | 18.6 s |

What it was: the same sums worked out again for every colony, governor and day (now kept, `kept.js`); the map painting as often as it could behind it (now four times a second while a skip runs, `zoomView.js`); the Earth's weather and countries drawn again under the space map (now not at all, `unhurried.js`); and a skip that ended early being worked out twice (`spaceDays`).

![The years go by](years-going.webp)

## Checked

- **Exact:** 320 random plays through the scripts in `scripts/space-age/check/`, 110 of them after joining `space/one-map` `049c0d716`: the same in one skip, cut up, and with the Earth stopped. (310 more in the round before.) 40 plays of `undo-fuzz.mjs` too.
- **Undo, saves and "Back to the day you left"**, played in the browser with 40 colonies and everything going: `world.json` the same to the byte. Played again on the joined code: a year away, home, two Undos, the same to the byte. (Two, because the days of the way home are a turn of their own: after the first Undo he is back but the Earth is still stopped, and "Go home" catches it up again.)
- **The page on coming home,** played after 1, 3 and 24 years: the money from the day he left, births only there and not before, ages, a loan that ended, his seat in Parliament, a plan that waited.
- **"Start the Earth from here",** then an ordinary week with him still on Mars: he stays there, the AI is told so, and his queued Actions go with that skip.
- **A call and a scene** with somebody who is with him. Whoever stayed on the Earth is refused in plain words and nothing is sent.
- **Tests** after that join: 1,180 near tests pass; one fails, for the new texts below. A production build works.

**Not tried:** a real AI; the years going by at 1920x1080, under Reduce motion and on the Timeline; the full suite after this join.

## Left

1. **Coming home takes long**, though less than it did: 11.9 s after 14 years, 16.6 s before (28 December, below). About 7 s of it are the years on Earth, day by day. The page isn't frozen meanwhile, but he can't read anything of it yet: showing "While you were away" before the AI has answered is the other half.
2. **He can't take a seat in his own rocket** when it takes others to the station or the Moon; he goes there by his own trip only (`him.js`). Meant: the same price a seat, and from there he may stop the Earth as from Mars. Not begun.
3. **A night up there is filed without its place** when "Where" is left empty. Filling it in puts the place's name, such as "Town 1, on Mars", in what the AI is later told of that night. That is more for the AI, so it needs the owner's yes first. Not begun.
4. **A king is written down as who leads a country** once a new one comes to the throne (Thailand after October 2016). The page "While you were away" no longer names him after the prime minister (28 December, `nowLeads` in `homecoming.js`). The record itself still does, and it is what the AI is told from, so that waits for the owner. The question: *when a new king or president takes over in a country led by its prime minister, should the game go on saying that the prime minister leads it?* It is written in `politicalActorOps.js` ("The head of state is the record's leader"), and read by `leaderIn` in `leadersChanged.js`. A yes changes a name in what the AI is told of such a country. Today the game also takes the new king for a new leader, so that the standing of whoever leads starts afresh; that would stop too.
5. "What you need next" can say that colonies round the Sun have food for some weeks, although the Earth sends it (`nextUp.js`).

## Quicker, 28 December

Nothing that comes out is another: only what had been worked out already is no longer worked out again. Milliseconds on one machine, nothing else running:

| | Before | After |
| --- | --- | --- |
| Coming home after 14 years | 16,640 | 11,870 |
| Ten years of space, 126 colonies (from 2066) | 15,540 | 13,400 |
| Ten years of space, 169 colonies (from 2091) | 28,840 | 19,910 |
| Ten years of space, 203 colonies (from 2116) | 31,830 | 24,210 |
| 180 single days of space, 169 colonies | 12,400 | 11,690 |
| An ordinary month on Earth, late in a long game | 3,310 | 3,050 |
| An ordinary year on Earth, the same game | 12,590 | 10,010 |

- **On Earth.** Nearly every province kept does change each day, as people who fled go home, so keeping whole provinces gained nothing. What helped: its log, graph and cities are read once (`settledOnce.js`), and the rest of a row is read in a plain loop (`regions/kept.js`). The countries' sums the same way (`countrySums.js`, `countryParts.js`).
- **In space.** What each colony will make once its building is ready, whose air works stand where, which colonies stand on a day, and where each fleet is, are each worked out once a day (`economy.js`, `green.js`, `standing.js`, `roads.js`, `record.js`, `colony.js`).
- **Still slow.** With 200 colonies each month goes through all of them for each of them. Going further means adding up in another order, which changes the last digits.
- **Checked, whole saves and what the AI is sent compared by their hash with the code before:** coming home; two months, one year, and 15 single days of a long game; ten years of space in one go at three sizes, and 180 single days. Taken back again: coming home, and nine single days (the game keeps no more turns to take back; the same before). The random plays of `scripts/space-age/check`: no fault.

## Texts for the catalogue

New on screen, not yet in `public/lang/catalog-en.json`: "Space moves on to {date}." (read out only, for screen readers) and "{place}, with you" (put together in `people/model.js`). The lines in his money that said "1 days" are now made with `daysSaid`: "Space, {days}", "Keeping what you have in space, {days}", "Keeping your people in space, {days}", "Space research, {days}". `node --test src/runtime/i18nCatalog.test.js` names the exact six.
