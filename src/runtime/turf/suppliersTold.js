/*! Open Historia — his suppliers as the AI is told of them, by chat and by an Action © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/suppliers/plan.md.) Nothing is told till he holds streets or has met one of them. By chat it is the streets' own line, with a supplier
// for its place (told.js); by an Action a line of its own, which happens as he wrote it, on the day of its event. By a line's exact form alone:
//
//   [LEDGER] streets | do: deal | where: Ximena Arbeláez                      from his Advisor, as a press on the page would do it
//   supplier | do: buy | who: Ximena Arbeláez | paid: 500000 | action: a12    in a skip, for an Action of his
//
//   do      meet, deal, better, cut, buy, fight, stop (the fight), run (`what`: who runs it for him); in a skip also take: his, that day
//   paid    what his Action says he pays for it; without one, its price
import { compareGameDates, isGameDate } from "../gameDates.js";
import { normalizePlaceText } from "../placeSearch.js";
import { readPowerLine } from "../powerLines.js";
import { areaOf } from "./ground.js";
import { SUPPLIERS } from "./supplierList.js";
import { betterDeal, buyOut, callOffSupplier, cutOut, dealWith, drugsSaid, fightSupplier, meetSupplier, putIn, suppliersOf, takeOver } from "./suppliers.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => normalizePlaceText(clean(value));
// The supplier a line names, by the whole name or one part of it: no two of them share any.
export const supplierSaid = (name) => (fold(name) ? SUPPLIERS.find((one) => fold(one.name) === fold(name) || fold(one.name).split(" ").includes(fold(name))) || null : null);

const holdsStreets = (world) => list(world?.character?.turf).some((piece) => piece.status !== "lost" && areaOf(piece));
const toldOf = (world) => holdsStreets(world) || suppliersOf(world).some((one) => one.met);
// i18n-ignore: the model's own data and instructions, never shown.
const stands = (one) => [
  one.his ? `his business${one.runBy ? `, run by ${one.runBy}` : ""}` : one.better ? "a better deal" : one.deal ? "a deal" : one.met ? "met, no deal" : "not met",
  one.fight ? `he wins the business on ${one.fight.due}` : "",
].filter(Boolean).join("; ");
const NEVER = "Say who, where and how much, never how a drug is made or moved.";
// For the chief Advisor: all six, as he can ask for any of them, and how to write what he decides.
export const advisorSuppliers = (world) => (toldOf(world) ? [
  `His dealers' drugs can come from six people abroad; a deal leaves him more of what they take. ${suppliersOf(world).map((one) => `${one.name}, ${one.country} (${drugsSaid(one.drugs)}): ${stands(one)}`).join(". ")}.`,
  `With one of them: [LEDGER] streets | do: meet, deal, better, cut, buy, fight, stop or run | where: <their name> | what: <run: who runs it for him>. ${NEVER}`,
].join("\n") : "");
// For a skip: only those he deals with; and where he has Actions in it, the others by name and how to write one.
export const skipSuppliers = (world, { orders = false } = {}) => {
  if (!toldOf(world)) return "";
  const all = suppliersOf(world), his = all.filter((one) => one.deal || one.his || one.fight), others = all.filter((one) => !his.includes(one));
  return [
    his.length ? `His drugs come from: ${his.map((one) => `${one.name} (${stands(one)})`).join(", ")}. The game pays it.` : "",
    orders ? `${others.length ? `Others who sell them: ${others.map((one) => `${one.name}, ${one.country} (${drugsSaid(one.drugs)})`).join("; ")}. ` : ""}An Action of his with a supplier is a characterUpdates line: supplier | do: meet, deal, better, cut, buy, fight, take or run | who: <name> | what: <run: who runs it> | paid: <only a price he names> | action: <its id>. It happens as he wrote it, and the game takes the money: no other line for it.` : "",
  ].filter(Boolean).join("\n");
};
// What one of them is told, in a chat with him.
export const supplierBlock = (world, speaker, { leader = "him" } = {}) => {
  const one = suppliersOf(world).find((row) => fold(row.name) === fold(speaker));
  if (!one) return "";
  const now = one.his ? `The business is ${leader}'s now, and ${one.runBy ? `${one.runBy} runs it` : "you run it for him"}.` : one.better ? `${leader} has your best terms.` : one.deal ? `${leader} has a deal with you.` : `${leader} has no deal with you.`;
  return `You sell ${drugsSaid(one.drugs)} from ${one.town}. Your manner: ${one.manner} ${now}${one.fight ? ` ${leader} is fighting you for the business.` : ""} ${NEVER}`;
};

// --- What he does ----------------------------------------------------------------------------------------------------------------
const press = (world, player, one, { does, what = "", date }) => {
  switch (does) {
    case "meet": return { ...meetSupplier(world, one.id, date), note: `Met ${one.name}` };
    case "deal": return { ...dealWith(world, one.id, date), note: `A deal with ${one.name}` };
    case "better": return { ...betterDeal(world, one.id, date), note: `A better deal with ${one.name}` };
    case "cut": return { ...cutOut(world, one.id), note: `Over: the deal with ${one.name}` };
    case "buy": return { ...buyOut(world, player, { id: one.id, date }), note: `Bought ${one.name}'s business` };
    case "fight": return { ...fightSupplier(world, { id: one.id, date }), note: `Fighting for ${one.name}'s business` };
    case "stop": return { ...callOffSupplier(world, one.id), note: `Over: the fight for ${one.name}'s business` };
    case "run": return clean(what) ? { ...putIn(world, one.id, supplierSaid(what)?.id === one.id ? one.name : what, date), note: `${clean(what)} runs ${one.name}'s business` } : { world, problem: "Say who runs it for you." };
    default: return { world, problem: `"${clean(does)}" is nothing to do with a supplier.` };
  }
};
// The Advisor's line, where its place names a supplier (told.js): { world, problem, note }, or null for any other place.
export const supplierLine = (world, player, fields, { date }) => {
  const one = supplierSaid(fields.where);
  return one ? press(world, player, one, { does: clean(fields.do).toLowerCase(), what: fields.what, date }) : null;
};

const DOES = ["meet", "deal", "better", "cut", "buy", "fight", "stop", "take", "run"];
const sumOf = (said) => { const sum = Number(String(said ?? "").replace(/[£,\s]/g, "")); return clean(said) && Number.isFinite(sum) && sum >= 0 ? Math.round(sum) : null; };
// A skip's record lines with those of his suppliers taken out: { orders, rest, refused: [{ line, why, his }] }. Only an Action of his that the period
// carried out does anything, on the day of the event that tells it.
export const splitSupplierLines = (lines, { events = [], orders = [], from = "", to = "" } = {}) => {
  const dates = new Map(list(events).flatMap((event) => list(event?.impacts?.actionIds).map((id) => [clean(id), clean(event.date)]))), his = new Set(list(orders).map(clean));
  const does = [], rest = [], refused = [], had = new Set();
  for (const line of list(lines).map(String)) {
    const row = readPowerLine(line);
    if (row?.kind !== "supplier") { rest.push(line); continue; }
    if (!his.has(row.action) || !dates.has(row.action)) { refused.push({ line, why: "It names no Action of his that was carried out.", his: false }); continue; }
    if (had.has(line)) continue;
    had.add(line);
    const one = supplierSaid(row.who), day = dates.get(row.action);
    if (!one || !DOES.includes(row.do)) { refused.push({ line, why: one ? `"${clean(row.do)}" is nothing to do with a supplier.` : `No supplier is called ${clean(row.who) || "that"}.`, his: true }); continue; }
    does.push({ id: one.id, do: row.do, what: clean(row.what), paid: sumOf(row.paid), date: !isGameDate(day) || compareGameDates(day, to) > 0 ? to : compareGameDates(day, from) < 0 ? from : day });
  }
  return { orders: does.map((order, at) => ({ order, at })).sort((a, b) => compareGameDates(a.order.date, b.order.date) || a.at - b.at).map(({ order }) => order), rest, refused };
};
// Those orders done, each on its day and exactly as he wrote it: better terms need no reason, and what he buys or takes is his whatever he has. A deal
// he ends in the period is ended once the period has paid (`ending`), as his dealers sold under it till then.
export const withSupplierOrders = (world, player, orders, { ending = false } = {}) => list(orders).filter((one) => (one.do === "cut") === ending).reduce((now, order) => {
  const { id, date } = order, one = SUPPLIERS.find((row) => row.id === id);
  if (!one) return now;
  if (order.do === "better") return betterDeal(dealWith(now, id, date).world, id, date, { asWritten: true }).world;
  if (order.do === "take" || order.do === "buy") return takeOver(now, player, { id, date, pays: order.do === "take" ? order.paid || 0 : order.paid ?? one.price });
  if (order.do === "run") return press(takeOver(now, player, { id, date, pays: 0 }), player, one, { does: "run", what: order.what, date }).world;
  return press(now, player, one, { does: order.do, what: order.what, date }).world;
}, world);
