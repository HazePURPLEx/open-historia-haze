/*! Open Historia — made worlds: on foot in a city where there is something to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Puts together what the other files here can do, for one city: the world (scene.js), its rooms, its places, the way there, its trains, teleporters and people. It knows no keys, no save and no money:
// CityWalk.jsx has the screen, and what is bought there goes through the game's own rules. The same for every people; only `city` differs:
//   say                 the world's description        doings   its places (places.js)        rooms   the insides of its houses (rooms.js)
//   keepers  [{ row, at: [x, z], turn }]: whom arms/people.js draws       club    the id of the place with music, door: where it is heard
//   shops   [{ id, house: { at, turn }, size, from, wares }]: shops of inside/ one buys in (wares.js)       homes   [{ id, house, size, from }]: homes to buy he can walk into
//   carriage            { half, long, doors }: how far he can go in a carriage of its trains from its middle, and where along it its doors are      seat     { at: [x, z], turn }: where he sits to eat      box, houses, stands, pools, look    for its map (map.js)
import { InstancedMesh, Matrix4, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from "three";
import { createWares, waresIn } from "./wares.js";
import { createWalker, EYE } from "../../walk/walker.js";
import { inSteps } from "../../fly/pace.js";
import { nextTask } from "../../../../runtime/nextTask.js";
import { fitted } from "../look.js";
import { createMade } from "../scene.js";
import { drawLarge, drawSmall } from "./map.js";
import { paintPlace } from "./mapIsle.js";
import { beatAt, createMusic } from "./music.js";
import { createPlaces, openAt } from "./places.js";
import { createLine } from "./ride.js";
import { aboutHouse, createRooms, isIn } from "./rooms.js";
import { createBoats } from "../../boat/boats.js";
import { harbourOf } from "../../boat/waters.js";
import { WIDE } from "../../walk/solid.js";
import { createWays, footing, wayLeft } from "./way.js";

const DOTS = 26, STRIDE = 2.1, WAIT = 3.6, SEAT = 1.62;
export const createCityWalk = ({ canvas, city, hour = "day", graphics = "high", clock = 12, start = city.start, worker, skins, renderer, base, folk = null, crowd: gather = null, law: lawOf = null, many = 700, calm = false, /** He comes over the sea, at the wheel of a boat. */ sails = false }) => {
  const { say, box, carriage: car = { half: 0.9, long: 8, doors: [0] } } = city, made = createMade({ canvas, say, hour, ...(worker ? { worker } : {}), ...(skins ? { skins } : {}), ...(renderer ? { renderer } : {}), ...(base ? { base } : {}) }); made.graphics(graphics);
  // (Whatever is solid says so beside its shape (stops.js), the houses he can go into as well; and whoever keeps them.)
  const solid = made.solid(), { clear } = solid; solid.fixed((city.keepers || []).map(({ at: [x, z] }) => ({ x, z, r: 0.3 })));
  // (People too: they push gently and step aside, and the walls have the last word.)
  const past = { ...solid, clear: (x, z, r, y, loose) => { const to = { x, z }; crowd?.clear(to, r, y); boats?.clear(to, r); return clear(to.x, to.z, r, y, loose); } };
  // (Boats: as the place says, or, where it has a sea and the shapes for them but says nothing, one by its landing.)
  const lies = !(city.boats?.berths && city.boats.port) && !say.city && Number.isFinite(say.sea?.at) && made.rows.skiff && city.door ? harbourOf({ height: (x, z) => Math.max(made.land.height(x, z), made.land.tread(x, z)), sea: made.sea, door: city.door, things: (say.finds || []).map(({ at: [x, z], size = 1 }) => [x, z, 2.2 * size]) }) : null, sails_ = lies ? { berths: [lies.berth], port: lies.port, ...city.boats } : city.boats?.berths ? city.boats : null;
  const places = createPlaces(lies && !city.boats?.berths ? [...city.doings, { id: "boats", kind: "boat", name: "The boats", at: lies.stand, reach: 3.4, says: "A boat of the Liss lies here. It costs nothing, and it goes wherever there is water." }] : city.doings), line = say.city?.trams?.length ? createLine(say.city.trams[0], places.of("train")) : null, walker = createWalker({ ...start, solid: past, ground: made.ground, sea: made.sea }), { me } = walker; me.up = start.up || 0;
  const rooms = createRooms({ made, rooms: city.rooms || [] }), lying = new Map((city.shops || []).map((one) => [one.id, waresIn(one.wares, one.house)])), within = (x, z) => rooms.within(x, z) || [...(city.shops || []), ...(city.homes || [])].find((one) => isIn(one, x, z))?.id || "", wares = createWares({ made, lists: () => [...(city.shops || []).map(({ id }) => ({ place: id, wares: lying.get(id) })), ...rooms.all.map((one) => { if (!lying.has(one.id) && one.it) lying.set(one.id, waresIn(one.it.own?.wares || one.wares || [], one.house)); return { place: one.id, wares: lying.get(one.id) || [] }; })] }), seconds = () => made.all.seconds.value, music = createMusic({ seconds }), club = city.club ? places.by(city.club) : null;
  let day = clock, chosen = null, way = null, ways = null, waits = null, ride = null, crowd = null, keepers = null, gone = false, painted = null, looked = 0, volume = 0.6, law = null, tall = 900, boats = null; const took = {}; const isOpen = (one) => openAt(one, day) && !law?.shut(one);

  // The way there: soft lights on the ground before him, brighter the nearer they are, running on towards the place.
  const dots = new InstancedMesh(new PlaneGeometry(0.30, 0.62).rotateX(-Math.PI / 2), new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { seconds: made.all.seconds, film: made.all.film }, vertexShader: "varying vec2 vUv;varying float vN;void main(){vUv=uv;vN=float(gl_InstanceID);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}", fragmentShader: `precision highp float;varying vec2 vUv;varying float vN;uniform float seconds,film;void main(){vec2 p=vUv*2.-1.;float v=smoothstep(.34,.22,abs(p.y-.25+abs(p.x)*.8))*smoothstep(1.,.86,abs(p.x));float k=.45+.55*pow(.5+.5*sin(vN*.55-seconds*5.),3.);gl_FragColor=vec4(vec3(.35,1.,.93)*(film>.5?1.9:1.),v*k*smoothstep(${DOTS}.,4.,vN)*.95);}` }), DOTS);
  dots.frustumCulled = false; dots.renderOrder = 3; dots.count = 0; made.scene.add(dots); const m = new Matrix4(), q = new Quaternion(), UP = new Vector3(0, 1, 0), one_ = new Vector3(1, 1, 1), at_ = new Vector3();
  const lay = () => { let n = 0; if (way && way.length > 1 && !ride) { let left = STRIDE * (1.2 - ((0) % 1)); for (let k = 1; k < way.length && n < DOTS; k += 1) { const [ax, az] = way[k - 1], dx = way[k][0] - ax, dz = way[k][1] - az, l = Math.hypot(dx, dz); q.setFromAxisAngle(UP, Math.atan2(-dx, -dz)); for (; left < l && n < DOTS; left += STRIDE) { const x = ax + (dx * left) / l, z = az + (dz * left) / l; dots.setMatrixAt(n, m.compose(at_.set(x, made.ground(x, z, me.y + 1) + 0.035, z), q, one_)); n += 1; } left -= l; } } dots.count = n; dots.instanceMatrix.needsUpdate = true; };
  const buys = () => { const id = within(me.x, me.z), one = id && places.by(id); return one && isOpen(one) ? id : ""; };
  const goal = (one) => places.nearest(one.kind, me.x, me.z) && one.stands.reduce((a, b) => (Math.hypot(a.x - me.x, a.z - me.z) <= Math.hypot(b.x - me.x, b.z - me.z) ? a : b)), seek = () => { if (!chosen) { way = null; return; } if (!ways) return; const to = goal(chosen); way = ways.find([me.x, me.z], [to.x, to.z]); };

  /** Where the carriage is, for the picture and for whoever is in it. */
  const place = () => { const p = line.at(ride.k, seconds(), undefined, ride.ahead), [x, y, z, turn] = p, c = Math.cos(turn), s = Math.sin(turn); Object.assign(me, { x: x + ride.a * c - ride.b * s, z: z + ride.a * s + ride.b * c, y: y + 1.02, air: false, vx: 0, vz: 0 }); if (ride.turn !== null) me.turn += turn - ride.turn; ride.turn = turn; };
  const there = (x, z, turn, up = 0) => { waits = null; sits = false; boats?.leaves(); if (ride) { ride = null; law?.rides(false); } Object.assign(me, { x, z, turn, up, vx: 0, vz: 0, vy: 0, air: false }); me.y = made.ground(x, z, 0); look(); crowd?.comes({ x, z, turn }); law?.jumped(); seek(); };
  let sits = false, was = null; const look = () => { const c = made.camera; if (boats?.view(c)) { made.follow(me.x, me.z); return; } const bob = sits ? 0 : ride ? 0.004 * Math.sin(seconds() * 9) : calm ? 0 : Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)), y = me.y + (sits ? 1.22 : ride ? SEAT : EYE) + bob, l = Math.cos(me.up); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * l, y + Math.sin(me.up), me.z - Math.cos(me.turn) * l); made.follow(me.x, me.z); };
  // (He gets in at the door he stands nearest to, whichever carriage it belongs to.)
  const boards = () => { const { k } = line.next(waits.one.id, seconds()), { cars = [["", 0]] } = say.city.trams[0]; let best = null; for (const [, ahead] of cars) { const [x, , z, turn] = line.at(k, seconds(), undefined, ahead); for (const b of car.doors) { const off = Math.hypot(x - Math.sin(turn) * b - me.x, z + Math.cos(turn) * b - me.z); if (!best || off < best.off) best = { off, ahead, b }; } } ride = { k, a: 0, b: best.b, ahead: best.ahead, turn: null, off: "", from: waits.one.id }; waits = null; way = null; place(); law?.rides(true); };
  /** The people of the streets, and those who keep the shops. */
  const gathered = async (tell) => {
    let whole = 0, own = 0; const on = () => tell(whole * 0.66 + own * 0.34), streets = async () => { if (!gather) return; crowd = await gather({ made, clear, him: { x: me.x, y: me.y, z: me.z, turn: me.turn }, hour: day, tell: (k) => { whole = k; on(); } }); if (gone) { crowd.dispose(); return; } crowd.many(many, { x: me.x, z: me.z, turn: me.turn }); for (let n = 0; n < 40; n += 1) crowd.step(0.1, { x: me.x, y: me.y, z: me.z }); await law?.people(crowd); };
    const shops = async () => { if (!folk || !city.keepers?.length) return; const all = await folk({ made }); if (gone) return; await all.fill(city.keepers.map(({ row, at: [x, z], turn }) => ({ ...row, x, z, turn, stays: true })), (_, n) => { own = n / city.keepers.length; on(); }); for (const { view } of all.all) view.person.root.traverse((mesh) => { mesh.castShadow = false; mesh.userData.clear = true; for (const material of [mesh.material].flat()) if (material) fitted(material, made.all); }); keepers = all; };
    await Promise.all([streets(), shops()]);
  };
  const last = line?.stops.at(-1), halts = () => line.stops.find((one) => { const p = line.at(ride.k, seconds()); return Math.hypot(p[0] - one.halt.x, p[2] - one.halt.z) < 3; }); // (He gets off where he said, and at the last station in any case. Not where he has only just got on.)
  const leaves = () => { const stop = halts(); if (!stop || stop.id === ride.from || !(ride.off === stop.id || stop === last)) return false; ride = null; law?.rides(false); /* (Beside the door he stood at.) */ const { x, z, turn } = stop.stands[0], along = (me.x - x) * Math.cos(turn) + (me.z - z) * Math.sin(turn); there(x + Math.cos(turn) * along - Math.sin(turn) * 1.4, z + Math.sin(turn) * along + Math.cos(turn) * 1.4, turn + Math.PI); return true; };
  law = lawOf ? lawOf({ made, walker, folk, calm, free: () => rooms.within(me.x, me.z) === "arms" }) : null;
  boats = sails_ ? createBoats({ made, boats: sails_, me, base, calm }) : null; if (boats) boats.onMove = (how) => { if (how === false) law?.rides(false); else seek(); };
  const api = {
    made, places, line, /** How long each part of making it took, in milliseconds. */ took, walker, me, rooms, music, isOpen, get chosen() { return chosen; }, get way() { return way; }, get ride() { return ride; }, get waits() { return waits; }, get crowd() { return crowd; }, /** law/law.js's, where the city has one. */ get law() { return law; }, /** boat/boats.js's, where there is water to sail on. */ get boats() { return boats; }, get hour() { return day; }, set hour(h) { day = h; crowd?.mind.setHour?.(h); }, get volume() { return volume; }, set volume(v) { volume = v; },
    /** Settles when he can walk: everything he may come upon is made by then and in the graphics card, the people, the insides of the houses, the carriage and the way there too, so that nothing stops him later. `tell({ part, does })`: how far it is, 0 to 1, and what is done just now. */
    async ready(tell = () => {}) {
      let done = 0; const does = async (name, share, work) => { tell({ part: done, does: name }); if (gone) return; await nextTask(); const from = performance.now(); await work((k) => tell({ part: done + share * k, does: name })); done += share; took[name] = Math.round(performance.now() - from); };
      await does("city", 0.22, async () => { if (sails) boats?.arrives(); look(); await made.ready(); }); await does("rooms", 0.08, async (on) => { await Promise.all([rooms.prepare(on), boats?.ready()]); }); await does("people", 0.38, gathered);
      await does("ways", 0.05, async () => { painted = paintPlace(city); await nextTask(); ways = createWays({ off: say.city ? made.land.besides : /* (Where there is no city one walks on whatever isn't too deep or too steep.) */ footing({ ground: (x, z) => made.ground(x, z, 1), least: made.sea - 0.49, box }), clear: (x, z, r) => clear(x, z, r, say.city ? 0 : Math.max(0, made.ground(x, z, 1))), solids: city.stands || [], box, narrow: [...(city.shops || []), ...(city.rooms || [])].map(aboutHouse), ...(say.city ? {} : { every: 1.5 }) }); });
      await does("card", 0.27, async (on) => { crowd?.show(0.016); law?.show(0.016, tall); boats?.lies(); boats?.draw(0.016); boats?.warm(true); rooms.show(seconds(), () => beatAt(seconds())); for (const [n, far] of [6, 0].entries()) { crowd?.near?.thin(far); await made.prepare((k) => on((n + k) * 0.45)); if (gone) return; } /* (And once all round, as he will see it.) */ const { turn } = me; for (let n = 0; n < 8 && !gone; n += 1) { me.turn = turn + (n / 8) * Math.PI * 2; api.draw(0.016); on(0.9 + n / 80); await nextTask(); } me.turn = turn; if (sails) law?.rides(true); boats?.warm(false); api.draw(0.016); });
      tell({ part: 1, does: "" });
    },
    /** `held`: as walk/walker.js has it. */
    /** Where he looks: his own head, or the way he sees the boat from. */ turns(right, up) { if (boats?.driving) boats.look(right, up); else walker.look(right, up); },
    /** Into the boat beside him, or out of it. */ boards() { const what = boats?.use(); if (what === "in") { waits = null; law?.rides(true); } return what || ""; },
    step(dt, held) {
      made.all.seconds.value += dt; if (ride) { const s = Math.sin(me.turn - (ride.turn || 0)), c = Math.cos(me.turn - (ride.turn || 0)), f = (held.ahead ? 1 : 0) - (held.back ? 1 : 0), r = (held.right ? 1 : 0) - (held.left ? 1 : 0), v = 1.5 * dt; ride.a = Math.max(-car.half, Math.min(car.half, ride.a + (s * f + c * r) * v)); ride.b = Math.max(-car.long, Math.min(car.long, ride.b + (-c * f + s * r) * v)); place(); const { stays } = line.now(seconds()); if (stays) leaves(); else ride.from = ""; }
      else if (!sits && !boats?.driving && !boats?.busy) { inSteps(dt, (each) => walker.step(each, law?.stands ? {} : held)); solid.makesRoom(me, WIDE, dt); } boats?.step(dt, boats.driving ? held : {}); if (!sits) law?.step(dt, held); if (waits && law?.shut(waits.one)) waits = null; if (waits) { const far = Math.hypot(me.x - waits.stand.x, me.z - waits.stand.z); if (far > WAIT + 3) waits = null; else if (line.now(seconds()).stays > 0.3) boards(); }
      if (chosen && !ride && (looked += dt) > 0.25) { looked = 0; const to = goal(chosen); if (Math.hypot(me.x - to.x, me.z - to.z) < (chosen.reach || 2.4) * 0.8) { chosen = null; way = null; } else if (way) { const left = wayLeft(way, me.x, me.z); if (left.off > 7) seek(); else way = left; } }
      crowd?.step(dt, { x: me.x, y: me.y, z: me.z, turn: me.turn }); if (club) { const inside = rooms.within(me.x, me.z) === club.id, far = Math.hypot(me.x - city.door[0], me.z - city.door[1]); music.at(far, inside, isOpen(club) ? volume : 0); }
    },
    draw(dt = 0.016) { look(); boats?.draw(dt); wares.step(dt, ride || sits || boats?.driving ? "" : buys()); law?.show(dt, tall); lay(); crowd?.show(dt); keepers?.step(dt, { threat: null, camera: made.camera, reach: 40 }); const now = seconds(); rooms.show(now, () => beatAt(now)); for (const { it } of rooms.all) it?.own?.turn?.(now); const drawn = made.render(); boats?.sent(); return drawn; },
    /** What E would do where he stands: { one, stand, says } or null. */
    near() { if (ride) return { ride: true }; const boat = boats?.offers(); if (boat) return { boat: boat.does }; if (boats?.driving) return null; const got = places.near(me.x, me.z, me.turn); return got && { one: got.one, stand: got.stand, open: isOpen(got.one), shut: Boolean(law?.shut(got.one)), ends: got.one.id === last?.id, /** Where a train goes to from here. */ to: got.one.kind === "train" ? line.stops[line.stops.findIndex(({ id }) => id === got.one.id) + 1]?.name || "" : "" }; },
    /** Which house he is in: the place's id, or "". */ inside: () => within(me.x, me.z),
    /** What on show he looks at and can buy right here (wares.js): { id, one: the shop }, or null. */ get ware() { return wares.on ? { id: wares.on.id, one: places.by(within(me.x, me.z)) } : null; }, get wareAt() { return wares.seen(); }, /** All that lies on show in a shop. */ wares: (id) => wares.all(id), /** The same as ids only. */ lies: (id) => wares.all(id).map((one) => one.id),
    choose(id) { chosen = id ? places.by(id) : null; seek(); return way; },
    /** At a halt: he gets on when a train stands there. */ wait(near) { waits = waits || near.ends ? null : near; }, /** He gets off at the next halt, the one `next` says now, or not after all. */ off() { ride.off = ride.off ? "" : this.next?.one.id || ""; }, get next() { if (!ride) return null; const [first] = line.ahead(ride.k, seconds()).filter((row) => row.halts > 0 && row.halts <= line.many / 2 + 4); return first ? { ...first, last: first.one.id === last.id } : null; },
    /** Behind the light of beam.js: he stands somewhere else. */
    async to(id) { const one = places.by(id), { x, z } = one.stands[0]; waits = null; there(x, z, me.turn); await made.settled(); look(); }, there,
    /** He sits down where `city.seat` is, and stands up again where he stood. */ sit() { if (sits || !city.seat) return; was = { x: me.x, z: me.z, turn: me.turn }; sits = true; const { at: [x, z], turn } = city.seat; Object.assign(me, { x, z, turn, up: 0.04, vx: 0, vz: 0 }); look(); }, rise() { if (!sits) return; sits = false; Object.assign(me, was, { up: 0 }); look(); },
    small(small, more = {}) { if (painted) drawSmall(small, painted, { x: me.x, z: me.z, turn: me.turn, places: places.all, way, chosen: chosen?.id, trams: line ? line.all(seconds()) : [], tram: line?.half, isOpen, ...more }); },
    large(large, more = {}) { return painted && drawLarge(large, painted, { x: me.x, z: me.z, turn: me.turn, places: places.all, way, chosen: chosen?.id, trams: line ? line.all(seconds()) : [], isOpen, part: city.part || box, ...more }); },
    size(w, h, ratio) { tall = h * ratio; made.size(w, h, ratio); },
    dispose() { gone = true; law?.dispose(); boats?.dispose(); music.dispose(); crowd?.dispose(); keepers?.clear?.(); wares.dispose(); rooms.dispose(); dots.geometry.dispose(); dots.material.dispose(); made.dispose(); },
  };
  return api;
};
