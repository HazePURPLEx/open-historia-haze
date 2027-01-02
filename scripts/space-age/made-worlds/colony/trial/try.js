/*! Open Historia — the trial of a colony one walks in: the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. He comes down, walks, chooses what is built and where it stands, sixty days go by and it is there. tryBuild.mjs puts this and what it loads side by side.
import { Group, Vector3 } from "three";
import { createCrowd } from "../../../../../src/Game/Space/made/crowd/crowd.js";
import { createMade } from "../../../../../src/Game/Space/made/scene.js";
import colony from "../../../../../src/Game/Space/made/worlds/colony-town.js";
import { inSteps } from "../../../../../src/Game/Space/fly/pace.js";
import { createWalker, EYE } from "../../../../../src/Game/Space/walk/walker.js";
import { districtOf } from "../../../../../src/runtime/space/age/districts.js";
import { covers, placed } from "../plan/boxes.js";
import { createAbove } from "./above.js";
import { carStops, createCars } from "./cars.js";
import { createDrive } from "./drive.js";
import { createGlasshouse } from "./glasshouse.js";
import { footing, FAR, fieldPlace, groundOf, HOUSE, inside, level, LOCK, NEAR, streetPlace } from "./ground.js";
import { createHouses, stopsAt } from "./houses.js";
import { createOutlines, sizeOf, stopsOf } from "./outlines.js";
import { createPlaces, GOALS } from "./places.js";
import { createBook } from "./rules.js";
import settlers, { SUITED } from "./settlers.js";
import { HALF, lineOf, longOf, nearestOn, savedWay } from "../plan/ways.js";
import { createQuarter } from "./quarter.js";
import { createStrewn } from "./strewn.js";
import { createWays } from "./ways.js";

const $ = (id) => document.getElementById(id), KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, held = {}, TIERS = ["low", "medium", "maximum"];
const START = { x: 5.6, z: 26.6, turn: innerWidth < innerHeight ? -0.5 : -0.12, up: 0.04 }, DOWN = 11, ROUND = 105, DOORS = [{ z: LOCK - 0.14, zones: [3, 4] }, { z: NEAR - 0.25, zones: [5, 6] }], WINGS = 1.0, FREE = 1.9, SPIN = 1.1, OVER = 0.35 /* (stones no higher than this don't keep a building away) */;
const aside = [], above = createAbove(); let picked = null, pressed = null;
let it = null, walker = null, crowds = [], glasshouse = null, houses = null, book = null, strewn = null, before = 0, tier = matchMedia("(pointer: coarse)").matches ? "low" : "maximum", said = 0, down = 0, spot = null, walls = null, cars = null, buggy = null, there = false, waited = 0, shown = "", hinted = 0, outlines = null, places = null, hand = null, listed = false, caught = false, ways = null, done = 0, aimed = "", quarter = null; const took = [], doors = [], sites = new Map(), drawn = [];
const size = () => it.size(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5)), smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const number = (n) => Math.round(n).toLocaleString("en-GB"), date = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const high_ = new Vector3(); let room = null;
/** What stops him: what was shaped so (its stops), people, a closed door, the machine, and the glasshouse once it is begun. */
const solidOf = () => {
  const own = it.solid(), rounds = (x, z) => {
    const list = [...carStops, ...quarter.rounds(x, z)]; for (const door of doors) if (door.open < 0.6) for (let a = -0.9; a <= 0.91; a += 0.3) list.push([a, door.z, 0.22]); list.push(...glasshouse.legs, ...ways.stops);
    if (glasshouse.site) { list.push(...glasshouse.stops); if (glasshouse.state !== "stands" || glasshouse.door < 0.6) for (let a = -0.9; a <= 0.91; a += 0.3) { const to = placed(glasshouse.site, a, HOUSE.long / 2 - 0.5); list.push([to.x, to.z, 0.25]); } } for (const { rounds: own_ } of sites.values()) list.push(...own_); return list;
  };
  room = (x, z, r, y = 0, loose = false) => { const to = { x, z }; for (const crowd of crowds) crowd.clear(to, r, y); const all = rounds(x, z); for (let turn = 0; turn < 6; turn += 1) { let moved = false; for (const [a, b, wide] of all) { const dx = to.x - a, dz = to.z - b, d = Math.hypot(dx, dz), least = wide + r; if (d < least - 1e-5) { const k = d > 1e-4 ? least / d : 0; to.x = k ? a + dx * k : a + least; to.z = b + dz * (k || 1); moved = true; } } const next = own.clear(to.x, to.z, r, [...[...sites.values()].map(({ site }) => site), ...quarter.sites].some((site) => covers(site, to.x, to.z, r)) ? y + OVER : y, loose) /* (The small stones under a building are gone.) */; if (Math.hypot(next.x - to.x, next.z - to.z) > 1e-5) moved = true; to.x = next.x; to.z = next.z; if (next.tight) to.tight = true; if (!moved) break; } return to; };
  walls = (x, z, r, y, loose) => { const to = room(x, z, r, y, loose), own_ = buggy ? buggy.clear(to.x, to.z, r) : to; if (own_.x === to.x && own_.z === to.z) return to; const last = room(own_.x, own_.z, r, y, loose); return { ...last, tight: last.tight || Math.hypot(last.x - own_.x, last.z - own_.z) > 1e-4 }; };
  return { ...own, clear: walls };
};
const place = () => {
  const me = walker?.me || { ...START, y: 0 }, c = it.camera; if (down < DOWN) {
    // (Down in a wide bend from high over the field to where he will stand; the last of it slowly. Until the town has come whole he circles over it, always lower.)
    const k = smooth(Math.min(1, down / DOWN)), q = 1 - (1 - k) ** 1.6, y = me.y + EYE, high = (1 - q) ** 1.35; c.position.set(mix(62, me.x, q), y + 84 * high, mix(66, me.z, q)); const way = 0.75 + waited * 0.05, over = 150 + 170 * Math.exp(-waited / 16), still = 1 - smooth(Math.min(1, down / 5)); c.position.lerp(high_.set(9 + Math.sin(way) * over * 1.1, over, -4 + Math.cos(way) * over * 1.1), still); const to = smooth(Math.min(1, Math.max(0, (k - 0.55) / 0.45))); c.lookAt(mix(9, me.x + Math.sin(me.turn) * 12, to), mix(0, y + Math.sin(me.up) * 12, to), mix(-4, me.z - Math.cos(me.turn) * 12, to)); it.follow(c.position.x, c.position.z); return;
  }
  if (buggy?.driving) { buggy.view(c); it.follow(me.x, me.z); return; }
  const level = Math.cos(me.up), y = me.y + EYE + Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); above.places(c); if (above.me.part > 0.5) it.follow(above.me.x, above.me.z); else it.follow(me.x, me.z);
};
/** The two doors of the way out: each draws aside for whoever comes, and shuts behind them. */
/** What nobody can see from where he stands is left out: from outside what lies deep in the shops (unless he looks in through the glass at the street's far end), from the street what stands beside its walls. (town.py's INNER and OUTER.) */
const seen = () => { const { x, z } = walker.me, home = down >= DOWN && above.me.part === 0 && inside(x, z), street = home && z < NEAR; for (const [mesh, zone] of aside) mesh.visible = zone === 7 ? home || above.me.part > 0 || (down >= DOWN && z < FAR + 2) : !street; };
const opens = (dt) => { const all = [walker.me, ...crowds.flatMap((crowd) => crowd.mind.list)]; for (const door of doors) { const near = all.some((one) => Math.abs(one.x) < 1.6 && Math.abs(one.z - door.z) < FREE), was = door.open; door.open = Math.min(1, Math.max(0, was + (near ? dt : -dt) * 2.4)); if (door.open !== was) for (const { mesh, x, side } of door.wings) { mesh.matrix.elements[12] = x + side * WINGS * smooth(door.open); mesh.matrixWorldNeedsUpdate = true; } } };

