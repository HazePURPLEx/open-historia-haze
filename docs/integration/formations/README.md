# Formations

Branch `feature/formations`, with the trunk `b1436011` in it. Claude C, 23 December 2026. Step 2 of
[the plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/units/plan.md): "How can we create formations
as well?"

## What he sees

**Make a formation,** under his units on the Wars page: its name, how it fights, who is in it and where they stand, and who leads it. A small picture
of it changes as he presses. He was shown no picture of this screen beforehand, so it follows the units' own.

![Making one](make.webp)

![The five ways, as the picture shows them](five-ways.webp)

**He sends it by its name,** as an army of his own or to help a side, and the odds say how it will fight.

**At war** its card has the five ways as buttons. One press, and it fights that way from the next day.

![At war](at-war.webp)

**On the map** those in reserve stand back and say so.

![On the map](on-the-map.webp)

![On a phone](phone.webp)

## What each way does

| | In the war |
|---|---|
| **Line** | Goes forward in five places at once, where anybody else does in three |
| **Spearhead** | One place at a time, two and a half times as fast |
| **Pincer** | What it has nearly shut in comes first. A place it has on two sides falls twice as fast, and one with nobody of its own beside it five times |
| **Wall** | Standing, worth 1.6 times as much, and wears half as fast. Going forward it is as anybody |
| **Reserve** | Not in the fight, and not worn, till its side isn't winning without it. Then it goes in, worth a quarter more if it waited a week |

**Where they stand:** those in front wear one and a half times as fast as those at the sides, those behind half as fast, and all of them together no
more than they would have. Anybody can be put in reserve, whatever way the rest fight.

**Who leads it:** him, worth a tenth more; or anybody of his circle who works for him, a twentieth more, and a hundredth for each thing they've done for
him, up to a tenth. Nobody makes it worse. There is no "how good a commander" on anybody's card, so this goes by what is there.

On the real map, 180,000 of his against Poland with no friends, day by day:

| | Warsaw falls | Held after 60 days | after 150 |
|---|---|---|---|
| No formation | 27 March | 12% | 31% |
| Line | 24 March | 16% | 61% |
| Spearhead | **11 March** | 12% | 29% |
| Pincer | 24 March | 16% | **65%** |
| Wall, Reserve | 24 March | 12% | 37% |

## How it works

| | |
|---|---|
| **Kept** | `world.hisFormations` (`src/runtime/formations.js`). Undone, and taken back by going back, like any record |
| **Sent** | Everybody in it goes at once, each with `force.form` (its name, way, place and what its leader adds) on their row of the war |
| **In reserve** | `called` on their row is the day they went in. It is worked out day by day, so any way he skips it is the same war |
| **By his Advisor** | `[ARMY] do: form | name | as | who | by` makes one or changes it, even at war. By an Action the same, from the Action's day |
| **For the map** | On each of `warFilm`'s `units`: `formation: { id, name, shape }`, `spot`, and `back` for those behind the front |

