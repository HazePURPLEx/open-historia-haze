/*! Open Historia — the test page for what one can do in a made city: the made worlds' page with its rooms © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. `node scripts/space-age/city-life/shoot.mjs <folder> <shots.json> [names]`: shots as made-worlds/page.js has them, `beat` for the music.
import "../made-worlds/page.js";

const plain = window.shoot;
// (The people, everywhere in the city: `folk` so many, after so many seconds, at `hour_` o'clock, and with `at` the trains as they are at that second; `whole` of them as the game's whole models.)
let crowd = null; const gather = async (it, { folk, after = 20, whole = 8, hour_ = 22 }) => {
  if (!crowd) {
    const [{ createCrowd }, { placeOfCityBy }, { default: people }, { residents }, { trains }] = await Promise.all([import("../../../src/Game/Space/made/crowd/crowd.js"), import("../../../src/Game/Space/made/crowd/ofCity.js"), import("../../../src/Game/Space/made/crowd/peoples/liss.js"), import("../made-worlds/residents.js"), import("../../../src/Game/Space/made/doings/liss/city.js")]), { clear } = it.solid();
    const place = await placeOfCityBy({ city: it.say.city, besides: it.land.besides, clear, near: { x: 0, z: -500, r: 760 } }, 200), file = await fetch(`/space-age/made/${people.pack}`).then((got) => got.arrayBuffer()), mine = place.wrong.filter((text) => /bar|dance|guard|queue|cafe|counter/.test(text)); console.info(JSON.stringify({ spots: place.spots.length, wrong: place.wrong.length, mine: mine.slice(0, 20) }));
    crowd = await createCrowd({ made: it, place, people, file, most: 1500, hour: hour_, whole, trains: trains(), folk: whole ? await residents(it, "/", people.dressed)() : null }); crowd.many(folk, { ...it.camera.position, turn: 0 }); crowd.figures.all?.(true);
  } else crowd.comes({ x: it.camera.position.x, z: it.camera.position.z, turn: 0 });
  const { x, z } = it.camera.position; for (let n = 0; n < after * 10; n += 1) crowd.step(0.1, { x, y: 0, z }); if (crowd.near) { await crowd.near.ready(crowd.mind.list, { x, z }); for (let n = 0; n < 20; n += 1) { crowd.step(1 / 30, { x, y: 0, z }); crowd.show(1 / 30); } } crowd.show(0.03); it.all.seconds.value = crowd.mind.seconds; it.shadows(); const doing = {}; for (const one of crowd.mind.list) if (Math.hypot(one.x - x, one.z - z) < 30) doing[one.spot?.what || one.state] = (doing[one.spot?.what || one.state] || 0) + 1; console.info(JSON.stringify({ close: doing }));
};
let rooms = null, of = null;
window.shoot = async (one) => {
  if (!window.it() || window.of_ !== `${one.world},${one.hour},${one.sun}`) { console.info(JSON.stringify({ opened: await window.open_(one) })); window.of_ = `${one.world},${one.hour},${one.sun}`; } const it = window.it();
  if (of !== it) { rooms?.dispose(); const [{ createRooms }, { lissRooms }] = await Promise.all([import("../../../src/Game/Space/made/doings/rooms.js"), import("../../../src/Game/Space/made/doings/liss/doings.js")]); rooms = createRooms({ made: it, rooms: lissRooms() }); of = it; window.rooms = rooms; const render = it.render; it.render = (...a) => { rooms.show(it.all.seconds.value, () => one_.beat || null); return render(...a); }; }
  one_ = one; if (one.folk) { window.place_(one); await it.settled(); await gather(it, one); if (one.at !== undefined) { it.all.seconds.value = one.at; for (let n = 0; n < 20; n += 1) crowd.show(1 / 30); if (crowd.near) { await crowd.near.ready(crowd.riders.list, it.camera.position); for (let n = 0; n < 30; n += 1) crowd.show(1 / 30); } } } return plain({ ...one, seconds: one.at ?? (one.folk ? crowd.mind.seconds : one.seconds) });
};
let one_ = {};