const card = (html) => { if (html === shown) return; shown = html; $("card").hidden = !html; $("card").innerHTML = html; for (const one of $("card").querySelectorAll("button")) if (one.dataset.key === "Q") { one.onpointerdown = () => { held.spin = true; }; one.onclick = (e) => { if (!e.detail) act("Q"); }; } else one.onclick = () => { act(one.dataset.key); one.blur(); }; };
const key = (letter, words, quiet) => `<button data-key="${letter}"${quiet ? " class=quiet" : ""}><b>${letter}</b>${words}</button>`, credits = (price) => `${number(price / 1000)} credits`, brought = (lines) => (lines.length ? `<ul>${lines.map((line) => `<li>${line}</li>`).join("")}</ul>` : "");
const top = () => { $("top").innerHTML = `<span>First Light</span><span>${date(book.day)}</span><span>${credits(book.credits)}</span><span>${number(book.people)} people</span>`; };
const nameOf = (what) => (what === "farm" ? "glasshouse" : districtOf(what).name.toLowerCase()), whole = (what) => (what === "farm" ? "Farm: a glasshouse" : districtOf(what).name), plural = (what) => what === "homes" || what === "works" || what === "air", isOr = (what) => (plural(what) ? "are" : "is"), stood = () => [...quarter.sites, ...[...sites.values()].map(({ what, site }) => ({ ...site, name: nameOf(what), stands: plural(what) ? "stand" : "stands" }))];
const free = (x, z, r) => { const to = it.solid().clear(x, z, r, level(x, z) + OVER); return Math.hypot(to.x - x, to.z - z) < 1e-3 && ![...carStops, ...(buggy?.stops || []), ...(glasshouse.legs || [])].some(([a, b, wide]) => Math.hypot(x - a, z - b) < wide + r); };
const full = () => { if (book.next >= 0) return ""; const many = book.waits; return many ? `First Light has room for no more buildings yet. The next can come when ${number(many)} people live here.` : "First Light has room for no more buildings."; };

