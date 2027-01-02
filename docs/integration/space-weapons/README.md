# Superweapons in space

28 December 2026, thread "Create space superweapons", branch `claude/project-thread-cjojue`. The owner asked for a planet destroyer whose work is seen, a moon ship that houses people and moves, and several dozen more from science fiction ideas. The Sunderer and the Errant Moon came first. Of the other 36 the owner said (28 December): "just pick 10 random ones and develop them and over time we can include more". **All ten are built.** The owner said yes to the looks and limits of the first two of them (the Rookery, the Long Winter) and that the other eight should go on ("yes to all", 28 December, 16:33). The looks of the eight were sent to the owner with this.

## What a player has

- **The Sunderer**: a dark dreadnought seven kilometres long. Its bow slides apart round a glowing core, which fires one blue beam. It opens with Star Lances and 7 regions, is built at a star where people of the player's live, and moves from star to star. On the card of a world at its star: "Destroy this world", with the price and what is lost. On the first of a month, six months later, the world comes apart on the map, and a field of asteroids stays where it was, which Freighters can mine. "See it happen" on its card, or the picture in the news after a skip, plays it again.
- **The Errant Moon**: a moon built of steel, with a trench round its middle and one big dish. A colony that moves. It opens with Worldships and 10 regions; there is only one, unless that rule is deleted. It has room for a billion, never runs short, can be governed, built on, lived on and sent to any star he has seen.
- **The Rookery**: a carrier with one long hangar and swarms of robot craft. It opens with Fleet Mind, costs a quarter of a year of what space brings, and takes two years. It counts as 200 Cruisers: with the first of the player's armed fleets over a country while it is at the Sun (`aloft.js`), and against pirates at whatever star it stands (`raids.js`): they turn back, and a base of theirs at that star is taken the next day.
- **The Long Winter**: a shade of black leaves. It opens with Cool Skies, costs £25bn and takes a year. "Freeze this world" on the card of a world at its star hangs it there the same day; "Take it away" undoes it the same day. While it hangs, that world has no warmth (`shade` in its row, `green.js`): it stops turning green, and its colonies have the room, food and prices of a world that far back. Nobody dies of it by itself. What the world had come to is kept and comes back whole. It goes along when the shade is sent elsewhere or the world is destroyed.
- **The Falling Legion** (Star Metal, £30bn, a year): dropped from the Sun on a country in a war the game works out, it counts for a million soldiers there (`legionsIn`, `aloft.js`), and comes back up when that war is over or on the player's word.
- **The Comet Rain** (Ice Steering, £10bn, a year): comets fall on a world for a year; its water rises month by month, and with the last of them it has air and warmth enough for rain (`withComets`, `green.js`). Those who live there stay.
- **The Long Stone** (Antimatter Engine, £20bn, a year): thrown at one region from that region's card, it strikes a month later. Colonies, bases and other countries' camps there are gone, people get out first (`n-stone-out`), the region is free again, and a crater is drawn on the globe (`craters`, `gone.js`; `pits`, `globeGl.js`). Used up.
- **The Flare Hook** (Sun Swarm, a quarter of a year of what space brings, a year): pirates whose base is at its star are finished, found or not, and their stores are the player's.
- **The Listening Dark** (Far Laboratories, £15bn, a year): shows where pirates live from the day they are first seen, and each raid a month before it comes: on its star's card, the galaxy's card and the card of a star at the end of that road. It hears wherever it is.
- **The Core Thief** (Star Harvest, half a year of what space brings, two years): six months over a world, then as much metal as all colonies use in 100 years, in store at that star. The world's air, warmth, water and life are 0 for good (`hollow`, `green.js`), and neither it nor the Comet Rain can be used there again. Colonies stay.
- **The Mirror Shore** (Shields and Bending Space, half a year of what space brings, two years): built round a star and stays there. No raid and no storm on a road with an end at that star (`shoreAt`, `raids.js`), nor a raid on its region.
- **The Black Seed** (Star Harvest and 16 regions, two years of what space brings, five years): its star is a black hole from that day, drawn as one at every distance (`folded`, `zoomView.js`), with its worlds still round it; colonies there are never short of power. Used up.
- All are found on the galaxy's card (what each needs) and on a star's card (building and sending). Everybody gets out before a world is destroyed, unless that rule is deleted. The Earth can't be.
- **Every number is on the Rules & AI page**, under "Numbers the game keeps to" (`n-sunderer…`, `n-moon…`, `n-rookery…` and so on to `n-seed…` in `rules/numbers.js`): whether each can be built, its price, years, regions, fuel, months, room, Cruisers, and how much less others like him.
- **The four limits**, as the owner was shown them on 28 December: "everybody gets out first" (`n-sunderer-out`) and "only one Errant Moon" (`n-moon-one`) can be deleted there. "Not the Earth" and "only the player has them" are said there in plain words, with the switches `n-sunderer` and `n-moon`, but can't be deleted by themselves: nothing exists yet for a game without the Earth, or for other countries with such weapons. Without `n-moon-one` no two are ever at one star, since a moon's place goes by its star.
- **The AI is told nothing of them** (`spaceLine.js`, `galaxyAdvisor.js` leave them out; `weapons.test.js` holds it). A frozen world is told of as the kind of world it then is, in the words there were before.
- **What the ten can't do** is said on the same page, in the line that switches each on or off: only the player has them; the Long Winter, Comet Rain, Long Stone and Core Thief can't be used on the Earth, nor the Black Seed on the Sun; one Long Winter, Comet Rain or Core Thief a world at a time, one Long Stone a region, one Mirror Shore a star; the Falling Legion is dropped from the Sun only, into a war the game works out. A year of what space brings counts as £100bn at least, also for the first two. **Not on the page**: they are begun where the player's people live and sent where they have been (said on the cards); the asteroid belt, and gas giants for the Comet Rain and the Core Thief, can't be worked on, since there is no ground.
- **Limits with the two of 28 December that came first**, for the owner to know: the Long Winter can't hang before the Earth, and only one hangs before a world at a time. Other countries' camps on a frozen world aren't changed by it: they have no farms or growth of their own in the game.

