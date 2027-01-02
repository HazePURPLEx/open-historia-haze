/*! Open Historia — the Kessari, who lend to everybody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From the day he has met them (age/comes.js) the Kessari lend to him, and to every other owner too: they never take a side. A loan is paid back in one sum, with a part of it on top.
// He can pay at any time. Six months before collectors are there, and never before the day it was due, Ruzhan says that he comes, with how many ships:
//
//   pay        it is over, as on any other day
//   more time  once for each loan: a year more, and the same part on top again
//   fight      his warships where Ruzhan comes meet his: beaten, there is no debt any more, and they think the worse of him and lend him nothing for years. If the player loses, Ruzhan takes what is owed
//              out of his money, and what isn't there stays owed for another year (no answer by then is this one)
//
// While Ruzhan is on the way everybody has heard that he can't pay, so nobody believes a bluff of his (quarrels.js). No land is taken, and nobody is harmed.
//
//   world.spaceShared.loans   [{ id, of: "you" | <owner>, sum, back, since, due, comes, place, ships, more, over, end, lost }]
//       back     what is owed now          due    the day it is to be paid by          comes, place, ships   when Ruzhan is there, where, and with what ("" until he has said so)
//       more     the day more time was asked for          over, end    when and how it ended: "paid" | "beaten"
//
// The other owners borrow when they have less than a base costs, pay when it is due, and owe more a year later if they can't. Only in a game begun with rivals, like the rest of quarrels.js, and waiting for
// the same yes of the owner of the game. Nothing here is told to the AI. Pure.
import { changesOf } from "../../rules/builtIn.js";
import { withThe } from "../../withThe.js";
import { wholeSaid } from "../coins.js";
import { pay, priceOf } from "../program.js";
import { fortuneOf, withMoneyIn } from "../purse.js";
import { bySum, forceSaid, starAt, warshipsIn, withDropped, worthOf } from "../age/battles.js";
import { colonyOn } from "../age/colony.js";
import { hasMet, monthsOn, withMark } from "../age/others.js";
import { partShips, withPartShips } from "../age/powers.js";
import { YOU } from "../age/parties.js";
import { told, withAge, withAgeOn } from "../age/record.js";
import { coloniesOf } from "../age/standing.js";
import { closeBook, openBook, ownersOf } from "./books.js";
import { dayIn, loansOf, sideAt } from "./quarrels.js";
import { ownerRow } from "./rows.js";

/** What the Rules & AI page would say, and what each is worth there. */
export const LOAN_NUMBERS = Object.freeze([
  { id: "k-lends", usual: 5, text: "Once you have met the Kessari they lend you as much as your colonies bring in {n} years, and always up to £100,000,000. One loan at a time. They lend to your rivals as well." },
  { id: "k-top", usual: 20, text: "They want {n} of every 100 on top." },
  { id: "k-years", usual: 5, text: "You have {n} years to pay it back. You can pay sooner. Nothing is taken by itself." },
  { id: "k-warns", usual: 6, text: "If you haven't paid by then, Ruzhan says so and comes for it {n} months later. Until that is settled nobody believes a bluff of yours." },
  { id: "k-more", usual: 12, text: "Once for each loan you can ask for {n} months more, for the same part on top again." },
  { id: "k-part", usual: 5, text: "Ruzhan brings {n} of every 100 of their warships. Lose, and he takes what you owe out of your money. What isn't there stays owed for another year. He never takes land or harms anybody." },
  { id: "k-grudge", usual: 20, text: "Beat him, and you owe nothing. The Kessari think {n} points of 100 worse of you for ten years, and lend you nothing in that time." },
]);
const n = (world, id) => { const set = changesOf(world)[id], { usual } = LOAN_NUMBERS.find((one) => one.id === id); return Number.isFinite(Number(set)) && set !== undefined && set !== "" ? Number(set) : usual; };
const LEAST = 1e8, KESSARI = "kessari";

