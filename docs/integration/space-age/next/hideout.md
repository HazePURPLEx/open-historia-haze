# The pirates' hideout
Thread "Build space battles", 29 December 2026. A town inside the pirates' asteroid that one can fly into, land in and walk about in. The outside: battles.md. What guards it: turrets.md.

## What a player can do
- Once he has found where the pirates live, their rock is a place on the map, over the first world of their star, with a card of its own: Dock, and their work.
- He docks from the card, or flies up to its mouth and presses E. The ship goes in through the tunnel by itself.
- On the deck: his ship, two others, the job board, a workshop, a lift. Down in the market: stalls that buy and sell loads, weapons to look at, a bar. The bridges lead to the houses on the long ledges.
- Undo takes him back out, as with a station. Once he takes the base, the hideout is gone for good, with the work that hung on it.

## How it is made
- `src/runtime/space/age/lairs.js`: when there is one. It is a station of a size of its own (`LAIR` in `stations.js`), owned by the party `other:pirates`, so docking, trade, work and Undo are those of every station. It follows from `age.pirates` and `age.farPirates`: nothing is saved twice.
- `jobs.js`: work of the kind "loot": what they took on a road is brought to a colony. Only at a hideout.
- `src/Game/Space/hideout/`: `cave.js` the hollow as a grid of distances, `rock.js` how rock looks, `town.js` and `homes.js` what hangs on the walls, `yard.js` the deck, the market, the tunnel's end and the seat, `light.js` some 3,800 lamps worked out once into a grid of light, `made.js` every made surface, `hide.js` puts it together, `ways.js` where one can walk, `crew.js` the people near him.
- People far away are a few bars in a coat; the nearest 16 are the scene maker's people. Whoever is before him counts as nearer than whoever is behind him.
- `COURT` in `yard.js`: the seat at the end of the market. `COURT.lead` and `COURT.guard` are the places for Captain Tamsin Rook and the iron knight behind her, in metres from its middle, once their bodies are light. Nobody sits there yet.
- Colours by `graphics-check/COLOURS.md`: rust, soot, faded red, dirty yellow light. Whatever others made is painted over (`WORN` in `hide.js`), so nothing in it is blue or green but his own ship.
- Sizes: the hall is 490 by 340 by 160 metres, the deck 72 by 120, the rock three kilometres. Ships stand in their real length.

## Changed in others' files
- `fly/scene.js`: `follow` keeps the distance by the size of what is docked at; `dockAt`: the light rushing past fades again when one docks straight from the map. That was so at every station.
- `stations/`: `StationWalk.jsx`, `aboard.js`, `beyond.js`, `look.js`, `near.js` ask the size of a station for its rooms; `zoom/shipsOn.js` draws the rock.

## Tests
`node --test src/runtime/space/age/lairs.test.js src/Game/Space/hideout/ways.test.js src/Game/Space/fly/battle/posts.test.js`. The second one walks from the ship to every place and to the seat. The AI is told nothing new.

## Not there yet
Captain Rook, her knight and the crew's red armour; jj's pirate ship. Not checked: the speed on a real graphics card.

## Who made what
All free for any use (CC0).
- Rock: "Rock Face 03" by Dario Barresi, Rico Cilliers, Poly Haven (CC0). Deck: "Metal Plate 02" by Rob Tuytel, Poly Haven (CC0).
- Crates, tanks and machines: "Sci Fi Cargo And Machinery Set"; metal parts: "Greebles 5" (both Meshy, CC0, in `public/space-age/parts/`).
- Goods (`scripts/space-age/parts/goods.mjs`):
- "Barrel_01" by Jorge Camacho, Poly Haven (CC0)
- "Barrel 03" by Serhii Khromov, Poly Haven (CC0)
- "Barrel 02" by Jorge Camacho, Poly Haven (CC0)
- "Barrel Stove" by MP, Poly Haven (CC0)
- "Wooden Crate 01" by James Ray Cock, Poly Haven (CC0)
- "Wooden Crate 02" by James Ray Cock, Jurita Burger, Poly Haven (CC0)
- "Wooden Military Crate" by Prabhjinder Singh, Poly Haven (CC0)
- "Ammo Box" by DanKit, Poly Haven (CC0)
- "Plastic Crate 02" by Fabi_G, Poly Haven (CC0)
- "Metal Jerrycan Green" by Ulan Cabanilla, Poly Haven (CC0)
- "Propane Tank" by Slinc, Poly Haven (CC0)
- "Wine Barrel 01" by James Ray Cock, Poly Haven (CC0)
- "Treasure Chest" by Rico Cilliers, Poly Haven (CC0)
- "Worn Metal Rack" by Luca B, Poly Haven (CC0)
- "Tool Cart" by Savva Zakharov, Poly Haven (CC0)
- "Wooden Table 02" by Serhii Khromov, Poly Haven (CC0)
- "Folding Wooden Stool" by Ulan Cabanilla, Poly Haven (CC0)
- "Metal Toolbox" by Mateusz Sadek, Poly Haven (CC0)
- "Metal Stool 01" by Ulan Cabanilla, Poly Haven (CC0)
- "Old Gas Mask" by Michał Wiśniewski, Poly Haven (CC0)
- "Hand Truck" by Mutanzom3D, Poly Haven (CC0)
- "Trashbag" by Benny Weimer, Poly Haven (CC0)
- "Round Wooden Table 02" by Ulan Cabanilla, Poly Haven (CC0)
- "Portable Welding Cart" by Georgii Gorbunov, Poly Haven (CC0)
- "Old Military Compressor" by Brian Speight, Poly Haven (CC0)
- "Boombox" by Thomas Paul Mouilleron, Poly Haven (CC0)
- "Long Life Food" by Mia Pecina Zorko, Poly Haven (CC0)
- "Brass Goblets" by Tina, Poly Haven (CC0)
- "Wine Bottles 01" by Rico Cilliers, Jurita Burger, Poly Haven (CC0)

## Where it stopped (29 December, 00:40, work paused to save usage)
- Not seen by the graphics check yet, and not joined. After the last merge of the joined branch only tests were run: no build, no play. Before that merge the whole way was played in the built game.
- People farther off than the nearest 16 are still simple dolls. The next step was: some of the scene maker's people, dressed as `crew.js` does, made once into light still shapes in flat colours, and used in place of `town.js` `figure`; then fewer real ones are needed near him, which also makes it quicker (a picture of the deck draws about 19 million triangles).
- The notice's picture of the seat is from before the colours were made one; take it again, and ten seconds of walking. Tools: `/mnt/project-files/space-battles/picture-tools/` (run one browser at a time beside others: two at 1920 by 1080 and a film ran out of memory).
