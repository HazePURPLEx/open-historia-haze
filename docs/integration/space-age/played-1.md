# Playing the space age: building up there

Branch `space/played-1`, from `space/age` `f71f66081`. Played on 27 December 2026 in the real game, with the pretend AI: a new game of Rise to Power 1.2 from 1 January 2016 to 10 September 2019, by its buttons, with skips of a week, a month, three months and a year.

Put into the save by hand, and nothing else: £5bn once, on 8 January 2016, and the Vault Ring once, in July 2018 (the pretend AI doesn't write it).

## Mended

1. By the Moon the Earth was drawn twice, once small and once very large behind the buttons.
2. After a skip with no world events, "What changed for you" was not shown, so a base that landed was never told.
3. A rocket still climbing on the map when a skip was over said "is on its way", days after it was there.
4. "Run by", "Led by" and "With you" offered people he hasn't met, his enemies among them. In a new Rise to Power that leaves JAX. Claude G has since put the rule in one place.
5. A full colony said "More open when it is a outpost", and an outpost opens no more. It says the size that does, and Domes where they are still to be found.
6. The first district on a base wrote "begun" again for each part the base had.
7. The countries' page said "Nobody since 1972" and "Only you could" with his people living there. It says "Only you".
8. Of two finds, what the longer one is worth ran out of the window. It stands under the name now.
9. The same finds came again at the same place ("a buried mountain of iron", twice in sixteen months). None comes twice while there is another of its kind.
10. A fleet that was loading said "At the Moon, loading, there on 11 June": it says when it leaves.
11. A base that landed and became a colony the same day was told the wrong way round.
12. "There are homes for 0 more."
13. Mars, a second Earth, still said "Its air is too thin to breathe".

Tests for 2, 3, 4, 5, 6, 9 and 11. In a new build I looked at 1, 2, 4, 7, 8 and 10, and they are right; the rest were not seen there.

## Undo, and an old save

The whole world file was compared with a copy from before each time, and was the same every time:

- three presses on the Moon; the Vault, a find, a power station and a trade order; a sea's name and who runs a colony;
- "Undo last turn" after a month, and after a whole year (after the month every file of the game was compared).

A Rise to Power save from before the space age (no record of space in it) opens with nothing changed by it. A week goes by with no trace of space, research starts and finds Rocketry, and Undo puts it back.

## Not mended: for Claude G

| What I did | What I saw | What I expected |
| --- | --- | --- |
| Put £5bn in on 8 January 2016, one colony on Mars, robots building, two Arks, played with the money as it was in `f71f66081` | £24.9bn from space in the year to July 2018, then £433bn in the year to August 2019 | Much less. The new money of 153, joined since, sees to it (below) |
| Put two of those saves through a year each with the new money, by script, not on screen | From July 2018: £16.0bn becomes £22.1bn (it was £369bn). From July 2017, on full funding: £1.9bn is gone in twelve weeks, as research takes up to £1.09bn in 28 days against £240m coming in; the robots stop building at six districts, and it stays so all year | Perhaps right, as funding is his choice. But his month says "Keeping what you have in space, 28 days: −£1.09bn" and never names research, so he can't see where it went |
| Skipped a year, then four days | The four days show Fortune down £6.5bn: the year's tax (30% of £24.9bn) is taken in the next skip. After the second year it was £130bn. No money is lost | The tax beside what it is for |
| Two Arks on a round to Mars, with Great Arks | 182 million people carried in about two years, for £1m a month each; "Send 100 people" on a rocket costs £103m | Perhaps right, but the button makes no sense beside it |
| Sent one satellite on his own first rocket | £4.37m; a hired place was £1.58m, and can't be chosen any more | To choose either |
| Booked a base on Mars for April 2018, then found the Fusion Engine | It still leaves in April 2018, and can't be moved or called off, but for Undo. I sent a second, there 19 months sooner | To send it now |
| Found Torch, Antimatter and Warp | Craft, bases and "Send people" still go by Fusion, nine weeks to Mars; his fleets are there the same day | The best engine, or a word why not |
| Left a find and Ukraine's ask unanswered | The first sea rained on 10 December 2018, and its name was asked for on 14 August 2019, after both were answered. Nor is he told that something waits behind them | The sea first |
| Skipped a year in which Warp One, The Flagship, First Wormhole and Star Gates were found | The card named only the last, Star Lances (three lines at most, the latest first) | The biggest first |
| Several launches, then a skip | They play on the map one after another, so the last are told late | Perhaps together |

Small: "Answer" in the overview is grey where other buttons are gold. Finding technologies gives a lot of Intellect (41 in a month), and it falls by 36 in a year in which none is found.

Mended when joined (Claude G): research has a line of its own, "Space research, 28 days"; of several technologies found the furthest up the tree is told first. The rest stands.

## Not tried

A real AI and what it is told. A station in orbit. Colonies anywhere but the Moon and Mars. The Flagship, his own journeys past a week on the Moon, the stars, the galaxy, Nova Prime. A colony run by a person. Rival launches and technology given to a country. Speed. Other scenarios. A save with satellites in it from before the space age. The full test suite: only the tests near the change were run (188 pass).
