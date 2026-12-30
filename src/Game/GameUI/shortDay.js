/*! Open Historia — a day in a few letters, with its year where it is far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "12 Dec" for a day of this year or of the half-year round today; "12 Dec 2019" for one further off, which would else read as last
// December. `today` is the open game's day unless another is given.
import { diffGameDays, formatGameDateReadable, gameDateYear } from "../../runtime/gameDates.js";
import { getRuntimeSlice } from "../../runtime/runtimeStore.js";

const NEAR_DAYS = 183;
export const shortDay = (value, today = getRuntimeSlice("game", (game) => game?.gameDate)) => {
  const away = today ? diffGameDays(today, value) : null;
  const far = Number.isFinite(away) && Math.abs(away) > NEAR_DAYS && gameDateYear(value) !== gameDateYear(today);
  return formatGameDateReadable(value, far ? "D MMM YYYY" : "D MMM");
};
