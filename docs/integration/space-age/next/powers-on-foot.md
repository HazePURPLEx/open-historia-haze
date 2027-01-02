# Fate powers on foot, in the game

State, 2 January 2027: built into the city walks. The owner played the trial's limits and said yes to all four at 18:59 ("Yes, put them in"). It isn't in `try/editor` yet.

**Tells the AI:** nothing. **Blocks or limits:** the lines below, all on the Rules & AI page, each can be changed or deleted.

## The lines on the Rules & AI page

| Rule | What it says | Number |
| --- | --- | --- |
| `h-foot-leaps` | On foot, a power that strikes in a row strikes whoever you look at, and leaps on through up to {n} people or drones. Deleted, through all it reaches. | 5 |
| `h-foot-reach` | It reaches {n} m to the first. Deleted, as far as you can see. | 80 |
| `h-foot-next` | Each of the others has to be within {n} m of the last. Deleted, they can be anywhere you can see them from there. | 12 |
| `h-foot-harm` | It does {n} harm to each, which fells any guard or drone. Deleted, it fells anybody. | 250 |
| `h-foot-angry` | If the first one is after you, it only leaps to others who are. If not, it leaps to anybody. Deleted, it always leaps to anybody. | |
| `h-foot-slows` | On foot, a power that slows time makes everybody but you go {n} times slower while you hold B. Deleted, they all but stand still. | 5 |
| `h-foot-flies` | With a power that lets you fly, you fly {n} metres a second. Deleted, always as fast as with Shift. | 9 |
| `h-foot-fast` | With Shift, {n} metres a second. Deleted, 100. | 32 |
| `h-foot-high` | You fly up to {n} metres high. Deleted, as high as you like. | 420 |

The shield has no limit: nothing hurts him while it is on.

## Added without being asked

- The keys: G strikes, Z shield, B held slows time, Space held flies, X goes down (C is the map there). They stand on the screen, with a small dot in the middle to aim by.
- A new choice on a power's page, "Lets you fly" (`floats`). Rise to Power's Null-Gravity Aura has it.
- About two bolts a second at most, as in the trial.
- Over water he stays afloat instead of landing. In the Liss' prison its hull holds him in.

## Where it doesn't work yet

- Lightning in the prison: its guards have nothing that could strike them.
- Only in cities, islands and towns made with the Fate Engine. Not in the older walks (the Moon, one's own colonies), nor in ships and stations.

## Where it is

| What | File |
| --- | --- |
| The powers as somebody has them who walks: one call for any host | `src/Game/Space/made/powers/walkPowers.js` |
| Any place one walks, without keys or save | `createAfoot` in `made/powers/afoot.js` |
| Whom a bolt leaps to, how one flies (pure) | `made/powers/onFoot.js` |
| What he has, by what it does | `footPowers` in `src/runtime/powerSpace.js` |
| The limits | `footRules` in `src/runtime/space/age/footPowers.js`, `SPACE_POWERS` in `rules/numbers.js` |
| Where it meets the city | `made/doings/cityWalk.js` (`powers`), `CityWalk.jsx` (keys, screen) |
| Nothing hurts him; others go slower | `him.safe` in `made/law/watch.js`; `others` on `step` and `show` in `made/law/law.js` and `made/prison/createKeep.js` |
| The script that plays it | `scripts/space-age/city-life/powers.mjs` |

Another host does it as `cityWalk.js` does: `createWalkPowers({ made, walker, solid, has, rules, law })`, then `step`, `walks` instead of `walker.step`, `show`, and everybody else by `dt * pace`.

## When the first-person display joins

It has a hand and sounds of its own for lightning (`first/onMade.js`, `sounds.strikes`). `createAfoot`'s `bolt` is the same for both. If `gun.impact` and `gun.meets` are there (weapons on foot), bolts burn into the ground by themselves.
