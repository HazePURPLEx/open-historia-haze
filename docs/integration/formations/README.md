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

**On the map, in shape (Claude A, `feature/formations-map`).** From afar all of it is one stacked counter with its own name. Closer, they stand in the
shape he chose, on a pale band that ties them together, with an arrow or a wall for how it fights and a broken ring round whoever waits. It goes to the
part of the front that has ground for it; where none has, it stays one counter, and opens out as it takes some. A reserve that has gone in stands in
front with the rest. `src/Game/PoliticalMap/inShape.js` (the shapes and what is drawn), `counters.js` (where each stands), tested in `inShape.test.js`.

![In shape](in-shape.webp)

## What each way does

| | In the war |
|---|---|
| **Line** | Goes forward in five places at once, where anybody else does in three |
| **Spearhead** | One place at a time, three times as fast: all it would have had on the others |
| **Pincer** | What it has nearly shut in comes first. A place it has on two sides falls twice as fast, and one with nobody of its own beside it five times |
| **Wall** | Standing, worth 1.6 times as much, and wears half as fast. Going forward it is as anybody |
| **Reserve** | Not in the fight, and not worn, for as long as the others go forward at full speed, or are safe where they hold. Then it goes in, worth a quarter more if it waited a week |

**Where they stand:** those in front wear one and a half times as fast as those at the sides, those behind half as fast, and all of them together no
more than they would have. Anybody can be put in reserve, whatever way the rest fight.

**Who leads it:** him, worth a tenth more; or anybody of his circle who works for him, a twentieth more, and a hundredth for each thing they've done for
him, up to a tenth. Nobody makes it worse. There is no "how good a commander" on anybody's card, so this goes by what is there.

On the real map, 180,000 of his against Poland with no friends, day by day:

| | Warsaw falls | Held after 60 days | after 150 |
|---|---|---|---|
| No formation | 27 March | 12% | 31% |
| Line | 24 March | 16% | 61% |
| Spearhead | **11 March** | 14% | 35% |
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

## Tried by somebody who didn't write it

His word, 23 December: "i want you to use a agent Claude D to assist you" (C2 since). She tried to break units and formations while I finished the page,
and found real ones, some of them in units, which are in the trunk already. All put right here, each with a test:

- An Action's lines could send the same units to two places. Two Actions into one country began two wars.
- A reserve, or a spearhead, could leave him with less ground than no formation at all.
- Undo didn't put back how a formation fought. Two names could share one record, and changing one lost the other.
- If its leader died he couldn't change it. An Action didn't change one on its way. An Action's lines only counted in the right order.
- Letting go "a few" let everybody go. The 41st lot he paid for lost him the first.
- Calling one formation home brought another's units. A few worn ones wore all the rest.
- She looked again at the fixes, and found some of them had faults of their own. Those are put right too.
- **Older than either:** a country in two wars came out differently by how he skips: they are worked out oldest first now. And once his army held a
  place, no more could be marched to it.

## Checked

19 tests of its own; 1,202 in the 88 files that touch it, where the one that fails is `projection.test.js`, as in the trunk. Wars with nobody of his in
them come out exactly as they did. C2's 200 random runs of Actions and 200 of presses with Undo come out clean. Two whole skips with a stand-in AI: an
Action's lines written in the wrong order made two units, formed them up and sent them, once each.

**AI:** no request more. Nothing till he has a formation. Then the Advisor at most 290 characters more and a skip with an Action 130, inside what he
agreed for wars: 1,770 and 1,990, with units' own 400 and 150 besides. **The wars had been going over that,** before units too: 2,570 to the Advisor with
two armies of robots, and over 4,000 with many units. What doesn't fit is now left out in fixed steps, the wars furthest from him first (`STEPS` in
`warsTold.js`). 96 cases on the real map, up to 20 units with 60-letter names and four formations: none over. **Money:** none. **Saves:** `hisFormations`; `form`, `called` and
`held` on a row of a war; `shape` in `warOrders`.

## Unsure

- **New places in a formation reach a war, new members don't:** they are sent as anybody is.
- **He was shown no picture of this page.** If it isn't what he had in mind, that is the first thing to change.
- **Every size is a first guess.**
