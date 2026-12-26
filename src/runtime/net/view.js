/*! Open Historia — what the Net's map is given to draw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `world.net` as the map reads it on a day. Pure.
//   servers    [{ id, at: [lng, lat], town, country, holds }]
//   home       [lng, lat] or null: where siphoned money goes, his oldest data centre, else where he lives
//   countries  a Map from the country's present name (countryNow.js) to { held: { banks: "" | "control" | "siphon" | "chaos" },
//              coming: [{ system, from, done, share }], notice, caught: null or { system, on } }: only those he is in, breaking into, or
//              whose Notice is above 0
export const netView = (_world, _date = "") => ({ servers: [], home: null, countries: new Map() });
