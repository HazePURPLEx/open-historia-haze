# Space is alive: sky, traffic, creatures and the Sun round your own ship

What a player sees when flying his own ship. It is scenery and what is in his own save; it changes no rule, and the AI is told nothing new.

## What there is

- Over the Earth: sunrise, northern lights, lightning, freighters and shuttles, his fleets, and a yard with drones at a station that is being built.
- On the way: the Milky Way and gas clouds, volcanoes on Io, ice fountains on Enceladus, arches of fire and spots on the Sun, three comets, the ice of Saturn's rings all round the ship.
- What lives there: the Stormweaver in Jupiter's clouds, the Maw at one single world, swarms of jellyfish at one star in three.

## What was added without being asked

None of this is a rule of play, but nobody asked for these numbers:

1. Nothing of it can be hit, and nothing of it hurts anybody.
2. Which star has a swarm (33 in 100) is fixed by the star, and stays the same. The Sun has none. **The Maw lives in one place only** (see below); 22 stars in 100 have a sky full of gas, as before.
3. The Stormweaver comes only where he flies low over Jupiter, towards its night: its storm comes up over the horizon in 20 seconds, stays as long as before and goes back there. It comes again after 44 to 104 seconds, so as often as before.
4. The Maw stays where it is and is there on every visit. It is solid: whoever flies into it goes round it.
5. At most 4 fleets and 12 ships of each are drawn round a world.
6. Freighters and shuttles only where people of his live. A half-built station shows only where one is ordered.
7. The comets are drawn far larger than they are. They, Io and Enceladus can be flown to but not landed at.
8. Lighter picture of space draws less of all this. With Reduce motion there is no lightning, and the creatures move slowly.
9. The arms of the Stormweaver and the whole of the jellyfish are made in code, because the models they come from are flat there.

## Where they are, and how they come (31 December 2026)

Players met the Maw everywhere and saw it pop up: it was made straight ahead, 2,500 lengths off, and faded in and out there. The same went for the swarm. Nothing is made before his eyes any more (`wonder/afar.js`, with tests):

- **The Maw** lives at WR 104 V (`HOME`), 9,000 lengths from that world, in a fixed direction. WR 104 is a real star 8,400 light years away, in a spiral of dust; no people has its home or region there. From orbit it is a dim glow. It drifts at most 15 lengths a second, turns no faster than 7 degrees a second, and doesn't follow him.
- **A swarm** begins 8,000 lengths off, where nothing of it is seen, drifts in over some 25 seconds and stays. Once he has left it 2,400 behind it draws away. Once on a visit.
- **How much is seen** is a matter of distance alone (`seenFrom`).
- **Worlds hide what is behind them.** The creature in a cloud was cut off along the globe when he flew low, because the whole cloud lay in the picture 140 lengths off. Now each point knows where the world begins (`murk.js`, `balls`).
- **No stop.** The block of noise the clouds are made of took 0.3 s in one go; it is made in pieces of 6 ms. What is drawn inside a cloud is made ready before it is first drawn (`inside`).

Nothing in the game says where the Maw is.

## How it is made

`src/Game/Space/fly/wonder/`. `index.js` says what is where, `murk.js` is cloud with depth (what is in it is partly before the cloud and partly behind it), `weaver.js`, `maw.js` and `beasts.js` are the creatures, `fountains.js` Io and Enceladus, `rare.js` the comets and the Sun's fire, `rings.js` the ice. Models: `public/space-age/wonders/`.

Films for looking at it by itself: `scripts/space-age/wonder-film/` (`star.mjs` flies at another star or over Jupiter as the game does).

## Checked

In the built game, by eye, on 29 December 2026: the Maw where it lived then, the swarm at Sirius, the Stormweaver at Jupiter, Saturn's rings and their ice, the Sun, Encke's comet, Io and Enceladus, and over the Earth the northern lights, the lightning, his fleets, freighters and a half-built station.

## Not checked

A real graphics card, and the Windows client.

## Later

- The edges of the Stormweaver's arms are jagged at full size, and its big front arm wants a little uneven muscle in its curve.
- Now and then a flat violet plate shows among one jellyfish's threads.
- Two of the Sun's arches lean over like cut threads: they should come down in a second foot.
- The ordinary asteroids hang close by everywhere: fewer near moons, none near the Sun or in Saturn's rings.
