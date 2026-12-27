/*! Open Historia — where each technology stands on the space tree's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Ten levels across, six lines down, two rows to a line: one alone at its level stands between the two. In parts of the page, 0 to 1, so that it fits
// any size it is given. Pure.
import { LINES, techNamed, TREE } from "../../runtime/space/age/techs.js";

export const LEVELS = 10, ROWS = LINES.length * 2;
// Half of what one stands on, in the same parts.
export const HALF = Object.freeze({ x: 0.445 / LEVELS, y: 0.45 / ROWS });
export const SPOTS = Object.freeze(Object.fromEntries(TREE.map((one) => {
  const beside = TREE.filter((each) => each.line === one.line && each.level === one.level), at = beside.indexOf(one);
  return [one.name, Object.freeze({ x: (one.level - 0.5) / LEVELS, y: (LINES.indexOf(one.line) * 2 + (beside.length > 1 ? at + 0.5 : 1)) / ROWS })];
})));
// The lines between them, from what is needed to what needs it: [{ from, to, path }], the path in thousandths of the page.
const round = (value) => Math.round(value * 10000) / 10;
const roadOf = (from, to) => {
  const a = SPOTS[from], b = SPOTS[to];
  // (At the same level: down between two in one line, and round by the gap at their left to another line.)
  if (a.x === b.x && techNamed(from).line !== techNamed(to).line) { const x = a.x - HALF.x, out = x - 0.006, down = b.y > a.y ? 0.012 : -0.012; return ["M", round(x), round(a.y), "Q", round(out), round(a.y), round(out), round(a.y + down), "L", round(out), round(b.y - down), "Q", round(out), round(b.y), round(x), round(b.y)].join(" "); }
  if (a.x === b.x) { const down = b.y > a.y ? 1 : -1; return ["M", round(a.x), round(a.y + down * HALF.y), "L", round(b.x), round(b.y - down * HALF.y)].join(" "); }
  const x = a.x + HALF.x, end = b.x - HALF.x, bend = Math.min(0.005, (end - x) / 2);
  // (Straight along its own row, and over to the other in the gap just before it.)
  return ["M", round(x), round(a.y), "L", round(end - 2 * bend), round(a.y), "C", round(end - bend), round(a.y), round(end - bend), round(b.y), round(end), round(b.y)].join(" ");
};
export const ROADS = Object.freeze(TREE.flatMap((one) => one.needs.map((need) => Object.freeze({ from: need, to: one.name, path: roadOf(need, one.name) }))));
export const LAYERS = Object.freeze([["The Earth", "rockets, satellites, first people up", 1, 2], ["The planets", "flying ships, towns, the first green", 3, 5], ["The near stars", "warp, Arks, second Earths", 6, 8], ["The galaxy", "gates, then a Thousand Doors", 9, 10]].map(Object.freeze));
export const leadsTo = (name) => TREE.filter((one) => one.needs.includes(techNamed(name)?.name)).map((one) => one.name);
