# Superweapons in space

28 December 2026, thread "Create space superweapons", branch `claude/project-thread-cjojue`. The owner asked for a planet destroyer whose work is seen, a moon ship that houses people and moves, and several dozen more from science fiction ideas. The Sunderer and the Errant Moon came first. Of the other 36 the owner said (28 December): "just pick 10 random ones and develop them and over time we can include more". Of those ten **the Rookery and the Long Winter are built**; their looks were sent to the owner and had no answer when this was written. The other eight (the Falling Legion, the Comet Rain, the Long Stone, the Flare Hook, the Listening Dark, the Core Thief, the Mirror Shore, the Black Seed) wait for that answer.

## What a player has

- **The Sunderer**: a small satellite of four dark blades. They open round a glowing core, which fires one orange beam. It opens with Star Lances and 7 regions, is built at a star where people of the player's live, and moves from star to star. On the card of a world at its star: "Destroy this world", with the price and what is lost. On the first of a month, six months later, the world comes apart on the map, and a field of asteroids stays where it was, which Freighters can mine. "See it happen" on its card, or the picture in the news after a skip, plays it again.
- **The Errant Moon**: a moon built of steel, with a trench round its middle and one big dish. A colony that moves. It opens with Worldships and 10 regions; there is only one, unless that rule is deleted. It has room for a billion, never runs short, can be governed, built on, lived on and sent to any star he has seen.
- **The Rookery**: a carrier with one long hangar and swarms of robot craft. It opens with Fleet Mind, costs a quarter of a year of what space brings, and takes two years. It counts as 200 Cruisers: with the first of the player's armed fleets over a country while it is at the Sun (`aloft.js`), and against pirates at whatever star it stands (`raids.js`): they turn back, and a base of theirs at that star is taken the next day.
- **The Long Winter**: a shade of black leaves. It opens with Cool Skies, costs £25bn and takes a year. "Freeze this world" on the card of a world at its star hangs it there the same day; "Take it away" undoes it the same day. While it hangs, that world has no warmth (`shade` in its row, `green.js`): it stops turning green, and its colonies have the room, food and prices of a world that far back. Nobody dies of it by itself. What the world had come to is kept and comes back whole. It goes along when the shade is sent elsewhere or the world is destroyed.
- All are found on the galaxy's card (what each needs) and on a star's card (building and sending). Everybody gets out before a world is destroyed, unless that rule is deleted. The Earth can't be.
- **Every number is on the Rules & AI page**, under "Numbers the game keeps to" (`n-sunderer…`, `n-moon…`, `n-rookery…`, `n-winter…` in `rules/numbers.js`): whether each can be built, its price, years, regions, fuel, months, room, Cruisers, and how much less others like him.
- **The four limits**, as the owner was shown them on 28 December: "everybody gets out first" (`n-sunderer-out`) and "only one Errant Moon" (`n-moon-one`) can be deleted there. "Not the Earth" and "only the player has them" are said there in plain words, with the switches `n-sunderer` and `n-moon`, but can't be deleted by themselves: nothing exists yet for a game without the Earth, or for other countries with such weapons. Without `n-moon-one` no two are ever at one star, since a moon's place goes by its star.
- **The AI is told nothing of them** (`spaceLine.js`, `galaxyAdvisor.js` leave them out; `weapons.test.js` holds it). A frozen world is told of as the kind of world it then is, in the words there were before.
- **New limits with the two of 28 December**, for the owner to know: the Long Winter can't hang before the Earth, and only one hangs before a world at a time. Other countries' camps on a frozen world aren't changed by it: they have no farms or growth of their own in the game.

## Where it is

| | |
|---|---|
| Rules | `src/runtime/space/age/weapons.js`, `gone.js` (worlds that are no more) |
| Looks | `src/Game/Space/weapons/look/`: `satellite.js`, `strike.js` (the burst where the beam hits), `moonship.js`, `breaking.js` (one number, `part`, drives it) |
| On the map | `weapons/onMap.js` (what stands where, the film second by second), `weapons/drawNear.js`, and in `zoom/zoomView.js`: `breakUp`, `breakOn`, `weaponsDrawn` |
| Cards | `weapons/Weapons.jsx` |
| Still pictures | `public/space-age/works/sunderer.webp`, `moon.webp`: made again with `createWorkGl` of `works/real/card.js` at 368 by 168, twice as fine, when a look changes |

What to know before changing it: a destroyed world stays out of every list by `isGone`; the moon's place is `m:<star>`, so whatever is kept by place has to go along when it arrives (`arrived` in `weapons.js` moves its colony, governor, his report and the fleets there); the film holds the view far enough off for the ship to be seen beside the news (`roomFor`).

## The looks

The owner turned the first ones down on 28 December (a warship with a blue laser; a rocky moon with engines) and said yes to these the same day. Down on the Errant Moon the ground is still that of a moon: earth laid on its decks.

## Tried

In Chromium on a machine with no graphics card, in a game of 2066 and in a new one:

- Mars aimed at, a week skipped: it broke apart on the map and in the news, 242 million people went to a colony on the Moon, and the field stayed. Undo gave back the same save, byte for byte, twice; the same week skipped again came out the same.
- The Errant Moon governed and built on, sent to Tau Ceti, and that order taken back.
- Another number and a deleted switch on the Rules & AI page, then a new game: the galaxy's card and the research card followed both.
- Nothing of the weapons in the requests to the (pretend) AI during those skips.

People on an Ark to a world that is destroyed get out with the others; questions and finds about it are taken away; fuel is not paid back when a shot is called off, and the card says so.

The Rookery and the Long Winter: Mars, made green, frozen on the map and on its card, both weapons at the Sun on the map, their cards. Taking the shade away, sending it, pirates and wars only in tests.

Both on their way between two stars (a trip of seven months, the map near the stars and at the Sun): Space goes on being drawn, each on its road.

Not tried: a real graphics card, speed, Reduce motion on the screen, building one from the first day to the last in a played game (only in tests), phones.

![The Long Winter before Mars](pictures/long-winter-mars.jpg)
![The Rookery at the Sun](pictures/rookery-map.jpg)
![Mars comes apart, with the news beside it](pictures/mars-destroyed.webp)
![The Sunderer fires](pictures/laser.webp)
![What is left](pictures/field-left.webp)
![The Errant Moon](pictures/moon-ship.webp)
![In a new game](pictures/new-game.webp)
![Star Lances on the space tree](pictures/research.webp)
![Its numbers on the Rules & AI page](pictures/rules-page.webp)
