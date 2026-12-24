/*! Open Historia — whether the cells are shown as a night ends, and what is said under them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "sperm animation plays reaching a egg during end scenes" (HazePURPLEx, 2026-12-24). `scene`: the night as it stands when he ends it (world.scene). Shown while it is written up, where there could be an egg to
// reach by the records alone: he finished inside her, nothing was used (expecting.js cameOf), and she isn't already carrying or on birth control. The picture
// (GameUI/cells.js) stops where one touches the egg: whether it took is hers to find out and tell, by expecting.js, so it isn't given away here.
// The line under it says so where his own setting means that nothing can come of it. Pure.
import { beginsOf } from "./expectingRecords.js";
import { cameOf, finishedInside, isTrying, onBirthControl } from "./expecting.js";
import { adultByRecords } from "./household.js";

const list = (value) => (Array.isArray(value) ? value : []);
const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
export const reachedHer = (household, scene) => {
  const names = list(scene?.with).map((one) => (typeof one === "string" ? one : one?.name)).filter(Boolean);
  if (!scene || cameOf(scene, household) !== "open") return null;
  const inside = finishedInside(scene), could = (inside.length ? inside : names).filter((name) => adultByRecords(household, name) && !onBirthControl(household, name) && !list(household?.pregnancies).some((one) => same(one.mother, name)));
  if (!could.length) return null;
  const whom = names.length > 1 ? (could.length === 1 ? could[0] : "one of them") : "her", begins = beginsOf(household?.settings);
  if (begins === "never") return { line: `One has reached ${whom}. New pregnancies are set to Never, so nothing will come of it.` };
  if (begins === "trying" && !could.some((name) => isTrying(household, name))) return { line: `One has reached ${whom}. New pregnancies only begin when you're trying, so nothing will come of it.` };
  return { line: `One has reached ${whom}. Whether it takes, you'll find out.` };
};
