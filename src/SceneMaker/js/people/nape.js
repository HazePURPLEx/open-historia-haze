// From the neck to the shoulder there is a slope: the muscle that comes down from the back of the neck. The bodies were made without it, the neck standing on the shoulders
// like a post on a shelf. Here it is laid under the skin, once for each body, and goes with every slider as the rest does (figure.js).
// `line`: where it runs, from the neck outwards, seen from the lowest bone of the neck (metres: out, up, forward, how thick); `soft`: how wide it runs out into what is round it; `round`: how much rounder the neck itself is made.
const RUN = {
  her: { round: .0068, soft: .040, line: [[.022, .062, -.006, .008], [.033, .038, -.004, .012], [.055, .018, .001, .017], [.095, -.009, .007, .017], [.150, -.036, .012, .012]] },
  him: { round: 0, apple: .0042, soft: .046, line: [[.030, .092, -.016, .016], [.038, .050, -.014, .020], [.072, .008, -.008, .022], [.120, -.020, -.004, .021], [.185, -.046, -.002, .018]] },
};
/** How far each point goes: { ids, go (x, y, z each, metres) }. `pos` and `nor`: the skin and how it faces; `root`: where the neck's lowest bone begins. */
export const nape = (who, pos, nor, root) => {
  const { round, apple, soft, line } = RUN[who], ids = [], go = [], ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const from = (x, y, z) => { let best = 9; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.min(1, Math.max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); best = Math.min(best, Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - a[3] - (b[3] - a[3]) * t); } return best; };
  for (let i = 0; i < pos.length / 3; i++) {
    const o = i * 3, side = pos[o] < 0 ? -1 : 1, x = Math.abs(pos[o] - root[0]), y = pos[o + 1] - root[1], z = pos[o + 2] - root[2]; if (x > .24 || y > .15 || y < -.12 || z < -.09 || z > .10) continue;
    const more = round ? round * (1 - ease(.053, .060, Math.hypot(x, z - .014) * (y > .012 ? 1 : 0))) * ease(-.012, .012, y) * (1 - ease(.050, .080, y + .6 * Math.max(0, z))) * ease(.012, .034, x) * (1 - nor[o + 1] ** 2) : 0;   // (her neck itself was thinner than anybody's)
    let out = more; for (let n = 0; n < 4; n++) { const d = from(x + nor[o] * side * out, y + nor[o + 1] * out, z + nor[o + 2] * out) + out; if (d >= soft) break; const k = 1 - Math.abs(Math.min(soft, Math.max(-soft, d))) / soft, want = Math.max(more, d <= -soft ? -d : Math.max(0, -d) + soft * .25 * k * k); out += (want - out) * .7; }   // (two rounds run into each other softly: the skin goes out to where both together would have it)
    if (apple && z > .03) { const d = (x / .012) ** 2 + ((y - .030) / (y > .030 ? .010 : .017)) ** 2; out += apple * Math.exp(-d); }   // (what stands out in the middle of a man's throat)
    if (out > 2e-4) { ids.push(i); go.push(nor[o] * out, nor[o + 1] * out, nor[o + 2] * out); }
  }
  return { ids, go };
};
