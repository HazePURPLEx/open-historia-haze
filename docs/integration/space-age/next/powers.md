# Fate powers in space, step 1

Branch `claude/project-thread-f2oy74`, from `try/editor` `f8165293a`. 29 December 2026.

The owner said yes to powers working in space (29 December, 08:52) and to this step with its limits (10:41).

## What it does

| Power (Rise to Power) | In space |
|---|---|
| Teleportation | "Teleport there" on the card of a world, a colony or a station, "Teleport home" on the Earth's. The same day, from anywhere, also under way, with whoever he picks. In words too: `POWER > Teleportation: to Mars` |
| Mend | "Heal her" on the card of somebody hurt in his crew, or by name in words |
| New Face | While he goes by one of his identities every station lets him in, and police put no price on his head |
| Kinetic Engine | He counts as a pilot and a gunner aboard the ship he flies, beside the crew |
| Master Roboticist | The same as an engineer: the ship mends quicker |
| Past Lives | Fleets that fight beside him do more harm: his own, and another people's whose side he takes |
| Fortune Thread | In a battle his fleets fight without him chance never goes against him; police look through his ship less often |
| Magnetism | A people he has met thinks better of him once he comes to its star himself |

A power switched off does nothing up there. Before this, using Teleportation "to Mars" only wrote it in the calendar: the game still had him on the Earth.

## Every limit, all on the Rules & AI page, "Fate powers in space"

| Rule | Usual | Deleted |
|---|---|---|
| `fp-been` | only to worlds he has stood on, and the Earth | to any world |
| `fp-ship` | his own ship stays where it is | it comes with him |
| `fp-loads` | police still take banned loads behind another face | they don't look |
| `fp-police` | police look 2 times less often with luck | never |
| `fp-liked`, `fp-liked-low` | 5 of 100, or 2 with the power set lower | nothing |
| `fp-liked-years` | 5 years, once at a time | for good |
| `fp-skill` | counts as skill 100 | he doesn't count |
| `fp-lead` | 15% more harm, unless an admiral does better | nothing |

A station that doesn't let him in doesn't by teleport either (New Face changes that).

## How it is built

- A power has a field `space` (`src/runtime/powerSpace.js`): picked on its page ("What it does in space") or given by the scenario. Left empty it follows `act`, what the game does of it on the Earth. **No power is known by its name.** Rise to Power gives four of its powers theirs (`scripts/scenarios/rise-to-power.mjs`), Fate three.
- `src/runtime/space/age/teleport.js`: being there at once, by press and in words. Words count only where all of them are the exact name of a world, a colony, a base or a station; anything else is as before. Where it can't be, the Advisor's box says why, keeps the words and sends nothing.
- `src/runtime/space/age/shipStays.js`: `age.pilot.stays { place, due }`, where the ship was left. `fliesRound` is "" while it is elsewhere, `shipIsAt` says where it is. **New code that needs his own ship at hand asks `shipWithHim`.**
- The rest are a few words each where the sums are: `crewed.js` (`helpOf`, `himAboard`, `withCrewHealed`), `battles.js` (`forceOf`, `bySum`), `stations.js` (`letsIn`), `police.js`, `him.js` (`withLiked`).

**The AI is told nothing new.** The new field is in none of its texts (tested, word for word). A game in which he is on Mars says so to the AI as it always did, by his calendar.

## Left as it is

- A game begun before this has Teleportation, Mend, New Face and Master Roboticist at once. The other four need the pick on their page.
- All his own ships stay together: buying a new one brings those left elsewhere to him.
- Typing a place on the Earth while he is up there writes it in the calendar, as before, and doesn't bring him down. "Home" does.
- At joining: Rise to Power's file has changed, so `community.json` needs the link of the new one, as each time.

Played in the built game: teleporting there and home, the ship left behind, healing, typed use, taking it back, another face at a station, a flight and a battle, going home with the Earth stopped. Pictures: `/mnt/project-files/space-age/fate-powers/`. What he didn't ask for: `/mnt/project-files/versions/fate-powers-in-space-unasked.md`.

Tests: `node --test src/runtime/space/age/hisPowers.test.js`.
