# Open bugs, 24 December

**24 December 2026 · Claude B (new) · `fix/open-bugs`.** Built on `try/editor` (`4800197a4`).

## For the owner

What you learn during a skip now sits on its own day among the events. Undoing a first meeting gives that person back. The scene maker's first screen shows the new people, and his hair no longer ends in a hard line. Influence (B-108) waits for your yes: nothing of it is changed.

## What changed

- **Somebody he found, once met** (`d1c80e1a1` from `join/nights`): put by with their card, so an Undo of the meeting brings them back; a real person is one by any name. `foundPeople.js`, one line of `gameplay.js`.
- **B-100:** a breakthrough's event goes in by its day (`placeByDay`, `intervene.js`), before what the game adds at the end. It is not in Intervene's journal, as it is made again when the kept events are applied. The journal has `own` now: where each was shown, its date and title. Intervene's count goes by all that was shown, and stopping at one stops on the day he learned it. A journal from before has no `own` and works as it did.
- **The maker's first screen:** Talk, Hug, Dance and Kiss taken again. ![](first-screen.jpg)
- **His hairline, all seven styles.** The hair stood half a centimetre off the skin at its edge and the scalp was drawn in under it. Each style now lies down on the skin there, thins out strand by strand, and its colour fades into the skin (`materials.js`, `people.js`; the numbers are in the hair's own files, made by `tools/soft-hairline.py` on `maker/open-bugs`). Her hair is drawn as it was. Before, above; now, below: ![](hairline.jpg)

## Tests

- A 30-day skip with research running and a stand-in AI, on a new 6.5 game, then Intervene after one, two and three events and at the end; and once with what he learned as the very first event. In order each time, found once each time.
- The tests of what was touched: 647 pass, none fail. Not the full suite, not the build.
- **AI requests:** the prompts are not touched. The events told to the next skip are the same ones, in the order of their days.

## Players see

The notice `2026-12-in-its-place`.

## Open

- **B-108** waits on his yes to the numbers.
- Seen in the maker by itself, not in the full game.
- The buzz cut is still a little rough beside the ear.
- Still of the old people, and not asked for: the little pictures of clothes and hair, and the three ready-made women (`wear-*.webp`, `extras.webp`, `cast-*.webp`).
