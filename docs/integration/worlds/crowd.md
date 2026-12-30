# Crowds for made worlds

**State: a trial.** Nothing in the game opens it. Code: `src/Game/Space/made/crowd/`, tools and the trial page: `scripts/space-age/crowd/`.

- `place.js`: what a place has to give (ways, spots, solids, trams), described at its top. `createPlace(...).wrong` lists spots nobody can reach: it must be empty.
- `ofCity.js`: makes such a place out of a huge city's own words (`city.js`: ways, floors, places, trams). To call once what stands near him is there.
- `mind.js`: who does what, pure. `peoples/liss.js`: one people (who is seen, a day, walks, how long, the lines they call out). Another people is another file like it.
- `moves.js`: the movements. `pack.js` reads, `figures.js` draws (four finenesses, shadows laid on the ground, what they carry). `crowd.js` puts it together. The renderer needs a stencil.
- `scripts/space-age/crowd/bake.mjs`, then `pack.mjs`, make `public/space-age/made/crowd-liss.bin` (24 of the scene maker's Liss, 5 finished models). They need meshoptimizer (`MESHOPT`).
- `street/street.js` is a stand-in street. `try/build.mjs` makes the page, `try/play.mjs` plays it, `shoot.mjs` and `film.mjs` take pictures.

## Measured (no graphics card)

Thinking for each step: about 0.3 ms for 500 people, 0.7 ms for 1,000. Nobody in anything solid in 40 seconds with 50, 200, 500 and 1,000. 500 people are about 300,000 triangles, the street and city 3.4 million.

## Next

1. More clothes for ordinary Liss in white, gold, turquoise and deep blue, from clothes the game has: picture first.
2. Put the crowd into the city with the upright ring: `placeOfCity` is written and tested only on a small made-up city.
3. Look at a film of them moving and mend what is stiff. Not looked at yet.
4. `crowd.test.js`: ways, solids, spots, a city turned into a place. Not tested: a real graphics card, a phone, Windows' shader compiler.
