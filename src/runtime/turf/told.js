/*! Open Historia — his streets as the AI is told of them, and as the Advisor files them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a line or two" (HazePURPLEx, 2026-12-25): what the story needs, and no figure the page has. The Warlord's Ledger leaves these out of its
// own text (warlordsLedger.js), so each is told once. A gang's boss has a card like anybody he knows (ground.js withBoss), told with the rest.
import { drugById, DRUGS, drugWord } from "../drugs.js";
import { areaSaid, areaById, cityOn, CITIES, gangNamed } from "./areas.js";
import { areaOf, buyGround, callOff, cityGangs, gangsOf, joinWith, partWays, startFight } from "./ground.js";
import { advisorSuppliers, skipSuppliers, supplierBlock, supplierLine } from "./suppliersTold.js";
import { endTrade, hireDealer, openHouse, racketById, RACKETS, setUpRacket, tradeMonth, tradeOf } from "./trade.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const each = (values) => [...new Set(values)].join(", ");
// A piece of his turf that is told here: a whole borough that he runs himself and has written nothing of.
export const toldAsStreets = (piece) => Boolean(areaOf(piece)) && !piece.runBy && !piece.notes;
const gangsHeKnows = (world) => CITIES.flatMap((city) => cityGangs(world, city)).filter((gang) => gang.how || gang.atWar);

// i18n-ignore: the model's instructions, never shown.
const runs = (world) => {
  const his = new Set(list(world?.character?.turf).filter((piece) => piece.status !== "lost").map((piece) => areaOf(piece)?.id).filter(Boolean)), { dealers, rackets, women } = tradeOf(world), on = (rows) => rows.filter((one) => his.has(one.area));
  return [
    on(dealers).length ? `dealers in ${each(on(dealers).map((one) => drugWord(drugById(one.drug))))}` : "",
    ...new Set(on(rackets).map((one) => racketById(one.kind).name.toLowerCase())),
    on(women).length ? "an escort house (grown women, there by choice, free to refuse or leave)" : "",
  ].filter(Boolean).join("; ");
};
// i18n-ignore: the model's instructions, never shown.
export const streetsBlock = (world, { skip = false, orders = false } = {}) => [streetsHeld(world, { skip }), skip ? skipSuppliers(world, { orders }) : advisorSuppliers(world)].filter(Boolean).join("\n");
// i18n-ignore: the model's instructions, never shown.
const streetsHeld = (world, { skip }) => {
  const pieces = list(world?.character?.turf).filter(toldAsStreets), held = pieces.filter((piece) => piece.status !== "lost"), lost = pieces.filter((piece) => piece.status === "lost");
  const gangs = gangsHeKnows(world), { fights } = gangsOf(world);
  if (!held.length && !lost.length && !gangs.length) return "";
  const by = (piece) => (piece.contestedBy ? ` to ${piece.contestedBy}` : ""), running = runs(world);
  return [
    "[His Streets in London]",
    held.length ? `His: ${held.map((piece) => `${piece.name}${piece.status === "contested" ? ` (pressed by ${piece.contestedBy || "somebody"})` : ""}`).join(", ")}.${running ? ` There: ${running}.` : ""}` : "",
    lost.length ? `Lost: ${lost.map((piece) => `${piece.name}${by(piece)}`).join(", ")}.` : "",
    ...gangs.map((gang) => {
      const winning = fights.filter((one) => one.gang === gang.id).map((one) => `${one.area ? areaById(one.area).name : "all of theirs"} on ${one.due}`);
      return `${gang.name} (${gang.boss}): ${gang.how === "his" ? "his now" : gang.how === "allied" ? "with him" : `at war with him${winning.length ? `; he wins ${winning.join(", ")}` : ""}`}.`;
    }),
    !skip && held.length ? `They bring him ${Math.round(held.reduce((sum, piece) => sum + (piece.pays || 0), 0) + tradeMonth(world))} a month.` : "",
    skip ? "The game pays, and settles those fights. A borough that changes hands otherwise: turf update | name: <it> | status: held, contested or lost | contested by: <gang> | why: <what happened>." : "",
  ].filter(Boolean).join("\n");
};
// What a gang's boss, or a supplier of his, is told of it, in a chat with him.
// i18n-ignore: the model's instructions, never shown.
export const bossBlock = (world, speaker, { leader = "him" } = {}) => {
  const gang = CITIES.flatMap((city) => cityGangs(world, city)).find((one) => fold(one.boss) === fold(speaker));
  if (!gang) return supplierBlock(world, speaker, { leader });
  const fights = gangsOf(world).fights.filter((one) => one.gang === gang.id);
  return `You run ${gang.name}, a London gang: ${gang.line}. ${gang.areas.length ? `Your streets: ${gang.areas.map((one) => one.name).join(", ")}.` : "You have no streets left."} ${gang.how === "his" ? `You work for ${leader} now.` : gang.how === "allied" ? `You stand with ${leader}.` : gang.atWar ? `You are at war with ${leader}${fights.length ? ", who is moving on your streets" : ""}.` : ""}`.trim();
};

// --- What he decides in chat ---------------------------------------------------------------------------------------------------
// i18n-ignore: the model's instructions, never shown.
export const streetsGrammar = (date) => (CITIES.some((city) => cityOn(city, date)) ? "London's streets, held by gangs: [LEDGER] streets | do: fight, buy, join, part, dealer, racket, house or close | where: <borough, or a gang for all of it> | what: <drug, or protection, cards, loans, smuggling or cars>. The game prices and pays: no other line for it." : "");

const LINE = /^[ \t>*_`•\d.)-]{0,8}\[LEDGER\][ \t*_`]*streets?\b[^|]*\|(.*)$/i;
const fieldsOf = (text) => Object.fromEntries(text.split("|").map((part) => part.match(/^\s*([a-z ]+?)\s*:\s*(.*?)[\s*_`]*$/i)).filter(Boolean).map((match) => [fold(match[1]), match[2].trim()]));
const gangSaid = (name) => gangNamed(name) || gangNamed(`The ${name}`) || gangNamed(String(name ?? "").replace(/^the\s+/i, ""));
const drugSaid = (name) => DRUGS.find((one) => fold(one.name) === fold(name) || one.id === fold(name)) || null;
const racketSaid = (name) => RACKETS.find((one) => fold(one.name) === fold(name) || one.id === fold(name)) || null;

const doLine = (world, player, fields, { date, id }) => {
  const supplier = supplierLine(world, player, fields, { date });
  if (supplier) return supplier;
  const area = areaSaid(fields.where), gang = area ? null : gangSaid(fields.where), what = fields.what || "", target = { id, gang: gang?.id || "", area: area?.id || "", date }, no = (problem) => ({ world, problem });
  if (!area && !gang) return no(`No borough or gang is called ${fields.where || "that"}.`);
  const place = area?.name || gang.name, said = (out, note) => ({ ...out, note });
  switch (fold(fields.do)) {
    case "fight": return said(startFight(world, target), `Fighting for ${place}`);
    case "buy": return said(buyGround(world, player, target), `Bought ${place}`);
    case "join": return gang ? said(joinWith(world, gang.id, date), `Joined with ${place}`) : no("Name the gang to join with.");
    case "part": return gang ? said(partWays(world, gang.id), `Parted ways with ${place}`) : no("Name the gang to part with.");
    default:
  }
  if (!area) return no("Name the borough.");
  const drug = drugSaid(what), racket = racketSaid(what);
  switch (fold(fields.do)) {
    case "dealer": return drug ? said(hireDealer(world, player, { ...target, drug: drug.id }), `${drug.name} dealer, ${place}`) : no(`No dealer sells ${what || "that"}.`);
    case "racket": return racket ? said(setUpRacket(world, player, { ...target, kind: racket.id }), `${racket.name}, ${place}`) : no(`There is no racket called ${what || "that"}.`);
    case "house": return said(openHouse(world, player, target), `A house in ${place}`);
    case "close": {
      const { dealers, rackets, houses } = tradeOf(world), here = (one) => one.area === area.id, fight = gangsOf(world).fights.find(here);
      const one = drug ? dealers.find((row) => here(row) && row.drug === drug.id) : racket ? rackets.find((row) => here(row) && row.kind === racket.id) : fold(what) === "house" ? houses.find(here) : null;
      return one ? said(endTrade(world, one.id), `Closed in ${place}: ${what}`) : fight && fold(what) === "fight" ? said(callOff(world, fight.id), `Fight for ${place} called off`) : no(`Nothing like that runs in ${place}.`);
    }
    default: return no("");
  }
};
// The Advisor's "[LEDGER] streets | …" lines in `reply`, done as a press on the page would do them: { world, changed, notes, reply }.
export const fileStreetsReply = (world, reply, { player = "", date = "" } = {}) => {
  // (What couldn't be done is said in the reply itself, which may have told him it was.)
  const kept = [], notes = [], failed = [];
  let now = world, found = false;
  for (const [at, line] of String(reply ?? "").split("\n").entries()) {
    const match = line.match(LINE);
    if (!match) { kept.push(line); continue; }
    found = true;
    const fields = fieldsOf(match[1]), done = doLine(now, player, fields, { date, id: `chat-${date}-${gangsOf(now).fights.length}-${at}-${Object.values(tradeOf(now)).flat().length}` });
    if (done.problem) failed.push(`${[fields.where, fields.what].filter(Boolean).join(", ")}. ${done.problem}`);
    else if (done.world !== now) { now = done.world; notes.push(`Streets: ${done.note}`); }
  }
  return found ? { world: now, changed: now !== world, notes, reply: [kept.join("\n").replace(/\n{3,}/g, "\n\n").trim(), ...new Set(failed.map((why) => `Not done: ${why}`))].filter(Boolean).join("\n\n") } : { world, changed: false, notes: [], reply: String(reply ?? "") };
};
