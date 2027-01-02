/*! Open Historia — what lives and moves over the flat map, and what is pressed of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A canvas of its own over the map's: the night with the towns' lights, planes and ships, his people's faces and what happens near them. It is drawn when something has changed, and thirty times a second only while time goes.
// What to draw is told to it (show); standing.js, moving.js and paintAlive.js work it out.
import { putOn } from "../onBall.js";
import { nearTo } from "../round.js";
import { lifeClose } from "../lifeMarks.js";
import { arcOf, seaWay, sunOf } from "./moving.js";
import { createNight, lampsOf, paintFaces, paintTags, paintTraffic } from "./paintAlive.js";
import { FACE_COLOURS } from "./people.js";
import { faceSize, faceUnder, standing, STEM } from "./standing.js";
import { NEW_DAYS } from "./happens.js";
import { FLIGHTS, LIGHTS_FROM, PLANES_FROM, SEAWAYS } from "./ways.js";

// (A night takes longer than a day of Play, or the whole map would blink.)
const STEP_MS = 33, NIGHT_MS = 40000, FLY_MS = 34000, SAIL_MS = 420000, NAMES_FROM = 0.2, MORE_FROM = 0.09, HOUR = 11, TAG = 28, LONG = 38, CALLS_MS = 4000;
const LAMPS_URL = `${import.meta.env?.BASE_URL || "/"}earth/lights.webp`;
// (Kept while he looks at another map, so that the night goes on from where it was.)
let moved = 0, lamps = null, asked = false;
const short = (title) => (title.length > LONG ? `${title.slice(0, LONG - 1).trim()}…` : title);

// `view()`: the map's own, or undefined. `photo(name, kind)`: an address of their picture, or "". `still()`: Reduce motion.
export const createAlive = (canvas, { view: viewNow, photo, still }) => {
  const g = canvas.getContext("2d"), night = createNight(canvas.ownerDocument), planes = FLIGHTS.map(([a, b]) => arcOf(a, b)), ships = SEAWAYS.map((stops) => seaWay(stops)), pictures = new Map(), born = new Map();
  let shown = { on: false, faces: [], things: [], tags: [], moves: false, lit: "", date: "" }, marks = [], tags = [], over = "", runs = false, frame = 0, last = 0, gone = false;
  const pictureOf = (one) => {
    const url = photo(one.name, one.kind);
    if (!url) return null;
    let kept = pictures.get(url);
    if (!kept) { kept = new Image(); kept.onload = () => draw(); kept.src = url; pictures.set(url, kept); }
    if (!kept.complete || !kept.naturalWidth) return null;
    const { naturalWidth: wide, naturalHeight: high } = kept, size = Math.min(wide, high);
    return [kept, (wide - size) / 2, (high - size) * 0.2, size];
  };
  const placeTags = (view) => {
    g.font = "700 14px Figtree, system-ui, sans-serif";
    const r = faceSize(view.k), now = performance.now(), out = [];
    for (const one of shown.tags) {
      const [px, py] = putOn(view, nearTo(one.x, view.x), one.y);
      if (px < -40 || px > view.width + 40 || py < 0 || py > view.height + 40) continue;
      // (Its words only while it is new, or he points at it.)
      const said = one.days < NEW_DAYS || over === one.id || shown.lit === one.id, title = short(one.title), wide = said && title ? TAG + 20 + g.measureText(title).width : TAG, tag = { id: one.id, mark: one.mark, title, h: TAG, wide, x: px + r + 22, y: py - r - STEM, age: (now - (born.get(one.id) ?? 0)) / 1000 };
      if (tag.x - TAG / 2 + wide > view.width - 8) tag.x = Math.max(TAG, px - r - 14 - wide + TAG / 2);
      while (out.some((other) => Math.abs(other.y - tag.y) < TAG + 4 && tag.x < other.x + other.wide && other.x < tag.x + tag.wide)) tag.y += TAG + 5;
      out.push(tag);
    }
    return out;
  };
  const drawNow = () => {
    const view = viewNow();
    marks = []; tags = [];
    if (!view || gone) return;
    const wide = Math.round(view.width * view.ratio), high = Math.round(view.height * view.ratio);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0); g.clearRect(0, 0, view.width, view.height);
    if (!shown.on || view.ball) return;
    if (shown.moves) {
      const lit = shown.date >= LIGHTS_FROM;
      if (lit && !asked) { asked = true; const one = new Image(); one.onload = () => { lamps = lampsOf(one, canvas.ownerDocument); draw(); }; one.onerror = () => console.warn("[the living map] the towns' lights could not be read"); one.src = LAMPS_URL; }
      if (shown.date) night(g, view, sunOf(shown.date, (HOUR + (moved / NIGHT_MS) * 24) % 24), lit ? lamps : null);
      // (What is his stays as bright by night.)
      for (const [left, top, right, bottom] of view.lifeAt || []) { g.save(); g.beginPath(); g.roundRect(left - 1, top - 1, right - left + 2, bottom - top + 2, 11); g.clip(); g.clearRect(left - 1, top - 1, right - left + 2, bottom - top + 2); g.restore(); }
      if (!still()) {
        // (From far off a few of them; the rest as he goes nearer.)
        const near = view.k > MORE_FROM, list = (ways, kind, ms, step, many) => ways.flatMap((way, n) => (!near && n % step ? [] : Array.from({ length: many }, (_, other) => ({ way, kind, t: (moved / ms + n * 0.377 + other / many) % 1 }))));
        paintTraffic(g, view, [...list(ships, "ship", SAIL_MS, 1, near ? 6 : 2), ...(shown.date >= PLANES_FROM ? list(planes, "plane", FLY_MS, 2, 1) : [])]);
      }
    }
    marks = standing(view, shown.faces, { things: lifeClose(view) ? shown.things : [] });
    if (marks.length) paintFaces(g, marks, { picture: pictureOf, colours: FACE_COLOURS, over: marks.find(({ rows }) => rows.some(({ id }) => id === over || id === shown.lit)), names: view.k > NAMES_FROM });
    tags = placeTags(view);
    if (tags.length) paintTags(g, tags, { over: tags.find(({ id }) => id === over || id === shown.lit), still: still() });
  };
  const calls = () => !still() && tags.some(({ age }) => age * 1000 < CALLS_MS), goes = () => runs && shown.on && shown.moves && !still();
  const step = (now) => {
    frame = 0;
    if (gone) return;
    const past = now - last;
    if (goes() && past < STEP_MS) { frame = requestAnimationFrame(step); return; }
    if (goes()) moved += Math.min(100, past);
    last = now;
    drawNow();
    if (goes() || calls()) frame = requestAnimationFrame(step);
  };
  const draw = () => { if (!frame && !gone) frame = requestAnimationFrame(step); };
  const tagAt = ([x, y]) => tags.find((one) => x >= one.x - one.h / 2 - 3 && x <= one.x - one.h / 2 + one.wide + 3 && Math.abs(y - one.y) <= one.h / 2 + 4) || null;
  return {
    draw,
    show: (next) => { const now = performance.now(), had = new Set(shown.tags.map(({ id }) => id)); shown = { ...shown, ...next }; for (const { id } of shown.tags) if (!had.has(id)) born.set(id, now); draw(); },
    // Whether time goes.
    run: (on) => { if (runs === on) return; runs = on; last = performance.now(); draw(); },
    // What is there: { tag: id, at }, { rows, at }, or null.
    under: (at, finger = false) => { const tag = tagAt(at); if (tag) return { tag: tag.id, at: [tag.x, tag.y] }; const mark = faceUnder(marks, at, finger ? 9 : 3); return mark ? { rows: mark.rows, at: [mark.x, mark.y + mark.r, mark.r * 2] } : null; },
    // The pointer is there, or nowhere (null): whether it is on something.
    point: (at) => { const tag = at && tagAt(at), mark = at && !tag ? faceUnder(marks, at) : null, next = tag?.id || mark?.rows[0].id || ""; if (next !== over) { over = next; draw(); } return Boolean(next); },
    destroy: () => { gone = true; cancelAnimationFrame(frame); },
  };
};