// --- The list of what one can build ----------------------------------------------------------------------------------------------------------------------
const shut = () => { listed = false; $("list").hidden = true; };
/** Every kind, what is needed most first. The mouse is let go so that he can press; it is caught again with what he picks. */
const opensList = () => {
  hand = null; listed = true; for (const k of Object.keys(held)) held[k] = false; caught = document.pointerLockElement === $("play"); if (caught) document.exitPointerLock(); const all = book.kinds();
  $("list").innerHTML = `<header><h2>What shall be built?</h2><button class="quiet" data-shut><b>B</b>Close</button></header><p>Each is ready in ${book.ready} days. You have ${credits(book.credits)}.</p><div>${all.map(({ what, does, price, poor, first }) => `<button data-what="${what}"${first ? " class=first" : ""}><strong>${whole(what)}</strong><em${poor ? " class=poor" : ""}>${credits(price)}</em><span>${first ? `Needed most. ${first}` : does}</span></button>`).join("")}<button data-what="road"><strong>Road</strong><em>Free</em><span>Wide enough for the rover. You draw it from above.</span></button><button data-what="path"><strong>Path</strong><em>Free</em><span>Slabs to walk on. You draw it from above. Every building gets its own path to the nearest road by itself.</span></button></div>`;
  $("list").hidden = false; $("list").scrollTop = 0; $("list").querySelector("[data-shut]").onclick = shut; for (const one of $("list").querySelectorAll("[data-what]")) one.onclick = () => { if (HALF[one.dataset.what]) { shut(); if (!above.me.on) rises(); picked = null; hand = { way: one.dataset.what, points: [] }; return; } houses.wants(one.dataset.what); hand = { what: one.dataset.what, turn: above.me.on ? -above.me.turn : -walker.me.turn }; picked = null; shut(); if (caught && !above.me.on) Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); }; $("list").querySelector("[data-what]").focus({ preventScroll: true });
};
/** The arrows go through the list while it is open. */
const steps = (by) => { const all = [...$("list").querySelectorAll("[data-what]")], at = all.indexOf(document.activeElement); all[(at + by + all.length) % all.length].focus(); };

