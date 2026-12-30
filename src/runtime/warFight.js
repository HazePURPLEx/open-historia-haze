/*! Open Historia — how a war is being fought, as its record keeps it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shape of world.wars[].fight (wars.js says what each part is), apart from the sums, so that the war record (warRecord.js) can
// keep it without knowing anything of alliances or armies. Pure.
import { isGameDate } from "./gameDates.js";
import { formOf } from "./formations.js";
import { makeOf } from "./units.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const dayOf = (value) => (isGameDate(clean(value)) ? clean(value) : "");
export const EFFORT = Object.freeze({ small: 0.1, medium: 0.25, large: 0.5, huge: 0.9 }); // the share of its army a country puts in
export const NEWS_MOST = 90;
const DID = new Set(["took", "freed", "joined", "left", "asked", "began", "ended", "home"]);
const WHY = Object.freeze(["troops", "quality", "effort", "fresh", "friends", "help", "home"]);
export const DOES = Object.freeze(["attack", "hold", "leave"]);
// --- The record ------------------------------------------------------------------------------------------------------------
const aimOf = (raw) => ({ do: DOES.includes(raw?.do) ? raw.do : "hold", size: Object.hasOwn(EFFORT, raw?.size ?? "") ? raw.size : "medium", ...(clean(raw?.place) ? { place: clean(raw.place) } : {}), ...(raw?.into === true ? { into: true } : {}), ...(raw?.dug === true && raw?.do === "hold" ? { dug: true } : {}) });
export const sideOf = (value) => (value === 1 ? 1 : 0);
// What came from outside, and what of it is his. (A war the story tells keeps his part in it alone, in the same rows: warRecord.js `part`.)
export const helpRows = (raw) => list(raw).filter((one) => dayOf(one?.from) && num(one.thousands) !== null).map((one) => ({ side: sideOf(one.side), by: clean(one.by), what: clean(one.what), thousands: one.thousands, from: one.from,
  // His own (hisPart.js): who they are, what they were made to be good at (units.js), how worn, and the day they came home.
  ...(one.his === true ? { his: true } : {}), ...(clean(one.force?.id) ? { force: { kind: clean(one.force.kind), id: clean(one.force.id), name: clean(one.force.name), count: num(one.force.count) ?? 0, ...makeOf(one.force), ...formOf(one.force) }, condition: num(one.condition) ?? 100, ...(dayOf(one.called) ? { called: one.called } : {}), ...(dayOf(one.held) ? { held: one.held } : {}), ...(dayOf(one.to) ? { to: one.to } : {}) } : {}) }));
export const normalizeFight = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !dayOf(raw.on)) return null;
  const asked = dayOf(raw.asked?.date) ? { side: sideOf(raw.asked.side), date: raw.asked.date } : null;
  return {
    on: raw.on, aims: [aimOf(raw.aims?.[0]), aimOf(raw.aims?.[1])],
    came: list(raw.came).filter((one) => clean(one?.who) && dayOf(one.from)).map((one) => ({ who: clean(one.who), side: sideOf(one.side), from: one.from, size: Object.hasOwn(EFFORT, one.size ?? "") ? one.size : "medium" })),
    going: Object.fromEntries(Object.entries(raw.going && typeof raw.going === "object" ? raw.going : {}).filter(([, one]) => num(one?.km) !== null).map(([id, one]) => [id, { by: sideOf(one.by), km: one.km }])),
    gained: [dayOf(raw.gained?.[0]), dayOf(raw.gained?.[1])],
    ...(asked ? { asked } : {}),
    help: helpRows(raw.help),
    news: list(raw.news).filter((one) => dayOf(one?.date) && DID.has(one.did)).map((one) => ({ date: one.date, side: sideOf(one.side), did: one.did, who: clean(one.who), ...(clean(one.place) ? { place: clean(one.place) } : {}), ...(clean(one.id) ? { id: clean(one.id) } : {}), ...(one.capital === true ? { capital: true } : {}) })).slice(-NEWS_MOST),
    held: [0, 1].map((side) => ({ lost: num(raw.held?.[side]?.lost) ?? 0, of: num(raw.held?.[side]?.of) ?? 0 })),
    why: list(raw.why).filter((one) => WHY.includes(one?.what)).map((one) => ({ side: sideOf(one.side), what: one.what })),
    ...(dayOf(raw.woke) ? { woke: raw.woke } : {}), ...(raw.chooses === true ? { chooses: true } : {}),
  };
};
