# Space

*For HazePURPLEx, 24 December, 03:48: "I would like you to also fix space … satellites, Mars and Moon, they are barely used. I would like to add future space travel options … use the animations correctly, like space launch is erratic; we have animations that don't get used." Helper A-6 for Claude A. On `feature/space`.*

![The Space screen: the planets on 15 July 2017 with his ships, the Earth with his satellites and station, Saturn, and the way to Mars](1-the-space-screen.webp)

## What was wrong with launches (found by running his own kind of skip)

| What happened | Why | Now |
|---|---|---|
| Satellites sent up vanished | The site was opened in the same skip, so the map didn't know it yet, and a thing it can't place was left off. One man has no country to put it in instead | Up from the site it names, his own launch site, or where it happened. Never lost (`Game/AI/launchPad.js`) |
| It went up from London, not his site | The rocket was "bound for orbit", which is no place, so it was drawn where the event was told | From the pad it leaves from |
| All at once, behind a card, or never; then again later | Everything a skip launched played the moment it landed, wherever he was looking, and again 12 seconds on | Each once, as he comes to its event, when he can see it (`Game/Map/strikeQueue.js`). One he orders himself: the map goes there first |
| Nothing in orbit afterwards | Only the globe drew orbits, and he plays on the flat map | What went up flies off over the flat map for twelve seconds, once, and circles the Earth on the Space screen (it circled the map for ever until his word of 24 December, 15:58: "the animation keeps playing") |
| Every launch of his played again each time he opened the game (his video, 24 December, 15:58) | The map counted his launches before the save had loaded, found none, and took them all for new | What a game holds when it opens is never played |

![Opened with two old launches, and nothing flies; a new one goes up once; what it carried flies off, and is gone](5-one-launch-then-still.webp)

![A launch from Sutherland, and what it carried](2-a-launch.webp)

## What is new

- **Space**, on the map's bar, in place of the Moon and Mars buttons (their ground is one press further in). Every planet is where it really was that day. Press one to go there. All of it is drawn in code: no pictures fetched.
- **Satellites** (today, on a hired rocket, about £1.6m): Internet pays each month; Phones: companies grow faster; Weather: they cost less; Watching: his soldiers fight better, and a war or a country's card shows its army in numbers.
- **The way up**: Rocketry (his own rockets, his own site), Reusable Rockets (a quarter of the price, and others pay to ride).
- **Journeys** to the Moon and nine more places, with a craft or people. Rockets wait for the planets to line up: the sums give May 2018 and July 2020 for Mars, when real ships went. Ion, nuclear and fusion engines are quicker. Each finds something true, and can come home.
- **Bases and stations**: people, room, cost, what they make, parts to add, the next ship. A base or satellite his Actions built is there too, and he can run it.
- **Nine technologies**, researched from the Space screen.

![At phone width](3-on-a-phone.webp)

## Every animation, and whether anything plays it

| | Started by | In play |
|---|---|---|
| Rocket launch | An event, or now a press | Mended, above |
| Missiles, bombers, beams, drones, laser, titan, tear, shield, prank and the rest (22) | A line of an event | They can be, by his Actions. They wait their turn now, as launches do |
| Fireworks | Only a line hardly ever written | Now also a vote he took a side in, or a war his people fought, won |
| Paratroopers | The same | Now also his own soldiers arriving in a country |
| Satellites, stations, debris, arrival rings | Structures in space | Globe only before; now the Space screen too, and the flat map for the seconds after a launch |
| Convoys, dogfights, sea battles, front lines, divine shield, ice | The old war engine | **No.** It is off in a one-person game, and its records are never made. Left alone |

## To see each

Space on the bar, then Earth, then Launch today. "See the way there" on a planet. Wars on Power, after a Watching satellite. `?updateNotice=2026-12-space` for the notice.

## Kept, and sent to the AI

One new record, `world.hisSpace` (`src/runtime/space/atWork.js`); all else is worked out from its dates, so one long skip and many short ones come to the same, to the penny. Old saves open unchanged. **A skip (313,158 characters) and an Advisor message (228,132) are byte for byte as before.** With a fleet, only his money, his figures and what he has discovered differ. No new requests. Reduce motion: nothing flies and the planets hold still (in the code; not looked at in a browser). Also tested only in code, and not yet watched in a game: the fireworks and parachutes, and his own bases on the World globe and on the ground of the Moon and Mars. Tests: 35 new.

## For him to decide

1. **Should the story know?** It isn't told of his ships and bases, so it won't mention them. A line would do it.
2. **Prices and pay** are first guesses (a satellite £1.6m, a Moon base £74m once his rockets land again, £269m on hired ones).
3. **Going himself.** Only others go, for now.
