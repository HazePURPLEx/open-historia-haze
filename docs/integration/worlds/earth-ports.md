# Landing on the Earth: choose a space port and be in it

Branch `worlds/earth-ports`. The owner's decision: nobody flies down to the Earth. Near it the game asks where to land, and one is loaded straight into the port that was chosen. The Earth's ground isn't drawn. Other worlds stay as they are.

## State

- **A first example only, shown to the owner. Not in the game yet.** To be built in full after a yes.
- Done: `src/Game/Space/port/plain.js`, the land round a port. It fetches and measures nothing. The field is level, the land open, with hills, mountains or the sea on the horizon. Its colour comes from the Earth's picture the game has already. `open/real.js groundOfWorld` takes it when a world has `plain`, and `land/scene.js` then sends no maps to the workers and starts one of them.
- Seen on the test page (`build({ ..., plain: { port, sea } })`): Cape Canaveral, Andøya, Baikonur. Made in 9 to 16 seconds without a graphics card, nothing fetched.

## To build after a yes

1. The list of ports: his own (`age/port.js`), his launch site, and four of `PADS` (`runtime/space/places.js`): Cape Canaveral, Kourou, Andøya, Baikonur. If his launch site is at one of the four, it is that entry.
2. The choice near the Earth in `fly/Flight.jsx`, a component of its own; keys 1 to 5 or a click. `land/inGame.js` never takes him down over the Earth.
3. Arrival: `createDown` begins with `stand()` in the chosen port, behind the dark veil of `stage "down"`. Lift-off goes straight up to space over that port.
4. Saves: `shipAt` with `landed` anywhere on the Earth stands in the nearest port of the list. `landedAt` keeps writing "home" for the Earth.
5. All of the port is let go as he leaves it. Cost before and after, tests, notice, report. The notices `2027-01-earth-port` and `2027-01-earth-launch-site` speak of flying down and need new words.
