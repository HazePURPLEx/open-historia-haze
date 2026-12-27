/*! Open Historia — where each technology stands on the space tree's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The levels across, the lines down, two rows to a line where two of it stand at one level (one alone at its level stands between the two), else one. In
// parts of the page, 0 to 1, so that it fits any size it is given. Three pages: the tree of the first 65; the lines of space that came after them; and
// Earth's own, on the Science screen. Pure.
import { EARTH_LINES, FIRST_LINES, SPACE_LINES, techNamed, techsOf, TREE } from "../../runtime/space/age/techs.js";

const pageOf = (lines, levels) => {
  const techs = lines.flatMap(techsOf), doubled = techs.some((one) => techs.some((each) => each !== one && each.line === one.line && each.level === one.level)) ? 2 : 1, rows = lines.length * doubled;
  // Half of what one stands on, in the same parts.
  const half = Object.freeze({ x: 0.445 / levels, y: 0.45 / rows });
  const spots = Object.freeze(Object.fromEntries(techs.map((one) => {
    const beside = techs.filter((each) => each.line === one.line && each.level === one.level), at = beside.indexOf(one);
    return [one.name, Object.freeze({ x: (one.level - 0.5) / levels, y: (lines.indexOf(one.line) * doubled + (beside.length > 1 ? at + 0.5 : doubled / 2)) / rows })];
  })));
  // The lines between them, from what is needed to what needs it: [{ from, to, path }], the path in thousandths of the page. (What is needed from
  // another page has none: the card says it.)
  const roads = Object.freeze(techs.flatMap((one) => one.needs.filter((need) => spots[need]).map((need) => Object.freeze({ from: need, to: one.name, path: roadOf(spots, half, need, one.name) }))));
  return Object.freeze({ lines, levels, rows, half, spots, roads });
};
const round = (value) => Math.round(value * 10000) / 10;
const roadOf = (SPOTS, HALF, from, to) => {
  const a = SPOTS[from], b = SPOTS[to];
  // (At the same level: down between two in one line, and round by the gap at their left to another line.)
  if (a.x === b.x && techNamed(from).line !== techNamed(to).line) { const x = a.x - HALF.x, out = x - 0.006, down = b.y > a.y ? 0.012 : -0.012; return ["M", round(x), round(a.y), "Q", round(out), round(a.y), round(out), round(a.y + down), "L", round(out), round(b.y - down), "Q", round(out), round(b.y), round(x), round(b.y)].join(" "); }
  if (a.x === b.x) { const down = b.y > a.y ? 1 : -1; return ["M", round(a.x), round(a.y + down * HALF.y), "L", round(b.x), round(b.y - down * HALF.y)].join(" "); }
  const x = a.x + HALF.x, end = b.x - HALF.x, bend = Math.min(0.005, (end - x) / 2);
  // (Straight along its own row, and over to the other in the gap just before it.)
  return ["M", round(x), round(a.y), "L", round(end - 2 * bend), round(a.y), "C", round(end - bend), round(a.y), round(end - bend), round(b.y), round(end), round(b.y)].join(" ");
};
export const PAGES = Object.freeze({ first: pageOf(FIRST_LINES, 10), further: pageOf(SPACE_LINES.filter((line) => !FIRST_LINES.includes(line)), 10), earth: pageOf(EARTH_LINES, 6) });
export const pageWith = (name) => { const line = techNamed(name)?.line; return Object.keys(PAGES).find((key) => PAGES[key].lines.includes(line)) || ""; };
export const { half: HALF, spots: SPOTS, roads: ROADS, levels: LEVELS } = PAGES.first;
export const LAYERS = Object.freeze([["The Earth", "rockets, satellites, first people up", 1, 2], ["The planets", "flying ships, towns, the first green", 3, 5], ["The near stars", "warp, Arks, second Earths", 6, 8], ["The galaxy", "gates, then a Thousand Doors", 9, 10]].map(Object.freeze));
export const leadsTo = (name) => TREE.filter((one) => one.needs.includes(techNamed(name)?.name)).map((one) => one.name);
