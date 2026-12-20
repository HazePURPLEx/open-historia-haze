# Fate London Roboticist 6.2

20 December 2026 · Scenario update on `fix-advisor-integration`

## Play

Download [Fate-London-Roboticist-6.2-Scenario.zip](../../scenarios/Fate-London-Roboticist-6.2-Scenario.zip), import it intact through the scenario library and start a new game on **Fate: London, Roboticist 6.2**. 6.0 and 6.1 are unchanged beside it; a running save keeps what it started with.

## What changed from 6.1

Seraphina and Valeria get what Sophie has, approved by the owner (20 December, 14:28), so each has a page and a tab of her own under Women (see [the Mirrors plan](mirrors-plan.md)):

| | Seraphina (the Warlord's) | Valeria (the Architect's) |
| --- | --- | --- |
| What she craves | it rough and intense, as hard as she gives it back | being given orders by the one man who ever gave them to her |
| Her act (new in the Bedroom) | Rough | Under Orders |
| Recognition line | "You ended the world because I went soft. I didn't." | "Our child still calls you Mother." |
| Her secret | the war that built the empire, and the king who laughed at her | the iron queen who took one man's orders, and the night JAX was finished |
| At his disposal | Gaskell Group's men, aircraft and safe houses | what MI5 can quietly find out |
| Words in front of people | 7, soldiers' talk about rough sex | 7, briefing language about being ordered |
| Texts when she misses him | 7 | 7 |

Sophie: her recognition line ("The saint can come down from the balcony now."), marked as the one who picks women, and her three news lines and one text about her husband moved to lists used only while she is married to him.

Nothing else differs from 6.1: the world, chat and simulation rules, prompts, start form, map and images are the same.

## Checks

- Release archive SHA-256 `73aa59ce93d136cb30995804f5fd90fb4d3242c8cb5db5e067040bc4d6afcb1a`.
- Read with the game's ZIP reader, imported into an empty library and exported: every new field is kept, both acts are in the Bedroom. `src/runtime/roboticist62.test.js`.
- End to end on the real 6.2 world (no paid AI calls): two months of time skips for each Mirror in each state, what each chat is told, and mock replies through the real filing (recognition, a night with her act, picks): 68 of 68.
