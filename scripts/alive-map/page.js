/*! Open Historia — the trial map: his people on it, and it moves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own flat map (src/Game/PoliticalMap) with what is new over it (alive/). The life and the events are made up (life.js); in the game they are his own.
import { addGameDays } from "../../src/runtime/gameDates.js";
import { provinceTable, tableProvince } from "../../src/runtime/regions/provinces.js";
import { createFlatMap } from "../../src/Game/PoliticalMap/flatMap.js";
import { madeWhole, placeOf, readShapes } from "../../src/Game/PoliticalMap/geometry.js";
import { buildModel } from "../../src/Game/PoliticalMap/model.js";
import { PALETTE } from "../../src/Game/PoliticalMap/paint.js";
import COLOURS from "../../src/Game/PoliticalMap/colours.json";
import { nearTo } from "../../src/Game/PoliticalMap/round.js";
import { timelineOf } from "../../src/Game/PoliticalMap/timeline.js";
import { coloursOf } from "../../src/Game/PoliticalMap/warScene.js";
import { along, arcOf, seaWay, sunOf } from "../../src/Game/PoliticalMap/alive/moving.js";
import { createNight, lampsOf, paintFaces, paintTags, paintTraffic, paintWay } from "../../src/Game/PoliticalMap/alive/paintAlive.js";
import { faceSize, faceUnder, standing, STEM } from "../../src/Game/PoliticalMap/alive/standing.js";
import { FLIGHTS, SEAWAYS } from "../../src/Game/PoliticalMap/alive/ways.js";
import { HAPPENS, KINDS, NOWHERE, PEOPLE, PLACES, START } from "./life.js";

const $ = (id) => document.getElementById(id), still = () => matchMedia("(prefers-reduced-motion: reduce)").matches, phone = () => innerWidth <= 760;
const WAR_DAYS = 46, WAR_FROM = 8, DAY_MS = 1000, TRIP_DAYS = 4, NIGHT_MS = 40000, FLY_MS = 34000, SAIL_MS = 420000, SAID_MS = 5200, CELL = 192, TAG_DAYS = 7;
const esc = (text) => String(text).replace(/[&<>"]/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[sign]);
const dayOf = (n) => addGameDays(START, n), readable = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const spotOf = (town, id = "") => { const [x, y] = placeOf(...PLACES[town]); const turn = PEOPLE.findIndex((one) => one.id === id) * 2.4; return id && id !== "you" && id !== "clara" ? [x + Math.cos(turn) * 9, y + Math.sin(turn) * 7] : id === "clara" ? [x + 0.7, y + 0.4] : [x, y]; };

// --- The made-up war, worked out day by day by the game's own film of one --------------------------------------------------------------
const warOn = (model) => {
  const holder = (area) => model.holderOf.get(String(area)), owners = Object.fromEntries(model.holderOf), edge = [...new Set([...model.sides].filter(([, ids]) => ids.length > 1).flatMap(([, [a, b]]) => (holder(a) === "Spain" && holder(b) === "France" ? [a] : holder(b) === "Spain" && holder(a) === "France" ? [b] : [])))];
  const beside = (area) => [...new Set([...model.sides.values()].filter((ids) => ids.includes(area)).flat())].filter((id) => id !== area && holder(id) === "Spain");
  const order = []; for (const area of edge) if (!order.includes(area)) order.push(area);
  for (const area of [...order]) for (const next of beside(area)) if (!order.includes(next)) order.push(next);
  const taken = order.slice(0, 7), from = dayOf(WAR_FROM), to = dayOf(WAR_FROM + WAR_DAYS), land = Object.values(owners).filter((who) => who === "Spain").length;
  const news = [{ date: from, side: 0, did: "began", who: "France" }, ...taken.slice(0, -1).map((id, n) => ({ date: dayOf(WAR_FROM + 6 + n * 7), side: 0, did: "took", who: "France", place: model.areaIn.get(id)?.name || "a province", id }))];
  const world = { person: { home: "United Kingdom" }, regionOwnershipOverrides: { ...owners, ...Object.fromEntries(taken.slice(0, -1).map((id) => [id, "France"])) }, regionSovereigntyOverrides: Object.fromEntries(taken.slice(0, -1).map((id) => [id, "Spain"])),
    wars: [{ id: "w", title: "France into Spain", status: "active", sideA: ["France"], sideB: ["Spain"], startedDate: from, fight: { on: to, aims: [{ do: "attack", size: "large" }, { do: "hold", size: "medium" }], came: [], going: { [taken.at(-1)]: { by: 0, km: 20 } }, gained: ["", ""], help: [], news, held: [{ lost: 0, of: 90 }, { lost: taken.length - 1, of: land }] } }] };
  return timelineOf(world, { from, to });
};

const start = async () => {
  const load = async (name) => { const answer = await fetch(name); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer; }, picture = (src) => new Promise((done, fail) => { const one = new Image(); one.onload = () => done(one); one.onerror = () => fail(new Error(src)); one.src = src; });
  const [shapes, faces] = await Promise.all([load("maps/fate-provinces.json").then((one) => one.json()).then((file) => readShapes(madeWhole(file))), picture("faces.webp"), document.fonts?.load("700 20px Figtree").catch(() => {})]);
  const model = buildModel(shapes, provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from })), { colours: COLOURS, people: (id) => tableProvince(id)?.people || 0 });
  let lamps = null; picture("lights.webp").then((one) => { lamps = lampsOf(one, document); dirty = true; }).catch((error) => console.warn(error));
  const night = createNight(document), war = warOn(model), planes = FLIGHTS.map(([a, b]) => arcOf(a, b)), ships = SEAWAYS.map((stops) => seaWay(stops));
  const g = $("alive").getContext("2d");
  let days = 0, runs = !still(), moved = 0, last = performance.now(), dirty = true, marks = [], tags = [], over = null, open = null, warDay = -1, saidTill = 0, show = { faces: true, moves: true, events: true };
  let people, trips, done, born;
  const reset = () => { days = 0; people = new Map(PEOPLE.map((one) => [one.id, { ...one, at: spotOf(one.town, one.id) }])); trips = new Map(); done = new Set(); born = new Map(); open = null; warDay = -1; shut(); };

  // --- Who is where ------------------------------------------------------------------------------------------------------------------
  const lngLat = (town) => PLACES[town];
  const travel = (id, town) => { const one = people.get(id); if (!one || one.town === town || trips.has(id)) return; trips.set(id, { way: arcOf(lngLat(one.town), lngLat(town)), from: days, to: days + TRIP_DAYS, town }); dirty = true; };
  const movesOn = (before) => { for (const { move } of HAPPENS) if (move && before < move.day && days >= move.day) travel(move.who, move.town); };
  const settle = () => { for (const [id, trip] of trips) if (days >= trip.to) { const one = people.get(id); one.town = trip.town; one.at = spotOf(trip.town, id); trips.delete(id); one.line = id === "you" ? trip.town : one.line; if (open?.person === id) openPerson(id); } };
  const gone = (trip) => Math.max(0, Math.min(1, (days - trip.from) / (trip.to - trip.from)));
  const placed = () => [...people.values()].map((one) => { const trip = trips.get(one.id), [x, y] = trip ? along(trip.way, gone(trip)) : one.at; return { ...one, x, y }; });
  const whereSaid = (one) => { const trip = trips.get(one.id); return trip ? `on the way to ${trip.town}` : one.town; };

  // --- What happens ------------------------------------------------------------------------------------------------------------------
  const current = () => HAPPENS.filter((one) => days >= one.day && days < one.day + one.lasts && !done.has(one.id));
  const placeTags = (view) => current().map((one) => {
    const [x, y] = one.at ? placeOf(...one.at) : spotOf(one.town), px = (nearTo(x, view.x) - view.x) * view.k + view.width / 2, py = (y - view.y) * view.k + view.height / 2, h = 28, r = faceSize(view.k), age = (performance.now() - (born.get(one.id) || 0)) / 1000;
    // (Its words only while it is new, or he points at it: after that the tag alone.)
    g.font = "700 14px Figtree, system-ui, sans-serif";
    const long = days - one.day < TAG_DAYS || over?.id === one.id || open?.event === one.id, wide = long ? h + 20 + g.measureText(one.title).width : h;
    let left = px + (one.at ? 8 : r + 22), top = py - (one.at ? h / 2 : r + STEM);
    if (left - h / 2 + wide > view.width - 8) left = Math.max(h, px - r - 14 - wide + h / 2);
    return { ...one, x: left, y: top, h, wide, age };
  }).filter(({ x, y }) => x > -40 && x < view.width + 40 && y > 0 && y < view.height).reduce((all, one) => { while (all.some((other) => Math.abs(other.y - one.y) < 32 && one.x < other.x + other.wide && other.x < one.x + one.wide)) one.y += 33; return [...all, one]; }, []);
  const tagUnder = ([x, y]) => tags.find((one) => x >= one.x - one.h / 2 - 3 && x <= one.x - one.h / 2 + one.wide + 3 && Math.abs(y - one.y) <= one.h / 2 + 4) || null;

  // --- Cards -------------------------------------------------------------------------------------------------------------------------
  const say = (text) => { $("said").textContent = text; $("said").hidden = false; saidTill = performance.now() + SAID_MS; };
  const shut = () => { open = null; $("card").hidden = true; dirty = true; };
  const faceOf = (one) => `<i class="face" style="border-color:${KINDS[one.kind]};background-position:${((one.face % 4) / 3) * 100}% ${(Math.floor(one.face / 4) / 3) * 100}%"></i>`;
  const card = (html, does = []) => { const box = $("card"); box.innerHTML = `<button class="shut" aria-label="Close">✕</button>${html}<div class="does">${does.map(({ say: words }, n) => `<button data-n="${n}">${esc(words)}</button>`).join("")}</div>`; box.hidden = false; box.scrollTop = 0; box.querySelector(".shut").onclick = shut; for (const button of box.querySelectorAll("[data-n]")) button.onclick = () => act(does[button.dataset.n]); dirty = true; if (phone()) $("list").hidden = true; };
  const act = (what) => {
    const one = what.who && people.get(what.who);
    if (what.how === "person") { openPerson(what.id); return; }
    if (what.how === "ring") say(`Your phone opens and rings ${one.name.split(" ")[0]}.`);
    else if (what.how === "text") say(`Your phone opens on your texts with ${one.name.split(" ")[0]}.`);
    else if (what.how === "page") say(`${one.name}'s own page opens.`);
    else if (what.how === "go") { if (people.get("you").town === what.town && !trips.has("you")) say(`You're in ${what.town} already.`); else { travel("you", what.town); say(`You set off for ${what.town}.`); } }
    else if (what.how === "bring") { if (one.town === what.town) say(`${one.name.split(" ")[0]} is there already.`); else { travel(what.who, what.town); say(`${one.name.split(" ")[0]} sets off for ${what.town}.`); } }
    else say(`"${what.say}" goes into your Actions, and you can change the words first.`);
    if (open?.event) done.add(open.event);
    shut();
    if (["go", "bring"].includes(what.how) && !runs) press(true);
  };
  const openPerson = (id) => {
    const one = people.get(id), first = one.name.split(" ")[0]; open = { person: id };
    const head = `<div class="who">${faceOf(one)}<div><h2>${esc(one.name)}</h2><p>${esc(id === "you" ? whereSaid(one) : one.tie)}</p></div></div>`;
    if (id === "you") { card(`${head}<p class="soft">${esc(one.line)}</p>`, one.town === "London" ? [] : [{ say: "Go home", how: "go", town: "London" }]); return; }
    const visit = { say: `Visit ${first}`, how: "go", town: trips.get(id)?.town || one.town };
    card(`${head}<p>${esc(whereSaid(one).replace(/^o/, "O"))}</p><p class="soft">${esc(trips.has(id) ? "You were told of the trip" : one.town === PEOPLE.find((was) => was.id === id).town ? one.knows : `They went to ${one.town}`)}</p>`, one.kind === "enemy" ? [{ say: "Cause trouble", how: "act" }, { say: "Ring", how: "ring", who: id }, { ...visit, say: `Go to ${visit.town}` }, { say: "Open their page", how: "page", who: id }] : [{ say: "Ring", how: "ring", who: id }, { say: "Text", how: "text", who: id }, visit, { say: "Open their page", how: "page", who: id }]);
  };
  const openGroup = (rows) => { open = { group: rows.map(({ id }) => id) }; const towns = [...new Set(rows.map(({ id }) => people.get(id).town))]; card(`<h2>${esc(towns.join(" and "))}</h2>`); const box = $("card").querySelector(".does"); box.className = ""; box.style.marginTop = "12px"; box.innerHTML = rows.map(rowOf).join(""); for (const button of box.querySelectorAll("[data-id]")) button.onclick = () => openPerson(button.dataset.id); };
  const openEvent = (one) => { open = { event: one.id }; card(`<h2>${esc(one.title)}</h2><p>${esc(one.text)}</p><p class="why">${esc(one.why)}</p>`, [...one.does, { say: "Leave it", how: "leave" }]); $("card").querySelector(".does").lastChild.onclick = () => { done.add(one.id); shut(); }; };
  const rowOf = (one) => `<button class="row" data-id="${one.id}">${faceOf(one)}<span><b>${esc(one.name)}</b><small>${esc(one.id === "you" ? whereSaid(people.get("you")) : `${one.tie}, ${whereSaid(people.get(one.id))}`)}</small></span></button>`;
  const openList = () => {
    const box = $("list"); box.innerHTML = [...people.values()].map(rowOf).join("") + `<h3>Not on the map</h3>${NOWHERE.map((one) => `<button class="row" data-lost="${one.id}">${faceOf(one)}<span><b>${esc(one.name)}</b><small>${esc(one.tie)}. You don't know where she is</small></span></button>`).join("")}`;
    for (const button of box.querySelectorAll("[data-id]")) button.onclick = () => { const one = placed().find(({ id }) => id === button.dataset.id); map.flyToPlace([one.x, one.y], 0.35); if (phone()) box.hidden = true; openPerson(one.id); };
    for (const button of box.querySelectorAll("[data-lost]")) button.onclick = () => { const one = NOWHERE.find(({ id }) => id === button.dataset.lost); open = { lost: one.id }; card(`<div class="who">${faceOf(one)}<div><h2>${esc(one.name)}</h2><p>${esc(one.tie)}</p></div></div><p>You don't know where she is, so she isn't on the map.</p>`, [{ say: "Find out where she is", how: "act" }]); };
  };

  // --- The map itself ----------------------------------------------------------------------------------------------------------------
  const room = () => [70, $("card").hidden || phone() ? 14 : 378, phone() && !$("card").hidden ? innerHeight * 0.46 : 66, $("list").hidden || phone() ? 14 : 338];
  let land = null, pointer = null;
  const map = createFlatMap($("map"), { men: $("men"), room, names: (name) => name, still, onView: () => { dirty = true; }, onClick: (province, how) => {
    const [x, y] = how.at, { view } = map, at = [(nearTo(x, view.x) - view.x) * view.k + view.width / 2, (y - view.y) * view.k + view.height / 2], tag = show.events && tagUnder(at), mark = show.faces && faceUnder(marks, at, phone() ? 8 : 3);
    if (tag) { openEvent(HAPPENS.find(({ id }) => id === tag.id)); return; }
    if (mark) { if (mark.rows.length > 1) openGroup(mark.rows); else openPerson(mark.rows[0].id); return; }
    if (open) shut();
    const holder = province?.holder || null; land = holder === land ? null : holder; map.show({ land });
  } });
  map.setModel(model);
  const own = (name) => PALETTE[model.colour(name)] || PALETTE[6];
  const showWar = () => {
    const n = Math.max(-1, Math.min(war.days.length - 1, Math.floor(days) - WAR_FROM)), key = show.events ? n : -1; if (key === warDay) return; warDay = key;
    if (key < 0) { map.war([], { taken: new Map() }); return; }
    const taken = war.heldAt(key), holderAt = (area) => taken.get(String(area)) ?? model.holderOf.get(String(area)), { wars } = war.days[key], recolour = new Map(), colourOf = (name) => recolour.get(name) || own(name);
    const [a] = coloursOf(own("France"), own("Spain")); if (a !== own("France")) recolour.set("France", a);
    map.war(wars.filter(({ going }) => going.length).map((one) => ({ ...one, model, holderAt, colourOf, colours: one.leads.map(colourOf) })), { play: runs, taken, recolour, beside: new Set(["France", "Spain"]) });
  };
  const draw = () => {
    const { view } = map, ratio = view.ratio; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, view.width, view.height);
    if (show.moves) {
      night(g, view, sunOf(dayOf(Math.floor(days)), (19 + (moved / NIGHT_MS) * 24) % 24), lamps);
      // (From far off a few of them; the rest as he goes nearer.)
      const near = view.k > 0.09, list = (ways, kind, ms, step, many) => ways.flatMap((way, n) => (!near && n % step ? [] : Array.from({ length: many }, (_, other) => ({ way, kind, t: (moved / ms + n * 0.377 + other / many) % 1 }))));
      if (!still()) paintTraffic(g, view, [...list(ships, "ship", SAIL_MS, 1, near ? 6 : 2), ...list(planes, "plane", FLY_MS, 2, 1)]);
    }
    if (show.faces) {
      for (const [id, trip] of trips) paintWay(g, view, trip.way, gone(trip), KINDS[people.get(id).kind]);
      const all = placed(), flying = all.filter(({ id }) => trips.has(id)), home = all.filter(({ id }) => !trips.has(id)); marks = [...standing(view, home), ...flying.flatMap((one) => standing(view, [one]))];
      const lit = over?.rows && marks.find((one) => one.rows[0].id === over.rows[0].id) || open?.person && marks.find((one) => one.rows.some(({ id }) => id === open.person));
      paintFaces(g, marks, { picture: (one) => [faces, (one.face % 4) * CELL + 8, Math.floor(one.face / 4) * CELL + 8, CELL - 16], colours: KINDS, over: lit, names: view.k > 0.2 });
    } else marks = [];
    tags = show.events ? placeTags(view) : []; if (tags.length) paintTags(g, tags, { over: over?.id && tags.find(({ id }) => id === over.id) || open?.event && tags.find(({ id }) => id === open.event), still: still() });
  };
  const tick = (now) => {
    requestAnimationFrame(tick); const past = Math.min(100, now - last); if (past < 30 && !dirty) return; last = now;
    if (runs && !open) {
      const before = days; days += past / DAY_MS; moved += past;
      for (const one of HAPPENS) if (before < one.day && days >= one.day) born.set(one.id, now);
      movesOn(before);
      if (Math.floor(before) !== Math.floor(days)) $("date").textContent = readable(dayOf(Math.floor(days)));
      settle(); showWar();
    }
    if (!$("said").hidden && now > saidTill) $("said").hidden = true;
    if ((runs && !open) || dirty || tags.some(({ age }) => age < 4)) { dirty = false; draw(); }
  };
  const press = (on) => { runs = on; $("play").setAttribute("aria-pressed", on); $("pause").setAttribute("aria-pressed", !on); dirty = true; };
  $("play").onclick = () => press(true); $("pause").onclick = () => press(false);
  $("people").onclick = () => { const box = $("list"); box.hidden = !box.hidden; $("people").setAttribute("aria-expanded", !box.hidden); if (!box.hidden) openList(); };
  for (const key of ["faces", "moves", "events"]) $(`t-${key}`).onclick = (event) => { show = { ...show, [key]: !show[key] }; event.currentTarget.setAttribute("aria-pressed", show[key]); if (key === "events" && open?.event) shut(); showWar(); dirty = true; };
  $("in").onclick = () => map.zoomBy(1.6); $("out").onclick = () => map.zoomBy(1 / 1.6); $("whole").onclick = () => map.goHome();
  $("again").onclick = () => { reset(); $("date").textContent = readable(START); $("list").hidden = true; showWar(); map.goHome(); press(true); };
  addEventListener("keydown", (event) => { if (event.key === "Escape") { if (!$("card").hidden) shut(); else $("list").hidden = true; } });
  $("map").addEventListener("pointermove", (event) => { pointer = [event.clientX, event.clientY]; const next = tagUnder(pointer) || faceUnder(marks, pointer); if ((next?.id || next?.rows?.[0].id) !== (over?.id || over?.rows?.[0].id)) { over = next; dirty = true; } if (next) requestAnimationFrame(() => { $("map").style.cursor = "pointer"; }); });
  const fit = () => { const ratio = Math.min(2, devicePixelRatio || 1); map.resize(innerWidth, innerHeight, ratio); $("alive").width = Math.round(innerWidth * ratio); $("alive").height = Math.round(innerHeight * ratio); dirty = true; };
  addEventListener("resize", fit); reset(); fit(); press(runs); $("wait").hidden = true; requestAnimationFrame(tick);
  // (For the pictures of it: shoot.mjs.)
  if (window.__ALIVE_SHOOT__) window.__ALIVE_SHOOT__({ map, to: (day) => { while (days < day) { const before = days; days = Math.min(day, days + 0.5); moved += 500; for (const one of HAPPENS) if (before < one.day && days >= one.day) born.set(one.id, performance.now()); movesOn(before); settle(); } $("date").textContent = readable(dayOf(Math.floor(days))); showWar(); draw(); }, marks: () => marks, tags: () => tags, press, fly: (lng, lat, k) => map.flyToPlace(placeOf(lng, lat), k), cost: () => { const from = performance.now(); for (let n = 0; n < 20; n += 1) draw(); return (performance.now() - from) / 20; } });
};
start().catch((error) => { console.error(error); $("wait").textContent = "The map couldn't be opened. Reload the page to try again."; });
