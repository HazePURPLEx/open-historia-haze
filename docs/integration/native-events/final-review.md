# Roboticist 6.5 event cards

**21 December 2026 · Integrator · `native-events/roboticist-65-integration` · [99ca0d5a](https://github.com/HazePURPLEx/open-historia-haze/commit/99ca0d5ad800b9bb6f7aae1a7aefd27c914015b6)**

Built on `fix-advisor-integration` at `d1735f67`. The merge includes integration `427506e4` with core `dadde6fe`, effects `9b14d775` and cards `2c720ea2`, plus the character description correction `433c15f3`.

## For the owner

All 13 events have paths from the game into the cards. Click the buttons in the Advisor or timeline to make a choice. The saved choice appears in both places. The character description no longer contradicts how looks can sway decisions.

## What changed

- The owner kept 13 events and approved local simulation where appropriate. Events 6 and 9 stay removed. Each choice sends the occurrence and option IDs only.
- The host tracks active research days and resumes after the setting has been off. A click waiting for a skip checks the active save, date and setting again. A diary reminder is private and lasts through the day it names.
- A working scientist already known to the player can answer a review request. The local rule gives an eligible colleague a seeded 75% chance to agree the next day. The feedback card can follow a day later. The Talent Eye needs an existing adult contact and a recorded skill.
- A completed public demo can attract a known investor with a current or accepted offer. It books a meeting only. A published interview can lead to another call from the same news desk.
- A dinner invitation needs an established, dated relationship between eligible adults and a free evening. Attraction alone cannot create one.
- Public shows can produce a photo or anonymous footage. The witness needs a previous civilian showing of the same build and mark, a matching diary meeting at that venue, footage under cover and a choice to monitor the story. The link stays private.
- The July comparison uses a settled 13 July government record. A later landing cannot supply a missing checkpoint. Missing vote or office evidence remains unresolved. No government is changed by a card.

## Tests

- 249 passed across the native engine, 6.5, life and unseen events, recorded changes, rewind, skip consistency, powers, scripted events, Advisor routing, settings, notices, English catalog and style checks. Another 64 passed across Advisor memory, folded skips and schema budgets. The final repeat of 22 UI checks also passed.
- The four standalone verifiers passed. They covered 13 definitions, 35 options, stale and duplicate rejection, diary reload, government comparisons and a 30-day replay. The benchmark planned 52,000 weekly opportunities with no writes or AI calls.
- Chromium loaded the real Advisor and timeline panels in a local Vite harness against a disposable 6.5 save using the game store. At 1230×870 and 390×844 both panels showed the same event. Two rapid button clicks made one world write and one booking. Reopening showed a resolved card. A separate nine-card fixture scrolled within the Advisor. The next mock skip completed the booking and produced the cold-start card.
- The production build used `NODE_OPTIONS=--max-old-space-size=6144 npm run build`. The default Node heap ran out of space.

### AI budget

Mock provider only. The control and enabled runs used the same campaign and research. After choosing a test, the control was given the identical ordinary diary plan to isolate the cost of native state. Each skip sent one request, each Advisor turn sent one, and choosing a card sent none. Prompt, history and schema hashes matched in each comparison. Summary prompts were built separately with the same public events and no provider request.

| Comparison | Matching prompt SHA-256 prefix | Characters |
|---|---|---:|
| First seven days | `593cbc2910e5d2c6` | 103242 |
| Second seven days | `df0dc86e64da0105` | 104146 |
| Advisor with a pending card | `5b0802c6d941241c` | 170644 |
| Advisor with the booking | `e4e709cedf3611b5` | 170694 |
| Skip with the booking | `8d9b5fcbfab088c5` | 107262 |
| History summary before booking | `e1fac18453ac598b` | 8173 |
| History summary after the third skip | `d9ef25ea7f1e23af` | 8697 |

Private cards added zero prompt text in these comparisons. A real change such as a diary booking still appears through the game's existing records.

## Players see

The [update notice](screens/saved-notice.png) is `2026-12-event-cards`. Event cards can be disabled under Personal screens. The earlier [card previews](screens/cards-desktop.png) remain available. The new browser checks used disposable saves. Gameplay screenshots are omitted from this report.

## Open

The full repository suite was not repeated. The previous checkpoint reported 24 known failures. The map archives and packaged Electron app were outside the panel checks. No paid models were used. The review model and reasoning setting could not be independently confirmed.
