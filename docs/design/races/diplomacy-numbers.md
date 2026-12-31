# Every number and every limit
For the Rules & AI page: every one can be changed there. They are the ones the trial (`sums.mjs`, `DIALS`) used, unless marked "not tried".

## Limits (things the game would not let happen)
1. Nobody begins a war with you while you hold fewer than 8 regions, and nobody but the hive takes a region that would leave you fewer.
2. The endless war neither breaks nor ends before you hold 8 regions.
3. The Sun's own region is never taken. (Choice 1.)
4. Every attack, leaving, breaking away and strike of the hive is said a year ahead.
5. You are in one coalition at a time.
6. A member or vassal sends a third of its warships, never more.
7. One present a year to each power. *Not tried as a limit on you.*
8. After a war, ten years without another between the same two. After leaving a coalition, 20 years before joining that one again.
9. The Ordin never take a region and never begin a war with everybody. The Hurn never attack the Ordin.
10. The Liss never join your coalition. Their seat at the Long Table is always a woman's.
11. A war lasts five years at most and moves one region.
12. Young peoples hold three regions at most, a Hurn house 7, rival nations 12, the Liss 22, a faction that left 4.
13. At most 12 strongholds count at the front.

## Mood
| What | Points | For |
|---|---|---|
| Start towards you: Liss, young peoples | 55 | |
| Start: rival nations | 50 | |
| Start: a Hurn house, a faction that left, the Ordin (who add 5 because you are human) | 45 | |
| Lives beside you: Hurn / others | −8 / −3 | while so |
| In one coalition with you | +15 | while so |
| Each member past the fourth; each member they can't stand (under 35) | −3; −5 | while so |
| Dues to whoever leads; sworn to you | −4; −6 | while so |
| A common enemy | +12 | while so |
| The hive within 3 regions; right beside them | +15; +25 | while so |
| Past a quarter of all warships, for each point (half for your friends) | −1, most −25 | while so |
| A present | +10 | 5 years |
| Tribute paid; refused | +8; −12 | 10 years |
| You helped them in a war | +15 | 10 years |
| You beat them and let them live | +15 | 15 years |
| You attacked them | −20 | 15 years |
| You attacked somebody who did nothing (not for the Hurn) | −8, most −24 | 10 years |
| You left them; you broke your word | −25; −25 | 20 years |
| Something that happened between you (a lost ship, a rescue) | ±12 | 5 years |
| The hive is beaten, towards each other in a coalition | −12 | 20 years |
| A bond; the other houses; broken off | +10; −5; −25 | while so; while so; 20 years |
| A man leads (Liss) | −10 | until a woman speaks |
| Ordin: a relic sold or used; brought back | −6, most −36; +10, most +40 | 20 years |
| Ordin: a broken promise | −40 | for ever |

The mood is the sum of these, at once (as `others.js` has it; the trial was run both ways, with a point a month and at once, and came to the same picture). Join your coalition 60, the Long Table 55; says it goes under 32, stays at 45. Says it attacks under 20 (Hurn 25), calmed at 35. A vassal breaks away under 28 or at 1.1 times your ships. The Ordin are won over at 80 with five relics brought back: they send their ships and two builders of strongholds.

## Ships and wars
Warships a full region keeps: Hurn 20, Ordin 16, Liss 14, hive 14, young peoples and nations 12, left factions 10 (in the trial you had 8; choice 5). A region takes 30 years to fill; a twelfth part of the gap, 12%, is built a year. At home ships count 1.3. Nobody attacks with less than three quarters of the other's strength. Tribute: every ten years, from houses within 5 regions with at least 0.6 of your ships.

## The endless war
50 at rest, moves a quarter of a point a month. From your eighth region a blow comes with one chance in five a year, and each lies on it 30 years: great swarm −14, rust −10, a rival digs −12, a Hurn house takes the road −10, the hive starves +8, a new ring of guns +8. Each relic you sold −3 while the Ordin remember it. A stronghold +3.5. The Ordin your friends +10. The Hush away at war −15. Warns under 25, breaks at 0, crushed at 100; mended after 20 years at 70 with the Ordin at 60.

## The hive once it is out
0.8 of a new region a year, and 0.04 more for each it holds. A swarm is 45 ships and 2 more a region; its heart 400 and 8 a region, and burning it takes 1.15 times that. A stronghold makes ships there count 1.5 and takes 3 years. Walled in for 20 years, it starves. Beaten, it is gone for 60 years. Answering it takes 100 points: 10 a relic, 1 a year with the Liss at 70. The Ouranth wake at 40 regions or when it comes within 2 of theirs. With three gifts they shut it in; without, they burn every world it holds, people out first.

## Silencing the Sum
Costs you 40% of your ships and everybody's trust (−25). The front gains 25. Free of the Sum, the Hush raid within 6 regions every two years.

## Not tried in the trial
Money, language points, the Long Table's votes and unpaid dues, swearing to a house yourself, each member's wish.

## Files
`node play.mjs 20 friend` plays 20 games of one kind of player; the kinds are in `players.mjs`. `node exact.mjs` compares one long skip with short ones.
