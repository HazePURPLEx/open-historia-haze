/*! Open Historia — the real leaders of the rest of the world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Seven countries have a cast of their own in Power (index.js); of the other two hundred the record names only who leads them and who heads the state,
// and those had nothing to press on their page (docs/integration/open-rules). Who they really are is what the game keeps already: whoever holds an
// office abroad on its real day (leadersAbroadRows.js), and here the few who are in office from the first day to the last, or come to one by a vote in one of
// the seven (votesLater.js, laterBritain.js). By name, and only while their country's record has them in office, so that somebody of his own who happens to
// be called Mark Phillips is never taken for one. Pure.
import { plainName } from "../circle.js";
import { ABROAD } from "../leadersAbroadRows.js";
import { realPolitician } from "./index.js";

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
// Whoever truly lives, by the game's own lists and nothing else: in ordinary scenes only in the scene maker (sceneRules.js says so to him), and a portrait in the
// editor. Lust and the web go by the politicians of Power alone (index.js realPolitician). Everything else in the game is the same for them as for anybody.
export const trulyLives = (world, name) => realPolitician(name) || realLeader(world, name);