const shared = (world, loans) => ({ ...world, spaceShared: { ...world.spaceShared, loans } }), put = (world, id, change) => shared(world, loansOf(world).map((one) => (one.id === id ? { ...one, ...change } : one)));
const say = (world, date, id, says) => { const row = { on: date, what: "owner", id, says }; return { world: withAge(world, (age) => told(age, row)), row }; };
const roundly = (sum) => Number(sum.toPrecision(3)), withTop = (world, sum) => roundly(sum * (1 + n(world, "k-top") / 100)), whom = ({ of }) => withThe(ownerRow(of).name).replace(/^the /, "The ");
/** What he owes them: the loan that is open, or null. */
export const loanOpen = (world, of = YOU) => loansOf(world).find((one) => one.of === of && !one.over) || null;
// What somebody's places up there bring in so many years, and never less than the least they lend.
const lendsTo = (world, date) => Math.max(LEAST, roundly(coloniesOf(world, date).reduce((sum, one) => { const now = colonyOn(world, one, date); return sum + now.made - now.costs; }, 0) * 12 * n(world, "k-lends")));
/** How much they would lend him on a day, 0 for nothing. */
export const canBorrow = (world, date) => {
  if (!world?.spaceShared?.rivals || !hasMet(world, KESSARI, date) || loanOpen(world) || loansOf(world).some(({ of, end, over }) => of === YOU && end === "beaten" && over > monthsOn(date, -120))) return 0;
  return lendsTo(world, date);
};
const lent = (world, of, sum, date) => { const all = loansOf(world); return shared(world, [...all, { id: `loan-${all.length + 1}`, of, sum, back: withTop(world, sum), since: date, due: monthsOn(date, 12 * n(world, "k-years")) }]); };
/** He borrows: { world, says } or { world, problem }. */
export const withLoan = (world, player, sum, { date }) => {
  const most = canBorrow(world, date), amount = Math.round(Number(sum)); if (!most) return { world, problem: loanOpen(world) ? "You owe them already." : "They won't lend you anything now." };
  if (!(amount > 0) || amount > most) return { world, problem: `They lend you up to ${wholeSaid(most)}.` };
  const next = lent(withMoneyIn(world, player, { amount, text: "Lent by the Kessari", date }).world, YOU, amount, date), one = loanOpen(next), says = `The Kessari lent you ${wholeSaid(amount)}. They want ${wholeSaid(one.back)} back by ${dayIn(one.due)}`;
  return { world: withAgeOn(next, date, () => ({})), says };
};
/** What he can do about it on a day. */
export const loanAnswers = (one) => ["pay", ...(one.more ? [] : ["more"]), ...(one.comes ? ["fight"] : [])];
/** { world, says } or { world, problem }. */
export const withLoanAnswer = (world, player, answer, { date }) => {
  const one = loanOpen(world); if (!one) return { world, problem: "You owe them nothing." }; if (!loanAnswers(one).includes(answer)) return { world, problem: "You can't do that now." };
  const done = (next, says) => ({ world: withAgeOn(next, date, () => ({})), says });
  if (answer === "pay") { const paid = pay(world, player, one.back, "The Kessari, paid back", date); return paid.problem ? { world, problem: paid.problem } : done(say(put(paid.world, one.id, { over: date, end: "paid" }), date, one.id, `You paid the Kessari ${wholeSaid(one.back)}, and owe them nothing`).world, `You paid ${wholeSaid(one.back)}, and owe them nothing`); }
  if (answer === "more") { const from = one.due > date ? one.due : date; return done(put(world, one.id, { more: date, back: withTop(world, one.back), due: monthsOn(from, n(world, "k-more")), comes: "", place: "", ships: {}, answer: "" }), "They gave you more time, for more money"); }
  return done(put(world, one.id, { answer: "fight" }), "You meet him when he comes");
};
// --- On the first of a month ---------------------------------------------------------------------------------------------------------------------------------------------------
/** The two sides as they stand on a day, his first. */
export const collectorSides = (world, one, date) => { const force = { ships: one.ships, guns: 1, shield: 1 }; return { yours: sideAt(world, YOU, "You", date, starAt(one.place)), theirs: { party: `other:${KESSARI}`, name: "Ruzhan", ids: [], mends: false, lead: "cruiser", ...force, worth: worthOf(force) } }; };
const withHis = (start, date, player) => {
  const one = loanOpen(start); if (!one || one.due > date) return { world: start, happened: [] };
  if (!one.comes) {
    const best = [...coloniesOf(start, date)].sort((a, b) => b.people - a.people || (a.id < b.id ? -1 : 1))[0], many = Math.max(1, Math.floor((partShips(start, KESSARI, KESSARI, date) * n(start, "k-part")) / 100)), ships = { cruiser: many }, comes = monthsOn(date, Math.max(1, n(start, "k-warns")));
    const { world, row } = say(put(start, one.id, { comes, place: best?.place || "earth", ships }), date, one.id, `You owe the Kessari ${wholeSaid(one.back)}, and are late. Ruzhan comes for it${best ? ` to ${best.name}` : ""} with ${forceSaid(ships)}, and is there on ${dayIn(comes)}`); return { world, happened: [row] };
  }
  if (one.comes > date) return { world: start, happened: [] };
  const { yours, theirs } = collectorSides(start, one, date), result = bySum(start, [yours, theirs], `${start.spaceShared.seed} ${one.id} ${date}`); return withCollected(start, player, one, { yours }, result, date);
};
/** Ruzhan's ships and the player's met: what came of it. `result` as battles.js bySum gives it, his side first. */
export const withCollected = (start, player, one, { yours }, result, date) => {
  const lost = { you: warshipsIn(result.sides[0].downed), they: warshipsIn(result.sides[1].downed) }, cost = (ships) => (Object.keys(ships).length ? forceSaid(ships) : "nothing"), both = `You lost ${cost(lost.you)}, he lost ${cost(lost.they)}`;
  let world = withDropped(start, yours.ids, result.sides[0].downed, date); if (lost.they.cruiser) world = withPartShips(world, KESSARI, KESSARI, -lost.they.cruiser, date);
  if (result.won === YOU) { world = withMark(put(world, one.id, { over: date, end: "beaten", lost }), KESSARI, "beat", -n(world, "k-grudge"), date, 120); const done = say(world, date, one.id, `You beat Ruzhan, and owe the Kessari nothing. ${both}`); return { world: done.world, happened: [done.row] }; }
  const takes = Math.min(one.back, Math.max(0, Math.floor(fortuneOf(world, player) ?? one.back))), left = one.back - takes; if (takes) world = pay(world, player, takes, "The Kessari, collected", date).world;
  world = put(world, one.id, left ? { back: left, due: monthsOn(date, 12), comes: "", place: "", ships: {}, answer: "", lost } : { back: 0, over: date, end: "paid", lost });
  const done = say(world, date, one.id, `Ruzhan took ${wholeSaid(takes)} of yours${left ? `. You still owe the Kessari ${wholeSaid(left)}` : ", and you owe the Kessari nothing"}. ${both}`); return { world: done.world, happened: [done.row] };
};
// The others: who has less than a base costs borrows, and pays when it is due.
const withTheirs = (start, date) => {
  let world = start; const happened = [];
  for (const { ref } of ownersOf(start)) {
    const row = ownerRow(ref), one = loanOpen(world, ref), open = openBook(world, ref), holds = fortuneOf(open, row.name) || 0;
    if (one) {
      if (one.due > date) continue;
      if (holds < one.back) { world = put(world, one.id, { back: withTop(world, one.back), due: monthsOn(date, 12) }); continue; }
      world = put(closeBook(world, ref, pay(open, row.name, one.back, "The Kessari, paid back", date).world), one.id, { over: date, end: "paid" }); continue;
    }
    if (date < row.ready || holds >= priceOf.base(open, row.goes[0], 6, date) || loansOf(world).some(({ of, over }) => of === ref && over > monthsOn(date, -120))) continue;
    const sum = lendsTo(open, date), done = say(lent(closeBook(world, ref, withMoneyIn(open, row.name, { amount: sum, text: "Lent by the Kessari", date }).world), ref, sum, date), date, `loan:${ref}`, `${whom({ of: ref })} borrowed ${wholeSaid(sum)} from the Kessari`); world = done.world; happened.push(done.row);
  }
  return { world, happened };
};
/** What falls due on a first of the month, and who borrows: { world, happened }. */
export const withLoanDay = (world, date, player) => {
  if (!hasMet(world, KESSARI, date)) return { world, happened: [] };
  const his = withHis(world, date, player), theirs = withTheirs(his.world, date); return { world: theirs.world, happened: [...his.happened, ...theirs.happened] };
};
