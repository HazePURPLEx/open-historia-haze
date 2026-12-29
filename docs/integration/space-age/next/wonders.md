# Space is alive: sky, traffic, creatures and the Sun round your own ship

What a player sees when flying his own ship. It is scenery and what is in his own save; it changes no rule, and the AI is told nothing new.

## What there is

- Over the Earth: sunrise, northern lights, lightning, freighters and shuttles, his fleets, and a yard with drones at a station that is being built.
- On the way: the Milky Way and gas clouds, volcanoes on Io, ice fountains on Enceladus, arches of fire and spots on the Sun, three comets, the ice of Saturn's rings all round the ship.
- What lives there: the Stormweaver in Jupiter's clouds, the Maw in the gas at other stars, swarms of jellyfish at others.

## What was added without being asked

None of this is a rule of play, but nobody asked for these numbers:

1. Nothing of it can be hit, and nothing of it hurts anybody.
2. Which star has a Maw (22 in 100) or a swarm (33 in 100) is fixed by the star, and stays the same. The Sun has none.
3. The Stormweaver comes only where he flies low over Jupiter, towards its night: 8 seconds after he gets there, for about 70 seconds, and again after 60 to 120 seconds.
4. The Maw comes after 6 seconds, stays about 95, never nearer than it is large, and comes again after 70 seconds.
5. At most 4 fleets and 12 ships of each are drawn round a world.
6. Freighters and shuttles only where people of his live. A half-built station shows only where one is ordered.
7. The comets are drawn far larger than they are. They, Io and Enceladus can be flown to but not landed at.
8. Lighter picture of space draws less of all this. With Reduce motion there is no lightning, and the creatures move slowly.
9. The arms of the Stormweaver and the whole of the jellyfish are made in code, because the models they come from are flat there.

## How it is made

`src/Game/Space/fly/wonder/`. `index.js` says what is where, `murk.js` is cloud with depth (what is in it is partly before the cloud and partly behind it), `weaver.js`, `maw.js` and `beasts.js` are the creatures, `fountains.js` Io and Enceladus, `rare.js` the comets and the Sun's fire, `rings.js` the ice. Models: `public/space-age/wonders/`.

Films for looking at it by itself: `scripts/space-age/wonder-film/`.

## Not checked

A real graphics card, and the Windows client.

## Where it stopped, 29 December 2026, 00:40

Black holes with colours of their own that change slowly (`src/Game/Space/zoom/holeOn.js`): a first version is on this branch. Five sets of colours, two for each hole; the change takes about a minute and a half and comes in with the gas in a curl; flares grow, are drawn out and cool. The dots in the thin ring round the dark are gone. Seen only on a test page: not in the built game, not checked, not joined.

Next, in this order:

1. Black holes: see them in the built game (from far and near), have them checked, then add them to the notice "Space is alive".
2. The Maw, the swarm and the Stormweaver in the built game, with a clip of each. At Barnard's Star the Maw's cloud was seen to gather in the built game; the creature itself has not been seen there yet. The Stormweaver's big front arm wants a little uneven muscle in its curve.
3. Saturn's ice is with its checker. Enceladus, the Sun, the comet and Io still have to go there.
4. New pictures for the notice (they show the old looks), and pictures for this page.
