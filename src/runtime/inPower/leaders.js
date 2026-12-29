/*! Open Historia — the real leaders of the rest of the world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Seven countries have a cast of their own in Power (index.js); of the other two hundred the record names only who leads them and who heads the state,
// and those had nothing to press on their page (docs/integration/open-rules). Who they really are is what the game keeps already: whoever holds an
// office abroad on its real day (leadersAbroadRows.js), and here the few who are in office from the first day to the last, or come to one by a vote in one of
// the seven (votesLater.js, laterBritain.js). By name, and only while their country's record has them in office, so that somebody of his own who happens to
// be called Mark Phillips is never taken for one. Pure.
import { findPerson, plainName } from "../circle.js";
import { ABROAD } from "../leadersAbroadRows.js";
import { COUNTRIES_WITH_A_CAST, castOf, inPowerNamed, inPowerWhere } from "./index.js";
import { WOMEN } from "./people.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const nameOf = (holder) => String(holder?.name ?? (typeof holder === "string" ? holder : "")).replace(/\s+/g, " ").trim();
// In office on 1 January 2016, and nobody has followed them in the game's own list; then who stands or takes over in the seven, later on.
const STAYED = Object.freeze(["Ashraf Ghani", "Edi Rama", "Ilham Aliyev", "King Hamad bin Isa Al Khalifa", "Alexander Lukashenko", "King Philippe", "King Jigme Khesar Namgyel Wangchuck", "Hassanal Bolkiah", "Norodom Sihamoni", "Paul Biya", "Tom Marsters", "Ismail Omar Guelleh",
  "Roosevelt Skerrit", "Teodoro Obiang Nguema Mbasogo", "Sergio Mattarella", "King Abdullah II", "King Letsie III", "Khalifa Haftar", "Prince Hans-Adam II (Regent Prince Alois)", "King Mohammed VI", "Bako Sahakyan", "King Willem-Alexander", "Daniel Ortega", "King Harald V",
  "Mahmoud Abbas", "Tamim bin Hamad Al Thani", "Denis Sassou Nguesso", "Paul Kagame", "Pasquale Valentini", "Salva Kiir Mayardit", "King Felipe VI", "King Mswati III", "King Carl XVI Gustaf", "Emomali Rahmon", "King Tupou VI", "Yoweri Museveni", "Mohammed bin Zayed Al Nahyan",
  "Gaston Browne", "Ahmed Mohamed Mohamoud", "Isaias Afwerki", "Alassane Ouattara", "Gérard Larcher", "Paul Nuttall", "Jo Swinson", "Liz Truss", "Rishi Sunak", "Keir Starmer", "Ed Davey", "John Swinney", "Martin Schulz", "Armin Laschet",
  "Annalena Baerbock", "Friedrich Merz", "Robert Habeck", "Christian Lindner", "Cem Özdemir", "Dietmar Bartsch", "Heidi Reichinnek", "Alice Weidel", "Mike Pence", "Kamala Harris"]);
// "President Dalia Grybauskaitė" on one record is "Dalia Grybauskaitė" on another.
const OFFICE = /^(?:prime minister|president)\s+/i, bare = (name) => fold(plainName(String(name ?? "").trim().replace(OFFICE, "")));
let known = null;
const listed = () => (known ||= new Set([...STAYED, ...ABROAD.flatMap((one) => [one.was, ...one.rows.map((row) => row.name)])].filter(Boolean).map(bare)));

// Whoever the records have in office now: "their name" → the country. Read once for each state of the records.
const offices = new WeakMap();
const officesOf = (world) => {
  const records = world?.politicalActors; if (!records || typeof records !== "object") return new Map();
  if (!offices.has(records)) {
    const all = new Map();
    for (const country of Object.keys(records.byPolity || {})) { const actor = records.byPolity[country], government = actor?.government || {}; for (const name of [nameOf(actor?.leader), nameOf(government.headOfState), nameOf(government.headOfGovernment)]) if (fold(name) && !all.has(fold(name))) all.set(fold(name), country); }
    offices.set(records, all);
  }
  return offices.get(records);
};
// The country somebody leads, or heads the state of, by its record; "" for nobody in office.
export const officeOf = (world, name) => { const all = officesOf(world); return all.get(fold(name)) || all.get(fold(plainName(name))) || ""; };
// A real leader abroad, while they are in office, as { name, who: "", country }, or null. (`who` isn't kept: he is asked once whether it is a woman or a man.)
export const realLeader = (world, name) => { const country = officeOf(world, name); return country && listed().has(bare(name)) ? { id: "", name: String(name).replace(/\s+/g, " ").trim(), who: "", country } : null; };

// --- The mark on a card ------------------------------------------------------------------------------------------------------------------------
// Who somebody with a card is stands on the card, and for everything ordinary their name says nothing (for what is intimate it does: keptOut, below): `leader`, the id of the record they are (index.js; "record:<name>" for a leader
// abroad), or "" for somebody else who only has that name. A made-up person may have any name (HazePURPLEx, 2026-12-29). It is put on once, as the game first sees the card
// (settleLeaders, by people.js syncPeople), and stays when the card is renamed. A card he adds by hand is somebody else, whatever its name (notThatLeader).
const RECORD = "record:";
let written = null;
const inPower = () => (written ||= new Set(COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)).filter((one) => one.real).map((one) => bare(one.name))));
const asWritten = (one) => (one?.real ? { id: one.id, name: one.name, who: WOMEN.includes(one.id) ? "her" : "him", country: inPowerWhere(one.name) } : null);
// The leader the game's own records have by that name: one written of in Power, or one abroad while in office.
const onRecord = (world, name) => asWritten(inPowerNamed(name) || inPowerNamed(plainName(name))) || realLeader(world, name);
const listedAnywhere = (name) => inPower().has(bare(name)) || listed().has(bare(name));
const ofMark = (world, { leader, name }) => {
  if (leader.startsWith(RECORD)) return { id: leader, name, who: "", country: officeOf(world, leader.slice(RECORD.length)) };
  const one = asWritten(COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)).find((each) => each.id === leader));
  return one && { ...one, name: bare(name) === bare(one.name) ? one.name : name };
};
// The world with every card that has a leader's name told apart, once each. The same object where there is nothing to say.
export const settleLeaders = (world) => {
  const cards = world?.circle?.people; if (!Array.isArray(cards)) return world;
  let changed = false;
  const people = cards.map((card) => {
    if (!card?.name || typeof card.leader === "string" || !listedAnywhere(card.name)) return card;
    // (Where the records say nobody's office yet, who is in one abroad can't be told: the next time.)
    if (!inPower().has(bare(card.name)) && !world.politicalActors?.byPolity) return card;
    const one = onRecord(world, card.name); changed = true;
    return { ...card, leader: one ? one.id || `${RECORD}${fold(one.name)}` : "" };
  });
  return changed ? { ...world, circle: { ...world.circle, people } } : world;
};
// A card he made or renamed by hand is somebody else, unless it is a leader's already.
export const notThatLeader = (circle, name) => {
  const card = listedAnywhere(name) ? findPerson(circle, name, { loose: false }) : null;
  return card && typeof card.leader !== "string" ? { ...circle, people: circle.people.map((one) => (one.id === card.id ? { ...one, leader: "" } : one)) } : circle;
};
// The real leader somebody is, as { id, name, who, country }, or null: by the mark on their card; without a card, by the game's own records. They have a portrait in the
// editor. Everything ordinary is the same for them as for anybody, and somebody else with the name is somebody else.
export const trulyLives = (world, name) => {
  const card = findPerson(world?.circle, name, { loose: false });
  return typeof card?.leader === "string" ? (card.leader ? ofMark(world, card) : null) : onRecord(world, name);
};
// Who is kept out of whatever is intimate: a real leader by the mark, and anybody with the name of one on the game's own records, whoever wrote the card and whoever is
// played. A card says what he types on it, so it can't tell a namesake from the leader. In ordinary scenes only in the scene maker, in no picture of the scene
// screen, on no web and in no record of lust.
export const keptOut = (world, name) => trulyLives(world, name) || onRecord(world, name);
export const livesHere = (world) => (name) => keptOut(world, name);
