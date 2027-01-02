/*! Open Historia — two lives to try people's plans in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made-up people, and the game's own functions for everything that happens to them. Used by the trial page and by its check.
import { withYourStatsBegun, yourStatRows } from "../../src/runtime/yourStats.js";

export const YOU = "You", START = "2016-01-04";
const person = (id, name, more = {}) => ({ id, name, group: "friend", stage: "friend", standing: "warm", status: "active", since: "2014-06-01", met: "Years ago", ...more });
const PEOPLE = [
  person("maya", "Maya Cole", { born: "1989-04-02", title: "Your oldest friend", role: "Runs the kitchen of somebody else's café", drawn: "her", standing: "close" }),
  person("tom", "Tom Hale", { born: "1986-11-20", title: "Lives downstairs", role: "Bus mechanic", drawn: "him" }),
  person("ines", "Ines Park", { born: "1991-07-14", title: "From your old job", role: "Bookkeeper", drawn: "her" }),
  person("kofi", "Kofi Brandt", { born: "1984-02-09", title: "Plays football with you on Sundays", role: "Paramedic", drawn: "him" }),
  person("rolf", "Rolf Baum", { born: "1979-09-30", title: "Used to be your landlord", role: "Lets out rooms", drawn: "him", group: "people", stage: "known", standing: "hostile" }),
];
const SHIP = { on: START, site: { name: "Unst", lng: -1, lat: 60.8, own: true }, bases: [], age: { credits: 400, on: START, pilot: { ships: [{ id: "own-1", kind: "bastion", on: START }], flies: "own-1" } } };
export const startLife = (kind, seed) => withYourStatsBegun({
  groups: { [YOU]: { name: YOU, kind: "person" } }, circle: { people: PEOPLE }, nature: { seed, you: YOU }, character: { born: "1990-03-19", possessions: [], jobs: [] },
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "number", min: 0, max: 1e12, prefix: "£" }, ...yourStatRows()], values: { fortune: kind === "ship" ? 400000 : 6000 } },
  ...(kind === "ship" ? { hisSpace: SHIP } : {}),
});
