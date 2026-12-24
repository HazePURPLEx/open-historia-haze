/*! Open Historia — what is said once a rocket is up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the launch's own record (runtime/strikes.js) and his (runtime/space/): { text, place, craft }, or null for somebody else's. Pure.
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { PARTS, placeSaid } from "../../runtime/space/places.js";
import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { parsePlace } from "../../runtime/strikes.js";

const HIS = "his-launch:", fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
export const launchSaid = (world, player, id) => {
  const strike = (Array.isArray(world?.strikes) ? world.strikes : []).find((one) => one?.id === id);
  if (String(id).startsWith(HIS)) {
    const [key, part] = String(id).slice(HIS.length).split(":"), space = normalizeSpace(world?.hisSpace), craft = space.craft.find((one) => one.id === key), base = space.bases.find((one) => one.id === key), add = base?.adds[Number(part) - 1];
    if (craft) return craft.kind === "satellites" ? { text: craft.count === 1 ? `${craft.name} is in orbit.` : `${craft.name}: ${craft.count} satellites are in orbit.`, place: "orbit", craft: "" } : craft.to === "orbit" ? { text: `${craft.name} is in orbit.`, place: "orbit", craft: craft.id } : { text: `${craft.name} is on its way to ${placeSaid(craft.to)}.`, place: craft.to === "moon" ? "orbit" : "", craft: craft.id };
    if (add) return { text: `${add.what === "people" ? `${add.count} more people are` : `${PARTS[add.what].label} for it: a ship is`} on the way to ${base.name}.`, place: base.place, craft: "" };
    if (base) return { text: base.place === "orbit" ? `${base.name} is in orbit.` : `${base.name} is on its way to ${placeSaid(base.place)}.`, place: base.place === "orbit" || base.place === "moon" ? "orbit" : "", craft: base.id };
    return null;
  }
  if (!strike || fold(strike.owner) !== fold(player)) return null;
  // (What it names is what went up, where that is a structure of the world's that is in space.)
  const { name } = parsePlace(strike.to?.name), up = (Array.isArray(world.markers) ? world.markers : []).some((marker) => fold(marker?.name) === fold(name) && spaceBodyOf(marker)) ? name : "";
  return { text: up ? `${up} is in orbit.` : "Your rocket is in orbit.", place: "orbit", craft: "" };
};
