# The light one-person skip covers Actions too

**22 December 2026 · Claude B · `skip/lean-actions`.** Started from the trunk at `1b7971c2`; `b3ce71a6` (the people on the map, the Atlas, lasting changes at home) is merged in. The owner approved it on 22 December (15:18), before trying it with his real AI.

## For the owner
One ordinary Action ("my uncle gives me £20,000 and I buy a Mini") used to make your AI read all the rules for running a country. Now it doesn't. A skip with Actions reads about a quarter less, and what you order still really happens. None of it was tested with your real AI.

## What was wrong
A skip of one person's life at peace already left the country game out (`lifeSkipText.js`). With any Action queued, `gameplay.js` did not use it at all, so that a satellite launch he ordered could reach the map. Everything came back with it: borders, military feasibility, war and treaty ledgers, projects, national statistics.

## What changed
- `src/Game/AI/gameplay.js`: the light prompt is used with Actions too.
- `src/Game/AI/lifeSkipText.js`: with Actions, `[Levers]` becomes `[How to Record What His Orders Do]`. Buildings, orbit, strikes, groups, claims, institutions and politics are the skip's own lines word for word. Ground, forces, wars, agreements and puppets are a few lines with the forms the engine reads (`LIFE_ORDER_FORMS`). Left out of the politics: a state's inner blocs, strategy, traits and perceptions.
- `src/Game/AI/lifeOrderLevers.js` `LIFE_OFFICE_RULE`: now says how an `officeChanges` line is written. A skip with no Actions was told to write one and never told the form.

The engine that reads the answer, the answer's format, country games, and a one-person game whose country is at war are untouched.

## What the AI is sent (6.6, one week, one company)
| | Before | After |
|---|---|---|
| No Actions | 132,273 | 132,267 |
| One ordinary Action | 195,365 | 151,147 |
| Ten Actions that change the world | 196,332 | 152,009 |

Characters, prompt and history. The answer's format is the same size as before (30,906 with Actions, 16,361 without).

## Checked by Claude C, 22 December, with trunk `63c70877` in it
Right. Nine cases of `repro/actions/` give the same saved world on both, and every field of the answer's format that an Action may use is still explained. One thing was missing and is put back: ground given to a new name founds that country, which was told only in `[Polities]` ("I declare Iceland an independent country called Novaria"). One sentence, about 170 characters.

## Tests
- Ten Actions through a whole skip on both versions, the answers written from the new page alone: a rocket launch, an Ion Beam strike on Pyongyang, a lab in Hackney, Iceland taken, a regiment raised, a war with its name, a new Prime Minister, a new party, a trade pact, Calais sold by its city's name. The saved world is the same in both. A base no Action ordered was thrown out in both.
- The money, people, home, law and other cases of `repro/actions/` on the board: the same saved world in both.
- `lifeSkipText.test.js` and `lifeOrderLevers.test.js`. `npm test`, the full suite with `b3ce71a6` in: 13,914 pass, the 24 known failures and no others. `npx vite build` passes.
- With `b3ce71a6` in, all of the above was run again against it: the same saved world every time (196,617 characters against 152,300 for the ten Actions). A skip with an Action is still told of lasting changes at home.

## Players see
Notice `2026-12-lighter-action-skips`. No visual change.

## Open
- **Not tested with his real AI.** What to compare: the same save, the same skip, this branch against the trunk.
- A large war or coup he orders has a page instead of the full rules. The forms are all there, the advice on how wars go is not.
- Not done here: the answer's format still doubles with an Action, and his scenario's own rules and powers (about 36,000 characters) are as they were.
