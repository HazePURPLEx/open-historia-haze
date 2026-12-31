# Crowds for made worlds

**State: a trial.** Nothing in the game opens it. Code: `src/Game/Space/made/crowd/`, tools and the trial page: `scripts/space-age/crowd/`.

- `place.js`: what a place has to give (ways, spots, solids, trams), described at its top. `createPlace(...).wrong` lists spots nobody can reach: it must be empty.
- `ofCity.js`: makes such a place out of a huge city's own words (`city.js`: ways, floors, places, trams). To call once what stands near him is there.
- `mind.js`: who does what, pure. `peoples/liss.js`: one people (who is seen, a day, walks, how long, the lines they call out). Another people is another file like it.
- `moves.js`: the movements. `pack.js` reads, `figures.js` draws (four finenesses, shadows laid on the ground, what they carry). `crowd.js` puts it together. The renderer needs a stencil.
- `scripts/space-age/crowd/bake.mjs`, then `pack.mjs`, make `public/space-age/made/crowd-liss.bin` (24 of the scene maker's Liss, 5 finished models). They need meshoptimizer (`MESHOPT`).
- `peoples/lissClothes.js`: the 24 sets of street clothes, of the game's own pieces. `near.js`: whoever is within 5 m is one of the game's whole models (arms/people.js), moved by the same rows; `createCrowd({ folk, whole, kept })`: `whole` of them at once, of `kept` looks that are made before he walks.
- `alarm.js`: what a weapon, a shot, a wound and guards do to them. All through `crowd.mind`: `scare(at, { how: "gun" or "shot" })`, `met(from, way, far)` (who is in the line of a shot, and which part), `down(one, way)`, `guards(many, him)`, `lead(one, (one, dt, hands) => …)`, `free(one)`. The page's own example: `happens` in `scripts/space-age/crowd/page.js`.
- `scripts/space-age/crowd/foundMoves.js`: every movement but talking and standing for the finished models, whose files hold only a walk, a stand and a talk.
- `scripts/space-age/crowd/film.mjs` takes pictures in the Liss' city (`one`), films it, or measures it (`cost`); `page.js` is its page. (The stand-in street and its trial page are gone since the city is there.)

## Walking

- Ten walks for people who go somewhere, five more for whoever carries, runs, flees, backs off or takes a small step (`moves.js`, `strides`; how often each is seen: `walks` in the people's description). First and last steps and turns on the spot are small steps (`treads`).
- A foot on the ground must go back exactly as fast as its owner goes on. A finished model's own walk says a wrong length of step: `strideBy` in foundMoves.js measures it.
- `gait.js` makes a round of one and a half steps in a long skirt; here a clip must close, so skirts are left out (`hem: false`).
- `pack.mjs` `eased`: corners of a hem that hung on a toe were drawn out into spikes.
- Planted ground (`green…` among the city's marks) is no way, and people begin to step round him 5 m ahead and keep about 1.5 m.
- `mind.step` does nothing for a picture of no time. Without that the first two pictures of a page made his speed 0/0, and whoever met him afterwards had no direction and no pose: gone, but for the soft shadow.

- Where flat ways meet at an angle `place.js` counts the corner between them as ground, and the end of a way is joined to a square as wide as it is and by up to six links. Before that everybody passed one corner at the foot of the bridges and up to 19 people stood there in a clump.

## The player among them

- People are solid: `crowd.clear(to, r, y)` moves `to` out of whoever stands there (0.28 m each). Ask it first, the walls after it. He slides round people; whoever is too close already isn't thrown out. If he gets no further for about a second they count for less and less and in the end for nothing, so no throng and no doorway keeps him.
- Whoever he is about to walk into steps aside, and goes back to their spot in small steps once he is 1.3 m away (`yields`, `shifts`). Dancers keep dancing. Whoever sits or sells stays.
- `minds`: some look when he comes near, whoever he stops beside looks up for some seconds, a few greet (the lines in `peoples/`), dancers and some others smile. Never more than four at once.
- `near.js` `looks`: eyes, smile, mouth while they speak, blinking. `one.look` grows to their right and the rig's own turn to their left: until 2026-12-30 the whole models near by looked away from him.
- What they carry is laid into the hands as the movement has them (`figures.js` `heldOn`, `palms` from the bake). After a change to `holds`, `pane` or `sips` in `moves.js` bake and pack again.
- Everything a person of the crowd can have is named where they are born (`mind.js` `born`): fields added later made thinking twice as slow.

## By night

`GLOW` in `figures.js`: what a lit city throws back, on doubles and whole models alike, more on dark skins, whose faces were black under lamps of one colour. It is there only where the world has lamps (`mw_lamps`).

## What a place can ask for

`city.places`: { what, at: [x, z], turn, y, hours: [from, to] }. Words: seat, cafe (sits, talks, drinks), bar (stands with a glass), dance (all to one beat, 120 a minute), view, counter, stall or behind, post, queue, guard, door, tram, talk, tend, screen, pool. A seller who is shut in behind a stall is there from the first moment and stays. When which word is wanted: `day` in the people's description.

In a huge place the people keep to the part round him: `crowd.many(n, him)` to begin, `crowd.step(dt, him)` with `him` = { x, y, z, turn }, and `crowd.comes(him)` when a beam or a train sets him down elsewhere. `placeOfCityBy(of)` makes the place a little at a time (the whole city: about 7 s, no stop longer than about 0.1 s without a graphics card); `placeOfCity(of)` in one go.

## Measured (no graphics card)

Thinking for each picture in the city: about 1.2 ms for 500 people, 2.7 ms for 1,000, 3.8 ms for 1,500. 1,000 people are about 540,000 triangles, the city 2.8 million. A whole model is about 0.4 to 0.5 million triangles, so 6 of them cost as much as the city. Making one took up to 1.9 s of standstill here, where its worker isn't bundled and shaders are made by the processor: to be measured in the game.

## Next

1. Done: the canal street by night, over the bridges (a way that rises has its own height, `y` along it; a flat way ends before a bridge that crosses it), the club, the seats before the restaurant (a seat with a table before it is reached from beside or behind). Four places at the bar of the club can't be reached: something of the city stops people there.
2. Not tested: a real graphics card, a phone, Windows' shader compiler; the finished models near by stay light doubles of 24,000 triangles; the crowd together with the city's newest film.js.
