# Superweapons in space: the Sunderer and the Errant Moon

28 December 2026, thread "Create space superweapons", branch `claude/project-thread-cjojue`. The owner asked for a planet destroyer whose work is seen, a moon ship that houses people and moves, and several dozen more from science fiction ideas. The first two are built. **The other 36 are not, and wait for the owner's yes.**

## What a player has

- **The Sunderer**: a small grey warship with one blue laser. It opens with Star Lances and 7 regions, is built at a star where people of the player's live, and moves from star to star. On the card of a world at its star: "Destroy this world", with the price and what is lost. On the first of a month, six months later, the world comes apart on the map, and a field of asteroids stays where it was, which Freighters can mine. "See it happen" on its card, or the picture in the news after a skip, plays it again.
- **The Errant Moon**: a colony that moves. It opens with Worldships and 10 regions; there is only one. It has room for a billion, never runs short, can be governed, built on, lived on and sent to any star he has seen.
- Both are found on the galaxy's card (what each needs) and on a star's card (building and sending). Everybody gets out before a world is destroyed. The Earth can't be.
- **Every number is on the Rules & AI page**, under "Numbers the game keeps to" (`n-sunderer…`, `n-moon…` in `rules/numbers.js`): whether each can be built, its price, years, regions, fuel, months, room, Cruisers, and how much less others like him.
- **The AI is told nothing of them** (`spaceLine.js`, `galaxyAdvisor.js` leave them out; `weapons.test.js` holds it).

## Where it is

| | |
|---|---|
| Rules | `src/runtime/space/age/weapons.js`, `gone.js` (worlds that are no more) |
| Looks | `src/Game/Space/weapons/look/`: `laserShip.js`, `moonship.js`, `breaking.js` (one number, `part`, drives it) |
| On the map | `weapons/onMap.js` (what stands where, the film second by second), `weapons/drawNear.js`, and in `zoom/zoomView.js`: `breakUp`, `breakOn`, `weaponsDrawn` |
| Cards | `weapons/Weapons.jsx` |
| Still pictures | `public/space-age/works/sunderer.webp`, `moon.webp`: made again with `createWorkGl` of `works/real/card.js` at 368 by 168, twice as fine, when a look changes |

What to know before changing it: a destroyed world stays out of every list by `isGone`; the moon's place is `m:<star>`, so whatever is kept by place has to go along when it arrives (`arrived` in `weapons.js` moves its colony, governor, his report and the fleets there); the film holds the view far enough off for the ship to be seen beside the news (`roomFor`).

## Tried

In Chromium on a machine with no graphics card, in a game of 2066 and in a new one:

- Mars aimed at, a week skipped: it broke apart on the map and in the news, 242 million people went to a colony on the Moon, and the field stayed. Undo gave back the same save, byte for byte, twice; the same week skipped again came out the same.
- The Errant Moon governed and built on, sent to Tau Ceti, and that order taken back.
- Another number and a deleted switch on the Rules & AI page, then a new game: the galaxy's card and the research card followed both.
- Nothing of the weapons in the requests to the (pretend) AI during those skips.

People on an Ark to a world that is destroyed get out with the others; questions and finds about it are taken away; fuel is not paid back when a shot is called off, and the card says so.

Not tried: Firefox, a real graphics card, speed, Reduce motion on the screen, building one from the first day to the last in a played game (only in tests), a ship under way between stars without gates, phones.

![Mars comes apart, with the news beside it](pictures/mars-destroyed.webp)
![The Sunderer fires](pictures/laser.webp)
![What is left](pictures/field-left.webp)
![The Errant Moon](pictures/moon-ship.webp)
![In a new game](pictures/new-game.webp)
![Star Lances on the space tree](pictures/research.webp)
![Its numbers on the Rules & AI page](pictures/rules-page.webp)
