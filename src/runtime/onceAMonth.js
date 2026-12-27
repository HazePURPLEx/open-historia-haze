/*! Open Historia — what a woman of the web does for him when he asks her, once a month © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Once a month each may do him one thing at once" (the Architect's plan; how, by Claude C, 26 December 2026; his yes the same day). A button on her
// page: ONLY WHEN HE PRESSES IT, never by itself in a skip. Once in 30 days for each woman whose door is open, she says yes, and asking costs him
// nothing. Six doors have it, and each does at once what the game has already:
//
//   police     a warrant for him is gone, and he is out where they hold him      (standoff.js)
//   media      a story of his runs that day                                      (press.js)
//   business   a contract for a business of his                                  (deals.js)
//   money      a loan, paid back a month at a time                               (character.js regular money)
//   politics   one push more in a vote there                                     (votes.js)
//   crime      a shipment of something from the black market                     (shop.js)
//
// How big goes by her level, and where by how far her own door reaches; the police door aside, whose word is good in all of her country. No chance in
// it, and it asks the AI nothing. Pure.
import { mostOf } from "./rules/numbers.js";
import { CHARACTER_MOST, normalizeCharacter, withMoneyIn } from "./character.js";
import { withDeal } from "./deals.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { withThe } from "./hisOffice.js";
import { firmSpot } from "./moneyDoors.js";
import { printedToday } from "./press.js";
import { BLACK_MARKET, goodsById, withGoods } from "./shop.js";
import { againstHim, withCaseGone } from "./standoff.js";
import { LOCAL, NATIONAL, WORLD, openDoors, withWoman, womanOf, worksIn } from "./theWeb.js";
import { EARNING_STAGES, businessTrade, normalizeVentures, ownerOf, venturesOwners } from "./ventures.js";
import { openVotes, withPush } from "./votes.js";
import { placeSaid } from "./webPlaces.js";
import { areaById } from "./turf/areas.js";

// --- Every figure of it (mine: the plan gives none), by her level: local, regional, national, world -------------------------------------------------
export const AGAIN = 30;                                                             // days before the same woman may be asked again
const PAPER = Object.freeze(["", "local", "online", "national", "global"]);         // what prints it (press.js PRESS_SIZES)
const CONTRACT = Object.freeze({ days: 182, part: Object.freeze([0, 0.05, 0.1, 0.15, 0.2]), least: Object.freeze([0, 500, 2000, 8000, 30000]) }); // a month: a part of what the business takes in a month, and never under so much
const LOAN = Object.freeze({ months: 36, on_top: 0.1, sums: Object.freeze([0, 10000, 50000, 250000, 1000000]) });
const PUSH = Object.freeze(["", "small", "medium", "large", "huge"]);                // (votes.js VOTE_SIZES)
const SHIPMENT = Object.freeze([0, 20, 60, 200, 600]);
export const ASKED_OF = Object.freeze(["police", "media", "business", "money", "politics", "crime"]);

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").trim().toLowerCase();
const pounds = (value) => `£${Math.round(value).toLocaleString("en-GB")}`;
const near = ({ place }) => areaById(place.area)?.name || place.town || place.province.split("|")[1] || place.country;
const round = (value) => (value >= 1000 ? Math.round(value / 100) * 100 : Math.round(value / 10) * 10);
const no = (world, problem) => ({ world, problem, says: "" });

// --- What each can do today: [{ id, name, says }] to pick from ------------------------------------------------------------------------------------------
const contractOf = (venture, level) => round(Math.max(CONTRACT.least[level], businessTrade(venture, 30, venture.audience).revenue * CONTRACT.part[level]));
const hisFirms = (world, player) => { const owners = venturesOwners(world, player); return normalizeVentures(world?.ventures).ventures.filter((one) => EARNING_STAGES.includes(one.stage) && ownerOf(one, owners) !== "other"); };
const voteSpot = (world, vote) => { const said = vote.city || vote.race?.town || vote.race?.place; return said ? placeSaid(world, said, vote.country) : null; };
const reachesVote = (world, her, vote) => { const spot = voteSpot(world, vote); return spot?.country === vote.country ? worksIn(her, spot) : her.level >= WORLD || fold(her.place.country) === fold(vote.country); };
const loanMonth = (level) => Math.round((LOAN.sums[level] * (1 + LOAN.on_top)) / LOAN.months);
const PICKS = {
  police: (world, her, { date }) => againstHim(world, date).filter((one) => her.level >= WORLD || fold(one.country) === fold(her.place.country)).map((one) => ({ id: one.id, name: one.country, says: one.held ? "They're holding you" : "There is a warrant for you" })),
  media: (world, _her, { player }) => [{ id: "", name: "", says: "You" }, ...hisFirms(world, player).map((one) => ({ id: one.name, name: one.name, says: "" }))],
  business: (world, her, { player }) => hisFirms(world, player).filter((one) => worksIn(her, firmSpot(world, one))).map((one) => ({ id: one.id, name: one.name, says: "", sum: contractOf(one, her.level) })),
  money: () => [{ id: "loan", name: "", says: "" }],
  politics: (world, her, { date, beats }) => openVotes(world, { date, beats }).filter((vote) => reachesVote(world, her, vote)).flatMap((vote) => vote.sides.filter((side) => !side.rest).map((side) => ({ id: `${vote.id}|${side.name}`, name: `${vote.name}: ${side.name}`, says: "" }))),
  crime: () => BLACK_MARKET.filter((one) => one.drug).map((one) => ({ id: one.id, name: "", says: one.name })),
};
// Why there is nothing to ask of her today, though she would.
const NOTHING = { police: "Nobody has anything against you there.", business: "You have no business open where her word counts.", politics: "Nothing is to be voted on there." };

// What he can ask of her: null for a door that has none of it, or that isn't open; else { door, level, days, picks, problem }, `days` till she can be asked again.
export const canAsk = (world, who, { date = "", player = "", beats = [] } = {}) => {
  const her = womanOf(world, who), open = her && openDoors(world).find((one) => one.id === her.id && ASKED_OF.includes(one.door));
  if (!open) return null;
  const last = her.favour?.date, days = isGameDate(last) && isGameDate(date) ? Math.max(0, AGAIN - Math.max(0, diffGameDays(last, date) ?? 0)) : 0, picks = PICKS[open.door](world, open, { date, player, beats });
  return { door: open.door, level: open.level, days, picks, problem: picks.length ? "" : NOTHING[open.door] || "", ...(open.door === "money" ? { sum: LOAN.sums[open.level], month: loanMonth(open.level), months: LOAN.months } : {}), ...(open.door === "crime" ? { many: SHIPMENT[open.level] } : {}) };
};

// --- And it is done: { world, problem, what }, `what` in a sentence without her name -----------------------------------------------------------------------
const DOES = {
  police: (world, _her, pick, { date }) => ({ world: withCaseGone(world, pick.id, date), what: `nobody has anything against you in ${withThe(pick.name)} any more` }),
  media: (world, her, pick, { date }) => {
    const outlet = her.level >= WORLD ? "A paper read all over the world" : her.level === NATIONAL ? `A national paper in ${withThe(her.place.country)}` : her.level > LOCAL ? `A well-read site in ${near(her)}` : `The local paper in ${near(her)}`;
    return { world: printedToday(world, { id: `press-${her.id}-${date}`, outlet, size: PAPER[her.level], about: pick.id }, { date }).world, what: `${outlet.charAt(0).toLowerCase()}${outlet.slice(1)} ran a piece about ${pick.name || "you"}` };
  },
  business: (world, her, pick, { date }) => {
    const deal = { id: `deal-${her.id}-${date}`, with: `A customer ${her.name} brought`, about: "regular work for six months", venture: pick.name, status: "accepted", signed: date, starts: date, ends: addGameDays(date, CONTRACT.days), pay: { amount: pick.sum, every: "month" }, history: [{ date, text: `${her.name} brought it to you` }] };
    return { world: { ...world, deals: { ...(world?.deals || {}), ...withDeal(world?.deals, deal, { date }) } }, what: `${pick.name} has a contract worth ${pounds(pick.sum)} a month for six months` };
  },
  money: (world, her, _pick, { date, player }) => {
    const sum = LOAN.sums[her.level], month = loanMonth(her.level), character = normalizeCharacter(world?.character);
    if (character.regular.length >= CHARACTER_MOST.regular) return { world, problem: "You have as much regular money coming and going as the game can keep. End one first." };
    const paid = withMoneyIn(world, player, { amount: sum, text: `A loan through ${her.name}`, date });
    if (!(paid.paid > 0)) return { world, problem: "There is nowhere to pay it into." };
    const c = normalizeCharacter(paid.world.character), until = addGameDays(date, Math.round((LOAN.months * 365) / 12));
    return { world: { ...paid.world, character: normalizeCharacter({ ...c, regular: [...c.regular, { id: `loan-${her.id}-${date}`, name: `Paying back the loan through ${her.name}`, kind: "cost", amount: month, every: "month", from: date, until }] }) }, what: `a loan of ${pounds(sum)}, paid back at ${pounds(month)} a month for three years` };
  },
  politics: (world, her, pick, { date, beats }) => {
    const [id, side] = [pick.id.slice(0, pick.id.lastIndexOf("|")), pick.id.slice(pick.id.lastIndexOf("|") + 1)], open = openVotes(world, { date, beats }), vote = open.find((one) => one.id === id), place = her.level < NATIONAL ? her.place.province.split("|")[1] || "" : "";
    const done = withPush(world, { vote: vote.name, side, size: PUSH[her.level], what: `${her.name} spoke for it`, ...(place ? { in: place } : {}) }, { date, open: [vote] });
    return done.problem ? done : { world: done.world, what: `one push more for ${side} in ${vote.name}` };
  },
  crime: (world, her, pick, { date }) => {
    const goods = goodsById(pick.id), character = normalizeCharacter(world?.character);
    if (character.possessions.length >= mostOf("m-possessions") && !character.possessions.some((one) => one.id === goods.id)) return { world, problem: "You own as much as the game can keep. Let something go first." };
    return { world: withGoods(world, goods, SHIPMENT[her.level], { date }), what: `a shipment came in, ${SHIPMENT[her.level]} × ${goods.name}` };
  },
};
// He asks her: { world, problem, says }. `pick` by its id, and with one thing to pick it needs none said.
export const askHer = (world, who, pick = null, { date = "", player = "", beats = [] } = {}) => {
  const can = canAsk(world, who, { date, player, beats });
  if (!can) return no(world, "Her door isn't open to you.");
  if (!isGameDate(date)) return no(world, "There is no day to do it on.");
  if (can.days) return no(world, `She did something for you not long ago. Ask again in ${can.days === 1 ? "a day" : `${can.days} days`}.`);
  if (can.problem) return no(world, can.problem);
  const chosen = can.picks.find((one) => one.id === pick) || (can.picks.length === 1 ? can.picks[0] : null);
  if (!chosen) return no(world, "Pick what she does.");
  const her = openDoors(world).find((one) => one.id === womanOf(world, who).id), done = DOES[can.door](world, her, chosen, { date, player, beats });
  if (done.problem) return no(world, done.problem);
  return { world: withWoman(done.world, her.id, { favour: { date, what: done.what } }), problem: "", says: done.what };
};
