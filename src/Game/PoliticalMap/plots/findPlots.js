/*! Open Historia — the plots between the Atlas's real streets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A plot is a piece of land with streets, water or railway all round it. Each tile of the street map is laid out in squares of about a metre and
// a half, the squares under a street, a railway or water are taken out, and what hangs together of the rest is a plot. Its outline is that shape,
// its corners straightened. Pure: no page, no network (plotWorker.js fetches). What counts, for whoever changes it:
//   - Streets cut the land, those for walking only too, and so do railways above ground and any water over 300 square metres. Footpaths, driveways, farm tracks, tunnels and
//     the Underground don't.
//   - Under 400 square metres it is a verge or a traffic island, and no plot.
//   - Land that isn't closed off within the tiles looked at has no outline yet, and is no plot, unless it is open country: fields go on for miles, and
//     are bought by the hectare. Of those, what is in the tiles is the plot.
import { areaOf, boxOf, inside, thinned, WORLD_KM } from "../geometry.js";

// The nearest tiles there are, and how many squares each has across.
export const TILE_ZOOM = 14;
export const SQUARES = 1024;
export const TILE_KM = WORLD_KM / 2 ** TILE_ZOOM;
const SQUARE_KM = TILE_KM / SQUARES, LEAST_M2 = 400, WATER_M2 = 300, BESIDE_M = 15;
// (What the street map gives a building whose height nobody has written down.)
const NO_HEIGHT = 5, FLOOR_M = 3.5, FLOORS_UNKNOWN = 3;
const floorsOf = (one) => (one.render_height > NO_HEIGHT ? Math.max(1, Math.round((one.render_height - (Number(one.render_min_height) || 0)) / FLOOR_M)) : FLOORS_UNKNOWN);
// Two hectares or more with next to nothing on it, that nobody uses as a town does, is open country.
const COUNTRY = new Set(["", "Farmland", "Woodland", "Wetland", "Sand", "Bare rock", "Ice", "Grass"]), COUNTRY_BUILT = 0.02, COUNTRY_M2 = 20_000;
// From this size on, he can buy a part of a plot, in square metres.
export const PARTS_FROM = 20_000;
// How wide a street is, in metres.
const WIDE = { motorway: 26, trunk: 20, primary: 18, secondary: 15, tertiary: 11, minor: 9 }, RAIL_WIDE = 10, ON_FOOT = 6;
const wideOf = (one) => WIDE[one.class] || (one.class === "path" && one.subclass === "pedestrian" ? ON_FOOT : 0);
// What the land is used for, as the street map says, in the card's words.
const USES = {
  residential: "Homes", commercial: "Offices", retail: "Shops", industrial: "Industry", railway: "Railway", school: "School", kindergarten: "School", university: "University", college: "College",
  hospital: "Hospital", military: "Military", cemetery: "Cemetery", stadium: "Stadium", pitch: "Sports ground", playground: "Playground", zoo: "Zoo", theme_park: "Theme park", quarry: "Quarry", library: "Library",
};
const COVERS = { grass: "Grass", wood: "Woodland", farmland: "Farmland", sand: "Sand", rock: "Bare rock", ice: "Ice", wetland: "Wetland" };
const WORDS = ["", ...new Set([...Object.values(USES), ...Object.values(COVERS), "Park"])];

export const LAYERS = { transportation: ["class", "subclass", "brunnel"], transportation_name: ["class", "subclass", "layer", "name", "name:latin"], water: ["brunnel"], building: ["render_height", "render_min_height", "hide_3d"], landuse: ["class"], landcover: ["class", "subclass"] };

// How far north or south the middle of a row of tiles is: a metre there is so many on the map.
const stretchAt = (y) => Math.cosh((WORLD_KM / 2 - (y + 0.5) * TILE_KM) / (WORLD_KM / (2 * Math.PI)));

const strokeOn = (squares, line, half) => {
  const r = Math.max(0.75, half), r2 = r * r;
  for (let at = 2; at < line.length; at += 2) {
    const x0 = line[at - 2] * SQUARES, y0 = line[at - 1] * SQUARES, dx = line[at] * SQUARES - x0, dy = line[at + 1] * SQUARES - y0, parts = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 24));
    for (let n = 0; n < parts; n += 1) {
      const ax = x0 + (dx * n) / parts, ay = y0 + (dy * n) / parts, ux = dx / parts, uy = dy / parts, long = ux * ux + uy * uy || 1;
      const left = Math.max(0, Math.floor(Math.min(ax, ax + ux) - r)), right = Math.min(SQUARES - 1, Math.ceil(Math.max(ax, ax + ux) + r)), top = Math.max(0, Math.floor(Math.min(ay, ay + uy) - r)), low = Math.min(SQUARES - 1, Math.ceil(Math.max(ay, ay + uy) + r));
      for (let y = top; y <= low; y += 1) for (let x = left; x <= right; x += 1) {
        const px = x + 0.5 - ax, py = y + 0.5 - ay, t = Math.max(0, Math.min(1, (px * ux + py * uy) / long));
        if ((px - ux * t) ** 2 + (py - uy * t) ** 2 <= r2) squares[y * SQUARES + x] = 1;
      }
    }
  }
};
const fillOn = (squares, lines, value) => {
  let top = Infinity, low = -Infinity;
  for (const line of lines) for (let at = 1; at < line.length; at += 2) { top = Math.min(top, line[at]); low = Math.max(low, line[at]); }
  const first = Math.max(0, Math.floor(top * SQUARES)), last = Math.min(SQUARES - 1, Math.ceil(low * SQUARES)), rows = Array.from({ length: Math.max(0, last - first + 1) }, () => []);
  for (const line of lines) for (let at = 2; at < line.length; at += 2) {
    const x0 = line[at - 2] * SQUARES, y0 = line[at - 1] * SQUARES, x1 = line[at] * SQUARES, y1 = line[at + 1] * SQUARES;
    if (y0 === y1) continue;
    const from = Math.max(first, Math.ceil(Math.min(y0, y1) - 0.5)), to = Math.min(last, Math.ceil(Math.max(y0, y1) - 0.5) - 1);
    for (let y = from; y <= to; y += 1) rows[y - first].push(x0 + ((y + 0.5 - y0) / (y1 - y0)) * (x1 - x0));
  }
  rows.forEach((cuts, n) => {
    cuts.sort((a, b) => a - b);
    for (let at = 0; at + 1 < cuts.length; at += 2) { const from = Math.max(0, Math.round(cuts[at])), to = Math.min(SQUARES, Math.round(cuts[at + 1])), row = (n + first) * SQUARES; if (to > from) squares.fill(value, row + from, row + to); }
  });
};
// The rings of an area, each with those cut out of it. (In a tile the outer ones run one way and the holes the other.)
const pieces = (lines) => { const out = []; for (const line of lines) if (areaOf(line) > 0 || !out.length) out.push([line]); else out[out.length - 1].push(line); return out; };

// A tile laid out: { squares: 1 where no plot is, uses: what each square is used for (a number of WORDS), names: [{ name, line, half }], buildings }.
export const layOut = (layers, y) => {
  const stretch = stretchAt(y), metre = stretch / 1000 / SQUARE_KM, squares = new Uint8Array(SQUARES * SQUARES), uses = new Uint8Array(SQUARES * SQUARES);
  const land = (TILE_KM * 1000 / stretch) ** 2;
  for (const one of layers.landuse) if (one.kind === 3 && USES[one.class]) fillOn(uses, one.lines, WORDS.indexOf(USES[one.class]));
  for (const one of layers.landcover) if (one.kind === 3 && COVERS[one.class]) fillOn(uses, one.lines, WORDS.indexOf(one.subclass === "park" ? "Park" : COVERS[one.class]));
  for (const one of layers.water) if (one.kind === 3 && one.brunnel !== "tunnel") for (const piece of pieces(one.lines)) if ((piece.reduce((sum, line) => sum + areaOf(line), 0) / 2) * land > WATER_M2) fillOn(squares, piece, 1);
  for (const one of layers.transportation) {
    const wide = one.class === "rail" ? RAIL_WIDE : wideOf(one);
    if (one.kind === 2 && wide && one.brunnel !== "tunnel") for (const line of one.lines) strokeOn(squares, line, (wide / 2) * metre);
  }
  const names = layers.transportation_name.filter((one) => one.kind === 2 && wideOf(one) && !(one.layer < 0) && (one["name:latin"] || one.name)).flatMap((one) => one.lines.map((line) => ({ name: one["name:latin"] || one.name, line, half: (wideOf(one) / 2) * metre })));
  // (A building drawn in parts, a tower on its foot, is there twice: whole, marked not to be stood up, and as its parts. It counts once.)
  const buildings = [], whole = layers.building.filter((one) => one.kind === 3 && one.hide_3d).flatMap((one) => pieces(one.lines)).map((piece) => ({ piece, box: boxOf(piece) }));
  const add = (piece, height, isWhole, floors = 0) => {
    const [west, north, east, south] = boxOf([piece[0]]), x = (west + east) / 2, down = (north + south) / 2;
    // (A tile has a little of its neighbours': a building is the tile's that has its middle.)
    if (x < 0 || x >= 1 || down < 0 || down >= 1) return;
    const part = !isWhole && whole.some(({ piece: around, box }) => x > box[0] && x < box[2] && down > box[1] && down < box[3] && inside(around, x, down)), m2 = (piece.reduce((sum, line) => sum + areaOf(line), 0) / 2) * land;
    buildings.push({ x, y: down, count: part ? 0 : 1, m2: part ? 0 : m2, height, floor: m2 * floors });
  };
  for (const { piece } of whole) add(piece, 0, true);
  for (const one of layers.building) if (one.kind === 3 && !one.hide_3d) for (const piece of pieces(one.lines)) add(piece, one.render_height > NO_HEIGHT ? one.render_height : 0, false, floorsOf(one));
  return { squares, uses, names, buildings };
};

// The outline of the squares set in a small picture, along their edges: rings, the land on the right hand. The picture has an empty edge all round.
const outlines = (set, wide, high) => {
  const rings = [], done = new Uint8Array(wide * high), on = (x, y) => set[y * wide + x];
  // (Each ring has an edge along the top of a square with nothing above it, and is begun there.)
  for (let y = 1; y < high; y += 1) for (let x = 1; x < wide; x += 1) {
    if (!on(x, y) || on(x, y - 1) || done[y * wide + x]) continue;
    const ring = [];
    let px = x, py = y, dx = 1, dy = 0;
    do {
      if (dx === 1) done[py * wide + px] = 1;
      ring.push(px, py);
      px += dx; py += dy;
      // The squares ahead, to the left and to the right of where it stands.
      const ax = px + (dx - dy - 1) / 2, ay = py + (dy + dx - 1) / 2, lx = px + (dx + dy - 1) / 2, ly = py + (dy - dx - 1) / 2;
      if (!on(ax, ay)) [dx, dy] = [-dy, dx]; else if (on(lx, ly)) [dx, dy] = [dy, -dx];
    } while (px !== x || py !== y || dx !== 1 || dy !== 0);
    ring.push(x, y);
    rings.push(ring);
  }
  return rings;
};

// The plots of some tiles side by side. `tileOf(x, y)`: a tile laid out, or null where there is none to be had; `from`, `wide`, `high`: which.
// Each: { id, box and rings in the map's kilometres, m2, streets: the longest beside it first, buildings, built: the share of it under them,
// tallest: metres, use, floor: square metres on all their floors together, open: whether it is open country,
// more: whether it goes on beyond the tiles, stands: where it is so big that a part can be bought, its buildings: [{ x, y, count, m2, floor }] }.
export const findPlots = (tileOf, [fromX, fromY], wide, high) => {
  const grid = Array.from({ length: wide * high }, (_, n) => tileOf(fromX + (n % wide), fromY + Math.floor(n / wide))), tileAt = (x, y) => grid[(y - fromY) * wide + x - fromX];
  const width = wide * SQUARES, starts = [], ends = [], rowAt = new Int32Array(high * SQUARES + 1), parent = [], open = [];
  const root = (n) => { let at = n; while (parent[at] !== at) { parent[at] = parent[parent[at]]; at = parent[at]; } return at; };
  // Each row in stretches of plot; two that touch are one plot.
  for (let y = 0; y < high * SQUARES; y += 1) {
    const before = y ? rowAt[y - 1] : 0, last = starts.length, tiles = Array.from({ length: wide }, (_, n) => tileAt(fromX + n, fromY + Math.floor(y / SQUARES))), row = (y % SQUARES) * SQUARES;
    rowAt[y] = last;
    let at = -1, loose = false;
    const close = (x) => { if (at < 0) return; starts.push(at); ends.push(x); parent.push(parent.length); open.push(loose || at === 0 || x === width || y === 0 || y === high * SQUARES - 1); at = -1; loose = false; };
    for (let n = 0; n < wide; n += 1) {
      const squares = tiles[n]?.squares;
      if (!squares) { if (at >= 0) loose = true; close(n * SQUARES); continue; }
      for (let x = 0; x < SQUARES; x += 1) if (squares[row + x]) close(n * SQUARES + x); else if (at < 0) { at = n * SQUARES + x; if (x === 0 && n && !tiles[n - 1]) loose = true; }
    }
    close(width);
    const missingAbove = y % SQUARES === 0 && y ? Array.from({ length: wide }, (_, n) => !tileAt(fromX + n, fromY + y / SQUARES - 1)) : null, missingBelow = y % SQUARES === SQUARES - 1 && y < high * SQUARES - 1 ? Array.from({ length: wide }, (_, n) => !tileAt(fromX + n, fromY + (y + 1) / SQUARES)) : null;
    for (let n = last, up = before; n < starts.length; n += 1) {
      for (const missing of [missingAbove, missingBelow]) if (missing) for (let one = Math.floor(starts[n] / SQUARES); one <= Math.floor((ends[n] - 1) / SQUARES); one += 1) if (missing[one]) open[n] = true;
      while (up < last && ends[up] <= starts[n]) up += 1;
      for (let one = up; one < last && starts[one] < ends[n]; one += 1) { const a = root(one), b = root(n); if (a !== b) parent[Math.max(a, b)] = Math.min(a, b); }
    }
  }
  rowAt[high * SQUARES] = starts.length;
  const plots = new Map();
  for (let y = 0; y < high * SQUARES; y += 1) for (let n = rowAt[y]; n < rowAt[y + 1]; n += 1) {
    const key = root(n);
    let plot = plots.get(key);
    if (!plot) plots.set(key, plot = { rows: [], count: 0, more: false, left: Infinity, right: 0, top: y, low: y, tally: new Uint32Array(WORDS.length), sides: new Map(), buildings: 0, built: 0, floor: 0, tallest: 0, stands: [] });
    plot.more ||= open[n];
    plot.count += ends[n] - starts[n]; plot.low = y; plot.left = Math.min(plot.left, starts[n]); plot.right = Math.max(plot.right, ends[n]);
    plot.rows.push(y, starts[n], ends[n]);
  }
  const m2 = (y) => ((SQUARE_KM * 1000) / stretchAt(fromY + Math.floor(y / SQUARES))) ** 2;
  for (const [key, plot] of plots) if (plot.count * m2(plot.top) < (plot.more ? COUNTRY_M2 : LEAST_M2)) plots.delete(key);
  const round = 2 ** TILE_ZOOM * SQUARES, kmX = (x) => (fromX * SQUARES + x) * SQUARE_KM - WORLD_KM / 2, kmY = (y) => (fromY * SQUARES + y) * SQUARE_KM - WORLD_KM / 2;
  // Which plot a square is in.
  const plotAt = (x, y) => {
    if (x < 0 || y < 0 || y >= high * SQUARES) return null;
    let low = rowAt[Math.floor(y)], top = rowAt[Math.floor(y) + 1] - 1;
    while (low <= top) { const n = (low + top) >> 1; if (ends[n] <= x) low = n + 1; else if (starts[n] > x) top = n - 1; else return plots.get(root(n)) || null; }
    return null;
  };
  for (let ty = 0; ty < high; ty += 1) for (let tx = 0; tx < wide; tx += 1) {
    const tile = tileAt(fromX + tx, fromY + ty);
    if (!tile) continue;
    for (const { x, y, count, m2: size, height, floor } of tile.buildings) { const plot = plotAt((tx + x) * SQUARES, (ty + y) * SQUARES); if (plot) { plot.buildings += count; plot.built += size; plot.floor += floor; plot.stands.push({ x: kmX((tx + x) * SQUARES), y: kmY((ty + y) * SQUARES), count, m2: size, floor }); plot.tallest = Math.max(plot.tallest, height); } }
    // Which streets run beside it: every few metres along each, a step to either side.
    for (const { name, line, half } of tile.names) for (let at = 2; at < line.length; at += 2) {
      const x0 = line[at - 2] * SQUARES, y0 = line[at - 1] * SQUARES, dx = line[at] * SQUARES - x0, dy = line[at + 1] * SQUARES - y0, long = Math.hypot(dx, dy), steps = Math.max(1, Math.round(long / 4)), aside = Math.max(0.75, half) + 2.5;
      if (!long) continue;
      for (let n = 0; n < steps; n += 1) {
        const x = x0 + (dx * (n + 0.5)) / steps, y = y0 + (dy * (n + 0.5)) / steps;
        if (x < 0 || y < 0 || x >= SQUARES || y >= SQUARES) continue;
        for (const side of [-1, 1]) { const plot = plotAt(tx * SQUARES + x - (dy / long) * aside * side, ty * SQUARES + y + (dx / long) * aside * side); if (plot) plot.sides.set(name, (plot.sides.get(name) || 0) + long / steps); }
      }
    }
  }
  return [...plots.values()].map((plot) => {
    const across = plot.right - plot.left + 2, down = plot.low - plot.top + 3, set = new Uint8Array(across * down);
    let size = 0;
    for (let at = 0; at < plot.rows.length; at += 3) {
      const [y, x0, x1] = [plot.rows[at], plot.rows[at + 1], plot.rows[at + 2]], row = (y - plot.top + 1) * across - plot.left + 1;
      set.fill(1, row + x0, row + x1); size += (x1 - x0) * m2(y);
      for (let x = x0; x < x1;) { const n = Math.floor(x / SQUARES), { uses } = grid[Math.floor(y / SQUARES) * wide + n], base = (y % SQUARES) * SQUARES - n * SQUARES, to = Math.min(x1, (n + 1) * SQUARES); for (; x < to; x += 1) plot.tally[uses[base + x]] += 1; }
    }
    // (A hole is a pond, or a street that goes round inside it; a single square is nothing.)
    const rings = outlines(set, across, down).filter((ring) => (Math.abs(areaOf(ring)) / 2) * m2(plot.top) > WATER_M2).map((ring) => thinned(ring, 1.2)).filter((ring) => ring.length >= 8)
      .map((ring) => Array.from(ring, (value, at) => (at % 2 ? kmY(value + plot.top - 1) : kmX(value + plot.left - 1)))), most = plot.tally.indexOf(Math.max(...plot.tally)), use = plot.tally[most] > plot.count / 2 ? WORDS[most] : "", built = Math.min(1, plot.built / size);
    return {
      id: `${(((fromX * SQUARES + plot.rows[1]) % round) + round) % round}:${fromY * SQUARES + plot.top}`, box: boxOf(rings), rings, m2: Math.round(size),
      streets: [...plot.sides].filter(([, squares]) => squares * Math.sqrt(m2(plot.top)) > BESIDE_M).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([name]) => name), buildings: plot.buildings, built, tallest: Math.round(plot.tallest), use,
      floor: Math.round(plot.floor), open: size > COUNTRY_M2 && built < COUNTRY_BUILT && COUNTRY.has(use), more: plot.more, stands: size > PARTS_FROM ? plot.stands : [],
    };
  }).filter(({ rings, more, open: country }) => rings.length && (!more || country));
};
