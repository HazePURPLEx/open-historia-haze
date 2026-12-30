/*! Open Historia — the test page for what one can do in a made city: the made worlds' page with its rooms © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. `node scripts/space-age/city-life/shoot.mjs <folder> <shots.json> [names]`: shots as made-worlds/page.js has them, `beat` for the music.
import "../made-worlds/page.js";

const plain = window.shoot; let rooms = null, of = null;
window.shoot = async (one) => {
  if (!window.it() || window.of_ !== `${one.world},${one.hour}`) { console.info(JSON.stringify({ opened: await window.open_(one) })); window.of_ = `${one.world},${one.hour}`; } const it = window.it();
  if (of !== it) { rooms?.dispose(); const [{ createRooms }, { lissRooms }] = await Promise.all([import("../../../src/Game/Space/made/doings/rooms.js"), import("../../../src/Game/Space/made/worlds/liss-doings.js")]); rooms = createRooms({ made: it, rooms: lissRooms() }); of = it; window.rooms = rooms; const render = it.render; it.render = (...a) => { rooms.show(it.all.seconds.value, () => one_.beat || null); return render(...a); }; }
  one_ = one; return plain(one);
};
let one_ = {};
