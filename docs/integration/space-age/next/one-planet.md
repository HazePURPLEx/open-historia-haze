# One planet: the detailed world from the first day

Branch `space/one-planet`, from `space/age` `efbe1b5bd`. **Paused on 27 December 2026**: the owner chose one plan for all of space before anything more is built. Kept as it stands for that plan; not to be joined as it is.

## Why

He pressed Mars on the first day and got a plain red ball, not the detailed Mars he had been shown, and asked if it wasn't linked correctly. They were two pages, and the way to the second was hidden until he lived there, had Builders there or had found one of four technologies.

## What it does

- Pressing Mars, the Moon, Mercury, Venus, Ceres or Pluto on the Space screen shows the detailed world in the plain ball's place, drawn from the same maps and the same four numbers. The way the light falls, its moons, his ships, fleets and bases, and the Vault's mark stay as they were (`world/nearWorld.js`, `skyScene.js`). The separate page of these six is gone.
- It is turned by dragging and comes nearer with the wheel. Pressing the planet itself no longer throws him back to all the planets.
- His panel has the four numbers from the first day, a line on what has to be found first, and "What it takes" for all of it. Booking a flight is where it was.
- Of Jupiter, Saturn, Uranus and Neptune it is a moon that can be changed: a button to that moon's own page is there from the first day.
- Without a graphics card, or with maps that can't be read, the plain ball stays.
- One line of the notice says so.

## Checked

- Built and opened at 1600 by 820 on the first day of a game, with Reduce motion on: Mars, the Moon, Venus and Mercury looked at, no page errors. The Vault's mark is where it belongs.
- The Space screen's tests, the notice's and the word list's: 63, all passing. ESLint: no errors.

## Not checked, and left

- **Speed.** Not measured. The maps are fetched only once the view has come to rest beside a world, so opening Space itself should cost nothing more. The first look at one may stop the page for a moment. Never tried on a real graphics card or in Firefox, where he plays.
- Ceres, Pluto and the giants' buttons were not looked at. Nor were: motion (the ball fading in, turning by itself, dragging, the wheel), a world that is partly green, his towns and fleets round the larger ball, 1920 by 1080, 1366 by 768.
- New functions in `skyScene.js` have no tests of their own.
- It meets `space/next-4` in `WorldView.jsx` (the names over the ball), `SpaceScreen.jsx` and `PlaceCard.jsx`: small, by hand.

## For the plan

- The jump from here to the ground is still a separate step ("See the ground there"), and so is a colony's own page. This drawing could be the middle step of one zoom: the same maps are used on it and on the ground.
- Pictures: `space-age/next-stage/one-planet/` in the project files.
