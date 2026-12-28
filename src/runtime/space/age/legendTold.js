/*! Open Historia — what the AI is told of his legend © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Switched on (dials.js TOLD.legend) by the owner, who has seen the words and their size (2026-12-28, "Yes, with your picks"). One piece in the one line of
// facts (spaceLine.js), beside who matters up there (namesTold.js): his greatest day, and the holiday he gave them last. The day he first met a people not of the Earth isn't in it: the AI is told
// of none of them until the owner has seen the words. i18n-ignore: model instructions. Pure.
import { normalizeSpace } from "../atWork.js";
import { placeSaid } from "../places.js";
import { TOLD } from "./dials.js";
import { nameOf } from "./legend.js";
import { GREAT, greatestOf, legendOf } from "./legendKept.js";
import { colonyBy } from "./standing.js";

// (With NAMES_MOST, 440 in all.)
export const LEGEND_MOST = 200;
const MONTHS = "January February March April May June July August September October November December".split(" "), dayOf = (date) => { const [, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]}`; };
const whereSaid = (world, id) => { const place = colonyBy(world, id)?.place || normalizeSpace(world.hisSpace).bases.find((one) => one.id === id)?.place; return !id || !place ? "in all his colonies" : `on ${placeSaid(place)}`; };
export const legendPiece = (world, { on = TOLD.legend } = {}) => {
  const great = on ? greatestOf(world, { told: true }) : null; if (!great && !(on && legendOf(world).some(({ yearly }) => yearly))) return "";
  const day = legendOf(world).filter(({ yearly }) => yearly).sort((a, b) => (a.yearly.since < b.yearly.since ? 1 : a.yearly.since > b.yearly.since ? -1 : 0))[0], first = great ? `${GREAT[great.what].told(great)} (${dayOf(great.on)} ${Number(great.on.split("-")[0])})` : "";
  const who = day && [day.stone?.of, ...day.who].map((id) => (id && !["you", "people"].includes(id) ? nameOf(world, id) : "")).find(Boolean), kept = day ? `${day.name}, every ${dayOf(day.on)} ${whereSaid(world, day.yearly.at)}` : "";
  for (const parts of [[first, kept && who ? `${kept}, for ${who}` : kept], [first, kept], [kept], [first]]) { const text = `What his people remember: ${parts.filter(Boolean).join("; ")}. `; if (parts.some(Boolean) && text.length <= LEGEND_MOST) return text; }
  return "";
};
