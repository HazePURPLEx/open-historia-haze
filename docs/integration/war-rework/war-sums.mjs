// The sums under the plan for war (plan.md), small enough to check. Not game code: nothing in the game reads it.
// A war is worked out a day at a time from what is saved of it, with no chance in it and nothing worked out "at the start
// of a skip", so a war cut into any skips comes out the same. `node docs/integration/war-rework/try-wars.mjs` runs it on
// the game's own map. EVERY NUMBER HERE IS A FIRST GUESS.
export const EFFORT = { small: 0.1, medium: 0.25, large: 0.5, huge: 0.9 }; // the share of its forces a country sends
export const HOME = 1.5;         // defending your own ground
export const PACE_KM = 4;        // a day, for each 1 the attacker is ahead by, up to 3
export const THRUSTS = 3;        // places attacked at once
export const LOSS = 0.35;        // condition a day in a hard, even fight
export const MEND = 0.15;        // condition a day got back
export const CALL_UP = 0.00004;  // of its people a day, once its own land is being taken, up to one in a hundred
export const CALL_UP_MOST = 0.01;
export const RAW = 0.25;         // what somebody just called up counts for, beside an ordinary soldier's 1
export const LATELY = 60;        // ground taken in this many days says who is winning
export const TIRES = { winning: 0, even: 0.5, losing: 3 }; // Support lost a month; and 20 times the share of its own land that is held
// What one of its soldiers counts for: 50 is an ordinary army.
export const worth = (quality) => (quality / 50) ** 2;
export const weight = (force, share, away) => force.size * worth(force.quality) * (force.condition / 100) * share * (away ? force.reach / 100 : 1);

// A side: { who, aim: "attack" | "hold", effort, target, allies: [{ who, from: day, effort, near }], nuclear }
// forces: { "<country>": { size, quality, reach, condition, people } }. map: { of(id): { km, near, coast }, home: [Set, Set], capital: [id, id], far(a, b) }
export const openWar = (a, b, more = {}) => ({ sides: [a, b], day: 0, going: {}, taken: {}, support: [50, 50], called: [0, 0], gained: [0, 0], help: [], log: [], over: "", ...more });
const holder = (war, map, id) => war.taken[id] ?? (map.home[0].has(id) ? 0 : map.home[1].has(id) ? 1 : -1);
// How it stands for a side: who took ground last, and lately.
export const standing = (war, side) => {
  const mine = war.gained[side], theirs = war.gained[1 - side];
  if (Math.max(mine, theirs) === 0 || war.day - Math.max(mine, theirs) > LATELY) return "even";
  return mine > theirs ? "winning" : theirs > mine ? "losing" : "even";
};