## Where it is

| | |
|---|---|
| Rules | `src/runtime/space/age/weapons.js`, `gone.js` (worlds that are no more) |
| Looks | `src/Game/Space/weapons/look/`: `satellite.js`, `strike.js` (the burst where the beam hits), `moonship.js`, `breaking.js` (one number, `part`, drives it), and one file for each of the ten (`rock.js`: ground, lumps and flames they share) |
| On the map | `weapons/onMap.js` (what stands where, the film second by second), `weapons/drawNear.js`, and in `zoom/zoomView.js`: `breakUp`, `breakOn`, `weaponsDrawn` |
| Cards | `weapons/Weapons.jsx` (what there is, building, sending, the Sunderer, the Long Winter), `weapons/AtWork.jsx` (what the other eight are told to do) |
| Still pictures | `public/space-age/works/`, one for each: made again with `createWorkGl` of `works/real/card.js` at 368 by 168, twice as fine, when a look changes |

What to know before changing it: a destroyed world stays out of every list by `isGone`; the moon's place is `m:<star>`, so whatever is kept by place has to go along when it arrives (`arrived` in `weapons.js` moves its colony, governor, his report and the fleets there); the film holds the view far enough off for the ship to be seen beside the news (`roomFor`).

## Seen at work

jj, 28 December: "the superweapons, they also needanimations in the 3d version of the game". Each of the twelve has an act, from beginning to end (12 to 16 seconds). Only pictures: no dates, saves, rules or words to the AI are touched.

- `weapons/acts.js`: the acts, each in a frame of its own (the world or star it works on is one in size, at 0). `look/effects.js` has what is done to ground, stars and the dark; `look/raiders.js` the ships that are shot at.
- **Over a world on the map**: `weapons/drawActs.js`, a picture over the world's own, made when an act begins and given back after it. `zoom/zoomView.js` (`play`, `actOn`) flies there and plays it: by itself when something begins with Space open (`actsBegun` in `weapons/onMap.js`), or from a card.
- **On the whole window**: `weapons/ActFilm.jsx` and `actStage.js`, for those that work on a star or by themselves, and for one with nothing to do yet.
- The Errant Moon has no weapon: it is seen waking up and setting off. A world that breaks apart under the Sunderer is the older scene (`filmAt`).
- Reduce motion: one still picture instead.

## The looks

The owner turned the first ones down on 28 December (a warship with a blue laser; a rocky moon with engines) and said yes to these the same day. Down on the Errant Moon the ground is still that of a moon: earth laid on its decks.

## Bodies

The owner looks for models to replace the ones made of plates. On 28 December they saw the first one in the game and found it "very blurry": a scan's own surface can't fill a screen. **So a found model gives a weapon its outline, and the weapon is built anew as shape:**

