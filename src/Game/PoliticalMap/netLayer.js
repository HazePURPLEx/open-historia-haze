/*! Open Historia — the Net, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The fourth map (docs/integration/the-net/plan.md, "On the map"): land in points of light, lines between cities, a ring of six at each country's
// first city, and gold for what is his. It takes the place of paint.js on the flat map's own canvas, with the same view, so that place and size stay
// as he goes from Political to it and back; flatMap.js says when. What is his comes from runtime/net/view.js and from nowhere else.
// Two canvases: the map itself, drawn when it has moved or changed, and over it the points that travel its lines (points), thirty times a second.
import { FAR_SCALE, landPath, linePath } from "./paint.js";
import { placeOf, WORLD_KM } from "./geometry.js";
import { alongBend, bendOf, netPlaces, partOf, setApart, wireOf } from "./netPlaces.js";
import { NET_CAUGHT, NET_CHAOS, NET_GOLD, NET_SYSTEMS, noticeColour } from "./netSystems.js";
import { nearTo, turnsOf } from "./round.js";
import { paintTowns, townList, townsAt } from "./towns.js";

const SEA = "#04080b", LAND = "#04161a", DOTS = "#1f6a6b", EDGE = "#1f6f72", GRID = "#0a1a1e", LINE = "#2b8f92", WHITE = "#f3f1ea";
const FONT = "Figtree, system-ui, sans-serif";
// Land that is his: the ground itself, dark, and its points of light, quieter than the marks that stand on it.
const UNDER = { [NET_GOLD]: "#241800", [NET_CHAOS]: "#2b0f00" }, LIT = { [NET_GOLD]: "#d9a52f", [NET_CHAOS]: "#e0641f" };
// The points of light stand on the land and move with it. How far apart, in kilometres, is a power of two, so that on the screen it is always between
// these many pixels and twice that.
const LEAST_APART = 3.4, DOT_SHARE = 0.23, TILE = 4;
// "The icons are a bit big for countries like uk, it needs to be a bit cleaner and slick" (HazePURPLEx, 2026-12-26 17:50). What stands on a country goes by
// how wide that country is on the screen, in pixels: a point of light alone while it is small, then its cities and their lines, its name, and its ring.
const CITIES_FROM = 40, NAME_FROM = 48, HIS_NAME_FROM = 34, RING_FROM = 52, GRID_KM = WORLD_KM / 18;
export const ringSize = (wide) => (wide < RING_FROM ? 0 : Math.round(between(4.5, 2.6 + wide * 0.036, 8.5) * 2) / 2);
// The country he has open: its six systems, each a mark of its own at its city, from this wide on the screen, or this near where it is smaller than that
// however near he comes. (By the box round its land: a string of islands has little land and is long.) Half as wide as a mark is, how far they keep apart, and how big its picture is.
const CAMERAS = NET_SYSTEMS.find(({ key }) => key === "cameras").colour, EYES_APART = 16;
const OPEN_FROM = 110, OPEN_NEAR = 5, NODE = 12.5, NODES_APART = 36, NODE_ICON = 13;
export const opensAt = ([x0, y0, x1, y1], k) => Math.max(x1 - x0, y1 - y0) * k >= OPEN_FROM || k >= OPEN_NEAR;
const TAU = Math.PI * 2;
const between = (low, value, high) => Math.max(low, Math.min(high, value));
const dim = (hex, share) => { const part = (at) => Math.round(Number.parseInt(hex.slice(at, at + 2), 16) * share + 8 * (1 - share)).toString(16).padStart(2, "0"); return `#${part(1)}${part(3)}${part(5)}`; };
const QUIET = NET_SYSTEMS.map(({ colour }) => dim(colour, 0.52)), LINES = NET_SYSTEMS.map(({ colour }) => dim(colour, 0.6));

// What he has in a country, as it is drawn: how each system stands, "" where it isn't his; whether it is all his; whether he is caught.
export const standsIn = (one) => {
  const systems = NET_SYSTEMS.map(({ key }) => (one?.held && key in one.held ? one.held[key] || "held" : ""));
  return { systems, held: systems.filter(Boolean).length, whole: systems.every(Boolean), caught: Boolean(one?.caught), coming: Boolean(one?.coming?.length), shares: NET_SYSTEMS.map(({ key }) => one?.coming?.find((each) => each.system === key)?.share ?? null), notice: one?.notice || 0 };
};
const colourFor = (use) => (use === "chaos" ? NET_CHAOS : NET_GOLD);

const canvasOf = (width, height) => { const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height; return canvas; };

export const createNetLayer = () => {
  // --- Points of light: a tile of them in each colour on the dark of its land, laid down in one go ---
  const tiles = new Map();
  const dots = (g, colour, ground, view) => {
    const cell = Math.round(7 * view.ratio), key = `${colour}|${ground}|${cell}`;
    if (!tiles.has(key)) {
      const tile = canvasOf(cell * TILE, cell * TILE), on = tile.getContext("2d");
      on.fillStyle = ground; on.fillRect(0, 0, cell * TILE, cell * TILE);
      on.fillStyle = colour;
      for (let x = 0; x < TILE; x += 1) for (let y = 0; y < TILE; y += 1) { on.beginPath(); on.arc((x + 0.5) * cell, (y + 0.5) * cell, cell * DOT_SHARE, 0, TAU); on.fill(); }
      tiles.set(key, g.createPattern(tile, "repeat"));
    }
    const pattern = tiles.get(key), wide = 2 ** Math.ceil(Math.log2(LEAST_APART / view.k)) / cell;
    pattern.setTransform({ a: wide, b: 0, c: 0, d: wide, e: 0, f: 0 });
    return pattern;
  };

  // --- The rings: drawn once for each way one can look, and stamped ---
  const stamps = new Map();
  const ring = (g, px, py, size, { systems, whole, caught }, view) => {
    const key = `${size}|${systems.join()}|${caught}|${view.ratio}`, half = size + 4;
    if (!stamps.has(key)) {
      const stamp = canvasOf(Math.ceil(half * 2 * view.ratio), Math.ceil(half * 2 * view.ratio)), on = stamp.getContext("2d");
      on.setTransform(view.ratio, 0, 0, view.ratio, half * view.ratio, half * view.ratio);
      on.fillStyle = SEA; on.beginPath(); on.arc(0, 0, size + 1.5, 0, TAU); on.fill();
      const thick = size * 0.36, gap = 0.13;
      // (From the top, the way a clock goes.)
      systems.forEach((use, at) => { const from = (at * TAU) / 6 - TAU / 4; on.strokeStyle = use ? colourFor(use) : QUIET[at]; on.lineWidth = use ? thick + 0.4 : thick; on.beginPath(); on.arc(0, 0, size - thick / 2, from + gap, from + TAU / 6 - gap); on.stroke(); });
      const middle = caught ? NET_CAUGHT : systems.some(Boolean) ? NET_GOLD : "#bfe9ea", point = systems.some(Boolean) || caught ? size * 0.28 : Math.max(1, size * 0.17);
      on.fillStyle = middle; on.beginPath(); on.moveTo(0, -point); on.lineTo(point, 0); on.lineTo(0, point); on.lineTo(-point, 0); on.fill();
      if (whole || caught) { on.strokeStyle = caught ? NET_CAUGHT : NET_GOLD; on.lineWidth = caught ? 1.5 : 1; on.beginPath(); on.arc(0, 0, size + 2.5, 0, TAU); on.stroke(); }
      stamps.set(key, stamp);
    }
    g.drawImage(stamps.get(key), px - half, py - half, half * 2, half * 2);
  };

  const box = (g, x, y, colour, size) => { g.fillStyle = colour; g.fillRect(x - size / 2, y - size / 2, size, size); };
  // A point of light, for a country too small for a ring.
  const light = (g, x, y, { held, caught }) => {
    g.fillStyle = SEA; g.beginPath(); g.arc(x, y, held || caught ? 3.4 : 2.4, 0, TAU); g.fill();
    g.fillStyle = caught ? NET_CAUGHT : held ? NET_GOLD : "#8fd3d4"; g.beginPath(); g.arc(x, y, held || caught ? 2.2 : 1.4, 0, TAU); g.fill();
    if (caught) { g.strokeStyle = NET_CAUGHT; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.stroke(); }
  };
  // `half`: half as wide as it is.
  const servers = (g, x, y, half) => {
    g.fillStyle = "#191204"; g.fillRect(x - half, y - half, half * 2, half * 2);
    g.strokeStyle = "#fff"; g.lineWidth = 1; g.strokeRect(x - half, y - half, half * 2, half * 2);
    g.fillStyle = NET_GOLD; for (const down of [-0.5, 0, 0.5]) g.fillRect(x - half * 0.55, y + down * half - half * 0.13, half * 1.1, half * 0.26);
  };

  const marks = NET_SYSTEMS.map(() => null);
  // One system of the country he has open: gold when it is his, and in its own colour until then.
  const node = (g, [x, y], n, use) => {
    const { colour, mark } = NET_SYSTEMS[n], on = use ? colourFor(use) : colour, hexagon = (half) => { g.beginPath(); for (let turn = 0; turn < 6; turn += 1) { const at = (turn * TAU) / 6 - TAU / 4; g[turn ? "lineTo" : "moveTo"](x + Math.cos(at) * half, y + Math.sin(at) * half); } g.closePath(); };
    g.fillStyle = SEA; hexagon(NODE + 2.5); g.fill();
    g.fillStyle = use ? on : "#0b1519"; hexagon(NODE); g.fill();
    g.strokeStyle = on; g.lineWidth = 1.4; g.stroke();
    const size = NODE_ICON / 24;
    g.save(); g.translate(x - NODE_ICON / 2, y - NODE_ICON / 2); g.scale(size, size); g.strokeStyle = use ? "#171003" : on; g.lineWidth = 1.5 / size; g.stroke(marks[n] ??= new Path2D(mark)); g.restore();
  };
  const trace = (g, line) => { g.beginPath(); line.forEach(([x, y], n) => g[n ? "lineTo" : "moveTo"](x, y)); g.stroke(); };

  // The whole world's land in one path, from far off, and its coasts and borders in another, each of them once; kept with the model.
  const worlds = new WeakMap(), edges = new WeakMap();
  const edgePath = (model) => { if (!edges.has(model)) edges.set(model, linePath(model.shapes.far, [...model.between, ...[...model.sides].filter(([, sides]) => sides.length === 1).map(([arc]) => arc)])); return edges.get(model); };
  const worldPath = (model) => { if (!worlds.has(model)) { const all = new Path2D(); for (const { shape } of model.countries) all.addPath(landPath(shape, true)); worlds.set(model, all); } return worlds.get(model); };
  const seen = ([x0, y0, x1, y1], { x, y, k, width, height }) => (x1 - x) * k > -width / 2 && (x0 - x) * k < width / 2 && (y1 - y) * k > -height / 2 && (y0 - y) * k < height / 2;
  const spotOf = (view) => ({ x, y }) => [(x - view.x) * view.k + view.width / 2, (y - view.y) * view.k + view.height / 2];

  // How far off the lines that are drawn begin and end: what travels them (points). One with a `line` is on the screen, on one turn of the world.
  let ways = [], stood = [];

  // `state`: net, what netView gives; seen, whom his cameras see (runtime/net/cameras.js); risk, the other of its two views; names(country), as it is shown; off, what stands over the map, [left, top, right,
  // bottom] each; into, the country he has open; towns, whether he is to press a town; redraw(), called once the towns are here.
  const paint = (g, model, view, { net, seen: watched = [], risk = false, into = "", towns = false, names = (name) => name, off = [], redraw }) => {
    const { width, height, ratio } = view, k = view.k * ratio, px = 1 / view.k, far = view.k < FAR_SCALE;
    const places = netPlaces(model, townList(redraw)), his = new Map([...(net?.countries || [])].map(([name, one]) => [name, standsIn(one)]));
    const turns = turnsOf(view, { east: model.shapes.east, past: 60 }), onScreen = () => g.setTransform(ratio, 0, 0, ratio, 0, 0);
    onScreen();
    g.fillStyle = SEA; g.fillRect(0, 0, width, height);
    // A faint net over the sea.
    const step = GRID_KM / 2 ** Math.max(0, Math.round(Math.log2((view.k * GRID_KM) / 110))), [left, top] = [view.x - width / 2 / view.k, view.y - height / 2 / view.k];
    g.strokeStyle = GRID; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil(left / step) * step; x < left + width / view.k; x += step) { const [sx] = spotOf(view)({ x, y: 0 }); g.moveTo(sx, 0); g.lineTo(sx, height); }
    for (let y = Math.ceil(top / step) * step; y < top + height / view.k; y += step) { const [, sy] = spotOf(view)({ x: 0, y }); g.moveTo(0, sy); g.lineTo(width, sy); }
    g.stroke();

    // The map goes round (round.js): the land for each turn of the world on the screen, then the lines, then what stands on it.
    const landOn = (view) => {
      g.setTransform(k, 0, 0, k, (width / 2) * ratio - view.x * k, (height / 2) * ratio - view.y * k);
      g.lineJoin = "round"; g.lineCap = "round";
      const near = far ? null : model.countries.filter(({ shape }) => seen(shape.box, view));
      const land = (draw) => { if (far) draw(worldPath(model)); else for (const { shape } of near) draw(landPath(shape)); };
      g.fillStyle = dots(g, DOTS, LAND, view); land((path) => g.fill(path));
      g.strokeStyle = EDGE; g.lineWidth = (far ? 0.6 : 1) * px;
      if (far) g.stroke(edgePath(model)); else land((path) => g.stroke(path));

      // What is his: the land round each city he has, or all of it. In Risk, the whole country by how much it has noticed.
      for (const [name, one] of his) {
        const country = model.country.get(name), place = places?.countries.get(name);
        if (!country || !seen(country.shape.box, view)) continue;
        const wide = (place?.size || 0) * view.k, path = landPath(country.shape, far), lay = (colour, over) => { g.fillStyle = dots(g, LIT[colour] || dim(colour, 0.86), UNDER[colour] || dim(colour, 0.16), view); g.fill(over); };
        if (risk) { if (one.held || one.notice > 0) lay(noticeColour(one.notice), path); }
        else if (one.held && (one.whole || place)) {
          g.save(); g.clip(path);
          const used = [NET_GOLD, NET_CHAOS];
          for (const colour of used) {
            if (one.whole && (colour === NET_GOLD ? one.systems.some((use) => use !== "chaos") : one.systems.every((use) => use === "chaos"))) { lay(colour, path); continue; }
            const round = new Path2D();
            let any = false;
            one.systems.forEach((use, n) => { if (!use || colourFor(use) !== colour || !place) return; const { x, y } = place.sites[n]; any = true; round.moveTo(x + place.reach, y); round.arc(x, y, place.reach, 0, TAU); });
            if (any) lay(colour, round);
          }
          g.restore();
        }
        const edge = one.caught ? NET_CAUGHT : risk ? (one.held || one.notice > 0 ? noticeColour(one.notice) : "") : one.held ? (one.systems.every((use) => use === "chaos") ? NET_CHAOS : NET_GOLD) : "";
        if (edge) { g.strokeStyle = edge; g.lineWidth = (one.caught ? between(1.1, wide / 60, 1.8) : between(0.6, wide / 110, 1.2)) * px; g.stroke(path); }
      }

      const opened = model.country.get(into);
      if (opened) { g.strokeStyle = his.get(into)?.caught ? NET_CAUGHT : WHITE; g.lineWidth = 1.5 * px; g.stroke(landPath(opened.shape, far)); }
    };
    for (const turn of turns) landOn(turn);

    // The lines: neighbours to each other, the towns of each country, and the long ones across the world.
    onScreen();
    ways = []; stood = [];
    if (!places) return;
    const opened = model.country.get(into), inside = places.countries.get(into), split = inside && opensAt(opened.main, view.k) ? inside : null;
    // (How big the small things are, by how near he is.)
    const nearer = between(0, Math.log2(view.k / 0.04) / 4, 1), home = net?.home ? (([x, y]) => ({ x, y }))(placeOf(...net.home)) : null;
    // (One over the Pacific ends a turn further on than it begins.)
    const linesOn = (view) => {
      const at = spotOf(view), first = !view.turn;
      const stroke = (pairs, colour, alpha, wide) => { g.strokeStyle = colour; g.globalAlpha = alpha; g.lineWidth = wide; g.beginPath(); for (const [from, to] of pairs) { const [x0, y0] = at(from), [x1, y1] = at(to); if (Math.max(x0, x1) < 0 || Math.min(x0, x1) > width || Math.max(y0, y1) < 0 || Math.min(y0, y1) > height) continue; g.moveTo(x0, y0); g.lineTo(x1, y1); } g.stroke(); g.globalAlpha = 1; };
      const shown = [...places.countries.values()].filter(({ name }) => seen(model.country.get(name).shape.box, view));
      const roomy = shown.filter(({ size }) => size * view.k >= CITIES_FROM);
      stroke(places.between, LINE, 0.24, 1);
      stroke(roomy.flatMap(({ links }) => links), LINE, 0.34, 1);
      for (const { from, to, system } of places.far) {
        const bend = bendOf(from, to), [x0, y0] = at(from), [xb, yb] = at(bend), [x1, y1] = at(to);
        g.strokeStyle = LINES[system]; g.globalAlpha = 0.55; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xb, yb, x1, y1); g.stroke(); g.globalAlpha = 1;
        if (first) ways.push({ from, bend, to, many: 1, colour: WHITE, size: 2.2, every: 16000 });
      }
      if (first) places.between.forEach(([from, to], n) => { if (n % 6 === 0) ways.push({ from, bend: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, to, many: 1, colour: WHITE, size: 1.8, every: 9000 }); });
      // Money on its way home: from the city a system he siphons is in to where his money goes.
      if (home && !risk) for (const [name, one] of his) one.systems.forEach((use, n) => {
        const from = use === "siphon" && places.countries.get(name)?.sites[n];
        if (!from) return;
        const to = { x: nearTo(home.x, from.x), y: home.y }, bend = bendOf(from, to), [x0, y0] = at(from), [xb, yb] = at(bend), [x1, y1] = at(to);
        g.strokeStyle = NET_GOLD; g.globalAlpha = 0.42; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xb, yb, x1, y1); g.stroke(); g.globalAlpha = 1;
        if (first) ways.push({ from, bend, to, many: 3, colour: NET_GOLD, size: 2.6 + nearer * 1.4, every: 7000 });
      });

    };
    for (const turn of turnsOf(view, { west: -WORLD_KM, east: WORLD_KM })) linesOn(turn);

    const taken = [...off];
    const marksOn = (view) => {
      const at = spotOf(view), shown = [...places.countries.values()].filter(({ name }) => seen(model.country.get(name).shape.box, view)), roomy = shown.filter(({ size }) => size * view.k >= CITIES_FROM);
      // The cities: a small square in its system's colour, gold where that system is his.
      const small = 1.6 + nearer * 2.6;
      for (const { name, nodes } of roomy) {
        const one = his.get(name);
        for (let n = 1; n < nodes.length; n += 1) {
          const [x, y] = at(nodes[n]);
          if (split && n <= 6 && name === split.name) continue;
          if (x < 0 || y < 0 || x > width || y > height) continue;
          const system = (n - 1) % 6, use = n <= 6 && !risk ? one?.systems[system] : "";
          box(g, x, y, use ? colourFor(use) : NET_SYSTEMS[system].colour, use ? small * 1.35 : small);
        }
      }

      // The country he has open: a wire from its first city to each of its six systems, gold where that is his, and gold as far as he has come where he is on
      // his way in.
      const six = split ? setApart([split.hub, ...split.sites].map(at), NODES_APART) : null, own6 = split && (his.get(split.name) || standsIn(null)), room6 = [];
      if (six) {
        const [hub, ...ends] = six;
        ends.forEach((end, n) => { const wire = wireOf(hub, end), use = own6.systems[n]; g.strokeStyle = use ? colourFor(use) : NET_SYSTEMS[n].colour; g.globalAlpha = use ? 0.9 : 0.5; g.lineWidth = 1.1; trace(g, wire); g.globalAlpha = 1; });
        ends.forEach((end, n) => { const share = own6.shares[n]; if (share === null) return; const come = partOf(wireOf(hub, end), share); if (come.length < 2) return; g.strokeStyle = NET_GOLD; g.lineWidth = 2.2; trace(g, come); const [x, y] = come.at(-1); box(g, x, y, NET_GOLD, 5); ways.push({ line: come, many: 1, colour: "#fff1c4", size: 3, every: 2600 }); });
        g.fillStyle = SEA; g.beginPath(); g.arc(hub[0], hub[1], 6.5, 0, TAU); g.fill();
        g.fillStyle = own6.held || own6.coming ? NET_GOLD : WHITE; g.beginPath(); g.moveTo(hub[0], hub[1] - 4); g.lineTo(hub[0] + 4, hub[1]); g.lineTo(hub[0], hub[1] + 4); g.lineTo(hub[0] - 4, hub[1]); g.fill();
        if (own6.coming) { g.strokeStyle = NET_GOLD; g.lineWidth = 1.2; g.beginPath(); g.arc(hub[0], hub[1], 9.5, 0, TAU); g.stroke(); }
        ends.forEach((end, n) => node(g, end, n, own6.systems[n]));
        room6.push([hub[0], hub[1], 7], ...ends.map(([x, y]) => [x, y, NODE + 2]));
      }

      // Whom his cameras see, once their country is near enough: a ring of the cameras' colour at each spot, whoever is there.
      const eyes = risk ? [] : watched.filter(({ country, at: spot }) => spot && (places.countries.get(country)?.size || 0) * view.k >= OPEN_FROM).reduce((all, { name, his: own, at: spot }) => {
        const [x, y] = at((([px0, py0]) => ({ x: px0, y: py0 }))(placeOf(...spot))), other = all.find((one) => Math.hypot(one.x - x, one.y - y) < EYES_APART);
        if (x < 0 || y < 0 || x > width || y > height) return all;
        if (other) { other.names.push(name); return all; }
        return [...all, { x, y, names: [name], own }];
      }, []);

      // The rings, the ones that matter first: one that would stand on another waits until he is nearer.
      const order = (one) => (one.his ? (one.his.caught ? 4e4 : 2e4) : 0) + one.size, rings = [];
      for (const one of shown.map((place) => ({ ...place, his: his.get(place.name) })).sort((a, b) => order(b) - order(a))) {
        const [x, y] = at(one.hub), wide = one.size * view.k, size = ringSize(wide), round = size || 2;
        if (x < -20 || y < -20 || x > width + 20 || y > height + 20 || one.name === split?.name || rings.some((other) => Math.hypot(other.x - x, other.y - y) < other.round + round + 2) || room6.some(([ox, oy, other]) => Math.hypot(ox - x, oy - y) < other + round + 2)) continue;
        rings.push({ x, y, size, round, wide, one });
      }
      stood.push(...rings.map(({ x, y, round, one }) => ({ x, y, round, name: one.name })));
      const none = standsIn(null);
      for (const { x, y, size, round, one } of rings) {
        const own = one.his || none;
        if (size) ring(g, x, y, size, own, view); else light(g, x, y, own);
        // (On his way in: a thin ring of gold round it.)
        if (own.coming) { g.strokeStyle = NET_GOLD; g.lineWidth = 1; g.beginPath(); g.arc(x, y, round + 5, 0, TAU); g.stroke(); }
      }
      // (In a city one of the six is in, beside its picture and not over it.)
      const rack = 3.2 + nearer * 2.3, clear = (x, y) => room6.every(([ox, oy, half]) => Math.hypot(ox - x, oy - y) >= half + rack), beside = ([x, y]) => {
        const on = room6.find(([ox, oy, half]) => Math.hypot(ox - x, oy - y) < half + rack);
        if (!on) return [x, y];
        const away = on[2] + rack * 1.5;
        return [[away, 0], [-away, 0], [away * 0.75, -away * 0.75], [-away * 0.75, -away * 0.75]].map(([right, down]) => [on[0] + right, on[1] + down]).find((spot) => clear(...spot)) || [x, y];
      };
      const stands = (net?.servers || []).filter(({ at: spot }) => Array.isArray(spot)).map(({ at: spot }) => { const [x, y] = placeOf(...spot); return beside(at({ x, y })); });
      for (const [x, y] of stands) servers(g, x, y, rack);

      // The names, under the rings, where there is room for them.
      g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = SEA;
      taken.push(...rings.map(({ x, y, round }) => [x - round, y - round, x + round, y + round]), ...stands.map(([x, y]) => [x - rack, y - rack, x + rack, y + rack]), ...room6.map(([x, y, half]) => [x - half, y - half, x + half, y + half]));
      const hits = (own) => taken.some((other) => own[0] < other[2] && own[2] > other[0] && own[1] < other[3] && own[3] > other[1]);
      // (The six say what they are, under them or over them. The colours at the top say it too, where there is no room.)
      if (six) six.slice(1).forEach(([x, y], n) => {
        const { name } = NET_SYSTEMS[n];
        g.font = `600 11.5px ${FONT}`;
        const half = g.measureText(name).width / 2 + 2, down = [y + NODE + 10, y - NODE - 9].find((at) => !hits([x - half, at - 6.5, x + half, at + 6.5]));
        if (down === undefined) return;
        taken.push([x - half, down - 6.5, x + half, down + 6.5]);
        g.strokeText(name, x, down); g.fillStyle = own6.systems[n] ? "#ffd977" : WHITE; g.fillText(name, x, down);
      });
      for (const { x, y, round, wide, one } of rings) {
        if (!one.his?.caught && wide < (one.his ? HIS_NAME_FROM : NAME_FROM)) continue;
        const caught = one.his?.caught, text = caught ? `${names(one.name)}, caught you` : names(one.name);
        g.font = `600 12px ${FONT}`;
        const half = g.measureText(text).width / 2 + 3, down = y + round + (caught || one.his?.whole || one.his?.coming ? 12 : 9.5), own = [x - half, down - 7, x + half, down + 7];
        if (hits(own)) continue;
        taken.push(own);
        g.strokeText(text, x, down); g.fillStyle = caught ? "#ff9b92" : one.his?.held ? "#ffd977" : WHITE; g.fillText(text, x, down);
      }
      for (const { x, y, names: who, own } of eyes) {
        g.fillStyle = SEA; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill();
        g.strokeStyle = CAMERAS; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 4.2, 0, TAU); g.stroke();
        g.fillStyle = own ? WHITE : CAMERAS; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill();
        const text = who.length > 1 ? `${who[0]} +${who.length - 1}` : who[0];
        g.font = `600 11.5px ${FONT}`;
        const wide = g.measureText(text).width, from = [[x + 9, y], [x - 9 - wide, y], [x - wide / 2, y - 13], [x - wide / 2, y + 13]].find(([left0, mid]) => !hits([left0 - 2, mid - 6.5, left0 + wide + 2, mid + 6.5]));
        if (!from) continue;
        taken.push([from[0] - 2, from[1] - 6.5, from[0] + wide + 2, from[1] + 6.5]);
        g.lineWidth = 3; g.strokeStyle = SEA; g.textAlign = "left"; g.strokeText(text, ...from); g.fillStyle = "#c9f6ff"; g.fillText(text, ...from); g.textAlign = "center";
      }
      if (towns) paintTowns(g, view, townsAt(view, townList(), { taken }));
    };
    for (const turn of turns) marksOn(turn);
  };
  // The country whose ring or light he pressed, or "": a small one is hard to hit, and lies in the middle of another's land.
  const ringAt = ([px, py], slack = 3) => stood.find(({ x, y, round }) => Math.hypot(x - px, y - py) <= round + slack)?.name || "";

  // What travels the lines at a moment, `now` in milliseconds: the same moment always has them in the same places.
  const points = (g, view, now) => {
    g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    for (const turn of turnsOf(view, { west: -WORLD_KM, east: WORLD_KM })) { const at = spotOf(turn); ways.forEach(({ from, bend, to, line = null, many, colour, size, every }, n) => {
      if (line && turn.turn) return;
      for (let one = 0; one < many; one += 1) {
        const share = (now / every + n * 0.381 + one / many) % 1, [x, y] = line ? partOf(line, share).at(-1) : at(alongBend(from, bend, to, share));
        if (x > -5 && y > -5 && x < view.width + 5 && y < view.height + 5) box(g, x, y, colour, size);
      }
    }); }
  };
  return { paint, points, ringAt };
};
