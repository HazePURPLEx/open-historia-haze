# Actions that take a place always take it, and the old war engine off

**Piece 1 of [the one plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/THE-PLAN.md), Claude C's half. BUGS.md B-48 and B-50. 22 December 2026.**

| What changed | Where |
|---|---|
| An event that carries out one of his Actions takes what it takes, however far the taker's troops stand. What the story takes by itself is counted as before | `storyMarch.js`, `frontTurn.js` (the ground of a battlefield, and `capture` on its moment). One question for both: `answersOrder` in `hisOwnDoing.js` |
| A town the map doesn't have, in a country of three regions or fewer, no longer hands over all of it. The country's own name, or no place at all, still does | `namesWholeCountry` in `territoryTransferScope.js` |
| A reason for land changing hands that isn't on the list ("liberation") goes, and the change stays. The schema used to throw away the whole change, so a city he freed stayed taken | `settleTerritoryBasis` in `answerImpactOps.js` |
| Fronts are off in Roboticist 6.6: one word of its `scenario.json`, `battlefields` | `scenarios/Fate-London-Roboticist-6.6-Scenario.zip` |

**Played with a stand-in AI, whole skips of a fresh 6.6 game** (Germany goes to war with Poland; an Action takes Warsaw; another frees it):

| | Before | Now, fronts off | Now, fronts on |
|---|---|---|---|
| His Action takes Warsaw | refused | Germany's | Germany's |
| His Action frees it, by "liberation" | the map doesn't move | Poland's | Poland's |
| "Iraq takes Al Jahrah" | all of Kuwait, and the war is over | Kuwait keeps its land, the war goes on | the same code |
| Fronts turned off in the middle of the war | | the game opens, the war goes on, his next Action lands | |

**What the AI is sent:** the same with fronts on or off (142,296 characters in the first skip of this test, both ways), as Britain is at peace.

**Worth knowing.** With fronts on, a place his Action takes can be won back by the other side's troops on a later day. And in a one-person game only his own Actions move the map: a city that falls in the
world's news still doesn't change hands on it (`lifeOrderLevers.js`, on purpose). The war that plays out by itself is what changes that.

**A game already going** keeps its own copy of the scenario, so its fronts stay on till he turns them off: the game's ⋮, Edit, Features, Wars, Fronts, Off, Save. The rest works in it at once.

![The notice](notice-desktop.webp) ![On a phone](notice-phone.webp) ![Where the switch is](fronts-switch.webp)