1. Look at the model from the front, back, sides and above, and read off its outline: how wide, how low and how high it is, every so far along.
2. Build it with the Fate Engine's `src/Game/Space/made/ships/forge.js` (its surface and light: `armour.js`, its shade on itself: `ownShade.js`): faces clad with plates that are cut up by chance (`clad`, `loft`), decks and rows of windows, louvres, machines, guns, spires, blades, pipes, turned pieces. Sizes are in metres. `dreadnought.js` is the example: three shapes (two halves of the bow, the stern) and the machine that holds the beam. About 780,000 triangles from near by, 330,000 on a map, made in under a second and once only.
3. Its metal (`armour` there) is worked out in the shader: lines, tones, rivets and window panes, each of which fades out before it gets finer than a dot. No picture is fetched.
4. `src/Game/Space/weapons/bodies.js` says where it lies, which parts open, where the fire and the engines are and what a ship can't fly through. How long it is stays in `src/runtime/space/shipSizes.js`. New card picture in `public/space-age/works/<key>.webp` (736 by 336).

- **The Sunderer** has the outline of the Dreadnought Warship of the Void (Meshy community, CC0 by the owner's word, 28 December 2026). Its bow is in two halves that slide apart, with the core and the beam between them. On its back stands a tower of five storeys under wide brims, with a crown, a needle and masts, all our own drawing; white plates with two orange bands run along both edges of the bow, and its four engines burn blue deep inside burnt petals. Its colours are those of every human ship (`/mnt/project-files/graphics-check/COLOURS.md`): white, grey, small orange marks, blue light. Few spikes, no two alike, some broken off.
- **The Rookery** is two armoured hulls with one hangar between them, 34 bays on each side with piers, lit galleries and craft standing and hanging in rows (`rookeryBody.js`). Its guns are the forge's own.
- **The Long Winter** is sixteen black sails that lie one over another like a shutter round an armoured hub (`shade.js`); they turn out of the hub as it opens, and their rims and joints burn where the star is behind them.
- **The Mirror Shore** is 2,000 six-sided mirrors in continents round the star with four roads between them, dark outside, bright inside, with decks and towers on some (`shore.js`).
- **Gun towers** on the Errant Moon, two rows along its trench, are built after the four-barrelled turret the owner picked (`gunTower.js`). They are only to be seen: they don't fire. The moon's lights are white and blue, as on every human ship.

![The Sunderer over Mars, from the Orionis](pictures/sunderer-dreadnought.jpg)

## From the cockpit and on the map

A weapon is sent by a press on it and a press on a world. Whoever flies to a world where one stands sees it at its real length (`src/Game/Space/fly/arms.js`, 2.4 to 7 km) and can't fly through it. One who flies round a world that is destroyed stays and sees it burst (`blast.md`); one who stands on it goes home. The Falling Legion ends a war against a movement that holds no country on the day it lands.

## Tried

In Chromium on a machine with no graphics card, in a game of 2066 and in a new one:

- Mars aimed at, a week skipped: it broke apart on the map and in the news, 242 million people went to a colony on the Moon, and the field stayed. Undo gave back the same save, byte for byte, twice; the same week skipped again came out the same.
- The Errant Moon governed and built on, sent to Tau Ceti, and that order taken back.
- Another number and a deleted switch on the Rules & AI page, then a new game: the galaxy's card and the research card followed both.
- Nothing of the weapons in the requests to the (pretend) AI during those skips.

People on an Ark to a world that is destroyed get out with the others; questions and finds about it are taken away; fuel is not paid back when a shot is called off, and the card says so.

The Rookery and the Long Winter: Mars, made green, frozen on the map and on its card, both weapons at the Sun on the map, their cards. Taking the shade away, sending it, pirates and wars only in tests.

Both on their way between two stars (a trip of seven months, the map near the stars and at the Sun): Space goes on being drawn, each on its road.

The eight, in the game of 2066: the Comet Rain on Mars, the Core Thief on Mercury, the Long Stone on the Moon's Copernicus (4.8 million people went to Orientale), a flare that burned the pirates at Barnard's Star, Proxima Centauri folded, the Mirror Shore at Alpha Centauri, the Falling Legion dropped on India, the next raid heard. Then a month and a year skipped: all of it finished on its day. The seven that can be sent, all at once on roads of nine months between stars: Space goes on being drawn. The war, the pirates and the weapons themselves were put into the save by hand; a war fought to its end with the Legion in it, and storms at a Mirror Shore, only in tests.

**Found and mended on the way**: a star's card drew a live 3D picture for every weapon on it, also those scrolled out of sight; with ten, the browser took the map's own away and Space went white. `WorkPicture.jsx` now draws only those he can see. Nova Prime's card had no way to freeze it; it has now.

Not tried: a real graphics card, speed, Reduce motion on the screen, building one from the first day to the last in a played game (only in tests), phones.

![The notice](pictures/notice.jpg)
![The eight](pictures/the-eight.jpg)
![At the Sun](pictures/at-the-sun.jpg)
![The Long Stone's crater on the Moon](pictures/long-stone-crater.jpg)
![The Core Thief over Mercury](pictures/core-thief-mercury.jpg)
![The Comet Rain over Mars](pictures/comet-rain-mars.jpg)
![The Falling Legion over the Earth](pictures/falling-legion.jpg)
![The Mirror Shore round Alpha Centauri](pictures/mirror-shore.jpg)
![Proxima Centauri, folded](pictures/black-seed-proxima.jpg)
![On their way between stars](pictures/on-their-way.jpg)
![The Long Winter before Mars](pictures/long-winter-mars.jpg)
![The Rookery at the Sun](pictures/rookery-map.jpg)
![Mars comes apart, with the news beside it](pictures/mars-destroyed.webp)
![The Sunderer fires](pictures/laser.webp)
![What is left](pictures/field-left.webp)
![The Errant Moon](pictures/moon-ship.webp)
![In a new game](pictures/new-game.webp)
![Star Lances on the space tree](pictures/research.webp)
![Its numbers on the Rules & AI page](pictures/rules-page.webp)

## Where it is (29 December 2026, 10:00)

- The Sunderer: real shape, human colours, blue beam; it draws light in, goes dark, fires; the first rocks burst out at once (`burst` in `look/strike.js`); a wave of dust runs round the world. Who stands close when the world bursts isn't blinded (`close` in `fly/blast.js`): the nearer, the less light lies over everything.
- The Core Thief: built plate by plate in `look/thiefBody.js`; stream, rocks, torn ground in `look/thief.js`. `round` tells it how large the world is, so that the ground is torn open and the stream is hidden behind the edge of the world.
- Black Seed, Flare Hook, Comet Rain, Falling Legion, Long Stone, Listening Dark: built plate by plate (`look/*Body.js`, with `nozzle.js` for engines; the Black Seed holds the game's own hole, `look/heldHole.js`).
- At the burst the view draws back until the whole world is in it (`drawBack` in `fly/scene.js`), and nothing is written over it meanwhile. It returns at once when he flies, shoots or looks round; with Reduce motion it stays.
- The Flare Hook and the Listening Dark can stand by a world, so they are seen from a ship. Weapons at one world keep clear of one another (`taken` in `fly/arms.js`).
- Next, looks only: the gun towers of the Rookery and the Errant Moon, still a scan; then the Mirror Shore and the Long Winter.
- Not tried: a real graphics card's speed.

## On the bridge of a superweapon (29 December 2026)

"Take control" on a superweapon's card seats the player on its bridge. Ten of the twelve can be flown (`weaponHelm.js` `FLOWN`); the Errant Moon and the Mirror Shore can't.

- `src/runtime/space/age/weaponHelm.js`: the helm, with the same interface as the one of a fleet (`helm.js`). `canTake` says who can be taken over. A Falling Legion down in a war and a Long Winter before a world are called off first.
- `src/Game/Space/fly/weaponCraft.js`: each body as a ship: which end is its nose, where the bridge is, what it has to point at (`aims`), and how it looks while it fills and works (`wears`).
- `src/Game/Space/fly/scene.js`: `targeted` (what the bow points to), `trigger` (the Sunderer, through `blast.js`), `doing` (the others, through `deed.js`).
- `src/Game/Space/fly/deed.js`: fills with power, asks `give` for the order, and plays what happens. Over a world that is the act of the map (`weapons/acts.js`) without its weapon (`bare`).
- `src/Game/Space/weapons/bridgeSaid.js`: the words before it, and the order. It calls the same functions of `weapons.js` as the cards, so price, months, limits and Undo are the same. Tests: `bridgeSaid.test.js`.

What takes months only begins when the player fires. In Dev mode it is done, and seen, at once.

Everything chosen without being asked is in the list "superweapons-unasked", points 21 to 36.
