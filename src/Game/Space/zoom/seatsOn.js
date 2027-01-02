/*! Open Historia — the signs of capitals and colonies, over the one zoom © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A capital has a cut star with a stone in it, a colony a small stone in a setting; the stone has the colour of whoever the world belongs to. What is his is of gold, and nothing else is: silver. Which
// worlds they are is runtime/space/age/seats.js's. Seen from any distance they are the same size: over a world among the planets of its star, over the star
// among the others, and from high above on the spot itself. Where two would lie on each other the greater of them stands for both.
import { POWERS } from "../../../runtime/space/age/others.js";
import { EARTH, HIS, LEFT, OTHER } from "../../../runtime/space/age/seats.js";
import { clamp, ln, mix, smooth } from "./levels.js";

const EDGE = "#0c0f13", GOLDEN = Object.freeze(["#f8e2a6", "#d6a54b", "#94651f"]), SILVER = Object.freeze(["#eef2f5", "#aab4bd", "#5f6a74"]), MOST = 48;
// How wide each is, with its points, in pixels; and how far apart two have to be to be told from each other.
export const WIDE = Object.freeze({ capital: 34, colony: 17 });
const APART = [13, 23];

const parts = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const between = (a, b, t) => { const from = parts(a), to = parts(b); return `#${from.map((v, i) => Math.round(mix(v, to[i], t)).toString(16).padStart(2, "0")).join("")}`; };
/** The colour of the stone in the sign of whoever a world belongs to. (A young people has none of its own: a pearl.) */
export const stoneOf = (owner) => { const power = owner.startsWith(OTHER) && POWERS[owner.slice(OTHER.length)]; return owner === HIS ? "#f5cf6e" : owner === EARTH ? "#4f93cf" : owner === LEFT ? "#6bccbd" : power ? between(power.colour, power.light || "#ffffff", 0.2) : "#cdd5dc"; };

