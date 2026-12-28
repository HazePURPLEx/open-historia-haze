/*! Open Historia — where the planets are, and how long it takes to reach them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "true to physics as known … true to the date in the game, told simply" (the space job, 2026-12-24). Each planet goes round the Sun
// on its own real ellipse, so on any day of the game it stands where it really stood that day (JPL's "Approximate Positions of the
// Planets", 1800 to 2050; a degree or so past it), and a journey is worked out from that:
//
//   rocket    the slow road, half an ellipse from one planet's path to the other's (Hohmann's): it can only set off when the other
//             planet will be there to meet it, so there is a window, and the next one may be two years away
//   ion       a weak push that never stops: any day, no quicker to a near planet and much quicker to a far one; not for people
//   nuclear   the same road as a rocket taken faster: about two thirds of the time, and the window stays open longer
//   fusion    straight there, speeding up to half way and slowing down from it: any day, weeks and not years
//
// All flat (a planet's tilt is a few degrees, and changes a journey by a day or two). Pure, and no chance in it. Days are game dates.
import { addGameDays, diffGameDays, isGameDate } from "../gameDates.js";

const DEG = Math.PI / 180, TURN = Math.PI * 2;
export const AU_KM = 149597870.7;
const YEAR = 365.25;
// a (AU), e, mean longitude and longitude of perihelion at J2000 (degrees), and the mean longitude's rate (degrees a century).
const PATHS = Object.freeze({
  mercury: [0.38709927, 0.20563593, 252.2503235, 77.45779628, 149472.67411175],
  venus: [0.72333566, 0.00677672, 181.9790995, 131.60246718, 58517.81538729],
  earth: [1.00000261, 0.01671123, 100.46457166, 102.93768193, 35999.37244981],
  mars: [1.52371034, 0.0933941, -4.55343205, -23.94362959, 19140.30268499],
  ceres: [2.766, 0.0785, 160.7, 153.9, 7819.9],
  jupiter: [5.202887, 0.04838624, 34.39644051, 14.72847983, 3034.74612775],
  saturn: [9.53667594, 0.05386179, 49.95424423, 92.59887831, 1222.49362201],
  uranus: [19.18916464, 0.04725744, 313.23810451, 170.9542763, 428.48202785],
  neptune: [30.06992276, 0.00859048, -55.12002969, 44.96476227, 218.45945325],
  pluto: [39.48211675, 0.2488273, 238.92903833, 224.06891629, 145.20780515],
});
export const PLANET_KEYS = Object.freeze(Object.keys(PATHS));
export const pathOf = (key) => (PATHS[key] ? { a: PATHS[key][0], e: PATHS[key][1], peri: PATHS[key][3] * DEG } : null);

const wrap = (angle) => ((((angle + Math.PI) % TURN) + TURN) % TURN) - Math.PI;
// Kepler's equation: the angle of the ellipse for how much of its year has gone.
const eccentric = (mean, e) => { let at = mean + e * Math.sin(mean); for (let turn = 0; turn < 8; turn += 1) at -= (at - e * Math.sin(at) - mean) / (1 - e * Math.cos(at)); return at; };
const daysOf = (date) => { const days = diffGameDays("2000-01-01", date); return days === null || !Number.isFinite(days) ? 0 : days - 0.5; };

// Where a planet is, `days` after J2000: { r (AU), angle, x, y }, seen from the Sun's north, the angle going up as it goes round.
const placeAt = (key, days) => {
  const [a, e, long, peri, rate] = PATHS[key];
  const mean = wrap((long + (rate * days) / 36525 - peri) * DEG), at = eccentric(mean, e);
  const x = a * (Math.cos(at) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(at), r = Math.hypot(x, y), angle = wrap(Math.atan2(y, x) + peri * DEG);
  return { r, angle, x: r * Math.cos(angle), y: r * Math.sin(angle) };
};
export const planetAt = (key, date, part = 0) => (PATHS[key] ? placeAt(key, daysOf(date) + part) : null);
// Its whole path round the Sun, as points; and where the Moon is round the Earth (its mean longitude, a few degrees out at most).
export const ringOf = (key, steps = 120) => { const { a, e, peri } = pathOf(key); return Array.from({ length: steps + 1 }, (_, n) => { const at = (n / steps) * TURN, x = a * (Math.cos(at) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(at), r = Math.hypot(x, y), angle = Math.atan2(y, x) + peri; return { r, angle }; }); };
export const moonAngle = (date, part = 0) => (218.316 + 13.176396 * (daysOf(date) + part)) * DEG;
export const kmBetween = (a, b, date) => { const p = planetAt(a, date), q = planetAt(b, date); return p && q ? Math.hypot(p.x - q.x, p.y - q.y) * AU_KM : null; };

// --- The engines --------------------------------------------------------------------------------------------------------------------
export const ENGINES = Object.freeze({
  rocket: { label: "Rocket", window: 15, share: 1, crew: true, says: "The slow road. It has to leave when the planets line up." },
  ion: { label: "Ion engine", push: 0.0009, top: 45, longer: 1.45, crew: false, says: "A weak push that never stops. It can leave any day, and carries no people." },
  nuclear: { label: "Nuclear engine", window: 45, share: 0.64, crew: true, says: "About two thirds of the time, and it can leave for longer." },
  fusion: { label: "Fusion engine", push: 0.05, top: 900, longer: 1, crew: true, says: "Straight there, any day, in weeks and months." },
});
export const ENGINE_KEYS = Object.freeze(["rocket", "ion", "nuclear", "fusion"]);
// The space age's own, for his fleets (age/fleets.js): each takes one straight there any day. Up to Antimatter it is real physics: pushing as hard as
// the Earth pulls, to a top speed. From Warp One it is made up, and is a speed and nothing else. In the order they come; `tech` is what finds each.
const LIGHT = 299792.458, G = 9.81;
export const LIGHT_YEAR_KM = 9.4607e12;
export const AGE_ENGINES = Object.freeze({
  torch: { label: "Torch engine", tech: "Torch Engine", push: G, top: LIGHT * 0.1, longer: 1, says: "It pushes the whole way: any planet in days." },
  antimatter: { label: "Antimatter engine", tech: "Antimatter Engine", push: G, top: LIGHT * 0.5, longer: 1, says: "Half the speed of light." },
  warp1: { label: "Warp One", tech: "Warp One", top: LIGHT * 10, says: "Ten times the speed of light, from star to star." },
  warp2: { label: "Warp Two", tech: "Warp Two", top: LIGHT * 100, says: "A hundred times the speed of light, from star to star." },
  warp3: { label: "Warp Three", tech: "Warp Three", top: LIGHT * 1000, says: "A thousand times the speed of light, from star to star." },
});
export const AGE_ENGINE_KEYS = Object.freeze(Object.keys(AGE_ENGINES));
// How many days to the Moon, 384,400 km away: three, as it took in 1969. (An ion engine takes most of a year to spiral out to it.)
const TO_MOON = Object.freeze({ rocket: 3, ion: 210, nuclear: 2, fusion: 1 });

// Half an ellipse between two paths, in days.
const halfWay = (r1, r2) => (((r1 + r2) / 2) ** 1.5 * YEAR) / 2;
// The slow road from `from` to `to`, set off on a day: how long, and by how far the other planet would miss the meeting.
const road = (from, to, day) => {
  const start = placeAt(from, day);
  let days = halfWay(start.r, PATHS[to][0]);
  for (let turn = 0; turn < 4; turn += 1) days = halfWay(start.r, placeAt(to, day + days).r);
  return { days, miss: wrap(placeAt(to, day + days).angle - start.angle - Math.PI) };
};
// Speeding up to half way (or to its top speed) and slowing down from there, in days.
const pushing = (km, { push, top, longer }) => {
  const m = km * 1000 * longer, v = top * 1000, reach = (v * v) / push;
  return (m <= reach ? 2 * Math.sqrt(m / push) : (2 * v) / push + (m - reach) / v) / 86400;
};
// How many days a stretch takes one of the space age's engines, with a part of a day in it.
export const daysAcross = (engine, km) => { const kind = AGE_ENGINES[engine]; return !kind ? null : kind.push ? pushing(km, kind) : km / kind.top / 86400; };
// The same for any engine there is, on a way he steers himself: today's engines go straight there as well. (A rocket and a nuclear engine take as long to the Moon as they do above and as long as they usually
// do to Mars, and in between and beyond by the same curve; nobody waits for two planets to line up.)
export const MARS_BY_HAND = Object.freeze({ rocket: 259, nuclear: 166 });
const MOON_KM = 384400, MARS_KM = 2.25e8;
// `mars`: how many days each of the two takes as far as Mars usually is, as the Rules & AI page has it.
export const daysByHand = (engine, km, mars = MARS_BY_HAND) => {
  if (km <= 0) return 0; if (AGE_ENGINES[engine]) return daysAcross(engine, km); const far = mars[engine]; if (far === undefined) return pushing(km, ENGINES.fusion); if (!far) return 0;
  const moon = Math.min(TO_MOON[engine], far); return moon * (km / MOON_KM) ** (Math.log(far / moon) / Math.log(MARS_KM / MOON_KM));
};
// Between two of the planets (or the Earth and the Moon), set off on a day: whole days, none at all where it is there the same day.
export const straightDays = (from, to, engine, date) => {
  if (from === to) return 0;
  if (from === "moon" || to === "moon") { const other = from === "moon" ? to : from; if (other === "earth") return Math.round(daysAcross(engine, 384400)); }
  const a = from === "moon" ? "earth" : from, b = to === "moon" ? "earth" : to;
  if (!AGE_ENGINES[engine] || !PATHS[a] || !PATHS[b]) return null;
  return kept(`${a}>${b}:${engine}@${date}`, () => {
    const day = daysOf(date), start = placeAt(a, day), km = (days) => { const end = placeAt(b, day + days); return Math.hypot(start.x - end.x, start.y - end.y) * AU_KM; };
    let days = daysAcross(engine, km(0));
    for (let turn = 0; turn < 6; turn += 1) days = daysAcross(engine, km(days));
    return Math.round(days);
  });
};
// The same as it is on the whole, whatever the day: across the distance the two keep from each other, near and far alike.
export const steadyDays = (from, to, engine) => {
  const [a, b] = [from, to].map((one) => PATHS[one === "moon" ? "earth" : one]?.[0]); if (from === to) return 0; if (!a || !b || a === b) return straightDays(from, to, engine, "2016-01-01");
  const big = Math.max(a, b), small = Math.min(a, b); return Math.round(daysAcross(engine, big * (1 + (small / big) ** 2 / 4) * AU_KM));
};
const memo = new Map();
const kept = (key, make) => { if (memo.has(key)) return memo.get(key); if (memo.size > 600) memo.clear(); const made = make(); memo.set(key, made); return made; };

// The next day the planets line up for the slow road, on or after `date` (the middle of the window; one just past counts while it is open).
export const nextLining = (from, to, date, open = 0) => kept(`${from}>${to}@${date}:${open}`, () => {
  const first = daysOf(date) - open;
  let was = road(from, to, first).miss;
  // (No two planets keep each other waiting longer than Mars does the Earth, 780 days; Mercury's odd ellipse is why it looks a day at a time.)
  for (let day = 1; day <= 1000; day += 1) {
    const now = road(from, to, first + day).miss;
    if (was !== 0 && was * now <= 0 && Math.abs(was - now) < 1) return addGameDays(date, day - open - (Math.abs(was) < Math.abs(now) ? 1 : 0));
    was = now;
  }
  return "";
});

// A journey from one place to another with an engine, for whoever is ready on `date`:
//   { leaves, arrives, days, window: { from, to } | null, now }     `now`: it can set off that very day.
// Places are the planets, "moon", and "orbit" (round the Earth, reached the day it goes up). null where the engine can't take it there.
export const journeyOf = (from, to, engine, date) => {
  const kind = ENGINES[engine];
  if (!kind || !isGameDate(date) || from === to) return null;
  const near = new Set([from, to]);
  if (near.has("orbit") || near.has("moon")) {
    const other = from === "orbit" || from === "moon" ? to : from;
    if (!["earth", "orbit", "moon"].includes(other)) return null;
    const days = near.has("moon") ? TO_MOON[engine] : 0;
    return { leaves: date, arrives: addGameDays(date, days), days, window: null, now: true };
  }
  if (!PATHS[from] || !PATHS[to]) return null;
  return kept(`${from}>${to}:${engine}@${date}`, () => {
    if (kind.push) {
      const day = daysOf(date), start = placeAt(from, day);
      let days = pushing(Math.hypot(start.x - placeAt(to, day).x, start.y - placeAt(to, day).y) * AU_KM, kind);
      // (It is sent to where the planet will be.)
      for (let turn = 0; turn < 12; turn += 1) { const end = placeAt(to, day + days); days = (days + pushing(Math.hypot(start.x - end.x, start.y - end.y) * AU_KM, kind)) / 2; }
      const whole = Math.max(1, Math.round(days));
      return { leaves: date, arrives: addGameDays(date, whole), days: whole, window: null, now: true };
    }
    const middle = nextLining(from, to, date, kind.window);
    if (!middle) return null;
    const window = { from: addGameDays(middle, -kind.window), to: addGameDays(middle, kind.window) }, early = diffGameDays(date, window.from);
    const leaves = early > 0 ? window.from : date, days = Math.max(1, Math.round(road(from, to, daysOf(leaves)).days * kind.share));
    return { leaves, arrives: addGameDays(leaves, days), days, window, now: early <= 0 };
  });
};

// --- A ship on its way ---------------------------------------------------------------------------------------------------------------
// Where it is on a day (which may have a part of one in it): { x, y, share } in AU from the Sun. From where one planet was the day it left to where
// the other is the day it comes, whatever road it takes: half an ellipse for a rocket, nearly a straight line for a fusion engine.
export const shipAt = ({ from, to, engine, leaves, arrives }, date, part = 0) => {
  if (!PATHS[from] || !PATHS[to]) return null;
  const whole = Math.max(1, diffGameDays(leaves, arrives)), share = Math.min(1, Math.max(0, (diffGameDays(leaves, date) + part) / whole));
  const start = planetAt(from, leaves), end = planetAt(to, arrives);
  if (engine === "fusion") {
    const along = share < 0.5 ? 2 * share * share : 1 - 2 * (1 - share) ** 2;
    return { x: start.x + (end.x - start.x) * along, y: start.y + (end.y - start.y) * along, share };
  }
  let sweep = wrap(end.angle - start.angle);
  if (sweep < 0.35) sweep += TURN; // (Round the Sun the way the planets go.)
  if (engine === "ion") { const along = share < 0.5 ? 2 * share * share : 1 - 2 * (1 - share) ** 2, r = start.r + (end.r - start.r) * along, angle = start.angle + sweep * share; return { x: r * Math.cos(angle), y: r * Math.sin(angle), share }; }
  // The ellipse that touches both paths, nearest the Sun at the inner one.
  const out = end.r > start.r, near = Math.min(start.r, end.r), far = Math.max(start.r, end.r), e = (far - near) / (far + near), a = (far + near) / 2;
  const at = eccentric(Math.PI * (out ? share : 1 - share), e), r = a * (1 - e * Math.cos(at)), gone = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(at / 2), Math.sqrt(1 - e) * Math.cos(at / 2));
  const angle = start.angle + sweep * ((out ? gone : Math.PI - gone) / Math.PI);
  return { x: r * Math.cos(angle), y: r * Math.sin(angle), share };
};
// Its whole road, as points to draw a line through.
export const roadOf = (trip, steps = 60) => { const whole = Math.max(1, diffGameDays(trip.leaves, trip.arrives)); return Array.from({ length: steps + 1 }, (_, at) => shipAt(trip, trip.leaves, (whole * at) / steps)); };
