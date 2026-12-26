/*! Open Historia — a country's cameras, once they are his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "What he can do".) Controlled, he sees who is there and where: his own people wherever the map has them that day
// (lifeOnMap.js), and those in power (inPower/known.js). All of it is kept already, and nothing is asked of the AI. Pure.
import { peopleInPower } from "../inPower/known.js";
import { samePerson } from "../leadersChanged.js";
import { lifeOnMap } from "../lifeOnMap.js";
import { usedIn } from "./works.js";

const PEOPLE = new Set(["circle", "friend", "agent", "people"]);
// [{ country, name, job, where, at: [lng, lat] or null, his }], his own people first, in the countries whose cameras he controls. `find`: a place by its
// name, and `landAt(lng, lat)`: the country that spot is in, as the map has them.
export const peopleSeen = (world, { date, beats = [], find = null, landAt = () => "" } = {}) => {
  const countries = usedIn(world, "cameras", "control");
  if (!countries.length) return [];
  const his = lifeOnMap(world, date, find).things.filter((thing) => PEOPLE.has(thing.kind)).map((thing) => ({ country: landAt(thing.lng, thing.lat), name: thing.name, job: thing.detail, where: thing.where, at: [thing.lng, thing.lat], his: true }));
  return countries.flatMap((country) => {
    const near = his.filter((one) => one.country === country);
    const power = peopleInPower(world, country, { date, beats }).filter((one) => !his.some((other) => samePerson(other.name, one.name))).map((one) => {
      const spot = one.province && find ? find(one.province) : null, there = spot && landAt(spot.lng, spot.lat) === country;
      return { country, name: one.name, job: one.role, where: one.province, at: there ? [spot.lng, spot.lat] : null, his: false };
    });
    return [...near, ...power];
  });
};