export const oneDay = (war, forces, map) => {
  if (war.over) return;
  war.day += 1;
  const lead = [0, 1].map((side) => forces[war.sides[side].who]);
  const lost = [0, 1].map((side) => [...map.home[side]].filter((id) => holder(war, map, id) !== side).length / map.home[side].size);
  const next = [0, 1].map((side) => [...map.home[1 - side], ...map.home[side]].filter((id) => holder(war, map, id) === 1 - side && map.of(id).near.some((other) => holder(war, map, other) === side)));
  const touches = next[0].length > 0 || next[1].length > 0;
  // A country attacked at home sends half of what it has at least, and everything once a tenth of its land is gone.
  const share = [0, 1].map((side) => Math.max(EFFORT[war.sides[side].effort] ?? 0.25, lost[side] > 0.1 ? 0.9 : war.sides[1 - side].aim === "attack" ? 0.5 : 0));
  for (const side of [0, 1]) if (lost[side] > 0 && war.called[side] < lead[side].people * CALL_UP_MOST) {
    const come = lead[side].people * CALL_UP; const f = lead[side];
    f.quality = 50 * Math.sqrt((worth(f.quality) * f.size + RAW * come) / (f.size + come)); f.size += come; war.called[side] += come;
  }
  // Allies fight from the day they come in, each with what it sends; one that is no neighbour only with what its reach allows.
  const come = [0, 1].map((side) => (war.sides[side].allies || []).filter((ally) => war.day >= ally.from));
  // Help from outside, his own people among it: { from: day, side, thousands (as ordinary soldiers) }.
  const help = [0, 1].map((side) => war.help.filter((one) => one.side === side && war.day >= one.from).reduce((sum, one) => sum + one.thousands, 0));
  const w = [0, 1].map((side) => weight(lead[side], share[side], !touches && war.sides[side].aim === "attack")
    + come[side].reduce((sum, ally) => sum + weight(forces[ally.who], EFFORT[ally.effort] ?? 0.1, !ally.near), 0) + help[side]);
  const fight = [0, 0];
  for (const side of [0, 1]) {
    if (war.sides[side].aim !== "attack" && !(lost[side] > 0 && w[side] > w[1 - side] * HOME)) continue;
    if (lead[side].condition < 30) continue; // worn out: it stops attacking till it has mended
    const ahead = w[side] / Math.max(0.001, w[1 - side] * HOME) - 1;
    let places = next[side];
    // With no ground beside the enemy: a landing on a coast, or over the border of a neighbour that has come in.
    if (!touches) places = [...map.home[0], ...map.home[1]].filter((id) => holder(war, map, id) === 1 - side && (map.of(id).coast || (map.home[side].has(id) && come[side].some((ally) => ally.near))));
    if (war.sides[side].aim !== "attack") places = places.filter((id) => map.home[side].has(id)); // one that only defends takes back its own
    if (war.sides[1 - side].nuclear) places = places.filter((id) => map.home[side].has(id)); // nobody goes into a nuclear country unless he writes it
    if (!places.length || (!touches && ahead <= 0)) continue; // no landing against odds like that: nothing happens
    fight[side] = 1;
    if (ahead <= 0) continue;
    const goal = war.sides[side].target || map.capital[1 - side];
    const rank = (id) => [id === goal ? 0 : 1, war.going[id]?.by === side ? 0 : 1, map.far(id, goal), id];
    const by = (x, y) => { const a = rank(x), b = rank(y); for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; };
    for (const id of places.sort(by).slice(0, touches ? THRUSTS : 1)) {
      const at = war.going[id]?.by === side ? war.going[id].km : 0;
      const km = at + PACE_KM * Math.min(3, ahead);
      if (km < map.of(id).km) { war.going[id] = { by: side, km }; continue; }
      delete war.going[id];
      if (map.home[side].has(id)) delete war.taken[id]; else war.taken[id] = side;
      war.gained[side] = war.day; war.log.push([war.day, side, id]);
    }
  }
  if (fight[0] || fight[1]) for (const side of [0, 1]) {
    const hurt = LOSS * Math.min(3, Math.sqrt(w[1 - side] / Math.max(0.001, w[side] * (war.sides[1 - side].aim === "attack" ? HOME : 1))));
    for (const force of [lead[side], ...come[side].map((ally) => forces[ally.who])]) force.condition = Math.max(0, force.condition - hurt);
  }
  for (const side of [0, 1]) {
    for (const force of [lead[side], ...come[side].map((ally) => forces[ally.who])]) force.condition = Math.min(100, force.condition + MEND);
    const how = standing(war, side);
    if (fight[0] || fight[1]) war.support[side] -= (TIRES[how] + (how === "winning" ? 0 : 20 * lost[side])) / 30;
    const capital = holder(war, map, map.capital[side]) !== side;
    if (lost[side] === 1 && !come[side].length) war.over = `${war.sides[side].who} has no land left`;
    else if (capital && lead[side].condition < 40 && !come[side].length) war.over = `${war.sides[side].who} beaten: its capital is gone and its army is broken`;
    else if (war.support[side] < 25) war.over = `${war.sides[side].who} has had enough and asks for peace`;
    else if (side === 1 && war.sides[0].aim === "attack" && come[1].length && lost[1] === 0 && war.gained[1] > 0) war.over = `${war.sides[0].who} is thrown out, and it stops at the border`;
  }
};
export const run = (war, forces, map, days) => { for (let day = 0; day < days && !war.over; day += 1) oneDay(war, forces, map); return war; };

// Who is winning and why, in words: what tips it most, first.
export const reasons = (war, forces) => {
  const [a, b] = war.sides.map((side) => forces[side.who]); const say = [];
  const add = (size, side, text) => say.push([Math.abs(Math.log(Math.max(0.01, size))), side, text]);
  add(a.size / b.size, a.size > b.size ? 0 : 1, "more troops"); add(worth(a.quality) / worth(b.quality), a.quality > b.quality ? 0 : 1, "better trained and armed");
  add(Math.max(1, a.condition) / Math.max(1, b.condition), a.condition > b.condition ? 0 : 1, "fresher troops");
  const effort = [0, 1].map((s) => EFFORT[war.sides[s].effort]); add(effort[0] / effort[1], effort[0] > effort[1] ? 0 : 1, "putting more into it");
  return say.sort((x, y) => y[0] - x[0]).slice(0, 3).map(([, side, text]) => `${war.sides[side].who}: ${text}`);
};
