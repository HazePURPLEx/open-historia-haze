# Units he designs

Branch `feature/units`, with the trunk `c46164c9` in it. Claude C, 23 December 2026. Step 1 of
[the plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/units/plan.md). Formations are step 2.

## What he sees

**Design a unit,** at the top of Wars in Power. The picture he was shown on the left, the game on the right:

![Side by side](built-side-by-side.webp)

The Titans of the picture come out of the sums as they stood in it: worth 9 each, £84,000,000, £2,100,000 a month, 14 March 2016.

**Where it differs, and why.** Under the figures it says in words what each strength does, as he presses it: the plan asks that he can see it.

**On the map,** each is a counter of its own, as many as they are. His picture on the left, a war in the game on the right:

![On the map](built-on-the-map.webp)

**Your own army** lists them by their badge, with his robots and guards. More can be made later, or all of them let go.

![The list](built-army.webp)

**The odds** count them, and say how much later a country's friends come where his are hidden.

![The odds](built-odds.webp)

![On a phone](built-phone.webp)

## What each strength does

Each is by how much of its side his unit is. An ordinary soldier is a 2, and is as he always was.

| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **Attack, Defence:** what one is worth going forward, and standing | 0.5 | 1 | 2 | 4 | 7.2 |
| **Speed:** how far the front goes in a day | 0.8 | 1 | 1.3 | 1.6 | 2 |
| **Toughness:** how fast they wear | 1.3 | 1 | 0.7 | 0.45 | 0.25 |
| **Taking cities:** how fast a capital or a town of 500,000 falls | 0.8 | 1 | 1.5 | 2 | 3 |
| **Staying hidden:** days nobody finds them, so nothing wears them and friends come that much later | 0 | 0 | 7 | 14 | 30 |

**Heal:** half a point of condition a day in a war, and four times the usual at home. **Fight at night:** worth a quarter more. **Fly:** half as fast
again, and straight for the capital. **Cross water:** three landings at once, twice as fast. **Dig in:** worth half as much again standing. **Add your
own** is for the story and is in no sum. None was left out.

**Costs:** £700 and two days for each point of strength; a month's keep is a fortieth of the price. Hired ones cost a quarter, are there in days, and
cost four times as much to keep.

## How it works

| | |
|---|---|
| **Kept** | `world.hisUnits` (`runtime/units.js`). `world.units` is the old game's own |
| **What they are** | His words, never read. The five buttons fill in a badge, a way of getting them and first strengths |
| **By a press or his Advisor** | Paid once, ready on their day, one Undo for all of it |
| **By an Action** | His that day. What he can't pay for isn't taken |
| **Their keep** | With the rest of his costs (`character.js`). Where he can't pay all of it, none is taken and nobody leaves |
| **In a war** | Beside his robots and guards everywhere: helping a side, an army of his own, wear, coming home. What they are good at goes with them on the war's record |
| **For the map** | `units` on the row of an army of his own, and on a row of his name beside a country he helps (`warFilm`'s `armies`), with his robots and guards in it too. The war's card counts them as the counters do (`WarBox.jsx`) |

## Checked

12 tests of its own; 1,821 in the 170 files that touch it, where the one that fails is `projection.test.js`, as in the trunk. Six wars without a
unit of his come out exactly as they did. Thirteen with one, on the real map, cut two ways, are the same each time. Three whole skips with a
stand-in AI: an Action grew 20,000 clones and sent them into Bhutan that day; a line no Action of his was behind made nobody.

**AI:** no request more. The Advisor 131 characters more where a war is on and he has no unit (how a first one is made), and up to 400 once he has. A
skip 70 more with an Action in it, and at most 80 more besides with units: 150 in all. **Money:** his own, once and monthly. **Saves:** `hisUnits`.

## Unsure

- **His robots are far cheaper** for what they're worth: £450 and worth 10 or more, against £13,000 for a designed robot worth 4. Those are the
  Workshop's prices and Claude A's figures. If designing should be worth it for its strength alone, that is where to look.
- **Every size here is a first guess.**
- **He needn't own a lab or a factory** to use one: nothing asks. That seemed the lean way.
