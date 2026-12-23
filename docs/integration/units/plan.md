# Units he designs, counters, and formations

23 December 2026. The owner, 14:06 to 14:25: "do you think counters might be better? What i would also like to do is imcorparte custom units
we can make like there should be humans but also other types that we can design" · "Enhansed humans / clones / Robots / yeah a box where you
can put what they are, we should make the animations loook much cleaner, the icons atm look very childish" · **"style 2 does look good. How can
we create formations as well?"**

He has seen these three pictures. **A picture he has seen is a promise:** build to match, and put both side by side in the report.

![Style 2 is the one he chose](styles.webp)
![Close up, a counter opens into a card](up-close.webp)
![Design a unit](designer.webp)

## Who does what

| | |
|---|---|
| **Claude A: counters** | Style 2 on the map, cards up close, cleaner fighting, in `src/Game/PoliticalMap/`. A country's ordinary army is shown as infantry, tanks, artillery and aircraft, by its size and quality. Nothing in the war's sums changes |
| **Claude C, step 1: units** | What he designs, in the war's own sums, and the "Design a unit" screen |
| **Claude C, step 2: formations** | After step 1 is Ready |

## The one thing between them

On a row of `warFilm`'s `armies` (`regions/film.js`), whoever has units of his there that day carries them. Claude A draws them if they are
there, and the country's ordinary mix if not:

```js
units: [{ id, name, badge, count, condition, does, back, his: true }]
// count: how many of them, as they are (4,000 Titans), not what they are worth in soldiers. badge: a key of PoliticalMap/unitIcons.js.
// does: "attacking" | "holding" | "in reserve" | "coming ashore" | "worn". back: true for whoever stands behind the front.
```

**Each row with `units` is his alone.** His own army's row (`own: true`) gets them; whoever he sends to help a country gets a row of their own beside
that country's (`{ who: <his name>, side, lead: false, units }`), and the country's own army is still drawn from its number. It is drawn already
(`armyUnits.js`, with a test): add the rows in `film.js` and look.

His robots and guards of today are units too: they need nothing from him, and have a badge from the first day (`robot`, `infantry`).

## Step 1: a unit

`world.units`, through a `normalizeUnits`, one record each. New file `src/runtime/units.js`.

- **What they are** is his own words, any words. The quick buttons (human, enhanced human, clone, robot, something else) only fill in a badge, a
  way of getting them and first strengths. No list of words decides anything.
- **Good at,** 1 to 5 each: attack, defence, speed, toughness, taking cities, staying hidden. Each must change something in `wars.js` that he can
  see: what they weigh when they attack and when they hold, how far the front goes in a day, how fast they wear, a capital or a big town, and how
  soon the other side answers. Leave out one that would change nothing, and say so.
- **They can also** heal, fight at night, fly, cross water, dig in. The same rule. "Add your own" is words for the story, and changes no sum.
- **What one is worth** in ordinary soldiers comes from those, and he is told it while he presses. Everything five is allowed: **no points to share
  out, no limit, no hidden cost** (power fantasy). Stronger ones cost more and take longer, and that is all.
- **Making them:** how many, how you get them (trained, grown or changed in a lab of his, built in a factory of his, or just hired), what it costs, what
  they cost a month, the day they are ready. Paid as a robot or a firm is, once, with one Undo. **An Action that says he has them gives him them,
  whatever he can pay.** More of the same can be made later.
- **Where they are:** in `forcesOf` beside robots and guards, so helping a side, an army of his own, coming home and wear all work as they do.
- **The Advisor:** one line to make some, one to send them (the one there is). At most 400 characters more, and only once he has a unit or asks for one;
  a skip at most 150, only with units.
- **The screen:** "Design a unit" on the Wars page, as the picture has it, on a computer and a phone. His units in a list under it, each by its badge.

## Step 2: a formation

A named group of his units, with somebody in command and one way of fighting. He gives it one order; the war decides the rest, with no luck in it.

- **Made from** units, robots and guards: who is in front, at the sides, behind, in reserve. Whoever is in front wears first.
- **Led by** him, or anybody of his circle who is his. How good they are helps a little, and never hurts.
- **How it fights:** *Line* holds the most ground · *Spearhead* puts its weight on one place and goes through · *Pincer* goes round, and what it cuts off
  gives up sooner · *Wall* digs in, and is very hard to push back · *Reserve* waits, and goes where the front gives. Each is a real difference in
  `wars.js`, told in the odds before he sends it.
- **On the map** it is one counter from further off, with a mark that there are more in it, and its units in that shape from closer by. Claude A draws
  it, from `formation: { name, shape }` and each unit's `spot` (front, side, back, reserve).
- He can change its shape while it is at war, by a press, the Advisor or an Action. It counts from the next day.
