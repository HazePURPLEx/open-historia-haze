/*! Open Historia — made worlds in the game: one crew for the ground and for what lies on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The workers that make the ground (open/crew.js) also say what lies in a square of it, or each of them would need the world's maps a second time. Both ask for what they want as if they had the crew to themselves. Pure.
const MARK = "things";
/** What a square is asked for by: the net it is of, the chart it lies in, which one it is and how wide. */
export const squareName = (...square) => [MARK, ...square].join("/");
export const isThings = (name) => name.startsWith(`${MARK}/`);
export const squareOf = (name) => name.split("/").slice(1).map((one, n) => (n ? Number(one) : one));
/** `crew`: createCrew's. Gives { ground, things }, each of which can be used as one. (Two pieces of the ground for every square, as long as both are wanted.) */
export const shared = (crew) => {
  const want = [[], []], got = [[], []], pull = () => { for (let one; (one = crew.take());) got[isThings(one.name) ? 1 : 0].push(one); };
  const ask = () => { const [a, b] = want, all = []; for (let n = 0, m = 0; n < a.length || m < b.length;) { all.push(...a.slice(n, n + 2)); n += 2; if (m < b.length) all.push(b[m]); m += 1; } crew.ask(all); };
  return ["ground", "things"].reduce((out, name, n) => ({ ...out, [name]: { ask(names) { want[n] = names; ask(); }, take() { if (!got[n].length) pull(); return got[n].shift(); }, get waiting() { return crew.waiting; }, dispose() { if (!n) crew.dispose(); } } }), {});
};
