/*! Open Historia — one job while it is flown: what is said of it and marked over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Ties play.js (what goes on) to things.js (what is seen of it) in a flight of scene.js. Flight.jsx steps it before each picture, passes on what the flight tells of and has
// it draw its marks; whoever ends a job writes down what came of it with runtime/space/age/jobs.js withJobFlown.
import { createPlay, PLAY } from "./play.js";
import { createThings } from "./things.js";

const GOLD = "#dba94c", RED = "#ff7a5c", GREEN = "#7fd99b", LIGHT = "#ffd9a0", number = new Intl.NumberFormat("en-GB"), km = (far) => number.format(Math.round(far / 10) * 10);
const SAYS = {
  deliver: (play) => (play.knocked > 0 ? "A knock. You lost some of it." : "Bring the loads to the dock. A hard knock costs you some."),
  smuggle: (play) => (play.close ? "Not with a patrol after you. Lose it first." : play.chased ? "They're after you. Hold Shift, or get out of their sight." : play.seen > 0.05 ? "They're looking at you." : "Slip past the patrols to the dock. The faster you go, the further off they see you."),
  rescue: (play, state) => (play.knocked > 0 ? "A rock hit them. They're losing air." : play.close ? (state.way.length() < PLAY.rescue.slow ? "Stay close. They're coming across." : "Slow down.") : play.coming?.length ? "Get to the ship. Shoot the rocks on their way to it." : "Get to the ship and stop beside it."),
  hunt: (play) => (play.found ? (play.off > 0 ? "It's getting away." : "There it is. Bring it down.") : "It's hiding somewhere among those rocks, engines off."),
};
const share = (part) => `${Math.round(Math.max(0, Math.min(1, part)) * 100)}%`;
const BARS = {
  deliver: (play) => [...(Number.isFinite(play.its.seconds) ? [["Time left", play.left / play.its.seconds, `${Math.ceil(play.left)} s`, play.left < 20 ? RED : GOLD]] : []), ["Loads aboard", play.loads / play.brought, `${number.format(play.loads)} of ${number.format(play.brought)}`, GREEN]],
  smuggle: (play, state) => [["Seen", play.chased ? 1 : play.seen, play.chased ? "Chased" : share(play.seen), RED], ["Seen from", (play.sees || 0) / PLAY.smuggle.sees.fast, `${number.format(Math.round(((play.sees || 0) * state.balls[0].km) / 100) * 100)} km`, GOLD]],
  rescue: (play) => [["Their air", play.air, share(play.air), play.air < 0.3 ? RED : GOLD], ["Coming across", play.across / play.its.across, share(play.across / play.its.across), GREEN]],
  hunt: (play) => (play.found ? [["Its hull", 1 - (play.hurt || 0), share(1 - (play.hurt || 0)), RED]] : []),
};
const NAMES = { dock: ["The dock", GREEN], patrol: ["Patrol", LIGHT], wreck: ["The ship", GREEN], raider: ["Your bounty", RED], place: ["Last seen here", GOLD], rock: ["", RED] }, FAR_OFF = new Set(["dock", "wreck", "raider", "place"]);

// `top`: how much of the picture's top is covered by what is written there.
const drawMarks = (pen, play, state, things, w, h, top) => {
  const write = (said, x, y, tint) => { pen.lineWidth = 4; pen.strokeStyle = "rgb(0 0 0 / 70%)"; pen.strokeText(said, x, y); pen.fillStyle = tint; pen.fillText(said, x, y); };
  const more = [...(play.kind === "hunt" && !play.found ? [{ role: "place", at: play.goal }] : []), ...(play.coming || []).map((id) => state.targets.find((one) => one.id === id)).filter(Boolean).map((one) => ({ role: "rock", at: one.at }))];
  pen.save(); pen.textAlign = "center"; pen.lineJoin = "round"; pen.shadowBlur = 0;
  for (const one of things.marks(play, more)) {
    if (one.role === "raider" && !play.found) continue; const [name, plain] = NAMES[one.role], after = one.thing.after, tint = after ? RED : plain, inside = one.front && one.x > 40 && one.x < w - 40 && one.y > top && one.y < h - 70;
    if (inside) {
      if (one.hidden && one.role !== "dock" && one.role !== "wreck") continue; const r = Math.max(12, Math.min(150, one.wide));
      pen.strokeStyle = tint; pen.lineWidth = one.role === "patrol" ? 1.25 : 2; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(one.x + a * r, one.y + b * r * 0.5); pen.lineTo(one.x + a * r, one.y + b * r); pen.lineTo(one.x + a * r * 0.5, one.y + b * r); } pen.stroke();
      if (one.role !== "patrol" || after) write(name ? `${name}, ${km(one.far)} km` : `${km(one.far)} km`, one.x, one.y + r + 20, tint);
    } else if (FAR_OFF.has(one.role) || after) {
      const [x, y] = one.to, off = Math.hypot(x, y) || 1, dx = x / off, dy = y / off, k = Math.min((w / 2 - 70) / Math.abs(dx || 1e-6), (h / 2 - 130) / Math.abs(dy || 1e-6)), px = w / 2 + dx * k, py = h / 2 + dy * k;
      pen.fillStyle = tint; pen.beginPath(); pen.moveTo(px + dx * 14, py + dy * 14); pen.lineTo(px - dy * 9 - dx * 5, py + dx * 9 - dy * 5); pen.lineTo(px + dy * 9 - dx * 5, py - dx * 9 - dy * 5); pen.fill(); write(name, px - dx * 34, py - dy * 26 + 5, tint);
    }
  }
  pen.restore();
};

// `onEnd(play)`: it is over, a moment after it was (so that what blew up is seen to).
export const createFlown = ({ fly, canvas, onEnd }) => {
  const things = createThings(fly, canvas); let play = null, state = null, after = 0;
  const stop = () => { play = null; state = null; things.set(null, 0); };
  return {
    get play() { return play; },
    begin: (kind, own) => { state = fly.state; play = createPlay(kind, state, own); after = 0; },
    stop,
    step: (dt) => {
      if (!play) return; if (fly.state !== state) { stop(); return; } // (He has gone to another world.)
      play.step(dt); things.set(play, dt); if (play.over && (after += dt) > (play.kind === "hunt" ? 1.6 : 0.5)) { const its = play; stop(); onEnd(its); }
    },
    heard: (one) => play?.heard(one),
    told: () => (play ? { now: SAYS[play.kind](play, state), bars: BARS[play.kind](play, state).map(([name, much, says, tint]) => ({ name, much: Math.max(0, Math.min(1, much || 0)), says, tint })) } : null),
    draw: (pen, w, h, top = 90) => { if (play) drawMarks(pen, play, state, things, w, h, top); },
    dispose: () => { play = null; things.dispose(); },
  };
};
