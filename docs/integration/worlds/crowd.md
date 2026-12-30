# Crowds for made worlds

**State: a trial.** Nothing in the game opens it. Code: `src/Game/Space/made/crowd/`, tools and the trial page: `scripts/space-age/crowd/`.

- `place.js`: what a place has to give (ways, spots, solids, trams), described at its top. `createPlace(...).wrong` lists spots nobody can reach: it must be empty.
- `ofCity.js`: makes such a place out of a huge city's own words (`city.js`: ways, floors, places, trams). To call once what stands near him is there.
- `mind.js`: who does what, pure. `peoples/liss.js`: one people (who is seen, a day, walks, how long, the lines they call out). Another people is another file like it.
- `moves.js`: the movements. `pack.js` reads, `figures.js` draws (four finenesses, shadows laid on the ground, what they carry). `crowd.js` puts it together. The renderer needs a stencil.
- `scripts/space-age/crowd/bake.mjs`, then `pack.mjs`, make `public/space-age/made/crowd-liss.bin` (24 of the scene maker's Liss, 5 finished models). They need meshoptimizer (`MESHOPT`).
- `peoples/lissClothes.js`: the 24 sets of street clothes, of the game's own pieces. `near.js`: whoever is within 8 m is one of the game's whole models (arms/people.js), moved by the same rows; `createCrowd({ folk, whole })`.
- `scripts/space-age/crowd/film.mjs` takes pictures in the Liss' city (`one`), films it, or measures it (`cost`); `page.js` is its page. (The stand-in street and its trial page are gone since the city is there.)

## What a place can ask for

`city.places`: { what, at: [x, z], turn, y, hours: [from, to] }. Words: seat, cafe (sits, talks, drinks), bar (stands with a glass), dance (all to one beat, 120 a minute), view, counter, stall or behind, post, queue, guard, door, tram, talk, tend, screen, pool. A seller who is shut in behind a stall is there from the first moment and stays. When which word is wanted: `day` in the people's description.

In a huge place the people keep to the part round him: `crowd.many(n, him)` to begin, `crowd.step(dt, him)` with `him` = { x, y, z, turn }, and `crowd.comes(him)` when a beam or a train sets him down elsewhere. `placeOfCityBy(of)` makes the place a little at a time (the whole city: about 7 s, no stop longer than about 0.1 s without a graphics card); `placeOfCity(of)` in one go.

## Measured (no graphics card)

Thinking for each picture in the city: about 1.2 ms for 500 people, 2.7 ms for 1,000, 3.8 ms for 1,500. 1,000 people are about 540,000 triangles, the city 2.8 million. A whole model is about 0.4 to 0.5 million triangles, so 6 of them cost as much as the city. Making one took up to 1.9 s of standstill here, where its worker isn't bundled and shaders are made by the processor: to be measured in the game.

## Next

1. Done: the canal street by night, over the bridges (a way that rises has its own height, `y` along it; a flat way ends before a bridge that crosses it), the club, the seats before the restaurant (a seat with a table before it is reached from beside or behind). Four places at the bar of the club can't be reached: something of the city stops people there.
2. Not tested: a real graphics card, a phone, Windows' shader compiler; the finished models near by stay light doubles of 24,000 triangles.