const path = (points, fill, more = "") => `<path d="M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z" fill="${fill}"${more}/>`;
const at = (turn, r) => [Math.sin(turn) * r, -Math.cos(turn) * r];
// A point of the star, cut along its middle: the half towards the light, which comes from above at the left, and the other.
const ray = ([LIT, GOLD, SHADE], turn, long, wide) => { const tip = at(turn, long), sides = [at(turn - wide, 7), at(turn + wide, 7)], light = Math.cos(turn - Math.PI / 4 + 0.01) > 0; return path([[0, 0], sides[0], tip], light ? LIT : GOLD) + path([[0, 0], tip, sides[1]], light ? GOLD : SHADE); };
// A stone with a flat top, cut to `sides` sides.
const stone = (r, sides, colour) => Array.from({ length: sides }, (_, n) => { const a = ((n - 0.5) / sides) * Math.PI * 2, b = ((n + 0.5) / sides) * Math.PI * 2, lit = Math.cos((a + b) / 2 + Math.PI / 4); return path([at(a, r), at(b, r), at(b, r * 0.52), at(a, r * 0.52)], lit > 0 ? between(colour, "#ffffff", lit * 0.55) : between(colour, "#05070a", -lit * 0.6)); }).join("") + path(Array.from({ length: sides }, (_, n) => at(((n - 0.5) / sides) * Math.PI * 2, r * 0.52)), between(colour, "#ffffff", 0.12));
const picture = (half, inner) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-half} ${-half} ${half * 2} ${half * 2}">${inner}</svg>`)}")`;
const QUARTER = Math.PI / 2, corners = (r) => [0, 1, 2, 3].map((n) => at(n * QUARTER, r));
/** The picture of a sign, as CSS has it. */
export const signOf = (rank, owner) => {
  const colour = stoneOf(owner), metal = owner === HIS ? GOLDEN : SILVER, [LIT, GOLD, SHADE] = metal;
  if (rank !== "capital") return picture(10, path(corners(9.6), EDGE) + path([at(0, 8.4), at(QUARTER * 3, 8.4), [0, 0]], LIT) + path([at(QUARTER, 8.4), at(0, 8.4), [0, 0]], GOLD) + path([at(QUARTER * 2, 8.4), at(QUARTER, 8.4), [0, 0]], SHADE) + path([at(QUARTER * 3, 8.4), at(QUARTER * 2, 8.4), [0, 0]], GOLD) + path(corners(6.7), EDGE) + `<g transform="rotate(45)">${stone(6, 4, colour)}</g>`);
  const rays = [...[0.5, 1.5, 2.5, 3.5].map((n) => [n * QUARTER, 12.4, 0.3]), ...[0, 1, 2, 3].map((n) => [n * QUARTER, 19, 0.42])];
  const outline = rays.map(([turn, long, wide]) => path([at(turn - wide, 7), at(turn, long), at(turn + wide, 7)], EDGE, ` stroke="${EDGE}" stroke-width="2.2" stroke-linejoin="round"`)).join("");
  return picture(21, `${outline}<circle r="10" fill="${EDGE}"/>${rays.map((one) => ray(metal, ...one)).join("")}<circle r="8.6" fill="${GOLD}" stroke="${EDGE}" stroke-width=".8"/><path d="M-6.1 6.1A8.6 8.6 0 0 1 6.1 -6.1" fill="none" stroke="${LIT}" stroke-width="1.3" transform="scale(.93)"/><circle r="6.9" fill="${EDGE}"/>${stone(6.4, 8, colour)}`);
};

/** How far up a sign at `x`, `y` goes to be clear of words written there, [[left, top, right, bottom]]: 0 where none are, or where it would have to go too far. */
export const lift = ({ x, y, rank }, words) => { const half = WIDE[rank] / 2, on = words.filter(([left, top, right, bottom]) => x + half * 0.5 > left && x - half * 0.5 < right && y + half > top && y - half < bottom), up = Math.max(0, ...on.map(([, top]) => y + half - top)); return up <= half * 1.5 ? up : 0; };

/** Which signs are seen, of rows { x, y, seen, rank, … } in the order of `seatsSeen`: one that comes close to a greater goes out as it does. */
export const apart = (rows) => { const put = []; for (const one of rows) { if (one.seen < 0.02 || put.length >= MOST) continue; const near = put.reduce((least, other) => Math.min(least, Math.hypot(other.x - one.x, other.y - one.y) - (other.rank === "capital" ? 5 : 0)), Infinity), seen = one.seen * (near === Infinity ? 1 : smooth(APART[0], APART[1], near)); if (seen >= 0.02) put.push({ ...one, seen }); } return put; };

export const createSeatsOn = (names) => {
  const pool = [], known = new Map(), pictureOf = (rank, owner) => { const key = `${rank}|${owner}`; if (!known.has(key)) known.set(key, signOf(rank, owner)); return known.get(key); };
  let drawn = [];
  return {
    /** `seats`: rows of seatsSeen, each with where its star is (`at`, light years) · `worldAt(place)`: where one of the worlds of the star he is at is in the picture, { x, y, r, seen }, or null · `words`: what is written of his ships, which a sign keeps clear of. */
    draw: (seats, { l, W, H, seen: starSeen, spotOf, worldAt, star, words = [] }) => {
      // (High above there is no star to see any more, and the sign lies on the spot.)
      const among = smooth(ln(0.35), ln(0.8), l), up = mix(26, 0, smooth(ln(700), ln(4000), l)), rows = [];
      for (const one of seats) {
        const ball = one.star === star && among < 1 ? worldAt(one.place) : null, high = one.rank === "capital" ? 1 : 0.8;
        if (ball) rows.push({ ...one, x: ball.x, y: ball.y - ball.r - 7 - WIDE[one.rank] / 2, seen: ball.seen * (1 - among) });
        if (among > 0) { const spot = spotOf(one.star), p = spot && starSeen(spot); if (p?.deep > 0.1) rows.push({ ...one, x: p.x, y: p.y - up * high, seen: among }); }
      }
      // (On a phone the whole galaxy is no wider than a hand, and they are smaller over it.)
      const large = W < 700 ? mix(1, 0.7, smooth(ln(4000), ln(40000), l)) : 1;
      drawn = apart(rows.filter(({ x, y }) => x > -20 && y > -20 && x < W + 20 && y < H + 20)).map((one) => ({ ...one, y: one.y - lift(one, words) }));
      while (pool.length < drawn.length) { const on = document.createElement("s"); names.prepend(on); pool.push(on); }
      pool.forEach((on, n) => { const it = drawn[n]; on.style.opacity = it ? clamp(it.seen, 0, 1) : 0; if (!it) return; const key = `${it.rank}|${it.owner}`; if (on.dataset.sign !== key) { on.dataset.sign = key; on.className = it.rank; on.style.backgroundImage = pictureOf(it.rank, it.owner); } on.style.transform = `translate(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px) scale(${large.toFixed(2)})`; });
    },
    /** Where they lie, for no name to be written over one: [left, top, right, bottom]. */
    covers: () => drawn.filter(({ seen }) => seen > 0.3).map(({ x, y, rank }) => { const half = WIDE[rank] * 0.36; return [x - half, y - half, x + half, y + half]; }),
  };
};
