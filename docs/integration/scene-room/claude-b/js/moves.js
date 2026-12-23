// Each way they hold each other is a clip of its own: `play(name)` starts it, and it goes on until another is chosen. Those that share a
// way of sitting run into each other (from his lap, he lies back and she comes with him); the rest change as the flame dips.
import { drawCouple } from "./figures.js";
import { drawHands } from "./stills.js";
import { facing, facingHim, held, over, through } from "./dance.js";

// Coming close, staying, and leaning back to look; never the same length twice running.
const closeness = (u, { wait = .8, away = .15 } = {}) => {
  if (u < wait + 2.4) return through([[0, away], [wait, away], [wait + 2.2, 1]], u);
  let at = u - wait - 2.4, n = 0; for (;;) { const stay = 2.6 + (n * 37 % 5) * .45, look = 1.5 + (n * 53 % 4) * .5, whole = stay + 1.9 + look + 2.1; if (at < whole) return through([[0, 1], [stay, 1], [stay + 1.9, away + (n % 2) * .3], [stay + 1.9 + look, away + (n % 2) * .3], [whole, 1]], at); at -= whole; n += 1; }
};
const STAND = { near: 1, hold: 1, kiss: 0, dance: 0, down: 0, x: 0, turn: 0 };
// name: { of: how they are drawn, at: (seconds since it began) => where everything should be }.
export const CLIPS = {
  dance: { of: "stand", at: (u) => ({ ...STAND, dance: 1, x: Math.sin(u * .74) * .150, turn: Math.sin(u * .74 + 1.2) * .13, kiss: Math.max(0, Math.sin(u * .37 - 1.2)) ** 6 }) },
  kiss: { of: "stand", at: (u) => ({ ...STAND, kiss: closeness(u, { wait: .3, away: 0 }), turn: Math.sin(u * .5) * .02 }) },
  dip: { of: "stand", at: (u) => { const c = u % 9.5; return { ...STAND, down: through([[0, 0], [.5, 0], [2.6, .72], [5.4, .74], [7.4, 0], [9.5, 0]], c), kiss: through([[2.4, 0], [3.6, 1], [5.0, 1], [6.0, 0]], c), dance: .45, x: through([[0, 0], [2.6, -.03], [7.4, 0]], c) }; } },
  lap: { of: "facing", at: (u) => ({ lie: 0, near: closeness(u), sway: Math.sin(u * 1.0) * .030 }) },
  her: { of: "facing", at: (u) => ({ lie: 1, near: closeness(u, { wait: 1.9, away: .08 }), sway: Math.sin(u * .8) * .014 }) },
  him: { of: "over", at: (u) => ({ near: closeness(u, { wait: 1.0, away: .05 }), sway: Math.sin(u * .8) * .020 }) },
  held: { of: "held", at: (u) => ({ near: .5 + .5 * Math.sin(u * .55 - 1.2), sway: Math.sin(u * .9) * .024 }) },
  front: { of: "front", at: (u) => ({ up: .5 + .5 * Math.sin(u * 1.4), down: .5 + .5 * Math.sin(u * 1.4 + 2.2), near: closeness(u, { wait: 1.4, away: 0 }), sway: Math.sin(u * .8) * .014 }) },
  hands: { of: "hands", at: (u) => ({ meet: u < 3.4 ? through([[0, 0], [.5, .16], [1.3, .02], [3.4, 1]], u) : 1 - .10 * Math.max(0, Math.sin((u - 3.4) * .9)) ** 4 }) },
};
// What plus and minus move in each, by a number from 0 to 1. Everything else in the clip carries on by itself.
const ACTION = {
  dance: { of: (p) => (p.x + .17) / .34, to: (v) => ({ x: -.17 + .34 * v, kiss: 0 }) }, kiss: { of: (p) => p.kiss, to: (v) => ({ kiss: v }) },
  dip: { of: (p) => p.down / .74, to: (v) => ({ down: .74 * v, x: 0, kiss: 0 }) }, hands: { of: (p) => p.meet, to: (v) => ({ meet: v }) },
};
const CLOSER = { of: (p) => p.near, to: (v) => ({ near: v }) }, actionOf = (name) => ACTION[name] || CLOSER, STEPS = 4;
const low = (draw) => (g, T, p, hair) => { g.translate(.034, -.058); g.scale(1.33, 1.33); draw(g, T, { hair, ...p }); };
const DRAW = {
  stand: (g, T, p, hair) => { g.translate(p.x, 0); g.rotate(p.turn * .6); drawCouple(g, p, T, { hair, tall: .97 }); },
  facing: low(facing), over: low(over), held: low(held), front: (g, T, p, hair) => { g.translate(-.010, -.055); g.scale(1.25, 1.25); facingHim(g, T, { hair, ...p }); }, // (On a wide screen their arms fade into the dark, rather than going on for ever.)
  hands: (g, T, p) => { g.save(); if (innerWidth > innerHeight) { g.translate(0, .52); g.scale(1.55, 1.55); g.translate(0, -.47); } drawHands(g, T, p.meet); g.restore(); const fade = g.createLinearGradient(-1.05, 0, 1.05, 0); for (const [at, on] of [[0, 0], [.24, 1], [.76, 1], [1, 0]]) fade.addColorStop(at, `rgba(255,255,255,${on})`); g.globalCompositeOperation = "destination-in"; g.fillStyle = fade; g.fillRect(-1.2, -.1, 2.4, 1.3); },
};
const RATE = { lie: 1.15, near: 2.6, x: 1.8, turn: 1.8, down: 2.2, dance: 1.4 };

