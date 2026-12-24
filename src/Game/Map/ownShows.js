/*! Open Historia — what his own records set flying over the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we have animations that dont get used" (HazePURPLEx, 2026-12-24). Fireworks and paratroopers were drawn, and only ever by a line the story might write, which
// it hardly did. They belong to things the game itself keeps, and are played for them, once, as he comes to the end of the skip that brought them:
//
//   fireworks      a vote he took a side in, or stood in, won by that side (votes.js); a war his own people fought in, won (wars.js)
//   paratroopers   his own soldiers and robots set down in the country they were sent to, the day they are there (wars.js `help`)
//
// Read by comparing the world as it was with the world as it is, by ids and dates, never from a word of a story. Never kept, and never told to the AI: they
// are strikes for the map alone (runtime/strikes.js), over nothing and doing nothing. Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const MOST = 3;

const hisSide = (vote) => { if (vote?.race && !vote.race.later) return [vote.race.who, vote.race.party].filter(Boolean); const gained = {}; for (const push of list(vote?.pushes)) gained[push.side] = (gained[push.side] || 0) + (Number(push.points) || (push.size === "wins" ? 100 : 0)); const best = Object.entries(gained).sort((a, b) => b[1] - a[1])[0]; return best && best[1] > 0 ? [best[0]] : []; };
const row = (id, weapon, more) => ({ id: `own-show:${id}`, eventId: "", date: "", round: 0, down: 0, weapon, ...more });

// [strike, …] for what `after` has that `before` had not. `home`: { name, lng, lat } where he is; `player`: his name; `eventId`: the skip's last event, which they wait for.
export const showsBetween = (before, after, { player = "", home = null, eventId = "" } = {}) => {
  if (!before || !after || before === after) return [];
  const shows = [], over = (country) => (home && fold(country) === fold(after.person?.home) ? home : { name: `country: ${country}`, lng: null, lat: null });
  if (before.votes !== after.votes) {
    const had = new Map(list(before.votes).map((vote) => [vote.id, vote]));
    for (const vote of list(after.votes)) if (vote?.result?.side && !had.get(vote.id)?.result && hisSide(vote).some((side) => fold(side) === fold(vote.result.side))) { const at = over(vote.race?.country || vote.country || after.person?.home); shows.push(row(`vote:${vote.id}:${vote.result.date}`, "firework display", { owner: player || "You", count: 7, from: at, to: at })); }
  }
  if (before.wars !== after.wars) {
    const had = new Map(list(before.wars).map((war) => [war.id, war]));
    for (const war of list(after.wars)) {
      const old = had.get(war.id), mine = list(war?.fight?.help).filter((one) => one?.his === true && one.force), sides = [list(war?.sideA), list(war?.sideB)];
      if (old && old.status !== "ended" && war.status === "ended" && mine.length && list(war.outcome?.lost).length) { const side = mine[0].side || 0; if (!sides[side].some((name) => list(war.outcome.lost).some((lost) => fold(lost) === fold(name)))) { const at = over(after.person?.home); shows.push(row(`war:${war.id}`, "firework display", { owner: player || "You", count: 7, from: at, to: at })); } }
      // (Those who went before the game was opened, or are only standing there still, are not on their way.)
      const was = new Set(list(old?.fight?.help).filter((one) => one?.his === true).map((one) => `${one.what}:${one.from}`)), new_ = war.status === "ended" ? [] : mine.filter((one) => !was.has(`${one.what}:${one.from}`)), into = sides[1 - (mine[0]?.side || 0)][0];
      if (new_.length && into && home) shows.push(row(`sent:${war.id}:${new_.map((one) => one.from).sort().at(-1)}`, "paratroopers", { owner: player || "You", count: Math.max(1, Math.min(4, new_.length + 1)), from: home, to: { name: `country: ${into}`, lng: null, lat: null } }));
    }
  }
  return shows.slice(0, MOST).map((one) => ({ ...one, eventId, his: true }));
};
