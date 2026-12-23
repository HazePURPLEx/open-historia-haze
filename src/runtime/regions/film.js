/*! Open Historia — a war to watch © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How do we implent the warfronts system wehre we can see actual armies soldiers actually taking over the map" (HazePURPLEx,
// 2026-12-23; docs/integration/regions/plan.md, "Watching a war"). A war is worked out by wars.js, day by day, and its record says on
// which day each place fell. This lays those days out one after another, a frame a day, for the map to play. It starts nothing and
// changes nothing, and it asks nobody anything: made from the save as it is, it ends exactly where the save is.
//
//   warFilm(world, warId, { from, to })   [{ date, day, holders, going, armies, strikes, said }]
//
//     holders   { "<area id>": who }: the areas that change hands that day. Before the first frame each is as worldOn has it (days.js)
//     going     [{ area, province, side, who, share }]: the ground being fought over, `share` how far across it whoever attacks is, 0 to 1
//     armies    [{ who, side, lead, thousands, quality, condition, own, units }]: who is in it that day, and how many each has sent. `own`:
//               an army of his own
//       units   [{ id, name, badge, count, condition, does, his, back?, spot?, formation? }], on the row of an army of his own, and on a row of his name beside a country
//               he helps: his robots, his guards and the units he designed (runtime/units.js), as many as they are and not what they are
//               worth. does: attacking | holding | coming ashore | in reserve | worn. Of a formation of his (runtime/formations.js), `formation`
//               is { id, name, shape }, `spot` where one stands in it (front, side, back, reserve), and `back` those behind the front
//     strikes   [{ weapon, count, down, owner, from, to, drawn }]: provinces. `drawn`: the fighting as it is drawn, no strike of the
//               record's; the damage of a war is counted by its days
//     said      what happened, in a line; "" for a day with nothing to tell
//
// Between two places taken, how far an army has come is laid evenly over the days it took. Pure.
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "../gameDates.js";
import { EFFORT, normalizeFight } from "../warFight.js";
import { armyOf } from "../warForces.js";
import { waits } from "../formations.js";
import { badgeOf } from "../hisPart.js";
import { isOwn, isThere, leadsOf, ownArmy } from "../wars.js";
import { regionsOf } from "./kept.js";
import { provinceAt, tableProvince, widthAt } from "./provinces.js";
import { clean, list } from "./words.js";

const WORN = 55;           // (warForces.js conditionWord)
const PACE = 4;            // km a day an army crosses ground at the slowest (wars.js)
export const FILM_MOST = 1100;    // days
const EVERY = 7, ARMED = 42; // the drawn fighting: how often, and how good an army is to have the weapons
const SHOWS = [["missile strike", 4, 1], ["bombing run", 3, 0], ["drone strike", 4, 1], ["missile strike", 4, 0], ["drone swarm", 24, 6]];
const last = (dates) => dates.filter(isGameDate).sort(compareGameDates).at(-1) || "";

// Every place taken or taken back in it, with the days it was being crossed: [{ date, begun, area, side, who, place, capital }].
const takings = (fight, start) => {
  const rows = list(fight.news).filter((one) => ["took", "freed"].includes(one.did) && one.id), done = [];
  for (const row of rows) {
    const days = Math.max(1, Math.ceil(widthAt(row.id) / PACE)), again = last(done.filter((one) => one.area === row.id).map((one) => one.date)), first = addGameDays(row.date, -days);
    const begun = [first, start, again].filter(isGameDate).sort(compareGameDates).at(-1);
    done.push({ date: row.date, begun, area: row.id, side: row.side, who: row.who, place: row.place, capital: row.capital === true });
  }
  return done;
};
const lines = (war, fight, takes, date, leads) => {
  const at = list(fight.news).filter((one) => one.date === date), came = at.filter((one) => one.did === "joined").map((one) => one.who), says = [];
  if (at.some((one) => one.did === "began")) says.push(`${leads[0]} goes into ${leads[1]}`);
  for (const take of takes.filter((one) => one.date === date)) says.push(`${take.who} ${at.some((one) => one.id === take.area && one.did === "freed") ? "takes back" : "takes"} ${take.place}${take.capital ? ", the capital" : ""}`);
  if (came.length) says.push(`${came.slice(0, 3).join(", ")}${came.length > 3 ? ` and ${came.length - 3} more` : ""} ${came.length > 1 ? "come" : "comes"} in on ${leads[at.find((one) => one.did === "joined").side]}'s side`);
  for (const one of at) if (one.did === "asked") says.push(`${one.who} asks for peace`); else if (one.did === "left") says.push(`${one.who} goes home`);
  if (war.status === "ended" && war.endedDate === date) says.push(clean(war.note) || "The war is over");
  return says.join(". ");
};
// Those of one name sent on different days, as one: how many there are in all, and how worn, by how many of each.
const sameOnes = (units) => units.reduce((all, one) => {
  const had = all.find((other) => other.id === one.id);
  return had ? all.map((other) => (other === had ? { ...had, count: had.count + one.count, condition: Math.round((had.condition * had.count + one.condition * one.count) / Math.max(1, had.count + one.count)) } : other)) : [...all, one];
}, []);
const helpedBy = (fight, side, date) => Math.round(fight.help.filter((one) => one.force && one.side === side && isThere(one, date)).reduce((sum, one) => sum + one.thousands, 0) * 10) / 10;
export const warFilm = (world, warId, { from = "", to = "" } = {}) => {
  const war = list(world?.wars).find((one) => one?.id === warId), fight = normalizeFight(war?.fight), start = isGameDate(war?.startedDate) ? war.startedDate : "";
  if (!fight || !start) return [];
  const end = war.status === "ended" && isGameDate(war.endedDate) ? war.endedDate : fight.on, until = isGameDate(to) && compareGameDates(to, end) < 0 ? to : end, first = isGameDate(from) && compareGameDates(from, start) > 0 ? from : start;
  const days = diffGameDays(first, until);
  if (days === null || days < 0) return [];
  const leads = leadsOf(war), begins = days > FILM_MOST ? addGameDays(until, -FILM_MOST) : first, takes = takings(fight, start);
  // Ground being crossed as the record stands, since that side last took a place.
  const open = Object.entries(fight.going).map(([area, { by, km }]) => ({ area, side: by, who: leads[by], km, begun: last([start, ...takes.filter((take) => take.side === by).map((take) => take.date)]) }));
  const changed = regionsOf(world).held.filter(([day, area]) => compareGameDates(day, begins) >= 0 && takes.every((take) => take.area !== area || take.date !== day));
  const parties = new Set([...leads, ...fight.came.map((one) => one.who), ...list(war.sideA), ...list(war.sideB)]), now = leads.map((who) => armyOf(world, who).condition), all = Math.max(1, diffGameDays(start, fight.on) || 1);
  const frames = [];
  for (let n = 0; n <= Math.min(days, FILM_MOST); n += 1) {
    const date = addGameDays(begins, n), day = diffGameDays(start, date), before = (a) => compareGameDates(a, date) <= 0;
    const holders = Object.fromEntries(takes.filter((take) => take.date === date).map((take) => [take.area, take.who]));
    // (Taken by an Action of his or in the story, on a day of its own: by who has it next.)
    for (const [held, area] of changed) if (held === date && !holders[area]) holders[area] = heldNext(world, area, date);
    const going = [
      ...takes.filter((take) => before(take.begun) && compareGameDates(date, take.date) < 0).map((take) => ({ area: take.area, side: take.side, who: take.who, share: (diffGameDays(take.begun, date) + 1) / (diffGameDays(take.begun, take.date) + 1) })),
      ...open.filter((one) => before(one.begun)).map((one) => ({ area: one.area, side: one.side, who: one.who, share: Math.min(0.98, (one.km / widthAt(one.area)) * ((diffGameDays(one.begun, date) + 1) / (diffGameDays(one.begun, fight.on) + 1))) })),
    ].map((one) => ({ ...one, province: provinceAt(one.area), share: Math.round(one.share * 1000) / 1000 }));
    // Between one place and the next, or before the first: where they stand is where it goes on.
    const next = going.length ? null : takes.find((take) => compareGameDates(date, take.date) < 0);
    if (next) going.push({ area: next.area, side: next.side, who: next.who, province: provinceAt(next.area), share: 0 });
    // How each army stood: fresh when it began, and as it is now on its last day.
    const tired = (side) => Math.round(100 - (100 - now[side]) * Math.min(1, day / all));
    const landed = takes.some((take) => take.side === 0 && before(take.date)), crossed = new Set(going.map((one) => one.side));
    const his = (side) => sameOnes(fight.help.filter((one) => one.force && one.side === side && isThere(one, date)).map((one) => {
      // (Fresh when they came, or as they were, and as they are now on the last day.)
      const all = Math.max(1, diffGameDays(one.from, one.to || fight.on) || 1), condition = Math.round(100 - (100 - one.condition) * Math.min(1, (diffGameDays(one.from, date) || 0) / all));
      const { form } = one.force, waiting = waits({ ...one, called: one.called && compareGameDates(one.called, date) <= 0 });
      return { id: form ? `${one.force.id}@${form.id}` : one.force.id, name: one.force.name, badge: badgeOf(world, one.force), count: one.force.count, condition, does: waiting ? "in reserve" : condition < WORN ? "worn" : isOwn(war, side) && !landed ? "coming ashore" : fight.aims[side].do === "attack" || crossed.has(side) ? "attacking" : "holding", his: true, ...(form ? { spot: form.spot, formation: { id: form.id, name: form.name, shape: form.shape }, ...(waiting || form.spot === "back" ? { back: true } : {}) } : {}) };
    }));
    const armies = [...leads.map((who, side) => ({ who, side, lead: true, size: fight.aims[side].size })), ...fight.came.filter((one) => before(one.from) && !leads.includes(one.who)).map((one) => ({ who: one.who, side: one.side, lead: false, size: one.size }))]
      .map(({ who, side, lead, size }) => { if (lead && isOwn(war, side)) { const mine = ownArmy(fight, date); return { who, side, lead, own: true, thousands: Math.round(mine.size * 10) / 10, quality: mine.quality, condition: Math.round(mine.condition) }; } const force = armyOf(world, who); return { who, side, lead, thousands: Math.round(force.size * (lead && side === 1 ? Math.max(EFFORT[size], EFFORT.large) : EFFORT[size]) * 10) / 10, quality: Math.round(force.quality), condition: lead ? tired(side) : Math.round(force.condition) }; })
      // (An army of his own is its units, and whoever he sends to help a country is a row of their own beside it.)
      .flatMap((army) => { const units = army.lead ? his(army.side) : []; return !units.length ? [army] : army.own ? [{ ...army, units }] : [army, { who: clean(world?.person?.name) || "Your units", side: army.side, lead: false, thousands: helpedBy(fight, army.side, date), quality: 50, condition: Math.round(units.reduce((sum, one) => sum + one.condition, 0) / units.length), units }]; });
    frames.push({ date, day, holders, going, armies, strikes: strikesOn(world, war, date, day, { going, parties, armies, leads }), said: lines(war, fight, takes, date, leads) });
  }
  return frames;
};
// Who has an area after a day: whoever lost it next, or has it now.
const heldNext = (world, area, date) => regionsOf(world).held.find(([day, one]) => one === area && compareGameDates(day, date) > 0)?.[2] || world.regionOwnershipOverrides?.[area] || "";
const strikesOn = (world, war, date, day, { going, parties, armies, leads }) => {
  const real = list(world?.strikes).filter((strike) => strike?.date === date && parties.has(strike.owner)).map(({ id, weapon, count, down, owner, from, to }) => ({ id, weapon, count, down, owner, from, to }));
  if (real.length || day % EVERY !== 3 || !going.length) return real;
  const week = Math.floor(day / EVERY), target = going[week % going.length], side = day % (EVERY * 4) === 17 ? 1 - target.side : target.side, owner = leads[side];
  if ((armies.find((one) => one.who === owner)?.quality || 0) < ARMED || !target.province) return real;
  // From the nearest ground of its own: a province next door, else its first.
  const own = (id) => tableProvince(id)?.areas.some((area) => world.regionOwnershipOverrides?.[area] === owner && area !== target.area);
  const beside = tableProvince(target.province).near, further = beside.flatMap((id) => tableProvince(id).near), from = [...further, ...beside].find(own) || "";
  const [weapon, count, down] = SHOWS[week % SHOWS.length];
  return from ? [{ weapon, count, down, owner, from, to: target.province, drawn: true }] : real;
};
