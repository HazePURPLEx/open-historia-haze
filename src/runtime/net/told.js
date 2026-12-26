/*! Open Historia — what happened to him on the Net, told by the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For "What changed for you", at the end of a skip's events (whatChanged.js): who caught him and what they take back and when, what was held or taken,
// who lost him, and what is his now. Read from the record as it was and as the skip left it. The AI is told none of it. Pure.
import { countryNow } from "../countryNow.js";
import { formatGameDateReadable } from "../gameDates.js";
import { withThe } from "../hisOffice.js";
import { fold, normalizeNet } from "./kept.js";
import { BUSY, SYSTEMS } from "./numbers.js";

const NAMES = { cameras: "Cameras", phones: "Phones", banks: "Banks", power: "Power", news: "News", military: "Military" };
const MOST = 2; // countries named in one line; the rest are counted
const and = (rows) => (rows.length > 1 ? `${rows.slice(0, -1).join(", ")} and ${rows.at(-1)}` : rows[0] || "");
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
// (The year only where it is another one.)
const daySaid = (day, today) => formatGameDateReadable(day, day.slice(0, 4) === today.slice(0, 4) ? "D MMMM" : "D MMMM YYYY");
// Who runs his AIs for him, by the name he has.
export const keeperOf = (world) => String(world?.ventures?.settings?.manager || "").trim() || "JAX";
// "It will take back its News on 29 July.": what they are about to do, and to which of the two: one that is his, or one he is still breaking into.
export const takesBack = ({ system, on, his = true }, today) => (his ? `It will take back its ${NAMES[system]} on ${daySaid(on, today)}.` : `It will stop your break-in on its ${NAMES[system]} on ${daySaid(on, today)}.`);

export const netChanged = (before, after, { to = "" } = {}) => {
  const was = normalizeNet(before?.net), now = normalizeNet(after?.net), lines = { caught: [], taken: [], held: [], lost: [], his: [] };
  const names = [...new Set([...now.countries, ...was.countries].map((one) => one.name))], find = (net, name) => net.countries.find((one) => fold(one.name) === fold(name)) || { held: {}, coming: [], caught: null };
  for (const name of names) {
    const present = countryNow(after, name);
    if (!present) continue;
    const old = find(was, name), one = find(now, name), who = withThe(present), chased = old.caught, has = (system) => Object.hasOwn(one.held, system) || one.coming.some((each) => each.system === system);
    // (Taken back and caught again in one skip is both.)
    if (chased && !chased.how && !has(chased.system)) lines.taken.push(`${upper(who)} took back its ${NAMES[chased.system]} on ${daySaid(chased.on, to)}.`);
    else if (chased && !one.caught) lines.lost.push(who);
    else if (chased && !chased.how && one.caught?.how === "hold") lines.held.push(who);
    if (one.caught && one.caught.since !== chased?.since) lines.caught.push(`${upper(who)} caught you on the Net on ${daySaid(one.caught.since, to)}. ${takesBack({ ...one.caught, his: Object.hasOwn(one.held, one.caught.system) }, to)}`);
    const come = SYSTEMS.filter((system) => Object.hasOwn(one.held, system) && !Object.hasOwn(old.held, system));
    if (come.length) lines.his.push(SYSTEMS.every((system) => Object.hasOwn(one.held, system)) ? `${upper(who)} is all yours.` : `${and(come.map((system) => NAMES[system]))} in ${who}: yours.`);
  }
  const some = (rows, more) => (rows.length > MOST ? [...rows.slice(0, MOST), more(rows.length - MOST)] : rows).join(" ");
  const all = (rows) => and(rows.length > MOST + 1 ? [...rows.slice(0, MOST), `${rows.length - MOST} others`] : rows);
  // Three lines, what matters most first: being caught, what they did about it, and what went well.
  return [
    some(lines.caught, (n) => `${n} more caught you too: the Net has their days.`),
    [some(lines.taken, (n) => `${n} more took something back too.`), lines.held.length ? `${keeperOf(after)} is holding ${all(lines.held)} off with ${BUSY.holding} servers${lines.held.length > 1 ? " each" : ""}.` : ""].filter(Boolean).join(" "),
    [lines.lost.length ? `${upper(all(lines.lost))} ${lines.lost.length > 1 ? "have" : "has"} lost you.` : "", some(lines.his, (n) => `And in ${n} more countries.`)].filter(Boolean).join(" "),
  ].filter(Boolean);
};
