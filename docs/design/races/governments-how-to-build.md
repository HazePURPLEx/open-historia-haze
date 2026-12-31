# How the alien peoples are ruled
28 December 2026, "Design governments for the alien races". Design only, nothing in the game.  BUILT since 29 December: the shared system, the Liss and the Hurn (branch `claude/project-thread-vl7qnt`, report in `docs/integration/space-age/next/others.md`). Asked for by the owner, 23:19. What each government is, who decides, what topples it and what the player can do: `page/index.html` (the page the owner reads). This file is for whoever builds it.

## One system
A government is a row of data; the engine knows ways of deciding, never a race by name. It works in any scenario, for a colony that left as well.

    rule: { way, voices: [{ id, name, weight, wants, person? }], needs, days, change, kept }
      way     one | council | oaths | sum | pair | shares | following | all | contract | watch | none
      weight  a vote, warships, shares or followers. Worked out where the game knows it already (a house's warships), written down where not
      needs   what a yes takes: { usual: 4, war: 6 } of the votes, more than half of the ships, every one of them
      days    until the answer comes
      change  how the next ruler is found, and what brings one down
      kept    what a deal is worth afterwards: stands | person | year | half

| People | way | Days | A ruler falls when | A deal then |
|---|---|---|---|---|
| Liss of the sea | council, 7 | 30 | three lost votes in a row | stands |
| Green Liss | one | 1 | a blight she can't heal | stands |
| Violet Liss | following (ships) | 1 | three failed raids | person |
| Hurn | oaths (warships) | 1, a house 10 | half of all warships or less stand by the throne | person |
| Ordin | sum | 0 | its three engines are destroyed (`diplomacy.md`) | stands |
| Naiun | pair | 10 | the bond under 20: two states | half |
| Velune | following (lamps) | 1 | another lamp is brighter | year |
| Kessari | shares, 100 | 0 | another holds more, or the clans close the roads | stands |
| Ennu | all | three things seen, one a year | never | stands |
| Orrukai | contract | 0 | never | stands |
| Ouranth | watch | 365 | its turn is over, 100 years | stands |
| Thrum | none | | the heart is burned: broods, then a new queen | |
| Young peoples | by step: one, council | | a new step: one year open | new ones choose |

## Fitting the code (read on `claude/project-thread-smw9wf`, 37c52dbc8)
- Countries have the Political World (`politicalActors.js`: 13 kinds of system, parties, power blocs, approval). It is moved by the story's events and told to the AI. So peoples of the sky must NOT be put in `world.politicalActors`. Nothing there changes.
- What people think of the player stays `moodOf` in `space/age/others.js`. A voice's lean is made the same way, from marks with a reason and an end, and is never kept as a number.
- Kept in the save, in the people's own row of `age.others[id]`: who rules, since when, marks on voices, open questions. All else is worked out.
- Moves once a year from the day they are met, with `sameDice`, as `peoples.js` does. So one long skip equals many short ones.
- The engine: a file of its own with no race in it. The rows: with the races' table ("Bring the alien races into the game").
- A voice may carry the id of a person with a card (`named.js`). The Architect's web, galaxy wide, is an idea of the owner's for later (23:17): it could hold on to those. Don't build it.
- Numbers: rules/numbers.js `SPACE_OTHERS`. No AI is told anything. Words for talking to a voice go to the owner first.

## Tried by script (`node sums.mjs 2000 150`)
First change by itself, middle of 2,000 games: Velune 9 years, violet Liss 36, Kessari 46, Liss 46, Hurn 84, green Liss 116, Naiun never. Never in 150 years: Hurn 28%, green Liss 41%, Kessari 19%, Liss 10%, violet Liss 5%.
Pushed: three Hurn houses, 5 points a year each: the throne falls after about 7 years. One of the Naiun gone round, 10 points a year: split after about 9.
One skip against many short ones: 700 of 700 the same. Not tried: prices, single votes, Ennu, Orrukai, Ordin, Ouranth, real play. The dials at the top of the script are the numbers.

## Ours, not asked for by the owner
A year's warning before a ruler with whom there is a deal falls; whoever falls lives on; nothing changes before they are met; a refused question again after a year; ten years' closed door after a broken contract (Orrukai) or a lie found out (Velune). No goal or prize for winning over a queen.

## New beside THE-RACES.md (nothing the owner decided is changed)
1. One of the seven Tidemothers' seats is the green Liss's (Thaleira). The page there says only "the seven eldest ashore".
2. An eighth chair, empty, was the violet Liss's.
3. The three houses without a name: Ovrane (Tharsika's), Keld, Durrow. Names only checked by one quick web search.
4. The throne counts warships. Tribute, vassals and beating a house stay as in `diplomacy.md`.
5. Kessari: a hundred shares (Ozhara 34, Gorzhun 22, Ruzhan 9, small lenders 35).
6. Velune: the eldest keeps the first lamp but doesn't rule; whoever is followed most does.
7. Ordin: after five relics it asks what "it" was. Whoever brings them is asked, not humans as such.
8. The Ouranth keep one awake at a time. Nothing of the parked endgame is in it.
9. After the hive's heart is burned its broods fight each other during the 60 years it is gone.

## Order
The engine with the Liss and the Hurn, then each people's rows with that people, the young peoples last.

## From "Design alien races to meet", 28 December, 23:28 (they agree to all nine additions)
- The Ordin's question, and any answer to it, never points at the Moon or the Vault. Humans get no advantage from it.
- The Ouranth who is awake still ignores everybody. It answers only over a big issue, or to a gift.
- A successor needs a face. Only Tharsika has one ready. For Ilvane, Ozhara and Nyvaren, a change of ruler comes in only once there is somebody to show.
- The numbers and "Ours, not asked for by the owner" go on that version's list before anything joins.

## Faces for a change of ruler, 29 December
- **Liss of the sea:** the next First Light is the High Elven Noblewoman (`looks/noblewoman/`), already one of the seven Tidemothers. She comes in once "Design how the aliens look" has given her skin and body.
- **Hurn:** heads for the houses Keld (cold blue) and Durrow (green): texts for Meshy sent to the coordinator, the owner makes them. Also in `faces-for-meshy.md` here.
