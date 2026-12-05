/*! Open Historia — a reality tear breaking out of the map onto the screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A reality tear (strikeScene.js) rips the map open, and for a moment it is
// not only the map that breaks: the SCREEN does. This draws that part, over
// the whole window and not only the map, from the `screen` a tear gives
// (strikeItemsAt: { at, toward, crack, gape, glitch, shake, beat, seed }):
//
//   crack   the glass cracks from where the tear is, out to the screen's edges
//           (0 to 1: how far the cracks have run; they fade back as it heals)
//   gape    the tear runs on across the whole screen, the way it lies on the
//           map, and gapes open onto the same black void and its stars
//   glitch  bands of the screen jump and split into red and cyan, and
//           scanlines roll over it; at its worst a frame flashes into negative
//   shake   the whole page shakes
//
// The shaking and the negative flash are left out for anyone who has asked for
// less motion (mapSettings.js reduceMotionEnabled). Nothing here is left to
// chance twice: the same tear breaks the screen the same way every time.
//
// screenCracks() and screenRift() are pure, and are tested in plain Node;
// createScreenTear() puts a canvas over the page and draws on it.

const TWO_PI = Math.PI * 2;
// How many cracks run out from where it is, how jagged they are (px), how far
// the cracks and the tear across the screen reach at most (a share of the
// screen's smaller side), how wide the tear gapes at most (a share of the same).
export const SCREEN_TEAR = Object.freeze({ cracks: 9, branches: 2, jag: 10, crackReach: 0.36, tearReach: 0.42, gapeShare: 0.016, stars: 30, margin: 40, shakePx: 6 });

// A number from 0 up to 1 that belongs to one seed and one thing about it.
const chanceOf = (seed, what) => {
  const text = `${seed}|${what}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 100000) / 100000;
};
const clamp = (value, least, most) => Math.min(most, Math.max(least, value));

// Where a tear's screen breaks from: where it is on the screen, kept a little in
// from the edges so that the break is always seen, even when it is off the map's view.
export const breakPoint = ({ x, y }, { width, height }) => {
  const margin = Math.min(SCREEN_TEAR.margin, width / 4, height / 4);
  return { x: clamp(Number(x) || width / 2, margin, width - margin), y: clamp(Number(y) || height / 2, margin, height - margin) };
};

// How far a ray from (x, y) the way (dx, dy) goes before it leaves the screen.
const reachOut = (x, y, dx, dy, width, height) => {
  const hits = [];
  if (dx > 1e-6) hits.push((width - x) / dx);
  if (dx < -1e-6) hits.push(-x / dx);
  if (dy > 1e-6) hits.push((height - y) / dy);
  if (dy < -1e-6) hits.push(-y / dy);
  return hits.length > 0 ? Math.max(0, Math.min(...hits)) : 0;
};

// The cracks in the glass: from the break point out to the screen's edges,
// each a jagged line of [x, y] points, a few with a branch of their own.
export const screenCracks = (seed, origin, { width, height }) => {
  const cracks = [];
  for (let crack = 0; crack < SCREEN_TEAR.cracks; crack += 1) {
    const turn = ((crack + 0.5 * chanceOf(seed, `turn${crack}`)) / SCREEN_TEAR.cracks) * TWO_PI;
    const dx = Math.cos(turn);
    const dy = Math.sin(turn);
    const reach = Math.min(reachOut(origin.x, origin.y, dx, dy, width, height), Math.min(width, height) * SCREEN_TEAR.crackReach) * (0.55 + 0.45 * chanceOf(seed, `reach${crack}`)) + 20;
    const steps = Math.max(4, Math.round(reach / 26));
    const points = [[origin.x, origin.y]];
    for (let step = 1; step <= steps; step += 1) {
      const out = (reach * step) / steps;
      const aside = (chanceOf(seed, `jag${crack}:${step}`) - 0.5) * 2 * SCREEN_TEAR.jag * Math.min(1, step / 2);
      points.push([origin.x + dx * out - dy * aside, origin.y + dy * out + dx * aside]);
    }
    cracks.push(points);
    // A branch splitting off part way out.
    if (crack % 3 === 0) {
      for (let branch = 0; branch < SCREEN_TEAR.branches - 1; branch += 1) {
        const from = points[Math.max(1, Math.floor(points.length * (0.3 + 0.3 * chanceOf(seed, `branchFrom${crack}`))))];
        const bend = turn + (chanceOf(seed, `branchTurn${crack}`) < 0.5 ? -1 : 1) * (0.35 + 0.3 * chanceOf(seed, `branchBend${crack}`));
        const length = reach * 0.35;
        const twig = [[from[0], from[1]]];
        for (let step = 1; step <= 4; step += 1) {
          const out = (length * step) / 4;
          const aside = (chanceOf(seed, `twig${crack}:${step}`) - 0.5) * SCREEN_TEAR.jag;
          twig.push([from[0] + Math.cos(bend) * out - Math.sin(bend) * aside, from[1] + Math.sin(bend) * out + Math.cos(bend) * aside]);
        }
        cracks.push(twig);
      }
    }
  }
  return cracks;
};

// The tear across the screen: its jagged spine through the break point, the
// way (dx, dy) it lies, out from it each way as far as SCREEN_TEAR.tearReach
// (or the screen's edge), each point [x, y, wide] with how wide it gapes there
// (a share of its widest: narrow where it struck, so the rift on the map is
// seen through it, widest part way out, and closing to nothing at its ends).
export const screenRift = (seed, origin, way, { width, height }) => {
  const length = Math.hypot(way.dx, way.dy) || 1;
  const dx = way.dx / length;
  const dy = way.dy / length;
  const most = Math.min(width, height) * SCREEN_TEAR.tearReach;
  const ahead = Math.min(reachOut(origin.x, origin.y, dx, dy, width, height) + 20, most);
  const behind = Math.min(reachOut(origin.x, origin.y, -dx, -dy, width, height) + 20, most);
  const steps = 32;
  const spine = [];
  let drift = 0;
  for (let step = 0; step <= steps; step += 1) {
    const out = -behind + ((ahead + behind) * step) / steps;
    const far = out >= 0 ? out / ahead : -out / behind;
    // Ragged: it wanders, and now and then kinks sharply.
    drift += (chanceOf(seed, `rift${step}`) - 0.5) * SCREEN_TEAR.jag * 0.9;
    drift *= 0.78;
    const kink = chanceOf(seed, `kink${step}`) < 0.18 ? (chanceOf(seed, `kinkWay${step}`) - 0.5) * SCREEN_TEAR.jag * 2.2 : 0;
    const aside = (drift + kink) * Math.min(1, far * 6);
    const wide = (0.2 + 0.8 * Math.sin(Math.PI * Math.min(1, 0.12 + far * 0.88))) * (1 - far ** 3) * (0.75 + 0.25 * chanceOf(seed, `riftWide${step}`));
    spine.push([origin.x + dx * out - dy * aside, origin.y + dy * out + dx * aside, wide]);
  }
  return { spine, dx, dy };
};

// Draws the screen's break for each of `effects` (as above, with `x`, `y` and
// the way `dx`, `dy` its tear lies on the screen) on a 2D context `width` by `height`.
export const drawScreenTear = (context, effects, { width, height }) => {
  context.clearRect(0, 0, width, height);
  for (const effect of effects) {
    const origin = breakPoint(effect, { width, height });
    const seed = effect.seed;
    const beat = effect.beat ?? 0;
    const glitch = clamp(effect.glitch ?? 0, 0, 1);
    // Bands of the screen jumping and splitting into red and cyan, and black bars torn through it.
    if (glitch > 0.01) {
      const bands = Math.round(5 + 12 * glitch);
      for (let band = 0; band < bands; band += 1) {
        const y = chanceOf(seed, `bandY${beat}:${band}`) * height;
        const tall = 2 + 18 * chanceOf(seed, `bandH${beat}:${band}`);
        const shift = (chanceOf(seed, `bandX${beat}:${band}`) - 0.5) * 60 * glitch;
        context.fillStyle = `rgba(255, 30, 90, ${0.16 * glitch})`;
        context.fillRect(shift, y, width, tall);
        context.fillStyle = `rgba(20, 240, 255, ${0.16 * glitch})`;
        context.fillRect(-shift, y + tall * 0.4, width, tall * 0.6);
        if (chanceOf(seed, `bar${beat}:${band}`) < 0.25) {
          context.fillStyle = `rgba(0, 0, 0, ${0.35 * glitch})`;
          context.fillRect(0, y, width, Math.max(1, tall * 0.3));
        }
      }
      if (glitch > 0.2) {
        context.fillStyle = `rgba(0, 0, 0, ${0.07 * glitch})`;
        const roll = (beat * 2) % 4;
        for (let y = roll; y < height; y += 4) context.fillRect(0, y, width, 1);
      }
    }
    // The tear running on across the screen, gaping onto the void.
    const gape = clamp(effect.gape ?? 0, 0, 1.2);
    if (gape > 0.01 && (effect.dx || effect.dy)) {
      const widest = Math.min(width, height) * SCREEN_TEAR.gapeShare * gape;
      const { spine, dx, dy } = screenRift(seed, origin, { dx: effect.dx, dy: effect.dy }, { width, height });
      const lip = (side) => spine.map(([x, y, wide]) => [x - dy * widest * wide * side, y + dx * widest * wide * side]);
      const left = lip(1);
      const right = lip(-1);
      context.beginPath();
      left.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
      for (let index = right.length - 1; index >= 0; index -= 1) context.lineTo(right[index][0], right[index][1]);
      context.closePath();
      context.fillStyle = "rgb(3, 2, 9)";
      context.fill();
      // Its stars, drifting slowly along it.
      for (let star = 0; star < SCREEN_TEAR.stars; star += 1) {
        const along = (chanceOf(seed, `star${star}`) + beat * 0.0015) % 1;
        const at = Math.min(spine.length - 1, Math.floor(along * (spine.length - 1)));
        const [x, y, wide] = spine[at];
        const aside = (chanceOf(seed, `starAside${star}`) - 0.5) * 1.3 * widest * wide;
        const size = 1 + 2 * chanceOf(seed, `starSize${star}`);
        context.fillStyle = `rgba(230, 236, 255, ${0.5 + 0.5 * chanceOf(seed, `twinkle${beat}:${star}`)})`;
        context.fillRect(x - dy * aside, y + dx * aside, size, size);
      }
      // Its lips: a violet glow, a white-hot edge, doubled in red and cyan on a glitch.
      const stroke = (points, colour, lineWidth, shiftX = 0, shiftY = 0) => {
        context.beginPath();
        points.forEach(([x, y], index) => (index === 0 ? context.moveTo(x + shiftX, y + shiftY) : context.lineTo(x + shiftX, y + shiftY)));
        context.strokeStyle = colour;
        context.lineWidth = lineWidth;
        context.stroke();
      };
      for (const side of [left, right]) {
        stroke(side, "rgba(255, 40, 185, 0.45)", 8);
        if (glitch > 0.3) {
          stroke(side, "rgba(255, 30, 70, 0.5)", 1.5, 3, 0);
          stroke(side, "rgba(30, 240, 255, 0.5)", 1.5, -3, 0);
        }
        stroke(side, "rgba(255, 245, 255, 0.95)", 1.8);
      }
    }
    // The glass cracking from where it broke, out to the edges; fading back as it heals.
    const crack = clamp(effect.crack ?? 0, 0, 1);
    if (crack > 0.01) {
      const cracks = screenCracks(seed, origin, { width, height });
      for (const points of cracks) {
        let total = 0;
        for (let index = 1; index < points.length; index += 1) total += Math.hypot(points[index][0] - points[index - 1][0], points[index][1] - points[index - 1][1]);
        const shown = total * Math.min(1, crack * 1.4);
        const drawn = [points[0]];
        let gone = 0;
        for (let index = 1; index < points.length && gone < shown; index += 1) {
          const [ax, ay] = points[index - 1];
          const [bx, by] = points[index];
          const step = Math.hypot(bx - ax, by - ay);
          const part = Math.min(1, (shown - gone) / (step || 1));
          drawn.push([ax + (bx - ax) * part, ay + (by - ay) * part]);
          gone += step;
        }
        const line = (colour, lineWidth) => {
          context.beginPath();
          drawn.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
          context.strokeStyle = colour;
          context.lineWidth = lineWidth;
          context.stroke();
        };
        line(`rgba(0, 0, 0, ${0.55 * crack})`, 3.2);
        line(`rgba(205, 150, 255, ${0.35 * crack})`, 2.2);
        line(`rgba(255, 255, 255, ${0.85 * crack})`, 1.1);
      }
      // Where it struck, the glass shattered in rings round it.
      for (const ring of [16, 30]) {
        context.beginPath();
        for (let step = 0; step <= 14; step += 1) {
          const turn = (step / 14) * TWO_PI;
          const far = ring * (0.8 + 0.4 * chanceOf(seed, `ring${ring}:${step % 14}`)) * Math.min(1, crack * 2);
          const x = origin.x + Math.cos(turn) * far;
          const y = origin.y + Math.sin(turn) * far;
          if (step === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = `rgba(255, 255, 255, ${0.6 * crack})`;
        context.lineWidth = 1;
        context.stroke();
      }
    }
  }
};

// The canvas over the whole page, and the page itself shaking under it.
// `draw(effects, project)` takes the tears' `screen` effects and `project`, which
// turns [lng, lat] into { x, y } on the window; `clear()` takes it all away.
export const createScreenTear = ({ reduceMotion = () => false } = {}) => {
  if (typeof document === "undefined" || typeof window === "undefined") return { draw() {}, clear() {}, destroy() {} };
  let canvas = null;
  let context = null;
  let shaken = null;
  const page = () => document.getElementById("root") || document.body?.firstElementChild || null;
  const ensure = () => {
    if (canvas) return true;
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.ohScreenTear = "1";
    Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "2147483000" });
    document.body.appendChild(canvas);
    context = canvas.getContext("2d");
    return Boolean(context);
  };
  const still = () => {
    if (!shaken) return;
    shaken.element.style.transform = shaken.transform;
    shaken.element.style.filter = shaken.filter;
    shaken = null;
  };
  const clear = () => {
    still();
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
  };
  return {
    draw(effects, project) {
      if (!effects || effects.length === 0) {
        clear();
        return;
      }
      if (!ensure()) return;
      const ratio = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const placed = effects.map((effect) => {
        const here = project(effect.at) ?? { x: width / 2, y: height / 2 };
        const there = project(effect.toward) ?? { x: here.x + 1, y: here.y };
        return { ...effect, x: here.x, y: here.y, dx: there.x - here.x, dy: there.y - here.y };
      });
      drawScreenTear(context, placed, { width, height });
      // The page shakes, and at the worst of a glitch flashes into negative.
      const element = page();
      if (!element || reduceMotion()) {
        still();
        return;
      }
      const shake = Math.max(...placed.map((effect) => effect.shake ?? 0));
      const glitch = Math.max(...placed.map((effect) => effect.glitch ?? 0));
      const beat = placed[0].beat ?? 0;
      if (shake <= 0.01 && glitch <= 0.85) {
        still();
        return;
      }
      if (!shaken) shaken = { element, transform: element.style.transform, filter: element.style.filter };
      const offset = (what) => (chanceOf(placed[0].seed, `${what}${beat}`) - 0.5) * 2 * SCREEN_TEAR.shakePx * shake;
      element.style.transform = shake > 0.01 ? `translate(${offset("shakeX").toFixed(1)}px, ${offset("shakeY").toFixed(1)}px)` : shaken.transform;
      element.style.filter = glitch > 0.85 && beat % 3 === 0 ? "invert(1) hue-rotate(180deg)" : shaken.filter;
    },
    clear,
    destroy() {
      clear();
      canvas?.remove();
      canvas = null;
      context = null;
    },
  };
};
