# Astra 3 — Liss city bug hunt

Reviewed `claude/project-thread-qezx2r` at [2ca773f](https://github.com/HazePURPLEx/open-historia-haze/commit/2ca773f787fa39ba5fac3f912e6d9196607b53cc). All line numbers refer to that revision. This report contains ten findings, ordered by impact. No game code changed.

## Failing tests and reruns

The full `npm test` run recorded **2,072 failures** in 20,168 tests. Storage limits required a partial checkout of assets and tools. These figures describe that run and cannot establish the failure count for a complete checkout.

| Failing group | Count | Follow-up |
| --- | ---: | --- |
| SceneMaker | 2,013 | Missing assets and tools affected this group. The log contained 1,856 missing-file errors for SceneMaker assets. The group was not fully rerun. |
| Language packs, institution translations and English catalog | 24 | 22 language packs, one institution coverage check and one check reporting 58 uncatalogued strings. |
| Desktop log and network | 9 | One desktop log check and eight networking checks failed. |
| Town lookup, political maps, other worlds, import counter and build ID | 15 | All affected test files passed after restoring the missing inputs. |
| Music, embedding model and strategy planner | 7 | Three music checks, three model checks and one planner test file. The checkout lacked some inputs, including the planner tool. |
| Multiplayer projection, rules and skip | 4 | One world-key classification check, two rules checks and one skip prompt check failed. |

| Run | Passed | Failed | Skipped | TODO |
| --- | ---: | ---: | ---: | ---: |
| Full npm test, before targeted reruns | 18,092 | 2,072 | 2 | 2 |
| Made worlds, city goods and crimes | 253 | 0 | 1 | 0 |
| Law with the optional simulation enabled | 9 | 0 | 0 | 0 |

The focused run used `node --test "src/Game/Space/made/**/*.test.js" src/runtime/space/age/{cityGoods,crimes}.test.js`. The separate run used `LAW_PLAYS=2 node --test src/Game/Space/made/law/law.test.js`. No focused test failed. The additional reproductions below exercised cases outside those tests.

## Findings

Paths beginning with `doings/`, `law/`, `crowd/` or `worlds/`, and `kitShips.js`, are relative to `src/Game/Space/made/`.

### 1. A new rifle can behave like a confiscated sword

**Blocks combat · Confirmed in game logic with rendering and audio stubbed**

`law/gun.js:19,50`, `src/runtime/character.js:512–525,655`, `src/runtime/space/age/crimes.js:60`

1. Start with no numbered inventory items. Buy a Winged sword and take it in hand.
2. Hurt somebody and get caught at step two. The sword is confiscated.
3. Buy a Reef rifle before buying anything else and equip it.

Both purchases received the ID `item-1`. The new inventory item had kind `rifle`, but the active shooter still had kind `blade`. The cache survives confiscation and looks up weapons by reusable ID alone. The rifle should fire as a rifle.

**Smallest fix** — Replace the cached shooter when its kind differs from the equipped item's kind. Discard entries for confiscated items to prevent a replacement of the same kind inheriting old weapon state.

### 2. Release after arrest aboard a train returns the player to the train

**Blocks normal release · High confidence · Ran surrender and movement separately, read the UI connection**

`doings/CityWalk.jsx:104–106`, `doings/cityWalk.js:41–42,67`, `law/law.js:33`

1. Become wanted at step one near the Square and board a train.
2. Press H early in the ride. Stay aboard past the Market until surrender finishes.
3. Press Go on while the ride is still active.

The release handler moves the player to the release point without clearing the ride. In the movement test the release point was at z = −47. The next update put the player back at z = −710.58. The player should remain on foot at the release point.

**Smallest fix** — Before moving a caught player, clear pending boarding and the active ride, and notify the law that the player is off the train. Keep ordinary escape handling separate.

### 3. Repeated warnings recruit extra guards for a single shot

**Can overwhelm the player · Confirmed in the law simulation**

`law/watch.js:23,52–54,83–84`

1. Stand in view of pedestrians away from the high person's escort.
2. Draw a weapon for 0.25 seconds and put it away for 0.35 seconds. Repeat eight times.
3. Fire once before the warning guards leave.

The simulation activated eight guards at step one. Each warning recruits another guard and restarts the dismissal timer. Escalation activates every retained guard. The configured step-one response is two guards.

**Smallest fix** — Reuse the existing warning guard until dismissed, or release that guard when the warning clears.

### 4. Boarding leaves guards active outside the law's register

**Can expose the player to extra guards · High confidence · Ran the guard simulation and read the boarding path**

`law/watch.js:37–46,51–54,75`, `law/law.js:33`, `doings/cityWalk.js:45`

1. Fire a witnessed shot, then allow two guards to respond.
2. Board as a train begins its stop, with several seconds before departure.
3. Remain near the original platform for three seconds.

Boarding clears the guard map while the crowd still runs the old guards' control callbacks. In the simulation, two guards remained under control immediately after the map emptied. Three seconds later there were four controlled guards and only two registered. Guards left behind should stop pursuing the player before replacements are recruited.

**Smallest fix** — Release each controlled guard through `mind.free()` before clearing the map in `jumped()`, as the end-of-pursuit cleanup already does.

### 5. A replacement pedestrian inherits the previous pedestrian's wounds

**Can cause an unintended kill and a higher wanted step · Confirmed in the crowd and law simulation**

`law/watch.js:68–69`, `crowd/mind.js:64–69`, `crowd/alarm.js:13`

1. Deal 80 damage to a healthy pedestrian.
2. Teleport elsewhere so the crowd is repopulated. In the simulation, follow the reused crowd entry through `mind.comes()`.
3. Deal 20 damage to the replacement pedestrian.

The replacement started with 20 health and died. A newly populated pedestrian should begin with full health.

**Smallest fix** — Clear the stored injury when a crowd entry is assigned to a new pedestrian. Preserve it when the same pedestrian merely changes behaviour.

### 6. The train prompt advertises the Pools but drops the player at the Market

**Interrupts travel · Confirmed in Chromium and the movement test**

`doings/cityWalk.js:52–53,67,78`, `doings/CityWalk.jsx:141`, `doings/ride.js:21`

1. Board at the Square and stay aboard when the train reaches the Market.
2. While stationary, wait for the prompt “Get off there” with “Next: The pools, in 24 s”.
3. Press E.

The ride ended immediately at the Market, around z = −414.5. The prompt had already advanced to the Pools. The player should get off at the advertised station.

**Smallest fix** — Record the requested station ID and disembark when that station is reached. Preserve mandatory exit at the terminus.

### 7. The player can walk through parked spacecraft

**Visible collision failure · Confirmed by the walking scan**

`worlds/liss-city.js:36–37`, `kitShips.js:124–125`

1. Walk to the space port and approach the central pad around (0, 128).
2. Walk into the parked Ray. Repeat at the Pearl near (118, 146).
3. For the automated reproduction, run `node scripts/space-age/city-life/solid.mjs port`.

The scan found 8,182 reachable grid positions intersecting parked spacecraft, including 6,262 for Rays and 1,920 for the Pearl. Both ship shapes declare zero collision geometry. The parked hulls should stop a pedestrian.

**Smallest fix** — Add collision shapes for the parked versions covering the parts of the hull at pedestrian height.

### 8. The weapon indicator stays equipped after boarding

**Misleading controls · Confirmed in Chromium**

`law/law.js:33`, `doings/CityWalk.jsx:98–103`, `law/LawScreen.jsx:28`

1. Draw the pistol with 1.
2. Board a train.
3. Check the weapon indicator while aboard.

The active gun ID became empty, but the interface still highlighted the pistol and said “1 puts it away”. The display should show that the weapon has been put away.

**Smallest fix** — Clear the UI's selected weapon and its current reference when boarding clears the gun, as surrender already does.

### 9. A price increase can make an unaffordable item look affordable

**Misleading purchase information · Confirmed in payment and formatting logic**

`doings/CityWalk.jsx:27,50–54,124`, `src/runtime/space/coins.js:16`, `src/runtime/space/age/credits.js:36–39`

1. Start with 100.1 credits and pay a step-one fine of 100 credits.
2. While the price increase applies, look at Moon foam.
3. Compare the price and balance, then attempt to buy it.

The balance is 0.100 credits and the adjusted price is 0.105. Both display as 0.1. The payment routine correctly refused the sale but returned “That costs 0.1 cr, and you have 0.1 cr.” The player should see why the balance falls short.

**Smallest fix** — Show up to three decimal places for city prices and available funds when rounding would hide a difference. Use the same formatting in payment errors.

### 10. Buying into a full stack deducts credits without adding an item

**Loses money at an extreme inventory limit · Confirmed in purchase logic**

`src/runtime/space/age/cityGoods.js:68–71`, `src/runtime/shop.js:54–60`, `src/runtime/character.js:301`

1. Use a character with a stack of 1,000,000 Winged swords and 100 credits.
2. Buy another Winged sword from the same seller.

The balance fell to 98.8 credits and the transaction reported success. Inventory normalisation clipped the resulting quantity back to 1,000,000. The purchase should fail without charging when the extra item cannot be retained.

**Smallest fix** — Check the stack limit before payment or return the unchanged world if the inventory update cannot add the requested quantity.

## Additional checks and limits

- Two successive purchases charged twice and gave two items. A second purchase after spending the exact available balance was refused. These were sequential game-logic checks. Rapid physical key presses were not verified.
- The walking scan covered all ten areas and found zero reachable positions from which the player could not get back. Besides the port, it flagged nine shop positions and three tree positions. Those smaller overlaps were not verified as player-visible faults.
- The trial page keeps the world in memory for the lifetime of the page, as documented in `scripts/space-age/city-life/try.jsx:1–2,33–35`. Persistent loading during a pursuit, ride or purchase could not be tested there.
- The guard accumulation and inherited pedestrian injuries were reproduced. No additional unbounded growth was confirmed.
- The Chromium run stopped responding after the train checks. The purchase and confiscation reproductions used game logic. The movement tests used the city's own movement code with rendering stubbed.
