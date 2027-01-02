/*! Open Historia — what is written over the picture on the way down, and on the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BESIDE } from "./call.js";

const GOLD = "#dba94c", INK = "#f4f1ea", number = new Intl.NumberFormat("en-GB");
export const farSaid = (metres) => (metres > 9950 ? `${number.format(Math.round(metres / 1000))} km` : metres > 950 ? `${(metres / 1000).toFixed(1)} km` : `${number.format(Math.round(metres / 10) * 10)} m`);
export const quickSaid = (metres) => (metres > 950 ? `${(metres / 1000).toFixed(1)} km` : `${number.format(Math.round(metres))} m`);

/** The marks: `told` as scene.js `frame` gives it, `homes`: whether something of his stands at the place it was made for. */
export const drawDown = (pen, told, pointer, { name = "", homes = true } = {}) => {
  const w = window.innerWidth, h = window.innerHeight, large = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; pen.clearRect(0, 0, w, h); pen.font = `600 ${Math.round(large * 0.9)}px Figtree, system-ui, sans-serif`; pen.textAlign = "center"; pen.shadowColor = "rgb(0 0 0 / 80%)"; pen.shadowBlur = 4;
  const inside = ({ x, y, front }) => front && x > 0 && x < w && y > 0 && y < h;
  const arrow = ({ to: [x, y] }, said) => { const far = Math.hypot(x, y) || 1, dx = x / far, dy = y / far, k = Math.min((w / 2 - 60) / Math.abs(dx || 1e-6), (h / 2 - 130) / Math.abs(dy || 1e-6)), px = w / 2 + dx * k, py = h / 2 + dy * k; pen.fillStyle = GOLD; pen.beginPath(); pen.moveTo(px + dx * 12, py + dy * 12); pen.lineTo(px - dy * 8 - dx * 4, py + dx * 8 - dy * 4); pen.lineTo(px + dy * 8 - dx * 4, py - dx * 8 - dy * 4); pen.fill(); pen.fillText(said, px - dx * (16 + pen.measureText(said).width / 2), py - dy * 22 + 5); };
  const spot = ({ x, y, far }, said) => { pen.strokeStyle = GOLD; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(x, y - 8); pen.lineTo(x + 8, y); pen.lineTo(x, y + 8); pen.lineTo(x - 8, y); pen.closePath(); pen.stroke(); pen.fillStyle = INK; pen.fillText(said, x, y - 32); pen.fillStyle = GOLD; pen.fillText(farSaid(far), x, y - 15); };
  const mark = (to, said) => { if (inside(to)) spot(to, said); else arrow(to, said); };
  if (told.mode === "ship" && told.stage === "air") {
    // (Where several places of his are, the nearest one that he can't see has an arrow, and the others only their mark.)
    const all = [...(homes ? [{ ...told.home, name: told.pads && told.high < 4000 && told.home.far < 5000 ? "Landing pad" : name, own: true }] : []), ...told.others, ...(told.finds?.signal ? [told.finds.signal] : [])].sort((a, b) => a.far - b.far);
    all.forEach((one, n) => { if (one.own && one.far <= 90) return; if (n === 0) mark(one, one.name); else if (inside(one)) spot(one, one.name); if (one.says && inside(one)) { pen.fillStyle = INK; pen.fillText(one.says, one.x, one.y + 26); } });
    const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h; pen.shadowBlur = 0; const ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; ring(); pen.strokeStyle = INK; pen.lineWidth = 1.75; ring();
  } else if (told.mode === "foot") { for (const one of told.finds?.marks || []) if (inside(one)) spot(one, one.name); if (told.ship.far > 40) mark(told.ship, "Your ship"); if (told.rover?.far > 40) mark(told.rover, "Your rover"); }
};
/** What is said to him as he calls his ship: `how` is what inGame.js call gave. */
export const saidCalled = ({ far = 0, why = "" }) => ({
  close: "Your ship stands close by.", lands: "Your ship is just coming down.", none: "Your ship can't come: there is no level, free ground anywhere near you.", earth: "Your ship can't come: on the Earth it stays at its space port.",
}[why] || (far > BESIDE[1] + 5 ? `There is no room for your ship here. It comes down ${farSaid(far)} from you.` : `Your ship is coming. It comes down ${farSaid(far)} from you.`));
const RIDES = { in: "Drive the rover", out: "Get out" };
/** What is said to him, and what E does now: { hint, does }; `sets`: V sets his rover down. */
export const saidDown = (told) => {
  if (told.mode === "foot" && told.finds?.offer) { const { can, does } = told.finds.offer; return { hint: can ? "" : does, does: can ? does : "", sets: Boolean(told.drop) }; }
  if (told.mode === "foot") return { hint: told.ride === "blocked" ? "No room to get out here" : "", does: RIDES[told.ride] || (told.near ? "Climb in" : ""), sets: Boolean(told.drop) }; if (told.mode !== "ship") return { hint: "", does: "" };
  if (told.lost) return { hint: "You lost your ship", does: "" }; if (told.stage === "landed") return { hint: "Hold W to lift off", does: told.leave ? "Get out" : "" }; if (told.waits) return { hint: "The ground is being made ready", does: "" }; if (told.stage !== "air") return { hint: "", does: "" };
  if (told.forced) return { hint: "Pull up", does: "" };
  if (told.land) return { hint: "", does: told.pad ? "Land on the pad" : "Land here" }; return { hint: told.low ? (told.water ? (told.lava ? "You can't land on lava" : "You can't land on water") : "No room to land here") : "", does: "" };
};
