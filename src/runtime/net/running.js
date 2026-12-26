/*! Open Historia — what runs on the Net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he puts his systems to, for whoever goes by it: a country's numbers and his money (works.js), a war, his research, his companies. A file of its
// own, and it needs little, as much of the game asks it. Pure.
import { countryNow } from "../countryNow.js";
import { fold, normalizeNet } from "./kept.js";

// By the record as it stands: [{ country, system, use, at }], `country` by its present name and `at` the names it is pointed at.
export const running = (world) => (world?.net ? normalizeNet(world.net).countries : []).flatMap((one) => {
  const used = Object.entries(one.held).filter(([, use]) => use), country = used.length ? countryNow(world, one.name) : "";
  return country ? used.map(([system, use]) => ({ country, system, use, at: one.at?.[system] || [] })) : [];
});
// The countries where one system is put to one use, and what one country's is put to: "" for nothing.
export const putTo = (world, system, use) => running(world).filter((row) => row.system === system && row.use === use).map((row) => row.country);
export const thereTo = (world, country, system) => { const rows = running(world).filter((row) => row.system === system), now = rows.length ? fold(countryNow(world, country) || country) : ""; return rows.find((row) => fold(row.country) === now)?.use || ""; };
