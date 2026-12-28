/*! Open Historia — the names of the worlds over the picture round his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside each world he can see stands what it is called and how far it is; beside the one he points at, in gold, how long he would be on the way too. Where two would lie over each other the nearer one's is
// written, a planet's before a moon's. The far moons only count once he is near their planet. Under it, in gold, his fleets that are there.
const GOLD = "#dba94c", INK = "#f4f1ea", SOFT = "#b4bec8", MOONS = 3e7, FLEETS = 3, number = new Intl.NumberFormat("en-GB"), big = (name) => name[0].toUpperCase() + name.slice(1);
export const farSaid = (km) => (km >= 1e9 ? `${(km / 1e9).toFixed(2)} billion km` : km >= 1e7 ? `${Math.round(km / 1e6)} million km` : km >= 1e6 ? `${(km / 1e6).toFixed(1)} million km` : `${number.format(km >= 1e4 ? Math.round(km / 1e3) * 1e3 : Math.round(km / 10) * 10)} km`);
export const longSaid = (days) => { const hours = Math.round(days * 24); return days >= 700 ? `${Math.round(days / 365.25)} years` : days >= 1.5 ? `${Math.round(days)} days` : hours > 1 ? `${hours} hours` : hours === 1 ? "an hour" : "minutes"; };
/** `worlds`: as scene.js tells them (`system.worlds`); `pointer`: -1 to 1 from the middle, y up; `foot`: how much of the picture's lower edge is taken; `fleets`: the names of his fleets, by place. */
export const drawWorlds = (pen, worlds, pointer, { w, h, large = 16, foot = 70, fleets = {} }) => {
  const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, line = Math.round(large * 1.06), off = (one) => Math.max(0, Math.hypot(one.x - x, one.y - y) - one.wide), taken = []; pen.save(); pen.font = `600 ${Math.round(large * 0.88)}px Figtree, system-ui, sans-serif`;
  const seen = worlds.filter((one) => !(one.moon && one.high > MOONS) && one.front && !one.hidden && one.wide < h * 0.45 && one.x > -one.wide && one.x < w + one.wide && one.y > -one.wide && one.y < h + one.wide), on = seen.filter((one) => off(one) < 26).sort((a, b) => off(a) - off(b) || a.high - b.high)[0];
  for (const one of [...seen].sort((a, b) => (b === on) - (a === on) || a.moon - b.moon || a.high - b.high)) {
    const his = (one.place && !(one.moon && one.key !== "moon") && fleets[one.place]) || [], lines = [big(one.name), farSaid(one.high), ...(one === on ? [`${longSaid(one.days)} from here`] : []), ...his.slice(0, FLEETS), ...(his.length > FLEETS ? [`${his.length - FLEETS} more fleets`] : [])], known = lines.length - Math.min(his.length, FLEETS + 1), side = one === on && one.wide < h * 0.3, r = Math.max(7, one.wide), wide = large * 3.9, top = side ? one.y - line * 2 : one.y + r + 6, mid = side ? one.x + Math.max(24, r + 10) : one.x, box = [side ? mid : mid - wide, top, side ? mid + 2 * wide : mid + wide, top + lines.length * line];
    if (box[3] > h - foot || taken.some(([a, b, c, d]) => box[0] < c && box[2] > a && box[1] < d && box[3] > b)) continue; taken.push(box);
    if (one.wide < 7) { pen.strokeStyle = one === on ? GOLD : "rgb(180 190 200 / 55%)"; pen.lineWidth = 1.25; pen.beginPath(); pen.arc(one.x, one.y, one === on ? 12 : 9, 0, Math.PI * 2); pen.stroke(); }
    pen.textAlign = side ? "left" : "center"; for (const [n, said] of lines.entries()) { const down = top + line * (n + 1); pen.strokeStyle = "rgb(0 0 0 / 70%)"; pen.lineWidth = 3; pen.strokeText(said, mid, down); pen.fillStyle = one === on || n >= known ? GOLD : n ? SOFT : INK; pen.fillText(said, mid, down); }
  }
  pen.restore(); return on || null;
};
export const wayWords = ({ quick, high, over }) => `Hyperdrive · ${farSaid(quick)} a second · ${farSaid(high)} from ${over}`;
