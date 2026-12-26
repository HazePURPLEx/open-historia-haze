# The Net: cameras, phones and news (N5)

**2026-12-26 · Claude Opus 5.6, under Claude G · `claude/project-thread-gd8lma`.** Built on `net/fits`, with `try/editor` `a98c649f6`, `net/banks-power-military` (N6) and `net/step-3` `a06d1b707` merged in.

## For the owner
Once a country's cameras, phones or news are his, each can be put to control, siphon or chaos, and it now does something. He sees who its cameras see, on the map and on the card, and can blank a city, where the police then can't arrest him or break up his marches. He hears what its government will do next. He says what its headlines are for, and a vote or the government's support moves. Its secrets are his to use on somebody in power, who then owes him a favour, or to sell for £1m each.

![The design, and the game](cameras-phones-news.webp)

## Every use, and every amount
All first guesses, all in `src/runtime/net/numbers.js`, but for the two he chose himself. A fall is in points of a hundred on that part of the country. It builds up by the day while the use runs, and fades from the day it stops.

| Use | What it does |
|---|---|
| Cameras, control | Everybody he knows, and everybody in power, who is in that country now is ringed on the map and listed with where they are. A city he ticks is blank: the police there can't arrest him or break up his marches (his choice) |
| Cameras, siphon | A secret a month |
| Cameras, chaos | Safety 20, order 15, trust 5 |
| Phones, control | What its government does in the next 60 days, up to 3 of its votes as they stand (however far off), who might take over, up to 3 things it wants and 2 it fears |
| Phones, siphon | A secret a month |
| Phones, chaos | Growth 15, services 20, safety 10, order 15, trade 10 |
| News, control | One side of a vote gains 3 points a month, or the government's support goes up or down (20 on its leader, 8 on trust) |
| News, siphon | 25% more people find his companies, for a country the size of Britain, and by size for the rest |
| News, chaos | Leader 10, trust 25, unity 15, order 10 |

**A secret** is used on somebody the game already lists as in power there, who then owes him one favour, or is sold for £1m (his choice). Somebody he hasn't met gets a card only when he uses one on them. Where the game has a secret of theirs written, the card shows it. Otherwise it says "You have something on them", and nothing is made up.

## Worth knowing
- **A blanked city also keeps what he has there from being seized.** It is the same cover a woman of his in that city's police gives, as he chose, and that cover has always done this too.
- **What he hears of the calendar is only what a government does itself.** Attacks and disasters in the calendar are left out, as no government knows of them.
- **A favour raises Connections, and the Architect with it,** by the game's own rule for anybody who owes him. One favour took Connections from 5 to 7 and the Architect from 20 to 22.
- **A big country's banks give him away sooner now.** With his 20:18 answers merged in, France with all six siphoned caught him on day 50. Before, it stood at 59 of 100 on day 60.

## What changed
- `src/runtime/net/cameras.js`, `blanked.js`, `phones.js`, `news.js`, `headlines.js`, `secrets.js`: one file for each thing. `kept.js` and `program.js` keep the secrets by the day.
- `votes.js`: the headlines push a side, day by day, before the day's votes are counted. `ventures.js`, `businessDays.js`: readers, as they stand the day his books are done.
- `policeDoor.js`, `standoff.js`: a blanked city gives the cover a woman in the police does.
- `PoliticalMap.jsx`, `flatMap.js`, `netLayer.js`: the rings. They are still, and nothing flashes.
- `src/Game/Net/uses/cameras.jsx`, `phones.jsx`, `news.jsx`, `Secrets.jsx`: their parts of the card. All six cards now share one look. New words in the catalog.

## Tests
- `npm test`, after the last merge: 15,594 tests, 23 failures, all known (22 language packs, the institution translations).
- In the built game after the last merge, on a pretend AI, with all twelve systems of Britain (control) and France (siphon) in use:
  - **One long skip and three short ones end the same:** the Net's record, the votes, every country's numbers and his businesses. Both stopped on the same day, when France caught him. Before `net/step-3` came in, a full 60 days against 15, 15 and 30 were the same too.
  - A secret was used on a deputy mayor of Marseille, who then owed him. Another was sold, and **Undo** took the sale back.
  - Cities were blanked and unblanked. Stopping the cameras gave every city back, and Undo blanked them again.
  - Closing and opening the game kept every use, name, city and secret.
- By test only, not seen in the built game: an arrest or a broken march that a blanked city spares him; the chaos of all three, for the falls themselves; a system the country takes back stopping these uses.
- Not checked: phone width and Android.
- **AI requests: nothing new is said.** The same 60-day skip, with every use on and with none (before `net/step-3`): 3 requests, 104,302, 18,812 and 19,115 characters, the same in both. The only difference is the referendum's own figures, 48.1 and 51.9 against 54.0 and 46.0.
- **A favour owed does add to what the AI gets,** as every favour in the game does:

| Favours | To the Advisor | To a skip |
|---|---|---|
| 1 | 121 characters | 54 |
| 5 | 544 | 220 |
| 10 | 832 | 429 |

## Players see
Nothing is announced yet: the update notice is N9's.

## Open
- The amounts above, for him to change.
- N8: the Advisor and Actions don't know of any of this yet.
