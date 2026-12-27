# The space age: the Vault on the Moon (155)

**27 December 2026 · Helper Two · `claude/project-thread-gd8lma`.** Built on `space/age` `52db12f52` (going himself, the near stars and Nova Prime are in).

## For the owner
In Rise to Power there is a Vault under the Moon, and only you know of it. Its place is marked in gold on your Moon. Go there yourself with the Vault Ring and it opens: Bending Space and Warp One are yours that day, and you know which star Nova Prime is. Without the ring the door stays shut and waits for you. It is only in games begun from **Rise to Power 1.2**.

![The Moon's page](vault-page.webp)

![The door, shut and open](vault-door.webp)

## What changed
- `runtime/space/age/vault.js`: the rules and the part `vault`. `vaultSince(world, date)` is the day he opened it, which Nova Prime goes by. It takes the place of the stand-in.
- `Game/Space/VaultCard.jsx`, `vault.css`: its card on the Moon's page, with **Open it** when he stands there with the ring. A skip opens it by itself on the day he arrives.
- `skyScene.js`, `spaceView.js`, `Map/MoonLayer.jsx`, `useHisSpace.js`: the gold mark, on the Space screen's Moon and on the map's.
- `scripts/scenarios/rise-to-power.mjs`: a new game starts with `hisSpace.age.vault = { place, lng, lat, key }`. The scenario is **1.2** now, so new can be told from old.
- `advisor.md` 3.3: he knows the Vault is under the Moon, its ring is on his sheet by the name "Vault Ring", and he goes himself. In 3.6 I only made Nova Prime's line shorter, so that the rules are no longer than in 1.1.
- The notice `2026-12-space-age` has a page of it, `vault`. It says nothing of a star.

![On the map of the Moon](vault-map.webp)

![The notice](notice-vault.webp)

## Picks he may want otherwise
- **Where:** under Reiner Gamma (7.5° N, 59° W), a real pale swirl on the near side that nobody has fully explained.
- **He sees the place from the first day,** as the story has him knowing it. The ring is what has to be found.
- **The ring** is one of his own things, known by its exact name on his sheet. One he gave away, or that somebody else holds, doesn't open it. It goes on his finger as the door opens, and the First Ring stays on too.
- He still builds the ship. The Vault gives the two technologies, not a craft.

## Worth knowing
- His place in the story is still "Shackleton Crater, on the Moon", where ships land. That line is job 148's. The Vault is not in it.
- The AI writes the ring onto his sheet when Valeria's trail ends. If it gave the ring another name the door would not know it, and the ring can be renamed on his things. Not tried with a real AI.

## Tests
- Full suite, once, on the joined work: 16,069 tests, only the 23 known failures.
- `vault.test.js`: with the ring it opens the day he gets there, the same in one skip as in sixty; a week there and back within one skip is enough; without the ring it stays shut; a craft, a crew, a fleet and a base there find nothing; a game without a Vault has nothing of it; undone, it is shut again; Nova Prime is known from that day.
- Played: flew there on 6 January, skipped to 20 January and 3 February. It opened on 7 January. In everything the skips sent, "Reiner", "Warp One" and "Bending Space" are never there, and "Vault" only in a line of the ring's own powers that was there before.
- The new scenario imported and a game begun from it: the Vault is in it.
- The notice looked at wide and at phone width.