// --- Building it -----------------------------------------------------------------------------------------------------------------------------------------
/** What he built stands as far as it has come: in lines only until its shape is there, and every glasshouse after the first. */
const grows = (dt) => { for (const { at, part } of book.his) { const one = sites.get(at); if (one.real) glasshouse.step(dt, walker.me, part); else if (!houses.stands(one.what, one.site, part)) outlines.stands(one.what, one.site, part); else if (!one.shaped) { one.shaped = true; one.rounds = stopsAt(one.site, houses.stopsOf(one.what)); outlines.stands(one.what, one.site, null); } } };
const builds = () => {
  const got = book.build(spot, hand.what); if (got.problem) { hand.said = got.problem; return; }
  const site = spot, what = hand.what, real = what === "farm" && glasshouse.state === "none"; site.at = got.at; if (real) glasshouse.begins(site, places.rigs(site, stood())); sites.set(site.at, { what, site, real, brings: spot.brings, rounds: real ? [] : stopsAt(site, stopsOf(what)) }); lays(); hand = spot = null; picked = site.at; outlines.shows("", null); grows(0); it.shadows(); leaves(site);
};
/** Roads, paths and the small stones, as they are now that something was built, drawn or taken away. */
const lays = () => {
  const all = stood(), built = new Set(book.his.filter(({ part }) => part >= 1).map(({ at }) => at)), paths = places.paths(all.filter(({ at, town }) => town || built.has(at)), all); done = built.size; ways.shows({ drawn, paths, sites: all });
  const lines = [...drawn, ...paths].flatMap(({ line }) => line), reach = [0, 1].flatMap((k) => [Math.min, Math.max].map((most, n) => most(...lines.map((one) => one[k])) + (n ? 3 : -3))); strewn.clears(all, lines.length ? ways.on : null, reach);
};
// --- Roads and paths, drawn from above -------------------------------------------------------------------------------------------------------------------
/** Where a point would lie: on the middle of a road or path that is close by, else where he points. */
const joins = ({ x, z }) => { let best = null; for (const { line, half } of [...GOALS, ...drawn.map(({ kind, line }) => ({ line, half: HALF[kind] }))]) { const on = nearestOn(line, x, z); if (on.far < half + 1 && (!best || on.far < best.far)) best = on; } return best ? { point: [best.x, best.z], joined: true } : { point: [x, z], joined: false }; };
const ends = () => { const saved = savedWay({ kind: hand.way, points: hand.points }); drawn.push({ ...saved, line: lineOf(saved.points) }); hand = null; aimed = ""; ways.draws(null); lays(); };
/** A press: the next point. It ends with a second press on the same spot, or where it meets another. */
const points = (at) => { const { point, joined } = joins(at), last = hand.points.at(-1); if (last && Math.hypot(at.x - last[0], at.z - last[1]) < 1.5) { if (hand.points.length > 1) ends(); return; } if (places.wayWhy(hand.way, [...hand.points, point], stood())) return; hand.points.push(point); aimed = ""; if (joined && hand.points.length > 1) ends(); };
/** The line in his hand, up to where he points, and the card beside it. */
const draws = () => {
  const { way, points: own } = hand, to = above.me.point && joins(above.me.point).point, key_ = `${own.length},${to?.map((v) => v.toFixed(1))},${above.me.far.toFixed(0)}`; if (key_ !== aimed) { aimed = key_; const near = to && own.length && Math.hypot(to[0] - own.at(-1)[0], to[1] - own.at(-1)[1]) < 1.5, all = to && !near ? [...own, to] : own; hand.why = all.length ? places.wayWhy(way, all, stood()) : ""; const line = lineOf(all); hand.long = longOf(line); ways.draws(line, HALF[way], Boolean(hand.why), all, above.me.far * 0.0016); }
  card(`<h2>${way === "road" ? "Road" : "Path"}</h2><p>${own.length ? "Press for each next point. It ends with a double click, or where it meets another road or path." : "Press where it begins."}</p>${own.length ? `<dl><dt>Long</dt><dd>${number(hand.long)} m</dd></dl>` : ""}${hand.why ? `<p class="no">${hand.why}</p>` : ""}${own.length > 1 ? key("E", "End it here") : ""}<div class="two">${own.length ? key("R", "One back", true) : ""}${key("X", "Put away", true)}</div>`);
};
/** Nobody is left standing inside a building. */
const leaves = (site) => { const { me } = walker; if (covers(site, me.x, me.z, 0.4)) { const to = placed(site, 0, site.long / 2 + 2); Object.assign(me, { x: to.x, z: to.z, vx: 0, vz: 0 }); } };
/** Up over the town, or down again to where he stands. */
const rises = () => { above.goes(walker.me); picked = null; pressed = null; spot = null; if (hand?.way) { hand = null; aimed = ""; } ways.draws(null); if (above.me.on && document.pointerLockElement) document.exitPointerLock(); $("play").classList.toggle("above", above.me.on); $("view").innerHTML = `<b>V</b>${above.me.on ? "On foot" : "From above"}`; $("hint").hidden = true; };
/** Q held, on the keys or with a finger on its button. */
const spins = (dt) => { if (hand?.what && held.spin) hand.turn = (hand.turn + dt * SPIN) % (2 * Math.PI); };
/** Into the buggy, or out beside it. */
const gets = () => { const did = buggy.use(); if (did === "in" || did === "out") { held.jump = false; picked = null; } };
const act = (what) => {
  if (down < DOWN) return; if (buggy?.driving) { if (what === "E") gets(); return; } if (what === "B") { if (listed) shut(); else opensList(); return; } if (listed) return; if (what === "V") { rises(); return; }
  if (hand?.way) { if (what === "E" && hand.points.length > 1) ends(); if (what === "R") { hand.points.pop(); aimed = ""; } if (what === "X") { hand = null; aimed = ""; ways.draws(null); } return; }
  if (!hand && what === "R" && drawn.includes(picked)) { drawn.splice(drawn.indexOf(picked), 1); picked = null; ways.draws(null); lays(); return; }
  if (hand && what === "Q") hand.turn += Math.PI / 12; if (hand && what === "X") { hand = spot = null; outlines.shows("", null); }
  if (hand && what === "E" && spot && !spot.why && !spot.poor) builds();
  if (!hand && what === "E" && !above.me.on && buggy?.offers() === "in") { gets(); return; }
  if (!hand && what === "R" && book.his.length && !book.builds) {
    const at = book.his.at(-1).at, { site, real, what: kind } = sites.get(at); book.back(); sites.delete(at); if (real) glasshouse.gone(); else { houses.gone(at); outlines.stands(kind, site, null); } lays();
    leaves(site); picked = null; it.shadows();
  } top();
};
/** What the card says: only what he can do where he stands. */
const says = () => {
  const { me } = walker, up = above.me.on, drives = Boolean(buggy?.driving), inHand = Boolean(hand) || listed || drives; $("build").hidden = $("view").hidden = inHand; if (listed) { card(""); outlines.shows("", null); ways.draws(null); return; }
  if (drives) { spot = null; outlines.shows("", null); const now = buggy.offers(); card(`<h2>Your buggy</h2><p>${now === "stop" ? "W and S drive, A and D steer, Space brakes." : now === "blocked" ? "There is no room to get out here. Drive on a little." : "W and S drive, A and D steer, Space brakes."}</p>${now === "out" ? key("E", "Get out") : ""}`); return; }
  if (!hand && !up && buggy?.offers() === "in") { spot = null; outlines.shows("", null); card(`<h2>A parked buggy</h2>${key("E", "Get in and drive")}`); return; }
  if (hand?.way) { spot = null; outlines.shows("", null); draws(); return; }
  if (!hand && drawn.includes(picked)) { ways.draws(picked.line, HALF[picked.kind], false, [], above.me.far * 0.0016); card(`<h2>Your ${picked.kind}</h2><dl><dt>Long</dt><dd>${number(longOf(picked.line))} m</dd></dl>${key("R", "Take it away")}`); return; } if (!aimed) ways.draws(null);
  if (hand) {
    const away = key("X", "Put away", true), kind = book.kinds().find((one) => one.what === hand.what); if (up && !above.me.point) { spot = null; outlines.shows("", null); card(`<h2>${whole(hand.what)}</h2><p>Point at the ground where it shall stand.</p>${away}`); return; } if (!up && inside(me.x, me.z)) { spot = null; outlines.shows("", null); card(`<h2>${whole(hand.what)}</h2><p>${plural(hand.what) ? "They stand" : "It stands"} outside. Go out through the airlock and choose the place.</p>${away}`); return; }
    spot = up ? places.points(above.me.point, sizeOf(hand.what), hand.turn, stood()) : places.looks({ x: me.x, z: me.z, turn: me.turn, up: me.up, eye: EYE }, sizeOf(hand.what), hand.turn, stood()); spot.why = full() || spot.why; outlines.shows(hand.what, spot); spot.poor = kind.poor; spot.brings = spot.why ? [] : book.brings(spot, hand.what); const no = hand.said || spot.why || (kind.poor ? `You have ${credits(book.credits)}, and that isn't enough.` : "");
    card(`<h2>${whole(hand.what)}</h2>${brought(spot.brings)}<dl><dt>Price</dt><dd>${credits(kind.price)}</dd><dt>Ready in</dt><dd>${book.ready} days</dd></dl>${no ? `<p class="no">${no}</p>` : key("E", "Build it here")}<div class="two">${key("Q", "Hold: turn", true)}${away}</div>`); return;
  }
  spot = null; outlines.shows("", null); const all = book.his, last = all.at(-1), own = up && all.find(({ at }) => at === picked); if (!last || (up ? !own && !book.builds : inside(me.x, me.z))) { card(""); return; }
  if (own ? own.part < 1 : book.builds) { const one = own || all.findLast(({ part }) => part < 1), { what } = sites.get(one.at); card(`<h2>Your ${nameOf(what)} ${isOr(what)} being built</h2><p>Day ${one.been} of ${one.days}. ${up ? "You can build something else meanwhile." : "You can walk about meanwhile, or build something else."}</p>`); return; }
  const near = own ? { at: own.at, ...sites.get(own.at) } : all.map(({ at }) => ({ at, ...sites.get(at) })).sort((a, b) => Math.hypot(me.x - a.site.x, me.z - a.site.z) - Math.hypot(me.x - b.site.x, me.z - b.site.z))[0]; if (!up && Math.hypot(me.x - near.site.x, me.z - near.site.z) > 45) { card(""); return; }
  card(`<h2>Your ${nameOf(near.what)} ${isOr(near.what)} ready</h2>${near.real || near.shaped ? "" : "<p>Only the outline stands here: this trial has one glasshouse in full.</p>"}${brought(near.brings)}${near.at === last.at ? key("R", "Take it back: money and days too") : ""}`);
};
const turn = (now) => {
  requestAnimationFrame(turn); const real = Math.min(0.5, (now - before) / 1000), some = Math.min(real, 0.1); before = now; if (!there) { waited += some; it.all.seconds.value += real; place(); it.render(); return; } if (down < DOWN) { waited += some; down += some; if (down >= DOWN) $("hint").hidden = false; } else inSteps(real, (dt) => { opens(dt); spins(dt); above.step(dt, held); if (above.me.part > 0) return; buggy?.step(dt, held); if (buggy?.driving) return; walker.step(dt, held); if (Math.hypot(walker.me.x, walker.me.z) > ROUND) { const k = ROUND / Math.hypot(walker.me.x, walker.me.z); walker.me.x *= k; walker.me.z *= k; } });
  for (const crowd of crowds) crowd.step(some, walker.me); it.all.seconds.value += real; if (book.builds) { book.runs(Math.min(real, 0.25)); if (!book.builds) it.shadows(); top(); } grows(real); if (there && book.his.filter(({ part }) => part >= 1).length !== done) lays();
  place(); if (down >= DOWN && above.me.on && above.me.screen) above.me.point = above.ground(it.camera, ...above.me.screen); if (down >= DOWN) says(); if (!$("hint").hidden) { hinted += some; if (hinted > 20 || hand || listed || buggy?.driving || sites.size || inside(walker.me.x, walker.me.z)) $("hint").hidden = true; } for (const crowd of crowds) crowd.show(some); cars?.near(walker.me.x, walker.me.z); seen(); const drawn = it.render(); took.push(now); while (took.length > 1 && now - took[0] > 1000) took.shift();
  if (now - said > 500) { let most = 0; for (let n = 1; n < took.length; n += 1) most = Math.max(most, took[n] - took[n - 1]); $("told").textContent = `${took.length - 1} pictures a second, longest ${Math.round(most)} ms`; $("more").textContent = `${(drawn.triangles / 1e6).toFixed(1)} million triangles in ${drawn.calls} pieces`; said = now; }
};
const say = () => { for (const one of TIERS) $(one).setAttribute("aria-pressed", String(one === tier)); }, graphics = (how) => { if (!it || tier === how) return; tier = how; say(); it.graphics(tier); took.length = 0; };
/** All of it comes while he reads the page's first words, and goes on coming while he is on his way down. */
const failed = (error) => { console.error(error); $("talk").hidden = false; $("play").hidden = true; $("wait").hidden = false; $("wait").textContent = "The colony didn't come. Reload the page to try again; if it stays like this, your browser may be drawing without the graphics card."; };
const townGroup = () => { let group = null; it.scene.traverse((mesh) => { if (mesh.userData.zone === 0 && mesh.parent !== glasshouse.group) group = mesh.parent; }); return group; };
const got = async (file) => { const answer = await fetch(file); if (!answer.ok) throw new Error(`${file}: ${answer.status}`); return answer.blob(); };
const world = (async () => { const skins = await got("skins.webp"); it = createMade({ canvas: $("c"), say: colony, hour: "dusk", worker: () => new Worker("worker.js"), skins, base: "" }); it.graphics(tier); size(); place(); })();
const town = (async () => {
  const folk = got("people.bin"); await world; glasshouse = createGlasshouse({ made: it }); houses = createHouses({ made: it }); quarter = createQuarter(houses); const comes = quarter.comes(); await glasshouse.ready(); book = createBook(); await it.ready(); await comes; strewn = createStrewn({ made: it, town: townGroup() }); outlines = createOutlines({ made: it }); places = createPlaces({ free, ways: () => drawn });
  ways = createWays({ made: it, town: townGroup(), free }); const wings = new Map(); it.scene.traverse((mesh) => { const zone = mesh.userData.zone; if (zone >= 3 && zone <= 6 && mesh.parent !== glasshouse.group) wings.set(zone, [...(wings.get(zone) || []), mesh]); }); for (const { z, zones } of DOORS) doors.push({ z, open: 0, wings: zones.flatMap((zone, n) => (wings.get(zone) || []).map((mesh) => ({ mesh, x: mesh.matrix.elements[12], side: n ? 1 : -1 }))) });
  const file = await (await folk).arrayBuffer(), people = new Group(), indoors = await createCrowd({ made: Object.create(it, { scene: { value: people } }), place: streetPlace(it), people: settlers, file, most: 34, hour: 12 }), outdoors = await createCrowd({ made: it, place: fieldPlace(it), people: { ...settlers, who: ({ nth }) => (SUITED.includes(nth) ? 1 : 0), pairs: 0, day: [{ till: 24, does: { view: 3, stroll: 2 } }] }, file: file.slice(0), most: 2, seed: 5, hour: 12 }); indoors.many(34); outdoors.many(2); crowds = [indoors, outdoors]; it.scene.add(people); aside.push([people, 7]); it.scene.traverse((mesh) => { const zone = mesh.userData.zone; if ((zone === 7 || zone === 8) && mesh.parent !== glasshouse.group) aside.push([mesh, zone]); });
  walker = createWalker({ ...START, solid: solidOf(), ground: groundOf(() => (glasshouse.state === "stands" ? glasshouse.site : null), houses.floor), sea: -1e9 }); walker.me.up = START.up; for (let n = 0; n < 300; n += 1) for (const crowd of crowds) crowd.step(0.1, walker.me); place(); for (const crowd of crowds) crowd.show(0.03); outlines.shows("farm", { x: 30, y: 0, z: 9.5, turn: 0, ...sizeOf("farm"), why: "" }); it.render(); outlines.shows("", null); it.render(); top(); lays(); there = true;
  createCars({ made: it }).then((some) => { cars = some; }, (error) => console.error(error));
  createDrive({ made: it, walker, ground: groundOf(() => (glasshouse.state === "stands" ? glasshouse.site : null), houses.floor), clear: (...where) => room(...where), edge: ROUND }).then((one) => { buggy = one; it.shadows(); }, (error) => console.error(error));
})();
world.catch(failed); town.catch(failed);
const go = async () => { $("go").disabled = true; $("talk").classList.add("goes"); await world; $("talk").hidden = true; $("play").hidden = false; say(); before = performance.now(); requestAnimationFrame(turn); };
$("build").onclick = () => { act("B"); $("build").blur(); }; $("view").onclick = () => { act("V"); $("view").blur(); }; $("go").onclick = () => { go().catch(failed); }; for (const one of TIERS) $(one).onclick = () => { graphics(one); $(one).blur(); };
window.addEventListener("keydown", (e) => { if (it && !$("play").hidden && !e.repeat) { if (e.code === "KeyG") graphics(TIERS[(TIERS.indexOf(tier) + 1) % 3]); if (e.code === "KeyQ") held.spin = true; if (/^Key[EXBRV]$/.test(e.code) && !e.ctrlKey && !e.metaKey) act(e.code.slice(3)); if (e.code === "Escape" && listed) shut(); } if (listed) { const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code]; if (by) { e.preventDefault(); steps(by); } return; } const k = KEYS[e.code]; if (k) { held[k] = true; if (it) e.preventDefault(); } }); window.addEventListener("keyup", (e) => { if (e.code === "KeyQ") held.spin = false; const k = KEYS[e.code]; if (k) held[k] = false; }); window.addEventListener("blur", () => { for (const k of Object.keys(held)) held[k] = false; }); window.addEventListener("resize", () => { if (it) size(); });
// Turning: the mouse or a finger drawn over the picture; on a phone the left side walks.
const fingers = new Map(), aims = (e) => { above.me.screen = [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2]; };
/** From above: drawn over the ground it moves the picture (with the right button it turns it, with two fingers it comes nearer); a press builds what he holds, or shows the card of what stands there. A finger first puts the building there, and the button on the card builds it. */
const over = (e, f) => { if (e.pointerType === "mouse" || (fingers.size < 2 && pressed && pressed.moved < 8 && hand)) aims(e); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; if (fingers.size > 1) { const other = [...fingers].find(([id]) => id !== e.pointerId)[1], was = Math.hypot(f.x - other.x, f.y - other.y), now = Math.hypot(e.clientX - other.x, e.clientY - other.y); if (now > 1) above.nears(was / now); if (pressed) pressed.moved = 99; } else if (pressed) { pressed.moved += Math.hypot(dx, dy); if (pressed.moved > 6) { if (pressed.button === 2) above.turns(dx * 0.006); else above.drags(dx, dy, window.innerHeight); } } f.x = e.clientX; f.y = e.clientY; };
const presses = (e) => { const one = pressed; pressed = null; if (!one || one.moved > 6 || one.button || e.type !== "pointerup") return; aims(e); above.me.point = above.ground(it.camera, ...above.me.screen); if (hand?.way) { if (above.me.point) points(above.me.point); return; } if (hand) { says(); if (e.pointerType === "mouse") act("E"); return; } const on = above.me.point && [...sites.values()].find(({ site }) => covers(site, above.me.point.x, above.me.point.z, 1.5)); const to = above.me.point, way = !on && to && drawn.find(({ kind, line }) => nearestOn(line, to.x, to.z).far < HALF[kind] + 0.4); picked = on ? on.site.at : way || null; }; $("play").addEventListener("pointerdown", (e) => { if (e.target.closest("button,#list")) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, walks: e.pointerType !== "mouse" && e.clientX < window.innerWidth * 0.4 }); if (above.me.on) { pressed = { x: e.clientX, y: e.clientY, moved: 0, button: e.button, id: e.pointerId }; if (e.pointerType !== "mouse") aims(e); return; } if (e.pointerType === "mouse") Promise.resolve($("play").requestPointerLock?.()).catch(() => {}); });
window.addEventListener("pointermove", (e) => { if (!walker || down < DOWN) return; const f = fingers.get(e.pointerId); if (above.me.on) { over(e, f); return; } if (document.pointerLockElement === $("play")) { if (buggy?.driving) buggy.look(e.movementX * 0.0022, -e.movementY * 0.0022); else walker.look(e.movementX * 0.0022, -e.movementY * 0.0022); return; } if (!f) return; if (f.walks) { const dx = e.clientX - f.x0, dy = e.clientY - f.y0; Object.assign(held, { ahead: dy < -14, back: dy > 14, left: dx < -22, right: dx > 22, fast: dy < -70 }); } else if (buggy?.driving) buggy.look(-(e.clientX - f.x) * 0.005, (e.clientY - f.y) * 0.005); else walker.look(-(e.clientX - f.x) * 0.005, (e.clientY - f.y) * 0.005); f.x = e.clientX; f.y = e.clientY; });
window.addEventListener("wheel", (e) => { if (listed) return; if (hand?.what) hand.turn += Math.sign(e.deltaY) * (Math.PI / 24); else if (above.me.on) above.nears(Math.exp(Math.max(-1, Math.min(1, e.deltaY / 100)) * 0.12)); }, { passive: true });
for (const kind of ["pointerup", "pointercancel"]) window.addEventListener(kind, (e) => { held.spin = false; if (above.me.on) presses(e); if (fingers.get(e.pointerId)?.walks) Object.assign(held, { ahead: false, back: false, left: false, right: false, fast: false }); fingers.delete(e.pointerId); });
$("play").addEventListener("contextmenu", (e) => e.preventDefault());
// (For play.mjs, which plays this page through.)
window.trial = { get it() { return it; }, get walker() { return walker; }, get crowds() { return crowds; }, get glasshouse() { return glasshouse; }, get houses() { return houses; }, get strewn() { return strewn; }, free, get quarter() { return quarter; }, footing, get hand() { return hand; }, sites, drawn, get ways() { return ways; }, get book() { return book; }, get spot() { return spot; }, get there() { return there; }, get cars() { return cars; }, get buggy() { return buggy; }, get landed() { return down >= DOWN; }, doors, held, above, get places() { return places; }, get stood() { return stood(); }, sizeOf };
