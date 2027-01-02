# Life in the great swamp

Three animals for the great swamp (`p:delta-pavonis:3`), on the Fate Engine. Trial only: nothing of the game uses it yet. It waits for the owner's yes to the rules below.

- `src/Game/Space/made/beasts/`: `swamp.js` holds every number; `minds.js` how they behave (pure, no drawing); `bodies.js` what each is built like, grown by `made/creatures/grow.js`, with the mushroom caps, the lampkin's lamp and the mirelurk's throat added; `alive.js` how a body moves, swims, bites, falls, and what a shot meets; `growWorker.js` grows them beside the page (2 to 4 seconds a kind, once); `voices.js` their sounds; `suit.js` the suit as agreed with `made/finds/suit.js`, to be replaced by that one when both join; `beasts.js` puts it together (`createBeasts`).
- `src/Game/Space/made/creatures/`, `scripts/space-age/creatures/`, `docs/integration/worlds/creatures.md` and the change in `life/wild/gait.js` are copies from `claude/project-thread-9oxf28`, unchanged: take them from there when joining.
- `scripts/space-age/made-worlds/`: `beasts.mjs` takes pictures in the swamp, `beastSheet.mjs` before plain grey, `beastBuild.mjs <file.html> <picture.jpg>` makes the trial page.

## Rules
- **Reedwalker**: three herds of six, health 120. Runs from whoever comes within 14 m walking or 34 m running (less when he stands still, a quarter more at night), from shots within 140 m and from hunters.
- **Mirelurk**: health 170. By day three, alone, in the water, after whoever is in it or beside it. By night three pairs, on land too, and they see further. Opens its jaws 0.55 s before it bites. A bite takes 22 of 100 of the suit. 70 harm drives it off for 12 s. Hunts reedwalkers and comes to dead animals.
- **Lampkin**: two groups of three, health 40. Follows him, comes close when he stands still. Its light goes out when a hunter is near.
- The suit mends after 4 s without a bite, from empty to whole in 9 s. When it gives out he wakes where he landed and loses nothing.
- Nothing is saved and the AI is told nothing.

## Picked without being asked
Names, looks, sounds, all numbers, and the short tips on the trial page.

## Not done
Studying, taming, selling or bringing home; the giant; joining the game and its update notice; speed on a real graphics card was not measured.
