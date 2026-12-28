# Exotic planets

**28 December 2026, thread "Add exotic planets to space", branch `claude/project-thread-3d7i1j` on `try/editor` `f104b4f3c`.** The owner, 16:25: "PLANETS are really boring too we need to add exotic PLANETS". Eight kinds are drawn. WAITS for the owner to pick; nothing is joined.

![The eight, near and from far](exotic-planets.jpg)

| | Kind | Near the Sun at | What it could do in play (a proposal, NOT built) |
| --- | --- | --- | --- |
| 1 | Eye world | Teegarden's Star b | The shore round its sea grows food all year, so people move there quickly |
| 2 | Diamond world | Van Maanen's Star II | Diamonds to mine and sell on Earth |
| 3 | Living light | Eta Cassiopeiae IV | Living seeds from the first colony on |
| 4 | Broken world | Sirius III | Metal lies open, so building and ships cost less there |
| 5 | Aurora world | Ross 248 IV | Power for its whole star |
| 6 | Twin worlds | 61 Cygni II | Two worlds to settle for one journey |
| 7 | Boiling giant | 51 Pegasi b | Fleets fill up with fuel from its tail |
| 8 | Giant with vast rings | Epsilon Eridani b | Ice and docks in the rings: ships are built quicker |

None would bring a limit. None tells the AI anything new. The numbers would go on the Rules & AI page.

## Built: looks only
- `src/Game/Space/world/exotic.js`: the eight, the eight worlds near the Sun picked by hand, and one world in nine farther out (where its kind of ground has an exotic one). Pure; from the world's key; nothing in a save. A world's kind, worth and place are untouched.
- `world/exoticGl.js`: what is drawn otherwise close by. Each kind has a program of its own, made when first looked at, so other worlds are drawn as before.
- `zoom/exoticOn.js`: the tail, the air between twins, and the small signs that tell one from far off. `zoom/sky.js`: the vast rings.
- An eye world always turns the same side to its star, so its light goes round with it when he drags it, and it doesn't turn by itself.

## Still to do after the pick
- Take out of `exotic.js` and `exoticGl.js` the kinds that weren't picked.
- Its name on the card, the notice, the strings.
- Broken world: regions lie over the hole. The second of the twins can only be looked at.
- A boiling giant is only at 51 Pegasi: the made-up stars have no giant that hot.
- The ground of an exotic world, seen from its own colony, is still that of an ordinary one.
- Not tried: the built game, Windows, a real graphics card, and how much slower each is than an ordinary world. The pictures come from the game's own map (`createZoom`), put on an empty page.
