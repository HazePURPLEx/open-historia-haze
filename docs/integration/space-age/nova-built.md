# Nova Prime (job 156): the report

![Nova Prime from space, with the three places](nova-from-space.webp)
![The headland, where the Warlord stood](nova-headland.webp)

**Who sees it:** only somebody who has been in the Vault, so only in games of Rise to Power begun after this. Then "Nova Prime" stands at the end of the row of places in Space.

**Nothing announces it.** The plan says that before the Vault nothing in the game or the story may say there is a way. So there is no update notice for it: one would give it away to every player who opens the game.

## What is there

| File | What it is |
|---|---|
| `src/runtime/space/age/novaWorld.js` | Its star and world, and the three places. Not on the list of the forty stars. |
| `src/runtime/space/age/nova.js` | `knowsNova`, `novaOn` (everything a page shows), `withNovaCapital`. |
| `src/Game/Space/NovaPage.jsx` | Its page. |
| `src/Game/Space/ground/novaLand.js`, `marks.js` | The headland, the river and the bay, and what stands in each. |
| `public/nova/` | Its maps, about 760 kB, fetched when it is first looked at. Made with [look/nova.c](look/nova.c). |

## Choices made (the owner was asleep; all easy to change)

- **What he left there** is mine: a sword in the rock (Warlord), seven columns in a ring (Architect), a doorway on the beach with no door (Paragon).
- **He can look at the three places from the day he knows the way,** "as you remember it". Being there takes a ship of his, or a city.
- **A scene with a Mirror:** "Be here with Seraphina" opens the scene screen's own picker, with the place filled in. Only where she is his again, and only in the place of her own life. No scene file is changed.
- **An Ark founds a city there** as at any other star. The world is a second Earth from the first: no domes, ten times the room, nothing to pay to keep it.
- **The capital:** once people live there. Ships can then be built there without a Shipyard. He can take it back.
- **Rule 3.6 of Rise to Power** now says there is no way there until he has been in the Vault, never to hint at one before, and that going is his choice. It is 63 characters longer, and is sent only when its words come up, as before.

## For the other parts

- `src/runtime/space/age/vault.js` here is **a stand-in** for job 155's: its `vaultSince` takes its place, and the scenario is built again by whoever is joined second.
- A star map leaves it out by itself (`STARS` does not have it). `hisStars` has a row for it, `nova`, from the day he knows of it.

## Checked

- `nova.test.js`: with no Vault, an unopened one, and one opened a day later, nothing gives it away: no page, no row, no order, no gate. The way there takes about 10 years by Warp One, a year by Warp Two, five weeks by Warp Three. The capital can be made and taken back.
- `ground.test.js`: each of the three marks stands on dry ground.
- In the built game at 1366×768, with a prepared save and the stand-in for the Vault: the page, sending an Ark, the headland, and the scene picker opening with Seraphina, the place and "Warlord" filled in. It asked for his date of birth first, as it does for any scene.
- **What the AI is sent:** two skips of 30 days with the mock AI, with no space age and with a city and the capital on Nova Prime. The first requests were identical. In the second, only the figure of his money differed, and the name is nowhere in them. A scene he begins there does send the place, as every scene does.

## Not checked

- The river and the bay in the built game: only on the test page.
- A scene there played through. The picker was opened and no further.
- The page at 1920×1080.
- Frames a second on a real graphics card.
- With the real Vault, which was not there yet.
