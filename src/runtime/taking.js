/*! Open Historia — what he drinks, smokes and takes, how much, and how it wears off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a option where your taking items like drugs, smoking, drinking etc." (HazePURPLEx, 2026-12-25; the inventory's plan, "Taking things"). One
// record for all of it, his and anybody else's:
//   world.taken  [{ who, what, amount, date, had }]: `who` "" for him, else a name; `what` "drink", "smoke" or a drug's id; true for its own day
//                alone; `had`: the most it was, where some has worn off
//   an item      { …, takes: "drink", "smoke", "food" or a drug's id, unit: "glasses", per: how many in a full one, left: how many in the open one }
// `quantity` stays the number of bottles: two bottles are quantity 2, and when the open one is empty one goes and the next is full. What a thing
// is for is said on it (the drugs by their id), never read from its name. How far gone somebody is comes from the amount, so it is not kept.
//
// It changes how somebody comes across and nothing else: no number of his, nothing he types, nothing he does. The world.high of older saves
// (drugs only) is read as this. Pure, and imports nothing of the character: character.js and drugs.js both use it.
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";

//   unit   what one is; price  what one costs, in the game's money; talk  how they talk on it; feel  how they are on it;  mild  nobody is ever high on it
export const DRUGS = Object.freeze([
  { id: "weed", name: "Weed", unit: "a bag", price: 25, talk: "slow and giggly, drifting off halfway through a thought", feel: "relaxed and hungry" },
  { id: "cocaine", name: "Cocaine", unit: "a wrap", price: 60, talk: "fast and cocky, talking over people", feel: "fearless, and up all night" },
  { id: "ecstasy", name: "Ecstasy", unit: "a pill", price: 10, talk: "warm, saying what they feel", feel: "loving everyone, wanting to dance" },
  { id: "mushrooms", name: "Magic mushrooms", unit: "a bag", price: 20, talk: "strange, deep and funny", feel: "dreamy, seeing things that aren't there" },
  { id: "lsd", name: "LSD", unit: "a tab", price: 10, talk: "strange, deep and funny", feel: "wide open, seeing things that aren't there" },
  { id: "ketamine", name: "Ketamine", unit: "a wrap", price: 25, talk: "slurred, in few words", feel: "floaty, distant and out of it" },
  { id: "viagra", name: "Viagra", unit: "a pill", price: 10, talk: "as ever, only surer of themselves", feel: "confident, and ready for a long night", mild: true },
].map(Object.freeze));
export const drugById = (id) => DRUGS.find((drug) => drug.id === id) || null;
// Its name inside a sentence.
export const drugWord = (drug) => (["lsd", "viagra"].includes(drug.id) ? drug.name : drug.name.toLowerCase());
export const itemIdOf = (drug) => `drug-${drug.id}`;
export const drugOfItem = (item) => DRUGS.find((drug) => itemIdOf(drug) === item?.id) || null;

const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const whole = (value, most) => Math.max(0, Math.min(most, Math.trunc(Number(value)) || 0));
// What can be taken, by its word on a record; "" for anything else.
// ("food": something to eat. Nobody is any different for it, so it is never among what somebody has had: `row`, below.)
export const FOOD = "food";
export const takesWord = (value) => { const said = fold(value); return said === "drink" || said === "smoke" || said === FOOD || drugById(said) ? said : ""; };

// --- A thing that can be taken -----------------------------------------------------------------------------------------------------
export const PER_MOST = 200;
// An item's own fields here, read from a raw record: only what is set is kept.
export const takingFields = (raw) => {
  const takes = takesWord(raw.takes), per = whole(raw.per, PER_MOST), left = whole(raw.left, PER_MOST), unit = clean(raw.unit, 20);
  if (!takes) return {};
  return { takes, ...(unit ? { unit } : {}), ...(per > 1 ? { per } : {}), ...(per > 1 && left && left < per ? { left } : {}) };
};
export const takesOf = (item) => takesWord(item?.takes) || drugOfItem(item)?.id || "";
// How many glasses, cigarettes or pills he has of it in all.
export const amountLeft = (item) => { const per = item?.per || 1; return ((item?.quantity || 1) - 1) * per + (item?.left || per); };
// `many` of it taken: { item: what is left of it, or null, used }. Never more than there is.
export const usedUp = (item, many = 1) => {
  const per = item.per || 1, total = amountLeft(item), used = Math.min(total, Math.max(1, whole(many, 1e6))), rest = total - used;
  if (!rest) return { item: null, used };
  const quantity = Math.ceil(rest / per), left = rest - (quantity - 1) * per, { left: _left, ...as } = item;
  return { item: { ...as, quantity, ...(left < per ? { left } : {}) }, used };
};

// --- Who has had what ------------------------------------------------------------------------------------------------------------------
const AMOUNT_MOST = 99;
const hadWord = (value) => { const word = takesWord(value); return word === FOOD ? "" : word; };
const row = (raw) => ({ who: clean(raw?.who), what: hadWord(raw?.what ?? raw?.drug), amount: whole(raw?.amount ?? 1, AMOUNT_MOST), date: clean(raw?.date, 12), ...(whole(raw?.had, AMOUNT_MOST) ? { had: whole(raw.had, AMOUNT_MOST) } : {}) });
// As it is kept, and for the history of changes.
export const takenKept = (value) => (Array.isArray(value) ? value : []).map(row).filter((one) => one.what && (one.amount || one.had) && isGameDate(one.date));
export const takenRows = (world) => takenKept(world?.taken ?? world?.high);
const isOf = (one, who, what, date) => fold(one.who) === fold(who) && one.date === date && (!what || one.what === what);
// How much of it somebody ("" for him) has had on a day.
export const amountOf = (world, who, what, date) => takenRows(world).filter((one) => isOf(one, who, what, date)).reduce((sum, one) => sum + one.amount, 0);
// Kept: the last day of them and the day before it, which a hangover asks about.
const withRows = (world, rows) => {
  const last = rows.reduce((day, one) => (!day || compareGameDates(one.date, day) > 0 ? one.date : day), ""), { high: _high, ...rest } = world;
  return { ...rest, taken: rows.filter((one) => (diffGameDays(one.date, last) ?? 9) <= 1) };
};
// Taken, on the day it was: it adds to what they had of it that day.
export const withTaken = (world, who, what, amount, date) => {
  const added = row({ who, what, amount, date });
  if (!added.what || !added.amount || !isGameDate(added.date)) return world;
  const rows = takenRows(world), had = rows.find((one) => isOf(one, who, added.what, date));
  return withRows(world, had ? rows.map((one) => (one === had ? { ...one, amount: Math.min(AMOUNT_MOST, one.amount + added.amount) } : one)) : [...rows, added]);
};

// --- How far gone ------------------------------------------------------------------------------------------------------------------------
// From how many drinks each begins, and how they come across.
export const DRUNK = Object.freeze([
  { from: 8, id: "very drunk", talk: "slurred, and everybody knows" }, { from: 5, id: "drunk", talk: "loud, honest, rambling" }, { from: 3, id: "tipsy", talk: "warm, chatty, a bit louder" },
].map(Object.freeze));
// null where nobody can tell.
export const drunkOn = (drinks) => DRUNK.find((step) => drinks >= step.from) || null;
export const drunkNow = (world, who, date) => drunkOn(amountOf(world, who, "drink", date));
// The drugs somebody is on that day: [{ drug, very }]. A second one of the same makes it "very".
export const highNow = (world, who, date) => takenRows(world).filter((one) => isOf(one, who, "", date) && drugById(one.what)).map((one) => ({ drug: drugById(one.what), very: one.amount > 1 && !drugById(one.what).mild }));
export const smokedOn = (world, who, date) => amountOf(world, who, "smoke", date) > 0;
// A few hours on the same day take one step off what everybody had drunk before them: very drunk to 6 drinks, drunk to 3, tipsy to none. Asked for
// before anything of those hours is filed, so that what is drunk in them counts in full.
const STEP_DOWN = { "very drunk": 6, drunk: 3, tipsy: 0 };
export const wornOff = (world, date) => {
  const rows = takenRows(world), drinks = (one) => one.what === "drink" && one.date === date && drunkOn(one.amount);
  if (!rows.some(drinks)) return world;
  return withRows(world, rows.map((one) => (drinks(one) ? { ...one, amount: STEP_DOWN[drunkOn(one.amount).id], had: Math.max(one.had || 0, one.amount) } : one)));
};
// The day after he was very drunk (`had`: before some of it wore off), unless he has switched that off on his sheet. That day alone.
export const hungover = (world, date) => {
  if (!isGameDate(date) || world?.character?.settings?.noHangover === true) return false;
  const last = addGameDays(date, -1);
  return takenRows(world).some((one) => !one.who && one.what === "drink" && one.date === last && Math.max(one.amount, one.had || 0) >= DRUNK[0].from);
};

// A change to it in plain words, for the line with its Undo.
const COUNTED = { drink: ["drink", "drinks"], smoke: ["smoke", "smokes"] };
const said = (one, amount) => (COUNTED[one.what] ? `${amount} ${COUNTED[one.what][amount === 1 ? 0 : 1]}` : `${drugById(one.what).name}${amount > 1 ? ` × ${amount}` : ""}, till the day is over`);
export const takenMoved = (before, after) => {
  const was = takenKept(before);
  return takenKept(after).flatMap((one) => { const more = one.amount - (was.find((old) => isOf(old, one.who, one.what, one.date))?.amount || 0); return more > 0 ? [`${one.who || "You"}: ${said(one, more)}`] : []; });
};