export const createMoves = (first = "dance", hair = "long") => {
  const shown = Object.fromEntries(Object.keys(DRAW).map((of) => [of, { on: 0, p: null, sheet: null }]));
  let name = first, began = null, last = null, dim = 0, by = null;
  return {
    hair, get name() { return name; },
    // How bright the flame is now: it dips as one hold becomes another.
    get light() { return 1 - .34 * dim; },
    play(next) { if (!CLIPS[next]) return; if (CLIPS[next].of !== CLIPS[name].of) dim = 1; name = next; began = null; by = null; },
    // One push, on (1) or back (-1), from wherever they are. From then on they wait for the next, till a clip is chosen again.
    push(way) { const p = shown[CLIPS[name].of].p; if (!p) return; const at = by ?? Math.max(0, Math.min(1, actionOf(name).of(p))), step = at * STEPS; by = Math.max(0, Math.min(STEPS, way > 0 ? Math.floor(step + 1.01) : Math.ceil(step - 1.01))) / STEPS; },
    get at() { return by; },
    draw(g, T) {
      if (began === null) began = T; const dt = Math.min(.05, last === null ? .016 : T - last), W = g.canvas.width, N = g.canvas.height, clip = CLIPS[name]; last = T; dim *= Math.exp(-dt * 1.7);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter";
      const all = Object.entries(shown), sum = () => all.reduce((n, [, one]) => n + one.on, 0);
      for (const [of, one] of all) { const mine = clip.of === of; if (mine && !one.on) one.p = null; one.on = mine ? Math.min(1, one.on + dt / .85) : Math.max(0, one.on - dt / .85); }
      const whole = sum() || 1;
      for (const [of, one] of all) {
        if (!one.on) continue;
        if (clip.of === of) { const to = { ...clip.at(T - began), ...(by === null ? {} : actionOf(name).to(by)) }; if (!one.p) one.p = { ...to }; else for (const k in to) one.p[k] += (to[k] - one.p[k]) * Math.min(1, dt * (RATE[k] || 3.2)); }
        one.sheet ||= Object.assign(document.createElement("canvas"), { width: W, height: N }); const q = one.sheet.getContext("2d"), k = N / 1.2;
        q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, N); q.setTransform(k, 0, 0, -k, W / 2, N - .06 * k); q.fillStyle = "#fff"; q.lineJoin = "round"; q.save(); DRAW[of](q, T, one.p, hair); q.restore();
        const e = one.on / whole; g.globalAlpha = Math.min(1, e * e * (3 - 2 * e)); g.drawImage(one.sheet, 0, 0);
      }
      g.restore();
    },
  };
};
