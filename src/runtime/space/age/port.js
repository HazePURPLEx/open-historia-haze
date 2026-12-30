/*! Open Historia — his port on the Earth, where goods from space land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One place on the Earth's map that he picks himself: what his Freighters bring lands there. The country it is in trades more and comes to need him, by how
// many land (aloft.js), and his fleets are away again sooner (fleets.js). So it is worth putting where he wants a say, and a country with enough of that
// backs him (backers.js). `age.port`: { name, lng, lat, province, country, since }. `province` is a key of the map's, and whoever holds it now has the port;
// `country` is whose it was as he built it, for a map without provinces. Building it is portBuilt.js. Nothing of it is told to the AI. Pure.
import { countryNow } from "../../countryNow.js";
import { isGameDate } from "../../gameDates.js";
import { provincesOf } from "../../regions/provinces.js";
import { ageOf } from "./record.js";
import { lookedUp } from "../../worldLookups.js";

const read = new WeakMap(), text = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
export const portOf = (world) => {
  const { port: raw } = ageOf(world); if (!raw) return null;
  if (!read.has(raw)) read.set(raw, Number.isFinite(raw.lng) && Number.isFinite(raw.lat) && text(raw.country) && isGameDate(raw.since) ? Object.freeze({ name: text(raw.name), lng: raw.lng, lat: raw.lat, province: String(raw.province || ""), country: text(raw.country), since: raw.since }) : null);
  return read.get(raw);
};
// The country it stands in today, or "" where that is no more.
// (Its province is looked for once in a list of them: a skip asks for every country of every day, and the list stays while nobody takes land.)
let found = { list: null, province: "", country: "" };
const holderOf = (world, province) => {
  const list = provincesOf(world);
  if (found.list !== list || found.province !== province) found = { list, province, country: list.find(({ id }) => id === province)?.country };
  return found.country;
};
export const landOfPort = (world) => lookedUp(world, "landOfPort", () => { const port = portOf(world); return port ? (port.province && holderOf(world, port.province)) || countryNow(world, port.country) : ""; });
