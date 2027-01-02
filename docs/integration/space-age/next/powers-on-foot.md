# Fate powers on foot: a trial

State, 2 January 2027: a trial page. Nothing is in the game, and nothing of it joins before the owner has said yes to the limits below.

**Tells the AI:** nothing. **Blocks or limits:** the limits below.

## The limits, as the trial has them

- Lightning strikes whoever you look at, up to 80 m away, and leaps on through up to 5 people or drones, each within 12 m of the last.
- It does 250 harm to each. A guard falls after 100, one of their best guards after 250, a drone after 90.
- If whoever it strikes first is after you, it leaps only to others who are. If not, it leaps to anybody.
- Shield: nothing can hurt you for as long as it is on.
- Slow Time: everybody but you goes 5 times slower for as long as you hold the key.
- Flying: 9 m a second, 32 with Shift, up to 420 m high.

## Added without being asked

- The keys: Z, B, Space held, C. A rifle on 2, for shooting while time is slow.
- Over water you stay afloat instead of landing.

## Where it is

| What | File |
| --- | --- |
| ALL OF IT FOR ANY PLACE ONE WALKS: `createAfoot` | `src/Game/Space/made/powers/afoot.js` |
| Whom a bolt leaps to, how one flies (pure, tested) | `src/Game/Space/made/powers/onFoot.js` |
| The light round him when a shot is stopped | `createShieldLook` in `made/law/look.js`, new option `much` |
| Nothing hurts him | `him.safe` in `made/law/watch.js`; it tells `"stopped"` |
| Whom something meets and what it does to them, for other things than the city's own gun | `meets`, `near`, `hurts`, `open` on `made/law/law.js` |
| A power with an aim of its own | `powers: { name: { aims, does } }` in `first/onMade.js`, and `bolts` |
| The page, and the script that plays it | `scripts/space-age/powers-on-foot/` |

The branch holds the first-person display of `claude/project-thread-w93320`, which waits for its own yes.

## Using it in another place

It is part of the Fate Engine; only the keys and the page are the trial's.

```js
const his = createAfoot({ made, walker, near, hurts, foe, open, loud, first: () => first });
const first = createFirst({ /* as ever */ powers: { lightning: his.bolt } });
his.shields(true); his.slows(held); his.walks(dt, held);   // walks instead of walker.step
crowd.step(dt * his.pace, me); his.show(dt); // his.safe: nothing hurts him; his.stopped(from): a shot was kept off
```

`near(at, wide)` gives `[{ what, one, at }]`, `hurts(hit, harm, way)` does it. In a city both are `law`'s. On a planet with animals or in a boarded ship, the host gives its own.

## Checked

- Played by a script in Chromium at low and medium graphics: no errors. With the shield on, health stays 100 under fire from eight guards and six drones; without it he is caught and begins again. One second of his is 0.2 for the others.
- Tests: powers, law, first person, battle powers, 29 pass.

## Not checked

- A real graphics card, sound by ear, a person playing.
- In the game's own city screen.

## For joining, after a yes

Powers by what they do (`bubble`, `leaps`, `slows`, and `flies` as a new one) through `src/runtime/powerSpace.js`, the limits as rules in `rules/numbers.js`, the notice, the catalogue.
